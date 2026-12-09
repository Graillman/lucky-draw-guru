// Changing a Secret Santa group after its draw, without drawing everyone again.
//
// Someone drops out, someone joins late, a name was misspelt, a rule or a wish
// is added: the draw is mended with as few changes as possible. Every pair
// that still holds is kept; the people left without a valid pair are matched
// again at random; when that is not enough, a few kept pairs, chosen at random,
// are opened too. Only a full new draw if nothing smaller works.
//
// Then: whose link must be sent again, and whether sending only those links
// keeps the secret from the organiser (see `renewal`).

import {
  SANTA_MIN, cryptoRng, drawSanta, sameName,
  type Exclusion, type Rng, type SantaTicket,
} from "@/lib/secretSanta";

export interface MendInput {
  /** The names of the draw, and who gives to whom (positions in that list). */
  oldNames: string[];
  oldTo: number[];
  /** The group as it is now (no name twice). */
  names: string[];
  /** On the positions of `names`: [giver, receiver] pairs that are not allowed. */
  exclusions: Exclusion[];
  /** Nobody draws the person who drew them. */
  noSwaps: boolean;
}

export type MendResult =
  /** `to[i]`: the position of the person `names[i]` gives to; `moved`: the givers whose receiver is new (newcomers included). */
  | { ok: true; to: number[]; moved: number[] }
  | { ok: false; reason: "few" | "impossible" | "hard" };

/** Where each name of `a` is in `b` (-1 when it is not there). */
const positions = (a: string[], b: string[]) => a.map((n) => b.findIndex((m) => sameName(m, n)));

function shuffle<T>(a: T[], rng: Rng): void {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}

/** Whether every giver can be given a different receiver they are allowed to draw (Kuhn's matching). */
function hasMatching(n: number, allowed: Uint8Array): boolean {
  const owner = new Int32Array(n).fill(-1);
  const seen = new Uint8Array(n);
  const place = (g: number): boolean => {
    for (let r = 0; r < n; r++) {
      if (!allowed[g * n + r] || seen[r]) continue;
      seen[r] = 1;
      if (owner[r] === -1 || place(owner[r])) {
        owner[r] = g;
        return true;
      }
    }
    return false;
  };
  for (let g = 0; g < n; g++) {
    seen.fill(0);
    if (!place(g)) return false;
  }
  return true;
}

/**
 * The draw of `oldNames` carried over to `names` with as few changes as
 * possible, every rule respected.
 */
export function mendDraw(input: MendInput, rng: Rng = cryptoRng()): MendResult {
  const { oldNames, oldTo, names, exclusions, noSwaps } = input;
  const n = names.length;
  if (n < SANTA_MIN) return { ok: false, reason: "few" };

  const allowed = new Uint8Array(n * n).fill(1);
  for (let i = 0; i < n; i++) allowed[i * n + i] = 0;
  for (const [g, r] of exclusions) if (g >= 0 && g < n && r >= 0 && r < n) allowed[g * n + r] = 0;
  if (!hasMatching(n, allowed)) return { ok: false, reason: "impossible" };

  // The pairs of the draw that still hold.
  const before = positions(names, oldNames);
  const now = positions(oldNames, names);
  const old = new Int32Array(n).fill(-1);
  for (let g = 0; g < n; g++) {
    const k = before[g];
    if (k >= 0 && oldTo[k] >= 0 && oldTo[k] < oldNames.length) old[g] = now[oldTo[k]];
  }
  const kept = new Int32Array(n).fill(-1);
  for (let g = 0; g < n; g++) if (old[g] >= 0 && allowed[g * n + old[g]]) kept[g] = old[g];
  // Two people who now draw each other while the rule forbids it: one of the
  // two pairs is opened, at random.
  if (noSwaps) {
    for (let g = 0; g < n; g++) {
      const r = kept[g];
      if (r > g && kept[r] === g) {
        if (rng.int(2)) kept[g] = -1;
        else kept[r] = -1;
      }
    }
  }

  const moved = (to: Int32Array) => {
    const out: number[] = [];
    for (let g = 0; g < n; g++) if (to[g] !== old[g]) out.push(g);
    return out;
  };

  // Gives a receiver to every giver without one, the most constrained first,
  // the possible receivers tried in random order. `null` if none fits.
  const complete = (base: Int32Array): Int32Array | null => {
    const to = Int32Array.from(base);
    const taken = new Uint8Array(n);
    for (let g = 0; g < n; g++) if (to[g] >= 0) taken[to[g]] = 1;
    const free: number[] = [];
    for (let r = 0; r < n; r++) if (!taken[r]) free.push(r);
    const givers: number[] = [];
    for (let g = 0; g < n; g++) if (to[g] < 0) givers.push(g);
    const options = new Map<number, number[]>();
    for (const g of givers) {
      const list = free.filter((r) => allowed[g * n + r]);
      shuffle(list, rng);
      options.set(g, list);
    }
    shuffle(givers, rng);
    givers.sort((a, b) => options.get(a)!.length - options.get(b)!.length);
    let steps = 0;
    const place = (k: number): boolean => {
      if (k === givers.length) return true;
      const g = givers[k];
      for (const r of options.get(g)!) {
        if (taken[r] || (noSwaps && to[r] === g)) continue;
        if (++steps > 20_000) return false;
        to[g] = r;
        taken[r] = 1;
        if (place(k + 1)) return true;
        to[g] = -1;
        taken[r] = 0;
      }
      return false;
    };
    return place(0) ? to : null;
  };

  const first = complete(kept);
  if (first) return { ok: true, to: Array.from(first), moved: moved(first) };

  // Not enough: open one kept pair, then two… chosen at random.
  const keptGivers: number[] = [];
  for (let g = 0; g < n; g++) if (kept[g] >= 0) keptGivers.push(g);
  for (let open = 1; open <= Math.min(6, keptGivers.length); open++) {
    for (let attempt = 0; attempt < 300; attempt++) {
      const pick = keptGivers.slice();
      shuffle(pick, rng);
      const base = Int32Array.from(kept);
      for (const g of pick.slice(0, open)) base[g] = -1;
      const to = complete(base);
      if (to) return { ok: true, to: Array.from(to), moved: moved(to) };
    }
  }

  // Nothing small works: a new draw for everyone.
  const fresh = drawSanta(n, { exclusions, noSwaps }, rng);
  if (fresh.ok === false) return { ok: false, reason: fresh.reason };
  const to = Int32Array.from(fresh.to);
  return { ok: true, to: fresh.to, moved: moved(to) };
}

