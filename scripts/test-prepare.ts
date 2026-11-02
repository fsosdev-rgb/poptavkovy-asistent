import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const password = process.env.E2E_ADMIN_PASSWORD;
if (!password || password.length < 12) {
  throw new Error('Přípravu testů spusťte přes pnpm test:e2e; chybí dočasné testovací heslo.');
}
// Pevná izolovaná cesta: testy nikdy nemažou demo nebo uživatelskou DB.
const testDb = resolve('prisma/e2e.db');
for (const suffix of ['', '-wal', '-shm', '-journal']) rmSync(testDb + suffix, { force: true });
const env = {
  ...process.env,
  DATABASE_URL: `file:${testDb}`,
  EMAIL_MODE: 'demo',
  ADMIN_EMAIL: 'e2e@example.test',
  ADMIN_PASSWORD: password,
  APP_URL: 'http://127.0.0.1:3100',
  COOKIE_SECURE: 'false',
};
// Spouštíme Node přímo: Windows nemůže přes execFileSync spustit pnpm.cmd.
execFileSync(process.execPath, ['--import', 'tsx', 'scripts/ensure-db.ts'], {
  env,
  stdio: 'inherit',
});
execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], {
  env,
  stdio: 'inherit',
});
execFileSync(process.execPath, ['--import', 'tsx', 'prisma/seed.ts'], { env, stdio: 'inherit' });
execFileSync(process.execPath, ['--import', 'tsx', 'scripts/create-admin.ts'], {
  env,
  stdio: 'inherit',
});
