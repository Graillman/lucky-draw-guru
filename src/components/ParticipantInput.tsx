import { useState, useCallback, useEffect, useRef, ChangeEvent, KeyboardEvent } from "react";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Trash2, ChevronDown, ChevronUp, X,
  ArrowUpAZ, ArrowDownAZ, Shuffle, Upload
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export interface ParticipantEntry {
  pseudo: string;
  weight: number;
}

// Shown for a few seconds after "clear all", so a slip of the finger does not
// cost a 200-name list.
const UNDO_TEXT: Record<string, { cleared: string; undo: string; importFile: string }> = {
  en: { cleared: "List cleared.", undo: "Undo", importFile: "Import a file (CSV, TXT)" },
  fr: { cleared: "Liste effacée.", undo: "Annuler", importFile: "Importer un fichier (CSV, TXT)" },
  es: { cleared: "Lista borrada.", undo: "Deshacer", importFile: "Importar un archivo (CSV, TXT)" },
  pt: { cleared: "Lista apagada.", undo: "Desfazer", importFile: "Importar um ficheiro (CSV, TXT)" },
  it: { cleared: "Elenco cancellato.", undo: "Annulla", importFile: "Importa un file (CSV, TXT)" },
  de: { cleared: "Liste geleert.", undo: "Rückgängig", importFile: "Datei importieren (CSV, TXT)" },
};

interface ParticipantInputProps {
  mode: "simple" | "advanced";
  participants: ParticipantEntry[];
  onParticipantsChange: (participants: ParticipantEntry[]) => void;
}

