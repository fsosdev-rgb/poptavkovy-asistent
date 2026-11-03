# Poptávkový asistent — kde jsme a co dál

Stav k 3. listopadu 2026. Jednoduchý přehled bez technických pojmů.

## Co vytváříme

Aplikaci pro malou řemeslnou nebo výrobní firmu, aby měla všechny poptávky od zákazníků na jednom místě a věděla, které ještě čekají na odpověď.

Zákazník vyplní formulář. Majitel firmy si zprávu přečte ve svém přehledu a označí, zda je nová, řeší se, nebo je dokončená. Aplikace připraví také potvrzení pro zákazníka a upozornění pro majitele.

První verze je pro jednu firmu. Později ji můžeme přizpůsobit dalším firmám, každé s vlastním odděleným prostředím.

## Kde jsme právě teď

**Máme funkční demo, které lze spustit na tomto počítači a předvést prvnímu zájemci.** Demo znamená zkušební verzi s vymyšlenými zákazníky. Aplikace zatím není zveřejněná pro skutečné zákazníky a skutečné e-maily neodesílá.

Základní cesta od odeslání poptávky po její vyřízení už funguje. Před běžným používáním ve firmě zbývá připravit provoz a ověřit jej v praxi.

## Co už máme hotové

- **Formulář pro zákazníka:** jméno, e-mail, nepovinný telefon, typ zakázky a popis přání. Zákazník se také seznámí s informacemi o použití svých údajů.
- **Kontrolu vyplnění:** aplikace upozorní na chybné nebo neúplné údaje. Má základní ochranu proti nevyžádaným zprávám a příliš častému odesílání.
- **Uložení poptávek:** zpráva se uloží spolu s datem přijetí a svým stavem. Stejné odeslání nemá vytvářet dvě poptávky.
- **Přihlášení majitele:** přehled zákaznických zpráv je přístupný po přihlášení. Hesla jsou uložená v chráněné podobě.
- **Přehled práce:** počet nových, rozpracovaných a dokončených poptávek, seznam zpráv a jejich detail.
- **Hledání a výběr podle stavu:** majitel může najít konkrétní poptávku a změnit její stav. Změna zůstane uložená i po obnovení stránky.
- **Připravené e-maily:** potvrzení zákazníkovi a upozornění majiteli lze zobrazit jako náhled. V demu se nikomu neposílají. Problém s e-mailem nezruší uloženou poptávku.
- **Stažení přehledu pro Excel:** poptávky lze stáhnout do souboru, který Excel otevře i s českými znaky.
- **Přizpůsobení firmě:** lze nastavit název, kontaktní e-mail a základní texty. Zatím to nastavuje člověk spravující aplikaci; nejde to měnit přímo v přehledu nastavení.
- **Ukázková data:** 18 vymyšlených českých poptávek a 36 ukázkových e-mailů.
- **Návody:** máme postup spuštění, popsaná omezení a postup pro odstranění starých zákaznických údajů. Automatické pravidelné mazání zatím není zapnuté.

- **Fotografie zakázky:** zákazník může přiložit až tři obrázky. Majitel je uvidí po přihlášení; cizí návštěvník je neotevře.
- **Soukromé poznámky:** majitel si k poptávce uloží domluvu nebo důležité podrobnosti. Zákazník je nevidí a do e-mailu ani Excelu se nepřidávají.
- **Další krok a termín:** například „Zavolat kvůli zaměření“. Přehled zvýrazní dnešní a zpožděné úkoly. Dokončené poptávky z připomínek zmizí. Připomínky jsou zatím jen v aplikaci, neposílají zprávy.
- **Přenos na Windows:** máme samostatný návod a soukromý [GitHub projektu](https://github.com/fsosdev-rgb/poptavkovy-asistent). Hesla, databáze a zákaznické fotografie se do něj neukládají.

## Jak aplikace vypadá

Nový vzhled používá tmavou modrou, teplou světlou barvu a měděné doplňky. Úvodní stránka má výrazný nadpis a přehledný formulář. Prostředí pro majitele má levou nabídku, jasné počty poptávek a barevně odlišené stavy. Rozložení je upravené také pro telefon.

## Co jsme už ověřili

Při poslední kontrole 3. listopadu prošlo 54 menších automatických kontrol a 4 scénáře v prohlížeči, které napodobují práci člověka. Prošlo také sestavení aplikace a kontroly jejího kódu.

Ověřili jsme například odeslání a uložení poptávky, přihlášení, zamítnutí přístupu bez přihlášení, změnu stavu, náhledy e-mailů, stažení pro Excel a ovládání na mobilním rozměru obrazovky.

Nově jsme ověřili také přiložení a chráněné otevření fotografie, uložení poznámek a termínu po obnovení stránky, připomínky a jejich skrytí při dokončení.

To potvrzuje fungování testovaných postupů. Zatím jsme neověřili doručování skutečných e-mailů, dlouhodobý provoz na internetu, velké množství návštěvníků ani chování ve všech prohlížečích. Samostatná důkladná bezpečnostní prověrka ještě neproběhla.

## Co doporučuji udělat dál

### 1. Připravit ukázku pro jednu konkrétní firmu

Vybrat první firmu a doplnit její skutečný název, kontakt, nabídku prací a texty. Domluvit, kdo poptávky vyřizuje a za jak dlouho se zákazníkovi běžně ozve.

**Výsledek:** firma uvidí aplikaci tak, jak by ji sama používala.

### 2. Nechat majitele projít celý postup

Se zkušebními údaji odeslat poptávku, najít ji, přečíst, změnit její stav a stáhnout přehled. Zjistit, co je nejasné nebo zbytečně zdlouhavé.

**Výsledek:** konkrétní připomínky od člověka, který s aplikací bude pracovat.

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

## Nejbližší rozhodnutí

**Pro kterou konkrétní firmu připravíme první ukázku?** Potřebujeme její název, nabízené práce, kontaktní e-mail a člověka, který bude poptávky vyřizovat.

Úspěch první verze poznáme jednoduše: zákazník snadno odešle zprávu a majitel ji najde, dostane upozornění a ví, co má řešit.
