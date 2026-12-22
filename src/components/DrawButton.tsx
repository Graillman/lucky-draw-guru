import { useId, type CSSProperties, type Ref } from "react";
import { FastForward, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface DrawButtonProps {
  onDraw: () => void;
  isSpinning: boolean;
  disabled: boolean;
  participantCount: number;
  mode?: "simple" | "advanced";
  /** Replaces "Spin the wheel" (the roulette). */
  label?: string;
  /** Why the button cannot be pressed, shown under it and read with it.
   *  Left out: "add at least 2" while the list is empty. null: nothing. */
  hint?: string | null;
  /** The button itself, e.g. to give it the focus back after a result. */
  buttonRef?: Ref<HTMLButtonElement>;
  /** While the wheel turns: the button becomes "Skip" (outlined, not filled)
   *  and goes straight to the result. Left out: it waits, disabled. */
  onSkip?: () => void;
  skipLabel?: string;
  /** While it is "Skip": how long the spin lasts. The button is then its bar, empty when
   *  the wheel starts, full (so itself again) when it stops. */
  fillMs?: number;
  /** While the wheel turns and cannot be skipped: what is going on (a video being filmed). */
  busyLabel?: string;
}

const DrawButton = ({ onDraw, isSpinning, disabled, participantCount, mode = "simple", label, hint, buttonRef, onSkip, skipLabel, fillMs, busyLabel }: DrawButtonProps) => {
  const { t } = useLanguage();
  const hintId = useId();
  const note = hint !== undefined ? hint : participantCount === 0 ? t.addAtLeast2 : null;
  const skipping = isSpinning && !!onSkip && !!skipLabel;

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        ref={buttonRef}
        type="button"
        onClick={skipping ? onSkip : onDraw}
        disabled={skipping ? false : disabled || isSpinning}
        aria-describedby={note && !skipping ? hintId : undefined}
        className={skipping ? `btn-launch is-skip${fillMs ? " is-filling" : ""} w-full sm:w-auto` : "btn-launch w-full sm:w-auto"}
        style={skipping && fillMs ? ({ "--fill-ms": `${Math.round(fillMs)}ms` } as CSSProperties) : undefined}
      >
        {skipping ? (
          <>
            <FastForward className="w-5 h-5" aria-hidden="true" />
            {skipLabel}
          </>
        ) : isSpinning ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            {busyLabel ?? t.drawing}
          </>
        ) : (
          label ?? t.launchDraw
        )}
      </button>

      {note && !skipping && (
        <p id={hintId} className="text-sm text-muted-foreground text-center px-4">
          {note}
        </p>
      )}
    </div>
  );
};

export default DrawButton;
