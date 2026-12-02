import { useLanguage } from "@/contexts/LanguageContext";
import { ParticipantEntry } from "./ParticipantInput";

interface AdvancedModeExplainerProps {
  participants: ParticipantEntry[];
  mode?: "simple" | "advanced";
}

const AdvancedModeExplainer = ({ participants, mode = "simple" }: AdvancedModeExplainerProps) => {
  const { t } = useLanguage();
  
  if (mode !== "advanced") return null;

  const totalWeight = participants.reduce((sum, p) => sum + p.weight, 0);

  // A plain note with the share of each entry drawn as one bar.
  return (
    <div className="space-y-2">
      <p className="text-xs leading-relaxed text-muted-foreground">{t.advancedModeExplainer}</p>
      {participants.length > 0 && (
        <>
          <div className="h-2 rounded-full overflow-hidden flex" aria-hidden="true">
            {participants.map((p, i) => {
              const width = totalWeight > 0 ? (p.weight / totalWeight) * 100 : 0;
              const hue = (i * 360) / participants.length;
              return (
                <div
                  key={i}
                  className="h-full transition-all duration-300"
                  style={{ width: `${width}%`, backgroundColor: `hsl(${hue}, 70%, 50%)` }}
                  title={`${p.pseudo}: ${width.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {t.totalWeight}: <span className="tabular-nums font-semibold text-foreground">{totalWeight}</span>
          </p>
        </>
      )}
    </div>
  );
};

export default AdvancedModeExplainer;
