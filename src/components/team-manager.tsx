'use client';
import { useState } from 'react';
import { useHydrated } from './use-hydrated';
import { useRouter } from 'next/navigation';
import { teamCreateSchema, teamUpdateSchema, type TeamPerson } from '@/lib/team-validation';
import styles from './team-manager.module.css';

async function save(url: string, method: string, body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Změnu se nepodařilo uložit.');
}
function MemberEditor({ member, self }: { member: TeamPerson; self: boolean }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [name, setName] = useState(member.name || member.email);
  const [role, setRole] = useState(member.role);
  const [active, setActive] = useState(member.active);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const prefix = `member-${member.id}`;
  return (
    <form
      method="post"
      className={`card ${styles.member}`}
      onSubmit={async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        const parsed = teamUpdateSchema.safeParse({ name, role, active, password });
        if (!parsed.success) {
          setError(parsed.error.issues[0].message);
          return;
        }
        if ((member.active && !active) || password || member.role !== role) {
          if (
            !window.confirm(
              'Uložit změny přístupu? Dotčený kolega bude odhlášen. Nové heslo je třeba předat osobně nebo jinou bezpečnou cestou.',
            )
          )
            return;
        }
        setBusy(true);
        try {
          await save(`/api/admin/tym/${member.id}`, 'PATCH', parsed.data);
          setPassword('');
          setMessage('Změny člena týmu byly uloženy.');
          if (self && password) router.replace('/prihlaseni');
          router.refresh();
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Změnu se nepodařilo uložit.');
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className={styles.heading}>
        <h2>
          {member.name || member.email}
          {self ? ' · vy' : ''}
        </h2>
        <span className={member.active ? styles.active : styles.inactive}>
          {member.active ? 'Aktivní' : 'Deaktivovaný'}
        </span>
      </div>
      <p className={styles.email}>{member.email}</p>
      <fieldset disabled={!hydrated || busy} className={styles.fields}>
        <div className="field">
          <label htmlFor={`${prefix}-name`}>Jméno kolegy</label>
          <input
            id={`${prefix}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <div className="field">
          <label htmlFor={`${prefix}-role`}>Oprávnění</label>
          <select
            id={`${prefix}-role`}
            value={role}
            onChange={(e) => setRole(e.target.value as TeamPerson['role'])}
            disabled={self}
          >
            <option value="MEMBER">Člen týmu</option>
            <option value="ADMIN">Správce</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${prefix}-password`}>
            Nové heslo <small>jen při změně</small>
          </label>
          <input
            id={`${prefix}-password`}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={12}
            maxLength={256}
          />
          <p className="field-hint">Prázdné pole ponechá stávající heslo.</p>
        </div>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            disabled={self}
          />
          Povolený přístup
        </label>
        <button className="button secondary" type="submit">
          {busy ? 'Ukládám…' : 'Uložit člena týmu'}
        </button>
      </fieldset>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="success-text">
          {message}
        </p>
      )}
    </form>
  );
}
export function TeamManager({ members, actorId }: { members: TeamPerson[]; actorId: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  return (
    <div className={styles.layout}>
      <section className={`card ${styles.explanation}`}>
        <h2>Jak fungují přístupy</h2>
        <p>
          Člen týmu vidí všechny poptávky, fotografie, dokumenty i interní poznámky jedné firmy a
          může je upravovat, přidělovat a exportovat. Správce navíc zakládá a spravuje účty.
        </p>
        <p>
          Deaktivovaný účet se nemůže přihlásit a jeho relace se zruší. Poptávky a historie
          zůstávají zachované; případné rozpracované úkoly předejte aktivnímu kolegovi.
        </p>
      </section>
      <form
        method="post"
        className={`card ${styles.member}`}
        onSubmit={async (event) => {
          event.preventDefault();
          setError('');
          setMessage('');
          const form = event.currentTarget;
          const values = new FormData(form);
          const parsed = teamCreateSchema.safeParse(Object.fromEntries(values));
          if (!parsed.success) {
            setError(parsed.error.issues[0].message);
            return;
          }
          setBusy(true);
          try {
            await save('/api/admin/tym', 'POST', parsed.data);
            form.reset();
            setMessage('Účet byl vytvořen. Předejte kolegovi e-mail a heslo bezpečnou cestou.');
            router.refresh();
          } catch (error) {
            setError(error instanceof Error ? error.message : 'Účet se nepodařilo vytvořit.');
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2>Přidat kolegu</h2>
        <fieldset disabled={!hydrated || busy} className={styles.fields}>
          <div className="field">
            <label htmlFor="team-new-name">Jméno nového kolegy</label>
            <input
              id="team-new-name"
              name="name"
              minLength={2}
              maxLength={100}
              required
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="team-new-email">E-mail nového kolegy</label>
            <input
              id="team-new-email"
              name="email"
              type="email"
              maxLength={254}
              required
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="team-new-password">Heslo nového kolegy</label>
            <input
              id="team-new-password"
              name="password"
              type="password"
              minLength={12}
              maxLength={256}
              autoComplete="new-password"
              required
            />
            <p className="field-hint">Alespoň 12 znaků. Heslo se e-mailem neposílá.</p>
          </div>
          <div className="field">
            <label htmlFor="team-new-role">Oprávnění nového kolegy</label>
            <select id="team-new-role" name="role" defaultValue="MEMBER">
              <option value="MEMBER">Člen týmu</option>
              <option value="ADMIN">Správce</option>
            </select>
          </div>
          <button className="button primary" type="submit">
            {busy ? 'Vytvářím…' : 'Vytvořit účet'}
          </button>
        </fieldset>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="success-text">
            {message}
          </p>
        )}
      </form>
      <section className={styles.members} aria-label="Členové týmu">
        {members.map((member) => (
          <MemberEditor key={member.id} member={member} self={member.id === actorId} />
        ))}
      </section>
    </div>
  );
}
