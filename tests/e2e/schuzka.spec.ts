import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';

test.use({ serviceWorkers: 'block' });

test('schůzka bez internetu: najít příruby, otevřít výkres a předat práci Janě', async ({
  page,
  context,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const externalOrigins = new Set<string>();
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    externalOrigins.add(url.origin);
    return route.abort('internetdisconnected');
  });

  await page.goto('/prihlaseni');
  await page.getByLabel('E-mail správce').fill('e2e@example.test');
  await page.getByLabel('Heslo').fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page).toHaveURL('/admin');
  await page.getByRole('navigation').getByRole('link', { name: 'Poptávky', exact: true }).click();
  const title = '120 ocelových přírub';
  await page.getByRole('searchbox').fill(title);
  await page.getByRole('button', { name: 'Filtrovat' }).click();
  await page
    .getByRole('link')
    .filter({ has: page.getByText(title, { exact: true }) })
    .click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await expect(page.getByLabel('Na koho čekáme')).toHaveValue('CUSTOMER');
  await expect(page.getByLabel('Soukromé poznámky')).toHaveValue(/rozteč/i);

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('link', { name: /Stáhnout .*\.pdf/i }).click();
  const download = await downloadEvent;
  const file = await download.path();
  expect(file).toBeTruthy();
  expect((await PDFDocument.load(await readFile(file!))).getPageCount()).toBe(1);

  await page.getByLabel('Vyřizuje', { exact: true }).selectOption({ label: 'Jana Novotná' });
  await page.getByLabel('Na koho čekáme').selectOption('TEAM');
  await page.getByRole('button', { name: 'Uložit přiřazení a čekání' }).click();
  await expect(page.getByText('Přiřazení a čekání byly uloženy.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Historie změn' })).toContainText('Jana Novotná');
  const step = 'Potvrdit termín výroby';
  const notes = page.getByLabel('Soukromé poznámky');
  const confirmation = 'Zákazník potvrdil vodorovnou rozteč 136 mm.';
  await notes.fill(`${await notes.inputValue()}\n${confirmation}`);
  await page.getByLabel('Další krok', { exact: true }).fill(step);
  await page.getByRole('button', { name: 'Uložit poznámky a krok' }).click();
  await expect(page.getByText('Poznámky a další krok byly uloženy.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Vyřizuje').locator('option:checked')).toHaveText('Jana Novotná');
  await expect(page.getByLabel('Na koho čekáme')).toHaveValue('TEAM');
  await expect(page.getByLabel('Další krok', { exact: true })).toHaveValue(step);
  await expect(notes).toHaveValue(/136 mm/);
  expect([...externalOrigins]).toEqual([]);
});
