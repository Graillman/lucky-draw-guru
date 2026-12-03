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
}

const DrawButton = ({ onDraw, isSpinning, disabled, participantCount, mode = "simple", label }: DrawButtonProps) => {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={onDraw}
        disabled={disabled || isSpinning}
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

      {participantCount === 0 && (
        <p className="text-sm text-muted-foreground text-center px-4">
          {t.addAtLeast2}
        </p>
      )}
    </div>
  );
};

export default DrawButton;
