// Shared class list for a band: plain, split (title left, text right) and an
// optional painted background that runs the full width of the screen.
export type Tint = "blue" | "gold" | "jade" | undefined;

export function bandClasses(opts: { split?: boolean; tint?: Tint; ruled?: boolean }): string[] {
  const out = ["band"];
  if (opts.split) out.push("band-split");
  if (opts.ruled) out.push("band-ruled");
  if (opts.tint) out.push("is-tinted");
  if (opts.tint === "gold") out.push("tint-gold");
  if (opts.tint === "jade") out.push("tint-jade");
  return out;
}

/** Columns for a row of short facts, so that no line ends with one orphan. */
export function factColumns(n: number): "is-two" | "is-three" | "" {
  if (n <= 2) return "is-two";
  if (n % 4 === 0 || n === 7) return "";
  return "is-three";
}
