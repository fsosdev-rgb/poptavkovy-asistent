import 'dotenv/config';
import { mkdirSync, openSync, closeSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const url = process.env.DATABASE_URL ?? 'file:./prisma/demo.db';
if (url.startsWith('file:')) {
  const path = resolve(url.slice(5));
  mkdirSync(dirname(path), { recursive: true });
  if (!existsSync(path)) closeSync(openSync(path, 'wx', 0o600));
}
