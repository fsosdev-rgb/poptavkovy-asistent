import Link from 'next/link';
import { Info } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { getConfig } from '@/lib/config';
import { pageNumber } from '@/lib/query';
import { EmailPreview } from '@/components/email-preview';
import { EmptyState } from '@/components/ui';
export default async function Emails({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const c = getConfig();
  const count = await db.emailMessage.count();
  const pages = Math.max(1, Math.ceil(count / 12));
  const page = Math.min(pageNumber((await searchParams).page), pages);
  const emails = await db.emailMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 12,
    skip: (page - 1) * 12,
    include: { inquiry: { select: { name: true, jobType: true, title: true } } },
  });
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ŽÁDNÁ ZPRÁVA SE NEZTRATÍ</p>
          <h1>
            E-mailové zprávy<span className="heading-dot">.</span>
          </h1>
          <p>Přehled připravených potvrzení a upozornění.</p>
        </div>
        <span className="count-pill">{count} zpráv</span>
      </div>
      <div className="alert info">
        <Info size={20} />
        <div>
          <strong>
            {c.EMAIL_MODE === 'demo'
              ? 'Demo režim je aktivní. Nic se neodesílá.'
              : 'SMTP odesílání je aktivní.'}
          </strong>
          <p>
            {c.EMAIL_MODE === 'demo'
              ? 'Zde si můžete bezpečně prohlédnout obsah zpráv. Skutečný e-mailový server se nepoužívá.'
              : 'Stav odesláno znamená přijetí SMTP serverem, nikoli potvrzené doručení do schránky.'}
          </p>
        </div>
      </div>
      <section className="card email-list">
        {emails.length ? (
          emails.map((mail) => (
            <div key={mail.id} className="email-list-item">
              <div className="email-context">
                <Link href={`/admin/poptavky/${mail.inquiryId}`}>
                  {mail.inquiry.name} <span>· {mail.inquiry.title || mail.inquiry.jobType}</span>
                </Link>
              </div>
              <EmailPreview mail={mail} />
            </div>
          ))
        ) : (
          <EmptyState
            title="Zatím žádné zprávy"
            text="Po přijetí poptávky se tady objeví oba e-mailové záznamy."
          />
        )}
        <div className="table-footer">
          <span>
            Strana {page} z {pages}
          </span>
          <div className="pagination">
            {page > 1 && (
              <Link className="button secondary compact" href={`?page=${page - 1}`}>
                Předchozí
              </Link>
            )}
            {page < pages && (
              <Link className="button secondary compact" href={`?page=${page + 1}`}>
                Další
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
