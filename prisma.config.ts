import 'dotenv/config';
import { defineConfig } from 'prisma/config';
import { resolve } from 'node:path';
const url = process.env.DATABASE_URL ?? 'file:./prisma/demo.db';
// CLI i runtime používají stejnou SQLite cestu relativní ke kořeni projektu.
const resolvedUrl = url.startsWith('file:') ? `file:${resolve(url.slice(5))}` : url;
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: resolvedUrl },
});
