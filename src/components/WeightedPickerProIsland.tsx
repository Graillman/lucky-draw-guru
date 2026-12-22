/* WeightedPickerProIsland.tsx — the percentage wheel
 * (/tirage-au-sort-pondere, /weighted-random-picker and four more languages).
 *
 * The visitor writes slices and gives each one a chance, as a percentage; the
 * wheel draws one or several winners with those chances. Percentages only (the
 * owner's choice, Dec 2026): a list that comes with weights (a link or a list
 * saved by an earlier version of the page, a pasted or imported table) is
 * rewritten as percentages that keep the same chances (adjustTo100).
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
 *  - The panel: the list (a colour, a name, a percentage and a thin bar per
 *    slice, then "Add a slice" and the total), the list's tools, the options;
 *    then the launch button and the action tiles.
 *  - The board, left of the wheel on a computer: the panel's twin (same card,
 *    same top and bottom, same head, same foot: styles/workspace.css). Before
 *    the first spin, how the tool works in three steps and where the results
 *    will come; from the first spin on, the results, newest first, with Copy,
 *    CSV and Clear. Its foot: the one-tap examples while the list is one, the
 *    line of trust, and in season the Secret Santa. Under 1024 px there is no
 *    left column: the examples and the trust line stay in the panel and the
 *    results come after it.
 *  - From November to Christmas (isSantaSeason, read after the first paint):
 *    a Christmas raffle leads the examples, and one line at the foot of the
 *    board (under the examples on a phone) opens the Secret Santa of the
 *    language.
 *  - "Limited quantities" (a switch in "More options", off by default): each
 *    slice may get a quantity (empty: no limit) and each win takes one. A slice
 *    with none left leaves the wheel (once its ticket is closed) and the draw,
 *    stays in the list marked sold out, and the others keep their proportions
 *    (lib/weightedDraw.ts, drawFromStock: their percentages over their total).
 *    When nothing is left, the wheel says so calmly and offers "Reset
 *    quantities" (a click on it or on the launch button points there, never a
 *    confirm window); the reset is undone like any change of the list.
 *  - Kept on the device: the list (rwp:weighted-pro:v1, with the quantities
 *    and what is left of them) and the visitor's choices (rwp:weighted:ui). A
 *    link carries the list, the number of winners, the state of the switch and
 *    the quantities typed (never what is left).
 *  - What a new visitor sees: TOP_NAMES (i18n/weightedWords.ts), the most
 *    common first names of France and of the United States.
 */
import { useState, useMemo, useCallback, useRef, useEffect, useId, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { isSantaSeason, santaLink } from '@/i18n/nav';
import { Plus, Minus, X, Share2, Download, Upload, ClipboardList, ChevronDown, ChevronRight, Palette, Volume2, VolumeX, RotateCcw, RefreshCw, Check, Shuffle, Trash2, Lock, Copy } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { SpinningWheel, DEFAULT_COLORS, sliceColor } from '@/components/SpinningWheel';
import type { CardWheel } from '@/lib/shareCard';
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
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress, settingOf, settingInts } from '@/lib/shareLinks';
import { speakName } from '@/lib/speak';
import { cryptoShuffle } from '@/lib/cryptoRandom';
import { fairWords } from '@/i18n/fairWords';
import { shareWords } from '@/i18n/share';
import { WEIGHTED_WORDS, weightedWords, isWLang, type WLang, type WeightedWords, type ExampleList } from '@/i18n/weightedWords';
import { ODDS_SHOWN_BY_DEFAULT, MAX_QTY, adjustTo100, asQty, asStock, chances, decodeShared, drawFromStock, drawWinners, encodeShared, equalShares, parseList, simulate, stockLeft, sumsTo100, type SimResult, type Stock } from '@/lib/weightedDraw';
import { LOOK, LOOKS, isLook, type LookId } from '@/components/weighted/looks';
import '@/styles/workspace.css';
import '@/styles/weighted.css';
import '@/styles/weighted-looks.css';

// ───── Types and constants ──────────────────────────────────────────────────
interface Item {
  id: string;
  name: string;
  /** The percentage typed (the chance is this over the total: see the note under the list when the total is not 100). */
  weight: number;
  /** Limited quantities: the number last typed for this slice (its full stock). Left out: no limit. */
  qty?: number;
  /** What is left of that stock, 0 to `qty` (each win takes one). Left out with `qty`. */
  left?: number;
}
interface Snapshot { items: Item[]; winnersCount: number; stockOn: boolean }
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
/** The largest value a link, a saved list or a file may bring before it is rewritten as percentages. */
const MAX_RAW = 1_000_000;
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

/** A percentage as the list keeps it: from 0.01 to 100, two decimals at most. */
function clampPct(w: number): number {
  if (!Number.isFinite(w) || w <= 0) return 1;
  return Math.min(100, Math.max(0.01, Math.round(w * 100) / 100));
}
/** A value that comes from outside (a link, a saved list, a file), before it is read as a percentage or a weight. */
const clampRaw = (w: number) => (Number.isFinite(w) && w > 0 ? Math.min(MAX_RAW, w) : 1);

/**
 * The values of a list that arrives, as percentages: kept when they were
 * written as percentages (`percent`, or no word on it and a total of 100);
 * weights (an earlier version of the page had them) are rewritten as
 * percentages that add up to 100 and keep the same chances.
 */
function asPercentages(values: number[], percent: boolean | undefined): number[] {
  const kept = percent === true || (percent === undefined && sumsTo100(values));
  return (kept ? values : adjustTo100(values)).map(clampPct);
}

/** The items of an example, with its quantities if it has some. `fixed`: the same ids on the server and in the browser (the first render). */
const exampleItems = (ex: ExampleList, fixed = false): Item[] =>
  ex.map(([name, weight, qty], i) => ({ id: fixed ? `ex${i}` : uid(), name, weight, ...(qty ? { qty, left: qty } : {}) }));
/** The example comes with limited quantities (the prizes): it turns the switch on. */
const hasQty = (ex: ExampleList) => ex.some((row) => row[2] !== undefined);

const sameAs = (list: Item[], ex: ExampleList) =>
  list.length === ex.length && list.every((it, i) => it.name === ex[i][0] && it.weight === ex[i][1]);

/** What is left of a slice while quantities are limited: a number (0: none left), or null when it has no limit. */
const stockOf = (it: Item, on: boolean): Stock => (on && it.qty !== undefined ? Math.max(0, it.left ?? it.qty) : null);

