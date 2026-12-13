// The draw of the yes or no wheel, apart from the wheel that shows it.
//
// A spin draws ONE slice among all the slices of the wheel, each with exactly
// the same chance, with the browser's cryptographic generator. The answer is
// the word written on that slice; the wheel is then told which slice to stop
// on (SpinningWheel's landOnIndex). Every answer has the same number of
// slices, so "yes or no" is 1 chance in 2 and "yes, no or maybe" 1 in 3.
//
// No import and nothing from the page: scripts/check-yesno-draw.mjs loads this
// file as it is and plays 10 000 spins with it.

export type Answer = "yes" | "no" | "maybe";
/** `yn`: yes or no. `ynm`: yes, no or maybe. */
export type Mode = "yn" | "ynm";

/** The slices of the wheel, in the order they are painted. */
export const SLICES: Record<Mode, readonly Answer[]> = {
  yn: ["yes", "no", "yes", "no", "yes", "no", "yes", "no"],
  ynm: ["yes", "no", "maybe", "yes", "no", "maybe", "yes", "no", "maybe"],
};

/** A whole number from 0 to n - 1. */
export type RandomInt = (n: number) => number;

/**
 * A whole number from 0 to n - 1 from the cryptographic generator, every value
 * exactly as likely as the others (a draw that falls in the incomplete last
 * block of the 32 bits is thrown away and drawn again).
 */
export const cryptoInt: RandomInt = (n) => {
  if (!(n >= 1)) return 0;
  const limit = Math.floor(0x100000000 / n) * n;
  const one = new Uint32Array(1);
  for (;;) {
    globalThis.crypto.getRandomValues(one);
    if (one[0] < limit) return one[0] % n;
  }
};

export interface Spin {
  /** Index of the slice the wheel stops on. */
  slice: number;
  /** The answer written on it. */
  answer: Answer;
}

/** One spin of the wheel. */
export function drawSpin(mode: Mode, randomInt: RandomInt = cryptoInt): Spin {
  const slices = SLICES[mode];
  const slice = randomInt(slices.length);
  return { slice, answer: slices[slice] };
}

/** Best of three: the number of times an answer must come up to win. */
export const SERIES_WINS = 2;

/**
 * Best of three, played with yes and no only: the answer that has come up
 * twice, or null while the series is still open (at most three spins).
 */
export function seriesWinner(spins: readonly Answer[]): Answer | null {
  for (const a of ["yes", "no"] as const) {
    if (spins.filter((s) => s === a).length >= SERIES_WINS) return a;
  }
  return null;
}

/** A whole best of three, for the proof script: its spins and its winner. */
export function drawSeries(randomInt: RandomInt = cryptoInt): { spins: Answer[]; winner: Answer } {
  const spins: Answer[] = [];
  let winner: Answer | null = null;
  while (!winner) {
    spins.push(drawSpin("yn", randomInt).answer);
    winner = seriesWinner(spins);
  }
  return { spins, winner };
}
