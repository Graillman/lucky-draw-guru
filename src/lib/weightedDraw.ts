// The maths of the percentage wheel (WeightedPickerProIsland), kept apart from
// the interface so that it can be tested alone (scripts/check-weighted-draw.mjs).
//
// ONE function draws: drawWinners(). The wheel never draws by itself on this
// page: the winners are drawn here, from the chances typed in the list, and
// the wheel is then told which slice to stop on. Whether the wheel shows the
// chances (slices sized by chance) or hides them (slices of equal size) only
// changes what is painted; the draw is the same call with the same numbers.
// The simulator replays that same function 10 000 times.

// ───── The one line to flip ─────────────────────────────────────────────────
/**
 * What a NEW visitor sees on the wheel of the percentage pages.
 *   false — the odds are hidden: slices of equal size and no "%" on them (the
 *           owner's choice: the wheel keeps its suspense). A caption under the
 *           wheel then says "weighted wheel: odds hidden" whenever the chances
 *           differ, so a weighted wheel is never passed off as an even one.
 *   true  — the odds are shown: slices sized by chance, "%" on each slice, and
 *           the Wheel / Pie / Simulator views open.
 * Flipping this single constant to `true` restores "odds shown" for new
 * visitors; nothing else has to change. It never overrides a visitor's own
 * remembered choice (the switch under the wheel) nor the state carried by a
 * share link. The draw itself does not read it: see drawWinners().
 */
export const ODDS_SHOWN_BY_DEFAULT = false;

/** A number in [0, 1). */
export type Rand = () => number;

/**
 * 53 random bits from the Web Crypto API, as a number in [0, 1): the precision
 * of a double, so a chance of 0.01 among 999 900 is still drawn exactly.
 */
export function cryptoRand53(): number {
  const buf = new Uint32Array(2);
  crypto.getRandomValues(buf);
  // 27 + 26 bits
  return ((buf[0] >>> 5) * 67108864 + (buf[1] >>> 6)) / 9007199254740992;
}

const usable = (w: number) => (Number.isFinite(w) && w > 0 ? w : 0);

/**
 * One index, drawn with a chance proportional to its weight. Weights of 0 or
 * less (and anything that is not a number) are never drawn. -1 when nothing
 * can be drawn.
 */
export function pickWeighted(weights: readonly number[], rand: Rand = cryptoRand53): number {
  let total = 0;
  let last = -1;
  for (let i = 0; i < weights.length; i++) {
    const w = usable(weights[i]);
    if (w > 0) { total += w; last = i; }
  }
  if (last < 0) return -1;
  const x = rand() * total;
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    const w = usable(weights[i]);
    if (w === 0) continue;
    acc += w;
    if (x < acc) return i;
  }
  // rounding of the running total: the last entry that can be drawn
  return last;
}

/**
 * `count` different indexes, in the order they are drawn: each draw is made
 * among the entries not drawn yet, with their weights (successive weighted
 * draws without replacement, like tickets taken out of a drum one by one).
 */
export function drawWinners(weights: readonly number[], count: number, rand: Rand = cryptoRand53): number[] {
  const left = weights.map(usable);
  const out: number[] = [];
  const wanted = Math.max(0, Math.floor(count));
  while (out.length < wanted) {
    const i = pickWeighted(left, rand);
    if (i < 0) break;
    out.push(i);
    left[i] = 0;
  }
  return out;
}

/** Each entry's chance, from 0 to 1 (its weight over the total). */
export function chances(weights: readonly number[]): number[] {
  const total = weights.reduce((s, w) => s + usable(w), 0);
  return weights.map((w) => (total > 0 ? usable(w) / total : 0));
}

/** True when the values add up to 100 (they were written as percentages). */
export function sumsTo100(weights: readonly number[]): boolean {
  return Math.abs(weights.reduce((s, w) => s + w, 0) - 100) < 0.05;
}

/**
 * The same proportions, rewritten so that the total is exactly 100 (one
 * decimal; two when one decimal would write a share as 0). The rounding
 * remainder goes to the largest share.
 */
export function adjustTo100(weights: readonly number[]): number[] {
  const total = weights.reduce((s, w) => s + usable(w), 0);
  if (total <= 0 || weights.length === 0) return [...weights];
  const tenth = weights.map((w) => Math.round((usable(w) / total) * 1000) / 10);
  const fine = tenth.some((v, i) => v < 0.1 && usable(weights[i]) > 0);
  const unit = fine ? 100 : 10;
  const scaled = weights.map((w) => Math.max(1 / unit, Math.round((usable(w) / total) * 100 * unit) / unit));
  const diff = Math.round((100 - scaled.reduce((s, v) => s + v, 0)) * unit) / unit;
  if (diff !== 0) {
    let k = 0;
    scaled.forEach((v, i) => { if (v > scaled[k]) k = i; });
    scaled[k] = Math.max(1 / unit, Math.round((scaled[k] + diff) * unit) / unit);
  }
  return scaled;
}

/** `n` equal shares that add up to exactly 100 (33.4, 33.3, 33.3). */
export function equalShares(n: number): number[] {
  return n > 0 ? adjustTo100(new Array(n).fill(1)) : [];
}

// ── The 10 000-draw check ───────────────────────────────────────────────────

export interface SimResult {
  observed: number[];
  expected: number[];
  chi2: number;
  df: number;
  pValue: number;
  runs: number;
}

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z >= 0 ? 1 - p : p;
}

