import { AlertCircle, Check, ChevronDown, Copy, Image as ImageIcon, LineChart, Share2, Volume2, VolumeX, RotateCcw } from "lucide-react";
import WorkBoard, { BoardNote, type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { shareWords } from "@/i18n/share";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, type BoardLine } from "@/lib/boardResults";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cryptoRandom, cryptoRandomInts } from "@/lib/cryptoRandom";
import { FlipLog, MAX_FLIPS, drawFlips, fairBand, inBand, type Flip } from "@/lib/coinLab";
import CoinLab from "@/components/CoinLab";
import { coinWords } from "@/i18n/coinWords";
import { createAudio } from "@/lib/wheel/core";
import { hapticWin } from "@/lib/haptics";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { useToolKeys } from "@/hooks/useToolKeys";
import { Face, MiniFace, type Side } from "@/components/CoinFaces";
import { clipboardTakesImages, useCardImage, type ShareImageInput } from "@/components/ShareImageButton";
import { coinGlyphs, drawCoinCard, type CoinCard } from "@/lib/coinCard";
import { COPY_FAIL, stampFacts } from "@/i18n/ticketWords";
import "@/styles/coin.css";

// Heads or tails, with a real coin: a brass coin tossed over a felt mat, that
// spins in the air, lands, bounces and rings. The visitor can call it first;
// the panel keeps the score, the streak and the last flips. The side is drawn
// with crypto.getRandomValues (cryptoRandom), exactly 50/50.
// The first screen: the coin (a tap flips it), the side that came out in
// large type on the felt under it, and a key under the mat that names the
// two pictures (heads = the head, tails = the 1: the question French
// visitors ask, "quel côté est pile ?"). The page's h1 is the only title.
// Many flips at once (10, 100, 1 000), each drawn like a single flip
// (cryptoRandomInts): the felt shows how many of each side, and whether a
// fair coin does that; the panel's tally shows, from 10 flips on, the range
// a fair coin allows for that many flips (lib/coinLab.ts, fairBand: the
// exact binomial 95 % band) and where the visitor's count lies.
// The coin lab (CoinLab.tsx) opens from the panel into the space under the
// tool: the running frequency of heads as a chart, a table, the series as a
// file, words for a maths class. The first screen stays the coin's.
// On a computer the last flips are the board's, left of the coin (WorkBoard:
// how it works, then each flip or series with its time); the panel keeps the
// call and the score. A phone keeps them all in the panel.
// The result as an image: a small "Image" button under the result on the
// felt makes it a picture on the device, only when it is pressed
// (lib/coinCard.ts: the coin as it landed on its felt, the side's name, the
// call and whether it was right; for a series, both counts and the fair
// range), shared from a phone's share sheet or saved on a computer.

interface Props {
  labelHeads?: string;
  labelTails?: string;
  /** Label of the flip button, e.g. "Flip the coin" / "Lancer la pièce" */
  flipCta?: string;
  /** Result line, with a {result} placeholder, e.g. "It's {result}!" */
  resultTemplate?: string;
  /** Language of the page. */
  lang?: string;
}

/** What the board lists: one flip, or a series flipped at once; newest first. */
interface Throw { n: number; count: number; heads: number; side: Side; at: number }
/** What the felt shows once the coin has landed. */
type Shown = { kind: "one"; side: Side } | { kind: "many"; count: number; heads: number };
/** The colours of the two sides' dots (system.css, .cf-dot). */
const SIDE_COLOR: Record<Side, string> = { heads: "#e3bb5c", tails: "#c08a2c" };
/** The series a visitor can flip at once. */
const MANY = [10, 100, 1000] as const;

const SOUND_PREF_KEY = "rwp:sound-on";
/** The lab under the tool stays open for a visitor who opened it (a teacher comes back to it). */
const LAB_PREF_KEY = "rwp:coin-lab";

/**
 * "Image", under the result on the felt: the result as a picture
 * (components/ShareImageButton.tsx). Once it is saved (a computer), its check
 * says so and "Copy image" comes beside it where the clipboard takes
 * pictures; when the share sheet's permission ran out, it shares again.
 */
