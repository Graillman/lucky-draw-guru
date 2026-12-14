// The results of the giveaway pages (SEOPageIsland on /twitter-giveaway-picker…):
// on a computer in the board left of the wheel, on a phone in a card under it.
// The same view as the giveaway hub's (styles/giveaway.css): the last draw's
// winners, each with what they wrote and "Disqualify" (the next backup takes
// the place; with no backup left, the wheel draws a replacement), the backups
// in order, the stamp of the draw (when, from how many entries, what the
// rules set aside, each replacement, the generator), the announcement; the
// earlier draws; Copy announcement · CSV · Clear, and Undo after Clear.
// Purely presentational: SEOPageIsland owns the draws and what the buttons do.
import { useId } from "react";
import { Check, ChevronDown, Copy, Download, RotateCcw, Trash2, X } from "lucide-react";
import { giveawayWords } from "@/i18n/giveawayWords";
import { funnelReasons, type GwFunnel } from "@/components/GiveawayEntries";
import { accountKey } from "@/lib/giveawayEntries";

/** A winner disqualified, and who took the place. */
export interface GwReplacement {
  at: number;
  out: string;
  in: string;
  /** A backup moved up (its number), or a replacement drawn by the wheel from `pool` entries. */
  backup: number | null;
  pool: number;
}

/** A draw as the results show it. */
export interface GwDraw {
  /** Its number on the board, and when it was made (the key of the page's kept draws). */
  n: number;
  time: number;
  /** The winners as the spin drew them, and now (a replacement in the place of the one it replaces). */
  first: string[];
  winners: string[];
  /** The backups as drawn, in order. */
  backups: string[];
  /** Accounts disqualified since, in order. */
  out: string[];
  replacements: GwReplacement[];
  /** Entries (accounts) on the wheel, and their chances (with several per person). */
  onWheel: number;
  entries: number;
  funnel: GwFunnel | null;
  sample: boolean;
  /** What each account wrote (key: lowercase, no "@"). */
  comments: Record<string, string>;
  /** A draw of this visit: its winners can be disqualified. A draw kept from an earlier visit cannot. */
  live: boolean;
  /** What the wheel drew from (a replacement is drawn from it too), and how. */
  pool?: { list: { pseudo: string; weight: number }[]; mode: "simple" | "advanced" };
}

/** The backups not yet moved up into a winner's place. */
export const backupsLeft = (d: GwDraw): string[] => {
  const used = new Set(d.replacements.filter((r) => r.backup !== null).map((r) => accountKey(r.in)));
  return d.backups.filter((b) => !used.has(accountKey(b)));
};

export function announcement(d: GwDraw, lang: string): string {
  const w = giveawayWords(lang);
  return w.announce(d.winners, backupsLeft(d), d.onWheel);
}

/**
 * The results as a spreadsheet file, oldest draw first: one line per account
 * drawn (winner, backup, replacement), what it wrote, its role, a note
 * (disqualified, replaces…), the entries on the wheel. A cell that starts like
 * a formula gets a quote first: a comment from a social network never runs as
 * a formula in the host's spreadsheet. Languages that write decimals with a
 * comma get semicolons.
 */
export function giveawayCsv(draws: GwDraw[], lang: string, locale: string): string {
  const w = giveawayWords(lang);
  let sep = ",";
  try { if ((1.5).toLocaleString(locale).includes(",")) sep = ";"; } catch { /* "," */ }
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const hour = (t: number) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows: (string | number)[][] = [w.csvHead];
  for (const d of [...draws].sort((a, b) => a.n - b.n)) {
    const out = new Set(d.out.map(accountKey));
    const name = (x: string) => x.replace(/^@/, "");
    const note = (x: string, base = "") => [base, out.has(accountKey(x)) ? w.csvOut : ""].filter(Boolean).join("; ");
    const movedUp = new Map(d.replacements.filter((r) => r.backup !== null).map((r) => [accountKey(r.in), r.out]));
    for (const x of d.first) rows.push([d.n, day(d.time), hour(d.time), name(x), d.comments[accountKey(x)] ?? "", w.csvWinner, note(x, d.sample ? w.csvExample : ""), d.onWheel]);
    d.backups.forEach((x, k) => {
      const replaced = movedUp.get(accountKey(x));
      rows.push([d.n, day(d.time), hour(d.time), name(x), d.comments[accountKey(x)] ?? "", w.csvBackup(k + 1), note(x, replaced ? w.csvReplaces(replaced) : ""), d.onWheel]);
    });
    for (const r of d.replacements) {
      if (r.backup !== null) continue; // (a backup moved up: on its own line already, and its note on the winner's)
      rows.push([d.n, day(r.at), hour(r.at), name(r.in), d.comments[accountKey(r.in)] ?? "", w.csvReplacement, note(r.in, w.csvReplaces(r.out)), r.pool]);
    }
  }
  return "﻿" + rows.map((r) => r.map(cell).join(sep)).join("\r\n") + "\r\n";
}

