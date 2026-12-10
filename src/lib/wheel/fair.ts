// Verifiable draws: commit, spin, reveal.
//
// Before a spin the page shows a fingerprint: SHA-256 of a 32-byte secret seed
// from the browser's cryptographic generator. The winner is a pure function of
// that seed and the list; the wheel is then animated to stop on it. After the
// spin the seed is revealed: anyone can hash it, compare it with the
// fingerprint shown before, and recompute the winner from the list.
//
// Two versions of the protocol live here:
// - v1 (until December 2026, still used by the fantasy wheel): a new seed for
//   each draw, decide(seed, list of that moment). Old certificate links keep
//   verifying.
// - v2 (the official draw): one seed for the whole session (winners, then
//   alternates). With the public proof page (off until the organiser switches
//   it on), the fingerprint and the list are registered before the first spin
//   on the site's server (lib/drawRecords.ts), which answers with a random
//   salt of its own. Every draw then depends on seed + salt + list: the
//   organiser cannot pick a seed that favours someone (the salt comes after
//   the fingerprint), and the server cannot either (it never sees the seed
//   before the reveal). Without a proof page, or without an answer from the
//   server, the salt is 32 zero bytes and the draw still works, with a weaker
//   proof (see drawPicks).
//
// A certificate holds the list and every draw of a session. It travels in a
// link, after the #, compressed; verifyCert / verifyCertV2 redo every step.

export type ListItem = [string, number];

export const subtle: SubtleCrypto | null =
  typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function' ? crypto.subtle : null;

const enc = new TextEncoder();
export const toHex = (b: Uint8Array): string => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string): Uint8Array => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
export async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  if (!subtle) throw new Error('no WebCrypto');
  return new Uint8Array(await subtle.digest('SHA-256', bytes as BufferSource));
}
/** 53 random bits from 7 bytes, as a number in [0, 1). */
export const unit = (b: Uint8Array, o: number): number =>
  ((((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0) * 2097152 + ((b[o + 4] << 13) | (b[o + 5] << 5) | (b[o + 6] >> 3))) / 9007199254740992;
export function cryptoUnit(): number {
  const a = crypto.getRandomValues(new Uint32Array(2));
  return (a[0] * 2097152 + (a[1] >>> 11)) / 9007199254740992;
}
/** Index chosen by u in [0, 1), each item weighted by its share. */
export function pick(list: ListItem[], u: number): number {
  const tot = list.reduce((s, e) => s + e[1], 0);
  let x = u * tot;
  for (let i = 0; i < list.length; i++) { x -= list[i][1]; if (x < 0) return i; }
  return list.length - 1;
}
/** The whole draw is a pure function of (seed, list): index of the winner, and u2 for where in its slice the wheel stops. */
export async function decide(seed: Uint8Array, list: ListItem[]): Promise<{ index: number; u2: number }> {
  const listHash = await sha256(enc.encode(JSON.stringify(list)));
  const both = new Uint8Array(64); both.set(seed); both.set(listHash, 32);
  const d = await sha256(both);
  return { index: pick(list, unit(d, 0)), u2: unit(d, 8) };
}

export interface Proof { c: string; s: string }
/** Keeps the next draw's secret seed and shows its fingerprint until the draw happens. */
export function createCommitter(onCommit: (fingerprint: string | null) => void) {
  let seed = new Uint8Array(32), commit = '', ready: Promise<void> = Promise.resolve();
  const prepare = async () => {
    seed = crypto.getRandomValues(new Uint8Array(32));
    if (!subtle) { commit = ''; onCommit(null); return; }
    commit = toHex(await sha256(seed)); onCommit(commit);
  };
  ready = prepare();
  return {
    /** Decides the draw with the current seed. Call reveal() once the wheel has stopped. */
    async draw(list: ListItem[]): Promise<{ index: number; u2: number; proof: Proof | null }> {
      await ready;
      if (!subtle) return { index: pick(list, cryptoUnit()), u2: cryptoUnit(), proof: null };
      const r = await decide(seed, list);
      return { ...r, proof: { c: commit, s: toHex(seed) } };
    },
    /** The current seed and its fingerprint (v2: one per session); null without WebCrypto. */
    async current(): Promise<{ seed: Uint8Array; commit: string } | null> {
      await ready;
      return subtle && commit ? { seed: seed.slice(), commit } : null;
    },
    /** A new seed for the next draw (the last one is now public). */
    renew(): void { ready = prepare(); },
    fingerprint: () => commit,
  };
}

/* ---------- v2: the canonical list ---------- */
// The list a session draws from, written so that anyone who has the same
// names gets the same fingerprint: each name without control characters,
// in Unicode NFC, trimmed, at most 200 characters; empty lines dropped; order
// and duplicates kept (a duplicate line is one more entry). The server checks
// the same rules (supabase/migrations/20261209120000_draw_records.sql).
export const MAX_NAME = 200;
export const MAX_ENTRIES = 20000;

/** A lone half of a surrogate pair cannot be stored nor hashed the same everywhere: it becomes U+FFFD. */
function wellFormed(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) { out += s[i] + s[i + 1]; i++; } else out += '�';
    } else if (c >= 0xdc00 && c <= 0xdfff) out += '�';
    else out += s[i];
  }
  return out;
}
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/g;
const SURROGATE = /[\ud800-\udfff]/;
export function canonicalName(raw: string): string {
  // the costly steps only run on the lines that need them: lists reach 20,000 lines
  let s = String(raw).replace(CONTROL, ' ');
  if (SURROGATE.test(s)) s = wellFormed(s);
  s = s.normalize('NFC').trim();
  if (s.length <= MAX_NAME) return s;
  const cps = Array.from(s);
  return cps.length > MAX_NAME ? cps.slice(0, MAX_NAME).join('').trim() : s;
}
/** One name per line, as the official draw reads its text box. */
export function canonicalNames(lines: string[]): string[] {
  const out: string[] = [];
  for (const line of lines) {
    const n = canonicalName(line);
    if (n) out.push(n);
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
}
/** The exact text whose SHA-256 is the list's fingerprint: a JSON array of the names. */
export const listText = (names: string[]): string => JSON.stringify(names);
export async function listFingerprint(names: string[]): Promise<string> {
  return toHex(await sha256(enc.encode(listText(names))));
}
export const isHex64 = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);

