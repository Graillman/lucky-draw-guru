/* YesNoWheelIsland.tsx — the yes or no wheel
 * (/yes-no-wheel, /roue-oui-ou-non, /ruleta-si-o-no, /roleta-sim-ou-nao,
 * /ja-oder-nein, /ruota-si-o-no).
 *
 * A question (optional), an even wheel, one very large answer, a tally.
 *
 *  - The draw is made by lib/yesNoDraw.ts (drawSpin), never by the wheel: one
 *    slice is drawn among all, each with the same chance, and the wheel is
 *    told which slice to stop on. Half of the slices say YES and half say NO;
 *    with "maybe", each answer has a third. Custom odds live on the
 *    percentage wheel.
 *  - One tap on the wheel, the launch button, Space, or Enter in the question
 *    box spins. The answer comes on a card laid on the wheel, with "Spin
 *    again" under it (on a phone, where the launch button was).
 *  - The gut check, on the answer card: three quiet choices (relieved,
 *    disappointed, not sure), then ONE modest line. A random answer helps
 *    people notice what they already lean toward (Jaffé, Reutner & Greifeneder,
 *    2019); the line says a reaction CAN be a clue, never that the wheel knows.
 *  - The verdict card ("Image", on the answer card and among the tiles once
 *    the wheel has answered): the answer as an image, made in the browser only
 *    when the visitor asks (lib/yesNoCard.ts, in the house style of the
 *    winner's card): the wheel as it stopped, the question when one was
 *    asked, the answer in very large type in its colour, the score of a best
 *    of three, the date and the site. A phone shares it, a computer saves it
 *    (components/ShareImageButton.tsx); nothing is uploaded.
 *  - Best of 3, a switch under "More options", never on by default and not
 *    kept from one visit to the next: up to three spins of the yes/no wheel
 *    in a row, the first answer to come up twice wins. The score stands under
 *    the wheel (.ws-under) and on the answer card; the tally counts the
 *    verdict once.
 *  - The panel: the question, the options, the tally with "Reset" (undone
 *    from a toast for a few seconds), then the launch button and the tiles.
 *  - The board, left of the wheel on a computer (components/WorkBoard.tsx):
 *    how it works, then each answer of the visit, newest first, with its
 *    question and its time (a best of three is one line, with its score).
 *    There, the list of past questions and the line of trust are the
 *    board's; the panel keeps the question, the options and the tally.
 *  - Nothing is sent anywhere: the question stays in the page's memory. Kept
 *    on the device: the "maybe" switch (rwp:yesno:ui) and the sound choice.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ChevronDown, Image as ImageIcon, Lock, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { ImageOffer, useCardImage, type ShareImageInput } from "@/components/ShareImageButton";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { useToolKeys } from "@/hooks/useToolKeys";
import { useWheelSound } from "@/hooks/useWheelSound";
import { SLICES, drawSpin, seriesWinner, type Answer, type Mode } from "@/lib/yesNoDraw";
import { sentenceCase, wordEm, yesNoWords, type Feel, type YesNoWords } from "@/i18n/yesNoWords";
import "@/styles/yesno.css";
import WorkBoard, { type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { shareWords } from "@/i18n/share";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, type BoardLine } from "@/lib/boardResults";
import { drawVerdictCard, verdictGlyphs, type VerdictCard } from "@/lib/yesNoCard";
import type { CardWheel } from "@/lib/shareCard";
import { COPY_FAIL, stampFacts } from "@/i18n/ticketWords";

// Slice colours: the paints of the main wheel (jade, vermilion, marigold).
const PAINT: Record<Answer, string> = { yes: "#178f66", no: "#e0452f", maybe: "#f4b72f" };
/** The answer card's paint and its ink (styles/yesno.css: --ynw-yes, --ynw-no, --ynw-maybe, --on-c): the verdict card's too. */
const CARD_PAINT: Record<Answer, [string, string]> = { yes: ["#14805b", "#ffffff"], no: ["#cc3b27", "#ffffff"], maybe: ["#f4b72f", "#1d1b22"] };
const ANSWERS: readonly Answer[] = ["yes", "no", "maybe"];
type Tally = Record<Answer, number>;
const ZERO: Tally = { yes: 0, no: 0, maybe: 0 };
/** One answer given by the wheel, and what the visitor said they felt. */
interface Round {
  id: number;
  question: string;
  answer: Answer;
  feel?: Feel;
  at: number;
  /** The spins of a best of three. */
  series?: Answer[];
  /** The wheel as it stopped (the last spin of a best of three): drawn on the verdict card. */
  wheel?: CardWheel;
}
const FEELS: readonly Feel[] = ["relieved", "disappointed", "unsure"];

