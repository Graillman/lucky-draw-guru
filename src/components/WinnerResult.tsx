import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Copy, Share2, Check, Twitter, X, RotateCw, AlertCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";
import { LANG_META } from "@/i18n/langs";
import type { CardWheel } from "@/lib/shareCard";
import { useShareImage } from "@/components/ShareImageButton";

// Words and date format printed on the result ticket.
const TICKET_TEXT: Record<string, { date: string; time: string; entries: string; backups: string; locale: string }> = {
  en: { date: "Date", time: "Time", entries: "Entries", backups: "Backups, in order", locale: "en-US" },
  fr: { date: "Date", time: "Heure", entries: "Entrées", backups: "Suppléants, dans l'ordre", locale: "fr-FR" },
  es: { date: "Fecha", time: "Hora", entries: "Entradas", backups: "Suplentes, por orden", locale: "es-ES" },
  de: { date: "Datum", time: "Uhrzeit", entries: "Einträge", backups: "Nachrücker, der Reihe nach", locale: "de-DE" },
  pt: { date: "Data", time: "Hora", entries: "Entradas", backups: "Suplentes, por ordem", locale: "pt-BR" },
  it: { date: "Data", time: "Ora", entries: "Partecipanti", backups: "Riserve, in ordine", locale: "it-IT" },
};

// The banner of the winning ticket (one winner, several), the word before the
// draw number on its stub, and the name of the key that spins again.
const WIN_TEXT: Record<string, { one: string; many: string; draw: string; key: string }> = {
  en: { one: "Winner!", many: "Winners!", draw: "Draw", key: "Space" },
  fr: { one: "Gagnant !", many: "Gagnants !", draw: "Tirage", key: "Espace" },
  es: { one: "¡Ganador!", many: "¡Ganadores!", draw: "Sorteo", key: "Espacio" },
  de: { one: "Gewinner!", many: "Gewinner!", draw: "Ziehung", key: "Leertaste" },
  pt: { one: "Vencedor!", many: "Vencedores!", draw: "Sorteio", key: "Espaço" },
  it: { one: "Vincitore!", many: "Vincitori!", draw: "Estrazione", key: "Spazio" },
  ja: { one: "当選！", many: "当選！", draw: "抽選", key: "スペース" },
  ko: { one: "당첨!", many: "당첨!", draw: "추첨", key: "스페이스" },
  zh: { one: "中奖！", many: "中奖！", draw: "抽奖", key: "空格" },
  ru: { one: "Победитель!", many: "Победители!", draw: "Розыгрыш", key: "Пробел" },
  uk: { one: "Переможець!", many: "Переможці!", draw: "Розіграш", key: "Пробіл" },
  pl: { one: "Zwycięzca!", many: "Zwycięzcy!", draw: "Losowanie", key: "Spacja" },
  cs: { one: "Vítěz!", many: "Vítězové!", draw: "Losování", key: "Mezerník" },
  ro: { one: "Câștigător!", many: "Câștigători!", draw: "Extragere", key: "Spațiu" },
  tr: { one: "Kazanan!", many: "Kazananlar!", draw: "Çekiliş", key: "Boşluk" },
  nl: { one: "Winnaar!", many: "Winnaars!", draw: "Trekking", key: "Spatie" },
  sv: { one: "Vinnare!", many: "Vinnare!", draw: "Dragning", key: "Mellanslag" },
  id: { one: "Pemenang!", many: "Pemenang!", draw: "Undian", key: "Spasi" },
  vi: { one: "Người thắng!", many: "Người thắng!", draw: "Lượt quay", key: "Phím cách" },
  th: { one: "ผู้ชนะ!", many: "ผู้ชนะ!", draw: "การสุ่ม", key: "Spacebar" },
  hi: { one: "विजेता!", many: "विजेता!", draw: "ड्रॉ", key: "स्पेस" },
  ar: { one: "الفائز!", many: "الفائزون!", draw: "السحب", key: "مسافة" },
};

// The number of the draw on the stub, as each language writes it ("#3" for the others).
const DRAW_NO: Record<string, (n: number) => string> = {
  en: (n) => `#${n}`,
  fr: (n) => `n° ${n}`,
  es: (n) => `n.º ${n}`,
  de: (n) => `Nr. ${n}`,
  pt: (n) => `nº ${n}`,
  it: (n) => `n. ${n}`,
};

