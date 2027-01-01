import { type CSSProperties, type ClipboardEvent, type ReactNode, useState, useCallback, useEffect, useId, useMemo, useRef, ChangeEvent, KeyboardEvent } from "react";
import { parseListText, type ImportedEntry } from "@/lib/importList";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Trash2, ChevronDown, ChevronUp, X,
  ArrowUpAZ, ArrowDownAZ, Shuffle
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";
import ImportListButton from "@/components/ImportListButton";
import { isPublishedSheetLink, isSheetLink, readSheet, type SheetError } from "@/lib/sheetLink";
import { worldNames } from "@/i18n/worldNames";
import { panelWords } from "@/i18n/panelWords";
import { recentWords } from "@/i18n/recentWords";
import { leanWords } from "@/i18n/leanWords";
import { guideWords } from "@/i18n/guideWords";
import { NamePaper, type Notice } from "@/components/NamePaper";
import { Choice } from "@/components/LeanBits";
import { chanceWords } from "@/i18n/chanceWords";
import { hasPercent, readChances, type ChanceEntry } from "@/lib/chanceText";

export interface ParticipantEntry {
  pseudo: string;
  weight: number;
}

// Shown for a few seconds after "clear all", so a slip of the finger does not
// cost a 200-name list.
const UNDO_TEXT: Record<string, { cleared: string; undo: string; importFile: string }> = {
  en: { cleared: "List cleared.", undo: "Undo", importFile: "Import a file (CSV, TXT, Excel)" },
  fr: { cleared: "Liste effacée.", undo: "Annuler", importFile: "Importer un fichier (CSV, TXT, Excel)" },
  es: { cleared: "Lista borrada.", undo: "Deshacer", importFile: "Importar un archivo (CSV, TXT, Excel)" },
  pt: { cleared: "Lista apagada.", undo: "Desfazer", importFile: "Importar um arquivo (CSV, TXT, Excel)" },
  it: { cleared: "Elenco cancellato.", undo: "Annulla", importFile: "Importa un file (CSV, TXT, Excel)" },
  de: { cleared: "Liste geleert.", undo: "Rückgängig", importFile: "Datei importieren (CSV, TXT, Excel)" },
};

// Under the box when the page uses only the first names of the list (the
// bottle seats 20 players). The text stays as typed.
const CAP_TEXT: Record<string, (n: number) => string> = {
  en: (n) => `Only the first ${n} are used.`,
  fr: (n) => `Seuls les ${n} premiers sont utilisés.`,
  es: (n) => `Solo se usan los ${n} primeros.`,
  pt: (n) => `Apenas os ${n} primeiros são usados.`,
  it: (n) => `Vengono usati solo i primi ${n}.`,
  de: (n) => `Nur die ersten ${n} werden verwendet.`,
};

// "participant" after a number, in the languages where it takes more forms
// than "1" and "several" (Intl.PluralRules categories). Elsewhere the
// interface's own participant / participants.
const COUNT_WORDS: Record<string, Partial<Record<Intl.LDMLPluralRule, string>>> = {
  ru: { one: "участник", few: "участника", many: "участников", other: "участника" },
  uk: { one: "учасник", few: "учасники", many: "учасників", other: "учасника" },
  cs: { one: "účastník", few: "účastníci", many: "účastníka", other: "účastníků" },
  ro: { one: "participant", few: "participanți", other: "de participanți" },
};

