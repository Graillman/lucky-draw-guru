// A wheel kept as a file: what "Save" in the home's settings writes, and what
// "Import" reads back entry for entry (lib/importList, readListFile). The file
// is a plain table (CSV), so that it also opens in a spreadsheet or a notepad:
// a header row, then one row per entry, the name in quotes. A second column
// holds the chances when they differ.
//
// The header's first cell is what tells this file from any other list. It is
// written the same in every language, and a file that carries it is read as it
// was written: a name twice counts twice, a comma stays in its name, and
// neither the length of a name nor the number of rows is cut the way a
// stranger's table is.

export interface WheelFileEntry { pseudo: string; weight: number }

export const WHEEL_FILE_HEAD = "Name (Real Wheel Picker)";
const WEIGHT_HEAD = "Weight";
/** More rows than the page can turn: the rest is not read. */
const MAX_ROWS = 10000;

// A cell that begins with one of these is run as a formula by a spreadsheet.
// An apostrophe in front makes it plain text there; the reader takes it off.
const FORMULA = /^'*[=+\-@\t\r]/;

const cell = (s: string) => `"${(FORMULA.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;

/**
 * The text of the file: the list as it stands, with its chances when
 * `weighted`. The chances are written as the page shows them, in percent
 * (37.5 for 37,5 %), so that the column reads the same in a spreadsheet.
 */
export function wheelFileText(list: WheelFileEntry[], weighted: boolean): string {
  const weight = (e: WheelFileEntry) => (Number.isFinite(e.weight) && e.weight >= 0 ? e.weight : 1);
  const total = list.reduce((sum, e) => sum + weight(e), 0);
  const share = (e: WheelFileEntry) => Number((total > 0 ? (weight(e) / total) * 100 : weight(e)).toFixed(6));
  const rows = weighted
    ? [`${cell(WHEEL_FILE_HEAD)},${cell(WEIGHT_HEAD)}`, ...list.map((e) => `${cell(e.pseudo)},${share(e)}`)]
    : [cell(WHEEL_FILE_HEAD), ...list.map((e) => cell(e.pseudo))];
  // The mark at the start tells a spreadsheet the accents are UTF-8.
  return `\uFEFF${rows.join("\r\n")}\r\n`;
}

/**
 * The entries of a saved wheel, from the text of its file; null when the text
 * is not one. `parse` reads a delimited text (importList's parseDelimited).
 * The file is read as it left the page, and also as a spreadsheet saves it
 * again: without the quotes, with semicolons or tabs between the two columns.
 * With one column, every line is a name, whatever signs it holds.
 */
export function readWheelText(text: string, parse: (text: string, delimiter: string) => string[][]): WheelFileEntry[] | null {
  const src = text.replace(/^\uFEFF/, "");
  const first = src.split(/\r?\n/, 1)[0];
  const quoted = `"${WHEEL_FILE_HEAD}"`;
  const after = first.startsWith(quoted) ? first.slice(quoted.length) : first.startsWith(WHEEL_FILE_HEAD) ? first.slice(WHEEL_FILE_HEAD.length) : null;
  if (after === null) return null;
  const one = after.trim() === "";
  if (!one && ![",", ";", "\t"].includes(after[0])) return null;
  return readWheelTable(parse(src, one ? "\u0000" : after[0]));
}

/**
 * The entries of a saved wheel, from the rows of its table; null when the
 * table is not one (its first cell is not the header this module writes).
 */
export function readWheelTable(rows: string[][]): WheelFileEntry[] | null {
  if (rows.length < 2 || (rows[0][0] ?? "").trim() !== WHEEL_FILE_HEAD) return null;
  const weighted = (rows[0][1] ?? "").trim() === WEIGHT_HEAD;
  const out: WheelFileEntry[] = [];
  for (const row of rows.slice(1, MAX_ROWS + 1)) {
    const raw = (row[0] ?? "").replace(/\s*[\r\n]+\s*/g, " ").trim();
    const pseudo = /^'+[=+\-@\t\r]/.test(raw) ? raw.slice(1) : raw;
    if (!pseudo) continue;
    // A spreadsheet that saved the file again may have written the decimal comma.
    const w = weighted ? Number(String(row[1] ?? "").trim().replace(",", ".")) : 1;
    out.push({ pseudo, weight: Number.isFinite(w) && w >= 0 ? w : 1 });
  }
  return out.length > 0 ? out : null;
}

/** The file's name: the title of the draw when it has one, without what a file name cannot hold. */
export function wheelFileName(title?: string): string {
  const base = (title ?? "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "").slice(0, 60).trim();
  return `${base || "real-wheel-picker"}.csv`;
}
