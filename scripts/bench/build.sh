#!/bin/sh
# Bundles the home's tool (src/components/HomepageIsland.tsx) into out.js, the
# page index.html loads. See README.md.
BENCH="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$BENCH/../.." && pwd)"
TOOLS="${TOOLS:-/opt/npm-tools/node_modules}"
cd "$REPO" && NODE_PATH="$TOOLS" "$TOOLS/.bin/esbuild" "$BENCH/entry.tsx" --bundle --outfile="$BENCH/out.js" --alias:@=./src --alias:lucide-react="$BENCH/stubs/lucide-react.tsx" --alias:sonner="$BENCH/stubs/sonner.tsx" --alias:@radix-ui/react-slider="$BENCH/stubs/radix-slider.tsx" --jsx=automatic --loader:.css=empty --define:import.meta.glob=__glob --banner:js="var __glob=function(){return {}};" --define:import.meta.env.PROD=false --define:import.meta.env.DEV=true --define:import.meta.env.PUBLIC_SUPABASE_URL=undefined --define:import.meta.env.PUBLIC_SUPABASE_ANON_KEY=undefined --log-level=error 2>&1 | head -30
ls -la "$BENCH/out.js" | awk '{print $5}'
