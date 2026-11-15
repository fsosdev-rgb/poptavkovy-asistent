# Spuštění na Windows

Tento návod odpovídá stavu projektu k 15. 11. 2026. Připraví místní demo na Windows 11, včetně výrobních poptávek, výkresu příruby a kolegyně Jany. Instalace potřebuje internet. Připravené demo pak běží přímo na počítači.

## 1. Nainstalujte potřebné programy

- [Node.js](https://nodejs.org/en/download) ve verzi **24.x**, pro běžný počítač zvolte Windows x64. Projekt má ověřenou tuto řadu; nevolte jinou hlavní verzi jen proto, že je nejnovější.
- [Git pro Windows](https://git-scm.com/downloads/win), pokud chcete projekt stahovat a aktualizovat příkazem `git`. Alternativně lze stáhnout ZIP z GitHubu.

Po instalaci otevřete nové okno PowerShellu. Zkontrolujte Node a nainstalujte správnou verzi správce knihoven:

```powershell
node --version
npm.cmd install --global pnpm@11.25.0
pnpm.cmd --version
```

Výsledky mají začínat `v24.` a `11.25.0`. Přípony `.cmd` v tomto návodu umožňují použít příkazy i tam, kde PowerShell blokuje skripty `.ps1`; bezpečnostní nastavení Windows kvůli tomu neměňte.

## 2. Stáhněte projekt ze soukromého GitHubu

Repozitář: [fsosdev-rgb/poptavkovy-asistent](https://github.com/fsosdev-rgb/poptavkovy-asistent).

Přihlaste se na GitHub pod účtem, který má k repozitáři přístup. Na stránce projektu vyberte **Code → Download ZIP** a archiv rozbalte, například do `C:\projekty\poptavkovy-asistent`. Otevřete tuto složku v PowerShellu:

```powershell
cd C:\projekty\poptavkovy-asistent
```

Ve složce musí být přímo soubor `package.json`. Jestli ZIP obsahuje další složku s koncovkou `-main`, vstupte do ní. Pro první spuštění je vhodná krátká cesta mimo OneDrive, protože běžící databáze se nemá synchronizovat mezi počítači.

Pro následné aktualizace je praktičtější **Code → HTTPS** a `git clone` s adresou z GitHubu. Přihlášení proveďte přes jeho přihlašovací okno; heslo ani přístupový klíč nevkládejte do adresy repozitáře.

```powershell
git clone https://github.com/fsosdev-rgb/poptavkovy-asistent.git
cd poptavkovy-asistent
```

## 3. Připravte vlastní nastavení

```powershell
pnpm.cmd install --frozen-lockfile
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

Kopírování `.env` provádějte jen při prvním spuštění. Pokud už soubor máte, nepřepisujte ho.

V Poznámkovém bloku vyplňte `ADMIN_EMAIL` a mezi uvozovky u `ADMIN_PASSWORD` vložte vlastní heslo o nejméně 12 znacích. Můžete ponechat ukázkový e-mail `spravce@example.test`. Uložte jako UTF-8 a zkontrolujte, že soubor má název přesně `.env`, nikoli `.env.txt`. Heslo nikomu neposílejte a nevkládejte ho do příkazové řádky.

Na novém počítači si přihlášení nastavíte jednou. Heslo z Macu se přes GitHub nepřenáší. Při každém dalším spuštění na Windows platí stejné údaje. Po osmi hodinách aplikace požádá o nové přihlášení se stejným heslem.

Ponechte `EMAIL_MODE="demo"`, `APP_URL="http://localhost:3000"`, `DATABASE_URL="file:./prisma/demo.db"`, `COOKIE_SECURE="false"` a `TRUST_PROXY="false"`. Cesta k databázi může zůstat s lomítky i ve Windows.

## 4. Vytvořte ukázková data a spusťte aplikaci

Spouštějte postupně; pokud příkaz skončí chybou, nejdříve ji vyřešte:

```powershell
pnpm.cmd db:generate
pnpm.cmd db:migrate
pnpm.cmd db:seed
pnpm.cmd admin:create
pnpm.cmd build
.\Spustit-demo.cmd
```

Jakmile okno oznámí `Ready`, otevřete [přihlášení](http://localhost:3000/admin). Použijte e-mail a heslo, které jste právě nastavili. Připraví se 24 fiktivních poptávek a 48 náhledů e-mailů. V seznamu vyhledejte **120 ocelových přírub**. Najdete výkres, poznámku o chybějícím rozměru a možnost předat poptávku **Janě Novotné**. Postup předvedení najdete v [SCHUZKA.md](SCHUZKA.md).

Okno aplikace nechte otevřené a zastavte ji pomocí **Ctrl+C**. Příště stačí ve složce projektu dvakrát kliknout na **Spustit-demo.cmd**. Spouštěč zapne demo režim s místní databází a otevře server jen pro tento počítač. Instalaci, přípravu dat a vytvoření správce při běžném spouštění neopakujte.

Jana slouží pro ukázku předání práce. Její heslo není sdílené; pro předvedení zůstaňte přihlášení vlastním účtem správce. Smyšlený výkres je uložen také v `prisma/fixtures/priruba-180x120-rev-A.pdf`.

## 5. Ověřte, že vše funguje

Odešlete poptávku se zkušebními údaji, přihlaste se, najděte ji a změňte její stav. Obnovte stránku a ověřte uloženou změnu. Zkuste také stažení přehledu pro Excel a náhled e-mailu.

Automatické kontroly lze spustit takto:

```powershell
pnpm.cmd lint
pnpm.cmd test
pnpm.cmd build
pnpm.cmd typecheck
pnpm.cmd exec playwright install chromium
pnpm.cmd test:e2e
```

Testy používají vlastní databázi `prisma/e2e.db`, kterou před během vytvářejí znovu. Tam nikdy neukládejte skutečná data. Heslo testovacího účtu se vytváří automaticky a není vaším heslem správce.

## Co se z původního počítače nepřenáší

- Hesla, klíče a soubor `.env`.
- Místní databáze, přihlášené relace a skutečné zákaznické údaje.
- Stažené knihovny, sestavená aplikace, testovací obrázky, logy a dočasné soubory.
- Jiné projekty, které ležely ve stejné pracovní složce.

Knihovny i databáze se znovu vytvoří předchozími příkazy. Zdrojový skript s fiktivními ukázkovými poptávkami součástí repozitáře je.

## Když se spuštění nedaří

- **Příkaz není rozpoznán:** otevřete nový PowerShell po instalaci Node.js; ověřte `node --version` a `pnpm.cmd --version`.
- **Chyba související s `better-sqlite3`:** ověřte Node 24 a správnou architekturu. Nekopírujte knihovny z Macu. Pokud se musí tato knihovna sestavovat, může být potřeba Python a Visual Studio Build Tools s C++ podle [návodu node-gyp pro Windows](https://github.com/nodejs/node-gyp#on-windows).
- **Nelze se přihlásit:** použijte údaje z této instalace Windows. Pokud jste heslo zapomněli, nastavte nové v místním `.env` a spusťte `pnpm.cmd admin:create`. Tento příkaz heslo změní a odhlásí stará přihlášení.
- **Formulář hlásí nepovolený původ:** používejte `http://localhost:3000`, stejně jako v `APP_URL`. Nezaměňujte jej s `127.0.0.1`.
- **Port 3000 už používá jiná aplikace:** ukončete její předchozí běh. Pokud port změníte, změňte zároveň `APP_URL` a restartujte aplikaci.

Podrobnosti: [README.md](README.md), [omezení skutečného provozu](DEPLOYMENT.md). Postup instalace pnpm vychází z [oficiální dokumentace](https://pnpm.io/installation); přímo používáme verzi připnutou pro tento projekt.

## Aktualizace již připraveného Windows

Zastavte aplikaci pomocí **Ctrl+C**. Při zastavené aplikaci zkopírujte složku `prisma` a vlastní `.env` do soukromé zálohy mimo složku projektu. Záloha obsahuje přihlášení a uložená data.

Pokud jste projekt získali příkazem `git clone`, spusťte ve složce projektu `git pull --ff-only`. Při hlášení o místních úpravách je nejprve zachovejte a vyřešte rozdíly. Při aktualizaci ZIPem rozbalte staženou verzi do nové složky a z původní instalace do ní přeneste pouze vlastní `.env` a databázi `prisma/demo.db`, případně její soubory `demo.db-wal`, `demo.db-shm` a `demo.db-journal`. Složku migrací použijte z nové verze. Původní složku ponechte jako zálohu.

V místním `.env` zkontrolujte `EMAIL_MODE="demo"` a `PRIVACY_VERSION="2026-11-04"`. Potom v nové nebo aktualizované složce postupně spusťte:

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd db:generate
pnpm.cmd db:migrate
pnpm.cmd db:seed
pnpm.cmd build
.\Spustit-demo.cmd
```

Migrace doplní názvy zakázek, týmové účty, firemní údaje, historii a PDF. Původní přihlášení zůstane použitelné. Opakovaná příprava ukázkových dat doplní chybějící výrobní případy a původní neupravený příklad příruby rozšíří o výkres a Janu. Vaše ruční změny připravené ukázky zachová. Při běžné aktualizaci příkaz `admin:create` vynechte, aby se vaše heslo a přihlášení zbytečně nepřenastavovaly.

Aplikaci spouštějte z kořene projektu podle tohoto návodu. PDF knihovna se načítá ze závislostí projektu a potřebuje podporu Node worker vláken, dostupnou v Node 24. Není potřeba instalovat Acrobat ani externí systémový PDF program.
