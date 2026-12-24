import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cryptoWeightedPicks } from "@/lib/cryptoRandom";
import { fairWords } from "@/i18n/fairWords";
import { fairTestLabel } from "@/i18n/fairTestWords";
import { worldNames } from "@/i18n/worldNames";
import { LANG_META, type LangMeta } from "@/i18n/langs";

// "Trust me" is not enough: the visitor's own list, drawn ten thousand times
// under their eyes, with the generator of the wheel (lib/cryptoRandom.ts). The
// bars start uneven, as chance does over ten draws, and settle on the line of
// their expected share. The draws are real, made as the bars move: nothing is
// prepared, and the figures are counted, not written.
//
// The list is asked to the tool of the page (the "rwp:list" event, answered by
// HomepageIsland), with its weights when its chances are unequal. Without an
// answer, the example names. Over ten entries the names give way to thin bars.

interface Entry { name: string; weight: number }
export interface ListRequest { reply: (list: Entry[]) => void }

/** The wheel's paints, in the order of its slices. */
const PAINTS = ["#e0452f", "#f4b72f", "#2d5cc8", "#f28c9b", "#178f66", "#f08a2a", "#5b47a8", "#7cc4d6"];
const NAMED_ROWS = 10;
const MAX_BARS = 200;
const RUN_MS = 2600;
const example = (lang: string): Entry[] => worldNames(lang).map((name) => ({ name, weight: 1 }));

/** At least a thousand draws per entry: 10,000 up to ten names, then 100,000, then a million. */
const drawsFor = (n: number) => (n <= 10 ? 10_000 : n <= 100 ? 100_000 : 1_000_000);

function askList(lang: string): Entry[] {
  let got: Entry[] = [];
  window.dispatchEvent(new CustomEvent<ListRequest>("rwp:list", { detail: { reply: (l) => { got = l; } } }));
  const list = got.filter((e) => e.name.trim() && e.weight > 0).slice(0, MAX_BARS);
  return list.length >= 2 ? list : example(lang);
}
const same = (a: Entry[], b: Entry[]) => a.length === b.length && a.every((e, i) => e.name === b[i].name && e.weight === b[i].weight);

const FairTest = ({ lang = "en" }: { lang?: string }) => {
  // (Arabic without a country: the figures of the rest of the page)
  const locale = lang === "ar" ? "ar" : ((LANG_META as Record<string, LangMeta | undefined>)[lang]?.locale ?? "en_US").replace("_", "-");
  const [list, setList] = useState<Entry[]>(() => example(lang));
  const [state, setState] = useState<"idle" | "run" | "done">("idle");
  const [said, setSaid] = useState(""); // the result, for a screen reader
  const rootRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLUListElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const listRef = useRef(list);
  listRef.current = list;

  const fmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }), [locale]);
  const total = list.reduce((s, e) => s + e.weight, 0);
  const share = list.map((e) => e.weight / total);
  // the bars' full width: twice the largest expected share, so that the line
  // stands in the middle when the chances are equal
  const top = Math.min(1, Math.max(...share) * 2);
  const named = list.length <= NAMED_ROWS;
  const label = fairTestLabel(lang, fmt.format(drawsFor(list.length)));

  // The list may have changed since the last look at this part of the page.
  const refresh = useCallback(() => {
    const now = askList(lang);
    if (same(now, listRef.current)) return now;
    cancelAnimationFrame(frame.current);
    setList(now);
    setState("idle");
    return now;
  }, [lang]);
  useEffect(() => {
    refresh();
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const seen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) refresh(); });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame.current); };
  }, [refresh]);

  const run = () => {
    if (state === "run") return;
    const now = refresh();
    const n = now.length;
    const goal = drawsFor(n);
    const weights = now.map((e) => e.weight);
    const sum = weights.reduce((a, b) => a + b, 0);
    const full = Math.min(1, Math.max(...weights.map((w) => w / sum)) * 2);
    const counts = new Array<number>(n).fill(0);
    let made = 0;
    const end = () => {
      setState("done");
      if (n <= NAMED_ROWS) setSaid(now.map((e, i) => `${e.name} ${pct.format(counts[i] / goal)}`).join(", "));
    };
    const draw = (upTo: number) => {
      for (const i of cryptoWeightedPicks(upTo - made, weights)) counts[i]++;
      made = upTo;
    };
    // (the bars at every frame, their figures ten times a second: nobody reads faster)
    let written = 0;
    const show = (t = 0) => {
      const rows = rowsRef.current?.children;
      if (!rows) return;
      const write = made === goal || t - written > 90;
      if (write) written = t;
      for (let i = 0; i < rows.length && i < n; i++) {
        const row = rows[i] as HTMLElement;
        const v = counts[i] / made;
        row.style.setProperty("--v", String(Math.min(1, v / full)));
        const out = write ? row.querySelector(".ft-pct") : null;
        if (out) out.textContent = pct.format(v);
      }
      if (write && countRef.current) countRef.current.textContent = fmt.format(made);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(goal);
      show();
      end();
      return;
    }
    setState("run");
    setSaid("");
    // Each decade takes the same time (10, 100, 1,000…): the first draws are
    // seen one by one, then chance evens out.
    const start = performance.now();
    const decades = Math.log10(goal);
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / RUN_MS);
      const upTo = k === 1 ? goal : Math.max(made, Math.min(goal, Math.max(1, Math.floor(10 ** (decades * k)))));
      if (upTo > made) { draw(upTo); show(t); }
      if (k < 1) frame.current = requestAnimationFrame(tick);
      else end();
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };
  // A tap that came before this code (a slow line, a jump down the page) was kept by the
  // page's script (layouts/Layout.astro): it is answered now.
  useEffect(() => {
    if (rootRef.current?.querySelector(".ft-go[data-asked]")) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className={`fair-test is-${state}${named ? " is-named" : " is-many"}`}>
      <ul ref={rowsRef} className="ft-rows" role="list">
        {list.map((e, i) => (
          <li
            key={`${i}-${e.name}`}
            style={{ "--c": PAINTS[i % PAINTS.length], "--x": share[i] / top, "--v": share[i] / top } as CSSProperties}
          >
            <span className={named ? "ft-name" : "sr-only"}>{e.name}</span>
            <span className="ft-track" aria-hidden="true"><i /></span>
            <span className={named ? "ft-pct" : "ft-pct sr-only"}>{pct.format(share[i])}</span>
          </li>
        ))}
      </ul>
      {/* while it runs, the button counts the draws */}
      <button type="button" className="ft-go" onClick={run} aria-label={label} aria-disabled={state === "run"}>
        <span className="ft-label">{label}</span>
        <span ref={countRef} className="ft-count" aria-hidden="true" />
      </button>
      <p className="ft-note">{fairWords(lang).note}</p>
      <p className="sr-only" role="status">{said}</p>
    </div>
  );
};

export default FairTest;
