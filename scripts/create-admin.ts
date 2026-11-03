import 'dotenv/config';
import { z } from 'zod';
import { db } from '../src/lib/db';
import { hashPassword } from '../src/lib/password';
const input = z
  .object({ ADMIN_EMAIL: z.email(), ADMIN_PASSWORD: z.string().min(12).max(256) })
  .safeParse(process.env);
if (!input.success) {
  console.error('Nastavte ADMIN_EMAIL a ADMIN_PASSWORD (12–256 znaků) v .env.');
  process.exitCode = 1;
} else {
  try {
    const email = input.data.ADMIN_EMAIL.toLowerCase();
    const passwordHash = await hashPassword(input.data.ADMIN_PASSWORD);
    await db.$transaction(async (tx) => {
      const admin = await tx.admin.upsert({
        where: { email },
        create: { email, passwordHash, role: 'ADMIN', active: true },
        update: { passwordHash, role: 'ADMIN', active: true },
      });
      await tx.session.deleteMany({ where: { adminId: admin.id } });
    });
    console.info('Správce byl vytvořen nebo aktualizován. Předchozí relace byly odhlášeny.');
  } catch {
    console.error('Vytvoření správce selhalo. Ověřte migrace a konfiguraci.');
    process.exitCode = 1;
  } finally {
    await db.$disconnect();
  }
}
