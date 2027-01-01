#!/bin/sh
# Builds the bench and plays every scenario. Exit code 1 when one fails.
BENCH="$(cd "$(dirname "$0")" && pwd)"
TOOLS="${TOOLS:-/opt/npm-tools/node_modules}"
cd "$BENCH" || exit 1
sh build.sh > /dev/null || exit 1
bad=0
for t in t1 t2 t4 t5 t6 t7 t8; do
  out="$(node "$t.mjs" 2>&1)"
  ok=$(printf '%s\n' "$out" | grep -c '^OK')
  ko=$(printf '%s\n' "$out" | grep -c '^ECHEC')
  echo "$t: $ok ok, $ko failed"
  if [ "$ko" != "0" ] || [ "$ok" = "0" ]; then bad=1; printf '%s\n' "$out" | grep '^ECHEC'; fi
done
for u in unit.ts url.ts file.mts; do
  if "$TOOLS/.bin/tsx" --tsconfig tsconfig.json "$u" 2>&1 | tail -1 | grep -q -E 'TOUT (EST BON|PASSE)'; then echo "$u: ok"; else echo "$u: failed"; bad=1; fi
done
exit $bad
