import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCheck,
  Clock3,
  Download,
  Inbox,
  Sparkles,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { getConfig } from '@/lib/config';
import { InquiryTable } from '@/components/inquiry-table';
import { pragueToday } from '@/lib/planning';
import '@/components/workflow.css';
import { ReminderBadge } from '@/components/reminder-badge';
export default async function Dashboard() {
  const admin = await requireAdmin();
  const c = getConfig();
  const today = pragueToday();
  const [
    counts,
    recent,
    reminders,
    overdue,
    dueToday,
    unassigned,
    teamWaiting,
    customerWaiting,
    mine,
  ] = await Promise.all([
    db.inquiry.groupBy({ by: ['status'], _count: true }),
    db.inquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { assignedTo: { select: { name: true, email: true, active: true } } },
    }),
    db.inquiry.findMany({
      where: { status: { not: 'DONE' }, nextStepDate: { not: null } },
      orderBy: [{ nextStepDate: 'asc' }, { createdAt: 'asc' }],
      take: 5,
    }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, nextStepDate: { lt: today } } }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, nextStepDate: today } }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, assignedToId: null } }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, waitingFor: 'TEAM' } }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, waitingFor: 'CUSTOMER' } }),
    db.inquiry.count({ where: { status: { not: 'DONE' }, assignedToId: admin.id } }),
  ]);
  const count = (status: string) => counts.find((r) => r.status === status)?._count ?? 0;
  const total = counts.reduce((sum, r) => sum + r._count, 0);
  const cards = [
    {
      status: 'NEW',
      title: 'Nové poptávky',
      icon: Inbox,
      note: 'Čekají na první odpověď',
      color: 'copper',
    },
    {
      status: 'IN_PROGRESS',
      title: 'V řešení',
      icon: Clock3,
      note: 'Zakázky, které jsou v pohybu',
      color: 'blue',
    },
    {
      status: 'DONE',
      title: 'Dokončené',
      icon: CheckCheck,
      note: 'Úspěšně uzavřené poptávky',
      color: 'sage',
    },
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MÉNĚ ADMINISTRATIVY. VÍCE ŘEMESLA.</p>
          <h1>
            Vše pod kontrolou<span className="heading-dot">.</span>
          </h1>
          <p>Vaše poptávky přehledně. Ať se můžete věnovat tomu, co umíte.</p>
        </div>
        <a href="/api/admin/export" className="button secondary">
          <Download size={17} /> Exportovat CSV
        </a>
      </div>
      <div className="stats-grid">
        {cards.map(({ status, title, icon: Icon, note, color }) => (
          <Link
            className={`stat-card stat-${color}`}
            key={status}
            href={`/admin/poptavky?status=${status}`}
          >
            <div className="stat-top">
              <span>{title}</span>
              <span className={`stat-icon ${color}`}>
                <Icon size={20} />
              </span>
            </div>
            <div className="stat-number">
              {count(status)}
              <ArrowUpRight size={20} />
            </div>
            <p>
              <span className={`tiny-dot ${color}`} />
              {note}
            </p>
          </Link>
        ))}
      </div>
      <section className="workflow-summary" aria-label="Předávání práce">
        <Link href="/admin/poptavky?assigned=unassigned&open=1">
          <strong>{unassigned}</strong>Nepřiřazené otevřené
        </Link>
        <Link href="/admin/poptavky?waiting=TEAM">
          <strong>{teamWaiting}</strong>Čeká na nás
        </Link>
        <Link href="/admin/poptavky?waiting=CUSTOMER">
          <strong>{customerWaiting}</strong>Čeká na zákazníka
        </Link>
        <Link href="/admin/poptavky?assigned=me&open=1">
          <strong>{mine}</strong>Moje otevřené
        </Link>
      </section>
      <section className="dashboard-nudge">
        <div className="nudge-icon">
          <Sparkles size={21} />
        </div>
        <div>
          <strong>
            {count('NEW')
              ? `${count('NEW')} nových příležitostí pro vaši dílnu`
              : 'Prostor pro další dobrou práci'}
          </strong>
          <p>
            {count('NEW')
              ? 'Krátká odpověď je první krok k další spokojené zakázce.'
              : 'Sdílejte poptávkový formulář se svými zákazníky.'}
          </p>
        </div>
        <Link href={count('NEW') ? '/admin/poptavky?status=NEW' : '/'}>
          {count('NEW') ? 'Prohlédnout nové' : 'Otevřít formulář'} <ArrowRight size={17} />
        </Link>
      </section>
      <section className="card reminders-card" aria-label="Připomínky">
        <div className="section-heading">
          <div>
            <h2>Na co navázat</h2>
            <p>
              {overdue} po termínu · {dueToday} na dnešek
            </p>
          </div>
          <Link href="/admin/poptavky?reminders=1" className="text-link">
            Všechny připomínky <ArrowRight size={16} />
          </Link>
        </div>
        {reminders.length ? (
          <ul className="reminders-list">
            {reminders.map((item) => (
              <li key={item.id}>
                <Link href={`/admin/poptavky/${item.id}`}>
                  <span>
                    <strong>{item.nextStep}</strong>
                    <small>
                      {item.name} · {item.title || item.jobType}
                    </small>
                  </span>
                  <ReminderBadge date={item.nextStepDate!} today={today} />
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="photo-empty">
            Máte čistý stůl. Další krok a jeho termín nastavíte v detailu poptávky.
          </p>
        )}
      </section>
      <section className="card table-card">
        <div className="section-heading">
          <div>
            <h2>
              Poslední poptávky <span className="count-pill">{total}</span>
            </h2>
            <p>Nejnovější zprávy od vašich zákazníků.</p>
          </div>
          <Link href="/admin/poptavky" className="text-link">
            Zobrazit všechny <ArrowRight size={16} />
          </Link>
        </div>
        <InquiryTable rows={recent} />
        <div className="table-footer">
          <span>
            Zobrazeno {recent.length} z {total} poptávek
          </span>
          <span>Každá poptávka je nová příležitost.</span>
        </div>
      </section>
      <div className="dashboard-bottom">
        <div className="mini-card">
          <span className="mini-icon">
            <ArrowUpRight size={22} />
          </span>
          <div>
            <h3>Váš formulář je připravený</h3>
            <p>Jedno místo, kde začínají všechny vaše zakázky.</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="icon-button"
            aria-label="Otevřít veřejný formulář"
          >
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="mini-card">
          <span className="mini-icon">
            <CheckCheck size={22} />
          </span>
          <div>
            <h3>
              {c.EMAIL_MODE === 'demo'
                ? 'E-maily v bezpečném demo režimu'
                : 'E-mailové zprávy pod dohledem'}
            </h3>
            <p>
              {c.EMAIL_MODE === 'demo'
                ? 'Zprávy se připravují, nikomu se neodesílají.'
                : 'Přehled potvrzení zákazníkům a upozornění firmě.'}
            </p>
          </div>
          <Link href="/admin/emaily" className="icon-button" aria-label="Zobrazit e-mailové zprávy">
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </>
  );
}
