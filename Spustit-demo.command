#!/bin/zsh
# Spuštění připraveného místního dema dvojklikem ve Finderu.
set -u
cd -- "${0:A:h}" || exit 1

fail() {
  print -u2 -- "$1"
  exit 1
}

[[ -s .next/BUILD_ID && -f node_modules/next/dist/bin/next && -s prisma/demo.db && -f .env ]] ||
  fail 'Demo ještě není na tomto Macu připravené. Postup najdete v README.md.'

base='http://localhost:3000'
url="$base/admin/poptavky?q=120+ocelov%C3%BDch+p%C5%99%C3%ADrub"
build_id=$(<.next/BUILD_ID)
probe=(/usr/bin/curl --noproxy '*' --ipv4 --fail --silent --max-time 3)

this_demo_is_ready() {
  "${probe[@]}" --head "$base/_next/static/$build_id/_buildManifest.js" >/dev/null &&
    "${probe[@]}" "$base/" | /usr/bin/grep -F 'class="demo-ribbon"' >/dev/null
}

open_demo() {
  print -- "Poptávky otevřete na $url"
  /usr/bin/open "$url"
}

listeners=$(/usr/sbin/lsof -nP -iTCP:3000 -sTCP:LISTEN -Fn 2>/dev/null | /usr/bin/sed -n '/^n/p')
if [[ -n "$listeners" ]]; then
  if [[ "$listeners" == 'n127.0.0.1:3000' ]] && this_demo_is_ready; then
    open_demo
    exit $?
  fi
  fail 'Port 3000 používá jiná služba nebo starší verze aplikace. Ukončete ji v jejím okně a spusťte demo znovu.'
fi

node_bin=''
for candidate in "${commands[node]:-}" "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" /opt/homebrew/bin/node /usr/local/bin/node; do
  if [[ -x "$candidate" && "$("$candidate" --version 2>/dev/null)" == v24.* ]]; then
    node_bin="$candidate"
    break
  fi
done
[[ -n "$node_bin" ]] || fail 'Spuštění dema vyžaduje místní Node.js 24. Postup najdete v README.md.'

export APP_URL="$base" DATABASE_URL='file:./prisma/demo.db' EMAIL_MODE=demo
export COOKIE_SECURE=false TRUST_PROXY=false NEXT_TELEMETRY_DISABLED=1

print 'Spouštím demo. Toto okno nechte při ukázce otevřené. Demo ukončíte pomocí Ctrl+C.'
(
  for attempt in {1..45}; do
    kill -0 "$$" 2>/dev/null || exit
    if this_demo_is_ready; then
      open_demo
      exit
    fi
    sleep 0.5
  done
  print -u2 -- "Prohlížeč se nepodařilo otevřít automaticky. Zkuste $base/admin."
) &
exec "$node_bin" node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3000
