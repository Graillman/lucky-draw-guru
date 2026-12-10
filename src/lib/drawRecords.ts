import { rpcJson, supabaseEnabled } from './supabase';
import { isHex64 } from './wheel/fair';

// Public records of official draws: realwheelpicker.com/v/<id>.
//
// When its organiser switches the public proof page on (it is off by default),
// the official draw (components/ProDraw.astro) registers the draw on the
// site's database before its first spin: the fingerprint of its secret seed and
// the list (the server keeps the list's fingerprint and size, not the names,
// unless the organiser publishes them). The server answers with an id, its own
// time and a random salt that enters every draw (see lib/wheel/fair.ts). After
// the last spin the page reveals the seed and the names drawn; the server
// checks them against what was registered and recomputes them. The proof page
// (pages/verification.astro, served at /v/<id> by functions/v/[id].js) reads
// the record and checks it again in the visitor's browser.
// SQL: supabase/migrations/20261209120000_draw_records.sql.

export const RECORD_ID_RE = /^[A-Za-z0-9]{10}$/;
export const SITE = 'https://realwheelpicker.com';
export const proofPath = (id: string): string => `/v/${id}`;
export const proofUrl = (id: string): string => SITE + proofPath(id);

export interface Registration {
  id: string;
  /** server time, ISO 8601 */
  createdAt: string;
  salt: string;
  listHash: string;
  entries: number;
}

export interface SameListDraw { at: string; revealed: boolean; sameTitle: boolean; self: boolean }

export interface DrawRecord {
  id: string;
  createdAt: string;
  revealedAt: string | null;
  lang: string | null;
  title: string;
  organizer: string;
  entries: number;
  winnersWanted: number;
  alternatesWanted: number;
  listHash: string;
  commitment: string;
  salt: string;
  listPublic: boolean;
  /** the published list (null when not published, or not asked for) */
  names: string[] | null;
  seed: string | null;
  winners: string[] | null;
  positions: number[] | null;
  /** draws registered with the same list from 24 hours before to 24 hours after this one, this one included */
  sameList: { count: number; draws: SameListDraw[] };
  /** server time of the answer */
  now: string;
}

/** Null when `ms` passes first: a registration that hangs must not hold the spin for ever. */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    p.then((v) => { clearTimeout(timer); resolve(v); }, () => { clearTimeout(timer); resolve(null); });
  });
}

const str = (x: unknown): string => (typeof x === 'string' ? x : '');
const isTime = (x: unknown): x is string => typeof x === 'string' && !Number.isNaN(Date.parse(x));
const strList = (x: unknown): string[] | null => (Array.isArray(x) && x.every((s) => typeof s === 'string') ? (x as string[]) : null);
const intList = (x: unknown): number[] | null => (Array.isArray(x) && x.every((n) => Number.isInteger(n)) ? (x as number[]) : null);

/** Before the first spin. Null when the server cannot be reached or refuses (the draw then goes on without a record). */
export async function registerDraw(input: {
  commitment: string;
  names: string[];
  title: string;
  organizer: string;
  winners: number;
  alternates: number;
  lang: string;
  publishList: boolean;
}, timeoutMs = 10000): Promise<Registration | null> {
  if (!supabaseEnabled || !isHex64(input.commitment)) return null;
  const r = await withTimeout(rpcJson<Record<string, unknown>>('register_draw', {
    p_commitment: input.commitment,
    p_names: input.names,
    p_title: input.title.slice(0, 120),
    p_organizer: input.organizer.slice(0, 80),
    p_winners: input.winners,
    p_alternates: input.alternates,
    p_lang: input.lang,
    p_publish_list: input.publishList,
  }), timeoutMs);
  if (!r || typeof r !== 'object') return null;
  const id = str(r.id), salt = str(r.salt), listHash = str(r.list_hash), entries = Number(r.entries);
  if (!RECORD_ID_RE.test(id) || !isHex64(salt) || !isHex64(listHash) || !isTime(r.created_at) || entries !== input.names.length) return null;
  return { id, createdAt: r.created_at, salt, listHash, entries };
}

