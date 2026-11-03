# Provozní požadavky a omezení

Tato verze je lokální MVP pro jednoho klienta. Není automaticky produkčně bezpečným systémem. Nebyla publikována a nebyly odeslány skutečné e-maily.

## Runtime a nasazení

Použijte podporovaný Node.js 24 LTS, jeden dlouhodobě běžící proces Next.js, HTTPS reverse proxy a perzistentní disk pro SQLite. Nepoužívejte efemérní filesystem serverless funkce, statický hosting ani více instancí sdílejících SQLite přes síťový disk.

```sh
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate
pnpm build
pnpm start
```

Služba standardně poslouchá pouze na loopback, proxy ji může bezpečně zpřístupnit. Před spuštěním nastavte přesný `APP_URL`, `COOKIE_SECURE=true`, skutečnou firmu, správce osobních údajů a silné heslo vytvořené přes `pnpm admin:create`. SMTP aktivujte pouze po výslovném rozhodnutí provozovatele. `db:seed` používejte jen pro demo. Testovací heslo ani `.env` z vývojového stroje nesmí být produkční konfigurací.

Migrace spouštějte jednou při nasazení, po záloze a před spuštěním nové verze. Neprovádějte `migrate reset` nad reálnými daty. Konfigurace a databáze nepatří do build image ani Gitu. Nainstalované balíčky mají lockfile; prověřte bezpečnostní advisories a kompatibilní aktualizace před nasazením. Vývojový ESLint 9 je aktuálně kompromis kvůli peer závislostem Next pluginů; aktualizujte jej spolu s kompatibilními pluginy.

## Autentizace a webová bezpečnost

- Hesla: scrypt, N=32768, r=8, p=1, náhodná 128bitová sůl, 64 bajtů výstupu; ověření konstantním časem.
- Relace: 256bitové náhodné tokeny, v DB pouze SHA-256 hash, pevná serverová expirace 8 hodin, HttpOnly/SameSite=Lax cookie. HTTPS vyžaduje Secure. Reset hesla z CLI ruší všechny relace daného účtu. Zrušení relace při odhlášení je serverové.
- Každá administrační stránka i každý endpoint provádí vlastní kontrolu relace; ochrana není pouze v layoutu. Veřejné API vrací pouze potvrzení, nikoli osobní údaje nebo ID existující poptávky.
- Mutace kontrolují `Origin` proti nakonfigurovanému `APP_URL`. API přijímá JSON s omezenou délkou a příjem poptávky také omezený multipart; validace je na serveru i klientovi. Bezprostředně před změnou stavu se ověřuje autorizace.
- React escapuje text; aplikace nepoužívá nebezpečné HTML. E-maily jsou textové. CSV neutralizuje úvodní formule apostrofem. Je nastaveno `nosniff`, ochrana rámování, referrer policy a omezení prohlížečových oprávnění.
- Základní CSP povoluje inline skripty kvůli Next bootstrapu; v produkčním hardeningu použijte nonce/hash CSP a ověřte kompatibilitu. HSTS nastavte až pro skutečnou HTTPS doménu na proxy. Aplikace neobsahuje MFA, obnovu hesla e-mailem ani detailní audit změn stavů.
- Chybové API odpovědi nevracejí stack trace, hesla nebo SMTP odpovědi. Infrastrukturní logy nastavte bez těl požadavků, cookies, autorizačních údajů a query parametrů obsahujících jména/e-maily. Aplikační technické logy obsahují pouze událost, druh zprávy a stav. Případné výjimky frameworku je třeba také sanitizovat na infrastrukturní vrstvě.

## Rate limiting a spam

MVP používá omezenou mapu v paměti jednoho procesu: 5 pokusů o formulář / 15 minut na klientský klíč, 3 validní poptávky / 15 minut na hash e-mailu, přihlášení 10 pokusů / 15 minut na klientský klíč i účet. Neplatné požadavky spotřebovávají limit. Restart limity vymaže.

Bez důvěryhodné proxy se všechny požadavky počítají do společného lokálního klíče; klientská hlavička IP se záměrně ignoruje. `TRUST_PROXY=true` je bezpečné pouze když aplikace není přímo veřejně dostupná a reverse proxy **přepíše** `X-Forwarded-For`, nikoli jen připojí nedůvěryhodný klientský obsah.

Před reálným provozem nasaďte sdílený atomický limiter (např. Redis) a limity na reverse proxy/WAF. Přizpůsobte limity objemu firmy, NAT sítím a dostupnosti. Honeypot je základní filtr; cílený spam sám nevyřeší. V1 nemá CAPTCHA.

## E-mailový provoz

