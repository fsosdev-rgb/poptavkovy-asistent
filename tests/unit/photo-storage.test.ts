import { afterAll, beforeAll, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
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
beforeAll(async () => {
  for (const migration of ['20261030072806_init', '20261103090000_photos_planning']) {
    const sql = readFileSync(
      new URL(`../../prisma/migrations/${migration}/migration.sql`, import.meta.url),
      'utf8',
    );
    for (const statement of sql.split(';').filter((s) => s.trim()))
      await db.$executeRawUnsafe(statement);
    if (migration === '20261030072806_init') {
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
