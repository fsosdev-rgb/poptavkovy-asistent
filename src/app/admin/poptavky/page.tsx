import Link from 'next/link';
import { Download, Search, SlidersHorizontal, X } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiryWhere, pageNumber, queryValue } from '@/lib/query';
import { statusLabels, statuses } from '@/lib/validation';
import { InquiryTable } from '@/components/inquiry-table';
export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    page?: string | string[];
    reminders?: string | string[];
  }>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const params = {
    q: queryValue(raw.q).slice(0, 100),
    status: queryValue(raw.status),
    page: queryValue(raw.page),
    reminders: queryValue(raw.reminders) === '1',
  };
  const where = inquiryWhere(params);
  const count = await db.inquiry.count({ where });
  const pages = Math.max(1, Math.ceil(count / 10));
  const page = Math.min(pageNumber(params.page), pages);
  const rows = await db.inquiry.findMany({
    where,
    orderBy: params.reminders
      ? [{ nextStepDate: 'asc' }, { createdAt: 'asc' }]
      : { createdAt: 'desc' },
    take: 10,
    skip: (page - 1) * 10,
  });
  const search = new URLSearchParams({
    ...(params.q ? { q: params.q.slice(0, 100) } : {}),
    ...(params.status ? { status: params.status } : {}),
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
        <form className="filters" action="/admin/poptavky">
          {params.reminders && <input type="hidden" name="reminders" value="1" />}
          <div className="search-input">
            <Search size={18} />
            <input
              aria-label="Hledat poptávky"
              type="search"
              name="q"
              maxLength={100}
              placeholder="Hledat jméno, e-mail nebo zakázku…"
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
            disabled={params.reminders}
          >
            <option value="">Všechny stavy</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
          <button className="button secondary">
            <SlidersHorizontal size={16} /> Filtrovat
          </button>
          {(params.q || params.status || params.reminders) && (
            <Link href="/admin/poptavky" className="icon-button" aria-label="Zrušit filtry">
              <X size={18} />
            </Link>
          )}
        </form>
        <InquiryTable
          rows={rows}
          filtered={Boolean(params.q || params.status || params.reminders)}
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