// The text that Copy, Share and X send, which creators paste on their posts:
// its last line, the end of the post on X, and the colon after "Winner".
const SHARE_TEXT: Record<string, { pickedOn: string; tweetTail: string; colon: string }> = {
  en: { pickedOn: "🎲 Picked on realwheelpicker.com (cryptographically fair)", tweetTail: "Drawn with cryptographic randomness on realwheelpicker.com.", colon: ":" },
  fr: { pickedOn: "🎲 Tiré au sort sur realwheelpicker.com (hasard cryptographique)", tweetTail: "Tiré au sort avec un hasard cryptographique sur realwheelpicker.com.", colon: " :" },
  es: { pickedOn: "🎲 Sorteado en realwheelpicker.com (azar criptográfico)", tweetTail: "Sorteado con azar criptográfico en realwheelpicker.com.", colon: ":" },
  de: { pickedOn: "🎲 Ausgelost auf realwheelpicker.com (kryptografischer Zufall)", tweetTail: "Mit kryptografischem Zufall auf realwheelpicker.com ausgelost.", colon: ":" },
  pt: { pickedOn: "🎲 Sorteado no realwheelpicker.com (aleatoriedade criptográfica)", tweetTail: "Sorteado com aleatoriedade criptográfica no realwheelpicker.com.", colon: ":" },
  it: { pickedOn: "🎲 Estratto su realwheelpicker.com (casualità crittografica)", tweetTail: "Estratto con casualità crittografica su realwheelpicker.com.", colon: ":" },
};

// Written on the Copy or Share button when the clipboard refuses the text,
// and what to do then (read out, and shown when the pointer rests on it).
const COPY_FAIL: Record<string, { label: string; hint: string }> = {
  en: { label: "Couldn't copy", hint: "The browser blocked the clipboard: select the names on the ticket and copy them by hand." },
  fr: { label: "Copie impossible", hint: "Le navigateur a bloqué le presse-papiers : sélectionnez les noms sur le ticket et copiez-les à la main." },
  es: { label: "No se pudo copiar", hint: "El navegador bloqueó el portapapeles: selecciona los nombres del ticket y cópialos a mano." },
  de: { label: "Kopieren fehlgeschlagen", hint: "Der Browser hat die Zwischenablage blockiert: Namen auf dem Ticket markieren und von Hand kopieren." },
  pt: { label: "Não foi possível copiar", hint: "O navegador bloqueou a área de transferência: selecione os nomes no bilhete e copie-os manualmente." },
  it: { label: "Copia non riuscita", hint: "Il browser ha bloccato gli appunti: seleziona i nomi sul biglietto e copiali a mano." },
};

// Colours: the ticket takes the colour of the winning slice, in any CSS
// syntax the wheels use (hex, rgb(), hsl() with commas or spaces, a name…).
type RGB = [number, number, number];
const DEFAULT_WIN = "#e0452f";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** One number of rgb()/hsl(): "120", "50%", "0.5turn", "none". */
function num(token: string, percentOf: number): number | null {
  if (token === "none") return 0;
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/.exec(token);
  if (!m) return null;
  const v = parseFloat(m[1]);
  switch (m[2]) {
    case "%": return (v / 100) * percentOf;
    case "grad": return v * 0.9;
    case "rad": return (v * 180) / Math.PI;
    case "turn": return v * 360;
    default: return v;
  }
}

/** Reads hex (#rgb, #rgba, #rrggbb, #rrggbbaa), rgb()/rgba() and hsl()/hsla(),
 *  in the comma or the space syntax. Returns the colour over white paper, or null. */
