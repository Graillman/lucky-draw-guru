import { type ClipboardEvent, type MouseEvent, useState, useCallback, useEffect, useId, useMemo, useRef, ChangeEvent, KeyboardEvent } from "react";
import { parseListText, type ImportedEntry } from "@/lib/importList";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Trash2, ChevronDown, ChevronUp, X,
  ArrowUpAZ, ArrowDownAZ, ArrowDownZA, Shuffle, RotateCcw
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { analyzePaste } from "@/lib/extractHandles";
import type { IgPaste } from "@/lib/instagramComments";
import { EXTRA_UI } from "@/i18n/extra";
import ImportListButton from "@/components/ImportListButton";
import { isPublishedSheetLink, isSheetLink, readSheet, type SheetError } from "@/lib/sheetLink";
import { worldNames } from "@/i18n/worldNames";
import { panelWords } from "@/i18n/panelWords";

export interface ParticipantEntry {
  pseudo: string;
  weight: number;
}

// Report shown after a page copy was cleaned up into a list of @usernames.
const PASTE_TEXT: Record<string, { found: (n: number) => string; repeats: (n: number) => string; host: (h: string) => string; postAuthor: (h: string) => string; putBack: string; keepRaw: string; dismiss: string }> = {
  en: { found: n => `${n} accounts found`, repeats: n => `${n} ${n === 1 ? "repeat" : "repeats"} removed`, host: h => `${h} left out: it appears on every reply, it is probably the host.`, postAuthor: h => `${h} left out: it published the post.`, putBack: "Put it back", keepRaw: "Keep the text as pasted", dismiss: "Close" },
  fr: { found: n => `${n} comptes trouvés`, repeats: n => `${n} ${n === 1 ? "doublon retiré" : "doublons retirés"}`, host: h => `${h} mis de côté : il apparaît sur chaque réponse, c'est sans doute l'organisateur.`, postAuthor: h => `${h} mis de côté : c'est l'auteur de la publication.`, putBack: "Le remettre", keepRaw: "Garder le texte collé tel quel", dismiss: "Fermer" },
  es: { found: n => `${n} cuentas encontradas`, repeats: n => `${n} ${n === 1 ? "repetida eliminada" : "repetidas eliminadas"}`, host: h => `${h} se ha dejado fuera: aparece en cada respuesta, seguramente es el organizador.`, postAuthor: h => `${h} se ha dejado fuera: es el autor de la publicación.`, putBack: "Volver a añadirla", keepRaw: "Mantener el texto tal cual", dismiss: "Cerrar" },
  pt: { found: n => `${n} contas encontradas`, repeats: n => `${n} ${n === 1 ? "repetida removida" : "repetidas removidas"}`, host: h => `${h} ficou de fora: aparece em todas as respostas, provavelmente é o organizador.`, postAuthor: h => `${h} ficou de fora: é o autor da publicação.`, putBack: "Voltar a incluir", keepRaw: "Manter o texto como foi colado", dismiss: "Fechar" },
  it: { found: n => `${n} account trovati`, repeats: n => `${n} ${n === 1 ? "doppione rimosso" : "doppioni rimossi"}`, host: h => `${h} escluso: compare in ogni risposta, probabilmente è l'organizzatore.`, postAuthor: h => `${h} escluso: è l'autore del post.`, putBack: "Rimettilo", keepRaw: "Tieni il testo così com'è", dismiss: "Chiudi" },
  de: { found: n => `${n} Konten gefunden`, repeats: n => `${n} ${n === 1 ? "Doppelung entfernt" : "Doppelungen entfernt"}`, host: h => `${h} weggelassen: erscheint bei jeder Antwort, vermutlich der Veranstalter.`, postAuthor: h => `${h} weggelassen: hat den Beitrag veröffentlicht.`, putBack: "Wieder aufnehmen", keepRaw: "Text so lassen wie eingefügt", dismiss: "Schließen" },
};

