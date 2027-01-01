// What the sections under a tool (the "bands") need besides the page's own
// texts: two words in every language, the language of the page, the tool a
// link leads to (its colour and glyph), and the cut between the point of a
// text and the rest, which folds behind "Read more".
import { EXTRA_TOOLS, LOCAL_PATHS } from '@/i18n/nav';
import { LANG_META } from '@/i18n/langs';
import type { ToolIconName } from '@/components/ToolIcon';

export interface BandWords {
  /** Opens the rest of a text (a native details/summary). */
  more: string;
  /** Opens the questions folded under the first six; followed by their total, "(13)". */
  all: string;
  /** Opens the tools folded under the first ones; followed by their total, "(16)". */
  tools: string;
}

/** A tile of a section of tools (BandLinks, ToolTiles). */
export interface ToolLink { href: string; title: string; desc?: string; icon?: ToolIconName }

export const BAND_WORDS: Record<string, BandWords> = {
  en: { more: 'Read more', all: 'All questions', tools: 'All tools' },
  fr: { more: 'En savoir plus', all: 'Toutes les questions', tools: 'Tous les outils' },
  es: { more: 'Leer más', all: 'Todas las preguntas', tools: 'Todas las herramientas' },
  pt: { more: 'Ler mais', all: 'Todas as perguntas', tools: 'Todas as ferramentas' },
  de: { more: 'Weiterlesen', all: 'Alle Fragen', tools: 'Alle Tools' },
  it: { more: 'Continua a leggere', all: 'Tutte le domande', tools: 'Tutti gli strumenti' },
  ja: { more: '続きを読む', all: 'すべての質問', tools: 'すべてのツール' },
  ko: { more: '더 보기', all: '모든 질문', tools: '모든 도구' },
  zh: { more: '阅读更多', all: '全部问题', tools: '全部工具' },
  ru: { more: 'Подробнее', all: 'Все вопросы', tools: 'Все инструменты' },
  pl: { more: 'Czytaj dalej', all: 'Wszystkie pytania', tools: 'Wszystkie narzędzia' },
  tr: { more: 'Devamını oku', all: 'Tüm sorular', tools: 'Tüm araçlar' },
  nl: { more: 'Lees meer', all: 'Alle vragen', tools: 'Alle tools' },
  id: { more: 'Selengkapnya', all: 'Semua pertanyaan', tools: 'Semua alat' },
  vi: { more: 'Xem thêm', all: 'Tất cả câu hỏi', tools: 'Tất cả công cụ' },
  ar: { more: 'اقرأ المزيد', all: 'جميع الأسئلة', tools: 'جميع الأدوات' },
  th: { more: 'อ่านต่อ', all: 'คำถามทั้งหมด', tools: 'เครื่องมือทั้งหมด' },
  hi: { more: 'और पढ़ें', all: 'सभी प्रश्न', tools: 'सभी टूल' },
  uk: { more: 'Докладніше', all: 'Усі запитання', tools: 'Усі інструменти' },
  sv: { more: 'Läs mer', all: 'Alla frågor', tools: 'Alla verktyg' },
  cs: { more: 'Číst dál', all: 'Všechny otázky', tools: 'Všechny nástroje' },
  ro: { more: 'Citește mai mult', all: 'Toate întrebările', tools: 'Toate instrumentele' },
};

/** The questions shown before "All questions": the six people ask most (the page lists them first). */
export const FAQ_VISIBLE = 6;