function parseRecord(r: Record<string, unknown>): DrawRecord | null {
  const id = str(r.id);
  if (!RECORD_ID_RE.test(id) || !isTime(r.created_at) || !isHex64(r.commitment) || !isHex64(r.salt) || !isHex64(r.list_hash)) return null;
  const entries = Number(r.entries), wn = Number(r.winners_wanted), an = Number(r.alternates_wanted);
  if (!Number.isInteger(entries) || !Number.isInteger(wn) || !Number.isInteger(an)) return null;
  const same = (r.same_list && typeof r.same_list === 'object' ? r.same_list : {}) as { count?: unknown; draws?: unknown };
  const draws = Array.isArray(same.draws)
    ? (same.draws as Record<string, unknown>[]).filter((d) => d && isTime(d.at)).map((d) => ({ at: d.at as string, revealed: d.revealed === true, sameTitle: d.same_title === true, self: d.this === true }))
    : [];
  return {
    id,
    createdAt: r.created_at,
    revealedAt: isTime(r.revealed_at) ? r.revealed_at : null,
    lang: typeof r.lang === 'string' ? r.lang : null,
    title: str(r.title),
    organizer: str(r.organizer),
    entries,
    winnersWanted: wn,
    alternatesWanted: an,
    listHash: r.list_hash,
    commitment: r.commitment,
    salt: r.salt,
    listPublic: r.list_public === true,
    names: strList(r.names),
    seed: isHex64(r.seed) ? r.seed : null,
    winners: strList(r.winners),
    positions: intList(r.positions),
    sameList: { count: Number.isInteger(same.count) ? (same.count as number) : draws.length, draws },
    now: isTime(r.now) ? r.now : new Date().toISOString(),
  };
}

/** After the last spin, once. Null when the server cannot be reached or refuses. */
export async function revealDraw(input: { id: string; seed: string; names: string[]; winners: string[] }): Promise<DrawRecord | null> {
  if (!supabaseEnabled || !RECORD_ID_RE.test(input.id) || !isHex64(input.seed)) return null;
  const r = await withTimeout(rpcJson<Record<string, unknown>>('reveal_draw', {
    p_id: input.id,
    p_seed: input.seed,
    p_names: input.names,
    p_winners: input.winners,
  }), 20000);
  return r && typeof r === 'object' ? parseRecord(r) : null;
}

/** The record of an id: 'missing' when there is none, null when the server cannot be reached. */
export async function getDrawRecord(id: string, withNames = true): Promise<DrawRecord | 'missing' | null> {
  if (!RECORD_ID_RE.test(id)) return 'missing';
  if (!supabaseEnabled) return null;
  const r = await withTimeout(rpcJson<Record<string, unknown>>('get_draw_record', { p_id: id, p_names: withNames }), 15000);
  if (!r || typeof r !== 'object') return null;
  if (r.found === false) return 'missing';
  return parseRecord(r);
}

/** The id in the address: /v/<id>, or /verification?id=<id> (the page itself, during development). */
export function recordIdFromLocation(): string | null {
  try {
    const m = /^\/v\/([A-Za-z0-9]{10})\/?$/.exec(window.location.pathname);
    if (m) return m[1];
    const q = new URLSearchParams(window.location.search).get('id');
    return q && RECORD_ID_RE.test(q) ? q : null;
  } catch {
    return null;
  }
}

/** An id from what someone pasted: the code itself or any link that ends with it. */
export function recordIdFromText(text: string): string | null {
  const t = text.trim();
  if (RECORD_ID_RE.test(t)) return t;
  const m = /\/v\/([A-Za-z0-9]{10})(?:[/?#]|$)/.exec(t) || /[?&]id=([A-Za-z0-9]{10})(?:&|#|$)/.exec(t);
  return m ? m[1] : null;
}
