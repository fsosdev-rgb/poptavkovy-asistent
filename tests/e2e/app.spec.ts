import { test, expect } from '@playwright/test';
const origin = 'http://127.0.0.1:3100';
const password = process.env.E2E_ADMIN_PASSWORD;
if (!password) throw new Error('Chybí dočasné heslo vytvořené konfigurací Playwright.');
const credentials = { email: 'e2e@example.test', password };
const valid = () => ({
  name: 'Testovací Zákazník',
  email: 'test@example.test',
  phone: '',
  jobType: 'Kuchyně',
  description: 'Poptávám dubovou kuchyňskou linku na míru.',
  privacy: true,
  website: '',
  submissionKey: crypto.randomUUID(),
});

test('nepřihlášený návštěvník nemůže číst export, detail ani měnit stav', async ({
  page,
  request,
}) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/prihlaseni/);
  await page.goto('/admin/poptavky/15e47f59-1088-4710-88ba-c1ae28a448c7');
  await expect(page).toHaveURL(/prihlaseni/);
  expect((await request.get('/api/admin/export')).status()).toBe(401);
  expect(
    (
      await request.patch('/api/admin/poptavky/15e47f59-1088-4710-88ba-c1ae28a448c7', {
        headers: { origin },
        data: { status: 'DONE' },
      })
    ).status(),
  ).toBe(401);
});

test('formulář → administrace → změna stavu → e-mailový náhled → CSV → odhlášení', async ({
  page,
}) => {
  await page.goto('/');
  await page.screenshot({ path: 'test-results/public-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Odeslat nezávaznou poptávku' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Zkontrolujte' })).toBeVisible();
  await page.getByLabel('Jméno a příjmení').fill('E2E Řemeslník');
  await page.getByLabel('E-mail', { exact: false }).fill('remeslnik@example.test');
  await page.getByLabel('Telefon').fill('+420 000 000 000');
  await page.getByLabel('Typ zakázky').selectOption('Nábytek na míru');
  await page
    .getByLabel('Co pro vás')
    .fill(
      'Potřebuji dubovou knihovnu na míru. Rozměry 240 × 220 cm. <script>alert("xss")</script>',
    );
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Odeslat nezávaznou poptávku' }).click();
  await expect(page.getByRole('heading', { name: 'Děkujeme za poptávku.' })).toBeVisible();
  await page.goto('/prihlaseni');
  await page.getByLabel('E-mail správce').fill(credentials.email);
  await page.getByLabel('Heslo').fill(credentials.password);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page).toHaveURL('/admin');
  await expect(page.getByRole('heading', { name: 'Vše pod kontrolou.' })).toBeVisible();
  const cookies = await page.context().cookies();
  const session = cookies.find((c) => c.name === 'pa_session');
  expect(session?.httpOnly).toBe(true);
  expect(session?.sameSite).toBe('Lax');
  await page.screenshot({ path: 'test-results/admin-desktop.png', fullPage: true });
  await page.getByRole('navigation').getByRole('link', { name: 'Poptávky', exact: true }).click();
  await page.getByRole('searchbox').fill('E2E Řemeslník');
  await page.getByRole('button', { name: 'Filtrovat' }).click();
  await expect(page.getByRole('table').getByText('E2E Řemeslník', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Detail poptávky od E2E Řemeslník' }).click();
  await expect(page.getByRole('heading', { name: 'Kontaktní údaje' })).toBeVisible();
  await expect(
    page.getByText('<script>alert("xss")</script>', { exact: false }).first(),
  ).toBeVisible();
  await page.getByLabel('Stav poptávky', { exact: true }).selectOption('IN_PROGRESS');
  await page.getByRole('button', { name: 'Uložit stav' }).click();
  await expect(page.getByRole('status')).toHaveText('Stav poptávky byl uložen.');
  await page.reload();
  await expect(page.getByLabel('Stav poptávky', { exact: true })).toHaveValue('IN_PROGRESS');
  await expect(page.getByText('Demo · neodesláno', { exact: true })).toHaveCount(2);
  await page.getByText('Potvrzení zákazníkovi', { exact: true }).click();
  await expect(page.locator('.email-body').first()).toContainText('vaši poptávku jsme přijali');
  await page.screenshot({ path: 'test-results/detail-desktop.png', fullPage: true });
  const csv = await page.request.get('/api/admin/export?q=E2E');
  expect(csv.status()).toBe(200);
  const bytes = await csv.body();
  expect(bytes.subarray(0, 3).toString('hex')).toBe('efbbbf');
  expect(bytes.toString('utf8')).toContain('E2E Řemeslník');
  expect(bytes.toString('utf8')).toContain('V řešení');
  expect(bytes.toString('utf8')).not.toContain('Jan Dvořák');
  const id = page.url().split('/').at(-1);
  expect(
    (
      await page.request.patch(`/api/admin/poptavky/${id}`, {
        headers: { origin: 'https://evil.test' },
        data: { status: 'DONE' },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.patch(`/api/admin/poptavky/${id}`, {
        headers: { origin },
        data: { status: 'HACKED' },
      })
    ).status(),
  ).toBe(422);
  await page.getByRole('button', { name: 'Odhlásit se' }).click();
  await expect(page).toHaveURL(/prihlaseni/);
  expect((await page.request.get('/api/admin/export')).status()).toBe(401);
});

test('server odmítá neplatná data, honeypot nic neukládá, duplicita a limit fungují', async ({
  request,
}) => {
  expect(
    (
      await request.post('/api/poptavky', {
        headers: { origin },
        data: { ...valid(), privacy: false },
      })
    ).status(),
  ).toBe(422);
  const spam = { ...valid(), name: 'SPAM Honeypot', website: 'https://spam.test' };
  expect((await request.post('/api/poptavky', { headers: { origin }, data: spam })).status()).toBe(
    201,
  );
  const data = { ...valid(), name: 'IDEMPOTENT Test', email: 'idempotent@example.test' };
  expect((await request.post('/api/poptavky', { headers: { origin }, data })).status()).toBe(201);
  expect((await request.post('/api/poptavky', { headers: { origin }, data })).status()).toBe(201);
  expect(
    (await request.post('/api/poptavky', { headers: { origin }, data: valid() })).status(),
  ).toBe(429);
  expect(
    (
      await request.post('/api/poptavky', {
        headers: { origin: 'https://evil.test' },
        data: valid(),
      })
    ).status(),
  ).toBe(403);
  expect(
    (await request.post('/api/auth/login', { headers: { origin }, data: credentials })).status(),
  ).toBe(200);
  const csv = await (await request.get('/api/admin/export')).text();
  expect(csv).not.toContain('SPAM Honeypot');
  expect(csv.match(/IDEMPOTENT Test/g)?.length).toBe(1);
});

test('mobilní formulář a navigace administrace', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByLabel('Jméno a příjmení')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
  await page.screenshot({ path: 'test-results/public-mobile.png', fullPage: true });
  await page.goto('/prihlaseni');
  await page.getByLabel('E-mail správce').fill(credentials.email);
  await page.getByLabel('Heslo').fill(credentials.password);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page).toHaveURL('/admin');
  await page.getByRole('button', { name: 'Otevřít navigaci' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Poptávky', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Poptávky.' })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
  await page.screenshot({ path: 'test-results/admin-mobile.png', fullPage: true });
});
