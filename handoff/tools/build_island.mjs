// Bundles one React entry file of a checkout for the browser test pages.
// Usage: node build_island.mjs <repo dir> <entry.tsx> <out.js>
import { build } from '/opt/npm-tools/node_modules/esbuild/lib/main.js';
const [repo, entry, out] = process.argv.slice(2);
const stub = { name: 'stub', setup(b) {
  b.onResolve({ filter: /^@\/i18n\/extra$/ }, () => ({ path: '/tmp/harness/extra-stub.ts' }));
  b.onResolve({ filter: /^lucide-react$/ }, () => ({ path: '/tmp/harness/lucide-stub.js' }));
  b.onResolve({ filter: /^sonner$/ }, () => ({ path: '/tmp/harness/sonner-stub.js' }));
  b.onResolve({ filter: /^(clsx|tailwind-merge|@radix-ui\/react-slider)$/ }, () => ({ path: '/tmp/harness/misc-stub.js' }));
} };
await build({ entryPoints: [entry], bundle: true, format: 'esm', jsx: 'automatic', outfile: out, logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"PUBLIC_SUPABASE_URL":"","PUBLIC_SUPABASE_ANON_KEY":"","DEV":false,"PROD":true}' },
  tsconfigRaw: { compilerOptions: { baseUrl: repo, paths: { '@/*': ['src/*'] }, jsx: 'react-jsx' } },
  nodePaths: ['/home/claude/.npm-global/lib/node_modules'], plugins: [stub] });
console.log('built', out);
