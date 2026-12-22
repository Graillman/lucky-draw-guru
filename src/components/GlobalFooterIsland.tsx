import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import type { Translations } from "@/lib/i18n";
import FeedbackBox from "@/components/FeedbackBox";
import { EXTRA_UI } from "@/i18n/extra";
import { LANG_META, type LangMeta } from "@/i18n/langs";
import { localPath, toolGroups, toolLinks } from "@/i18n/nav";
import { ToolChip } from "@/components/ToolIcon";
import "@/styles/nav.css";

// Logo aligned with Design System v2 — same harmonized palette as the wheel
// (saffron / sky / pistachio / coral / violet / amber / teal / crimson) instead
// of the early-2010s primaries the small logo previously used.
// Lets a visitor change their cookie choice at any time (required by Google's
// consent programme). With Google's message it reopens that message; with our
// own banner it clears the stored choice and shows the banner again.
const COOKIE_LINK: Record<string, string> = {
  en: 'Privacy and cookie settings',
  fr: 'Gérer les cookies',
  es: 'Privacidad y cookies',
  de: 'Datenschutz und Cookies',
  pt: 'Privacidade e cookies',
  it: 'Privacy e cookie',
};
// Reopens the consent choice. Where Google's certified message is in charge
// (it answers the IAB "ping" with a loaded CMP and gdprApplies), its own
// revocation call is used; everywhere else our banner comes back.
function reopenConsent() {
  const w = window as unknown as {
    googlefc?: { callbackQueue?: unknown[]; showRevocationMessage?: () => void };
    __tcfapi?: (cmd: string, v: number, cb: (p: { cmpLoaded?: boolean; gdprApplies?: boolean }) => void) => void;
  };
  let google = false;
  try { w.__tcfapi?.('ping', 2, p => { google = !!(p && p.cmpLoaded && p.gdprApplies); }); } catch { /* ignore */ }
  const fc = w.googlefc;
  if (google && fc && typeof fc.showRevocationMessage === 'function') {
    (fc.callbackQueue = fc.callbackQueue || []).push(fc.showRevocationMessage);
    return;
  }
  window.dispatchEvent(new Event('rwp:open-consent'));
}

const WheelLogoSmall = () => <span className="logo-mark-ed" aria-hidden="true" />;

// Pages written in a language, for the last column. English shows the French
// catalog (the deepest one); the six first languages list their own pages.
type LinkColumn = { title: string; links: { href: string; label: string }[] };
const LOCAL_LINKS: Record<string, LinkColumn> = {
  en: { title: 'En français', links: [
    { href: '/tirage-au-sort', label: 'Tirage au sort' },
    { href: '/roue-des-noms', label: 'Roue des noms' },
    { href: '/tirage-au-sort-pondere', label: 'Roue de la chance avec pourcentage' },
    { href: '/pile-ou-face', label: 'Pile ou face' },
    { href: '/roue-fantasy', label: 'Roue fantasy' },
    { href: '/tirage-au-sort-professionnel', label: 'Tirage au sort professionnel' },
  ]},
  fr: { title: 'En français', links: [
    { href: '/comment-faire-un-tirage-au-sort', label: 'Comment faire un tirage au sort' },
    { href: '/tirage-aleatoire', label: 'Tirage aléatoire' },
    { href: '/roue-des-noms', label: 'Roue des noms' },
    { href: '/tirage-au-sort-pondere', label: 'Roue de la chance avec pourcentage' },
    { href: '/pile-ou-face', label: 'Pile ou face' },
    { href: '/roue-fantasy', label: 'Roue fantasy' },
    { href: '/tirage-au-sort-professionnel', label: 'Tirage au sort professionnel' },
    { href: '/tirage-au-sort-instagram', label: 'Tirage au sort Instagram' },
    { href: '/ai-je-vraiment-gagne', label: 'Ai-je vraiment gagné ?' },
    { href: '/mentions-legales', label: 'Mentions légales' },
  ]},
  de: { title: 'Auf Deutsch', links: [
    { href: '/zufallsgenerator', label: 'Zufallsgenerator' },
    { href: '/namenrad', label: 'Glücksrad mit Namen' },
    { href: '/gluecksrad-mit-prozent', label: 'Glücksrad mit Prozent' },
  ]},
  es: { title: 'En español', links: [
    { href: '/sorteo-online', label: 'Sorteo online' },
    { href: '/rueda-de-la-suerte', label: 'Ruleta de nombres' },
    { href: '/ruleta-con-porcentajes', label: 'Ruleta con porcentajes' },
    { href: '/generador-de-nombres', label: 'Generador de nombres' },
  ]},
  pt: { title: 'Em português', links: [
    { href: '/sorteio-online', label: 'Sorteio online' },
    { href: '/roleta-de-nomes', label: 'Roleta de nomes' },
    { href: '/roleta-com-porcentagem', label: 'Roleta com porcentagem' },
  ]},
  it: { title: 'In italiano', links: [
    { href: '/sorteggio-online', label: 'Sorteggio online' },
    { href: '/ruota-dei-nomi', label: 'Ruota dei nomi' },
    { href: '/ruota-con-percentuali', label: 'Ruota con percentuali' },
  ]},
};
// Added languages (i18n/langs.ts): their name, their home page, and the
// simple wheel some of them also have.
const MORE_PAGES: Record<string, { href: string; label: string }[]> = {
  nl: [{ href: '/rad-van-fortuin', label: 'Rad van fortuin' }],
  pl: [{ href: '/losowanie-online', label: 'Losowanie online' }],
  tr: [{ href: '/sans-carki', label: 'Şans çarkı' }],
  zh: [{ href: '/zhuanpan', label: '转盘' }],
};
const localColumn = (lang: string, t: Translations): LinkColumn => {
  if (LOCAL_LINKS[lang]) return LOCAL_LINKS[lang];
  const meta = (LANG_META as Record<string, LangMeta | undefined>)[lang];
  if (!meta) return LOCAL_LINKS.en;
  return { title: meta.name, links: [{ href: meta.home, label: t.navHome }, ...(MORE_PAGES[lang] ?? [])] };
};

