import { useState, useEffect, useRef, type ReactNode } from "react";
import { X, Volume2, VolumeX, Sparkles, Palette } from "lucide-react";
import { WHEEL_THEMES, themeLabel } from "@/components/WheelThemePicker";
import { useLanguage } from "@/contexts/LanguageContext";
import { useWheelSound, WIN_SOUNDS, SPIN_MUSIC } from "@/hooks/useWheelSound";
import { soundWords } from "@/i18n/soundWords";
import { lookTitles, lookWords } from "@/i18n/lookWords";

export interface CustomizeConfig {
  // During spin
  spinDuration: number;       // seconds: 3–15
  /** The visitor set the length: every spin keeps it (left out: the home shortens the spins of a series). */
  spinDurationSet?: boolean;
  spinSoundEnabled: boolean;
  spinSoundVolume: number;    // 0–100
  tickSound: string;          // sound style key
  /** Music while the wheel turns: one of SPIN_MUSIC (none, jingle, suspense). */
  spinMusic: string;
  // After spin
  resultSoundEnabled: boolean;
  resultSoundVolume: number;
  /** The winner's sound: one of WIN_SOUNDS (fanfare, chime, jingle, applause, drum). */
  winSound: string;
  launchConfetti: boolean;
  showRemoveButton: boolean;
  /** The browser's voice reads the winner's name (Web Speech API). */
  speakWinner: boolean;
  // Appearance
  theme: string;
  borderStyle: string;        // 'default' | 'white' | 'rainbow' | 'none' | 'gold'
  wheelShape: string;         // 'circle' | 'star6' | 'star8' | 'heart' | 'hexagon'
  hubTheme: string;           // 'default' | 'gold' | 'fire' | 'ice' | 'cosmic' | 'rose' | 'orange' | 'forest' | 'neon' | 'purple' | 'crimson' | 'teal' | 'amber'
}

export const DEFAULT_CONFIG: CustomizeConfig = {
  spinDuration: 7,
  spinSoundEnabled: true,
  spinSoundVolume: 70,
  tickSound: "click",
  spinMusic: "none",
  resultSoundEnabled: true,
  resultSoundVolume: 70,
  winSound: "fanfare",
  launchConfetti: true,
  showRemoveButton: true,
  speakWinner: false,
  // Design System v2 — "signature" is the new harmonized 12-color palette
  // anchored on brand Gold + Violet. "classic" (the old rainbow) is still
  // selectable from the theme picker if a user wants the legacy look.
  theme: "signature",
  borderStyle: "default",
  wheelShape: "circle",
  hubTheme: "default",
};

const STORAGE_KEY = "wheelConfig";

export function useCustomizeConfig(): [CustomizeConfig, (c: CustomizeConfig) => void] {
  const [config, setConfigState] = useState<CustomizeConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // Everything is kept, the look included: the Customize tile is how it is changed.
      if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_CONFIG;
  });

  const setConfig = (c: CustomizeConfig) => {
    setConfigState(c);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch {}
  };

  return [config, setConfig];
}