function FeltImage({ lang, build, share }: { lang: string; build: () => ShareImageInput<CoinCard>; share: string }) {
  const copyFailed = (COPY_FAIL[lang] ?? COPY_FAIL.en).label;
  const sw = shareWords(lang);
  const image = useCardImage({ lang, build, draw: drawCoinCard, copied: sw.copied, copyFailed });
  const w = image.words;
  const { status, copy } = image;
  const Icon = status === "saved" ? Check : status === "failed" ? AlertCircle : status === "retry" ? Share2 : ImageIcon;
  const CopyIcon = copy === "ok" ? Check : copy === "error" ? AlertCircle : Copy;
  return (
    <div className="cf-img">
      <button
        type="button"
        className="cf-img-btn"
        data-status={status}
        onClick={status === "retry" ? image.onRetry : image.run}
        aria-busy={status === "busy" || undefined}
        title={status === "saved" ? w.saved : status === "failed" ? w.failed : undefined}
      >
        <Icon aria-hidden="true" />
        {status === "retry" ? share : w.image}
      </button>
      {status === "saved" && clipboardTakesImages() && (
        <button type="button" className="cf-img-btn" onClick={image.onCopy} data-feedback={copy ?? undefined}>
          <CopyIcon aria-hidden="true" />
          {copy === "ok" ? sw.copied : copy === "error" ? copyFailed : w.copy}
        </button>
      )}
      <span className="sr-only" aria-live="polite" aria-atomic="true">{image.said}</span>
    </div>
  );
}

