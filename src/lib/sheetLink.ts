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
//
// A "published to the web" link (…/spreadsheets/d/e/…) is recognised but not
// read. Google answers its CSV address with a redirect to another host
// (…googleusercontent.com), which this site's content security policy does not
// let a page contact (public/_headers, connect-src) and which has not always
// sent the header a page needs. Such a link carries no id from which the
// "gviz" address could be built, so the visitor is told to paste the sharing
// link of the sheet instead.

import { parseListText, type ImportedEntry } from "@/lib/importList";

const ID = "[A-Za-z0-9_-]{20,}";

/** The text as one address of docs.google.com, or null. */
function sheetAddress(link: string): URL | null {
  const text = link.trim();
  if (!text || /\s/.test(text)) return null;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  // (an address copied as http:// is the same sheet: it is asked for over https)
  return (url.protocol === "https:" || url.protocol === "http:") && url.hostname === "docs.google.com" ? url : null;
}

/** The text is the link of a sheet "published to the web" (…/spreadsheets/d/e/…): recognised, not read. */
export function isPublishedSheetLink(link: string): boolean {
  const url = sheetAddress(link);
  return !!url && new RegExp(`^/spreadsheets/(?:u/\\d+/)?d/e/(${ID})(?:/|$)`).test(url.pathname);
}

/**
 * Where a browser can read a Google Sheets tab as CSV, from the address of the
 * sheet as people copy it (…/edit#gid=0, …/edit?usp=sharing, …/view). Null
 * when the text is not such an address, or is a "published to the web" link.
 */
export function sheetCsvUrl(link: string): string | null {
  const url = sheetAddress(link);
  if (!url || isPublishedSheetLink(link)) return null;
  // The tab: "gid" after the # (the address bar) or in the query (a shared link).
  const gid = (url.hash.match(/(?:^#|&)gid=(\d+)/) ?? url.search.match(/[?&]gid=(\d+)/))?.[1];
  // (…/spreadsheets/u/1/d/…: the address bar of someone signed in to several accounts; the sheet is the same)
  const sheet = url.pathname.match(new RegExp(`^/spreadsheets/(?:u/\\d+/)?d/(${ID})(?:/|$)`));
  if (!sheet) return null;
  return `https://docs.google.com/spreadsheets/d/${sheet[1]}/gviz/tq?tqx=out:csv&headers=0${gid ? `&gid=${gid}` : ""}`;
}

/** The text is one Google Sheets address and nothing else (a published one included: it gets its own message). */
export const isSheetLink = (text: string): boolean => sheetCsvUrl(text) !== null || isPublishedSheetLink(text);

/**
 * "share": the sheet could not be read (not shared by link, removed, or no connection).
 * "empty": no name in it. "published": a "published to the web" link, which is not read.
 */
export type SheetError = "share" | "empty" | "published";

/** The most text read from a sheet: far above any list of names, and a bound on what a wrong link can bring in. */
const MAX_CHARS = 2_000_000;

/** The entries of the sheet behind `link`: its name column, with the weights when it has a column of them. */
export async function readSheet(link: string): Promise<{ entries: ImportedEntry[] } | { error: SheetError }> {
  if (isPublishedSheetLink(link)) return { error: "published" };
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
