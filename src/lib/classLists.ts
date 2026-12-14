// Classes remembered on this device: named lists ("5e B", "Monday stand-up")
// for the name wheels and the classroom picker (components/ClassLists.tsx).
//
// Everything stays in this browser's localStorage: no account, nothing sent
// anywhere. A class moves to another device as a file (all the classes as
// JSON, or the names of one class as CSV) or as a link whose fragment
// (#class=…) carries the names: a browser never sends the fragment to a server.
//
// A class holds its names, and what makes picking fair over time:
//  - a round: "everyone once before anyone twice" (on by default). A name
//    drawn sits out until every name present has been drawn, then the round
//    starts again by itself;
//  - who is away today: left out of the wheel for the day, not deleted; the
//    next day everyone is back;
//  - a log: who was picked, and when.

export interface ClassPick { name: string; at: number }

export interface SavedClass {
  id: string;
  name: string;
  names: string[];
  /** When the class was last opened or drawn from: the menu lists the last used first. */
  used: number;
  /** Everyone once before anyone twice. */
  rotation: boolean;
  /** The names drawn in the current round. */
  round: string[];
  /** The names away on `absentDay` (another day, nobody is away). */
  absent: string[];
  absentDay: string;
  /** Who was picked and when, oldest first. */
  log: ClassPick[];
}

/** A class read from a file or a link, before it gets an id on this device. */
export type ClassDraft = Omit<SavedClass, "id" | "absent" | "absentDay">;

export const CLASS_NAME_MAX = 40;
const NAMES_MAX = 1000;
const LOG_MAX = 3000;
const CLASSES_MAX = 200;

export const STORE_KEY = "rwp:classes";
/** The class a page has open (none: the page's own list). */
const activeKey = (page: string) => `rwp:classes:on:${page}`;
/** The page's own list, kept aside while one of the classes is open. */
const quickKey = (page: string) => `rwp:classes:quick:${page}`;

// ── Small helpers ───────────────────────────────────────────────────────────

/** The local day of a moment, as 2026-12-14. */
export function dayKey(at: number = Date.now()): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The local hour of a moment, as 09:05. */
export function hourKey(at: number): string {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** The names of a list, trimmed, each once, in their order. */
export function cleanNames(list: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    if (typeof raw !== "string") continue;
    const name = raw.trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
    if (out.length >= NAMES_MAX) break;
  }
  return out;
}

export const sameNames = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((n, i) => n === b[i]);

/** A class name as typed: one line, at most CLASS_NAME_MAX characters. */
export const cleanClassName = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, CLASS_NAME_MAX);

/** The name, or "name (2)", "name (3)"… when another class already has it. */
export function uniqueName(name: string, taken: readonly string[]): string {
  const base = cleanClassName(name);
  const used = new Set(taken.map((t) => t.toLocaleLowerCase()));
  if (!used.has(base.toLocaleLowerCase())) return base;
  for (let i = 2; ; i++) {
    const next = `${base.slice(0, CLASS_NAME_MAX - 5)} (${i})`;
    if (!used.has(next.toLocaleLowerCase())) return next;
  }
}

function newId(): string {
  const bytes = new Uint8Array(8);
  try { crypto.getRandomValues(bytes); } catch { for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256); }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function makeClass(name: string, names: readonly string[], from?: Partial<ClassDraft>): SavedClass {
  const list = cleanNames(names);
  const inList = new Set(list);
  return {
    id: newId(),
    name: cleanClassName(name) || "?",
    names: list,
    used: from?.used ?? Date.now(),
    rotation: from?.rotation ?? true,
    round: cleanNames(from?.round ?? []).filter((n) => inList.has(n)),
    absent: [],
    absentDay: "",
    log: (from?.log ?? []).slice(-LOG_MAX),
  };
}

// ── Storage ─────────────────────────────────────────────────────────────────

const isPick = (p: unknown): p is ClassPick =>
  !!p && typeof (p as ClassPick).name === "string" && Number.isFinite((p as ClassPick).at);

function toClass(x: unknown): SavedClass | null {
  if (!x || typeof x !== "object") return null;
  const c = x as Partial<SavedClass>;
  if (typeof c.id !== "string" || typeof c.name !== "string" || !Array.isArray(c.names)) return null;
  const names = cleanNames(c.names);
  const inList = new Set(names);
  return {
    id: c.id,
    name: cleanClassName(c.name) || "?",
    names,
    used: Number.isFinite(c.used) ? Number(c.used) : 0,
    rotation: c.rotation !== false,
    round: Array.isArray(c.round) ? cleanNames(c.round).filter((n) => inList.has(n)) : [],
    absent: Array.isArray(c.absent) ? cleanNames(c.absent).filter((n) => inList.has(n)) : [],
    absentDay: typeof c.absentDay === "string" ? c.absentDay : "",
    log: Array.isArray(c.log) ? c.log.filter(isPick).slice(-LOG_MAX) : [],
  };
}

