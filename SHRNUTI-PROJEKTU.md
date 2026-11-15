# Poptávkový asistent — kde jsme a co dál

Stav k 15. listopadu 2026. Jednoduchý přehled bez technických pojmů.

## Co vytváříme

Aplikaci pro malou řemeslnou nebo výrobní firmu, aby měla všechny poptávky od zákazníků na jednom místě a věděla, které ještě čekají na odpověď.

Zákazník vyplní formulář. Majitel firmy si zprávu přečte ve svém přehledu a označí, zda je nová, řeší se, nebo je dokončená. Aplikace připraví také potvrzení pro zákazníka a upozornění pro majitele.

Verze je pro jednu firmu a více jejích kolegů se samostatnými účty. Později ji můžeme přizpůsobit dalším firmám, každé s vlastním odděleným prostředím.

## Kde jsme právě teď

**Máme funkční demo, které lze spustit na tomto počítači a předvést prvnímu zájemci.** Demo znamená zkušební verzi s vymyšlenými zákazníky. Aplikace zatím není zveřejněná pro skutečné zákazníky a skutečné e-maily neodesílá.

Základní cesta od odeslání poptávky po její vyřízení už funguje. Před běžným používáním ve firmě zbývá připravit provoz a ověřit jej v praxi.

Pro předvedení máme připravenou poptávku **120 ocelových přírub**, smyšlený výkres s chybějícím rozměrem a kolegyni Janu Novotnou. Podle [krátkého návodu na schůzku](SCHUZKA.md) lze ukázat, jak se zaznamená doplněný rozměr a předá další práce kolegyni.

## Co už máme hotové

- **Formulář pro zákazníka:** jméno, e-mail, nepovinný telefon, typ zakázky, nepovinný krátký název a popis přání. Zákazník se také seznámí s informacemi o použití svých údajů.
- **Kontrolu vyplnění:** aplikace upozorní na chybné nebo neúplné údaje. Má základní ochranu proti nevyžádaným zprávám a příliš častému odesílání.
- **Uložení poptávek:** zpráva se uloží spolu s datem přijetí a svým stavem. Stejné odeslání nemá vytvářet dvě poptávky.
- **Přihlášení majitele:** přehled zákaznických zpráv je přístupný po přihlášení. Hesla jsou uložená v chráněné podobě.
- **Přehled práce:** počet nových, rozpracovaných a dokončených poptávek, seznam zpráv a jejich detail.
- **Hledání a výběr podle stavu:** majitel může najít konkrétní poptávku a změnit její stav. Změna zůstane uložená i po obnovení stránky.
- **Názvy poptávek:** v seznamu i detailu lze vidět například „120 ocelových přírub“ nebo „Kryty rozvaděčů“. Podle názvu se dá hledat a objeví se i v přehledu pro Excel.
- **Připravené e-maily:** potvrzení zákazníkovi a upozornění majiteli lze zobrazit jako náhled. V demu se nikomu neposílají. Problém s e-mailem nezruší uloženou poptávku.
- **Stažení přehledu pro Excel:** poptávky lze stáhnout do souboru, který Excel otevře i s českými znaky.
- **Přizpůsobení firmě:** lze nastavit název, kontaktní e-mail a základní texty. Zatím to nastavuje člověk spravující aplikaci; nejde to měnit přímo v přehledu nastavení.
- **Ukázková data:** 24 vymyšlených českých poptávek a 48 ukázkových e-mailů, včetně šesti výrobních zakázek.
- **Návody:** máme postup spuštění, popsaná omezení a postup pro odstranění starých zákaznických údajů. Automatické pravidelné mazání zatím není zapnuté.

