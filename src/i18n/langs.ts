// Every language of the site: its name in its own language, the flag shown in
// the menu, the reading direction, the Open Graph locale and its home page.
// The six first languages have hand-made pages at their own addresses; the
// others share one template (components/LocaleHome.astro) at /<code>, with
// their texts in i18n/ui/<code>.ts (interface) and i18n/pages/<code>.ts (page).

export const BASE_LANGS = ['en', 'fr', 'es', 'pt', 'de', 'it'] as const;
/** Languages with a home page at /<code>. Add the code here once ui/<code>.ts and pages/<code>.ts exist. */
export const EXTRA_LANGS = ['ja', 'ko', 'zh', 'ru', 'pl', 'tr', 'nl', 'id', 'vi', 'ar', 'th', 'hi', 'uk', 'sv', 'cs', 'ro'] as const;
export type BaseLang = (typeof BASE_LANGS)[number];
export type ExtraLang = (typeof EXTRA_LANGS)[number];
export type SiteLang = BaseLang | ExtraLang;

export interface LangMeta { name: string; flag: string; locale: string; home: string; dir?: 'rtl'; hreflang?: string }
export const LANG_META: Record<SiteLang, LangMeta> = {
  en: { name: 'English', flag: 'us', locale: 'en_US', home: '/' },
  fr: { name: 'Français', flag: 'fr', locale: 'fr_FR', home: '/tirage-au-sort' },
  es: { name: 'Español', flag: 'es', locale: 'es_ES', home: '/sorteo-online' },
  // The Portuguese pages are written in Brazilian Portuguese.
  pt: { name: 'Português', flag: 'br', locale: 'pt_BR', home: '/sorteio-online' },
  de: { name: 'Deutsch', flag: 'de', locale: 'de_DE', home: '/zufallsgenerator' },
  it: { name: 'Italiano', flag: 'it', locale: 'it_IT', home: '/sorteggio-online' },
  ja: { name: '日本語', flag: 'jp', locale: 'ja_JP', home: '/ja' },
  ko: { name: '한국어', flag: 'kr', locale: 'ko_KR', home: '/ko' },
  zh: { name: '简体中文', flag: 'cn', locale: 'zh_CN', home: '/zh', hreflang: 'zh-Hans' },
  ru: { name: 'Русский', flag: 'ru', locale: 'ru_RU', home: '/ru' },
  pl: { name: 'Polski', flag: 'pl', locale: 'pl_PL', home: '/pl' },
  tr: { name: 'Türkçe', flag: 'tr', locale: 'tr_TR', home: '/tr' },
  nl: { name: 'Nederlands', flag: 'nl', locale: 'nl_NL', home: '/nl' },
  id: { name: 'Bahasa Indonesia', flag: 'id', locale: 'id_ID', home: '/id' },
  vi: { name: 'Tiếng Việt', flag: 'vn', locale: 'vi_VN', home: '/vi' },
  ar: { name: 'العربية', flag: 'sa', locale: 'ar_AR', home: '/ar', dir: 'rtl' },
  th: { name: 'ไทย', flag: 'th', locale: 'th_TH', home: '/th' },
  hi: { name: 'हिन्दी', flag: 'in', locale: 'hi_IN', home: '/hi' },
  uk: { name: 'Українська', flag: 'ua', locale: 'uk_UA', home: '/uk' },
  sv: { name: 'Svenska', flag: 'se', locale: 'sv_SE', home: '/sv' },
  cs: { name: 'Čeština', flag: 'cz', locale: 'cs_CZ', home: '/cs' },
  ro: { name: 'Română', flag: 'ro', locale: 'ro_RO', home: '/ro' },
};

const SITE = 'https://realwheelpicker.com';
/** hreflang of the home pages: each language version names all the others. */
export const HOME_ALTERNATES = [
  ...[...BASE_LANGS, ...EXTRA_LANGS].map((code) => ({ hreflang: LANG_META[code].hreflang ?? code, href: SITE + LANG_META[code].home })),
  { hreflang: 'x-default', href: SITE + '/' },
];
export const isSiteLang = (x: string): x is SiteLang => x in LANG_META;