/** The classes kept on this device. */
export function readClasses(): SavedClass[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
    const list = Array.isArray((data as { classes?: unknown })?.classes) ? (data as { classes: unknown[] }).classes : [];
    return list.map(toClass).filter((c): c is SavedClass => c !== null).slice(0, CLASSES_MAX);
  } catch {
    return [];
  }
}

/** Saves the classes; false when the browser refuses (private mode, storage full). */
export function writeClasses(list: readonly SavedClass[]): boolean {
  try {
    if (list.length === 0) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, classes: list.slice(0, CLASSES_MAX) }));
    return true;
  } catch {
    return false;
  }
}

export function readActive(page: string): string | null {
  try { return localStorage.getItem(activeKey(page)); } catch { return null; }
}

export function writeActive(page: string, id: string | null): void {
  try {
    if (id) localStorage.setItem(activeKey(page), id);
    else localStorage.removeItem(activeKey(page));
  } catch { /* private mode */ }
}

export function readQuick(page: string): string[] | null {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(quickKey(page)) ?? "null");
    return Array.isArray(data) ? cleanNames(data) : null;
  } catch {
    return null;
  }
}

export function writeQuick(page: string, names: readonly string[]): void {
  try { localStorage.setItem(quickKey(page), JSON.stringify(cleanNames(names))); } catch { /* private mode */ }
}

// ── Turns, absences, picks ──────────────────────────────────────────────────

export interface ClassState {
  /** The names here today. */
  present: string[];
  /** What the wheel may draw: the names here today not drawn in this round (all of them when nobody is left). */
  pool: string[];
  /** How many of the names here today have not been drawn in this round. */
  left: number;
  /** How many names are away today. */
  away: number;
  /** Some of the names here today have been drawn in this round. */
  underWay: boolean;
}

export const awayToday = (c: SavedClass, day: string = dayKey()): Set<string> => new Set(c.absentDay === day ? c.absent : []);

export function classState(c: SavedClass, day: string = dayKey()): ClassState {
  const away = awayToday(c, day);
  const present = c.names.filter((n) => !away.has(n));
  if (!c.rotation) return { present, pool: present, left: present.length, away: c.names.length - present.length, underWay: false };
  const drawn = new Set(c.round);
  const remaining = present.filter((n) => !drawn.has(n));
  // Everyone here has been drawn (someone not drawn yet was marked away): a new round.
  const fresh = remaining.length === 0;
  return {
    present,
    pool: fresh ? present : remaining,
    left: fresh ? present.length : remaining.length,
    away: c.names.length - present.length,
    underWay: !fresh && remaining.length < present.length,
  };
}

/**
 * The class after a draw: the names picked go to the log and, with the
 * rule of turns, sit out for the rest of the round. When nobody here today is
 * left, the round starts again (`restarted`).
 */
export function withPick(c: SavedClass, picked: readonly string[], at: number = Date.now(), day: string = dayKey(at)): { next: SavedClass; restarted: boolean } {
  const inList = new Set(c.names);
  const names = cleanNames(picked).filter((n) => inList.has(n));
  if (names.length === 0) return { next: c, restarted: false };
  const log = [...c.log, ...names.map((name) => ({ name, at }))].slice(-LOG_MAX);
  if (!c.rotation) return { next: { ...c, log, used: at }, restarted: false };
  const present = classState(c, day).present;
  const drawn = new Set(c.round);
  // Everyone here had already been drawn (someone left was marked away): this draw opens a new round.
  const base = present.some((n) => !drawn.has(n)) ? c.round : [];
  const round = cleanNames([...base, ...names]);
  const restarted = present.length > 0 && present.every((n) => round.includes(n));
  return { next: { ...c, log, used: at, round: restarted ? [] : round }, restarted };
}

/** The class with its names as typed now: the round and the absences keep only names still in it. */
export function withNames(c: SavedClass, names: readonly string[]): SavedClass {
  const list = cleanNames(names);
  const inList = new Set(list);
  return { ...c, names: list, round: c.round.filter((n) => inList.has(n)), absent: c.absent.filter((n) => inList.has(n)) };
}

/** A name marked away today, or back. */
export function withAway(c: SavedClass, name: string, away: boolean, day: string = dayKey()): SavedClass {
  const now = awayToday(c, day);
  if (away) now.add(name);
  else now.delete(name);
  return { ...c, absent: c.names.filter((n) => now.has(n)), absentDay: day };
}

// ── Files and links ─────────────────────────────────────────────────────────

const FILE_KIND = "realwheelpicker.com/classes";

