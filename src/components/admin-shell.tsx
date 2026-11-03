'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings2,
  X,
  Users,
} from 'lucide-react';
import { Brand } from './ui';
export function AdminShell({
  children,
  company,
  email,
  demo,
  role,
  name,
}: {
  children: React.ReactNode;
  company: string;
  email: string;
  demo: boolean;
  role: 'ADMIN' | 'MEMBER';
  name: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const links = [
    { href: '/admin', label: 'Přehled', icon: LayoutDashboard },
    { href: '/admin/poptavky', label: 'Poptávky', icon: Inbox },
    { href: '/admin/emaily', label: 'E-mailové zprávy', icon: Mail },
    ...(role === 'ADMIN' ? [{ href: '/admin/tym', label: 'Tým', icon: Users }] : []),
    { href: '/admin/nastaveni', label: 'Nastavení', icon: Settings2 },
  ];
  async function logout() {
    setBusy(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok || res.status === 401) {
        router.replace('/prihlaseni');
        router.refresh();
      } else setError('Odhlášení se nezdařilo. Zkuste to znovu.');
    } catch {
      setError('Odhlášení se nezdařilo.');
    } finally {
      setBusy(false);
    }
  }
  const current =
    links.find((l) => l.href === pathname || (l.href !== '/admin' && pathname.startsWith(l.href)))
      ?.label ?? 'Poptávky';
  return (
    <div className="admin-shell">
      {open && (
        <button
          className="nav-overlay"
          aria-label="Zavřít navigaci"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <Brand light />
          <button
            className="icon-button mobile-only"
            aria-label="Zavřít navigaci"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <div className="workspace-label">VAŠE PRACOVNÍ DÍLNA</div>
        <div className="workspace">
          <span>{company.slice(0, 1)}</span>
          <div>
            <strong>{company}</strong>
            <small>Firemní administrace</small>
          </div>
        </div>
        <p className="nav-label">PRACOVNÍ PROSTOR</p>
        <nav aria-label="Hlavní navigace">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                className={active ? 'active' : ''}
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon size={19} />
                {label}
                {active && <span className="nav-active-dot" />}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">↗</span>
            <strong>Další zakázka začíná tady.</strong>
            <p>Sdílejte svůj formulář a mějte nové poptávky pod kontrolou.</p>
            <Link href="/" target="_blank">
              Otevřít formulář <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="profile">
            <div className="avatar">{email.slice(0, 1).toUpperCase()}</div>
            <div>
              <strong>{name || (role === 'ADMIN' ? 'Správce firmy' : 'Člen týmu')}</strong>
              <span title={email}>{email}</span>
            </div>
            <button
              className="icon-button"
              onClick={logout}
              disabled={busy}
              aria-label="Odhlásit se"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <div className="admin-content">
        <header className="admin-topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-only"
              aria-label="Otevřít navigaci"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span>Pracovní prostor</span>
            <ChevronRight size={14} />
            <strong>{current}</strong>
          </div>
          <div className="topbar-right">
            {demo && (
              <span className="demo-badge">
                <span /> Demo režim
              </span>
            )}
            <span className="topbar-divider" />
            <span className="company-top">{company}</span>
            <div className="avatar small">{company.slice(0, 1)}</div>
          </div>
        </header>
        <main id="main" className="admin-main">
          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}
          {children}
        </main>
        <footer className="admin-footer">
          <span>
            Poptávkový asistent <span className="muted">/</span> {company}
          </span>
          <span>
            <span className="live-dot" />{' '}
            {demo ? 'Demo · skutečné odesílání vypnuto' : 'SMTP režim'}
          </span>
        </footer>
      </div>
    </div>
  );
}