- **Fotografie zakázky:** zákazník může přiložit až tři obrázky. Majitel je uvidí po přihlášení; cizí návštěvník je neotevře.
- **Soukromé poznámky:** majitel si k poptávce uloží domluvu nebo důležité podrobnosti. Zákazník je nevidí a do e-mailu ani Excelu se nepřidávají.
- **Další krok a termín:** například „Zavolat kvůli zaměření“. Přehled zvýrazní dnešní a zpožděné úkoly. Dokončené poptávky z připomínek zmizí. Připomínky jsou zatím jen v aplikaci, neposílají zprávy.
- **Přenos na Windows:** máme samostatný návod a soukromý [GitHub projektu](https://github.com/fsosdev-rgb/poptavkovy-asistent). Hesla, databáze a zákaznické fotografie se do něj neukládají.

- **Firemní údaje:** název firmy, kontaktní osoba, množství kusů a požadovaný termín dodání.
- **Vlastní účty kolegů:** správce vytvoří přihlášení a určí oprávnění. Členové týmu pracují se společnými poptávkami; správce navíc spravuje účty. Po deaktivaci se kolega už nedostane dovnitř.
- **Předání práce:** každá poptávka může mít konkrétního řešitele. Lze zobrazit jen moje nebo dosud nepřiřazené poptávky.
- **Na koho čekáme:** zvlášť vidíme čekání na naši odpověď a čekání na zákazníka.
- **Historie:** kdo a kdy změnil stav, přiřazení nebo poznámky. Pokud někdo mezitím upravil otevřenou poptávku, aplikace upozorní a zabrání přepsání jeho práce.
- **PDF podklady:** až tři běžné PDF dokumenty, každý do 5 MB a 100 stran. Přihlášený tým je může stáhnout. Složité interaktivní nebo zaheslované soubory se odmítají.

## Jak aplikace vypadá

Nový vzhled používá tmavou modrou, teplou světlou barvu a měděné doplňky. Úvodní stránka má výrazný nadpis a přehledný formulář. Prostředí pro majitele má levou nabídku, jasné počty poptávek a barevně odlišené stavy. Rozložení je upravené také pro telefon.

## Co jsme už ověřili

Při místní kontrole 15. listopadu prošlo 99 menších automatických kontrol a 6 scénářů v prohlížeči, které napodobují práci člověka. Prošlo také sestavení aplikace a kontroly jejího kódu. Nové výsledky při přenosu na Windows se evidují v [záznamu prací](IMPLEMENTATION.md) a u konkrétní kontroly na GitHubu.

Ověřili jsme například odeslání a uložení poptávky, přihlášení, zamítnutí přístupu bez přihlášení, změnu stavu, náhledy e-mailů, stažení pro Excel a ovládání na mobilním rozměru obrazovky.

Ověřili jsme také přiložení a chráněné otevření fotografie, stažení výkresu, předání Janě a uložení poznámky i dalšího kroku po obnovení stránky. Předání práce prošlo také s blokovaným přístupem prohlížeče na externí weby. Osobní zkoušku po restartu notebooku a s vypnutou Wi-Fi popisuje návod na schůzku.

To potvrzuje fungování testovaných postupů. Zatím jsme neověřili doručování skutečných e-mailů, dlouhodobý provoz na internetu, velké množství návštěvníků ani chování ve všech prohlížečích. Samostatná důkladná bezpečnostní prověrka ještě neproběhla.

## Co doporučuji udělat dál

### 1. Zjistit skutečný postup ve firmě

Podnět do NC Line byl začátkem listopadu odeslán přes zaměstnaneckou JOBku. Zatím čekáme na konkrétní zpětnou vazbu. NC Line používá KARAT a podle rozhovoru zaslechnutého ve firmě v něm mohou mít i poznámky u zakázek. To může znamenat překryv s naším návrhem.

Při případné ukázce zjistit, kam přichází první poptávka, kde skončí opravený výkres a jak kolega při převzetí pozná další krok. Další úpravy vybrat podle skutečné potřeby. Dohoda o používání aplikace zatím uzavřena nebyla.

### 2. Vybrat úpravy podle zpětné vazby

Navrhli jsme možnost po přijetí poptávky upravit zadání a množství, přiložit novou verzi výkresu a přidávat samostatné poznámky s autorem a časem. Tyto návrhy zatím čekají na rozhodnutí a implementaci. Současná verze má jedno společné pole poznámek a podklady se přikládají při prvním odeslání formuláře.

### 3. Připravit spolehlivé e-maily

Připojit firemní odesílání, ověřit doručení na domluvené zkušební adresy a doplnit opakovaný pokus při dočasné chybě. Majitel musí poznat, když se zprávu nepodaří odeslat.

**Výsledek:** upozornění, na která se dá při běžné práci spolehnout. Skutečné odesílání zapneme až po výslovném souhlasu.

### 4. Připravit provoz na internetu

Zajistit místo, kde aplikace poběží, její webovou adresu, pravidelné zálohy a upozornění na výpadek. Vyzkoušet také obnovení ze zálohy. Upravit ochranu proti nadměrnému odesílání pro skutečný provoz, zkontrolovat zabezpečení a otestovat další běžné prohlížeče.

Doplnit informace o nakládání s údaji podle konkrétní firmy, určit dobu jejich uchování a nastavit pravidelné odstraňování. Zajistit postup pro ztracené heslo majitele.

**Výsledek:** připravené podmínky pro použití se skutečnými zákazníky. Zveřejnění provedeme až po výslovném souhlasu.

### 5. Spustit omezenou zkoušku s první firmou

Po dokončení přípravy nechat aplikaci používat jednu firmu a sledovat, zda se poptávky neztrácejí, chodí upozornění a majitel má lepší přehled. Podle zkušeností rozhodnout o dalších úpravách.

**Výsledek:** ověřený přínos v každodenní práci.

## Co zatím nemusíme přidávat

Automatické odpovědi pomocí umělé inteligence, platby, předplatné, cenové nabídky, SMS, WhatsApp ani společný systém pro mnoho firem. Nejsou součástí první verze.

Fotografie, soukromé poznámky a připomínky jsme už přidali, aby první ukázka lépe odpovídala každodenní práci firmy. Další rozšíření vybereme podle zkušeností prvního majitele.

## Přenos a přihlášení na dalším počítači

Začni [návodem pro Windows](WINDOWS.md). Z projektu se znovu vytvoří 24 smyšlených poptávek, 48 náhledů e-mailů a připravený případ s výkresem a Janou. Při opakované přípravě se zachovají vlastní změny v již připravené ukázce. Návod na schůzku popisuje návrat na začátek nácviku.

Na novém počítači si při první instalaci zvolíš vlastní e-mail a heslo v místním souboru `.env`. Tato volba platí pro další přihlášení. Po osmi hodinách se přihlásíš znovu stejnými údaji. Příprava testů používá svůj oddělený účet. Hesla a místní databáze se přes GitHub nepřenášejí.

Ukázka pro NC Line používá smyšlené údaje. Propojení s KARATem by vyžadovalo souhlas firmy, konkrétní zadání a technické podklady. Do té doby je cílem ukázat postup a získat zpětnou vazbu.
