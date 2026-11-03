import { loginSchema } from '@/lib/validation';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { createSession } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { rateLimiter, clientKey, fingerprint } from '@/lib/rate-limit';
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    if (!rateLimiter.take(`login:${clientKey(request)}`, 10, 15 * 60 * 1000))
      throw new HttpError(429, 'Příliš mnoho pokusů. Zkuste to za 15 minut.');
    const input = loginSchema.safeParse(await readJson(request, 4000));
    if (!input.success) throw new HttpError(400, 'Zadejte platný e-mail a heslo.');
    if (!rateLimiter.take(`account:${fingerprint(input.data.email)}`, 10, 15 * 60 * 1000))
      throw new HttpError(429, 'Příliš mnoho pokusů. Zkuste to za 15 minut.');
    const admin = await db.admin.findUnique({ where: { email: input.data.email } });
    const dummyHash = 'scrypt:00000000000000000000000000000000:' + '0'.repeat(128);
    const valid = await verifyPassword(input.data.password, admin?.passwordHash ?? dummyHash);
    if (!admin || !admin.active || !valid) throw new HttpError(401, 'Nesprávný e-mail nebo heslo.');
    await createSession(admin.id);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
