// Loads the data of the top bar (src/i18n/nav.ts, navWords.ts, the translations and the
// colours of components/ToolIcon.tsx) into Node, for the nav-*.mjs checks. Nothing is
// drawn: React and the stylesheets are left out. Uses the project's esbuild (a
// dependency of Astro), or the one named by ESBUILD.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const LANGS = ['en', 'fr', 'es', 'pt', 'de', 'it', 'ja', 'ko', 'zh', 'ru', 'pl', 'tr', 'nl', 'id', 'vi', 'ar', 'th', 'hi', 'uk', 'sv', 'cs', 'ro'];

export async function loadNav() {
  let esbuild;
  try { esbuild = await import('esbuild'); } catch { esbuild = await import(process.env.ESBUILD || '/opt/npm-tools/node_modules/esbuild/lib/main.js'); }
  const out = path.join(os.tmpdir(), `nav-data-${process.pid}.mjs`);
  await esbuild.build({
    stdin: {
      contents: `export * from '@/i18n/nav'; export { NAV_WORDS } from '@/i18n/navWords'; export { translations } from '@/lib/i18n';
                 export { TOOL_COLOR, TOOL_COLOR_ON_DARK, TOOL_FAMILY } from '@/components/ToolIcon'; export { LANG_META } from '@/i18n/langs';`,
      resolveDir: root, loader: 'ts',
    },
    bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', jsx: 'automatic',
    tsconfigRaw: { compilerOptions: { baseUrl: root, paths: { '@/*': ['src/*'] }, jsx: 'react-jsx' } },
    plugins: [{
      name: 'data-only',
      setup(b) {
        b.onResolve({ filter: /\.css$/ }, (a) => ({ path: a.path, namespace: 'nocss' }));
        b.onLoad({ filter: /.*/, namespace: 'nocss' }, () => ({ contents: '' }));
        b.onResolve({ filter: /^react(\/.*)?$/ }, (a) => ({ path: a.path, namespace: 'noreact' }));
        b.onLoad({ filter: /.*/, namespace: 'noreact' }, () => ({ contents: 'export const jsx = () => null, jsxs = jsx, Fragment = null; export default {};' }));
        // Vite's import.meta.glob (i18n/extra.ts reads i18n/ui/*.ts with it): written out as plain imports
        b.onLoad({ filter: /\.tsx?$/ }, (a) => {
          const code = fs.readFileSync(a.path, 'utf8');
          if (!code.includes('import.meta.glob')) return null;
          let n = 0, pre = '';
          const body = code.replace(/import\.meta\.glob\s*(?:<[^(]*?>)?\s*\(\s*(['"`])([^'"`]+)\1\s*(?:,\s*(\{[^}]*\}))?\s*\)/g, (all, q, pattern, opts) => {
            const eager = /eager\s*:\s*true/.test(opts || '');
            const head = pattern.slice(0, pattern.lastIndexOf('/') + 1);
            const rx = new RegExp('^' + pattern.slice(head.length).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$');
            const folder = path.resolve(path.dirname(a.path), head);
            const entries = fs.readdirSync(folder).filter((f) => rx.test(f)).sort().map((f) => {
              const abs = JSON.stringify(path.join(folder, f));
              if (!eager) return `${JSON.stringify(head + f)}: () => import(${abs})`;
              const id = `__glob${n++}`;
              pre += `import * as ${id} from ${abs};\n`;
              return `${JSON.stringify(head + f)}: ${id}`;
            });
            return `({${entries.join(', ')}})`;
          });
          return { contents: pre + body, loader: a.path.endsWith('x') ? 'tsx' : 'ts', resolveDir: path.dirname(a.path) };
        });
      },
    }],
  });
  const nav = await import(out);
  fs.unlinkSync(out);
  return nav;
}

/** The pages of the site: src/pages/**\/*.astro → their addresses. */
export function sitePages() {
  const pages = new Set();
  (function walk(dir, base) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(path.join(dir, e.name), base + '/' + e.name);
      else if (e.name.endsWith('.astro')) pages.add(e.name === 'index.astro' ? (base || '/') : base + '/' + e.name.slice(0, -6));
    }
  })(path.join(root, 'src/pages'), '');
  return pages;
}
