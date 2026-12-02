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
  // Privacy & messaging) is delivered by the AdSense tag itself: when it is in
  // charge for this visitor, it exposes the IAB `__tcfapi` with a loaded CMP and
  // `gdprApplies`, or draws its own dialog. In that case we show nothing.
  useEffect(() => {
    let consent: string | null = null;
    try { consent = localStorage.getItem('cookie_consent'); } catch { /* localStorage unavailable */ }
    if (consent) return;
    type Ping = { cmpLoaded?: boolean; gdprApplies?: boolean };
    let googleInCharge = false;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const tcf = (window as unknown as { __tcfapi?: (cmd: string, v: number, cb: (p: Ping) => void) => void }).__tcfapi;
      if (typeof tcf === 'function') {
        try { tcf('ping', 2, p => { if (p && p.cmpLoaded && p.gdprApplies) googleInCharge = true; }); } catch { /* ignore */ }
      }
      if (googleInCharge || document.querySelector('.fc-consent-root')) {
        clearInterval(timer);
        return;
      }
      // The ad tag loads when the browser is idle (up to 4 s after load); give
      // the consent message time to announce itself before falling back.
      if (tries >= 18) {
        clearInterval(timer);
        setVisible(true);
      }
    }, 500);
    return () => clearInterval(timer);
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

export default function CookieConsentBanner() {
  return (
    <LanguageProvider>
      <CookieConsentBannerInner />
    </LanguageProvider>
  );
}
