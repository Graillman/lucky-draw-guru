// Lists that come from a spreadsheet: a CSV or TSV file, cells copied from
// Excel or Google Sheets, an .xlsx workbook. One reader for the header's
// Import menu, the list field's own import button and its paste handler.
//
// A plain list (one name per line, or names separated by commas) gives one
// entry per name, as before. A table (several columns holding different
// things: a name, an email, a number of tickets…) gives one entry per row:
// the name column, and the weight column when there is one.

import { readWheelText } from "@/lib/wheelFile";

/** `own`: the entry comes from a wheel this site saved (lib/wheelFile): it is taken as written, its weight included. */
export interface ImportedEntry { pseudo: string; weight: number; own?: boolean }

const MAX_ENTRIES = 1000;
const MAX_NAME = 60;
const MAX_ROWS = 20000;

// ── Delimited text (CSV, TSV, cells copied from a spreadsheet) ──────────────

/** Splits delimited text into rows of cells; quotes follow the CSV convention ("a ""quoted"" word"). */
export function parseDelimited(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"' && cell === "") { quoted = true; continue; }
    if (ch === delimiter) { row.push(cell); cell = ""; continue; }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      rows.push(row);
      row = [];
      if (rows.length >= MAX_ROWS) return rows;
      continue;
    }
    cell += ch;
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** The delimiter of a text: tab first (spreadsheet cells), then the one that splits lines most evenly. */
export function detectDelimiter(text: string): string {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim() !== "").slice(0, 30);
  if (lines.some((l) => l.includes("\t"))) return "\t";
  const count = (d: string) => lines.reduce((n, l) => n + (l.split(d).length - 1), 0);
  const semi = count(";");
  const comma = count(",");
  if (semi === 0 && comma === 0) return "\n";
  return semi > comma ? ";" : ",";
}

// ── From a table to entries ─────────────────────────────────────────────────

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const key = (s: string) => clean(s).toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const NAME_HEAD = /^(names?|full ?name|noms?|nom complet|participants?|joueurs?|eleves?|students?|players?|nombres?|nombre completo|participantes?|nome|nomi|nome completo|naam|namen|teilnehmer|imie|uczestnik|ad|isim|pseudo|username|user|usuario|utilisateur|entry|entries|options?|label|title|titre)$/;
const FIRST_HEAD = /^(first ?name|given ?name|prenoms?|vorname|nombre|nome|voornaam|imie)$/;
const LAST_HEAD = /^(last ?name|surname|family ?name|nom|nom de famille|nachname|apellidos?|cognome|sobrenome|achternaam|nazwisko)$/;
const WEIGHT_HEAD = /^(weights?|poids|pesos?|pesi|gewicht|gewichte|tickets?|billets?|boletos?|biglietti|lose|chances?|entries|entradas|participations?|count|qty|quantity|quantite|cantidad|quantita|anzahl|aantal|percent|%|odds)$/;

/** A header that names the column of names in more than one word: "Student name", "Nom de l'élève", "Pseudo Twitch". */
const NAME_WORD = /(?:^| )(?:names?|noms?|prenoms?|nombres?|nome|nomi|naam|namen|vorname|nachname|imie|nazwisko|apellidos?|cognome|sobrenome|pseudos?|username|nickname|spitzname|apodo|apelido)(?: |$)/;
const isLooseNameHead = (h: string) => {
  const words = h.replace(/[^a-z0-9 ]/g, " ").replace(/ +/g, " ").trim();
  return words.length <= 40 && words.split(" ").length <= 5 && NAME_WORD.test(words);
};

const isNumber = (s: string) => /^[-+]?\d+([.,]\d+)?\s*%?$/.test(s.trim());
/** A date, a time, or both: the "Timestamp" column of a form's answers. */
const isDate = (s: string) => /^(?:\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}(?:[ T,]+\d{1,2}:\d{2}(?::\d{2})?(?: ?[ap]m)?)?|\d{1,2}:\d{2}(?::\d{2})?)$/i.test(s.trim());
/** Not a name: an e-mail address, a link, a date. */
const isOther = (s: string) => s.includes("@") || /^https?:/.test(s) || isDate(s);
const toWeight = (s: string): number => {
  const n = parseFloat(s.replace(",", ".").replace("%", ""));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : 1;
};
const share = (cells: string[], test: (s: string) => boolean) => {
  const filled = cells.filter((c) => c.trim() !== "");
  return filled.length ? filled.filter(test).length / filled.length : 0;
};