// The page that writes the code to put a wheel on another site.
const WIDGET_LINK: Record<string, string> = {
  en: 'Spin wheel widget',
  fr: 'Roue pour votre site',
  es: 'Ruleta para tu web',
  de: 'Rad für deine Website',
  pt: 'Roleta para o seu site',
  it: 'Ruota per il tuo sito',
};

// The comparison with Wheel of Names and Picker Wheel, in the six languages
// that have it (data/comparePages.ts), among the pages to read.
const COMPARE_LINK: Record<string, string> = {
  en: 'Wheel of Names alternative',
  fr: 'Alternative à Wheel of Names',
  es: 'Alternativa a Wheel of Names',
  de: 'Alternative zu Wheel of Names',
  pt: 'Alternativa ao Wheel of Names',
  it: 'Alternativa a Wheel of Names',
};

// The legal notice (publisher, host): one page, /mentions-legales, written in
// French as the publisher is in France. The six first languages have the
// word in lib/i18n.ts (legalNotice); the others here.
const LEGAL_LINK: Record<string, string> = {
  ja: '法的情報',
  ko: '법적 고지',
  zh: '法律声明',
  ru: 'Правовая информация',
  pl: 'Nota prawna',
  tr: 'Yasal bilgiler',
  nl: 'Juridische informatie',
  id: 'Informasi hukum',
  vi: 'Thông tin pháp lý',
  ar: 'إشعار قانوني',
  th: 'ข้อมูลทางกฎหมาย',
  hi: 'कानूनी सूचना',
  uk: 'Правова інформація',
  sv: 'Juridisk information',
  cs: 'Právní informace',
  ro: 'Informații legale',
};

// The giveaway picker of each platform, under the Giveaways family.
const PLATFORMS: { path: string; label: string }[] = [
  { path: '/instagram-giveaway-picker', label: 'Instagram' },
  { path: '/tiktok-giveaway-picker', label: 'TikTok' },
  { path: '/youtube-giveaway-picker', label: 'YouTube' },
  { path: '/discord-giveaway-picker', label: 'Discord' },
  { path: '/twitter-giveaway-picker', label: 'Twitter / X' },
  { path: '/facebook-giveaway-picker', label: 'Facebook' },
  { path: '/twitch-giveaway-picker', label: 'Twitch' },
  { path: '/reddit-giveaway-picker', label: 'Reddit' },
  { path: '/linkedin-giveaway-picker', label: 'LinkedIn' },
  { path: '/snapchat-giveaway-picker', label: 'Snapchat' },
];

const TERMS_LINK: Record<string, string> = {
  en: 'Terms of service',
  fr: "Conditions d'utilisation",
  es: 'Términos del servicio',
  de: 'Nutzungsbedingungen',
  pt: 'Termos de serviço',
  it: 'Termini di servizio',
};

