import { test, expect } from '@playwright/test';
import sharp from 'sharp';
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
    (await request.get('/api/admin/fotografie/15e47f59-1088-4710-88ba-c1ae28a448c7')).status(),
  ).toBe(401);
  expect(
    (
      await request.patch('/api/admin/poptavky/15e47f59-1088-4710-88ba-c1ae28a448c7/plan', {
        headers: { origin },
        data: { privateNotes: 'test', nextStep: '', nextStepDate: '' },
      })
    ).status(),
  ).toBe(401);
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
  request,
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
  const picture = await sharp({
    create: { width: 120, height: 80, channels: 3, background: '#b84d29' },
  })
    .jpeg()
    .toBuffer();
  await page
    .getByLabel('Fotografie k poptávce')
    .setInputFiles({ name: 'ukazka.jpg', mimeType: 'image/jpeg', buffer: picture });
  await expect(page.getByAltText('Náhled fotografie 1')).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByAltText('Náhled fotografie 1')
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBe(120);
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
  const photoUrl = await page
    .getByRole('link', { name: 'Otevřít fotografii 1', exact: true })
    .getAttribute('href');
  expect((await request.get(photoUrl!)).status()).toBe(401);
  const photoResponse = await page.request.get(photoUrl!);
  expect(photoResponse.status()).toBe(200);
  expect(photoResponse.headers()['content-type']).toBe('image/jpeg');
  expect(photoResponse.headers()['cache-control']).toContain('no-store');
  expect((await sharp(await photoResponse.body()).metadata()).width).toBe(120);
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
  const plan = {
    privateNotes: 'Soukromá domluva: dub, zaměření příští týden.',
    nextStep: 'Zavolat E2E zákazníkovi',
    nextStepDate: '2020-01-01',
  };
  await page.getByLabel('Soukromé poznámky').fill(plan.privateNotes);
  await page.getByLabel('Další krok', { exact: true }).fill(plan.nextStep);
  await page.getByLabel('Termín dalšího kroku').fill(plan.nextStepDate);
  await page.getByRole('button', { name: 'Uložit poznámky a krok' }).click();
  await expect(page.getByText('Poznámky a další krok byly uloženy.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Soukromé poznámky')).toHaveValue(plan.privateNotes);
  await expect(page.getByLabel('Termín dalšího kroku')).toHaveValue(plan.nextStepDate);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/detail-planning.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(page.getByLabel('Soukromé poznámky')).toBeVisible();
  await page.screenshot({ path: 'test-results/detail-planning-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1050 });
  const privateCsv = await page.request.get('/api/admin/export?q=E2E&reminders=1');
  expect(await privateCsv.text()).toContain('E2E Řemeslník');
  expect(await privateCsv.text()).not.toContain(plan.privateNotes);
  expect(
    (
      await page.request.patch(`/api/admin/poptavky/${id}/plan`, {
        headers: { origin: 'https://evil.test' },
        data: plan,
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.patch(`/api/admin/poptavky/${id}/plan`, {
        headers: { origin },
        data: { ...plan, nextStepDate: '2026-02-30' },
      })
    ).status(),
  ).toBe(422);
  await page.goto('/admin');
  const reminder = page
    .getByRole('region', { name: 'Připomínky' })
    .getByRole('link')
    .filter({ hasText: plan.nextStep });
  await expect(reminder).toContainText('Po termínu');
  await page.screenshot({ path: 'test-results/dashboard-reminders.png', fullPage: true });
  expect(await (await page.request.get('/api/admin/export?reminders=1&q=E2E')).text()).toContain(
    'E2E Řemeslník',
  );
  await page.request.patch(`/api/admin/poptavky/${id}`, {
    headers: { origin },
    data: { status: 'DONE' },
  });
  await page.reload();
  await expect(reminder).toHaveCount(0);
  expect(
    await (await page.request.get('/api/admin/export?reminders=1&q=E2E')).text(),
  ).not.toContain('E2E Řemeslník');
  await page.request.patch(`/api/admin/poptavky/${id}`, {
    headers: { origin },
    data: { status: 'IN_PROGRESS' },
  });
  await page.reload();
  await expect(reminder).toBeVisible();
  await reminder.click();
  await expect(page.getByRole('heading', { name: 'Vaše poznámky a další krok' })).toBeVisible();
  await page.getByRole('button', { name: 'Zrušit připomínku' }).click();
  await page.getByRole('button', { name: 'Uložit poznámky a krok' }).click();
  await expect(page.getByText('Poznámky a další krok byly uloženy.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Termín dalšího kroku')).toHaveValue('');
  await expect(page.getByLabel('Soukromé poznámky')).toHaveValue(plan.privateNotes);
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
