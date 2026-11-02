import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main" className="error-page">
      <p className="eyebrow">404 · TADY NIC NENÍ</p>
      <h1>Stránka nebyla nalezena.</h1>
      <p>Odkaz už nemusí být aktuální nebo byl záznam odstraněn.</p>
      <Link href="/" className="button primary">
        Zpět na úvod
      </Link>
    </main>
  );
}
