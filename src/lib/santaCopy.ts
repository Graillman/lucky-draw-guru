// The organiser's copy of a Secret Santa draw.
//
// The group and its draw live in the organiser's browser (localStorage), and a
// browser can forget them: private browsing, cleared data, Safari on an iPhone
// after about a week without a visit. The copy is a private link that brings
// everything back on any device: the names, the rules, the details, the
// wishes, who gives to whom and which links were sent. Like a person's link,
// it carries its content after "#", masked so that nothing can be read in the
// address, and it is sent to no server. It holds the whole draw: whoever opens
// it can see who gives to whom, so it is meant for the organiser alone.
//
// The links themselves are not in the copy (they would make it very long):
// they are written again from it, each showing the same name and the same
// details as before.

import { NAME_MAX, NOTE_MAX, SANTA_MAX, TITLE_MAX, BUDGET_MAX, WISH_MAX, nameKey } from "@/lib/secretSanta";

export interface CopyRule { a: string; b: string; both: boolean }
export interface CopyDetails { title: string; budget: string; date: string; note: string }

export interface CopyDraw {
  names: string[];
  to: number[];
  sent: boolean[];
  /** Links written again since they were sent (after a change of the group). */
  renewed: boolean[];
  at: number;
  updated?: number;
  /** What the links were written from (a fingerprint), to notice later changes. */
  stamp: string;
  /** What the links show: the details of the event, and each receiver's wishes (by position in `names`). */
  shown: CopyDetails;
  wishes: string[];
}

export interface CopyPrevious { at: number; pairs: [string, string][] }

export interface SantaCopy {
  /** The list as typed (one name per line). */
  namesText: string;
  rules: CopyRule[];
  noSwaps: boolean;
  details: CopyDetails;
  /** By name key. */
  wishes: Record<string, string>;
  draw: CopyDraw | null;
  previous: CopyPrevious | null;
  avoidPrev: boolean;
}

/** The parameter that carries a copy after "#". */
export const COPY_PARAM = "o";

