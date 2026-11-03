import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  count: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  deleteMany: vi.fn(),
  hash: vi.fn(),
}));
vi.mock('@/lib/db', () => ({
  db: {
    $transaction: async (fn: (tx: unknown) => unknown) =>
      fn({
        admin: {
          findUnique: mocks.findUnique,
          count: mocks.count,
          create: mocks.create,
          update: mocks.update,
        },
        session: { deleteMany: mocks.deleteMany },
      }),
  },
}));
vi.mock('@/lib/password', () => ({ hashPassword: mocks.hash }));
import { createTeamMember, updateTeamMember } from '@/lib/team';
import { teamCreateSchema, teamSelect } from '@/lib/team-validation';
const manager = { id: 'manager', active: true, role: 'ADMIN' };
const member = { id: 'member', active: true, role: 'MEMBER' };
const update = { name: 'Jana Kolegová', active: true, role: 'MEMBER' };
beforeEach(() => {
  vi.resetAllMocks();
  mocks.hash.mockResolvedValue('hashed');
});
describe('správa týmových přístupů', () => {
  it('odmítne člena týmu i deaktivovaného správce před změnou účtu', async () => {
    for (const actor of [member, { ...manager, active: false }]) {
      mocks.findUnique.mockResolvedValueOnce(actor);
      await expect(updateTeamMember('actor', 'member', update)).rejects.toMatchObject({
        status: 403,
      });
    }
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('neumožní správci odebrat vlastní přístup nebo roli', async () => {
    for (const input of [{ ...update, active: false, role: 'ADMIN' }, update]) {
      mocks.findUnique.mockResolvedValueOnce(manager).mockResolvedValueOnce(manager);
      await expect(updateTeamMember('manager', 'manager', input)).rejects.toMatchObject({
        status: 422,
      });
    }
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('chrání posledního aktivního správce', async () => {
    mocks.findUnique
      .mockResolvedValueOnce(manager)
      .mockResolvedValueOnce({ ...manager, id: 'other' });
    mocks.count.mockResolvedValue(1);
    await expect(updateTeamMember('manager', 'other', update)).rejects.toMatchObject({
      status: 422,
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('při deaktivaci zruší relace a nemaže účet ani jeho vazby', async () => {
    mocks.findUnique.mockResolvedValueOnce(manager).mockResolvedValueOnce(member);
    mocks.update.mockResolvedValue({ ...member, active: false });
    await updateTeamMember('manager', 'member', { ...update, active: false });
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'member' }, data: { ...update, active: false } }),
    );
    expect(mocks.deleteMany).toHaveBeenCalledWith({ where: { adminId: 'member' } });
  });
  it('reset hesla uloží pouze hash a odhlásí existující relace', async () => {
    mocks.findUnique.mockResolvedValueOnce(manager).mockResolvedValueOnce(member);
    await updateTeamMember('manager', 'member', { ...update, password: 'temporary-password-long' });
    expect(mocks.hash).toHaveBeenCalledWith('temporary-password-long');
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { ...update, passwordHash: 'hashed' }, select: teamSelect }),
    );
    expect(mocks.deleteMany).toHaveBeenCalledOnce();
  });
  it('běžná změna jména ponechá heslo a relace', async () => {
    mocks.findUnique.mockResolvedValueOnce(manager).mockResolvedValueOnce(member);
    await updateTeamMember('manager', 'member', { ...update, password: '' });
    expect(mocks.hash).not.toHaveBeenCalled();
    expect(mocks.deleteMany).not.toHaveBeenCalled();
  });
  it('odebrání správy jinému správci ruší jeho relace', async () => {
    mocks.findUnique
      .mockResolvedValueOnce(manager)
      .mockResolvedValueOnce({ ...manager, id: 'other' });
    mocks.count.mockResolvedValue(2);
    await updateTeamMember('manager', 'other', update);
    expect(mocks.deleteMany).toHaveBeenCalledWith({ where: { adminId: 'other' } });
  });
  it('vytvoří účet s hashem a omezeným výstupem', async () => {
    mocks.findUnique.mockResolvedValueOnce(manager);
    await createTeamMember('manager', {
      name: 'Jana',
      email: 'JANA@example.test',
      role: 'MEMBER',
      password: 'temporary-password-long',
    });
    expect(mocks.create).toHaveBeenCalledWith({
      data: { name: 'Jana', email: 'jana@example.test', role: 'MEMBER', passwordHash: 'hashed' },
      select: teamSelect,
    });
    expect(teamSelect).not.toHaveProperty('passwordHash');
  });
  it('vrátí srozumitelnou chybu duplicitního účtu', async () => {
    mocks.findUnique.mockResolvedValueOnce(manager);
    mocks.create.mockRejectedValue({ code: 'P2002' });
    await expect(
      createTeamMember('manager', {
        name: 'Jana',
        email: 'jana@example.test',
        role: 'MEMBER',
        password: 'temporary-password-long',
      }),
    ).rejects.toMatchObject({ status: 409 });
  });
  it('odmítne krátké heslo a neznámá pole', () => {
    expect(
      teamCreateSchema.safeParse({
        name: 'Jana',
        email: 'jana@example.test',
        role: 'MEMBER',
        password: 'short',
      }).success,
    ).toBe(false);
    expect(
      teamCreateSchema.safeParse({
        name: 'Jana',
        email: 'jana@example.test',
        role: 'MEMBER',
        password: 'temporary-password-long',
        passwordHash: 'injected',
      }).success,
    ).toBe(false);
  });
});