// Shown for a few seconds after "clear all", so a slip of the finger does not
// cost a 200-name list.
export const UNDO_TEXT: Record<string, { cleared: string; undo: string; importFile: string }> = {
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

/** The words after "clear all" and of the Import button, in a language (English when it has none). */
export const listWords = (lang: string) => UNDO_TEXT[lang] ?? EXTRA_UI[lang]?.undo ?? UNDO_TEXT.en;

// The example names shown in an empty box: those of the language's new wheel.

// What separates two names in the box: a new line, a comma or a semicolon
// (Postel: the lists people paste come in all three; cells copied from a
// spreadsheet, separated by tabs, are read row by row in handlePaste).
const SEPARATORS = /[\n,;]+/;

// The names in the box, in order, each once.
const namesIn = (text: string): string[] => [...new Set(text.split(SEPARATORS).map(l => l.trim()).filter(l => l.length > 0))];

/**
 * A file's entries as the list of a box: one entry per row ("Smith, John"
 * stays one name: the box would split it at the comma), each name once, the
 * weight the file gives, or else the one the name had in the list.
 */
export function listFromImport(entries: ImportedEntry[], current: ParticipantEntry[]): ParticipantEntry[] {
  const seen = new Set<string>();
  const list: ParticipantEntry[] = [];
  for (const entry of entries) {
    const pseudo = entry.pseudo.replace(/\s*[,;]\s*/g, ' ');
    if (!pseudo || seen.has(pseudo)) continue;
    seen.add(pseudo);
    const existing = current.find(p => p.pseudo === pseudo);
    list.push({ pseudo, weight: entry.weight !== 1 ? entry.weight : existing?.weight ?? 1 });
  }
  return list;
}

interface ParticipantInputProps {
  mode: "simple" | "advanced";
  participants: ParticipantEntry[];
  onParticipantsChange: (participants: ParticipantEntry[]) => void;
  /** Giveaway pages: a page copied as is (X reposts, YouTube comments…) becomes a list of @usernames. */
  smartPaste?: boolean;
  /** The box shows example names: a pasted list replaces them instead of joining them. */
  exampleList?: boolean;
  /** An Instagram post page was pasted: the page applies its giveaway rules (tags, one entry per comment). */
  onInstagramPaste?: (paste: IgPaste, base: string[], asPasted: string) => void;
  /** In a workspace panel: the tools sit above the list and the list fills the panel's height. */
  fill?: boolean;
  /** While a draw runs: the list can be read and copied, not changed (every tool is off). */
  disabled?: boolean;
  /** What an empty box suggests, when the page's own examples are not names (the options of a decision wheel). */
  examples?: string[];
  /**
   * The home tool's panel: the field's label above it ("Names — one per
   * line"), the list's tools under it as small buttons that carry their word
   * (Shuffle · Sort · Clear; after Clear, "Undo" in their place for a few
   * seconds). The count and Import are in the panel's head (HomepageIsland).
   */
  panel?: boolean;
}

const ParticipantInput = ({ mode, participants, onParticipantsChange, smartPaste = false, exampleList = false, onInstagramPaste, fill = false, disabled = false, examples, panel = false }: ParticipantInputProps) => {
  const { t, language } = useLanguage();
  const ux = listWords(language);
  const pw = panelWords(language);
  const fieldId = useId();
  const sortHintId = useId();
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
  const [textareaValue, setTextareaValue] = useState("");
  const [undoList, setUndoList] = useState<ParticipantEntry[] | null>(null);
  const px = PASTE_TEXT[language] ?? PASTE_TEXT.en;
  const [pasteReport, setPasteReport] = useState<{
    found: number; duplicates: number; host: string | null; restore: string; postAuthor?: boolean;
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [singleInput, setSingleInput] = useState("");
  const singleInputRef = useRef<HTMLInputElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  // The names this box last handed to the page, and when: tells a page that
  // kept only the first of them from a list changed elsewhere.
  const sentRef = useRef<{ names: string[]; at: number } | null>(null);
  // The page uses only the first `usedCount` names of the box.
  const [usedCount, setUsedCount] = useState<number | null>(null);
  const emit = useCallback((list: ParticipantEntry[]) => {
    sentRef.current = { names: list.map(p => p.pseudo), at: Date.now() };
    onParticipantsChange(list);
  }, [onParticipantsChange]);

  const isAdvanced = mode === "advanced";

  // Parse textarea content to participants
  const parseParticipants = useCallback((text: string): ParticipantEntry[] => {
    // Split by newlines, commas or semicolons
    const lines = text.split(SEPARATORS).map(line => line.trim()).filter(line => line.length > 0);
    // Remove duplicates while preserving order
    const unique = [...new Set(lines)];
    return unique.map(pseudo => {
      const existing = participants.find(p => p.pseudo === pseudo);
      return { pseudo, weight: existing?.weight ?? 1 };
    });
  }, [participants]);

  // Handle textarea changes
  const handleTextareaChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const text = e.target.value;
    setTextareaValue(text);
    setUndoList(null); // typing again means the cleared list is no longer wanted
    setPasteReport(null); // and so is the choice offered after a paste
    const parsed = parseParticipants(text);
    emit(parsed);
  }, [parseParticipants, emit, disabled]);

  const applyText = useCallback((text: string) => {
    if (disabled) return;
    setTextareaValue(text);
    setUndoList(null);
    emit(parseParticipants(text));
  }, [parseParticipants, emit, disabled]);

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
    setPasteReport(null);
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

  // A pasted page copy becomes a clean list of @usernames (see extractHandles),
  // with a way back to the text as pasted. A list pasted over the example
  // names replaces them.
  const handlePaste = useCallback((e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const raw = e.clipboardData.getData("text/plain");
    if (!raw) return;
    // The address of a Google Sheets file: its names, not the address, go in the list.
    if (isSheetLink(raw)) {
      e.preventDefault();
      void loadSheet(raw.trim());
      return;
    }
    const box = e.currentTarget;
    const before = box.value;
    const asPasted = exampleList ? raw.trim() : before.slice(0, box.selectionStart) + raw + before.slice(box.selectionEnd);
    // What stays in the box: the names outside the selection the paste replaces.
    const kept = box.selectionStart === box.selectionEnd ? before : before.slice(0, box.selectionStart) + "\n" + before.slice(box.selectionEnd);
    const base = exampleList ? [] : kept.split(SEPARATORS).map(l => l.trim()).filter(Boolean);
    // Cells copied from Excel or Google Sheets arrive separated by tabs: one
    // entry per row (the name column), not one per cell.
    if (raw.includes("\t")) {
      const rows = parseListText(raw).map(r => r.pseudo.replace(/\s*[,;]\s*/g, ' ')).filter(Boolean);
      if (rows.length > 0) {
        e.preventDefault();
        setPasteReport(null);
        const seen = new Set(base.map(l => l.toLowerCase()));
        const added = rows.filter(r => !seen.has(r.toLowerCase()) && seen.add(r.toLowerCase()));
        applyText([...base, ...added].join("\n"));
        return;
      }
    }
    const analysis = smartPaste ? analyzePaste(raw) : null;
    if (analysis?.instagram && onInstagramPaste) {
      e.preventDefault();
      setPasteReport(null);
      // The bookmark's data is not text anyone would keep: no way back to it.
      onInstagramPaste(analysis.instagram, base, /^\s*\{/.test(raw) ? "" : asPasted);
      return;
    }
    if (analysis) {
      e.preventDefault();
      const seen = new Set(base.map(l => l.toLowerCase()));
      const added = analysis.handles.filter(h => !seen.has(h.toLowerCase()));
      applyText([...base, ...added].join("\n"));
      setPasteReport({ found: analysis.handles.length, duplicates: analysis.duplicates, host: analysis.likelyHost, restore: asPasted, postAuthor: !!analysis.instagram });
      return;
    }
    if (exampleList && /\S\s*[\n,;]\s*\S/.test(raw)) {
      e.preventDefault();
      applyText(asPasted);
    }
  }, [smartPaste, exampleList, applyText, onInstagramPaste, disabled, loadSheet]);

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

  const pasteReportLine = pasteReport && (
    <div className="rounded-lg bg-foreground/[0.05] px-3 py-2 text-xs leading-relaxed text-foreground" role="status">
      <p>
        <span className="font-semibold">{px.found(pasteReport.found)}</span>
        {pasteReport.duplicates > 0 && <>, {px.repeats(pasteReport.duplicates)}</>}.
        {pasteReport.host && <> {pasteReport.postAuthor ? px.postAuthor(pasteReport.host) : px.host(pasteReport.host)}</>}
      </p>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
        {pasteReport.host && (
          <button type="button" disabled={disabled} className="font-semibold underline underline-offset-2 disabled:opacity-40" onClick={() => {
            applyText(textareaValue ? `${textareaValue}\n${pasteReport.host}` : pasteReport.host!);
            setPasteReport({ ...pasteReport, host: null });
          }}>{px.putBack}</button>
        )}
        <button type="button" disabled={disabled} className="underline underline-offset-2 text-muted-foreground hover:text-foreground disabled:opacity-40" onClick={() => { applyText(pasteReport.restore); setPasteReport(null); }}>{px.keepRaw}</button>
        <button type="button" disabled={disabled} className="underline underline-offset-2 text-muted-foreground hover:text-foreground disabled:opacity-40" onClick={() => setPasteReport(null)}>{px.dismiss}</button>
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
    const fromText = namesIn(textareaValue);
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

  // The panel's one Sort button: A to Z, or Z to A when the list is in that
  // order already (the next press turns it back). Alphabetical order is the
  // language's own (Swedish puts Å, Ä, Ö after Z).
  const collator = useMemo(() => {
    try { return new Intl.Collator(language); } catch { return new Intl.Collator(); }
  }, [language]);
  const sortedAZ = participants.length > 1 && participants.every((p, i) => i === 0 || collator.compare(participants[i - 1].pseudo, p.pseudo) <= 0);
  const handleSort = useCallback(() => {
    if (disabled || participants.length < 2) return;
    const dir = sortedAZ ? -1 : 1;
    const sorted = [...participants].sort((a, b) => dir * collator.compare(a.pseudo, b.pseudo));
    emit(sorted);
    setTextareaValue(sorted.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled, sortedAZ, collator]);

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
    emit(unique);
    setTextareaValue(unique.map(p => p.pseudo).join('\n'));
  }, [participants, emit, disabled]);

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

  // The panel: "Undo" takes the place of the tools while it is offered. A
  // keyboard on Clear lands on Undo, and back on Clear after Undo (the button
  // it was on is gone); the offer waits while the focus or the pointer is on it.
  const undoBtnRef = useRef<HTMLButtonElement>(null);
  const clearBtnRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"undo" | "clear" | null>(null);
  useEffect(() => {
    if (focusNext.current === "undo" && undoList) undoBtnRef.current?.focus();
    else if (focusNext.current === "clear" && !undoList) clearBtnRef.current?.focus();
    focusNext.current = null;
  }, [undoList]);
  const pillRef = useRef<HTMLParagraphElement>(null);
  const holdUndo = useCallback(() => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, []);
  const releaseUndo = useCallback(() => {
    // (after the focus has moved: the offer stays while it is still pointed at or focused)
    window.setTimeout(() => {
      const pill = pillRef.current;
      if (!pill || pill.matches(":hover") || pill.contains(document.activeElement)) return;
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoList(null), 4000);
    }, 0);
  }, []);
  const clearFromPanel = (e: MouseEvent<HTMLButtonElement>) => {
    if (document.activeElement === e.currentTarget) focusNext.current = "undo";
    handleClearAll();
  };
  const undoFromPanel = (e: MouseEvent<HTMLButtonElement>) => {
    if (document.activeElement === e.currentTarget) focusNext.current = "clear";
    handleUndoClear();
  };

  // A list from a file (the Import button reads it: lib/importList.ts). A
  // table gives one entry per row: its name column, and its weights when a
  // column holds them. The file's list replaces the one in the box.
  const handleFileImport = useCallback((entries: ImportedEntry[]): number => {
    if (disabled) return 0;
    const parsed = listFromImport(entries, participants);
    if (parsed.length > 0) {
      emit(parsed);
      setTextareaValue(parsed.map(p => p.pseudo).join('\n'));
    }
    return parsed.length;
  }, [participants, emit, disabled]);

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

  // The panel: the list's tools under the field, each a small button with its
  // word. Clear acts at once; for a few seconds its row then says so and
  // offers Undo instead (NN/g: undo beats a confirm window). What is said
  // there is also said in a region that stays in the page.
  const panelTools = (
    <>
      <div className="pn-tools" role="group" aria-label={pw.toolsAria}>
        {undoList ? (
          <p ref={pillRef} className="pn-toast" onFocus={holdUndo} onBlur={releaseUndo} onPointerEnter={holdUndo} onPointerLeave={releaseUndo}>
            <span>{ux.cleared}</span>
            <button ref={undoBtnRef} type="button" onClick={undoFromPanel} disabled={disabled}>
              <RotateCcw aria-hidden="true" />
              {ux.undo}
            </button>
          </p>
        ) : (
          <>
            <button type="button" onClick={handleShuffle} disabled={disabled || participants.length < 2}>
              <Shuffle aria-hidden="true" />
              <span>{t.shuffle}</span>
            </button>
            {/* (the order it will apply, said with its word and shown on hover) */}
            <button type="button" onClick={handleSort} disabled={disabled || participants.length < 2} title={sortedAZ ? t.sortZA : t.sortAZ} aria-describedby={sortHintId}>
              {sortedAZ ? <ArrowDownZA aria-hidden="true" /> : <ArrowDownAZ aria-hidden="true" />}
              <span>{pw.sort}</span>
              <span id={sortHintId} hidden>{sortedAZ ? t.sortZA : t.sortAZ}</span>
            </button>
            <button ref={clearBtnRef} type="button" className="is-clear" onClick={clearFromPanel} disabled={disabled || participants.length === 0}>
              <Trash2 aria-hidden="true" />
              <span>{pw.clear}</span>
            </button>
          </>
        )}
      </div>
      <p className="sr-only" role="status">{undoList ? ux.cleared : ""}</p>
    </>
  );

  // The panel's field: its label above it (a placeholder is no label: NN/g).
  const panelField = (
    <>
      <label htmlFor={fieldId} className="pn-label">{pw.listLabel}</label>
      <Textarea
        id={fieldId}
        placeholder={isAdvanced ? t.bulkAddPlaceholder : placeholder}
        value={textareaValue}
        onChange={handleTextareaChange}
        onPaste={handlePaste}
        readOnly={disabled}
        aria-disabled={disabled || undefined}
        spellCheck={false}
        className="pn-field resize-none text-foreground"
      />
    </>
  );

  if (panel && !isAdvanced) {
    return (
      <section className="ws-fill pn-list">
        {panelField}
        {capLine}
        {panelTools}
        {sheetLine}
        {pasteReportLine}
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
        {pasteReportLine}
      </section>
    );
  }

  // Weighted editor: the list, then one row per entry with its share. It sits
  // in a narrow panel, so everything is in one column.
  return (
    <section className={panel ? "pn-list is-weighted" : "space-y-3"}>
      {panel ? panelField : (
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
      )}
      {capLine}
      {panel ? panelTools : toolsRow}
      {sheetLine}
      {pasteReportLine}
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
