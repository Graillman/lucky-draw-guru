// The arithmetic of the coin's flips, apart from the page that shows them
// (components/CoinFlipperIsland.tsx): many flips at once, the range a fair
// coin allows for that many flips, the running frequency of heads.
//
// A flip is 1 (heads) or 0 (tails). The draws come from the caller: the page
// passes the browser's cryptographic generator (lib/cryptoRandom.ts,
// cryptoRandomInts), the proof script a seeded one as well.
//
// The fairness band. For n flips of a fair coin, the number of heads follows
// the binomial distribution B(n, 1/2). The band [lo, hi] is the narrowest
// range around n/2 that holds at least 95 % of that distribution: at most
// 2.5 % of the series fall under lo, at most 2.5 % over hi. The probabilities
// are the exact binomial ones (no bell-curve approximation). For 100 flips:
// 40 to 60 heads, which a fair coin gives in 96.5 % of the series.
//
// No import and nothing from the page: scripts/check-coin.mjs loads this
// file as it is and plays 10 000 series and 1 000 000 flips with it.

export type Flip = 0 | 1;
/** `count` whole numbers from 0 to max - 1, each exactly as likely as the others. */
export type RandomInts = (count: number, max: number) => number[];

/** The most flips the page keeps (then the series buttons rest). */
export const MAX_FLIPS = 1_000_000;

/** `count` flips: 1 = heads, 0 = tails, one draw of 0 or 1 each. */
export function drawFlips(count: number, ints: RandomInts): Uint8Array {
  const n = Math.max(0, Math.floor(count));
  const out = new Uint8Array(n);
  if (n === 0) return out;
  const r = ints(n, 2);
  for (let i = 0; i < n; i++) out[i] = r[i] === 1 ? 1 : 0;
  return out;
}

// ── The binomial distribution ────────────────────────────────────────────

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
  1.5056327351493116e-7,
];

/** ln Γ(x) for x > 0 (Lanczos, g = 7: about 15 significant digits). */
export function lnGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x);
  const z = x - 1;
  let a = LANCZOS[0];
  const t = z + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS[i] / (z + i);
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

/** P(X = k) for X ~ B(n, 1/2). */
export function binomPmf(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) - n * Math.LN2);
}

export interface Band {
  /** The number of flips. */
  n: number;
  /** The fewest and the most heads of the band (both included). */
  lo: number;
  hi: number;
  /** The share of fair series that land in the band: P(lo ≤ X ≤ hi). */
  mass: number;
}

const bands = new Map<number, Band>();

/**
 * The fairness band for n flips: the narrowest range around n / 2 that holds
 * at least `level` of the series of a fair coin (the same share cut off each
 * end, the distribution being symmetric). Walks out from the middle one
 * value at a time: about 2√n steps.
 */
export function fairBand(n: number, level = 0.95): Band {
  const N = Math.max(0, Math.floor(n));
  const memo = level === 0.95 ? bands.get(N) : undefined;
  if (memo) return memo;
  let band: Band;
  if (N === 0) {
    band = { n: 0, lo: 0, hi: 0, mass: 1 };
  } else {
    let lo = Math.floor(N / 2);
    let hi = N - lo;
    let p = binomPmf(N, lo); // P(X = lo), and P(X = hi) by symmetry
    let mass = lo === hi ? p : 2 * p;
    while (mass < level && lo > 0) {
      p = (p * lo) / (N - lo + 1); // P(X = lo - 1) from P(X = lo)
      lo -= 1;
      hi += 1;
      mass += 2 * p;
    }
    band = { n: N, lo, hi, mass: Math.min(1, mass) };
  }
  if (level === 0.95) {
    if (bands.size > 4096) bands.clear();
    bands.set(N, band);
  }
  return band;
}

/** Whether `heads` among n flips lies in the band. */
export const inBand = (band: Band, heads: number): boolean => heads >= band.lo && heads <= band.hi;

// ── The flips of a visit ─────────────────────────────────────────────────

/**
 * Every flip since the page opened (or since the visitor started over), in
 * order, with the running count of heads: the frequency of heads after any
 * number of flips is one division.
 */
