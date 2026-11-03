import { z } from 'zod';
const name = z
  .string()
  .trim()
  .min(2, 'Vyplňte jméno alespoň dvěma znaky.')
  .max(100, 'Jméno může mít nejvýše 100 znaků.');
const password = z
  .string()
  .min(12, 'Heslo musí mít alespoň 12 znaků.')
  .max(256, 'Heslo může mít nejvýše 256 znaků.');
export const teamCreateSchema = z
  .object({
    name,
    email: z
      .string()
      .trim()
      .max(254)
      .pipe(z.email('Vyplňte platný e-mail.'))
      .transform((v) => v.toLowerCase()),
    password,
    role: z.enum(['ADMIN', 'MEMBER']),
  })
  .strict();
export const teamUpdateSchema = z
  .object({
    name,
    role: z.enum(['ADMIN', 'MEMBER']),
    active: z.boolean(),
    password: z.union([z.literal(''), password]).optional(),
  })
  .strict();
export type TeamPerson = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  active: boolean;
};
export const teamSelect = { id: true, name: true, email: true, role: true, active: true } as const;
