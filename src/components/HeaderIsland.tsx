import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Sun, Moon, Maximize2, Minimize2, Share2 } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";
import { barLabel, featuredTools, homePath, isSantaSeason, moreLabel, santaLink, toolGroups, toolLinks, type ToolGroup, type ToolLink } from "@/i18n/nav";
import { NAV_WORDS } from "@/i18n/navWords";
import { ToolChip, ToolGlyph, toolVars } from "@/components/ToolIcon";
import "@/styles/nav.css";

// The top bar (styles/nav.css):
//   computer  logo · home link · Secret Santa (in season) · three tools as soft pills · "More tools" ·
//             [end] language · theme
//   phone     logo · Secret Santa (in season) · "Tools" · language
// "More tools" opens every tool as a tile, by family: a panel under the bar on
// a computer, a sheet as wide as the screen on a phone.
//
// Nothing here depends on the day the site was built or on the window's width:
// the server and the browser draw the same bar, and the stylesheet does the
// rest (which pills fit on the line, whether it is the Secret Santa season),
// so nothing moves when the island wakes.

// Logo: a small six-segment wheel drawn in CSS (`.logo-mark-ed`, system.css),
// next to the wordmark set in the system font (`.logo-ed`).
const WheelLogo = () => <span className="logo-mark-ed" aria-hidden="true" />;

