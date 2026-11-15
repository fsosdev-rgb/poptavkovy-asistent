# Poptávkový asistent

Funkční lokální MVP pro jednu českou řemeslnou nebo výrobní firmu. Veřejný formulář, přihlášená administrace, přehled stavů, vyhledávání, CSV export a bezpečný e-mailový demo režim. Není to hotový multi-tenant SaaS ani automaticky produkčně prověřený systém.

**Přecházíte na Windows? Začněte návodem [WINDOWS.md](WINDOWS.md).** Repozitář obsahuje zdrojové soubory, fiktivní ukázková data ve skriptu a smyšlený výkres pro předvedení. Databázi, přihlášení a místní nastavení vytvoříte na novém počítači.

**Ukázka na schůzku:** Na připraveném Macu otevřete ve Finderu `Spustit-demo.command`, na připraveném Windows dvojklikem `Spustit-demo.cmd`. První instalaci popisuje `WINDOWS.md`. [Krátký postup](SCHUZKA.md) vás provede případem „120 ocelových přírub“ od otevření výkresu po předání kolegyni Janě.

Aktuální přehled hotových funkcí a dalších rozhodnutí k 15. listopadu 2026 najdete v [jednoduchém shrnutí projektu](SHRNUTI-PROJEKTU.md). Podnět k ukázce byl odeslán do NC Line přes JOBku. Další rozvoj se má řídit zpětnou vazbou a skutečným postupem firmy v systému KARAT.

## Požadavky a instalace

- Node.js **24 LTS** (ověřeno 24.22.1), pnpm 11.25.0; verze Node je v `.nvmrc`.
- macOS/Linux/Windows s podporou `better-sqlite3`; pokud není dostupná předkompilovaná binárka, potřebujete C/C++ toolchain a Python.
- Připojení k registru npm při instalaci. Verzové řady jsou v `package.json`, přesné nainstalované verze v `pnpm-lock.yaml`.

```sh
# V kořeni projektu; instalace pnpm, pokud jej ještě nemáte:
npm install -g pnpm@11.25.0
pnpm install --frozen-lockfile
cp .env.example .env
```

