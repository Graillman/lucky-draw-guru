// Runtime of the layout harness's Astro stand-in (see astro_lite.mjs): renders
// the modules made from .astro files to HTML strings, in Node.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

export class Html {
  constructor(s, slot) { this.s = s; this.slot = slot; }
  toString() { return this.s; }
}
export const __Fragment = Symbol('fragment');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The page being rendered: its styles, scripts and islands are collected here. */
let page = null;
export function startPage(info) { page = { styles: [], scripts: [], islands: [], seenStyle: new Set(), ...info }; return page; }
export function endPage() { const p = page; page = null; return p; }

function flat(children) {
  let out = '';
  for (const c of children) {
    if (c === null || c === undefined || c === false || c === true) continue;
    if (Array.isArray(c)) out += flat(c);
    else if (c instanceof Html) out += c.s;
    else out += esc(c);
  }
  return out;
}

function classList(v) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(classList).filter(Boolean).join(' ');
  if (v instanceof Set) return [...v].join(' ');
  if (typeof v === 'object') return Object.keys(v).filter((k) => v[k]).join(' ');
  return String(v);
}
function styleText(v) {
  if (typeof v !== 'object' || !v) return String(v);
  return Object.entries(v).filter(([, x]) => x !== null && x !== undefined && x !== false)
    .map(([k, x]) => `${k.startsWith('--') ? k : k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}:${x}`).join(';');
}

/** Components imported by an .astro file are tagged with where they come from (for the browser to mount them). */
export function __tagComponents(graph, file) {
  for (const g of graph) {
    if (!g.comp) continue;
    let c;
    try { c = g.comp(); } catch { continue; }
    if ((typeof c === 'function' || (c && typeof c === 'object')) && !c.isAstro) {
      try { if (!c.__island) Object.defineProperty(c, '__island', { value: { spec: g.spec, name: g.name, from: file } }); } catch { /* frozen */ }
    }
  }
}

function slotsOf(children) {
  const slots = { default: [] };
  const walk = (list) => {
    for (const c of list) {
      if (Array.isArray(c)) walk(c);
      else if (c instanceof Html && c.slot) (slots[c.slot] ||= []).push(c);
      else slots.default.push(c);
    }
  };
  walk(children);
  const out = {};
  for (const k of Object.keys(slots)) out[k] = flat(slots[k]);
  return out;
}

export function renderComponent(comp, props, slots, url) {
  const Astro = {
    props,
    url,
    locals: page ? page.locals : {},
    slots: { has: (n) => !!(slots[n] && slots[n].trim()), render: (n) => slots[n] || '' },
    redirect: (to) => new Html(`<!-- redirect to ${esc(to)} -->`),
    site: new URL('https://realwheelpicker.com'),
    generator: 'layout-harness',
  };
  const ctx = { Astro, slots, cid: comp.cid, file: comp.file, url };
  const out = comp(ctx);
  return out instanceof Html ? out.s : flat([out]);
}

export function __h(ctx, tag, props, children) {
  props = props || {};
  if (tag === __Fragment) return new Html(flat(children), props.slot);
  if (typeof tag === 'function' || (tag && typeof tag === 'object')) {
    if (tag.isAstro) {
      const { slot, ...rest } = props;
      return new Html(renderComponent(tag, rest, slotsOf(children), ctx.url), slot);
    }
    return island(tag, props);
  }
  if (tag === 'slot') {
    const name = props.name || 'default';
    const given = ctx.slots[name];
    return new Html(given !== undefined && given !== '' ? given : flat(children));
  }
  let attrs = '';
  let inner = null;
  let cls = '';
  let slot;
  for (const k of Object.keys(props)) {
    const v = props[k];
    if (k === 'slot') { slot = v; continue; }
    if (k === 'set:html') { inner = v === null || v === undefined ? '' : String(v); continue; }
    if (k === 'set:text') { inner = esc(v); continue; }
    if (k === 'class:list') { cls += ' ' + classList(v); continue; }
    if (k === 'class' || k === 'className') { cls = classList(v) + cls; continue; }
    if (/^(client|is|transition|define|server):/.test(k)) continue;
    if (v === false || v === null || v === undefined) continue;
    if (v === true) { attrs += ` ${k}`; continue; }
    attrs += ` ${k}="${escAttr(k === 'style' ? styleText(v) : v)}"`;
  }
  cls = cls.trim();
  if (cls) attrs = ` class="${escAttr(cls)}"` + attrs;
  if (ctx.cid && tag !== 'html' && tag !== 'head' && tag !== 'body') attrs += ` data-astro-cid-${ctx.cid}`;
  if (VOID.has(tag)) return new Html(`<${tag}${attrs}>`, slot);
  return new Html(`<${tag}${attrs}>${inner !== null ? inner : flat(children)}</${tag}>`, slot);
}

