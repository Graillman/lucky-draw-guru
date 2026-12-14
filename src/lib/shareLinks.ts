import { rpcJson, supabaseEnabled } from "./supabase";

// Short links to a wheel: realwheelpicker.com/w/<id>.
//
// "Share" saves a copy of the list (Supabase, table shared_wheels, through the
// SQL function create_shared_wheel) and returns a 10-character id. The link
// opens the page the wheel was shared from with that list, and chat apps
// (Discord, WhatsApp, iMessage, Slack, X…) show its title and entries in
// their preview: functions/w/[id].js writes them into the page for them.
// Without the database (offline, an error) the long link of
// hooks/useShareableURL.ts, which carries the names after "#", is used.

export interface ShareEntry { pseudo: string; weight?: number }

export interface SharedWheel {
  id: string;
  title: string;
  entries: { pseudo: string; weight: number }[];
  settings: Record<string, unknown>;
  lang: string | null;
}

const ID_RE = /^[A-Za-z0-9]{10}$/;

/** The id of a shared wheel in the address: /w/<id>, or ?w=<id> (what the 404 page redirects to). */
export function sharedIdFromLocation(): string | null {
  try {
    const m = /^\/w\/([A-Za-z0-9]{10})\/?$/.exec(window.location.pathname);
    if (m) return m[1];
    const q = new URLSearchParams(window.location.search).get("w");
    return q && ID_RE.test(q) ? q : null;
  } catch {
    return null;
  }
}

/**
 * After a shared wheel is loaded, the address becomes the page's own again
 * (its canonical address): the list is now this visitor's, saved on the
 * device like any other, and a reload shows their changes, not the link's list.
 */
export function leaveSharedAddress(): void {
  try {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    const path = canonical ? new URL(canonical).pathname : "/";
    window.history.replaceState(window.history.state, "", path);
  } catch { /* the address stays as it is */ }
}

// The same wheel shared twice gives the same link (no new row each time).
const made = new Map<string, string>();

/** Creates the short link of a wheel. Null when the database cannot be reached. */
export async function createShareLink(input: {
  title?: string;
  entries: ShareEntry[];
  /** The page the wheel comes from, its colours, its spin time…: a small object. */
  settings?: Record<string, unknown>;
  lang?: string;
}): Promise<string | null> {
  if (!supabaseEnabled || typeof window === "undefined") return null;
  // Weights only where they say something: callers pass none when the wheel
  // ignores them (simple mode); 1 is the default; 0 cannot be drawn.
  const entries: { n: string; w?: number }[] = [];
  let chars = 0;
  for (const e of input.entries) {
    const n = String(e.pseudo ?? "").trim().slice(0, 200);
    if (!n) continue;
    chars += n.length;
    if (chars > 50_000) break; // the database's limit for one wheel
    const w = e.weight === undefined ? 1 : Number(e.weight);
    if (!Number.isFinite(w) || w <= 0) continue;
    entries.push(w === 1 ? { n } : { n, w: Math.min(w, 1_000_000) });
    if (entries.length === 1000) break;
  }
  if (entries.length === 0) return null;
  const title = (input.title ?? "").trim().slice(0, 120);
  const settings = input.settings ?? {};
  const key = JSON.stringify([title, entries, settings, input.lang ?? ""]);
  const known = made.get(key);
  if (known) return known;
  const id = await rpcJson<string>("create_shared_wheel", {
    p_title: title,
    p_entries: entries,
    p_settings: settings,
    p_lang: input.lang ?? null,
  });
  if (typeof id !== "string" || !ID_RE.test(id)) return null;
  const url = `${window.location.origin}/w/${id}`;
  made.set(key, url);
  return url;
}

interface Row {
  id?: string;
  title?: string;
  entries?: { n?: unknown; w?: unknown }[];
  settings?: unknown;
  lang?: string | null;
}

/** Opens a shared wheel (counted as one open). Null when it does not exist or cannot be read. */
export async function loadSharedWheel(id: string): Promise<SharedWheel | null> {
  if (!ID_RE.test(id)) return null;
  const r = await rpcJson<Row | null>("get_shared_wheel", { p_id: id });
  if (!r || !Array.isArray(r.entries)) return null;
  const entries = r.entries
    .filter((e) => e && typeof e.n === "string" && e.n.length > 0)
    .map((e) => ({ pseudo: e.n as string, weight: typeof e.w === "number" && e.w > 0 ? e.w : 1 }));
  if (entries.length === 0) return null;
  return {
    id,
    title: typeof r.title === "string" ? r.title : "",
    entries,
    settings: r.settings && typeof r.settings === "object" && !Array.isArray(r.settings) ? (r.settings as Record<string, unknown>) : {},
    lang: typeof r.lang === "string" ? r.lang : null,
  };
}

/** A setting read from a shared wheel, if it has the expected type. */
export function settingOf<T extends string | number | boolean>(s: Record<string, unknown>, key: string, type: "string" | "number" | "boolean"): T | undefined {
  const v = s[key];
  return typeof v === type ? (v as T) : undefined;
}

/**
 * A setting that holds one whole number per entry, in the entries' order (the
 * quantities of the percentage wheel: 0 for none). Undefined when the wheel was
 * shared without it; anything that is not a whole number of 1 to `max` reads as 0.
 * (The entries of a shared wheel keep only a name and a weight: what belongs to
 * each of them besides goes here, in a list as long as theirs.)
 */
export function settingInts(s: Record<string, unknown>, key: string, max: number): number[] | undefined {
  const v = s[key];
  if (!Array.isArray(v)) return undefined;
  return v.slice(0, 1000).map((n) => (typeof n === "number" && Number.isInteger(n) && n >= 1 ? Math.min(n, max) : 0));
}