V `.env` nastavte vlastní `ADMIN_EMAIL` a silné `ADMIN_PASSWORD` (12–256 znaků). `EMAIL_MODE="demo"` ponechte zapnutý. Heslo nevkládejte do shellových argumentů ani do repozitáře.

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm admin:create
pnpm dev
```

Otevřete **http://localhost:3000**, administrace je **http://localhost:3000/admin**. Prohlížeč musí používat stejný origin jako `APP_URL`; `localhost` a `127.0.0.1` jsou různé originy. Dev server poslouchá pouze na loopback rozhraní.

Žádné výchozí heslo správce není součástí repozitáře. Pro změnu vlastního hesla upravte místní `.env` a spusťte `pnpm admin:create`; staré relace tohoto účtu se zneplatní. `.env` nikdy nenahrávejte na GitHub.

Při běžném spuštění používáte stále stejné přihlašovací údaje. Po vypršení osmihodinové relace se přihlásíte znovu. Příkaz `admin:create` potřebujete při založení nebo záměrné obnově účtu. Při aktualizaci si ponechte vlastní `.env`.

Build a dev používají podporovaný webpack režim. Na každém počítači instalujte knihovny znovu přes `pnpm install --frozen-lockfile`; nekopírujte `node_modules`, `.next` ani generované soubory z jiného systému.

## Ukázka použití

1. Vyplňte formulář zkušebními údaji a potvrďte seznámení s informacemi o zpracování osobních údajů.
2. Po odeslání se zobrazí potvrzení. Poptávka a dva záznamy outboxu jsou už v databázi.
3. Přihlaste se, otevřete **Poptávky**, vyhledejte jméno a otevřete detail.
4. Vyberte **V řešení**, klikněte **Uložit stav** a obnovte stránku. Stav zůstane uložený.
5. Rozbalte **Potvrzení zákazníkovi** nebo **Upozornění majiteli**. V demu mají stav **Demo · neodesláno**.
6. **Exportovat CSV** stáhne aktuálně filtrované poptávky, včetně dalších stran. Export používá UTF-8 BOM, středník, CRLF a ochranu proti interpretaci buněk jako vzorců v Excelu.

Seed obsahuje 24 fiktivních poptávek a 48 ukázkových e-mailů. Uživatelé mohou ve formuláři zadat krátký název zakázky. Objeví se v seznamu, detailu a vyhledávání. U starších poptávek bez názvu se dál zobrazuje typ zakázky. Adresy ukázkových zákazníků používají doménu `example.test`. Postup přípravy i opakování výrobní ukázky najdete v [návodu na schůzku](SCHUZKA.md).

Případ „120 ocelových přírub“ obsahuje smyšlený PDF výkres, poznámku o chybějící vodorovné rozteči otvorů, stav **Čeká na zákazníka** a termín dalšího kroku. V týmu je připravená **Jana Novotná** pro předání práce. Její účet dostane náhodné heslo, které se nezobrazuje; při ukázce pracujete svým účtem správce. Opakovaný seed zachová změny po nácviku. Při přechodu ze starší verze doplní příklad jen u původního neupraveného ukázkového záznamu.

## Konfigurace

| Proměnná                                         | Význam                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| `DATABASE_URL`                                   | SQLite soubor, výchozí `file:./prisma/demo.db`; relativně ke kořeni projektu |
| `APP_URL`                                        | Přesný veřejný origin, kontrola CSRF a odkazy v e-mailech                    |
| `COMPANY_NAME`, `COMPANY_EMAIL`                  | Firma a adresa pro upozornění majitele                                       |
| `COMPANY_TAGLINE`, `FORM_INTRO`, `RESPONSE_TEXT` | Základní texty veřejného formuláře a potvrzení                               |
| `PRIVACY_CONTROLLER`, `PRIVACY_VERSION`          | Identita správce údajů a verze informačního textu                            |
| `RETENTION_DAYS`                                 | Lhůta výmazu od přijetí poptávky, výchozí 180 dnů                            |
| `EMAIL_MODE`                                     | `demo` (výchozí) nebo výslovně aktivované `smtp`                             |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`          | SMTP server; 587 + STARTTLS nebo 465 + TLS                                   |
| `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`        | Přihlašovací údaje a platná adresa odesílatele                               |
| `TRUST_PROXY`                                    | `false` pro lokální demo; `true` pouze za proxy přepisující X-Forwarded-For  |
| `COOKIE_SECURE`                                  | `false` pro lokální HTTP, `true` pro HTTPS                                   |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`                  | Jen pro příkaz vytvoření nebo změny správce                                  |

Žádné secrets nemají prefix `NEXT_PUBLIC_`. `.env`, databáze, testovací výstupy a generovaný Prisma klient jsou ignorované. Nastavení v UI je pouze přehled konfigurace; změny se dělají na serveru a vyžadují restart.

## Architektura a data

```text
src/app/                 veřejné stránky, chráněné stránky a HTTP API
src/components/          formuláře, tabulky, navigace, e-mailové náhledy
src/lib/                 validace, autentizace, databáze, e-maily, export
prisma/schema.prisma     databázový model
prisma/migrations/       verzované SQLite migrace
prisma/seed.ts           opakovatelná příprava demo dat
prisma/meeting-fixture.ts výrobní případ, ukázková kolegyně a výkres
prisma/fixtures/         smyšlený PDF podklad pro výrobu
scripts/                 účet správce, retence, příprava testovací DB
tests/unit/              Vitest
tests/e2e/               Playwright proti produkčnímu buildu
```

- `Inquiry`: volitelný název, soukromé poznámky, další krok a jeho datum (YYYY-MM-DD v pražském kalendáři), UUID, kontakty, typ, popis, `NEW / IN_PROGRESS / DONE`, čas přijetí a změny, čas seznámení s informacemi a jejich verze, unikátní klíč odeslání.
- `InquiryPhoto`: normalizovaný JPEG uložený v DB, rozměry, pořadí a vazba na poptávku s kaskádovým výmazem.
- `Admin`: účet a scrypt hash se solí; žádné heslo v plaintextu v databázi.
- `Session`: SHA-256 hash kryptograficky náhodného 256bitového tokenu, serverová expirace 8 hodin a vazba na účet. Cookie je HttpOnly, SameSite=Lax a volitelně Secure.
- `EmailMessage`: outbox i auditní přehled náhledů, příjemce, text, předmět, druh zprávy a stav `PENDING / DEMO / SENT / FAILED`. Obsah obsahuje osobní údaje a je přístupný přihlášenému firemnímu týmu.

Příjem vytvoří poptávku, případné fotografie a dva e-mailové záznamy jednou atomickou nested create operací Prisma. Unikátní klíč brání dvojímu uložení stejného odeslání. Texty a transport se zpracují až po uložení přes Next.js `after()`. Chyba přípravy či SMTP nemění poptávku. Technické konzolové logy obsahují jen typ události a stav, žádné adresy ani těla zpráv. V demo větvi se `createTransport` vůbec nevolá.

V1 nemá trvalého workeru ani automatické opakování e-mailů. Pád procesu může nechat záznam ve stavu PENDING; chyba při SMTP dává FAILED. Správce vidí problém v administraci a může zákazníka kontaktovat ručně. Hromadné doposílání či automatický přechod starých DEMO zpráv na SMTP není implementovaný. SMTP varianta byla ověřena pouze s mockovaným transportem; skutečná zpráva nebyla odeslána.

## Testy a kontroly

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright spouští produkční server na `127.0.0.1:3100`. Před každým během resetuje **pouze `prisma/e2e.db`**, aplikuje migrace a vloží fiktivní seed a testovací účet. Demo databáze se nepoužívá. E2E testy jsou sekvenční, protože ověřují také společný rate-limit. Konfigurace generuje dočasné náhodné heslo do proměnné `E2E_ADMIN_PASSWORD`; heslo není součástí zdrojových souborů. `pnpm test:prepare` nespouštějte samostatně, je interní součástí `pnpm test:e2e`.

Soubor `.github/workflows/checks.yml` připravuje stejné kontroly pro Windows a Linux na GitHubu. Používá jen fiktivní data a demo e-maily, nic nenasazuje. Výsledek konkrétního běhu najdete v záložce Actions; samotná existence souboru neznamená, že kontrola Windows už prošla.

Testy ověřují celý tok příjmu, nepřihlášený přístup, stav po reloadu, e-mailový náhled, filtrovaný CSV export, CSRF, serverovou validaci, idempotenci, honeypot, rate limiting a mobilní navigaci. Jednotkové testy kontrolují také hashování, ochranu CSV a selhání outboxu. Screenshoty a HTML report jsou v ignorovaných `test-results/` a `playwright-report/`.

Doložená místní kontrola z 6. listopadu zahrnuje 99 jednotkových testů a 6 scénářů v prohlížeči. Scénář schůzky blokuje externí požadavky prohlížeče a ověřuje vyhledání přírub, stažení výkresu, předání Janě a zachování změn po obnovení stránky. Nové kontroly při přenosu evidujeme v `IMPLEMENTATION.md`.

## Retence a výmaz

```sh
# Pouze náhled počtu starých záznamů:
pnpm data:purge
# Skutečný výmaz všech poptávek starších než RETENTION_DAYS včetně e-mailů, fotografií a soukromých poznámek:
pnpm data:purge --apply
# Náhled konkrétní žádosti podle UUID; pro výmaz přidejte --apply:
pnpm data:purge --id UUID_POPTAVKY
```

Lhůta se počítá od přijetí a platí **pro všechny stavy** v této evidenci, včetně dokončených poptávek. Výmaz je kaskádový, nevratný v aktivní DB. Obchodní a účetní dokumenty s jinými lhůtami patří do samostatné evidence. V1 nezakládá smlouvy ani faktury. Správce musí výmaz naplánovat; demo samo žádnou úlohu na pozadí nezakládá. Samostatně je nutné řešit exporty, zálohy, SQLite volné stránky, serverové logy a při SMTP také e-mailové schránky. Podrobnosti v `DEPLOYMENT.md`.

## Omezení a technologie

Projekt používá Next.js 16 App Router, React 19, TypeScript 5, Tailwind 4, Prisma 7 + `better-sqlite3`, Zod 4, Nodemailer 7, Vitest 5 a Playwright. Konkrétní verze jsou připnuté v lockfile. ESLint 9 je ponechán kvůli deklarovaným peer závislostem pluginů oficiálního Next.js configu; registr jej již označuje jako nepodporovaný. Před produkcí aktualizujte celý kompatibilní lintovací řetězec. Prisma 8 RC záměrně nepoužíváme.

SQLite vyhledávání `contains` nemá plnou českou normalizaci velikosti písmen/diakritiky. Služba je určena pro jeden proces a malý objem dat; CSV se skládá v paměti. Detaily bezpečnosti, přechodu na PostgreSQL a provozních omezení jsou v `DEPLOYMENT.md`. Postup a výsledky ověření jsou v `IMPLEMENTATION.md`.

K případnému dalšímu vývoji jsou navržené úpravy přijatého zadání, nové verze výkresů a samostatné poznámky s autorem a časem. Tyto funkce zatím čekají na implementaci podle potřeb první firmy. Před skutečným provozem je potřeba také ověřit doručování e-mailů, doplnit jejich bezpečné opakování, zavést automatické zálohy a vyzkoušet obnovu. Při místním vývoji se zálohy pořizovaly ručně. Pravidelný zálohovací provoz se nastavuje samostatně.

Podklady pro volbu platformy: [Node.js releases](https://nodejs.org/en/about/previous-releases), [Next.js App Router](https://nextjs.org/docs/app/getting-started/installation), [Prisma SQLite](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite).

## Fotografie, poznámky a připomínky

1. Zákazník může před odesláním vybrat až 3 fotografie JPG, PNG nebo WebP, každou do 5 MB a 25 megapixelů. Vidí náhledy a může soubor odebrat. HEIC, SVG a animace nejsou podporované.
2. Majitel otevře detail poptávky. Fotografie se zobrazí pouze po přihlášení; kliknutí otevře větší obrázek. Aplikace je zmenší nejvýše na 2048 × 2048 px a odstraní původní metadata včetně GPS. Původní soubor ani jeho název se neukládá.
3. Do **Soukromých poznámek** lze zapsat domluvu se zákazníkem. **Další krok** a **Termín dalšího kroku** se vyplňují společně, například „Zavolat kvůli zaměření“ a zítřejší datum. Změny potvrďte tlačítkem **Uložit poznámky a krok**.
4. Dashboard ukazuje nejbližší kroky a zvýrazní dnešní nebo zpožděné. Přes odkaz na všechny připomínky lze zobrazit celý seznam a filtrovat jej. Dokončené poptávky se nezobrazují; při opětovném otevření se jejich uložený krok vrátí. Tlačítko pro zrušení připomínky vymaže krok a datum; změnu je třeba uložit.

Poznámky, další kroky ani fotografie se nepřidávají do e-mailů nebo CSV. Připomínky jsou vidět v aplikaci po načtení stránky, neposílají SMS ani e-maily. Nová demo databáze obsahuje i tři ukázkové další kroky; opakovaný seed existující záznamy nepřepisuje.

Po aktualizaci existující instalace zastavte aplikaci, vytvořte konzistentní zálohu DB, spusťte `pnpm install --frozen-lockfile`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm build` a `pnpm start`. Migrace přidává nové údaje bez mazání stávajících poptávek. Pro změněné informace o fotografiích nastavte `PRIVACY_VERSION=2026-11-04` v místním `.env`. Zálohy ani `.env` neposílejte do GitHubu.

