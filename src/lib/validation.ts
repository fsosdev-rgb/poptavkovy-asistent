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
  companyName: z
    .string()
    .trim()
    .max(160, 'Název firmy může mít nejvýše 160 znaků.')
    .refine((v) => !/[\r\n\x00-\x1f]/.test(v), 'Název firmy obsahuje nepovolené znaky.')
    .default(''),
  quantity: z.preprocess(
    (v) =>
      v === '' || v === null || v === undefined
        ? undefined
        : typeof v === 'string' && /^\d+$/.test(v)
          ? Number(v)
          : v,
    z
      .number({ error: 'Zadejte počet kusů jako celé číslo.' })
      .int('Počet kusů musí být celé číslo.')
      .min(1, 'Počet kusů musí být alespoň 1.')
      .max(1000000, 'Počet kusů může být nejvýše 1 000 000.')
      .optional(),
  ),
  requestedDate: z
    .union([
      z.literal(''),
      z.iso
        .date({ error: 'Zadejte platný požadovaný termín.' })
        .refine(
          (v) => v >= '2000-01-01' && v <= '2100-12-31',
          'Vyberte datum mezi roky 2000 a 2100.',
        ),
    ])
    .default(''),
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
  title: z
    .string()
    .trim()
    .max(100, 'Název zakázky může mít nejvýše 100 znaků.')
    .refine((v) => !/[\x00-\x1f\x7f]/.test(v), 'Název zakázky obsahuje nepovolené znaky.')
    .optional(),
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
