// The slices of a wheel that shows its odds, lettered on two lines: the name,
// and its chance under it, both ending at the rim. The name gets the whole
// length of its slice, so it is larger, and seldom cut. Shared by the wheel on
// the page (components/SpinningWheel) and the picture to share
// (lib/shareCard), so that the two letter a slice alike. Pure geometry: the
// caller measures its texts.

/** A slice lettered on one line: its name, then its chance at the rim. */
interface OneLine {
  text: string;
  fs: number;
  /** The chance, on a slice wide enough to hold it. */
  pct?: string;
  pfs?: number;
  reserve?: number;
}

/** Middle of each line, across the radius: the name's, then its chance's. */
export type Rows = [number, number];

interface Dial {
  /** Where the lines end (near the rim), and the nearest to the hub that they may start. */
  rOut: number;
  rMin: number;
  /** The largest name; the largest chance, and the size it keeps where there is room. */
  largest: number;
  chanceMax: number;
  chanceFair: number;
  /** A name is written whole down to `least`; longer, it is cut at `readable`. */
  least: number;
  readable: number;
  /** Width of a text per pixel of size; a text as whole characters. */
  measure: (text: string) => number;
  characters: (text: string) => string[];
}

/** Height of a capital, per pixel of size. */
const CAP = 0.72;

/** The largest lettering of a name whose two lines hold between the sides of its slice, `least` px at the smallest. */
function hold(name: number, chance: number, angle: number, dial: Dial, least: number) {
  const { rOut, rMin, largest, chanceMax, chanceFair } = dial;
  // half the width of the slice, one pixel out from the centre
  const side = angle >= Math.PI ? Infinity : Math.tan(angle / 2);
  for (let fs = Math.min(largest, (rOut - rMin) / name); fs >= least; fs *= 0.96) {
    for (const wish of [Math.max(fs * 0.62, chanceFair), fs * 0.62]) {
      const pfs = Math.min(fs, chanceMax, Math.max(dial.least, wish));
      const height = CAP * (fs + pfs) + 0.36 * fs;
      const start = rOut - Math.max(name * fs, chance * pfs);
      if (height / 2 + 0.16 * fs <= start * side) {
        const [a, b] = [Math.floor(fs), Math.round(pfs)];
        const rows: Rows = [(CAP * a - height) / 2, (height - CAP * b) / 2];
        return { fs: a, pfs: b, rows };
      }
    }
  }
  return null;
}

/**
 * The same labels, on two lines wherever a name gains by it. The thinnest
 * slices keep one line (two would be smaller there), and so do the slices as
 * thin as them: equal slices are always lettered alike.
 */
export function onTwoLines<T extends OneLine>(labels: T[], names: string[], angles: number[], dial: Dial): (T & { rows?: Rows })[] {
  const two = labels.map(({ pct }, i) => {
    if (!pct) return null;
    const name = names[i];
    const chance = dial.measure(pct);
    const whole = hold(dial.measure(name), chance, angles[i], dial, dial.least);
    if (whole) return { ...whole, text: name };
    // too long: as many characters as hold at a readable size, then "…"
    const chars = dial.characters(name);
    const cut = (k: number) => `${chars.slice(0, k).join("").trimEnd()}…`;
    const held = (k: number) => hold(dial.measure(cut(k)), chance, angles[i], dial, dial.readable);
    let k = 0;
    for (let lo = 1, hi = chars.length - 1; lo <= hi;) {
      const mid = (lo + hi) >> 1;
      if (held(mid)) { k = mid; lo = mid + 1; } else hi = mid - 1;
    }
    const part = k ? held(k) : null;
    return part && { ...part, text: cut(k) };
  });
  const gains = (i: number) => {
    const [one, both] = [labels[i], two[i]];
    if (!both) return false;
    return one.text === names[i] ? both.text === names[i] && both.fs >= one.fs * 0.95 : both.text.length >= one.text.length;
  };
  const widest = labels.reduce((max, _, i) => (gains(i) ? max : Math.max(max, angles[i])), 0);
  return labels.map((label, i) => {
    const both = two[i];
    return both && angles[i] > widest + 1e-6 ? { ...label, ...both, reserve: 0 } : label;
  });
}
