import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { readListFile, type ImportedEntry } from "@/lib/importList";

// "Import": the button that fills a list from a file (text, CSV, TSV or an
// Excel workbook). Every tool with a list shows it in the list's own panel,
// on a phone as on a computer. The file is read in the browser
// (lib/importList.ts): nothing is sent.

/** Files the import reads, for the file picker. */
export const IMPORT_ACCEPT = ".csv,.tsv,.txt,.xlsx,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// The button's words for a tool that has no dictionary of its own to take
// them from. `label` is the visible word, `title` says what it does.
const WORDS: Record<string, { label: string; title: string }> = {
  en: { label: "Import", title: "Import a file (CSV, TXT, Excel)" },
  fr: { label: "Importer", title: "Importer un fichier (CSV, TXT, Excel)" },
  es: { label: "Importar", title: "Importar un archivo (CSV, TXT, Excel)" },
  pt: { label: "Importar", title: "Importar um arquivo (CSV, TXT, Excel)" },
  de: { label: "Import", title: "Datei importieren (CSV, TXT, Excel)" },
  it: { label: "Importa", title: "Importa un file (CSV, TXT, Excel)" },
  nl: { label: "Importeren", title: "Bestand importeren (CSV, TXT, Excel)" },
  pl: { label: "Importuj", title: "Importuj plik (CSV, TXT, Excel)" },
  tr: { label: "İçe aktar", title: "Dosya içe aktar (CSV, TXT, Excel)" },
  // the word of each home's own import menu (i18n/ui/*.ts)
  ru: { label: "Импорт", title: "Загрузить файл (CSV, TXT, Excel)" },
  uk: { label: "Імпорт", title: "Завантажити файл (CSV, TXT, Excel)" },
  cs: { label: "Import", title: "Importovat soubor (CSV, TXT, Excel)" },
  sv: { label: "Importera", title: "Importera en fil (CSV, TXT, Excel)" },
  ro: { label: "Importă", title: "Importă un fișier (CSV, TXT, Excel)" },
};

/** The button's words in a language (English when the language has none here). */
export function importWords(lang: string): { label: string; title: string } {
  return WORDS[lang] ?? WORDS.en;
}

interface ImportListButtonProps {
  /** Receives the entries read from the file. Not called when the file gave none. */
  onImport: (entries: ImportedEntry[]) => void;
  /** The visible word ("Import"). */
  label: string;
  /** What the button does, for the tooltip and screen readers. */
  title: string;
  disabled?: boolean;
  /** Class of the button. Default: a tool of the list's toolbar, with its word. */
  className?: string;
  /** Class of the icon, where the host sizes its icons itself. */
  iconClassName?: string;
}

const ImportListButton = ({ onImport, label, title, disabled = false, className = "entry-tool has-label", iconClassName = "w-4 h-4" }: ImportListButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  // How many entries the last file gave, shown beside the button for a few
  // seconds: "+12", or "0" when the file held no name the page could read.
  const [note, setNote] = useState<number | null>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || disabled) return;
    let entries: ImportedEntry[] = [];
    try { entries = await readListFile(file); } catch { /* not a file this page can read: the note says 0 */ }
    // The same file can be chosen again.
    input.value = "";
    if (entries.length > 0) onImport(entries);
    setNote(entries.length);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(null), 4000);
  };

  return (
    <span className="import-list">
      <input ref={inputRef} type="file" accept={IMPORT_ACCEPT} className="hidden" tabIndex={-1} aria-hidden="true" onChange={handleFile} disabled={disabled} />
      <button type="button" className={className} onClick={() => inputRef.current?.click()} disabled={disabled} title={title} aria-label={title}>
        <Upload className={iconClassName} aria-hidden="true" />
        <span className="entry-tool-label">{label}</span>
      </button>
      <span className={`import-list-note ${note === 0 ? "is-empty" : ""}`} role="status" aria-live="polite">
        {note === null ? "" : note > 0 ? `+${note}` : "0"}
      </span>
    </span>
  );
};

export default ImportListButton;
