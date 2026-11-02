'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="error-page">
      <h1>Něco se nepodařilo načíst.</h1>
      <p>Obnovte zobrazení. Pokud chyba přetrvává, kontaktujte správce aplikace.</p>
      <button className="button primary" onClick={reset}>
        Zkusit znovu
      </button>
    </main>
  );
}
