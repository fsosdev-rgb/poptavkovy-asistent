import 'server-only';
import { db } from './db';
import { HttpError } from './http';
import { hashPassword } from './password';
import { teamCreateSchema, teamUpdateSchema, teamSelect } from './team-validation';
import type { Prisma } from '@/generated/prisma/client';

async function assertManager(tx: Prisma.TransactionClient, actorId: string) {
  const actor = await tx.admin.findUnique({ where: { id: actorId } });
  if (!actor?.active || actor.role !== 'ADMIN')
    throw new HttpError(403, 'Správu týmu může měnit pouze aktivní správce.');
}
export async function createTeamMember(actorId: string, input: unknown) {
  const parsed = teamCreateSchema.safeParse(input);
  if (!parsed.success) throw new HttpError(422, parsed.error.issues[0].message);
  const { password, ...data } = parsed.data;
  const passwordHash = await hashPassword(password);
  try {
    return await db.$transaction(async (tx) => {
      await assertManager(tx, actorId);
      return tx.admin.create({ data: { ...data, passwordHash }, select: teamSelect });
    });
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002')
      throw new HttpError(409, 'Účet s tímto e-mailem už existuje.');
    throw error;
  }
}
export async function updateTeamMember(actorId: string, id: string, input: unknown) {
  const parsed = teamUpdateSchema.safeParse(input);
  if (!parsed.success) throw new HttpError(422, parsed.error.issues[0].message);
  const { password, ...data } = parsed.data;
  const passwordHash = password ? await hashPassword(password) : undefined;
  return db.$transaction(async (tx) => {
    await assertManager(tx, actorId);
    const target = await tx.admin.findUnique({ where: { id } });
    if (!target) throw new HttpError(404, 'Člen týmu nebyl nalezen.');
    if (actorId === id && (!data.active || data.role !== 'ADMIN'))
      throw new HttpError(422, 'Vlastní účet nelze deaktivovat ani mu odebrat správu týmu.');
    if (target.active && target.role === 'ADMIN' && (!data.active || data.role !== 'ADMIN')) {
      const count = await tx.admin.count({ where: { role: 'ADMIN', active: true } });
      if (count <= 1) throw new HttpError(422, 'V týmu musí zůstat alespoň jeden aktivní správce.');
    }
    const member = await tx.admin.update({
      where: { id },
      data: { ...data, ...(passwordHash ? { passwordHash } : {}) },
      select: teamSelect,
    });
    if (!data.active || passwordHash || target.role !== data.role)
      await tx.session.deleteMany({ where: { adminId: id } });
    return member;
  });
}
