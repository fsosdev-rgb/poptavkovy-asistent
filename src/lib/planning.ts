import { z } from 'zod';
export function pragueToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export const planningSchema = z
  .object({
    privateNotes: z.string().trim().max(10000, 'Poznámky mohou mít nejvýše 10 000 znaků.'),
    nextStep: z.string().trim().max(200, 'Další krok může mít nejvýše 200 znaků.'),
    nextStepDate: z.union([
      z.literal(''),
      z.iso
        .date()
        .refine(
          (d) => d >= '2000-01-01' && d <= '2100-12-31',
          'Vyberte datum mezi roky 2000 a 2100.',
        ),
    ]),
  })
  .strict()
  .refine((v) => Boolean(v.nextStep) === Boolean(v.nextStepDate), {
    message: 'Vyplňte další krok i jeho termín, nebo obě pole vymažte.',
    path: ['nextStepDate'],
  });
export function reminderLabel(date: string, today = pragueToday()) {
  return date < today ? 'Po termínu' : date === today ? 'Dnes' : 'Plánováno';
}
export function formatDay(date: string) {
  const [year, month, day] = date.split('-');
  return `${Number(day)}. ${Number(month)}. ${year}`;
}
