import { afterAll, beforeAll, expect, it } from 'vitest';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
const folder = mkdtempSync(join(tmpdir(), 'pa-photo-storage-'));
const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: `file:${join(folder, 'test.db')}` }),
});
const inquiry = () => ({
  submissionKey: randomUUID(),
  name: 'Test',
  email: 'test@example.test',
  jobType: 'Kuchyně',
  description: 'Test databázového uložení',
  privacyAcknowledgedAt: new Date(),
  privacyVersion: 'test',
});
const photo = { data: new Uint8Array([1, 2, 3]), width: 1, height: 1, position: 0 };
let originalId: string;
const originalAdminId = randomUUID();
beforeAll(async () => {
  const migrations = readdirSync(new URL('../../prisma/migrations/', import.meta.url), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const migration of migrations) {
    const sql = readFileSync(
      new URL(`../../prisma/migrations/${migration}/migration.sql`, import.meta.url),
      'utf8',
    );
    for (const statement of sql.split(';').filter((s) => s.trim()))
      await db.$executeRawUnsafe(statement);
    if (migration === '20261030072806_init') {
      await db.$executeRawUnsafe(
        'INSERT INTO Admin (id, email, passwordHash) VALUES (?, ?, ?)',
        originalAdminId,
        'legacy@example.test',
        'unused-test-hash',
      );
      originalId = randomUUID();
      await db.$executeRawUnsafe(
        'INSERT INTO Inquiry (id, submissionKey, name, email, jobType, description, privacyAcknowledgedAt, privacyVersion, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        originalId,
        randomUUID(),
        'Původní',
        'old@example.test',
        'Kuchyně',
        'Původní záznam',
        Date.now(),
        'test',
        Date.now(),
      );
    }
  }
});
afterAll(async () => {
  await db.$disconnect();
  rmSync(folder, { recursive: true, force: true });
});
it('nová migrace zachová původní poptávku a doplní prázdné hodnoty', async () => {
  const row = await db.inquiry.findUniqueOrThrow({ where: { id: originalId } });
  expect(row.name).toBe('Původní');
  expect(row.title).toBeNull();
  expect(row.privateNotes).toBe('');
  expect(row.nextStepDate).toBeNull();
});
it('chyba fotografie vrátí zpět celou poptávku, výmaz odstraní i její fotografie', async () => {
  const data = inquiry();
  await expect(
    db.inquiry.create({ data: { ...data, photos: { create: [photo, photo] } } }),
  ).rejects.toThrow();
  expect(await db.inquiry.findUnique({ where: { submissionKey: data.submissionKey } })).toBeNull();
  expect(await db.inquiryPhoto.count()).toBe(0);
  const saved = await db.inquiry.create({
    data: {
      ...data,
      privateNotes: 'Soukromé',
      nextStep: 'Zavolat',
      nextStepDate: '2026-11-03',
      photos: { create: [photo] },
    },
  });
  expect(await db.inquiryPhoto.count()).toBe(1);
  await db.inquiry.delete({ where: { id: saved.id } });
  expect(await db.inquiryPhoto.count()).toBe(0);
});

it('migrace zachová přístup původnímu správci a nové účty nemají práva správce', async () => {
  const original = await db.admin.findUniqueOrThrow({ where: { id: originalAdminId } });
  expect(original.role).toBe('ADMIN');
  expect(original.active).toBe(true);
  const member = await db.admin.create({
    data: { email: 'member@example.test', passwordHash: 'unused-test-hash' },
  });
  expect(member.role).toBe('MEMBER');
});
it('výmaz poptávky odstraní PDF i historii, smazání autora zachová událost bez identity', async () => {
  const actor = await db.admin.create({
    data: { email: 'actor@example.test', passwordHash: 'unused-test-hash' },
  });
  const saved = await db.inquiry.create({
    data: {
      ...inquiry(),
      assignedToId: actor.id,
      documents: { create: { name: 'vykres.pdf', data: new Uint8Array([1, 2]), size: 2 } },
      events: { create: { actorId: actor.id, message: 'Změněn stav.' } },
    },
  });
  await db.admin.delete({ where: { id: actor.id } });
  const row = await db.inquiry.findUniqueOrThrow({
    where: { id: saved.id },
    include: { events: true },
  });
  expect(row.assignedToId).toBeNull();
  expect(row.events[0].actorId).toBeNull();
  await db.inquiry.delete({ where: { id: saved.id } });
  expect(await db.inquiryDocument.count({ where: { inquiryId: saved.id } })).toBe(0);
  expect(await db.inquiryEvent.count({ where: { inquiryId: saved.id } })).toBe(0);
});