/* ---------- v2: the draws of a session ---------- */
export const NO_SALT = '0'.repeat(64);
export interface Pick {
  /** index in the names still in the draw (what the wheel shows) */
  r: number;
  /** where in its slice the wheel stops, 0 → 1 */
  u2: number;
  /** place in the full list, from 0 */
  position: number;
}
/**
 * Every draw of a session, in order (winners, then alternates). Draw k uses
 * d = SHA-256(seed ‖ salt ‖ list fingerprint ‖ k), all three 32 bytes and k one
 * byte; u = the first 53 bits of d as a number in [0, 1); the name drawn is
 * number floor(u × names left) among the names left, which then leaves the
 * list. Every entry weighs the same, so the places in the full list depend on
 * the number of entries only: they can be checked without the names.
 */
export async function drawPicks(seedHex: string, saltHex: string, listHashHex: string, total: number, draws: number): Promise<Pick[]> {
  const left = Array.from({ length: total }, (_, i) => i);
  const buf = new Uint8Array(97);
  buf.set(fromHex(seedHex), 0); buf.set(fromHex(saltHex), 32); buf.set(fromHex(listHashHex), 64);
  const out: Pick[] = [];
  for (let k = 0; k < draws && left.length > 0; k++) {
    buf[96] = k;
    const d = await sha256(buf);
    const r = Math.min(left.length - 1, Math.floor(unit(d, 0) * left.length));
    out.push({ r, u2: unit(d, 8), position: left[r] });
    left.splice(r, 1);
  }
  return out;
}

