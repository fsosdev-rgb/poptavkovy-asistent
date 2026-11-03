import 'server-only';
import { db } from './db';
import type { InquiryStatus, Prisma } from '@/generated/prisma/client';
import { HttpError } from './http';
import { statusLabels } from './validation';
import { waitingLabels } from './workflow';
import type { z } from 'zod';
import type { workflowSchema } from './workflow';
import type { planningSchema } from './planning';

type Change =
  | { kind: 'status'; status: InquiryStatus }
  | { kind: 'plan'; values: z.infer<typeof planningSchema> }
  | { kind: 'workflow'; values: z.infer<typeof workflowSchema> };

// Změna a její historie tvoří jednu transakci. Obsahy soukromých poznámek se neduplikují.
export async function changeInquiry(
  id: string,
  actorId: string,
  change: Change,
  expectedUpdatedAt?: string,
) {
  return db.$transaction(async (tx) => {
    const actor = await tx.admin.findFirst({
      where: { id: actorId, active: true },
      select: { id: true },
    });
    if (!actor) throw new HttpError(401, 'Pro pokračování se přihlaste.');
    const inquiry = await tx.inquiry.findUnique({
      where: { id },
      include: { assignedTo: { select: { name: true, email: true } } },
    });
    if (!inquiry) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    if (expectedUpdatedAt && inquiry.updatedAt.toISOString() !== expectedUpdatedAt)
      throw new HttpError(
        409,
        'Poptávku mezitím upravil někdo jiný. Před obnovením stránky si zkopírujte rozepsané změny a potom je uložte znovu.',
      );
    let data: Prisma.InquiryUpdateInput = {};
    const messages: string[] = [];
    if (change.kind === 'status') {
      if (inquiry.status !== change.status) {
        data = { status: change.status };
        messages.push(
          `Stav změněn: ${statusLabels[inquiry.status]} → ${statusLabels[change.status]}.`,
        );
      }
    } else if (change.kind === 'plan') {
      const values = { ...change.values, nextStepDate: change.values.nextStepDate || null };
      if (inquiry.privateNotes !== values.privateNotes)
        messages.push('Upraveny soukromé poznámky.');
      if (inquiry.nextStep !== values.nextStep || inquiry.nextStepDate !== values.nextStepDate)
        messages.push(
          values.nextStepDate
            ? `Upraven další krok, termín ${values.nextStepDate}.`
            : 'Zrušena připomínka.',
        );
      data = values;
    } else {
      const { assignedToId, waitingFor } = change.values;
      const assignee = assignedToId
        ? await tx.admin.findFirst({
            where: { id: assignedToId, active: true },
            select: { name: true, email: true },
          })
        : null;
      if (assignedToId && !assignee)
        throw new HttpError(422, 'Vybraný kolega nemá aktivní účet. Zvolte jiného kolegu.');
      if (inquiry.assignedToId !== (assignedToId || null)) {
        const label = (person: { name: string; email: string } | null) =>
          person ? (person.name || person.email).slice(0, 254) : 'Nepřiřazeno';
        messages.push(`Přiřazení změněno: ${label(inquiry.assignedTo)} → ${label(assignee)}.`);
      }
      if (inquiry.waitingFor !== waitingFor)
        messages.push(
          `Čekání změněno: ${waitingLabels[inquiry.waitingFor]} → ${waitingLabels[waitingFor]}.`,
        );
      data = {
        assignedTo: assignedToId ? { connect: { id: assignedToId } } : { disconnect: true },
        waitingFor,
      };
    }
    if (!messages.length) return;
    await tx.inquiry.update({
      where: { id },
      data: { ...data, events: { create: messages.map((message) => ({ actorId, message })) } },
    });
  });
}
