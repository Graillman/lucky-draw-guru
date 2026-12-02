import { Database, Lock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface LocalStorageNoticeProps {
  mode?: "simple" | "advanced";
}

const LocalStorageNotice = ({ mode = "simple" }: LocalStorageNoticeProps) => {
  const { t } = useLanguage();
  const isAdvanced = mode === "advanced";

  // On the simple wheel this is a reassurance, not an alert: one quiet line.
  if (!isAdvanced) {
    return (
      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
        <Lock className="w-3 h-3 mt-[3px] shrink-0" aria-hidden="true" />
        <span>{t.localStorageSaved}</span>
      </p>
    );
  }

  return (
    <div className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs transition-colors duration-300 ${
      isAdvanced
        ? "bg-accent/10 text-accent/80 border border-accent/20"
        : "bg-primary/10 text-primary/80 border border-primary/20"
    }`}>
      <Database className="w-3 h-3" />
      <span>{t.localStorageSaved}</span>
    </div>
  );
};

export default LocalStorageNotice;
