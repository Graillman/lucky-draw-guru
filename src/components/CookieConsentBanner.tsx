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
function CookieConsentBannerInner() {
  const { t } = useLanguage();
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

  // Collapsed: small chip in the corner that re-opens the dialog
  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        aria-label={t.cookieTitle}
        className="fixed bottom-4 right-4 z-[9999] flex items-center gap-1.5 px-3 py-2 rounded-full bg-card/90 backdrop-blur border border-border shadow-md text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
      >
        <span aria-hidden="true">🍪</span>
        <span>{t.cookieTitle}</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={t.cookieTitle}
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9999] w-[min(380px,calc(100vw-2rem))] p-4 rounded-2xl bg-card/95 backdrop-blur-md border border-border shadow-2xl space-y-3 animate-fade-in"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">🍪</span>
          <h3 className="text-sm font-semibold text-foreground">{t.cookieTitle}</h3>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          aria-label={t.hideEditor}
          className="text-muted-foreground hover:text-foreground transition-colors p-1 -m-1 leading-none"
        >
          ✕
        </button>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        {t.cookieMessageBefore}{' '}
        <a href="/privacy-policy" className="text-primary hover:underline font-medium">
          {t.cookiePrivacyLink}
        </a>
        {t.cookieMessageAfter}
      </p>

      <div className="flex gap-2">
        <button
          onClick={decline}
          className="flex-1 px-3 py-2 text-xs font-medium rounded-lg border border-border bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
        >
          {t.cookieDecline}
        </button>
        <button
          onClick={accept}
          className="flex-1 px-3 py-2 text-xs font-bold rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          {t.cookieAccept}
        </button>
      </div>
    </div>
  );
}

export default function CookieConsentBanner({ lang }: { lang?: string }) {
  return (
    <LanguageProvider initial={lang}>
      <CookieConsentBannerInner />
    </LanguageProvider>
  );
}
