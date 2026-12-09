// The truth-or-dare pages: one per language, same game (TruthOrDareIsland),
// same layout (components/TruthOrDarePage.astro). Each page uses the name
// people search for in its language (truth or dare, action ou vérité…).
// The cards themselves are in data/truthOrDare/decks/<lang>.ts.
//
// To add a language: its cards (truthOrDare/decks/<lang>.ts), its texts
// (truthOrDare/pages/<lang>.ts, a TodPage as default export) and its route
// (src/pages/<slug>.astro). TOD_PAGES below finds the texts by itself.
//
// Everything stated here is what the game does: the wheel draws with
// crypto.getRandomValues, players, settings, scores and the cards already
// dealt stay in the browser (localStorage), skipping is always free.
// "{count}" in title, description and lead is the number of cards of the
// language, filled in by the page.

import type { SiteLang } from "@/i18n/langs";
import type { TodDeckId, TodUi } from "@/data/truthOrDare/types";

export interface Item { title: string; text: string }
export interface QA { q: string; a: string }
export interface LinkItem { href: string; title: string; desc: string }

export interface TodPage {
  lang: SiteLang;
  /** og:locale of the page. */
  locale: string;
  /** hreflang code of the page in the cluster. */
  hreflang: string;
  path: string;
  /** May hold {count}. About 60 characters. */
  title: string;
  /** May hold {count}. About 155 characters. */
  description: string;
  h1: string;
  /** The line under the title (hidden on a short computer screen). May hold {count}. */
  lead: string;
  /** Names in the breadcrumb data. */
  homeLabel: string;
  crumb: string;
  /** How to play: four steps. */
  stepsTitle: string;
  steps: Item[];
  /** The lists of cards printed on the page (the cards marked `pick` in the language's file). */
  listsTitle: string;
  listsLede: string;
  /** Column headings. */
  listsTruths: string;
  listsDares: string;
  /** The button of each deck that sets the game to that deck. */
  listsPlay: string;
  /** Name of the row of deck links, read aloud. */
  listsJump: string;
  /** Heading (with the words people search for) and one line per deck. */
  decks: Record<TodDeckId, Item>;
  /** Ground rules: paragraphs, may hold <strong>, <em>, <a>. */
  safetyTitle: string;
  safety: string[];
  /** The rules and the ways to vary them (text may hold a link). */
  rulesTitle: string;
  rulesLede: string;
  rules: Item[];
  faqTitle: string;
  /** Plain text or simple inline HTML: the same questions are shown and given to search engines. */
  faq: QA[];
  linksTitle: string;
  /** Pages of the site in the same language when they exist (3 or 6). */
  links: LinkItem[];
  /** Decks on at a first visit (default: friends). */
  defaultDecks?: TodDeckId[];
  /** Currency of the free offer in the structured data. */
  currency: string;
  /** Every word of the game itself. */
  game: TodUi;
}

/**
 * Every language with a truth-or-dare page: one file per language in
 * ./truthOrDare/pages/, picked up here at build time (a new language adds its
 * file and touches nothing else in this folder).
 */
const FILES = import.meta.glob<{ default: TodPage }>("./truthOrDare/pages/*.ts", { eager: true });
export const TOD_PAGES: Partial<Record<SiteLang, TodPage>> = {};
for (const mod of Object.values(FILES)) TOD_PAGES[mod.default.lang] = mod.default;

const BASE = "https://realwheelpicker.com";

/** The same list on every page of the cluster: each one names all the others and itself. */
export const TOD_HREFLANG = [
  ...Object.values(TOD_PAGES).map((p) => ({ hreflang: p!.hreflang, href: `${BASE}${p!.path}` })),
  { hreflang: "x-default", href: `${BASE}${TOD_PAGES.en?.path ?? "/truth-or-dare-wheel"}` },
];