/* ---------- v2: what a record or a certificate claims, checked ---------- */
export interface CheckV2 {
  /** SHA-256(seed) is the fingerprint registered or shown before the spin */
  commitOk: boolean;
  /** the places in the list recomputed from seed, salt, list fingerprint and count */
  positions: number[];
  /** the claimed places match (when places are claimed) */
  positionsOk: boolean | null;
  /** with the names: their fingerprint is the claimed one */
  listOk: boolean | null;
  /** with the names: the names at those places, in order */
  winners: string[] | null;
  /** with the names: the claimed winners match */
  winnersOk: boolean | null;
}
export async function checkV2(input: {
  commit: string; seed: string; salt: string; listHash: string; entries: number; draws: number;
  names?: string[] | null; claimedWinners?: string[] | null; claimedPositions?: number[] | null;
}): Promise<CheckV2> {
  const { commit, seed, salt, listHash, entries, draws } = input;
  const ok = isHex64(commit) && isHex64(seed) && isHex64(salt) && isHex64(listHash) && Number.isInteger(entries) && entries >= 2 && Number.isInteger(draws) && draws >= 1 && draws < entries;
  if (!ok) return { commitOk: false, positions: [], positionsOk: false, listOk: null, winners: null, winnersOk: false };
  const commitOk = toHex(await sha256(fromHex(seed))) === commit;
  const picks = await drawPicks(seed, salt, listHash, entries, draws);
  const positions = picks.map((p) => p.position);
  const same = <T,>(a: T[], b: T[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  const positionsOk = input.claimedPositions ? same(positions, input.claimedPositions) : null;
  let listOk: boolean | null = null, winners: string[] | null = null, winnersOk: boolean | null = null;
  if (input.names) {
    listOk = input.names.length === entries && (await listFingerprint(input.names)) === listHash;
    winners = positions.map((p) => input.names![p] ?? '');
    winnersOk = input.claimedWinners ? same(winners, input.claimedWinners) : null;
  }
  return { commitOk, positions, positionsOk, listOk, winners, winnersOk };
}

/* ---------- certificates ---------- */
export interface CertDraw { c: string; s: string; w: string }
export interface Cert {
  v: 1;
  /** language of the page that made it */
  lang: string;
  /** time of the first draw, ms since 1970 */
  t: number;
  /** title of the draw, may be empty */
  ti: string;
  /** winners wanted, then alternates wanted */
  n: number;
  a: number;
  /** the list at the first draw */
  l: ListItem[];
  d: CertDraw[];
}
/** v2: one seed for the session; the public record's id and salt when there is one. */
export interface CertV2 {
  v: 2;
  lang: string;
  /** when the session started (the server's time when it was registered), ms since 1970 */
  t: number;
  ti: string;
  /** organiser, as they gave it; may be empty */
  o: string;
  n: number;
  a: number;
  /** the canonical names */
  l: string[];
  /** fingerprint, seed, server salt (NO_SALT without a record) */
  c: string;
  s: string;
  x: string;
  /** id of the public record (/v/<id>), or '' */
  id: string;
  /** names drawn: winners, then alternates */
  w: string[];
}
export type AnyCert = Cert | CertV2;

const b64url = (bytes: Uint8Array): string => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64url = (s: string): Uint8Array => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream as unknown as ReadableWritablePair<Uint8Array, Uint8Array>);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** "1" + deflate-raw, or "0" + plain JSON where the browser cannot compress. */
export async function encodeCert(cert: AnyCert): Promise<string> {
  const raw = enc.encode(JSON.stringify(cert));
  if (typeof CompressionStream !== 'undefined') {
    try { return '1' + b64url(await through(raw, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ }
  }
  return '0' + b64url(raw);
}

const isList = (l: unknown): l is ListItem[] =>
  Array.isArray(l) && l.length >= 2 && l.length <= 20000 &&
  l.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && x[0].length <= 200 && Number.isInteger(x[1]) && x[1] >= 1 && x[1] <= 1000);

export async function decodeCert(s: string): Promise<AnyCert | null> {
  try {
    let bytes = unb64url(s.slice(1));
    if (s[0] === '1') {
      if (typeof DecompressionStream === 'undefined') return null;
      bytes = await through(bytes, new DecompressionStream('deflate-raw'));
    } else if (s[0] !== '0') return null;
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as { v?: unknown };
    if (raw && raw.v === 2) return checkShapeV2(raw as CertV2);
    const c = raw as Cert;
    const hexOk = (x: unknown, n: number) => typeof x === 'string' && x.length === n && /^[0-9a-f]+$/.test(x);
    if (c.v !== 1 || !isList(c.l) || !Array.isArray(c.d) || !c.d.length || c.d.length > 60) return null;
    if (!c.d.every((d) => hexOk(d.c, 64) && hexOk(d.s, 64) && typeof d.w === 'string')) return null;
    if (!Number.isInteger(c.n) || !Number.isInteger(c.a) || typeof c.t !== 'number') return null;
    c.ti = typeof c.ti === 'string' ? c.ti.slice(0, 120) : '';
    c.lang = typeof c.lang === 'string' ? c.lang.slice(0, 8) : 'en';
    return c;
  } catch (e) {
    return null;
  }
}

export interface StepCheck { k: number; claimed: string; who: string; commitOk: boolean; ok: boolean }
/** Redoes every draw of the certificate: fingerprint of each seed, winner from the list of that moment. */
export async function verifyCert(cert: Cert): Promise<{ ok: boolean; steps: StepCheck[] }> {
  let list = cert.l.slice();
  const steps: StepCheck[] = [];
  for (let k = 0; k < cert.d.length; k++) {
    const d = cert.d[k], seed = fromHex(d.s);
    const commitOk = toHex(await sha256(seed)) === d.c;
    const r = await decide(seed, list);
    const who = list[r.index][0];
    steps.push({ k, claimed: d.w, who, commitOk, ok: commitOk && who === d.w });
    list = list.slice(0, r.index).concat(list.slice(r.index + 1));
    if (list.length === 0) break;
  }
  return { ok: steps.length === cert.d.length && steps.every((s) => s.ok), steps };
}

function checkShapeV2(c: CertV2): CertV2 | null {
  const names = Array.isArray(c.l) && c.l.length >= 2 && c.l.length <= MAX_ENTRIES && c.l.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 2 * MAX_NAME);
  if (!names || !isHex64(c.c) || !isHex64(c.s) || !isHex64(c.x)) return null;
  if (!Number.isInteger(c.n) || !Number.isInteger(c.a) || c.n < 1 || c.a < 0 || c.n + c.a >= c.l.length || c.n + c.a > 70) return null;
  if (!Array.isArray(c.w) || c.w.length !== c.n + c.a || !c.w.every((x) => typeof x === 'string')) return null;
  if (typeof c.t !== 'number') return null;
  c.ti = typeof c.ti === 'string' ? c.ti.slice(0, 120) : '';
  c.o = typeof c.o === 'string' ? c.o.slice(0, 80) : '';
  c.id = typeof c.id === 'string' && /^[A-Za-z0-9]{10}$/.test(c.id) ? c.id : '';
  c.lang = typeof c.lang === 'string' ? c.lang.slice(0, 8) : 'en';
  return c;
}

/** Redoes a v2 certificate: fingerprint of the seed, then every name drawn from the list. */
export async function verifyCertV2(cert: CertV2): Promise<{ ok: boolean; steps: StepCheck[]; check: CheckV2; listHash: string }> {
  const listHash = await listFingerprint(cert.l);
  const check = await checkV2({ commit: cert.c, seed: cert.s, salt: cert.x, listHash, entries: cert.l.length, draws: cert.n + cert.a, names: cert.l, claimedWinners: cert.w });
  const steps: StepCheck[] = cert.w.map((w, k) => {
    const who = check.winners ? check.winners[k] ?? '' : '';
    return { k, claimed: w, who, commitOk: check.commitOk, ok: check.commitOk && who === w };
  });
  return { ok: check.commitOk && !!check.winnersOk, steps, check, listHash };
}

/** Short code printed on the result image: the first fingerprint, grouped. */
export const shortCode = (c: string): string => c.slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');