// The examples earlier versions of the page opened with: never the visitor's own work either.
const OLD_EXAMPLES: readonly ExampleList[] = [
  // the first names the page opened with until 15 December 2026 (Marie, Jean, Mary, James)
  [['Marie', 40], ['Jean', 30], ['Mary', 20], ['James', 10]],
  [['Alice', 30], ['Bob', 20], ['Carol', 20], ['David', 10]],
  [['Alice', 40], ['Bob', 30], ['Carol', 20], ['David', 10]],
  [['Alice', 40], ['Bastien', 30], ['Chloé', 20], ['David', 10]],
  [['Ana', 40], ['Bruno', 30], ['Carmen', 20], ['Diego', 10]],
  [['Ana', 40], ['Bruno', 30], ['Camila', 20], ['Daniel', 10]],
  [['Anna', 40], ['Ben', 30], ['Clara', 20], ['David', 10]],
  [['Alessia', 40], ['Bruno', 30], ['Chiara', 20], ['Davide', 10]],
];
const ALL_WORDS = Object.values(WEIGHTED_WORDS);

/** One of the examples (of any language: the saved list is shared by the six pages), never edited. */
const isExample = (list: Item[]) =>
  OLD_EXAMPLES.some((ex) => sameAs(list, ex)) || ALL_WORDS.some((w) => sameAs(list, w.prizes) || sameAs(list, w.names) || sameAs(list, w.yesNo) || sameAs(list, w.xmas));

/** The two rows an emptied list starts again from. */
const isBlank = (list: Item[]) =>
  list.length === 2 && list[0].weight === list[1].weight
  && ALL_WORDS.some((w) => list[0].name === w.entry(1) && list[1].name === w.entry(2));

/** Nothing of the visitor's own yet: an example, or the two rows of an emptied list. */
const isStarter = (list: Item[]) => isExample(list) || isBlank(list);

/** The quantities are as an example leaves them: none and the switch off, or the prizes' own, full, the switch on. */
const stockAsExample = (list: Item[], on: boolean) => {
  if (!list.some((it) => it.qty !== undefined)) return !on;
  return on && ALL_WORDS.some((w) => sameAs(list, w.prizes)
    && list.every((it, k) => it.qty === w.prizes[k][2] && (it.left ?? it.qty) === it.qty));
};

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
function NumField({ value, onCommit, ariaLabel, locale, max, disabled = false, suffix, onEnter, row }: {
  value: number; onCommit: (n: number) => void; ariaLabel: string; locale: string; max: number; disabled?: boolean;
  /** The unit, after the number ("%"). */
  suffix?: string;
  onEnter?: () => void; row?: string;
}) {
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
    <span className={`wp-num${suffix ? ' has-suffix' : ''}`}>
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
          // (Ctrl+Enter / Cmd+Enter is the page's: it spins the wheel, see useSpinShortcut)
          if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); onEnter?.(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); step(1); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); step(-1); }
        }}
        onChange={(e) => {
          const raw = e.target.value.replace(',', '.').trim();
          if (!/^\d{0,3}\.?\d{0,2}$/.test(raw)) return;
          setText(e.target.value);
          const n = parseFloat(raw);
          if (Number.isFinite(n) && n > 0) onCommit(n);
        }}
        disabled={disabled}
        aria-label={ariaLabel}
      />
      {suffix && <span className="wp-num-suffix" aria-hidden="true">{suffix}</span>}
    </span>
  );
}

// ───── A quantity (limited quantities) ──────────────────────────────────────
/** The stock of a slice: shows what is left; takes a whole number of 1 or more (it becomes the slice's
 *  quantity and its stock), or nothing for no limit ("∞" in the empty field). The arrow keys move it by 1. */
