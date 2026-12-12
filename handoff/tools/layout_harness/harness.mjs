// The layout harness: every page of a checkout of realwheelpicker.com, rendered
// without Astro (which cannot be installed here), served on a local port.
//
//   import { buildHarness, startServer } from './harness.mjs';
//   const h = await buildHarness('/home/claude/wt/<name>');     // → /tmp/h-pages-<name>
//   const s = await startServer(h);                            // s.url, s.close()
//   GET <s.url>/tirage-au-sort              the page, islands rendered on the server then hydrated
//   GET <s.url>/tirage-au-sort?nojs=1       the same without hydration (the HTML Astro would send)
//   GET <s.url>/__list                      the routes (JSON)
//
// What is real: the .astro files themselves (frontmatter, template, slots,
// scoped styles, inline scripts, the Layout), the site's stylesheets, the
// React islands. What is a stand-in: Tailwind (see tools/build_tw.mjs), the
// icons and Radix primitives (stubs/), the build-time image and font
// handling. Pages are rendered on request, so an edit to a stylesheet shows
// on reload; an edit to a .astro or .tsx file needs buildHarness again.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ESBUILD, HERE, options } from './bundle.mjs';

const BUILD_TW = '/home/claude/tools/build_tw.mjs';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else out.push(f);
  }
  return out;
}

export const routeOf = (repo, file) => {
  let r = '/' + path.relative(path.join(repo, 'src/pages'), file).replace(/\.astro$/, '');
  r = r.replace(/\/index$/, '') || '/';
  return r;
};

/** Key of a component module, the same on the server and in the browser: its path under src/, without extension. */
export const KEY_FN = `function islandKey(spec, from) {
  var i = from.lastIndexOf('/src/');
  var src = from.slice(0, i + 5);
  var abs = spec.indexOf('@/') === 0 ? src + spec.slice(2) : spec.charAt(0) === '.' ? from.slice(0, from.lastIndexOf('/') + 1) + spec : spec;
  var parts = [];
  abs.split('/').forEach(function (p) { if (p === '..') parts.pop(); else if (p !== '.') parts.push(p); });
  abs = parts.join('/');
  return (abs.indexOf(src) === 0 ? abs.slice(src.length) : abs).replace(/\\.(tsx?|jsx?)$/, '');
}`;
const islandKey = new Function(`${KEY_FN}; return islandKey;`)();

