import { Building2, Mail, ShieldCheck } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getConfig } from '@/lib/config';
export default async function Settings() {
  await requireAdmin();
  const c = getConfig();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VAŠE FIRMA, VÁŠ ASISTENT</p>
          <h1>
            Nastavení<span className="heading-dot">.</span>
          </h1>
          <p>Aktuální konfigurace pracovního prostoru.</p>
        </div>
      </div>
      <div className="settings-grid">
        <section className="card settings-card">
          <Building2 className="settings-icon" />
          <h2>Firemní údaje</h2>
          <dl>
            <div>
              <dt>Název firmy</dt>
              <dd>{c.COMPANY_NAME}</dd>
            </div>
            <div>
              <dt>Kontaktní e-mail</dt>
              <dd>{c.COMPANY_EMAIL}</dd>
            </div>
            <div>
              <dt>Motto</dt>
              <dd>{c.COMPANY_TAGLINE}</dd>
            </div>
            <div>
              <dt>Odpověď zákazníkům</dt>
              <dd>{c.RESPONSE_TEXT}</dd>
            </div>
          </dl>
        </section>
        <section className="card settings-card">
          <Mail className="settings-icon" />
          <h2>E-mailová komunikace</h2>
          <dl>
            <div>
              <dt>Režim</dt>
              <dd>
                {c.EMAIL_MODE === 'demo'
                  ? 'Demo · skutečné odesílání vypnuto'
                  : 'SMTP · skutečné odesílání zapnuto'}
              </dd>
            </div>
            <div>
              <dt>Zprávy po přijetí poptávky</dt>
              <dd>Potvrzení zákazníkovi a upozornění majiteli</dd>
            </div>
          </dl>
          <p className="muted">
            Změny firemních údajů a režimu provádí správce instalace v konfiguraci serveru. Po změně
            je nutný restart aplikace.
          </p>
        </section>
        <section className="card settings-card">
          <ShieldCheck className="settings-icon" />
          <h2>Osobní údaje</h2>
          <dl>
            <div>
              <dt>Správce údajů</dt>
              <dd>{c.PRIVACY_CONTROLLER}</dd>
            </div>
            <div>
              <dt>Retenční lhůta poptávek</dt>
              <dd>{c.RETENTION_DAYS} dnů od přijetí</dd>
            </div>
            <div>
              <dt>Platnost přihlášení</dt>
              <dd>8 hodin</dd>
            </div>
          </dl>
          <p className="muted">
            Výmaz podle retenční lhůty spouští správce instalace. V demu není automaticky
            naplánován.
          </p>
        </section>
      </div>
    </>
  );
}
