import { z } from 'zod';
const envSchema = z.object({
  APP_URL: z.url().default('http://localhost:3000'),
  COMPANY_NAME: z.string().min(1).max(100).default('Dílna Novák'),
  COMPANY_EMAIL: z.email().default('dilna@example.test'),
  COMPANY_TAGLINE: z.string().default('Poctivé řemeslo. Od prvního nápadu.'),
  FORM_INTRO: z
    .string()
    .default('Řekněte nám, co plánujete. Ozveme se vám a společně doladíme detaily.'),
  RESPONSE_TEXT: z.string().default('Obvykle se ozýváme do 2 pracovních dnů.'),
  PRIVACY_CONTROLLER: z.string().default('Dílna Novák, fiktivní demo firma'),
  PRIVACY_VERSION: z.string().default('2026-11-03'),
  RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(180),
  EMAIL_MODE: z.enum(['demo', 'smtp']).default('demo'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
});
export function getConfig() {
  return envSchema.parse(process.env);
}
