import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import WorkBoard, { BoardNote, type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { shareWords } from "@/i18n/share";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, type BoardLine } from "@/lib/boardResults";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { createAudio } from "@/lib/wheel/core";
import { hapticWin } from "@/lib/haptics";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { useToolKeys } from "@/hooks/useToolKeys";
import { Face, MiniFace, type Side } from "@/components/CoinFaces";
import "@/styles/coin.css";

// Heads or tails, with a real coin: a brass coin tossed over a felt mat, that
// spins in the air, lands, bounces and rings. The visitor can call it first;
// the panel keeps the score, the streak and the last flips. The side is drawn
// with crypto.getRandomValues (cryptoRandom), exactly 50/50.
// The first screen: the coin (a tap flips it), the side that came out in
// large type on the felt under it, and a key under the mat that names the
// two pictures (heads = the head, tails = the 1: the question French
// visitors ask, "quel côté est pile ?"). The page's h1 is the only title.
// On a computer the last flips are the board's, left of the coin (WorkBoard:
// how it works, then each flip with its time); the panel keeps the call and
// the score. A phone keeps them all in the panel.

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

/** One flip: its number since the page opened (or the last start over), the side, when. */
interface Flip { n: number; side: Side; at: number }
/** The colours of the two sides' dots (system.css, .cf-dot). */
const SIDE_COLOR: Record<Side, string> = { heads: "#e3bb5c", tails: "#c08a2c" };

const UI: Record<string, {
  call: string; noCall: string; won: string; lost: string; flips: (n: number) => string; streak: (n: number, side: string) => string;
  score: string; history: string; reset: string; sound: string; soundOff: string; key: string; empty: string; flipping: string;
  /** The key under the coin: its name, and what each picture is (read by screen readers). */
  sides: string; headsSide: string; tailsSide: string;
}> = {
  en: {
    call: "Your call", noCall: "No call", won: "You called it!", lost: "Not this time", flips: (n) => `${n} ${n === 1 ? "flip" : "flips"}`,
    streak: (n, side) => `${n} ${side} in a row`, score: "Calls won", history: "Last flips", reset: "Start over", sound: "Sound on", soundOff: "Sound off",
    key: "Space", empty: "Your flips will show here.", flipping: "In the air…",
    sides: "The two sides of the coin", headsSide: "the side with the head", tailsSide: "the side with the 1",
  },
  fr: {
    call: "Votre pari", noCall: "Sans pari", won: "Bien vu !", lost: "Raté cette fois", flips: (n) => `${n} ${n === 1 ? "lancer" : "lancers"}`,
    streak: (n, side) => `${n} × ${side} d'affilée`, score: "Paris gagnés", history: "Derniers lancers", reset: "Recommencer", sound: "Son activé", soundOff: "Son coupé",
    key: "Espace", empty: "Vos lancers s'afficheront ici.", flipping: "En l'air…",
    sides: "Les deux côtés de la pièce", headsSide: "le côté avec la tête", tailsSide: "le côté avec le chiffre 1",
  },
  es: {
    call: "Tu elección", noCall: "Sin elegir", won: "¡Acertaste!", lost: "Esta vez no", flips: (n) => `${n} ${n === 1 ? "lanzamiento" : "lanzamientos"}`,
    streak: (n, side) => `${side} ${n} veces seguidas`, score: "Aciertos", history: "Últimos lanzamientos", reset: "Empezar de nuevo", sound: "Sonido activado", soundOff: "Sonido desactivado",
    key: "Espacio", empty: "Tus lanzamientos aparecerán aquí.", flipping: "En el aire…",
    sides: "Los dos lados de la moneda", headsSide: "el lado con la cabeza", tailsSide: "el lado con el número 1",
  },
  pt: {
    call: "Seu palpite", noCall: "Sem palpite", won: "Acertou!", lost: "Não foi dessa vez", flips: (n) => `${n} ${n === 1 ? "lançamento" : "lançamentos"}`,
    streak: (n, side) => `${side} ${n} vezes seguidas`, score: "Palpites certos", history: "Últimos lançamentos", reset: "Recomeçar", sound: "Som ligado", soundOff: "Som desligado",
    key: "Espaço", empty: "Seus lançamentos aparecem aqui.", flipping: "No ar…",
    sides: "Os dois lados da moeda", headsSide: "o lado com o rosto", tailsSide: "o lado com o número 1",
  },
  de: {
    call: "Dein Tipp", noCall: "Kein Tipp", won: "Richtig getippt!", lost: "Diesmal nicht", flips: (n) => `${n} ${n === 1 ? "Wurf" : "Würfe"}`,
    streak: (n, side) => `${n}-mal ${side} in Folge`, score: "Richtige Tipps", history: "Letzte Würfe", reset: "Neu starten", sound: "Ton an", soundOff: "Ton aus",
    key: "Leertaste", empty: "Deine Würfe erscheinen hier.", flipping: "In der Luft …",
    sides: "Die beiden Seiten der Münze", headsSide: "die Seite mit dem Kopf", tailsSide: "die Seite mit der 1",
  },
  it: {
    call: "La tua scelta", noCall: "Nessuna scelta", won: "Indovinato!", lost: "Stavolta no", flips: (n) => `${n} ${n === 1 ? "lancio" : "lanci"}`,
    streak: (n, side) => `${side} ${n} volte di fila`, score: "Scelte indovinate", history: "Ultimi lanci", reset: "Ricomincia", sound: "Audio attivo", soundOff: "Audio disattivato",
    key: "Spazio", empty: "I tuoi lanci appariranno qui.", flipping: "In aria…",
    sides: "I due lati della moneta", headsSide: "il lato con la testa", tailsSide: "il lato con il numero 1",
  },
};