// A Google Sheets link pasted in the box: the names of the sheet fill the
// list, and a line under the box offers to read the sheet again (lib/sheetLink.ts).
interface SheetUi { loading: string; loaded: (n: number) => string; linked: string; refresh: string; unlink: string; share: string; empty: string; published: string; dismiss: string }
const SHEET_TEXT: Record<string, SheetUi> = {
  en: { loading: "Reading the sheet…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "entry" : "entries"} read`, linked: "Google Sheets linked", refresh: "Refresh", unlink: "Unlink", share: "This sheet could not be read. In Google Sheets, open Share and choose “Anyone with the link”, then paste the link again.", empty: "No name was found in this sheet.", published: "This link is for a sheet published to the web, which cannot be read from here. Paste the sheet's sharing link instead: in Google Sheets, open Share, choose “Anyone with the link” and copy the link.", dismiss: "Close" },
  fr: { loading: "Lecture de la feuille…", loaded: (n) => `Google Sheets : ${n} ${n > 1 ? "entrées lues" : "entrée lue"}`, linked: "Feuille Google Sheets liée", refresh: "Actualiser", unlink: "Retirer le lien", share: "Impossible de lire cette feuille. Dans Google Sheets, ouvrez Partager et choisissez « Tous les utilisateurs disposant du lien », puis recollez le lien.", empty: "Aucun nom trouvé dans cette feuille.", published: "Ce lien est celui d'une feuille publiée sur le Web\u202f: il ne peut pas être lu ici. Collez plutôt le lien de partage de la feuille\u202f: dans Google Sheets, ouvrez Partager, choisissez «\u202fTous les utilisateurs disposant du lien\u202f» et copiez le lien.", dismiss: "Fermer" },
  es: { loading: "Leyendo la hoja…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "entrada leída" : "entradas leídas"}`, linked: "Hoja de Google Sheets enlazada", refresh: "Actualizar", unlink: "Quitar el enlace", share: "No se ha podido leer esta hoja. En Google Sheets, abre Compartir y elige «Cualquier persona con el enlace», y vuelve a pegar el enlace.", empty: "No se ha encontrado ningún nombre en esta hoja.", published: "Este enlace es el de una hoja publicada en la Web y no se puede leer desde aquí. Pega en su lugar el enlace para compartir la hoja: en Google Sheets, abre Compartir, elige «Cualquier persona con el enlace» y copia el enlace.", dismiss: "Cerrar" },
  pt: { loading: "Lendo a planilha…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "entrada lida" : "entradas lidas"}`, linked: "Planilha do Google Sheets vinculada", refresh: "Atualizar", unlink: "Remover o link", share: "Não foi possível ler esta planilha. No Google Sheets, abra Compartilhar e escolha “Qualquer pessoa com o link”, depois cole o link de novo.", empty: "Nenhum nome encontrado nesta planilha.", published: "Este link é o de uma planilha publicada na Web e não pode ser lido aqui. Em vez disso, cole o link de compartilhamento da planilha: no Google Sheets, abra Compartilhar, escolha “Qualquer pessoa com o link” e copie o link.", dismiss: "Fechar" },
  de: { loading: "Tabelle wird gelesen…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "Eintrag" : "Einträge"} gelesen`, linked: "Google-Sheets-Tabelle verknüpft", refresh: "Aktualisieren", unlink: "Link entfernen", share: "Diese Tabelle konnte nicht gelesen werden. Öffne in Google Sheets „Freigeben“ und wähle „Jeder, der über den Link verfügt“, dann füge den Link noch einmal ein.", empty: "In dieser Tabelle wurde kein Name gefunden.", published: "Dieser Link gehört zu einer im Web veröffentlichten Tabelle und lässt sich von hier aus nicht lesen. Füge stattdessen den Freigabelink der Tabelle ein: Öffne in Google Sheets „Freigeben“, wähle „Jeder, der über den Link verfügt“ und kopiere den Link.", dismiss: "Schließen" },
  it: { loading: "Lettura del foglio…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "voce letta" : "voci lette"}`, linked: "Foglio Google Sheets collegato", refresh: "Aggiorna", unlink: "Rimuovi il link", share: "Impossibile leggere questo foglio. In Google Sheets apri Condividi e scegli «Chiunque abbia il link», poi incolla di nuovo il link.", empty: "Nessun nome trovato in questo foglio.", published: "Questo link è quello di un foglio pubblicato sul Web e da qui non si può leggere. Incolla al suo posto il link di condivisione del foglio: in Google Sheets apri Condividi, scegli «Chiunque abbia il link» e copia il link.", dismiss: "Chiudi" },
  nl: { loading: "Blad wordt gelezen…", loaded: (n) => `Google Sheets: ${n} ${n === 1 ? "naam" : "namen"} gelezen`, linked: "Google Sheets-blad gekoppeld", refresh: "Vernieuwen", unlink: "Link verwijderen", share: "Dit blad kon niet worden gelezen. Open in Google Sheets Delen en kies ‘Iedereen met de link’, plak daarna de link opnieuw.", empty: "Geen naam gevonden in dit blad.", published: "Deze link is van een blad dat op internet is gepubliceerd en kan hier niet worden gelezen. Plak in plaats daarvan de deellink van het blad: open in Google Sheets Delen, kies ‘Iedereen met de link’ en kopieer de link.", dismiss: "Sluiten" },
  pl: { loading: "Wczytywanie arkusza…", loaded: (n) => `Google Sheets: wczytano ${n}`, linked: "Arkusz Google Sheets połączony", refresh: "Odśwież", unlink: "Usuń link", share: "Nie udało się odczytać tego arkusza. W Arkuszach Google otwórz Udostępnij i zezwól na dostęp każdemu, kto ma link, a potem wklej link ponownie.", empty: "W tym arkuszu nie znaleziono żadnej nazwy.", published: "To link do arkusza opublikowanego w internecie i nie da się go tutaj odczytać. Wklej zamiast niego link do udostępniania arkusza: w Arkuszach Google otwórz Udostępnij, zezwól na dostęp każdemu, kto ma link, i skopiuj link.", dismiss: "Zamknij" },
  tr: { loading: "Tablo okunuyor…", loaded: (n) => `Google Sheets: ${n} giriş okundu`, linked: "Google Sheets tablosu bağlı", refresh: "Yenile", unlink: "Bağlantıyı kaldır", share: "Bu tablo okunamadı. Google E-Tablolar'da Paylaş'ı açıp bağlantıya sahip olan herkese erişim ver, sonra bağlantıyı yeniden yapıştır.", empty: "Bu tabloda isim bulunamadı.", published: "Bu bağlantı web'de yayınlanmış bir tabloya ait ve buradan okunamıyor. Onun yerine tablonun paylaşım bağlantısını yapıştır: Google E-Tablolar'da Paylaş'ı aç, bağlantıya sahip olan herkese erişim ver ve bağlantıyı kopyala.", dismiss: "Kapat" },
};
/** Where the link of the sheet behind this page's list is kept, so "Refresh" is still there after a reload. */
const sheetKey = () => `rwp:sheet:${typeof location === "undefined" ? "" : location.pathname}`;

// The sliders of the panel's weighted list. The middle is the average chance, where every
// name stands while all are equal; the ends are 20 times less and 20 times more. On this
// scale a small move is a small change of the share, and a name is made rarer as easily as
// likelier (weights from 1 to 100 put all of them at the far left, unable to go down).
const REACH = 20;
const sliderAt = (weight: number, middle: number) =>
  weight > 0 ? Math.min(100, Math.max(0, Math.round(50 + (50 * Math.log(weight / middle)) / Math.log(REACH)))) : 0;
const weightAt = (at: number, middle: number) => Number((middle * REACH ** ((at - 50) / 50)).toPrecision(3));

/** The words after "clear all" and of the Import button, in a language (English when it has none). */
export const listWords = (lang: string) => UNDO_TEXT[lang] ?? EXTRA_UI[lang]?.undo ?? UNDO_TEXT.en;

// The example names shown in an empty box: those of the language's new wheel.

// What separates two names in the box: a new line, a comma or a semicolon
// (Postel: the lists people paste come in all three; cells copied from a
// spreadsheet, separated by tabs, are read row by row in handlePaste).
const SEPARATORS = /[\n,;]+/;

/** The chance a name starts with: the average of the others. */
const startWeight = (list: ParticipantEntry[]) => {
  const mean = list.reduce((sum, p) => sum + (Number(p.weight) || 0), 0) / (list.length || 1);
  return mean > 0 ? Number(mean.toPrecision(3)) : 1;
};

/** Two names at least, whatever separates them. */
const IS_LIST = /\S\s*[\n,;]\s*\S/;

// The names in the box, in order, each once.
const namesIn = (text: string): string[] => [...new Set(text.split(SEPARATORS).map(l => l.trim()).filter(l => l.length > 0))];

/** "Click a name to change it" (i18n/guideWords), for a screen that is touched. */
const TAP_TO_CHANGE: Record<string, string> = {
  en: "Tap a name to change it",
  fr: "Appuyez sur un nom pour le changer",
};

// ── Every line is an entry (the home tool) ──
// What is written is what is drawn: a name on seven lines has seven slices (a raffle where
// tickets are lines, two pupils with the same first name), and a line is kept whole, its
// comma too ("Dupont, Marie" is one pupil). Names separated by commas are split only where
// a list arrives on a single line: a paste, the line that adds names.
/** The lines of a text that hold something, as written. */
const wholeLines = (text: string): string[] => text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
/** Whether a name holds what separates two names elsewhere. */
const HAS_SEPARATOR = /[,;]/;
/**
 * A pasted list as the lines of the field. Several lines: as they are. A single one
 * ("Ann, Bob; Cy"): a name per line, unless `kept` (the list it joins is written
 * "Surname, First name": this line is one more of them).
 */
const pastedLines = (raw: string, kept = false): string => {
  const lines = wholeLines(raw.replace(/\r/g, "\n"));
  if (lines.length !== 1 || kept) return lines.join("\n");
  return lines[0].split(SEPARATORS).map(l => l.trim()).filter(l => l.length > 0).join("\n");
};

/**
 * A file's entries as the list of a box: one entry per row ("Smith, John"
 * stays one name: the box would split it at the comma), each name once, the
 * weight the file gives, or else the one the name had in the list.
 */
export function listFromImport(entries: ImportedEntry[], current: ParticipantEntry[], everyLine = false): ParticipantEntry[] {
  // A wheel saved from this site comes back with the chances it was saved with.
  const own = entries.some((e) => e.own);
  const seen = new Set<string>();
  const list: ParticipantEntry[] = [];
  for (const entry of entries) {
    // (every line an entry: the row as written, as often as the file has it)
    const pseudo = everyLine ? entry.pseudo.replace(/\s*[\r\n]+\s*/g, ' ').trim() : entry.pseudo.replace(/\s*[,;]\s*/g, ' ');
    if (!pseudo || (!everyLine && seen.has(pseudo))) continue;
    seen.add(pseudo);
    const existing = current.find(p => p.pseudo === pseudo);
    list.push({ pseudo, weight: entry.weight !== 1 || own ? entry.weight : existing?.weight ?? 1 });
  }
  return list;
}

/** A change of the list worth a word and a way back. `typing`: it came from the keyboard, and the visitor goes on writing. */
export interface Done { say: string; typing?: boolean; /** Stays through the spin that starts with it (the ticket's "Remove the winner and spin again"). */ lasting?: boolean }

const NO_NAMES: ReadonlySet<string> = new Set();

interface ParticipantInputProps {
  mode: "simple" | "advanced";
  participants: ParticipantEntry[];
  /** `did`: what was done, when it can be taken back (the panel offers Undo beside it). */
  onParticipantsChange: (participants: ParticipantEntry[], did?: Done) => void;
  /**
   * Giveaway pages: a paste goes to the page first (lib/giveawayEntries reads
   * comments, page copies, a post's link); it answers true when it took it,
   * with `base`, the names of the box that the paste does not replace.
   */
  onSmartPaste?: (raw: string, base: string[]) => boolean;
  /** The box shows example names: a pasted list replaces them instead of joining them. */
  exampleList?: boolean;
  /** In a workspace panel: the tools sit above the list and the list fills the panel's height. */
  fill?: boolean;
  /** While a draw runs: the list can be read and copied, not changed (every tool is off). */
  disabled?: boolean;
  /** What an empty box suggests, when the page's own examples are not names (the options of a decision wheel). */
  examples?: string[];
  /**
   * The home tool's panel: on a line, the count of the names, how to change one and what
   * the panel puts at its end (Import); then the names on their paper (NamePaper): a line
   * each, the line that adds one, and what was just done with the way back. The order of
   * the list is with the panel's settings (HomepageIsland). A weighted list is seen as its
   * names, or as a slider per name: one list on the screen, not two.
   */
  panel?: boolean;
  /** In the panel: the example names the visitor has not touched yet (empty: every name is theirs). */
  examplesLeft?: ReadonlySet<string>;
  /** In the panel: said at the foot of the list (what was just done, what is left to do). */
  notice?: Notice | null;
  /** In the panel: something to say that changed nothing ("Already in the list: Paul"). */
  onSay?: (say: string) => void;
  /** In the panel: how many names there are, as the language writes it. */
  count?: string;
  /** In the panel: the paint of slice i of n. */
  paint?: (i: number, n: number) => string;
  /** In the panel: what stands at the end of the label's line (Import). */
  labelEnd?: ReactNode;
  /**
   * In the panel: a list written with its percentages ("Alice 30 %"), as names
   * and chances. Pasted, it is taken at once when nothing else can be meant;
   * otherwise a line under the list offers it. Left out: names are names.
   */
  onChances?: (entries: ParticipantEntry[]) => void;
  /**
   * In the panel: every line of the list is an entry of its own. A name written twice
   * has two slices, and a line keeps its commas. Left out: each name counts once, and
   * commas separate names (the pages that say so: giveaways, the elimination wheel).
   */
  everyLine?: boolean;
}

const ParticipantInput = ({ mode, participants, onParticipantsChange, onSmartPaste, exampleList = false, fill = false, disabled = false, examples, panel = false, labelEnd, count, paint, onChances, examplesLeft, notice = null, onSay, everyLine = false }: ParticipantInputProps) => {
  const { t, language } = useLanguage();
  const ux = listWords(language);
  const pw = panelWords(language);
  const gw = guideWords(language);
  const fieldId = useId();
  const capText = CAP_TEXT[language] ?? CAP_TEXT.en;
  const sx = SHEET_TEXT[language] ?? SHEET_TEXT.en;
  const placeholder = [...(examples?.slice(0, 3) ?? worldNames(language).slice(0, 3)), "..."].join("\n");
  // Shares as the language writes them ("12,5 %", "12.5%"…).
  const percent = useMemo(() => {
    const format = (digits: number) => {
      try { return new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: digits }); }
      catch { return new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: digits }); }
    };
    return { row: format(1), detail: format(2) };
  }, [language]);
  const countWord = (n: number): string => {
    const forms = COUNT_WORDS[language];
    if (forms) {
      try {
        const word = forms[new Intl.PluralRules(language).select(n)];
        if (word) return word;
      } catch { /* the plain forms below */ }
    }
    return n !== 1 ? t.participants : t.participant;
  };
  // (the list it is given at first is in the field from the first moment, in the page's own HTML too)
  const [textareaValue, setTextareaValue] = useState(() => participants.map((p) => p.pseudo).join("\n"));
  const [undoList, setUndoList] = useState<ParticipantEntry[] | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [singleInput, setSingleInput] = useState("");
  const singleInputRef = useRef<HTMLInputElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  // The names this box last handed to the page, and when: tells a page that
  // kept only the first of them from a list changed elsewhere.
  const sentRef = useRef<{ names: string[]; at: number } | null>(null);
  // The page uses only the first `usedCount` names of the box.
  const [usedCount, setUsedCount] = useState<number | null>(null);
  const emit = useCallback((list: ParticipantEntry[], did?: Done) => {
    sentRef.current = { names: list.map(p => p.pseudo), at: Date.now() };
    onParticipantsChange(list, did);
  }, [onParticipantsChange]);

  const isAdvanced = mode === "advanced";

  // Parse textarea content to participants
  const parseParticipants = useCallback((text: string): ParticipantEntry[] => {
    if (everyLine) {
      // A line is an entry. What did not change keeps its chance: the lines before the
      // change and those after it are the entries they were (two lines of one name may
      // differ). Between them, a line rewritten keeps its place's chance, a line known
      // there takes its own back, a new one starts at the average (1 out of the panel).
      const lines = wholeLines(text);
      const old = participants;
      let head = 0;
      while (head < lines.length && head < old.length && lines[head] === old[head].pseudo) head++;
      let tail = 0;
      while (tail < lines.length - head && tail < old.length - head && lines[lines.length - 1 - tail] === old[old.length - 1 - tail].pseudo) tail++;
      const was = old.slice(head, old.length - tail);
      const now = lines.slice(head, lines.length - tail);
      const spare = new Map<string, ParticipantEntry[]>();
      was.forEach((p) => { const same = spare.get(p.pseudo); if (same) same.push(p); else spare.set(p.pseudo, [p]); });
      const start = panel ? startWeight(old) : 1;
      const between = now.map((pseudo, i): ParticipantEntry => {
        const known = spare.get(pseudo)?.shift();
        if (known) return known;
        return now.length === was.length ? { ...was[i], pseudo } : { pseudo, weight: start };
      });
      return [...old.slice(0, head), ...between, ...old.slice(old.length - tail)];
    }
    // Split by newlines, commas or semicolons
    const lines = text.split(SEPARATORS).map(line => line.trim()).filter(line => line.length > 0);
    // Remove duplicates while preserving order
    const unique = [...new Set(lines)];
    const known = new Map(participants.map(p => [p.pseudo, p.weight]));
    // In the panel, a name being rewritten keeps its chance (as many names as before, one of
    // them new: its place is the same), and a new one starts at the average, the middle of
    // its slider. Elsewhere a name that was not there weighs 1.
    const rewritten = unique.length === participants.length && unique.filter(n => !known.has(n)).length === 1;
    const start = panel ? startWeight(participants) : 1;
    return unique.map((pseudo, i) => ({ pseudo, weight: known.get(pseudo) ?? (panel && rewritten ? participants[i].weight : start) }));
  }, [participants, panel, everyLine]);

  // Handle textarea changes
  const handleTextareaChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const text = e.target.value;
    setTextareaValue(text);
    setUndoList(null); // typing again means the cleared list is no longer wanted
    const parsed = parseParticipants(text);
    // (all the names selected, then one key: they are gone. The panel says so, with the way back.)
    const lost = participants.length - parsed.length;
    emit(parsed, panel && !exampleList && lost > 1 ? { say: gw.removedN(lost), typing: true } : undefined);
  }, [parseParticipants, emit, disabled, panel, exampleList, participants.length, gw]);

  const applyText = useCallback((text: string, did?: Done) => {
    if (disabled) return;
    setTextareaValue(text);
    setUndoList(null);
    emit(parseParticipants(text), did);
  }, [parseParticipants, emit, disabled]);
  // In the panel, a list that takes the place of the one there: said, with the way back.
  const swapped = useMemo<Done | undefined>(
    () => (panel && participants.length > 0 ? { say: exampleList ? gw.exOut : gw.replaced } : undefined),
    [panel, participants.length === 0, exampleList, gw], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ── A list kept in Google Sheets ──
  // "idle": a link remembered from an earlier visit, or a reply that came
  // back while a draw was running: nothing was read, Refresh reads it.
  const [sheet, setSheet] = useState<{ link: string; state: "loading" | "ok" | "idle" | SheetError; count: number } | null>(null);
  const sheetRun = useRef(0);
  // (The import itself is declared further down: it reads the list as it stands at that moment.)
  const importRef = useRef<(entries: ImportedEntry[]) => number>(() => 0);
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  useEffect(() => {
    try {
      const link = localStorage.getItem(sheetKey());
      if (link && isSheetLink(link)) setSheet({ link, state: isPublishedSheetLink(link) ? "published" : "idle", count: 0 });
    } catch { /* private mode */ }
  }, []);
  const loadSheet = useCallback(async (link: string) => {
    if (disabledRef.current) return;
    const run = ++sheetRun.current;
    setUndoList(null);
    setSheet({ link, state: "loading", count: 0 });
    const result = await readSheet(link);
    if (run !== sheetRun.current) return; // unlinked, or asked again, in the meantime
    if ("error" in result) { setSheet({ link, state: result.error, count: 0 }); return; }
    if (disabledRef.current) { setSheet({ link, state: "idle", count: 0 }); return; }
    const count = importRef.current(result.entries);
    setSheet({ link, state: count > 0 ? "ok" : "empty", count });
    try { localStorage.setItem(sheetKey(), link); } catch { /* private mode, storage full */ }
  }, []);
  const unlinkSheet = useCallback(() => {
    sheetRun.current++;
    setSheet(null);
    try { localStorage.removeItem(sheetKey()); } catch { /* private mode */ }
  }, []);

  // The percentages of a list become chances, and leave the names.
  const takeChances = useCallback((entries: ChanceEntry[]) => {
    if (!onChances || disabledRef.current) return;
    setUndoList(null);
    setTextareaValue(entries.map((e) => e.pseudo).join("\n"));
    onChances(entries.map((e) => ({ pseudo: e.pseudo, weight: e.weight })));
  }, [onChances]);
  // (asked at each letter: a list without the sign is not read at all)
  const chancesInText = useMemo(
    () => (onChances && hasPercent(textareaValue) ? readChances(textareaValue) : null),
    [onChances, textareaValue],
  );

  /**
   * A list that is pasted, `base` being the names that stay. True when it was read here (a
   * sheet's address, comments, percentages, cells); otherwise it is the text it looks like.
   */
  const takePaste = useCallback((raw: string, base: string[]): boolean => {
    // The address of a Google Sheets file: its names, not the address, go in the list.
    if (isSheetLink(raw)) {
      void loadSheet(raw.trim());
      return true;
    }
    if (onSmartPaste?.(raw, base)) {
      setUndoList(null);
      return true;
    }
    // "Alice 30 %", or a table of names and numbers, on its own in the box
    if (onChances && base.length === 0) {
      const read = readChances(raw, true);
      if (read?.sure) {
        takeChances(read.entries);
        return true;
      }
    }
    // Cells copied from Excel or Google Sheets arrive separated by tabs: one
    // entry per row (the name column), not one per cell.
    if (raw.includes("\t")) {
      const rows = parseListText(raw).map(r => (everyLine ? r.pseudo.replace(/\s*[\r\n]+\s*/g, ' ').trim() : r.pseudo.replace(/\s*[,;]\s*/g, ' '))).filter(Boolean);
      if (rows.length > 0) {
        const seen = new Set(base.map(l => l.toLowerCase()));
        // (every line an entry: the rows as they are, as often as the sheet has them)
        const added = everyLine ? rows : rows.filter(r => !seen.has(r.toLowerCase()) && seen.add(r.toLowerCase()));
        applyText([...base, ...added].join("\n"), base.length === 0 ? swapped : undefined);
        return true;
      }
    }
    return false;
  }, [applyText, onSmartPaste, loadSheet, onChances, takeChances, swapped, everyLine]);

  // A list pasted over the example names replaces them. On a giveaway page the
  // page reads the paste first (comments, a page copy, a post's link).
  const handlePaste = useCallback((e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const raw = e.clipboardData.getData("text/plain");
    if (!raw) return;
    const box = e.currentTarget;
    const before = box.value;
    // What stays in the box: the names outside the selection the paste replaces.
    const kept = box.selectionStart === box.selectionEnd ? before : before.slice(0, box.selectionStart) + "\n" + before.slice(box.selectionEnd);
    const base = exampleList ? [] : everyLine ? wholeLines(kept) : kept.split(SEPARATORS).map(l => l.trim()).filter(Boolean);
    if (takePaste(raw, base)) { e.preventDefault(); return; }
    // (over the examples; in the panel, over the whole of one's own list too)
    if ((exampleList || (panel && base.length === 0)) && IS_LIST.test(raw)) {
      e.preventDefault();
      // (every line an entry: names that come on one line, "Ann, Bob, Cy", take a line each)
      applyText(everyLine ? pastedLines(raw) : raw.trim(), swapped);
    }
  }, [exampleList, applyText, takePaste, disabled, panel, swapped, everyLine]);

  const sheetLine = sheet && (
    <div className="sheet-line" role="status">
      <p className={sheet.state === "share" || sheet.state === "empty" || sheet.state === "published" ? "sheet-line-text is-error" : "sheet-line-text"}>
        {sheet.state === "loading" ? sx.loading
          : sheet.state === "ok" ? sx.loaded(sheet.count)
          : sheet.state === "share" ? sx.share
          : sheet.state === "empty" ? sx.empty
          : sheet.state === "published" ? sx.published
          : sx.linked}
      </p>
      <div className="sheet-line-actions">
        {/* a published link is never read: reading it again would say the same */}
        {sheet.state !== "loading" && sheet.state !== "published" && (
          <button type="button" disabled={disabled} className="sheet-line-main" onClick={() => void loadSheet(sheet.link)}>{sx.refresh}</button>
        )}
        <button type="button" onClick={unlinkSheet}>{sheet.state === "published" ? sx.dismiss : sx.unlink}</button>
      </div>
    </div>
  );

  // Keep the box in step with the wheel. The list can change from outside this
  // component (shared link, file import, a winner removed after a spin, another
  // wheel tab): when it no longer matches what the box contains, rewrite the
  // box. While the user is typing, both sides come from the same text, so
  // nothing is overwritten under the cursor. A page that keeps only the first
  // names it was given (the bottle seats 20) answers with the start of the
  // list this box just sent: the text stays as typed and a line under the box
  // says how many are used.
  useEffect(() => {
    const sent = sentRef.current;
    sentRef.current = null;
    const fromText = everyLine ? wholeLines(textareaValue) : namesIn(textareaValue);
    const names = participants.map(p => p.pseudo);
    const same = fromText.length === names.length && fromText.every((n, i) => n === names[i]);
    if (same) { setUsedCount(null); return; }
    const capped = !!sent && Date.now() - sent.at < 2000
      && names.length > 0 && names.length < sent.names.length
      && fromText.length === sent.names.length && fromText.every((n, i) => n === sent.names[i])
      && names.every((n, i) => n === sent.names[i]);
    if (capped) { setUsedCount(names.length); return; }
    setUsedCount(null);
    setTextareaValue(names.join('\n'));
    // A list that came from elsewhere (a file, another wheel, a name drawn out):
    // the list cleared before it is no longer the one to bring back.
    setUndoList(null);
  }, [participants]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sort A-Z - works on participants prop (works even if textarea was never typed in)
  const handleSortAZ = useCallback(() => {
    if (disabled) return;
    if (participants.length < 2) return;
    const sorted = [...participants].sort((a, b) => a.pseudo.localeCompare(b.pseudo));
    emit(sorted);
    setTextareaValue(sorted.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

  // Sort Z-A
  const handleSortZA = useCallback(() => {
    if (disabled) return;
    if (participants.length < 2) return;
    const sorted = [...participants].sort((a, b) => b.pseudo.localeCompare(a.pseudo));
    emit(sorted);
    setTextareaValue(sorted.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

  // Shuffle
  const handleShuffle = useCallback(() => {
    if (disabled) return;
    if (participants.length < 2) return;
    const shuffled = [...participants];
    // Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    emit(shuffled);
    setTextareaValue(shuffled.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

  // Format: one per line - splits by spaces/commas and puts each name on new line
  const handleOnePerLine = useCallback(() => {
    if (disabled) return;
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
    emit(newParticipants);
  }, [textareaValue, participants, emit, disabled]);

  // Format: comma separated - splits by spaces/newlines and joins with commas
  const handleCommaSeparated = useCallback(() => {
    if (disabled) return;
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
    emit(newParticipants);
  }, [textareaValue, participants, emit, disabled]);

  // Remove duplicates
  const handleRemoveDuplicates = useCallback(() => {
    if (disabled) return;
    const seen = new Set<string>();
    const unique = participants.filter(p => {
      const lower = p.pseudo.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });
    emit(unique, panel ? { say: gw.removedN(participants.length - unique.length) } : undefined);
    setTextareaValue(unique.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled, panel, gw]);

  // How many names of the list repeat another, capitals aside (the panel offers to take them off).
  const repeats = useMemo(() => {
    if (!panel) return 0;
    return participants.length - new Set(participants.map((p) => p.pseudo.toLowerCase())).size;
  }, [panel, participants]);

  const handleWeightChange = useCallback((index: number, weight: number) => {
    if (disabled) return;
    const updated = [...participants];
    updated[index] = { ...updated[index], weight };
    emit(updated);
  }, [participants, emit, disabled]);

  const handleRemove = useCallback((index: number) => {
    if (disabled) return;
    const updated = participants.filter((_, i) => i !== index);
    emit(updated);
    setTextareaValue(updated.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

  const handleClearAll = useCallback(() => {
    if (disabled) return;
    if (participants.length > 0) {
      setUndoList(participants);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoList(null), 8000);
    }
    emit([]);
    setTextareaValue("");
  }, [participants, emit, disabled]);

  const handleUndoClear = useCallback(() => {
    if (disabled) return;
    if (!undoList) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    emit(undoList);
    setTextareaValue(undoList.map(p => p.pseudo).join('\n'));
    setUndoList(null);
  }, [undoList, emit, disabled]);

  useEffect(() => () => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, []);

  // ── The panel's list (NamePaper): a line off, a name more, all of them off ──
  const closeHoles = () => {
    if (disabled) return;
    const full = textareaValue.split("\n").filter((line) => line.trim());
    if (full.length < textareaValue.split("\n").length) setTextareaValue(full.join("\n"));
  };
  const removeLine = (i: number) => {
    if (disabled) return;
    const lines = textareaValue.split("\n");
    const [gone] = lines.splice(i, 1);
    const next = lines.join("\n");
    setTextareaValue(next);
    emit(parseParticipants(next), { say: gw.removed((gone ?? "").trim()) });
  };
  /** The names written on the last line join the list (or take the place of the examples). */
  const addNames = (typed: string): boolean => {
    if (disabled) return false;
    const base = exampleList ? [] : participants;
    const had = new Set(base.map((p) => p.pseudo.toLowerCase()));
    // (every line an entry: in a list written "Surname, First name", what is typed is one more of them)
    const kept = everyLine && base.some((p) => HAS_SEPARATOR.test(p.pseudo));
    const written = (kept ? [typed] : typed.split(SEPARATORS)).map((n) => n.trim()).filter(Boolean);
    // (and a name may be written again: another ticket, another pupil of that name)
    const more = everyLine ? written : written.filter((n) => !had.has(n.toLowerCase()) && had.add(n.toLowerCase()));
    if (more.length === 0) {
      if (written[0]) onSay?.(gw.already(written[0]));
      return false;
    }
    const weight = startWeight(base);
    setTextareaValue([...(exampleList ? [] : [textareaValue.trimEnd()]), ...more].filter(Boolean).join("\n"));
    emit([...base, ...more.map((pseudo) => ({ pseudo, weight }))], exampleList ? { say: gw.exOut } : undefined);
    return true;
  };
  /** A list pasted on the last line: read as it is in the field. One name alone is left to the line. */
  const addPaste = (raw: string): boolean => {
    if (disabled || !raw.trim()) return false;
    const base = exampleList ? [] : participants.map((p) => p.pseudo);
    if (takePaste(raw, base)) return true;
    if (!IS_LIST.test(raw)) return false;
    const pasted = everyLine ? pastedLines(raw, base.some((name) => HAS_SEPARATOR.test(name))) : raw.trim();
    applyText([...base, pasted].join("\n"), base.length === 0 ? swapped : undefined);
    return true;
  };
  const emptyList = () => {
    if (disabled || participants.length === 0) return;
    setTextareaValue("");
    emit([], { say: ux.cleared });
  };

  // A list from a file (the Import button reads it: lib/importList.ts). A
  // table gives one entry per row: its name column, and its weights when a
  // column holds them. The file's list replaces the one in the box.
  const handleFileImport = useCallback((entries: ImportedEntry[]): number => {
    if (disabled) return 0;
    const parsed = listFromImport(entries, participants, everyLine);
    if (parsed.length > 0) {
      // A wheel saved with chances that differ comes back with them, shown.
      if (onChances && entries.some((e) => e.own) && parsed.some((p) => p.weight !== parsed[0].weight)) takeChances(parsed);
      else {
        emit(parsed, swapped);
        setTextareaValue(parsed.map(p => p.pseudo).join('\n'));
      }
    }
    return parsed.length;
  }, [participants, emit, disabled, swapped, everyLine, onChances, takeChances]);

  importRef.current = handleFileImport;

  // Add a single participant by name
  const addSingle = useCallback((name: string) => {
    if (disabled) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    // Handle paste of multiple names (newline, comma or semicolon separated)
    const names = trimmed.split(SEPARATORS).map(n => n.trim()).filter(n => n.length > 0);
    const newParticipants = [...participants];
    names.forEach(n => {
      if (!newParticipants.find(p => p.pseudo === n)) {
        newParticipants.push({ pseudo: n, weight: 1 });
      }
    });
    emit(newParticipants);
    setTextareaValue(newParticipants.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

  const handleSingleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addSingle(singleInput);
      setSingleInput('');
    }
  }, [singleInput, addSingle]);

  const totalWeight = participants.reduce((sum, p) => sum + p.weight, 0);

  // An entry's chance, from 0 to 1.
  const share = (weight: number) => (totalWeight === 0 ? 0 : weight / totalWeight);

  const capLine = usedCount !== null && (
    <p className="text-xs text-muted-foreground" role="status">{capText(usedCount)}</p>
  );

  // Tools on the left, count and "clear all" on the right: one row, shared by
  // the plain list and the weighted editor.
  const toolsRow = (
    <div className="entry-row flex items-center justify-between gap-2">
      <div className="flex items-center gap-0.5">
        <button type="button" className="entry-tool" onClick={handleShuffle} disabled={disabled || participants.length < 2} title={t.shuffle} aria-label={t.shuffle}><Shuffle className="w-4 h-4" aria-hidden="true" /></button>
        <button type="button" className="entry-tool" onClick={handleSortAZ} disabled={disabled || participants.length < 2} title={t.sortAZ} aria-label={t.sortAZ}><ArrowUpAZ className="w-4 h-4" aria-hidden="true" /></button>
        <button type="button" className="entry-tool" onClick={handleSortZA} disabled={disabled || participants.length < 2} title={t.sortZA} aria-label={t.sortZA}><ArrowDownAZ className="w-4 h-4" aria-hidden="true" /></button>
        <ImportListButton onImport={handleFileImport} label={t.navImport} title={ux.importFile} disabled={disabled} />
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-0" aria-live="polite">
        {undoList ? (
          <>
            <span className="truncate">{ux.cleared}</span>
            <button type="button" onClick={handleUndoClear} disabled={disabled} className="shrink-0 px-1.5 py-1 rounded-md font-semibold text-foreground underline underline-offset-2 hover:bg-foreground/[0.07] disabled:opacity-40">{ux.undo}</button>
          </>
        ) : (
          <>
            {/* On a narrow panel the number stays and its word goes (system.css). */}
            <span className="entry-count tabular-nums" title={`${participants.length} ${countWord(participants.length)}`}>
              {participants.length}<span className="entry-count-word"> {countWord(participants.length)}</span>
            </span>
            {participants.length > 0 && (
              <button type="button" className="entry-tool is-danger" onClick={handleClearAll} disabled={disabled} title={t.clearAll} aria-label={t.clearAll}><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
            )}
          </>
        )}
      </div>
    </div>
  );

  // The panel: what the list may need, under the names, only when it does. (What was done
  // is said on the paper; and here, in a region that stays in the page, for a screen reader.)
  const panelTools = (
    <>
      <p className="sr-only" role="status">{notice?.say ?? ""}</p>
      {/* A name that repeats another ("Léa" and "léa"; on the home tool, where every
          line is an entry, the same name written again): offered then, and only then. */}
      {repeats > 0 && (
        <button type="button" className="pn-link" onClick={handleRemoveDuplicates} disabled={disabled}>
          {t.removeDuplicates} ({repeats})
        </button>
      )}
      {chancesInText && (
        <button type="button" className="pn-link" onClick={() => takeChances(chancesInText.entries)} disabled={disabled}>
          {recentWords(language).asChances}
        </button>
      )}
    </>
  );

  const [seen, setSeen] = useState<"names" | "odds">("odds");
  const seenId = useId();
  // (the middle of the sliders does not move while they are used: the finger keeps its knob)
  const weightsKey = panel && isAdvanced ? participants.map((p) => p.weight).join() : "";
  const held = useRef<{ key: string; middle: number } | null>(null);
  const middle = held.current && held.current.key === weightsKey ? held.current.middle : totalWeight / Math.max(1, participants.length) || 1;
  const slide = (index: number, at: number) => {
    const weight = weightAt(at, middle);
    held.current = { key: participants.map((p, i) => (i === index ? weight : p.weight)).join(), middle };
    handleWeightChange(index, weight);
  };
  const oddsShown = isAdvanced && seen === "odds" && participants.length > 0;
  const labelRow = (
    <div className="pn-label-row">
      {count !== undefined && <span className="pn-count" aria-hidden="true">{count}</span>}
      {isAdvanced ? (
        <>
          <span id={seenId} className="sr-only">{t.participantList}</span>
          <Choice<"names" | "odds">
            value={seen}
            options={[{ value: "names", label: leanWords(language).names }, { value: "odds", label: chanceWords(language).label }]}
            onChange={setSeen}
            labelledBy={seenId}
          />
        </>
      ) : (
        <label htmlFor={fieldId} className="pn-label">
          {participants.length === 0 ? pw.listLabel
            // (a finger taps: said so where the page has the words for it)
            : TAP_TO_CHANGE[language] ? <><span className="by-mouse">{gw.change}</span><span className="by-touch">{TAP_TO_CHANGE[language]}</span></>
            : gw.change}
        </label>
      )}
      {!oddsShown && labelEnd}
    </div>
  );
  if (panel) {
    return (
      <section className="ws-fill pn-list">
        {labelRow}
        <NamePaper
          words={gw}
          text={textareaValue}
          onType={handleTextareaChange}
          onPaste={handlePaste}
          onLeave={closeHoles}
          onRemoveLine={removeLine}
          onAdd={addNames}
          onAddPaste={addPaste}
          examples={examplesLeft ?? NO_NAMES}
          fieldId={fieldId}
          fieldLabel={isAdvanced ? pw.listLabel : undefined}
          disabled={disabled}
          paint={paint}
          everyLine={everyLine}
          notice={notice}
          // (offered once the names are the visitor's: the examples leave by themselves)
          clear={participants.length > 0 && !exampleList ? { word: pw.clear, label: t.clearAll, onClear: emptyList } : undefined}
        >
          {/* The weighted list: a line per name, its paint, its share, and the slider that sets
              it, filled with the same paint (the longest bar is the likeliest name). */}
          {oddsShown && (
            <ul className="pn-odds" aria-label={t.adjustProbabilities}>
              {participants.slice(0, 200).map((p, i) => {
                const at = sliderAt(p.weight, middle);
                return (
                  <li key={`${p.pseudo}-${i}`} style={{ "--paint": paint?.(i, participants.length) } as CSSProperties}>
                    <span className="pn-odds-name">{p.pseudo}</span>
                    <span className="pn-odds-share">{percent.row.format(share(p.weight))}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={at}
                      disabled={disabled}
                      aria-label={`${p.pseudo}, ${t.probability}`}
                      aria-valuetext={percent.detail.format(share(p.weight))}
                      style={{ "--at": `${at}%` } as CSSProperties}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => slide(i, Number(e.target.value))}
                    />
                  </li>
                );
              })}
              {participants.length > 200 && <li className="pn-odds-more">+{participants.length - 200} {t.moreParticipants}</li>}
            </ul>
          )}
        </NamePaper>
        {capLine}
        {panelTools}
        {sheetLine}
      </section>
    );
  }

  if (!isAdvanced) {
    // Simple mode — single textarea block (write directly, one name per line)
    return (
      <section className={fill ? "ws-fill gap-2" : "space-y-2"}>
        {fill && toolsRow}
        {/* Main editable textarea — one name per line */}
        <Textarea
          aria-label={t.participantList}
          placeholder={placeholder}
          value={textareaValue}
          onChange={handleTextareaChange}
          onPaste={handlePaste}
          readOnly={disabled}
          aria-disabled={disabled || undefined}
          spellCheck={false}
          className={`${fill ? "" : "min-h-[240px] "}text-[15px] leading-6 text-foreground bg-card border-border resize-none focus:border-primary placeholder:text-muted-foreground/40`}
        />
        {capLine}

        {!fill && toolsRow}
        {sheetLine}
      </section>
    );
  }

  // Weighted editor of the other tools: the list, then one row per entry with its share.
  // It sits in a narrow panel, so everything is in one column.
  return (
    <section className="space-y-3">
      <Textarea
        aria-label={t.participantList}
        placeholder={t.bulkAddPlaceholder}
        value={textareaValue}
        onChange={handleTextareaChange}
        onPaste={handlePaste}
        readOnly={disabled}
        aria-disabled={disabled || undefined}
        className="min-h-[130px] text-[15px] leading-6 bg-card border-border resize-none placeholder:text-muted-foreground/50"
      />
      {capLine}
      {toolsRow}
      {sheetLine}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <button type="button" onClick={handleOnePerLine} disabled={disabled || participants.length === 0} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.onePerLine}</button>
        <button type="button" onClick={handleCommaSeparated} disabled={disabled || participants.length === 0} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.commaSeparated}</button>
        <button type="button" onClick={handleRemoveDuplicates} disabled={disabled || participants.length < 2} className="text-muted-foreground hover:text-foreground underline underline-offset-2 disabled:opacity-40 disabled:no-underline">{t.removeDuplicates}</button>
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
                    disabled={disabled}
                    aria-expanded={expandedIndex === index}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    {expandedIndex === index ? <ChevronUp className="w-3.5 h-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
                    <span className="truncate text-sm text-foreground">{participant.pseudo}</span>
                  </button>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{percent.row.format(share(participant.weight))}</span>
                  <button type="button" onClick={() => handleRemove(index)} disabled={disabled} aria-label={`${t.clearAll}: ${participant.pseudo}`} className="entry-tool is-danger" style={{ width: "1.75rem", height: "1.75rem" }}>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                {expandedIndex === index && (
                  <div className="pb-3 space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{t.weight}: {participant.weight}</span>
                      <span>{t.probability}: {percent.detail.format(share(participant.weight))}</span>
                    </div>
                    <Slider value={[participant.weight]} onValueChange={([value]: number[]) => handleWeightChange(index, value)} disabled={disabled} min={1} max={100} step={1} className="w-full" />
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