const UI_KEY = "rwp:yesno:ui";
const SOUND_KEY = "rwp:sound-on";
/** Seconds of a spin: long enough for the suspense, short enough for a yes or no. */
const SPIN_SECONDS = 4.5;
/** A best of three: shorter spins, and a breath between two of them to read the score. */
const SERIES_SPIN_SECONDS = 3;
const SERIES_PAUSE_MS = 900;
const count = (spins: readonly Answer[], a: Answer) => spins.filter((s) => s === a).length;
/** How long "Undo" stays after a reset (NN/g: undo beats a confirm window). */
const UNDO_MS = 7000;
/** Questions listed under the tally. */
const PAST_SHOWN = 6;

/** The words the image action says: "Copied", "Couldn't copy", "Share" (to share again). */
interface ImageSay { copied: string; copyFailed: string; share: string }

/** The answer, on the wheel: the word in very large type, then "Spin again"
 *  and "Image". Escape, the cross or a click outside the card closes it. */
// "With the question": the question can be personal, so whoever shares the
// picture decides whether it is printed on it (on by default: it is what makes
// the picture worth sharing).
const WITH_QUESTION: Record<string, string> = {
  fr: "Avec la question", en: "Include the question", es: "Con la pregunta",
  pt: "Com a pergunta", de: "Mit der Frage", it: "Con la domanda",
};

function AnswerCard({ round, w, lang, say, image, withQuestion, onWithQuestion, onAgain, onFeel, onClose }: {
  round: Round;
  /** Whether the picture prints the question (only offered when one was typed). */
  withQuestion: boolean;
  onWithQuestion: (on: boolean) => void;
  w: YesNoWords;
  lang: string;
  say: ImageSay;
  /** The verdict card of this answer, built when "Image" is pressed. */
  image: () => ShareImageInput<VerdictCard>;
  onAgain: () => void;
  onFeel: (feel: Feel | undefined) => void;
  /** `hadFocus`: the card had the focus, which must go somewhere visible. */
  onClose: (hadFocus: boolean) => void;
}) {
  const picture = useCardImage({ lang, build: image, draw: drawVerdictCard, copied: say.copied, copyFailed: say.copyFailed });
  const cardRef = useRef<HTMLDivElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const word = w.words[round.answer];
  const feelRef = useRef<HTMLDivElement>(null);
  const feel = round.feel;

  // A choice takes the three buttons away, "Change" brings them back: the
  // focus follows to the control that took their place.
  const feltOnce = useRef(false);
  useEffect(() => {
    if (!feltOnce.current) { feltOnce.current = feel !== undefined; return; }
    feelRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [feel]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    // The button takes the focus, so Space or Enter spins again, unless the
    // visitor is typing (the next question): the focus stays in the field.
    const active = document.activeElement as HTMLElement | null;
    const typing = !!active && (active.matches("input, textarea, select") || active.isContentEditable);
    if (!typing) againRef.current?.focus({ preventScroll: true });
    // On a short screen the answer can land outside the window: bring it into view.
    const r = card.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) {
      const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }

    // (a window open above the page takes Escape and its own clicks)
    const windowOpen = () => !!document.querySelector("dialog[open]");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || windowOpen()) return;
      closeRef.current(card.contains(document.activeElement));
    };
    // A click anywhere outside the card closes it (the wheel around it, the
    // panel, the page). The launch button closes it and spins.
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("dialog")) return;
      // (the verdict card being saved: the link that downloads it is clicked outside the card)
      if (e.target instanceof Element && e.target.closest("a[download]")) return;
      if (e.target instanceof Node && !card.contains(e.target)) closeRef.current(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <div className="ws-result ynw-veil" style={{ "--win": PAINT[round.answer] } as CSSProperties}>
      <div className="ynw-card" data-answer={round.answer} ref={cardRef} role="group" aria-label={w.answer}>
        <button type="button" className="ynw-x" onClick={() => onClose(true)} aria-label={w.close} title={w.close}>
          <X aria-hidden="true" />
        </button>
        <div className="ynw-card-top">
          {round.question && <p className="ynw-card-q">{round.question}</p>}
          <p className="ynw-word" style={{ "--ynw-em": wordEm(word) } as CSSProperties}>{word}</p>
          {round.series && (
            <p className="ynw-card-score">
              {count(round.series, round.answer)}&nbsp;–&nbsp;{round.series.length - count(round.series, round.answer)} · {w.bestOf3}
            </p>
          )}
        </div>
        <div className="ynw-card-foot">
          <div className="ynw-feel" ref={feelRef}>
            {feel === undefined ? (
              <>
                <p className="ynw-feel-ask" id="yn-feel-ask">{w.feelAsk}</p>
                <div className="ynw-feel-chips" role="group" aria-labelledby="yn-feel-ask">
                  {FEELS.map((f) => (
                    <button key={f} type="button" data-feel={f} onClick={() => onFeel(f)}>{w.feel[f]}</button>
                  ))}
                </div>
              </>
            ) : (
              <p className="ynw-feel-line" role="status" data-feel={feel}>
                {w.feelLine[feel]}
                <button type="button" onClick={() => onFeel(undefined)}>{w.feelChange}</button>
              </p>
            )}
          </div>
          <div className="ynw-card-acts">
            <button ref={againRef} type="button" className="win-again" onClick={onAgain}>{w.again}</button>
            <button type="button" className="ynw-img" onClick={picture.run} aria-busy={picture.status === "busy" || undefined}>
              <ImageIcon aria-hidden="true" />
              {picture.words.image}
            </button>
          </div>
          {round.question && (
            <label className="ynw-img-q">
              <input type="checkbox" checked={withQuestion} onChange={(e) => onWithQuestion(e.target.checked)} />
              <span>{WITH_QUESTION[lang] ?? WITH_QUESTION.en}</span>
            </label>
          )}
          <ImageOffer image={picture} copied={say.copied} copyFailed={say.copyFailed} share={say.share} themed />
        </div>
      </div>
    </div>
  );
}