function finish(list: ImportedEntry[]): ImportedEntry[] {
  const out: ImportedEntry[] = [];
  for (const e of list) {
    const pseudo = clean(e.pseudo);
    if (!pseudo || pseudo.length > MAX_NAME) continue;
    out.push({ pseudo, weight: e.weight });
    if (out.length >= MAX_ENTRIES) break;
  }
  return out;
}

/**
 * A roster written as text only: one column where every row differs (the
 * names) beside a column that keeps repeating a few values (class, team,
 * gender). One entry per row then, not one per cell. Null when the table does
 * not look like that: several columns of names are one list.
 */
function roster(table: string[][]): ImportedEntry[] | null {
  if (table.length < 6) return null;
  const width = Math.max(...table.map((r) => r.length));
  const below = table.slice(1);
  const values = (i: number, rows: string[][]) => rows.map((r) => key(r[i] ?? "")).filter(Boolean);
  const columns = Array.from({ length: width }, (_, i) => i);
  // The repeating column is judged without the first row, which may be a header.
  const repeating = columns.find((i) => {
    const v = values(i, below);
    return v.length >= below.length - 1 && new Set(v).size / v.length <= 0.5;
  });
  if (repeating === undefined) return null;
  const names = columns.find((i) => {
    const v = values(i, table);
    return i !== repeating && v.length === table.length && new Set(v).size === v.length;
  });
  if (names === undefined) return null;
  // A first row whose value appears nowhere below in the repeating column is the header row.
  const top = key(table[0][repeating] ?? "");
  const headed = top !== "" && !values(repeating, below).includes(top);
  return finish((headed ? below : table).map((r) => ({ pseudo: r[names] ?? "", weight: 1 })));
}

/**
 * Entries of a table. With a single row or column, or columns that all hold
 * names, every cell is an entry. Otherwise one entry per row: its name (or
 * first name + last name) and, when a column holds weights, its weight.
 */
export function tableToEntries(rows: string[][]): ImportedEntry[] {
  const table = rows.map((r) => r.map((c) => clean(c))).filter((r) => r.some(Boolean));
  if (table.length === 0) return [];
  const width = Math.max(...table.map((r) => r.length));
  const everyCell = () => finish(table.flat().filter(Boolean).map((pseudo) => ({ pseudo, weight: 1 })));
  if (width === 1 || table.length === 1) {
    // One column: a header such as "Name" is not a participant.
    if (width === 1 && table.length > 1 && (NAME_HEAD.test(key(table[0][0])) || FIRST_HEAD.test(key(table[0][0])))) {
      return finish(table.slice(1).map((r) => ({ pseudo: r[0], weight: 1 })));
    }
    return everyCell();
  }

  const head = table[0].map(key);
  const below = table.slice(1);
  // "Student name", "Pseudo Twitch": a header when the row reads like one,
  // that is when none of its cells comes back further down its column (the
  // first line of a quiz, "Name that tune | Easy", is not a header).
  const looseName = head.findIndex(isLooseNameHead);
  const looseHeader = looseName >= 0 && below.length >= 2
    && head.every((h, i) => h === "" || !below.some((r) => key(r[i] ?? "") === h));
  const namedHeader = looseHeader || head.some((h) => NAME_HEAD.test(h) || FIRST_HEAD.test(h) || LAST_HEAD.test(h) || WEIGHT_HEAD.test(h));
  // A first row that is not of the kind of its column (a word above dates,
  // above numbers, above e-mail addresses) is a header too, whatever it says:
  // the question titles of a form, "Horodateur", "Score".
  const kindOf = (i: number, test: (s: string) => boolean, least: number) => below.length >= 2 && share(below.map((r) => r[i] ?? ""), test) >= least;
  const oddFirstRow = !namedHeader && table[0].some((cell, i) => cell !== ""
    && ((kindOf(i, isNumber, 0.8) && !isNumber(cell)) || (kindOf(i, isOther, 0.5) && !isOther(cell))));
  const hasHeader = namedHeader || oddFirstRow;
  const body = hasHeader ? below : table;
  const column = (i: number) => body.map((r) => r[i] ?? "");

  let first = -1;
  let last = -1;
  let name = -1;
  let weight = -1;
  if (namedHeader) {
    // "Nom" + "Prénom", "First name" + "Last name": one entry "First Last".
    first = head.findIndex((h) => FIRST_HEAD.test(h) && !/^(nombre|nome|imie)$/.test(h));
    last = head.findIndex((h, i) => LAST_HEAD.test(h) && i !== first);
    if (first < 0 && last >= 0) {
      // "Nombre"/"Nome"/"Imię" next to a last name is a first name.
      first = head.findIndex((h, i) => FIRST_HEAD.test(h) && i !== last);
    }
    if (first < 0 || last < 0) { first = -1; last = -1; }
    name = head.findIndex((h) => NAME_HEAD.test(h));
    if (name < 0 && first < 0) name = head.findIndex((h) => LAST_HEAD.test(h) || FIRST_HEAD.test(h));
    if (name < 0 && first < 0 && looseHeader) name = looseName;
    weight = head.findIndex((h, i) => WEIGHT_HEAD.test(h) && i !== name && share(column(i), isNumber) >= 0.8);
  }
  const numeric = Array.from({ length: width }, (_, i) => share(column(i), isNumber) >= 0.8);
  const other = Array.from({ length: width }, (_, i) => share(column(i), isOther) >= 0.5);
  if (name < 0 && first < 0) {
    // No header: columns holding different things make a table; the first
    // column of plain text is the name. Columns that all hold the same kind
    // of thing (names, or numbers) are one list written on several columns.
    const mixed = (numeric.some(Boolean) && !numeric.every(Boolean)) || other.some(Boolean);
    if (!mixed && !hasHeader) return roster(table) ?? everyCell();
    name = numeric.findIndex((n, i) => !n && !other[i]);
    if (name < 0) name = 0;
  }
  if (weight < 0 && !hasHeader && width === 2 && name === 0 && numeric[1]) {
    // Two columns without a header, names then numbers ("Ana;3"): weights.
    // With a header, only a column named as one (Weight, Tickets…) counts:
    // a column of student numbers must not become anyone's odds.
    weight = 1;
  }

  return finish(
    body.map((r) => ({
      pseudo: first >= 0 ? `${r[first] ?? ""} ${r[last] ?? ""}` : r[name] ?? "",
      weight: weight >= 0 && r[weight] ? toWeight(r[weight]) : 1,
    })),
  );
}

