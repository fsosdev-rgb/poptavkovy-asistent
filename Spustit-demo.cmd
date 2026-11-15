@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
if errorlevel 1 goto folder_error

where node >nul 2>&1
if errorlevel 1 goto node_error
node -e "process.exit(process.versions.node.split('.')[0] === '24' ? 0 : 1)"
if errorlevel 1 goto node_error

if not exist ".env" goto setup_error
if not exist ".next\BUILD_ID" goto setup_error
if not exist "prisma\demo.db" goto setup_error
if not exist "node_modules\next\dist\bin\next" goto setup_error

set "APP_URL=http://localhost:3000"
set "DATABASE_URL=file:./prisma/demo.db"
set "EMAIL_MODE=demo"
set "COOKIE_SECURE=false"
set "TRUST_PROXY=false"
set "NEXT_TELEMETRY_DISABLED=1"

echo Spouštím připravené demo. Toto okno nechte během ukázky otevřené.
echo Po hlášení Ready otevřete v prohlížeči http://localhost:3000/admin
echo Pro ukončení stiskněte Ctrl+C.
node "node_modules\next\dist\bin\next" start --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto start_error
exit /b 0

:folder_error
echo Složku projektu se nepodařilo otevřít.
goto failed

:node_error
echo Nainstalujte Node.js 24 a otevřete spouštěč znovu. Postup je ve WINDOWS.md.
goto failed

:setup_error
echo Nejprve připravte projekt podle WINDOWS.md v této složce.
goto failed

:start_error
echo Spuštění skončilo. Pokud už jiné okno provozuje demo, použijte jej.
echo Podrobnosti chyby jsou výše. Návod najdete ve WINDOWS.md.

:failed
pause
exit /b 1
