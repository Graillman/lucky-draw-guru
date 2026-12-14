import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import ParticipantInput, { type ParticipantEntry } from "@/components/ParticipantInput";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { useToolKeys } from "@/hooks/useToolKeys";
import { cryptoRandomInts } from "@/lib/cryptoRandom";
import { createAudio } from "@/lib/wheel/core";
import { hapticWin } from "@/lib/haptics";
import { DEFAULT_COLORS, sliceColor } from "@/components/SpinningWheel";
import WorkBoard, { BoardNote, type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { shareWords } from "@/i18n/share";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, type BoardLine } from "@/lib/boardResults";

// Spin the bottle, as at a real table: a round wooden table seen from above,
// a place card for each player around its edge, a green glass bottle in the
// middle. It spins, slows down, points at someone; then truth or dare.
// The player is drawn with crypto.getRandomValues before the bottle moves.
// On a computer the last spins are the board's, left of the table (WorkBoard:
// how it works, then each player chosen, with the colour of their seat and
// the time); the panel keeps the players. A phone keeps both in the panel.

const DEFAULTS = ["Alice", "Emma", "Louis", "Hugo", "Sophie", "Lucas"];
const MAX_PLAYERS = 20;
const SOUND_PREF_KEY = "rwp:sound-on";
/** One spin: its number since the page opened (or the list was cleared), who, the seat's colour, when. */
interface Turn { n: number; name: string; color: string; at: number }

/** An unbiased random integer in [0, k), from crypto.getRandomValues. */
const rand = (k: number) => cryptoRandomInts(1, k)[0];

// The place cards get smaller as the table fills up, so that up to 20 fit
// around it without covering one another; a long name ends with an ellipsis
// (the stylesheet's .stb-seat already clips). Up to 8 players: the
// stylesheet's own size.
function seatFit(n: number): CSSProperties | undefined {
  if (n <= 8) return undefined;
  // Room between two neighbours, as a share of the table's width (the seats
  // sit on a circle of 41 % radius): the card stays a little narrower.
  const room = 82 * Math.sin(Math.PI / n);
  const step = n <= 10 ? 0 : n <= 12 ? 1 : n <= 16 ? 2 : 3;
  return {
    maxWidth: `${Math.min(30, room * 0.9).toFixed(1)}%`,
    fontSize: ["clamp(0.72rem, 0.55rem + 0.5vw, 0.95rem)", "clamp(0.66rem, 0.5rem + 0.45vw, 0.88rem)", "clamp(0.6rem, 0.46rem + 0.4vw, 0.8rem)", "clamp(0.56rem, 0.42rem + 0.35vw, 0.74rem)"][step],
    padding: ["0.3rem 0.5rem", "0.26rem 0.42rem", "0.22rem 0.34rem", "0.18rem 0.28rem"][step],
    borderTopWidth: step < 2 ? 4 : 3,
    borderRadius: step < 2 ? 9 : 7,
  };
}

/** The names of a list, trimmed, without blanks or repeats, at most 20. */
function cleanPlayers(list: ParticipantEntry[]): ParticipantEntry[] {
  const seen = new Set<string>();
  const out: ParticipantEntry[] = [];
  for (const p of list) {
    const pseudo = String(p?.pseudo ?? "").trim();
    if (!pseudo || seen.has(pseudo)) continue;
    seen.add(pseudo);
    out.push({ pseudo, weight: 1 });
    if (out.length === MAX_PLAYERS) break;
  }
  return out;
}

