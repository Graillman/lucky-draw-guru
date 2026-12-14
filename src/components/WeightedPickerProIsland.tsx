/* WeightedPickerProIsland.tsx — the percentage wheel
 * (/tirage-au-sort-pondere, /weighted-random-picker and four more languages).
 *
 * The visitor writes slices and gives each one a chance (a percentage, or a
 * weight); the wheel draws one or several winners with those chances.
 *
 *  - The draw is made by lib/weightedDraw.ts (drawWinners), never by the
 *    wheel: the wheel is told which slice to stop on. The chances are
 *    therefore the same whether the wheel shows them or not.
 *  - "Show the odds", the switch under the wheel, turns on together: slices
 *    sized by chance, "%" on the slices, and the Wheel / Pie / Simulator
 *    views. Off, the slices look alike and a caption beside the switch says
 *    "weighted wheel: odds hidden" whenever the chances differ.
 *    What a new visitor gets is ONE constant: ODDS_SHOWN_BY_DEFAULT, in
 *    lib/weightedDraw.ts. The visitor's own choice (kept on the device) and
 *    the state carried by a share link always win over it.
 *  - The panel: the list (a colour, a name, a chance, a cross per slice, then
 *    "Add a slice"), the total, the list's tools, the options; then the launch
 *    button and the action tiles.
 *  - The board, left of the wheel on a computer (the column that mirrors the
 *    panel): before the first spin, how the tool works in three steps and the
 *    one-tap examples; from the first spin on, the results, newest first, with
 *    Copy, CSV and Clear. Under 1024 px there is no left column: the examples
 *    stay in the panel and the results come after it.
 *  - From November to Christmas (isSantaSeason, read after the first paint):
 *    a Christmas raffle leads the examples, and one line at the foot of the
 *    board (under the examples on a phone) opens the Secret Santa of the
 *    language.
 *  - Kept on the device: the list (rwp:weighted-pro:v1) and the visitor's
 *    choices (rwp:weighted:ui). A link carries the list, the unit, the number
 *    of winners and the state of the switch.
 */
import { useState, useMemo, useCallback, useRef, useEffect, useId, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { isSantaSeason, santaLink } from '@/i18n/nav';
import { Plus, Minus, X, Share2, Download, Upload, ClipboardList, ChevronDown, ChevronRight, Palette, Volume2, VolumeX, RotateCcw, Check, Shuffle, Trash2, Lock, Copy } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { SpinningWheel, DEFAULT_COLORS, sliceColor } from '@/components/SpinningWheel';
import DrawButton from '@/components/DrawButton';
import WinnerResult, { parseCssColor, writeClipboard } from '@/components/WinnerResult';
import { ConfettiEffect } from '@/components/ConfettiEffect';
import { ActBar, FullscreenAct, actWords } from '@/components/WheelActions';
import { ToolChip } from '@/components/ToolIcon';
import { IMPORT_ACCEPT } from '@/components/ImportListButton';
import { useCustomizeConfig, CustomizePanel, DEFAULT_CONFIG } from '@/components/CustomizePanel';
import { WHEEL_THEMES } from '@/components/WheelThemePicker';
import ShareDialog from '@/components/share/ShareDialog';
import { useWheelVideo } from '@/components/share/VideoAct';
import { useHeaderImport } from '@/hooks/useHeaderImport';
import { useWheelSound } from '@/hooks/useWheelSound';
import { useSpinShortcut } from '@/hooks/useSpinShortcut';
import { readListFile } from '@/lib/importList';
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress, settingOf } from '@/lib/shareLinks';
import { speakName } from '@/lib/speak';
import { cryptoShuffle } from '@/lib/cryptoRandom';
import { fairWords } from '@/i18n/fairWords';
import { shareWords } from '@/i18n/share';
import { WEIGHTED_WORDS, weightedWords, isWLang, type WLang, type WeightedWords, type ExampleList } from '@/i18n/weightedWords';
import { ODDS_SHOWN_BY_DEFAULT, adjustTo100, chances, decodeShared, drawWinners, encodeShared, equalShares, parseList, simulate, sumsTo100, type SimResult } from '@/lib/weightedDraw';
import '@/styles/weighted.css';

// ───── Types and constants ──────────────────────────────────────────────────
interface Item {
  id: string;
  name: string;
  /** The number typed: a percentage or a weight, by the unit chosen. */
  weight: number;
}
interface Snapshot { items: Item[]; winnersCount: number; pctMode: boolean }
type View = 'wheel' | 'pie' | 'sim';
/** One draw, as the board lists it. */
interface Result {
  /** Number of the draw (the one its ticket printed). */
  n: number;
  names: string[];
  /** The chance the winning slice had; none when several winners were drawn together. */
  chance: number | null;
  /** The paint of the winning slice. */
  color?: string;
  /** When the wheel stopped (ms). */
  at: number;
}

const MAX_ENTRIES = 100;
const MAX_WEIGHT = 9999;
/** The board keeps the last draws of the visit; older ones leave the list. */
const MAX_RESULTS = 500;
const SIM_RUNS = 10000;
const LIST_KEY = 'rwp:weighted-pro:v1';
const UI_KEY = 'rwp:weighted:ui';
const SOUND_KEY = 'rwp:sound-on';
/** How long "Undo" stays after a list was cleared, a slice removed… (NN/g: undo beats a confirm window). */
const UNDO_MS = 7000;
const HINT_MS = 9000;

// Field separator of the CSV export: Excel in French, German, Spanish,
// Italian and Portuguese reads ";" (the comma is their decimal mark).
const CSV_SEMICOLON: ReadonlySet<WLang> = new Set<WLang>(['fr', 'de', 'es', 'it', 'pt']);

// ───── Helpers ──────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);

/** What a CSV file of this tool is written with (the list, the results): the
 *  separator and the decimal mark the language's spreadsheet reads, cells, and
 *  the download itself. */
