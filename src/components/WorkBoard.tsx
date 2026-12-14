// The board of a tool page: the column left of the wheel (the coin, the
// bottle) on a computer, the twin of the panel on the right. The same card,
// the same top and bottom, a head, a body and a foot on the panel's rows: the
// markup and the classes of the home's board (HomepageIsland), so that
// styles/workspace.css draws it the same way. The page that shows it imports
// styles/workspace.css (an .astro import: see SEOPageIsland's pages).
//
// Before the first result: how the tool works, in three steps, and one quiet
// line where the results will come. From the first result on: the results,
// newest first (number, colour, what came out, when), then Copy, CSV and
// Clear. Its foot: the one-tap examples a tool offers, and a quiet line.
//
// Purely presentational: the island owns the results and what the buttons do.
// Under 1024 px the board is not drawn (.work-board): a phone keeps its
// results where they were, in the panel.
import type { ReactNode } from "react";
import { Check, Copy, Download, Lock, Trash2 } from "lucide-react";

export interface BoardRow {
  /** Stable key of the result. */
  key: string | number;
  /** Its number: the newest has the highest. */
  n: number;
  /** What came out: a name, several names, an answer, a side. */
  label: ReactNode;
  /** A short mark after it (the score of a best of three). */
  note?: ReactNode;
  /** A second line under it (the question asked, the backups drawn). */
  sub?: ReactNode;
  /** The colour of the slice, the answer, the side or the seat. */
  color?: string;
  /** When it came, and that time as the language writes it. */
  at: number;
  time: string;
}

export interface BoardExample {
  key: string;
  label: string;
  pressed: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export interface WorkBoardProps {
  /** Ids of the board's title and examples are made from it. */
  id: string;
  /** "How it works", then the results' title (with their count) from the first result on. */
  howTitle: string;
  resultsTitle: string;
  steps: readonly string[];
  /** Before the first result: the results' place, its word and one quiet line. */
  waitTitle: string;
  waitText: string;
  rows: BoardRow[];
  copyLabel: string;
  copiedLabel: string;
  copied: boolean;
  onCopy: () => void;
  /** The CSV button's full name ("Download (.csv)"). */
  csvLabel: string;
  onCsv: () => void;
  /** The short word on the button, and its full name where the language has one ("Clear results"). */
  clearLabel: string;
  clearTitle?: string;
  onClear: () => void;
  /** While a draw runs, the results cannot be cleared. */
  busy?: boolean;
  /** One-tap examples, only where the tool offers presets. */
  examples?: { title: string; items: BoardExample[] };
  /** The foot's quiet line (where the list is kept, how the draw is made). */
  foot?: ReactNode;
  /** A quiet word at the end of the head, after the title (the class whose picks are listed). */
  aside?: ReactNode;
  /**
   * A tool that draws its results itself (the giveaway pages: winners, backups,
   * the stamp, Disqualify): shown in place of the rows and their tools, with
   * the results' title and `resultsCount`.
   */
  results?: ReactNode;
  resultsCount?: number;
}

/** A quiet line for the board's foot, drawn like the home's note on where the list is kept. */
export const BoardNote = ({ children }: { children: ReactNode }) => (
  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
    <Lock className="w-3 h-3 mt-[3px] shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

export default function WorkBoard(p: WorkBoardProps) {
  const titleId = `${p.id}-title`;
  const hasRows = p.results != null || p.rows.length > 0;
  const count = p.results != null ? p.resultsCount ?? 0 : p.rows.length;
  return (
    <aside className="ws-board work-board" aria-labelledby={titleId}>
      <div className="ws-board-card">
        <div className="ws-board-head">
          <h2 className="ws-board-title" id={titleId}>
            {hasRows ? p.resultsTitle : p.howTitle}
            {hasRows && count > 0 && <span className="ws-count">{count}</span>}
          </h2>
          {p.aside}
        </div>
        <div className="ws-board-body">
          {!hasRows ? (
            <>
              <ol className="ws-steps" role="list">
                {p.steps.map((step) => <li key={step}><p>{step}</p></li>)}
              </ol>
              <div className="ws-board-wait">
                <b>{p.waitTitle}</b>
                <i aria-hidden="true" />
                <small>{p.waitText}</small>
              </div>
            </>
          ) : p.results != null ? p.results : (
            <>
              <ol className="ws-draws" role="list" aria-labelledby={titleId}>
                {p.rows.map((r) => (
                  <li key={r.key} className="ws-draw">
                    <span className="ws-draw-n">{r.n}</span>
                    <span className="ws-draw-name">
                      <i style={{ background: r.color ?? "hsl(var(--muted-foreground))" }} aria-hidden="true" />
                      {r.label}
                      {r.note != null && <span className="ws-draw-note">{r.note}</span>}
                      {r.sub != null && <small className="ws-draw-sub">{r.sub}</small>}
                    </span>
                    <time className="ws-draw-meta" dateTime={new Date(r.at).toISOString()}>{r.time}</time>
                  </li>
                ))}
              </ol>
              <div className="ws-board-tools" role="group" aria-labelledby={titleId}>
                <button type="button" onClick={p.onCopy}>
                  {p.copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  <span aria-live="polite">{p.copied ? p.copiedLabel : p.copyLabel}</span>
                </button>
                <button type="button" onClick={p.onCsv} aria-label={p.csvLabel} title={p.csvLabel}>
                  <Download aria-hidden="true" />
                  <span>CSV</span>
                </button>
                <button type="button" onClick={p.onClear} disabled={p.busy} aria-label={p.clearTitle} title={p.clearTitle}>
                  <Trash2 aria-hidden="true" />
                  <span>{p.clearLabel}</span>
                </button>
              </div>
            </>
          )}
        </div>
        <div className="ws-board-foot">
          {p.examples && p.examples.items.length > 0 && (
            <div className="ws-examples">
              <span id={`${p.id}-examples`}>{p.examples.title}</span>
              <div role="group" aria-labelledby={`${p.id}-examples`}>
                {p.examples.items.map((ex) => (
                  <button key={ex.key} type="button" aria-pressed={ex.pressed} disabled={ex.disabled} onClick={ex.onClick}>
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {p.foot}
        </div>
      </div>
    </aside>
  );
}
