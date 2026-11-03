import Link from 'next/link';
import { Download, Search, SlidersHorizontal, X } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiryWhere, pageNumber, queryValue } from '@/lib/query';
import { statusLabels, statuses } from '@/lib/validation';
import { waitingLabels } from '@/lib/workflow';
import '@/components/workflow.css';
import { InquiryTable } from '@/components/inquiry-table';
export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    page?: string | string[];
    reminders?: string | string[];
    assigned?: string | string[];
    open?: string | string[];
    waiting?: string | string[];
  }>;
}) {
  const admin = await requireAdmin();
  const raw = await searchParams;
  const params = {
    assigned: queryValue(raw.assigned),
    open: queryValue(raw.open) === '1',
    waiting: queryValue(raw.waiting),
    adminId: admin.id,
    q: queryValue(raw.q).slice(0, 100),
    status: queryValue(raw.status),
    page: queryValue(raw.page),
    reminders: queryValue(raw.reminders) === '1',
  };
  const where = inquiryWhere(params);
  const members = await db.admin.findMany({
    select: { id: true, name: true, email: true, active: true },
    orderBy: { name: 'asc' },
  });
  const count = await db.inquiry.count({ where });
  const pages = Math.max(1, Math.ceil(count / 10));
  const page = Math.min(pageNumber(params.page), pages);
  const rows = await db.inquiry.findMany({
    where,
    include: { assignedTo: { select: { name: true, email: true, active: true } } },
    orderBy: params.reminders
      ? [{ nextStepDate: 'asc' }, { createdAt: 'asc' }]
      : { createdAt: 'desc' },
    take: 10,
    skip: (page - 1) * 10,
  });
  const search = new URLSearchParams({
    ...(params.q ? { q: params.q.slice(0, 100) } : {}),
    ...(params.status ? { status: params.status } : {}),
    ...(params.open ? { open: '1' } : {}),
    ...(params.assigned ? { assigned: params.assigned } : {}),
    ...(params.waiting ? { waiting: params.waiting } : {}),
    ...(params.reminders ? { reminders: '1' } : {}),
  });
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OD PRVNÍ ZPRÁVY K HOTOVÉ PRÁCI</p>
          <h1>
            {params.reminders ? 'Připomínky' : 'Poptávky'}
            <span className="heading-dot">.</span>
          </h1>
          <p>
            {params.reminders
              ? 'Další kroky od nejbližšího termínu. Dokončené poptávky se nezobrazují.'
              : 'Všechny zákaznické zprávy na jednom místě.'}
          </p>
        </div>
        <a className="button secondary" href={`/api/admin/export?${search}`}>
          <Download size={17} /> Exportovat CSV
        </a>
      </div>
      <section className="card table-card">
        <div className="filter-tabs">
          <Link href="/admin/poptavky" className={!params.status ? 'selected' : ''}>
            Všechny poptávky
          </Link>
          {statuses.map((status) => (
            <Link
              key={status}
              className={params.status === status ? 'selected' : ''}
              href={`/admin/poptavky?${new URLSearchParams({ ...(params.q ? { q: params.q } : {}), status })}`}
            >
              {statusLabels[status]}
            </Link>
          ))}
        </div>
        <form className="filters workflow-filters" action="/admin/poptavky">
          {params.open && <input type="hidden" name="open" value="1" />}
          {params.reminders && <input type="hidden" name="reminders" value="1" />}
          <div className="search-input">
            <Search size={18} />
            <input
              aria-label="Hledat poptávky"
              type="search"
              name="q"
              maxLength={100}
              placeholder="Hledat firmu, jméno, e-mail nebo zakázku…"
              defaultValue={params.q}
            />
          </div>
          <label className="sr-only" htmlFor="status">
            Stav poptávky
          </label>
          <select
            id="status"
            name="status"
            defaultValue={params.status ?? ''}
            disabled={
              params.open || params.reminders || ['TEAM', 'CUSTOMER'].includes(params.waiting)
            }
          >
            <option value="">Všechny stavy</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="assigned-filter">
            Filtrovat podle kolegy
          </label>
          <select id="assigned-filter" name="assigned" defaultValue={params.assigned}>
            <option value="">Všichni kolegové</option>
            <option value="me">Moje poptávky</option>
            <option value="unassigned">Nepřiřazeno</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name || m.email}
                {m.active ? '' : ' (neaktivní)'}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="waiting-filter">
            Filtrovat čekání
          </label>
          <select id="waiting-filter" name="waiting" defaultValue={params.waiting}>
            <option value="">Všechna čekání</option>
            {(['TEAM', 'CUSTOMER'] as const).map((value) => (
              <option key={value} value={value}>
                {waitingLabels[value]}
              </option>
            ))}
          </select>
          <button className="button secondary">
            <SlidersHorizontal size={16} /> Filtrovat
          </button>
          {(params.q ||
            params.status ||
            params.reminders ||
            params.assigned ||
            params.waiting ||
            params.open) && (
            <Link href="/admin/poptavky" className="icon-button" aria-label="Zrušit filtry">
              <X size={18} />
            </Link>
          )}
        </form>
        <InquiryTable
          rows={rows}
          filtered={Boolean(
            params.q ||
            params.status ||
            params.reminders ||
            params.assigned ||
            params.waiting ||
            params.open,
          )}
        />
        <div className="table-footer">
          <span>
            {count} poptávek · Strana {page} z {pages}
          </span>
          <div className="pagination">
            {page > 1 && (
              <Link
                className="button secondary compact"
                href={`/admin/poptavky?${search}&page=${page - 1}`}
              >
                Předchozí
              </Link>
            )}
            {page < pages && (
              <Link
                className="button secondary compact"
                href={`/admin/poptavky?${search}&page=${page + 1}`}
              >
                Další
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