/** Entries of a text: a file's content, or what was pasted. */
export function parseListText(text: string): ImportedEntry[] {
  const delimiter = detectDelimiter(text);
  if (delimiter === "\n") {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
    // One column written the CSV way, every cell in quotes ("Ana" / "Zoé ""Zo"" Martin"): the quotes are not part of the names.
    const filled = lines.filter((l) => l.trim() !== "");
    if (filled.length > 0 && filled.every((l) => /^\s*"(?:[^"]|"")*"\s*$/.test(l))) return tableToEntries(parseDelimited(text, ","));
    // One name per line (a first line such as "Name" is a header, not a participant).
    return tableToEntries(lines.map((line) => [line]));
  }
  return tableToEntries(parseDelimited(text, delimiter));
}

// ── Excel workbooks (.xlsx), read in the browser ────────────────────────────
// An .xlsx file is a zip of XML files. Only what a list needs is read: the
// shared strings and the first sheet. No library: the browser unzips
// (DecompressionStream) and the XML is simple enough to scan.

const MAX_XML = 30 * 1024 * 1024;

interface ZipEntry { name: string; method: number; size: number; packed: number; offset: number }

function zipEntries(buf: Uint8Array): ZipEntry[] {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
  }
  if (end < 0) throw new Error("not-xlsx");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const out: ZipEntry[] = [];
  const dec = new TextDecoder();
  for (let n = 0; n < count && at + 46 <= buf.length; n++) {
    if (view.getUint32(at, true) !== 0x02014b50) break;
    const nameLen = view.getUint16(at + 28, true);
    const extraLen = view.getUint16(at + 30, true);
    const commentLen = view.getUint16(at + 32, true);
    out.push({
      name: dec.decode(buf.subarray(at + 46, at + 46 + nameLen)),
      method: view.getUint16(at + 10, true),
      packed: view.getUint32(at + 20, true),
      size: view.getUint32(at + 24, true),
      offset: view.getUint32(at + 42, true),
    });
    at += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

async function zipText(buf: Uint8Array, entry: ZipEntry): Promise<string> {
  if (entry.size > MAX_XML) throw new Error("too-large");
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (view.getUint32(entry.offset, true) !== 0x04034b50) throw new Error("not-xlsx");
  const start = entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
  const packed = buf.subarray(start, start + entry.packed);
  if (entry.method === 0) return new TextDecoder().decode(packed);
  if (entry.method !== 8 || typeof DecompressionStream === "undefined") throw new Error("unsupported");
  const stream = new Blob([packed as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}

const unescapeXml = (s: string) =>
  s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, e: string) => {
    if (e === "amp") return "&";
    if (e === "lt") return "<";
    if (e === "gt") return ">";
    if (e === "quot") return '"';
    if (e === "apos") return "'";
    const code = e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : "";
  });

/** Text of the <t> elements of a fragment (rich text is several runs); phonetic guides are left out. */
const textOf = (xml: string) =>
  Array.from(xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), (m) => unescapeXml(m[1])).join("");

