import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ session: vi.fn(), cookie: vi.fn(), redirect: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: mocks.cookie }) }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));
vi.mock('@/lib/db', () => ({ db: { session: { findUnique: mocks.session } } }));
import { currentAdmin, requireApiAdmin, requireApiManager } from '@/lib/auth';
beforeEach(() => {
  vi.resetAllMocks();
  mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
});
it('deaktivovaný účet ztratí přístup i se stále platnou cookie', async () => {
  mocks.session.mockResolvedValue({
    expiresAt: new Date(Date.now() + 60000),
    admin: { active: false, role: 'ADMIN' },
  });
  expect(await currentAdmin()).toBeNull();
  await expect(requireApiAdmin()).rejects.toMatchObject({ status: 401 });
});
it('člen může pracovat s poptávkami, ale nemůže spravovat tým', async () => {
  const member = { active: true, role: 'MEMBER' };
  mocks.session.mockResolvedValue({ expiresAt: new Date(Date.now() + 60000), admin: member });
  expect(await requireApiAdmin()).toEqual(member);
  await expect(requireApiManager()).rejects.toMatchObject({ status: 403 });
});
it('aktivní správce získá oprávnění ke správě týmu', async () => {
  const manager = { active: true, role: 'ADMIN' };
  mocks.session.mockResolvedValue({ expiresAt: new Date(Date.now() + 60000), admin: manager });
  expect(await requireApiManager()).toEqual(manager);
});
