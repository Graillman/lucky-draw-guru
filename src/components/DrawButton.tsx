import { useId, type Ref } from "react";
import { Loader2 } from "lucide-react";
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
}

const DrawButton = ({ onDraw, isSpinning, disabled, participantCount, mode = "simple", label, hint, buttonRef }: DrawButtonProps) => {
  const { t } = useLanguage();
  const hintId = useId();
  const note = hint !== undefined ? hint : participantCount === 0 ? t.addAtLeast2 : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        ref={buttonRef}
        type="button"
        onClick={onDraw}
        disabled={disabled || isSpinning}
        aria-describedby={note ? hintId : undefined}
        className="btn-launch w-full sm:w-auto"
      >
        {isSpinning ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            {t.drawing}
          </>
        ) : (
          label ?? t.launchDraw
        )}
      </button>

      {note && (
        <p id={hintId} className="text-sm text-muted-foreground text-center px-4">
          {note}
        </p>
      )}
    </div>
  );
};

export default DrawButton;
