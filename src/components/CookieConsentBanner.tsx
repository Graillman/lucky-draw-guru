import { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';

/**
 * Cookie consent banner — compact, non-intrusive, design-system-aligned.
 *
 * Previous version was a full-width fixed bar at the bottom that ate ~80px of
 * the fold and visually covered the wheel's spin CTA on shorter pages. New
 * version is a small floating card in the bottom-right with backdrop blur and
 * an auto-collapse to a 🍪 chip after 20s so the page stays usable while still
 * being visible/legal.
 *
 * Wrapped in `LanguageProvider` so the banner copy follows the page locale
 * (es/fr/de/pt/it) — previously the banner stayed in English on every page.
 */
// Japanese and Chinese put no space between words, so none goes before the
// link; the Korean text carries its own space.
const NO_SPACE_BEFORE_LINK = new Set(['ja', 'zh', 'ko']);

function CookieConsentBannerInner() {
  const { t, language } = useLanguage();
  const gap = NO_SPACE_BEFORE_LINK.has(language) || /\s$/.test(t.cookieMessageBefore) ? '' : ' ';
  const [visible, setVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // This banner is the fallback. Google's certified consent message (AdSense ›
  // Privacy & messaging) is delivered by the AdSense tag itself. When it is in
  // charge for this visitor it exposes the IAB `__tcfapi` with a loaded CMP and
  // `gdprApplies`, or draws its own dialog (`.fc-consent-root`): we then show
  // nothing and forget any answer given to this banner, so Google's message is
  // the only one that decides.
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem('cookie_consent'); } catch { /* localStorage unavailable */ }
    type Ping = { cmpLoaded?: boolean; gdprApplies?: boolean };
    const w = window as unknown as { __tcfapi?: (cmd: string, v: number, cb: (p: Ping) => void) => void };
    let done = false;
    let ticks = 0;
    let adTagSeenAt = -1;
    let shown = false;

    const stop = () => { done = true; clearInterval(timer); };
    const googleTakesOver = () => {
      if (done) return;
      stop();
      try { localStorage.removeItem('cookie_consent'); } catch { /* ignore */ }
      setVisible(false);
    };

    const timer = setInterval(() => {
      ticks += 1;
      if (document.querySelector('.fc-consent-root')) { googleTakesOver(); return; }
      if (typeof w.__tcfapi === 'function') {
        try { w.__tcfapi('ping', 2, p => { if (p && p.cmpLoaded && p.gdprApplies) googleTakesOver(); }); } catch { /* ignore */ }
        if (done) return;
      }
      if (adTagSeenAt < 0 && document.querySelector('script[src*="adsbygoogle.js"]')) adTagSeenAt = ticks;
      // Google's messaging script leaves traces before its dialog is ready (a
      // TCF stub, marker iframes). While they are there we wait longer, so a
      // slow connection does not show our banner and then Google's.
      const googleLoading = typeof w.__tcfapi === 'function'
        || !!document.querySelector('iframe[name="__tcfapiLocator"], iframe[name="googlefcPresent"]');
      const wait = googleLoading ? 18 : 7;
      // Show our own banner once the ad tag has had 3.5 s to announce Google's
      // message (9 s when it is loading), or after 9 s when the tag never
      // arrives (ad blocker, dev mode).
      if (!shown && !stored && ((adTagSeenAt > 0 && ticks - adTagSeenAt >= wait) || (adTagSeenAt < 0 && ticks >= 18))) {
        shown = true;
        setVisible(true);
      }
      // Keep watching for a late Google message for 40 s, then stop.
      if (ticks >= 80) stop();
    }, 500);

    // The footer link "Privacy and cookie settings" reopens the banner at once.
    const reopen = () => { setCollapsed(false); setVisible(true); };
    window.addEventListener('rwp:open-consent', reopen);
    return () => { stop(); window.removeEventListener('rwp:open-consent', reopen); };
  }, []);

  // Auto-collapse the full card after 20s; user can still re-open via the chip
  useEffect(() => {
    if (!visible || collapsed) return;
    const timer = setTimeout(() => setCollapsed(true), 20000);
    return () => clearTimeout(timer);
  }, [visible, collapsed]);

  function accept() {
    try {
      localStorage.setItem('cookie_consent', 'accepted');
    } catch { /* */ }
    setVisible(false);
  }

  function decline() {
    try {
      localStorage.setItem('cookie_consent', 'declined');
    } catch { /* */ }
    // Applies to the ads still to be requested on this page; the next pages
    // read the stored answer before the ad tag loads (see Layout.astro).
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number } };
      (w.adsbygoogle = w.adsbygoogle || []).requestNonPersonalizedAds = 1;
    } catch { /* ignore */ }
    setVisible(false);
  }

  if (!visible) return null;

  // "We use cookies… AdSense. | See our" (a language without a full stop keeps one block)
  const cut = t.cookieMessageBefore.search(/[^.。।]*$/);
  const what = t.cookieMessageBefore.slice(0, cut).trim();
  const see = t.cookieMessageBefore.slice(cut).trimStart();

  // Collapsed: small chip in the corner that re-opens the dialog
  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        aria-label={t.cookieTitle}
        // (consent-chip: hidden on a computer where a board fills this corner's column, styles/workspace.css)
        className="consent-chip fixed bottom-3 left-3 rtl:left-auto rtl:right-3 z-[9999] px-3 py-1.5 rounded-full bg-card border border-border shadow-md text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        {t.cookieTitle}
      </button>
    );
  }

  // Compact on purpose: on a phone the previous card (title, close button, text,
  // buttons) was 190px tall and covered the launch button. Two answers of equal
  // weight, one tap each. On a computer it stands in the bottom corner on the
  // wheel's side (left; right in Arabic), never over the panel's launch button
  // and action bar.
  return (
    <div
      role="dialog"
      aria-label={t.cookieTitle}
      aria-live="polite"
      className="consent-banner fixed bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-auto sm:rtl:left-auto sm:rtl:right-4 sm:w-[360px] z-[9999] p-3 rounded-2xl bg-card border border-border shadow-xl animate-fade-in"
    >
      {/* The first sentence on its own, the one with the link under it. (Google times the display of a
          page on its largest text: in one block, this card, which comes seconds later, was that text.) */}
      {what && <p className="text-xs text-muted-foreground leading-relaxed">{what}</p>}
      <p className="text-xs text-muted-foreground leading-relaxed">
        {see}{gap}
        <a href="/privacy-policy" className="font-medium text-foreground underline underline-offset-2">
          {t.cookiePrivacyLink}
        </a>
        {t.cookieMessageAfter}
      </p>
      <div className="mt-2 flex gap-2">
        <button
          onClick={decline}
          className="consent-btn flex-1 h-9 text-xs font-semibold rounded-lg border border-foreground/30 text-foreground hover:border-foreground transition-colors"
        >
          {t.cookieDecline}
        </button>
        <button
          onClick={accept}
          className="consent-btn flex-1 h-9 text-xs font-semibold rounded-lg border border-foreground bg-foreground text-background hover:opacity-90 transition-opacity"
        >
          {t.cookieAccept}
        </button>
      </div>
    </div>
  );
}

export default function CookieConsentBanner({ lang }: { lang?: string }) {
  // The page may name its language with a script or region (zh-Hans, pt-BR):
  // the texts are keyed by the language alone.
  return (
    <LanguageProvider initial={lang?.split('-')[0].toLowerCase()}>
      <CookieConsentBannerInner />
    </LanguageProvider>
  );
}
