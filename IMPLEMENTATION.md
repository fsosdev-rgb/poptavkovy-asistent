# Implementační záznam

## Fáze 1 — dokončeno

Pracovní složka byla prázdná. Aplikace pro jednu firmu, bez multi-tenancy.
Stack: Next.js App Router, TypeScript, Tailwind, Prisma + SQLite, Zod, Nodemailer, Vitest a Playwright. Node.js 24 LTS.

Struktura: `src/app` stránky a HTTP API, `src/components` UI, `src/lib` služby, `prisma` migrace a seed, `tests` testy, `scripts` správa dat.

Model: Inquiry (UUID, kontakty, typ, popis, stav, vytvoření, potvrzení informací o zpracování); Admin (scrypt hash); Session (hash náhodného tokenu, expirace); EmailMessage (příjemce, předmět, text, stav demo/pending/sent/failed, vazba na poptávku).

Příjem uloží poptávku a dva outbox záznamy atomicky. SMTP probíhá až po commitu. Demo nikdy nevytváří SMTP transport. Administrace kontroluje serverovou relaci na každé stránce i API. Mutace vyžadují shodný Origin. Rate limit je pro demo v paměti procesu.

## Plán dalších fází

2. Databáze, validace, příjem a veřejný formulář.
3. Přihlášení, relace, přehled, filtry, detail a změna stavu.
4. Náhledy e-mailů, SMTP adaptér, CSV a konfigurace.
5. Fiktivní seed, testy, návody, retence a provozní omezení.
6. Lint, typy, jednotkové a E2E testy, produkční build, vizuální ověření.

## Fáze 2 — dokončeno

Prisma schéma a první migrace, SQLite adaptér, Zod validace na obou stranách, český responzivní formulář, serverové API. Velikost těla omezená i při streamu, honeypot, rate limiter a unikátní klíč proti duplicitám. Poptávka a dva outbox záznamy se ukládají atomicky.

## Fáze 3 — dokončeno

Scrypt hesla, serverové relace s hashovaným tokenem a expirací, přihlášení/odhlášení, autorizace každé administrační stránky a API, Origin kontrola mutací. Dashboard, stránkovaný přehled, hledání/filtry, detail a změna stavu s potvrzením. Mobilní navigace, prázdné a chybové stavy.

## Fáze 4 — dokončeno

Dvě textové šablony a oddělený SMTP adaptér. Demo větev nikdy nevytváří SMTP transport. Trvalý outbox s náhledy a stavy. CSV se středníkem, BOM a neutralizací formulí. Konfigurace firmy prostředím a informační přehled nastavení.

## Fáze 5 — dokončeno

18 fiktivních poptávek, 36 demo zpráv, idempotentní seed. CLI správce s resetem relací, CLI náhledu/výmazu podle retence i UUID. README, .env.example, DEPLOYMENT. Vitest a Playwright s izolovanou testovací databází.

## Průběžné opravy při ověřování

- Prisma CLI neotevřelo dosud neexistující SQLite soubor; přidán bezpečný inicializátor a sjednocena relativní cesta CLI/runtime.
- TSX CLI v sandboxu vyžadovalo blokovaný IPC socket; skripty používají `node --import tsx`.
- ESLint 10 porušoval peer závislosti Next pluginů; použit kompatibilní ESLint 9 a jeho stav podpory zdokumentován.
- Turbopack v sandboxu nemohl otevřít interní procesový port; omezení přetrvalo i mimo sandbox. Projekt převeden na podporovaný webpack build, který prošel.
- Opakování odeslání díky unikátnímu klíči neplánuje druhé SMTP zpracování.
- Potvrzení změny stavu se zachovává při obnovení serverových dat.

- E2E odhalily chybné bundlování nativního SQLite adaptéru ve webpacku. Adaptér označen jako serverový externí balíček.
- Playwright selektor chybové hlášky zpřesněn, aby se nepletl s Next route announcerem.

- Cílená diagnostika prokázala, že E2E test změny stavu vybíral stejnojmenný filtr na předchozí stránce ještě během navigace. Test nyní čeká na nadpis detailu. Ovládací prvek navíc zůstává zakázaný do připojení klientských handlerů.
- Mobilní dokument přetékal kvůli absolutně pozicovanému skrytému popisku posledního sloupce. Relativní kontejner tabulky opravil skutečnou příčinu bez skrývání přetečení celé stránky.
- Datum a čas se zobrazují výslovně v Europe/Prague. Opakované URL parametry hledání se bezpečně normalizují.

