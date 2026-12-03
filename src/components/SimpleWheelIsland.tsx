import { useState, useCallback, useRef, useEffect } from "react";
import { Share2, Check, Volume2, VolumeX, Trash2, RotateCcw } from "lucide-react";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { SpinningWheel } from "@/components/SpinningWheel";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import ParticipantInput from "@/components/ParticipantInput";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { useWheelSound } from "@/hooks/useWheelSound";
import { WHEEL_THEMES } from "@/components/WheelThemePicker";
import {
  buildShareUrl,
  copyToClipboard,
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
import { EXTRA_UI } from "@/i18n/extra";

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
}

// Short labels for the two tabs of the panel.
const ENTRIES_TAB: Record<string, string> = { en: "Entries", fr: "Entrées", es: "Entradas", de: "Einträge", pt: "Entradas", it: "Voci" };

const SOUND_PREF_KEY = "rwp:sound-on";
const THEME_PREF_KEY = "rwp:wheel-theme";

const SimpleWheelIslandInner = ({ defaultParticipants, colors, wheelShape, hubTheme, locked, badge }: SimpleWheelIslandProps) => {
  const { t, language } = useLanguage();
  const { playTick, playFanfare } = useWheelSound();

  // Initial participants: prefer the URL-shared wheel if present, else defaults.
  // Done lazily so SSR (where window is undefined) gets the defaults and the
  // hash takes over only after hydration — no mismatch flash.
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
  // Colour of the winning slice and number of draws in this visit, for the ticket.
  const [winColor, setWinColor] = useState<string | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  const [history, setHistory] = useState<WinnerEntry[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [hashLoaded, setHashLoaded] = useState(false);
  // null = inherit colors from props (page-level default); otherwise the theme
  // key chosen by the user, persisted in localStorage so it survives reloads.
  const [themeOverride, setThemeOverride] = useState<string | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  // Hydrate from URL hash (#w=...) and localStorage on mount
  useEffect(() => {
    const fromHash: ShareableParticipant[] = readWheelFromHash();
    if (fromHash.length >= 2) {
      const mapped = fromHash.map(p => ({ pseudo: p.pseudo, weight: p.weight ?? 1 }));
      setParticipants(mapped);
      setHashLoaded(true);
    }
    setHistory(getWinnerHistory());
    try {
      const stored = localStorage.getItem(SOUND_PREF_KEY);
      if (stored !== null) setSoundOn(stored === "1");
      const themeKey = localStorage.getItem(THEME_PREF_KEY);
      if (themeKey && WHEEL_THEMES[themeKey]) setThemeOverride(themeKey);
    } catch { /* ignore */ }
  }, []);

  // A wheel partly off screen is brought into view before it spins.
  const handleDraw = useCallback(() => {
    if (isSpinning) return;
    setShowResult(false);
    const box = wheelRef.current?.getBoundingClientRect();
    const offScreen = !!box && (box.top < 0 || box.bottom > window.innerHeight + 40);
    if (offScreen) wheelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { setIsSpinning(true); setWinners([]); }, offScreen ? 300 : 0);
  }, [isSpinning]);

  const handleComplete = useCallback((w: string[], color?: string) => {
    setWinners(w);
    setWinColor(color);
    setDrawCount((n) => n + 1);
    setShowResult(true);
    setIsSpinning(false);
    setShowConfetti(true);
    if (soundOn) playFanfare();
    pushWinnerEntry(w);
    setHistory(getWinnerHistory());
    // Bump the global spin counter (Supabase). Buffered+throttled inside, so
    // no per-spin network call. Used to power the "X spins this week" social
    // proof on the homepage.
    recordSpin();
  }, [soundOn, playFanfare]);

  const handleRelaunch = useCallback(() => {
    setWinners([]);
    handleDraw();
  }, [handleDraw]);

  const handleRemoveAndRespin = useCallback(() => {
    if (winners.length === 0) return;
    const updated = participants.filter(p => !winners.includes(p.pseudo));
    if (updated.length < 2) return;
    setParticipants(updated);
    setWinners([]);
    setShowResult(false);
    setTimeout(() => setIsSpinning(true), 100);
  }, [winners, participants]);

  const handleReset = useCallback(() => {
    setParticipants([...defaultParticipants]);
    setWinners([]);
    setShowResult(false);
    setHashLoaded(false);
    // Strip the share hash so refresh doesn't re-load the shared wheel
    if (typeof window !== "undefined" && window.location.hash) {
      try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
    }
  }, [defaultParticipants]);

  const handleToggleSound = useCallback(() => {
    setSoundOn(prev => {
      const next = !prev;
      try { localStorage.setItem(SOUND_PREF_KEY, next ? "1" : "0"); } catch { /* */ }
      return next;
    });
  }, []);

  const handleShare = useCallback(async () => {
    const url = buildShareUrl(participants);
    if (!url) return;
    // Update the address bar so a refresh keeps the wheel
    if (typeof window !== "undefined") {
      try { window.history.replaceState(null, "", url); } catch { /* */ }
    }
    // Prefer Web Share on mobile, clipboard everywhere else
    const shared = await (async () => {
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title: document.title, url });
          return true;
        } catch { /* user cancelled or blocked — fall through */ }
      }
      return copyToClipboard(url);
    })();
    if (shared) {
      setShareNotice(t.shareWheelCopied);
      setTimeout(() => setShareNotice(null), 2400);
    }
  }, [participants, t.shareWheelCopied]);

  const handleClearHistory = useCallback(() => {
    clearWinnerHistory();
    setHistory([]);
  }, []);

  const handlePickTheme = useCallback((key: string) => {
    setThemeOverride(key);
    try { localStorage.setItem(THEME_PREF_KEY, key); } catch { /* */ }
  }, []);

  const activeParticipants = participants.length >= 2 ? participants : defaultParticipants;
  // User pick > page-level prop > built-in default in SpinningWheel
  const activeColors = themeOverride ? WHEEL_THEMES[themeOverride].colors : colors;

  const isDefaultList = participants.length === defaultParticipants.length && participants.every((p, i) => p.pseudo === defaultParticipants[i]?.pseudo);
  const launch = (
    <DrawButton
      onDraw={handleDraw}
      isSpinning={isSpinning}
      disabled={activeParticipants.length < 2}
      participantCount={activeParticipants.length}
      mode="simple"
    />
  );

  return (
    <div className="ws-bleed">
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      <div className="ws">
        {/* The wheel */}
        <section ref={wheelRef} className="ws-stage">
          {hashLoaded && winners.length === 0 && !isSpinning && (
            <div className="max-w-md text-xs text-center px-3 py-2 rounded-lg bg-primary/10 text-foreground border border-primary/20">
              {t.loadedFromLink}
            </div>
          )}
          <SpinningWheel
            participants={activeParticipants}
            isSpinning={isSpinning}
            onComplete={handleComplete}
            onSpin={handleDraw}
            onTick={soundOn ? () => playTick("click") : undefined}
            mode="simple"
            winnersCount={1}
            clickToSpinLabel={t.clickToSpin}
            clickToSpinSub={t.clickToSpinSub}
            colors={activeColors}
            wheelShape={wheelShape}
            hubTheme={hubTheme}
          />
          <div className="ws-launch-mobile">{!isSpinning && launch}</div>
          {showResult && winners.length > 0 && !isSpinning && (
            <WinnerResult
              overlay
              onClose={() => setShowResult(false)}
              winners={winners}
              onRelaunch={handleRelaunch}
              onRemoveWinnersAndRespin={handleRemoveAndRespin}
              canRemoveWinners={participants.length > 2}
              mode="simple"
              badge={badge}
              accent={winColor}
              drawNumber={drawCount}
            />
          )}
        </section>

        {/* The list, always in view, as tall as the wheel */}
        <aside className="ws-panel">
          <div className="ws-panel-head" role="tablist">
            {!locked && (
              <button type="button" role="tab" aria-selected={tab === "list"} onClick={() => setTab("list")} className={`panel-tab ${tab === "list" ? "is-active" : ""}`}>
                {ENTRIES_TAB[language] ?? EXTRA_UI[language]?.home?.tEntries ?? ENTRIES_TAB.en}
                <span className="panel-tab-count">{activeParticipants.length}</span>
              </button>
            )}
            <button type="button" role="tab" aria-selected={locked || tab === "history"} onClick={() => setTab("history")} className={`panel-tab ${locked || tab === "history" ? "is-active" : ""}`}>
              {t.indexResultsTab}
              {history.length > 0 && <span className="panel-tab-count">{history.length}</span>}
            </button>
          </div>

          <div className="ws-panel-body">
            {!locked && tab === "list" ? (
              <>
                <ParticipantInput fill mode="simple" participants={participants} onParticipantsChange={setParticipants} />
                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>{t.onePerLineHint}</span>
                  {!isDefaultList && (
                    <button type="button" onClick={handleReset} className="shrink-0 inline-flex items-center gap-1 underline underline-offset-2 hover:text-foreground">
                      <RotateCcw className="w-3 h-3" aria-hidden />
                      {t.resetToDefaults}
                    </button>
                  )}
                </div>
                {/* Colours of the wheel */}
                <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Theme">
                  {Object.entries(WHEEL_THEMES).map(([key, theme]) => {
                    const isActive = themeOverride === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handlePickTheme(key)}
                        title={theme.label}
                        aria-label={theme.label}
                        aria-pressed={isActive}
                        className={`shrink-0 w-6 h-6 rounded-full border-2 transition-all ${isActive ? "border-foreground scale-110" : "border-border hover:border-foreground/40"}`}
                        style={{ backgroundColor: theme.preview }}
                      />
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex-1 min-h-[12rem] overflow-y-auto">
                {history.length === 0 ? (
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

          <div className="ws-panel-foot">
            <div className="ws-launch-desk">{launch}</div>
            <div className="ws-tools">
              <button type="button" onClick={handleShare} className="ws-tool" title={t.shareWheelHint}>
                {shareNotice ? <Check aria-hidden /> : <Share2 aria-hidden />}
                <span>{shareNotice ?? t.shareWheel}</span>
              </button>
              <button type="button" onClick={handleToggleSound} className="ws-tool" aria-pressed={soundOn}>
                {soundOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
                <span>{soundOn ? t.soundOn : t.soundOff}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const SimpleWheelIsland = ({ defaultParticipants, colors, wheelShape, hubTheme, locked, badge, lang }: SimpleWheelIslandProps & { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <SimpleWheelIslandInner defaultParticipants={defaultParticipants} colors={colors} wheelShape={wheelShape} hubTheme={hubTheme} locked={locked} badge={badge} />
  </LanguageProvider>
);

export default SimpleWheelIsland;
