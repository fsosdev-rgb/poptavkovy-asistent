import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomBytes } from 'node:crypto';
import { db } from './db';
import { fingerprint } from './rate-limit';
import { getConfig } from './config';
import { HttpError } from './http';
const cookieName = 'pa_session';
export async function currentAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: fingerprint(token) },
    include: { admin: true },
  });
  return session && session.admin.active && session.expiresAt > new Date() ? session.admin : null;
}
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect('/prihlaseni');
  return admin;
}
export async function requireApiAdmin() {
  const admin = await currentAdmin();
  if (!admin) throw new HttpError(401, 'Pro pokračování se přihlaste.');
  return admin;
}
export async function requireManager() {
  const admin = await requireAdmin();
  if (admin.role !== 'ADMIN') redirect('/admin');
  return admin;
}
export async function requireApiManager() {
  const admin = await requireApiAdmin();
  if (admin.role !== 'ADMIN') throw new HttpError(403, 'Správu týmu může měnit pouze správce.');
  return admin;
}
export async function createSession(adminId: string) {
  const jar = await cookies();
  const old = jar.get(cookieName)?.value;
  if (old) await db.session.deleteMany({ where: { tokenHash: fingerprint(old) } });
  await db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
  await db.session.create({ data: { adminId, tokenHash: fingerprint(token), expiresAt } });
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: getConfig().COOKIE_SECURE === 'true',
    path: '/',
    expires: expiresAt,
  });
}
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: fingerprint(token) } });
  jar.delete(cookieName);
}
