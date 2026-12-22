// The colours of the list: beside each name, a tick of the paint its slice has on
// the wheel. It is the field's own background (background-attachment: local), so it
// scrolls with the names, in the browser's own time, and adds nothing to read.

/** The field's line, in pixels (styles/panel.css, .pn-field), and the longest list that gets ticks. */
const LINE = 24;
const MOST = 400;

/** What separates two names on a line (ParticipantInput, SEPARATORS). */
const SPLIT = /[,;]+/;

/**
 * The background of a field that holds `text`: a tick per line that has a name.
 * `paint(i, n)`: the colour of slice i of n (the names once each, in order).
 * `rows`: how many lines each line of the text takes once wrapped (left out: one).
 */
export function listTicks(text: string, paint: (i: number, n: number) => string, rows?: number[]): string | undefined {
  const lines = text.split("\n");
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
  if (place.size === 0 || lines.length > MOST) return undefined;
  let y = 0;
  let marks = "";
  first.forEach((name, i) => {
    if (name) marks += `<rect y='${y + 4}' width='4' height='16' rx='2' fill='${paint(place.get(name)!, place.size)}'/>`;
    y += (rows?.[i] ?? 1) * LINE;
  });
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='4' height='${y}'>${marks}</svg>`)}")`;
}

let ruler: CanvasRenderingContext2D | null = null;

/** How many lines each line of the field takes at its present width (undefined: one each). */
export function wrappedRows(field: HTMLTextAreaElement): number[] | undefined {
  const lines = field.value.split("\n");
  if (lines.length > MOST) return undefined;
  const css = getComputedStyle(field);
  const room = field.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler || room <= 0) return undefined;
  ruler.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  // (a short line cannot wrap: only the long ones are measured, and only those that may wrap are laid out)
  const long = lines.map((line) => line.length > 12 && ruler!.measureText(line).width > room - 2);
  if (!long.includes(true)) return undefined;
  const copy = document.createElement("div");
  copy.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:${room}px;white-space:pre-wrap;overflow-wrap:break-word`;
  copy.style.font = css.font;
  copy.style.letterSpacing = css.letterSpacing;
  copy.dir = css.direction;
  copy.append(...lines.map((line, i) => { const d = document.createElement("div"); d.textContent = long[i] ? line : "x"; return d; }));
  document.body.appendChild(copy);
  const rows = Array.from(copy.children, (d) => Math.max(1, Math.round((d as HTMLElement).offsetHeight / LINE)));
  copy.remove();
  return rows;
}
