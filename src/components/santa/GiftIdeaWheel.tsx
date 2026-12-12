import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { NOEL_COLORS, NOEL_SKIN } from "@/components/santa/noelSkin";
import { useWheelSound } from "@/hooks/useWheelSound";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { budgetAmount, budgetPicks } from "@/data/santaBudgets";
import { SANTA_GIFT_IDEAS, ideasFor, type GiftFor } from "@/data/santaGiftIdeas";

// A small wheel that draws one gift idea for a budget and a kind of person
// (the lists: data/santaGiftIdeas.ts). Under the draw on the organiser's
// page, and on a participant's page, where it opens on the budget of the
// event: the Secret Santa tells it (see BUDGET_EVENT) when a private link is
// opened or when the organiser sets a budget.
//
// The wheel has no words: twelve ornament slices in the colours of the
// Christmas wheel. The idea is written beside it when the wheel stops. Ideas
// come in a shuffled order and none comes back before the others have all
// been seen. "Reduce motion": no spin, the idea at once.

/** Sent on `window` by the Secret Santa with the budget of the event ("20 €"); also kept in `window.__rwpSantaBudget`. */
export const BUDGET_EVENT = "rwp:santa-budget";
const SOUND_PREF_KEY = "rwp:sound-on";
const SLICES = 12;
const SPIN_S = 2.4;
const KINDS: GiftFor[] = ["any", "colleague", "friend", "family"];
const BLANKS = Array.from({ length: SLICES }, () => ({ pseudo: "", weight: 1 }));

const soundAllowed = () => {
  try { return localStorage.getItem(SOUND_PREF_KEY) !== "0"; } catch { return true; }
};
const reducedMotion = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The budget step for an amount written by the organiser: the highest step that does not go over it. */
function stepFor(text: string | undefined, picks: string[]): number | null {
  const amount = budgetAmount(text);
  if (amount === null) return null;
  let best = 0;
  picks.forEach((p, k) => { const v = budgetAmount(p); if (v !== null && v <= amount) best = k; });
  return best;
}

export default function GiftIdeaWheel({ lang }: { lang: string }) {
  const content = SANTA_GIFT_IDEAS[lang as keyof typeof SANTA_GIFT_IDEAS];
  const { playTick, playMusicBox } = useWheelSound();
  // The amounts of the page; pounds for a British browser (read once in the browser).
  const [region, setRegion] = useState<string | undefined>();
  const picks = useMemo(() => budgetPicks(lang, region), [lang, region]);
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState<GiftFor>("any");
  const [spinning, setSpinning] = useState(false);
  const [idea, setIdea] = useState("");
  const [target, setTarget] = useState(0);
  const [copied, setCopied] = useState(false);
  // Ideas of the current list not shown yet, and the one the wheel is turning for.
  const left = useRef<string[]>([]);
  const next = useRef("");
  // Once the visitor has chosen a budget here, the event's budget no longer moves it.
  const chosen = useRef(false);
  const copyTimer = useRef<number>();

  useEffect(() => {
    try { setRegion(new Intl.Locale(navigator.language).region); } catch { /* an old browser: the page's own amounts */ }
  }, []);

  // The budget of the event, from the Secret Santa of the same page.
  useEffect(() => {
    const follow = (text: string | undefined) => {
      if (chosen.current) return;
      const k = stepFor(text, budgetPicks(lang, region));
      if (k !== null) setStep(k);
    };
    follow((window as Window & { __rwpSantaBudget?: string }).__rwpSantaBudget);
    const onBudget = (e: Event) => follow((e as CustomEvent<string>).detail);
    window.addEventListener(BUDGET_EVENT, onBudget);
    return () => window.removeEventListener(BUDGET_EVENT, onBudget);
  }, [lang, region]);

  // Another budget or another person: another list, nothing shown yet.
  useEffect(() => {
    left.current = [];
    setIdea("");
  }, [step, kind]);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const show = useCallback(() => {
    setSpinning(false);
    setIdea(next.current);
    setCopied(false);
    if (soundAllowed()) playMusicBox("chime", 0.6);
  }, [playMusicBox]);

  const spin = useCallback(() => {
    if (spinning || !content) return;
    if (!left.current.length) {
      // a fresh shuffle of the list (Fisher–Yates), the idea on screen not first
      const list = ideasFor(content.tiers[step], kind);
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(cryptoRandom() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      if (list.length > 1 && list[list.length - 1] === idea) list.unshift(list.pop() as string);
      left.current = list;
    }
    next.current = left.current.pop() ?? "";
    if (reducedMotion()) {
      show();
      return;
    }
    setTarget(Math.floor(cryptoRandom() * SLICES));
    setSpinning(true);
  }, [spinning, content, step, kind, idea, show]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(idea);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch { /* no clipboard: the idea stays on the screen */ }
  }, [idea]);

  if (!content) return null;
  const amount = picks[step] ?? picks[0];

  return (
    <div className={`gi${spinning ? " is-spinning" : ""}`}>
      <div className="gi-side">
        <h3 className="gi-title">{content.title(amount)}</h3>
        <p className="gi-lede">{content.lede}</p>
        <div className="gi-row" role="group" aria-label={content.budgetLabel}>
          <span className="gi-label" aria-hidden="true">{content.budgetLabel}</span>
          <span className="gi-chips">
            {picks.map((p, k) => (
              <button key={p} type="button" className="gi-chip" aria-pressed={k === step} onClick={() => { chosen.current = true; setStep(k); }}>{p}</button>
            ))}
          </span>
        </div>
        <div className="gi-row" role="group" aria-label={content.kindLabel}>
          <span className="gi-label" aria-hidden="true">{content.kindLabel}</span>
          <span className="gi-chips">
            {KINDS.map((k) => (
              <button key={k} type="button" className="gi-chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{content.kinds[k]}</button>
            ))}
          </span>
        </div>
      </div>
      <div className="gi-wheel">
        <SpinningWheel
          participants={BLANKS}
          isSpinning={spinning}
          onComplete={show}
          onSpin={spin}
          onTick={() => { if (soundAllowed()) playTick("click", 0.6); }}
          mode="simple"
          winnersCount={1}
          landOnIndex={target}
          spinDuration={SPIN_S}
          hubLabel={content.hub}
          colors={NOEL_COLORS}
          skin={NOEL_SKIN}
          borderStyle="gold"
          idleAnimation={false}
          displaySize="var(--gi-wheel, 11rem)"
        />
      </div>
      {/* the idea, on a paper tag, and the button that draws the next one */}
      <div className="gi-out">
        <div className={`gi-tag${idea ? " has-idea" : ""}`}>
          <p className="gi-kicker">{content.kicker(amount, kind)}</p>
          <p className="gi-idea" role="status" aria-live="polite">{idea || content.empty}</p>
        </div>
        <div className="gi-acts">
          <button type="button" className="gi-spin" onClick={spin} disabled={spinning}>{idea ? content.again : content.spin}</button>
          {idea && (
            <button type="button" className="gi-copy" onClick={copy}>
              <span aria-live="polite">{copied ? content.copied : content.copy}</span>
            </button>
          )}
        </div>
        <p className="gi-note">{content.note}</p>
      </div>
    </div>
  );
}
