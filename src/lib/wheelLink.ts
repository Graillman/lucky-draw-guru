// A wheel written in a link, for the examples of the percentage pages: "#s=…",
// the same code as the link a visitor shares (lib/weightedDraw.ts). On the page
// itself the tool loads it at once (WeightedPickerProIsland); nothing is sent.
import { encodeShared } from "./weightedDraw";

/** The link to a wheel: its slices, each with its percentage. The odds are shown. */
export function wheelLink(slices: readonly (readonly [name: string, percent: number])[]): string {
  return `#s=${encodeShared({ entries: slices.map(([name, weight]) => ({ name, weight })), winners: 1, percent: true, odds: true })}`;
}