Výchozí režim `demo` nevytváří SMTP transport ani síťové spojení a zprávy označuje DEMO. Přepnutí na SMTP vyžaduje `EMAIL_MODE=smtp` a kompletní SMTP konfiguraci. Používejte platné TLS certifikáty, 465 s implicitním TLS nebo 587 s povinným STARTTLS, ověřenou adresu odesílatele a SPF/DKIM/DMARC.

Poptávka a dva outbox řádky se uloží v jedné transakci před sestavením a odesláním. Doručení používá Next.js `after()`. Chyba jedné zprávy nevrací poptávku zpět a druhá zpráva se zkusí zpracovat. PENDING nebo FAILED je viditelné v administraci. Texty zpráv a adresy jsou citlivá databázová data; nejsou to veřejné logy.

Pro produkci doplňte trvalý worker, atomické zamykání úloh, omezené opakování s backoffem, monitoring fronty a ruční vyřešení chyb. Při pádu procesu mezi přijetím zprávy SMTP serverem a zápisem SENT nelze zaručit právě jedno doručení; opakování může vytvořit duplicitu. Ve V1 proto není automatický retry ani veřejný endpoint pro opětovné odesílání. DEMO zprávy se zpětně neodesílají. SENT znamená přijetí SMTP serverem, ne ověřené doručení do schránky. Reálná doručitelnost není součástí ověřeného dema.

## Osobní údaje, retence a výmaz

Veřejná informační stránka je konfigurovatelná vzorová stránka pro vyřízení poptávky. Checkbox zaznamenává seznámení s informacemi; nejde o marketingový souhlas. Před ostrým použitím musí provozovatel uvést úplnou identitu správce, skutečné zpracovatele, případné předávání mimo EHP, přiměřené retenční lhůty a postup uplatnění práv. Právní základ jednání o zakázce odpovídá čl. 6 odst. 1 písm. b; informační povinnost řeší čl. 13 [GDPR v EUR-Lex](https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX%3A32016R0679). Nastavení musí odpovídat skutečnému provozu.

Výchozí retence je 180 dnů od přijetí **všech** poptávek, nezávisle na stavu. `pnpm data:purge` ukáže počet; `pnpm data:purge --apply` smaže starší poptávky a kaskádou jejich zprávy i fotografie; soukromé poznámky a další krok zmizí spolu s poptávkou. Pravidelný běh musí nastavit správce infrastruktury; demo automatickou úlohu nevytváří. Pro žádost konkrétní osoby vyhledejte odpovídající záznamy po ověření žadatele a použijte `pnpm data:purge --id UUID --apply`. Ověřte následný stav. Skript vypisuje jen počty. Dokumenty se zákonnou povinností uchování přesuňte do odpovídající samostatné evidence dříve, než retenční úloha data odstraní.

Výmaz v DB není kryptografické zničení historických kopií. Pro SQLite použijte šifrovaný disk, omezená oprávnění (DB i případné journal/WAL soubory), bezpečný proces kompakce/výmazu volných stránek a definovanou retenci záloh. Správce musí samostatně odstranit exportované CSV a relevantní e-maily ze schránek i providerových systémů podle své politiky. Zálohy šifrujte, omezte přístup, pravidelně testujte obnovu a evidujte výmazy, které je nutné znovu aplikovat po obnově. CSV a testovací trace mohou obsahovat data a nesmí být volně přístupné.

## Přechod na PostgreSQL a další firmy

Služby a schéma jsou oddělené od UI, konfigurace jedné firmy je centralizovaná. Pro dalšího klienta vytvořte samostatnou instalaci s vlastní DB a prostředím. Nepřidávejte neověřený tenant ID do HTTP požadavku; izolace multi-tenant SaaS není implementována.

Migrace na PostgreSQL není pouhá výměna URL: změňte provider ve schématu, `PrismaBetterSqlite3` nahraďte PostgreSQL adaptérem (`@prisma/adapter-pg`), vytvořte nový odpovídající baseline migrací, přeneste data s UUID a daty a ověřte relace, indexy, transakce a kaskádové mazání. SQLite SQL migrace nelze na PostgreSQL aplikovat přímo. Pro české vyhledávání doplňte vhodnou kolaci/normalizaci a indexy. Otestujte přenos na kopii dat, počty záznamů, rollback i obnovu.

CSV export dnes načítá všechny odpovídající řádky do paměti. Pro velké objemy použijte kurzorové stránkování/stream nebo asynchronní export s omezenou expirací a autorizovaným stažením. SQLite a aktuální limitery jsou určeny pro malé lokální demo.

## Co bylo a nebylo ověřeno

Lokální lint, TypeScript, jednotkové testy, produkční build a Chromium E2E jsou evidovány v `IMPLEMENTATION.md`. Desktopové a mobilní rozměry jsou součástí E2E. Safari/Firefox, reálné SMTP, penetrační audit, vysoká zátěž, failover a produkční infrastruktura nebyly ověřeny. Vyžadují samostatnou kontrolu před zpřístupněním skutečných zákaznických údajů.

