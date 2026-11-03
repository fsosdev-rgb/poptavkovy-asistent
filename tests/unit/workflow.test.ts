import { beforeAll, beforeEach, afterAll, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { inquiryWhere } from '@/lib/query';
import { workflowSchema } from '@/lib/workflow';
const folder = mkdtempSync(join(tmpdir(), 'pa-workflow-'));
const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: `file:${join(folder, 'test.db')}` }),
});
let changeInquiry: typeof import('@/lib/inquiry-changes').changeInquiry;
let id: string;
let actorId: string;
let colleagueId: string;
beforeAll(async () => {
  const root = new URL('../../prisma/migrations/', import.meta.url);
  for (const dir of readdirSync(root)
    .filter((v) => /^\d/.test(v))
    .sort()) {
    const sql = readFileSync(new URL(`${dir}/migration.sql`, root), 'utf8');
    for (const statement of sql.split(';').filter((v) => v.trim()))
      await db.$executeRawUnsafe(statement);
  }
  vi.doMock('@/lib/db', () => ({ db }));
  changeInquiry = (await import('@/lib/inquiry-changes')).changeInquiry;
});
beforeEach(async () => {
  await db.inquiry.deleteMany();
  await db.admin.deleteMany();
  actorId = (
    await db.admin.create({
      data: { email: 'actor@example.test', name: 'Eva', passwordHash: 'unused', role: 'ADMIN' },
    })
  ).id;
  colleagueId = (
    await db.admin.create({
      data: { email: 'colleague@example.test', name: 'Petr', passwordHash: 'unused' },
    })
  ).id;
  id = (
    await db.inquiry.create({
      data: {
        name: 'Zákazník',
        email: 'customer@example.test',
        submissionKey: randomUUID(),
        description: 'Test zakázky',
        jobType: 'Kovovýroba',
        privacyVersion: 'test',
        privacyAcknowledgedAt: new Date(),
      },
    })
  ).id;
});
afterAll(async () => {
  await db.$disconnect();
  rmSync(folder, { recursive: true, force: true });
});
it('přiřazení a čekání zaznamená s autorem atomicky; beze změny nepřidá další historii', async () => {
  const change = {
    kind: 'workflow' as const,
    values: { assignedToId: colleagueId, waitingFor: 'TEAM' as const },
  };
  await changeInquiry(id, actorId, change);
  await changeInquiry(id, actorId, change);
  const inquiry = await db.inquiry.findUniqueOrThrow({ where: { id }, include: { events: true } });
  expect(inquiry.assignedToId).toBe(colleagueId);
  expect(inquiry.waitingFor).toBe('TEAM');
  expect(inquiry.events).toHaveLength(2);
  expect(inquiry.events.map((e) => e.message)).toContain('Přiřazení změněno: Nepřiřazeno → Petr.');
  expect(inquiry.events.every((e) => e.actorId === actorId)).toBe(true);
});
it('neaktivního kolegu odmítne a nepřepíše čekání', async () => {
  await db.admin.update({ where: { id: colleagueId }, data: { active: false } });
  await expect(
    changeInquiry(id, actorId, {
      kind: 'workflow',
      values: { assignedToId: colleagueId, waitingFor: 'CUSTOMER' },
    }),
  ).rejects.toMatchObject({ status: 422 });
  expect((await db.inquiry.findUniqueOrThrow({ where: { id } })).waitingFor).toBe('NONE');
  expect(await db.inquiryEvent.count()).toBe(0);
});
it('zastaralá verze ani neaktivní autor nemohou přepsat poptávku', async () => {
  await expect(
    changeInquiry(id, actorId, { kind: 'status', status: 'DONE' }, '2000-01-01T00:00:00.000Z'),
  ).rejects.toMatchObject({ status: 409 });
  await db.admin.update({ where: { id: actorId }, data: { active: false } });
  await expect(
    changeInquiry(id, actorId, { kind: 'status', status: 'DONE' }),
  ).rejects.toMatchObject({ status: 401 });
  expect((await db.inquiry.findUniqueOrThrow({ where: { id } })).status).toBe('NEW');
});
it('historie poznámek neobsahuje jejich soukromý text ani popis dalšího kroku', async () => {
  await changeInquiry(id, actorId, {
    kind: 'plan',
    values: {
      privateNotes: 'Citlivá domluva',
      nextStep: 'Zavolat tajné osobě',
      nextStepDate: '2026-11-04',
    },
  });
  const events = await db.inquiryEvent.findMany();
  expect(events).toHaveLength(2);
  expect(JSON.stringify(events)).not.toContain('Citlivá domluva');
  expect(JSON.stringify(events)).not.toContain('tajné osobě');
});
it('selhání uložení historie vrátí zpět změnu stavu', async () => {
  await db.$executeRawUnsafe(
    "CREATE TRIGGER fail_history BEFORE INSERT ON InquiryEvent BEGIN SELECT RAISE(ABORT, 'test failure'); END",
  );
  try {
    await expect(changeInquiry(id, actorId, { kind: 'status', status: 'DONE' })).rejects.toThrow();
    expect((await db.inquiry.findUniqueOrThrow({ where: { id } })).status).toBe('NEW');
  } finally {
    await db.$executeRawUnsafe('DROP TRIGGER fail_history');
  }
});
it('výmaz poptávky odstraní její historii', async () => {
  await changeInquiry(id, actorId, { kind: 'status', status: 'DONE' });
  expect(await db.inquiryEvent.count()).toBe(1);
  await db.inquiry.delete({ where: { id } });
  expect(await db.inquiryEvent.count()).toBe(0);
});
it('filtry pro moje, nepřiřazené a čekající používají stejnou podmínku pro CSV', () => {
  expect(
    inquiryWhere({ assigned: 'me', adminId: actorId, waiting: 'TEAM', status: 'DONE' }),
  ).toMatchObject({ assignedToId: actorId, waitingFor: 'TEAM', status: { not: 'DONE' } });
  expect(inquiryWhere({ assigned: 'unassigned', open: true })).toMatchObject({
    assignedToId: null,
    status: { not: 'DONE' },
  });
  expect(inquiryWhere({ assigned: 'invalid' })).not.toHaveProperty('assignedToId');
  expect(workflowSchema.safeParse({ assignedToId: 'invalid', waitingFor: 'TEAM' }).success).toBe(
    false,
  );
});
