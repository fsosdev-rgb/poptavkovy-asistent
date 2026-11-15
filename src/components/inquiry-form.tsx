'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, CheckCircle2, LoaderCircle, LockKeyhole } from 'lucide-react';
import { inquirySchema, jobTypes } from '@/lib/validation';
import { DocumentPicker } from './document-picker';
import { documentSelectionError } from '@/lib/document-limits';
import { PhotoPicker } from './photo-picker';
import { photoSelectionError } from '@/lib/photo-limits';
export function InquiryForm({ responseText }: { responseText: string }) {
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const submissionKey = useRef<string | null>(null);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setErrors({});
    const form = event.currentTarget;
    const data = new FormData(form);
    submissionKey.current ??= crypto.randomUUID();
    const input = {
      ...Object.fromEntries(data),
      privacy: data.get('privacy') === 'on',
      submissionKey: submissionKey.current,
    };
    const parsed = inquirySchema.safeParse(input);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      setMessage('Zkontrolujte prosím označená pole.');
      const field = parsed.error.issues[0]?.path[0];
      if (field) (form.elements.namedItem(String(field)) as HTMLElement)?.focus();
      return;
    }
    const photoError = photoSelectionError(photos);
    if (photoError) {
      setMessage(photoError);
      form.querySelector<HTMLInputElement>('#photos')?.focus();
      return;
    }
    const documentError = documentSelectionError(documents);
    if (documentError) {
      setMessage(documentError);
      return;
    }
    const hasAttachments = Boolean(photos.length || documents.length);
    const multipart = new FormData();
    multipart.set('payload', JSON.stringify(parsed.data));
    photos.forEach((photo) => multipart.append('photos', photo));
    documents.forEach((document) => multipart.append('documents', document));
    setBusy(true);
    try {
      const response = await fetch('/api/poptavky', {
        method: 'POST',
        headers: hasAttachments ? undefined : { 'Content-Type': 'application/json' },
        body: hasAttachments ? multipart : JSON.stringify(parsed.data),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.fields ?? {});
        setMessage(result.error);
        return;
      }
      setSent(true);
      setPhotos([]);
      setDocuments([]);
    } catch {
      setMessage('Spojení se nezdařilo. Zkuste odeslání znovu, vyplněné údaje zůstaly zachované.');
    } finally {
      setBusy(false);
    }
  }
  const error = (key: string) =>
    errors[key] ? (
      <span className="field-error" id={`${key}-error`}>
        {errors[key]?.[0]}
      </span>
    ) : null;
  const aria = (key: string) => ({
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  });
  if (sent)
    return (
      <div className="success-panel" role="status">
        <div className="success-icon">
          <CheckCircle2 size={40} />
        </div>
        <p className="eyebrow">PRVNÍ KROK JE HOTOVÝ</p>
        <h2>Děkujeme za poptávku.</h2>
        <p>
          Vaši zprávu máme bezpečně uloženou.
          <br />
          {responseText}
        </p>
        <div className="success-note">
          <Check size={18} /> Váš nápad je teď v dobrých rukou.
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setSent(false);
            submissionKey.current = null;
          }}
        >
          Odeslat další poptávku
        </button>
      </div>
    );
  return (
    <form method="post" onSubmit={submit} noValidate className="inquiry-form">
      <div className="form-heading">
        <span className="form-heading-mark" aria-hidden="true">
          <ArrowRight size={23} />
        </span>
        <div>
          <h2>Pojďme to probrat.</h2>
          <p>Pár detailů a jsme o krok blíž.</p>
        </div>
        <span className="required-note">* Povinná pole</span>
      </div>
      <div className="field">
        <label htmlFor="companyName">
          Název firmy <small>nepovinné</small>
        </label>
        <input
          id="companyName"
          name="companyName"
          autoComplete="organization"
          maxLength={160}
          placeholder="Např. Kovovýroba Příklad s.r.o."
          {...aria('companyName')}
        />
        {error('companyName')}
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">
            Jméno a příjmení <span>*</span>
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Jan Novák"
            maxLength={100}
            required
            {...aria('name')}
          />
          {error('name')}
        </div>
        <div className="field">
          <label htmlFor="email">
            E-mail <span>*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jan@priklad.cz"
            maxLength={254}
            required
            {...aria('email')}
          />
          {error('email')}
        </div>
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="phone">
            Telefon <small>nepovinné</small>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+420 777 123 456"
            maxLength={30}
            {...aria('phone')}
          />
          {error('phone')}
        </div>
        <div className="field">
          <label htmlFor="jobType">
            Typ zakázky <span>*</span>
          </label>
          <select id="jobType" name="jobType" defaultValue="" required {...aria('jobType')}>
            <option value="" disabled>
              Vyberte, s čím vám pomůžeme
            </option>
            {jobTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          {error('jobType')}
        </div>
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="quantity">
            Počet kusů <small>nepovinné</small>
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            max="1000000"
            step="1"
            placeholder="Např. 100"
            {...aria('quantity')}
          />
          {error('quantity')}
        </div>
        <div className="field">
          <label htmlFor="requestedDate">
            Požadovaný termín <small>nepovinné</small>
          </label>
          <input
            id="requestedDate"
            name="requestedDate"
            type="date"
            min="2000-01-01"
            max="2100-12-31"
            {...aria('requestedDate')}
          />
          {error('requestedDate')}
        </div>
      </div>
      <p className="field-hint">Termín je vaše přání; jeho proveditelnost potvrdíme při domluvě.</p>
      <div className="field">
        <label htmlFor="title">
          Název zakázky <small>nepovinné</small>
        </label>
        <input
          id="title"
          name="title"
          maxLength={100}
          placeholder="Např. 120 ocelových přírub"
          {...aria('title')}
        />
        {error('title')}
      </div>
      <div className="field">
        <label htmlFor="description">
          Co pro vás můžeme vyrobit nebo opravit? <span>*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          minLength={20}
          maxLength={5000}
          placeholder="Popište nám svůj záměr. Pomohou přibližné rozměry, materiál, místo realizace i vaše představa o termínu…"
          required
          {...aria('description')}
        />
        <div className="field-hint">Čím více detailů, tím lépe vám poradíme. 20–5 000 znaků.</div>
        {error('description')}
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Webová stránka — nevyplňujte</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <PhotoPicker onChange={setPhotos} disabled={busy} />
      <DocumentPicker onChange={setDocuments} disabled={busy} />
      <div>
        <label className="check-label">
          <input name="privacy" type="checkbox" required {...aria('privacy')} />
          <span>
            Seznámil/a jsem se s{' '}
            <Link href="/ochrana-udaju" target="_blank">
              informacemi o zpracování osobních údajů
            </Link>{' '}
            pro vyřízení této poptávky. *
          </span>
        </label>
        {error('privacy')}
      </div>
      {message && (
        <div className="alert error" role="alert">
          {message}
        </div>
      )}
      <div className="form-bottom">
        <p>
          <LockKeyhole size={15} /> Údaje použijeme k vyřízení poptávky.
        </p>
        <button className="button primary" disabled={busy}>
          {busy ? (
            <>
              <LoaderCircle className="spin" size={18} /> Odesíláme…
            </>
          ) : (
            <>
              Odeslat nezávaznou poptávku <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
