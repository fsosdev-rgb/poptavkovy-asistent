import Link from 'next/link';
import { ArrowUpRight, Clock3, Hammer, MessageSquareText, ShieldCheck } from 'lucide-react';
import { getConfig } from '@/lib/config';
import { Brand } from '@/components/ui';
import { InquiryForm } from '@/components/inquiry-form';
import { CraftDrawing } from '@/components/craft-drawing';
export const dynamic = 'force-dynamic';
export default function Home() {
  const c = getConfig();
  return (
    <div className="public-page">
      <header className="public-header">
        <Brand light />
        <div className="public-header-right">
          <span className="company-label">
            <span className="live-dot" />
            {c.COMPANY_NAME}
          </span>
          <Link className="button ghost" href="/admin">
            Vstup pro firmu <ArrowUpRight size={17} />
          </Link>
        </div>
      </header>
      <main id="main">
        <div className="public-main">
          <section className="public-intro">
            <p className="eyebrow">
              <span className="eyebrow-line" /> DOBRÁ PRÁCE ZAČÍNÁ DOMLUVOU
            </p>
            <h1>
              Váš nápad.
              <br />
              <em>Naše řemeslo.</em>
            </h1>
            <p className="intro-copy">{c.FORM_INTRO}</p>
            <div className="public-company">
              <span className="workshop-icon">
                <Hammer size={23} />
              </span>
              <div>
                <strong>{c.COMPANY_NAME}</strong>
                <p>{c.COMPANY_TAGLINE}</p>
              </div>
            </div>
            <CraftDrawing />
            <div className="hero-footnote">
              <span className="hero-note-number">01 /</span>
              <p>
                Od první zprávy
                <br />
                <strong>k něčemu, co má hodnotu.</strong>
              </p>
              <ArrowUpRight size={29} strokeWidth={1} />
            </div>
          </section>
          <section className="form-card" aria-label="Nová poptávka">
            <InquiryForm responseText={c.RESPONSE_TEXT} />
          </section>
        </div>
        <section className="process-strip" aria-label="Jak vyřídíme vaši poptávku">
          <div className="process-inner">
            <div className="process-title">
              <p className="eyebrow">JEDNODUŠE. OSOBNĚ.</p>
              <h2>
                Dobrá domluva.
                <br />
                Od prvního kroku.
              </h2>
            </div>
            <div className="process-item">
              <MessageSquareText size={22} />
              <div>
                <h3>Nezávazně a jednoduše</h3>
                <p>Nejdřív si ujasníme vaše přání.</p>
              </div>
            </div>
            <div className="process-item">
              <Clock3 size={22} />
              <div>
                <h3>Ozveme se vám</h3>
                <p>{c.RESPONSE_TEXT}</p>
              </div>
            </div>
            <div className="process-item">
              <ShieldCheck size={22} />
              <div>
                <h3>Přímo s naší dílnou</h3>
                <p>Váš nápad probereme osobně.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="public-footer">
        <span>
          © {new Date().getFullYear()} {c.COMPANY_NAME}
        </span>
        <span>Poctivé řemeslo si zaslouží dobrou domluvu.</span>
        <Link href="/ochrana-udaju">Ochrana osobních údajů</Link>
      </footer>
      {c.EMAIL_MODE === 'demo' && (
        <div className="demo-ribbon">
          <span className="live-dot" /> Demo prostředí · E-maily se skutečně neodesílají.
        </div>
      )}
    </div>
  );
}
