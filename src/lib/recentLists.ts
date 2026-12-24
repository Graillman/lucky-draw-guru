// The lists this device drew from: the last three, offered again in one tap in
// the home's panel (HomepageIsland). What someone did last time says more about
// what they want than any example (Bret Victor, "Magic Ink": the history comes
// before the question). Kept in the browser only, like the list itself, and
// forgotten in one press.

export interface SavedList {
  names: string[];
  /** Left out when every name has the same chance. */
  weights?: number[];
  /** The title of the draw, when it had one. */
  title?: string;
  /** When it was first kept (its place in the row) and last used (which one goes when a fourth comes). */
  born: number;
  used: number;
}

const KEY = "rwp:home-lists";
export const MAX_LISTS = 3;
/** Longer lists stay the current one (saved on its own) but are not kept beside it. */
const MAX_NAMES = 1000;

const isList = (v: unknown): v is SavedList => {
  const l = v as SavedList;
  return !!l && Array.isArray(l.names) && l.names.length >= 2 && l.names.every((n) => typeof n === "string")
    && (l.weights === undefined || (Array.isArray(l.weights) && l.weights.length === l.names.length && l.weights.every((w) => typeof w === "number" && Number.isFinite(w))))
    && typeof l.born === "number" && typeof l.used === "number";
};

export function readLists(): SavedList[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter(isList).slice(0, MAX_LISTS) : [];
  } catch { return []; }
}

export function writeLists(lists: SavedList[]): void {
  try {
    if (lists.length > 0) localStorage.setItem(KEY, JSON.stringify(lists));
    else localStorage.removeItem(KEY);
  } catch { /* private mode, storage full */ }
}

/** The names two lists share, as a part of the shorter one. */
const overlap = (a: string[], b: string[]): number => {
  const in_ = new Set(a);
  const same = b.filter((n) => in_.has(n)).length;
  return same / Math.max(1, Math.min(in_.size, b.length));
};

/**
 * The lists once `list` has been used. The same list with a name more or a name
 * less is the same list: it takes the place of the one kept, unless it only
 * lost names (the winners taken off as they are drawn): then the full one stays.
 */
export function keepList(lists: SavedList[], list: Pick<SavedList, "names" | "weights" | "title">, now = Date.now()): SavedList[] {
  if (list.names.length < 2 || list.names.length > MAX_NAMES) return lists;
  const at = lists.findIndex((l) => overlap(l.names, list.names) >= 0.6);
  if (at >= 0) {
    const kept = lists[at];
    const shrunk = list.names.length < kept.names.length && list.names.every((n) => kept.names.includes(n));
    const next: SavedList = shrunk
      ? { ...kept, used: now }
      : { names: list.names, weights: list.weights, title: list.title || kept.title, born: kept.born, used: now };
    return lists.map((l, i) => (i === at ? next : l));
  }
  const next = [{ ...list, title: list.title || undefined, born: now, used: now }, ...lists];
  if (next.length <= MAX_LISTS) return next;
  // the one left alone the longest goes
  const oldest = next.reduce((o, l) => (l.used < o.used ? l : o), next[next.length - 1]);
  return next.filter((l) => l !== oldest);
}

/** What a list is called on its button: the title of its draw, or its first name and how many follow. */
export const listName = (l: SavedList): string => (l.title ? l.title : `${l.names[0]} +${l.names.length - 1}`);
