import { describe, it, expect } from 'vitest';
import { inquirySchema, statusSchema } from '@/lib/validation';
const valid = {
  name: '  Jan Novák  ',
  email: 'JAN@example.test',
  phone: '',
  jobType: 'Kuchyně',
  description: 'Poptávám kuchyňskou linku na míru do rodinného domu.',
  privacy: true,
  website: '',
  submissionKey: '15e47f59-1088-4710-88ba-c1ae28a448c7',
};
describe('Validace poptávky', () => {
  it('normalizuje kontakty a přijímá nepovinný telefon', () => {
    const parsed = inquirySchema.parse(valid);
    expect(parsed.name).toBe('Jan Novák');
    expect(parsed.email).toBe('jan@example.test');
  });
  it.each([
    { title: 'A'.repeat(101) },
    { title: 'Název\nDalší řádek' },
    { name: 'A' },
    { email: 'not-an-email' },
    { phone: 'abcd' },
    { description: 'krátké' },
    { description: 'a'.repeat(5001) },
    { name: 'a'.repeat(101) },
    { privacy: false },
    { jobType: 'neznámý' },
    { submissionKey: '123' },
    { email: 'x@example.test\r\nBCC:hacker@example.test' },
    { name: 'Jan\nBCC' },
  ])('odmítá neplatná data %o', (invalid) => {
    expect(inquirySchema.safeParse({ ...valid, ...invalid }).success).toBe(false);
  });
  it('přijímá zakázky bez názvu a z vyplněného názvu odstraní okolní mezery', () => {
    expect(inquirySchema.parse(valid).title).toBeUndefined();
    expect(inquirySchema.parse({ ...valid, title: '  Kryty rozvaděčů  ' }).title).toBe(
      'Kryty rozvaděčů',
    );
  });
  it('povoluje pouze známé stavy', () => {
    expect(statusSchema.safeParse({ status: 'DONE' }).success).toBe(true);
    expect(statusSchema.safeParse({ status: 'DELETED' }).success).toBe(false);
  });
});
