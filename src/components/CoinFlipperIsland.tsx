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

// Heads or tails, with a real coin: a brass coin tossed over a felt mat, that
// spins in the air, lands, bounces and rings. The visitor can call it first;
// the panel keeps the score, the streak and the last flips. The side is drawn
// with crypto.getRandomValues (cryptoRandom), exactly 50/50.
// On a computer the last flips are the board's, left of the coin (WorkBoard:
// how it works, then each flip with its time); the panel keeps the call and
// the score. A phone keeps them all in the panel.

interface Props {
  labelHeads?: string;
  labelTails?: string;
  /** Question above the coin, e.g. "Heads or Tails?" / "Pile ou face ?" */
  prompt?: string;
  /** Label of the flip button, e.g. "Flip the coin" / "Lancer la pièce" */
  flipCta?: string;
  /** Result line, with a {result} placeholder, e.g. "It's {result}!" */
  resultTemplate?: string;
  /** Language of the page. */
  lang?: string;
}

type Side = "heads" | "tails";
/** One flip: its number since the page opened (or the last start over), the side, when. */
interface Flip { n: number; side: Side; at: number }
/** The colours of the two sides' dots (system.css, .cf-dot). */
const SIDE_COLOR: Record<Side, string> = { heads: "#e3bb5c", tails: "#c08a2c" };

const UI: Record<string, {
  call: string; noCall: string; won: string; lost: string; flips: (n: number) => string; streak: (n: number, side: string) => string;
  score: string; history: string; reset: string; sound: string; soundOff: string; key: string; empty: string; flipping: string;
}> = {
  en: {
    call: "Your call", noCall: "No call", won: "You called it!", lost: "Not this time", flips: (n) => `${n} ${n === 1 ? "flip" : "flips"}`,
    streak: (n, side) => `${n} ${side} in a row`, score: "Calls won", history: "Last flips", reset: "Start over", sound: "Sound on", soundOff: "Sound off",
    key: "Space", empty: "Your flips will show here.", flipping: "In the air…",
  },
  fr: {
    call: "Votre pari", noCall: "Sans pari", won: "Bien vu !", lost: "Raté cette fois", flips: (n) => `${n} ${n === 1 ? "lancer" : "lancers"}`,
    streak: (n, side) => `${n} × ${side} d'affilée`, score: "Paris gagnés", history: "Derniers lancers", reset: "Recommencer", sound: "Son activé", soundOff: "Son coupé",
    key: "Espace", empty: "Vos lancers s'afficheront ici.", flipping: "En l'air…",
  },
  es: {
    call: "Tu apuesta", noCall: "Sin apuesta", won: "¡Acertaste!", lost: "Esta vez no", flips: (n) => `${n} ${n === 1 ? "lanzamiento" : "lanzamientos"}`,
    streak: (n, side) => `${side} ${n} veces seguidas`, score: "Apuestas ganadas", history: "Últimos lanzamientos", reset: "Empezar de nuevo", sound: "Sonido activado", soundOff: "Sonido desactivado",
    key: "Espacio", empty: "Tus lanzamientos aparecerán aquí.", flipping: "En el aire…",
  },
  pt: {
    call: "Sua aposta", noCall: "Sem aposta", won: "Acertou!", lost: "Não foi dessa vez", flips: (n) => `${n} ${n === 1 ? "lançamento" : "lançamentos"}`,
    streak: (n, side) => `${side} ${n} vezes seguidas`, score: "Apostas ganhas", history: "Últimos lançamentos", reset: "Recomeçar", sound: "Som ligado", soundOff: "Som desligado",
    key: "Espaço", empty: "Seus lançamentos aparecem aqui.", flipping: "No ar…",
  },
  de: {
    call: "Dein Tipp", noCall: "Kein Tipp", won: "Richtig getippt!", lost: "Diesmal nicht", flips: (n) => `${n} ${n === 1 ? "Wurf" : "Würfe"}`,
    streak: (n, side) => `${n}-mal ${side} in Folge`, score: "Richtige Tipps", history: "Letzte Würfe", reset: "Neu starten", sound: "Ton an", soundOff: "Ton aus",
    key: "Leertaste", empty: "Deine Würfe erscheinen hier.", flipping: "In der Luft …",
  },
  it: {
    call: "La tua scelta", noCall: "Nessuna scelta", won: "Indovinato!", lost: "Stavolta no", flips: (n) => `${n} ${n === 1 ? "lancio" : "lanci"}`,
    streak: (n, side) => `${side} ${n} volte di fila`, score: "Scelte indovinate", history: "Ultimi lanci", reset: "Ricomincia", sound: "Audio attivo", soundOff: "Audio disattivato",
    key: "Spazio", empty: "I tuoi lanci appariranno qui.", flipping: "In aria…",
  },
};