export class FlipLog {
  private flips = new Uint8Array(1024);
  /** heads[k] = heads among the first k flips */
  private heads = new Uint32Array(1025);
  length = 0;

  /** Adds flips at the end (1 = heads, 0 = tails). Beyond MAX_FLIPS nothing is kept. */
  add(more: ArrayLike<number>): number {
    const room = Math.min(more.length, MAX_FLIPS - this.length);
    if (room <= 0) return 0;
    const need = this.length + room;
    if (need > this.flips.length) {
      let size = this.flips.length;
      while (size < need) size *= 2;
      const f = new Uint8Array(size);
      f.set(this.flips.subarray(0, this.length));
      const h = new Uint32Array(size + 1);
      h.set(this.heads.subarray(0, this.length + 1));
      this.flips = f;
      this.heads = h;
    }
    for (let i = 0; i < room; i++) {
      const v = more[i] === 1 ? 1 : 0;
      this.flips[this.length] = v;
      this.heads[this.length + 1] = this.heads[this.length] + v;
      this.length++;
    }
    return room;
  }

  clear(): void {
    this.length = 0;
  }

  /** The flip number i (1 = the first), as 1 (heads) or 0 (tails). */
  at(i: number): Flip {
    return this.flips[i - 1] === 1 ? 1 : 0;
  }

  /** Heads among the first k flips (all of them when k is left out). */
  headsUpTo(k: number = this.length): number {
    const K = Math.max(0, Math.min(this.length, Math.floor(k)));
    return this.heads[K];
  }

  /** The frequency of heads after k flips: heads ÷ k (0 before the first flip). */
  frequency(k: number): number {
    const K = Math.max(0, Math.min(this.length, Math.floor(k)));
    return K === 0 ? 0 : this.heads[K] / K;
  }

  /** The last `count` flips, the newest first. */
  last(count: number): Flip[] {
    const out: Flip[] = [];
    for (let i = this.length; i > 0 && out.length < count; i--) out.push(this.at(i));
    return out;
  }

  /** The run the series ends on: how many identical flips in a row, and which. */
  streak(): { length: number; flip: Flip } {
    if (this.length === 0) return { length: 0, flip: 1 };
    const last = this.at(this.length);
    let n = 0;
    for (let i = this.length; i > 0 && this.at(i) === last; i--) n++;
    return { length: n, flip: last };
  }

  /** The longest run of identical flips in the whole series (the first such run). */
  longestRun(): { length: number; flip: Flip; end: number } {
    let best = { length: 0, flip: 1 as Flip, end: 0 };
    let run = 0;
    for (let i = 1; i <= this.length; i++) {
      run = i > 1 && this.flips[i - 1] === this.flips[i - 2] ? run + 1 : 1;
      if (run > best.length) best = { length: run, flip: this.at(i), end: i };
    }
    return best;
  }
}

/**
 * The flip counts a chart draws for a series of `total` flips: every count
 * up to `dense`, then evenly spaced counts up to `total`, `max` in all at
 * most (the running frequency moves by 1/k at flip k: a line through these
 * points is the line through all of them, at the width of a chart).
 */
export function chartCounts(total: number, max = 600, dense = 120): number[] {
  const N = Math.max(0, Math.floor(total));
  const out: number[] = [];
  if (N === 0) return out;
  if (N <= max) {
    for (let k = 1; k <= N; k++) out.push(k);
    return out;
  }
  for (let k = 1; k <= dense; k++) out.push(k);
  const rest = max - dense;
  for (let j = 1; j <= rest; j++) {
    const k = Math.round(dense + ((N - dense) * j) / rest);
    if (k > out[out.length - 1]) out.push(k);
  }
  if (out[out.length - 1] !== N) out.push(N);
  return out;
}

/** The counts a table of a series stops at: 10, 20, 50, 100, 200, 500, 1 000… up to the total, and the total. */
export function checkpoints(total: number): number[] {
  const out: number[] = [];
  for (let p = 10; p <= total; p *= 10) {
    for (const m of [1, 2, 5]) if (p * m <= total) out.push(p * m);
  }
  if (total > 0 && out[out.length - 1] !== total) out.push(total);
  return out;
}
