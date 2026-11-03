import { requireAdmin } from '@/lib/auth';
import { getConfig } from '@/lib/config';
import { AdminShell } from '@/components/admin-shell';
export const dynamic = 'force-dynamic';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const c = getConfig();
  return (
    <AdminShell
      company={c.COMPANY_NAME}
      email={admin.email}
      role={admin.role}
      name={admin.name}
      demo={c.EMAIL_MODE === 'demo'}
    >
      {children}
    </AdminShell>
  );
}