## Fáze 6 — dokončeno, 30. 10. 2026

| Kontrola                  | Výsledek                                                           |
| ------------------------- | ------------------------------------------------------------------ |
| `pnpm lint`               | prošlo, bez chyb a varování                                        |
| `pnpm typecheck`          | prošlo                                                             |
| `pnpm test`               | 4 soubory, 32 testů prošlo                                         |
| `pnpm build`              | produkční webpack build prošel                                     |
| `pnpm test:e2e`           | 4 Chromium scénáře prošly, 8,5 s                                   |
| Migrace nové izolované DB | prošla při přípravě E2E                                            |
| Seed demo DB              | 18 poptávek, 36 DEMO zpráv                                         |
| `pnpm data:purge`         | ověřen bezpečný náhled bez výmazu                                  |
| Vizuální kontrola         | veřejný formulář desktop/mobil, dashboard, detail, mobilní přehled |

Ověřená kritéria: formulář → trvalé uložení → přihlášený přehled, nepřihlášený přístup zamítnutý, změna stavu po reloadu, dva demo náhledy, žádný SMTP transport v demo větvi, neplatné vstupy odmítnuté, honeypot nic neukládá, CSRF odmítnuto, duplicita nevytvoří druhou poptávku, rate limit 429, CSV BOM a filtrovaná data, odhlášení ruší serverovou relaci, mobilní stránka nepřetéká.

Screenshoty: `test-results/public-desktop.png`, `public-mobile.png`, `admin-desktop.png`, `admin-mobile.png`, `detail-desktop.png`. Jsou ignorované, obsahují jen fiktivní testovací údaje. HTML report: `playwright-report/index.html`.

Omezení ověření: skutečné SMTP ani doručitelnost, Safari/Firefox, produkční infrastruktura, vysoká zátěž, penetrační audit a reálná PostgreSQL migrace nebyly testovány. Nebylo provedeno nasazení ani odeslání skutečných zpráv. Testovací i náhledové servery byly po kontrole zastaveny; aplikaci spustíte podle README. Síťově omezený sandbox vyžadoval povolení pro instalaci balíčků a spuštění lokálních browser testů.

## Redesign — dokončeno, 1. 11. 2026

- Nová paleta: inkoustově tmavá modrá, teplá slonová kost a měděný akcent. Výrazná typografie veřejné stránky, vlastní lokální SVG řemeslného detailu a jasně oddělený formulář.
- Sjednocený vzhled administrace, přihlášení, detailu a e-mailových náhledů. Nové poptávky zdůrazňuje tmavá karta; stavy mají odlišné štítky.
- Upravené mobilní rozložení, velikosti textů, focus stavy a kontrast hlavních textů a tlačítek. Opravené zalomení textu pod mobilním formulářem a zesílený kontrast placeholderů.
- Vizuálně zkontrolován veřejný formulář na desktopu a mobilu, dashboard, detail a mobilní přehled. Screenshot dashboardu nyní čeká na načtený obsah místo zachycení loading stavu.
- Ověření: 32 jednotkových testů, 4 Chromium E2E scénáře (finální běh 10,4 s), typová kontrola a produkční build prošly. ESLint prošel pro `src`, `tests`, `scripts`, `prisma` a kořenové konfigurační soubory; sousední samostatný projekt `cleanyourtv` nebyl součástí kontroly ani úprav. Formát změněných souborů ověřen Prettierem.
- E2E používají izolovanou databázi. Skutečné odesílání zůstává vypnuté. Nové závislosti nebyly potřeba. Náhledový a testovací server po kontrole zastaveny; výše uvedená omezení ověření stále platí.

## Přenos na Windows a soukromý GitHub — 2. 11. 2026