// One spelling per address, the same as layouts/Layout.astro: while the site is built, the
// address of a page ends in ".html" (build.format is "file"), and "/x.html" is the page "/x".
// Without this, no page was known by its address and every one of them got the English words.
const clean = (href: string): string => {
  let p = href.replace(/^https?:\/\/(www\.)?realwheelpicker\.com/, '').replace(/[?#].*$/, '');
  p = p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
};

// The English page of each tool and its glyph (the same tools as i18n/nav.ts).
const EN_ICON: Record<string, ToolIconName> = {
  '/': 'wheel', '/wheel-of-names': 'names', '/weighted-random-picker': 'weighted', '/probability-picker': 'weighted',
  '/yes-no-wheel': 'yesno', '/coin-flip': 'coin', '/decision-wheel': 'decision',
  '/random-number-picker': 'number', '/random-number-generator': 'number',
  '/giveaway-picker': 'giveaway', '/classroom-picker': 'classroom', '/truth-or-dare-wheel': 'truth',
  '/party-wheel': 'party', '/spin-the-bottle': 'bottle', '/random-team-generator': 'teams',
  '/list-randomizer': 'order', '/elimination-wheel': 'elimination', '/wheel-spinner-for-presentations': 'presentation',
  '/fantasy-wheel-spinner': 'fantasy', '/giveaway-rules-template': 'rules', '/secret-santa-generator': 'santa',
};

const PATH_LANG = new Map<string, string>();
const PATH_ICON = new Map<string, ToolIconName>(Object.entries(EN_ICON));
for (const [lang, meta] of Object.entries(LANG_META)) {
  PATH_LANG.set(clean(meta.home), lang);
  if (!PATH_ICON.has(clean(meta.home))) PATH_ICON.set(clean(meta.home), 'wheel');
}
const extraLangs = ['en', ...Object.keys(EXTRA_TOOLS).filter((l) => l !== 'en')];
for (const lang of extraLangs) {
  for (const l of EXTRA_TOOLS[lang] ?? []) {
    const p = clean(l.path);
    if (!PATH_LANG.has(p)) PATH_LANG.set(p, lang);
    if (!PATH_ICON.has(p)) PATH_ICON.set(p, l.icon);
  }
}
for (const [lang, map] of Object.entries(LOCAL_PATHS)) {
  for (const [en, local] of Object.entries(map)) {
    const p = clean(local);
    if (!PATH_LANG.has(p)) PATH_LANG.set(p, lang);
    const icon = EN_ICON[en];
    if (icon && !PATH_ICON.has(p)) PATH_ICON.set(p, icon);
  }
}

// The pages none of the tables above knows: a second page of a tool in a language, a page of
// text. (scripts/check-page-words.mjs stops the build when a page is missing here.)
const OTHER_PAGES: Record<string, string[]> = {
  fr: ['/comment-faire-un-tirage-au-sort', '/mentions-legales', '/tirage-aleatoire'],
  es: ['/generador-de-nombres'],
  tr: ['/sans-carki'],
  pl: ['/losowanie-online'],
  nl: ['/rad-van-fortuin'],
  zh: ['/zhuanpan'],
};
for (const [lang, paths] of Object.entries(OTHER_PAGES)) {
  for (const path of paths) if (!PATH_LANG.has(clean(path))) PATH_LANG.set(clean(path), lang);
}

// Held as it is: nothing changes on this page without its owner's word (it is the page
// Google ranks first), and he has not given it for these words yet. It keeps the ones it
// had while no address was known: the English ones. To release it, empty this list and the
// same one in scripts/check-page-words.mjs.
const HELD_PAGES = new Set(['/tirage-au-sort-pondere']);

/** The language of the page: the one it says, else the one of its address, else English. */
export function bandLang(lang?: string, url?: URL): string {
  if (lang && BAND_WORDS[lang]) return lang;
  const path = url ? clean(url.pathname) : undefined;
  if (path && HELD_PAGES.has(path)) return 'en';
  const fromPath = path ? PATH_LANG.get(path) : undefined;
  return fromPath && BAND_WORDS[fromPath] ? fromPath : 'en';
}

export const bandWords = (lang?: string, url?: URL): BandWords => BAND_WORDS[bandLang(lang, url)];

/** The tool a link leads to (its glyph and its colour), when it is one of the site's tools. */
export function toolIconFor(href: string): ToolIconName | undefined {
  const p = clean(href);
  return PATH_ICON.get(p) ?? (/-giveaway-picker$/.test(p) ? 'giveaway' : undefined);
}

// ---------------------------------------------------------------------------
// The point of a text, and the rest. A text is cut after a whole sentence, at
// the last sentence end that keeps the point within `budget` visible
// characters (about three lines), outside any inline element (a link, a
// <code>…). No cut when the rest would be a few words, or when no sentence ends
// in time (a language written without sentence marks keeps its text whole).
// ---------------------------------------------------------------------------
const VOID = /^(br|wbr|img|hr)$/i;
const CLOSERS = /[.!?…。！？؟।]/;
const NO_SPACE_NEEDED = /[。！？]/;

export function splitLead(html: string, budget = 190, minRest = 50): [string, string] {
  // a text that fits (give or take a few words) stays whole
  if (visibleLength(html) <= budget * 1.15) return [html, ''];
  let depth = 0;
  let visible = 0;
  let cut = -1;
  let first = -1;
  let firstAt = 0;
  let total = 0;
  for (let i = 0; i < html.length; i++) {
    const ch = html[i];
    if (ch === '<') {
      const end = html.indexOf('>', i);
      if (end < 0) break;
      const tag = html.slice(i + 1, end);
      const name = tag.replace(/^\//, '').split(/[\s/>]/)[0];
      if (!VOID.test(name) && !tag.endsWith('/')) depth += tag.startsWith('/') ? -1 : 1;
      i = end;
      continue;
    }
    if (ch === '&') {
      const end = html.indexOf(';', i);
      if (end > i && end - i < 10) i = end;
    }
    visible++;
    if (depth === 0 && CLOSERS.test(ch)) {
      // the sentence ends here if a space follows, then a capital, a quote…
      const next = html.slice(i + 1, i + 3);
      const after = html.slice(i + 1).replace(/^(\s|&nbsp;| | )+/, '');
      const spaced = /^(\s|&nbsp;| | )/.test(next);
      const starts = /^[\p{Lu}«"“„(¿¡<\p{Lo}]/u.test(after);
      if ((spaced && starts) || (NO_SPACE_NEEDED.test(ch) && after.length > 0)) {
        if (visible <= budget) cut = i + 1;
        if (first < 0) { first = i + 1; firstAt = visible; }
      }
    }
  }
  total = visible;
  // a first sentence a little longer than the budget is still the point
  if (cut < 0 && first > 0 && firstAt <= budget * 1.7) cut = first;
  if (cut < 0) return [html, ''];
  const lead = html.slice(0, cut).trim();
  const rest = html.slice(cut).replace(/^(\s|&nbsp;| | )+/, '').trim();
  const restVisible = total - visibleLength(lead);
  if (!rest || restVisible < minRest) return [html, ''];
  return [lead, rest];
}

/** Characters a reader sees: without the tags, an entity counted once. */
export function visibleLength(html: string): number {
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').length;
}

/** A text in paragraphs: the point (at most `budget` characters of the first one), and the paragraphs that fold. */
export function foldParagraphs(paragraphs: string[], budget = 190): { lead: string[]; rest: string[] } {
  if (paragraphs.length === 0) return { lead: [], rest: [] };
  const [first, ...others] = paragraphs;
  if (visibleLength(first) <= budget * 1.15) return { lead: [first], rest: others };
  const [lead, tail] = splitLead(first, budget);
  return { lead: [lead], rest: tail ? [tail, ...others] : others };
}