const columnIndex = (ref: string) => {
  let n = 0;
  for (const ch of ref) {
    const c = ch.charCodeAt(0);
    if (c < 65 || c > 90) break;
    n = n * 26 + (c - 64);
  }
  return n - 1;
};

/** Rows of the first sheet of an .xlsx workbook, as text. */
export async function readXlsx(data: ArrayBuffer): Promise<string[][]> {
  const buf = new Uint8Array(data);
  const entries = zipEntries(buf);
  const find = (name: string) => entries.find((e) => e.name === name);
  const sheets = entries.filter((e) => /^xl\/worksheets\/sheet\d+\.xml$/.test(e.name))
    .sort((a, b) => parseInt(a.name.replace(/\D+/g, ""), 10) - parseInt(b.name.replace(/\D+/g, ""), 10));
  const sheet = find("xl/worksheets/sheet1.xml") ?? sheets[0];
  if (!sheet) throw new Error("not-xlsx");

  const shared: string[] = [];
  const sharedEntry = find("xl/sharedStrings.xml");
  if (sharedEntry) {
    const xml = await zipText(buf, sharedEntry);
    for (const m of xml.matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)) shared.push(m[1] ? textOf(m[1]) : "");
  }

  const xml = await zipText(buf, sheet);
  const rows: string[][] = [];
  for (const rm of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: string[] = [];
    let next = 0;
    for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1];
      const ref = /\br="([A-Z]+)\d+"/.exec(attrs);
      const col = ref ? columnIndex(ref[1]) : next;
      next = col + 1;
      const type = /\bt="([^"]+)"/.exec(attrs)?.[1] ?? "n";
      const inner = cm[2] ?? "";
      const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1] ?? "";
      let value = "";
      if (type === "s") value = shared[parseInt(v, 10)] ?? "";
      else if (type === "inlineStr") value = textOf(inner);
      else if (type === "b") value = v === "1" ? "TRUE" : "FALSE";
      else value = unescapeXml(v);
      if (col >= 0 && col < 200) {
        while (row.length < col) row.push("");
        row[col] = value;
      }
    }
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    if (rows.length >= MAX_ROWS) break;
  }
  return rows;
}

/**
 * The text of a file, or null when its bytes are not text (an image, a PDF,
 * an old .xls…). UTF-8, UTF-16 with its byte-order mark, or Windows-1252:
 * the encoding Excel gives a CSV on many computers, where reading it as
 * UTF-8 would turn every accent into "\uFFFD".
 */
export function decodeText(bytes: Uint8Array): string | null {
  if (bytes.length >= 2 && ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff))) {
    return new TextDecoder(bytes[0] === 0xff ? "utf-16le" : "utf-16be").decode(bytes);
  }
  // Text holds no NUL and none of the control bytes below the tab (nor 14
  // to 31, the escape apart): finding one means the file is something else.
  const scan = bytes.subarray(0, 1024 * 1024);
  for (let i = 0; i < scan.length; i++) {
    const b = scan[i];
    if (b < 9 || (b > 13 && b < 32 && b !== 27)) return null;
  }
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { text = new TextDecoder("windows-1252").decode(bytes); }
  // Rich text is text to the eye of the test above, not a list.
  return /^\uFEFF?\s*\{\\rtf/.test(text) ? null : text;
}

/** Entries of a file chosen by the visitor: an .xlsx workbook, or any delimited
 *  or plain text. A file that is neither gives no entry. */
export async function readListFile(file: File): Promise<ImportedEntry[]> {
  const data = await file.arrayBuffer();
  const bytes = new Uint8Array(data);
  // A workbook by its name or type, or any zip (an .xlsx saved under another name).
  const isZip = bytes.length > 3 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  const isXlsx = /\.xlsx$/i.test(file.name) || file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  if (isXlsx || isZip) return tableToEntries(await readXlsx(data));
  const text = decodeText(bytes);
  if (text === null) return [];
  // A wheel saved from the home (lib/wheelFile) is read as it was written.
  const own = readWheelText(text, parseDelimited);
  if (own) return own.map((e) => ({ ...e, own: true }));
  return parseListText(text);
}
