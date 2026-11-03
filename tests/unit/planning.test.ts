import { describe, expect, it } from 'vitest';
import { planningSchema, pragueToday, reminderLabel } from '@/lib/planning';
import { inquiryWhere } from '@/lib/query';
describe('Poznámky a připomínky', () => {
  const base = {
    privateNotes: 'Domluveno po telefonu.',
    nextStep: 'Zavolat',
    nextStepDate: '2026-11-04',
  };
  it('přijímá úplný plán i vymazanou připomínku', () => {
    expect(planningSchema.safeParse(base).success).toBe(true);
    expect(planningSchema.safeParse({ ...base, nextStep: '', nextStepDate: '' }).success).toBe(
      true,
    );
  });
  it.each([
    { nextStepDate: '2026-02-30' },
    { nextStepDate: '2026-11-03T12:00' },
    { nextStepDate: '2101-01-01' },
    { nextStepDate: '' },
    { nextStep: '' },
    { nextStep: 'a'.repeat(201) },
    { privateNotes: 'a'.repeat(10001) },
    { status: 'DONE' },
  ])('odmítá neplatný plán %o', (change) => {
    expect(planningSchema.safeParse({ ...base, ...change }).success).toBe(false);
  });
  it('určuje dnešek podle Prahy včetně přelomu roku a letního času', () => {
    expect(pragueToday(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(pragueToday(new Date('2026-07-01T22:30:00Z'))).toBe('2026-07-02');
    expect(reminderLabel('2026-11-02', '2026-11-03')).toBe('Po termínu');
    expect(reminderLabel('2026-11-03', '2026-11-03')).toBe('Dnes');
    expect(reminderLabel('2026-11-04', '2026-11-03')).toBe('Plánováno');
  });
  it('připomínky i jejich export vylučují hotové zakázky a nemají prázdný termín', () => {
    expect(inquiryWhere({ reminders: true, status: 'DONE' })).toEqual({
      status: { not: 'DONE' },
      nextStepDate: { not: null },
    });
  });
});
