import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface DrawModesProps {
  mode: "simple" | "advanced";
  onModeChange: (mode: "simple" | "advanced") => void;
  /** What the equal draw says on a page of its own subject (a class, not a giveaway). */
  simpleHint?: string;
}

// Two modes, one control: a segmented switch with a line that says what the
// selected mode does (it used to be two large cards joined by an "or").
const DrawModes = ({ mode, onModeChange, simpleHint }: DrawModesProps) => {
  const { t } = useLanguage();
  const options = [
    { id: "simple" as const, label: t.simpleMode, hint: simpleHint ?? t.simpleModeDesc },
    { id: "advanced" as const, label: t.customMode, hint: t.customModeDesc },
  ];
  const current = options.find((o) => o.id === mode) ?? options[0];

  return (
    <div>
      <div className="seg" role="radiogroup" aria-label={t.drawModes}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={mode === o.id}
            onClick={() => onModeChange(o.id)}
            className={cn("seg-item", mode === o.id && "is-active")}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {current.hint}
        {mode === "advanced" && <> {t.customWarning.replace(/^[^\p{L}]+/u, "")}</>}
      </p>
    </div>
  );
};

export default DrawModes;
