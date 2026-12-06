// Draws that are not a wheel: teams, an order of passage, numbers.
// Pure functions (no DOM), used by components/DrawToolsIsland.tsx.
//
// Every draw is a Fisher–Yates shuffle, or a pick, driven by an `Rng`: a
// function that returns a whole number in [0, n), each value exactly as likely
// as the others. In the browser it is `cryptoRng` (crypto.getRandomValues with
// rejection sampling); the tests pass a seeded one.

export type Rng = (n: number) => number;

export const LIST_MAX = 500;
export const NAME_MAX = 60;
export const NUMBERS_MAX = 100;
/** Widest span of numbers one draw accepts (max - min + 1). */
export const RANGE_MAX = 1_000_000_000;

/** Whole numbers in [0, n) from the Web Crypto API, without modulo bias. */
export function cryptoRng(): Rng {
  const buf = new Uint32Array(64);
  let at = buf.length;
  const next = (): number => {
    if (at >= buf.length) { crypto.getRandomValues(buf); at = 0; }
    return buf[at++];
  };
  return (n) => {
    if (n <= 1) return 0;
    const limit = Math.floor(0x100000000 / n) * n;
    let x = next();
    while (x >= limit) x = next();
    return x % n;
  };
}

/** One entry per line; blank lines dropped, long names cut, list capped. */
export function parseNames(raw: string): string[] {
  const out: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const name = line.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
    if (name) out.push(name);
    if (out.length >= LIST_MAX) break;
  }
  return out;
}

const key = (s: string) => s.toLocaleLowerCase();

/** How many entries repeat an earlier one (case ignored). */
export function countDuplicates(names: string[]): number {
  const seen = new Set<string>();
  let n = 0;
  for (const name of names) {
    const k = key(name);
    if (seen.has(k)) n++; else seen.add(k);
  }
  return n;
}

