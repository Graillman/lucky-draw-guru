import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { useToolKeys } from "@/hooks/useToolKeys";

// The yes or no wheel: a question, an even wheel, one big answer, a tally.
// Odds are fixed on purpose: in "yes or no" half of the slices say YES and
// half say NO; with "maybe", each answer has a third. Custom odds live on the
// weighted wheel. Nothing is stored or sent: the question stays on the page.

type Answer = "yes" | "no" | "maybe";
type Mode = "yn" | "ynm";

// Everything the tool says, by language of the page. `words` are the answers
// as printed on the wheel and on the answer card.
interface Ui {
  words: Record<Answer, string>;
  spin: string; again: string;
  question: string; placeholder: string;
  modes: string; yn: string; ynm: string;
  reset: string; help: string; past: string;
}
const UI: Record<string, Ui> = {
  en: {
    words: { yes: "YES", no: "NO", maybe: "MAYBE" }, spin: "Spin the wheel", again: "Spin again",
    question: "Your question", placeholder: "Type your question (optional)",
    modes: "Answers on the wheel", yn: "Yes or no", ynm: "Yes, no or maybe",
    reset: "Reset", help: "Press Space or Enter to spin. Your question stays on this page: nothing is stored or sent.", past: "Your last questions",
  },
  fr: {
    words: { yes: "OUI", no: "NON", maybe: "PEUT-ÊTRE" }, spin: "Lancer la roue", again: "Relancer la roue",
    question: "Votre question", placeholder: "Écrivez votre question (facultatif)",
    modes: "Réponses sur la roue", yn: "Oui ou non", ynm: "Oui, non ou peut\u2011être",
    reset: "Remettre à zéro", help: "Appuyez sur Espace ou Entrée pour lancer. Votre question reste sur cette page\u202F: rien n'est enregistré ni envoyé.", past: "Vos dernières questions",
  },
  es: {
    words: { yes: "SÍ", no: "NO", maybe: "QUIZÁS" }, spin: "Girar la ruleta", again: "Girar de nuevo",
    question: "Tu pregunta", placeholder: "Escribe tu pregunta (opcional)",
    modes: "Respuestas en la ruleta", yn: "Sí o no", ynm: "Sí, no o quizás",
    reset: "Reiniciar", help: "Pulsa Espacio o Intro para girar. Tu pregunta se queda en esta página: no se guarda ni se envía nada.", past: "Tus últimas preguntas",
  },
  pt: {
    words: { yes: "SIM", no: "NÃO", maybe: "TALVEZ" }, spin: "Girar a roleta", again: "Girar novamente",
    question: "Sua pergunta", placeholder: "Digite sua pergunta (opcional)",
    modes: "Respostas na roleta", yn: "Sim ou não", ynm: "Sim, não ou talvez",
    reset: "Zerar", help: "Aperte Espaço ou Enter para girar. Sua pergunta fica nesta página: nada é salvo nem enviado.", past: "Suas últimas perguntas",
  },
  de: {
    words: { yes: "JA", no: "NEIN", maybe: "VIELLEICHT" }, spin: "Rad drehen", again: "Erneut drehen",
    question: "Deine Frage", placeholder: "Frage eingeben (optional)",
    modes: "Antworten auf dem Rad", yn: "Ja oder Nein", ynm: "Ja, Nein oder Vielleicht",
    reset: "Zurücksetzen", help: "Drück die Leertaste oder Enter, um zu drehen. Deine Frage bleibt auf dieser Seite: Nichts wird gespeichert oder gesendet.", past: "Deine letzten Fragen",
  },
  it: {
    words: { yes: "SÌ", no: "NO", maybe: "FORSE" }, spin: "Gira la ruota", again: "Gira di nuovo",
    question: "La tua domanda", placeholder: "Scrivi la tua domanda (facoltativo)",
    modes: "Risposte sulla ruota", yn: "Sì o no", ynm: "Sì, no o forse",
    reset: "Azzera", help: "Premi Spazio o Invio per girare. La tua domanda resta su questa pagina: niente viene salvato né inviato.", past: "Le tue ultime domande",
  },
};
/** "Peut-être" from "PEUT-ÊTRE": the word as written in a sentence or a chip. */
const sentence = (w: string): string => w.charAt(0) + w.slice(1).toLowerCase();
// Slice colours: the paints of the main wheel (jade, vermilion, marigold).
const SLICE: Record<Answer, string> = { yes: "#178f66", no: "#e0452f", maybe: "#f4b72f" };
// More slices than answers so the wheel reads as a wheel; the pattern keeps
// every answer on the same number of slices.
const PATTERN: Record<Mode, Answer[]> = {
  yn: ["yes", "no", "yes", "no", "yes", "no", "yes", "no"],
  ynm: ["yes", "no", "maybe", "yes", "no", "maybe", "yes", "no", "maybe"],
};
type Past = { question: string; answer: Answer };