/** A React component used by a page: rendered on the server as Astro does, and marked for the browser. */
function island(comp, props) {
  const info = comp.__island || { spec: '?', name: 'default' };
  const clean = {};
  let client = '';
  for (const k of Object.keys(props)) {
    if (k.startsWith('client:')) { client = k.slice(7); continue; }
    if (k === 'slot') continue;
    clean[k] = props[k];
  }
  let html = '';
  let failed = '';
  try { html = renderToString(createElement(comp, clean)); } catch (e) { failed = String(e && e.message || e).slice(0, 200); }
  const id = page ? page.islands.length : 0;
  if (page) page.islands.push({ id, spec: info.spec, name: info.name, client, failed });
  let json = '{}';
  try { json = JSON.stringify(clean, (k, v) => (typeof v === 'function' ? undefined : v)); } catch { /* circular */ }
  return new Html(`<astro-island data-island="${escAttr(info.spec)}" data-export="${escAttr(info.name)}" data-client="${escAttr(client)}" data-props="${escAttr(json)}"${failed ? ` data-ssr-failed="${escAttr(failed)}"` : ''}>${html}</astro-island>`, props.slot);
}

/** Adds the scope attribute of a component to each compound selector of its stylesheet (as Astro does). */
export function scopeCss(css, cid) {
  const attr = `[data-astro-cid-${cid}]`;
  const scopeSelector = (sel) => sel.split(/(\s*[>+~]\s*|\s+)/).map((part, i) => {
    if (i % 2 === 1 || !part.trim()) return part;
    if (/^(:root|html|body|from|to|\d+%|@|\*$)/.test(part.trim()) && !/^\*$/.test(part.trim())) return part;
    const g = /^:global\((.*)\)$/.exec(part.trim());
    if (g) return g[1];
    const at = part.search(/::?[a-z-]+(\(|$|:)/i);
    return at > 0 ? part.slice(0, at) + attr + part.slice(at) : part + attr;
  }).join('');
  let out = '';
  let i = 0;
  let depthKeyframes = 0;
  const stack = [];
  while (i < css.length) {
    const open = css.indexOf('{', i);
    const close = css.indexOf('}', i);
    if (open < 0 && close < 0) { out += css.slice(i); break; }
    if (close >= 0 && (close < open || open < 0)) {
      out += css.slice(i, close + 1);
      i = close + 1;
      const was = stack.pop();
      if (was === 'keyframes') depthKeyframes--;
      continue;
    }
    const head = css.slice(i, open);
    const h = head.trim();
    const lastSemi = Math.max(head.lastIndexOf(';'), head.lastIndexOf('/'));
    const prelude = head.slice(lastSemi + 1);
    const before = head.slice(0, lastSemi + 1);
    if (/^@(-webkit-)?keyframes/.test(prelude.trim())) { stack.push('keyframes'); depthKeyframes++; out += head + '{'; }
    else if (prelude.trim().startsWith('@')) { stack.push('at'); out += head + '{'; }
    else if (depthKeyframes > 0) { stack.push('frame'); out += head + '{'; }
    else {
      stack.push('rule');
      // split the selector list on commas that are not inside parentheses
      const parts = [];
      let depth = 0, cur = '';
      for (const ch of prelude) {
        if (ch === '(' || ch === '[') depth++;
        if (ch === ')' || ch === ']') depth--;
        if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
      }
      parts.push(cur);
      out += before + parts.map((s) => {
        const lead = /^\s*/.exec(s)[0];
        return lead + scopeSelector(s.trim());
      }).join(',') + (h ? ' ' : '') + '{';
    }
    i = open + 1;
  }
  return out;
}

/** A <style> or <script> block of a template. */
export function __rawBlock(ctx, block, n) {
  if (!page) return new Html('');
  const key = `${ctx.file}#${n}`;
  if (block.kind === 'style') {
    if (!page.seenStyle.has(key)) {
      page.seenStyle.add(key);
      const global = /is:global/.test(block.open);
      page.styles.push(global || !ctx.cid ? block.body : scopeCss(block.body, ctx.cid));
    }
    return new Html('');
  }
  // scripts
  if (/define:vars/.test(block.open)) return new Html('');                    // needs values from the build: left out
  if (/is:inline/.test(block.open) || /type=["']application\/ld\+json["']/.test(block.open)) {
    const type = /type=["']([^"']+)["']/.exec(block.open);
    return new Html(`<script${type ? ` type="${type[1]}"` : ''}>${block.body}</script>`);
  }
  if (/\bsrc=/.test(block.open)) return new Html('');
  // a module script of the component: bundled by the harness, once per page
  if (!page.seenStyle.has(key)) {
    page.seenStyle.add(key);
    page.scripts.push({ file: ctx.file, n });
  }
  return new Html('');
}

/** The stylesheets a component brings with it, in import order (depth first), then its own. */
export function cssOf(comp, seen = new Set(), out = []) {
  if (!comp || seen.has(comp)) return out;
  seen.add(comp);
  for (const g of comp.graph || []) {
    if (g.css) { if (!out.includes(g.css + '\u0000' + comp.file)) out.push(g.css + '\u0000' + comp.file); }
    else if (g.mod) { let m; try { m = g.mod(); } catch { m = null; } if (m && m.isAstro) cssOf(m, seen, out); }
  }
  return out;
}