const Chevron = () => (
  <svg className="bar-chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
    <path d="M4 6.25 8 10.25l4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Names of the icon-only buttons, for screen readers and tooltips.
const A11Y: Record<string, { fsOn: string; fsOff: string; dark: string; light: string; share: string }> = {
  en: { fsOn: 'Enter fullscreen mode', fsOff: 'Exit fullscreen mode', dark: 'Switch to dark mode', light: 'Switch to light mode', share: 'Share this page' },
  fr: { fsOn: 'Passer en plein écran', fsOff: 'Quitter le plein écran', dark: 'Passer au thème sombre', light: 'Passer au thème clair', share: 'Partager cette page' },
  es: { fsOn: 'Pantalla completa', fsOff: 'Salir de pantalla completa', dark: 'Cambiar a modo oscuro', light: 'Cambiar a modo claro', share: 'Compartir esta página' },
  de: { fsOn: 'Vollbildmodus', fsOff: 'Vollbildmodus beenden', dark: 'Zum dunklen Design wechseln', light: 'Zum hellen Design wechseln', share: 'Diese Seite teilen' },
  pt: { fsOn: 'Entrar em tela cheia', fsOff: 'Sair da tela cheia', dark: 'Mudar para o modo escuro', light: 'Mudar para o modo claro', share: 'Compartilhar esta página' },
  it: { fsOn: 'Schermo intero', fsOff: 'Esci da schermo intero', dark: 'Passa al tema scuro', light: 'Passa al tema chiaro', share: 'Condividi questa pagina' },
};

// The Secret Santa pill is in the page of every language that has the tool,
// whatever the day; this line, run while the page is read (before the bar is
// painted), says whether it is the season in the visitor's own calendar
// (1 November – 25 December) and the stylesheet shows the pill. A build made
// in December is therefore right in January, and the server and the browser
// never disagree about the bar. Same rule as isSantaSeason (i18n/nav.ts).
const SEASON_SCRIPT =
  "(function(d){var m=d.getMonth();if(m===10||(m===11&&d.getDate()<=25))document.documentElement.setAttribute('data-season','santa')})(new Date())";

/** The families set in up to three columns of about the same height, in their order. */
function inColumns(groups: ToolGroup[], max = 3): ToolGroup[][] {
  const height = (g: ToolGroup) => g.tools.length + 0.7; // a heading is worth 0.7 tile
  let best: ToolGroup[][] = [groups];
  let bestHeight = Infinity;
  const cut = (start: number, left: number, cols: ToolGroup[][]) => {
    if (start === groups.length) {
      const tallest = Math.max(...cols.map((c) => c.reduce((sum, g) => sum + height(g), 0)));
      if (tallest < bestHeight) { bestHeight = tallest; best = cols; }
      return;
    }
    if (left === 0) return;
    for (let end = start + 1; end <= groups.length; end++) cut(end, left - 1, [...cols, groups.slice(start, end)]);
  };
  cut(0, max, []);
  return best;
}

const HeaderIsland = () => {
  const { t, language } = useLanguage();
  const a11y = A11Y[language] ?? EXTRA_UI[language]?.a11y ?? A11Y.en;
  const words = NAV_WORDS[language] ?? NAV_WORDS.en;
  const homeHref = homePath(language);
  const links = toolLinks(t, language);
  const santa = santaLink(language);
  const featured = featuredTools(links);
  const more = moreLabel(t, language);

  const [open, setOpen] = useState(false);
  const [pathname, setPathname] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [isFs, setIsFs] = useState(false);
  // Pills that do not fit on the bar's line are folded away by the stylesheet
  // (they stay in the panel); once awake, the island also takes them out of
  // the keyboard's path. "0010": the third child of the line is folded.
  const [folded, setFolded] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusFirst = useRef(false);

  useEffect(() => {
    setPathname(window.location.pathname.replace(/(.)\/$/, "$1"));
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = saved ? saved === "dark" : prefersDark;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("light", !dark);
    const handleFsChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Which pills stand on the line (the others are on a second line that the bar does not show).
  useEffect(() => {
    const line = fitRef.current;
    if (!line || typeof ResizeObserver === "undefined") return;
    const read = () => {
      // a link that is shown but stands lower than the bar's line is on a hidden second line
      const items = Array.from(line.querySelectorAll<HTMLElement>("a"));
      setFolded(items.map((el) => (el.offsetParent !== null && el.offsetTop > 30 ? "1" : "0")).join(""));
    };
    const ro = new ResizeObserver(read);
    ro.observe(line);
    const pills = line.querySelector(".bar-pills");
    if (pills) ro.observe(pills);
    read();
    return () => ro.disconnect();
  }, [language]);

  // The open panel closes on Escape (the focus goes back to its button), on a
  // click outside, and when the keyboard leaves it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      moreRef.current?.focus();
    };
    const onDown = (e: Event) => {
      const nav = navRef.current;
      if (nav && !nav.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    if (focusFirst.current) {
      focusFirst.current = false;
      panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.classList.toggle("light", !next);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Real Wheel Picker", url: window.location.href });
      else await navigator.clipboard.writeText(window.location.href);
    } catch { /* cancelled */ }
  };

  const current = (path: string) => (pathname === path ? "page" as const : undefined);
  // out of the keyboard's and the screen reader's path while folded away
  const fold = (i: number) => (folded[i] === "1" ? { tabIndex: -1, "aria-hidden": true as const } : {});

  // Arrow keys move among the tiles the way they are laid out (columns on a
  // computer, two per row on a phone, mirrored in Arabic); Home and End jump.
  const onPanelKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key) || !panelRef.current) return;
    const tiles = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a, button")).filter((el) => el.offsetParent !== null);
    const from = document.activeElement as HTMLElement | null;
    if (!tiles.length) return;
    e.preventDefault();
    if (e.key === "Home") { tiles[0].focus(); return; }
    if (e.key === "End") { tiles[tiles.length - 1].focus(); return; }
    if (!from || !tiles.includes(from)) { tiles[0].focus(); return; }
    const a = from.getBoundingClientRect();
    const vertical = e.key === "ArrowDown" || e.key === "ArrowUp";
    const sign = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    for (const el of tiles) {
      if (el === from) continue;
      const b = el.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const along = (vertical ? dy : dx) * sign;
      const across = Math.abs(vertical ? dx : dy);
      if (along < 4) continue;
      const score = along + 3 * across;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    best?.focus();
  };

  const onMoreKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    if (open) panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    else { focusFirst.current = true; setOpen(true); }
  };

  // A tool whose page is not written in the visitor's language says so before
  // the click (its label is translated, its page is in English). The mark sits
  // at the end of the tile on a computer and after the name in the narrow
  // tiles of a phone: the style sheet shows one of the two.
  const langTag = (where: string) => (
    <span className={`tool-tile-lang ${where}`} lang="en" title="English">
      <span aria-hidden="true">EN</span>
      <span className="sr-only"> (English)</span>
    </span>
  );
  const tile = (tool: ToolLink) => (
    <a
      href={tool.path}
      hrefLang={tool.local ? undefined : "en"}
      className="tool-tile"
      style={toolVars(tool.icon)}
      aria-current={current(tool.path)}
      onClick={() => setOpen(false)}
    >
      <ToolChip name={tool.icon} />
      <span className="tool-tile-text">
        <span className="tool-tile-label">
          {tool.label}
          {!tool.local && langTag("is-inline")}
        </span>
        {tool.subtitle && <span className="tool-tile-sub">{tool.subtitle}</span>}
      </span>
      {!tool.local && langTag("is-end")}
    </a>
  );

  // The panel is drawn in the browser only (on a click), so it may read the day.
  const panel = () => {
    const season = isSantaSeason() && !!santa;
    const groups = toolGroups(links, language, season);
    const flat = links.length <= 8;
    const columns = flat ? [] : inColumns(groups);
    return (
      <>
        <div className="tools-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
        <div
          id="site-tools"
          ref={panelRef}
          className="tools-panel"
          role="group"
          aria-label={more}
          onKeyDown={onPanelKey}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !navRef.current?.contains(next)) setOpen(false);
          }}
        >
          {season && santa && (
            <a href={santa.path} className="tool-tile is-santa" style={toolVars("santa")} aria-current={current(santa.path)} onClick={() => setOpen(false)}>
              <ToolChip name="santa" />
              <span className="tool-tile-text">
                <span className="tool-tile-label">{santa.label}</span>
                {santa.subtitle && <span className="tool-tile-sub">{santa.subtitle}</span>}
              </span>
            </a>
          )}
          {flat ? (
            <ul className="tools-list is-flat" aria-label={more}>
              {links.map((tool) => <li key={tool.path}>{tile(tool)}</li>)}
            </ul>
          ) : (
            <div className="tools-cols" style={{ "--cols": columns.length } as CSSProperties}>
              {columns.map((col) => (
                <div className="tools-col" key={col[0].family}>
                  {col.map((group) => (
                    <div className="tools-group" key={group.family}>
                      <p className="tools-group-title" id={`tools-${group.family}`}>{group.title}</p>
                      <ul className="tools-list" aria-labelledby={`tools-${group.family}`}>
                        {group.tools.map((tool) => <li key={tool.path}>{tile(tool)}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {/* On a phone the theme lives here, with its words (the bar has no room for it). */}
          <button type="button" className="tools-theme" onClick={toggleTheme} aria-pressed={isDark}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            <span>{isDark ? a11y.light : a11y.dark}</span>
          </button>
        </div>
      </>
    );
  };

  return (
    <header className="site-bar sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl backdrop-saturate-150 border-b border-border/70">
      <script dangerouslySetInnerHTML={{ __html: SEASON_SCRIPT }} />
      <div className="bar">
        <a href={homeHref} className="logo-ed bar-logo" aria-label={`Real Wheel Picker — ${t.navHome}`}>
          <WheelLogo />
          <span className="bar-wordmark">Real Wheel Picker</span>
        </a>

        <nav className="bar-nav" aria-label={words.tools} ref={navRef}>
          {/* The home link shows only when every pill fits beside it; then the last pills give way (nav.css). */}
          <div className="bar-fit" ref={fitRef}>
            {/* (on the home itself it says where one is, and leads nowhere: a page does not link to itself) */}
            <a href={current(homeHref) ? undefined : homeHref} className="bar-link bar-home" aria-current={current(homeHref)} {...fold(0)}>
              {t.navHome}
            </a>
            <div className="bar-group">
              <div className="bar-pills">
                {santa && (
                  <a href={santa.path} className="tool-pill is-solid nav-santa" style={toolVars("santa")} aria-current={current(santa.path)} {...fold(1)}>
                    <ToolGlyph name="santa" />
                    <span className="pill-label is-long">{barLabel(santa)}</span>
                    <span className="pill-label is-short">{santa.tiny ?? barLabel(santa)}</span>
                  </a>
                )}
                {featured.map((tool, i) => (
                  <a key={tool.path} href={tool.path} className="tool-pill" style={toolVars(tool.icon)} aria-current={current(tool.path)} {...fold(i + (santa ? 2 : 1))}>
                    <ToolGlyph name={tool.icon} />
                    <span className="pill-label">{barLabel(tool)}</span>
                  </a>
                ))}
              </div>
              <button
                ref={moreRef}
                type="button"
                className="bar-more"
                aria-expanded={open}
                aria-controls="site-tools"
                onClick={() => setOpen(!open)}
                onKeyDown={onMoreKey}
              >
                <span className="bar-more-label is-long">{more}</span>
                <span className="bar-more-label is-short">{words.tools}</span>
                <Chevron />
              </button>
            </div>
          </div>
          {open && panel()}
        </nav>

        <div className="bar-end">
          {/* Kept only where the page's own tool does not offer the same action (nav.css). */}
          <button type="button" onClick={handleShare} className="bar-icon bar-share" title={a11y.share} aria-label={a11y.share}>
            <Share2 aria-hidden="true" />
          </button>
          <button type="button" onClick={toggleFullscreen} className="bar-icon bar-fs" title={isFs ? a11y.fsOff : a11y.fsOn} aria-label={isFs ? a11y.fsOff : a11y.fsOn} aria-pressed={isFs}>
            {isFs ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </button>
          <LanguageSelector mode="simple" />
          <button type="button" onClick={toggleTheme} className="bar-icon bar-theme" title={isDark ? a11y.light : a11y.dark} aria-label={isDark ? a11y.light : a11y.dark} aria-pressed={isDark}>
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
};

const HeaderIslandWithProvider = ({ lang }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <HeaderIsland />
  </LanguageProvider>
);

export default HeaderIslandWithProvider;