/** The list without its repeats: the first spelling of each name is kept. */
export function withoutDuplicates(names: string[]): string[] {
  const seen = new Set<string>();
  return names.filter((name) => {
    const k = key(name);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** A new array in random order (Fisher–Yates); the argument is left as it is. */
export function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type TeamsBy = 'count' | 'size';

/**
 * Sizes of the teams for `n` people. "count": `value` teams. "size": teams of
 * `value` people; when the count does not divide evenly, the people left over
 * join the teams, or form one more team when there are enough of them (at
 * least two, and at least half a team). Nobody is left alone: 13 people in
 * pairs gives one team of 3 and five of 2; 15 people in fours gives 4, 4, 4, 3.
 * Either way the sizes differ by one at most.
 */
export function teamSizes(n: number, by: TeamsBy, value: number): number[] {
  if (n < 1) return [];
  const v = Math.max(1, Math.floor(value) || 1);
  let teams: number;
  if (by === 'count') {
    teams = Math.min(n, v);
  } else {
    const full = Math.floor(n / v);
    const left = n % v;
    teams = full === 0 ? 1 : left >= Math.max(2, v / 2) ? full + 1 : full;
  }
  const base = Math.floor(n / teams);
  const extra = n % teams;
  return Array.from({ length: teams }, (_, i) => base + (i < extra ? 1 : 0));
}

/**
 * Teams: the list is shuffled, then dealt one name at a time to each team in
 * turn, like cards. The first name dealt to a team can serve as its captain.
 */
export function dealTeams(names: readonly string[], sizes: readonly number[], rng: Rng): string[][] {
  const order = shuffled(names, rng);
  const teams: string[][] = sizes.map(() => []);
  let t = 0;
  for (const name of order) {
    let guard = 0;
    while (teams[t].length >= sizes[t] && guard++ < sizes.length) t = (t + 1) % sizes.length;
    teams[t].push(name);
    t = (t + 1) % sizes.length;
  }
  return teams;
}

export type NumbersError = 'range' | 'count' | 'unique';

export interface NumbersAsk { min: number; max: number; count: number; unique: boolean }

/** What is wrong with a request for numbers, or null. */
export function checkNumbers({ min, max, count, unique }: NumbersAsk): NumbersError | null {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) return 'range';
  const span = max - min + 1;
  if (span > RANGE_MAX) return 'range';
  if (!Number.isInteger(count) || count < 1 || count > NUMBERS_MAX) return 'count';
  if (unique && count > span) return 'unique';
  return null;
}

/**
 * `count` whole numbers between `min` and `max`, both included. With `unique`
 * no number comes out twice (a draw without replacement).
 */
export function drawNumbers(ask: NumbersAsk, rng: Rng): number[] {
  if (checkNumbers(ask)) return [];
  const { min, max, count, unique } = ask;
  const span = max - min + 1;
  if (!unique) return Array.from({ length: count }, () => min + rng(span));
  if (span <= 4096) {
    // small range: shuffle its first `count` places
    const all = Array.from({ length: span }, (_, i) => min + i);
    for (let i = 0; i < count; i++) {
      const j = i + rng(span - i);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all.slice(0, count);
  }
  // wide range: draw again when a number has already come out
  const seen = new Set<number>();
  while (seen.size < count) seen.add(min + rng(span));
  return [...seen];
}

// ── A result as a link ──────────────────────────────────────────────────────
// The link holds the result itself, after the # sign (a part of the address
// browsers do not send to the server). It shows a result; it does not prove
// how the draw was made.

export type SharedResult =
  | { tool: 'teams'; at: number; teams: string[][]; captains: boolean }
  | { tool: 'order'; at: number; order: string[] }
  | { tool: 'numbers'; at: number; numbers: number[]; min: number; max: number };

export const RESULT_PARAM = 'r';
const LINK_MAX = 6000;

const toBase64Url = (bytes: Uint8Array): string => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (code: string): Uint8Array => {
  const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/** The code of a result, or null when it is too long for a link. */
export function encodeResult(r: SharedResult): string | null {
  const body =
    r.tool === 'teams' ? ['t', r.at, r.captains ? 1 : 0, r.teams]
    : r.tool === 'order' ? ['o', r.at, r.order]
    : ['n', r.at, r.min, r.max, r.numbers];
  const code = toBase64Url(new TextEncoder().encode(JSON.stringify(body)));
  return code.length > LINK_MAX ? null : code;
}

const isName = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length <= NAME_MAX;
const isTime = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0;

/** The result a code holds, or null when the code is not one of ours. */
export function decodeResult(code: string): SharedResult | null {
  if (!code || code.length > LINK_MAX || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromBase64Url(code)));
  } catch {
    return null;
  }
  if (!Array.isArray(data)) return null;
  if (data[0] === 't' && data.length === 4) {
    const [, at, captains, teams] = data;
    if (!isTime(at) || !Array.isArray(teams) || teams.length < 1 || teams.length > LIST_MAX) return null;
    let total = 0;
    for (const team of teams) {
      if (!Array.isArray(team) || !team.every(isName)) return null;
      total += team.length;
    }
    if (total < 1 || total > LIST_MAX) return null;
    return { tool: 'teams', at, teams: teams as string[][], captains: captains === 1 };
  }
  if (data[0] === 'o' && data.length === 3) {
    const [, at, order] = data;
    if (!isTime(at) || !Array.isArray(order) || order.length < 1 || order.length > LIST_MAX || !order.every(isName)) return null;
    return { tool: 'order', at, order: order as string[] };
  }
  if (data[0] === 'n' && data.length === 5) {
    const [, at, min, max, numbers] = data;
    if (!isTime(at) || !Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) return null;
    if (!Array.isArray(numbers) || numbers.length < 1 || numbers.length > NUMBERS_MAX) return null;
    if (!numbers.every((x) => Number.isSafeInteger(x) && x >= min && x <= max)) return null;
    return { tool: 'numbers', at, numbers: numbers as number[], min, max };
  }
  return null;
}

/** The code after "#r=" in an address, or null. */
export function resultCodeFromHash(hash: string): string | null {
  const m = /(?:^#|[#&])r=([A-Za-z0-9_-]+)/.exec(hash);
  return m ? m[1] : null;
}

/**
 * A result as plain text, ready to paste in a message. `colon` is what the
 * language puts between a team's name and its members (": ", or " : " in French).
 */
export function resultAsText(r: SharedResult, teamLabel: (i: number) => string, colon = ': ', sep = ', '): string {
  if (r.tool === 'teams') return r.teams.map((team, i) => `${teamLabel(i)}${colon}${team.join(sep)}`).join('\n');
  if (r.tool === 'order') return r.order.map((name, i) => `${i + 1}. ${name}`).join('\n');
  return r.numbers.join(sep);
}
