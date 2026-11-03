'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, LoaderCircle, NotebookPen } from 'lucide-react';
import { planningSchema } from '@/lib/planning';
import { useHydrated } from './use-hydrated';
export function PlanningEditor({
  id,
  privateNotes,
  nextStep,
  nextStepDate,
  completed,
  updatedAt,
}: {
  id: string;
  privateNotes: string;
  nextStep: string;
  nextStepDate: string | null;
  completed: boolean;
  updatedAt?: string;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [values, setValues] = useState({
    privateNotes,
    nextStep,
    nextStepDate: nextStepDate ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const parsed = planningSchema.safeParse(values);
    if (!parsed.success) {
      setFailed(true);
      setMessage(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/poptavky/${id}/plan`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...parsed.data, expectedUpdatedAt: updatedAt }),
      });
      const result = await response.json();
      setFailed(!response.ok);
      setMessage(response.ok ? 'Poznámky a další krok byly uloženy.' : result.error);
      if (response.ok) router.refresh();
    } catch {
      setFailed(true);
      setMessage('Uložení se nezdařilo. Vaše změny zůstaly ve formuláři, zkuste to znovu.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card detail-card">
      <div className="section-heading">
        <div>
          <h2>
            <NotebookPen size={19} aria-hidden="true" /> Vaše poznámky a další krok
          </h2>
          <p>Jen pro firmu. Zákazník tyto údaje neuvidí.</p>
        </div>
      </div>
      <form onSubmit={save} className="planning-editor">
        <fieldset disabled={busy || !hydrated}>
          <div className="field">
            <label htmlFor="private-notes">Soukromé poznámky</label>
            <textarea
              id="private-notes"
              rows={4}
              maxLength={10000}
              value={values.privateNotes}
              placeholder="Co jste si domluvili? Materiál, rozměry, důležité podrobnosti…"
              onChange={(e) => {
                setValues({ ...values, privateNotes: e.target.value });
                setMessage('');
              }}
            />
          </div>
          <div className="planning-fields">
            <div className="field">
              <label htmlFor="next-step">Další krok</label>
              <input
                id="next-step"
                maxLength={200}
                value={values.nextStep}
                placeholder="Například zavolat a domluvit zaměření"
                onChange={(e) => {
                  setValues({ ...values, nextStep: e.target.value });
                  setMessage('');
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="next-step-date">Termín dalšího kroku</label>
              <input
                id="next-step-date"
                type="date"
                min="2000-01-01"
                max="2100-12-31"
                value={values.nextStepDate}
                onChange={(e) => {
                  setValues({ ...values, nextStepDate: e.target.value });
                  setMessage('');
                }}
              />
            </div>
          </div>
          <p className="field-hint">
            {completed
              ? 'Dokončená poptávka se v připomínkách nezobrazuje. Poznámky a termín zůstávají uložené.'
              : 'Připomínku uvidíte v přehledu. E-mail ani SMS se při dosažení termínu neposílá.'}
          </p>
          <div className="planning-actions">
            <button className="button primary" type="submit">
              {busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />} Uložit
              poznámky a krok
            </button>
            {(values.nextStep || values.nextStepDate) && (
              <button
                className="button secondary"
                type="button"
                onClick={() => {
                  setValues({ ...values, nextStep: '', nextStepDate: '' });
                  setFailed(false);
                  setMessage('Připomínka bude zrušena po uložení.');
                }}
              >
                Zrušit připomínku
              </button>
            )}
          </div>
        </fieldset>
        {message && (
          <p className={failed ? 'field-error' : 'success-text'} role={failed ? 'alert' : 'status'}>
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
