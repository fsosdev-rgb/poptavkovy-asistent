'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHydrated } from './use-hydrated';
import { waitingLabels, waitingValues } from '@/lib/workflow';
import './workflow.css';
export function WorkflowEditor({
  id,
  assignedToId,
  waitingFor,
  completed,
  members,
  updatedAt,
}: {
  id: string;
  updatedAt?: string;
  assignedToId: string | null;
  waitingFor: (typeof waitingValues)[number];
  completed: boolean;
  members: { id: string; name: string; email: string; active: boolean }[];
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [assigned, setAssigned] = useState(assignedToId ?? '');
  const [waiting, setWaiting] = useState(waitingFor);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch(`/api/admin/poptavky/${id}/workflow`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedToId: assigned,
          waitingFor: waiting,
          expectedUpdatedAt: updatedAt,
        }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error);
      else {
        setSuccess('Přiřazení a čekání byly uloženy.');
        router.refresh();
      }
    } catch {
      setError('Změnu se nepodařilo uložit. Zkuste to znovu.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card contact-card workflow-card">
      <h2>Předání práce</h2>
      <form onSubmit={save}>
        <fieldset disabled={!hydrated || busy}>
          <div className="field">
            <label htmlFor="assigned-to">Vyřizuje</label>
            <select id="assigned-to" value={assigned} onChange={(e) => setAssigned(e.target.value)}>
              <option value="">Nepřiřazeno</option>
              {members
                .filter((m) => m.active || m.id === assignedToId)
                .map((m) => (
                  <option key={m.id} value={m.id} disabled={!m.active}>
                    {m.name || m.email}
                    {m.active ? '' : ' (neaktivní)'}
                  </option>
                ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="waiting-for">Na koho čekáme</label>
            <select
              id="waiting-for"
              value={waiting}
              onChange={(e) => setWaiting(e.target.value as typeof waiting)}
            >
              {waitingValues.map((value) => (
                <option key={value} value={value}>
                  {waitingLabels[value]}
                </option>
              ))}
            </select>
          </div>
          <p className="field-hint">
            {completed
              ? 'Dokončená poptávka se do čekajících nezapočítává.'
              : 'Přiřazení určuje odpovědnost. Poptávku nadále vidí celý firemní tým.'}
          </p>
          <button className="button primary" type="submit">
            {busy ? 'Ukládám…' : 'Uložit přiřazení a čekání'}
          </button>
        </fieldset>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="success-text" role="status">
            {success}
          </p>
        )}
      </form>
    </section>
  );
}
