// The column left of the wheel, on a computer: one ad, and nothing else.
//
// - Its size is fixed by the stylesheet (styles/home-stage.css) from the room
//   the wheel leaves: 300 × 600, or 160 × 600 where the wider one would stand
//   closer than Google's 150 px. The column has its width whatever happens in
//   it, so an ad that comes late, or never, moves nothing (no layout shift).
// - The label is drawn only over an ad that has arrived. A blocker, a refusal
//   or a place AdSense could not fill leaves plain background: the visitor
//   sees the wheel and the list, not a hole with a title on it.
// - No button of the tool is ever in this column: nobody presses an ad while
//   reaching for something else.
import { useEffect, useRef, useState } from "react";
import { AD_CLIENT, AD_SLOTS } from "@/data/adSlots";

/** The one word Google allows over an ad, besides "Sponsored links". */
const AD_WORD: Record<string, string> = {
  en: "Advertisement", fr: "Publicité", es: "Publicidad", pt: "Publicidade", de: "Anzeige", it: "Pubblicità",
  ja: "広告", ko: "광고", zh: "广告", ru: "Реклама", pl: "Reklama", tr: "Reklam", nl: "Advertentie", id: "Iklan",
  vi: "Quảng cáo", ar: "إعلان", th: "โฆษณา", hi: "विज्ञापन", uk: "Реклама", sv: "Annons", cs: "Reklama", ro: "Publicitate",
};

/** A preview address of the site (never the site itself) shows the place of the ad with ?pub=demo. */
const isDemo = () => {
  try { return /(\.pages\.dev|^localhost|^127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get("pub") === "demo"; }
  catch { return false; }
};
/** Without an answer from AdSense after this long (a blocker), the place is left blank. */
const GIVE_UP_MS = 9000;

type State = "off" | "asked" | "filled" | "demo";

/** `ready`: the column is there to be filled (false: the tool has not woken yet, or several wheels stand in its place). */
export default function AdRail({ lang, ready = true }: { lang: string; ready?: boolean }) {
  const [state, setState] = useState<State>("off");
  const asked = useRef(false);
  const insRef = useRef<HTMLModElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
  const word = AD_WORD[lang] ?? AD_WORD.en;

  // Asked for once, and only where the column is drawn.
  useEffect(() => {
    if (!ready || asked.current || !window.matchMedia?.("(min-width: 1180px) and (min-height: 600px)").matches) return;
    asked.current = true;
    if (isDemo()) { setState("demo"); return; }
    if (AD_SLOTS.rail) setState("asked");
  }, [ready]);

  // The preview says which format this window gets.
  useEffect(() => {
    const box = demoRef.current;
    if (state !== "demo" || !box) return;
    const ro = new ResizeObserver(() => { box.textContent = `${Math.round(box.offsetWidth)} × ${Math.round(box.offsetHeight)}`; });
    ro.observe(box);
    return () => ro.disconnect();
  }, [state]);

  useEffect(() => {
    if (state !== "asked") return;
    const ins = insRef.current;
    if (!ins) return;
    const read = () => {
      const status = ins.getAttribute("data-ad-status");
      if (status === "filled") setState("filled");
      else if (status === "unfilled") setState("off");
    };
    const mo = new MutationObserver(read);
    mo.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    const timer = window.setTimeout(() => { if (!ins.getAttribute("data-ad-status")) setState("off"); }, GIVE_UP_MS);
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch { /* the tag refused: the place stays blank */ }
    return () => { mo.disconnect(); window.clearTimeout(timer); };
  }, [state]);

  return (
    <aside className="ad-rail" aria-label={state === "filled" || state === "demo" ? word : undefined} aria-hidden={state === "off" || undefined} data-state={state}>
      {state !== "off" && (
        <div className="ad-rail-unit">
          <span className="ad-rail-word" aria-hidden="true">{word}</span>
          {state === "demo" ? (
            <div ref={demoRef} className="ad-rail-box is-demo" aria-hidden="true" dir="ltr" />
          ) : (
            <ins ref={insRef} className="adsbygoogle ad-rail-box" data-ad-client={AD_CLIENT} data-ad-slot={AD_SLOTS.rail} />
          )}
        </div>
      )}
    </aside>
  );
}