/** p-value of a chi-squared statistic (Wilson–Hilferty approximation). */
export function chi2pValue(chi2: number, df: number): number {
  if (df <= 0 || chi2 < 0) return 1;
  const a = 2 / (9 * df);
  const z = (Math.cbrt(chi2 / df) - (1 - a)) / Math.sqrt(a);
  return 1 - normalCdf(z);
}

/** Goodness of fit of counted draws against the chances of the weights. */
export function fit(observed: readonly number[], weights: readonly number[]): SimResult {
  const runs = observed.reduce((s, n) => s + n, 0);
  const share = chances(weights);
  const expected = share.map((p) => p * runs);
  let chi2 = 0;
  let cells = 0;
  for (let i = 0; i < expected.length; i++) {
    if (expected[i] > 0) {
      chi2 += (observed[i] - expected[i]) ** 2 / expected[i];
      cells++;
    }
  }
  const df = Math.max(0, cells - 1);
  return { observed: [...observed], expected, chi2, df, pValue: chi2pValue(chi2, df), runs };
}

/** `runs` draws of one winner with the function the wheel uses, counted per entry. */
export function simulate(weights: readonly number[], runs: number, rand: Rand = cryptoRand53): SimResult {
  const observed = new Array(weights.length).fill(0);
  for (let k = 0; k < runs; k++) {
    const i = drawWinners(weights, 1, rand)[0];
    if (i === undefined) break;
    observed[i]++;
  }
  return fit(observed, weights);
}

// ── A list pasted as text ───────────────────────────────────────────────────

export interface ParsedEntry { name: string; value: number | null; percent: boolean }

const NUM = String.raw`(\d{1,7}(?:[.,]\d{1,4})?)`;
const WITH_SEP = new RegExp(String.raw`^(.+?)\s*[,;:=\t]\s*${NUM}\s*(%)?\s*$`);
const IN_PARENS = new RegExp(String.raw`^(.+?)\s*\(\s*${NUM}\s*(%)?\s*\)\s*$`);
const PERCENT_END = new RegExp(String.raw`^(.+?)\s+${NUM}\s*(%)\s*$`);

/**
 * Reads a pasted list, one entry per line: "Alice, 3", "Alice; 3", "Alice: 3",
 * "Alice = 3", "Alice (3)", cells copied from a spreadsheet (a tab between
 * them), "Jackpot 5 %" (a number followed by %), or a name alone. Decimals
 * take a comma or a point. `value` is null when the line gives no number.
 */
export function parseList(text: string, maxEntries = 100, maxName = 60): ParsedEntry[] {
  const out: ParsedEntry[] = [];
  for (const raw of text.split(/[\r\n]+/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = WITH_SEP.exec(line) ?? IN_PARENS.exec(line) ?? PERCENT_END.exec(line);
    const value = m ? parseFloat(m[2].replace(",", ".")) : NaN;
    if (m && Number.isFinite(value) && value > 0 && m[1].trim()) {
      out.push({ name: m[1].trim().slice(0, maxName), value, percent: m[3] === "%" });
    } else {
      out.push({ name: line.slice(0, maxName), value: null, percent: false });
    }
    if (out.length >= maxEntries) break;
  }
  return out;
}

// ── A wheel carried by a link ───────────────────────────────────────────────

export interface SharedEntry { name: string; weight: number }
export interface SharedList {
  entries: SharedEntry[];
  winners: number;
  /** Chances written as percentages. Left out by links made before the choice was stored. */
  percent?: boolean;
  /** "Show the odds" on or off. Left out by links made before the switch existed. */
  odds?: boolean;
}

/** The list as text for a link: URL-safe base64 of a small JSON object. */
export function encodeShared(list: SharedList): string {
  const payload: Record<string, unknown> = {
    i: list.entries.map((e) => [e.name, e.weight]),
    w: list.winners,
  };
  if (list.percent !== undefined) payload.p = list.percent ? 1 : 0;
  if (list.odds !== undefined) payload.o = list.odds ? 1 : 0;
  return btoa(encodeURIComponent(JSON.stringify(payload))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Reads a link's list (also the links made before the percent choice and the switch were stored). */
export function decodeShared(text: string, maxEntries = 100, maxName = 60): SharedList | null {
  try {
    // "+" may have been read as a space on the way
    const b64 = text.trim().replace(/ /g, "+").replace(/-/g, "+").replace(/_/g, "/");
    const data = JSON.parse(decodeURIComponent(atob(b64))) as { i?: unknown; w?: unknown; p?: unknown; o?: unknown };
    if (!Array.isArray(data.i)) return null;
    const entries: SharedEntry[] = [];
    for (const row of data.i.slice(0, maxEntries)) {
      if (!Array.isArray(row)) continue;
      const name = String(row[0] ?? "").slice(0, maxName);
      const weight = Number(row[1]);
      if (!name || !Number.isFinite(weight) || weight <= 0) continue;
      entries.push({ name, weight });
    }
    if (entries.length === 0) return null;
    return {
      entries,
      winners: Math.max(1, Math.min(entries.length, Math.floor(Number(data.w)) || 1)),
      percent: data.p === 1 ? true : data.p === 0 ? false : undefined,
      odds: data.o === 1 ? true : data.o === 0 ? false : undefined,
    };
  } catch {
    return null;
  }
}