/** All the classes, as the file that moves them to another device. */
export function classesFile(list: readonly SavedClass[]): string {
  return JSON.stringify({
    kind: FILE_KIND,
    version: 1,
    saved: new Date().toISOString(),
    classes: list.map((c) => ({
      name: c.name,
      names: c.names,
      rotation: c.rotation,
      round: c.round,
      used: new Date(c.used || Date.now()).toISOString(),
      log: c.log.map((p) => ({ name: p.name, at: new Date(p.at).toISOString() })),
    })),
  }, null, 2) + "\n";
}

function toDraft(x: unknown): ClassDraft | null {
  if (!x || typeof x !== "object") return null;
  const c = x as Record<string, unknown>;
  const name = typeof c.name === "string" ? cleanClassName(c.name) : "";
  const names = Array.isArray(c.names) ? cleanNames(c.names) : [];
  if (!name || names.length === 0) return null;
  const when = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" ? Date.parse(v) : NaN);
  const log: ClassPick[] = Array.isArray(c.log)
    ? c.log.flatMap((p) => {
      const at = when((p as { at?: unknown })?.at);
      const n = (p as { name?: unknown })?.name;
      return typeof n === "string" && Number.isFinite(at) ? [{ name: n, at }] : [];
    })
    : [];
  const used = when(c.used);
  return {
    name,
    names,
    rotation: c.rotation !== false,
    round: Array.isArray(c.round) ? cleanNames(c.round) : [],
    used: Number.isFinite(used) ? used : Date.now(),
    log: log.slice(-LOG_MAX),
  };
}

/** The classes of a file saved by this site (or of one class written the same way), or null. */
export function readClassesFile(text: string): ClassDraft[] | null {
  let data: unknown;
  try { data = JSON.parse(text.replace(/^﻿/, "")); } catch { return null; }
  const raw = Array.isArray(data) ? data
    : Array.isArray((data as { classes?: unknown })?.classes) ? (data as { classes: unknown[] }).classes
    : data && typeof data === "object" && Array.isArray((data as { names?: unknown }).names) ? [data]
    : null;
  if (!raw) return null;
  return raw.map(toDraft).filter((d): d is ClassDraft => d !== null).slice(0, CLASSES_MAX);
}

/**
 * Adds classes read from a file or a link. A class already here (the same
 * name and the same names) is not added twice; another one with a name in
 * use gets "(2)" after it. Returns the new list and the classes added.
 */
export function mergeDrafts(list: readonly SavedClass[], drafts: readonly ClassDraft[]): { list: SavedClass[]; added: SavedClass[]; found: SavedClass[] } {
  const next = [...list];
  const added: SavedClass[] = [];
  const found: SavedClass[] = [];
  for (const d of drafts) {
    const same = next.find((c) => c.name === d.name && sameNames(c.names, d.names));
    if (same) { found.push(same); continue; }
    const c = makeClass(uniqueName(d.name, next.map((x) => x.name)), d.names, d);
    next.unshift(c);
    added.push(c);
  }
  return { list: next.slice(0, CLASSES_MAX), added, found };
}

/** A class name from a file name: "5e B.csv" → "5e B". */
export function nameFromFile(fileName: string): string {
  return cleanClassName(fileName.replace(/\.[A-Za-z0-9]{1,5}$/, "").replace(/[_]+/g, " ")) || "?";
}

/** A name safe in a file name: "5e B" → "5e-b". */
export function fileSlug(name: string): string {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) || "class";
}

const quoteCell = (v: string) => (/[",;\n\r\t]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** The names of a class, one per row under a header: a list any spreadsheet opens and this site imports again. */
export function namesCsv(c: SavedClass, header: string): string {
  return "﻿" + [header, ...c.names].map(quoteCell).join("\r\n") + "\r\n";
}

/** Saves a file made in the page (nothing is uploaded). */
export function saveFile(fileName: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const LINK_PARAM = "class";

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string | null {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** A link to this page that carries one class after the # (the browser never sends that part to a server). */
export function classLink(c: SavedClass, pageUrl: string): string {
  const url = new URL(pageUrl);
  url.search = "";
  url.hash = `${LINK_PARAM}=${toBase64Url(JSON.stringify({ v: 1, n: c.name, l: c.names }))}`;
  return url.toString();
}

/** The class a link carries (#class=…), or null. */
export function readClassLink(hash: string): ClassDraft | null {
  try {
    const code = new URLSearchParams(hash.replace(/^#/, "")).get(LINK_PARAM);
    if (!code) return null;
    const json = fromBase64Url(code);
    if (!json) return null;
    const data = JSON.parse(json) as { n?: unknown; l?: unknown };
    return toDraft({ name: data.n, names: data.l });
  } catch {
    return null;
  }
}

/** Takes the class out of the address bar once it is on this device (a reload must not add it again). */
export function stripClassLink(): void {
  try {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (!params.has(LINK_PARAM)) return;
    params.delete(LINK_PARAM);
    const rest = params.toString();
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + (rest ? `#${rest}` : ""));
  } catch { /* the address stays */ }
}
