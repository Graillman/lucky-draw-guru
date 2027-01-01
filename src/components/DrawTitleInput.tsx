import { useLanguage } from "@/contexts/LanguageContext";

interface DrawTitleInputProps {
  title: string;
  onTitleChange: (title: string) => void;
  mode?: "simple" | "advanced";
  /** An example of the page's own subject. */
  placeholder?: string;
}

// One row of the options list: label on the left, field on the right.
// Short label for the row; the long sentence stays as the field's accessible name.
const SHORT_LABEL: Record<string, string> = { en: "Title", fr: "Titre", es: "Título", pt: "Título", it: "Titolo", de: "Titel" };

export function DrawTitleInput({ title, onTitleChange, placeholder }: DrawTitleInputProps) {
  const { t, language } = useLanguage();

  return (
    <div className="opt-row">
      <label htmlFor="draw-title" className="opt-label" title={t.drawTitleLabel}>{SHORT_LABEL[language] ?? t.drawTitleLabel}</label>
      <input
        id="draw-title"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder={placeholder ?? t.drawTitlePlaceholder}
        aria-label={t.drawTitleLabel}
        maxLength={60}
        className="opt-input"
      />
    </div>
  );
}
