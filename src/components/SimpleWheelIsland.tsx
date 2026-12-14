import { useState, useCallback, useRef, useEffect } from "react";
import { Share2, Volume2, VolumeX, Trash2, RotateCcw, Code } from "lucide-react";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { EMBED_MAX_ENTRIES, embedQuery, isEmbedLang } from "@/lib/embedWheel";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { SpinningWheel, DEFAULT_COLORS } from "@/components/SpinningWheel";
import type { CardWheel } from "@/lib/shareCard";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import ParticipantInput from "@/components/ParticipantInput";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { useWheelSound } from "@/hooks/useWheelSound";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { useToolKeys } from "@/hooks/useToolKeys";
import { useSpinShortcut } from "@/hooks/useSpinShortcut";
import { WHEEL_THEMES } from "@/components/WheelThemePicker";
import {
  buildShareUrl,
  readWheelFromHash,
  type ShareableParticipant,
} from "@/lib/wheelShare";
import {
  getWinnerHistory,
  pushWinnerEntry,
  clearWinnerHistory,
  formatRelativeTime,
  type WinnerEntry,
} from "@/lib/winnerHistory";
import { recordSpin } from "@/lib/spinCounter";
import ShareDialog from "@/components/share/ShareDialog";
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress } from "@/lib/shareLinks";
import { EXTRA_UI } from "@/i18n/extra";
import WorkBoard, { BoardNote, type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { shareWords } from "@/i18n/share";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, useDroppedCount, type BoardLine } from "@/lib/boardResults";
import { useClassLists } from "@/components/ClassLists";
import "@/styles/classes.css";

// Tooltip of the embed tile.
const EMBED_TITLE: Record<string, string> = {
  en: "Put this wheel on your website",
  fr: "Mettre cette roue sur votre site",
  es: "Poner esta ruleta en tu web",
  pt: "Colocar esta roleta no seu site",
  de: "Dieses Rad auf deiner Website zeigen",
  it: "Metti questa ruota sul tuo sito",
};

interface Participant {
  pseudo: string;
  weight: number;
}

interface SimpleWheelIslandProps {
  defaultParticipants: Participant[];
  colors?: string[];
  wheelShape?: string;
  hubTheme?: string;
  locked?: boolean; // hide the customize entries panel
  badge?: boolean; // name wheels: the winner appears on a name-tag sticker
  /** The board left of the wheel on a computer, and what its steps are about: names,
   *  options, or a ready-made themed list (the page imports styles/workspace.css). */
  board?: "names" | "options" | "themed";
  /** Classes remembered on this device (components/ClassLists.tsx): the name wheels that opt in. */
  classes?: boolean;
}

// Short labels for the two tabs of the panel.
const ENTRIES_TAB: Record<string, string> = { en: "Entries", fr: "Entrées", es: "Entradas", de: "Einträge", pt: "Entradas", it: "Voci" };
// First colour swatch: back to the colours the page was designed with.
const PAGE_COLORS: Record<string, string> = {
  en: "Page colors", fr: "Couleurs de la page", es: "Colores de la página",
  de: "Farben der Seite", pt: "Cores da página", it: "Colori della pagina",
};

const SOUND_PREF_KEY = "rwp:sound-on";
/** The draws lib/winnerHistory.ts keeps for a page. */
const HISTORY_KEPT = 10;
// Each page keeps its own list and its own colours: a template's palette is
// part of its design, and a class list typed on one page has nothing to do on
// another one.
const listKey = (path: string) => `rwp:list:${path}`;
const themeKey = (path: string) => `rwp:wheel-theme:${path}`;
// Before, one colour choice repainted every page.
const LEGACY_THEME_KEY = "rwp:wheel-theme";

const sameNames = (a: { pseudo: string }[], b: { pseudo: string }[]) =>
  a.length === b.length && a.every((p, i) => p.pseudo === b[i].pseudo);