function QtyField({ value, onCommit, ariaLabel, describedBy, disabled = false, onEnter, row }: {
  /** What is left (0 when none); undefined: no limit. */
  value: number | undefined;
  /** A number typed, or null when the field is emptied (no limit). */
  onCommit: (n: number | null) => void;
  ariaLabel: string; describedBy?: string; disabled?: boolean; onEnter?: () => void; row?: string;
}) {
  const show = (n: number | undefined) => (n === undefined ? '' : String(n));
  const [text, setText] = useState(show(value));
  const focused = useRef(false);
  // (a spin started from this field, Ctrl+Enter, disables it, which some browsers do without a
  // blur: what it shows afterwards is the stock, which the spin may have just taken one from)
  useEffect(() => { if (disabled) focused.current = false; }, [disabled]);
  useEffect(() => { if (!focused.current) setText(show(value)); }, [value]);
  const step = (d: number) => {
    // (nothing below 1 by the arrows; from "no limit", the up arrow starts at 1)
    if (d < 0 && (value === undefined || value <= 1)) return;
    const n = Math.min(MAX_QTY, Math.max(1, (value ?? 0) + d));
    if (n === value) return;
    setText(String(n));
    onCommit(n);
  };
  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className="wp-qty"
      value={text}
      placeholder="∞"
      data-qty={row}
      onFocus={(e) => { focused.current = true; e.target.select(); }}
      // (0, or anything that is not a number, goes back to what is left when the field is left)
      onBlur={() => { focused.current = false; setText(show(value)); }}
      onKeyDown={(e) => {
        // (Ctrl+Enter / Cmd+Enter is the page's: it spins the wheel)
        if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); onEnter?.(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); step(-1); }
      }}
      onChange={(e) => {
        const raw = e.target.value.trim();
        if (!/^\d{0,4}$/.test(raw)) return;
        setText(e.target.value);
        if (raw === '') onCommit(null);
        else if (parseInt(raw, 10) >= 1) onCommit(parseInt(raw, 10));
      }}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
    />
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
  // A new visitor: the four first names (TOP_NAMES), the same in the six languages.
  const [items, setItems] = useState<Item[]>(() => exampleItems(L.names, true));
  const [winnersCount, setWinnersCount] = useState(1);
  // ── Limited quantities (off: the tool as it always was) ──
  const [stockOn, setStockOn] = useState(false);
  // The slices on the wheel when it was spun (limited quantities): it keeps them while it turns and while
  // its ticket is open, a slice that has just run out included (the wheel keeps showing the winner it stopped on).
  const [heldIds, setHeldIds] = useState<string[] | null>(null);
  // What is left of the winner's prize, for its ticket (null: no limit, or several winners).
  const [ticketLeft, setTicketLeft] = useState<number | null>(null);
  // A spin asked for while nothing is left: the wheel's message is shown again and its button takes the focus.
  const [goneNudge, setGoneNudge] = useState(0);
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
  // The wheel as it stopped: the ticket's image card draws it.
  const [winStop, setWinStop] = useState<CardWheel | undefined>();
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
  const refillRef = useRef<HTMLButtonElement>(null);
  const hintedRef = useRef(false);
  // The visitor's own choice for the switch (none until they move it): the only thing kept on the device for it.
  const oddsChoice = useRef<boolean | undefined>(undefined);
  const hasSpunRef = useRef(false);
  const undoTimer = useRef<number>();
  const hintTimer = useRef<number>();
  const resultsUndoTimer = useRef<number>();
  const copiedTimer = useRef<number>();
  const pendingRef = useRef<{ names: string[]; ids: string[]; chance: number } | null>(null);
  const tabsId = useId();

  // The look and the sounds chosen in "Settings" (one choice for every wheel
  // of the site). Read after the first render, which must match the server's.
  const [savedConfig, setSavedConfig] = useCustomizeConfig();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const config = mounted ? savedConfig : DEFAULT_CONFIG;
  // The page's own look: its wheel's paint and its colours (a theme chosen in the
  // settings brings its own colours to the same paint).
  const [lookId, setLookId] = useState<LookId>(LOOK);
  useEffect(() => {
    // On a preview address only: ?da=<look> tries another one on.
    const asked = new URLSearchParams(window.location.search).get('da');
    if (!isLook(asked) || !/(^|\.)(pages\.dev|localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return;
    setLookId(asked);
    document.querySelector('[data-look]')?.setAttribute('data-look', asked);
  }, []);
  const look = LOOKS[lookId];
  const palette = config.theme === DEFAULT_CONFIG.theme ? look.colors : WHEEL_THEMES[config.theme]?.colors ?? DEFAULT_COLORS;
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

  // ── Limited quantities: what is still in the draw ──
  // (switch off: nothing is ever out, and everything below is what it always was)
  const outIds = useMemo(() => new Set(items.filter((i) => stockOf(i, stockOn) === 0).map((i) => i.id)), [items, stockOn]);
  /** The slices the next spin draws from: those with some left, or no limit. */
  const inDraw = useMemo(() => (outIds.size === 0 ? items : items.filter((i) => !outIds.has(i.id))), [items, outIds]);
  /** Nothing left to win: the wheel says so and offers to reset the quantities. */
  const allGone = stockOn && items.length >= 2 && inDraw.length === 0;
  /** Some stock has been won since the quantities were typed (or last reset): "Reset quantities" is offered. */
  const stockUsed = stockOn && items.some((i) => i.qty !== undefined && (i.left ?? i.qty) < i.qty);
  /** The stock left in all, in the total line: the sum of the limited slices (null when none is limited). */
  const stockTotal = stockOn && items.some((i) => i.qty !== undefined)
    ? items.reduce((s, i) => s + (stockOf(i, true) ?? 0), 0)
    : null;
  // ── Each slice's chance: its percentage over the total of the slices still in the draw ──
  const shares = useMemo(() => {
    const p = chances(items.map((i) => (outIds.has(i.id) ? 0 : i.weight)));
    return new Map(items.map((it, k) => [it.id, p[k]]));
  }, [items, outIds]);
  const colorOf = useMemo(() => new Map(items.map((it, k) => [it.id, sliceColor(palette, k, items.length)])), [items, palette]);
  const total = useMemo(() => items.reduce((s, i) => s + i.weight, 0), [items]);
  const totalIs100 = Math.abs(total - 100) < 0.05;
  // ── The slices on the wheel ──
  // Those in the draw. With limited quantities, the wheel keeps the slices it
  // was spun with until its ticket is closed: one that has just run out stays
  // (the wheel keeps showing the winner it stopped on), and nothing done in the
  // list meanwhile moves it. When nothing is left, the whole list, dimmed under
  // the message (the wheel keeps its place).
  const busy = isSpinning || winners.length > 0;
  const holding = busy && heldIds !== null;
  const ghost = allGone && !busy;
  const onWheel = useMemo(
    () => (holding ? items.filter((i) => heldIds.includes(i.id)) : ghost ? items : inDraw),
    [holding, heldIds, ghost, items, inDraw],
  );
  /** The chances on the wheel differ: the wheel is a weighted one. */
  const unequal = onWheel.some((i) => Math.abs(i.weight - onWheel[0].weight) > 1e-9);
  const canDraw = items.length >= 2;
  /** The most winners one draw can give: the slices (each wins once), or with limited quantities the stock left (a slice can come up again while some are left). */
  const maxWinners = stockOn
    ? Math.min(MAX_ENTRIES, stockLeft(inDraw.map((i) => i.weight), inDraw.map((i) => stockOf(i, true))))
    : items.length;
  const winnersNow = Math.max(1, Math.min(winnersCount, maxWinners));
  const participants = useMemo(() => onWheel.map((i) => ({ pseudo: i.name, weight: i.weight })), [onWheel]);
  // Each slice keeps its colour when others leave the wheel: the list's colours, in the wheel's order.
  const wheelColors = useMemo(
    () => (onWheel.length === items.length ? palette : onWheel.map((i) => colorOf.get(i.id) ?? palette[0])),
    [onWheel, items.length, palette, colorOf],
  );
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
  const live = useRef({ items, winnersCount, isSpinning, config, soundOn, shares, oddsShown, results, drawCount, lastWinners, stockOn, inDraw, maxWinners });
  live.current = { items, winnersCount, isSpinning, config, soundOn, shares, oddsShown, results, drawCount, lastWinners, stockOn, inDraw, maxWinners };

  // ── Opening: a shared wheel, a link that carries the list, or the saved list ──
  useEffect(() => {
    let ui: { odds?: unknown; more?: unknown; hinted?: unknown } = {};
    try { ui = JSON.parse(localStorage.getItem(UI_KEY) ?? '{}') ?? {}; } catch { /* private mode, or not ours */ }
    if (typeof ui.odds === 'boolean') { oddsChoice.current = ui.odds; setOddsShown(ui.odds); }
    if (ui.more === true) setMoreOpen(true);
    hintedRef.current = ui.hinted === true;

    // The switch: a link's own state first, then the visitor's remembered
    // choice (read just above), then ODDS_SHOWN_BY_DEFAULT (the first render).
    // (limited quantities: on with a list that has them on; off for any other list, old links and lists included)
    const apply = (list: Item[], opts: { winners?: number; percent?: boolean; odds?: boolean; stock?: boolean }) => {
      // (made with weights, or written before the unit was stored and not adding up to 100: the same chances, in percent)
      const values = asPercentages(list.map((i) => i.weight), opts.percent);
      setItems(list.map((it, k) => ({ ...it, weight: values[k] })));
      setWinnersCount(Math.max(1, Math.min(opts.stock ? MAX_ENTRIES : list.length, opts.winners ?? 1)));
      if (opts.odds !== undefined) setOddsShown(opts.odds);
      setStockOn(opts.stock === true);
    };
    /** A quantity a link brings: the slice starts with its full stock (a link never carries what is left). */
    const withQty = (qty: number | undefined) => (qty ? { qty, left: qty } : {});

    // /w/<id>: a wheel shared from the Share window
    const sharedId = sharedIdFromLocation();
    if (sharedId) {
      loadSharedWheel(sharedId).then((w) => {
        if (w) {
          // (the quantities travel beside the entries, one per entry in their order: 0 for no limit)
          const q = settingInts(w.settings, 'q', MAX_QTY);
          const list: Item[] = w.entries.slice(0, MAX_ENTRIES).map((e, k) => ({ id: uid(), name: e.pseudo.slice(0, 60), weight: clampRaw(e.weight), ...withQty(q?.[k]) }));
          const pm = settingOf<number>(w.settings, 'pm', 'number');
          const od = settingOf<number>(w.settings, 'od', 'number');
          apply(list, {
            winners: settingOf<number>(w.settings, 'wc', 'number'),
            percent: pm === undefined ? undefined : pm === 1,
            odds: od === undefined ? undefined : od === 1,
            stock: q !== undefined,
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
        shared.entries.map((e) => ({ id: uid(), name: e.name, weight: clampRaw(e.weight), ...withQty(e.qty) })),
        { winners: shared.winners, percent: shared.percent, odds: shared.odds, stock: shared.stock },
      );
      // The list is now this visitor's: a reload shows their changes, not the link's list.
      try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* the address stays */ }
      setLoaded(true);
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(LIST_KEY) ?? 'null') as { items?: unknown; winnersCount?: unknown; pctMode?: unknown; stock?: unknown } | null;
      if (saved && Array.isArray(saved.items) && saved.items.length > 0) {
        const list: Item[] = [];
        for (const raw of saved.items.slice(0, MAX_ENTRIES) as { name?: unknown; weight?: unknown; qty?: unknown; left?: unknown }[]) {
          if (!raw || typeof raw.name !== 'string' || typeof raw.weight !== 'number') continue;
          // (a list saved before the quantities existed has none: no limit)
          const qty = asQty(raw.qty);
          list.push({ id: uid(), name: raw.name.slice(0, 60), weight: clampRaw(raw.weight), ...(qty ? { qty, left: Math.min(qty, asStock(raw.left) ?? qty) } : {}) });
        }
        const stock = saved.stock === true;
        // An example saved by an earlier version of the page was never the visitor's work: the page keeps its own.
        // (an example whose stock has been used is not: that stock is the visitor's)
        if (list.length > 0 && !(isExample(list) && stockAsExample(list, stock))) {
          apply(list, {
            winners: typeof saved.winnersCount === 'number' ? saved.winnersCount : 1,
            percent: typeof saved.pctMode === 'boolean' ? saved.pctMode : undefined,
            stock,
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
      // (`pctMode: true`: an earlier version of the page, still open in another tab, reads the values as percentages)
      // (limited quantities: the quantity typed and what is left of it, per slice, and the switch; an
      // example's own quantities, untouched, are the example's)
      if (isStarter(items) && winnersCount === 1 && stockAsExample(items, stockOn)) localStorage.removeItem(LIST_KEY);
      else {
        localStorage.setItem(LIST_KEY, JSON.stringify({
          items: items.map(({ name, weight, qty, left }) => (qty === undefined ? { name, weight } : { name, weight, qty, left: left ?? qty })),
          winnersCount,
          pctMode: true,
          ...(stockOn ? { stock: true } : {}),
        }));
      }
    } catch { /* private mode, storage full */ }
  }, [items, winnersCount, stockOn, loaded]);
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
    return { items: now.items, winnersCount: now.winnersCount, stockOn: now.stockOn };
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
    setStockOn(b.stockOn);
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
    editList((prev) => prev.map((i) => (i.id === id ? { ...i, weight: clampPct(n) } : i)));
    // The first chance typed while the wheel hides the chances: say once where they can be seen.
    setHint((h) => (h === 'off' && !hintedRef.current && !live.current.oddsShown ? 'wait' : h));
  }, [editList]);

  /** A quantity typed: the slice's stock is now that many (null: no limit). */
  const updateQty = useCallback((id: string, n: number | null) => {
    editList((prev) => prev.map((i) => {
      if (i.id !== id) return i;
      if (n === null) return { id: i.id, name: i.name, weight: i.weight };
      const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(n)));
      return { ...i, qty, left: qty };
    }));
  }, [editList]);

  /** "Reset quantities": every stock back to the number last typed, at once, with Undo (no confirm window). */
  const refill = useCallback(() => {
    const before = snapshot();
    if (live.current.isSpinning) return;
    if (!before.items.some((i) => i.qty !== undefined && (i.left ?? i.qty) !== i.qty)) return;
    editList(before.items.map((i) => (i.qty !== undefined ? { ...i, left: i.qty } : i)));
    say(L.refilled, before);
  }, [editList, snapshot, say, L]);

  /** The switch "Limited quantities". Off keeps the quantities (and what is left of them) for when it is on again. */
  const toggleStock = useCallback((on: boolean) => {
    if (live.current.isSpinning) return;
    setStockOn(on);
    setSimResult(null);
  }, []);

  const addItem = useCallback(() => {
    const now = live.current;
    if (now.items.length >= MAX_ENTRIES || now.isSpinning) return;
    const sum = now.items.reduce((s, i) => s + i.weight, 0);
    // A new slice takes what is left up to 100 when something is left.
    const left = Math.round((100 - sum) * 100) / 100;
    const weight = left >= 0.01 ? left : 10;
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

  /** Replaces the whole list (an example, a pasted list, a file), with the way back when something of the visitor's is lost.
   *  `stock`: the state of "Limited quantities" the new list comes with (an example's own); left out, it stays. */
  const replaceList = useCallback((list: Item[], label: string, stock?: boolean) => {
    if (live.current.isSpinning || list.length === 0) return;
    const before = snapshot();
    setItems(list);
    setWinnersCount((c) => Math.max(1, Math.min(c, list.length)));
    if (stock !== undefined) setStockOn(stock);
    setLastWinners([]);
    setSimResult(null);
    if (isStarter(before.items) && stockAsExample(before.items, before.stockOn)) { window.clearTimeout(undoTimer.current); setUndo(null); }
    else say(label, before);
  }, [snapshot, say]);

  // (the prizes come with their quantities and turn them on: the feature shows itself; the other examples turn them off)
  const loadExample = useCallback((ex: ExampleList) => replaceList(exampleItems(ex), L.replaced, hasQty(ex)), [replaceList, L]);

  // A wheel the page offers in its text (an example: a link to "#s=…"), or a shared link pasted in
  // the address of the page already open: it takes the list's place at once, with the way back, and
  // the page goes back up to the wheel. (On arrival, the same links are read when the page opens.)
  useEffect(() => {
    const open = (hash: string): boolean => {
      const code = new URLSearchParams(hash.replace(/^#/, '')).get('s');
      const shared = code ? decodeShared(code, MAX_ENTRIES) : null;
      if (!shared || live.current.isSpinning) return false;
      const values = asPercentages(shared.entries.map((e) => clampRaw(e.weight)), shared.percent);
      replaceList(shared.entries.map((e, k) => ({ id: uid(), name: e.name, weight: values[k], ...(e.qty ? { qty: e.qty, left: e.qty } : {}) })), L.replaced, shared.stock === true);
      // (a wheel that has spun rests on its winner: a fresh one instead)
      if (hasSpunRef.current) { hasSpunRef.current = false; setWheelKey((k) => k + 1); }
      setWinners([]);
      setWinnersCount(Math.max(1, Math.min(shared.stock ? MAX_ENTRIES : shared.entries.length, shared.winners)));
      if (shared.odds !== undefined) setOddsShown(shared.odds);
      setView('wheel');
      const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#s="]');
      if (link && open(link.getAttribute('href') ?? '')) e.preventDefault();
    };
    const onHash = () => {
      if (!open(window.location.hash)) return;
      try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* the address stays */ }
    };
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('hashchange', onHash); };
  }, [replaceList, L]);

  /** Names with or without numbers (a pasted list, a file) as slices, with percentages:
   *  names alone share 100 equally; numbers written with "%", or adding up to 100, are
   *  percentages; other numbers are weights, rewritten as percentages with the same chances. */
  const fromEntries = useCallback((entries: { name: string; value: number | null; percent?: boolean }[]): Item[] => {
    const rows = entries.filter((e) => e.name.trim().length > 0).slice(0, MAX_ENTRIES);
    const values = rows.map((e) => e.value);
    const pcts = values.every((v) => v === null)
      ? equalShares(rows.length)
      : asPercentages(values.map((v) => clampRaw(v ?? 1)), rows.some((e) => e.percent) ? true : undefined);
    return rows.map((e, k) => ({ id: uid(), name: e.name.trim().slice(0, 60), weight: pcts[k] }));
  }, []);

  const pasteList = useCallback((text: string) => {
    replaceList(fromEntries(parseList(text, MAX_ENTRIES)), L.replaced);
  }, [fromEntries, replaceList, L]);

  // A list from a file (the menu of the panel, or the header's Import). A
  // table with a column of numbers keeps them; names alone get equal chances.
  const importEntries = useCallback((list: { pseudo: string; weight: number }[]) => {
    if (live.current.isSpinning) return;
    const plain = list.every((p) => p.weight === 1);
    const next = fromEntries(list.map((p) => ({ name: p.pseudo, value: plain ? null : p.weight })));
    if (next.length === 0) { say(L.importedNone, null); return; }
    replaceList(next, L.imported(next.length));
    if (isStarter(live.current.items)) say(L.imported(next.length), null);
  }, [fromEntries, replaceList, say, L]);
  useHeaderImport(importEntries);
  const importFile = useCallback(async (file: File) => {
    let entries: { pseudo: string; weight: number }[] = [];
    try { entries = await readListFile(file); } catch { /* not a file this page can read */ }
    if (entries.length === 0) say(L.importedNone, null);
    else importEntries(entries);
  }, [importEntries, say, L]);

  const rewrite = useCallback((weightsOf: (list: Item[]) => number[], label: string) => {
    const before = snapshot();
    if (live.current.isSpinning) return;
    const next = adjustTo100(weightsOf(before.items));
    if (next.every((v, k) => v === before.items[k].weight)) return;
    editList(before.items.map((it, k) => ({ ...it, weight: clampPct(next[k]) })));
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
    const first = uid();
    setItems([{ id: first, name: L.entry(1), weight: 50 }, { id: uid(), name: L.entry(2), weight: 50 }]);
    setWinnersCount(1);
    setLastWinners([]);
    setSimResult(null);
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
    const count = Math.max(1, Math.min(now.winnersCount, now.maxWinners));
    // THE draw: the same call, with the same numbers, whether the wheel shows the odds or hides them.
    // With limited quantities: among the slices that have some left, each win taking one (several
    // winners are that many spins: a slice can come up again while some are left, never more than that).
    const order = now.stockOn
      ? drawFromStock(now.items.map((i) => i.weight), now.items.map((i) => stockOf(i, true)), count).order
      : drawWinners(now.items.map((i) => i.weight), count);
    // Nothing left to win: no spin, and no confirm window either; the wheel says so again and
    // its "Reset quantities" takes the focus.
    if (order.length === 0) { setGoneNudge((n) => n + 1); return; }
    const first = now.items[order[0]];
    setHeldIds(now.stockOn ? now.inDraw.map((i) => i.id) : null);
    pendingRef.current = {
      names: order.map((k) => now.items[k].name),
      ids: order.map((k) => now.items[k].id),
      chance: now.shares.get(first.id) ?? 0,
    };
    // (the wheel holds the slices of the draw: the winner's place among them)
    setLandOn(Math.max(0, now.inDraw.findIndex((i) => i.id === first.id)));
    setView('wheel');
    setWinners([]);
    setTicketChance(null);
    setIsSpinning(true);
    // (the results cleared a moment ago can no longer come back: a new list of results starts)
    window.clearTimeout(resultsUndoTimer.current);
    setResultsUndo(null);
  }, []);

  const launching = useRef(false);
  const handleDraw = useCallback(() => {
    if (launching.current || live.current.isSpinning || live.current.items.length < 2) return;
    launching.current = true;
    // The click is answered first: the browser paints the button pressed, then the page changes state
    // and the wheel starts (all at once, a slow phone showed nothing for a third of a second).
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      launching.current = false;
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
    };
    window.requestAnimationFrame(() => window.setTimeout(start, 0));
    window.setTimeout(start, 90); // a tab that paints nothing (in the background)
  }, [startSpin]);

  const videoDoneRef = useRef<(winner: string, color?: string) => void>(() => {});
  const handleComplete = useCallback((fromWheel: string[], color?: string, stop?: CardWheel) => {
    const now = live.current;
    const drawn = pendingRef.current;
    pendingRef.current = null;
    const names = drawn?.names ?? fromWheel;
    hasSpunRef.current = true;
    // Limited quantities: each win takes one from its slice's stock. A slice that runs out
    // stays on the wheel until its ticket is closed (heldIds); its ticket says what is left.
    let leftAfter: number | null = null;
    if (now.stockOn && drawn) {
      const took = new Map<string, number>();
      for (const id of drawn.ids) took.set(id, (took.get(id) ?? 0) + 1);
      setItems((prev) => prev.map((it) => {
        const n = took.get(it.id);
        return n && it.qty !== undefined ? { ...it, left: Math.max(0, (it.left ?? it.qty) - n) } : it;
      }));
      setSimResult(null);
      const won = names.length === 1 ? now.items.find((i) => i.id === drawn.ids[0]) : undefined;
      if (won && won.qty !== undefined) leftAfter = Math.max(0, (won.left ?? won.qty) - 1);
    }
    setTicketLeft(leftAfter);
    setWinColor(color);
    setWinStop(stop);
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
  // Not with limited quantities: there each win already takes one from the stock, and
  // this would delete the whole line with what is left of it.
  const afterWinners = useMemo(() => items.filter((i) => !winners.includes(i.name)), [items, winners]);
  const canRemoveWinners = config.showRemoveButton && !stockOn && winners.length > 0 && afterWinners.length >= 2;

  // A wheel that has been spun rests on its winner. When slices leave it or come back
  // because of the stock (one that ran out once its ticket is closed, the quantities
  // reset, the switch moved), the others take new sizes under the same pointer, which
  // would then name someone else: a fresh wheel instead (as for "Show the odds"),
  // decided once the wheel is free again. (Slices added or removed in the list are
  // not "out": the wheel takes them as it always did.)
  const wheelOut = items.filter((i) => !onWheel.includes(i)).map((i) => i.id).join(' ') + (ghost ? ' |all' : '');
  const wheelOutRef = useRef(wheelOut);
  useEffect(() => {
    if (holding || wheelOutRef.current === wheelOut) return;
    wheelOutRef.current = wheelOut;
    if (hasSpunRef.current && !live.current.isSpinning) { hasSpunRef.current = false; setWheelKey((k) => k + 1); }
  }, [wheelOut, holding]);

  // A spin asked for when nothing is left: the message on the wheel comes again, and the
  // focus goes to the way out of it.
  useEffect(() => {
    if (goneNudge > 0) refillRef.current?.focus({ preventScroll: true });
  }, [goneNudge]);
  // (its button leaves with what it resets: the focus goes to the launch button, ready to spin)
  const refillAndFocus = useCallback(() => { refill(); focusLaunch(); }, [refill, focusLaunch]);
  // (nothing left: the wheel itself, where the message is)
  useEffect(() => { if (ghost) setView('wheel'); }, [ghost]);
  const handleRemoveAndRespin = useCallback(() => {
    if (isSpinning || !canRemoveWinners) return;
    setItems(afterWinners);
    setWinnersCount((c) => Math.min(c, afterWinners.length));
    setWinners([]);
    window.setTimeout(startSpin, 100);
  }, [isSpinning, canRemoveWinners, afterWinners, startSpin]);

  // ── The simulator: the function of the draw, 10 000 times ──
  const runSim = useCallback(() => {
    if (isSimulating || !canDraw || allGone) return;
    setIsSimulating(true);
    // let the button say "Running…" before the count
    window.setTimeout(() => {
      // (the next spin's odds: a slice with none left weighs nothing)
      const now = live.current;
      setSimResult(simulate(now.items.map((i) => (stockOf(i, now.stockOn) === 0 ? 0 : i.weight)), SIM_RUNS));
      setIsSimulating(false);
    }, 16);
  }, [isSimulating, canDraw, allGone]);

  // ── Export, share ──
  // UTF-8 with a BOM (Excel reads accents right), ";" and decimal commas where
  // Excel expects them (fr, de, es, it, pt), "," and decimal points in English.
  const exportCsv = useCallback(() => {
    const { sep, num, cell, text, save } = csvKit(wlang);
    const ts = new Date().toISOString();
    // (limited quantities: two more columns, the quantity typed and what is left; empty for no limit)
    const rows = [
      [...L.csvHead, ...(stockOn ? L.csvQty : [])].map((h) => cell(h)).join(sep),
      ...items.map((i) => [
        ts,
        text(i.name),
        num(String(i.weight)),
        num(((shares.get(i.id) ?? 0) * 100).toFixed(2)),
        lastWinners.includes(i.name) ? L.yes : L.no,
        ...(stockOn ? [i.qty === undefined ? '' : String(i.qty), i.qty === undefined ? '' : String(stockOf(i, true))] : []),
      ].join(sep)),
    ];
    save(rows, L.csvFile, ts);
  }, [items, shares, lastWinners, stockOn, L, wlang]);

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

  /** The link that carries the list itself: nothing is stored anywhere. With limited quantities, the
   *  quantities typed travel too (never what is left: whoever opens it starts with full stock). */
  const localLink = () => {
    const code = encodeShared({
      entries: items.map((i) => ({ name: i.name, weight: i.weight, ...(stockOn && i.qty !== undefined ? { qty: i.qty } : {}) })),
      winners: winnersCount,
      percent: true,
      odds: oddsShown,
      stock: stockOn,
    });
    return `${window.location.origin}${window.location.pathname}#s=${code}`;
  };
  // The short link keeps a name and a weight per entry, and drops the nameless ones: the quantities go
  // in its settings, one per entry in the same order (0: no limit), so the entries are taken the same way.
  const shareItems = items.filter((i) => i.name.trim().length > 0);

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
    canSpin: canDraw && !stageLocked && !allGone,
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
  // (the slices still in the draw, with their recomputed chances)
  const pieSlices = useMemo(
    () => inDraw.map((i) => ({ name: i.name || '—', share: shares.get(i.id) ?? 0, color: colorOf.get(i.id) ?? '#888' })),
    [inDraw, shares, colorOf],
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
        {([...(xmasSeason ? [[L.exXmas, L.xmas] as const] : []), [L.exNames, L.names], [L.exPrizes, L.prizes], [L.exYesNo, L.yesNo]] as const).map(([word, ex]) => (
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

  // Where the draw is made, and the way to the method (rendered twice, one copy hidden, like the examples).
  const trustLine = (where: 'panel' | 'board') => (
    <p className={`wp-trust is-${where}`}>
      <Lock aria-hidden="true" />
      <span>{L.trust} <a href="#method">{L.trustLink}</a></span>
    </p>
  );

  // What lies behind the wheel, for the look to paint (styles/weighted-looks.css):
  // the colours of the slices as the wheel shows them (hidden odds: equal
  // ones), its angle once it has stopped, and the winner's colour, alone while
  // the ticket is open.
  const light = useMemo(() => {
    const n = onWheel.length;
    if (n === 0) return null;
    const sum = onWheel.reduce((s, i) => s + i.weight, 0) || 1;
    let at = 0;
    const stops = onWheel.map((i) => {
      const from = at;
      at += oddsShown ? (i.weight / sum) * 100 : 100 / n;
      return `${colorOf.get(i.id) ?? '#888'} ${from.toFixed(2)}% ${at.toFixed(2)}%`;
    });
    return (
      <span
        className={`wp-light${isSpinning ? ' is-turning' : ''}${ticketOpen ? ' is-won' : ''}`}
        style={{ '--light': `conic-gradient(${stops.join(', ')})`, '--turn': `${(winStop?.rotation ?? 0).toFixed(3)}rad`, '--won': winColor ?? 'transparent' } as CSSProperties}
      />
    );
  }, [onWheel, oddsShown, colorOf, isSpinning, ticketOpen, winStop, winColor]);

  // Hidden odds: what the wheel does not say, said beside the switch.
  const caption = unequal ? L.capWeighted : L.capEqual;
  // Under the winner's name. Odds shown: the chance that slice had (never
  // printed while the switch is off). Odds hidden and unequal: the caption of
  // the band, which the ticket covers on a small window: a ticket, and a
  // picture of it, never pass a weighted wheel off as an even one.
  const oddsNote = oddsShown
    ? (ticketChance !== null ? L.chanceNote(fmtPct(ticketChance)) : undefined)
    : (unequal ? L.capWeighted : undefined);
  // Limited quantities, first line: what is left of that prize ("4 left", or "The last one!").
  const stockNote = ticketLeft === null ? undefined : ticketLeft === 0 ? L.lastOne : L.leftN(ticketLeft);
  // Under the total: what the draw does once a slice has none left.
  const stockLine = allGone ? L.allGone : outIds.size > 0 ? L.recomputed : '';
  const ticketNote = [stockNote, oddsNote].filter(Boolean).join('\n') || undefined;

  return (
    <div className="ws-bleed wp">
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {shareOpen && (
        <ShareDialog
          open
          onClose={() => setShareOpen(false)}
          lang={wlang}
          entries={shareItems.map((i) => ({ pseudo: i.name, weight: i.weight }))}
          settings={{
            p: window.location.pathname, wc: winnersCount, pm: 1, od: oddsShown ? 1 : 0,
            ...(stockOn ? { q: shareItems.map((i) => i.qty ?? 0) } : {}),
          }}
          fallbackUrl={localLink()}
        />
      )}
      {video.dialog}
      {customizeOpen && <CustomizePanel config={config} onChange={setSavedConfig} onClose={() => setCustomizeOpen(false)} ownColors={look.colors} />}
      {pasteOpen && <PasteDialog L={L} onClose={() => setPasteOpen(false)} onReplace={pasteList} />}

      <div className="ws is-fit has-board">
        {/* The wheel, as large as the screen allows; the pie and the simulator take its place when chosen */}
        <section ref={stageRef} className="ws-stage">
          <div
            className={`wp-views${view !== 'wheel' ? ' is-alt' : ''}${ghost ? ' is-gone' : ''}`}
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
              // (a click on the wheel always does something: when nothing is left, it points to "Reset quantities")
              onSpin={handleDraw}
              onTick={soundOn && config.spinSoundEnabled ? () => playTick(config.tickSound, config.spinSoundVolume / 100) : undefined}
              colors={wheelColors}
              skin={look.skin}
              frame={light}
              borderStyle={config.borderStyle}
              spinDuration={config.spinDuration}
              wheelShape={config.wheelShape}
              hubTheme={config.hubTheme}
              clickToSpinLabel={t.clickToSpin}
              clickToSpinSub={t.clickToSpinSub}
              keysHint
              // (nothing left: a still wheel)
              idleAnimation={ghost ? false : undefined}
              // The hub says "spin": nothing is written over the names.
              invite={false}
            />
            {/* Nothing left to win: a calm message on the dimmed wheel, and the way back. No
                confirm window anywhere: the launch button and a click on the wheel bring the
                focus here, and the reset itself can be undone. */}
            {ghost && (
              <div className="wp-gone">
                <div className="wp-gone-card" role="group" aria-labelledby={`${tabsId}-gone`}>
                  <p key={goneNudge} id={`${tabsId}-gone`} className={`wp-gone-title${goneNudge > 0 ? ' is-nudged' : ''}`}>{L.allGone}</p>
                  <button ref={refillRef} type="button" className="wp-btn is-strong wp-gone-btn" onClick={refillAndFocus} disabled={isSpinning} aria-describedby={`${tabsId}-gone`}>
                    <RefreshCw aria-hidden="true" />
                    {L.refill}
                  </button>
                </div>
              </div>
            )}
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
                  <button type="button" className="wp-btn is-strong" onClick={runSim} disabled={isSimulating || !canDraw || allGone}>
                    {isSimulating ? L.simRunning : L.simRun(runs)}
                  </button>
                  {simResult && (
                    <div className="wp-sim-out" role="status">
                      <p className="wp-sim-head">
                        <b>{L.simHead(runs)}</b>
                        <span>{L.simObserved} · {L.simExpected}</span>
                      </p>
                      <ul>
                        {/* (the slices of the draw: one with none left is not counted) */}
                        {items.map((item, i) => (simResult.expected[i] > 0 && (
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
                        )))}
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
              entries={onWheel.length}
              accent={winColor}
              drawNumber={drawCount}
              note={ticketNote}
              wheel={winStop}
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
                      // Leaving the wheel would take the turning wheel off the page; nothing left to draw: nothing to chart.
                      disabled={!oddsShown || ((stageLocked || allGone) && v.id !== 'wheel')}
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
                  <p>{L.hintPct}</p>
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

            {/* One line per slice, on one grid with the total under it: its colour, its name, its
                percentage, a cross. Along the bottom of the line, a thin bar as long as the slice's
                real chance, in its colour: the list reads as a small chart whatever the wheel shows. */}
            {/* Limited quantities: one more column, between the name and the percentage: the
                stock of the slice (empty: no limit), with its word over it. A slice with none
                left stays in its place, greyed, marked sold out; its bar is gone (its chance is 0). */}
            <div className={`wp-list${stockOn ? ' has-stock' : ''}`}>
              {stockOn && (
                <>
                  <p className="wp-cols" aria-hidden="true"><span>{L.qtyHead}</span></p>
                  <p id={`${tabsId}-qtyhelp`} className="sr-only">{L.qtyBlank}</p>
                </>
              )}
              <ul className="wp-rows" ref={listRef} aria-label={L.listTitle}>
                {items.map((item, idx) => {
                  const share = shares.get(item.id) ?? 0;
                  const isLast = idx === items.length - 1;
                  const label = item.name || L.entry(idx + 1);
                  const out = outIds.has(item.id);
                  const outId = `${tabsId}-out-${item.id}`;
                  return (
                    <li key={item.id} className={`wp-row${out ? ' is-out' : ''}`} style={{ '--c': colorOf.get(item.id) ?? 'hsl(var(--muted-foreground))', '--p': `${share * 100}%` } as CSSProperties}>
                      <span className="wp-dot" aria-hidden="true" />
                      <input
                        type="text"
                        className="wp-name"
                        value={item.name}
                        data-name={item.id}
                        onChange={(e) => updateName(item.id, e.target.value)}
                        onKeyDown={(e) => {
                          // (Ctrl+Enter / Cmd+Enter is the page's: it spins the wheel)
                          if (e.key !== 'Enter' || e.ctrlKey || e.metaKey) return;
                          e.preventDefault();
                          listRef.current?.querySelector<HTMLInputElement>(`input[data-${stockOn ? 'qty' : 'chance'}="${item.id}"]`)?.focus();
                        }}
                        disabled={isSpinning}
                        placeholder={L.namePh}
                        maxLength={60}
                        autoComplete="off"
                        aria-label={L.nameAria(idx + 1)}
                        aria-describedby={out ? outId : undefined}
                      />
                      {out && <span className="wp-out-tag" id={outId}>{L.soldOut}</span>}
                      {stockOn && (
                        <QtyField
                          value={stockOf(item, true) ?? undefined}
                          onCommit={(n) => updateQty(item.id, n)}
                          ariaLabel={L.qtyAria(label)}
                          describedBy={`${out ? `${outId} ` : ''}${tabsId}-qtyhelp`}
                          disabled={isSpinning}
                          row={item.id}
                          // Enter goes down the column of quantities
                          onEnter={() => {
                            if (isLast) return;
                            listRef.current?.querySelector<HTMLInputElement>(`input[data-qty="${items[idx + 1].id}"]`)?.focus();
                          }}
                        />
                      )}
                      <NumField
                        value={item.weight}
                        onCommit={(n) => updateWeight(item.id, n)}
                        ariaLabel={L.pctAria(label)}
                        locale={locale}
                        max={100}
                        disabled={isSpinning}
                        suffix="%"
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
              {/* The last line of the list: "Add a slice", and the total in the column it adds
                  up (its number under the numbers, its mark under the crosses). The draw never
                  waits for a total of 100: the wheel keeps the proportions; one quiet line under
                  the total says so and offers to rewrite the numbers. */}
              <div className="wp-last">
                {/* (its full words where the panel is wide enough for them and the total) */}
                <button type="button" className="wp-add" onClick={addItem} disabled={isSpinning || items.length >= MAX_ENTRIES} aria-label={L.add} title={items.length >= MAX_ENTRIES ? L.addMax(MAX_ENTRIES) : undefined}>
                  <Plus aria-hidden="true" />
                  <span className="is-long">{L.add}</span>
                  <span className="is-short">{L.addShort}</span>
                </button>
                <p className={`wp-sum${totalIs100 ? ' is-ok' : ' is-off'}`}>
                  {/* ("=" in a narrow panel) */}
                  <span className="wp-sum-label"><span className="is-long">{L.totalLabel}</span><span className="is-short" aria-hidden="true">=</span></span>
                  {/* (limited quantities: the stock left in all, under its column; "∞" when nothing is limited) */}
                  {stockOn && (
                    <span className="wp-sum-stock">
                      <span aria-hidden="true">{stockTotal === null ? '∞' : stockTotal.toLocaleString(locale)}</span>
                      <span className="sr-only">{L.stockLeftSr(stockTotal)}</span>
                    </span>
                  )}
                  <b>{fmt(total, 2)}</b>
                  <span className="wp-sum-unit">%</span>
                  <i aria-hidden="true">{totalIs100 && <Check />}</i>
                </p>
              </div>
              {!totalIs100 && (
                <div className="wp-off" role="status">
                  <p><b>{total < 100 ? L.missing(`${fmt(100 - total, 2)}${L.pct}`) : L.extra(`${fmt(total - 100, 2)}${L.pct}`)}</b> {L.totalNote}</p>
                  <button type="button" className="wp-fix" onClick={adjust} disabled={isSpinning}>{L.adjust}</button>
                </div>
              )}
              {/* Limited quantities: once a slice has none left, one quiet line says what the draw
                  does now; when nothing is left at all, that. Said aloud by a status that is there
                  from the switch on (a live region added with its words is not always read). */}
              {stockOn && stockLine && <p className="wp-stock-note" aria-hidden="true">{stockLine}</p>}
              {stockOn && <p className="sr-only" role="status">{stockLine}</p>}
            </div>

            {/* The list's tools: small buttons, each with its word ("Reset quantities" once some stock
                has been won: at once, with Undo) */}
            <div className="wp-tools" role="group" aria-label={L.toolsAria}>
              <button type="button" onClick={shuffleList} disabled={isSpinning}><Shuffle aria-hidden="true" /><span>{L.shuffle}</span></button>
              <button type="button" onClick={sortList} disabled={isSpinning} title={L.sortAria}><SortIcon /><span>{L.sort}</span></button>
              <button type="button" onClick={clearList} disabled={isSpinning}><Trash2 aria-hidden="true" /><span>{L.clear}</span></button>
              {stockUsed && (
                <button type="button" className="wp-refill" onClick={refillAndFocus} disabled={isSpinning}><RefreshCw aria-hidden="true" /><span>{L.refill}</span></button>
              )}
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
                  <button type="button" onClick={() => setWinnersCount(Math.min(maxWinners, winnersNow + 1))} disabled={isSpinning || winnersNow >= maxWinners} aria-label={L.more}>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {winnersNow > 1 && <p className="wp-opt-note">{stockOn ? L.winnersNoteStock : L.winnersNote}</p>}

              {/* (a mark on the closed group while something inside is on: the quantities) */}
              <button type="button" className="wp-more" aria-expanded={moreOpen} aria-controls={`${tabsId}-more`} onClick={() => setMoreOpen((o) => !o)}>
                {stockOn && !moreOpen ? (
                  <span className="has-mark">
                    {L.moreOptions}
                    <span className="wp-more-mark" title={L.stockLabel}><span className="sr-only">{L.stockLabel}</span></span>
                  </span>
                ) : (
                  <span>{L.moreOptions}</span>
                )}
                <ChevronDown aria-hidden="true" />
              </button>
              {moreOpen && (
                <div id={`${tabsId}-more`} className="wp-more-body">
                  {/* Limited quantities: off by default (the tool as it always was); on, each line
                      gets its stock. Label left, switch right, the whole line toggles it. */}
                  <label className="wp-opt wp-stock-opt">
                    <span className="wp-opt-label">{L.stockLabel}</span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={stockOn}
                      // (locked while the wheel turns or its ticket is open, like "Show the odds")
                      disabled={stageLocked}
                      aria-describedby={`${tabsId}-stockhelp`}
                      onChange={(e) => toggleStock(e.target.checked)}
                    />
                  </label>
                  <p id={`${tabsId}-stockhelp`} className="wp-opt-note wp-stock-help">{L.stockHelp}</p>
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

            {/* Trust, beside the tool (charter, rule 17): where the draw is made, and the way to the
                method. On a computer it is the board's last line (beside the wheel); here on a phone. */}
            {trustLine('panel')}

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

        {/* The board: the column left of the wheel on a computer, the panel's twin (the first
            column of the frame, which stood empty): the same card, the same top and bottom, a
            head, a body and a foot on the panel's rows (styles/workspace.css). Written after
            the panel: the wheel and the list come first for the keyboard and for a screen
            reader, and where the page is one column (under 1024 px) the results follow the list.
            Before the first spin: how the tool works, in three steps, then the place where the
            results will come. From the first spin on: the results, newest first; emptied, it
            says so in the list's place and offers the way back. In its foot, in both states:
            the examples while the list is one, the Secret Santa in season, the line of trust. */}
        <aside className={`wp-board ws-board${boardResults ? ' is-results' : ''}`} aria-labelledby={`${tabsId}-board`}>
          <div className="wp-board-card ws-board-card">
            <div className="wp-board-head ws-board-head">
              <h2 className="wp-title" id={`${tabsId}-board`}>
                {boardResults ? L.resultsTitle : L.howTitle}
                {results.length > 0 && <span className="wp-count" aria-label={L.resultsCount(results.length)}>{results.length}</span>}
              </h2>
            </div>
            <div className="wp-board-body ws-board-body">
              {!boardResults ? (
                <>
                  <ol className="wp-board-main wp-steps" role="list">
                    {L.steps.map((step) => <li key={step}><p>{step}</p></li>)}
                  </ol>
                  {/* where the winners will be written: one quiet line, the list grows from it */}
                  <div className="ws-board-wait">
                    <b>{L.resultsTitle}</b>
                    <i aria-hidden="true" />
                    <small>{L.resultsEmpty}</small>
                  </div>
                </>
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
                    <p>{L.resultsEmpty}</p>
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
            </div>
            <div className="wp-board-foot ws-board-foot">
              {examples('board')}
              {santaLine('board')}
              {trustLine('board')}
            </div>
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
