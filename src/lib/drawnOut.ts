// Entries taken off a wheel by a draw ("Remove each winner from the wheel",
// the elimination mode) and the way back to their place in the list.

export interface ListEntry {
  pseudo: string;
  weight?: number;
}

/** An entry taken off the wheel, with where it stood, so that putting it back
 *  returns it to its place. */
export interface DrawnOut {
  pseudo: string;
  weight: number;
  /** The entry that followed it when it was taken off; null: it was the last. */
  before: string | null;
  /** Its position at that time. */
  at: number;
  /** Other lines of that name stayed in the list (takeOutLine): this one comes back beside them. */
  twin?: boolean;
}

export const isDrawnOut = (e: unknown): e is DrawnOut => {
  const d = e as DrawnOut;
  return !!d && typeof d.pseudo === "string" && d.pseudo !== "" && Number.isFinite(d.weight)
    && (d.before === null || typeof d.before === "string") && Number.isInteger(d.at);
};

/** Takes every entry named in `names` out of `list`, one at a time, noting where each stood. */
export function takeOut<T extends ListEntry>(list: T[], names: string[]): { next: T[]; taken: DrawnOut[] } {
  const next = [...list];
  const taken: DrawnOut[] = [];
  for (const name of names) {
    for (let i = next.findIndex((p) => p.pseudo === name); i >= 0; i = next.findIndex((p) => p.pseudo === name)) {
      taken.push({ pseudo: name, weight: next[i].weight ?? 1, before: next[i + 1]?.pseudo ?? null, at: i });
      next.splice(i, 1);
    }
  }
  return { next, taken };
}

/**
 * Takes one line out: the one at `at` when it holds `name` (the slice that was drawn),
 * else the first of that name. Where every line is an entry (the home tool), a name
 * written on seven lines loses one of them, and stays with six.
 */
export function takeOutLine<T extends ListEntry>(list: T[], name: string, at?: number): { next: T[]; taken: DrawnOut[] } {
  const i = at !== undefined && list[at]?.pseudo === name ? at : list.findIndex((p) => p.pseudo === name);
  if (i < 0) return { next: list, taken: [] };
  const next = [...list];
  next.splice(i, 1);
  const twin = next.some((p) => p.pseudo === name);
  return { next, taken: [{ pseudo: name, weight: list[i].weight ?? 1, before: list[i + 1]?.pseudo ?? null, at: i, ...(twin ? { twin } : {}) }] };
}

/**
 * Takes off one line per entry of `gone`: the line at its `at` when it still holds that
 * name, else the first line of that name not taken yet. (The ticket's "Remove the winner".)
 */
export function withoutLines<T extends ListEntry>(list: T[], gone: { name: string; at?: number }[]): T[] {
  const out = new Set<number>();
  for (const { name, at } of gone) {
    let i = at !== undefined && list[at]?.pseudo === name && !out.has(at) ? at : -1;
    if (i < 0) i = list.findIndex((p, k) => p.pseudo === name && !out.has(k));
    if (i >= 0) out.add(i);
  }
  return out.size === 0 ? list : list.filter((_, k) => !out.has(k));
}

/** Puts the entries back where they stood, the last one taken out first, so
 *  the list gets its order back. One already back in the list is skipped
 *  (unless it left while other lines of its name stayed: it is one more of them). */
export function putBack<T extends ListEntry>(list: T[], out: DrawnOut[], make: (pseudo: string, weight: number) => T): T[] {
  const next = [...list];
  const here = new Set(next.map((p) => p.pseudo));
  for (let k = out.length - 1; k >= 0; k--) {
    const e = out[k];
    if (!e.twin && here.has(e.pseudo)) continue;
    let i = e.before === null ? -1 : next.findIndex((p) => p.pseudo === e.before);
    if (i < 0) i = Math.min(Math.max(0, e.at), next.length);
    next.splice(i, 0, make(e.pseudo, e.weight));
    here.add(e.pseudo);
  }
  return next;
}

/** The names out and not back in the list, each once, in the order they left. */
export function namesOut(list: ListEntry[], out: DrawnOut[]): string[] {
  if (out.length === 0) return [];
  const here = new Set(list.map((p) => p.pseudo));
  const seen = new Set<string>();
  const names: string[] = [];
  for (const e of out) {
    if (here.has(e.pseudo) || seen.has(e.pseudo)) continue;
    seen.add(e.pseudo);
    names.push(e.pseudo);
  }
  return names;
}
