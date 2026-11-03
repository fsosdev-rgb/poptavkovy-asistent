'use client';
import { useState } from 'react';
import { useHydrated } from './use-hydrated';
import { useRouter } from 'next/navigation';
import { ArrowRight, LoaderCircle } from 'lucide-react';
export function LoginForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error);
      else {
        router.replace('/admin');
        router.refresh();
      }
    } catch {
      setError('Připojení se nezdařilo. Zkuste to prosím znovu.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form method="post" onSubmit={submit} className="login-form">
      <div className="field">
        <label htmlFor="email">E-mail správce</label>
        <input
          type="email"
          name="email"
          id="email"
          autoComplete="username"
          maxLength={254}
          required
          placeholder="vas@email.cz"
        />
      </div>
      <div className="field">
        <label htmlFor="password">Heslo</label>
        <input
          type="password"
          name="password"
          id="password"
          autoComplete="current-password"
          maxLength={256}
          required
          placeholder="Vaše heslo"
        />
      </div>
      {error && (
        <div role="alert" className="alert error">
          {error}
        </div>
      )}
      <button className="button primary" disabled={!hydrated || busy}>
        {busy ? (
          <>
            <LoaderCircle size={18} className="spin" /> Přihlašujeme…
          </>
        ) : (
          <>
            Přihlásit se <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}
