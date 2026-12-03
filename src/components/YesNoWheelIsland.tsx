import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider } from "@/contexts/LanguageContext";

// The yes or no wheel: a question, an even wheel, one big answer, a tally.
// Odds are fixed on purpose: in "yes or no" half of the slices say YES and
// half say NO; with "maybe", each answer has a third. Custom odds live on the
// weighted wheel. Nothing is stored or sent: the question stays on the page.

type Answer = "yes" | "no" | "maybe";
type Mode = "yn" | "ynm";

const WORD: Record<Answer, string> = { yes: "YES", no: "NO", maybe: "MAYBE" };
// Slice colours: the paints of the main wheel (jade, vermilion, marigold).
const SLICE: Record<Answer, string> = { yes: "#178f66", no: "#e0452f", maybe: "#f4b72f" };
// More slices than answers so the wheel reads as a wheel; the pattern keeps
// every answer on the same number of slices.
const PATTERN: Record<Mode, Answer[]> = {
  yn: ["yes", "no", "yes", "no", "yes", "no", "yes", "no"],
  ynm: ["yes", "no", "maybe", "yes", "no", "maybe", "yes", "no", "maybe"],
};

type Past = { question: string; answer: Answer };

const YesNoWheelInner = () => {
  const [mode, setMode] = useState<Mode>("yn");
  const [question, setQuestion] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [asked, setAsked] = useState("");
  const [tally, setTally] = useState<Record<Answer, number>>({ yes: 0, no: 0, maybe: 0 });
  const [past, setPast] = useState<Past[]>([]);
  const [confetti, setConfetti] = useState(false);
  const answerRef = useRef<HTMLDivElement>(null);

  const slices = PATTERN[mode];
  const participants = useMemo(() => slices.map((a) => ({ pseudo: WORD[a], weight: 1 })), [slices]);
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
  }, [asked]);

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

  // Enter spins from the question box; Space or Enter spins elsewhere, except
  // on a button, a link or another field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Enter") return;
      const el = e.target as HTMLElement | null;
      if (el?.id === "yn-question") {
        if (e.key === "Enter") {
          e.preventDefault();
          spin();
        }
        return;
      }
      if (el?.closest?.("button, a, input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      spin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spin]);

  // On a short screen the answer can land below the fold: bring it into view.
  useEffect(() => {
    const el = answerRef.current;
    if (!answer || !el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
  }, [answer]);

  const total = tally.yes + tally.no + tally.maybe;
  const shown: Answer[] = mode === "ynm" || tally.maybe > 0 ? ["yes", "no", "maybe"] : ["yes", "no"];

  const launch = (
    <button type="button" className="btn-launch" onClick={spin} disabled={isSpinning}>
      {answer ? "Spin again" : "Spin the wheel"}
    </button>
  );

  return (
    <div className="ws-bleed">
      <div className="ws">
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
          <div className="ws-launch-mobile">{launch}</div>
          {answer && !isSpinning && (
            <div className="ws-result" onClick={() => setAnswer(null)}>
              <div className="yn-answer" data-answer={answer} ref={answerRef}>
                {asked && <p className="yn-answer-q">{asked}</p>}
                <p className="yn-answer-word">{WORD[answer]}</p>
              </div>
            </div>
          )}
          <p className="sr-only" aria-live="polite">{answer ? `${asked ? `${asked} ` : ""}${WORD[answer]}` : ""}</p>
        </section>

        <aside className="ws-panel">
          <div className="ws-panel-body">
            <div className="yn-ask">
              <label htmlFor="yn-question" className="text-sm font-semibold text-foreground">Your question</label>
              <input
                id="yn-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={120}
                placeholder="Type your question (optional)"
                autoComplete="off"
              />
            </div>

            <div className="seg yn-mode" role="radiogroup" aria-label="Answers on the wheel">
              {([["yn", "Yes or no"], ["ynm", "Yes, no or maybe"]] as [Mode, string][]).map(([m, label]) => (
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
                    {WORD[a].charAt(0) + WORD[a].slice(1).toLowerCase()} {tally[a]}
                  </span>
                ))}
                <button type="button" className="yn-reset" onClick={reset}>Reset</button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Press Space or Enter to spin. Your question stays on this page: nothing is stored or sent.</p>
            )}

            {past.some((p) => p.question) && (
              <ol className="yn-past" aria-label="Your last questions">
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
            <div className="ws-launch-desk">{launch}</div>
          </div>
        </aside>
      </div>
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
    </div>
  );
};

const YesNoWheelIsland = () => (
  <LanguageProvider initial="en">
    <YesNoWheelInner />
  </LanguageProvider>
);

export default YesNoWheelIsland;