## Firemní poptávky a spolupráce týmu

Veřejný formulář přijímá také nepovinný název firmy, počet kusů (1–1 000 000) a požadovaný termín. Jméno představuje kontaktní osobu. Údaje se zobrazí v detailu, zákaznickém/majitelském potvrzení a CSV. Seed obsahuje 24 poptávek a 48 demo zpráv, včetně šesti nových fiktivních výrobních zakázek; původní záznamy nepřepisuje.

Správce otevře **Tým** a vytvoří kolegovi účet se jménem, e-mailem a vlastním heslem alespoň 12 znaků. Přístupové údaje předá bezpečně osobně; aplikace je nikam neposílá. **Člen týmu** může číst všechny poptávky jedné firmy, měnit stav, přiřazení, čekání a interní poznámky, stahovat přílohy i export. **Správce** navíc spravuje účty. Přiřazení není omezení viditelnosti. Každý účet má vlastní serverovou relaci. Deaktivace, reset hesla a změna role zruší jeho relace. Nelze deaktivovat či snížit oprávnění vlastnímu správci; musí zůstat aktivní správce. CLI `pnpm admin:create` slouží i pro obnovu správce a zruší jeho staré relace. Existující účty jsou migrací zachovány jako správci.

V detailu v **Předání práce** vyberte kolegu a **Na koho čekáme**: Bez čekání / Čeká na nás / Čeká na zákazníka. Stav Nová / V řešení / Dokončená zůstává oddělený. Přehled ukazuje nepřiřazené a čekající otevřené poptávky. Filtry „Moje“, „Nepřiřazeno“, konkrétní kolega a druh čekání se zachovají i při CSV exportu. Neaktivnímu kolegovi nelze nově přidělovat; stará přiřazení zůstávají viditelná a správce je ručně předá.