// The option to read the winner aloud, in every language of the site.
const SPEAK_WORDS: Record<string, [string, string]> = {
  en: ["Say the winner out loud", "The browser's voice reads the name, handy in a classroom or on a stream."],
  fr: ["Annoncer le gagnant à voix haute", "La voix du navigateur lit le nom, pratique en classe ou en direct."],
  es: ["Anunciar al ganador en voz alta", "La voz del navegador lee el nombre, útil en clase o en directo."],
  pt: ["Anunciar o vencedor em voz alta", "A voz do navegador lê o nome, útil em sala de aula ou em live."],
  de: ["Gewinner laut ansagen", "Die Stimme des Browsers liest den Namen vor, praktisch in der Klasse oder im Stream."],
  it: ["Annuncia il vincitore ad alta voce", "La voce del browser legge il nome, utile in classe o in diretta."],
  ja: ["当選者を読み上げる", "ブラウザの音声が名前を読み上げます。授業や配信に便利です。"],
  ko: ["당첨자 소리 내어 읽기", "브라우저 음성이 이름을 읽어 줍니다. 수업이나 방송에 좋아요."],
  zh: ["朗读中奖者", "由浏览器语音读出名字，适合课堂或直播。"],
  ru: ["Объявлять победителя вслух", "Голос браузера прочитает имя — удобно на уроке или в эфире."],
  uk: ["Оголошувати переможця вголос", "Голос браузера прочитає ім’я — зручно на уроці чи в ефірі."],
  pl: ["Ogłaszaj zwycięzcę na głos", "Głos przeglądarki odczyta imię, przydatne w klasie lub na streamie."],
  tr: ["Kazananı sesli söyle", "Tarayıcının sesi adı okur; sınıfta ya da yayında işe yarar."],
  nl: ["Winnaar hardop noemen", "De stem van de browser leest de naam voor, handig in de klas of op een stream."],
  id: ["Umumkan pemenang dengan suara", "Suara browser membacakan nama, praktis di kelas atau saat siaran."],
  vi: ["Đọc to tên người thắng", "Giọng của trình duyệt đọc tên, tiện khi dạy học hay livestream."],
  ar: ["إعلان الفائز بصوت عالٍ", "يقرأ صوت المتصفح الاسم، وهذا مفيد في الصف أو في البث."],
  th: ["ประกาศชื่อผู้ชนะออกเสียง", "เสียงของเบราว์เซอร์จะอ่านชื่อ เหมาะกับห้องเรียนหรือไลฟ์"],
  hi: ["विजेता का नाम ज़ोर से बोलें", "ब्राउज़र की आवाज़ नाम पढ़ती है, कक्षा या लाइव में काम की।"],
  sv: ["Säg vinnaren högt", "Webbläsarens röst läser namnet, praktiskt i klassrummet eller i en stream."],
  cs: ["Oznámit výherce nahlas", "Hlas prohlížeče přečte jméno, hodí se ve třídě nebo při streamu."],
  ro: ["Anunță câștigătorul cu voce tare", "Vocea browserului citește numele, util la clasă sau în direct."],
};

type Tab = "spin" | "after" | "appearance";

interface Props {
  config: CustomizeConfig;
  onChange: (c: CustomizeConfig) => void;
  onClose: () => void;
  /** Rows the page adds at the top of the Appearance tab (the wheel's picture on the home page). */
  extra?: ReactNode;
  /**
   * In the place of the tool's panel (on a phone, a sheet over the bottom of the screen)
   * rather than a window over the page: the wheel stays in sight, and wears each choice as
   * it is made (styles/home-stage.css, .cz).
   */
  docked?: boolean;
  /** The colours the first theme stands for on a page that has its own (the percentage wheel). */
  ownColors?: string[];
}

function Slider({ label, value, min, max, step = 1, onChange, left, right, shown }: {
  label: string; value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; left?: string; right?: string;
  /** What is written beside the label. Left out: the value, then the word of the right end, as the window has always written it. */
  shown?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className="text-xs text-muted-foreground tabular-nums">{shown ?? `${value}${right ?? ""}`}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
      {(left || right) && (
        <div className="cz-ends flex justify-between text-[10px] text-muted-foreground/60">
          <span>{left ?? min}</span>
          <span>{right ?? max}</span>
        </div>
      )}
    </div>
  );
}