const SOUND_PREF_KEY = "rwp:sound-on";

function Face({ side, label }: { side: Side; label: string }) {
  // Embossed brass: the same gradient on both faces, a reeded rim, a ring of
  // lettering, and the emblem — the wheel on one side, a big 1 on the other.
  const id = `cf-${side}`;
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg viewBox="0 0 200 200" className={`cf-face cf-${side}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#fff4c8" />
          <stop offset="0.35" stopColor="#f0cd6a" />
          <stop offset="0.75" stopColor="#c9962f" />
          <stop offset="1" stopColor="#8f6519" />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a6" />
          <stop offset="0.5" stopColor="#b9862a" />
          <stop offset="1" stopColor="#7a5513" />
        </linearGradient>
        <path id={`${id}-top`} d="M 36 100 A 64 64 0 0 1 164 100" />
        <path id={`${id}-bottom`} d="M 29 100 A 71 71 0 0 0 171 100" />
      </defs>
      <circle cx="100" cy="100" r="98" fill={`url(#${id}-r)`} />
      <g stroke="#7a5513" strokeWidth="1.4" opacity="0.55">
        {ticks.map((a) => {
          const r = (a * Math.PI) / 180;
          return <line key={a} x1={100 + Math.cos(r) * 92} y1={100 + Math.sin(r) * 92} x2={100 + Math.cos(r) * 98} y2={100 + Math.sin(r) * 98} />;
        })}
      </g>
      <circle cx="100" cy="100" r="88" fill={`url(#${id}-g)`} />
      <circle cx="100" cy="100" r="80" fill="none" stroke="#a9782a" strokeWidth="1.5" opacity="0.7" />
      <circle cx="100" cy="100" r="79" fill="none" stroke="#fff3c4" strokeWidth="1" opacity="0.6" transform="translate(0.8 0.8)" />
      <text fontFamily="'RWP Bitter', Georgia, serif" fontWeight="800" fontSize="14" letterSpacing="3" fill="#8a5f16">
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">{label}</textPath>
      </text>
      <text fontFamily="'RWP Bitter', Georgia, serif" fontWeight="700" fontSize="8.5" letterSpacing="2.2" fill="#8a5f16" opacity="0.8">
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">★ REALWHEELPICKER ★</textPath>
      </text>
      {side === "heads" ? (
        <g transform="translate(100 100)">
          {/* the wheel, in relief */}
          <circle r="34" fill="none" stroke="#8a5f16" strokeWidth="5" />
          <circle r="34" fill="none" stroke="#fff0b8" strokeWidth="1.4" opacity="0.7" transform="translate(-1 -1)" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={Math.cos(a) * 9} y1={Math.sin(a) * 9} x2={Math.cos(a) * 31} y2={Math.sin(a) * 31} stroke="#8a5f16" strokeWidth="3.2" strokeLinecap="round" />;
          })}
          <circle r="9" fill="#d4a443" stroke="#8a5f16" strokeWidth="3" />
          <path d="M 40 -6 L 52 0 L 40 6 Z" fill="#8a5f16" />
        </g>
      ) : (
        <g transform="translate(100 100)">
          <text y="21" textAnchor="middle" fontFamily="'RWP Bitter', Georgia, serif" fontWeight="800" fontSize="66" fill="#8a5f16">1</text>
          <text y="19" x="-1.2" textAnchor="middle" fontFamily="'RWP Bitter', Georgia, serif" fontWeight="800" fontSize="66" fill="#fff0b8" opacity="0.45">1</text>
          <path d="M -46 22 C -40 4 -42 -14 -30 -28 M -50 6 l 7 -2 M -48 -6 l 7 -1 M -42 -17 l 6 0" stroke="#8a5f16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M 46 22 C 40 4 42 -14 30 -28 M 50 6 l -7 -2 M 48 -6 l -7 -1 M 42 -17 l -6 0" stroke="#8a5f16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* a soft sheen across the metal */}
      <ellipse cx="74" cy="62" rx="46" ry="26" fill="#fff9df" opacity="0.28" transform="rotate(-28 74 62)" />
    </svg>
  );
}

const CoinFlipperIsland = ({
  labelHeads = "HEADS",
  labelTails = "TAILS",
  prompt = "Heads or Tails?",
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
          <p className="cf-prompt">{prompt}</p>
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
                  <p className="cf-result-word">{resultTemplate.replace("{result}", nice(result))}</p>
                  {lastCall && (
                    <p className={`cf-verdict ${lastCall === result ? "is-won" : "is-lost"}`}>{lastCall === result ? ui.won : ui.lost}</p>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="ws-launch-mobile">{launch}</div>
          <div className="ws-acts-mobile">{actionBar}</div>
        </section>

        <aside className="ws-panel">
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