/** What a link shows, compared field by field (not the other names on its wheel). */
export function ticketDiff(a: SantaTicket | null, b: SantaTicket): { any: boolean; besidesReceiver: boolean } {
  if (!a) return { any: true, besidesReceiver: true };
  const v = (s: string | undefined) => (s ?? "").trim();
  const besidesReceiver = v(a.from) !== v(b.from) || v(a.title) !== v(b.title) || v(a.budget) !== v(b.budget)
    || v(a.date) !== v(b.date) || v(a.note) !== v(b.note) || v(a.wish) !== v(b.wish);
  return { any: besidesReceiver || v(a.to) !== v(b.to), besidesReceiver };
}

export interface RenewalInput {
  oldNames: string[];
  oldTo: number[];
  names: string[];
  /** By giver (positions in `names`): their link shows something else now / something else than a new receiver. */
  changed: boolean[];
  changedBesidesReceiver: boolean[];
}

/**
 * Whose link must be sent again after a mend.
 *
 * `quiet`: only the links that changed are new, and knowing whose they are
 * tells the organiser nothing about who gives to whom today. That is the case
 * when people only dropped out: whoever had drawn one of them now gives to the
 * person the dropout had drawn, a name the organiser does not know.
 *
 * Otherwise (a newcomer, a wish, a date, a rule, a name corrected), knowing
 * which links changed would give a pair away (who drew the newcomer, who
 * gives to the person whose wish was added): every link is renewed, and
 * every person gets theirs again, most of them showing the same name.
 */
export function renewal(input: RenewalInput): { quiet: boolean; renew: number[] } {
  const { oldNames, oldTo, names, changed, changedBesidesReceiver } = input;
  const all = names.map((_, i) => i);
  const before = positions(names, oldNames);
  // a newcomer: whoever draws them would be given away
  if (before.some((k) => k < 0)) return { quiet: false, renew: all };
  const stillHere = (k: number) => names.some((m) => sameName(m, oldNames[k]));
  const renew: number[] = [];
  for (let g = 0; g < names.length; g++) {
    if (!changed[g]) continue;
    if (changedBesidesReceiver[g]) return { quiet: false, renew: all };
    // a new receiver although the one they had is still in the group: a mended pair
    if (stillHere(oldTo[before[g]])) return { quiet: false, renew: all };
    renew.push(g);
  }
  return { quiet: true, renew };
}

/** A short fingerprint of a long text (cyrb53): the copy of a draw keeps it instead of the text. */
export function fingerprint(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return "#" + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
