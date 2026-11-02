import { z } from 'zod';
export const jobTypes = [
  'Nábytek na míru',
  'Kuchyně',
  'Dveře a okna',
  'Kovovýroba',
  'Opravy a renovace',
  'Jiná zakázka',
] as const;
export const statuses = ['NEW', 'IN_PROGRESS', 'DONE'] as const;
export const statusLabels = { NEW: 'Nová', IN_PROGRESS: 'V řešení', DONE: 'Dokončená' };
export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Vyplňte alespoň 2 znaky.')
    .max(100, 'Jméno může mít nejvýše 100 znaků.')
    .refine((v) => !/[\r\n\x00-\x1f]/.test(v), 'Jméno obsahuje nepovolené znaky.'),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email('Zadejte platný e-mail.'))
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(30, 'Telefon může mít nejvýše 30 znaků.')
    .refine((v) => !v || /^[+()\d\s-]{7,30}$/.test(v), 'Zadejte platné telefonní číslo.')
    .default(''),
  jobType: z.enum(jobTypes, { error: 'Vyberte typ zakázky.' }),
  description: z
    .string()
    .trim()
    .min(20, 'Popište zakázku alespoň 20 znaky.')
    .max(5000, 'Popis může mít nejvýše 5 000 znaků.'),
  privacy: z.literal(true, { error: 'Potvrďte seznámení s informacemi o zpracování údajů.' }),
  website: z.string().max(200).default(''),
  submissionKey: z.uuid(),
});
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email())
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(256),
});
export const statusSchema = z.object({ status: z.enum(statuses) });
export type InquiryInput = z.infer<typeof inquirySchema>;
