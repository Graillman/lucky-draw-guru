// Verifiable draws: commit, spin, reveal.
//
// Before a spin the page shows a fingerprint: SHA-256 of a 32-byte secret seed
// from the browser's cryptographic generator. The winner is a pure function of
// that seed and the list (decide below); the wheel is then animated to stop on
// it. After the spin the seed is revealed: anyone can hash it, compare it with
// the fingerprint shown before, and recompute the winner from the list.
//
// A certificate holds the list and every draw of a session (winners, then
// alternates, each drawn from the list minus the names already drawn). It
// travels in a link, after the #, compressed; verifyCert redoes every step.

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
    /** A new seed for the next draw (the last one is now public). */
    renew(): void { ready = prepare(); },
    fingerprint: () => commit,
  };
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
export async function encodeCert(cert: Cert): Promise<string> {
  const raw = enc.encode(JSON.stringify(cert));
  if (typeof CompressionStream !== 'undefined') {
    try { return '1' + b64url(await through(raw, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ }
  }
  return '0' + b64url(raw);
}

const isList = (l: unknown): l is ListItem[] =>
  Array.isArray(l) && l.length >= 2 && l.length <= 20000 &&
  l.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && x[0].length <= 200 && Number.isInteger(x[1]) && x[1] >= 1 && x[1] <= 1000);

export async function decodeCert(s: string): Promise<Cert | null> {
  try {
    let bytes = unb64url(s.slice(1));
    if (s[0] === '1') {
      if (typeof DecompressionStream === 'undefined') return null;
      bytes = await through(bytes, new DecompressionStream('deflate-raw'));
    } else if (s[0] !== '0') return null;
    const c = JSON.parse(new TextDecoder().decode(bytes)) as Cert;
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

/** Short code printed on the result image: the first fingerprint, grouped. */
export const shortCode = (c: string): string => c.slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');
