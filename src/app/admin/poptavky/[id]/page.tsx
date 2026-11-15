import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { ArrowLeft, CalendarDays, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate, StatusBadge } from '@/components/ui';
import { StatusEditor } from '@/components/status-editor';
import { EmailPreview } from '@/components/email-preview';
import { WorkflowEditor } from '@/components/workflow-editor';
import { formatDay } from '@/lib/planning';
import '@/components/workflow.css';
import { PlanningEditor } from '@/components/planning-editor';
export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const inquiry = await db.inquiry.findUnique({
    where: { id },
    include: {
      emails: { orderBy: { createdAt: 'asc' } },
      documents: { select: { id: true, name: true, size: true }, orderBy: { createdAt: 'asc' } },
      events: {
        take: 50,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: { actor: { select: { name: true, email: true } } },
      },
      photos: {
        orderBy: { position: 'asc' },
        select: { id: true, width: true, height: true, position: true },
      },
    },
  });
  if (!inquiry) notFound();
  const members = await db.admin.findMany({
    select: { id: true, name: true, email: true, active: true },
    orderBy: { name: 'asc' },
  });
  return (
    <>
      <Link className="back-link" href="/admin/poptavky">
        <ArrowLeft size={16} /> Zpět na poptávky
      </Link>
      <div className="page-heading detail-heading">
        <div>
          <p className="eyebrow">DETAIL POPTÁVKY</p>
          <h1>{inquiry.title || inquiry.jobType}</h1>
          <p>
            {inquiry.title && `${inquiry.jobType} · `}
            Přijato {formatDate(inquiry.createdAt, true)} · {inquiry.name}
          </p>
        </div>
        <StatusBadge status={inquiry.status} />
      </div>
      <div className="detail-grid">
        <div>
          <section className="card detail-card">
            <div className="section-heading">
              <h2>O zakázce</h2>
            </div>
            <p className="description-text">{inquiry.description}</p>
            <dl className="business-meta">
              <div>
                <dt>Firma</dt>
                <dd>{inquiry.companyName || 'Neuvedena'}</dd>
              </div>
              <div>
                <dt>Množství</dt>
                <dd>
                  {inquiry.quantity
                    ? `${inquiry.quantity.toLocaleString('cs-CZ')} ks`
                    : 'Neuvedeno'}
                </dd>
              </div>
              <div>
                <dt>Požadovaný termín</dt>
                <dd>{inquiry.requestedDate ? formatDay(inquiry.requestedDate) : 'Neuveden'}</dd>
              </div>
            </dl>
            <div className="detail-meta">
              <CalendarDays size={15} /> Naposledy upraveno {formatDate(inquiry.updatedAt, true)}
            </div>
          </section>
          <section className="card detail-card">
            <div className="section-heading">
              <div>
                <h2>
                  Fotografie od zákazníka{' '}
                  <span className="count-pill">{inquiry.photos.length}</span>
                </h2>
                <p>Otevřením fotografie zobrazíte větší náhled.</p>
              </div>
            </div>
            {inquiry.photos.length ? (
              <div className="inquiry-photos">
                {inquiry.photos.map((photo) => (
                  <a
                    key={photo.id}
                    href={`/api/admin/fotografie/${photo.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Otevřít fotografii ${photo.position + 1}`}
                  >
                    {/* Chráněné obrázky se nesmí ukládat do veřejné Next image cache. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/admin/fotografie/${photo.id}`}
                      width={photo.width}
                      height={photo.height}
                      alt={`Fotografie ${photo.position + 1} k poptávce`}
                    />
                    <span>Fotografie {photo.position + 1} ↗</span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="photo-empty">Zákazník k této poptávce nepřiložil fotografie.</p>
            )}
          </section>
          <section className="card detail-card">
            <div className="section-heading">
              <div>
                <h2>
                  Technické podklady <span className="count-pill">{inquiry.documents.length}</span>
                </h2>
                <p>PDF přílohy jsou dostupné jen přihlášeným kolegům.</p>
              </div>
            </div>
            {inquiry.documents.length ? (
              <ul className="document-list">
                {inquiry.documents.map((doc) => (
                  <li key={doc.id}>
                    <a href={`/api/admin/dokumenty/${doc.id}`}>Stáhnout {doc.name}</a>
                    <small>PDF · {Math.ceil(doc.size / 1024)} kB</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="photo-empty">Zákazník nepřiložil technické podklady.</p>
            )}
          </section>
          <PlanningEditor
            updatedAt={inquiry.updatedAt.toISOString()}
            id={inquiry.id}
            privateNotes={inquiry.privateNotes}
            nextStep={inquiry.nextStep}
            nextStepDate={inquiry.nextStepDate}
            completed={inquiry.status === 'DONE'}
          />
          <section className="card detail-card">
            <div className="section-heading">
              <div>
                <h2>E-mailová komunikace</h2>
                <p>Potvrzení a upozornění k této poptávce.</p>
              </div>
            </div>
            {inquiry.emails.map((mail) => (
              <EmailPreview key={mail.id} mail={mail} />
            ))}
          </section>
          <section className="card detail-card" aria-label="Historie změn">
            <div className="section-heading">
              <div>
                <h2>Historie změn</h2>
                <p>Posledních 50 událostí. Obsah soukromých poznámek se do historie nekopíruje.</p>
              </div>
            </div>
            {inquiry.events.length ? (
              <ol className="history-list">
                {inquiry.events.map((event) => (
                  <li key={event.id}>
                    <p>{event.message}</p>
                    <small>
                      {event.actor ? event.actor.name || event.actor.email : 'Systém'} ·{' '}
                      {formatDate(event.createdAt, true)}
                    </small>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="photo-empty">
                U starších poptávek se historie zaznamenává od zavedení týmové správy.
              </p>
            )}
          </section>
        </div>
        <aside>
          <section className="card contact-card">
            <h2>Kontaktní údaje</h2>
            <div className="contact-row">
              <UserRound size={18} />
              <div>
                <small>Zákazník</small>
                <strong>{inquiry.name}</strong>
              </div>
            </div>
            <div className="contact-row">
              <Mail size={18} />
              <div>
                <small>E-mail</small>
                <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
              </div>
            </div>
            <div className="contact-row">
              <Phone size={18} />
              <div>
                <small>Telefon</small>
                {inquiry.phone ? (
                  <a href={`tel:${inquiry.phone.replace(/[^+\d]/g, '')}`}>{inquiry.phone}</a>
                ) : (
                  <span>Neuveden</span>
                )}
              </div>
            </div>
            <hr />
            <StatusEditor
              updatedAt={inquiry.updatedAt.toISOString()}
              id={inquiry.id}
              status={inquiry.status}
            />
          </section>
          <WorkflowEditor
            updatedAt={inquiry.updatedAt.toISOString()}
            id={inquiry.id}
            assignedToId={inquiry.assignedToId}
            waitingFor={inquiry.waitingFor}
            completed={inquiry.status === 'DONE'}
            members={members}
          />
          <div className="privacy-note">
            <ShieldCheck size={20} />
            <p>
              Zákazník potvrdil seznámení s informacemi o zpracování údajů dne{' '}
              {formatDate(inquiry.privacyAcknowledgedAt, true)}. Verze {inquiry.privacyVersion}.
            </p>
          </div>
          <p className="record-id">ID: {inquiry.id}</p>
        </aside>
      </div>
    </>
  );
}
