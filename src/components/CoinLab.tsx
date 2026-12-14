// The coin lab, for a maths class: the running frequency of heads, flip after
// flip, settling toward one half inside the range a fair coin allows.
//
// It opens from the panel (CoinFlipperIsland: "Labo : fréquence des
// lancers") into the space under the tool, so the first screen stays the
// coin's; the choice is remembered. It reads the visit's flips (FlipLog,
// lib/coinLab.ts) and adds to them with its own buttons, so a teacher who
// projects the page works in one place.
//  - the chart: an SVG drawn at the width of its box (its words stay 12 px on
//    a phone and on a projector), no library. The line is the frequency of
//    heads after each flip; the grey funnel is the 95 % range of the
//    binomial distribution for each number of flips; a dashed line at 0.5;
//  - under it, the same in words (read with the chart by screen readers),
//    then a table of the series at 10, 20, 50, 100… flips;
//  - the series as a spreadsheet file: one row per flip (its number, its
//    side, the heads so far, the frequency of heads);
//  - three short paragraphs a teacher can read out or project.
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Download, LineChart, RotateCcw, X } from "lucide-react";
import { FlipLog, chartCounts, checkpoints, fairBand, inBand, type Flip } from "@/lib/coinLab";
import type { CoinWords } from "@/i18n/coinWords";

interface Props {
  id: string;
  ui: CoinWords;
  log: FlipLog;
  /** Changes whenever the flips change (the log changes in place). */
  ver: number;
  /** Numbers and decimals written the language's way. */
  fmt: (n: number) => string;
  dec: (x: number, digits: number) => string;
  /** A side's name (Face, Pile…) for a flip, as a label, and as a sentence writes it (face, pile; Kopf). */
  sideName: (f: Flip) => string;
  sideWord: (f: Flip) => string;
  busy: boolean;
  full: boolean;
  onAdd: (count: number) => void;
  onReset: () => void;
  onClose: () => void;
  titleRef: RefObject<HTMLHeadingElement>;
}

/** Digits after the decimal mark for a frequency of n flips: 2 up to 100 flips, 3 beyond. */
const digits = (n: number) => (n <= 100 ? 2 : 3);

/** About four round steps from 0 to max (1, 2 or 5 times a power of ten). */
function ticks(max: number): number[] {
  if (max <= 0) return [0];
  const raw = max / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? 10 * p;
  const out: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(Math.round(v));
  return out;
}

