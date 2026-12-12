// Builds one stylesheet for the browser test pages: the site's index.css
// (colours, base rules) with the Tailwind utilities its source uses.
// The site builds with Tailwind 3; only Tailwind 4 is installed here, so this
// is a close stand-in, not the production CSS. The layers are unwrapped so the
// utilities keep Tailwind 3's place in the cascade (before system.css, same
// weight as any other rule).
// Usage: node build_tw.mjs <repo dir> <out.css>
import { compile } from '/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [repo, out] = process.argv.slice(2);
const TW = '/opt/npm-tools/node_modules/tailwindcss';

let index = fs.readFileSync(path.join(repo, 'src/index.css'), 'utf8');
index = index.replace(/@tailwind base;\s*@tailwind components;\s*@tailwind utilities;/, '');
const css = `
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@custom-variant dark (&:where(.dark, .dark *));
@theme inline {
  --font-sans: var(--sans); --font-serif: var(--sans); --font-display: var(--sans); --font-mono: var(--mono);
  --color-border: hsl(var(--border)); --color-input: hsl(var(--input)); --color-ring: hsl(var(--ring));
  --color-background: hsl(var(--background)); --color-foreground: hsl(var(--foreground));
  --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground));
  --color-secondary: hsl(var(--secondary)); --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-destructive: hsl(var(--destructive)); --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-muted: hsl(var(--muted)); --color-muted-foreground: hsl(var(--muted-foreground));
  --color-accent: hsl(var(--accent)); --color-accent-foreground: hsl(var(--accent-foreground));
  --color-popover: hsl(var(--popover)); --color-popover-foreground: hsl(var(--popover-foreground));
  --color-card: hsl(var(--card)); --color-card-foreground: hsl(var(--card-foreground));
  --color-gold: hsl(var(--gold)); --color-gold-glow: hsl(var(--gold-glow));
  --radius-lg: var(--radius); --radius-md: calc(var(--radius) - 2px); --radius-sm: calc(var(--radius) - 4px);
}
${index}
@tailwind utilities;
`;
const { build } = await compile(css, {
  base: repo,
  loadStylesheet: async (id, base) => {
    const file = id.startsWith('tailwindcss/') ? path.join(TW, id.slice('tailwindcss/'.length)) : path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') };
  },
});

// Every class-like token of the source is offered; Tailwind keeps the ones it knows.
const tokens = new Set();
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(astro|tsx|ts|html|md|mdx)$/.test(e.name)) {
      for (const t of fs.readFileSync(p, 'utf8').split(/[\s"'`<>{}=;,]+/)) if (t && t.length < 80) tokens.add(t);
    }
  }
};
walk(path.join(repo, 'src'));
let result = build([...tokens]);

// Unwrap "@layer name { … }" blocks (and drop bare "@layer a, b;" statements).
const unwrap = (text) => {
  let outText = '';
  let i = 0;
  while (i < text.length) {
    const m = /@layer\s+[\w-]+(\s*,\s*[\w-]+)*\s*([{;])/y;
    m.lastIndex = i;
    const hit = text[i] === '@' ? m.exec(text) : null;
    if (!hit) { outText += text[i++]; continue; }
    if (hit[2] === ';') { i = m.lastIndex; continue; }
    let depth = 1, j = m.lastIndex;
    while (j < text.length && depth > 0) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
    outText += unwrap(text.slice(m.lastIndex, j - 1));
    i = j;
  }
  return outText;
};
result = unwrap(result);
fs.writeFileSync(out, result);
console.log('built', out, result.length, 'bytes,', tokens.size, 'tokens offered');
