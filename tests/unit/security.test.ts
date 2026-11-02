import { describe, it, expect } from 'vitest';
import { RateLimiter } from '@/lib/rate-limit';
import { hashPassword, verifyPassword } from '@/lib/password';
import { checkOrigin, readJson } from '@/lib/http';
import { csvCell, inquiriesCsv } from '@/lib/csv';
describe('Ochrany', () => {
  it('hashuje hesla s unikátní solí a ověřuje je', async () => {
    const a = await hashPassword('dlouhe-testovaci-heslo');
    const b = await hashPassword('dlouhe-testovaci-heslo');
    expect(a).not.toBe(b);
    expect(a).not.toContain('dlouhe-testovaci');
    expect(await verifyPassword('dlouhe-testovaci-heslo', a)).toBe(true);
    expect(await verifyPassword('spatne-heslo', a)).toBe(false);
    expect(await verifyPassword('a', 'broken')).toBe(false);
  });
  it('omezuje požadavky a obnovuje okno', () => {
    const limiter = new RateLimiter();
    expect(limiter.take('a', 2, 1000, 0)).toBe(true);
    expect(limiter.take('a', 2, 1000, 1)).toBe(true);
    expect(limiter.take('a', 2, 1000, 2)).toBe(false);
    expect(limiter.take('b', 2, 1000, 2)).toBe(true);
    expect(limiter.take('a', 2, 1000, 1000)).toBe(true);
  });
  it('odmítá cizí a chybějící Origin', () => {
    expect(() =>
      checkOrigin(
        new Request('http://localhost:3000/api', { headers: { origin: 'https://evil.test' } }),
      ),
    ).toThrow();
    expect(() => checkOrigin(new Request('http://localhost:3000/api'))).toThrow();
    expect(() =>
      checkOrigin(
        new Request('http://localhost:3000/api', { headers: { origin: 'http://localhost:3000' } }),
      ),
    ).not.toThrow();
  });
  it('omezuje streamované tělo i bez Content-Length', async () => {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'a'.repeat(100) }),
    });
    await expect(readJson(request, 20)).rejects.toThrow('příliš velký');
  });
  it('odmítá neplatný JSON', async () => {
    await expect(
      readJson(
        new Request('http://localhost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{',
        }),
      ),
    ).rejects.toThrow('Neplatný');
  });
});
describe('Český CSV export', () => {
  it.each(['=HYPERLINK("evil")', '+420123456789', '-1+2', '@SUM(A1)', '  =1+1', '\ttext'])(
    'neutralizuje formule %s',
    (input) => expect(csvCell(input)).toMatch(/^"'/),
  );
  it('escapuje uvozovky, zachová řádky a BOM', () => {
    expect(csvCell('a;"b"\nc')).toBe('"a;""b""\nc"');
    const csv = inquiriesCsv([
      {
        id: 'id',
        createdAt: new Date('2026-10-01T12:00:00Z'),
        name: 'Jiří Novák',
        email: 'jiri@example.test',
        phone: null,
        jobType: 'Kuchyně',
        description: 'Dubový stůl',
        status: 'NEW',
      },
    ]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('Jiří Novák');
    expect(csv).toContain('"Nová"');
    expect(csv).toContain('\r\n');
  });
});
