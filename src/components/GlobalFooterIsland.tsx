import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { Language } from "@/lib/i18n";
import FeedbackBox from "@/components/FeedbackBox";
import { EXTRA_UI } from "@/i18n/extra";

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

// Localized pages column per language. NL/PL/TR/ZH had no entries — falls back
// to FR as a sensible default (FR has the deepest localized catalog).
const LOCAL_LINKS: Partial<Record<Language, { title: string; links: { href: string; label: string }[] }>> & Record<'en', { title: string; links: { href: string; label: string }[] }> = {
  en: { title: 'En Français', links: [
    { href: '/tirage-au-sort', label: 'Tirage au sort' },
    { href: '/roue-des-noms', label: 'Roue des noms' },
    { href: '/tirage-au-sort-pondere', label: 'Roue de la chance avec pourcentage' },
    { href: '/pile-ou-face', label: 'Pile ou face' },
    { href: '/roue-fantasy', label: 'Roue fantasy' },
    { href: '/tirage-au-sort-professionnel', label: 'Tirage au sort professionnel' },
  ]},
  fr: { title: 'En Français', links: [
    { href: '/tirage-au-sort', label: 'Tirage au sort' },
    { href: '/roue-des-noms', label: 'Roue des noms' },
    { href: '/tirage-au-sort-pondere', label: 'Roue de la chance avec pourcentage' },
    { href: '/pile-ou-face', label: 'Pile ou face' },
    { href: '/roue-fantasy', label: 'Roue fantasy' },
    { href: '/tirage-au-sort-professionnel', label: 'Tirage au sort professionnel' },
    { href: '/mentions-legales', label: 'Mentions légales' },
  ]},
  de: { title: 'Auf Deutsch', links: [
    { href: '/zufallsgenerator', label: 'Zufallsgenerator' },
    { href: '/namenrad', label: 'Glücksrad mit Namen' },
    { href: '/gluecksrad-mit-prozent', label: 'Glücksrad mit Prozent' },
  ]},
  es: { title: 'En Español', links: [
    { href: '/sorteo-online', label: 'Sorteo online' },
    { href: '/rueda-de-la-suerte', label: 'Ruleta de nombres' },
    { href: '/ruleta-con-porcentajes', label: 'Ruleta con porcentajes' },
    { href: '/generador-de-nombres', label: 'Generador de nombres' },
  ]},
  pt: { title: 'Em Português', links: [
    { href: '/sorteio-online', label: 'Sorteio online' },
    { href: '/roleta-de-nomes', label: 'Roleta de nomes' },
    { href: '/roleta-com-porcentagem', label: 'Roleta com porcentagem' },
  ]},
  it: { title: 'In Italiano', links: [
    { href: '/sorteggio-online', label: 'Sorteggio online' },
    { href: '/ruota-dei-nomi', label: 'Ruota dei nomi' },
    { href: '/ruota-con-percentuali', label: 'Ruota con percentuali' },
  ]},
  // Fallbacks — Language type includes nl/pl/tr/zh per i18n.ts but the
  // footer originally had no entries for them, causing a runtime crash
  // (Cannot read properties of undefined). Point to the localized landing
  // page for that language plus the EN home as a safety net.
  nl: { title: 'In het Nederlands', links: [
    { href: '/rad-van-fortuin', label: 'Rad van fortuin' },
  ]},
  pl: { title: 'Po polsku', links: [
    { href: '/losowanie-online', label: 'Losowanie online' },
  ]},
  tr: { title: 'Türkçe', links: [
    { href: '/sans-carki', label: 'Şans çarkı' },
  ]},
  zh: { title: '中文', links: [
    { href: '/zhuanpan', label: '转盘' },
  ]},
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

const TERMS_LINK: Record<string, string> = {
  en: 'Terms of service',
  fr: "Conditions d'utilisation",
  es: 'Términos del servicio',
  de: 'Nutzungsbedingungen',
  pt: 'Termos de serviço',
  it: 'Termini di servizio',
};

const GlobalFooterInner = () => {
  const { t, language } = useLanguage();
  // Defensive fallback: if a future Language member has no LOCAL_LINKS entry,
  // fall back to the EN column instead of crashing on `localCol.title`.
  const localCol = LOCAL_LINKS[language] ?? LOCAL_LINKS.en;

  return (
    <footer className="border-t border-border bg-card/50 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-8">
          <WheelLogoSmall />
          <span className="font-bold text-foreground">Real Wheel Picker</span>
          <span className="text-muted-foreground text-sm">{t.footerTagline.replace(/^[—–-]\s*/, '')}</span>
        </div>

        <FeedbackBox lang={language} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-foreground">{t.footerTools}</h4>
            <nav className="flex flex-col items-start gap-2 text-[13px] text-muted-foreground">
              <a href="/" className="footer-link">Spin the Wheel</a>
              <a href="/wheel-of-names" className="footer-link">Wheel of Names</a>
              <a href="/weighted-random-picker" className="footer-link">Weighted Picker</a>
              <a href="/yes-no-wheel" className="footer-link">Yes or No Wheel</a>
              <a href="/coin-flip" className="footer-link">Coin Flip</a>
              <a href="/fantasy-wheel-spinner" className="footer-link">Fantasy Wheel</a>
              <a href="/wheel-spinner-for-presentations" className="footer-link">Wheel for Presentations</a>
              <a href="/random-number-picker" className="footer-link">Number Picker</a>
              <a href="/classroom-picker" className="footer-link">Classroom Picker</a>
              <a href="/party-wheel" className="footer-link">Party Wheel</a>
              <a href="/spin-wheel-widget" className="footer-link">{WIDGET_LINK[language] ?? EXTRA_UI[language]?.footer.widget ?? WIDGET_LINK.en}</a>
            </nav>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-foreground">{t.footerGiveaways}</h4>
            <nav className="flex flex-col items-start gap-2 text-[13px] text-muted-foreground">
              {/* BUG FIX: this link previously pointed at /giveaway-picker
                  (the generic tool) instead of the dedicated Instagram page.
                  Multiplied by every page on the site = massive SEO leak. */}
              <a href="/instagram-giveaway-picker" className="footer-link">Instagram</a>
              <a href="/tiktok-giveaway-picker" className="footer-link">TikTok</a>
              <a href="/youtube-giveaway-picker" className="footer-link">YouTube</a>
              <a href="/discord-giveaway-picker" className="footer-link">Discord</a>
              <a href="/twitter-giveaway-picker" className="footer-link">Twitter / X</a>
              <a href="/facebook-giveaway-picker" className="footer-link">Facebook</a>
              <a href="/twitch-giveaway-picker" className="footer-link">Twitch</a>
              <a href="/reddit-giveaway-picker" className="footer-link">Reddit</a>
              <a href="/linkedin-giveaway-picker" className="footer-link">LinkedIn</a>
              <a href="/snapchat-giveaway-picker" className="footer-link">Snapchat</a>
              <a href="/giveaway-picker" className="footer-link">Universal picker</a>
              <a href="/sweepstakes-picker" className="footer-link">Sweepstakes</a>
            </nav>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-foreground">{t.footerResources}</h4>
            <nav className="flex flex-col items-start gap-2 text-[13px] text-muted-foreground">
              <a href="/blog" className="footer-link">{t.navBlog}</a>
              <a href="/about" className="footer-link">{t.navAbout}</a>
              <a href="/contact" className="footer-link">{t.contact}</a>
              <a href="/faq" className="footer-link">FAQ</a>
              <a href="/privacy-policy" className="footer-link">{t.privacy}</a>
              <button type="button" onClick={reopenConsent} className="footer-link text-left">{COOKIE_LINK[language] ?? EXTRA_UI[language]?.footer.cookies ?? COOKIE_LINK.en}</button>
              <a href="/terms-of-service" className="footer-link">{TERMS_LINK[language] ?? EXTRA_UI[language]?.footer.terms ?? TERMS_LINK.en}</a>
            </nav>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-foreground">{localCol.title}</h4>
            <nav className="flex flex-col items-start gap-2 text-[13px] text-muted-foreground">
              {localCol.links.map(({ href, label }) => (
                <a key={href} href={href} className="footer-link">{label}</a>
              ))}
            </nav>
          </div>
        </div>

        <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Real Wheel Picker. {t.footerAllRights}</span>
        </div>
      </div>
    </footer>
  );
};

const GlobalFooterIsland = ({ lang }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <GlobalFooterInner />
  </LanguageProvider>
);

export default GlobalFooterIsland;
