// A small stand-in for the Astro compiler, for the layout harness only.
// It turns one .astro file into a TSX module whose default export renders the
// component to an HTML string (see runtime.mjs). The template of an .astro
// file is almost JSX: this file rewrites the parts that are not (HTML
// comments, void elements, namespaced attributes, text that JSX would refuse,
// <script>/<style> blocks) and lets esbuild compile the result.
// Not handled: await in the frontmatter, dynamic routes, slots as functions.
import path from 'node:path';
import crypto from 'node:crypto';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Reads a quoted string starting at s[i] (the quote); returns the index after it. */
function skipString(s, i) {
  const q = s[i];
  i++;
  while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; }
  return i + 1;
}

class Scanner {
  constructor(src) { this.s = src; this.i = 0; }

  /** JS code up to the matching closing brace (not included). JSX inside is converted. */
  js(stop = '}') {
    const s = this.s;
    let out = '';
    let depth = 0;
    let lastSig = '(';           // last significant character before the current position
    let lastWord = '';
    while (this.i < s.length) {
      const c = s[this.i];
      if (c === '"' || c === "'") { const j = skipString(s, this.i); out += s.slice(this.i, j); this.i = j; lastSig = '"'; lastWord = ''; continue; }
      if (c === '`') { out += this.template(); lastSig = '"'; lastWord = ''; continue; }
      if (c === '/' && s[this.i + 1] === '/') { const j = s.indexOf('\n', this.i); const e = j < 0 ? s.length : j; out += s.slice(this.i, e); this.i = e; continue; }
      if (c === '/' && s[this.i + 1] === '*') { const j = s.indexOf('*/', this.i + 2); const e = j < 0 ? s.length : j + 2; out += s.slice(this.i, e); this.i = e; continue; }
      if (c === '{' || c === '(' || c === '[') { depth++; out += c; this.i++; lastSig = c; lastWord = ''; continue; }
      if (c === '}' || c === ')' || c === ']') {
        if (depth === 0 && c === stop) return out;
        depth--; out += c; this.i++; lastSig = c; lastWord = ''; continue;
      }
      if (c === '<' && /[A-Za-z>]/.test(s[this.i + 1] || '') && (/[(,?:&|=>\[{!;]/.test(lastSig) || lastWord === 'return')) {
        out += this.element();
        lastSig = ')'; lastWord = '';
        continue;
      }
      if (/\s/.test(c)) { out += c; this.i++; continue; }
      if (/[A-Za-z_$0-9]/.test(c)) {
        let j = this.i;
        while (j < s.length && /[A-Za-z_$0-9]/.test(s[j])) j++;
        lastWord = s.slice(this.i, j); out += lastWord; this.i = j; lastSig = 'a';
        continue;
      }
      out += c; this.i++; lastSig = c; lastWord = '';
    }
    return out;
  }

  template() {
    const s = this.s;
    let out = '`';
    this.i++;
    while (this.i < s.length && s[this.i] !== '`') {
      if (s[this.i] === '\\') { out += s.slice(this.i, this.i + 2); this.i += 2; continue; }
      if (s[this.i] === '$' && s[this.i + 1] === '{') { this.i += 2; out += '${' + this.js('}') + '}'; this.i++; continue; }
      out += s[this.i++];
    }
    this.i++;
    return out + '`';
  }

  /** An element starting at '<': returns its JSX. */
  element() {
    const s = this.s;
    const tag = this.tag();
    if (tag.selfClosing || tag.closing) return tag.jsx;
    if (VOID.has(tag.name.toLowerCase())) return tag.jsx.replace(/>$/, ' />');
    const body = this.children(tag.name);
    // the closing tag
    const m = /^<\/\s*([^\s>]*)\s*>/.exec(s.slice(this.i));
    if (m) this.i += m[0].length;
    return `${tag.jsx}${body}</${tag.name}>`;
  }

  /** Reads one tag (opening, closing or self-closing) at '<'. */
  tag() {
    const s = this.s;
    let i = this.i + 1;
    let closing = false;
    if (s[i] === '/') { closing = true; i++; }
    let j = i;
    while (j < s.length && /[A-Za-z0-9_.:-]/.test(s[j])) j++;
    const name = s.slice(i, j);
    this.i = j;
    const attrs = [];
    let selfClosing = false;
    for (;;) {
      while (this.i < s.length && /\s/.test(s[this.i])) this.i++;
      const c = s[this.i];
      if (c === undefined) break;
      if (c === '>') { this.i++; break; }
      if (c === '/' && s[this.i + 1] === '>') { selfClosing = true; this.i += 2; break; }
      if (c === '{') {           // {...spread} or {shorthand}
        this.i++;
        const code = this.js('}').trim();
        this.i++;
        attrs.push(code.startsWith('...') ? `{${code}}` : `${code}={${code}}`);
        continue;
      }
      let k = this.i;
      while (k < s.length && !/[\s=>/]/.test(s[k])) k++;
      if (k === this.i) { this.i++; continue; }      // a stray character
      const an = s.slice(this.i, k);
      this.i = k;
      let value = null;
      if (s[this.i] === '=') {
        this.i++;
        const q = s[this.i];
        if (q === '"' || q === "'") { const e = s.indexOf(q, this.i + 1); value = s.slice(this.i, e + 1); this.i = e + 1; }
        else if (q === '{') { this.i++; value = `{${this.js('}')}}`; this.i++; }
        else if (q === '`') { value = `{${this.template()}}`; }
        else { let e = this.i; while (e < s.length && !/[\s>]/.test(s[e])) e++; value = JSON.stringify(s.slice(this.i, e)); this.i = e; }
      }
      if (/^[A-Za-z_][\w-]*$/.test(an)) attrs.push(value === null ? an : `${an}=${value}`);
      else {
        // class:list, set:html, client:load, @click…: passed in a spread, under their own name
        let v = 'true';
        if (value !== null) v = value[0] === '{' ? `(${value.slice(1, -1)})` : JSON.stringify(decodeAttr(value.slice(1, -1)));
        attrs.push(`{...{${JSON.stringify(an)}: ${v}}}`);
      }
    }
    const open = `<${closing ? '/' : ''}${name}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
    return { name, closing, selfClosing, jsx: selfClosing ? `${open} />` : `${open}>` };
  }

  /** Children up to the closing tag of `parent` (not consumed), or to the end. */
  children(parent) {
    const s = this.s;
    let out = '';
    let text = '';
    const flush = () => {
      if (!text) return;
      let t = text;
      text = '';
      const lead = /^\s*\n\s*/.test(t) && /\S/.test(t);
      const trail = /\s*\n\s*$/.test(t) && /\S/.test(t);
      const blank = !/\S/.test(t);
      t = t.replace(/[{}>]/g, (ch) => `{${JSON.stringify(ch)}}`);
      if (blank) { out += /\n/.test(t) ? `{" "}${t}` : t; return; }
      out += (lead ? '{" "}' : '') + t + (trail ? '{" "}' : '');
    };
    while (this.i < s.length) {
      const c = s[this.i];
      if (c === '<') {
        if (s.startsWith('<!--', this.i)) { const e = s.indexOf('-->', this.i); this.i = e < 0 ? s.length : e + 3; continue; }
        if (/^<!doctype/i.test(s.slice(this.i, this.i + 9))) { const e = s.indexOf('>', this.i); this.i = e + 1; continue; }
        if (s[this.i + 1] === '/') {
          const m = /^<\/\s*([^\s>]*)\s*>/.exec(s.slice(this.i));
          if (parent !== null && m && m[1] === parent) { flush(); return out; }
          // a closing tag that closes nothing here: dropped
          if (m) { this.i += m[0].length; continue; }
        }
        if (/[A-Za-z>]/.test(s[this.i + 1] || '')) { flush(); out += this.element(); continue; }
        // a "<" that opens nothing: plain text
        flush();
        out += '{"<"}';
        this.i++;
        continue;
      }
      if (c === '{') {
        flush();
        this.i++;
        const code = this.js('}');
        this.i++;
        out += `{${code}}`;
        continue;
      }
      text += c;
      this.i++;
    }
    flush();
    return out;
  }
}

function decodeAttr(v) {
  return v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** Takes the <script> and <style> blocks out of a template; returns the template with {__raw(n)} in their place. */
function liftRawBlocks(tpl) {
  const blocks = [];
  let out = '';
  let i = 0;
  const re = /<(script|style)\b/gi;
  for (;;) {
    re.lastIndex = i;
    const m = re.exec(tpl);
    if (!m) { out += tpl.slice(i); break; }
    // inside an HTML comment? then it is not a block
    const before = tpl.slice(0, m.index);
    if (before.lastIndexOf('<!--') > before.lastIndexOf('-->')) { out += tpl.slice(i, m.index + m[0].length); i = m.index + m[0].length; continue; }
    const sc = new Scanner(tpl);
    sc.i = m.index;
    const tag = sc.tag();
    if (tag.selfClosing) { out += tpl.slice(i, sc.i); i = sc.i; continue; }
    const close = new RegExp(`</${m[1]}\\s*>`, 'i');
    const rest = tpl.slice(sc.i);
    const cm = close.exec(rest);
    const end = cm ? sc.i + cm.index : tpl.length;
    blocks.push({ kind: m[1].toLowerCase(), open: tpl.slice(m.index, sc.i), body: tpl.slice(sc.i, end) });
    out += tpl.slice(i, m.index) + `{__raw(${blocks.length - 1})}`;
    i = cm ? end + cm[0].length : tpl.length;
  }
  return { tpl: out, blocks };
}

/** `import.meta.glob('./x/*.ts', { eager: true })` → an object of static imports. */
export function transformGlob(code, dir, listDir) {
  let n = 0;
  let pre = '';
  const out = code.replace(/import\.meta\.glob\s*(?:<[^(]*?>)?\s*\(\s*(['"`])([^'"`]+)\1\s*(?:,\s*(\{[^}]*\}))?\s*\)/g, (all, q, pattern, opts) => {
    const eager = /eager\s*:\s*true/.test(opts || '');
    const star = pattern.lastIndexOf('*');
    const head = pattern.slice(0, pattern.lastIndexOf('/', star) + 1);
    const base = pattern.slice(head.length);
    const rx = new RegExp('^' + base.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$');
    const folder = path.resolve(dir, head);
    const files = listDir(folder).filter((f) => rx.test(f)).sort();
    const entries = files.map((f) => {
      const abs = path.join(folder, f);
      const key = JSON.stringify(head + f);
      if (eager) { const id = `__glob${n++}`; pre += `import * as ${id} from ${JSON.stringify(abs)};\n`; return `${key}: ${id}`; }
      return `${key}: () => import(${JSON.stringify(abs)})`;
    });
    return `({${entries.join(', ')}})`;
  });
  return pre + out;
}

/**
 * The TSX module of an .astro file.
 * @param {string} source  the file's text
 * @param {string} file    its absolute path
 * @param {{ runtime: string }} opts  absolute path of runtime.mjs
 */
export function astroToModule(source, file, opts) {
  const fm = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/.exec(source);
  let front = fm ? fm[1] : '';
  let tpl = fm ? source.slice(fm[0].length) : source;
  const dir = path.dirname(file);

  // imports go to the top of the module; CSS imports and components are recorded, in order
  const imports = [];
  const graph = [];
  front = front.replace(/^[ \t]*import\s+(?:type\s+)?(?:[\w*${}\s,]+?\s+from\s+)?(['"])([^'"]+)\1;?[ \t]*$/gm, (stmt, q, spec) => {
    if (/\.(css|scss)$/.test(spec)) { graph.push(`{ css: ${JSON.stringify(spec)} }`); return ''; }
    if (/^\s*import\s+type\b/.test(stmt)) return '';
    imports.push(stmt.trim());
    const def = /^import\s+([A-Za-z_$][\w$]*)\s*(?:,|\s+from)/.exec(stmt.trim());
    const named = /\{([^}]*)\}/.exec(stmt);
    const names = [];
    if (def) names.push([def[1], 'default']);
    if (named) for (const part of named[1].split(',')) {
      const mm = /^\s*(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(part);
      if (mm && !/^\s*type\s/.test(part)) names.push([mm[2] || mm[1], mm[1]]);
    }
    if (/\.astro$/.test(spec)) { if (def) graph.push(`{ mod: () => ${def[1]} }`); }
    else for (const [local, exported] of names) graph.push(`{ comp: () => ${local}, spec: ${JSON.stringify(spec)}, name: ${JSON.stringify(exported)} }`);
    return '';
  });
  front = front.replace(/^export\s+(?=(?:const|let|var|function|async|class)\b)/gm, '');
  front = front.replace(/^export\s+(?=(?:interface|type)\b)/gm, '');

  const lifted = liftRawBlocks(tpl);
  const sc = new Scanner(lifted.tpl);
  const jsx = sc.children(null);
  const cid = crypto.createHash('md5').update(file).digest('hex').slice(0, 8);
  const scoped = lifted.blocks.some((b) => b.kind === 'style' && !/is:global/.test(b.open));

  let code = `/** @jsxRuntime classic */\n/** @jsx __jsx */\n/** @jsxFrag __Fragment */\n`;
  code += `import { __h, __Fragment, __rawBlock, __tagComponents } from ${JSON.stringify(opts.runtime)};\n`;
  code += imports.join('\n') + '\n';
  code += `const Fragment = __Fragment;\n`;
  code += `const __file = ${JSON.stringify(file)};\n`;
  code += `const __blocks = ${JSON.stringify(lifted.blocks)};\n`;
  code += `const __graph = [${graph.join(', ')}];\n`;
  code += `__tagComponents(__graph, __file);\n`;
  code += `function __component(__ctx) {\n`;
  code += `  const Astro = __ctx.Astro;\n`;
  code += `  const __jsx = (t, p, ...c) => __h(__ctx, t, p, c);\n`;
  code += `  const __raw = (n) => __rawBlock(__ctx, __blocks[n], n);\n`;
  code += front + '\n';
  code += `  return (<>${jsx}</>);\n}\n`;
  code += `__component.isAstro = true;\n__component.file = __file;\n__component.cid = ${JSON.stringify(scoped ? cid : '')};\n__component.graph = __graph;\n__component.blocks = __blocks;\n`;
  code += `export default __component;\n`;
  return { code, dir, blocks: lifted.blocks, cid };
}
