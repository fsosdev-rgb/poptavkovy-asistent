import Link from 'next/link';
import { ArrowUpRight, Inbox, Layers3 } from 'lucide-react';
import { statusLabels } from '@/lib/validation';
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-icon">
        <Layers3 size={23} strokeWidth={1.8} />
      </span>
      <span>
        Poptávkový
        <span className="brand-second">
          asistent<span className="brand-dot">.</span>
        </span>
      </span>
    </Link>
  );
}
export function StatusBadge({ status }: { status: keyof typeof statusLabels }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      <span />
      {statusLabels[status]}
    </span>
  );
}
export function EmptyState({
  title = 'Zatím tu není žádná poptávka',
  text = 'Jakmile zákazník vyplní formulář, jeho poptávka se objeví tady.',
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Inbox size={30} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      <Link className="text-link" href="/">
        Otevřít poptávkový formulář <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
export function formatDate(date: Date, time = false) {
  return new Intl.DateTimeFormat('cs-CZ', {
    timeZone: 'Europe/Prague',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    ...(time ? ({ hour: '2-digit', minute: '2-digit' } as const) : {}),
  }).format(date);
}
