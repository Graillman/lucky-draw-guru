// Checks every page of the sitemap the way a search engine reads it first: the
// HTML as served, no script run. No dependency: plain Node 18+ (fetch).
//
//   node scripts/check-seo-pages.mjs <base-url> [--sitemap=<url|file>] [--only=/a,/b] [--quiet]
//
//   <base-url>  where the pages are fetched: the offline workshop
//               (http://127.0.0.1:8842), a Cloudflare preview, or
//               https://realwheelpicker.com
//
// The pages: the <loc> of <base>/sitemap.xml (or of --sitemap), each fetched
// at its path on <base> (the sitemap names production addresses). Where no
// sitemap is served (the offline workshop serves none), the routes of
// <base>/__list, kept by the rules of scripts/generate-sitemap.mjs: not the
// pages astro.config.mjs leaves out, no noindex page, no page canonicalised to
// another address, no redirect stub.
//
// Errors (exit code 1 when there is one):
//   - title: one <title> in the head; at most 60 characters on a page written
//     in a Latin script;
//   - description: one meta description, at most 160 characters;
//   (characters as a reader sees them: a Thai or Devanagari vowel sign joined
//   to its letter is one character with it)
//   - canonical: one, the page's own production address;
//   - h1: exactly one;
//   - JSON-LD: every block parses; one FAQPage at most, and its questions are
//     the questions shown on the page (the <summary> of its FAQ list), the
//     same ones, no more, no fewer; each answer's text is on the page too;
//   - hreflang: a page of a cluster names itself; each page it names answers
//     200, is its own canonical, gives itself the same code and names the
//     first page back (reciprocal); one address per code; one x-default;
//   - no two pages with the same title or the same description.
// Notes (no error):
//   - titles and descriptions in other scripts (CJK, Thai, Cyrillic, Arabic,
//     Devanagari): search engines cut titles by width, not by characters; a
//     CJK character is about as wide as two Latin ones, so the width is
//     counted that way and noted past 60 (titles) or 160 (descriptions).

import fs from 'node:fs';

const SITE = 'https://realwheelpicker.com';
const args = process.argv.slice(2);
const opt = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3) || null;
const base = (args.find((a) => !a.startsWith('--')) || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(base)) {
  console.error('usage: node scripts/check-seo-pages.mjs <base-url> [--sitemap=<url|file>] [--only=/a,/b] [--quiet]');
  process.exit(2);
}
const only = opt('only') ? opt('only').split(',').map((p) => norm(p)) : null;
const quiet = args.includes('--quiet');

// Same filter as astro.config.mjs (pages never listed in the sitemap).
const NOT_LISTED = /\/(404|embed|gallery|probability-picker|social-giveaway|teacher-picker)\/?$/;
// Languages written in a Latin script: their titles are held to 60 characters.
const LATIN = new Set(['en', 'fr', 'es', 'pt', 'de', 'it', 'pl', 'tr', 'nl', 'id', 'vi', 'sv', 'cs', 'ro']);

function norm(p) {
  const s = String(p).replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '').replace(/\/+$/, '');
  return s.startsWith('/') ? s : `/${s}`;
}
const prodUrl = (path) => (path === '/' ? `${SITE}/` : `${SITE}${path}`);

// ---------------------------------------------------------------------------
// A small HTML reader: enough for the pages of this site (Astro and React
// write every closing tag). Raw-text elements keep their content as one text.
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title', 'xmp']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', mdash: '—', ndash: '–', laquo: '«', raquo: '»', times: '×', middot: '·', copy: '©', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') {
    const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : m;
  }
  return ENT[e.toLowerCase()] ?? m;
});

