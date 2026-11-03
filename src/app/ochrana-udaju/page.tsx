import Link from 'next/link';
import { getConfig } from '@/lib/config';
import { Brand } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default function Privacy() {
  const c = getConfig();
  return (
    <div className="legal-page">
      <Brand />
      <main id="main" className="card prose">
        <p className="eyebrow">VAŠE SOUKROMÍ</p>
        <h1>Informace o zpracování osobních údajů</h1>
        <p>
          Správce: {c.PRIVACY_CONTROLLER}. Kontakt pro dotazy a uplatnění práv:{' '}
          <a href={`mailto:${c.COMPANY_EMAIL}`}>{c.COMPANY_EMAIL}</a>.
        </p>
        <h2>Proč údaje potřebujeme</h2>
        <p>
          Jméno, e-mail, případný telefon, název firmy, množství a požadovaný termín, obsah zprávy a
          dobrovolně přiložené fotografie a PDF dokumenty zpracováváme k vyřízení vaší poptávky a
          jednání o možné zakázce. Právním základem je provedení opatření před uzavřením smlouvy na
          vaši žádost (čl. 6 odst. 1 písm. b GDPR). Zaškrtnutí ve formuláři potvrzuje seznámení s
          těmito informacemi; nejde o souhlas s marketingem.
        </p>
        <h2>Uložení a přístup</h2>
        <p>
          Poptávky v této evidenci uchováváme nejdéle {c.RETENTION_DAYS} dnů od přijetí. Stejná
          lhůta platí pro jejich fotografie, PDF dokumenty, interní poznámky, historii změn,
          přiřazení pracovníkovi, termíny dalších kroků a e-mailové záznamy. Přístup mají oprávnění
          členové týmu firmy a při skutečném provozu smluvní poskytovatelé hostingu a e-mailu. Údaje
          nepoužíváme k automatizovanému rozhodování.
        </p>
        <p>
          Fotografie nejsou veřejné. Při uložení je zmenšíme a odstraníme vložené údaje o poloze a
          zařízení. Přikládejte jen obrázky potřebné k zakázce, bez dokladů a zbytečných osobních
          údajů.
        </p>
        <p>
          PDF podklady jsou dostupné pouze přihlášenému týmu ke stažení. Přikládejte jen dokumenty
          potřebné k zakázce. Jejich obsah může zahrnovat osobní či obchodní údaje; PDF nejsou
          anonymizována. Historie zaznamenává autora a druh změny, ne původní text soukromých
          poznámek.
        </p>
        <h2>Vaše práva</h2>
        <p>
          Můžete požádat o přístup, opravu, výmaz, omezení zpracování nebo přenositelnost údajů za
          podmínek GDPR a podat stížnost u Úřadu pro ochranu osobních údajů. Žádost pošlete na
          kontaktní e-mail správce.
        </p>
        <h2>Technické cookies</h2>
        <p>
          Veřejný formulář nepoužívá analytické ani reklamní cookies. Administrace používá nezbytnou
          přihlašovací cookie s platností nejvýše 8 hodin.
        </p>
        {c.EMAIL_MODE === 'demo' && (
          <div className="alert">
            Toto je lokální demo s fiktivní firmou. Zadávejte pouze zkušební údaje. Před skutečným
            provozem musí provozovatel doplnit své identifikační údaje, příjemce a podmínky
            zpracování.
          </div>
        )}
        <p className="muted">Verze informací: {c.PRIVACY_VERSION}</p>
        <Link className="button secondary" href="/">
          Zpět na formulář
        </Link>
      </main>
    </div>
  );
}
