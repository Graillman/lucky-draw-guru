import { useLanguage } from "@/contexts/LanguageContext";
import { Minus, Plus } from "lucide-react";

interface WinnersCountInputProps {
  count: number;
  onCountChange: (count: number) => void;
  maxWinners: number;
  mode?: "simple" | "advanced";
  /** Locks both buttons (while a draw is running). */
  disabled?: boolean;
}

// Names of the − and + buttons, read by screen readers ("−1" said nothing of what it changes).
const STEP_LABELS: Record<string, [string, string]> = {
  en: ["Fewer winners", "More winners"],
  fr: ["Moins de gagnants", "Plus de gagnants"],
  es: ["Menos ganadores", "Más ganadores"],
  de: ["Weniger Gewinner", "Mehr Gewinner"],
  pt: ["Menos vencedores", "Mais vencedores"],
  it: ["Meno vincitori", "Più vincitori"],
};

// One row of the options list: label on the left, stepper on the right.
export function WinnersCountInput({ count, onCountChange, maxWinners, disabled = false }: WinnersCountInputProps) {
  const { t, language } = useLanguage();
  const [fewer, more] = STEP_LABELS[language] ?? STEP_LABELS.en;

  return (
    <div className="opt-row">
      <span className="opt-label" id="winners-count-label">{t.numberOfWinners}</span>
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
