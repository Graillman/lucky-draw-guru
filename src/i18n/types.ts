import type { Translations } from '@/lib/i18n';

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
  /** Example names shown on a new wheel. */
  names: string[];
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
