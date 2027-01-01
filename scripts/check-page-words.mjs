// Postbuild: the words the sections under a tool add by themselves ("Read more", "All
// questions (13)", "All tools (16)") are in the language of the page they are on.
//
// Why: these words come from a table (src/components/bands/bandWords.ts), and the language
// is the one the page says, else the one of its address. For weeks no address was known
// (while the site is built an address ends in ".html") and 104 pages in 21 languages
// showed the English words. Nothing said so. Now the build stops.
//
// Every built page is read: its language (<html lang>), then each <summary>. A summary
// that is one of the table's words must be the word of that page's language.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');

// Held as they are until the owner of the site agrees (the same list as HELD_PAGES in
// bandWords.ts): their words stay the English ones.
const HELD_PAGES = new Set(['/tirage-au-sort-pondere']);

if (!fs.existsSync(distDir)) {
  console.error("check-page-words: dist/ not found. Run 'npm run build' first.");
  process.exit(1);
}

// The table, read from its source so that there is one list of words only.
const source = fs.readFileSync(path.join(root, 'src/components/bands/bandWords.ts'), 'utf8');
const table = [...source.matchAll(/^\s*([a-z]{2}): \{ more: '([^']+)', all: '([^']+)', tools: '([^']+)' \},/gm)];
if (table.length < 20) {
  console.error(`check-page-words: only ${table.length} languages read in bandWords.ts: its table has changed shape, this check must follow.`);
  process.exit(1);
}
/** word → the languages it belongs to */
const whole = new Map();
const counted = new Map();
const put = (map, word, lang) => map.set(word, (map.get(word) ?? new Set()).add(lang));
for (const [, lang, more, all, tools] of table) {
  put(whole, more, lang);
  put(counted, all, lang);
  put(counted, tools, lang);
}

const pages = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    if (fs.statSync(file).isDirectory()) walk(file);
    else if (name.endsWith('.html')) pages.push(file);
  }
};
walk(distDir);

const text = (html) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const wrong = [];
const held = [];
let read = 0;
let words = 0;
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const lang = html.match(/<html[^>]*\blang="([a-zA-Z]{2})/)?.[1]?.toLowerCase();
  if (!lang) continue; // (a redirect stub, a fragment)
  read++;
  const address = '/' + path.relative(distDir, file).split(path.sep).join('/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  const bad = [];
  for (const [, inner] of html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)) {
    const said = text(inner);
    const langs = whole.get(said) ?? counted.get(said.replace(/ \(\d+\)$/, ''));
    if (!langs || (!whole.has(said) && !/ \(\d+\)$/.test(said))) continue; // (a summary of the page's own)
    words++;
    if (!langs.has(lang)) bad.push(said);
  }
  if (bad.length === 0) continue;
  if (HELD_PAGES.has(address)) held.push(`${address} (${lang}): ${bad.length}`);
  else wrong.push(`${address} (${lang}): ${[...new Set(bad)].join(' | ')}`);
}

for (const line of held) console.log(`check-page-words: held as it is, waiting for the owner's word: ${line} word(s) not in its language`);
if (wrong.length > 0) {
  console.error(`check-page-words: ${wrong.length} page(s) show a word that is not in their language:\n  ${wrong.join('\n  ')}\nA page no table knows by its address goes in OTHER_PAGES (src/components/bands/bandWords.ts), or says its language to the section (lang="..").`);
  process.exit(1);
}
console.log(`check-page-words: ${read} pages read, ${words} words of the sections, each in the language of its page.`);
