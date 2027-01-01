// "Alice 30 %", as people write it: a name and its chance on the same line. The
// home's list takes them as they come (Postel's law: accept whatever can be
// understood, and put it in order yourself).
import { parseListText } from "@/lib/importList";

export interface ChanceEntry { pseudo: string; weight: number }

// a name, then its share: "Alice 30%", "Alice: 30 %", "Alice (30%)", "Alice, 12,5 %"; the sign first in Turkish: "Ali %30"
const N = "(\\d{1,3}(?:[.,]\\d+)?)";
const TAIL = new RegExp(`^(.*?\\S)\\s*[:;,=–—-]?\\s*\\(?\\s*(?:${N}\\s*%|%\\s*${N})\\s*\\)?$`, "u");
const number = (s: string) => parseFloat(s.replace(",", "."));
/** The digits and the sign of Arabic and Hindi, and the wide sign of Japanese and Chinese, as the others write them. */
const plain = (s: string) => s
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
  .replace(/[٪％]/g, "%").replace(/٫/g, ".");
/** Whether a list may hold chances at all (asked at each letter typed). */
export const hasPercent = (text: string): boolean => /[%٪％]/.test(text);

export interface ChanceReading {
  entries: ChanceEntry[];
  /**
   * True when nothing else can be meant: every line has its share and together
   * they make 100, or the text is a table of names and numbers. Otherwise the
   * page asks: "10 % off, 20 % off, Free shipping" is a wheel of prizes.
   */
  sure: boolean;
}

/** The chances written in a list, or null when it holds none. `pasted`: the text may be a table (cells, a CSV). */
export function readChances(text: string, pasted = false): ChanceReading | null {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // on one line: "Alice 30 %, Bob 70 %" (a comma inside a number has no space after it)
  const parts = lines.length === 1 ? lines[0].replace(/([%٪％]\)?)\s*[,;]\s*/g, "$1\n").split(/\n|[,;]\s+/).map((l) => l.trim()).filter(Boolean) : lines;
  if (parts.length < 2) return null;

  const read = parts.map((l) => {
    const m = TAIL.exec(plain(l));
    const share = m ? number(m[2] ?? m[3]) : 0;
    return m && share > 0 && share <= 100 ? { pseudo: m[1].trim(), share } : { pseudo: l, share: null };
  });
  const given = read.filter((r) => r.share !== null);
  if (given.length > 0) {
    // the same words before each number: a discount, not someone's chance
    if (new Set(read.map((r) => r.pseudo.toLowerCase())).size < read.length) return null;
    const sum = given.reduce((s, r) => s + (r.share ?? 0), 0);
    const others = read.length - given.length;
    // names without a share split what is left between them. When nothing is left (the
    // shares given make 100 already, or more), each starts at the average of those given,
    // as a name added to a weighted list does: the list is not read by itself then
    // (`sure` is false), the panel offers it, and the sliders show what each share becomes.
    const rest = others === 0 ? 0 : sum < 100 ? (100 - sum) / others : sum / given.length;
    return {
      entries: read.map((r) => ({ pseudo: r.pseudo, weight: r.share ?? rest })),
      sure: others === 0 && Math.abs(sum - 100) <= 1,
    };
  }

  // a table: names in one column, numbers in the other (the reader of files knows it)
  if (!pasted) return null;
  const table = lines.length > 1 && lines.every((l) => (l.match(/[\t;,]/g) ?? []).length === 1);
  if (!table) return null;
  const rows = parseListText(text);
  if (rows.length < 2 || rows.length > lines.length || !rows.some((r) => r.weight !== 1)) return null;
  return { entries: rows, sure: true };
}
