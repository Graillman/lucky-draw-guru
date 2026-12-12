// One colour and one glyph per tool, defined here once and used wherever a
// tool is named: the pills of the top bar, the "More tools" panel, the footer
// (and, later, the tool's own page).
//
// The colour says the family, the glyph says the tool:
//   Draw       blues and indigo     wheel, percentages, names, numbers, elimination, pro wheel
//   Decide     greens and gold      yes / no, coin, decision
//   Groups     teals                teams, order, classroom
//   Games      red, orange, purple  truth or dare, bottle, party, fantasy
//   Giveaways  the pinks            giveaway picker, rules template
//   Christmas  pine green, red hat  Secret Santa
// The paints start from the wheel's own (cobalt, jade, vermilion, the giveaway
// pink) and are spread so that they stay apart for everyone. Checked by
// scripts/nav-colors.mjs:
//   - a white glyph on every paint ≥ 3.75:1, and the paint as a glyph on its
//     own 12 % tint ≥ 3:1 (WCAG 1.4.11 asks 3:1 for a glyph);
//   - on the dark page a soft pill takes a lighter twin of the paint (below);
//   - the closest paints stay apart (CIEDE2000): 13 for everyone, about 6
//     under a simulation of protanopia and of deuteranopia, where two hues
//     that merge differ in lightness (hence a deep gold and a deep orange).
// And a tool is never named by its colour alone: the glyph and the name
// always come with it.
import type { CSSProperties } from "react";

export type ToolIconName =
  | "wheel" | "weighted" | "names" | "number" | "elimination" | "presentation"
  | "yesno" | "coin" | "decision"
  | "teams" | "order" | "classroom"
  | "truth" | "bottle" | "party" | "fantasy"
  | "giveaway" | "rules"
  | "santa";

export type ToolFamily = "draw" | "decide" | "groups" | "games" | "giveaways" | "christmas";

export const TOOL_FAMILY: Record<ToolIconName, ToolFamily> = {
  wheel: "draw", weighted: "draw", names: "draw", number: "draw", elimination: "draw", presentation: "draw",
  yesno: "decide", coin: "decide", decision: "decide",
  teams: "groups", order: "groups", classroom: "groups",
  truth: "games", bottle: "games", party: "games", fantasy: "games",
  giveaway: "giveaways", rules: "giveaways",
  santa: "christmas",
};

export const TOOL_COLOR: Record<ToolIconName, string> = {
  wheel: "#2d5cc8",        // cobalt, the wheel's own blue
  weighted: "#5b1cba",     // indigo
  names: "#1d84e9",        // azure
  number: "#7c7eba",       // periwinkle
  elimination: "#013187",  // navy
  presentation: "#2c3037", // graphite
  yesno: "#21946f",        // jade
  coin: "#957800",         // old gold
  decision: "#5b9041",     // leaf green
  teams: "#167c7a",        // teal
  order: "#065567",        // petrol
  classroom: "#047ba1",    // cerulean
  truth: "#ec4231",        // vermilion
  bottle: "#994e06",       // burnt orange
  party: "#c7299a",        // magenta
  fantasy: "#52135a",      // aubergine
  giveaway: "#e1306c",     // the giveaway pink
  rules: "#8a0b4f",        // bordeaux
  santa: "#17704a",        // pine green
};

// On the dark page a paint used as a glyph (the soft pills of the bar) would
// sink into the background: it is mixed with white until it stands 4.5:1 above
// the darkest soft pill it can sit on. Worked out here from the paint itself,
// the same on the server and in the browser.
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const blend = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const DARK_CARD = [31, 31, 35];
const lighter = (hex: string): string => {
  const paint = channels(hex);
  const pill = blend(DARK_CARD, paint, 0.2);
  let twin = paint;
  for (let t = 0; t <= 1 && ratio(twin, pill) < 4.5; t += 0.02) twin = blend(paint, [255, 255, 255], t);
  return "#" + twin.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
};
export const TOOL_COLOR_ON_DARK = Object.fromEntries(
  (Object.keys(TOOL_COLOR) as ToolIconName[]).map((name) => [name, lighter(TOOL_COLOR[name])]),
) as Record<ToolIconName, string>;

/** The tool's paint as CSS variables (`--tool`, and `--tool-hi` for the dark page): set on a pill, a tile or a chip. */
export const toolVars = (name: ToolIconName): CSSProperties =>
  ({ "--tool": TOOL_COLOR[name], "--tool-hi": TOOL_COLOR_ON_DARK[name] }) as CSSProperties;

