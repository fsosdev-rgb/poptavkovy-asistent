import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { db } from '../src/lib/db';
import { emailContent } from '../src/lib/email-content';
import { pragueToday } from '../src/lib/planning';
import { getConfig } from '../src/lib/config';
import type { InquiryStatus } from '../src/generated/prisma/client';
import { manufacturingTitles, prepareMeetingInquiry } from './meeting-fixture';
const fixtures = [
  [
    'Jan Dvořák',
    'Nábytek na míru',
    'Dobrý den, poptávám vestavěnou skříň do předsíně v Brně. Prostor má šířku 240 cm, výšku 260 cm a hloubku 60 cm. Líbí se nám dubový dekor s bílými posuvnými dveřmi. Prosím o předběžný termín zaměření.',
    'NEW',
  ],
  [
    'Petra Svobodová',
    'Kuchyně',
    'Plánujeme rekonstrukci kuchyně v bytě v Olomouci. Linka do tvaru L, ramena přibližně 3,2 a 2 metry. Hledáme matnou zelenou kuchyň s pracovní deskou v dekoru dřeva. Spotřebiče již máme vybrané.',
    'NEW',
  ],
  [
    'Martin Černý',
    'Kovovýroba',
    'Potřebujeme nové ocelové zábradlí k venkovnímu schodišti u rodinného domu v Kuřimi. Délka přibližně 5 metrů, jednoduchá svislá výplň a antracitový lak. Máte možnost přijet na zaměření?',
    'IN_PROGRESS',
  ],
  [
    'Lucie Procházková',
    'Opravy a renovace',
    'Ráda bych nechala renovovat starý dubový jídelní stůl po prarodičích. Deska je poškrábaná a jedna noha se viklá. Rozměry jsou 160 × 90 cm. Preferuji zachování přirozené patiny.',
    'NEW',
  ],
  [
    'Tomáš Veselý',
    'Dveře a okna',
    'Poptávám výrobu a montáž dvou interiérových dveří do původních zárubní v chalupě u Tišnova. Otvory jsou atypické, přibližně 78 × 195 cm. Materiál masivní smrk, přírodní olej.',
    'IN_PROGRESS',
  ],
  [
    'Kateřina Novotná',
    'Nábytek na míru',
    'Do dětského pokoje potřebujeme pracovní stůl pro dvě děti o délce 220 cm s jedním zásuvkovým kontejnerem. Prosím zaoblené hrany a snadno omyvatelný povrch. Realizace během příštích dvou měsíců.',
    'DONE',
  ],
  [
    'Pavel Marek',
    'Jiná zakázka',
    'Hledáme výrobce dřevěných polic do malé kavárny v centru Znojma. Celkem šest kusů, šířka 120 cm, skryté kotvení. Police mají unést nádobí a balíčky kávy. Rádi si necháme poradit s materiálem.',
    'NEW',
  ],
  [
    'Jana Pokorná',
    'Kuchyně',
    'Potřebuji vyměnit pracovní desku u stávající kuchyňské linky dlouhé 3,6 metru. Součástí je výřez na dřez a varnou desku. Zajímá mě kompaktní laminát v šedém odstínu včetně montáže.',
    'IN_PROGRESS',
  ],
  [
    'Michal Hájek',
    'Kovovýroba',
    'Poptáváme dvoukřídlou bránu k dílně, otvor 350 cm, výška 180 cm. Výplň tahokov, žárové zinkování a černý lak. Brána bude zatím bez elektrického pohonu. Místo realizace Vyškov.',
    'DONE',
  ],
  [
    'Eva Králová',
    'Opravy a renovace',
    'Máme čtyři bukové jídelní židle, u kterých se uvolnily spoje a potřebují nový povrch. Ráda bych věděla, zda je možné je opravit a jak dlouho bychom se bez nich museli obejít.',
    'IN_PROGRESS',
  ],
  [
    'David Beneš',
    'Nábytek na míru',
    'Do pracovny hledám knihovnu na celou stěnu, šířka 320 cm a výška 250 cm. Dole uzavřené skříňky, nahoře otevřené police. Knih je hodně, proto potřebuji dostatečnou nosnost.',
    'NEW',
  ],
  [
    'Alena Fialová',
    'Dveře a okna',
    'Na chalupě potřebujeme opravit dvě původní špaletová okna. Netěsní a jeden rám má poškozenou spodní část. Rádi bychom zachovali původní vzhled. Chalupa se nachází poblíž Boskovic.',
    'DONE',
  ],
  [
    'Ondřej Sedláček',
    'Kovovýroba',
    'Prosím o konzultaci výroby kovové podnože pod jídelní stůl s masivní dubovou deskou 200 × 100 cm. Chtěli bychom tvar U, černý práškový lak a rektifikační patky.',
    'IN_PROGRESS',
  ],
  [
    'Veronika Holá',
    'Nábytek na míru',
    'Poptáváme botník a věšákovou stěnu do úzké chodby. Hloubka botníku maximálně 28 cm, šířka 140 cm. Bílý dekor s dubovými úchytkami. Montáž v bytě v druhém patře bez výtahu.',
    'DONE',
  ],
  [
    'Jiří Kučera',
    'Jiná zakázka',
    'Potřebujeme dřevěné truhlíky na terasu malého penzionu. Přibližně osm kusů 100 × 40 × 45 cm, vhodné pro venkovní prostředí. Zajímají nás možnosti modřínu a povrchové ochrany.',
    'NEW',
  ],
  [
    'Barbora Urbanová',
    'Kuchyně',
    'Ráda bych doplnila stávající kuchyň o vysokou potravinovou skříň o šířce 60 cm a výšce 220 cm. Potřebuji sladit odstín s původní linkou a vyřešit otevírání vedle lednice.',
    'DONE',
  ],
  [
    'Roman Kříž',
    'Opravy a renovace',
    'Poptávám zbroušení a nový olejový nátěr vnitřního dřevěného schodiště. Jedná se o čtrnáct stupňů z buku. Schodiště je běžně používané, potřebujeme se domluvit na postupu po částech.',
    'DONE',
  ],
  [
    'Lenka Malá',
    'Nábytek na míru',
    'Chtěla bych jednoduchou dubovou lavici do předsíně, délka 110 cm, s úložným prostorem na boty pod sedákem. Prosím o informaci, zda umíte vyrobit i čalouněný podsedák.',
    'NEW',
  ],
  [
    'Filip Horák',
    'Kovovýroba',
    'Poptáváme laserové řezání ocelových přírub z plechu tloušťky 6 mm. Rozměr 180 × 120 mm, čtyři montážní otvory. Prosíme o ověření proveditelnosti a termínu dodání série.',
    'NEW',
  ],
  [
    'Tereza Němcová',
    'Kovovýroba',
    'Potřebujeme ohýbané kryty rozvaděčů z plechu DC01 tloušťky 1,5 mm, rozměr 400 × 300 × 120 mm. Práškový lak RAL 7035. Požadujeme nejprve ověřovací kus.',
    'IN_PROGRESS',
  ],
  [
    'Daniel Blažek',
    'Kovovýroba',
    'Žádáme výrobu svařovaných rámů pro dopravníky, délka 1200 mm. Materiál S235, pohledové svary zabroušené. Před sérií potřebujeme schválit první kus a kontrolní rozměry.',
    'IN_PROGRESS',
  ],
  [
    'Simona Konečná',
    'Kovovýroba',
    'Poptáváme nerezové konzoly z materiálu 1.4301 pro potravinářský provoz. Povrch broušený, bez ostrých hran. Prosíme o potvrzení možností značení výrobní série.',
    'NEW',
  ],
  [
    'Lukáš Šimek',
    'Kovovýroba',
    'Prosíme o zopakování výroby montážních desek z hliníkového plechu 3 mm. Potřebujeme ověřit toleranci polohy otvorů a možnosti balení po deseti kusech.',
    'DONE',
  ],
  [
    'Monika Vlčková',
    'Kovovýroba',
    'Poptáváme prototypové skříně pro měřicí zařízení. Ocelový plech 2 mm, povrch černý jemná struktura. Po vyhodnocení prototypů předpokládáme navazující sérii.',
    'NEW',
  ],
] as const;
if (getConfig().EMAIL_MODE !== 'demo') throw new Error('Seed je povolen pouze v EMAIL_MODE=demo.');
try {
  for (const [index, [name, jobType, description, status]] of fixtures.entries()) {
    const key = `seed-demo-${index + 1}`;
    const title = manufacturingTitles[index - 18] ?? null;
    const email = `zakaznik${index + 1}@example.test`;
    if (await db.inquiry.findUnique({ where: { submissionKey: key }, select: { id: true } })) {
      // The flange case is upgraded atomically with its drawing below.
      if (title && index !== 18) {
        await db.inquiry.updateMany({
          where: { submissionKey: key, name, email, jobType, description, title: null },
          data: { title },
        });
      }
      continue;
    }
    const id = randomUUID();
    const createdAt = new Date(Date.now() - index * 19 * 60 * 60 * 1000);
    const examplePlan =
      index < 3
        ? {
            privateNotes: 'Ukázková poznámka majitele: ověřit rozměry před další domluvou.',
            nextStep: [
              'Zavolat a domluvit zaměření',
              'Ověřit vybrané materiály',
              'Potvrdit termín návštěvy',
            ][index],
            nextStepDate: pragueToday(new Date(Date.now() + (index - 1) * 86400000)),
          }
        : {};
    const data = {
      ...examplePlan,
      ...(index >= 18
        ? {
            companyName: [
              'Moravské pohony — demo',
              'Elektrobox — demo',
              'Dopravníky Haná — demo',
              'GastroTech — demo',
              'Montážní technika — demo',
              'Měřicí systémy — demo',
            ][index - 18],
            quantity: [120, 40, 12, 250, 500, 5][index - 18],
            requestedDate: pragueToday(new Date(Date.now() + (14 + index) * 86400000)),
            waitingFor:
              index === 19
                ? ('CUSTOMER' as const)
                : index === 20
                  ? ('TEAM' as const)
                  : ('NONE' as const),
          }
        : {}),
      id,
      submissionKey: key,
      title,
      name,
      email,
      phone: null,
      jobType,
      description,
      status: status as InquiryStatus,
      createdAt,
      privacyAcknowledgedAt: createdAt,
      privacyVersion: getConfig().PRIVACY_VERSION,
    };
    await db.inquiry.create({
      data: {
        ...data,
        events: { create: { message: 'Vytvořena ukázková poptávka.', createdAt } },
        emails: {
          create: (['CUSTOMER', 'OWNER'] as const).map((kind) => ({
            kind,
            recipient: kind === 'CUSTOMER' ? data.email : getConfig().COMPANY_EMAIL,
            ...emailContent(data, kind),
            status: 'DEMO',
            createdAt,
          })),
        },
      },
    });
  }
  await prepareMeetingInquiry(fixtures[18][2]);
  console.info(
    'Demo data připravena: 24 fiktivních poptávek a 48 demo e-mailů. Vlastní změny zůstaly zachované.',
  );
} finally {
  await db.$disconnect();
}