- Přidán samostatný návod WINDOWS.md pro PowerShell, instalaci Node 24/pnpm 11.25.0, místní konfiguraci, vytvoření demo databáze a spuštění.
- Příprava E2E databáze spouští Prisma CLI přímo přes Node; nepoužívá platformně závislé `execFileSync('pnpm', ...)`. Testovací heslo se generuje pro každý běh, pevné přihlašovací heslo bylo odstraněno.
- Připraveno 78 zdrojových a konfiguračních souborů. `.gitignore` chrání místní `.env`, databáze, klíče, zálohy, exporty, sestavení a knihovny; samostatný sousední projekt není součástí přenosu. `.gitattributes` sjednocuje konce řádků.
- Kontrola připravených souborů nenašla místní tajné hodnoty ani běžné formáty přístupových klíčů. Příklad `.env.example` obsahuje pouze prázdná hesla a fiktivní údaje. Tato kontrola není nezávislý bezpečnostní audit.
- Čistá instalace z vybraných souborů v samostatné dočasné složce na macOS: instalace podle lockfile, generování klienta, migrace a seed (18/36), lint, 32 jednotkových testů, build, typová kontrola a 4 E2E scénáře prošly. Původní zkouška v zanořené složce byla kvůli pomalému sestavení zastavena a nahrazena touto oddělenou kopií.
- Přidán GitHub Actions workflow pro Windows a Linux s read-only oprávněním. Nic nenasazuje a používá pouze demo e-maily a fiktivní testovací data. Výsledek skutečného běhu Windows je nutné ověřit v Actions; místní kontroly proběhly na macOS.

## Fotografie, soukromé poznámky a další kroky — 3. 11. 2026

- Databáze a příjem: aditivní migrace, fotografie atomicky s poptávkou, skutečné ověření obrazového formátu, omezení bajtů i pixelů, nové JPEG bez EXIF/GPS. Autorizovaný endpoint bez veřejné cache. Lokální demo DB zálohována před migrací; její data zachována.
- Administrace: soukromé poznámky, další krok s datem, dnešní/zpožděné připomínky, samostatný filtrovaný seznam a odpovídající CSV filtr. Dokončení skryje připomínku, opětovné otevření ji vrátí. Poznámky ani fotografie nevstupují do CSV a e-mailů.
- UI: české tlačítko pro výběr fotografií, náhledy a odebrání, formulář poznámek, stavové štítky a mobilní rozložení. Při vizuální kontrole nalezena zastaralá místní CSS cache; čisté sestavení načetlo aktuální styly, následně ověřeny desktopové a mobilní screenshoty.
- Demo a dokumentace: tři vzorové kroky v nově založené DB, seed zachovává existující záznamy. Aktualizované README, WINDOWS, DEPLOYMENT, informace o osobních údajích a verze 2026-11-03. Výmaz kaskádou zahrnuje fotografie, poznámky jsou součástí odstraněné poptávky.
- Kontroly: `pnpm lint`, `pnpm typecheck`, `pnpm build` prošly. Vitest: **54 testů v 7 souborech**, včetně dekódování a limitů fotografií, odstranění metadat, skutečné SQLite transakce a kaskádového výmazu. Playwright: **4 scénáře prošly (13,6 s)**, rozšířené o fotografie, nepřihlášený přístup, plánování, uchování po reloadu, CSRF a mobilní detail. Izolovaná E2E databáze, žádný skutečný e-mail ani nasazení.
- Připomínky nejsou automatické zprávy. HEIC, antivirová kontrola, objektové úložiště, dlouhodobá zátěž, Safari/Firefox a produkční bezpečnostní prověrka zůstávají mimo ověřený rozsah. Aktuální stav kontrol Windows/Linux je na GitHub Actions.

## Firemní poptávky, tým, historie a PDF — 4. 11. 2026