export async function buildHarness(repoArg, outArg) {
  const repo = path.resolve(repoArg);
  const out = path.resolve(outArg || `/tmp/h-pages-${path.basename(repo)}`);
  const gen = path.join(out, '.gen');
  fs.mkdirSync(gen, { recursive: true });
  const { build } = await import(ESBUILD);
  const log = [];

  // 1. Tailwind stand-in (it holds index.css too)
  const tw = spawnSync(process.execPath, [BUILD_TW, repo, path.join(out, 'tw.css')], { encoding: 'utf8' });
  if (tw.status !== 0) log.push(`tailwind stand-in failed: ${tw.stderr}`);

  // 2. The pages, as one Node module
  const files = walk(path.join(repo, 'src/pages')).filter((f) => f.endsWith('.astro') && !path.basename(f).startsWith('_') && !/\[/.test(f)).sort();
  let skipped = [];
  const renderFile = path.join(out, 'render.mjs');
  for (let attempt = 0; attempt < 8; attempt++) {
    const use = files.filter((f) => !skipped.includes(f));
    const entry = path.join(gen, 'pages.gen.mjs');
    fs.writeFileSync(entry,
      `import { startPage, endPage, renderComponent, cssOf } from ${JSON.stringify(path.join(HERE, 'runtime.mjs'))};\n` +
      use.map((f, i) => `import P${i} from ${JSON.stringify(f)};`).join('\n') + '\n' +
      `export const PAGES = {\n${use.map((f, i) => `  ${JSON.stringify(routeOf(repo, f))}: P${i},`).join('\n')}\n};\n` +
      `export function render(route) {\n` +
      `  const comp = PAGES[route];\n  if (!comp) return null;\n` +
      `  startPage({ locals: {}, route });\n  let html = '', error = null;\n` +
      `  try { html = renderComponent(comp, {}, { default: '' }, new URL(route, 'https://realwheelpicker.com')); } catch (e) { error = String(e && e.stack || e); }\n` +
      `  const info = endPage();\n` +
      `  return { html, error, css: cssOf(comp), styles: info.styles, scripts: info.scripts, islands: info.islands, file: comp.file };\n}\n`);
    try {
      await build(options(repo, {
        entryPoints: [entry], outfile: renderFile, platform: 'node', logLevel: 'silent',
        banner: { js: `import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);` },
        define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"PUBLIC_SUPABASE_URL":"","PUBLIC_SUPABASE_ANON_KEY":"","DEV":false,"PROD":false,"SSR":true}' },
      }));
      break;
    } catch (e) {
      const bad = new Set();
      for (const er of e.errors || []) {
        const f = er.location && er.location.file ? path.resolve(er.location.file) : '';
        log.push(`${path.relative(repo, f)}:${er.location ? er.location.line : '?'}: ${er.text}`);
        if (f.endsWith('.astro') && use.includes(f)) bad.add(f);
      }
      if (!bad.size) { fs.writeFileSync(path.join(out, 'build.log'), log.join('\n') + '\n'); throw new Error(`harness build failed:\n${log.slice(-12).join('\n')}`); }
      skipped = skipped.concat([...bad]);
    }
  }

  // 3. The islands, for the browser
  const keys = new Map();
  for (const f of walk(path.join(repo, 'src')).filter((x) => x.endsWith('.astro'))) {
    const src = fs.readFileSync(f, 'utf8');
    const fm = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---/.exec(src);
    if (!fm) continue;
    for (const m of fm[1].matchAll(/^[ \t]*import\s+(?!type\b)(?:[\w*${}\s,]+?\s+from\s+)?(['"])([^'"]+)\1/gm)) {
      const spec = m[2];
      if (/\.(astro|css|scss)$/.test(spec) || !/^(@\/|\.)/.test(spec)) continue;
      const key = islandKey(spec, f);
      const abs = path.join(repo, 'src', key);
      if (fs.existsSync(abs + '.tsx')) keys.set(key, abs + '.tsx');
    }
  }
  const list = [...keys.entries()].sort();
  fs.writeFileSync(path.join(gen, 'islands.gen.ts'),
    list.map(([, abs], i) => `import * as m${i} from ${JSON.stringify(abs)};`).join('\n') +
    `\nexport const REG: Record<string, any> = {\n${list.map(([k], i) => `  ${JSON.stringify(k)}: m${i},`).join('\n')}\n};\n` +
    `${KEY_FN}\nexport { islandKey };\n`);
  fs.copyFileSync(path.join(HERE, 'browser_entry.tsx'), path.join(gen, 'browser_entry.tsx'));
  await build(options(repo, { entryPoints: [path.join(gen, 'browser_entry.tsx')], outfile: path.join(out, 'app.js') }));

  fs.writeFileSync(path.join(out, 'build.log'), log.join('\n') + '\n');
  return { repo, out, skipped: skipped.map((f) => path.relative(repo, f)), log, routes: files.filter((f) => !skipped.includes(f)).map((f) => routeOf(repo, f)) };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };

function freePort(from = 8800, to = 8999) {
  const start = from + Math.floor(Math.random() * (to - from));
  const tryPort = (p, left) => new Promise((resolve, reject) => {
    if (left <= 0) return reject(new Error('no free port between 8800 and 8999'));
    const s = net.createServer();
    s.once('error', () => resolve(tryPort(p + 1 > to ? from : p + 1, left - 1)));
    s.listen(p, '127.0.0.1', () => s.close(() => resolve(p)));
  });
  return tryPort(start, to - from + 1);
}

export async function startServer(h, portArg) {
  const { repo, out } = h;
  const mod = await import(path.join(out, 'render.mjs') + '?t=' + Date.now());
  const { build } = await import(ESBUILD);
  const scripts = new Map();
  const cssPath = (entry) => {
    const [spec, from] = entry.split('\u0000');
    const abs = spec.startsWith('@/') ? path.join(repo, 'src', spec.slice(2)) : path.resolve(path.dirname(from), spec);
    return abs;
  };
  const pageHtml = async (route, query) => {
    const r = mod.render(route);
    if (!r) return null;
    if (r.error) return `<!doctype html><meta charset="utf-8"><pre>render error in ${route}\n${r.error.replace(/</g, '&lt;')}</pre>`;
    let head = `<style>astro-island,astro-slot,astro-static-slot{display:contents}</style>\n`;
    for (const c of r.css) {
      const abs = cssPath(c);
      head += abs.endsWith('/src/index.css') ? `<link rel="stylesheet" href="/tw.css">\n` : `<link rel="stylesheet" href="/__css${abs}">\n`;
    }
    for (const s of r.styles) head += `<style>${s}</style>\n`;
    let tail = '';
    for (const s of r.scripts) {
      const id = crypto.createHash('md5').update(`${s.file}#${s.n}`).digest('hex').slice(0, 10);
      if (!scripts.has(id)) scripts.set(id, s);
      tail += `<script type="module" src="/_s/${id}.js"></script>\n`;
    }
    if (!query.has('nojs')) tail += `<script type="module" src="/app.js"></script>\n`;
    let html = r.html;
    html = html.includes('</head>') ? html.replace('</head>', head + '</head>') : head + html;
    html = html.includes('</body>') ? html.replace('</body>', tail + '</body>') : html + tail;
    return '<!doctype html>\n' + html;
  };
  const server = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://x');
      let p = decodeURIComponent(u.pathname);
      const send = (code, body, type) => { res.writeHead(code, { 'content-type': type || 'text/plain; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); };
      if (p === '/__list') return send(200, JSON.stringify({ routes: Object.keys(mod.PAGES), skipped: h.skipped }), TYPES['.json']);
      if (p === '/tw.css' || p === '/app.js') return send(200, fs.readFileSync(path.join(out, p.slice(1))), TYPES[path.extname(p)]);
      if (p.startsWith('/__css/')) {
        const f = p.slice('/__css'.length);
        if (!f.startsWith(repo + '/') || !fs.existsSync(f)) return send(404, 'no such stylesheet');
        return send(200, fs.readFileSync(f), TYPES['.css']);
      }
      if (p.startsWith('/_s/')) {
        const id = p.slice(4, -3);
        const s = scripts.get(id);
        if (!s) return send(404, 'no such script');
        if (!s.code) {
          const src = fs.readFileSync(s.file, 'utf8');
          const blocks = [...src.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
          // the n-th raw block of the template (styles and scripts counted together, as astro_lite does)
          const all = [...src.replace(/^---[\s\S]*?\n---/, (m) => m.replace(/[^\n]/g, ' ')).matchAll(/<(script|style)\b[^>]*?(\/?)>/g)].filter((m) => !m[2]);
          const nth = all[s.n];
          const body = nth ? src.slice(nth.index + nth[0].length, src.indexOf(`</${nth[1]}`, nth.index)) : (blocks[0] ? blocks[0][1] : '');
          const r = await build(options(repo, { stdin: { contents: body, resolveDir: path.dirname(s.file), loader: 'ts', sourcefile: path.basename(s.file) + '.script.ts' }, write: false }));
          s.code = r.outputFiles[0].text;
        }
        return send(200, s.code, TYPES['.js']);
      }
      const route = p.length > 1 ? p.replace(/\/$/, '') : p;
      if (mod.PAGES[route]) {
        const html = await pageHtml(route, u.searchParams);
        return send(200, html, TYPES['.html']);
      }
      const pub = path.join(repo, 'public', p);
      if (pub.startsWith(path.join(repo, 'public')) && fs.existsSync(pub) && fs.statSync(pub).isFile()) return send(200, fs.readFileSync(pub), TYPES[path.extname(pub)] || 'application/octet-stream');
      send(404, 'not found: ' + p);
    } catch (e) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(String(e && e.stack || e));
    }
  });
  const port = portArg || await freePort();
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${port}`, port, routes: Object.keys(mod.PAGES), render: mod.render, close: () => new Promise((r) => server.close(r)) };
}

// node harness.mjs <repo> [port]   → builds, serves until killed
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const h = await buildHarness(process.argv[2]);
  if (h.skipped.length) console.log('pages left out (see build.log):', h.skipped.join(', '));
  const s = await startServer(h, process.argv[3] ? Number(process.argv[3]) : undefined);
  console.log(`${s.routes.length} pages of ${h.repo} on ${s.url}  (output: ${h.out})`);
}