/** The answer, on the wheel: its button spins again; Escape or a click
 *  outside the card closes it. */
function AnswerCard({ answer, word, asked, again, onAgain, onClose }: {
  answer: Answer;
  /** The answer in the language of the page. */
  word: string;
  asked: string;
  again: string;
  onAgain: () => void;
  /** `hadFocus`: the card had the focus, which must go somewhere visible. */
  onClose: (hadFocus: boolean) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    // The button takes the focus, so Space or Enter spins again, unless the
    // visitor is typing (the next question): the focus stays in the field.
    const active = document.activeElement as HTMLElement | null;
    const typing = !!active && (active.matches("input, textarea, select") || active.isContentEditable);
    if (!typing) againRef.current?.focus({ preventScroll: true });
    // On a short screen the answer can land below the fold: bring it into view.
    const r = card.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) {
      const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      closeRef.current(card.contains(document.activeElement));
    };
    // A click anywhere outside the card closes it (the veil, the panel, the
    // page). Its own button spins again; the launch button spins as well.
    const onClick = (e: MouseEvent) => {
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
    <div className="ws-result" style={{ "--win": SLICE[answer] } as CSSProperties}>
      {/* margin-block: centred on the veil, which scrolls if the card is taller */}
      <div className="yn-answer" data-answer={answer} ref={cardRef} style={{ marginBlock: "auto", flexShrink: 0 }}>
        {asked && <p className="yn-answer-q">{asked}</p>}
        <p className="yn-answer-word" style={{ "--yn-chars": word.length } as CSSProperties}>{word}</p>
        <button ref={againRef} type="button" className="ticket-btn ticket-btn-solid yn-again" style={{ marginTop: 12 }} onClick={onAgain}>
          {again}
        </button>
      </div>
    </div>
  );
}

