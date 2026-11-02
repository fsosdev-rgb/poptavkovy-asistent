import { Mail } from 'lucide-react';
import type { EmailMessage } from '@/generated/prisma/client';
import { formatDate } from './ui';
const labels = {
  DEMO: 'Demo · neodesláno',
  PENDING: 'Čeká na přípravu',
  SENT: 'Odesláno',
  FAILED: 'Chyba přípravy / odeslání',
};
export function EmailPreview({ mail }: { mail: EmailMessage }) {
  return (
    <details className="email-preview">
      <summary>
        <span className="email-type-icon">
          <Mail size={18} />
        </span>
        <span className="email-summary">
          <strong>
            {mail.kind === 'CUSTOMER' ? 'Potvrzení zákazníkovi' : 'Upozornění majiteli'}
          </strong>
          <small>{mail.recipient}</small>
        </span>
        <span className={`mail-status mail-${mail.status.toLowerCase()}`}>
          {labels[mail.status]}
        </span>
        <span className="preview-caret">⌄</span>
      </summary>
      <div className="email-body">
        <dl>
          <div>
            <dt>Komu</dt>
            <dd>{mail.recipient}</dd>
          </div>
          <div>
            <dt>Předmět</dt>
            <dd>{mail.subject || 'Zpráva ještě nebyla připravena'}</dd>
          </div>
          <div>
            <dt>Vytvořeno</dt>
            <dd>{formatDate(mail.createdAt, true)}</dd>
          </div>
        </dl>
        <pre>
          {mail.body ||
            'Záznam je bezpečně uložený ve frontě. Pokud stav přetrvává, zkontrolujte běh serveru.'}
        </pre>
        {mail.errorCode && (
          <p className="alert error">
            Poptávka zůstala uložená. Zprávu se nepodařilo připravit nebo odeslat. Zkontrolujte
            konfiguraci a kontaktujte zákazníka ručně.
          </p>
        )}
      </div>
    </details>
  );
}