function Toggle({ label, desc, checked, onChange }: {
  label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <div className="relative mt-0.5 flex-shrink-0">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="sr-only" />
        <div className={`w-9 h-5 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`} />
        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`} />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground leading-tight">{label}</p>
        {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
      </div>
    </label>
  );
}

export function CustomizePanel({ config, onChange, onClose, extra, docked = false, ownColors }: Props) {
  const [tab, setTab] = useState<Tab>("appearance");
  const { t, language } = useLanguage();
  const { playTick, playWin, startMusic } = useWheelSound();
  // A few seconds of the music chosen, as a preview (one at a time).
  const previewStop = useRef<(() => void) | null>(null);
  useEffect(() => () => previewStop.current?.(), []);
  const sw = soundWords(language);
  const lw = lookWords(language);
  const titles = lookTitles(language);
  const [speakLabel, speakDesc] = SPEAK_WORDS[language] ?? SPEAK_WORDS.en;
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  const set = <K extends keyof CustomizeConfig>(key: K, value: CustomizeConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "appearance", label: t.customizeTabAppearance, icon: <Palette className="w-3.5 h-3.5" /> },
    { id: "spin",       label: t.customizeTabDuringSpin, icon: <Volume2 className="w-3.5 h-3.5" /> },
    { id: "after",      label: t.customizeTabAfterSpin,  icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  // (docked, the panel is narrow: as many to a row as their words allow, none under 12 px)
  const three = docked ? "cz-swatches" : "grid-cols-3";
  const five = docked ? "cz-swatches" : "grid-cols-5";
  const four = docked ? "cz-swatches" : "grid-cols-4";
  const words = (columns: string) => (docked ? "cz-words" : columns);
  const small = (size: string) => (docked ? "text-xs" : size);
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (docked) firstRef.current?.focus({ preventScroll: true }); }, [docked]);

  const sheet = (
      <div role="dialog" aria-modal={docked ? undefined : true} aria-labelledby="customize-title" className={docked ? "cz" : "relative z-10 w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"}>
        {/* Header */}
        <div className={docked ? "cz-head" : "flex items-center justify-between px-5 py-4 border-b border-border"}>
          <h2 id="customize-title" className={docked ? "cz-title" : "font-bold text-lg text-foreground"}>{t.customizeTitle}</h2>
          <button
            ref={firstRef}
            type="button"
            aria-label={t.winnerModalClose}
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className={docked ? "cz-tabs" : "flex border-b border-border"}>
          {tabs.map(t => (
            <button
              key={t.id}
              type="button"
              aria-pressed={docked ? tab === t.id : undefined}
              onClick={() => setTab(t.id)}
              className={docked ? undefined : `flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                tab === t.id
                  ? "text-primary border-b-2 border-primary -mb-px bg-primary/5"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {!docked && t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={docked ? "cz-body p-4 space-y-5" : "p-5 space-y-5 max-h-[60vh] overflow-y-auto"}>

          {/* ── Appearance ── */}
          {tab === "appearance" && (
            <div className="space-y-5">
              {!docked && extra}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{t.customizeColorTheme}</p>
                <div className={`grid ${three} gap-2`}>
                  {Object.entries(WHEEL_THEMES).map(([key, theme]) => {
                    const selected = config.theme === key;
                    // Mini conic gradient preview
                    const colors = (key === DEFAULT_CONFIG.theme && ownColors) || theme.colors;
                    const stops = colors.map((c, i) =>
                      `${c} ${(i / colors.length * 100).toFixed(1)}% ${((i + 1) / colors.length * 100).toFixed(1)}%`
                    ).join(", ");
                    return (
                      <button
                        key={key}
                        onClick={() => set("theme", key)}
                        className={`p-2 rounded-xl border-2 transition-all text-center ${
                          selected
                            ? "border-primary shadow-md bg-primary/5"
                            : "border-transparent hover:border-border bg-muted/40"
                        }`}
                      >
                        <div
                          className="w-10 h-10 mx-auto rounded-full mb-1.5"
                          style={{ background: `conic-gradient(${stops})` }}
                        />
                        <span className={`${small("text-[11px]")} font-medium ${selected ? "text-primary" : "text-muted-foreground"}`}>
                          {themeLabel(key, language)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {docked && extra}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{t.customizeBorder}</p>
                <div className={`grid ${five} gap-2`}>
                  {[
                    { key: "default", label: lw.borders.default, color: "hsl(45,93%,58%)" },
                    { key: "white",   label: lw.borders.white,   color: "#ffffff" },
                    { key: "gold",    label: lw.borders.gold,    color: "#FFD700" },
                    { key: "rainbow", label: lw.borders.rainbow,       color: "linear-gradient(135deg,#f00,#ff0,#0f0,#00f,#f0f)" },
                    { key: "none",    label: lw.borders.none,    color: "transparent" },
                  ].map(b => (
                    <button
                      key={b.key}
                      onClick={() => set("borderStyle", b.key)}
                      className={`p-2 rounded-xl border-2 transition-all text-center ${
                        config.borderStyle === b.key
                          ? "border-primary shadow-md bg-primary/5"
                          : "border-transparent hover:border-border bg-muted/40"
                      }`}
                    >
                      <div className="w-8 h-8 mx-auto rounded-full mb-1 border border-muted" style={{ background: b.color }} />
                      <span className={`${small("text-[10px]")} font-medium ${config.borderStyle === b.key ? "text-primary" : "text-muted-foreground"}`}>{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wheel shape */}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{titles.shape}</p>
                <div className={`grid ${five} gap-2`}>
                  {[
                    { key: "circle",  label: lw.shapes.circle,   svg: <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2"/> },
                    { key: "star6",   label: lw.shapes.star6, svg: <polygon points="16,4 19,12 28,12 21,18 24,27 16,22 8,27 11,18 4,12 13,12" fill="none" stroke="currentColor" strokeWidth="2"/> },
                    { key: "star8",   label: lw.shapes.star8, svg: <path d="M16,4 L18,11 L24,7 L21,13 L28,16 L21,19 L24,25 L18,21 L16,28 L14,21 L8,25 L11,19 L4,16 L11,13 L8,7 L14,11 Z" fill="none" stroke="currentColor" strokeWidth="1.5"/> },
                    { key: "heart",   label: lw.shapes.heart,     svg: <path d="M16,26 C16,26 5,18 5,11 C5,7.5 8,5 11.5,5 C13.5,5 15,6 16,7.5 C17,6 18.5,5 20.5,5 C24,5 27,7.5 27,11 C27,18 16,26 16,26Z" fill="none" stroke="currentColor" strokeWidth="2"/> },
                    { key: "hexagon", label: lw.shapes.hexagon, svg: <polygon points="16,4 26,10 26,22 16,28 6,22 6,10" fill="none" stroke="currentColor" strokeWidth="2"/> },
                  ].map(s => (
                    <button
                      key={s.key}
                      onClick={() => set("wheelShape", s.key)}
                      className={`p-2 rounded-xl border-2 transition-all text-center ${
                        config.wheelShape === s.key
                          ? "border-primary shadow-md bg-primary/5 text-primary"
                          : "border-transparent hover:border-border bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      <svg viewBox="0 0 32 32" className="w-8 h-8 mx-auto mb-1">{s.svg}</svg>
                      <span className={`${small("text-[10px]")} font-medium`}>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Hub theme */}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{titles.hub}</p>
                <div className={`grid ${four} gap-2`}>
                  {[
                    { key: "default", label: lw.hubs.default,   color: "#3b82f6" },
                    { key: "gold",    label: lw.hubs.gold,       color: "#ffd700" },
                    { key: "fire",    label: lw.hubs.fire,      color: "#ff4500" },
                    { key: "ice",     label: lw.hubs.ice,    color: "#00c8ff" },
                    { key: "cosmic",  label: lw.hubs.cosmic,   color: "#c77dff" },
                    { key: "rose",    label: lw.hubs.rose,     color: "#ff85c1" },
                    { key: "neon",    label: lw.hubs.neon,     color: "#0af5ff" },
                    { key: "forest",  label: lw.hubs.forest,    color: "#52b788" },
                    { key: "purple",  label: lw.hubs.purple,   color: "#9d4edd" },
                    { key: "crimson", label: lw.hubs.crimson, color: "#e53e3e" },
                    { key: "teal",    label: lw.hubs.teal,     color: "#14b8a6" },
                    { key: "amber",   label: lw.hubs.amber,    color: "#f59e0b" },
                    { key: "orange",  label: lw.hubs.orange,   color: "#ff9e0d" },
                  ].map(h => (
                    <button
                      key={h.key}
                      onClick={() => set("hubTheme", h.key)}
                      className={`p-2 rounded-xl border-2 transition-all text-center ${
                        config.hubTheme === h.key
                          ? "border-primary shadow-md bg-primary/5"
                          : "border-transparent hover:border-border bg-muted/40"
                      }`}
                    >
                      <div className="w-7 h-7 mx-auto rounded-full mb-1 border-2 border-black/20" style={{ background: `radial-gradient(circle at 35% 35%, ${h.color}cc, #000)` }} />
                      <span className={`${small("text-[9px]")} font-medium ${config.hubTheme === h.key ? "text-primary" : "text-muted-foreground"}`}>{h.label}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ── During Spin ── */}
          {tab === "spin" && (
            <div className="space-y-5">
              <Toggle
                label={t.customizeTickSound}
                desc={t.customizeTickSoundDesc}
                checked={config.spinSoundEnabled}
                onChange={v => set("spinSoundEnabled", v)}
              />
              {config.spinSoundEnabled && (
                <Slider
                  label={t.customizeTickVolume}
                  value={config.spinSoundVolume}
                  min={0} max={100}
                  onChange={v => set("spinSoundVolume", v)}
                  shown={docked ? String(config.spinSoundVolume) : undefined}
                  left={t.customizeSilent} right={t.customizeLoud}
                />
              )}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{t.customizeTickStyle}</p>
                <div className={`grid ${words("grid-cols-4")} gap-2`}>
                  {(["click", "tick", "wood", "ping", "casino", "deep", "soft", "spring"] as const).map(key => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={config.tickSound === key}
                      onClick={() => {
                        set("tickSound", key);
                        // Five ticks, as a wheel slowing down, at the chosen volume
                        [0, 110, 210, 300, 380].forEach(delay => setTimeout(() => playTick(key, config.spinSoundVolume / 100), delay));
                      }}
                      className={`px-1 py-2 rounded-xl border-2 transition-all text-center ${
                        config.tickSound === key
                          ? "border-primary shadow-md bg-primary/5"
                          : "border-transparent hover:border-border bg-muted/40"
                      }`}
                    >
                      <span className={`text-xs font-medium ${config.tickSound === key ? "text-primary" : "text-muted-foreground"}`}>
                        {sw.ticks[key]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{sw.musicStyle}</p>
                <div className={`grid ${words("grid-cols-3")} gap-2`}>
                  {SPIN_MUSIC.map(key => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={(config.spinMusic || "none") === key}
                      onClick={() => {
                        set("spinMusic", key);
                        previewStop.current?.();
                        previewStop.current = null;
                        if (key !== "none") {
                          const stop = startMusic(key, config.spinSoundVolume / 100);
                          previewStop.current = stop;
                          window.setTimeout(() => { stop(); if (previewStop.current === stop) previewStop.current = null; }, 3200);
                        }
                      }}
                      className={`px-1 py-2 rounded-xl border-2 transition-all text-center ${
                        (config.spinMusic || "none") === key
                          ? "border-primary shadow-md bg-primary/5"
                          : "border-transparent hover:border-border bg-muted/40"
                      }`}
                    >
                      <span className={`text-xs font-medium ${(config.spinMusic || "none") === key ? "text-primary" : "text-muted-foreground"}`}>
                        {sw.music[key]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <Slider
                label={t.customizeSpinDuration}
                value={config.spinDuration}
                // (beside the wheel, on the home tool: from 1 to 60 s, and the value said with its unit)
                min={docked ? 1 : 3} max={docked ? 60 : 30}
                onChange={v => onChange({ ...config, spinDuration: v, spinDurationSet: true })}
                left={docked ? "1\u00a0s" : "3s"} right={docked ? "60\u00a0s" : "30s"}
                shown={docked ? `${config.spinDuration}\u00a0s` : undefined}
              />
            </div>
          )}

          {/* ── After Spin ── */}
          {tab === "after" && (
            <div className="space-y-5">
              <Toggle
                label={t.customizeVictorySound}
                desc={t.customizeVictorySoundDesc}
                checked={config.resultSoundEnabled}
                onChange={v => set("resultSoundEnabled", v)}
              />
              {config.resultSoundEnabled && (
                <div>
                  <p className="text-sm font-medium text-foreground mb-3">{sw.winStyle}</p>
                  <div className={`grid ${words("grid-cols-3")} gap-2`}>
                    {WIN_SOUNDS.map(key => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={(config.winSound || "fanfare") === key}
                        onClick={() => { set("winSound", key); playWin(key, config.resultSoundVolume / 100); }}
                        className={`px-1 py-2 rounded-xl border-2 transition-all text-center ${
                          (config.winSound || "fanfare") === key
                            ? "border-primary shadow-md bg-primary/5"
                            : "border-transparent hover:border-border bg-muted/40"
                        }`}
                      >
                        <span className={`text-xs font-medium ${(config.winSound || "fanfare") === key ? "text-primary" : "text-muted-foreground"}`}>
                          {sw.wins[key]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {config.resultSoundEnabled && (
                <Slider
                  label={t.customizeVictoryVolume}
                  value={config.resultSoundVolume}
                  min={0} max={100}
                  onChange={v => set("resultSoundVolume", v)}
                  shown={docked ? String(config.resultSoundVolume) : undefined}
                  left={t.customizeSilent} right={t.customizeLoud}
                />
              )}
              <Toggle
                label={t.customizeConfetti}
                desc={t.customizeConfettiDesc}
                checked={config.launchConfetti}
                onChange={v => set("launchConfetti", v)}
              />
              <Toggle
                label={t.customizeShowRemove}
                desc={t.customizeShowRemoveDesc}
                checked={config.showRemoveButton}
                onChange={v => set("showRemoveButton", v)}
              />
              {canSpeak && (
                <Toggle
                  label={speakLabel}
                  desc={speakDesc}
                  checked={config.speakWinner}
                  onChange={v => set("speakWinner", v)}
                />
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className={docked ? "cz-foot" : "px-5 py-3 border-t border-border bg-muted/20 flex justify-between items-center"}>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_CONFIG)}
            className={docked ? "cz-reset" : "text-xs text-muted-foreground hover:text-foreground transition-colors"}
          >
            {t.customizeReset}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={docked ? "cz-done" : "px-4 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"}
          >
            {t.customizeDone}
          </button>
        </div>
      </div>
  );

  if (docked) return sheet;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      {sheet}
    </div>
  );
}