// Two tones of one colour (the element's `color`): full, and this for what
// stands behind. White on a chip of paint, the paint itself on a soft pill.
const S = 0.45;
const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const solid = { fill: "currentColor", stroke: "currentColor", strokeLinejoin: "round" } as const;

/** The glyph of a tool, drawn on a 24 × 24 grid in the current colour (the Santa hat alone keeps its red and cream). */
export function Glyph({ name }: { name: ToolIconName }) {
  switch (name) {
    case "wheel":
      // the wheel: eight slices around its axle, the flapper on the right as on the real one
      return (
        <g fill="currentColor">
          <path opacity={S} fillRule="evenodd" d="M2.2 12a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0-16.8 0Zm6.3 0a2.1 2.1 0 1 1 4.2 0a2.1 2.1 0 1 1-4.2 0Z" />
          <path d="M18.36 15.21A8.4 8.4 0 0 1 13.81 19.76L11.4 13.94A2.1 2.1 0 0 0 12.54 12.8ZM7.39 19.76A8.4 8.4 0 0 1 2.84 15.21L8.66 12.8A2.1 2.1 0 0 0 9.8 13.94ZM2.84 8.79A8.4 8.4 0 0 1 7.39 4.24L9.8 10.06A2.1 2.1 0 0 0 8.66 11.2ZM13.81 4.24A8.4 8.4 0 0 1 18.36 8.79L12.54 11.2A2.1 2.1 0 0 0 11.4 10.06Z" />
          <path {...solid} strokeWidth="1.1" d="M16.7 12 22.2 9.4v5.2Z" />
        </g>
      );
    case "weighted":
      // the percent sign people type when they look for this wheel
      return (
        <g {...line}>
          <circle cx="7.3" cy="7.3" r="2.9" strokeWidth="2.2" />
          <circle cx="16.7" cy="16.7" r="2.9" strokeWidth="2.2" />
          <path strokeWidth="2.4" d="M18.2 4.8 5.8 19.2" />
        </g>
      );
    case "names":
      // a name sticker: its band, a first name written by hand
      return (
        <g fill="currentColor">
          <rect x="2.8" y="4.6" width="18.4" height="14.8" rx="2.8" opacity={S} />
          <path d="M2.8 7.4A2.8 2.8 0 0 1 5.6 4.6h12.8a2.8 2.8 0 0 1 2.8 2.8v3H2.8Z" />
          <path {...line} strokeWidth="1.9" d="M6.3 16c1-2.5 2-2.8 2.8-1.3.8 1.6 1.8 1.5 2.6-.1.7-1.4 1.6-1.4 2.3.1.7 1.4 1.8 1.4 3.7-.6" />
        </g>
      );
    case "number":
      // a die
      return (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M7.8 3.6h8.4a4.2 4.2 0 0 1 4.2 4.2v8.4a4.2 4.2 0 0 1-4.2 4.2H7.8a4.2 4.2 0 0 1-4.2-4.2V7.8a4.2 4.2 0 0 1 4.2-4.2ZM6.6 8.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0ZM14.2 8.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0ZM10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0ZM6.6 15.8a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0ZM14.2 15.8a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0Z"
        />
      );
    case "elimination":
      // a wheel that loses a slice
      return (
        <g fill="currentColor">
          <path d="M11.2 12.8L11.2 4.4A8.4 8.4 0 1 0 18.47 8.6Z" />
          <path opacity={S} d="M13.1 11.3L13.1 2.9A8.4 8.4 0 0 1 20.37 7.1Z" />
        </g>
      );
    case "presentation":
      // the wheel on a big screen
      return (
        <g fill="currentColor">
          <rect {...line} x="3" y="3.9" width="18" height="12.4" rx="2.4" strokeWidth="1.9" />
          <path opacity={S} fillRule="evenodd" d="M8.1 10.1a3.9 3.9 0 1 0 7.8 0a3.9 3.9 0 1 0-7.8 0Zm2.8 0a1.1 1.1 0 1 1 2.2 0a1.1 1.1 0 1 1-2.2 0Z" />
          <path d="M12 6.2A3.9 3.9 0 0 1 15.9 10.1L13.1 10.1A1.1 1.1 0 0 0 12 9ZM12 14A3.9 3.9 0 0 1 8.1 10.1L10.9 10.1A1.1 1.1 0 0 0 12 11.2Z" />
          <path {...line} strokeWidth="1.9" d="M12 16.6v3.2M8.2 20.3h7.6" />
        </g>
      );
    case "yesno":
      // a tick and a cross
      return (
        <g {...line} strokeWidth="2.6">
          <path d="M3.2 8.9l3.2 3.2 6.3-7" />
          <path opacity="0.5" d="M13.4 13.4l6.6 6.6m0-6.6-6.6 6.6" />
        </g>
      );
    case "coin":
      return (
        <g>
          <circle cx="12" cy="12" r="9.2" fill="currentColor" opacity={S} />
          <circle {...line} cx="12" cy="12" r="6.5" strokeWidth="1.6" />
          <path {...solid} strokeWidth="0.6" d="M12 8.3 13 10.9l2.8.1-2.2 1.7.7 2.7-2.3-1.5-2.3 1.5.7-2.7-2.2-1.7 2.8-.1Z" />
        </g>
      );
    case "decision":
      // a signpost, one arm each way
      return (
        <g>
          <path {...line} strokeWidth="2.1" d="M12 2.8v18.4" />
          <path {...solid} strokeWidth="1" d="M13.4 4.7h5.3l2.4 2.7-2.4 2.7h-5.3Z" />
          <path {...solid} strokeWidth="1" opacity={S} d="M10.6 11.5H5.3l-2.4 2.7 2.4 2.7h5.3Z" />
        </g>
      );
    case "teams":
      // three people
      return (
        <g fill="currentColor">
          <circle cx="12" cy="8" r="3.1" />
          <path d="M12 12.9c3.3 0 5.9 2.3 5.9 5.5v.7a1 1 0 0 1-1 1H7.1a1 1 0 0 1-1-1v-.7c0-3.2 2.6-5.5 5.9-5.5Z" />
          <g opacity={S}>
            <circle cx="4.7" cy="10" r="2.2" />
            <circle cx="19.3" cy="10" r="2.2" />
            <path d="M4.6 13.9c-1.9.3-3.4 1.9-3.4 4v1.2a1 1 0 0 0 1 1h1.9v-1.7c0-1.7.5-3.2 1.5-4.4-.3-.1-.7-.1-1-.1Z" />
            <path d="M19.4 13.9c1.9.3 3.4 1.9 3.4 4v1.2a1 1 0 0 1-1 1h-1.9v-1.7c0-1.7-.5-3.2-1.5-4.4.3-.1.7-.1 1-.1Z" />
          </g>
        </g>
      );
    case "order":
      // two lines that cross: a list, shuffled
      return (
        <g {...line} strokeWidth="2.1">
          <path d="M2.8 7.2H6c1.5 0 2.9.7 3.7 2l4.6 5.6c.8 1.3 2.2 2 3.7 2h2.8" />
          <path d="M18.4 14.2l2.9 2.6-2.9 2.6" />
          <g opacity="0.5">
            <path d="M2.8 16.8H6c1.5 0 2.9-.7 3.7-2l.4-.5M13.9 9.7l.4-.5c.8-1.3 2.2-2 3.7-2h2.8" />
            <path d="M18.4 4.6l2.9 2.6-2.9 2.6" />
          </g>
        </g>
      );
    case "classroom":
      // a mortarboard
      return (
        <g fill="currentColor">
          <path opacity={S} d="M6.3 12.7v3.7c0 1.5 2.5 2.8 5.7 2.8s5.7-1.3 5.7-2.8v-3.7L12 15.4Z" />
          <path {...solid} strokeWidth="1.2" d="M12 4.3 22 9l-10 4.7L2 9Z" />
          <path {...line} strokeWidth="1.7" d="M21.4 9.7v4.3" />
          <circle cx="21.4" cy="15.4" r="1.25" />
        </g>
      );
    case "truth":
      // a question, a dare
      return (
        <g className="glyph-flip">
          <path {...line} strokeWidth="2.6" d="M5.6 8.3a4 4 0 1 1 5.9 3.5c-1.1.6-1.9 1.4-1.9 2.7v.3" />
          <circle cx="9.6" cy="19.1" r="1.65" fill="currentColor" />
          <g opacity="0.5">
            <path {...line} strokeWidth="2.7" d="M17.7 4.4v10.4" />
            <circle cx="17.7" cy="19.1" r="1.65" fill="currentColor" />
          </g>
        </g>
      );
    case "bottle":
      // the bottle, spinning
      return (
        <g>
          <path fill="currentColor" transform="rotate(40 12 12)" d="M10.6 1.6h2.8v5.3c0 .9.4 1.5 1.1 2.1 1 .8 1.5 1.9 1.5 3.1v7.6a2.2 2.2 0 0 1-2.2 2.2h-3.6A2.2 2.2 0 0 1 8 19.7v-7.6c0-1.2.5-2.3 1.5-3.1.7-.6 1.1-1.2 1.1-2.1Z" />
          <path {...line} strokeWidth="1.9" opacity="0.5" d="M3.1 10.2a9.4 9.4 0 0 1 4.2-6M20.9 13.8a9.4 9.4 0 0 1-4.2 6" />
        </g>
      );
    case "party":
      // a party popper
      return (
        <g fill="currentColor">
          <path {...solid} strokeWidth="1.4" d="M3.6 20.4 7.2 9.7l7.1 7.1Z" />
          <circle cx="15.2" cy="5" r="1.55" />
          <path {...line} strokeWidth="1.8" d="M12.9 10.3c1.5-2 3.5-2.7 5.9-2" />
          <g opacity="0.55">
            <circle cx="20" cy="11.8" r="1.25" />
            <circle cx="10.7" cy="4.3" r="1.15" />
            <path {...line} strokeWidth="1.8" d="M17.4 15.2l1.5 1.5" />
          </g>
        </g>
      );
    case "fantasy":
      // a sword
      return (
        <g fill="currentColor" transform="rotate(45 12 12)">
          <path d="M12 .6l2 3v10.2h-4V3.6Z" />
          <rect x="6.8" y="13.8" width="10.4" height="2.4" rx="1.2" />
          <rect x="10.9" y="16.2" width="2.2" height="4" opacity={S} />
          <circle cx="12" cy="21.5" r="1.7" />
        </g>
      );
    case "giveaway":
      // a gift
      return (
        <g fill="currentColor">
          <rect x="4.2" y="10.6" width="15.6" height="9.8" rx="2" opacity={S} />
          <rect x="3" y="6.9" width="18" height="4.3" rx="1.5" />
          <path d="M10.7 11.2h2.6v9.2h-2.6Z" />
          <path {...line} strokeWidth="1.7" d="M12 6.7c-1.6-3-4.4-3.6-5-2.2-.6 1.3 1.4 2.3 5 2.2Zm0 0c1.6-3 4.4-3.6 5-2.2.6 1.3-1.4 2.3-5 2.2Z" />
        </g>
      );
    case "rules":
      // the rules, with their seal
      return (
        <g fill="currentColor">
          <rect x="5" y="2.8" width="14" height="18.4" rx="2.6" opacity={S} />
          <path {...line} strokeWidth="1.8" d="M8.4 7.6h7.2M8.4 11.2h7.2M8.4 14.8h2.6" />
          <circle cx="15.6" cy="16.6" r="2.7" />
        </g>
      );
    case "santa":
      // a red hat with its cream band and bobble
      return (
        <>
          <path d="M5.2 16.6C6 9.6 11.6 5 17.4 6.3C15.5 8.2 16.5 12.5 18.3 16.6Z" fill="#e0452f" />
          <rect x="3.6" y="15.6" width="16.4" height="4" rx="2" fill="#fffdf8" stroke="#d9cdb4" strokeWidth="0.7" />
          <circle cx="18.3" cy="6.2" r="2.1" fill="#fffdf8" stroke="#d9cdb4" strokeWidth="0.7" />
        </>
      );
  }
}

/** The glyph alone, in the current colour: the pills of the bar. */
export function ToolGlyph({ name, size = 18 }: { name: ToolIconName; size?: number }) {
  return (
    <svg className="tool-glyph" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <Glyph name={name} />
    </svg>
  );
}

/** The glyph, white on a rounded square of the tool's paint: the tiles of the menu, the footer. */
export function ToolChip({ name, size }: { name: ToolIconName; size?: "sm" }) {
  return (
    <span className={`tool-chip${size ? ` is-${size}` : ""}`} style={toolVars(name)} aria-hidden="true">
      <svg className="tool-glyph" viewBox="0 0 24 24" focusable="false">
        <Glyph name={name} />
      </svg>
    </span>
  );
}