- Databáze: migrace přidává firemní údaje, množství, požadovaný termín, účty s rolemi ADMIN/MEMBER a aktivitou, řešitele, čekání, historii a PDF. Původní administrátoři získají roli ADMIN. Konzistentní záloha místní demo DB před migrací; všech 18 původních poptávek zachováno, seed doplnil šest výrobních ukázek (celkem 24/48 demo zpráv).
- Příjem: volitelné firemní údaje na klientovi i serveru, fotografie a statické PDF atomicky s poptávkou/outboxem. PDF se reálně parsuje, odmítá interaktivní obsah a šifrování, přepisuje do nového dokumentu a zpřístupňuje jen přihlášeným ke stažení. Limity souborů, stran, času, počtu parserů a dekompresních alokací; není to antivirová kontrola.
- Tým: vytvoření účtu, role, jméno, deaktivace, reset hesla; bezpečné hashování a revokace relací. Členové sdílejí všechna firemní data, správci navíc spravují účty. Ochrana vlastního a posledního správce. Žádná hesla se neposílají e-mailem.
- Administrace: přiřazení aktivnímu kolegovi, čekání na tým/zákazníka, přehled a shodné filtry seznamu/CSV, historie změn v transakci s autorem. UI posílá očekávanou verzi záznamu a odmítá přepsání novější úpravy (409). Historie nekopíruje obsah poznámek, ale uchovává jména řešitelů při předání.
- Opravy při ověřování: PDF parser původně omezoval jen JS heap; doplněn dekompresní limit před alokací a limit souběhu. Sestavení Next převedlo vnější require.resolve na interní číselný identifikátor; rozlišení knihovny přesunuto dovnitř workeru. Browser test při rychlé navigaci načetl starou URL před otevřením detailu; test nyní čeká na skutečnou URL.
- Ověření: lint, TypeScript a produkční build prošly; 96 jednotkových testů v 11 souborech, včetně skutečných SQLite transakcí/rollbacku, migrace starých dat, výmazu příloh/historie, odmítnutí cizích rolí a deaktivovaných účtů, ochrany před starou verzí, PDF aktivního obsahu a komprimovaného objektového streamu. **5 Chromium E2E scénářů prošlo (16,1 s)**: příjem fotografií/PDF, firemní údaje, týmové UI, role 403, stažení příloh 401/200, přiřazení a CSV filtry, historie/no-op, zastaralá verze 409, deaktivace/revokace/reset hesla. Vizuálně ověřen tým na desktopu a detail na mobilu; testovací server zastaven.
- Dokumentace: README, WINDOWS a DEPLOYMENT rozšířeny; informace o údajích a konfigurační verze 2026-11-04 zahrnují tým a dokumenty. Přehled projektu aktualizován. Provoz zůstává demo, bez SMTP a nasazení. Nejde o integraci KARAT, SSO nebo enterprise audit; ty vyžadují konkrétní zadání a provozní přípravu.

- Závěrečná kontrola formulářů: i před načtením JavaScriptu mají formuláře s osobními údaji metodu POST; správa účtů a přihlášení čekají na připravené ovládání. Hesla se při nativním odeslání nedostanou do URL.

## Příprava ukázky na schůzku (6. 11. 2026)

- Volitelný název zakázky se ukládá z formuláře, funguje ve vyhledávání, v detailu i CSV. Migrace zachovala původních 24 poptávek a 48 demo e-mailů.
- Případ „120 ocelových přírub“ má smyšlený výkres, vysvětlení chybějící vodorovné rozteče, termín dalšího kroku a kolegyni Janu pro předání. Opakování přípravy na kopii již předaného případu zachovalo přiřazení i historii.
- Kontroly prošly: sestavení, typy, lint, 99 jednotkových testů a 6 scénářů v prohlížeči. Při nácviku se odhalil chybějící termín ukázkového kroku; příprava teď ověřuje poznámku, krok a datum stejnými pravidly jako aplikace.
- Spouštěč na Macu skutečně otevřel lokální demo. Přihlášení, výkres a výchozí stav jsme ověřili v místní databázi. Předání, uložení dalšího kroku a obnovení stránky otestovala oddělená testovací databáze s externími požadavky prohlížeče zablokovanými. Fyzický restart notebooku a vypnutí Wi-Fi zbývají pro osobní generálku podle [návodu](SCHUZKA.md).

## Přenos aktuálního projektu na Windows (15. 11. 2026)

- Doplněn spouštěč `Spustit-demo.cmd`, návod pro první instalaci a aktualizaci Windows a aktuální shrnutí projektu. Přenos zahrnuje oba smyšlené PDF podklady, názvy zakázek, příruby s výkresem a kolegyni Janu.
- Místní kontrola prošla znovu: lint, typy, sestavení, 99 jednotkových testů a všech 6 scénářů v prohlížeči. Kontroly Windows a Linux se spouštějí při nahrání na hlavní větev a jejich výsledek je u příslušné verze v GitHub Actions.
- Kontrola připravených souborů ověřila vyloučení místních přístupů, databází, záloh, knihoven a dočasných výstupů. Na novém počítači se ukázková data znovu vytvoří a správce si nastaví přihlášení podle návodu.