const YesNoWheelInner = () => {
  const { language } = useLanguage();
  const w = yesNoWords(language);
  const act = actWords(language);
  const { playTick, playWin } = useWheelSound();

  const [maybe, setMaybe] = useState(false);
  const [withQuestion, setWithQuestion] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);
  /** Best of three: chosen for this visit only, played with yes and no. */
  const [bestOf3, setBestOf3] = useState(false);
  /** The spins of the best of three under the wheel, and whether it is still being played. */
  const [series, setSeries] = useState<Answer[]>([]);
  const [inSeries, setInSeries] = useState(false);
  const mode: Mode = maybe && !bestOf3 ? "ynm" : "yn";
  const [question, setQuestion] = useState("");
  const [spinning, setSpinning] = useState(false);
  /** The slice drawn for the spin in progress: the wheel stops on it. */
  const [landOn, setLandOn] = useState<number | undefined>(undefined);
  /** The answer on screen. */
  const [round, setRound] = useState<Round | null>(null);
  const [tally, setTally] = useState<Tally>(ZERO);
  const [past, setPast] = useState<Round[]>([]);
  const [undo, setUndo] = useState<{ tally: Tally; past: Round[]; base: number } | null>(null);
  /** The board numbers the answers from the last reset: the id of the last answer before it. */
  const [base, setBase] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const deskLaunchRef = useRef<HTMLButtonElement>(null);
  const mobileLaunchRef = useRef<HTMLButtonElement>(null);
  const refocusLaunch = useRef(false);
  const spinningRef = useRef(false);
  const pending = useRef<{ answer: Answer; question: string } | null>(null);
  /** The best of three being played (null: a single spin). */
  const seriesRef = useRef<Answer[] | null>(null);
  const nextSpin = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(nextSpin.current), []);
  const lastId = useRef(0);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  // The visitor's choices, kept on the device.
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const ui = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}") ?? {};
      if (ui.maybe === true) setMaybe(true);
      if (ui.more === true) setMoreOpen(true);
      const s = localStorage.getItem(SOUND_KEY);
      if (s !== null) setSoundOn(s === "1");
    } catch { /* private mode, or not ours */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(UI_KEY, JSON.stringify({ maybe, more: moreOpen })); } catch { /* private mode */ }
  }, [maybe, moreOpen]);

  const slices = SLICES[mode];
  const participants = useMemo(() => slices.map((a) => ({ pseudo: w.words[a], weight: 1 })), [slices, w]);
  const colors = useMemo(() => slices.map((a) => PAINT[a]), [slices]);

  // One turn of the wheel. The answer is drawn here, before the wheel turns:
  // the wheel only shows it.
  const turn = useCallback((asked: string) => {
    const drawn = drawSpin(mode);
    pending.current = { answer: drawn.answer, question: asked };
    setLandOn(drawn.slice);
    setSpinning(true);
  }, [mode]);

  const spin = useCallback(() => {
    // (true from the first spin of a best of three to its verdict)
    if (spinningRef.current) return;
    spinningRef.current = true;
    seriesRef.current = bestOf3 ? [] : null;
    if (bestOf3) { setSeries([]); setInSeries(true); }
    setUndo(null);
    setRound(null);
    turn(question.trim());
  }, [bestOf3, question, turn]);

  const handleComplete = useCallback((shown: string[], _color?: string, stop?: CardWheel) => {
    setSpinning(false);
    const drawn = pending.current;
    pending.current = null;
    // The card says the word under the pointer, which is the slice drawn.
    let answer = ANSWERS.find((a) => w.words[a] === shown[0]) ?? drawn?.answer;
    let spins: Answer[] | undefined;
    if (answer && seriesRef.current) {
      // Best of three: the score moves, then either the next spin or the verdict.
      spins = [...seriesRef.current, answer];
      seriesRef.current = spins;
      setSeries(spins);
      const winner = seriesWinner(spins);
      if (!winner) {
        const asked = drawn?.question ?? "";
        nextSpin.current = window.setTimeout(() => turn(asked), SERIES_PAUSE_MS);
        return;
      }
      answer = winner;
    }
    spinningRef.current = false;
    seriesRef.current = null;
    setInSeries(false);
    if (!answer) return;
    const next: Round = { id: ++lastId.current, question: drawn?.question ?? "", answer, at: Date.now(), series: spins, wheel: stop };
    setRound(next);
    setTally((t) => ({ ...t, [answer]: t[answer] + 1 }));
    setPast((list) => [next, ...list].slice(0, 30));
    if (soundRef.current) playWin("chime");
  }, [w, playWin, turn]);

  const toggleBestOf3 = (on: boolean) => {
    if (spinningRef.current) return;
    setBestOf3(on);
    setSeries([]);
    setRound(null);
  };

  const toggleMaybe = (on: boolean) => {
    if (spinningRef.current) return;
    setMaybe(on);
    setRound(null);
  };

  const toggleSound = () => setSoundOn((v) => {
    try { localStorage.setItem(SOUND_KEY, v ? "0" : "1"); } catch { /* private mode */ }
    return !v;
  });

  // Reset acts at once; "Undo" stays for a few seconds.
  const reset = () => {
    setUndo({ tally, past, base });
    setTally(ZERO);
    setPast([]);
    setBase(lastId.current);
    setRound(null);
  };
  const undoReset = () => {
    if (!undo) return;
    setTally(undo.tally);
    setPast(undo.past);
    setBase(undo.base);
    setUndo(null);
  };
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [undo]);

  // Space or Enter spins while the visitor is on the tool (pointer over it,
  // nothing focused); elsewhere the keys keep their job (scroll, FAQ, links).
  useToolKeys(rootRef, spin);

  // The reaction is kept with the answer it was about (card and list).
  const setFeel = useCallback((id: number, feel: Feel | undefined) => {
    setRound((r) => (r && r.id === id ? { ...r, feel } : r));
    setPast((list) => list.map((r) => (r.id === id ? { ...r, feel } : r)));
  }, []);

  const closeAnswer = useCallback((hadFocus: boolean) => {
    refocusLaunch.current = hadFocus;
    setRound(null);
  }, []);

  // The card closed while it had the focus: the focus goes to the launch
  // button that is on screen (side panel, or under the wheel on phones).
  useEffect(() => {
    if (round || !refocusLaunch.current) return;
    refocusLaunch.current = false;
    const button = [deskLaunchRef.current, mobileLaunchRef.current].find((b) => b && b.getClientRects().length > 0);
    button?.focus({ preventScroll: true });
  }, [round]);

  const total = tally.yes + tally.no + tally.maybe;
  const counted: Answer[] = maybe || tally.maybe > 0 ? ["yes", "no", "maybe"] : ["yes", "no"];
  const asked = past.filter((r) => r.question).slice(0, PAST_SHOWN);
  const busy = spinning || inSeries;
  const showAnswer = round !== null && !busy;
  const scoreYes = count(series, "yes");
  const scoreNo = count(series, "no");
  const [keyBefore, keyAfter] = w.keyHint.split("{k}");

  // ── The board (a computer): the answers of this visit, newest first ──
  const bw = boardWords(language);
  const kw = boardKindWords("yesno", language);
  const boardLoc = boardLocale(language);
  const sw = shareWords(language);
  const [resultsCopied, copyResults] = useBoardCopy();
  const scoreOf = (r: Round) => (r.series ? `${count(r.series, r.answer)}–${r.series.length - count(r.series, r.answer)}` : "");
  const boardRows: BoardRow[] = past.map((r) => ({
    key: r.id,
    n: r.id - base,
    label: sentenceCase(w.words[r.answer]),
    note: r.series ? `${scoreOf(r)} · ${w.bestOf3}` : undefined,
    sub: [r.question, r.feel ? w.feel[r.feel] : ""].filter(Boolean).join(" · ") || undefined,
    color: PAINT[r.answer],
    at: r.at,
    time: boardTime(r.at, boardLoc),
  }));
  const boardLines: BoardLine[] = past.map((r) => ({
    n: r.id - base,
    cells: [sentenceCase(w.words[r.answer]) + (r.series ? ` (${scoreOf(r)}, ${w.bestOf3})` : ""), r.question],
  }));
  // ── The verdict card: the answer as an image (lib/yesNoCard.ts) ──
  const say: ImageSay = { copied: sw.copied, copyFailed: (COPY_FAIL[language] ?? COPY_FAIL.en).label, share: act.share };
  const verdictOf = (r: Round): ShareImageInput<VerdictCard> => {
    const at = new Date(r.at);
    const word = w.words[r.answer];
    const score = r.series ? `${scoreOf(r)} · ${w.bestOf3}` : undefined;
    const [paint, ink] = CARD_PAINT[r.answer];
    const card: VerdictCard = {
      kind: "verdict", lang: language, banner: w.cardBanner, paint, ink, kicker: w.cardKicker,
      question: (withQuestion && r.question) || undefined, word, score, facts: stampFacts(language, at), site: "realwheelpicker.com", wheel: r.wheel,
    };
    // (sent with the picture: the question, what the wheel said, the score)
    return { card, text: [withQuestion ? r.question : "", `${w.cardKicker} ${word}`, score].filter(Boolean).join("\n"), at, glyphs: verdictGlyphs(card) };
  };
  const last = past[0];
  const lastImage = useCardImage({ lang: language, build: last ? () => verdictOf(last) : null, draw: drawVerdictCard, copied: say.copied, copyFailed: say.copyFailed, resetKey: last?.id });

  const trustLine = (
    <p className="ynw-trust">
      <Lock aria-hidden="true" />
      <span>{w.trust} <a href="#fair">{w.trustLink}</a></span>
    </p>
  );

  const launch = (ref: RefObject<HTMLButtonElement>) => (
    <button ref={ref} type="button" className="btn-launch" onClick={spin} disabled={busy}>
      {inSeries ? w.spinOf.replace("{n}", String(Math.min(3, series.length + 1))) : spinning ? w.spinning : round ? w.again : w.spin}
    </button>
  );

  return (
    <div className="ws-bleed ynw">
      <div className="ws has-board work-ws" ref={rootRef}>
        <section className="ws-stage">
          <SpinningWheel
            participants={participants}
            colors={colors}
            isSpinning={spinning}
            onComplete={handleComplete}
            onSpin={spin}
            onTick={soundOn ? () => playTick() : undefined}
            landOnIndex={landOn}
            spinDuration={inSeries ? SERIES_SPIN_SECONDS : SPIN_SECONDS}
            mode="simple"
            winnersCount={1}
          />
          {/* On phones the answer card lies on the launch button, with its own
              "Spin again" in the same place: one filled button on the screen. */}
          <div className={`ws-launch-mobile${showAnswer ? " is-behind" : ""}`}>
            {launch(mobileLaunchRef)}
          </div>
          {showAnswer && (
            <AnswerCard
              key={round.id}
              round={round}
              w={w}
              lang={language}
              say={say}
              image={() => verdictOf(round)}
              withQuestion={withQuestion}
              onWithQuestion={setWithQuestion}
              onAgain={spin}
              onFeel={(f) => setFeel(round.id, f)}
              onClose={closeAnswer}
            />
          )}
          {/* Best of three: its score, in the band under the wheel (the last child of the stage) */}
          {bestOf3 && (
            <div className="ws-under">
              <p className="ynw-series">
                <b>{w.bestOf3}</b>
                <span className="ynw-series-dots" aria-hidden="true">
                  {[0, 1, 2].map((i) => <i key={i} data-a={series[i]} />)}
                </span>
                {series.length > 0 && (
                  <span className="ynw-series-score">
                    {sentenceCase(w.words.yes)}&nbsp;{scoreYes}&nbsp;–&nbsp;{scoreNo}&nbsp;{sentenceCase(w.words.no)}
                  </span>
                )}
              </p>
            </div>
          )}
        </section>

        <aside className="ws-panel">
          {/* A computer names the question in a head, the twin of the board's (the label stays for screen readers) */}
          <div className="ws-panel-head is-desk-head" aria-hidden="true">
            <span className="panel-tab is-active">{w.question}</span>
            <span className="ws-panel-head-aside">{w.optional}</span>
          </div>
          <div className="ws-panel-body">
            <div className="ynw-ask">
              <label htmlFor="yn-question" className="ynw-ask-label is-head-twin">
                {w.question}
                <small>{w.optional}</small>
              </label>
              <input
                id="yn-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  // Enter in the question box asks it.
                  if (e.key !== "Enter" || e.repeat || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  spin();
                }}
                // A question already answered: typing the next one replaces it.
                onFocus={(e) => { if (question && past[0]?.question === question.trim()) e.currentTarget.select(); }}
                maxLength={120}
                placeholder={w.placeholder}
                autoComplete="off"
                enterKeyHint="go"
              />
            </div>

            <div className="ynw-opts" role="group" aria-label={w.options}>
              <label className="ynw-opt">
                <span>{w.maybe}</span>
                <input
                  type="checkbox"
                  role="switch"
                  className="switch"
                  checked={maybe && !bestOf3}
                  disabled={busy || bestOf3}
                  aria-describedby={maybe && !bestOf3 ? "yn-maybe-note" : undefined}
                  onChange={(e) => toggleMaybe(e.target.checked)}
                />
              </label>
              {maybe && !bestOf3 && <p className="ynw-opt-note" id="yn-maybe-note">{w.maybeNote}</p>}

              {/* Rare options, one click away; the group remembers whether it is open */}
              <button type="button" className="ynw-more" aria-expanded={moreOpen} aria-controls="yn-more" onClick={() => setMoreOpen((o) => !o)}>
                <span>
                  {w.more}
                  {bestOf3 && !moreOpen && <span className="ynw-more-mark" title={w.bestOf3}><span className="sr-only">{w.bestOf3}</span></span>}
                </span>
                <ChevronDown aria-hidden="true" />
              </button>
              {moreOpen && (
                <div id="yn-more" className="ynw-more-body">
                  <label className="ynw-opt">
                    <span>{w.bestOf3}</span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={bestOf3}
                      disabled={busy}
                      aria-describedby="yn-bo3-note"
                      onChange={(e) => toggleBestOf3(e.target.checked)}
                    />
                  </label>
                  <p className="ynw-opt-note" id="yn-bo3-note">{w.bestOf3Note}</p>
                </div>
              )}
            </div>

            {total > 0 && (
              <section className="ynw-tally" aria-labelledby="yn-tally">
                <div className="ynw-tally-head">
                  <h2 id="yn-tally">{w.tally}</h2>
                  <button type="button" className="ynw-reset" onClick={reset}>
                    <RotateCcw aria-hidden="true" />
                    {w.reset}
                  </button>
                </div>
                <ul className="ynw-counts">
                  {counted.map((a) => (
                    <li key={a} data-a={a}>
                      <span className="ynw-dot" aria-hidden="true" />
                      {sentenceCase(w.words[a])} <b>{tally[a]}</b>
                    </li>
                  ))}
                </ul>
                {asked.length > 0 && (
                  // (a computer lists them on the board)
                  <ol className="ynw-past is-board-twin" aria-label={w.past}>
                    {asked.map((r) => (
                      <li key={r.id}>
                        <span className="ynw-past-q">
                          {r.question}
                          {r.feel && <small>{w.feel[r.feel]}</small>}
                        </span>
                        <span className="ynw-past-a" data-a={r.answer}>
                          <span className="ynw-dot" aria-hidden="true" />
                          {w.words[r.answer]}
                          {r.series && <small>{count(r.series, r.answer)}–{r.series.length - count(r.series, r.answer)}</small>}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            )}

            {/* Reset acts at once; the way back takes the tally's place for a few seconds */}
            {undo && (
              <p className="ynw-toast" role="status">
                <span>{w.resetDone}</span>
                <button type="button" onClick={undoReset}>
                  <RotateCcw aria-hidden="true" />
                  {w.undo}
                </button>
              </p>
            )}

            {/* Trust, beside the tool (charter, rule 17): where the draw is made, and the way to the method
                (a computer says it in the board's foot) */}
            <div className="is-board-twin">{trustLine}</div>

          </div>

          <div className="ws-panel-foot">
            <div className="ws-launch-desk">{launch(deskLaunchRef)}</div>
            <ActBar label={act.group}>
              {/* The last answer as an image: there once the wheel has answered */}
              {last && (
                <button type="button" className="ws-act" data-act="image" onClick={lastImage.run} disabled={busy} aria-busy={lastImage.status === "busy" || undefined}>
                  <ImageIcon aria-hidden="true" />
                  <span>{act.image}</span>
                </button>
              )}
              <button type="button" className="ws-act" data-act="sound" onClick={toggleSound} aria-pressed={soundOn}>
                {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                <span>{act.sound}</span>
              </button>
              <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
            </ActBar>
            {last && <ImageOffer image={lastImage} copied={say.copied} copyFailed={say.copyFailed} share={say.share} themed />}
            <p className="ynw-key" aria-hidden="true">{keyBefore}<kbd className="kbd-ed">{w.key}</kbd>{keyAfter}</p>
          </div>
        </aside>

        <WorkBoard
          id="board-yesno"
          howTitle={bw.howTitle}
          resultsTitle={kw.results ?? w.tally}
          steps={kw.steps}
          waitTitle={kw.results ?? w.tally}
          waitText={kw.wait ?? ""}
          rows={boardRows}
          copyLabel={sw.copy}
          copiedLabel={sw.copied}
          copied={resultsCopied}
          onCopy={() => copyResults(boardText(boardLines))}
          csvLabel={resultWords(language).csv}
          onCsv={() => downloadCsv(boardCsv([kw.col, kw.sub ?? ""], boardLines, boardLoc))}
          clearLabel={bw.clear}
          onClear={reset}
          busy={busy}
          foot={trustLine}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {showAnswer
          ? `${round.question ? `${round.question} ` : ""}${w.words[round.answer]}${round.series ? `, ${count(round.series, round.answer)}–${round.series.length - count(round.series, round.answer)}, ${w.bestOf3}` : ""}`
          : inSeries && series.length > 0 && !spinning
            ? `${w.words[series[series.length - 1]]}. ${sentenceCase(w.words.yes)} ${scoreYes} – ${scoreNo} ${sentenceCase(w.words.no)}`
            : ""}
      </p>
    </div>
  );
};

/** `lang`: language of the page (en, fr, es, pt, de, it). */
const YesNoWheelIsland = ({ lang = "en" }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <YesNoWheelInner />
  </LanguageProvider>
);

export default YesNoWheelIsland;
