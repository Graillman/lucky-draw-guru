// A list kept in Google Sheets, read from its link.
//
// The visitor pastes the address of a sheet shared with "Anyone with the
// link"; their browser asks Google for that tab as CSV and the names land in
// the list. Nothing goes through this site's server, and no Google sign-in
// is involved: the request is sent without cookies.
//
// The address used is the "gviz" one (…/gviz/tq?tqx=out:csv): Google answers
// it with the header a page on another site needs to read the reply. The
// better-known …/export?format=csv does not, so a browser refuses it.
// headers=0 asks for the rows as they are: left to guess, Google folds the
// first rows of an all-text column into one header cell.

import { parseListText, type ImportedEntry } from "@/lib/importList";

const ID = "[A-Za-z0-9_-]{20,}";

/**
 * Where a browser can read a Google Sheets tab as CSV, from the address of the
 * sheet as people copy it (…/edit#gid=0, …/edit?usp=sharing, …/view, or a
 * "published to the web" link). Null when the text is not such an address.
 */
export function sheetCsvUrl(link: string): string | null {
  const text = link.trim();
  if (!text || /\s/.test(text)) return null;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "docs.google.com") return null;
  // The tab: "gid" after the # (the address bar) or in the query (a shared link).
  const gid = (url.hash.match(/(?:^#|&)gid=(\d+)/) ?? url.search.match(/[?&]gid=(\d+)/))?.[1];
  const published = url.pathname.match(new RegExp(`^/spreadsheets/d/e/(${ID})(?:/|$)`));
  if (published) {
    return `https://docs.google.com/spreadsheets/d/e/${published[1]}/pub?output=csv${gid ? `&gid=${gid}` : ""}`;
  }
  const sheet = url.pathname.match(new RegExp(`^/spreadsheets/d/(${ID})(?:/|$)`));
  if (!sheet) return null;
  return `https://docs.google.com/spreadsheets/d/${sheet[1]}/gviz/tq?tqx=out:csv&headers=0${gid ? `&gid=${gid}` : ""}`;
}

/** The text is one Google Sheets address and nothing else. */
export const isSheetLink = (text: string): boolean => sheetCsvUrl(text) !== null;

/** "share": the sheet could not be read (not shared by link, removed, or no connection). "empty": no name in it. */
export type SheetError = "share" | "empty";

/** The most text read from a sheet: far above any list of names, and a bound on what a wrong link can bring in. */
const MAX_CHARS = 2_000_000;

/** The entries of the sheet behind `link`: its name column, with the weights when it has a column of them. */
export async function readSheet(link: string): Promise<{ entries: ImportedEntry[] } | { error: SheetError }> {
  const url = sheetCsvUrl(link);
  if (!url) return { error: "share" };
  try {
    const res = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
    // A sheet that is not shared answers with a sign-in page, a wrong address with an error page: neither is CSV.
    if (!res.ok || !/^text\/csv\b/i.test(res.headers.get("content-type") ?? "")) return { error: "share" };
    const entries = parseListText((await res.text()).slice(0, MAX_CHARS));
    return entries.length > 0 ? { entries } : { error: "empty" };
  } catch {
    return { error: "share" };
  }
}
