// The results of a tool page's board (components/WorkBoard.tsx): how a result's
// time is written, and the results as text (Copy) and as a spreadsheet file
// (CSV), the same way as the home's board (HomepageIsland, i18n/resultWords).
import { useCallback, useEffect, useRef, useState } from "react";

const LOCALES: Record<string, string> = {
  en: "en-US", fr: "fr-FR", de: "de-DE", es: "es-ES", it: "it-IT", pt: "pt-BR",
  nl: "nl-NL", pl: "pl-PL", tr: "tr-TR", zh: "zh-CN",
};

/** The locale a page's language writes its times and its numbers with. */
export const boardLocale = (lang?: string): string => LOCALES[(lang ?? "en").split("-")[0].toLowerCase()] ?? "en-US";

/** When a result came: the hour (14:02, 2:02 PM); a result of an earlier day (a list kept on the device), its day. */
export function boardTime(at: number, locale: string): string {
  const d = new Date(at);
  try {
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString(locale, { timeStyle: "short" });
    return d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  } catch {
    return d.toLocaleTimeString();
  }
}

/** One result as the file and the copied text write it: its number and its columns. */
export interface BoardLine { n: number; cells: string[] }

/** As text, oldest first: "1. Maria", "2. Wei (Backups: Anna, John)". `labels`: what comes before the columns after the first ("Backups:"). */
export function boardText(lines: BoardLine[], labels: (string | undefined)[] = []): string {
  return [...lines]
    .sort((a, b) => a.n - b.n)
    .map((l) => {
      const [main, ...rest] = l.cells;
      const more = rest.map((c, i) => (c && labels[i] ? `${labels[i]} ${c}` : c)).filter(Boolean);
      return `${l.n}. ${main}${more.length ? ` (${more.join(" · ")})` : ""}`;
    })
    .join("\n");
}

/**
 * As a spreadsheet file, oldest first: "#", then the columns. Languages that
 * write decimals with a comma get semicolons, which is what their spreadsheet
 * programs expect; a byte-order mark keeps the accents (i18n/resultWords.ts).
 */
export function boardCsv(head: string[], lines: BoardLine[], locale: string): string {
  let sep = ",";
  try {
    if ((1.5).toLocaleString(locale).includes(",")) sep = ";";
  } catch { /* "," */ }
  const cell = (v: string) => (/[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = [...lines].sort((a, b) => a.n - b.n).map((l) => [String(l.n), ...l.cells].map(cell).join(sep));
  return "﻿" + [["#", ...head].map(cell).join(sep), ...rows].join("\r\n") + "\r\n";
}

/** Saves the file (results-2026-12-14.csv). */
export function downloadCsv(csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `results-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Copy, and "Copied" for a moment after. */
export function useBoardCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback((text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }, []);
  return [copied, copy];
}

/**
 * Numbers that go on after the oldest results of a kept list are dropped: the
 * list keeps its last `cap` results, the count since the page was opened (or
 * the list cleared) goes on. Nothing is stored: after a reload the kept
 * results are numbered from 1 again.
 */
export function useDroppedCount(): { dropped: number; onAdd: (lengthBefore: number, cap: number) => void; reset: () => void } {
  const [dropped, setDropped] = useState(0);
  const onAdd = useCallback((lengthBefore: number, cap: number) => {
    if (lengthBefore >= cap) setDropped((d) => d + 1);
  }, []);
  const reset = useCallback(() => setDropped(0), []);
  return { dropped, onAdd, reset };
}
