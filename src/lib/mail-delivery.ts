import nodemailer from 'nodemailer';
import { z } from 'zod';
import { getConfig } from './config';
type Mail = { recipient: string; subject: string; body: string };
export async function deliverMail(mail: Mail) {
  // Bez vytvoření transportu, bez DNS nebo SMTP spojení v demo režimu.
  if (getConfig().EMAIL_MODE === 'demo') return 'DEMO' as const;
  const smtp = z
    .object({
      SMTP_HOST: z.string().min(1),
      SMTP_PORT: z.coerce.number().int().min(1).max(65535),
      SMTP_SECURE: z.enum(['true', 'false']),
      SMTP_USER: z.string().min(1),
      SMTP_PASSWORD: z.string().min(1),
      SMTP_FROM: z.email(),
    })
    .parse(process.env);
  const transport = nodemailer.createTransport({
    host: smtp.SMTP_HOST,
    port: smtp.SMTP_PORT,
    secure: smtp.SMTP_SECURE === 'true',
    requireTLS: smtp.SMTP_SECURE !== 'true',
    auth: { user: smtp.SMTP_USER, pass: smtp.SMTP_PASSWORD },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  try {
    await transport.sendMail({
      from: smtp.SMTP_FROM,
      to: mail.recipient,
      subject: mail.subject,
      text: mail.body,
    });
  } finally {
    transport.close();
  }
  return 'SENT' as const;
}