// The footer stands on the page's axis like the sections above it: the name,
// the feedback box, the tools in the families of the top bar's menu (each with
// its chip), the pages to read, then one row with what people look for at the
// bottom of a page: who runs the site, how to reach them, the legal notice,
// privacy, cookies, terms. A link appears once.
// On the home (`home`, styles/home-page.css) the families come first and fold on
// a phone (data-fold: layouts/Layout.astro closes them there), and the feedback
// box is one line that opens.
const GlobalFooterInner = ({ home = false }: { home?: boolean }) => {
  const { t, language } = useLanguage();
  const seen = new Set<string>();
  const once = <T extends { path: string }>(l: T) => (seen.has(l.path) ? false : (seen.add(l.path), true));
  // the tools of the header menu, in the page's language and pointing to the
  // pages written in it, by family
  const groups = toolGroups(toolLinks(t, language), language, false).map((g) => ({ ...g, tools: g.tools.filter(once) }));
  const platforms = [
    ...PLATFORMS.map((p) => ({ ...p, path: p.path === '/instagram-giveaway-picker' ? localPath(language, p.path) : p.path })),
    { path: '/giveaway-picker', label: t.footerUniversal },
    { path: '/sweepstakes-picker', label: t.footerSweepstakes },
  ].filter(once);
  // pages of the language that are not tools (a guide, a simple wheel); in
  // English, the French pages (the deepest catalog) on their own row
  const localCol = localColumn(language, t);
  const localPages = localCol.links.map((l) => ({ path: l.href, label: l.label })).filter((l) => l.path !== '/mentions-legales');
  const read = [
    { path: '/blog', label: t.navBlog },
    { path: '/faq', label: t.navFaq },
    { path: '/spin-wheel-widget', label: WIDGET_LINK[language] ?? EXTRA_UI[language]?.footer.widget ?? WIDGET_LINK.en },
    ...(language === 'en' ? [] : localPages),
    ...(COMPARE_LINK[language] ? [{ path: localPath(language, '/wheel-of-names-alternative'), label: COMPARE_LINK[language] }] : []),
    ...(language === 'en' ? [{ path: '/best-free-wheel-spinner', label: 'Best free wheel spinners' }] : []),
  ].filter(once);
  const local = language === 'en' ? localPages.filter(once) : [];

  return (
    <footer className="site-footer border-t border-border bg-card/50 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="footer-brand">
          <WheelLogoSmall />
          <span className="font-bold text-foreground">Real Wheel Picker</span>
          <span className="text-muted-foreground text-sm">{t.footerTagline.replace(/^[—–-]\s*/, '')}</span>
        </div>

        {!home && (
          <div className="footer-feedback">
            <FeedbackBox lang={language} />
          </div>
        )}

        <nav className="footer-families" aria-label={t.footerTools}>
          {groups.map((g) => {
            const lists = (
              <>
              <ul>
                {g.tools.map(({ path, label, icon }) => (
                  <li key={path}>
                    <a href={path} className="footer-link footer-tool">
                      <ToolChip name={icon} size="sm" />
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
              {g.family === 'giveaways' && platforms.length > 0 && (
                <ul className="footer-platforms">
                  {platforms.map(({ path, label }) => (
                    <li key={path}><a href={path} className="footer-link">{label}</a></li>
                  ))}
                </ul>
              )}
              </>
            );
            return home ? (
              <details key={g.family} className="footer-family" data-fold="" open>
                <summary><h2>{g.title}</h2></summary>
                {lists}
              </details>
            ) : (
              <div key={g.family} className="footer-family">
                <h2>{g.title}</h2>
                {lists}
              </div>
            );
          })}
        </nav>

        {home && (
          <div className="footer-feedback">
            <FeedbackBox lang={language} fold />
          </div>
        )}

        <nav className="footer-row" aria-label={t.footerResources}>
          {read.map(({ path, label }) => (
            <a key={path} href={path} className="footer-link">{label}</a>
          ))}
        </nav>
        {language === 'en' && local.length > 0 && (
          <nav className="footer-row" aria-label={localCol.title} lang="fr">
            <span className="footer-row-title">{localCol.title}</span>
            {local.map(({ path, label }) => (
              <a key={path} href={path} className="footer-link">{label}</a>
            ))}
          </nav>
        )}
        <nav className="footer-row footer-legal" aria-label={LEGAL_LINK[language] ?? t.legalNotice}>
          <a href="/about" className="footer-link">{t.navAbout}</a>
          <a href="/contact" className="footer-link">{t.contact}</a>
          <a href="/mentions-legales" className="footer-link">{LEGAL_LINK[language] ?? t.legalNotice}</a>
          <a href="/privacy-policy" className="footer-link">{t.privacy}</a>
          <button type="button" onClick={reopenConsent} className="footer-link">{COOKIE_LINK[language] ?? EXTRA_UI[language]?.footer.cookies ?? COOKIE_LINK.en}</button>
          <a href="/terms-of-service" className="footer-link">{TERMS_LINK[language] ?? EXTRA_UI[language]?.footer.terms ?? TERMS_LINK.en}</a>
        </nav>

        <p className="footer-copy">© {new Date().getFullYear()} Real Wheel Picker. {t.footerAllRights}</p>
      </div>
    </footer>
  );
};

const GlobalFooterIsland = ({ lang, home }: { lang?: string; home?: boolean }) => (
  <LanguageProvider initial={lang}>
    <GlobalFooterInner home={home} />
  </LanguageProvider>
);

export default GlobalFooterIsland;
