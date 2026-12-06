// Secret Santa: the draw and the private links.
// Everything here runs in the visitor's browser. There is no server: the name a
// person draws travels inside the link the organiser sends them, after the "#",
// a part of an address that browsers never send to a web server.

export const SANTA_MIN = 3;
export const SANTA_MAX = 100;
export const NAME_MAX = 40;
export const TITLE_MAX = 60;
export const BUDGET_MAX = 24;
export const NOTE_MAX = 200;
/** What a person would like to receive, shown to the one who draws them. */
export const WISH_MAX = 140;
/** Names on the wheel a person spins to reveal theirs. */
export const WHEEL_MAX = 24;

// ── Random numbers ──────────────────────────────────────────────────────────

export interface Rng {
  /** A whole number from 0 to max − 1, each equally likely. */
  int(max: number): number;
}

/** The browser's cryptographic generator, read in blocks; no modulo bias. */
export function cryptoRng(): Rng {
  const block = new Uint32Array(256);
  let at = block.length;
  const next = () => {
    if (at >= block.length) {
      crypto.getRandomValues(block);
      at = 0;
    }
    return block[at++];
  };
  return {
    int(max) {
      if (max <= 1) return 0;
      // Values at or above `limit` would favour the small numbers: drawn again.
      const limit = Math.floor(0x100000000 / max) * max;
      let x = next();
      while (x >= limit) x = next();
      return x % max;
    },
  };
}

function shuffle(a: Int32Array | number[], rng: Rng): void {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}

// ── Names ───────────────────────────────────────────────────────────────────

/** One name per line; commas and semicolons separate names too. */
export function parseNames(raw: string): string[] {
  return raw
    .split(/[\n\r,;]+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((s) => (s.length > NAME_MAX ? Array.from(s).slice(0, NAME_MAX).join("").trim() : s));
}

/** Capitals are folded by the language of the page, not of the browser: on the
 *  Turkish page "İpek" and "ipek" are one name whatever language the phone is
 *  set to, and on the other pages a Turkish phone folds like any other. */
const fold = (s: string) => {
  const text = s.normalize("NFC");
  const lang = typeof document === "undefined" ? "" : document.documentElement.lang;
  try {
    return lang ? text.toLocaleLowerCase(lang) : text.toLowerCase();
  } catch {
    return text.toLowerCase();
  }
};

/** Names written more than once (whatever the capitals), each listed once. */
export function duplicateNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  for (const n of names) seen.set(fold(n), (seen.get(fold(n)) ?? 0) + 1);
  const out: string[] = [];
  for (const n of names) {
    const k = fold(n);
    if ((seen.get(k) ?? 0) > 1) {
      out.push(n);
      seen.set(k, 0);
    }
  }
  return out;
}

export const sameName = (a: string, b: string) => fold(a) === fold(b);
/** The key under which something about a person is kept (their wishes): the same for two spellings sameName treats as one. */
export const nameKey = (name: string) => fold(name.trim());

// ── The draw ────────────────────────────────────────────────────────────────

/** `[giver, receiver]`: this giver must not draw this receiver (positions in the list of names). */
export type Exclusion = [number, number];

export interface SantaRules {
  exclusions: Exclusion[];
  /** Nobody draws the person who drew them. */
  noSwaps: boolean;
}

export type SantaDraw =
  /** `to[i]` is the position of the person i gives to. */
  | { ok: true; to: number[]; uniform: boolean; tries: number }
  /** few: under three names · impossible: the rules leave no valid draw · hard: none found in the time allowed. */
  | { ok: false; reason: "few" | "impossible" | "hard" };

interface DrawLimits {
  /** Shuffles tried before the step-by-step search takes over. */
  maxTries?: number;
  /** Milliseconds given to the shuffles. */
  budgetMs?: number;
  /** Steps given to the search. */
  maxNodes?: number;
}

/** Whether every giver can be given a different receiver they are allowed to draw (Kuhn's matching). */
function hasMatching(n: number, allowed: Uint8Array): boolean {
  const owner = new Int32Array(n).fill(-1); // receiver → giver
  const seen = new Uint8Array(n);
  const place = (g: number): boolean => {
    for (let r = 0; r < n; r++) {
      if (!allowed[g * n + r] || seen[r]) continue;
      seen[r] = 1;
      if (owner[r] === -1 || place(owner[r])) {
        owner[r] = g;
        return true;
      }
    }
    return false;
  };
  for (let g = 0; g < n; g++) {
    seen.fill(0);
    if (!place(g)) return false;
  }
  return true;
}

/**
 * Who gives to whom. Nobody draws themself; the exclusions and the no-swap rule
 * are respected.
 *
 * The names are shuffled with the cryptographic generator and the first shuffle
 * that respects every rule is kept: every valid draw therefore has the same
 * chance (`uniform: true`). When the rules are so tight that almost no shuffle
 * passes, a valid draw is built one person at a time instead, in random order.
 */