function parseAttrs(raw) {
  const out = {};
  for (const m of raw.matchAll(/([^\s"'=\/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
}

function parseHtml(html) {
  const root = { name: '#root', attrs: {}, children: [], parent: null };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const re = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\?[^>]*>|<(\/?)([a-zA-Z][^\s\/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let last = 0;
  let m;
  const text = (s) => { if (s) top().children.push({ name: '#text', text: s, parent: top() }); };
  while ((m = re.exec(html))) {
    if (m.index > last) text(html.slice(last, m.index));
    last = re.lastIndex;
    if (!m[2]) continue;
    const name = m[2].toLowerCase();
    if (m[1]) {
      for (let k = stack.length - 1; k > 0; k--) {
        if (stack[k].name === name) { stack.length = k; break; }
      }
      continue;
    }
    const node = { name, attrs: parseAttrs(m[3]), children: [], parent: top() };
    top().children.push(node);
    if (RAW.has(name)) {
      // (searched in the text itself: lowercasing the whole page would move
      // the offsets, "İ" becoming two characters)
      const endRe = new RegExp(`</${name}`, 'ig');
      endRe.lastIndex = last;
      const end = endRe.exec(html);
      const stop = end ? end.index : html.length;
      node.children.push({ name: '#text', text: html.slice(last, stop), parent: node, raw: true });
      const close = html.indexOf('>', stop);
      last = re.lastIndex = close < 0 ? html.length : close + 1;
      continue;
    }
    if (!VOID.has(name) && !/\/\s*$/.test(m[3])) stack.push(node);
  }
  if (last < html.length) text(html.slice(last));
  return root;
}

function* walk(node) {
  for (const c of node.children || []) {
    yield c;
    if (c.children) yield* walk(c);
  }
}
const all = (node, pred) => [...walk(node)].filter((n) => n.name !== '#text' && pred(n));
const first = (node, pred) => { for (const n of walk(node)) if (n.name !== '#text' && pred(n)) return n; return null; };
const classes = (n) => (n.attrs.class || '').split(/\s+/).filter(Boolean);
const ancestor = (n, pred) => { for (let p = n.parent; p; p = p.parent) if (p.name !== '#text' && pred(p)) return p; return null; };
const HIDDEN_TEXT = new Set(['script', 'style', 'template', 'noscript', 'title']);
function textOf(node) {
  let s = '';
  for (const c of node.children || []) {
    if (c.name === '#text') s += c.raw ? '' : decode(c.text);
    else if (!HIDDEN_TEXT.has(c.name)) s += (c.name === 'br' ? ' ' : '') + textOf(c) + (/^(p|div|li|h[1-6]|td|th|summary|section|tr)$/.test(c.name) ? ' ' : '');
  }
  return s;
}
const clean = (s) => decode(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim().normalize('NFC');

// Width of a text in "Latin characters": CJK, kana, hangul and full-width
// forms count two.
const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/;
// Characters as a reader sees them (grapheme clusters): a Thai or Devanagari
// vowel sign takes no room of its own.
const SEG = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const graphemes = (s) => [...SEG.segment(s)].map((g) => g.segment);
const width = (s) => graphemes(s).reduce((w, ch) => w + (WIDE.test(ch) ? 2 : 1), 0);
const chars = (s) => graphemes(s).length;

// ---------------------------------------------------------------------------
// The pages to check.
async function get(url) {
  try {
    const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'rwp-seo-check' } });
    return { status: res.status, location: res.headers.get('location'), body: res.status === 200 ? await res.text() : '' };
  } catch (e) {
    return { status: 0, error: String(e.message || e), body: '' };
  }
}

async function sitemapLocs(src) {
  const read = async (s) => (/^https?:/.test(s) ? (await get(s)) : { status: fs.existsSync(s) ? 200 : 404, body: fs.existsSync(s) ? fs.readFileSync(s, 'utf8') : '' });
  const r = await read(src);
  if (r.status !== 200 || !/<(urlset|sitemapindex)\b/.test(r.body)) return null;
  const locs = [...r.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decode(m[1]));
  if (/<sitemapindex\b/.test(r.body)) {
    const out = [];
    for (const l of locs) {
      const child = await sitemapLocs(/^https?:/.test(src) ? base + new URL(l).pathname : l);
      if (child) out.push(...child);
    }
    return out;
  }
  return locs;
}

const pages = new Map(); // path -> page record
async function load(path) {
  if (pages.has(path)) return pages.get(path);
  const r = await get(base + (path === '/' ? '/' : path));
  const rec = { path, url: prodUrl(path), status: r.status, location: r.location, html: r.body, errors: [], notes: [] };
  pages.set(path, rec);
  if (r.status === 200) analyse(rec);
  return rec;
}

function analyse(p) {
  const doc = parseHtml(p.html);
  const html = first(doc, (n) => n.name === 'html');
  const head = first(doc, (n) => n.name === 'head') || doc;
  const body = first(doc, (n) => n.name === 'body') || doc;
  p.lang = ((html && html.attrs.lang) || '').toLowerCase();
  const inHead = (n) => !!ancestor(n, (a) => a === head) || head === doc;

  const titles = all(head, (n) => n.name === 'title');
  p.title = titles[0] ? clean(titles[0].children.map((c) => c.text).join('')) : '';
  const descs = all(head, (n) => n.name === 'meta' && (n.attrs.name || '').toLowerCase() === 'description');
  p.description = descs[0] ? clean(descs[0].attrs.content || '') : '';
  const robots = all(head, (n) => n.name === 'meta' && /^(robots|googlebot)$/i.test(n.attrs.name || '')).map((n) => n.attrs.content || '').join(',');
  p.noindex = /noindex/i.test(robots);
  p.refresh = all(head, (n) => n.name === 'meta' && /refresh/i.test(n.attrs['http-equiv'] || '')).length > 0;
  const canon = all(doc, (n) => n.name === 'link' && /(^|\s)canonical(\s|$)/i.test(n.attrs.rel || '') && inHead(n));
  p.canonicals = canon.map((n) => n.attrs.href);
  p.alternates = all(head, (n) => n.name === 'link' && /(^|\s)alternate(\s|$)/i.test(n.attrs.rel || '') && n.attrs.hreflang)
    .map((n) => ({ hreflang: n.attrs.hreflang, href: n.attrs.href }));

  // title, description
  if (titles.length !== 1) p.errors.push(`title: ${titles.length} <title> in the head`);
  if (!p.title) p.errors.push('title: empty');
  const latin = LATIN.has(p.lang.split('-')[0]);
  if (latin && chars(p.title) > 60) p.errors.push(`title: ${chars(p.title)} characters (> 60): "${p.title}"`);
  if (!latin && width(p.title) > 60) p.notes.push(`title width ${width(p.title)} (${chars(p.title)} characters, ${p.lang}): "${p.title}"`);
  if (descs.length !== 1) p.errors.push(`description: ${descs.length} meta descriptions`);
  if (!p.description) p.errors.push('description: empty');
  if (chars(p.description) > 160) p.errors.push(`description: ${chars(p.description)} characters (> 160)`);
  else if (!latin && width(p.description) > 160) p.notes.push(`description width ${width(p.description)} (${chars(p.description)} characters, ${p.lang})`);

  // canonical
  if (p.canonicals.length !== 1) p.errors.push(`canonical: ${p.canonicals.length} canonical links`);
  else if (p.canonicals[0] !== p.url) p.errors.push(`canonical: ${p.canonicals[0]} is not ${p.url}`);

  // h1
  const h1 = all(body, (n) => n.name === 'h1');
  if (h1.length !== 1) p.errors.push(`h1: ${h1.length} (${h1.map((n) => `"${clean(textOf(n)).slice(0, 40)}"`).join(', ')})`);

  // JSON-LD
  const blocks = all(doc, (n) => n.name === 'script' && (n.attrs.type || '').toLowerCase() === 'application/ld+json');
  const nodes = [];
  const collect = (v) => {
    if (Array.isArray(v)) v.forEach(collect);
    else if (v && typeof v === 'object') {
      if (v['@type']) nodes.push(v);
      if (v['@graph']) collect(v['@graph']);
    }
  };
  blocks.forEach((b, i) => {
    const raw = b.children.map((c) => c.text).join('');
    try { collect(JSON.parse(raw)); } catch (e) { p.errors.push(`JSON-LD block ${i + 1} does not parse: ${e.message}`); }
  });
  const types = (n) => (Array.isArray(n['@type']) ? n['@type'] : [n['@type']]);
  p.ldTypes = nodes.flatMap(types);
  const faqs = nodes.filter((n) => types(n).includes('FAQPage'));
  if (faqs.length > 1) p.errors.push(`FAQ: ${faqs.length} FAQPage blocks`);
  if (faqs.length) {
    const qa = [].concat(...faqs.map((f) => [].concat(f.mainEntity || []))).map((q) => ({
      q: clean(q.name || ''),
      a: clean((q.acceptedAnswer && (q.acceptedAnswer.text || '')) || ''),
    }));
    // the questions shown: <summary> of a FAQ list, not its "All questions (n)" line
    const isFaqBox = (n) => classes(n).some((c) => c === 'faq' || /-faq$/.test(c));
    const shown = all(body, (n) => n.name === 'summary'
      && !(n.parent && classes(n.parent).some((c) => c === 'faq-more' || c === 'band-more'))
      && !!ancestor(n, isFaqBox)).map((n) => clean(textOf(n)));
    const pageText = clean(textOf(body));
    const inLd = new Set(qa.map((x) => x.q));
    if (shown.length) {
      const onPage = new Set(shown);
      for (const x of qa) if (!onPage.has(x.q)) p.errors.push(`FAQ: in the JSON-LD, not among the questions shown: "${x.q}"`);
      for (const s of shown) if (!inLd.has(s)) p.errors.push(`FAQ: shown, missing from the JSON-LD: "${s}"`);
    } else {
      for (const x of qa) if (!pageText.includes(x.q)) p.errors.push(`FAQ: in the JSON-LD, not on the page: "${x.q}"`);
    }
    if (inLd.size !== qa.length) p.errors.push('FAQ: a question appears twice in the JSON-LD');
    // (answers hold links: compared without their spaces, which tags move)
    const squash = (t) => t.replace(/\s+/g, '');
    const flat = squash(pageText);
    for (const x of qa) if (x.a && !flat.includes(squash(x.a))) p.errors.push(`FAQ: the answer to "${x.q}" is not on the page`);
  }
}

// ---------------------------------------------------------------------------
async function main() {
  let list = await sitemapLocs(opt('sitemap') || `${base}/sitemap.xml`);
  let from = 'sitemap';
  if (list) {
    list = list.map((l) => norm(new URL(l, SITE).pathname));
  } else {
    const r = await get(`${base}/__list`);
    if (r.status !== 200) { console.error(`no sitemap at ${base}/sitemap.xml and no route list at ${base}/__list`); process.exit(2); }
    list = JSON.parse(r.body).routes.map(norm).filter((p) => !NOT_LISTED.test(p));
    from = 'route list (no sitemap served): kept by the sitemap rules';
  }
  list = [...new Set(list)].sort();

  // fetch (8 at a time)
  let k = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (k < list.length) await load(list[k++]); }));

  let listed = list.map((p) => pages.get(p));
  if (from !== 'sitemap') {
    // the rules of generate-sitemap.mjs
    listed = listed.filter((p) => p.status === 200 && !p.noindex && !p.refresh && (!p.canonicals.length || norm(new URL(p.canonicals[0], SITE).pathname) === p.path));
  } else {
    for (const p of listed) {
      if (p.status !== 200) p.errors.push(`answers ${p.status}${p.location ? ` → ${p.location}` : ''}${p.error ? ` (${p.error})` : ''}`);
      else if (p.noindex) p.errors.push('listed in the sitemap but noindex');
    }
  }
  const scope = only ? listed.filter((p) => only.includes(p.path)) : listed;

  // hreflang: reciprocal clusters
  for (const p of scope) {
    if (p.status !== 200) continue;
    const others = p.alternates.filter((a) => a.hreflang !== 'x-default' && a.href !== p.url);
    if (!others.length) continue;
    const self = p.alternates.find((a) => a.href === p.url && a.hreflang !== 'x-default');
    if (!self) p.errors.push('hreflang: the page does not name itself');
    const codes = new Map();
    for (const a of p.alternates) {
      if (codes.has(a.hreflang) && codes.get(a.hreflang) !== a.href) p.errors.push(`hreflang: ${a.hreflang} names two addresses`);
      codes.set(a.hreflang, a.href);
    }
    const xd = p.alternates.filter((a) => a.hreflang === 'x-default').map((a) => a.href);
    for (const a of others) {
      if (!a.href.startsWith(`${SITE}/`)) { p.errors.push(`hreflang ${a.hreflang}: ${a.href} is not on ${SITE}`); continue; }
      const t = await load(norm(new URL(a.href).pathname));
      if (t.status !== 200) { p.errors.push(`hreflang ${a.hreflang}: ${a.href} answers ${t.status}`); continue; }
      if (t.canonicals[0] !== t.url) { p.errors.push(`hreflang ${a.hreflang}: ${a.href} is not its own canonical`); continue; }
      const back = t.alternates.find((b) => b.href === p.url && b.hreflang !== 'x-default');
      if (!back) p.errors.push(`hreflang ${a.hreflang}: ${a.href} does not name this page back`);
      else if (self && back.hreflang !== self.hreflang) p.errors.push(`hreflang: ${a.href} calls this page ${back.hreflang}, the page calls itself ${self.hreflang}`);
      const tSelf = t.alternates.find((b) => b.href === t.url && b.hreflang !== 'x-default');
      if (tSelf && tSelf.hreflang !== a.hreflang) p.errors.push(`hreflang: this page calls ${a.href} ${a.hreflang}, it calls itself ${tSelf.hreflang}`);
      const txd = t.alternates.filter((b) => b.hreflang === 'x-default').map((b) => b.href);
      if (xd.join() !== txd.join()) p.errors.push(`hreflang: x-default differs from ${a.href} (${xd.join() || 'none'} / ${txd.join() || 'none'})`);
    }
  }

  // duplicates
  for (const key of ['title', 'description']) {
    const seen = new Map();
    for (const p of listed) if (p.status === 200 && p[key]) seen.set(p[key], [...(seen.get(p[key]) || []), p.path]);
    for (const [v, paths] of seen) {
      if (paths.length < 2) continue;
      for (const path of paths) {
        const p = pages.get(path);
        if (scope.includes(p)) p.errors.push(`${key} also on ${paths.filter((x) => x !== path).join(', ')}: "${v.slice(0, 70)}"`);
      }
    }
  }

  let errors = 0, notes = 0;
  for (const p of scope) {
    errors += p.errors.length; notes += p.notes.length;
    if (!p.errors.length && (quiet || !p.notes.length)) continue;
    console.log(`\n${p.path}`);
    for (const e of p.errors) console.log(`  ERROR ${e}`);
    if (!quiet) for (const n of p.notes) console.log(`  note  ${n}`);
  }
  console.log(`\n${scope.length} pages (${from}), ${errors} errors, ${notes} notes`);
  process.exit(errors ? 1 : 0);
}

main();
