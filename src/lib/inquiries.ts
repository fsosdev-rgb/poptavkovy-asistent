import 'server-only';
import { db } from './db';
import { getConfig } from './config';
import { emailContent } from './email-content';
import { deliverMail } from './mail-delivery';
import type { InquiryInput } from './validation';
import type { PreparedDocument } from './documents';
import type { PreparedPhoto } from './photos';
export async function acceptInquiry(
  input: InquiryInput,
  photos: PreparedPhoto[] = [],
  documents: PreparedDocument[] = [],
) {
  const config = getConfig();
  // Unikátní klíč chrání i souběžná opakování po výpadku připojení.
  try {
    const inquiry = await db.inquiry.create({
      data: {
        submissionKey: input.submissionKey,
        name: input.name,
        companyName: input.companyName,
        quantity: input.quantity ?? null,
        requestedDate: input.requestedDate || null,
        email: input.email,
        phone: input.phone || null,
        jobType: input.jobType,
        title: input.title || null,
        description: input.description,
        photos: { create: photos },
        documents: { create: documents },
        events: { create: { message: 'Poptávka byla přijata.' } },
        privacyAcknowledgedAt: new Date(),
        privacyVersion: config.PRIVACY_VERSION,
        emails: {
          create: [
            { kind: 'CUSTOMER', recipient: input.email },
            { kind: 'OWNER', recipient: config.COMPANY_EMAIL },
          ],
        },
      },
    });
    return inquiry.id;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      // Nevracíme ID ani původní kontakty a znovu nespouštíme SMTP.
      if (
        await db.inquiry.findUnique({
          where: { submissionKey: input.submissionKey },
          select: { id: true },
        })
      )
        return null;
    }
    throw error;
  }
}
export async function prepareAndDeliver(inquiryId: string) {
  try {
    const inquiry = await db.inquiry.findUniqueOrThrow({
      where: { id: inquiryId },
      include: { emails: true },
    });
    for (const mail of inquiry.emails.filter((m) => m.status === 'PENDING')) {
      try {
        const content = emailContent(inquiry, mail.kind);
        await db.emailMessage.update({ where: { id: mail.id }, data: content });
        const status = await deliverMail({ recipient: mail.recipient, ...content });
        await db.emailMessage.update({
          where: { id: mail.id },
          data: { status, sentAt: status === 'SENT' ? new Date() : null, errorCode: null },
        });
        // Technický log bez jména, adresy, textu, tokenů a dalších osobních údajů.
        console.info(JSON.stringify({ event: 'email_processed', kind: mail.kind, status }));
      } catch {
        await db.emailMessage.update({
          where: { id: mail.id },
          data: { status: 'FAILED', errorCode: 'PREPARATION_OR_DELIVERY_FAILED' },
        });
        console.error(JSON.stringify({ event: 'email_failed', kind: mail.kind }));
      }
    }
  } catch {
    console.error(JSON.stringify({ event: 'outbox_processing_failed' }));
  }
}