/** The series as a spreadsheet file, one row per flip (in pieces: a million rows stay light). */
function seriesCsv(log: FlipLog, cols: string[], sideName: (f: Flip) => string, decimalMark: string): Blob {
  const sep = decimalMark === "," ? ";" : ",";
  const cell = (v: string) => (/[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const parts: string[] = ["﻿" + cols.map(cell).join(sep) + "\r\n"];
  const names: [string, string] = [cell(sideName(0)), cell(sideName(1))];
  let chunk = "";
  for (let k = 1; k <= log.length; k++) {
    const freq = (log.headsUpTo(k) / k).toFixed(4);
    chunk += `${k}${sep}${names[log.at(k)]}${sep}${log.headsUpTo(k)}${sep}${decimalMark === "," ? freq.replace(".", ",") : freq}\r\n`;
    if (k % 20000 === 0) { parts.push(chunk); chunk = ""; }
  }
  parts.push(chunk);
  return new Blob(parts, { type: "text/csv;charset=utf-8" });
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function Chart({ log, ver, total, ui, fmt, dec, summaryId }: { log: FlipLog; ver: number; total: number; ui: CoinWords; fmt: Props["fmt"]; dec: Props["dec"]; summaryId: string }) {
  const lw = ui.lab;
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width > 0) setW(Math.max(260, width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const h = Math.round(Math.min(340, Math.max(230, w * 0.45)));
  const m = { l: 40, r: 14, t: 10, b: 40 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  // (before the first flip the axis runs to 100: the lab invites 100 flips)
  const dom = total || 100;
  const X = (n: number) => m.l + (n / dom) * iw;
  const Y = (f: number) => m.t + (1 - f) * ih;

  const geo = useMemo(() => {
    if (!total) return null;
    const counts = chartCounts(total, Math.max(120, Math.min(600, Math.round(iw))));
    let line = "", up = "";
    const down: string[] = [];
    counts.forEach((n, i) => {
      const x = X(n).toFixed(1);
      line += `${i ? "L" : "M"}${x} ${Y(log.frequency(n)).toFixed(1)}`;
      const b = fairBand(n);
      up += `${i ? "L" : "M"}${x} ${Y(b.hi / n).toFixed(1)}`;
      down.push(`L${x} ${Y(b.lo / n).toFixed(1)}`);
    });
    return { line, band: `${up}${down.reverse().join("")}Z`, end: { x: X(total), y: Y(log.frequency(total)) } };
    // (the log changes in place: `ver` says when)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ver, total, iw, ih]);

  const xt = ticks(dom);
  return (
    <div className="cf-lab-plot" ref={box}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-labelledby={summaryId} data-points={geo ? geo.line.split("L").length : 0}>
        {/* the frequency axis: 0 to 1, a dashed line at one half */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={m.l} x2={w - m.r} y1={Y(f)} y2={Y(f)} className={f === 0.5 ? "cf-lab-half" : "cf-lab-grid"} />
            <text x={m.l - 6} y={Y(f) + 4} textAnchor="end" className="cf-lab-tick">{dec(f, f === 0 || f === 1 ? 0 : f === 0.5 ? 1 : 2)}</text>
          </g>
        ))}
        {/* the number of flips */}
        {xt.map((n, i) => (
          <text key={n} x={X(n)} y={h - m.b + 16} textAnchor={i === 0 ? "start" : X(n) > w - m.r - 24 ? "end" : "middle"} className="cf-lab-tick">{fmt(n)}</text>
        ))}
        <text x={m.l + iw / 2} y={h - 6} textAnchor="middle" className="cf-lab-axis">{lw.axis}</text>
        {/* (before the first flip: the axes alone; the caption says what to do) */}
        {geo && (
          <>
            <path d={geo.band} className="cf-lab-band" />
            <path d={geo.line} className="cf-lab-line" />
            <circle cx={geo.end.x} cy={geo.end.y} r="4.5" className="cf-lab-end" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function CoinLab(p: Props) {
  const { ui, log, ver, fmt, dec } = p;
  const lw = ui.lab;
  const total = log.length;
  const heads = log.headsUpTo();
  const band = total >= 10 ? fairBand(total) : null;
  const run = log.longestRun();
  const summaryId = `${p.id}-sum`;
  const f = (n: number) => dec(log.frequency(n), digits(n));
  const interval = (n: number) => { const b = fairBand(n); return lw.interval(dec(b.lo / n, digits(n)), dec(b.hi / n, digits(n))); };
  const decimalMark = dec(0.5, 1).replace(/[0-9]/g, "").charAt(0) || ".";

  const summary = total === 0 ? lw.empty : [
    lw.after(fmt(total), ui.heads(heads, fmt(heads)), f(total)),
    band ? (inBand(band, heads)
      ? lw.inside(dec(band.lo / total, digits(total)), dec(band.hi / total, digits(total)))
      : lw.outside(dec(band.lo / total, digits(total)), dec(band.hi / total, digits(total)))) : "",
    run.length > 1 ? lw.longest(run.length, p.sideWord(run.flip)) : "",
  ].filter(Boolean).join(" ");

  const download = () => {
    const blob = seriesCsv(log, lw.csvCols, p.sideName, decimalMark);
    save(blob, `${lw.file}-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <section className="cf-lab" id={p.id} aria-labelledby={`${p.id}-title`} data-total={total} data-heads={heads}>
      <div className="cf-lab-head">
        <div>
          <h2 className="cf-lab-title" id={`${p.id}-title`} ref={p.titleRef} tabIndex={-1}>
            <LineChart aria-hidden="true" />
            {lw.title}
          </h2>
          <p className="cf-lab-lede">{lw.lede}</p>
        </div>
        <button type="button" className="cf-lab-close" onClick={p.onClose}>
          <X aria-hidden="true" />
          <span>{lw.close}</span>
        </button>
      </div>

      <div className="cf-lab-tools">
        <div className="cf-lab-add" role="group" aria-labelledby={`${p.id}-add`}>
          <span id={`${p.id}-add`}>{lw.add}</span>
          {[10, 100, 1000].map((n) => (
            // (set in Bitter, which has no narrow no-break space: a no-break space instead)
            <button key={n} type="button" className="cf-lab-btn" data-count={n} onClick={() => p.onAdd(n)} disabled={p.busy || p.full} aria-label={ui.manyName(fmt(n))}>
              +{fmt(n).replace(/\u202F/g, "\u00A0")}
            </button>
          ))}
        </div>
        <div className="cf-lab-more">
          <button type="button" className="cf-lab-btn" data-act="csv" onClick={download} disabled={total === 0}>
            <Download aria-hidden="true" />
            <span>{lw.csv}</span>
          </button>
          <button type="button" className="cf-lab-btn" data-act="reset" onClick={p.onReset} disabled={total === 0 || p.busy}>
            <RotateCcw aria-hidden="true" />
            <span>{ui.reset}</span>
          </button>
        </div>
      </div>

      <div className="cf-lab-grid">
        <figure className="cf-lab-chart">
          <div className="cf-lab-key" aria-hidden="true">
            <span><i className="is-line" />{lw.line}</span>
            <span><i className="is-band" />{lw.band}</span>
          </div>
          <Chart log={log} ver={ver} total={total} ui={ui} fmt={fmt} dec={dec} summaryId={summaryId} />
          <figcaption id={summaryId} className="cf-lab-sum" aria-live="polite">{summary}</figcaption>
        </figure>

        {total >= 10 && (
          <table className="cf-lab-table">
            <caption>{lw.table}</caption>
            <thead>
              <tr>
                <th scope="col">{lw.cols[0]}</th>
                <th scope="col">{p.sideName(1)}</th>
                <th scope="col">{lw.cols[1]}</th>
                <th scope="col">{lw.cols[2]}</th>
              </tr>
            </thead>
            <tbody>
              {checkpoints(total).map((n) => (
                <tr key={n} className={inBand(fairBand(n), log.headsUpTo(n)) ? undefined : "is-out"}>
                  <th scope="row">{fmt(n)}</th>
                  <td>{fmt(log.headsUpTo(n))}</td>
                  <td>{f(n)}</td>
                  <td>{interval(n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="cf-lab-teach">
        <h3>{lw.teachTitle}</h3>
        {lw.teach.map((t) => <p key={t}>{t}</p>)}
      </div>
    </section>
  );
}