export function parseCssColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
    return onPaper([(n >> 16) & 255, (n >> 8) & 255, n & 255], a);
  }
  const fn = /^(rgba?|hsla?)\((.*)\)$/.exec(s);
  if (!fn) return null;
  const body = fn[2].trim();
  // "r, g, b[, a]" or "r g b[ / a]", not a mix of both
  const parts = body.includes(",")
    ? body.split(",").map((p) => p.trim())
    : body.replace(/\s*\/\s*/, " / ").split(/\s+/);
  let alpha = "1";
  if (body.includes(",")) {
    if (parts.length === 4) alpha = parts.pop()!;
  } else if (parts.length === 5 && parts[3] === "/") {
    alpha = parts[4];
    parts.length = 3;
  }
  if (parts.length !== 3 || parts.some((p) => !p)) return null;
  const a = num(alpha, 1);
  if (a === null) return null;
  if (fn[1].startsWith("rgb")) {
    const [r, g, b] = parts.map((p) => num(p, 255));
    if (r === null || g === null || b === null) return null;
    return onPaper([r, g, b], a);
  }
  const h = num(parts[0], 360);
  // the saturation and the lightness are percentages (plain numbers in the space syntax)
  const sl = parts.slice(1).map((p) => num(p, 100));
  if (h === null || sl[0] === null || sl[1] === null || parts[0].endsWith("%")) return null;
  return onPaper(hslToRgb(h, sl[0] / 100, sl[1] / 100), a);
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);
  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/** A see-through colour, as it looks on the white ticket. */
function onPaper([r, g, b]: RGB, alpha: number): RGB {
  const a = clamp(alpha, 0, 1);
  return [r, g, b].map((v) => clamp(v, 0, 255) * a + 255 * (1 - a)) as RGB;
}

/** Any other CSS colour (a name, oklch()…), read by the browser. */
function browserColor(value: string): RGB | null {
  if (typeof document === "undefined") return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a === 0 ? null : onPaper([r, g, b], a / 255);
  } catch {
    return null;
  }
}

// The two inks of the ticket's banner.
const INK = "#1d1b22";
const CREAM = "#fffdf8";
const INK_RGB: RGB = [29, 27, 34];
const CREAM_RGB: RGB = [255, 253, 248];

