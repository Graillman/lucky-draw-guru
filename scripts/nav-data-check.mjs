// Checks the data of the top bar and of the "More tools" panel in the 22 languages:
//   - every address used by the bar, the panel and the footer is a page of the site;
//   - every tool has a label, a one-line subtitle, a colour, a glyph and a family;
//   - the labels of the bar's pills are 18 characters at most (the fixed names of a
//     game that are longer are listed in BAR_LABEL_EXCEPTIONS, i18n/nav.ts, and reported);
//   - prints the featured tools of each language (--table) or everything (--dump).
// Usage: node scripts/nav-data-check.mjs [--table] [--dump] [--lang=fr]
import { loadNav, sitePages, LANGS } from './nav-load.mjs';

const nav = await loadNav();
const pages = sitePages();
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const only = arg('lang');
// The game's fixed name in the language, longer than 18 characters: kept whole (see the report of the nav lot).
const LONG_OK = new Set(nav.BAR_LABEL_EXCEPTIONS || []);

const len = (s) => [...s].length;
let errors = 0;
const err = (m) => { errors++; console.log('ERROR ' + m); };
const table = [];
for (const lang of LANGS) {
  if (only && only !== lang) continue;
  const t = nav.translations[lang];
  if (!t) { err(`${lang}: no translations`); continue; }
  const links = nav.toolLinks(t, lang);
  const words = nav.NAV_WORDS[lang];
  if (!words) err(`${lang}: no NAV_WORDS`);
  const seen = new Set();
  for (const l of links) {
    if (!pages.has(l.path)) err(`${lang}: ${l.icon} → ${l.path} is not a page`);
    if (seen.has(l.icon)) err(`${lang}: ${l.icon} twice`);
    seen.add(l.icon);
    if (!l.label) err(`${lang}: ${l.icon} has no label`);
    if (!l.subtitle) err(`${lang}: ${l.icon} has no subtitle`);
    if (!nav.TOOL_COLOR[l.icon] || !nav.TOOL_FAMILY[l.icon]) err(`${lang}: ${l.icon} has no colour or family`);
  }
  if (!pages.has(nav.homePath(lang))) err(`${lang}: home ${nav.homePath(lang)} is not a page`);
  const santa = nav.santaLink(lang);
  const feat = nav.featuredTools(links);
  for (const l of [...feat, ...(santa ? [santa] : [])]) {
    const label = nav.barLabel(l);
    if (len(label) > 18 && !LONG_OK.has(`${lang}:${l.icon}`)) err(`${lang}: bar label of ${l.icon} is ${len(label)} characters: "${label}"`);
  }
  for (const w of [words?.tools, words?.menu]) if (!w) err(`${lang}: a word of the bar is missing (tools/menu)`);
  const groups = nav.toolGroups(links, lang, false);
  table.push({ lang, home: t.navHome, santa: santa ? nav.barLabel(santa) : '—', featured: feat.map((l) => `${nav.barLabel(l)} [${l.icon}]`), more: t.navExploreTools, tools: words?.tools, count: links.length, groups: groups.map((g) => `${g.title} ${g.tools.length}`).join(' · ') });
  if (process.argv.includes('--dump')) {
    console.log(`\n== ${lang}  home "${t.navHome}" → ${nav.homePath(lang)}   more "${t.navExploreTools}"   tools "${words?.tools}"`);
    for (const g of nav.toolGroups(links, lang, false)) {
      console.log(`  -- ${g.title}`);
      for (const l of g.tools) console.log(`     ${l.icon.padEnd(13)} ${l.local ? 'L' : ' '} ${l.label}  |  ${l.subtitle}  ${l.short ? `|  bar: ${l.short}` : ''}  → ${l.path}`);
    }
  }
}
if (process.argv.includes('--table')) {
  console.log('lang  home · santa · featured pills · more (phone word) · tools');
  for (const r of table) console.log(`${r.lang}  ${r.home} · ${r.santa} · ${r.featured.join(' · ')} · ${r.more} (${r.tools}) · ${r.count} tools [${r.groups}]`);
}
console.log(errors ? `${errors} error(s)` : `nav data OK (${table.length} languages)`);
process.exit(errors ? 1 : 0);
