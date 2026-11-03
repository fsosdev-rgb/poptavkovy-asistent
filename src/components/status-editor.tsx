'use client';
import { useState } from 'react';
import { useHydrated } from './use-hydrated';
import { useRouter } from 'next/navigation';
import { Check, LoaderCircle } from 'lucide-react';
import { statuses, statusLabels } from '@/lib/validation';
export function StatusEditor({
  id,
  status,
  updatedAt,
}: {
  id: string;
  updatedAt?: string;
  status: (typeof statuses)[number];
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setFailed(false);
    try {
      const response = await fetch(`/api/admin/poptavky/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: value, expectedUpdatedAt: updatedAt }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFailed(true);
        setMessage(data.error);
      } else {
        setMessage('Stav poptávky byl uložen.');
        router.refresh();
      }
    } catch {
      setFailed(true);
      setMessage('Změnu se nepodařilo uložit. Zkuste to znovu.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="status-editor">
      <label htmlFor="new-status">Stav poptávky</label>
      <select
        id="new-status"
        disabled={!hydrated || busy}
        value={value}
        onChange={(e) => {
          setValue(e.target.value as typeof value);
          setMessage('');
        }}
      >
        {statuses.map((s) => (
          <option value={s} key={s}>
            {statusLabels[s]}
          </option>
        ))}
      </select>
      <button className="button primary" disabled={busy || value === status}>
        {busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />} Uložit stav
      </button>
      {message && (
        <p className={failed ? 'field-error' : 'success-text'} role={failed ? 'alert' : 'status'}>
          {message}
        </p>
      )}
    </form>
  );
}