function luminance([r, g, b]: RGB): number {
  const lin = (v: number) => { const c = clamp(v, 0, 255) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
/** WCAG contrast ratio of two colours. */
export function contrastRatio(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const toHex = (c: RGB) => `#${c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")}`;

/**
 * The banner of the ticket: the winning slice's colour, and the text on it,
 * which reads at 4.5:1 at least (WCAG AA for any size). Most paints take one
 * of the two inks as they are. A mid-tone that neither reads on (vermilion,
 * jade: about 4.1:1 both ways) is deepened under cream, or lightened under
 * ink, by the smallest step that reaches 4.5:1; cream wins a near tie, as on
 * a lottery ticket. The stripes of the banner always move away from the text
 * (darker under cream, lighter under ink), so they never lower the contrast.
 */
export function bannerColours(rgb: RGB): { bar: string; ink: string; stripe: string; ratio: number } {
  const reach = (text: RGB, to: number) => {
    for (let k = 0; k <= 30; k++) {
      const bar = rgb.map((v) => v + (to - v) * k * 0.02) as RGB;
      if (contrastRatio(text, bar) >= 4.5) return { k, bar };
    }
    return null;
  };
  const cream = reach(CREAM_RGB, 0);
  const ink = reach(INK_RGB, 255);
  const useCream = !!cream && (!ink || cream.k <= ink.k + 2);
  const pick = useCream ? cream! : ink!;
  return {
    bar: pick.k === 0 ? "" : toHex(pick.bar),
    ink: useCream ? CREAM : INK,
    stripe: useCream ? "rgb(0 0 0 / 0.1)" : "rgb(255 255 255 / 0.2)",
    ratio: contrastRatio(useCream ? CREAM_RGB : INK_RGB, pick.bar),
  };
}

/** The ticket's paint (`--win`: veil, rays), its banner (`--win-bar`) and the text on it (`--win-ink`). */
function winColours(accent?: string): { paint: string; bar: string; ink: string; stripe: string } {
  const raw = (accent ?? "").trim();
  // The first version also took "e0452f", without the hash.
  const value = /^[0-9a-f]{6}$/i.test(raw) ? `#${raw}` : raw;
  if (value) {
    const supported = typeof CSS !== "undefined" && typeof CSS.supports === "function" ? CSS.supports("color", value) : null;
    const rgb = supported === false ? null : parseCssColor(value) ?? (supported ? browserColor(value) : null);
    if (rgb) {
      const b = bannerColours(rgb);
      return { paint: value, bar: b.bar || value, ink: b.ink, stripe: b.stripe };
    }
  }
  const b = bannerColours(parseCssColor(DEFAULT_WIN)!);
  return { paint: DEFAULT_WIN, bar: b.bar || DEFAULT_WIN, ink: b.ink, stripe: b.stripe };
}

/** Puts the text on the clipboard: the Clipboard API, else the old way
 *  (some in-app browsers refuse the first and accept the second). */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* refused: try the old way */ }
  try {
    const active = document.activeElement as HTMLElement | null;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    active?.focus({ preventScroll: true });
    return ok;
  } catch {
    return false;
  }
}

// The name-tag sticker shown by the name wheels (see .name-badge).
const BADGE_TEXT: Record<string, [string, string]> = {
  en: ["HELLO", "my name is"], fr: ["BONJOUR", "je m'appelle"], es: ["HOLA", "me llamo"], de: ["HALLO", "ich heiße"],
  pt: ["OLÁ", "meu nome é"], it: ["CIAO", "mi chiamo"], pl: ["CZEŚĆ", "mam na imię"], nl: ["HALLO", "mijn naam is"],
  tr: ["MERHABA", "benim adım"], zh: ["你好", "我的名字是"],
};

interface WinnerResultProps {
  winners: string[];
  onRelaunch: () => void;
  onRemoveWinnersAndRespin?: () => void;
  canRemoveWinners?: boolean;
  drawTitle?: string;
  mode?: "simple" | "advanced";
  /** The last `backups` names are backup winners, used in that order if a winner does not answer. */
  backups?: number;
  /** Number of entries in the draw, printed on the ticket. */
  entries?: number;
  /** A single winner is shown on a name-tag sticker (name wheels). */
  badge?: boolean;
  /** Shown on top of the wheel, on a veil: a click on the veil, Escape or the cross closes it. */
  overlay?: boolean;
  onClose?: () => void;
  /** Colour of the winning slice, in any CSS syntax: the ticket's banner and the rays take it. */
  accent?: string;
  /** Number of this draw in the session, printed on the stub. */
  drawNumber?: number;
  /** Text of the big button, when "spin again" does not fit (the roulette). */
  againLabel?: string;
  /** Words of the banner, when the name shown is not a winner (elimination mode: the name that leaves). */
  banner?: string;
  /** A line under the name ("5 left"). */
  note?: string;
  /** A ranking under the winner (elimination mode): its title and the names from the second place on. */
  ranking?: { title: string; names: string[] };
  /** No rays behind the ticket: the name shown did not win. */
  quiet?: boolean;
  /** Text given to Copy, Share and X in place of the winners' sentence. */
  shareText?: string;
  /** When the draw took place, for a ticket shown again later. Left out: now. */
  at?: Date;
  /**
   * Chained eliminations: the big button presses itself after this many
   * milliseconds, and a bar fills along its edge meanwhile. Left out (or once
   * the wait has been stopped): the button waits for a click.
   */
  autoMs?: number;
  /** What the button does when it presses itself, when that differs from a click (left out: the same). */
  onAuto?: () => void;
  /** Stops that wait: the label of the small button under the big one, and what it does. */
  holdLabel?: string;
  onHold?: () => void;
  /** The wait has been stopped on this ticket: the small button keeps its place, out of sight and out of reach. */
  held?: boolean;
  /**
   * The wheel as it stopped (its slices, the winner's, its angle): the ticket
   * then offers the result as an image (ShareImageButton). Left out: no image.
   */
  wheel?: CardWheel;
}

type Feedback = { on: "copy" | "share"; ok: boolean };

/** The length of the name's longest word (`--name-chars`): the ticket sizes the name so that word holds on one line. */
function nameStyle(name: string): CSSProperties {
  const longest = name.split(/\s+/).reduce((n, word) => Math.max(n, Array.from(word).length), 1);
  return { "--name-chars": Math.max(4, longest) } as CSSProperties;
}

const WinnerResult = ({
  winners,
  onRelaunch,
  onRemoveWinnersAndRespin,
  canRemoveWinners = false,
  drawTitle,
  mode = "simple",
  backups = 0,
  entries,
  badge = false,
  overlay = false,
  onClose,
  accent,
  drawNumber,
  againLabel,
  banner,
  note,
  ranking,
  quiet = false,
  shareText: shareOverride,
  at,
  autoMs,
  onAuto,
  holdLabel,
  onHold,
  held = false,
  wheel,
}: WinnerResultProps) => {
  const { t, language } = useLanguage();
  // What the last Copy or Share did, written on that button for a moment.
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const feedbackTimer = useRef<number>();
  // Moment the result appeared: printed on the ticket.
  const [stamp] = useState(() => at ?? new Date());

  const extra = EXTRA_UI[language];
  const facts = TICKET_TEXT[language]
    ?? (extra ? { date: extra.home.tDate, time: extra.home.tTime, entries: extra.home.tEntries, backups: extra.backups, locale: extra.home.locale } : undefined)
    ?? TICKET_TEXT.en;
  const badgeText = BADGE_TEXT[language] ?? extra?.badge ?? BADGE_TEXT.en;
  const win = WIN_TEXT[language] ?? WIN_TEXT.en;
  const shareText = SHARE_TEXT[language] ?? SHARE_TEXT.en;
  const copyFail = COPY_FAIL[language] ?? { label: t.copyError, hint: t.copyErrorDesc };
  const drawNo = DRAW_NO[language] ?? DRAW_NO.en;
  const { paint, bar, ink, stripe } = useMemo(() => winColours(accent), [accent]);
  const winStyle = { "--win": paint, "--win-bar": bar, "--win-ink": ink, "--win-stripe": stripe } as CSSProperties;
  const backupCount = Math.max(0, Math.min(backups, winners.length - 1));
  const main = backupCount > 0 ? winners.slice(0, winners.length - backupCount) : winners;
  const alts = backupCount > 0 ? winners.slice(winners.length - backupCount) : [];
  const isMultipleWinners = main.length > 1;
  const winnerWord = isMultipleWinners ? t.drawWinners : t.drawWinner;
  // Text used by Copy, Share and X: winners, then backups in order.
  const listText = (sep: string) => {
    const head = main.map((w, i) => (main.length > 1 ? `${i + 1}. ${w}` : w)).join(sep);
    return alts.length ? `${head}${sep}${facts.backups}${shareText.colon} ${alts.join(", ")}` : head;
  };
  const resultText = () => {
    if (shareOverride) return `${drawTitle ? `${drawTitle}\n` : ""}${shareOverride}\n\n${shareText.pickedOn}`;
    const head = `${winnerWord}${shareText.colon}\n${listText("\n")}\n\n${shareText.pickedOn}`;
    return drawTitle ? `🎉 ${drawTitle}\n${head}` : `🎉 ${head}`;
  };

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

  // The facts of the stub, as the ticket prints them (and the image card).
  const dateText = stamp.toLocaleDateString(facts.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const timeText = stamp.toLocaleTimeString(facts.locale, { hour: '2-digit', minute: '2-digit' });
  // The result as an image: the ticket's words, the wheel as it stopped, the share text.
  const image = useShareImage({
    lang: language,
    build: wheel ? () => ({
      card: {
        lang: language,
        rtl: (LANG_META as Record<string, { dir?: string }>)[language]?.dir === "rtl",
        banner: banner ?? (isMultipleWinners ? win.many : win.one),
        bar, ink, stripe, glow: paint,
        title: drawTitle,
        winners: main,
        backups: alts.length ? { label: facts.backups, names: alts } : undefined,
        note,
        ranking: ranking && ranking.names.length > 0 ? ranking : undefined,
        facts: [
          { label: facts.date, value: dateText },
          { label: facts.time, value: timeText },
          ...(entries !== undefined ? [{ label: facts.entries, value: String(entries) }] : []),
          ...(drawNumber !== undefined && drawNumber > 0 ? [{ label: win.draw, value: drawNo(drawNumber) }] : []),
        ],
        site: "realwheelpicker.com",
        wheel,
      },
      text: resultText(),
      at: stamp,
    }) : null,
    copied: t.copied,
    copyFailed: copyFail.label,
    share: t.share,
  });

  // The big button takes the focus (Space or Enter presses it). On the wheel
  // the page does not scroll for it: the ticket opens where the wheel is, and
  // scrolling to its last button would push the winner's name out of view on
  // a phone. An inline result is scrolled to, as before.
  const againRef = useRef<HTMLButtonElement>(null);
  // Chained eliminations: the big button presses itself after `autoMs`. The
  // wait ends with the ticket (closed, replaced) or when it is stopped.
  const relaunchRef = useRef(onRelaunch);
  relaunchRef.current = onAuto ?? onRelaunch;
  useEffect(() => {
    if (!autoMs) return;
    const id = window.setTimeout(() => relaunchRef.current(), autoMs);
    return () => window.clearTimeout(id);
  }, [autoMs]);
  useEffect(() => {
    againRef.current?.focus({ preventScroll: overlay });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const showFeedback = (next: Feedback) => {
    window.clearTimeout(feedbackTimer.current);
    setFeedback(next);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), next.ok ? 2000 : 6000);
  };

  const copyResult = async (on: Feedback["on"]) => {
    showFeedback({ on, ok: await writeClipboard(resultText()) });
  };

  const handleTweet = () => {
    // A long ranking does not fit in a post: its first ten places, then an ellipsis.
    const lines = shareOverride?.split("\n") ?? [];
    const base = shareOverride
      ? `${drawTitle ? `${drawTitle}\n` : ""}${lines.length > 11 ? [...lines.slice(0, 11), "…"].join("\n") : shareOverride}`
      : `🎉 ${drawTitle ? `${drawTitle} — ` : ""}${winnerWord}${shareText.colon} ${listText(", ")}`;
    const tweet = `${base}\n\n${shareText.tweetTail}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank', 'noopener');
  };

  const handleShare = async () => {
    const shareData = {
      title: drawTitle || "Real Wheel Picker — realwheelpicker.com",
      text: resultText(),
      url: window.location.href,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (e) {
        // Closed by the visitor: nothing to do. Refused (no share target,
        // blocked): the text goes to the clipboard instead.
        if ((e as DOMException)?.name === "AbortError") return;
      }
    }
    await copyResult("share");
  };

  useEffect(() => {
    if (!overlay || !onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay, onClose]);

  // Label of the Copy and Share buttons, with the feedback of the last click.
  const linkLabel = (on: Feedback["on"], idle: string) => {
    if (feedback?.on !== on) return idle;
    return feedback.ok ? t.copied : copyFail.label;
  };
  const linkIcon = (on: Feedback["on"], Idle: typeof Copy) => {
    const Icon = feedback?.on !== on ? Idle : feedback.ok ? Check : AlertCircle;
    return <Icon className="w-3.5 h-3.5" aria-hidden="true" />;
  };

  return (
    <div className={overlay ? `ws-result ws-result-ticket${quiet ? " is-quiet" : ""}` : "w-full flex justify-center"} style={winStyle} onClick={overlay ? onClose : undefined}>
      {overlay && !quiet && <div className="win-rays" aria-hidden="true" />}
      <div className={`ticket win-ticket ${quiet ? "is-quiet" : ""}`} onClick={overlay ? (e) => e.stopPropagation() : undefined}>
        {overlay && onClose && (
          <button type="button" className="ws-result-close" onClick={onClose} aria-label={t.winnerModalClose}>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
        {/* The winners are announced; the buttons below have their own messages. */}
        <div className="ticket-main" role="status" aria-live="polite">
          {banner
            ? <p className="win-banner">{banner}</p>
            : <p className="win-banner"><span aria-hidden="true">★</span>{isMultipleWinners ? win.many : win.one}<span aria-hidden="true">★</span></p>}
          {drawTitle && <p className="ticket-kicker">{drawTitle}</p>}
          {isMultipleWinners ? (
            <ol className="ticket-names ticket-list">
              {main.map((winner, index) => (
                <li key={`${winner}-${index}`}>{winner}</li>
              ))}
            </ol>
          ) : badge ? (
            <div className="name-badge">
              <p className="name-badge-hello">{badgeText[0]}</p>
              <p className="name-badge-sub">{badgeText[1]}</p>
              <p className="name-badge-name">{main[0]}</p>
            </div>
          ) : (
            <p className="ticket-name" style={nameStyle(main[0])}>{main[0]}</p>
          )}
          {note && <p className="ticket-note">{note}</p>}
          {alts.length > 0 && (
            <div className="ticket-alts">
              <p className="ticket-alts-label">{facts.backups}</p>
              {/* (numbered from 1, as the giveaway pages' results and stamp say "backup 1") */}
              <ol>
                {alts.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
              </ol>
            </div>
          )}
          {ranking && ranking.names.length > 0 && (
            <div className="ticket-alts ticket-ranking">
              <p className="ticket-alts-label">{ranking.title}</p>
              {/* A long ranking scrolls inside the ticket: the list can take the focus, so the arrow keys scroll it. */}
              <ol start={2} tabIndex={ranking.names.length > 3 ? 0 : undefined} aria-label={ranking.title}>
                {ranking.names.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
              </ol>
            </div>
          )}
        </div>
        <div className="ticket-stub">
          <dl className="ticket-facts">
            <div><dt>{facts.date}</dt><dd>{dateText}</dd></div>
            <div><dt>{facts.time}</dt><dd>{timeText}</dd></div>
            {entries !== undefined && <div><dt>{facts.entries}</dt><dd>{entries}</dd></div>}
            {drawNumber !== undefined && drawNumber > 0 && <div><dt>{win.draw}</dt><dd>{drawNo(drawNumber)}</dd></div>}
          </dl>
          <div className="win-actions">
            {/* The way on is to spin again: the biggest button, focused, Space or Enter presses it. */}
            <button
              ref={againRef}
              type="button"
              onClick={onRelaunch}
              className={autoMs ? "win-again is-auto" : "win-again"}
              style={autoMs ? ({ "--auto-ms": `${autoMs}ms` } as CSSProperties) : undefined}
            >
              <RotateCw className="win-again-icon" aria-hidden="true" />
              <span>{againLabel ?? t.spinAgain}</span>
              <kbd className="win-key">{win.key}</kbd>
            </button>
            {/* The wait can be stopped; the focus stays on the ticket, on the button that goes on. */}
            {(autoMs || held) && onHold && holdLabel && (
              <button
                type="button"
                className="win-remove win-hold"
                style={held ? { visibility: "hidden" } : undefined}
                tabIndex={held ? -1 : undefined}
                aria-hidden={held || undefined}
                onClick={() => { onHold(); againRef.current?.focus({ preventScroll: true }); }}
              >
                {holdLabel}
              </button>
            )}
            {canRemoveWinners && onRemoveWinnersAndRespin && (
              <button type="button" onClick={onRemoveWinnersAndRespin} className="win-remove">
                {isMultipleWinners ? t.removeWinnersAndRespin : t.removeWinnerAndRespin}
              </button>
            )}
          </div>
          <div className={image.rowClass} ref={image.rowRef}>
            <button type="button" onClick={() => copyResult("copy")} data-feedback={feedback?.on === "copy" ? (feedback.ok ? "ok" : "error") : undefined} title={feedback?.on === "copy" && !feedback.ok ? copyFail.hint : undefined}>
              {linkIcon("copy", Copy)}
              {linkLabel("copy", t.copy)}
            </button>
            <button type="button" onClick={handleShare} data-feedback={feedback?.on === "share" ? (feedback.ok ? "ok" : "error") : undefined} title={feedback?.on === "share" && !feedback.ok ? copyFail.hint : undefined}>
              {linkIcon("share", Share2)}
              {linkLabel("share", t.share)}
            </button>
            {image.button}
            <button type="button" onClick={handleTweet}>
              <Twitter className="w-3.5 h-3.5" aria-hidden="true" />
              X
            </button>
          </div>
          {image.offer}
          {/* Read out once per click; the buttons' own labels change without being read twice. */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {feedback ? (feedback.ok ? t.copySuccessDesc : copyFail.hint) : ""}
          </p>
          <p className="ticket-issuer">realwheelpicker.com</p>
        </div>
      </div>
    </div>
  );
};

export default WinnerResult;