## Provoz fotografií a plánování

Fotografie se ukládají jako BLOB do stejné SQLite DB, atomicky s poptávkou. Záloha databáze proto obsahuje také fotografie a soukromé poznámky. Limity: 3 soubory, 5 MiB každý, 25 milionů pixelů, pouze statické JPEG/PNG/WebP; celé multipart tělo nejvýše 15 MiB + 64 KiB, čtené s průběžným limitem i bez Content-Length. Sharp ověří skutečný formát, dekóduje a vytvoří nový JPEG bez původních metadat. Nejde o antivirovou kontrolu. Provoz vyžaduje aktualizace Sharp/libvips a omezení paralelního zpracování na infrastruktuře; více souběžných obrazových požadavků může významně zatížit paměť a CPU. Proxy musí mít sladěné limity těla a času.

Obrázky poskytuje autorizovaný endpoint s `Cache-Control: private, no-store` a `nosniff`; nesmí se přesměrovat do veřejné složky nebo sdílené CDN cache. Pro větší objem přejděte na soukromé objektové úložiště s autorizací, limity, retencí a spolehlivým úklidem souborů při neúspěchu transakce. Přenos na PostgreSQL musí zahrnout i fotografická data a kaskádové vazby.

Soukromé poznámky mají nejvýše 10 000 znaků, další krok 200 znaků a platné datum. Uživatelské texty se renderují jako text. Další krok má datum podle Europe/Prague; dnešní a zpožděné položky se vyhodnotí při načtení stránky. Bez otevření aplikace majitel žádnou připomínku nedostane. Není implementovaný plánovač, push ani e-mailová připomínka. Dokončení zachová plán v detailu, ale vyřadí jej z připomínek. Změny dvou současně otevřených detailů používají poslední uloženou hodnotu; konflikt verzí není řešen.

## Týmová verze a PDF — 4. 11. 2026

Aplikace stále představuje jednu firmu, nyní s rolemi ADMIN a MEMBER. Obě role mají přístup ke všem firemním poptávkám a exportům; ADMIN navíc spravuje účty. Nejde o oddělení poboček, oddělení či jednotlivých zákazníků. Každé API ověřuje aktivní účet, týmové mutace navíc roli uvnitř transakce. Deaktivace, změna role a reset hesla ruší relace. MFA, SSO, adresářové přihlášení a automatické pozvánky nejsou implementované. Předávání dočasných hesel řeší správce bezpečnou cestou. Historie poptávek není neměnný regulatorní audit; správce DB ji může změnit. Není zavedena samostatná historie správy účtů.

Historie obsahuje autora, čas, změnu a při předání také jména řešitelů, nikoli texty starých poznámek. Retence je společná s poptávkou a všechny PDF i události se mažou kaskádou. Deaktivace uživatele neanonymizuje jeho historii ani nepředá zakázky; před odchodem zaměstnance vyřešte přiřazení a zásady uchování účtů. UI chrání před přepsáním novější verze pomocí `expectedUpdatedAt` a odpovědi 409. Přímí starší API klienti bez tohoto údaje tuto ochranu nemají. Datum požadovaného dodání není potvrzený obchodní závazek.

Multipart vstup je omezen na 30 MiB + 64 KiB (3 fotografie a 3 PDF po 5 MiB), průběžně i bez Content-Length. PDF parser pracuje v samostatném vlákně, maximálně dvě současná vlákna na proces, s pětisekundovým limitem. V8 paměť je omezená na 64 MiB old generation + 16 MiB young generation. Před alokací decoderových bufferů je limit 16 MiB na stream a 64 MiB souhrnných alokací; implementace vědomě závisí na interním DecodeStream knihovny pdf-lib připnuté na 1.17.1 a musí být znovu ověřena při aktualizaci. Limity nejsou absolutním limitem paměti celého procesu. Pro veřejný provoz potřebujete omezení souběžných požadavků na proxy, limity procesu/kontejneru, antivirovou kontrolu a aktualizace parserů. Testy zahrnují komprimovaný objektový stream překračující limit i uvolnění kapacity po odmítnutí.

PDF se poskytuje přes chráněný endpoint, `Content-Disposition: attachment`, `no-store`, `nosniff`, CSP sandbox; bez veřejného prohlížeče dokumentů. Znovusestavení zahazuje dokumentová metadata a staré revize, ale neodstraňuje osobní údaje z obsahu stránek. Anotace včetně běžných odkazů jsou záměrně odmítány. Dokumenty CAD/DXF/STEP, propojení s KARATem či jinými systémy, automatické kalkulace a velký souběžný provoz nejsou součástí implementace. Vyžadují konkrétní firemní zadání.