const UI: Record<string, {
  players: string; chosen: string; truth: string; dare: string; truthOrDare: string; again: string; history: string; empty: string;
  min: string; sound: string; soundOff: string; key: string; spin: string; spinning: string; newCard: string;
  truths: string[]; dares: string[];
}> = {
  en: {
    players: "Players", chosen: "The bottle points at", truth: "Truth", dare: "Dare", truthOrDare: "Truth or dare?", again: "Spin again",
    history: "Last spins", empty: "Who the bottle chose will show here.", min: "Add at least 2 players", sound: "Sound on", soundOff: "Sound off",
    key: "Space", spin: "Spin the bottle", spinning: "Spinning…", newCard: "Another one",
    truths: [
      "What is the funniest thing that happened to you this year?", "Who in this room would you call in an emergency?", "What is your most useless talent?",
      "What was your worst haircut?", "What song do you secretly love?", "What did you dream of doing for a living as a kid?",
      "Which teacher or boss did you admire the most?", "What is a food you could eat every day?", "What would you do with a free day tomorrow?",
      "What is the best gift you ever received?", "What is a small thing that always makes you happy?", "Which film can you watch again and again?",
    ],
    dares: [
      "Talk like a pirate until your next turn.", "Do your best impression of someone at the table.", "Sing the chorus of the last song you listened to.",
      "Walk around the table like a model on a catwalk.", "Do ten squats right now.", "Speak only in questions until your next turn.",
      "Invent a dance move and teach it to everyone.", "Tell a joke; if nobody laughs, tell another one.", "Balance a spoon on your nose for ten seconds.",
      "Swap seats with the player on your left.", "Describe your day as a sports commentator.", "Make the whole table laugh in thirty seconds.",
    ],
  },
  fr: {
    players: "Joueurs", chosen: "La bouteille désigne", truth: "Vérité", dare: "Action", truthOrDare: "Action ou vérité ?", again: "Relancer la bouteille",
    history: "Derniers tours", empty: "Les joueurs désignés s'afficheront ici.", min: "Ajoutez au moins 2 joueurs", sound: "Son activé", soundOff: "Son coupé",
    key: "Espace", spin: "Tourner la bouteille", spinning: "Elle tourne…", newCard: "Une autre",
    truths: [
      "Quel est le truc le plus drôle qui t'est arrivé cette année ?", "Qui ici appellerais-tu en cas d'urgence ?", "Quel est ton talent le plus inutile ?",
      "Quelle a été ta pire coupe de cheveux ?", "Quelle chanson adores-tu en secret ?", "Quel métier rêvais-tu de faire enfant ?",
      "Quel prof ou quel chef as-tu le plus admiré ?", "Quel plat pourrais-tu manger tous les jours ?", "Que ferais-tu d'une journée libre demain ?",
      "Quel est le plus beau cadeau que tu aies reçu ?", "Quelle petite chose te rend toujours de bonne humeur ?", "Quel film peux-tu revoir sans te lasser ?",
    ],
    dares: [
      "Parle comme un pirate jusqu'à ton prochain tour.", "Imite quelqu'un autour de la table.", "Chante le refrain de la dernière chanson que tu as écoutée.",
      "Fais le tour de la table comme un mannequin sur un podium.", "Fais dix squats tout de suite.", "Ne parle qu'en posant des questions jusqu'à ton prochain tour.",
      "Invente un pas de danse et apprends-le à tout le monde.", "Raconte une blague ; si personne ne rit, une autre.", "Garde une cuillère en équilibre sur ton nez dix secondes.",
      "Échange ta place avec le joueur à ta gauche.", "Commente ta journée comme un match de foot.", "Fais rire toute la table en trente secondes.",
    ],
  },
};

function Bottle() {
  // Seen from above, neck up: green glass, a cream label, a crown cap.
  return (
    <svg viewBox="0 0 60 200" className="stb-bottle-svg" aria-hidden="true">
      <defs>
        <linearGradient id="stb-glass" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0a3f27" />
          <stop offset="0.3" stopColor="#1f8a5a" />
          <stop offset="0.5" stopColor="#3cb07a" />
          <stop offset="0.72" stopColor="#167048" />
          <stop offset="1" stopColor="#07311e" />
        </linearGradient>
      </defs>
      <path d="M24 46 C24 62 8 68 8 90 L8 182 Q8 196 22 196 L38 196 Q52 196 52 182 L52 90 C52 68 36 62 36 46 Z" fill="url(#stb-glass)" />
      <rect x="24" y="10" width="12" height="40" rx="4" fill="url(#stb-glass)" />
      <rect x="21.5" y="3" width="17" height="10" rx="3" fill="#b8861b" />
      <rect x="21.5" y="3" width="17" height="3" rx="1.5" fill="#f0d48a" opacity="0.8" />
      <rect x="8" y="112" width="44" height="42" fill="#fbf3de" />
      <rect x="8" y="112" width="44" height="6" fill="#e0452f" />
      <rect x="8" y="148" width="44" height="6" fill="#e0452f" />
      <circle cx="30" cy="133" r="7" fill="none" stroke="#24212b" strokeWidth="2" />
      <rect x="14" y="60" width="4.5" height="120" rx="2.2" fill="#ffffff" opacity="0.32" />
      <rect x="27" y="14" width="2.4" height="30" rx="1.2" fill="#ffffff" opacity="0.35" />
    </svg>
  );
}

