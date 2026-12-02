import { useLanguage } from "@/contexts/LanguageContext";
import { Minus, Plus } from "lucide-react";

interface WinnersCountInputProps {
  count: number;
  onCountChange: (count: number) => void;
  maxWinners: number;
  mode?: "simple" | "advanced";
}

// One row of the options list: label on the left, stepper on the right.
export function WinnersCountInput({ count, onCountChange, maxWinners }: WinnersCountInputProps) {
  const { t } = useLanguage();

  return (
    <div className="opt-row">
      <span className="opt-label" id="winners-count-label">{t.numberOfWinners}</span>
      <div className="stepper" role="group" aria-labelledby="winners-count-label">
        <button type="button" onClick={() => count > 1 && onCountChange(count - 1)} disabled={count <= 1} aria-label="−1">
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <output className="stepper-value" aria-live="polite">{count}</output>
        <button type="button" onClick={() => count < maxWinners && onCountChange(count + 1)} disabled={count >= maxWinners} aria-label="+1">
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