const SOUND_PREF_KEY = "rwp:sound-on";

const CoinFlipperIsland = ({
  labelHeads = "HEADS",
  labelTails = "TAILS",
  flipCta = "Flip the coin",
  resultTemplate = "It's {result}!",
  lang = "en",
}: Props) => {
  const ui = UI[lang] ?? UI.en;
  const act = actWords(lang);
  const nice = (s: Side) => (s === "heads" ? labelHeads : labelTails);
  const title = (s: Side) => { const w = nice(s).toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); };
  // Letter on a chip of the history. Where both sides start with the same
  // letter (cara / cruz, cara / coroa), two letters tell them apart.
  const sameInitial = labelHeads.charAt(0).toUpperCase() === labelTails.charAt(0).toUpperCase();
  const chip = (s: Side) => (sameInitial ? title(s).slice(0, 2) : nice(s).charAt(0));
  // In a sentence: a noun keeps its capital in German, the others write it small.
  const inSentence = (s: Side) => (lang === "de" ? title(s) : nice(s).toLowerCase());
  const colon = lang === "fr" ? "\u202F: " : ": ";

  const [side, setSide] = useState<Side>("heads");
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState<Side | null>(null);
  const [call, setCall] = useState<Side | null>(null);
  const [lastCall, setLastCall] = useState<Side | null>(null);
  const [flips, setFlips] = useState<Flip[]>([]);
  const history = useMemo(() => flips.map((f) => f.side), [flips]);
  const flipCount = useRef(0);
  const [callsWon, setCallsWon] = useState(0);
  const [callsMade, setCallsMade] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [confetti, setConfetti] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const soundRef = useRef(true);
  soundRef.current = soundOn;
  const audio = useMemo(() => (typeof window === "undefined" ? null : createAudio(() => soundRef.current)), []);

  useEffect(() => {
    try { const v = localStorage.getItem(SOUND_PREF_KEY); if (v !== null) setSoundOn(v === "1"); } catch { /* private mode */ }
  }, []);

  const flip = useCallback(() => {
    if (flipping) return;
    const outcome: Side = cryptoRandom() < 0.5 ? "heads" : "tails";
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setResult(null);
    setFlipping(true);
    setLastCall(call);
    audio?.ensure();
    if (audio?.audible()) audio.noise({ f: 1800, f1: 600, q: 0.8, type: "bandpass", peak: 0.12, dur: 0.35 });

    // whole turns, then the side that came out facing up
    const from = angleRef.current;
    const turns = 5 + Math.floor(cryptoRandom() * 3);
    const base = Math.ceil(from / 360) * 360 + turns * 360;
    const to = base + (outcome === "heads" ? 0 : 180);
    angleRef.current = to;
    const coin = coinRef.current, shadow = shadowRef.current;
    const dur = reduce ? 200 : 1750;
    if (coin && typeof coin.animate === "function" && !reduce) {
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
    window.setTimeout(() => {
      if (audio?.audible()) {
        audio.tone({ type: "triangle", f: 2350, f1: 2200, peak: 0.16, dur: 0.5 });
        audio.tone({ type: "sine", f: 3520, f1: 3400, peak: 0.07, dur: 0.35, when: 0.02 });
        audio.tone({ type: "triangle", f: 2350, f1: 2250, peak: 0.07, dur: 0.25, when: 0.1 });
      }
    }, dur * 0.86);
    window.setTimeout(() => {
      setFlipping(false);
      setSide(outcome);
      setResult(outcome);
      const landed: Flip = { n: ++flipCount.current, side: outcome, at: Date.now() };
      setFlips((h) => [landed, ...h].slice(0, 24));
      if (call) {
        setCallsMade((n) => n + 1);
        if (call === outcome) { setCallsWon((n) => n + 1); setConfetti(true); hapticWin(); }
      }
    }, dur);
  }, [flipping, call, audio]);

  // Space or Enter flips while the visitor is on the tool (pointer over it,
  // nothing focused); elsewhere the keys keep their job (scroll, FAQ, links).
  useToolKeys(rootRef, flip);

  const heads = history.filter((h) => h === "heads").length;
  const tails = history.length - heads;
  let streak = 0;
  for (const h of history) { if (h === history[0]) streak++; else break; }
  const pct = (n: number) => (history.length ? Math.round((n / history.length) * 100) : 50);
  // "50 %" where the language puts a space before the sign, "50%" elsewhere.
  const percent = lang === "fr" ? "\u202F%" : lang === "de" || lang === "es" ? "\u00A0%" : "%";

  const toggleSound = () => setSoundOn((v) => {
    try { localStorage.setItem(SOUND_PREF_KEY, v ? "0" : "1"); } catch { /* */ }
    return !v;
  });
  const reset = () => { setFlips([]); flipCount.current = 0; setCallsWon(0); setCallsMade(0); setResult(null); };

  const launch = (
    <button type="button" className="btn-launch" onClick={flip} disabled={flipping}>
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
      {history.length > 0 && (
        <button type="button" className="ws-act" data-act="reset" onClick={reset}>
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
  const boardLoc = boardLocale(lang);
  const sw = shareWords(lang);
  const [resultsCopied, copyResults] = useBoardCopy();
  const boardRows: BoardRow[] = flips.map((f) => ({ key: f.n, n: f.n, label: title(f.side), color: SIDE_COLOR[f.side], at: f.at, time: boardTime(f.at, boardLoc) }));
  const boardLines: BoardLine[] = flips.map((f) => ({ n: f.n, cells: [title(f.side)] }));

  return (
    <div className="ws-bleed">
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
      <div className="ws is-fit has-board work-ws" ref={rootRef}>
        <section className="ws-stage cf-stage">
          <div className="cf-mat">
            <div className="cf-shadow" ref={shadowRef} aria-hidden="true" />
            <button type="button" className="cf-coin-btn" onClick={flip} disabled={flipping} aria-label={flipCta}>
              <div className="cf-coin" ref={coinRef} style={{ transform: `rotateX(${angleRef.current}deg)` }}>
                <Face side="heads" label={labelHeads} />
                <Face side="tails" label={labelTails} />
              </div>
            </button>
            {/* The result lies on the felt, under the coin: the coin stays in view. */}
            <div className="cf-result" aria-live="polite">
              {result && !flipping && (
                <>
                  {/* the side's name, as large as the felt allows; a sentence for screen readers */}
                  <p className="cf-result-word">
                    <span aria-hidden="true">{nice(result)}</span>
                    <span className="sr-only">{resultTemplate.replace("{result}", inSentence(result))}</span>
                  </p>
                  {lastCall && (
                    <p className={`cf-verdict ${lastCall === result ? "is-won" : "is-lost"}`}>{lastCall === result ? ui.won : ui.lost}</p>
                  )}
                </>
              )}
            </div>
          </div>
          {/* The key: which picture is which side (under the coin: the band under the wheel) */}
          <div className="ws-under cf-key" role="group" aria-label={ui.sides}>
            {(["heads", "tails"] as Side[]).map((s) => (
              <span key={s} className={`cf-key-item${result === s && !flipping ? " is-up" : ""}`}>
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

            <div className="cf-stats">
              <div className="cf-count"><span className="cf-dot is-heads" aria-hidden="true" />{title("heads")}<strong>{heads}</strong><em>{pct(heads)}{percent}</em></div>
              <div className="cf-count"><span className="cf-dot is-tails" aria-hidden="true" />{title("tails")}<strong>{tails}</strong><em>{pct(tails)}{percent}</em></div>
              <div className="cf-bar" aria-hidden="true"><i style={{ width: `${pct(heads)}%` }} /></div>
              <p className="cf-meta">
                {ui.flips(history.length)}
                {streak > 1 && <> · <strong>{ui.streak(streak, title(history[0]))}</strong></>}
                {callsMade > 0 && <> · {ui.score}{lang === "fr" ? "\u202F:" : ":"} {callsWon}/{callsMade}</>}
              </p>
            </div>

            {/* (a computer lists them on the board) */}
            <div className="cf-history is-board-twin">
              <p className="cf-label">{ui.history}</p>
              {history.length === 0 ? (
                <p className="text-xs text-muted-foreground">{ui.empty}</p>
              ) : (
                <ol className="cf-chips">
                  {history.map((h, i) => (
                    <li key={history.length - i} className={`cf-chip is-${h}`} title={nice(h)}>{chip(h)}</li>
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
          onCopy={() => copyResults(boardText(boardLines))}
          csvLabel={resultWords(lang).csv}
          onCsv={() => downloadCsv(boardCsv([kw.col], boardLines, boardLoc))}
          clearLabel={bw.clear}
          onClear={reset}
          busy={flipping}
          foot={kw.trust ? <BoardNote>{kw.trust}</BoardNote> : undefined}
        />
      </div>
    </div>
  );
};

export default CoinFlipperIsland;