export interface GiveawayResultsProps {
  where: "board" | "phone";
  lang: string;
  locale: string;
  /** The last draw (null when the results were just cleared). */
  latest: GwDraw | null;
  /** The draws before it, newest first. */
  earlier: { n: number; time: number; label: string; timeText: string }[];
  busy: boolean;
  notice: string;
  onDisqualify: (name: string) => void;
  copied: "ok" | "error" | null;
  onCopy: () => void;
  onCsv: () => void;
  onClear: () => void;
  cleared: boolean;
  onUndo: () => void;
}

export default function GiveawayResults(p: GiveawayResultsProps) {
  const w = giveawayWords(p.lang);
  const uid = useId();
  const id = (x: string) => `${uid}-${p.where}-${x}`;
  if (!p.latest) {
    return (
      <div className="gw gwp-res">
        {p.cleared && (
          <div className="gw-cleared" role="status">
            <span>{w.cleared}</span>
            <button type="button" onClick={p.onUndo} disabled={p.busy}>
              <RotateCcw aria-hidden="true" />
              {w.undo}
            </button>
          </div>
        )}
      </div>
    );
  }
  const d = p.latest;
  const many = d.winners.length > 1;
  const left = backupsLeft(d);
  const time = (t: number) => { try { return new Date(t).toLocaleTimeString(p.locale, { timeStyle: "short" }); } catch { return new Date(t).toLocaleTimeString(); } };
  const when = (() => {
    try { return new Date(d.time).toLocaleString(p.locale, { dateStyle: "medium", timeStyle: "short" }); } catch { return new Date(d.time).toLocaleString(); }
  })();
  const repOf = (name: string) => d.replacements.find((r) => accountKey(r.in) === accountKey(name)) ?? null;
  const fromWhat = d.sample ? w.stampExample
    : d.funnel ? `${w.unit(d.funnel.unit, d.funnel.comments)}${funnelReasons(d.funnel, w, d.funnel.host ? `@${d.funnel.host}` : "").length ? `: ${funnelReasons(d.funnel, w, d.funnel.host ? `@${d.funnel.host}` : "").join(", ")}` : ""}`
    : "";
  const text = announcement(d, p.lang);
  return (
    <div className="gw gwp-res">
      <div className="gw-main">
        <section className="gw-now" aria-labelledby={id("now")}>
          <p className="gw-kicker" id={id("now")}>
            <span className="gw-kicker-what">{many ? w.winnersN(d.winners.length) : d.winners.length === 1 ? w.winner : w.noWinner}</span>
            <span className="gw-kicker-when">{w.drawN(d.n)} · <time dateTime={new Date(d.time).toISOString()}>{time(d.time)}</time></span>
          </p>
          <ol className={`gw-wins${many ? " is-many" : ""}`} role="list">
            {d.winners.map((name, i) => {
              const rep = repOf(name);
              const said = d.comments[accountKey(name)];
              return (
                <li key={`${name}-${i}`} className="gw-win">
                  {many && <span className="gw-win-n">{i + 1}</span>}
                  <p className="gw-win-name">{name}</p>
                  {d.live && (
                    <button
                      type="button"
                      className="gw-dq"
                      onClick={() => p.onDisqualify(name)}
                      disabled={p.busy}
                      aria-label={left.length > 0 ? w.dqToBackup(name) : w.dqRedraw(name)}
                      title={left.length > 0 ? w.dqToBackup(name) : w.dqRedraw(name)}
                    >
                      <X aria-hidden="true" /> {w.disqualify}
                    </button>
                  )}
                  {said && <p className="gw-win-quote">“{said.length > 220 ? said.slice(0, 217) + "…" : said}”</p>}
                  {rep && (
                    <p className="gw-win-note">
                      {w.replaces(rep.out)} · {time(rep.at)}{rep.backup !== null ? ` (${w.backupK(rep.backup)})` : ""}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          {d.backups.length > 0 && (
            <div className="gwp-backups">
              <p className="gw-past-title" id={id("backups")}>{w.backups}</p>
              <ol aria-labelledby={id("backups")}>
                {d.backups.map((b, k) => {
                  const used = !left.includes(b);
                  return (
                    <li key={b} className={used ? "is-used" : undefined}>
                      <span className="gwp-backup-k">{k + 1}</span>
                      <span className="gwp-backup-name">{b}</span>
                      {used && <span className="gwp-backup-used">{w.backupUsed}</span>}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
          {p.notice && <p role="status" className="gw-notice">{p.notice}</p>}
          {d.onWheel > 0 && <div className="gw-stamp">
            <p>
              <span className="gw-stamp-k">{w.stampDrawn(when)}</span>
              <span className="gw-stamp-sep" aria-hidden="true"> · </span>
              <span className="gw-stamp-k">{w.stampOnWheel(d.onWheel)}</span>
              {fromWhat && <> ({w.stampFrom(fromWhat)})</>}
            </p>
            {d.replacements.map((r, i) => (
              <p key={`${r.out}-${i}`}>
                {w.stampReplaced(time(r.at), r.out, r.in, r.backup !== null ? w.fromBackup(r.backup) : w.fromRedraw(r.pool))}
              </p>
            ))}
            <p className="gw-stamp-rng">{w.stampRng}</p>
          </div>}
          {d.winners.length > 0 && (
            <details className="gw-preview" open={p.copied === "error" || undefined}>
              <summary>
                <span>{w.preview}</span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <pre>{text}</pre>
            </details>
          )}
        </section>
        {p.earlier.length > 0 && (
          <section className="gw-past" aria-labelledby={id("past")}>
            <h3 className="gw-past-title" id={id("past")}>{w.earlier}</h3>
            <ol className="ws-draws" role="list">
              {p.earlier.map((e) => (
                <li key={e.time} className="ws-draw">
                  <span className="ws-draw-n">{e.n}</span>
                  <span className="ws-draw-name">{e.label}</span>
                  <time className="ws-draw-meta" dateTime={new Date(e.time).toISOString()}>{e.timeText}</time>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <div className="ws-board-tools gw-tools" role="group" aria-label={w.results}>
        <button type="button" onClick={p.onCopy} disabled={d.winners.length === 0} aria-label={w.copyTitle} title={w.copyTitle}>
          {p.copied === "ok" ? <Check aria-hidden="true" /> : p.copied === "error" ? <X aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span className="gw-swap">
            <span aria-live="polite">{p.copied === "ok" ? w.copied : p.copied === "error" ? w.copyFail : <><span className="gw-long">{w.copy}</span><span className="gw-short">{w.copyShort}</span></>}</span>
            <i aria-hidden="true"><span className="gw-long">{w.copy}</span><span className="gw-short">{w.copyShort}</span></i>
            <i aria-hidden="true">{w.copied}</i>
          </span>
        </button>
        <button type="button" onClick={p.onCsv} aria-label={w.csvTitle} title={w.csvTitle}>
          <Download aria-hidden="true" />
          <span>CSV</span>
        </button>
        <button type="button" onClick={p.onClear} disabled={p.busy} aria-label={w.clearTitle} title={w.clearTitle}>
          <Trash2 aria-hidden="true" />
          <span>{w.clear}</span>
        </button>
      </div>
    </div>
  );
}