function SpinTheBottleInner({ lang }: { lang: string }) {
  const { t } = useLanguage();
  const ui = UI[lang] ?? UI.en;
  const act = actWords(lang);
  const [players, setPlayers] = useState<ParticipantEntry[]>(DEFAULTS.map((pseudo) => ({ pseudo, weight: 1 })));
  const [spinning, setSpinning] = useState(false);
  // The player the bottle points at: the seat and the name, taken when the
  // bottle starts (the list is locked while it turns).
  const [chosen, setChosen] = useState<{ index: number; name: string } | null>(null);
  const [card, setCard] = useState<{ kind: "truth" | "dare"; text: string } | null>(null);
  const [history, setHistory] = useState<Turn[]>([]);
  const turnCount = useRef(0);
  const [soundOn, setSoundOn] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const bottleRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const spinningRef = useRef(false);
  spinningRef.current = spinning;
  const pendingImport = useRef<ParticipantEntry[] | null>(null);
  const soundRef = useRef(true);
  soundRef.current = soundOn;
  const audio = useMemo(() => (typeof window === "undefined" ? null : createAudio(() => soundRef.current)), []);
  const names = players.map((p) => p.pseudo).slice(0, MAX_PLAYERS);
  const n = names.length;

  // A new list (typed, pasted, shuffled, sorted, imported): the seats move,
  // so the bottle no longer points at the chosen player; the result goes.
  const playersRef = useRef(players);
  playersRef.current = players;
  const changePlayers = useCallback((list: ParticipantEntry[]) => {
    const next = list.slice(0, MAX_PLAYERS);
    const prev = playersRef.current;
    const same = prev.length === next.length && prev.every((p, i) => p.pseudo === next[i].pseudo);
    playersRef.current = next;
    setPlayers(next);
    if (!same) {
      setChosen(null);
      setCard(null);
    }
  }, []);

  // The header's "Import CSV/TXT" fills the players (after the spin, if the
  // bottle is turning).
  useHeaderImport((list) => {
    const clean = cleanPlayers(list);
    if (clean.length === 0) return;
    if (spinningRef.current) pendingImport.current = clean;
    else changePlayers(clean);
  });
  useEffect(() => {
    if (spinning || !pendingImport.current) return;
    const list = pendingImport.current;
    pendingImport.current = null;
    changePlayers(list);
  }, [spinning, changePlayers]);

  useEffect(() => {
    try { const v = localStorage.getItem(SOUND_PREF_KEY); if (v !== null) setSoundOn(v === "1"); } catch { /* private mode */ }
  }, []);

  // The card under the table is brought into view once it shows (a laptop
  // screen can leave it just below the fold).
  const resultRef = useRef<HTMLDivElement>(null);
  const reveal = useCallback(() => {
    window.setTimeout(() => {
      const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      resultRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }, 60);
  }, []);

  const spin = useCallback(() => {
    if (spinning || n < 2) return;
    const pick = rand(n);
    const name = names[pick];
    setSpinning(true);
    setChosen(null);
    setCard(null);
    audio?.ensure();
    if (audio?.audible()) audio.noise({ f: 900, f1: 300, q: 0.7, type: "bandpass", peak: 0.1, dur: 1.2 });
    // seat i sits at angle -90° + i·360/n (the first at the top); the neck points up at 0°
    const seat = (pick * 360) / n;
    const from = angleRef.current;
    const turns = 4 + rand(3);
    const to = Math.ceil(from / 360) * 360 + turns * 360 + seat;
    angleRef.current = to;
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 250 : 4200;
    const el = bottleRef.current;
    if (el && typeof el.animate === "function") {
      const a = el.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: dur, easing: "cubic-bezier(.12,.62,.1,1)", fill: "forwards" });
      a.onfinish = () => { try { a.commitStyles(); } catch { /* */ } a.cancel(); };
    } else if (el) {
      el.style.transform = `rotate(${to}deg)`;
    }
    window.setTimeout(() => {
      setSpinning(false);
      setChosen({ index: pick, name });
      const turn: Turn = { n: ++turnCount.current, name, color: sliceColor(DEFAULT_COLORS, pick, n), at: Date.now() };
      setHistory((h) => [turn, ...h].slice(0, 12));
      hapticWin();
      reveal();
      if (audio?.audible()) {
        audio.tone({ type: "triangle", f: 1320, f1: 1250, peak: 0.12, dur: 0.35 });
        audio.tone({ type: "sine", f: 1980, f1: 1900, peak: 0.06, dur: 0.3, when: 0.06 });
      }
    }, dur);
  }, [spinning, n, names, audio, reveal]);

  // Space or Enter spins while the visitor is on the tool (pointer over it,
  // nothing focused); elsewhere the keys keep their job (scroll, FAQ, links).
  useToolKeys(rootRef, spin);

  const draw = (kind: "truth" | "dare") => {
    const list = kind === "truth" ? ui.truths : ui.dares;
    let text = list[rand(list.length)];
    if (card && card.kind === kind && list.length > 1) while (text === card.text) text = list[rand(list.length)];
    setCard({ kind, text });
    reveal();
  };

  const toggleSound = () => setSoundOn((v) => {
    try { localStorage.setItem(SOUND_PREF_KEY, v ? "0" : "1"); } catch { /* */ }
    return !v;
  });

  const fit = seatFit(n);
  const clearHistory = () => { setHistory([]); turnCount.current = 0; };

  const launch = (
    <button type="button" className="btn-launch" onClick={spin} disabled={spinning || n < 2}>
      {spinning ? ui.spinning : ui.spin}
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
        <button type="button" className="ws-act" data-act="reset" onClick={clearHistory}>
          <RotateCcw aria-hidden="true" />
          <span>{t.bottleClearHistory}</span>
        </button>
      )}
      <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
    </ActBar>
    </>
  );

  // ── The board (a computer): how it works, then the players chosen, newest first ──
  const bw = boardWords(lang);
  const kw = boardKindWords("bottle", lang);
  const boardLoc = boardLocale(lang);
  const sw = shareWords(lang);
  const [resultsCopied, copyResults] = useBoardCopy();
  const boardRows: BoardRow[] = history.map((h) => ({ key: h.n, n: h.n, label: h.name, color: h.color, at: h.at, time: boardTime(h.at, boardLoc) }));
  const boardLines: BoardLine[] = history.map((h) => ({ n: h.n, cells: [h.name] }));

  return (
    <div className="ws-bleed">
      <div className="ws is-fit has-board work-ws" ref={rootRef}>
        <section className="ws-stage stb-stage">
          <div className="stb-table">
            {names.map((name, i) => {
              const a = ((i * 360) / n - 90) * (Math.PI / 180);
              const style = {
                ...fit,
                left: `${50 + Math.cos(a) * 41}%`,
                top: `${50 + Math.sin(a) * 41}%`,
                "--seat": sliceColor(DEFAULT_COLORS, i, n),
              } as CSSProperties;
              const isChosen = chosen !== null && chosen.index === i && chosen.name === name;
              return (
                <span key={`${name}-${i}`} className={`stb-seat ${isChosen ? "is-chosen" : ""} ${chosen !== null && !isChosen ? "is-dim" : ""}`} style={style} title={name}>
                  {name}
                </span>
              );
            })}
            <button type="button" className="stb-bottle" onClick={spin} disabled={spinning || n < 2} aria-label={ui.spin}>
              <div ref={bottleRef} className="stb-bottle-body" style={{ transform: `rotate(${angleRef.current}deg)` }}>
                <Bottle />
              </div>
            </button>
            {/* The result lies in the middle of the table: the players around stay in view. */}
            <div ref={resultRef} className="stb-result" aria-live="polite">
              {chosen !== null && !spinning && (
                <div className="stb-card">
                  <p className="stb-card-kicker">{ui.chosen}</p>
                  <p className="stb-card-name">{chosen.name}</p>
                  {card ? (
                    <div className={`stb-prompt is-${card.kind}`}>
                      <span className="stb-prompt-kind">{card.kind === "truth" ? ui.truth : ui.dare}</span>
                      <p>{card.text}</p>
                      <button type="button" className="stb-link" onClick={() => draw(card.kind)}>{ui.newCard}</button>
                    </div>
                  ) : (
                    <div className="stb-choice">
                      <span>{ui.truthOrDare}</span>
                      <button type="button" className="stb-truth" onClick={() => draw("truth")}>{ui.truth}</button>
                      <button type="button" className="stb-dare" onClick={() => draw("dare")}>{ui.dare}</button>
                    </div>
                  )}
                </div>
              )}
              {n < 2 && <p className="text-sm text-muted-foreground">{ui.min}</p>}
            </div>
          </div>

          <div className="ws-launch-mobile">{launch}</div>
          <div className="ws-acts-mobile">{actionBar}</div>
        </section>

        <aside className="ws-panel">
          <div className="ws-panel-head" role="presentation">
            <span className="panel-tab is-active">{ui.players}<span className="panel-tab-count">{n}</span></span>
          </div>
          <div className="ws-panel-body">
            <ParticipantInput fill mode="simple" participants={players} onParticipantsChange={changePlayers} disabled={spinning} />
            {/* (a computer lists them on the board) */}
            <div className="is-board-twin">
              <p className="cf-label">{ui.history}</p>
              {history.length === 0 ? (
                <p className="text-xs text-muted-foreground">{ui.empty}</p>
              ) : (
                <ol className="stb-history">
                  {history.map((h) => <li key={h.n}>{h.name}</li>)}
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
          id="board-bottle"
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
          onClear={clearHistory}
          busy={spinning}
          foot={kw.trust ? <BoardNote>{kw.trust}</BoardNote> : undefined}
        />
      </div>
    </div>
  );
}

export default function SpinTheBottleIsland({ lang }: { lang?: string }) {
  return (
    <LanguageProvider initial={lang}>
      <SpinTheBottleInner lang={lang ?? "en"} />
    </LanguageProvider>
  );
}