export function drawSanta(n: number, rules: SantaRules, rng: Rng = cryptoRng(), limits: DrawLimits = {}): SantaDraw {
  if (!Number.isInteger(n) || n < SANTA_MIN) return { ok: false, reason: "few" };
  const { maxTries = 200_000, budgetMs = 250, maxNodes = 300_000 } = limits;

  const allowed = new Uint8Array(n * n).fill(1);
  for (let i = 0; i < n; i++) allowed[i * n + i] = 0;
  for (const [g, r] of rules.exclusions) {
    if (g >= 0 && g < n && r >= 0 && r < n) allowed[g * n + r] = 0;
  }
  if (!hasMatching(n, allowed)) return { ok: false, reason: "impossible" };

  // 1. Shuffle until a shuffle respects every rule.
  const perm = new Int32Array(n);
  const started = Date.now();
  let tries = 0;
  while (tries < maxTries) {
    tries++;
    for (let i = 0; i < n; i++) perm[i] = i;
    shuffle(perm, rng);
    let valid = true;
    for (let i = 0; i < n; i++) {
      const r = perm[i];
      if (!allowed[i * n + r] || (rules.noSwaps && perm[r] === i)) {
        valid = false;
        break;
      }
    }
    if (valid) return { ok: true, to: Array.from(perm), uniform: true, tries };
    if ((tries & 1023) === 0 && Date.now() - started > budgetMs) break;
  }

  // 2. Very tight rules: build the draw giver by giver, the most constrained
  //    first, trying their possible receivers in random order.
  const options: number[][] = [];
  for (let g = 0; g < n; g++) {
    const list: number[] = [];
    for (let r = 0; r < n; r++) if (allowed[g * n + r]) list.push(r);
    shuffle(list, rng);
    options.push(list);
  }
  const tieBreak = Array.from({ length: n }, (_, i) => i);
  shuffle(tieBreak, rng);
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => options[a].length - options[b].length || tieBreak[a] - tieBreak[b],
  );
  const to = new Int32Array(n).fill(-1);
  const taken = new Uint8Array(n);
  let nodes = 0;
  let gaveUp = false;
  const place = (k: number): boolean => {
    if (k === n) return true;
    const g = order[k];
    for (const r of options[g]) {
      if (taken[r] || (rules.noSwaps && to[r] === g)) continue;
      if (++nodes > maxNodes) {
        gaveUp = true;
        return false;
      }
      to[g] = r;
      taken[r] = 1;
      if (place(k + 1)) return true;
      to[g] = -1;
      taken[r] = 0;
      if (gaveUp) return false;
    }
    return false;
  };
  if (place(0)) return { ok: true, to: Array.from(to), uniform: false, tries };
  return { ok: false, reason: gaveUp ? "hard" : "impossible" };
}

/** Checks a draw against the rules (used by the tests and before links are written). */
export function isValidDraw(to: number[], rules: SantaRules): boolean {
  const n = to.length;
  const seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = to[i];
    if (!Number.isInteger(r) || r < 0 || r >= n || r === i || seen[r]) return false;
    seen[r] = 1;
    if (rules.noSwaps && to[r] === i) return false;
  }
  return !rules.exclusions.some(([g, r]) => g >= 0 && g < n && to[g] === r);
}

// ── The private links ───────────────────────────────────────────────────────

/** What one person's link carries. */
export interface SantaTicket {
  /** The person the link is for. */
  from: string;
  /** The person they give a gift to. */
  to: string;
  /** Names on the wheel they spin: `to` and other people of the group, never `from`. */
  wheel: string[];
  title?: string;
  budget?: string;
  /** yyyy-mm-dd */
  date?: string;
  note?: string;
  /** The wishes of `to`, as the organiser wrote them before the draw. */
  wish?: string;
}

/** The names a person sees on their wheel: the one they drew, among up to 23 others, in random order. */
export function wheelFor(names: string[], giver: number, receiver: number, rng: Rng = cryptoRng()): string[] {
  const others: number[] = [];
  for (let i = 0; i < names.length; i++) if (i !== giver && i !== receiver) others.push(i);
  shuffle(others, rng);
  const shown = [receiver, ...others.slice(0, WHEEL_MAX - 1)];
  shuffle(shown, rng);
  return shown.map((i) => names[i]);
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

function toBase64Url(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    if (i + 1 < bytes.length) out += B64[((b & 15) << 2) | (c >> 6)];
    if (i + 2 < bytes.length) out += B64[c & 63];
  }
  return out;
}

