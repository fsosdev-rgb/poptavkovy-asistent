# Spuštění na Windows

Tento návod je pro místní demo na Windows 11. E-maily zůstanou vypnuté a aplikace bude dostupná jen na vašem počítači.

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
Copy-Item .env.example .env
notepad .env
```

Kopírování `.env` provádějte jen při prvním spuštění. Pokud už soubor máte, nepřepisujte ho.

V Poznámkovém bloku vyplňte `ADMIN_EMAIL` a mezi uvozovky u `ADMIN_PASSWORD` vložte vlastní nové heslo o nejméně 12 znacích. Uložte jako UTF-8 a zkontrolujte, že soubor má název přesně `.env`, nikoli `.env.txt`. Heslo nikomu neposílejte a nevkládejte ho do příkazové řádky.

Ponechte `EMAIL_MODE="demo"`, `APP_URL="http://localhost:3000"` a `DATABASE_URL="file:./prisma/demo.db"`. Žádný API klíč ani přístup k e-mailové schránce pro demo nepotřebujete. Cesta k databázi může zůstat s lomítky i ve Windows.

## 4. Vytvořte ukázková data a spusťte aplikaci

Spouštějte postupně; pokud příkaz skončí chybou, nejdříve ji vyřešte:

```powershell
pnpm.cmd db:generate
pnpm.cmd db:migrate
pnpm.cmd db:seed
pnpm.cmd admin:create
pnpm.cmd dev
```

Otevřete [formulář](http://localhost:3000) nebo [přihlášení majitele](http://localhost:3000/admin). Přihlašovací údaje jsou ty, které jste právě nastavili. Připraví se 18 fiktivních poptávek a 36 náhledů e-mailů.

Okno PowerShellu nechte otevřené. Aplikaci zastavíte pomocí **Ctrl+C**. Příště stačí vstoupit do stejné složky a spustit `pnpm.cmd dev`.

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
- **Nelze se přihlásit:** ověřte `.env`, délku hesla a úspěšné dokončení `pnpm.cmd admin:create`.
- **Formulář hlásí nepovolený původ:** používejte `http://localhost:3000`, stejně jako v `APP_URL`. Nezaměňujte jej s `127.0.0.1`.
- **Port 3000 už používá jiná aplikace:** ukončete její předchozí běh. Pokud port změníte, změňte zároveň `APP_URL` a restartujte aplikaci.

Podrobnosti: [README.md](README.md), [omezení skutečného provozu](DEPLOYMENT.md). Postup instalace pnpm vychází z [oficiální dokumentace](https://pnpm.io/installation); přímo používáme verzi připnutou pro tento projekt.

## Aktualizace na verzi s fotografiemi a poznámkami

Zastavte aplikaci a nejprve zálohujte databázi (při zastaveném procesu). Stáhněte aktuální zdroje ze soukromého GitHubu a ponechte si vlastní `.env`. Potom v PowerShellu spusťte:

```powershell
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate
pnpm build
pnpm start
```

Migrace zachová dosavadní poptávky. V `.env` změňte `PRIVACY_VERSION` na `2026-11-03`, protože informace nově zahrnují fotografie. Ukázkové poznámky a termíny vznikají při vytvoření nové demo DB; opakovaný seed vlastní poznámky nepřepíše. Fotografie i poznámky jsou součástí DB, a tedy i její zálohy. Tyto soubory do GitHubu nepatří.

## Týmová verze z 4. 11. 2026

Stejný aktualizační postup výše nyní doplní účty týmu, firemní údaje, historii a PDF. Původní přihlášení získá roli správce. V místním `.env` nastavte `PRIVACY_VERSION=2026-11-04`. Po přihlášení otevřete **Tým** pro vytvoření kolegů; vlastní hesla nikdy neukládejte do repozitáře. Pro šest dalších výrobních ukázek spusťte v demo režimu `pnpm db:seed`; existující poptávky zůstanou zachované.

Aplikaci spouštějte z kořene projektu podle tohoto návodu. PDF knihovna se načítá ze závislostí projektu a potřebuje podporu Node worker vláken, dostupnou v Node 24. Není potřeba instalovat Acrobat ani externí systémový PDF program.
