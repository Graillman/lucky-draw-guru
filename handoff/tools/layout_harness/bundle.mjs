// esbuild set-up shared by the layout harness: the site's "@/…" alias, stand-ins
// for the packages that are not installed here, import.meta.glob, .astro files.
import fs from 'node:fs';
import path from 'node:path';
import { astroToModule, transformGlob } from './astro_lite.mjs';

export const ESBUILD = '/opt/npm-tools/node_modules/esbuild/lib/main.js';
export const HERE = path.dirname(new URL(import.meta.url).pathname);
const NODE_PATHS = ['/home/claude/.npm-global/lib/node_modules', '/opt/npm-tools/node_modules'];
const listDir = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []);

/** The names the site imports from the packages that are stood in for (icons, UI primitives). */
function scanNames(repo) {
  const names = new Map();     // package → Set of names
  const add = (pkg, n) => { if (!names.has(pkg)) names.set(pkg, new Set()); names.get(pkg).add(n); };
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      if (!/\.(tsx?|astro)$/.test(e.name)) continue;
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/import\s+(?:type\s+)?([\w*${}\s,]+?)\s+from\s+["'](lucide-react|@radix-ui\/[\w-]+)["']/g)) {
        const pkg = m[2];
        add(pkg, 'default');
        const named = /\{([^}]*)\}/.exec(m[1]);
        if (named) for (const part of named[1].split(',')) { const n = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]; if (/^[A-Za-z_]\w*$/.test(n)) add(pkg, n); }
        const ns = /\*\s+as\s+(\w+)/.exec(m[1]);
        if (ns) for (const u of src.matchAll(new RegExp(`\\b${ns[1]}\\.([A-Za-z_]\\w*)`, 'g'))) add(pkg, u[1]);
      }
    }
  };
  walk(path.join(repo, 'src'));
  return names;
}

export function plugins(repo) {
  const stub = (f) => ({ path: path.join(HERE, 'stubs', f) });
  const names = scanNames(repo);
  return [{
    name: 'harness',
    setup(b) {
      // icons and UI primitives: one stand-in component per imported name
      b.onResolve({ filter: /^(lucide-react$|@radix-ui\/)/ }, (a) => ({ path: a.path, namespace: 'stand-in' }));
      b.onLoad({ filter: /.*/, namespace: 'stand-in' }, (a) => {
        const kind = a.path === 'lucide-react' ? 'icons' : 'boxes';
        const list = [...(names.get(a.path) || [])].filter((n) => n !== 'default');
        const code = `import make from ${JSON.stringify(path.join(HERE, 'stubs', 'proxy.cjs'))};\nconst all = make(${JSON.stringify(kind)});\n` +
          list.map((n) => `export const ${n} = all[${JSON.stringify(n)}];`).join('\n') + `\nexport default all;\n`;
        return { contents: code, loader: 'js', resolveDir: HERE };
      });
      b.onResolve({ filter: /^(clsx|tailwind-merge|class-variance-authority|sonner)$/ }, () => stub('misc.cjs'));
      // stylesheets are linked by the page, not bundled
      b.onResolve({ filter: /\.(css|scss)$/ }, (a) => ({ path: a.path, namespace: 'css-skip' }));
      b.onLoad({ filter: /.*/, namespace: 'css-skip' }, () => ({ contents: '', loader: 'js' }));
      b.onLoad({ filter: /\.astro$/ }, (a) => {
        const src = fs.readFileSync(a.path, 'utf8');
        const m = astroToModule(src, a.path, { runtime: path.join(HERE, 'runtime.mjs') });
        return { contents: transformGlob(m.code, path.dirname(a.path), listDir), loader: 'tsx', resolveDir: path.dirname(a.path) };
      });
      b.onLoad({ filter: /\.tsx?$/ }, (a) => {
        if (!a.path.startsWith(repo)) return null;
        const src = fs.readFileSync(a.path, 'utf8');
        if (!src.includes('import.meta.glob')) return null;
        return { contents: transformGlob(src, path.dirname(a.path), listDir), loader: a.path.endsWith('x') ? 'tsx' : 'ts', resolveDir: path.dirname(a.path) };
      });
    },
  }];
}

export function options(repo, extra = {}) {
  return {
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"PUBLIC_SUPABASE_URL":"","PUBLIC_SUPABASE_ANON_KEY":"","DEV":false,"PROD":false,"SSR":false}' },
    tsconfigRaw: { compilerOptions: { baseUrl: repo, paths: { '@/*': ['src/*'] }, jsx: 'react-jsx' } },
    nodePaths: NODE_PATHS,
    plugins: plugins(repo),
    ...extra,
  };
}

// node bundle.mjs <repo> <entry.tsx> <out.js>
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [repo, entry, out] = process.argv.slice(2);
  const { build } = await import(ESBUILD);
  await build(options(path.resolve(repo), { entryPoints: [entry], outfile: out }));
  console.log('built', out);
}