function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) return null;
  const out = new Uint8Array(Math.floor((text.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < text.length; i += 4) {
    const a = B64.indexOf(text[i]);
    const b = B64.indexOf(text[i + 1]);
    const c = i + 2 < text.length ? B64.indexOf(text[i + 2]) : -1;
    const d = i + 3 < text.length ? B64.indexOf(text[i + 3]) : -1;
    out[o++] = (a << 2) | (b >> 4);
    if (c >= 0) out[o++] = ((b & 15) << 4) | (c >> 2);
    if (d >= 0) out[o++] = ((c & 3) << 6) | d;
  }
  return out.subarray(0, o);
}

/** A stream of bytes from a 32-bit seed (xorshift): the mask that makes each link look different. */
function mask(bytes: Uint8Array, seed: number): void {
  let x = seed >>> 0 || 0x9e3779b9;
  for (let i = 0; i < bytes.length; i++) {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    bytes[i] ^= x & 255;
  }
}

/** 16 bits that change when a link was cut or altered on its way. */
function check(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h ^ (h >>> 16)) & 0xffff;
}

const clip = (s: string | undefined, max: number) => Array.from((s ?? "").trim()).slice(0, max).join("");

/**
 * The text that goes after "#" in a person's link.
 *
 * The content is masked so that a name cannot be read in the address, and so
 * that two links of the same draw do not look alike. It is not encryption:
 * whoever opens a link sees what it holds. That is the point of the link.
 */
export function encodeTicket(ticket: SantaTicket, rng: Rng = cryptoRng()): string {
  const wheel = ticket.wheel.map((n) => clip(n, NAME_MAX));
  const to = clip(ticket.to, NAME_MAX);
  let toIndex = wheel.findIndex((n) => n === to);
  if (toIndex < 0) {
    wheel.push(to);
    toIndex = wheel.length - 1;
  }
  const body = JSON.stringify([
    1,
    clip(ticket.from, NAME_MAX),
    wheel,
    toIndex,
    clip(ticket.title, TITLE_MAX),
    clip(ticket.budget, BUDGET_MAX),
    /^\d{4}-\d{2}-\d{2}$/.test(ticket.date ?? "") ? ticket.date : "",
    clip(ticket.note, NOTE_MAX),
    // (added later, at the end: links written before it are read the same way,
    // and pages that predate it ignore it)
    clip(ticket.wish, WISH_MAX),
  ]);
  const text = new TextEncoder().encode(body);
  const sum = check(text);
  const out = new Uint8Array(4 + text.length + 2);
  const seed = (rng.int(0x10000) << 16) | rng.int(0x10000);
  out[0] = (seed >>> 24) & 255;
  out[1] = (seed >>> 16) & 255;
  out[2] = (seed >>> 8) & 255;
  out[3] = seed & 255;
  const payload = out.subarray(4);
  payload.set(text);
  payload[text.length] = sum >> 8;
  payload[text.length + 1] = sum & 255;
  mask(payload, seed);
  return toBase64Url(out);
}

/** Reads a link back. `null` when it is incomplete or was altered. */
export function decodeTicket(code: string): SantaTicket | null {
  const bytes = fromBase64Url(code.trim());
  if (!bytes || bytes.length < 4 + 2 + 10) return null;
  const seed = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  const payload = bytes.slice(4);
  mask(payload, seed);
  const text = payload.subarray(0, payload.length - 2);
  const sum = (payload[payload.length - 2] << 8) | payload[payload.length - 1];
  if (check(text) !== sum) return null;
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(text));
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data[0] !== 1) return null;
  const [, from, wheel, toIndex, title, budget, date, note, wish] = data as unknown[];
  const isText = (v: unknown): v is string => typeof v === "string";
  if (!isText(from) || !from || !Array.isArray(wheel) || !wheel.every(isText)) return null;
  if (typeof toIndex !== "number" || !Number.isInteger(toIndex) || toIndex < 0 || toIndex >= wheel.length) return null;
  if (wheel.length > WHEEL_MAX + 1 || wheel.some((n) => !n || n.length > NAME_MAX * 2)) return null;
  return {
    from: clip(from, NAME_MAX),
    to: wheel[toIndex],
    wheel: wheel as string[],
    title: isText(title) && title ? clip(title, TITLE_MAX) : undefined,
    budget: isText(budget) && budget ? clip(budget, BUDGET_MAX) : undefined,
    date: isText(date) && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
    note: isText(note) && note ? clip(note, NOTE_MAX) : undefined,
    wish: isText(wish) && wish ? clip(wish, WISH_MAX) : undefined,
  };
}

/** The parameter that carries a ticket after "#". */
export const TICKET_PARAM = "s";

/** The ticket of an address, from its "#s=…" part (or `null`). */
export function ticketCodeFromHash(hash: string): string | null {
  const m = /(?:^#|[#&])s=([A-Za-z0-9_-]+)/.exec(hash);
  return m ? m[1] : null;
}
