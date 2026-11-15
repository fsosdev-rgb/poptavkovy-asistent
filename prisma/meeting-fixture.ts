import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { Prisma } from '../src/generated/prisma/client';
import { db } from '../src/lib/db';
import { hashPassword } from '../src/lib/password';
import { planningSchema, pragueToday } from '../src/lib/planning';

export const manufacturingTitles = [
  '120 ocelových přírub',
  'Kryty rozvaděčů',
  'Svařované rámy pro dopravníky',
  'Nerezové konzoly',
  'Hliníkové montážní desky',
  'Prototypové skříně pro měřicí zařízení',
] as const;

export async function prepareMeetingInquiry(originalDescription: string) {
  // Po nácviku ponecháme poznámky, předání i historii v uloženém stavu.
  const original = {
    submissionKey: 'seed-demo-19',
    email: 'zakaznik19@example.test',
    name: 'Filip Horák',
    companyName: 'Moravské pohony — demo',
    quantity: 120,
    jobType: 'Kovovýroba',
    description: originalDescription,
    OR: [{ title: null }, { title: manufacturingTitles[0] }],
    status: 'NEW',
    waitingFor: 'NONE',
    assignedToId: null,
    privateNotes: '',
    nextStep: '',
    nextStepDate: null,
    documents: { none: {} },
    photos: { none: {} },
    events: { some: {}, every: { message: 'Vytvořena ukázková poptávka.' } },
  } satisfies Prisma.InquiryWhereInput;
  const inquiry = await db.inquiry.findFirst({
    where: original,
    select: { id: true, createdAt: true },
  });
  if (!inquiry) return;

  const name = 'priruba-180x120-rev-A.pdf';
  const data = new Uint8Array(await readFile(new URL('./fixtures/' + name, import.meta.url)));
  const janaEmail = 'jana.schuzka@example.test';
  const passwordHash = await hashPassword(randomBytes(32).toString('hex'));
  const due = new Date(pragueToday() + 'T00:00:00Z');
  do {
    due.setUTCDate(due.getUTCDate() + 1);
  } while (due.getUTCDay() === 0 || due.getUTCDay() === 6);
  const plan = planningSchema.parse({
    privateNotes:
      'Požádali jsme zákazníka o doplnění vodorovné rozteče montážních otvorů. Ostatní rozměry jsou na výkresu.',
    nextStep: 'Vyčkat na potvrzení rozteče otvorů',
    nextStepDate: due.toISOString().slice(0, 10),
  });
  await db.$transaction(async (tx) => {
    const result = await tx.inquiry.updateMany({
      where: { id: inquiry.id, ...original },
      data: {
        title: manufacturingTitles[0],
        status: 'IN_PROGRESS',
        waitingFor: 'CUSTOMER',
        ...plan,
      },
    });
    if (!result.count) return;
    const jana = await tx.admin.upsert({
      where: { email: janaEmail },
      create: { email: janaEmail, name: 'Jana Novotná', role: 'MEMBER', passwordHash },
      update: {},
    });
    if (!jana.active || jana.role !== 'MEMBER' || jana.name !== 'Jana Novotná')
      throw new Error(
        'Ukázkový účet pro předání je již používán jinak. Jeho nastavení zůstalo zachované.',
      );

    await tx.inquiryDocument.create({
      data: {
        inquiryId: inquiry.id,
        createdAt: inquiry.createdAt,
        name,
        data,
        size: data.byteLength,
      },
    });
    await tx.inquiryEvent.createMany({
      data: [
        {
          inquiryId: inquiry.id,
          message: 'Zahájeno zpracování poptávky. Na výkresu chybí vodorovná rozteč otvorů.',
          createdAt: new Date(inquiry.createdAt.getTime() + 15 * 60_000),
        },
        {
          inquiryId: inquiry.id,
          message: 'Čeká na zákazníka: požádali jsme o doplnění rozteče.',
          createdAt: new Date(inquiry.createdAt.getTime() + 20 * 60_000),
        },
      ],
    });
  });
}