const ParticipantInput = ({ mode, participants, onParticipantsChange }: ParticipantInputProps) => {
  const { t, language } = useLanguage();
  const ux = UNDO_TEXT[language] ?? UNDO_TEXT.en;
  const [textareaValue, setTextareaValue] = useState("");
  const [undoList, setUndoList] = useState<ParticipantEntry[] | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [singleInput, setSingleInput] = useState("");
  const singleInputRef = useRef<HTMLInputElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdvanced = mode === "advanced";

  // Parse textarea content to participants
  const parseParticipants = useCallback((text: string): ParticipantEntry[] => {
    // Split by newlines or commas
    const lines = text.split(/[\n,]+/).map(line => line.trim()).filter(line => line.length > 0);
    // Remove duplicates while preserving order
    const unique = [...new Set(lines)];
    return unique.map(pseudo => {
      const existing = participants.find(p => p.pseudo === pseudo);
      return { pseudo, weight: existing?.weight ?? 1 };
    });
  }, [participants]);

  // Handle textarea changes
  const handleTextareaChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setTextareaValue(text);
    setUndoList(null); // typing again means the cleared list is no longer wanted
    const parsed = parseParticipants(text);
    onParticipantsChange(parsed);
  }, [parseParticipants, onParticipantsChange]);

  // Keep the box in step with the wheel. The list can change from outside this
  // component (shared link, file import, a winner removed after a spin, another
  // wheel tab): when it no longer matches what the box contains, rewrite the
  // box. While the user is typing, both sides come from the same text, so
  // nothing is overwritten under the cursor.
  useEffect(() => {
    const fromText = [...new Set(textareaValue.split(/[\n,]+/).map(l => l.trim()).filter(l => l.length > 0))];
    const names = participants.map(p => p.pseudo);
    const same = fromText.length === names.length && fromText.every((n, i) => n === names[i]);
    if (!same) setTextareaValue(names.join('\n'));
  }, [participants]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sort A-Z - works on participants prop (works even if textarea was never typed in)
  const handleSortAZ = useCallback(() => {
    if (participants.length < 2) return;
    const sorted = [...participants].sort((a, b) => a.pseudo.localeCompare(b.pseudo));
    onParticipantsChange(sorted);
    setTextareaValue(sorted.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  // Sort Z-A
  const handleSortZA = useCallback(() => {
    if (participants.length < 2) return;
    const sorted = [...participants].sort((a, b) => b.pseudo.localeCompare(a.pseudo));
    onParticipantsChange(sorted);
    setTextareaValue(sorted.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  // Shuffle
  const handleShuffle = useCallback(() => {
    if (participants.length < 2) return;
    const shuffled = [...participants];
    // Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    onParticipantsChange(shuffled);
    setTextareaValue(shuffled.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  // Format: one per line - splits by spaces/commas and puts each name on new line
  const handleOnePerLine = useCallback(() => {
    // Split current text by spaces, commas, or newlines
    const names = textareaValue
      .split(/[\s,\n]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);
    
    if (names.length === 0) return;
    
    const newText = names.join('\n');
    setTextareaValue(newText);
    
    // Update participants
    const newParticipants = [...new Set(names)].map(pseudo => {
      const existing = participants.find(p => p.pseudo === pseudo);
      return { pseudo, weight: existing?.weight ?? 1 };
    });
    onParticipantsChange(newParticipants);
  }, [textareaValue, participants, onParticipantsChange]);

  // Format: comma separated - splits by spaces/newlines and joins with commas
  const handleCommaSeparated = useCallback(() => {
    // Split current text by spaces or newlines
    const names = textareaValue
      .split(/[\s\n]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);
    
    if (names.length === 0) return;
    
    const newText = names.join(', ');
    setTextareaValue(newText);
    
    // Update participants
    const newParticipants = [...new Set(names)].map(pseudo => {
      const existing = participants.find(p => p.pseudo === pseudo);
      return { pseudo, weight: existing?.weight ?? 1 };
    });
    onParticipantsChange(newParticipants);
  }, [textareaValue, participants, onParticipantsChange]);

  // Remove duplicates
  const handleRemoveDuplicates = useCallback(() => {
    const seen = new Set<string>();
    const unique = participants.filter(p => {
      const lower = p.pseudo.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });
    onParticipantsChange(unique);
    setTextareaValue(unique.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  const handleWeightChange = useCallback((index: number, weight: number) => {
    const updated = [...participants];
    updated[index] = { ...updated[index], weight };
    onParticipantsChange(updated);
  }, [participants, onParticipantsChange]);

  const handleRemove = useCallback((index: number) => {
    const updated = participants.filter((_, i) => i !== index);
    onParticipantsChange(updated);
    setTextareaValue(updated.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  const handleClearAll = useCallback(() => {
    if (participants.length > 0) {
      setUndoList(participants);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoList(null), 8000);
    }
    onParticipantsChange([]);
    setTextareaValue("");
  }, [participants, onParticipantsChange]);

  const handleUndoClear = useCallback(() => {
    if (!undoList) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    onParticipantsChange(undoList);
    setTextareaValue(undoList.map(p => p.pseudo).join('\n'));
    setUndoList(null);
  }, [undoList, onParticipantsChange]);

  useEffect(() => () => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, []);

  const handleFileImport = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      // Split by newlines, commas, semicolons, or tabs
      const lines = text.split(/[\r\n,;\t]+/)
        .map(l => l.trim())
        .filter(l => l.length > 0 && l.length < 200);
      const parsed = [...new Set(lines)].map(pseudo => {
        const existing = participants.find(p => p.pseudo === pseudo);
        return { pseudo, weight: existing?.weight ?? 1 };
      });
      if (parsed.length > 0) {
        onParticipantsChange(parsed);
        setTextareaValue(parsed.map(p => p.pseudo).join('\n'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [participants, onParticipantsChange]);

  // Add a single participant by name
  const addSingle = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    // Handle paste of multiple names (newline or comma separated)
    const names = trimmed.split(/[\n,]+/).map(n => n.trim()).filter(n => n.length > 0);
    const newParticipants = [...participants];
    names.forEach(n => {
      if (!newParticipants.find(p => p.pseudo === n)) {
        newParticipants.push({ pseudo: n, weight: 1 });
      }
    });
    onParticipantsChange(newParticipants);
    setTextareaValue(newParticipants.map(p => p.pseudo).join('\n'));
  }, [participants, onParticipantsChange]);

  const handleSingleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addSingle(singleInput);
      setSingleInput('');
    }
  }, [singleInput, addSingle]);

  const totalWeight = participants.reduce((sum, p) => sum + p.weight, 0);

  const getProbability = (weight: number) => {
    if (totalWeight === 0) return 0;
    return (weight / totalWeight) * 100;
  };

  // Tools on the left, count and "clear all" on the right: one row, shared by
  // the plain list and the weighted editor.
  const toolsRow = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-0.5">
        <button type="button" className="entry-tool" onClick={handleShuffle} disabled={participants.length < 2} title={t.shuffle} aria-label={t.shuffle}><Shuffle className="w-4 h-4" aria-hidden="true" /></button>
        <button type="button" className="entry-tool" onClick={handleSortAZ} disabled={participants.length < 2} title={t.sortAZ} aria-label={t.sortAZ}><ArrowUpAZ className="w-4 h-4" aria-hidden="true" /></button>
        <button type="button" className="entry-tool" onClick={handleSortZA} disabled={participants.length < 2} title={t.sortZA} aria-label={t.sortZA}><ArrowDownAZ className="w-4 h-4" aria-hidden="true" /></button>
        <input ref={fileInputRef} type="file" accept=".csv,.txt,.tsv" className="hidden" onChange={handleFileImport} />
        <button type="button" className="entry-tool" onClick={() => fileInputRef.current?.click()} title={ux.importFile} aria-label={ux.importFile}><Upload className="w-4 h-4" aria-hidden="true" /></button>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-0" aria-live="polite">
        {undoList ? (
          <>
            <span className="truncate">{ux.cleared}</span>
            <button type="button" onClick={handleUndoClear} className="shrink-0 px-1.5 py-1 rounded-md font-semibold text-foreground underline underline-offset-2 hover:bg-foreground/[0.07]">{ux.undo}</button>
          </>
        ) : (
          <>
            <span className="tabular-nums truncate">{participants.length} {participants.length !== 1 ? t.participants : t.participant}</span>
            {participants.length > 0 && (
              <button type="button" className="entry-tool is-danger" onClick={handleClearAll} title={t.clearAll} aria-label={t.clearAll}><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
            )}
          </>
        )}
      </div>
    </div>
  );

  if (!isAdvanced) {
    // Simple mode — single textarea block (write directly, one name per line)
    return (
      <section className="space-y-2">
        {/* Main editable textarea — one name per line */}
        <Textarea
          placeholder={"Alice\nBruno\nClara\n..."}
          value={textareaValue}
          onChange={handleTextareaChange}
          className="min-h-[240px] text-[15px] leading-6 bg-card border-border resize-none focus:border-primary placeholder:text-muted-foreground/30"
        />

        {toolsRow}
      </section>
    );
  }

  // Weighted editor: the list, then one row per entry with its share. It sits
  // in a narrow panel, so everything is in one column.
  return (
    <section className="space-y-3">
      <Textarea
        aria-label={t.participantList}
        placeholder={t.bulkAddPlaceholder}
        value={textareaValue}
        onChange={handleTextareaChange}
        className="min-h-[130px] text-[15px] leading-6 bg-card border-border resize-none placeholder:text-muted-foreground/50"
      />
      {toolsRow}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <button type="button" onClick={handleOnePerLine} disabled={participants.length === 0} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.onePerLine}</button>
        <button type="button" onClick={handleCommaSeparated} disabled={participants.length === 0} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.commaSeparated}</button>
        <button type="button" onClick={handleRemoveDuplicates} disabled={participants.length < 2} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.removeDuplicates}</button>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium text-foreground">{t.adjustProbabilities}</p>
        {participants.length === 0 ? (
          <p className="py-3 text-sm text-muted-foreground">{t.addParticipantsLeft}</p>
        ) : (
          <div className="max-h-[280px] overflow-y-auto border-t border-border">
            {participants.slice(0, 100).map((participant, index) => (
              <div key={`${participant.pseudo}-${index}`} className="border-b border-border">
                <div className="flex items-center justify-between gap-2 py-2">
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                    aria-expanded={expandedIndex === index}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    {expandedIndex === index ? <ChevronUp className="w-3.5 h-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
                    <span className="truncate text-sm text-foreground">{participant.pseudo}</span>
                  </button>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{getProbability(participant.weight).toFixed(1)}%</span>
                  <button type="button" onClick={() => handleRemove(index)} aria-label={`${t.clearAll}: ${participant.pseudo}`} className="entry-tool is-danger" style={{ width: "1.75rem", height: "1.75rem" }}>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                {expandedIndex === index && (
                  <div className="pb-3 space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{t.weight}: {participant.weight}</span>
                      <span>{t.probability}: {getProbability(participant.weight).toFixed(2)}%</span>
                    </div>
                    <Slider value={[participant.weight]} onValueChange={([value]: number[]) => handleWeightChange(index, value)} min={1} max={100} step={1} className="w-full" />
                  </div>
                )}
              </div>
            ))}
            {participants.length > 100 && <div className="text-center text-xs text-muted-foreground py-2">+{participants.length - 100} {t.moreParticipants}</div>}
          </div>
        )}
      </div>
    </section>
  );
};

export default ParticipantInput;