function csvKit(lang: WLang) {
  const sep = CSV_SEMICOLON.has(lang) ? ';' : ',';
  const num = (n: string) => (sep === ';' ? n.replace('.', ',') : n);
  const cell = (s: string, quote = false) => (quote || s.includes(sep) || /["\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  // A name starting like a formula would be run by the spreadsheet: shown as text.
  const text = (s: string) => cell(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s, true);
  /** Saves the rows as `<file>-<date and time>.csv`: UTF-8 with a BOM (Excel reads accents right). */
  const save = (rows: string[], file: string, ts: string) => {
    const blob = new Blob(['\uFEFF' + rows.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file}-${ts.replace(/[:.]/g, '-').slice(0, 19)}.csv`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoked once the download has started (at once, some browsers cancel it).
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  return { sep, num, cell, text, save };
}

function clampWeight(w: number, pct: boolean): number {
  if (!Number.isFinite(w) || w <= 0) return 1;
  return Math.min(pct ? 100 : MAX_WEIGHT, Math.max(0.01, Math.round(w * 100) / 100));
}

/** The items of an example. `fixed`: the same ids on the server and in the browser (the first render). */
const exampleItems = (ex: ExampleList, fixed = false): Item[] =>
  ex.map(([name, weight], i) => ({ id: fixed ? `ex${i}` : uid(), name, weight }));

const sameAs = (list: Item[], ex: ExampleList) =>
  list.length === ex.length && list.every((it, i) => it.name === ex[i][0] && it.weight === ex[i][1]);

// The example of the page before percentages were the default.
const OLD_EXAMPLE: ExampleList = [['Alice', 30], ['Bob', 20], ['Carol', 20], ['David', 10]];
const ALL_WORDS = Object.values(WEIGHTED_WORDS);

/** One of the examples (of any language: the saved list is shared by the six pages), never edited. */
const isExample = (list: Item[]) =>
  sameAs(list, OLD_EXAMPLE) || ALL_WORDS.some((w) => sameAs(list, w.prizes) || sameAs(list, w.names) || sameAs(list, w.yesNo) || sameAs(list, w.xmas));

/** The two rows an emptied list starts again from. */
const isBlank = (list: Item[]) =>
  list.length === 2 && list[0].weight === list[1].weight
  && ALL_WORDS.some((w) => list[0].name === w.entry(1) && list[1].name === w.entry(2));

/** Nothing of the visitor's own yet: an example, or the two rows of an emptied list. */
const isStarter = (list: Item[]) => isExample(list) || isBlank(list);

/** Dark ink or white on a paint, whichever reads better. */
function inkOn(color: string): string {
  const rgb = parseCssColor(color);
  if (!rgb) return '#ffffff';
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#1d1b22' : '#ffffff';
}

/** "Sort": three lines, the longest first (the biggest chance on top). Drawn like the other icons of the page. */
const SortIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
    <path d="M4 6h16M4 12h11M4 18h6" />
  </svg>
);

// ───── Pie chart canvas ─────────────────────────────────────────────────────
function PieChartCanvas({ slices, label, pctSign, locale }: { slices: { name: string; share: number; color: string }[]; label: string; pctSign: string; locale: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // Drawn at 560 px; on screen it takes the size of the wheel it stands for.
    const size = 560;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2;
    const r = size / 2 - 6;
    let angle = -Math.PI / 2;
    const face = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

    slices.forEach((s) => {
      const sweep = s.share * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inside the slice: its name and its chance when it is wide enough for
      // both, its chance alone when it is thin (the list names every slice).
      if (s.share > 0.028) {
        const mid = angle + sweep / 2;
        const wide = s.share > 0.085;
        const at = wide ? 0.66 : 0.8;
        const lx = cx + Math.cos(mid) * r * at;
        const ly = cy + Math.sin(mid) * r * at;
        ctx.fillStyle = inkOn(s.color);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (wide) {
          ctx.font = `700 19px ${face}`;
          const name = s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name;
          ctx.fillText(name, lx, ly - 11);
        }
        ctx.font = `600 ${wide ? 16 : 14}px ${face}`;
        const pct = (s.share * 100).toLocaleString(locale, { maximumFractionDigits: 1 });
        ctx.fillText(`${pct}${pctSign}`, lx, wide ? ly + 12 : ly);
      }
      angle += sweep;
    });

    // The hub, cream like the wheel's
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.strokeStyle = '#24212b';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [slices, pctSign, locale]);

  return <canvas ref={canvasRef} className="wp-pie" role="img" aria-label={label} />;
}

// ───── A chance: a number box ───────────────────────────────────────────────
// A field that takes typing: a percentage is a precise number, typed faster
// than it is stepped to (NN/g, input steppers: steppers suit values changed by
// one or two units). The arrow keys still move it by 1.

/** Number box that keeps what is being typed (including "0," or "12.") and only reports valid positive numbers. Accepts a decimal comma. */
function NumField({ value, onCommit, ariaLabel, locale, max, disabled = false, suffix, result, resultTitle, onEnter, row }: {
  value: number; onCommit: (n: number) => void; ariaLabel: string; locale: string; max: number; disabled?: boolean;
  /** The unit, after the number ("%"). */
  suffix?: string;
  /** With weights, in the unit's place: the chance this weight gives ("37.5%"), and what that number is. */
  result?: string; resultTitle?: string;
  onEnter?: () => void; row?: string;
}) {
  const resultId = useId();
  const show = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2, useGrouping: false });
  const [text, setText] = useState(show(value));
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setText(show(value)); }, [value, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const step = (d: number) => {
    const n = Math.min(max, Math.round((value + d) * 100) / 100);
    if (n < 0.01 || n === value) return;
    setText(show(n));
    onCommit(n);
  };
  return (
    <span className={`wp-num${suffix ? ' has-suffix' : ''}${result ? ' has-result' : ''}`}>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={text}
        data-chance={row}
        onFocus={(e) => { focused.current = true; e.target.select(); }}
        // what was typed is checked when the field is left, not at each key (an invalid entry goes back to the last value)
        onBlur={() => { focused.current = false; setText(show(value)); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); step(1); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); step(-1); }
        }}
        onChange={(e) => {
          const raw = e.target.value.replace(',', '.').trim();
          if (!/^\d{0,4}\.?\d{0,2}$/.test(raw)) return;
          setText(e.target.value);
          const n = parseFloat(raw);
          if (Number.isFinite(n) && n > 0) onCommit(n);
        }}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={result ? resultId : undefined}
      />
      {suffix && <span className="wp-num-suffix" aria-hidden="true">{suffix}</span>}
      {result && <span className="wp-num-result" id={resultId} title={resultTitle}><span className="sr-only">{resultTitle}: </span>{result}</span>}
    </span>
  );
}

// ───── Import / export: one small menu in the head of the list ──────────────
function IoMenu({ L, disabled, onPaste, onFile, onCsv }: {
  L: WeightedWords; disabled: boolean; onPaste: () => void; onFile: (file: File) => void; onCsv: () => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => { if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', outside);
    // the first choice takes the focus: arrows then move through the menu
    boxRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const close = (refocus = true) => { setOpen(false); if (refocus) btnRef.current?.focus(); };
  const onKeys = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(boxRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(at + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(at - 1 + items.length) % items.length]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className="wp-io" ref={boxRef}>
      <button
        ref={btnRef}
        type="button"
        className="wp-io-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={L.ioAria}
        onClick={() => setOpen((o) => !o)}
      >
        {/* (its short name in a narrow panel) */}
        <span className="is-long">{L.ioLabel}</span>
        <span className="is-short">{L.ioImport}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <input
        ref={fileRef}
        type="file"
        accept={IMPORT_ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
      {open && (
        <div id={menuId} role="menu" aria-label={L.ioAria} className="wp-menu" onKeyDown={onKeys}>
          <p className="wp-menu-head" role="presentation">{L.ioImport}</p>
          <button type="button" role="menuitem" disabled={disabled} onClick={() => { close(false); onPaste(); }}>
            <ClipboardList aria-hidden="true" />
            <span><b>{L.ioPaste}</b><small>{L.ioPasteHint}</small></span>
          </button>
          <button type="button" role="menuitem" disabled={disabled} onClick={() => { close(); fileRef.current?.click(); }}>
            <Upload aria-hidden="true" />
            <span><b>{L.ioFile}</b><small>{L.ioFileHint}</small></span>
          </button>
          <p className="wp-menu-head" role="presentation">{L.ioExport}</p>
          <button type="button" role="menuitem" onClick={() => { close(); onCsv(); }}>
            <Download aria-hidden="true" />
            <span><b>{L.ioCsv}</b><small>{L.ioCsvHint}</small></span>
          </button>
        </div>
      )}
    </div>
  );
}

// ───── The window where a list is pasted ────────────────────────────────────
// A native <dialog>, dressed like the share window: the focus stays inside,
// Escape closes it, and on a phone it rises from the bottom of the screen.
function PasteDialog({ L, onClose, onReplace }: { L: WeightedWords; onClose: () => void; onReplace: (text: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const count = useMemo(() => parseList(text, MAX_ENTRIES).length, [text]);
  const close = () => { const d = ref.current; if (d?.open) d.close(); else onClose(); };
  return (
    <dialog ref={ref} className="share-dlg wp-paste" aria-labelledby="wp-paste-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="share-dlg-body">
        <div className="share-dlg-head">
          <h2 id="wp-paste-title">{L.pasteTitle}</h2>
          <button type="button" className="share-dlg-x" onClick={close} aria-label={L.hintClose} title={L.hintClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <p className="wp-paste-help" id="wp-paste-help">
          {L.pasteHelp}{' '}
          {L.pasteFormats.map((f, i) => <span key={f}>{i > 0 && ' '}<code>{f}</code></span>)}
        </p>
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={L.pasteSample}
          rows={8}
          spellCheck={false}
          aria-label={L.pasteArea}
          aria-describedby="wp-paste-help"
        />
        <div className="wp-paste-actions">
          <button type="button" className="wp-btn" onClick={close}>{L.cancel}</button>
          <button type="button" className="wp-btn is-solid" disabled={count === 0} onClick={() => { onReplace(text); close(); }}>
            {L.pasteReplace(count)}
          </button>
        </div>
      </div>
    </dialog>
  );
}

// ───── Main component ──────────────────────────────────────────────────────
const WeightedPickerProInner = ({ lang }: { lang?: WLang }) => {
  const ctx = useLanguage();
  const wlang: WLang = lang ?? (isWLang(ctx.language) ? ctx.language : 'en');
  const t = ctx.t;
  const L = weightedWords(wlang);
  const locale = L.locale;
  const act = actWords(wlang);
  const fmt = useCallback((n: number, digits = 1) => n.toLocaleString(locale, { maximumFractionDigits: digits }), [locale]);
  /** A chance (0 to 1) as the language writes a percentage; small ones keep two decimals. */
  const fmtPct = useCallback((p: number) => `${fmt(p * 100, p > 0 && p < 0.01 ? 2 : 1)}${L.pct}`, [fmt, L.pct]);

  // ── The list ──
  const [items, setItems] = useState<Item[]>(() => exampleItems(L.prizes, true));
  // The number beside each slice is a percentage (the default) or a weight.
  const [pctMode, setPctMode] = useState(true);
  const [winnersCount, setWinnersCount] = useState(1);
  // ── What the wheel shows ──
  const [oddsShown, setOddsShown] = useState(ODDS_SHOWN_BY_DEFAULT);
  const [view, setView] = useState<View>('wheel');
  const [moreOpen, setMoreOpen] = useState(false);
  // ── The draw ──
  const [isSpinning, setIsSpinning] = useState(false);
  const [landOn, setLandOn] = useState<number | undefined>(undefined);
  const [winners, setWinners] = useState<string[]>([]);
  // The chance the winning slice had (printed on its ticket while the odds are shown).
  const [ticketChance, setTicketChance] = useState<number | null>(null);
  // Winners of the last draw: they stay marked in the CSV after the ticket is closed.
  const [lastWinners, setLastWinners] = useState<string[]>([]);
  const [winColor, setWinColor] = useState<string | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  // ── The board ──
  // The draws of this visit, newest first; from the first one on, the board is the results' (it stays so once emptied).
  const [results, setResults] = useState<Result[]>([]);
  const [boardResults, setBoardResults] = useState(false);
  // The results just cleared, while the board offers the way back.
  const [resultsUndo, setResultsUndo] = useState<{ rows: Result[]; count: number; last: string[] } | null>(null);
  const [resultsCopied, setResultsCopied] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [wheelKey, setWheelKey] = useState(0);
  // ── Windows, messages ──
  const [shareOpen, setShareOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [sharedMissing, setSharedMissing] = useState(false);
  const [undo, setUndo] = useState<{ label: string; before: Snapshot | null } | null>(null);
  const [hint, setHint] = useState<'off' | 'wait' | 'on'>('off');
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [focusRow, setFocusRow] = useState<string | null>(null);

  const stageRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const switchRef = useRef<HTMLLabelElement>(null);
  const launchMobileRef = useRef<HTMLDivElement>(null);
  const launchDeskRef = useRef<HTMLDivElement>(null);
  const hintedRef = useRef(false);
  // The visitor's own choice for the switch (none until they move it): the only thing kept on the device for it.
  const oddsChoice = useRef<boolean | undefined>(undefined);
  const hasSpunRef = useRef(false);
  const undoTimer = useRef<number>();
  const hintTimer = useRef<number>();
  const resultsUndoTimer = useRef<number>();
  const copiedTimer = useRef<number>();
  const pendingRef = useRef<{ names: string[]; chance: number } | null>(null);
  // The values of a list before it was rewritten as percentages: going back to weights gives them back.
  const unitMemo = useRef<{ ids: string[]; weights: number[]; converted: number[] } | null>(null);
  const tabsId = useId();

  // The look and the sounds chosen in "Settings" (one choice for every wheel
  // of the site). Read after the first render, which must match the server's.
  const [savedConfig, setSavedConfig] = useCustomizeConfig();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const config = mounted ? savedConfig : DEFAULT_CONFIG;
  const palette = WHEEL_THEMES[config.theme]?.colors ?? DEFAULT_COLORS;
  const { playTick, playWin, startMusic } = useWheelSound();
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => {
    try { const v = localStorage.getItem(SOUND_KEY); if (v !== null) setSoundOn(v === '1'); } catch { /* private mode */ }
  }, []);
  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      try { localStorage.setItem(SOUND_KEY, next ? '1' : '0'); } catch { /* private mode */ }
      return next;
    });
  }, []);

  // ── Each slice's chance ──
  const shares = useMemo(() => {
    const p = chances(items.map((i) => i.weight));
    return new Map(items.map((it, k) => [it.id, p[k]]));
  }, [items]);
  const colorOf = useMemo(() => new Map(items.map((it, k) => [it.id, sliceColor(palette, k, items.length)])), [items, palette]);
  const total = useMemo(() => items.reduce((s, i) => s + i.weight, 0), [items]);
  const totalIs100 = Math.abs(total - 100) < 0.05;
  /** The chances differ: the wheel is a weighted one. */
  const unequal = items.some((i) => Math.abs(i.weight - items[0].weight) > 1e-9);
  const canDraw = items.length >= 2;
  const winnersNow = Math.max(1, Math.min(winnersCount, items.length));
  const participants = useMemo(() => items.map((i) => ({ pseudo: i.name, weight: i.weight })), [items]);
  const starter = isStarter(items);
  // From November to Christmas a fourth example leads the row, a Christmas raffle,
  // and a line opens the Secret Santa of the language (below).
  // Read after the first paint, so that the page built in another month still matches.
  const [xmasSeason, setXmasSeason] = useState(false);
  useEffect(() => { setXmasSeason(isSantaSeason()); }, []);
  // While the wheel turns or its ticket is open, the list and what the wheel shows are locked.
  const ticketOpen = winners.length > 0 && !isSpinning;
  const stageLocked = isSpinning || ticketOpen;

  // The latest values, for what runs later (a timer, the end of a spin).
  const live = useRef({ items, winnersCount, pctMode, isSpinning, config, soundOn, shares, oddsShown, results, drawCount, lastWinners });
  live.current = { items, winnersCount, pctMode, isSpinning, config, soundOn, shares, oddsShown, results, drawCount, lastWinners };

  // ── Opening: a shared wheel, a link that carries the list, or the saved list ──
  useEffect(() => {
    let ui: { odds?: unknown; more?: unknown; hinted?: unknown } = {};
    try { ui = JSON.parse(localStorage.getItem(UI_KEY) ?? '{}') ?? {}; } catch { /* private mode, or not ours */ }
    if (typeof ui.odds === 'boolean') { oddsChoice.current = ui.odds; setOddsShown(ui.odds); }
    if (ui.more === true) setMoreOpen(true);
    hintedRef.current = ui.hinted === true;

    // The switch: a link's own state first, then the visitor's remembered
    // choice (read just above), then ODDS_SHOWN_BY_DEFAULT (the first render).
    const apply = (list: Item[], opts: { winners?: number; percent?: boolean; odds?: boolean }) => {
      setItems(list);
      setWinnersCount(Math.max(1, Math.min(list.length, opts.winners ?? 1)));
      // A list whose values add up to 100 was written as percentages.
      setPctMode(opts.percent ?? sumsTo100(list.map((i) => i.weight)));
      if (opts.odds !== undefined) setOddsShown(opts.odds);
    };

    // /w/<id>: a wheel shared from the Share window
    const sharedId = sharedIdFromLocation();
    if (sharedId) {
      loadSharedWheel(sharedId).then((w) => {
        if (w) {
          const list: Item[] = w.entries.slice(0, MAX_ENTRIES).map((e) => ({ id: uid(), name: e.pseudo.slice(0, 60), weight: clampWeight(e.weight, false) }));
          const pm = settingOf<number>(w.settings, 'pm', 'number');
          const od = settingOf<number>(w.settings, 'od', 'number');
          apply(list, {
            winners: settingOf<number>(w.settings, 'wc', 'number'),
            percent: pm === undefined ? undefined : pm === 1,
            odds: od === undefined ? undefined : od === 1,
          });
        } else {
          setSharedMissing(true);
        }
        leaveSharedAddress();
        setLoaded(true);
      });
      return;
    }

    // #s=…: the link that carries the list itself (what follows "#" is never
    // sent to a server); links made with ?s= keep working.
    const code = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('s')
      || new URLSearchParams(window.location.search).get('s');
    const shared = code ? decodeShared(code, MAX_ENTRIES) : null;
    if (shared) {
      apply(
        shared.entries.map((e) => ({ id: uid(), name: e.name, weight: clampWeight(e.weight, false) })),
        { winners: shared.winners, percent: shared.percent, odds: shared.odds },
      );
      // The list is now this visitor's: a reload shows their changes, not the link's list.
      try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* the address stays */ }
      setLoaded(true);
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(LIST_KEY) ?? 'null') as { items?: unknown; winnersCount?: unknown; pctMode?: unknown } | null;
      if (saved && Array.isArray(saved.items) && saved.items.length > 0) {
        const list: Item[] = [];
        for (const raw of saved.items.slice(0, MAX_ENTRIES) as Partial<Item>[]) {
          if (!raw || typeof raw.name !== 'string' || typeof raw.weight !== 'number') continue;
          list.push({ id: uid(), name: raw.name.slice(0, 60), weight: clampWeight(raw.weight, false) });
        }
        // An example saved by an earlier version of the page was never the visitor's work: the page keeps its own.
        if (list.length > 0 && !isExample(list)) {
          apply(list, {
            winners: typeof saved.winnersCount === 'number' ? saved.winnersCount : 1,
            percent: typeof saved.pctMode === 'boolean' ? saved.pctMode : undefined,
          });
        }
      }
    } catch { /* private mode, or a value this page did not write */ }
    setLoaded(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Kept on the device ──
  useEffect(() => {
    if (!loaded) return;
    try {
      // Nothing of the visitor's own (an example, an emptied list): nothing is
      // kept, and each language's page shows its own example.
      if (isStarter(items) && winnersCount === 1 && pctMode) localStorage.removeItem(LIST_KEY);
      else localStorage.setItem(LIST_KEY, JSON.stringify({ items: items.map(({ name, weight }) => ({ name, weight })), winnersCount, pctMode }));
    } catch { /* private mode, storage full */ }
  }, [items, winnersCount, pctMode, loaded]);
  useEffect(() => {
    if (!loaded) return;
    // (`odds` is written only once the visitor has moved the switch: the state a link
    // carried is that wheel's, not their choice, and a visitor who never chose keeps
    // following ODDS_SHOWN_BY_DEFAULT)
    try { localStorage.setItem(UI_KEY, JSON.stringify({ odds: oddsChoice.current, more: moreOpen, hinted: hintedRef.current || hint === 'on' })); } catch { /* private mode */ }
  }, [oddsShown, moreOpen, hint, loaded]);

  // ── Undo ──
  const snapshot = useCallback((): Snapshot => {
    const now = live.current;
    return { items: now.items, winnersCount: now.winnersCount, pctMode: now.pctMode };
  }, []);
  const say = useCallback((label: string, before: Snapshot | null) => {
    window.clearTimeout(undoTimer.current);
    setUndo({ label, before });
    undoTimer.current = window.setTimeout(() => setUndo(null), UNDO_MS);
  }, []);
  const doUndo = useCallback(() => {
    if (!undo?.before || live.current.isSpinning) return;
    const b = undo.before;
    setItems(b.items);
    setWinnersCount(b.winnersCount);
    setPctMode(b.pctMode);
    setSimResult(null);
    window.clearTimeout(undoTimer.current);
    setUndo(null);
  }, [undo]);
  useEffect(() => () => {
    for (const timer of [undoTimer, hintTimer, resultsUndoTimer, copiedTimer]) window.clearTimeout(timer.current);
  }, []);

  // ── Editing the list ──
  const editList = useCallback((next: Item[] | ((prev: Item[]) => Item[])) => {
    if (live.current.isSpinning) return;
    setItems(next);
    setSimResult(null);
  }, []);

  const updateName = useCallback((id: string, name: string) => {
    editList((prev) => prev.map((i) => (i.id === id ? { ...i, name: name.slice(0, 60) } : i)));
  }, [editList]);

  const updateWeight = useCallback((id: string, n: number) => {
    const pct = live.current.pctMode;
    editList((prev) => prev.map((i) => (i.id === id ? { ...i, weight: clampWeight(n, pct) } : i)));
    unitMemo.current = null;
    // The first chance typed while the wheel hides the chances: say once where they can be seen.
    setHint((h) => (h === 'off' && !hintedRef.current && !live.current.oddsShown ? 'wait' : h));
  }, [editList]);

  const addItem = useCallback(() => {
    const now = live.current;
    if (now.items.length >= MAX_ENTRIES || now.isSpinning) return;
    const sum = now.items.reduce((s, i) => s + i.weight, 0);
    // In percent, a new slice takes what is left up to 100 when something is left.
    const left = Math.round((100 - sum) * 100) / 100;
    const weight = now.pctMode ? (left >= 0.01 ? left : 10) : 1;
    const id = uid();
    editList((prev) => [...prev, { id, name: L.entry(prev.length + 1), weight }]);
    setFocusRow(id);
  }, [editList, L]);

  const removeItem = useCallback((id: string) => {
    const before = snapshot();
    if (before.items.length <= 2) return;
    editList((prev) => prev.filter((i) => i.id !== id));
    setWinnersCount((c) => Math.min(c, before.items.length - 1));
    say(L.removed, before);
  }, [editList, snapshot, say, L]);

  // The new row's name takes the focus, selected: typing replaces "Slice 5".
  useEffect(() => {
    if (!focusRow) return;
    const input = listRef.current?.querySelector<HTMLInputElement>(`input[data-name="${focusRow}"]`);
    if (input) { input.focus(); input.select(); }
    setFocusRow(null);
  }, [focusRow]);

  /** Replaces the whole list (an example, a pasted list, a file), with the way back when something of the visitor's is lost. */
  const replaceList = useCallback((list: Item[], pct: boolean, label: string) => {
    if (live.current.isSpinning || list.length === 0) return;
    const before = snapshot();
    setItems(list);
    setPctMode(pct);
    setWinnersCount((c) => Math.max(1, Math.min(c, list.length)));
    setLastWinners([]);
    setSimResult(null);
    unitMemo.current = null;
    if (isStarter(before.items)) { window.clearTimeout(undoTimer.current); setUndo(null); }
    else say(label, before);
  }, [snapshot, say]);

  const loadExample = useCallback((ex: ExampleList) => replaceList(exampleItems(ex), true, L.replaced), [replaceList, L]);

  /** Names with or without numbers (a pasted list, a file) as slices, in the unit the numbers were written in. */
  const fromEntries = useCallback((entries: { name: string; value: number | null; percent?: boolean }[]): { list: Item[]; pct: boolean } => {
    const rows = entries.filter((e) => e.name.trim().length > 0).slice(0, MAX_ENTRIES);
    const values = rows.map((e) => e.value);
    let pct = live.current.pctMode;
    let weights: number[];
    if (values.every((v) => v === null)) {
      // names alone: everyone the same chance, in the unit in use
      weights = pct ? equalShares(rows.length) : rows.map(() => 1);
    } else {
      const given = values.map((v) => v ?? 1);
      pct = rows.some((e) => e.percent) || sumsTo100(given);
      weights = given;
    }
    return { list: rows.map((e, k) => ({ id: uid(), name: e.name.trim().slice(0, 60), weight: clampWeight(weights[k], pct) })), pct };
  }, []);

  const pasteList = useCallback((text: string) => {
    const { list, pct } = fromEntries(parseList(text, MAX_ENTRIES));
    replaceList(list, pct, L.replaced);
  }, [fromEntries, replaceList, L]);

  // A list from a file (the menu of the panel, or the header's Import). A
  // table with a column of numbers keeps them; names alone get equal chances.
  const importEntries = useCallback((list: { pseudo: string; weight: number }[]) => {
    if (live.current.isSpinning) return;
    const plain = list.every((p) => p.weight === 1);
    const { list: next, pct } = fromEntries(list.map((p) => ({ name: p.pseudo, value: plain ? null : p.weight })));
    if (next.length === 0) { say(L.importedNone, null); return; }
    replaceList(next, pct, L.imported(next.length));
    if (isStarter(live.current.items)) say(L.imported(next.length), null);
  }, [fromEntries, replaceList, say, L]);
  useHeaderImport(importEntries);
  const importFile = useCallback(async (file: File) => {
    let entries: { pseudo: string; weight: number }[] = [];
    try { entries = await readListFile(file); } catch { /* not a file this page can read */ }
    if (entries.length === 0) say(L.importedNone, null);
    else importEntries(entries);
  }, [importEntries, say, L]);

  // ── The unit: percent or weight ──
  const chooseUnit = useCallback((pct: boolean) => {
    const now = live.current;
    if (pct === now.pctMode || now.isSpinning) return;
    if (pct) {
      // The same chances, written as percentages that add up to 100.
      const w = now.items.map((i) => i.weight);
      if (!sumsTo100(w)) {
        const converted = adjustTo100(w);
        unitMemo.current = { ids: now.items.map((i) => i.id), weights: w, converted };
        setItems(now.items.map((it, k) => ({ ...it, weight: converted[k] })));
      } else unitMemo.current = null;
    } else {
      // Back to weights with nothing typed meanwhile: the weights as they were.
      const m = unitMemo.current;
      if (m && m.ids.length === now.items.length && now.items.every((it, k) => it.id === m.ids[k] && it.weight === m.converted[k])) {
        setItems(now.items.map((it, k) => ({ ...it, weight: m.weights[k] })));
      }
      unitMemo.current = null;
    }
    setPctMode(pct);
    setSimResult(null);
  }, []);

  const rewrite = useCallback((weightsOf: (list: Item[]) => number[], label: string) => {
    const before = snapshot();
    if (live.current.isSpinning) return;
    const w = weightsOf(before.items);
    const next = before.pctMode ? adjustTo100(w) : w;
    if (next.every((v, k) => v === before.items[k].weight)) return;
    editList(before.items.map((it, k) => ({ ...it, weight: clampWeight(next[k], before.pctMode) })));
    unitMemo.current = null;
    say(label, before);
  }, [editList, snapshot, say]);

  const adjust = useCallback(() => rewrite((list) => adjustTo100(list.map((i) => i.weight)), L.changed), [rewrite, L]);
  const applyPreset = useCallback((preset: 'equal' | 'double' | 'podium' | 'stairs') => {
    rewrite((list) => list.map((_, i) => {
      if (preset === 'double') return Math.pow(2, Math.min(i, 12)); // 1, 2, 4, 8… up to 4096
      if (preset === 'podium') return [9, 3, 1][i % 3]; // gold, silver, bronze, in turn
      if (preset === 'stairs') return Math.max(1, list.length - i); // n, n − 1 … 1
      return 1;
    }), L.changed);
  }, [rewrite, L]);

  // ── The list's tools ──
  const reorder = useCallback((order: (list: Item[]) => Item[]) => {
    const before = snapshot();
    if (live.current.isSpinning) return;
    const next = order([...before.items]);
    if (next.every((it, k) => it.id === before.items[k].id)) return;
    editList(next);
    say(L.reordered, before);
  }, [editList, snapshot, say, L]);
  const shuffleList = useCallback(() => reorder((list) => cryptoShuffle(list)), [reorder]);
  const sortList = useCallback(() => reorder((list) => list.map((it, k) => ({ it, k })).sort((a, b) => b.it.weight - a.it.weight || a.k - b.k).map((x) => x.it)), [reorder]);
  const clearList = useCallback(() => {
    const before = snapshot();
    if (live.current.isSpinning) return;
    const half = before.pctMode ? 50 : 1;
    const first = uid();
    setItems([{ id: first, name: L.entry(1), weight: half }, { id: uid(), name: L.entry(2), weight: half }]);
    setWinnersCount(1);
    setLastWinners([]);
    setSimResult(null);
    unitMemo.current = null;
    setFocusRow(first);
    say(L.cleared, before);
  }, [snapshot, say, L]);

  // ── What the wheel shows ──
  const toggleOdds = useCallback((on: boolean) => {
    if (live.current.isSpinning) return;
    oddsChoice.current = on;
    setOddsShown(on);
    if (!on) setView('wheel');
    // After a spin the wheel rests on its winner: slices of another size under
    // the same pointer would name someone else. A fresh wheel instead.
    if (hasSpunRef.current) { hasSpunRef.current = false; setWheelKey((k) => k + 1); }
    window.clearTimeout(hintTimer.current);
    hintedRef.current = true;
    setHint('off');
  }, []);

  // The hint waits until the switch is on screen (on a phone the list is
  // edited further down the page), shows once, then never again.
  useEffect(() => {
    if (hint !== 'wait') return;
    const target = switchRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') { setHint('off'); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      hintedRef.current = true;
      setHint('on');
      hintTimer.current = window.setTimeout(() => setHint('off'), HINT_MS);
    }, { threshold: 0.9 });
    io.observe(target);
    return () => io.disconnect();
  }, [hint]);
  const closeHint = useCallback(() => { window.clearTimeout(hintTimer.current); setHint('off'); }, []);

  // ── The draw ──
  // The winners are drawn here, with the chances of the list, before the
  // wheel turns; the wheel then stops on the first of them.
  const startSpin = useCallback(() => {
    const now = live.current;
    if (now.isSpinning || now.items.length < 2) return;
    const count = Math.max(1, Math.min(now.winnersCount, now.items.length));
    // THE draw: the same call, with the same numbers, whether the wheel shows the odds or hides them.
    const order = drawWinners(now.items.map((i) => i.weight), count);
    if (order.length === 0) return;
    pendingRef.current = {
      names: order.map((k) => now.items[k].name),
      chance: now.shares.get(now.items[order[0]].id) ?? 0,
    };
    setLandOn(order[0]);
    setView('wheel');
    setWinners([]);
    setTicketChance(null);
    setIsSpinning(true);
    // (the results cleared a moment ago can no longer come back: a new list of results starts)
    window.clearTimeout(resultsUndoTimer.current);
    setResultsUndo(null);
  }, []);

  const handleDraw = useCallback(() => {
    if (live.current.isSpinning || live.current.items.length < 2) return;
    startSpin();
    // only when the wheel is partly off screen (a spin from the list, on a phone)
    const stage = stageRef.current;
    const box = stage?.querySelector('.wheel-box')?.getBoundingClientRect();
    if (stage && box && (box.top < 0 || box.bottom > window.innerHeight + 40)) {
      const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // a stage that fits is shown whole; a taller one from its top (under the header: scroll-margin in weighted.css)
      const fits = stage.getBoundingClientRect().height <= window.innerHeight - 72;
      window.setTimeout(() => stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: fits ? 'center' : 'start' }), 50);
    }
  }, [startSpin]);

  const videoDoneRef = useRef<(winner: string, color?: string) => void>(() => {});
  const handleComplete = useCallback((fromWheel: string[], color?: string) => {
    const now = live.current;
    const drawn = pendingRef.current;
    pendingRef.current = null;
    const names = drawn?.names ?? fromWheel;
    hasSpunRef.current = true;
    setWinColor(color);
    setDrawCount((n) => n + 1);
    setWinners(names);
    setLastWinners(names);
    setTicketChance(drawn && names.length === 1 ? drawn.chance : null);
    setIsSpinning(false);
    if (names.length === 0) return;
    // On the board: the number its ticket prints, who won, the chance that slice had, when.
    const row: Result = { n: now.drawCount + 1, names, chance: drawn && names.length === 1 ? drawn.chance : null, color, at: Date.now() };
    setResults((prev) => [row, ...prev].slice(0, MAX_RESULTS));
    setBoardResults(true);
    videoDoneRef.current(names.join(', '), color);
    if (now.config.launchConfetti) setShowConfetti(true);
    if (now.soundOn && now.config.resultSoundEnabled) playWin(now.config.winSound, now.config.resultSoundVolume / 100);
    if (now.config.speakWinner) speakName(names.join(', '), wlang);
  }, [playWin, wlang]);

  // Music while the wheel turns (Settings), stopped when it stops or the sound is switched off.
  const musicStop = useRef<(() => void) | null>(null);
  useEffect(() => {
    const kind = config.spinMusic;
    if (isSpinning && soundOn && kind && kind !== 'none') {
      if (!musicStop.current) musicStop.current = startMusic(kind, config.spinSoundVolume / 100);
    } else {
      musicStop.current?.();
      musicStop.current = null;
    }
  }, [isSpinning, soundOn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => musicStop.current?.(), []);

  // When the ticket is closed, the focus goes back to the launch button on screen.
  const focusLaunch = useCallback(() => {
    window.requestAnimationFrame(() => {
      for (const box of [launchDeskRef.current, launchMobileRef.current]) {
        const btn = box?.querySelector<HTMLButtonElement>('button.btn-launch');
        if (btn && !btn.disabled && btn.getClientRects().length > 0) {
          btn.focus({ preventScroll: true });
          return;
        }
      }
    });
  }, []);
  const handleCloseResult = useCallback(() => { setWinners([]); focusLaunch(); }, [focusLaunch]);
  const handleRelaunch = useCallback(() => {
    setWinners([]);
    window.setTimeout(startSpin, 100);
  }, [startSpin]);

  // Take the winners off the list and spin again (a draft: each pick leaves the draw).
  const afterWinners = useMemo(() => items.filter((i) => !winners.includes(i.name)), [items, winners]);
  const canRemoveWinners = config.showRemoveButton && winners.length > 0 && afterWinners.length >= 2;
  const handleRemoveAndRespin = useCallback(() => {
    if (isSpinning || !canRemoveWinners) return;
    setItems(afterWinners);
    setWinnersCount((c) => Math.min(c, afterWinners.length));
    setWinners([]);
    window.setTimeout(startSpin, 100);
  }, [isSpinning, canRemoveWinners, afterWinners, startSpin]);

  // ── The simulator: the function of the draw, 10 000 times ──
  const runSim = useCallback(() => {
    if (isSimulating || !canDraw) return;
    setIsSimulating(true);
    // let the button say "Running…" before the count
    window.setTimeout(() => {
      setSimResult(simulate(live.current.items.map((i) => i.weight), SIM_RUNS));
      setIsSimulating(false);
    }, 16);
  }, [isSimulating, canDraw]);

  // ── Export, share ──
  // UTF-8 with a BOM (Excel reads accents right), ";" and decimal commas where
  // Excel expects them (fr, de, es, it, pt), "," and decimal points in English.
  const exportCsv = useCallback(() => {
    const { sep, num, cell, text, save } = csvKit(wlang);
    const ts = new Date().toISOString();
    const rows = [
      L.csvHead.map((h) => cell(h)).join(sep),
      ...items.map((i) => [
        ts,
        text(i.name),
        num(String(i.weight)),
        num(((shares.get(i.id) ?? 0) * 100).toFixed(2)),
        lastWinners.includes(i.name) ? L.yes : L.no,
      ].join(sep)),
    ];
    save(rows, L.csvFile, ts);
  }, [items, shares, lastWinners, L, wlang]);

  // ── The results on the board: copy, file, clear ──
  /** The hour of a draw, as the language writes it (14:02, 2:02 PM). */
  const timeOf = useCallback((at: number) => {
    try { return new Date(at).toLocaleTimeString(locale, { timeStyle: 'short' }); } catch { return new Date(at).toLocaleTimeString(locale); }
  }, [locale]);
  // As text, oldest first: "1. Jackpot · 14:02". The chance is written only
  // while the wheel shows the odds, on the board, in the text and in the file,
  // as on the winner's ticket.
  const copyResults = useCallback(async () => {
    const now = live.current;
    if (now.results.length === 0) return;
    const lines = [...now.results].reverse().map((r) =>
      `${r.n}. ${r.names.join(', ')}${now.oddsShown && r.chance !== null ? ` · ${fmtPct(r.chance)}` : ''} · ${timeOf(r.at)}`);
    if (!(await writeClipboard(lines.join('\n')))) return;
    setResultsCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setResultsCopied(false), 1800);
  }, [fmtPct, timeOf]);
  const exportResults = useCallback(() => {
    const now = live.current;
    if (now.results.length === 0) return;
    const { sep, num, cell, text, save } = csvKit(wlang);
    const head = now.oddsShown ? L.resultsHead : L.resultsHead.slice(0, 3);
    const rows = [
      head.map((h) => cell(h)).join(sep),
      ...[...now.results].reverse().map((r) => [
        String(r.n),
        new Date(r.at).toISOString(),
        text(r.names.join(', ')),
        ...(now.oddsShown ? [r.chance === null ? '' : num((r.chance * 100).toFixed(2))] : []),
      ].join(sep)),
    ];
    save(rows, L.resultsFile, new Date().toISOString());
  }, [L, wlang]);
  // Clear asks nothing (NN/g: undo beats a confirm window): the list empties,
  // the numbering starts again at 1, and the board offers the way back.
  const clearResults = useCallback(() => {
    const now = live.current;
    if (now.isSpinning || now.results.length === 0) return;
    window.clearTimeout(resultsUndoTimer.current);
    setResultsUndo({ rows: now.results, count: now.drawCount, last: now.lastWinners });
    resultsUndoTimer.current = window.setTimeout(() => setResultsUndo(null), UNDO_MS);
    setResults([]);
    setDrawCount(0);
    setLastWinners([]);
  }, []);
  const undoClearResults = useCallback(() => {
    if (!resultsUndo || live.current.isSpinning) return;
    setResults(resultsUndo.rows);
    setDrawCount(resultsUndo.count);
    setLastWinners(resultsUndo.last);
    window.clearTimeout(resultsUndoTimer.current);
    setResultsUndo(null);
  }, [resultsUndo]);

  /** The link that carries the list itself: nothing is stored anywhere. */
  const localLink = () => {
    const code = encodeShared({
      entries: items.map((i) => ({ name: i.name, weight: i.weight })),
      winners: winnersCount,
      percent: pctMode,
      odds: oddsShown,
    });
    return `${window.location.origin}${window.location.pathname}#s=${code}`;
  };

  // The vertical video of the next spin. When the chances differ and the
  // wheel does not show them, the film says so in its title: a wheel that
  // looks even is never passed off as one, wherever it is shown.
  const video = useWheelVideo({
    lang: wlang,
    getSource: () => stageRef.current?.querySelector<HTMLCanvasElement>('canvas.wheel-face') ?? null,
    title: !oddsShown && unequal ? L.videoCaption : '',
    kind: 'wheel',
    soundOn,
    startSpin: handleDraw,
    canSpin: canDraw && !stageLocked,
  });
  videoDoneRef.current = video.done;

  // Ctrl+Enter (Cmd+Enter) spins from anywhere on the page, a field of the list included.
  useSpinShortcut(() => (ticketOpen ? handleRelaunch() : handleDraw()), !shareOpen && !customizeOpen && !pasteOpen);

  // ── Render ─────────────────────────────────────────────────────
  // The button stays in place during the spin (disabled, "Spinning…"); under 2
  // slices it is disabled and says to add at least 2.
  const launch = (
    <DrawButton onDraw={handleDraw} isSpinning={isSpinning} disabled={!canDraw} participantCount={canDraw ? items.length : 0} mode="advanced" />
  );
  const pieSlices = useMemo(
    () => items.map((i) => ({ name: i.name || '—', share: shares.get(i.id) ?? 0, color: colorOf.get(i.id) ?? '#888' })),
    [items, shares, colorOf],
  );
  // Screen-reader text of the pie: every slice and its chance.
  const pieLabel = `${L.pieAria}: ${pieSlices.map((s) => `${s.name} ${fmtPct(s.share)}`).join(', ')}`;
  const views: { id: View; label: string }[] = [
    { id: 'wheel', label: L.tabWheel },
    { id: 'pie', label: L.tabPie },
    { id: 'sim', label: L.tabSim },
  ];
  const onTabKeys = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const at = views.findIndex((v) => v.id === view);
    const to = e.key === 'ArrowRight' ? (at + 1) % views.length : e.key === 'ArrowLeft' ? (at - 1 + views.length) % views.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? views.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setView(views[to].id);
    (e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[to])?.focus();
  };
  const simTop = simResult ? Math.max(...simResult.observed.map((o, i) => Math.max(o, simResult.expected[i]))) * 1.08 || 1 : 1;
  const runs = SIM_RUNS.toLocaleString(locale);

  // The action tiles: under the launch button in the panel on a computer,
  // under the wheel's own launch button on a phone (rendered twice, one copy
  // hidden). The home's set, less "Embed": the wheel other sites show in a
  // frame (/embed) draws every name with the same chance, so a weighted wheel
  // embedded there would lie about its odds.
  const actionBar = (
    <ActBar label={act.group}>
      <button type="button" onClick={() => setShareOpen(true)} disabled={isSpinning} className="ws-act" data-act="share" title={t.shareWheelHint}>
        <Share2 aria-hidden="true" />
        <span>{act.share}</span>
      </button>
      {video.tile}
      <button type="button" onClick={() => setCustomizeOpen(true)} disabled={isSpinning} className="ws-act" data-act="customize" title={t.customizeTitle}>
        <Palette aria-hidden="true" />
        <span>{act.customize}</span>
      </button>
      <button type="button" onClick={toggleSound} className="ws-act" data-act="sound" aria-pressed={soundOn} title={soundOn ? t.soundOn : t.soundOff}>
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
    </ActBar>
  );

  // One tap fills the wheel: offered while the list is still an example or
  // empty. One action, one place: on the board on a computer, under the list
  // where there is no board (rendered twice, one copy hidden, like the launch
  // button).
  const examples = (where: 'panel' | 'board') => starter && (
    <div className={`wp-examples is-${where}`}>
      <span id={`${tabsId}-ex-${where}`}>{L.examples}</span>
      <div role="group" aria-labelledby={`${tabsId}-ex-${where}`}>
        {([...(xmasSeason ? [[L.exXmas, L.xmas] as const] : []), [L.exPrizes, L.prizes], [L.exNames, L.names], [L.exYesNo, L.yesNo]] as const).map(([word, ex]) => (
          <button key={word} type="button" aria-pressed={sameAs(items, ex)} disabled={isSpinning} onClick={() => loadExample(ex)}>{word}</button>
        ))}
      </div>
    </div>
  );

  // In season, the way to the Secret Santa of the language: its glyph, its name
  // and its benefit, the words of the site's menu (i18n/nav.ts), on one quiet
  // line. Where the examples are: at the foot of the board on a computer, under
  // the list on a phone.
  const santa = santaLink(wlang);
  const santaLine = (where: 'panel' | 'board') => xmasSeason && santa && (
    <a className={`wp-santa is-${where}`} href={santa.path}>
      <ToolChip name="santa" size="sm" />
      <span>
        <b>{santa.label}</b>{' '}
        {santa.subtitle && <small>{santa.subtitle}</small>}
      </span>
      <ChevronRight aria-hidden="true" />
    </a>
  );

  // Hidden odds: what the wheel does not say, said beside the switch.
  const caption = unequal ? L.capWeighted : L.capEqual;
  // Under the winner's name. Odds shown: the chance that slice had (never
  // printed while the switch is off). Odds hidden and unequal: the caption of
  // the band, which the ticket covers on a small window: a ticket, and a
  // picture of it, never pass a weighted wheel off as an even one.
  const ticketNote = oddsShown
    ? (ticketChance !== null ? L.chanceNote(fmtPct(ticketChance)) : undefined)
    : (unequal ? L.capWeighted : undefined);

  return (
    <div className="ws-bleed wp">
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {shareOpen && (
        <ShareDialog
          open
          onClose={() => setShareOpen(false)}
          lang={wlang}
          entries={items.map((i) => ({ pseudo: i.name, weight: i.weight }))}
          settings={{ p: window.location.pathname, wc: winnersCount, pm: pctMode ? 1 : 0, od: oddsShown ? 1 : 0 }}
          fallbackUrl={localLink()}
        />
      )}
      {video.dialog}
      {customizeOpen && <CustomizePanel config={config} onChange={setSavedConfig} onClose={() => setCustomizeOpen(false)} />}
      {pasteOpen && <PasteDialog L={L} onClose={() => setPasteOpen(false)} onReplace={pasteList} />}

      <div className="ws is-fit">
        {/* The wheel, as large as the screen allows; the pie and the simulator take its place when chosen */}
        <section ref={stageRef} className="ws-stage">
          <div
            className={`wp-views${view !== 'wheel' ? ' is-alt' : ''}`}
            id={`${tabsId}-panel`}
            role={oddsShown ? 'tabpanel' : undefined}
            aria-labelledby={oddsShown ? `${tabsId}-${view}` : undefined}
          >
            <SpinningWheel
              key={wheelKey}
              participants={participants}
              isSpinning={isSpinning}
              onComplete={handleComplete}
              // Hidden odds: slices of equal size. The draw is not the wheel's: it stops on the slice drawn above.
              mode={oddsShown ? 'advanced' : 'simple'}
              showPercent={oddsShown}
              landOnIndex={landOn}
              winnersCount={1}
              onSpin={handleDraw}
              onTick={soundOn && config.spinSoundEnabled ? () => playTick(config.tickSound, config.spinSoundVolume / 100) : undefined}
              colors={palette}
              borderStyle={config.borderStyle}
              spinDuration={config.spinDuration}
              wheelShape={config.wheelShape}
              hubTheme={config.hubTheme}
              clickToSpinLabel={t.clickToSpin}
              clickToSpinSub={t.clickToSpinSub}
              keysHint
            />
            {view === 'pie' && (
              <div className="wp-view is-pie">
                <PieChartCanvas slices={pieSlices} label={pieLabel} pctSign={L.pct} locale={locale} />
                <p className="wp-view-note">{L.pieNote}</p>
              </div>
            )}
            {view === 'sim' && (
              <div className="wp-view is-sim">
                <div className="wp-sim">
                  <h3>{L.simTitle}</h3>
                  <p>{L.simText(runs)}</p>
                  <button type="button" className="wp-btn is-strong" onClick={runSim} disabled={isSimulating || !canDraw}>
                    {isSimulating ? L.simRunning : L.simRun(runs)}
                  </button>
                  {simResult && (
                    <div className="wp-sim-out" role="status">
                      <p className="wp-sim-head">
                        <b>{L.simHead(runs)}</b>
                        <span>{L.simObserved} · {L.simExpected}</span>
                      </p>
                      <ul>
                        {items.map((item, i) => (
                          <li key={item.id}>
                            <span className="wp-sim-name"><i style={{ background: colorOf.get(item.id) }} aria-hidden="true" />{item.name}</span>
                            <span className="wp-sim-nums">
                              {simResult.observed[i].toLocaleString(locale)} <small>· {Math.round(simResult.expected[i]).toLocaleString(locale)}</small>
                            </span>
                            <span className="fair-bar" aria-hidden="true">
                              <span className="fair-fill" style={{ width: `${(simResult.observed[i] / simTop) * 100}%` }} />
                              <span className="fair-exp" style={{ left: `${(simResult.expected[i] / simTop) * 100}%` }} />
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className={`wp-sim-verdict ${simResult.pValue > 0.05 ? 'is-ok' : 'is-warn'}`}>
                        {simResult.pValue > 0.05 && <Check aria-hidden="true" />}
                        {simResult.pValue > 0.05 ? L.simOk : L.simWarn}
                      </p>
                      <p className="wp-sim-stats">
                        {L.chi} = {simResult.chi2.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · {L.df} = {simResult.df} · {L.pval} ≈ {simResult.pValue.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="wp-sim-note">{fairWords(wlang).note}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div ref={launchMobileRef} className="ws-launch-mobile">{launch}</div>
          <div className="ws-acts-mobile">{actionBar}</div>
          {ticketOpen && (
            <WinnerResult
              overlay
              onClose={handleCloseResult}
              winners={winners}
              onRelaunch={handleRelaunch}
              onRemoveWinnersAndRespin={handleRemoveAndRespin}
              canRemoveWinners={canRemoveWinners}
              mode="advanced"
              entries={items.length}
              accent={winColor}
              drawNumber={drawCount}
              note={ticketNote}
            />
          )}

          {/* What the wheel shows: ONE switch, in the band right under the wheel, centred
              (.ws-under, the last child of the stage: the layout places it in the stage's
              third row on a computer, between the wheel and the launch button on a phone).
              Why here, and not in the panel or above the wheel:
              - it changes what the wheel draws, so it stands against the wheel and not in
                the list's panel (Norman, natural mapping; Gestalt, proximity);
              - under, not over: the title is above, and on a phone the zone under the wheel
                is the thumb's (Hoober's thumb-reach studies; Fitts);
              - one place for the "view" controls of every tool of the site (consistency).
              Off: the caption beside it says what the wheel does not ("weighted wheel: odds
              hidden", or "equal odds" when they are equal): a weighted wheel is never passed
              off as an even one, in any state of the page (normal, full screen, a shared
              link: the band is part of the stage in all of them).
              On: the Wheel / Pie / Simulator views take the caption's place. Both lie in one
              cell, so the band keeps its size and the wheel never moves when the switch does. */}
          <div className="ws-under">
            <div className={`wp-odds${oddsShown ? ' is-on' : ''}`}>
              <label className="wp-switch" ref={switchRef}>
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={oddsShown}
                  disabled={stageLocked}
                  aria-describedby={oddsShown ? undefined : `${tabsId}-cap`}
                  onChange={(e) => toggleOdds(e.target.checked)}
                />
                <span>{L.oddsLabel}</span>
              </label>
              <div className="wp-odds-side">
                <p id={`${tabsId}-cap`} className={`wp-odds-cap${unequal ? ' is-weighted' : ''}`} aria-hidden={oddsShown || undefined}>{caption}</p>
                <div className="seg is-inline wp-viewseg" role="tablist" aria-label={L.viewsAria} aria-hidden={!oddsShown || undefined} onKeyDown={onTabKeys}>
                  {views.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      role="tab"
                      id={`${tabsId}-${v.id}`}
                      aria-selected={view === v.id}
                      aria-controls={`${tabsId}-panel`}
                      tabIndex={oddsShown && view === v.id ? 0 : -1}
                      // Leaving the wheel would take the turning wheel off the page.
                      disabled={!oddsShown || (stageLocked && v.id !== 'wheel')}
                      className={`seg-item${view === v.id ? ' is-active' : ''}`}
                      onClick={() => setView(v.id)}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
              {hint === 'on' && (
                <div className="wp-hint" role="status">
                  <p>{pctMode ? L.hintPct : L.hintWeight}</p>
                  <button type="button" onClick={closeHint} aria-label={L.hintClose} title={L.hintClose}><X aria-hidden="true" /></button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* The list and its options */}
        <aside className="ws-panel wp-panel">
          <div className="ws-panel-head wp-head">
            <h2 className="wp-title">
              {L.listTitle}
              <span className="wp-count" aria-label={L.count(items.length)}>{items.length}</span>
            </h2>
            <IoMenu L={L} disabled={isSpinning} onPaste={() => setPasteOpen(true)} onFile={importFile} onCsv={exportCsv} />
          </div>

          <div className="ws-panel-body wp-body">
            {sharedMissing && <p className="wp-note" role="status">{shareWords(wlang).missing}</p>}

            {/* The unit, above the column of numbers it changes: a label on the left, the
                choice on the right, like every option of the panel. Percent first. */}
            <div className="wp-unit">
              <span id={`${tabsId}-unit`}>{L.unitLabel}</span>
              <div className="seg is-inline" role="radiogroup" aria-labelledby={`${tabsId}-unit`}>
                {([true, false] as const).map((pct) => (
                  <button
                    key={String(pct)}
                    type="button"
                    role="radio"
                    aria-checked={pctMode === pct}
                    className={`seg-item${pctMode === pct ? ' is-active' : ''}`}
                    disabled={isSpinning}
                    onClick={() => chooseUnit(pct)}
                  >
                    {pct ? L.unitPercent : L.unitWeight}
                  </button>
                ))}
              </div>
            </div>

            {/* One line per slice: its colour, its name, its chance, a cross. Along the
                bottom of the line, a bar as long as the slice's real chance: the list reads
                as a small chart whatever the wheel shows. */}
            <div className="wp-list">
              <ul className="wp-rows" ref={listRef} aria-label={L.listTitle}>
                {items.map((item, idx) => {
                  const share = shares.get(item.id) ?? 0;
                  const isLast = idx === items.length - 1;
                  const label = item.name || L.entry(idx + 1);
                  return (
                    <li key={item.id} className="wp-row" style={{ '--c': colorOf.get(item.id) ?? 'hsl(var(--muted-foreground))', '--p': `${share * 100}%` } as CSSProperties}>
                      <span className="wp-dot" aria-hidden="true" />
                      <input
                        type="text"
                        className="wp-name"
                        value={item.name}
                        data-name={item.id}
                        onChange={(e) => updateName(item.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key !== 'Enter') return;
                          e.preventDefault();
                          listRef.current?.querySelector<HTMLInputElement>(`input[data-chance="${item.id}"]`)?.focus();
                        }}
                        disabled={isSpinning}
                        placeholder={L.namePh}
                        maxLength={60}
                        autoComplete="off"
                        aria-label={L.nameAria(idx + 1)}
                      />
                      <NumField
                        value={item.weight}
                        onCommit={(n) => updateWeight(item.id, n)}
                        ariaLabel={pctMode ? L.pctAria(label) : L.weightAria(label)}
                        locale={locale}
                        max={pctMode ? 100 : MAX_WEIGHT}
                        disabled={isSpinning}
                        // a percentage has its sign; a weight is followed by the chance it gives
                        suffix={pctMode ? '%' : undefined}
                        result={pctMode ? undefined : fmtPct(share)}
                        resultTitle={L.realTitle}
                        row={item.id}
                        // Enter goes down the column; on the last row it adds a slice
                        onEnter={() => {
                          if (isLast) { addItem(); return; }
                          listRef.current?.querySelector<HTMLInputElement>(`input[data-name="${items[idx + 1].id}"]`)?.focus();
                        }}
                      />
                      <button
                        type="button"
                        className="wp-del"
                        onClick={() => removeItem(item.id)}
                        disabled={isSpinning || items.length <= 2}
                        aria-label={L.removeAria(label)}
                        title={L.removeAria(label)}
                      >
                        <X aria-hidden="true" />
                      </button>
                      <span className="wp-bar" aria-hidden="true"><span /></span>
                    </li>
                  );
                })}
              </ul>
              {/* The last line of the list: "Add a slice", and the total under the column it
                  adds up. The draw never waits for a total of 100: the wheel keeps the
                  proportions; the note under the list says so and offers to rewrite the numbers. */}
              <div className="wp-last">
                {/* (its full words where the panel is wide enough for them and the total) */}
                <button type="button" className="wp-add" onClick={addItem} disabled={isSpinning || items.length >= MAX_ENTRIES} aria-label={L.add} title={items.length >= MAX_ENTRIES ? L.addMax(MAX_ENTRIES) : undefined}>
                  <Plus aria-hidden="true" />
                  <span className="is-long">{L.add}</span>
                  <span className="is-short">{L.addShort}</span>
                </button>
                <p className={`wp-sum${!pctMode ? '' : totalIs100 ? ' is-ok' : ' is-off'}`}>
                  <span>{L.totalLabel}</span>
                  <b>{fmt(total, 2)}{pctMode ? L.pct : ''}</b>
                  <i aria-hidden="true">{pctMode && totalIs100 && <Check />}</i>
                </p>
              </div>
            </div>
            {pctMode && !totalIs100 && (
              <div className="wp-off" role="status">
                <p><b>{total < 100 ? L.missing(`${fmt(100 - total, 2)}${L.pct}`) : L.extra(`${fmt(total - 100, 2)}${L.pct}`)}</b> {L.totalNote}</p>
                <button type="button" className="wp-btn" onClick={adjust} disabled={isSpinning}>{L.adjust}</button>
              </div>
            )}
            {!pctMode && <p className="wp-help">{L.weightHelp}</p>}

            {/* The list's tools: small buttons, each with its word */}
            <div className="wp-tools" role="group" aria-label={L.toolsAria}>
              <button type="button" onClick={shuffleList} disabled={isSpinning}><Shuffle aria-hidden="true" /><span>{L.shuffle}</span></button>
              <button type="button" onClick={sortList} disabled={isSpinning} title={L.sortAria}><SortIcon /><span>{L.sort}</span></button>
              <button type="button" onClick={clearList} disabled={isSpinning}><Trash2 aria-hidden="true" /><span>{L.clear}</span></button>
            </div>

            {/* The one-tap examples, where there is no board (under the list, so that they can
                leave without moving the line being typed) */}
            {examples('panel')}
            {santaLine('panel')}

            <div className="wp-opts">
              <div className="wp-opt">
                <span id={`${tabsId}-win`} className="wp-opt-label">{L.winnersLabel}</span>
                <div className="stepper" role="group" aria-labelledby={`${tabsId}-win`}>
                  <button type="button" onClick={() => setWinnersCount(Math.max(1, winnersNow - 1))} disabled={isSpinning || winnersNow <= 1} aria-label={L.fewer}>
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <output className="stepper-value" aria-live="polite">{winnersNow}</output>
                  <button type="button" onClick={() => setWinnersCount(Math.min(items.length, winnersNow + 1))} disabled={isSpinning || winnersNow >= items.length} aria-label={L.more}>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {winnersNow > 1 && <p className="wp-opt-note">{L.winnersNote}</p>}

              <button type="button" className="wp-more" aria-expanded={moreOpen} aria-controls={`${tabsId}-more`} onClick={() => setMoreOpen((o) => !o)}>
                <span>{L.moreOptions}</span>
                <ChevronDown aria-hidden="true" />
              </button>
              {moreOpen && (
                <div id={`${tabsId}-more`} className="wp-more-body">
                  <p className="wp-group" id={`${tabsId}-presets`}>{L.presetsTitle}</p>
                  <div className="wp-presets" role="group" aria-labelledby={`${tabsId}-presets`}>
                    {([
                      ['equal', L.pEqual, '1 · 1 · 1 · 1'],
                      ['double', L.pDouble, '1 · 2 · 4 · 8'],
                      ['podium', L.pPodium, '9 · 3 · 1'],
                      ['stairs', L.pStairs, '4 · 3 · 2 · 1'],
                    ] as const).map(([id, word, pattern]) => (
                      <button key={id} type="button" onClick={() => applyPreset(id)} disabled={isSpinning}>
                        <b>{word}</b>
                        <small>{pattern}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Trust, beside the tool (charter, rule 17): where the draw is made, and the way to the method */}
            <p className="wp-trust">
              <Lock aria-hidden="true" />
              <span>{L.trust} <a href="#method">{L.trustLink}</a></span>
            </p>

            {/* Phones and tablets: the wheel is above the list, this goes back to it and spins */}
            <button type="button" className="wp-spin" onClick={handleDraw} disabled={isSpinning || !canDraw}>{L.spinFromList}</button>

            {/* What was just done, and the way back (NN/g: undo beats a confirm window). It
                lies over the bottom of the list, so nothing moves when it comes and goes. */}
            <div className="wp-toast-slot">
              {undo && (
                <p className="wp-toast" role="status">
                  <span>{undo.label}</span>
                  {undo.before && (
                    <button type="button" onClick={doUndo} disabled={isSpinning}>
                      <RotateCcw aria-hidden="true" />
                      {L.undo}
                    </button>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="ws-panel-foot is-desk-only">
            <div ref={launchDeskRef} className="ws-launch-desk">{launch}</div>
            <div className="ws-acts-desk">{actionBar}</div>
          </div>
        </aside>

        {/* The board: the column left of the wheel on a computer, the mirror of the panel
            (the first column of the frame, which stood empty). Written after the panel:
            the wheel and the list come first for the keyboard and for a screen reader,
            and where the page is one column (under 1024 px) the results follow the list.
            Before the first spin: how the tool works, in three steps, and the examples.
            From the first spin on: the results, newest first; emptied, it says so in the
            list's place and offers the way back. */}
        <aside className={`wp-board${boardResults ? ' is-results' : ''}`} aria-labelledby={`${tabsId}-board`}>
          <div className="wp-board-card">
            <div className="wp-board-head">
              <h2 className="wp-title" id={`${tabsId}-board`}>
                {boardResults ? L.resultsTitle : L.howTitle}
                {results.length > 0 && <span className="wp-count" aria-label={L.resultsCount(results.length)}>{results.length}</span>}
              </h2>
            </div>
            {!boardResults ? (
              <ol className="wp-board-main wp-steps" role="list">
                {L.steps.map((step) => <li key={step}><p>{step}</p></li>)}
              </ol>
            ) : results.length > 0 ? (
              <ol className="wp-board-main wp-results" role="list" aria-labelledby={`${tabsId}-board`}>
                {results.map((r) => (
                  <li key={r.n} className="wp-result">
                    <span className="wp-result-n">{r.n}</span>
                    <span className="wp-result-name">
                      <i style={{ background: r.color ?? 'hsl(var(--muted-foreground))' }} aria-hidden="true" />
                      {r.names.join(', ')}
                    </span>
                    <span className="wp-result-meta">
                      {oddsShown && r.chance !== null && <span>{fmtPct(r.chance)}</span>}
                      <time dateTime={new Date(r.at).toISOString()}>{timeOf(r.at)}</time>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="wp-board-main wp-board-empty">
                {resultsUndo ? (
                  <p className="wp-toast is-inline" role="status">
                    <span>{L.resultsCleared}</span>
                    <button type="button" onClick={undoClearResults} disabled={isSpinning}>
                      <RotateCcw aria-hidden="true" />
                      {L.undo}
                    </button>
                  </p>
                ) : (
                  <p>{L.steps[2]}</p>
                )}
              </div>
            )}
            {results.length > 0 && (
              <div className="wp-tools wp-board-tools" role="group" aria-labelledby={`${tabsId}-board`}>
                <button type="button" onClick={copyResults}>
                  {resultsCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {/* (as wide as the longer of its two words: its neighbours do not move when it says "Copied") */}
                  <span className="wp-swap">
                    <span aria-live="polite">{resultsCopied ? shareWords(wlang).copied : shareWords(wlang).copy}</span>
                    <i aria-hidden="true">{shareWords(wlang).copy}</i>
                    <i aria-hidden="true">{shareWords(wlang).copied}</i>
                  </span>
                </button>
                <button type="button" onClick={exportResults} aria-label={L.ioCsv} title={L.ioCsv}><Download aria-hidden="true" /><span>CSV</span></button>
                <button type="button" onClick={clearResults} disabled={isSpinning}><Trash2 aria-hidden="true" /><span>{L.resultsClear}</span></button>
              </div>
            )}
            {/* At the foot of the board, in both states: where to start from, and in season the way to the Secret Santa */}
            {(starter || (xmasSeason && santa)) && (
              <div className="wp-board-foot">
                {examples('board')}
                {santaLine('board')}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

/**
 * `lang` forces the interface language. (`percent` is accepted for the pages
 * that still pass it: percentages are the unit the tool opens with everywhere.)
 */
const WeightedPickerProIsland = ({ lang }: { lang?: WLang; percent?: boolean }) => (
  <LanguageProvider initial={lang}>
    <WeightedPickerProInner lang={lang} />
  </LanguageProvider>
);

export default WeightedPickerProIsland;
