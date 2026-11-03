import 'dotenv/config';
import { z } from 'zod';
import { db } from '../src/lib/db';
import { getConfig } from '../src/lib/config';
// Výchozí běh je pouze náhled. --apply je vědomé potvrzení výmazu.
const args = process.argv.slice(2);
const idIndex = args.indexOf('--id');
const id = idIndex >= 0 ? args[idIndex + 1] : undefined;
if (idIndex >= 0 && !z.uuid().safeParse(id).success) throw new Error('--id vyžaduje platné UUID.');
const cutoff = new Date(Date.now() - getConfig().RETENTION_DAYS * 86400000);
const where = id ? { id } : { createdAt: { lt: cutoff } };
try {
  const count = await db.inquiry.count({ where });
  if (args.includes('--apply')) {
    await db.inquiry.deleteMany({ where });
    await db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
    console.info(
      `Vymazáno poptávek: ${count}. Fotografie, PDF, historie změn, poznámky, termíny a e-mailové záznamy byly odstraněny spolu s nimi.`,
    );
  } else
    console.info(
      `Náhled: k výmazu ${count} poptávek včetně fotografií, PDF, historie změn, poznámek, termínů a e-mailů. Pro skutečný výmaz přidejte --apply.`,
    );
} finally {
  await db.$disconnect();
}
