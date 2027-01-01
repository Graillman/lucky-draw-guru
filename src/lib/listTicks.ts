// The lines of the list (components/NamePaper.tsx): how many rows each takes, and the
// colours beside the names, a tick of the paint each slice has on the wheel. The ticks
// are the field's own background, so they add nothing to read.

/** A row in the drawing's own units (the stylesheet gives its height: --pn-lh), and the longest list that is drawn. */
const UNIT = 24;
const MOST = 400;

/** What separates two names on a line (ParticipantInput, SEPARATORS). */
const SPLIT = /[,;]+/;

/** The first name of each line ("" for an empty one), and the place of each name among the slices. */
function places(lines: string[]): { first: string[]; place: Map<string, number> } {
  const place = new Map<string, number>();
  const first = lines.map((line) => {
    let name = "";
    for (const part of line.split(SPLIT)) {
      const p = part.trim();
      if (!p) continue;
      name ||= p;
      if (!place.has(p)) place.set(p, place.size);
    }
    return name;
  });
  return { first, place };
}

/**
 * The paint of each line of a field that holds `lines` (undefined: an empty line).
 * `paint(i, n)`: the colour of slice i of n (the names once each, in order; with
 * `everyLine`, the lines that hold something, each its own slice).
 */
export function linePaints(lines: string[], paint: (i: number, n: number) => string, everyLine = false): (string | undefined)[] {
  if (lines.length > MOST) return [];
  if (everyLine) {
    // A slice per line that holds something, in order (a name written twice has two).
    const n = lines.filter((line) => line.trim()).length;
    let i = 0;
    return lines.map((line) => (line.trim() ? paint(i++, n) : undefined));
  }
  const { first, place } = places(lines);
  return first.map((name) => (name ? paint(place.get(name)!, place.size) : undefined));
}

/**
 * The ticks as a background image, stretched by the stylesheet to the height of the lines:
 * one per line that has a name, on the first of its rows. `rows`: how many rows each line
 * takes once wrapped (left out: one).
 */
export function listTicks(paints: (string | undefined)[], rows?: number[]): string | undefined {
  if (!paints.some(Boolean)) return undefined;
  let y = 0;
  let marks = "";
  paints.forEach((fill, i) => {
    if (fill) marks += `<rect y='${y + 4}' width='4' height='16' rx='2' fill='${fill}'/>`;
    y += (rows?.[i] ?? 1) * UNIT;
  });
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 ${y}' width='4' height='${y}' preserveAspectRatio='none'>${marks}</svg>`)}")`;
}

let ruler: CanvasRenderingContext2D | null = null;

/** What the rows of a field depend on besides its text: the width of a line, its height, its letters. */
export interface FieldShape { room: number; row: number; font: string; ruler: string; spacing: string; dir: string }

/** Reads it from the page. (That makes the browser lay the page out at once: asked when the field's width changes, not at each letter.) */
export function fieldShape(field: HTMLTextAreaElement): FieldShape {
  const css = getComputedStyle(field);
  return {
    room: field.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight),
    row: parseFloat(css.lineHeight) || UNIT,
    font: css.font,
    ruler: `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`,
    spacing: css.letterSpacing,
    dir: css.direction,
  };
}

/** How many rows each line of the text takes in a field of that shape (undefined: one each). */
export function wrappedRows(text: string, { room, row, font, ruler: letters, spacing, dir }: FieldShape): number[] | undefined {
  const lines = text.split("\n");
  if (lines.length > MOST) return undefined;
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler || room <= 0) return undefined;
  ruler.font = letters;
  // (a short line cannot wrap: only the long ones are measured, and only those that may wrap are laid out)
  const long = lines.map((line) => line.length > 12 && ruler!.measureText(line).width > room - 2);
  if (!long.includes(true)) return undefined;
  const copy = document.createElement("div");
  copy.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:${room}px;white-space:pre-wrap;overflow-wrap:break-word`;
  copy.style.font = font;
  copy.style.letterSpacing = spacing;
  copy.dir = dir;
  copy.append(...lines.map((line, i) => { const d = document.createElement("div"); d.textContent = long[i] ? line : "x"; return d; }));
  document.body.appendChild(copy);
  const rows = Array.from(copy.children, (d) => Math.max(1, Math.round((d as HTMLElement).offsetHeight / row)));
  copy.remove();
  return rows;
}
