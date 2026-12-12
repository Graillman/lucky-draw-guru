#!/bin/bash
# Offline type check of a checkout of the site (.ts/.tsx, React 18 types).
# Usage: typecheck.sh <repo dir>     No output and exit 0 = OK.
# Each checkout gets its own tsconfig, so several checks can run at once.
REPO="${1:-/home/claude/lucky-draw-guru}"
NAME="$(echo "$REPO" | tr '/' '_')"
cd /tmp/types || exit 2
REPO="$REPO" NAME="$NAME" python3 - <<'PY'
import json, glob, os
repo = os.environ['REPO']; name = os.environ['NAME']
cfg = json.load(open('/tmp/types/tsconfig.json'))
src = os.path.join(repo, 'src')
files = ['/tmp/types/shims.d.ts', '/tmp/types/lucide.d.ts']
for pat in ('**/*.ts', '**/*.tsx'):
    for f in glob.glob(os.path.join(src, pat), recursive=True):
        if f.endswith('.d.ts') or '/pages/' in f or 'env.d.ts' in f:
            continue
        files.append(f)
cfg['files'] = sorted(set(files))
cfg['compilerOptions']['paths']['@/*'] = [src + '/*']
json.dump(cfg, open('/tmp/types/tsconfig.%s.json' % name, 'w'), indent=1)
PY
node /opt/npm-tools/node_modules/typescript/bin/tsc -p "/tmp/types/tsconfig.$NAME.json" --ignoreDeprecations 6.0