const CoinFlipperIsland = ({
  labelHeads = "HEADS",
  labelTails = "TAILS",
  flipCta = "Flip the coin",
  resultTemplate = "It's {result}!",
  lang = "en",
}: Props) => {
  const ui = coinWords(lang);
  const act = actWords(lang);
  const nice = (s: Side) => (s === "heads" ? labelHeads : labelTails);
  const title = (s: Side) => { const w = nice(s).toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); };
  // Letter on a chip of the history. Where both sides start with the same
  // letter (cara / cruz, cara / coroa), two letters tell them apart.
  const sameInitial = labelHeads.charAt(0).toUpperCase() === labelTails.charAt(0).toUpperCase();
  const chip = (s: Side) => (sameInitial ? title(s).slice(0, 2) : nice(s).charAt(0));
  // In a sentence: a noun keeps its capital in German, the others write it small.
  const inSentence = (s: Side) => (lang === "de" ? title(s) : nice(s).toLowerCase());
  const colon = lang === "fr" ? " : " : ": ";
  const boardLoc = boardLocale(lang);
  const nf = useMemo(() => { try { return new Intl.NumberFormat(boardLoc); } catch { return new Intl.NumberFormat("en-US"); } }, [boardLoc]);
  const fmt = (n: number) => nf.format(n);
  // (the Bitter of the coin's numbers has no narrow no-break space, the French
  // thousands separator, and its thin space is too thin to see: a no-break
  // space takes its place there)
  const fmtB = (n: number) => fmt(n).replace(/\u202F/g, "\u00A0");
  const decs = useMemo(() => new Map<number, Intl.NumberFormat>(), [boardLoc]);
  const dec = (x: number, d: number) => {
    let f = decs.get(d);
    if (!f) {
      try { f = new Intl.NumberFormat(boardLoc, { minimumFractionDigits: d, maximumFractionDigits: d }); } catch { f = new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
      decs.set(d, f);
    }
    return f.format(x);
  };

  const [side, setSide] = useState<Side>("heads");
  const [flipping, setFlipping] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [call, setCall] = useState<Side | null>(null);
  const [lastCall, setLastCall] = useState<Side | null>(null);
  // Every flip of the visit (lib/coinLab.ts): the tally, the band, the lab's
  // series. It changes in place; `ver` redraws what depends on it.
  const log = useRef(new FlipLog()).current;
  const [ver, setVer] = useState(0);
  const [throws, setThrows] = useState<Throw[]>([]);
  const throwCount = useRef(0);
  const [callsWon, setCallsWon] = useState(0);
  const [callsMade, setCallsMade] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [confetti, setConfetti] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const [labJump, setLabJump] = useState(0);
  const labTitleRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const timers = useRef<number[]>([]);
  const soundRef = useRef(true);
  soundRef.current = soundOn;
  const audio = useMemo(() => (typeof window === "undefined" ? null : createAudio(() => soundRef.current)), []);

  useEffect(() => {
    try { const v = localStorage.getItem(SOUND_PREF_KEY); if (v !== null) setSoundOn(v === "1"); } catch { /* private mode */ }
    try { if (localStorage.getItem(LAB_PREF_KEY) === "1") setLabOpen(true); } catch { /* */ }
    const t = timers.current;
    return () => { t.forEach((id) => window.clearTimeout(id)); };
  }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  /**
   * Tosses the coin: it rises, spins, lands on the side `outcome` and rings;
   * then `landed` runs. A series spins faster: its coin lands on the last flip.
   * From the lab (the coin is out of view) the flips land at once.
   */
  const toss = useCallback((outcome: Side, speed: "one" | "many" | "now", landed: () => void) => {
    const quick = speed !== "one";
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setShown(null);
    setFlipping(true);
    audio?.ensure();
    if (audio?.audible() && speed !== "now") {
      audio.noise({ f: 1800, f1: 600, q: 0.8, type: "bandpass", peak: 0.12, dur: 0.35 });
      if (quick) audio.noise({ f: 2400, f1: 900, q: 0.8, type: "bandpass", peak: 0.08, dur: 0.3, when: 0.25 });
    }
    // whole turns, then the side that came out facing up
    const from = angleRef.current;
    const turns = (quick ? 3 : 5) + Math.floor(cryptoRandom() * 3);
    const base = Math.ceil(from / 360) * 360 + turns * 360;
    const to = base + (outcome === "heads" ? 0 : 180);
    angleRef.current = to;
    const coin = coinRef.current, shadow = shadowRef.current;
    const dur = speed === "now" ? 120 : reduce ? 200 : quick ? 1100 : 1750;
    if (coin && typeof coin.animate === "function" && !reduce && speed !== "now") {
      // Seen from above: the coin rises toward you, spins on itself, falls
      // back on the felt and bounces once; its shadow drifts and fades.
      const a = coin.animate([
        { transform: `rotateX(${from}deg) scale(1)` },
        { transform: `rotateX(${(from + to) / 2}deg) scale(1.38)`, offset: 0.46, easing: "cubic-bezier(.2,.7,.4,1)" },
        { transform: `rotateX(${to}deg) scale(1)`, offset: 0.86, easing: "cubic-bezier(.5,0,.75,.4)" },
        { transform: `rotateX(${to - 10}deg) scale(1.05)`, offset: 0.93 },
        { transform: `rotateX(${to}deg) scale(1)` },
      ], { duration: dur, fill: "forwards" });
      const b = shadow?.animate([
        { transform: "translate(4%, 6%) scale(1)", opacity: 0.55 },
        { transform: "translate(16%, 20%) scale(0.72)", opacity: 0.18, offset: 0.46 },
        { transform: "translate(4%, 6%) scale(1)", opacity: 0.55, offset: 0.86 },
        { transform: "translate(6%, 8%) scale(0.94)", opacity: 0.45, offset: 0.93 },
        { transform: "translate(4%, 6%) scale(1)", opacity: 0.55 },
      ], { duration: dur, fill: "forwards" });
      // keep the final pose, drop the finished animations
      a.onfinish = () => { try { a.commitStyles(); } catch { /* */ } a.cancel(); };
      if (b) b.onfinish = () => { try { b.commitStyles(); } catch { /* */ } b.cancel(); };
    } else if (coin) {
      coin.style.transform = `rotateX(${to}deg)`;
    }
    later(() => {
      if (audio?.audible()) {
        audio.tone({ type: "triangle", f: 2350, f1: 2200, peak: 0.16, dur: 0.5 });
        audio.tone({ type: "sine", f: 3520, f1: 3400, peak: 0.07, dur: 0.35, when: 0.02 });
        audio.tone({ type: "triangle", f: 2350, f1: 2250, peak: 0.07, dur: 0.25, when: 0.1 });
      }
    }, dur * 0.86);
    later(() => {
      setFlipping(false);
      setSide(outcome);
      landed();
    }, dur);
  }, [audio]);

  /** One flip, called or not. */
  const flip = useCallback(() => {
    if (flipping || log.length >= MAX_FLIPS) return;
    const drawn = drawFlips(1, cryptoRandomInts);
    const outcome: Side = drawn[0] === 1 ? "heads" : "tails";
    const called = call;
    setLastCall(called);
    toss(outcome, "one", () => {
      log.add(drawn);
      setVer((v) => v + 1);
      setShown({ kind: "one", side: outcome });
      setThrows((t) => [{ n: ++throwCount.current, count: 1, heads: drawn[0], side: outcome, at: Date.now() }, ...t]);
      if (called) {
        setCallsMade((n) => n + 1);
        if (called === outcome) { setCallsWon((n) => n + 1); setConfetti(true); hapticWin(); }
      }
    });
  }, [flipping, call, toss, log]);

  /** `count` flips at once, each drawn like a single one (`now`: from the lab, without the flight). */
  const flipMany = useCallback((count: number, now = false) => {
    if (flipping || log.length >= MAX_FLIPS) return;
    const drawn = drawFlips(Math.min(count, MAX_FLIPS - log.length), cryptoRandomInts);
    let heads = 0;
    for (let i = 0; i < drawn.length; i++) heads += drawn[i];
    const last: Side = drawn[drawn.length - 1] === 1 ? "heads" : "tails";
    setLastCall(null);
    toss(last, now ? "now" : "many", () => {
      log.add(drawn);
      setVer((v) => v + 1);
      setShown({ kind: "many", count: drawn.length, heads });
      setThrows((t) => [{ n: ++throwCount.current, count: drawn.length, heads, side: last, at: Date.now() }, ...t]);
    });
  }, [flipping, toss, log]);

  // Space or Enter flips while the visitor is on the tool (pointer over it,
  // nothing focused); elsewhere the keys keep their job (scroll, FAQ, links).
  useToolKeys(rootRef, flip);

  const total = log.length;
  const heads = log.headsUpTo();
  const tails = total - heads;
  const run = log.streak();
  const runSide: Side = run.flip === 1 ? "heads" : "tails";
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 50);
  // "50 %" where the language puts a space before the sign, "50%" elsewhere.
  const percent = lang === "fr" ? " %" : lang === "de" || lang === "es" ? " %" : "%";
  // The fairness band of the tally, from 10 flips on (lib/coinLab.ts).
  const band = total >= 10 ? fairBand(total) : null;
  const lastFlips = log.last(24).map((f): Side => (f === 1 ? "heads" : "tails"));
  const full = total >= MAX_FLIPS;

  const toggleSound = () => setSoundOn((v) => {
    try { localStorage.setItem(SOUND_PREF_KEY, v ? "0" : "1"); } catch { /* */ }
    return !v;
  });
  const reset = () => {
    log.clear();
    setVer((v) => v + 1);
    setThrows([]);
    throwCount.current = 0;
    setCallsWon(0);
    setCallsMade(0);
    setShown(null);
  };

  // The lab: open it (and go to it), or close it. Remembered on the device.
  const keepLab = (open: boolean) => { try { localStorage.setItem(LAB_PREF_KEY, open ? "1" : "0"); } catch { /* */ } };
  const toggleLab = () => {
    const el = document.getElementById("cf-lab");
    if (labOpen && el) {
      // open but out of view: go to it; in view: close it
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight - 80 || r.bottom < 80) { setLabJump((j) => j + 1); return; }
      setLabOpen(false);
      keepLab(false);
      return;
    }
    setLabOpen(true);
    keepLab(true);
    setLabJump((j) => j + 1);
  };
  const closeLab = () => { setLabOpen(false); keepLab(false); };
  useEffect(() => {
    if (!labJump) return;
    const el = document.getElementById("cf-lab");
    if (!el) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const bar = document.querySelector("body header");
    const barH = bar && getComputedStyle(bar).position === "sticky" ? bar.getBoundingClientRect().height : 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - barH - 16, behavior: calm ? "auto" : "smooth" });
    labTitleRef.current?.focus({ preventScroll: true });
  }, [labJump]);

  const launch = (
    <button type="button" className="btn-launch" onClick={flip} disabled={flipping || full}>
      {flipping ? ui.flipping : flipCta}
    </button>
  );

  // The action bar: in the panel under the launch button on a computer, under
  // the launch button on a phone (rendered twice, one copy hidden).
  const actionBar = (
    <>
    {/* The action bar of every wheel of the site. */}
    <ActBar label={act.group}>
      <button type="button" className="ws-act" data-act="sound" onClick={toggleSound} aria-pressed={soundOn} title={soundOn ? ui.sound : ui.soundOff}>
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      {total > 0 && (
        <button type="button" className="ws-act" data-act="reset" onClick={reset} disabled={flipping}>
          <RotateCcw aria-hidden="true" />
          <span>{ui.reset}</span>
        </button>
      )}
      <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
    </ActBar>
    </>
  );

  // ── The board (a computer): how it works, then the flips, newest first ──
  const bw = boardWords(lang);
  const kw = boardKindWords("coin", lang);
  const sw = shareWords(lang);
  const [resultsCopied, copyResults] = useBoardCopy();
  const split = (t: Throw) => `${title("heads")} ${fmt(t.heads)} · ${title("tails")} ${fmt(t.count - t.heads)}`;
  const boardRows: BoardRow[] = throws.map((t) => t.count === 1
    ? { key: t.n, n: t.n, label: title(t.side), color: SIDE_COLOR[t.side], at: t.at, time: boardTime(t.at, boardLoc) }
    : {
      key: t.n, n: t.n, label: ui.flips(t.count, fmt(t.count)), sub: split(t), at: t.at, time: boardTime(t.at, boardLoc),
      // the dot shows the split: heads' colour, then tails'
      color: `linear-gradient(90deg, ${SIDE_COLOR.heads} ${(100 * t.heads) / t.count}%, ${SIDE_COLOR.tails} 0)`,
    });
  const textLines: BoardLine[] = throws.map((t) => ({ n: t.n, cells: t.count === 1 ? [title(t.side)] : [ui.flips(t.count, fmt(t.count)), split(t)] }));
  // The file: one row per throw, then how many heads and tails it gave.
  const csvLines: BoardLine[] = throws.map((t) => ({
    n: t.n,
    cells: [t.count === 1 ? title(t.side) : ui.flips(t.count, fmt(t.count)), String(t.heads), String(t.count - t.heads)],
  }));

  // What the felt says once the coin has landed.
  const shownBand = shown?.kind === "many" ? fairBand(shown.count) : null;
  const manyWords = (sh: Extract<Shown, { kind: "many" }>) =>
    `${nice("heads")} ${fmtB(sh.heads)} · ${nice("tails")} ${fmtB(sh.count - sh.heads)}`;

  // The result as an image (lib/coinCard.ts): what the felt says, the coin as it landed, when.
  const coinCard = (): ShareImageInput<CoinCard> | null => {
    const last = throws[0];
    if (!shown || !last) return null;
    const at = new Date(last.at);
    const base = {
      kind: "coin" as const, lang, banner: ui.game, side, coinLabel: nice(side),
      facts: stampFacts(lang, at), site: "realwheelpicker.com",
    };
    let card: CoinCard;
    let text: string;
    if (shown.kind === "one") {
      const won = lastCall === shown.side;
      const call = lastCall ? { label: `${ui.call}${colon.trimEnd()}`, side: title(lastCall), verdict: won ? ui.won : ui.lost, won } : undefined;
      card = { ...base, word: nice(shown.side), call };
      text = [resultTemplate.replace("{result}", inSentence(shown.side)), call ? `${call.label} ${call.side} · ${call.verdict}` : ""].filter(Boolean).join("\n");
    } else {
      const band = fairBand(shown.count);
      const fair = inBand(band, shown.heads);
      const tag = `${ui.flips(shown.count, fmt(shown.count))} · ${fair ? ui.tagIn : ui.tagOut}`;
      card = { ...base, series: { counts: manyWords(shown), tag, fair, band: ui.band(fmt(shown.count), fmt(band.lo), fmt(band.hi)) } };
      text = `${manyWords(shown)}\n${tag}`;
    }
    return { card, text, at, glyphs: coinGlyphs(card) };
  };
  const imageInput = coinCard();
  // What the felt says, in a sentence: read out once, from its own live region
  const news = shown?.kind === "one" && !flipping
    ? `${resultTemplate.replace("{result}", inSentence(shown.side))}${lastCall ? ` ${lastCall === shown.side ? ui.won : ui.lost}` : ""}`
    : shown?.kind === "many" && shownBand && !flipping
      ? `${manyWords(shown)} · ${ui.flips(shown.count, fmt(shown.count))} · ${inBand(shownBand, shown.heads) ? ui.tagIn : ui.tagOut}`
      : "";

  const sideName = (f: Flip) => title(f === 1 ? "heads" : "tails");
  const sideWord = (f: Flip) => inSentence(f === 1 ? "heads" : "tails");

  return (
    <>
    <div className="ws-bleed">
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
      <div className="ws is-fit has-board work-ws" ref={rootRef}>
        <section className="ws-stage cf-stage">
          <div className="cf-mat">
            <div className="cf-shadow" ref={shadowRef} aria-hidden="true" />
            <button type="button" className="cf-coin-btn" onClick={flip} disabled={flipping || full} aria-label={flipCta}>
              <div className="cf-coin" ref={coinRef} style={{ transform: `rotateX(${angleRef.current}deg)` }}>
                <Face side="heads" label={labelHeads} />
                <Face side="tails" label={labelTails} />
              </div>
            </button>
            {/* The result in a sentence, read out once (screen readers read it here; the
                words on the felt say the same to the eye, and the button under them is
                not part of the news) */}
            <p className="sr-only" aria-live="polite">{news}</p>
            {/* The result lies on the felt, under the coin: the coin stays in view. */}
            <div className="cf-result">
              {shown?.kind === "one" && !flipping && (
                <>
                  {/* the side's name, as large as the felt allows */}
                  <p className="cf-result-word" aria-hidden="true">
                    <span aria-hidden="true">{nice(shown.side)}</span>
                  </p>
                  {lastCall && (
                    <p className={`cf-verdict ${lastCall === shown.side ? "is-won" : "is-lost"}`} aria-hidden="true">{lastCall === shown.side ? ui.won : ui.lost}</p>
                  )}
                </>
              )}
              {shown?.kind === "many" && shownBand && !flipping && (
                <>
                  {/* a series: how many of each, and whether a fair coin does that */}
                  <p className="cf-result-word is-many" aria-hidden="true" data-count={shown.count} data-heads={shown.heads} style={{ "--cf-chars": manyWords(shown).length } as CSSProperties}>{manyWords(shown)}</p>
                  <p className={`cf-verdict ${inBand(shownBand, shown.heads) ? "is-fair" : "is-rare"}`} aria-hidden="true">
                    {ui.flips(shown.count, fmt(shown.count))} · {inBand(shownBand, shown.heads) ? ui.tagIn : ui.tagOut}
                  </p>
                </>
              )}
              {/* the result as an image, made only when it is pressed (one per result) */}
              {imageInput && !flipping && (
                <FeltImage key={throws[0]?.n} lang={lang} build={() => coinCard() ?? imageInput} share={act.share} />
              )}
            </div>
          </div>
          {/* The key: which picture is which side (under the coin: the band under the wheel) */}
          <div className="ws-under cf-key" role="group" aria-label={ui.sides}>
            {(["heads", "tails"] as Side[]).map((s) => (
              <span key={s} className={`cf-key-item${shown && side === s && !flipping ? " is-up" : ""}`}>
                <MiniFace side={s} />
                <span>{title(s)}<span className="sr-only">{colon}{s === "heads" ? ui.headsSide : ui.tailsSide}</span></span>
              </span>
            ))}
          </div>
          <div className="ws-launch-mobile">{launch}</div>
          <div className="ws-acts-mobile">{actionBar}</div>
        </section>

        <aside className="ws-panel cf-panel">
          {/* A computer names the call in a head, the twin of the board's (the label stays for screen readers) */}
          <div className="ws-panel-head is-desk-head" aria-hidden="true">
            <span className="panel-tab is-active">{ui.call}</span>
          </div>
          <div className="ws-panel-body">
            <div>
              <p className="cf-label is-head-twin" id="cf-call">{ui.call}</p>
              <div className="seg cf-seg" role="radiogroup" aria-labelledby="cf-call">
                {([["heads", title("heads")], ["tails", title("tails")], [null, ui.noCall]] as [Side | null, string][]).map(([v, label]) => (
                  <button key={label} type="button" role="radio" aria-checked={call === v} disabled={flipping} onClick={() => setCall(v)} className={`seg-item ${call === v ? "is-active" : ""}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Many flips at once: each drawn like one flip; the coin lands on the last */}
            <div>
              <p className="cf-label" id="cf-many">{ui.many}</p>
              <div className="cf-many" role="group" aria-labelledby="cf-many">
                {MANY.map((n) => (
                  <button key={n} type="button" className="cf-many-btn" data-count={n} onClick={() => flipMany(n)} disabled={flipping || full} aria-label={ui.manyName(fmt(n))}>
                    <b>{fmtB(n)}</b>
                    <small aria-hidden="true">{ui.manyUnit}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="cf-stats" data-total={total} data-heads={heads}>
              <div className="cf-count"><span className="cf-dot is-heads" aria-hidden="true" />{title("heads")}<strong>{fmtB(heads)}</strong><em>{pct(heads)}{percent}</em></div>
              <div className="cf-count"><span className="cf-dot is-tails" aria-hidden="true" />{title("tails")}<strong>{fmtB(tails)}</strong><em>{pct(tails)}{percent}</em></div>
              {/* the share of heads; from 10 flips on, the range a fair coin allows */}
              <div className="cf-meter" aria-hidden="true">
                <div className="cf-bar"><i style={{ width: `${total ? (100 * heads) / total : 50}%` }} /></div>
                {band && <span className="cf-band" data-lo={band.lo} data-hi={band.hi} style={{ left: `${(100 * band.lo) / total}%`, width: `${(100 * (band.hi - band.lo)) / total}%` }} />}
              </div>
              <p className="cf-meta">
                {ui.flips(total, fmt(total))}
                {run.length > 1 && <> · <strong>{ui.streak(run.length, title(runSide))}</strong></>}
                {callsMade > 0 && <> · {ui.score}{lang === "fr" ? " :" : ":"} {callsWon}/{callsMade}</>}
              </p>
              {band && (
                <div className="cf-fair">
                  <p>{ui.band(fmt(total), fmt(band.lo), fmt(band.hi))}</p>
                  <p className={`cf-fair-you ${inBand(band, heads) ? "is-in" : "is-out"}`}>
                    {inBand(band, heads) ? ui.inBand(ui.heads(heads, fmt(heads))) : ui.outBand(ui.heads(heads, fmt(heads)))}
                  </p>
                </div>
              )}
            </div>

            {/* The lab, under the tool */}
            <button type="button" className="cf-lab-open" aria-expanded={labOpen} aria-controls="cf-lab" onClick={toggleLab}>
              <LineChart aria-hidden="true" />
              <span>{ui.lab.open}</span>
              <ChevronDown aria-hidden="true" className={labOpen ? "is-open" : undefined} />
            </button>

            {/* (a computer lists them on the board) */}
            <div className="cf-history is-board-twin">
              <p className="cf-label">{ui.history}</p>
              {total === 0 ? (
                <p className="text-xs text-muted-foreground">{ui.empty}</p>
              ) : (
                <ol className="cf-chips">
                  {lastFlips.map((h, i) => (
                    <li key={total - i} className={`cf-chip is-${h}`} title={nice(h)}>{chip(h)}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>
          <div className="ws-panel-foot is-desk-only">
            <div className="ws-launch-desk">{launch}</div>
            <div className="ws-acts-desk">{actionBar}</div>
            <p className="ws-acts-hint" aria-hidden="true"><kbd className="kbd-ed">{ui.key}</kbd></p>
          </div>
        </aside>

        <WorkBoard
          id="board-coin"
          howTitle={bw.howTitle}
          resultsTitle={kw.results ?? ui.history}
          steps={kw.steps}
          waitTitle={kw.results ?? ui.history}
          waitText={ui.empty}
          rows={boardRows}
          copyLabel={sw.copy}
          copiedLabel={sw.copied}
          copied={resultsCopied}
          onCopy={() => copyResults(boardText(textLines))}
          csvLabel={resultWords(lang).csv}
          onCsv={() => downloadCsv(boardCsv([kw.col, title("heads"), title("tails")], csvLines, boardLoc))}
          clearLabel={bw.clear}
          onClear={reset}
          busy={flipping}
          foot={kw.trust ? <BoardNote>{kw.trust}</BoardNote> : undefined}
        />
      </div>
    </div>
    {labOpen && (
      <CoinLab
        id="cf-lab"
        ui={ui}
        log={log}
        ver={ver}
        fmt={fmt}
        dec={dec}
        sideName={sideName}
        sideWord={sideWord}
        busy={flipping}
        full={full}
        onAdd={(n) => flipMany(n, true)}
        onReset={reset}
        onClose={closeLab}
        titleRef={labTitleRef}
      />
    )}
    </>
  );
};

export default CoinFlipperIsland;
