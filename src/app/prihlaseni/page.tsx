import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { currentAdmin } from '@/lib/auth';
import { Brand } from '@/components/ui';
import { LoginForm } from '@/components/login-form';
export const dynamic = 'force-dynamic';
export default async function LoginPage() {
  if (await currentAdmin()) redirect('/admin');
  return (
    <div className="login-page">
      <Brand />
      <main id="main" className="login-card">
        <span className="login-icon">
          <LockKeyhole size={26} />
        </span>
        <p className="eyebrow">VŠECHNY POPTÁVKY NA JEDNOM MÍSTĚ</p>
        <h1>Vítejte zpátky.</h1>
        <p className="muted">Přihlaste se do administrace své firmy.</p>
        <LoginForm />
        <Link className="back-link" href="/">
          <ArrowLeft size={16} /> Zpět na poptávkový formulář
        </Link>
      </main>
      <p className="login-footnote">Přístup pouze pro oprávněného správce firmy.</p>
    </div>
  );
}
