import type { Translations } from '@/lib/i18n';

/** Words of the elimination mode of the main wheel: each name drawn leaves the wheel, the last one left wins. */
export interface ElimUi {
  mode: string; hint: string;
  /** Banner of the ticket for the name that leaves. */
  out: string;
  /** What separates a label from its value, spaces included (": ", " : " with a narrow space in French, "：" in Japanese). */
  colon: string;
  left: (n: number) => string;
  next: string;
  /** Under the winner's name: the name the wheel stopped on, the last to leave. */
  lastOut: (name: string) => string;
  ranking: string;
  restart: string;
  /** Under the switch while names are out: brings them back to the list. */
  restore: (n: number) => string;
  /** Said once the names are back. */
  restored: string;
  /** Second switch, shown while the mode is on: the next spin starts by itself after each elimination. */
  auto: string;
  /** Small button of the ticket while the next spin is about to start by itself: stops that wait. */
  hold: string;
}

/** Interface texts of one added language (see langs.ts). Missing keys fall back to English. */
export interface ExtraUI {
  /** Keys of lib/i18n.ts used by the home tool, the header, the footer and the cookie banner. */
  t: Partial<Translations>;
  home: {
    addTitle: string; titlePh: string; results: (n: string) => string; running: (n: string) => string;
    computing: string; drawsCount: string; pubTitle: string; pubText: string; pubOk: string; cancel: string;
    tDate: string; tTime: string; tEntries: string; locale: string; embed: string; embedTitle: string;
  };
  a11y: { fsOn: string; fsOff: string; dark: string; light: string; share: string };
  undo: { cleared: string; undo: string; importFile: string };
  /** Label of the backup winners on the result ticket. */
  backups: string;
  /** The name-tag sticker: greeting, then "my name is". */
  badge: [string, string];
  /** Footer links: privacy and cookie settings, terms, the widget page. */
  footer: { cookies: string; terms: string; widget: string };
  /** The hub of the wheel: short verb, hint, label for screen readers. */
  hub: [string, string, string];
  /** The example names a new wheel showed before Dec 2026 (now i18n/worldNames.ts, the same list everywhere):
   *  kept so that a saved list still equal to them is known as never edited. */
  names: string[];
  /** The elimination mode of the main wheel. */
  elim?: ElimUi;
}

/** The page of an added language at /<code>. */
export interface LocalePage {
  title: string;
  description: string;
  h1: string;
  sub: string;
  stepsTitle: string;
  steps: { t: string; d: string }[];
  fairTitle: string;
  fairLede: string;
  fair: { t: string; d: string }[];
  toolsTitle: string;
  tools: { href: string; t: string; d: string }[];
  faqTitle: string;
  faq: { q: string; a: string }[];
}
