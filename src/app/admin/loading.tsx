export default function Loading() {
  return (
    <div className="loading-state" role="status" aria-label="Načítání">
      <div className="skeleton skeleton-heading" />
      <div className="stats-grid">
        {[1, 2, 3].map((n) => (
          <div key={n} className="skeleton skeleton-stat" />
        ))}
      </div>
      <div className="skeleton skeleton-table" />
      <span className="sr-only">Načítáme poptávky…</span>
    </div>
  );
}