// A class with nobody left to draw today (everyone away): one plain slice,
// not the page's example, which would look like names waiting.
const BLANK_WHEEL: Participant[] = [{ pseudo: "", weight: 1 }];
const BLANK_COLORS = ["#e7e3da"];

/** The list saved for this page, or null. */
function readSavedList(key: string): Participant[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    const list = data
      .filter((p): p is Participant => !!p && typeof p.pseudo === "string" && p.pseudo.trim() !== "")
      .map((p) => ({ pseudo: p.pseudo, weight: typeof p.weight === "number" && p.weight > 0 ? p.weight : 1 }));
    return list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

/** Takes the shared wheel (#w=…) out of the address bar, so that a reload
 *  shows the saved list (with the visitor's edits) instead of the link's. */
function stripShareHash(): void {
  try {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (!params.has("w")) return;
    params.delete("w");
    const rest = params.toString();
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + (rest ? `#${rest}` : ""));
  } catch { /* */ }
}

const SimpleWheelIslandInner = ({ defaultParticipants, colors, wheelShape, hubTheme, locked, badge, board, classes }: SimpleWheelIslandProps) => {
  const { t, language } = useLanguage();
  const { playTick, playFanfare } = useWheelSound();

  // The page's list on the server and on the first client render (no
  // hydration mismatch); the shared link or the saved list takes over after.
  const [participants, setParticipants] = useState<Participant[]>(() =>
    [...defaultParticipants]
  );
  const [winners, setWinners] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  // Right-hand panel: the list, or the last winners.
  const [tab, setTab] = useState<"list" | "history">("list");
  // The result lies on the wheel until it is closed or the wheel spins again.
  const [showResult, setShowResult] = useState(false);
  // Colour of the winning slice, number of draws in this visit and number of
  // entries that were on the wheel, for the ticket.
  const [winColor, setWinColor] = useState<string | undefined>();
  // The wheel as it stopped: the ticket's image card draws it.
  const [winStop, setWinStop] = useState<CardWheel | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  const [drawEntries, setDrawEntries] = useState<number | undefined>();
  const [history, setHistory] = useState<WinnerEntry[]>([]);
  // For the board: the colour of the winning slice of this visit's draws (in
  // memory only), and numbers that go on when the oldest kept draw is dropped.
  const winColors = useRef(new Map<number, string>());
  const { dropped: droppedDraws, onAdd: onDrawAdded, reset: resetDropped } = useDroppedCount();
  const historyLength = useRef(0);
  historyLength.current = history.length;
  const [soundOn, setSoundOn] = useState(true);
  const [hashLoaded, setHashLoaded] = useState(false);
  // null = the page's own colours (the `colors` prop); otherwise the theme
  // picked by the visitor on this page, kept for this page only.
  const [themeOverride, setThemeOverride] = useState<string | null>(null);
  // Path of the page once mounted: the storage keys depend on it.
  const [path, setPath] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const launchMobileRef = useRef<HTMLDivElement>(null);
  const launchDeskRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);

  // Read by callbacks that must not change identity.
  const spinningRef = useRef(isSpinning);
  spinningRef.current = isSpinning;
  const countRef = useRef(participants.length);
  countRef.current = participants.length;

  // Hydrate from the URL hash (#w=...) or this page's saved list, and the preferences.
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const here = window.location.pathname;
    const fromHash: ShareableParticipant[] = readWheelFromHash();
    const sharedId = sharedIdFromLocation();
    if (sharedId) {
      // A short link (Share window): the wheel is read from the database.
      loadSharedWheel(sharedId).then((w) => {
        if (w && w.entries.length >= 2) {
          setParticipants(w.entries.map((e) => ({ pseudo: e.pseudo, weight: e.weight })));
          setHashLoaded(true);
        }
        leaveSharedAddress();
      });
    } else if (fromHash.length >= 2) {
      // A shared link wins on arrival. It is then saved like an edit and taken
      // out of the address bar: a later reload keeps the visitor's changes.
      setParticipants(fromHash.map(p => ({ pseudo: p.pseudo, weight: p.weight ?? 1 })));
      setHashLoaded(true);
      stripShareHash();
    } else if (!locked) {
      const saved = readSavedList(listKey(here));
      if (saved) setParticipants(saved);
    }
    setHistory(getWinnerHistory());
    try {
      const stored = localStorage.getItem(SOUND_PREF_KEY);
      if (stored !== null) setSoundOn(stored === "1");
      const theme = localStorage.getItem(themeKey(here));
      if (theme && WHEEL_THEMES[theme]) setThemeOverride(theme);
      localStorage.removeItem(LEGACY_THEME_KEY);
    } catch { /* private mode */ }
    setPath(here);
  }, [locked]);

  // Save this page's list. The page's own example is never saved (the page
  // shows its current example next time), nor an empty list.
  useEffect(() => {
    if (!path || locked) return;
    try {
      if (participants.length === 0 || sameNames(participants, defaultParticipants)) localStorage.removeItem(listKey(path));
      else localStorage.setItem(listKey(path), JSON.stringify(participants));
    } catch { /* quota, private mode */ }
    // A link put in the address bar by Share describes the list as it was:
    // once the list changes, a reload must not bring that version back.
    if (window.location.hash) {
      const inBar = readWheelFromHash();
      if (inBar.length > 0 && !sameNames(inBar, participants)) stripShareHash();
    }
  }, [participants, path, locked, defaultParticipants]);

  // A shared link opened over this same page (only the #w= part changes, the
  // page does not reload) also takes over.
  useEffect(() => {
    const onHash = () => {
      const fromHash = readWheelFromHash();
      if (fromHash.length < 2 || spinningRef.current) return;
      clsRef.current.detach();
      setParticipants(fromHash.map(p => ({ pseudo: p.pseudo, weight: p.weight ?? 1 })));
      setHashLoaded(true);
      setShowResult(false);
      stripShareHash();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Classes remembered on this device (only where the page opts in): the open
  // class is the list; the wheel leaves out who is away today and, with the
  // rule of turns, who was already drawn in this round.
  const isDefaultList = sameNames(participants, defaultParticipants);
  const cls = useClassLists({
    enabled: !!classes && !locked,
    lang: language,
    names: participants.map((p) => p.pseudo),
    setNames: (list) => {
      setParticipants(list.map((pseudo) => ({ pseudo, weight: 1 })));
      setHashLoaded(false);
      setShowResult(false);
    },
    isExample: isDefaultList,
    busy: isSpinning,
    // (the saved list is in the box once the page's path is known)
    ready: path !== null,
  });
  const clsRef = useRef(cls);
  clsRef.current = cls;
  const drawable = cls.pool(participants);
  // In a round under way, the last names may be drawn one by one.
  const canDraw = cls.underWay ? drawable.length >= 1 : drawable.length >= 2;
  countRef.current = drawable.length;
  // The wheel shows the list as typed. An empty list shows the page's example
  // (the wheel keeps its place) but nothing can be drawn from fewer than 2 entries.
  const liveWheel = cls.active ? (drawable.length > 0 ? drawable : BLANK_WHEEL) : participants.length > 0 ? participants : defaultParticipants;
  // With a class, the wheel of a draw stays as it was until its ticket is
  // closed (the name drawn leaves the round at once).
  const [drawList, setDrawList] = useState<Participant[] | null>(null);
  const liveWheelRef = useRef(liveWheel);
  liveWheelRef.current = liveWheel;

  // The header's Import (CSV/TXT) fills this list (not during a spin: the
  // list is locked until the wheel stops).
  useHeaderImport((list) => {
    if (locked || spinningRef.current) return;
    setParticipants(list.map(p => ({ pseudo: p.pseudo, weight: 1 })));
    setHashLoaded(false);
    setShowResult(false);
    setTab("list");
  });

  // A wheel partly off screen is brought into view before it spins.
  const handleDraw = useCallback(() => {
    if (isSpinning || !canDraw) return;
    setDrawList(clsRef.current.active ? liveWheelRef.current : null);
    setShowResult(false);
    const box = wheelRef.current?.getBoundingClientRect();
    const offScreen = !!box && (box.top < 0 || box.bottom > window.innerHeight + 40);
    if (offScreen) wheelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { setIsSpinning(true); setWinners([]); }, offScreen ? 300 : 0);
  }, [isSpinning, canDraw]);

  // Space or Enter spins while the visitor is on the tool (pointer over it,
  // or focus on a part of it that does not use these keys).
  useToolKeys(rootRef, handleDraw);
  // Ctrl+Enter (Cmd+Enter) from anywhere, the list's text box included.
  useSpinShortcut(handleDraw);

  const handleComplete = useCallback((w: string[], color?: string, stop?: CardWheel) => {
    setWinners(w);
    setWinColor(color);
    setWinStop(stop);
    setDrawCount((n) => n + 1);
    setDrawEntries(countRef.current);
    setShowResult(true);
    setIsSpinning(false);
    setShowConfetti(true);
    if (soundOn) playFanfare();
    clsRef.current.onDrawn(w, color);
    pushWinnerEntry(w);
    const kept = getWinnerHistory();
    if (kept[0] && color) winColors.current.set(kept[0].at, color);
    if (kept.length > 0) onDrawAdded(historyLength.current, HISTORY_KEPT);
    setHistory(kept);
    // Bump the global spin counter (Supabase). Buffered+throttled inside, so
    // no per-spin network call. Used to power the "X spins this week" social
    // proof on the homepage.
    recordSpin();
  }, [soundOn, playFanfare, onDrawAdded]);

  // When the ticket is closed, the focus goes back to the launch button
  // (the one on screen: under the wheel on a phone, under the list on a computer).
  const focusLaunch = useCallback(() => {
    window.requestAnimationFrame(() => {
      for (const box of [launchDeskRef.current, launchMobileRef.current]) {
        const btn = box?.querySelector<HTMLButtonElement>("button.btn-launch");
        if (btn && !btn.disabled && btn.getClientRects().length > 0) {
          btn.focus({ preventScroll: true });
          return;
        }
      }
    });
  }, []);

  const handleCloseResult = useCallback(() => {
    setShowResult(false);
    focusLaunch();
  }, [focusLaunch]);

  const handleRelaunch = useCallback(() => {
    setWinners([]);
    handleDraw();
  }, [handleDraw]);

  const handleRemoveAndRespin = useCallback(() => {
    if (winners.length === 0) return;
    const updated = participants.filter(p => !winners.includes(p.pseudo));
    if (updated.length < 2) return;
    setDrawList(null);
    setParticipants(updated);
    setWinners([]);
    setShowResult(false);
    setTimeout(() => setIsSpinning(true), 100);
  }, [winners, participants]);

  const handleReset = useCallback(() => {
    if (isSpinning) return;
    setParticipants([...defaultParticipants]);
    setWinners([]);
    setShowResult(false);
    setHashLoaded(false);
    // Strip the share hash so refresh doesn't re-load the shared wheel
    if (typeof window !== "undefined" && window.location.hash) stripShareHash();
  }, [defaultParticipants, isSpinning]);

  const handleToggleSound = useCallback(() => {
    setSoundOn(prev => {
      const next = !prev;
      try { localStorage.setItem(SOUND_PREF_KEY, next ? "1" : "0"); } catch { /* */ }
      return next;
    });
  }, []);

  // Share: a window with a short link and the apps to send it to.
  const [shareOpen, setShareOpen] = useState(false);
  const handleShare = useCallback(() => setShareOpen(true), []);

  const handleClearHistory = useCallback(() => {
    clearWinnerHistory();
    setHistory([]);
    winColors.current.clear();
    resetDropped();
  }, [resetDropped]);

  // A computer with the board shows the results there: the panel's tab is not there to be open.
  useEffect(() => {
    if (!board || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const check = () => { if (mq.matches && document.documentElement.classList.contains("fs")) setTab("list"); };
    if (tab === "history") check();
    mq.addEventListener?.("change", check);
    return () => mq.removeEventListener?.("change", check);
  }, [board, tab]);

  // null = back to the page's own colours.
  const handlePickTheme = useCallback((key: string | null) => {
    if (isSpinning) return;
    setThemeOverride(key);
    if (!path) return;
    try {
      if (key) localStorage.setItem(themeKey(path), key);
      else localStorage.removeItem(themeKey(path));
    } catch { /* */ }
  }, [isSpinning, path]);

  const wheelParticipants = drawList && (isSpinning || showResult) ? drawList : liveWheel;
  // User pick > page-level prop > built-in default in SpinningWheel
  const activeColors = themeOverride ? WHEEL_THEMES[themeOverride].colors : colors;
  const pagePalette = colors && colors.length > 0 ? colors : DEFAULT_COLORS;
  const pageSwatch = `conic-gradient(${pagePalette.slice(0, 8).map((c, i, a) => `${c} ${(i * 360) / a.length}deg ${((i + 1) * 360) / a.length}deg`).join(", ")})`;
  const pageColorsLabel = PAGE_COLORS[language] ?? PAGE_COLORS.en;
  const act = actWords(language);
  const swatchClass = (active: boolean) =>
    `shrink-0 w-6 h-6 rounded-full border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${active ? "border-foreground scale-110" : "border-border enabled:hover:border-foreground/40"}`;

  // The button stays in place during the spin (disabled, "Spinning…"). Under
  // 2 entries it is disabled and says to add at least 2.
  const launch = (
    <DrawButton
      onDraw={handleDraw}
      isSpinning={isSpinning}
      disabled={!canDraw}
      participantCount={canDraw ? drawable.length : 0}
      mode="simple"
    />
  );

  // The action bar: in the panel under the launch button on a computer, under
  // the wheel's launch button on a phone (rendered twice, one copy hidden).
  const actionBar = (
    <>
    {/* The same action bar as the home: share, embed, sound, full screen. */}
    <ActBar label={act.group}>
      <button type="button" onClick={handleShare} className="ws-act" data-act="share" title={t.shareWheelHint}>
        <Share2 aria-hidden="true" />
        <span>{act.share}</span>
      </button>
      <a
        href={`/spin-wheel-widget?${embedQuery(
          participants.map((p) => p.pseudo.trim().slice(0, 60)).filter(Boolean).slice(0, EMBED_MAX_ENTRIES),
          "",
          isEmbedLang(language) ? language : "en",
          false,
        )}`}
        target="_blank"
        rel="noopener"
        className="ws-act"
        data-act="embed"
        title={EMBED_TITLE[language] ?? EMBED_TITLE.en}
      >
        <Code aria-hidden="true" />
        <span>{act.embed}</span>
      </a>
      <button type="button" onClick={handleToggleSound} className="ws-act" data-act="sound" aria-pressed={soundOn} title={soundOn ? t.soundOn : t.soundOff}>
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      <FullscreenAct
        label={act.fullscreen}
        onLabel={EXTRA_UI[language]?.a11y?.fsOn ?? act.fullscreen}
        offLabel={EXTRA_UI[language]?.a11y?.fsOff ?? act.fullscreen}
      />
    </ActBar>
    </>
  );

  // ── The board (a computer): how the page's wheel works, then its last draws,
  // newest first: the same list as the panel's Results tab, which steps aside there.
  const bw = boardWords(language);
  const kw = board ? boardKindWords(board, language) : null;
  const boardLoc = boardLocale(language);
  const sw = shareWords(language);
  const [resultsCopied, copyResults] = useBoardCopy();
  const boardRows: BoardRow[] = history.map((entry, i) => ({
    key: entry.at,
    n: droppedDraws + history.length - i,
    label: entry.pseudos.join(", "),
    color: winColors.current.get(entry.at),
    at: entry.at,
    time: boardTime(entry.at, boardLoc),
  }));
  const boardLines: BoardLine[] = boardRows.map((r, i) => ({ n: r.n, cells: [history[i].pseudos.join(", ")] }));

  return (
    <div ref={rootRef} className="ws-bleed">
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {shareOpen && (
        <ShareDialog
          open
          onClose={() => setShareOpen(false)}
          lang={language}
          entries={participants.map((p) => ({ pseudo: p.pseudo }))}
          settings={{ p: window.location.pathname }}
          fallbackUrl={buildShareUrl(participants) || window.location.href}
        />
      )}
      <div className={`ws is-fit${board ? " has-board work-ws" : ""}`}>
        {/* The wheel */}
        <section ref={wheelRef} className="ws-stage">
          {hashLoaded && winners.length === 0 && !isSpinning && (
            <div className="ws-note max-w-md text-xs text-center px-3 py-2 rounded-lg bg-primary/10 text-foreground border border-primary/20">
              {t.loadedFromLink}
            </div>
          )}
          <SpinningWheel
            keysHint
            participants={wheelParticipants}
            isSpinning={isSpinning}
            onComplete={handleComplete}
            onSpin={handleDraw}
            onTick={soundOn ? () => playTick("click") : undefined}
            mode="simple"
            winnersCount={1}
            clickToSpinLabel={t.clickToSpin}
            clickToSpinSub={t.clickToSpinSub}
            colors={wheelParticipants === BLANK_WHEEL ? BLANK_COLORS : activeColors}
            wheelShape={wheelShape}
            hubTheme={hubTheme}
          />
          <div ref={launchMobileRef} className="ws-launch-mobile">{launch}</div>
          <div className="ws-acts-mobile">{actionBar}</div>
          {showResult && winners.length > 0 && !isSpinning && (
            <WinnerResult
              overlay
              onClose={handleCloseResult}
              winners={winners}
              onRelaunch={handleRelaunch}
              onRemoveWinnersAndRespin={handleRemoveAndRespin}
              canRemoveWinners={participants.length > 2 && !cls.active}
              mode="simple"
              badge={badge}
              accent={winColor}
              drawNumber={drawCount}
              entries={drawEntries}
              wheel={winStop}
            />
          )}
        </section>

        {/* The list, always in view, as tall as the wheel */}
        <aside className="ws-panel">
          <div className="ws-panel-head" role="tablist">
            {!locked && (
              <button type="button" role="tab" aria-selected={tab === "list"} onClick={() => setTab("list")} className={`panel-tab ${tab === "list" ? "is-active" : ""}`}>
                {ENTRIES_TAB[language] ?? EXTRA_UI[language]?.home?.tEntries ?? ENTRIES_TAB.en}
                <span className="panel-tab-count">{participants.length}</span>
              </button>
            )}
            {/* (with the board, a computer shows the results there: workspace.css) */}
            <button type="button" role="tab" aria-selected={locked || tab === "history"} onClick={() => setTab("history")} className={`panel-tab ${locked || tab === "history" ? "is-active" : ""}${board && !locked ? " is-board-twin" : ""}`}>
              {t.indexResultsTab}
              {(cls.active ? cls.recent.length : history.length) > 0 && <span className="panel-tab-count">{cls.active ? cls.recent.length : history.length}</span>}
            </button>
          </div>

          <div className="ws-panel-body">
            {!locked && tab === "list" ? (
              <>
                {cls.bar}
                {/* Locked while the wheel turns: a list changed under a spinning wheel would stop it. */}
                {cls.rosterOpen ? cls.roster : <ParticipantInput fill mode="simple" participants={participants} onParticipantsChange={setParticipants} disabled={isSpinning} />}
                {!cls.rosterOpen && <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>{t.onePerLineHint}</span>
                  {!isDefaultList && !cls.active && (
                    <button type="button" onClick={handleReset} disabled={isSpinning} className="shrink-0 inline-flex items-center gap-1 underline underline-offset-2 enabled:hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed">
                      <RotateCcw className="w-3 h-3" aria-hidden />
                      {t.resetToDefaults}
                    </button>
                  )}
                </div>}
                {/* Colours of the wheel: first the page's own, then the themes */}
                <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={t.customizeColorTheme}>
                  <button
                    type="button"
                    onClick={() => handlePickTheme(null)}
                    disabled={isSpinning}
                    title={pageColorsLabel}
                    aria-label={pageColorsLabel}
                    aria-pressed={themeOverride === null}
                    className={swatchClass(themeOverride === null)}
                    style={{ background: pageSwatch }}
                  />
                  {Object.entries(WHEEL_THEMES).map(([key, theme]) => {
                    const isActive = themeOverride === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handlePickTheme(key)}
                        disabled={isSpinning}
                        title={theme.label}
                        aria-label={theme.label}
                        aria-pressed={isActive}
                        className={swatchClass(isActive)}
                        style={{ backgroundColor: theme.preview }}
                      />
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex-1 min-h-[12rem] overflow-y-auto">
                {cls.active ? (
                  cls.recent.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-10 text-center">{t.noRecentWinners}</p>
                  ) : (
                    <>
                      <ol className="space-y-1.5">
                        {cls.recent.map((entry) => (
                          <li key={entry.key} className="flex items-center justify-between gap-2 text-sm border-l-2 border-foreground/20 pl-2 py-0.5">
                            <span className="text-foreground truncate">{entry.name}</span>
                            <span className="text-xs text-muted-foreground shrink-0">{formatRelativeTime(entry.at, language)}</span>
                          </li>
                        ))}
                      </ol>
                      <button type="button" onClick={cls.clearLog} className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-3 h-3" aria-hidden />
                        {t.clearHistory}
                      </button>
                    </>
                  )
                ) : history.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-10 text-center">{t.noRecentWinners}</p>
                ) : (
                  <>
                    <ol className="space-y-1.5">
                      {history.map((entry) => (
                        <li key={entry.at} className="flex items-center justify-between gap-2 text-sm border-l-2 border-foreground/20 pl-2 py-0.5">
                          <span className="text-foreground truncate">{entry.pseudos.join(', ')}</span>
                          <span className="text-xs text-muted-foreground shrink-0">{formatRelativeTime(entry.at, language)}</span>
                        </li>
                      ))}
                    </ol>
                    <button type="button" onClick={handleClearHistory} className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="w-3 h-3" aria-hidden />
                      {t.clearHistory}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="ws-panel-foot is-desk-only">
            <div ref={launchDeskRef} className="ws-launch-desk">{launch}</div>
            <div className="ws-acts-desk">{actionBar}</div>
          </div>
        </aside>

        {kw && (
          <WorkBoard
            id="board-wheel"
            howTitle={bw.howTitle}
            resultsTitle={t.indexResultsTab}
            steps={kw.steps}
            waitTitle={t.indexResultsTab}
            waitText={kw.wait ?? t.indexNoResults}
            rows={cls.board?.rows ?? boardRows}
            copyLabel={sw.copy}
            copiedLabel={sw.copied}
            copied={resultsCopied}
            onCopy={() => copyResults(cls.board ? cls.board.copyText() : boardText(boardLines))}
            csvLabel={resultWords(language).csv}
            onCsv={cls.board ? cls.board.onCsv : () => downloadCsv(boardCsv([kw.col], boardLines, boardLoc))}
            clearLabel={bw.clear}
            clearTitle={t.indexClearResults}
            onClear={cls.board ? cls.board.onClear : handleClearHistory}
            aside={cls.board?.aside}
            busy={isSpinning}
            foot={<BoardNote>{kw.note ?? t.localStorageSaved}</BoardNote>}
          />
        )}
      </div>
    </div>
  );
};

const SimpleWheelIsland = ({ defaultParticipants, colors, wheelShape, hubTheme, locked, badge, board, classes, lang }: SimpleWheelIslandProps & { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <SimpleWheelIslandInner defaultParticipants={defaultParticipants} colors={colors} wheelShape={wheelShape} hubTheme={hubTheme} locked={locked} badge={badge} board={board} classes={classes} />
  </LanguageProvider>
);

export default SimpleWheelIsland;
