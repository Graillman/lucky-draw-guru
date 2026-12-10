import { useLanguage } from "@/contexts/LanguageContext";
import { Minus, Plus } from "lucide-react";
import { wheelModeWords } from "@/i18n/wheelModes";

interface WinnersCountInputProps {
  count: number;
  onCountChange: (count: number) => void;
  maxWinners: number;
  mode?: "simple" | "advanced";
  /** Locks both buttons (while a draw is running). */
  disabled?: boolean;
}

// One row of the options list: label on the left, stepper on the right.
export function WinnersCountInput({ count, onCountChange, maxWinners, disabled = false }: WinnersCountInputProps) {
  const { language } = useLanguage();
  // Words in every language of the site (the − and + buttons are named for screen readers).
  const { winners, fewer, more } = wheelModeWords(language);

  return (
    <div className="opt-row">
      <span className="opt-label" id="winners-count-label">{winners}</span>
      <div className="stepper" role="group" aria-labelledby="winners-count-label">
        <button type="button" onClick={() => count > 1 && onCountChange(count - 1)} disabled={disabled || count <= 1} aria-label={fewer}>
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <output className="stepper-value" aria-live="polite">{count}</output>
        <button type="button" onClick={() => count < maxWinners && onCountChange(count + 1)} disabled={disabled || count >= maxWinners} aria-label={more}>
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