**Historie změn** ukazuje posledních 50 událostí s autorem a časem; celá historie zůstává v DB do výmazu poptávky. Změna a zápis historie proběhnou společně. Zaznamenávají se stavy, přiřazení, čekání, úpravy poznámek a dalšího kroku. Obsah poznámek se nekopíruje, jména původního a nového řešitele se v události zachovají. U starých poptávek se historie doplňuje až od této verze, zpětně se nevymýšlí.

Formuláře v administraci posílají verzi záznamu: pokud mezitím kolega něco změnil, aplikace odmítne přepsání a požádá o obnovení stránky. Před obnovením si zkopírujte rozepsané změny. API kvůli starším klientům přijímá i požadavek bez `expectedUpdatedAt`; takový klient nemá ochranu před přepsáním stejné skupiny polí a platí poslední uložení.

### PDF podklady

Zákazník může přidat až 3 PDF po 5 MiB, nejvýše 100 stran. Server ověřuje skutečnou strukturu, odmítá šifrování, formuláře, odkazy, anotace, vložené soubory a aktivní obsah; přijímá konzervativní podmnožinu běžných statických PDF. Název se normalizuje a stránky se uloží do nového PDF. Podklady se nepřikládají do e-mailu ani CSV. Po přihlášení jsou dostupné pouze ke stažení. Nejde o antivirový audit ani záruku bezpečnosti libovolného dokumentu. Podepsané či interaktivní výkresy je třeba dodat jako prostý export bez těchto prvků.

PDF, fotografie, poznámky i historie jsou v DB, její záloze a retenčním výmazu. Při aktualizaci používejte standardní migrace a `PRIVACY_VERSION=2026-11-04`. Neprovádějte reset existující databáze. Pro čerstvou ukázku přidaných výrobních zakázek lze bezpečně znovu spustit `pnpm db:seed` v demo režimu.