const YesNoWheelInner = () => {
  const { language } = useLanguage();
  const ui = UI[language] ?? UI.en;
  const WORD = ui.words;
  const [mode, setMode] = useState<Mode>("yn");
  const [question, setQuestion] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [asked, setAsked] = useState("");
  const [tally, setTally] = useState<Record<Answer, number>>({ yes: 0, no: 0, maybe: 0 });
  const [past, setPast] = useState<Past[]>([]);
  const [confetti, setConfetti] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const deskLaunchRef = useRef<HTMLButtonElement>(null);
  const mobileLaunchRef = useRef<HTMLButtonElement>(null);
  const refocusLaunch = useRef(false);

  const slices = PATTERN[mode];
  const participants = useMemo(() => slices.map((a) => ({ pseudo: WORD[a], weight: 1 })), [slices, WORD]);
  const colors = useMemo(() => slices.map((a) => SLICE[a]), [slices]);

  const spin = useCallback(() => {
    if (isSpinning) return;
    setAnswer(null);
    setAsked(question.trim());
    setIsSpinning(true);
  }, [isSpinning, question]);

  const handleComplete = useCallback((drawn: string[]) => {
    const a = (Object.keys(WORD) as Answer[]).find((k) => WORD[k] === drawn[0]) ?? null;
    setIsSpinning(false);
    if (!a) return;
    setAnswer(a);
    setTally((t) => ({ ...t, [a]: t[a] + 1 }));
    setPast((list) => [{ question: asked, answer: a }, ...list].slice(0, 8));
    if (a === "yes") setConfetti(true);
  }, [asked, WORD]);

  const changeMode = (m: Mode) => {
    if (isSpinning || m === mode) return;
    setMode(m);
    setAnswer(null);
  };

  const reset = () => {
    setTally({ yes: 0, no: 0, maybe: 0 });
    setPast([]);
    setAnswer(null);
  };

  // Space or Enter spins while the visitor is on the tool (pointer over it,
  // nothing focused); elsewhere the keys keep their job (scroll, FAQ, links).
  useToolKeys(rootRef, spin);

  const closeAnswer = useCallback((hadFocus: boolean) => {
    refocusLaunch.current = hadFocus;
    setAnswer(null);
  }, []);

  // The card closed with Escape while it had the focus: the focus goes to the
  // launch button that is on screen (side panel, or under the wheel on phones).
  useEffect(() => {
    if (answer || !refocusLaunch.current) return;
    refocusLaunch.current = false;
    const button = [deskLaunchRef.current, mobileLaunchRef.current].find((b) => b && b.getClientRects().length > 0);
    button?.focus({ preventScroll: true });
  }, [answer]);

  const total = tally.yes + tally.no + tally.maybe;
  const shown: Answer[] = mode === "ynm" || tally.maybe > 0 ? ["yes", "no", "maybe"] : ["yes", "no"];
  const showAnswer = answer !== null && !isSpinning;

  const launch = (ref: typeof deskLaunchRef) => (
    <button ref={ref} type="button" className="btn-launch" onClick={spin} disabled={isSpinning}>
      {answer ? ui.again : ui.spin}
    </button>
  );

  return (
    <div className="ws-bleed">
      <div className="ws" ref={rootRef}>
        <section className="ws-stage">
          <SpinningWheel
            participants={participants}
            colors={colors}
            isSpinning={isSpinning}
            onComplete={handleComplete}
            onSpin={spin}
            mode="simple"
            winnersCount={1}
          />
          {/* On phones the answer's veil covers the stage: the launch button
              stays above it, so one tap spins again. */}
          <div className="ws-launch-mobile" style={showAnswer ? { position: "relative", zIndex: 31 } : undefined}>
            {launch(mobileLaunchRef)}
          </div>
          {showAnswer && (
            <AnswerCard answer={answer} word={WORD[answer]} asked={asked} again={ui.again} onAgain={spin} onClose={closeAnswer} />
          )}
          <p className="sr-only" aria-live="polite">{answer ? `${asked ? `${asked} ` : ""}${WORD[answer]}` : ""}</p>
        </section>

        <aside className="ws-panel">
          <div className="ws-panel-body">
            <div className="yn-ask">
              <label htmlFor="yn-question" className="text-sm font-semibold text-foreground">{ui.question}</label>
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
                maxLength={120}
                placeholder={ui.placeholder}
                autoComplete="off"
                enterKeyHint="go"
              />
            </div>

            <div className="seg yn-mode" role="radiogroup" aria-label={ui.modes}>
              {([["yn", ui.yn], ["ynm", ui.ynm]] as [Mode, string][]).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => changeMode(m)}
                  disabled={isSpinning}
                  className={`seg-item ${mode === m ? "is-active" : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {total > 0 ? (
              <div className="yn-tally">
                {shown.map((a) => (
                  <span key={a} className="yn-chip">
                    <span className="yn-dot" style={{ background: SLICE[a] }} aria-hidden="true" />
                    {sentence(WORD[a])} {tally[a]}
                  </span>
                ))}
                <button type="button" className="yn-reset" onClick={reset}>{ui.reset}</button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{ui.help}</p>
            )}

            {past.some((p) => p.question) && (
              <ol className="yn-past" aria-label={ui.past}>
                {past.filter((p) => p.question).map((p, i) => (
                  <li key={`${p.question}-${i}`}>
                    <span className="yn-past-q">{p.question}</span>
                    <span className="yn-past-a" style={{ color: SLICE[p.answer] }}>{WORD[p.answer]}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="ws-panel-foot">
            <div className="ws-launch-desk">{launch(deskLaunchRef)}</div>
          </div>
        </aside>
      </div>
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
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