/** The copy of an address, from its "#o=…" part (or `null`). */
export function copyCodeFromHash(hash: string): string | null {
  const m = /(?:^#|[#&])o=([A-Za-z0-9_-]+)/.exec(hash);
  return m ? m[1] : null;
}

// ── Encoding (the same scheme as a person's link) ───────────────────────────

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

/** 32 bits that change when the copy was cut or altered on its way. */
function check(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const clip = (s: unknown, max: number) => (typeof s === "string" ? Array.from(s).slice(0, max).join("") : "");
const bits = (a: boolean[]) => a.map((b) => (b ? "1" : "0")).join("");
const unbits = (s: unknown, n: number) => (typeof s === "string" ? Array.from({ length: n }, (_, i) => s[i] === "1") : Array<boolean>(n).fill(false));
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const detailsOut = (d: CopyDetails) => [clip(d.title, TITLE_MAX), clip(d.budget, BUDGET_MAX), isDate(d.date) ? d.date : "", clip(d.note, NOTE_MAX)];
const detailsIn = (v: unknown): CopyDetails => {
  const a = Array.isArray(v) ? v : [];
  return { title: clip(a[0], TITLE_MAX), budget: clip(a[1], BUDGET_MAX), date: isDate(a[2]) ? a[2] : "", note: clip(a[3], NOTE_MAX) };
};

/** The wish of each person of `names`, as the links would show it. */
const wishesOf = (names: string[], wishes: Record<string, string>) => names.map((n) => clip((wishes[nameKey(n)] ?? "").trim(), WISH_MAX));
const trimmed = (d: CopyDetails): CopyDetails => ({ title: d.title.trim(), budget: d.budget.trim(), date: d.date, note: d.note.trim() });

/** The text that goes after "#o=" in the copy's link. */
export function encodeCopy(copy: SantaCopy): string {
  const d = copy.draw;
  // What the links show is most often what the group says now: written once
  // (0 stands for "the same"), which keeps the copy short.
  const sameShown = d && JSON.stringify(trimmed(d.shown)) === JSON.stringify(trimmed(copy.details));
  const sameWishes = d && JSON.stringify(d.wishes) === JSON.stringify(wishesOf(d.names, copy.wishes));
  const sameNames = d && copy.namesText === d.names.join("\n");
  const body = JSON.stringify([
    "c1",
    sameNames ? 0 : copy.namesText,
    copy.rules.map((r) => [clip(r.a, NAME_MAX), clip(r.b, NAME_MAX), r.both ? 1 : 0]),
    copy.noSwaps ? 1 : 0,
    detailsOut(copy.details),
    Object.entries(copy.wishes).filter(([, w]) => w.trim()).map(([k, w]) => [clip(k, NAME_MAX * 2), clip(w, WISH_MAX)]),
    d ? [d.names, d.to, bits(d.sent), bits(d.renewed), d.at, d.updated ?? 0, d.stamp, sameShown ? 0 : detailsOut(d.shown), sameWishes ? 0 : d.wishes.map((w) => clip(w, WISH_MAX))] : 0,
    copy.previous ? [copy.previous.at, copy.previous.pairs] : 0,
    copy.avoidPrev ? 1 : 0,
  ]);
  const text = new TextEncoder().encode(body);
  const sum = check(text);
  const out = new Uint8Array(4 + text.length + 4);
  const seed = new Uint32Array(1);
  crypto.getRandomValues(seed);
  const s = seed[0];
  out[0] = (s >>> 24) & 255;
  out[1] = (s >>> 16) & 255;
  out[2] = (s >>> 8) & 255;
  out[3] = s & 255;
  const payload = out.subarray(4);
  payload.set(text);
  payload[text.length] = (sum >>> 24) & 255;
  payload[text.length + 1] = (sum >>> 16) & 255;
  payload[text.length + 2] = (sum >>> 8) & 255;
  payload[text.length + 3] = sum & 255;
  mask(payload, s);
  return toBase64Url(out);
}

/** Reads a copy back. `null` when it is incomplete, altered, or not a copy. */
export function decodeCopy(code: string): SantaCopy | null {
  const bytes = fromBase64Url(code.trim());
  if (!bytes || bytes.length < 4 + 4 + 10) return null;
  const seed = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  const payload = bytes.slice(4);
  mask(payload, seed);
  const text = payload.subarray(0, payload.length - 4);
  const p = payload.length - 4;
  const sum = ((payload[p] << 24) | (payload[p + 1] << 16) | (payload[p + 2] << 8) | payload[p + 3]) >>> 0;
  if (check(text) !== sum) return null;
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(text));
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data[0] !== "c1") return null;
  const [, typed, rules, noSwaps, details, wishes, draw, previous, avoidPrev] = data as unknown[];
  if (typed !== 0 && (typeof typed !== "string" || typed.length > SANTA_MAX * (NAME_MAX + 2) * 2)) return null;

  const isName = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= NAME_MAX * 2;
  const outRules: CopyRule[] = Array.isArray(rules)
    ? rules.filter((r): r is unknown[] => Array.isArray(r) && isName(r[0]) && isName(r[1])).slice(0, 500)
      .map((r) => ({ a: r[0] as string, b: r[1] as string, both: r[2] === 1 }))
    : [];
  const outWishes: Record<string, string> = {};
  if (Array.isArray(wishes)) {
    for (const w of wishes.slice(0, SANTA_MAX * 2)) {
      if (Array.isArray(w) && isName(w[0]) && typeof w[1] === "string") outWishes[w[0]] = clip(w[1], WISH_MAX);
    }
  }

  let outDraw: CopyDraw | null = null;
  if (Array.isArray(draw)) {
    const [names, to, sent, renewed, at, updated, stamp, shown, dw] = draw as unknown[];
    if (!Array.isArray(names) || !names.every(isName) || names.length < 3 || names.length > SANTA_MAX) return null;
    const n = names.length;
    // who gives to whom: everyone gives once, receives once, never to themself
    if (!Array.isArray(to) || to.length !== n) return null;
    const seen = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const r = to[i];
      if (typeof r !== "number" || !Number.isInteger(r) || r < 0 || r >= n || r === i || seen[r]) return null;
      seen[r] = 1;
    }
    if (typeof at !== "number" || !Number.isFinite(at) || typeof stamp !== "string" || stamp.length > 20_000) return null;
    outDraw = {
      names: names as string[],
      to: to as number[],
      sent: unbits(sent, n),
      renewed: unbits(renewed, n),
      at,
      updated: typeof updated === "number" && updated > 0 ? updated : undefined,
      stamp,
      shown: shown === 0 ? trimmed(detailsIn(details)) : detailsIn(shown),
      wishes: dw === 0
        ? wishesOf(names as string[], outWishes)
        : Array.from({ length: n }, (_, i) => (Array.isArray(dw) ? clip(dw[i], WISH_MAX) : "")),
    };
  }
  const namesText = typed === 0 ? (outDraw ? outDraw.names.join("\n") : "") : (typed as string);

  let outPrevious: CopyPrevious | null = null;
  if (Array.isArray(previous) && typeof previous[0] === "number" && Array.isArray(previous[1])) {
    const pairs = (previous[1] as unknown[])
      .filter((x): x is [string, string] => Array.isArray(x) && isName(x[0]) && isName(x[1]))
      .slice(0, SANTA_MAX)
      .map((x) => [x[0], x[1]] as [string, string]);
    if (pairs.length) outPrevious = { at: previous[0], pairs };
  }

  return {
    namesText,
    rules: outRules,
    noSwaps: noSwaps === 1,
    details: detailsIn(details),
    wishes: outWishes,
    draw: outDraw,
    previous: outPrevious,
    avoidPrev: avoidPrev === 1,
  };
}
