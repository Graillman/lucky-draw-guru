import { startTransition, useState, useCallback, useDeferredValue, useRef, useEffect, useMemo, type ChangeEvent, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSpinCounter } from "@/hooks/useSpinCounter";
import { useWheelSound } from "@/hooks/useWheelSound";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import ParticipantInput, { type Done, ParticipantEntry, listFromImport, listWords } from "@/components/ParticipantInput";
import { type Notice, NoticeLine } from "@/components/NamePaper";
import { StageTitle } from "@/components/StageTitle";
import ImportListButton from "@/components/ImportListButton";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import { SpinningWheel, WheelPoster, DEFAULT_COLORS, sliceColor, sliceBand } from "@/components/SpinningWheel";
import type { CardWheel } from "@/lib/shareCard";
import { Roulette, rouletteMs } from "@/components/Roulette";
import { wheelModeWords, readAnimChoice, saveAnimChoice, type AnimChoice } from "@/i18n/wheelModes";
import { useLocalStorageParticipants, listKey } from "@/hooks/useLocalStorageParticipants";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { WHEEL_THEMES } from "@/components/WheelThemePicker";
import { type CustomizeConfig, useCustomizeConfig, CustomizePanel, DEFAULT_CONFIG } from "@/components/CustomizePanel";
import { Share2, ImagePlus, Plus, Minus, X, ChevronDown, ChevronRight, Pencil, Code, Volume2, VolumeX, RotateCcw, Trophy, Palette, Copy, Check, Download, Trash2, Lock, SlidersHorizontal, UserRoundMinus, LoaderPinwheel, Dices, Percent, Repeat, Shuffle, ArrowDownAZ, ArrowDownZA, History, Images, Video } from "lucide-react";
import { FullscreenAct, actWords } from "@/components/WheelActions";
import { Choice, Strong, useGlide } from "@/components/LeanBits";
import AdRail from "@/components/AdRail";
import { buildShareURL, readShareURLConfig } from "@/hooks/useShareableURL";
import { saveWheel, getWheelById } from "@/lib/wheelGallery";
import { supabaseEnabled } from "@/lib/supabase";
import ShareDialog from "@/components/share/ShareDialog";
import { useWheelVideo } from "@/components/share/VideoAct";
import { useSpinShortcut } from "@/hooks/useSpinShortcut";
import { speakName } from "@/lib/speak";
import { hapticWin } from "@/lib/haptics";
import { shareWords } from "@/i18n/share";
import { resultWords, resultsCsv } from "@/i18n/resultWords";
import { worldNameEntries, WORLD_NAME_LISTS, OLD_EXAMPLE_NAMES } from "@/i18n/worldNames";
import { boardWords } from "@/i18n/boardWords";
import { panelWords } from "@/i18n/panelWords";
import { localPath } from "@/i18n/nav";
import "@/styles/workspace.css";
import "@/styles/panel.css";
import "@/styles/home-stage.css";
import "@/styles/result-share.css";
import { fairWords } from "@/i18n/fairWords";
import type { ListRequest } from "@/components/FairTest";
import { readWeighted, saveWeighted } from "@/i18n/chanceWords";
import { weighWords } from "@/i18n/weighWords";
import { recentWords } from "@/i18n/recentWords";
import { leanWords } from "@/i18n/leanWords";
import { guideWords } from "@/i18n/guideWords";
import { videoWords } from "@/i18n/video";
import { type SavedList, keepList, listName, readLists, writeLists } from "@/lib/recentLists";
import { wheelFileName, wheelFileText } from "@/lib/wheelFile";
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress, settingOf } from "@/lib/shareLinks";
import { cryptoRandom, cryptoRandomInts, cryptoWeightedPicks } from "@/lib/cryptoRandom";
import { EMBED_MAX_ENTRIES, embedQuery, isEmbedLang } from "@/lib/embedWheel";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { EXTRA_UI } from "@/i18n/extra";
import { type DrawnOut, isDrawnOut, takeOut, takeOutLine, withoutLines, putBack, namesOut } from "@/lib/drawnOut";
import type { ElimUi } from "@/i18n/types";

// Interface strings that used to be hard-coded (some in French on every
// language). `n` is an already formatted number.
type HomeUI = {
  addTitle: string; titlePh: string; results: (n: string) => string; running: (n: string) => string;
  computing: string; drawsCount: string; pubTitle: string; pubText: string; pubOk: string; cancel: string;
  /** Fields printed on the winner's ticket, and the locale used for its date. */
  tDate: string; tTime: string; tEntries: string; locale: string;
  /** Toolbar link to the page that writes the code to put this wheel on another site. */
  embed: string; embedTitle: string;
};
const HOME_UI: Record<string, HomeUI> = {
  en: {
    addTitle: "Add a title", titlePh: "Title of your draw",
    results: n => `Results of ${n} draws`, running: n => `${n} draws…`, computing: "Calculating", drawsCount: "Number of draws",
    pubTitle: "Publish this wheel to the public gallery?",
    pubText: "Its title and every entry will be visible to anyone. Do not publish the names of real people. To keep a wheel private, use Share: the link contains the wheel and nothing is stored online.",
    pubOk: "Publish", cancel: "Cancel",
    tDate: "Date", tTime: "Time", tEntries: "Entries", locale: "en-US",
    embed: "Embed", embedTitle: "Put this wheel on your website",
  },
  fr: {
    addTitle: "Ajouter un titre", titlePh: "Titre du tirage",
    results: n => `Résultats de ${n} tirages`, running: n => `${n} tirages…`, computing: "Calcul en cours", drawsCount: "Nombre de tirages",
    pubTitle: "Publier cette roue dans la galerie publique ?",
    pubText: "Son titre et toutes ses entrées seront visibles par tout le monde. Ne publiez pas de noms de personnes réelles. Pour garder une roue privée, utilisez Partager : le lien contient la roue et rien n'est enregistré en ligne.",
    pubOk: "Publier", cancel: "Annuler",
    tDate: "Date", tTime: "Heure", tEntries: "Entrées", locale: "fr-FR",
    embed: "Intégrer", embedTitle: "Mettre cette roue sur votre site",
  },
  es: {
    addTitle: "Añadir un título", titlePh: "Título del sorteo",
    results: n => `Resultados de ${n} sorteos`, running: n => `${n} sorteos…`, computing: "Calculando", drawsCount: "Número de sorteos",
    pubTitle: "¿Publicar esta ruleta en la galería pública?",
    pubText: "Su título y todas sus entradas serán visibles para cualquiera. No publiques nombres de personas reales. Para mantener una ruleta privada, usa Compartir: el enlace contiene la ruleta y no se guarda nada en línea.",
    pubOk: "Publicar", cancel: "Cancelar",
    tDate: "Fecha", tTime: "Hora", tEntries: "Entradas", locale: "es-ES",
    embed: "Insertar", embedTitle: "Poner esta ruleta en tu web",
  },
  de: {
    addTitle: "Titel hinzufügen", titlePh: "Titel der Ziehung",
    results: n => `Ergebnisse von ${n} Ziehungen`, running: n => `${n} Ziehungen…`, computing: "Berechnung läuft", drawsCount: "Anzahl der Ziehungen",
    pubTitle: "Dieses Rad in der öffentlichen Galerie veröffentlichen?",
    pubText: "Titel und alle Einträge sind dann für jeden sichtbar. Veröffentliche keine Namen echter Personen. Um ein Rad privat zu halten, nutze „Teilen“: Der Link enthält das Rad, online wird nichts gespeichert.",
    pubOk: "Veröffentlichen", cancel: "Abbrechen",
    tDate: "Datum", tTime: "Uhrzeit", tEntries: "Einträge", locale: "de-DE",
    embed: "Einbetten", embedTitle: "Dieses Rad auf deiner Website zeigen",
  },
  pt: {
    addTitle: "Adicionar um título", titlePh: "Título do sorteio",
    results: n => `Resultados de ${n} sorteios`, running: n => `${n} sorteios…`, computing: "Calculando", drawsCount: "Número de sorteios",
    pubTitle: "Publicar esta roleta na galeria pública?",
    pubText: "O título e todas as entradas ficarão visíveis para qualquer pessoa. Não publique nomes de pessoas reais. Para manter uma roleta privada, use Compartilhar: o link contém a roleta e nada é guardado online.",
    pubOk: "Publicar", cancel: "Cancelar",
    tDate: "Data", tTime: "Hora", tEntries: "Entradas", locale: "pt-BR",
    embed: "Incorporar", embedTitle: "Colocar esta roleta no seu site",
  },
  it: {
    addTitle: "Aggiungi un titolo", titlePh: "Titolo dell'estrazione",
    results: n => `Risultati di ${n} estrazioni`, running: n => `${n} estrazioni…`, computing: "Calcolo in corso", drawsCount: "Numero di estrazioni",
    pubTitle: "Pubblicare questa ruota nella galleria pubblica?",
    pubText: "Il titolo e tutte le voci saranno visibili a chiunque. Non pubblicare nomi di persone reali. Per mantenere privata una ruota, usa Condividi: il link contiene la ruota e non viene salvato nulla online.",
    pubOk: "Pubblica", cancel: "Annulla",
    tDate: "Data", tTime: "Ora", tEntries: "Voci", locale: "it-IT",
    embed: "Incorpora", embedTitle: "Metti questa ruota sul tuo sito",
  },
};

// Names of the icon buttons (screen readers, tooltips) and of the button that
// takes a wheel off the stage. Added languages read the full-screen labels
// from EXTRA_UI[lang].a11y (the header's table) and fall back to English.
type HomeA11y = { fsOn: string; fsOff: string; removeImage: string; removeWheel: (n: number) => string };
// Elimination mode: each name drawn leaves the wheel, the last one left wins.
// (The added languages keep these words in i18n/ui/<code>.ts.)
const ELIM_UI: Record<string, ElimUi> = {
  en: { hint: "Each name drawn leaves the wheel. The last one left wins.", out: "Eliminated", colon: ": ", left: (n) => `${n} left`, next: "Continue", lastOut: (name) => `Last one out: ${name}`, ranking: "Final ranking", restart: "Start again", restore: (n) => (n === 1 ? "Put back the eliminated name" : `Put back the ${n} eliminated names`), restored: "Everyone is back on the wheel.", auto: "Keep spinning automatically", hold: "Pause" },
  fr: { hint: "Chaque nom tiré quitte la roue. Le dernier qui reste gagne.", out: "Élimination", colon: "\u202f: ", left: (n) => `Il en reste ${n}`, next: "Continuer", lastOut: (name) => `Dernière élimination : ${name}`, ranking: "Classement final", restart: "Recommencer", restore: (n) => (n > 1 ? `Remettre les ${n} noms éliminés` : "Remettre le nom éliminé"), restored: "Tout le monde est de retour sur la roue.", auto: "Enchaîner les lancers automatiquement", hold: "Pause" },
  es: { hint: "Cada nombre que sale deja la ruleta. Gana el último que queda.", out: "Eliminación", colon: ": ", left: (n) => (n === 1 ? "Queda 1" : `Quedan ${n}`), next: "Continuar", lastOut: (name) => `Última eliminación: ${name}`, ranking: "Clasificación final", restart: "Empezar de nuevo", restore: (n) => (n === 1 ? "Devolver el nombre eliminado" : `Devolver los ${n} nombres eliminados`), restored: "Todos han vuelto a la ruleta.", auto: "Seguir girando automáticamente", hold: "Pausar" },
  pt: { hint: "Cada nome sorteado sai da roleta. Ganha o último que ficar.", out: "Eliminação", colon: ": ", left: (n) => (n === 1 ? "Resta 1" : `Restam ${n}`), next: "Continuar", lastOut: (name) => `Última eliminação: ${name}`, ranking: "Classificação final", restart: "Recomeçar", restore: (n) => (n === 1 ? "Devolver o nome eliminado" : `Devolver os ${n} nomes eliminados`), restored: "Todos voltaram para a roleta.", auto: "Continuar girando automaticamente", hold: "Pausar" },
  de: { hint: "Jeder gezogene Name verlässt das Rad. Wer zuletzt übrig bleibt, gewinnt.", out: "Ausgeschieden", colon: ": ", left: (n) => `Noch ${n} übrig`, next: "Weiter", lastOut: (name) => `Zuletzt ausgeschieden: ${name}`, ranking: "Endstand", restart: "Neu starten", restore: (n) => (n === 1 ? "Ausgeschiedenen Namen zurückholen" : `Die ${n} ausgeschiedenen Namen zurückholen`), restored: "Alle sind zurück auf dem Rad.", auto: "Automatisch weiterdrehen", hold: "Pause" },
  it: { hint: "Ogni nome estratto esce dalla ruota. Vince l'ultimo rimasto.", out: "Eliminazione", colon: ": ", left: (n) => (n === 1 ? "Ne resta 1" : `Ne restano ${n}`), next: "Continua", lastOut: (name) => `Ultima eliminazione: ${name}`, ranking: "Classifica finale", restart: "Ricomincia", restore: (n) => (n === 1 ? "Rimetti il nome eliminato" : `Rimetti i ${n} nomi eliminati`), restored: "Tutti sono di nuovo sulla ruota.", auto: "Continua a girare in automatico", hold: "Pausa" },
};
/** Where the elimination mode and the names out are kept, so they can come back after a reload. */
const ELIM_KEY = "rwp:elim:home";
/** The same for the page of the elimination wheel, which keeps its own list and its own run:
 *  a game played there never shortens the list of the home, nor switches its mode on. */
const ELIM_PAGE_KEY = "rwp:elim:page";
const ELIM_PAGE_LIST = listKey("elimination");
/** Chained eliminations: how long the ticket of a name that leaves stays before the next spin starts by itself. */
const ELIM_AUTO_MS = 2600;
/** What the panel shows, under its tabs. */
type PanelView = "list" | "results" | "options";
/** The first spin of a list takes its time; those that follow it (the next winner, once more) go
 *  faster. A length chosen in the settings is always kept. Seconds. */
const NEXT_SPIN_S = 4.5;
/** A list left alone this long (or changed) is a new draw: it gets the long spin again. */
const NEW_DRAW_MS = 120_000;
/** The wheel has stopped: its winner is read on it before the ticket comes over it. */
const TICKET_BEAT_MS = 480;
/** How many results the panel keeps, and its file with them (there were twenty: a class of thirty lost its first ten). */
const RESULTS_KEPT = 1000;
/** A press on Skip this soon after the spin began is the second click of a double click on the launch button: ignored. */
const SKIP_GUARD_MS = 700;
/** The section under the tool that explains the draw (an id on the page's band), where the home has no method page in its language. */
const METHOD_ANCHOR = "how-the-draw-works";
/** The entry of the list for a name that comes back. */
const backOnList = (pseudo: string, weight: number): ParticipantEntry => ({ pseudo, weight });

const HOME_A11Y: Record<string, HomeA11y> = {
  en: { fsOn: "Enter fullscreen mode", fsOff: "Exit fullscreen mode", removeImage: "Remove image", removeWheel: n => `Remove wheel ${n}` },
  fr: { fsOn: "Passer en plein écran", fsOff: "Quitter le plein écran", removeImage: "Retirer l'image", removeWheel: n => `Supprimer la roue ${n}` },
  es: { fsOn: "Pantalla completa", fsOff: "Salir de pantalla completa", removeImage: "Quitar la imagen", removeWheel: n => `Eliminar la ruleta ${n}` },
  de: { fsOn: "Vollbildmodus", fsOff: "Vollbildmodus beenden", removeImage: "Bild entfernen", removeWheel: n => `Rad ${n} entfernen` },
  pt: { fsOn: "Entrar em tela cheia", fsOff: "Sair da tela cheia", removeImage: "Remover a imagem", removeWheel: n => `Remover a roleta ${n}` },
  it: { fsOn: "Schermo intero", fsOff: "Esci da schermo intero", removeImage: "Rimuovi l'immagine", removeWheel: n => `Rimuovi la ruota ${n}` },
};
// "Remove wheel n" in added languages whose word order differs from "<remove> <wheel> n".
const REMOVE_WHEEL_EXTRA: Record<string, (n: number) => string> = {
  ja: n => `ルーレット${n}を削除`,
  ko: n => `돌림판 ${n} 삭제`,
  zh: n => `删除转盘 ${n}`,
};
// Sound on/off: one preference for every wheel of the site.
const SOUND_PREF_KEY = "rwp:sound-on";

// A saved list that is still an example (this list in any script, or the
// example names the home showed before it) was never edited: it is replaced
// by the names of the page's language.
const EXAMPLE_KEYS = new Set<string>([...WORLD_NAME_LISTS, ...OLD_EXAMPLE_NAMES].map((l) => l.join('|')));
const isExampleNames = (list: ParticipantEntry[]) => EXAMPLE_KEYS.has(list.map((p) => p.pseudo).join('|'));
/** (the same names with chances of their own are someone's work: kept) */
const isUntouchedExample = (list: ParticipantEntry[]) => isExampleNames(list) && list.every((p) => p.weight === list[0].weight);
/** The list is these names, in this order. */
// "Save" (the list as a file), in the languages that have the word; the
// same words as the class lists (i18n/classWords).
const SAVE_WORD: Record<string, string> = { en: "Save", fr: "Enregistrer", es: "Guardar", pt: "Salvar", de: "Speichern", it: "Salva" };
const sameNames = (list: ParticipantEntry[], names: readonly string[]) => list.length === names.length && list.every((p, k) => p.pseudo === names[k]);
for (const u of Object.values(EXTRA_UI)) EXAMPLE_KEYS.add(u.names.join('|'));

// Odometer digit roller — digital clock style
function OdometerDigit({ value, size = '2rem' }: { value: number; size?: string }) {
  return (
    <span className="odometer-digit" style={{ height: size, width: `calc(${size} * 0.65)`, display: 'inline-block', overflow: 'hidden', position: 'relative' }}>
      <span
        className="odometer-strip flex flex-col"
        style={{
          transform: `translateY(-${value * 10}%)`,
          height: '1000%',
          transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
          position: 'absolute', top: 0, left: 0, right: 0,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => (
          <span key={d} style={{ height: '10%', lineHeight: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function OdometerNumber({ value, size = '2rem' }: { value: number; size?: string }) {
  const str = new Intl.NumberFormat('en-US').format(value);
  return (
    <span className="font-mono font-bold text-foreground tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', height: size, overflow: 'hidden' }}>
      {str.split('').map((char, i) =>
        /\d/.test(char) ? (
          <OdometerDigit key={i} value={parseInt(char)} size={size} />
        ) : (
          <span key={i} style={{ width: `calc(${size} * 0.35)`, display: 'inline-block', textAlign: 'center', lineHeight: size }}>
            {char}
          </span>
        )
      )}
    </span>
  );
}

/** A wheel beside the first one (the second to the fifth): its list, and the names it was given to start with. */
interface ExtraWheel {
  participants: ParticipantEntry[];
  given?: Given;
}
/** The example names a list was given, while some of them may still be there (null: every name is the visitor's). */
type Given = readonly string[] | null;
const MOST_WHEELS = 5;
/** A new wheel holds the numbers 1 to 10: another copy of the first names looked like a mistake. */
const NUMBERS = Array.from({ length: 10 }, (_, k) => String(k + 1));
/** What a wheel shows while its list is empty: eight slices, no name. */
const NO_ONE: ParticipantEntry[] = Array.from({ length: 8 }, () => ({ pseudo: "", weight: 1 }));
const entriesOf = (names: readonly string[]): ParticipantEntry[] => names.map((pseudo) => ({ pseudo, weight: 1 }));

/** What the visitor made besides the first list, kept on this device as that list is: the title, the other wheels. */
const TITLE_KEY = "rwp:title:home";
// The results of the home come back after a reload, like its list and its
// title: kept in the browser only, and gone with "Clear".
const RESULTS_KEY = "rwp:results:home";
/** What is written at most: the newest draws, within a size a browser always takes. */
const RESULTS_SAVED = 200;
const RESULTS_ROOM = 200_000;
type Drawn = { names: string[]; at: number; color?: string };
const resultsText = (history: Drawn[], count: number): string | null => {
  if (history.length === 0) return null;
  let kept = history.slice(0, RESULTS_SAVED);
  let text = JSON.stringify({ n: count, h: kept });
  // (a draw of ten thousand winners is long: older draws give way first)
  while (text.length > RESULTS_ROOM && kept.length > 1) {
    kept = kept.slice(0, Math.ceil(kept.length / 2));
    text = JSON.stringify({ n: count, h: kept });
  }
  return text.length > RESULTS_ROOM ? null : text;
};
const readResults = (): { history: Drawn[]; count: number } | null => {
  try {
    const v = JSON.parse(localStorage.getItem(RESULTS_KEY) ?? "null") as { n?: unknown; h?: unknown } | null;
    if (!v || !Array.isArray(v.h)) return null;
    const history = (v.h as Drawn[]).filter((d) => !!d && Array.isArray(d.names) && d.names.length > 0 && d.names.every((n) => typeof n === "string")
      && typeof d.at === "number" && Number.isFinite(d.at) && (d.color === undefined || typeof d.color === "string")).slice(0, RESULTS_SAVED)
      .map((d) => (d.color === undefined ? { names: d.names, at: d.at } : { names: d.names, at: d.at, color: d.color }));
    if (history.length === 0) return null;
    const n = typeof v.n === "number" && Number.isFinite(v.n) ? Math.floor(v.n) : 0;
    return { history, count: Math.max(n, history.length) };
  } catch { return null; }
};
const WHEELS_KEY = "rwp:wheels:home";
const keepOnDevice = (key: string, value: string | null) => {
  try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key); } catch { /* private mode, storage full */ }
};
/** The wheels after the first, from what was written down: a list of names each. */
const wheelsOf = (saved: unknown): ExtraWheel[] => {
  if (!Array.isArray(saved)) return [];
  return saved.filter(Array.isArray).slice(0, MOST_WHEELS - 1).map((list: unknown[]) => {
    const names = list.filter((n): n is string => typeof n === "string").slice(0, 1000).map((n) => n.slice(0, 200));
    // (the numbers a new wheel starts with are still an example)
    return { participants: entriesOf(names), given: names.join() === NUMBERS.join() ? NUMBERS : undefined };
  });
};
const readWheels = (): ExtraWheel[] => {
  try { return wheelsOf(JSON.parse(localStorage.getItem(WHEELS_KEY) ?? "null")); } catch { return []; }
};
/** The same, for the link of a shared wheel (a link holds a small object: 4,000 bytes; past that, the first wheel alone goes). */
const sharedWheels = (extra: ExtraWheel[]): Record<string, unknown> => {
  if (extra.length === 0) return {};
  const x = extra.map((w) => w.participants.map((p) => p.pseudo.slice(0, 200)));
  return new TextEncoder().encode(JSON.stringify(x)).length <= 3000 ? { x } : {};
};

/** The lists as they stood before a change: what "Undo" puts back. `rest`: the other settings, when they all changed at once.
 *  `results`: the results as they stood before "Clear results", which changes nothing else. */
interface Kept {
  participants: ParticipantEntry[]; given: Given; extraWheels: ExtraWheel[]; activeWheel: number; weightedOn: boolean;
  rest?: { title: string; anim: AnimChoice; multiplierIdx: number; balls: number; look: CustomizeConfig; image: string | null; elimOn: boolean; elimOut: DrawnOut[] };
  results?: { history: Drawn[]; count: number };
}

const HomepageIslandInner = ({ elimination = false }: { elimination?: boolean }) => {
  // The untouched example names are never saved: the hook is the one place
  // that decides what is kept.
  const { participants, setParticipants, isLoaded } = useLocalStorageParticipants(elimination ? ELIM_PAGE_LIST : undefined, { isExample: isUntouchedExample });
  const elimKey = elimination ? ELIM_PAGE_KEY : ELIM_KEY;
  const { t, language } = useLanguage();
  const gw = guideWords(language);
  const ui = HOME_UI[language] ?? (EXTRA_UI[language]?.home as HomeUI | undefined) ?? HOME_UI.en;
  const extraA11y = EXTRA_UI[language]?.a11y;
  const a11y: HomeA11y = HOME_A11Y[language] ?? {
    ...HOME_A11Y.en,
    ...(extraA11y ? { fsOn: extraA11y.fsOn, fsOff: extraA11y.fsOff } : {}),
    removeWheel: REMOVE_WHEEL_EXTRA[language] ?? ((n: number) => `${t.removeWheel} ${t.wheelPrefix} ${n}`),
  };
  const act = actWords(language);
  const fmtCount = (n: number) => n.toLocaleString(ui.locale);
  // "×10", as one left-to-right piece (in Arabic the sign stays before the number).
  const times = (n: number) => `\u2066×${fmtCount(n)}\u2069`;
  const fmtPct = useMemo(() => new Intl.NumberFormat(ui.locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }), [ui.locale]);
  // A new wheel shows example names in the language of the page.
  // A new visitor: the most common first names in the world (i18n/worldNames.ts), as the page's language writes them.
  const defaultNames = useMemo<ParticipantEntry[]>(() => worldNameEntries(language), [language]);
  // Publishing a wheel makes its entries public: always ask first.
  const [confirmPublish, setConfirmPublish] = useState(false);
  // The gallery is a public list: a wheel goes there with a title of its own.
  const [pubTitle, setPubTitle] = useState("");
  const { increment } = useSpinCounter();

  const { playTick, playWin, startMusic } = useWheelSound();
  const [customizeConfig, setCustomizeConfig] = useCustomizeConfig();
  // Sound on/off, shared with every other wheel of the site (rwp:sound-on).
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => {
    try { const v = localStorage.getItem(SOUND_PREF_KEY); if (v !== null) setSoundOn(v === "1"); } catch { /* private mode */ }
  }, []);
  const toggleSound = useCallback(() => {
    setSoundOn(prev => {
      const next = !prev;
      try { localStorage.setItem(SOUND_PREF_KEY, next ? "1" : "0"); } catch { /* */ }
      return next;
    });
  }, []);
  const [showConfetti, setShowConfetti] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [drawTitle, setDrawTitle] = useState("");
  // The draws, newest first: who won, when, the paint of the slice. On the
  // home they come back after a reload (RESULTS_KEY).
  const [history, setHistory] = useState<Drawn[]>([]);
  const winnerHistory = useMemo(() => history.map((h) => h.names), [history]);
  const [resultsCopied, setResultsCopied] = useState(false);
  // Number of draws since the results were last cleared: the history keeps
  // only the newest, the count goes on.
  const [drawCount, setDrawCount] = useState(0);
  const [hasInitialized, setHasInitialized] = useState(false);
  // A shared wheel is on its way (its list, its title, its look).
  const [fetching, setFetching] = useState(false);
  // Until this code has read the visitor's list, the tool is as the page was written: in its
  // place, with the example a new visitor gets. (Whoever has a list of their own on this device,
  // or opens a shared wheel, is not shown it: the page's first script hides those names,
  // layouts/Layout.astro. The page of the elimination wheel is written without a list.)
  const waiting = !isLoaded || !hasInitialized || fetching;
  const written = waiting && !elimination ? defaultNames : null;
  const [spinCount, setSpinCount] = useState(0);
  const MULTIPLIERS = [1, 10, 100, 1_000, 10_000] as const;
  const [multiplierIdx, setMultiplierIdx] = useState(0);
  const multiplier = MULTIPLIERS[multiplierIdx];
  const [isCalculating, setIsCalculating] = useState(false);
  // pct: share drawn; exp: share expected by chance (a name written twice has twice the chance)
  const [multiResults, setMultiResults] = useState<{name: string; count: number; pct: number; exp: number}[] | null>(null);
  // The wheel whose list the panel shows (0 = the first; several wheels: a choice above the list).
  const [activeWheel, setActiveWheel] = useState(0);
  // The example names of the first list, until the visitor has theirs.
  const [given, setGiven] = useState<Given>(null);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  // When and among how many the draw was made: printed on the winner's ticket.
  const [drawStamp, setDrawStamp] = useState<{ at: Date; entries: number } | null>(null);
  const [wheelBgImage, setWheelBgImage] = useState<string | null>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  // Responsive wheel size — fills available height below nav
  const [viewportH, setViewportH] = useState(800);
  useEffect(() => {
    const update = () => setViewportH(window.innerHeight);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Multi-wheel state
  const [extraWheels, setExtraWheels] = useState<ExtraWheel[]>([]);
  const [wheelIsSpinning, setWheelIsSpinning] = useState<boolean[]>([false]);
  const anySpinning = wheelIsSpinning.some(Boolean);
  // Music while a wheel turns (settings), stopped when the last one stops or
  // the sound is switched off.
  const musicStop = useRef<(() => void) | null>(null);
  useEffect(() => {
    const kind = customizeConfig.spinMusic;
    if (anySpinning && soundOn && kind && kind !== "none") {
      if (!musicStop.current) musicStop.current = startMusic(kind, customizeConfig.spinSoundVolume / 100);
    } else {
      musicStop.current?.();
      musicStop.current = null;
    }
  }, [anySpinning, soundOn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => musicStop.current?.(), []);
  // While a wheel turns (or the x10… draws are computed) the lists and the
  // options are locked: a list changed under a spinning wheel would stop it.
  // `landing`: the wheel has just stopped, its winner is read on it, the ticket is about to come.
  const [landing, setLanding] = useState(false);
  const busy = anySpinning || isCalculating || landing;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  // (written further down, read by what comes before: what was done, the way back)
  const rememberRef = useRef<(did: Done, everything?: boolean, results?: Kept["results"]) => void>(() => {});
  const forgetRef = useRef<() => void>(() => {});
  const settledRef = useRef<() => void>(() => {});
  const missingRef = useRef<(wheel: number) => void>(() => {});
  const givenRef = useRef<Given>(null);

  // The header's Import (CSV/TXT) fills the first wheel's list (not during a spin).
  useHeaderImport((list) => {
    if (busyRef.current) return;
    if (given) forgetRef.current(); else rememberRef.current({ say: gw.replaced });
    setGiven(null);
    setParticipants(list);
    if (list.some((p) => p.weight !== list[0].weight)) { setWeightedOn(true); saveWeighted(true); }
    setActiveWheel(0);
  });

  // Multi-wheel winner collection: wait for ALL wheels to finish
  const pendingWinnersRef = useRef<Map<number, string[]>>(new Map());
  // The line each wheel stopped on (a name may be written on several: the one drawn is the one that leaves).
  const pendingLineRef = useRef<Map<number, number>>(new Map());
  const [winnersForRemoval, setWinnersForRemoval] = useState<Array<{name: string, wheelIdx: number, at?: number}>>([]);
  // Every line of the list is an entry (see ParticipantInput, everyLine). The pages of the
  // elimination wheel say that a name written twice counts once, and keep that rule.
  const everyLine = !elimination;

  // ── Elimination mode (one wheel): each name drawn leaves the wheel, the
  // last one left wins. `elimOut` holds the names out, in the order they
  // left, with their place in the list; `elimTicket` is what the ticket on
  // screen says (a name that leaves, or the winner and the ranking).
  const el = ELIM_UI[language] ?? EXTRA_UI[language]?.elim ?? ELIM_UI.en;
  const [elimOn, setElimOn] = useState(elimination);
  const [elimOut, setElimOut] = useState<DrawnOut[]>([]);
  const [elimLoaded, setElimLoaded] = useState(false);
  const [elimTicket, setElimTicket] = useState<{ out: string; left: number; ranking: string[] | null } | null>(null);
  const [elimSaid, setElimSaid] = useState("");
  // "Keep spinning automatically": after each elimination the next spin starts
  // by itself. `elimHold`: that wait has been stopped on the ticket on screen.
  const [elimAuto, setElimAuto] = useState(false);
  const [elimHold, setElimHold] = useState(false);
  // When the run ended (kept with the names out: the ranking can be read again after a reload).
  const [elimAt, setElimAt] = useState<Date | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(elimKey) ?? "null");
      if (saved && typeof saved === "object") {
        setElimOn(saved.on === true);
        if (Array.isArray(saved.out)) setElimOut(saved.out.filter(isDrawnOut));
        if (typeof saved.at === "number" && Number.isFinite(saved.at)) setElimAt(new Date(saved.at));
        if (saved.auto === true) setElimAuto(true);
      }
    } catch { /* private mode, or a value this page did not write */ }
    // On the page of the elimination wheel the mode is on at each visit.
    if (elimination) setElimOn(true);
    setElimLoaded(true);
  }, [elimKey, elimination]);
  useEffect(() => {
    if (!elimLoaded) return;
    try {
      if (elimOn || elimOut.length > 0) localStorage.setItem(elimKey, JSON.stringify({ on: elimOn, out: elimOut, at: elimOut.length > 0 && elimAt ? elimAt.getTime() : undefined, auto: elimAuto || undefined }));
      else localStorage.removeItem(elimKey);
    } catch { /* private mode, storage full */ }
  }, [elimOn, elimOut, elimAt, elimAuto, elimLoaded, elimKey]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setWheelBgImage(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  useEffect(() => {
    if (!isLoaded || hasInitialized) return;
    setHasInitialized(true);
    // The results are this device's own log: they come back whatever list the
    // page opens with (its own, or a wheel received by a link).
    if (!elimination) {
      const kept = readResults();
      if (kept) { setHistory(kept.history); setDrawCount(kept.count); }
    }

    // The page's own example names, for whoever has no list yet.
    const giveExample = () => { setParticipants(defaultNames); setGiven(defaultNames.map((p) => p.pseudo)); };
    // /w/<id> — a wheel someone shared (Share window): its list, title and look.
    // (four seconds at most: past that the tool opens, and the list comes when it comes)
    const arrives = () => setFetching(false);
    const sharedId = sharedIdFromLocation();
    if (sharedId) {
      setFetching(true);
      window.setTimeout(arrives, 4000);
      loadSharedWheel(sharedId).then(w => {
        if (w) {
          setParticipants(w.entries.map(e => ({ pseudo: e.pseudo, weight: e.weight })));
          if (w.entries.some(e => e.weight !== 1)) setWeightedOn(true);
          setElimOut([]);
          setDrawTitle(w.title);
          const th = settingOf<string>(w.settings, "th", "string");
          const bs = settingOf<string>(w.settings, "bs", "string");
          const sd = settingOf<number>(w.settings, "sd", "number");
          setCustomizeConfig({
            ...customizeConfig,
            ...(th && WHEEL_THEMES[th] ? { theme: th } : {}),
            ...(bs && bs.length <= 20 ? { borderStyle: bs } : {}),
            ...(sd && sd >= 1 && sd <= 60 ? { spinDuration: sd } : {}),
          });
          const others = wheelsOf(w.settings.x);
          if (others.length > 0) {
            setExtraWheels(others);
            setWheelIsSpinning([false, ...others.map(() => false)]);
          }
          if (settingOf<string>(w.settings, "an", "string") === "roulette") {
            setAnim("roulette");
            const rw = settingOf<number>(w.settings, "rw", "number");
            if (rw && rw >= 1 && rw <= 20) setRouletteWinners(Math.round(rw));
          }
        } else {
          toast.error(sw.missing);
          if (participants.length === 0) giveExample();
        }
        leaveSharedAddress();
      }).finally(arrives);
      return;
    }

    // ?wheel=UUID — load from gallery (Supabase)
    const params = new URLSearchParams(window.location.search);
    const wheelId = params.get('wheel');
    if (wheelId) {
      setFetching(true);
      window.setTimeout(arrives, 4000);
      getWheelById(wheelId).then(w => {
        if (w && w.items.length >= 2) {
          setParticipants(w.items.map(pseudo => ({ pseudo, weight: 1 })));
          setElimOut([]);
          setDrawTitle(w.title);
          if (w.theme && WHEEL_THEMES[w.theme]) {
            setCustomizeConfig({ ...customizeConfig, theme: w.theme });
          }
        } else if (participants.length === 0) {
          giveExample();
        }
      }).finally(arrives);
      return;
    }

    // ?entries=... — legacy share URL
    const shared = readShareURLConfig();
    if (shared && shared.items && shared.items.length > 0) {
      setParticipants(shared.items);
      setElimOut([]);
      if (shared.title) setDrawTitle(shared.title);
      return;
    }
    // The title and the other wheels of the last visit come back with the list.
    if (!elimination) {
      try { setDrawTitle(localStorage.getItem(TITLE_KEY) ?? ""); } catch { /* private mode */ }
      const others = readWheels();
      if (others.length > 0) {
        setExtraWheels(others);
        setWheelIsSpinning([false, ...others.map(() => false)]);
      }
    }
    if (participants.length === 0 || isUntouchedExample(participants)) {
      // Nothing saved: the page's own examples. (An example list can only
      // come from storage if it was saved before examples stopped being
      // saved: it is shown in the page's language, and the hook drops it.)
      giveExample();
      setElimOut([]);
    }
  }, [isLoaded, hasInitialized]);
  // Kept on this device, as the first list is (hooks/useLocalStorageParticipants).
  useEffect(() => { if (hasInitialized && !elimination) keepOnDevice(TITLE_KEY, drawTitle.trim() || null); }, [drawTitle, hasInitialized, elimination]);
  useEffect(() => { if (hasInitialized && !elimination) keepOnDevice(RESULTS_KEY, resultsText(history, drawCount)); }, [history, drawCount, hasInitialized, elimination]);
  useEffect(() => {
    if (!hasInitialized || elimination) return;
    keepOnDevice(WHEELS_KEY, extraWheels.length > 0 ? JSON.stringify(extraWheels.map((w) => w.participants.map((p) => p.pseudo))) : null);
  }, [extraWheels, hasInitialized, elimination]);

  // Share: a window with a short link and the apps to send it to.
  const sw = shareWords(language);
  // ── The board's words, its examples, the results' actions ──
  const bw = boardWords(language);
  // ── The panel's own words, and the import's (shared with the list's box) ──
  const pw = panelWords(language);
  const lw = listWords(language);
  const rw = recentWords(language);
  const ow = leanWords(language);
  const vw = videoWords(language);
  const examples = useMemo(() => [
    { id: "names", label: bw.exNames, list: worldNameEntries(language).map((p) => p.pseudo) },
    { id: "yesno", label: `${bw.yes} / ${bw.no}`, list: [bw.yes, bw.no] },
    // (isolated left to right: in Arabic the range would read "10–1")
    { id: "numbers", label: "\u20661–10\u2069", list: NUMBERS },
  ], [bw, language]);
  // (the examples stay offered while the list is still one of them, or the names a new wheel shows)
  const starterList = participants.length === 0 || isUntouchedExample(participants) || examples.some((ex) => sameNames(participants, ex.list));
  /** An example chosen by the visitor is theirs: a name added to it joins it. */
  const loadExample = (list: string[]) => {
    if (busyRef.current) return;
    const mine = activePanelParticipants.length > 0 && !untouched;
    giveTo(activeWheel, null);
    changeList(entriesOf(list), mine ? { say: gw.replaced } : undefined);
  };
  /** The hour of a draw, as the language writes it (14:02, 2:02 PM). */
  const timeOf = (at: number) => {
    try { return new Date(at).toLocaleTimeString(ui.locale, { timeStyle: "short" }); } catch { return new Date(at).toLocaleTimeString(); }
  };
  // As text, oldest first: "1. Maria".
  const copyResults = () => {
    const text = winnerHistory.map((draw, i) => `${drawCount - i}. ${draw.join(", ")}`).reverse().join("\n");
    void navigator.clipboard?.writeText(text).then(() => {
      setResultsCopied(true);
      window.setTimeout(() => setResultsCopied(false), 1800);
    }).catch(() => {});
  };
  // The list as a file (lib/wheelFile): "Import" opens it again entry for
  // entry, with its chances when they differ.
  const saveWord = SAVE_WORD[language];
  const saveWheelFile = () => {
    const list = activePanelParticipants.map((p) => ({ pseudo: p.pseudo, weight: p.weight }));
    const text = wheelFileText(list, weighted && list.some((e) => e.weight !== list[0].weight));
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = wheelFileName(drawTitle);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const downloadResults = () => {
    const csv = resultsCsv(winnerHistory, drawCount, language, ui.locale);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `results-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  // The results stay on this device from one visit to the next: cleared by a slip of the finger,
  // they come back with the same "Undo" as a name taken off, until the next change or spin.
  const clearResults = () => {
    if (history.length > 0) rememberRef.current({ say: rw.cleared }, false, { history, count: drawCount });
    setHistory([]);
    setDrawCount(0);
  };
  // The panel's views: the list; the results, from the first one on (an empty
  // "Results" tab would be one more thing to read); the options.
  const [panelView, setPanelView] = useState<PanelView>("list");
  const view = panelView === "results" && history.length === 0 ? "list" : panelView;
  // (the tab answers the finger at once; the view under it is built just after, so that a
  // slow phone paints in between: same for the windows below and the shares on the wheel)
  const viewShown = useDeferredValue(view);
  const views: PanelView[] = history.length > 0 ? ["list", "results", "options"] : ["list", "options"];
  const tabsRef = useGlide(`${view}/${views.length}`);
  const [shareOpen, setShareOpen] = useState(false);
  const handleShare = () => startTransition(() => setShareOpen(true));
  const [customizeOpen, setCustomizeOpen] = useState(false);
  // The look is chosen beside the wheel, in the panel's place, so each choice shows on it. On
  // a phone the page goes up to the wheel, and the choices come over the bottom of the screen.
  const openLook = () => {
    startTransition(() => setCustomizeOpen(true));
    if (window.innerWidth >= 1024) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };
  const closeLook = useCallback(() => {
    setCustomizeOpen(false);
    window.requestAnimationFrame(() => document.getElementById("home-look")?.focus());
  }, []);

  const [isSaving, setIsSaving] = useState(false);
  const handleSaveWheel = async (titleGiven?: string) => {
    // Only a list someone typed: the example names never go to the gallery.
    const names = participants.map(p => p.pseudo);
    if (names.length < 2) return;
    setIsSaving(true);
    const title = (titleGiven ?? drawTitle).trim() || names.slice(0, 3).join(', ');
    const id = await saveWheel({
      title,
      items: names,
      theme: customizeConfig.theme || 'default',
      border_style: customizeConfig.borderStyle || 'default',
      lang: language,
    });
    setIsSaving(false);
    // The gallery shows a wheel once it has been checked.
    if (id) toast.success(sw.pubSent);
    else toast.error(t.toastSaveFailed);
  };

  // What a link, a video or a code for a site is made of: the first list (its examples
  // while it is empty). Nothing is ever drawn from fewer than 2 entries.
  const displayParticipants = participants.length > 0 ? participants : defaultNames;
  const canDrawMain = participants.length >= 2;
  const entriesCountRef = useRef(participants.length);
  entriesCountRef.current = participants.length;

  // Total wheel count: 1 primary + extras
  const totalWheels = 1 + extraWheels.length;

  // The wheel or the roulette (one ball per winner), for a single wheel. The
  // choice is the one made last on this device, here or on a tool page.
  const mw = wheelModeWords(language);
  const [anim, setAnim] = useState<AnimChoice>("wheel");
  useEffect(() => { const v = readAnimChoice(); if (v) setAnim(v); }, []);
  // Equal chances, or a weight per name (one wheel only).
  const [weightedOn, setWeightedOn] = useState(false);
  useEffect(() => { if (readWeighted()) setWeightedOn(true); }, []);
  // "pasted": the chances came with a pasted or imported list, and go with it (a new
  // list, or none, is drawn with equal chances again; Undo brings both back). Once
  // the visitor chooses the mode, it stays as they left it.
  const chancesFrom = useRef<"visitor" | "pasted" | "just pasted">("visitor");
  const chooseWeighted = (on: boolean) => { chancesFrom.current = "visitor"; setWeightedOn(on); saveWeighted(on); };
  const weighted = weightedOn && totalWheels === 1;
  const sharesShown = useDeferredValue(weighted);
  // A pin of the wheel was pulled: the shares go to the list, which becomes a weighted one.
  const weighSlices = (shares: number[]) => {
    if (busyRef.current) return;
    forget();
    setParticipants(participants.map((p, i) => ({ ...p, weight: shares[i] ?? p.weight })));
    if (!weightedOn) chooseWeighted(true);
  };
  const takeChances = useCallback((list: ParticipantEntry[]) => {
    if (busyRef.current) return;
    if (!givenRef.current) rememberRef.current({ say: gw.replaced }); else forgetRef.current();
    setGiven(null);
    chancesFrom.current = "just pasted";
    setParticipants(list);
    setWeightedOn(true);
    saveWeighted(true);
  }, [setParticipants, gw]);
  const evenChances = () => {
    if (busyRef.current) return;
    remember({ say: gw.evened });
    setParticipants(participants.map((p) => ({ ...p, weight: 1 })));
    chooseWeighted(false);
  };
  // ── The last lists of this device (lib/recentLists.ts) ──
  // Someone who comes back finds them where a newcomer finds the examples. A list
  // is kept once it has been drawn from, or when another takes its place.
  const [lists, setLists] = useState<SavedList[]>([]);
  const [forgotten, setForgotten] = useState<SavedList[] | null>(null);
  useEffect(() => { if (!elimination) setLists(readLists()); }, [elimination]);
  const keep = useCallback((list: ParticipantEntry[], title: string) => {
    if (elimination || list.length < 2 || isExampleNames(list)) return;
    setForgotten(null);
    setLists((prev) => {
      const next = keepList(prev, {
        names: list.map((p) => p.pseudo),
        weights: list.some((p) => p.weight !== list[0].weight) ? list.map((p) => p.weight) : undefined,
        title: title.trim() || undefined,
      });
      writeLists(next);
      return next;
    });
  }, [elimination]);
  const keepRef = useRef(() => {});
  keepRef.current = () => { if (!examples.some((ex) => sameNames(participants, ex.list))) keep(participants, drawTitle); };

  // The test under the tool (FairTest) draws from this list, with its chances.
  const listForTest = useRef<() => { name: string; weight: number }[]>(() => []);
  listForTest.current = () => participants.map((p) => ({ name: p.pseudo, weight: weighted ? Math.max(0, Number(p.weight) || 0) : 1 }));
  useEffect(() => {
    const answer = (e: Event) => (e as CustomEvent<ListRequest>).detail?.reply(listForTest.current());
    window.addEventListener("rwp:list", answer);
    return () => window.removeEventListener("rwp:list", answer);
  }, []);
  const beforeRef = useRef<{ list: ParticipantEntry[]; title: string }>({ list: [], title: "" });
  useEffect(() => {
    const before = beforeRef.current;
    const now = new Set(participants.map((p) => p.pseudo));
    // (nothing in common with the list before it: another list, or none)
    const another = isLoaded && !before.list.some((p) => now.has(p.pseudo));
    if (chancesFrom.current === "just pasted") chancesFrom.current = "pasted";
    else if (another && chancesFrom.current === "pasted") {
      const uneven = participants.some((p) => p.weight !== participants[0].weight);
      setWeightedOn(uneven);
      saveWeighted(uneven);
    }
    if (another && before.list.length >= 2 && !examples.some((ex) => sameNames(before.list, ex.list))) keep(before.list, before.title);
    beforeRef.current = { list: participants, title: drawTitle };
  }, [participants]); // eslint-disable-line react-hooks/exhaustive-deps
  const isCurrent = (l: SavedList) => sameNames(participants, l.names);
  // They stand under the list on arrival, until the list changes, then while it is
  // an example, empty, or one of them as it was kept.
  const arrivedWith = useRef<ParticipantEntry[] | null>(null);
  if (isLoaded && !arrivedWith.current) arrivedWith.current = participants;
  const offerLists = totalWheels === 1 && lists.some((l) => !isCurrent(l)) && (arrivedWith.current === participants || starterList || lists.some(isCurrent));
  const openList = (l: SavedList) => {
    if (busyRef.current || isCurrent(l)) return;
    forget();
    setGiven(null);
    setParticipants(l.names.map((pseudo, i) => ({ pseudo, weight: l.weights?.[i] ?? 1 })));
    chooseWeighted(!!l.weights);
    setDrawTitle(l.title ?? "");
  };
  const forgetLists = () => { setForgotten(lists); setLists([]); writeLists([]); };
  const bringBackLists = () => { if (forgotten) { setLists(forgotten); writeLists(forgotten); } setForgotten(null); };
  useEffect(() => {
    if (!forgotten) return;
    const id = window.setTimeout(() => setForgotten(null), 8000);
    return () => window.clearTimeout(id);
  }, [forgotten]);
  const chooseAnim = (v: AnimChoice) => { setAnim(v); saveAnimChoice(v); };
  const roulette = anim === "roulette" && totalWheels === 1;
  const [rouletteWinners, setRouletteWinners] = useState(1);
  const maxRouletteWinners = Math.max(1, Math.min(20, participants.length - 1));
  // One ball at a time in elimination mode: each spin takes one name out.
  const rouletteCount = elimOn ? 1 : Math.min(rouletteWinners, maxRouletteWinners);

  // Elimination applies to a single wheel. `elimNames`: the names out and not
  // back in the list, in the order they left.
  const elim = elimOn && totalWheels === 1;
  const elimNames = useMemo(() => namesOut(participants, elimOut), [participants, elimOut]);
  const outCount = elimNames.length;
  // What "Put back" brings back: the names out, and the lines that left while their name stayed.
  const backCount = outCount + elimOut.filter(e => e.twin && participants.some(p => p.pseudo === e.pseudo)).length;
  // The run is over: one name left (on one line or several), the others out.
  const elimDone = elim && outCount > 0 && participants.length > 0 && participants.every(p => p.pseudo === participants[0].pseudo);
  // A new list (a file, names typed over the old ones): the names out of the
  // old list are not offered back.
  const elimPrevRef = useRef<ParticipantEntry[]>([]);
  useEffect(() => {
    const prev = elimPrevRef.current;
    if (participants.length > 0) elimPrevRef.current = participants;
    if (elimOut.length === 0 || participants.length === 0 || prev.length === 0) return;
    const known = new Set([...elimOut.map(e => e.pseudo), ...prev.map(p => p.pseudo)]);
    if (!participants.some(p => known.has(p.pseudo))) setElimOut([]);
  }, [participants]); // eslint-disable-line react-hooks/exhaustive-deps

  // The entries of each wheel (index 0 = primary), as typed.
  const wheelEntries = useCallback((idx: number): ParticipantEntry[] =>
    idx === 0 ? participants : extraWheels[idx - 1]?.participants ?? [], [participants, extraWheels]);

  // Participants shown by each wheel
  // (a list the visitor has emptied: slices without a name, not the example names again)
  const getWheelParticipants = useCallback((idx: number): ParticipantEntry[] => {
    const own = wheelEntries(idx);
    return own.length > 0 ? own : NO_ONE;
  }, [wheelEntries]);

  // BUG FIX: was 7495 — almost certainly a typo. With devicePixelRatio=2 it
  // produced a 14990x14990 canvas (~900MB GPU memory) and froze the browser.
  // 480 matches SpinningWheel's default and the rest of the codebase.
  const singleWheelSize = 480;

  // Several wheels take the stage and the free column on its left (see .is-multi):
  // drawn at about the size they are shown, so they stay sharp.
  const wheelSize = totalWheels === 1 ? singleWheelSize : totalWheels === 2 ? 460 : totalWheels === 3 ? 340 : totalWheels === 4 ? 260 : 220;


  // A stage partly off screen is brought into view before the wheel spins (on
  // a phone, a launch from under the wheel with its top out of view): the
  // spin is watched, and the ticket that follows opens where the visitor is
  // looking. Returns the time to wait for the scroll. A spin the wheel starts
  // by itself (chained eliminations) never moves the page: the visitor may be
  // reading further down.
  const stageRef = useRef<HTMLElement>(null);
  const quietLaunchRef = useRef(false);
  const scrollToStage = useCallback(() => {
    const stage = stageRef.current;
    if (quietLaunchRef.current || !stage) return 0;
    const box = stage.getBoundingClientRect();
    // the site's header stays at the top of the window and covers what is under it
    const header = document.querySelector("header")?.getBoundingClientRect();
    const top = header && header.top <= 0 && header.bottom > 0 ? header.bottom : 0;
    const height = window.innerHeight;
    const room = height - top;
    const fits = box.height <= room - 16;
    // A stage that fits is shown whole (a few pixels under the header or under the fold are
    // not worth a move). One that does not fit (a phone held sideways) only needs its wheel
    // in view: moving the page each time would push away the button just pressed.
    const wheel = stage.querySelector(".wheel-box")?.getBoundingClientRect() ?? box;
    if (fits ? box.top >= top - 24 && box.bottom <= height + 40 : wheel.top >= top - 8 && wheel.bottom <= height - 4) return 0;
    const by = fits ? box.top - top - (room - box.height) / 2 : box.top - top - 8;
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: by, behavior: reduce ? "auto" : "smooth" });
    return reduce ? 0 : 300;
  }, []);
  // While the page moves, the launch is on its way: a second press does not start another
  // move, and the list is read again when the wheel starts (it is not locked meanwhile).
  const pendingLaunchRef = useRef(false);
  // Skip (the launch button while a wheel turns): every wheel on the stage lands at once
  // on the result it drew when it began (SpinningWheel, Roulette: skipToken).
  const spinStartRef = useRef(0);
  const [skipToken, setSkipToken] = useState(0);
  const skippedRef = useRef(false);
  const showTicketRef = useRef<(() => void) | null>(null);
  const skipSpin = useCallback(() => {
    if (showTicketRef.current) { showTicketRef.current(); return; }
    if (Date.now() - spinStartRef.current < SKIP_GUARD_MS) return;
    skippedRef.current = true;
    setSkipToken((k) => k + 1);
  }, []);
  const entriesRef = useRef<(idx: number) => number>(() => 0);
  entriesRef.current = (idx) => wheelEntries(idx).length;
  // The length of the spin that starts: the one chosen in the settings; else the
  // full spin for a new draw, a shorter one for the next of a series (the same
  // names, or the same without those already drawn, a moment later).
  const [spinSeconds, setSpinSeconds] = useState(customizeConfig.spinDuration);
  const lastDrawRef = useRef<{ names: Set<string>; at: number } | null>(null);
  const spinLengthRef = useRef<(idx: number) => number>(() => DEFAULT_CONFIG.spinDuration);
  spinLengthRef.current = (idx) => {
    const own = customizeConfig.spinDurationSet || customizeConfig.spinDuration !== DEFAULT_CONFIG.spinDuration;
    const last = lastDrawRef.current;
    if (own || !last || Date.now() - last.at > NEW_DRAW_MS) return customizeConfig.spinDuration;
    return wheelEntries(idx).every((p) => last.names.has(p.pseudo)) ? NEXT_SPIN_S : customizeConfig.spinDuration;
  };
  // (`which`: the wheels that leave together, one, or all of them with "Spin all the wheels")
  const launchAfterScroll = useCallback((which: number[], wait: number) => {
    // The press shows at once (an attribute the stylesheet reads, no render), then
    // the wheel gets ready: under a tenth of a second an answer feels immediate, and
    // on a slow phone the first turn takes longer than that to prepare.
    const tool = stageRef.current?.parentElement;
    tool?.setAttribute("data-launching", "");
    const start = () => {
      pendingLaunchRef.current = false;
      tool?.removeAttribute("data-launching");
      const ready = which.filter((idx) => entriesRef.current(idx) >= 2);
      if (ready.length === 0) return;
      spinStartRef.current = Date.now();
      setSpinSeconds(spinLengthRef.current(ready[0]));
      settledRef.current();
      if (ready.includes(0)) keepRef.current();
      setWheelIsSpinning(prev => { const a = [...prev]; for (const idx of ready) a[idx] = true; return a; });
    };
    pendingLaunchRef.current = true;
    if (wait) { window.setTimeout(start, wait); return; }
    // after the next paint (or soon, in a tab that paints nothing)
    let late = 0;
    const once = () => { window.clearTimeout(late); if (pendingLaunchRef.current) start(); };
    late = window.setTimeout(once, 90);
    window.requestAnimationFrame(() => window.setTimeout(once, 0));
  }, []);

  // Spin a specific wheel (never one with fewer than 2 entries)
  const handleWheelSpin = useCallback((idx: number) => {
    if (pendingLaunchRef.current || showTicketRef.current || wheelIsSpinning[idx] || isCalculating) return;
    // (nothing to draw yet: the press leads to the line where a name is written)
    if (wheelEntries(idx).length < 2) { missingRef.current(idx); return; }
    // (with several wheels the one whose hub was pressed is in view: the page stays put)
    launchAfterScroll([idx], totalWheels === 1 ? scrollToStage() : 0);
  }, [wheelIsSpinning, isCalculating, wheelEntries, scrollToStage, totalWheels, launchAfterScroll]);

  // Wheel complete handler — just records the winner, doesn't show modal yet
  // Colour of the winning slice (of the first wheel), for the ticket.
  const winColorRef = useRef<string | undefined>();
  const [winColor, setWinColor] = useState<string | undefined>();
  // The first wheel as it stopped: the ticket's image card draws it.
  const winStopRef = useRef<CardWheel | undefined>();
  const [winStop, setWinStop] = useState<CardWheel | undefined>();
  const handleWheelComplete = useCallback((idx: number) => (selectedWinners: string[], color?: string, stop?: CardWheel) => {
    pendingWinnersRef.current.set(idx, [selectedWinners[0]]);
    if (stop) pendingLineRef.current.set(idx, stop.index); else pendingLineRef.current.delete(idx);
    if (idx === 0 || !winColorRef.current) winColorRef.current = color;
    if (idx === 0) winStopRef.current = stop;
    setWheelIsSpinning(prev => {
      const a = [...prev];
      a[idx] = false;
      return a;
    });
  }, []);
  // The roulette hands over every winner at once, in the order the balls fell.
  const handleRouletteComplete = useCallback((selectedWinners: string[], color?: string, stop?: CardWheel) => {
    pendingWinnersRef.current.set(0, selectedWinners);
    pendingLineRef.current.delete(0);
    winColorRef.current = color;
    winStopRef.current = stop;
    setWheelIsSpinning(prev => {
      const a = [...prev];
      a[0] = false;
      return a;
    });
  }, []);

  // The result, once ALL the wheels have stopped. The wheel first: the slice under
  // the pointer lights up and its name is read there, for half a second (what is
  // drawn is seen on the wheel before a ticket says it). Then everything at once:
  // the ticket in the slice's colour, the sound, the tap in the hand, the confetti.
  // People keep the strongest moment and the end (Kahneman's peak-end rule), and
  // what follows the gesture is what counts (arXiv 2610.08681, 2026): the spin
  // stays sober, the arrival gets the care.
  useEffect(() => {
    if (wheelIsSpinning.some(Boolean)) return;
    if (pendingWinnersRef.current.size === 0) return;

    const entries = Array.from(pendingWinnersRef.current.entries());
    const allWinners = entries.flatMap(([, names]) => names);
    // (read now: the list of results is updated after the ref has been emptied)
    const sliceColor = winColorRef.current;
    const stop = winStopRef.current;
    winColorRef.current = undefined;
    winStopRef.current = undefined;
    const lines = new Map(pendingLineRef.current);
    // (the first name of a wheel is the one under its pointer: its line is known)
    const removal = entries.flatMap(([idx, names]) => names.map((name, k) => ({ wheelIdx: idx, name, at: k === 0 ? lines.get(idx) : undefined })));
    pendingWinnersRef.current.clear();
    pendingLineRef.current.clear();

    // Elimination mode: the name drawn leaves the list. With one name left,
    // that name wins and the ticket shows the ranking. (Names are counted,
    // not lines: a name written on two lines leaves with both, and a wheel
    // that only repeats one name has nobody to eliminate.)
    const here = new Set(participants.map(p => p.pseudo));
    const leaving = elimOn && totalWheels === 1 && allWinners.length === 1 && here.size >= 2;
    // Where every line is an entry, the line drawn leaves and the others of that name stay:
    // nobody is out yet (one ticket of seven, one of two pupils of that name).
    const lineOnly = leaving && everyLine && participants.filter(p => p.pseudo === allWinners[0]).length > 1;
    const survivor = leaving && !lineOnly && here.size === 2 ? participants.find(p => p.pseudo !== allWinners[0])?.pseudo : undefined;
    const said = survivor ?? allWinners.join(", ");
    // (the names of this draw: the next one with the same list is one of a series)
    const drawnFrom = new Set(entries.flatMap(([idx]) => wheelEntries(idx).map(p => p.pseudo)));
    const among = entriesCountRef.current;
    const at = new Date();
    videoDoneRef.current(said, sliceColor);

    let beat = 0;
    const arrive = () => {
      window.clearTimeout(beat);
      showTicketRef.current = null;
      setLanding(false);
      lastDrawRef.current = { names: drawnFrom, at: Date.now() };
      if (leaving) {
        const name = allWinners[0];
        const { next, taken } = everyLine ? takeOutLine(participants, name, lines.get(0)) : takeOut(participants, [name]);
        // A name typed back in the list was no longer out (it may be the one that leaves now).
        // (A line that left while others of its name stayed is still out.)
        const out = [...elimOut.filter(e => e.twin || !here.has(e.pseudo)), ...taken];
        const left = lineOnly ? here.size : here.size - 1;
        setElimOut(out);
        setParticipants(next);
        setElimTicket({ out: name, left, ranking: survivor ? [survivor, ...namesOut(next, out).reverse()] : null });
        setElimHold(false);
        setElimAt(survivor ? at : null);
        // Said in a region that stays in the page: the ticket's own is inserted already filled
        // and, when the wheel goes on by itself, removed a moment later.
        setElimSaid(survivor ? "" : `${el.out}${el.colon}${name}. ${el.left(left)}`);
      }
      setWinners(survivor ? [survivor] : allWinners);
      setWinnersForRemoval(leaving ? [] : removal);
      setSpinCount(increment());
      setHistory(prev => [{ names: allWinners, at: at.getTime(), color: sliceColor }, ...prev].slice(0, RESULTS_KEPT));
      setDrawCount(n => n + 1);
      setDrawStamp({ at, entries: among });
      if (customizeConfig.speakWinner) speakName(said, language);
      setWinColor(sliceColor);
      setWinStop(stop);
      setShowWinnerModal(true);
      // The celebration is for the winner; a name that leaves gets a quiet ticket.
      if (leaving && !survivor) return;
      hapticWin();
      if (customizeConfig.launchConfetti) setShowConfetti(true);
      if (soundOn && customizeConfig.resultSoundEnabled) playWin(customizeConfig.winSound, customizeConfig.resultSoundVolume / 100);
    };

    // (at once when the spin was skipped, or with reduced motion: nothing lights up then)
    const calm = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = skippedRef.current || calm ? 0 : leaving && elimAuto ? TICKET_BEAT_MS / 2 : TICKET_BEAT_MS;
    skippedRef.current = false;
    if (!wait) { arrive(); return; }
    setLanding(true);
    showTicketRef.current = arrive;
    beat = window.setTimeout(arrive, wait);
    return () => window.clearTimeout(beat);
  }, [wheelIsSpinning]); // eslint-disable-line react-hooks/exhaustive-deps

  // Primary wheel draw (button below wheel)
  const handleDraw = useCallback(() => {
    if (pendingLaunchRef.current || showTicketRef.current || wheelIsSpinning[0] || isCalculating || participants.length < 2) return;
    launchAfterScroll([0], totalWheels === 1 ? scrollToStage() : 0);
  }, [wheelIsSpinning, isCalculating, participants.length, scrollToStage, totalWheels, launchAfterScroll]);

  // Spin again from the ticket: every wheel on the stage.
  const launchFarRef = useRef(false);
  const spinAgainRef = useRef<() => void>(() => {});
  spinAgainRef.current = () => {
    if (totalWheels === 1) { handleDraw(); return; }
    if (pendingLaunchRef.current || showTicketRef.current || isCalculating) return;
    const still = Array.from({ length: totalWheels }, (_, i) => i).filter((i) => !wheelIsSpinning[i] && wheelEntries(i).length >= 2);
    if (still.length > 0) launchAfterScroll(still, launchFarRef.current ? scrollToStage() : 0);
  };
  const spinAgain = useCallback(() => spinAgainRef.current(), []);

  // The vertical video (TikTok, Reels, Shorts): one press films the next spin
  // of the first wheel or of the roulette, and ends on the winner.
  const video = useWheelVideo({
    lang: language,
    getSource: () => stageRef.current?.querySelector<HTMLCanvasElement>("canvas.wheel-face, canvas.roulette-canvas") ?? null,
    title: drawTitle,
    kind: roulette ? "roulette" : "wheel",
    soundOn,
    startSpin: handleDraw,
    canSpin: !busy && participants.length >= 2 && totalWheels === 1,
  });
  const videoDoneRef = useRef(video.done);
  videoDoneRef.current = video.done;

  // Ctrl+Enter (Cmd+Enter): the launch button's job with one wheel, every wheel
  // with several (set further down, once the launch is defined). Not while a
  // result or a window is open over the wheel. Called before the loading
  // return below, like every hook.
  const shortcutRef = useRef<() => void>(() => {});
  useSpinShortcut(() => shortcutRef.current(), !showWinnerModal && !multiResults && !shareOpen && !confirmPublish);

  // Ctrl+Z (Cmd+Z), anywhere on the tool: the way back that the panel offers, when it offers
  // one. While a name is being written the key keeps its everyday job, on the letters.
  const undoRef = useRef<() => boolean>(() => false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "z" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.defaultPrevented) return;
      const at = e.target instanceof HTMLElement ? e.target : null;
      if (at?.closest('[role="dialog"]') || (at?.closest("input[type=text], textarea") && !at.closest(".pn"))) return;
      if (undoRef.current()) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The results of the x10… draws close with Escape too, as the ticket does.
  useEffect(() => {
    if (!multiResults) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeMany.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [multiResults]);
  const closeMany = useRef(() => {});

  const closeTicket = useCallback(() => {
    setShowWinnerModal(false);
    setWinners([]);
    setWinnersForRemoval([]);
    setElimTicket(null);
  }, []);

  // When the ticket is closed, the focus goes back to the launch button on
  // screen (under the wheel on a phone, under the list on a computer), or to
  // the first wheel's hub when several wheels are on the stage.
  const launchMobileRef = useRef<HTMLDivElement>(null);
  const launchDeskRef = useRef<HTMLDivElement>(null);
  // On a phone the launch button is under the wheel: once the names are written, further
  // down, nothing on the screen said what comes next. It follows there: at the foot of the
  // screen while the panel is being read and the button itself is out of sight.
  const [launchFar, setLaunchFar] = useState(false);
  const [reading, setReading] = useState(false);
  launchFarRef.current = launchFar;
  useEffect(() => {
    const own = launchMobileRef.current;
    const panel = own?.closest(".ws")?.querySelector(".ws-panel");
    if (!own || !panel || typeof IntersectionObserver !== "function") return;
    let near = true, here = false;
    // (a computer has the button in the panel: this one is not laid out there. An ad that
    // holds on to the foot of the screen has that place to itself: the panel says things
    // where a computer's does.)
    const say = () => {
      const taken = !!document.querySelector('ins.adsbygoogle[data-anchor-status="displayed"]');
      own.closest(".ws")?.toggleAttribute("data-ad-foot", taken);
      const phone = own.getClientRects().length > 0 && !taken;
      setLaunchFar(phone && !near && here);
      setReading(phone && here);
    };
    const button = new IntersectionObserver(([e]) => { near = e.isIntersecting; say(); }, { rootMargin: "-56px 0px 0px" });
    const list = new IntersectionObserver(([e]) => { here = e.isIntersecting; say(); }, { rootMargin: "-45% 0px 0px" });
    button.observe(own);
    list.observe(panel);
    return () => { button.disconnect(); list.disconnect(); };
  }, []);
  const focusLaunch = useCallback(() => {
    window.requestAnimationFrame(() => {
      const candidates = [
        launchDeskRef.current?.querySelector<HTMLButtonElement>("button.btn-launch"),
        launchMobileRef.current?.querySelector<HTMLButtonElement>("button.btn-launch"),
        stageRef.current?.querySelector<HTMLButtonElement>("button.btn-spin-center"),
      ];
      const target = candidates.find(b => b && !b.disabled && b.getClientRects().length > 0);
      target?.focus({ preventScroll: true });
    });
  }, []);

  closeMany.current = () => { setMultiResults(null); focusLaunch(); };

  const handleCloseModal = useCallback(() => {
    closeTicket();
    focusLaunch();
  }, [closeTicket, focusLaunch]);

  const handleRemoveFromModal = useCallback(() => {
    // What the ticket takes off comes back with one press, like any other change: said at
    // the foot of the list, and still there after the spin that starts with it.
    if (winnersForRemoval.length > 0) {
      rememberRef.current({ say: winnersForRemoval.length === 1 ? gw.removed(winnersForRemoval[0].name) : gw.removedN(winnersForRemoval.length), lasting: true });
    }
    // One line per name drawn (the line the wheel stopped on); on the pages where a name
    // counts once, every line of that name, as before.
    const without = (list: ParticipantEntry[], wheelIdx: number) => {
      const gone = winnersForRemoval.filter((w) => w.wheelIdx === wheelIdx);
      if (gone.length === 0) return list;
      return everyLine ? withoutLines(list, gone) : list.filter(p => !gone.some((w) => w.name === p.pseudo));
    };
    setParticipants(prev => without(prev, 0));
    if (winnersForRemoval.some((w) => w.wheelIdx > 0)) {
      setExtraWheels(prev => prev.map((w, i) => {
        const participants = without(w.participants, i + 1);
        return participants === w.participants ? w : { participants };
      }));
    }
    setShowWinnerModal(false);
    setWinners([]);
    setWinnersForRemoval([]);
  }, [winnersForRemoval, setParticipants, everyLine, gw]);

  // Elimination mode: the names out come back to their place in the list.
  const restoreElim = useCallback(() => {
    if (busyRef.current || elimOut.length === 0) return;
    setParticipants(putBack(participants, elimOut, backOnList));
    setElimOut([]);
    setElimSaid(el.restored);
    closeTicket();
    focusLaunch();
  }, [elimOut, participants, setParticipants, closeTicket, focusLaunch, el.restored]);
  const toggleElim = useCallback((on: boolean) => {
    if (busyRef.current) return;
    setElimOn(on);
    // Its option goes off with the mode: nothing stays on out of sight.
    if (!on) setElimAuto(false);
    // The x10… draws count results; they have no meaning when each draw removes a name.
    if (on) setMultiplierIdx(0);
  }, []);
  // The ranking again, once the winner's ticket has been closed.
  const showRanking = useCallback(() => {
    if (busyRef.current || !elimDone) return;
    const winner = participants[0].pseudo;
    setElimTicket({ out: elimNames[elimNames.length - 1], left: 1, ranking: [winner, ...[...elimNames].reverse()] });
    setWinners([winner]);
    setWinnersForRemoval([]);
    setShowWinnerModal(true);
  }, [elimDone, elimNames, participants]);

  // The list the panel shows, and how it changes (the first wheel's, or the one chosen above it).
  const activePanelParticipants: ParticipantEntry[] =
    activeWheel === 0 ? participants :
    extraWheels[activeWheel - 1]?.participants ?? defaultNames;

  const setActivePanelParticipants = useCallback((ps: ParticipantEntry[]) => {
    if (activeWheel === 0) {
      setParticipants(ps);
    } else {
      setExtraWheels(prev => prev.map((w, i) => (i === activeWheel - 1 ? { ...w, participants: ps } : w)));
    }
  }, [activeWheel, setParticipants]);

  // ── The examples a list was given ──
  // They are there to show what a wheel is, and to leave: the first name added takes their
  // place, all at once; those that stay among the visitor's names go with one press.
  const givenHere: Given = activeWheel === 0 ? given : extraWheels[activeWheel - 1]?.given ?? null;
  const givenNames = useMemo(() => new Set<string>(givenHere ?? []), [givenHere]);
  const giveTo = (wheel: number, names: Given) => {
    if (wheel === 0) setGiven(names);
    else setExtraWheels((prev) => prev.map((w, i) => (i === wheel - 1 ? { ...w, given: names } : w)));
  };
  const untouched = !!givenHere && activePanelParticipants.length === givenHere.length
    && activePanelParticipants.every((p) => givenNames.has(p.pseudo) && p.weight === activePanelParticipants[0].weight);
  const examplesLeft = givenHere ? activePanelParticipants.filter((p) => givenNames.has(p.pseudo)).length : 0;

  // ── The way back ──
  // Whatever is changed by mistake comes back with one press, always at the same place, beside
  // the words that say what was done ("Never use a warning when you mean undo", A. Raskin).
  // It waits there, with no countdown, until the next change or the next spin: someone who is
  // not sure of themselves reads slowly, and tries more when nothing can be lost.
  const [past, setPast] = useState<(Done & { was: Kept })[]>([]);
  const [remark, setRemark] = useState<string | null>(null);
  // (once pressed, the line goes: it does not offer to undo what came before. Ctrl+Z does, step by step.)
  const [undone, setUndone] = useState(false);
  const remember = (did: Done, everything = false, results?: Kept["results"]) => {
    // (a name taken off, then a title written: Undo brings the name back and leaves the title)
    const was: Kept = {
      participants, given, extraWheels, activeWheel, weightedOn,
      ...(everything ? { rest: { title: drawTitle, anim, multiplierIdx, balls: rouletteWinners, look: customizeConfig, image: wheelBgImage, elimOn, elimOut } } : {}),
      ...(results ? { results } : {}),
    };
    setRemark(null);
    setUndone(false);
    setPast((p) => [...p.slice(-19), { ...did, was }]);
  };
  const forget = () => { setRemark(null); setPast((p) => (p.length > 0 ? [] : p)); };
  rememberRef.current = remember;
  forgetRef.current = forget;
  givenRef.current = given;
  const undo = () => {
    const last = past[past.length - 1];
    if (!last || busyRef.current) return;
    const { was } = last;
    // (the examples asked back are wanted: the next name joins them)
    const wanted = last.say === gw.exOut;
    setRemark(null);
    setUndone(true);
    setPast(past.slice(0, -1));
    // (the results cleared: they come back, and nothing else has moved)
    if (was.results) { setHistory(was.results.history); setDrawCount(was.results.count); return; }
    chancesFrom.current = "visitor";
    setParticipants(was.participants);
    setGiven(wanted && was.activeWheel === 0 ? null : was.given);
    setExtraWheels(wanted ? was.extraWheels.map((w, i) => (i === was.activeWheel - 1 ? { ...w, given: null } : w)) : was.extraWheels);
    setWheelIsSpinning([false, ...was.extraWheels.map(() => false)]);
    setActiveWheel(was.activeWheel);
    chooseWeighted(was.weightedOn);
    const { rest } = was;
    if (!rest) return;
    setDrawTitle(rest.title);
    if (rest.anim !== anim) chooseAnim(rest.anim);
    setMultiplierIdx(rest.multiplierIdx);
    setRouletteWinners(rest.balls);
    if (rest.look !== customizeConfig) setCustomizeConfig(rest.look);
    setWheelBgImage(rest.image);
    setElimOn(rest.elimOn);
    setElimOut(rest.elimOut);
  };
  undoRef.current = () => {
    if (past.length === 0 || busyRef.current) return false;
    undo();
    return true;
  };
  /** The list on show changes: by itself, or with a word on what was done and the way back. */
  const changeList = (list: ParticipantEntry[], did?: Done) => {
    if (did) remember(did);
    // (a list lost while typing can still come back at the first letters of the next one)
    else if (!(past[past.length - 1]?.typing && list.length < 2)) forget();
    setActivePanelParticipants(list);
    if (givenHere && (did?.say === gw.exOut || did?.say === gw.replaced || !list.some((p) => givenNames.has(p.pseudo)))) giveTo(activeWheel, null);
  };
  const dropExamples = () => {
    if (busyRef.current) return;
    changeList(activePanelParticipants.filter((p) => !givenNames.has(p.pseudo)), { say: gw.exOut });
  };
  const lastDone = past[past.length - 1];
  const notice: Notice | null = remark ? { say: remark }
    : forgotten ? { say: rw.forgotten, act: lw.undo, undo: true, onAct: bringBackLists }
    : lastDone && !undone ? { say: lastDone.say, act: lw.undo, undo: true, onAct: undo }
    : examplesLeft > 0 && examplesLeft < activePanelParticipants.length ? { say: gw.exLeft(examplesLeft), act: gw.remove, onAct: dropExamples }
    : null;
  // (in the settings, only what can be taken back; nothing beside the results)
  const noticeShown = viewShown === "list" ? notice : viewShown === "options" && notice?.undo ? notice : null;
  // The foot of the screen, on a phone, is over the keyboard while a name is written; the
  // launch button leaves it its room.
  const floatRef = useRef<HTMLDivElement>(null);
  const floating = reading && !customizeOpen && !showWinnerModal && (launchFar || !!noticeShown);
  useEffect(() => {
    const foot = floatRef.current;
    if (!floating || !foot) return;
    const seen = window.visualViewport;
    const fit = () => {
      const under = seen ? window.innerHeight - seen.height - seen.offsetTop : 0;
      // (a page zoomed with two fingers has no keyboard)
      foot.style.setProperty("--kb", under > 80 && seen!.scale < 1.05 ? `${Math.round(under)}px` : "0px");
    };
    const write = () => foot.toggleAttribute("data-writing", !!document.activeElement?.matches(".home-ws .ws-panel :is(textarea, input[type=text])"));
    const left = () => window.setTimeout(write, 0);
    write();
    // (reading the window's height lays the page out: not in the middle of a keystroke)
    const soon = window.requestAnimationFrame(fit);
    seen?.addEventListener("resize", fit);
    seen?.addEventListener("scroll", fit);
    document.addEventListener("focusin", write);
    document.addEventListener("focusout", left);
    return () => {
      window.cancelAnimationFrame(soon);
      seen?.removeEventListener("resize", fit);
      seen?.removeEventListener("scroll", fit);
      document.removeEventListener("focusin", write);
      document.removeEventListener("focusout", left);
    };
  }, [floating]);
  // A spin starts: the list is as the visitor wants it.
  settledRef.current = () => {
    // (what the ticket just took off stays offered through this spin: it started with it)
    const last = past[past.length - 1];
    if (last?.lasting) { setRemark(null); setPast([{ ...last, lasting: false }]); }
    else forget();
    if (given && participants.some((p) => !given.includes(p.pseudo))) setGiven(null);
    if (extraWheels.some((w) => w.given && w.participants.some((p) => !w.given!.includes(p.pseudo)))) {
      setExtraWheels(extraWheels.map((w) => (w.given && w.participants.some((p) => !w.given!.includes(p.pseudo)) ? { ...w, given: null } : w)));
    }
  };

  // ── How many wheels ──
  // One more: it holds the numbers 1 to 10 (its list is the one the panel shows).
  const addWheel = () => {
    if (totalWheels >= MOST_WHEELS || busyRef.current) return;
    forget();
    setExtraWheels([...extraWheels, { participants: entriesOf(NUMBERS), given: NUMBERS }]);
    setWheelIsSpinning(prev => [...prev, false]);
    setActiveWheel(totalWheels);
  };
  // One less, any of them (0: the first, whose place the second takes).
  const removeWheel = (idx: number) => {
    if (totalWheels < 2 || busyRef.current) return;
    remember({ say: gw.wheelOut(idx + 1) });
    if (idx === 0) {
      setParticipants(extraWheels[0].participants);
      setGiven(extraWheels[0].given ?? null);
      setExtraWheels(extraWheels.slice(1));
    } else {
      setExtraWheels(extraWheels.filter((_, i) => i !== idx - 1));
    }
    setWheelIsSpinning(prev => prev.filter((_, i) => i !== idx));
    setActiveWheel(activeWheel > idx || activeWheel === totalWheels - 1 ? activeWheel - 1 : activeWheel);
  };
  missingRef.current = (wheel) => {
    showList(wheel, true);
    window.requestAnimationFrame(() => document.querySelector<HTMLInputElement>(".home-ws .pn-add input")?.focus({ preventScroll: true }));
  };
  /** The list of a wheel, in the panel (from the stage, on a phone, the page goes down to it). */
  const showList = (wheel: number, scroll = false) => {
    setActiveWheel(wheel);
    setPanelView("list");
    if (scroll) window.requestAnimationFrame(() => {
      const panel = stageRef.current?.parentElement?.querySelector<HTMLElement>(".ws-panel");
      if (!panel || panel.getBoundingClientRect().top < window.innerHeight * 0.55) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - 64, behavior: calm ? "auto" : "smooth" });
    });
  };

  // ── The way home, for whoever is lost: everything as a new visitor finds it ──
  const lookChanged = (Object.keys(DEFAULT_CONFIG) as (keyof CustomizeConfig)[]).some((k) => customizeConfig[k] !== DEFAULT_CONFIG[k]);
  const changed = !(activeWheel === 0 && untouched) || totalWheels > 1 || drawTitle !== "" || weightedOn || anim !== "wheel" || multiplierIdx > 0 || lookChanged || !!wheelBgImage || elimOn !== elimination || elimOut.length > 0;
  const resetAll = () => {
    if (busyRef.current) return;
    remember({ say: gw.resetDone }, true);
    chooseWeighted(false);
    setParticipants(defaultNames);
    setGiven(defaultNames.map((p) => p.pseudo));
    setExtraWheels([]);
    setWheelIsSpinning([false]);
    setActiveWheel(0);
    setDrawTitle("");
    chooseAnim("wheel");
    setMultiplierIdx(0);
    setRouletteWinners(1);
    setCustomizeConfig(DEFAULT_CONFIG);
    setWheelBgImage(null);
    setElimOn(elimination);
    setElimAuto(false);
    setElimOut([]);
  };

  // The launch button and the number of draws: under the wheel on a phone, under the list on a computer.
  // It stays in place during the spin (disabled, "Spinning…"); under 2 entries
  // it is disabled and says to add at least 2.
  // The sound and the full screen stand at the wheel's lower corners, where a video player
  // has them: they are about the show, not about the list. (Their word is beside the icon
  // where the corner has the room, and always read.)
  const corners = (
    <div className="ws-corners">
      <button
        type="button"
        onClick={toggleSound}
        className="ws-corner"
        data-act="sound"
        aria-pressed={soundOn}
        aria-label={act.sound}
        title={soundOn ? t.soundOn : t.soundOff}
      >
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      <FullscreenAct label={act.fullscreen} onLabel={a11y.fsOn} offLabel={a11y.fsOff} className="ws-corner" />
    </div>
  );
  // One way to send the wheel: its link, its video, its code for a site are in one window.
  // (one word, the same as on the winner's ticket)
  const shareButton = (
    <button type="button" onClick={handleShare} className="pn-share" title={t.shareWheelHint} aria-label={sw.title}>
      <Share2 aria-hidden="true" />
      <span>{act.share}</span>
    </button>
  );
  const embedHref = `/spin-wheel-widget?${embedQuery(
    displayParticipants.map(p => p.pseudo.trim().slice(0, 60)).filter(Boolean).slice(0, EMBED_MAX_ENTRIES),
    (drawTitle || "").trim().slice(0, 60),
    isEmbedLang(language) ? language : "en",
    false,
  )}`;

  // The launch button: one spin, or the x10… draws counted at once.
  const launchMain = () => {
    if (busy) return;
    if (multiplier === 1 || elim || roulette) { handleDraw(); return; }
    // Several draws: made at once and counted. The launch button says so for a beat, then
    // the counts come (they used to come after up to three seconds of "Calculating",
    // a wait that was made up).
    const parts = participants;
    if (parts.length < 2) return;
    setIsCalculating(true);
    // Each line's weight (1 with equal chances); a name on two lines adds both.
    const counts: Record<string, number> = {};
    const slots: Record<string, number> = {};
    const lineWeight = (p: { weight: number }) => (weighted ? Math.max(0, Number(p.weight) || 0) : 1);
    parts.forEach(p => { counts[p.pseudo] = 0; slots[p.pseudo] = (slots[p.pseudo] ?? 0) + lineWeight(p); });
    const totalSlots = parts.reduce((sum, p) => sum + lineWeight(p), 0) || 1;
    const picks = weighted ? cryptoWeightedPicks(multiplier, parts.map(lineWeight)) : cryptoRandomInts(multiplier, parts.length);
    for (let i = 0; i < picks.length; i++) counts[parts[picks[i]].pseudo]++;
    const results = Object.entries(counts)
      .map(([name, count]) => ({ name, count, pct: (count / multiplier) * 100, exp: (slots[name] / totalSlots) * 100 }))
      .sort((a, b) => b.count - a.count);
    window.setTimeout(() => {
      setIsCalculating(false);
      setMultiResults(results);
      setSpinCount(prev => prev + multiplier);
      increment();
      if (customizeConfig.launchConfetti) setShowConfetti(true);
    }, 500);
  };

  shortcutRef.current = () => {
    if (totalWheels > 1) spinAgain();
    else if (!elimDone && canDrawMain) launchMain();
  };

  // A launch asked before this code had come was kept by the page's script
  // (layouts/Layout.astro): it is answered as soon as the wheel is there.
  useEffect(() => {
    if (waiting) return;
    const tool = stageRef.current?.closest(".home-ws[data-asked]");
    if (!tool) return;
    tool.removeAttribute("data-asked");
    shortcutRef.current?.();
  }, [waiting]);

  // What the options change in the draw: said on their tab while it is closed, so that
  // nothing that changes the draw is out of sight.
  const optionsOn = (totalWheels > 1
    ? [pw.wheels(totalWheels)]
    : [
        roulette ? (rouletteCount > 1 ? `${mw.roulette} · ${pw.winners(rouletteCount)}` : mw.roulette) : "",
        weightedOn ? ow.uneven : "",
        multiplier > 1 && !elim && !roulette ? times(multiplier) : "",
      ]).filter(Boolean);
  // The order of the list on show (the names are drawn at random whatever it is: it only changes the wheel's look).
  const collator = useMemo(() => {
    try { return new Intl.Collator(language); } catch { return new Intl.Collator(); }
  }, [language]);
  const sortedAZ = activePanelParticipants.length > 1 && activePanelParticipants.every((p, i, all) => i === 0 || collator.compare(all[i - 1].pseudo, p.pseudo) <= 0);
  const sortList = () => {
    if (busyRef.current) return;
    const dir = sortedAZ ? -1 : 1;
    changeList([...activePanelParticipants].sort((a, b) => dir * collator.compare(a.pseudo, b.pseudo)), { say: gw.sorted });
  };
  const shuffleList = () => {
    if (busyRef.current) return;
    const next = [...activePanelParticipants];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    changeList(next, { say: gw.shuffled });
  };
  // The paint of each slice, for the ticks of the list.
  const palette = WHEEL_THEMES[customizeConfig.theme]?.colors ?? DEFAULT_COLORS;
  // (the paint of a line is its slice's: in bands on a crowded wheel, as the wheel paints them)
  const paint = useCallback((i: number, n: number) => sliceColor(palette, i, n, sliceBand(n)), [palette]);
  const exampleChips = (
    <div className="pn-examples" role="group" aria-label={bw.examples}>
      <span className="pn-lists-word" aria-hidden="true">{bw.examples}</span>
      {examples.map((ex) => (
        <button key={ex.id} type="button" aria-pressed={sameNames(activePanelParticipants, ex.list)} disabled={busy} onClick={() => loadExample(ex.list)}>
          {ex.label}
        </button>
      ))}
    </div>
  );
  // The line of trust leads to the method: its page in the language when there is
  // one (nav.ts), else the section of this page that explains the draw (the
  // English page is not sent to a visitor who reads another language).
  const methodPage = localPath(language, "/how-the-wheel-works");
  const methodHref = language === "en" || methodPage !== "/how-the-wheel-works" ? methodPage : `#${METHOD_ANCHOR}`;

  // (smoothly, unless the visitor asked for less motion: the link alone jumps)
  const showMethod = (e: MouseEvent<HTMLAnchorElement>) => {
    const section = document.getElementById(METHOD_ANCHOR);
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // While a wheel turns, the launch button is Skip (not while a video of the
  // spin is being filmed: it would end before the wheel stops).
  const onSkip = (anySpinning || landing) && !video.recording ? skipSpin : undefined;
  // The x10… draws count results, which means nothing when each draw removes a
  // name; the roulette has its own number of winners.
  const multiOn = multiplier > 1 && !elim && !roulette;

  // Several wheels: one button spins them all (each hub still spins its own).
  const spinMs = roulette ? rouletteMs(rouletteCount) : spinSeconds * 1000;
  const spinAllRow = (
    <div className="flex items-stretch gap-2 justify-center w-full">
      <DrawButton onDraw={spinAgain} isSpinning={busy} disabled={busy} participantCount={2} mode="simple" label={mw.spinAll} hint={null} onSkip={onSkip} skipLabel={pw.skip} fillMs={spinMs} busyLabel={video.recording ? vw.rec : undefined} />
    </div>
  );

  const launchRow = elimDone ? (
                  // Elimination over: one name is left. The way on is to start again; the ranking can be read again.
                  <div className="elim-done">
                    <DrawButton onDraw={restoreElim} isSpinning={false} disabled={busy} participantCount={1} label={el.restart} hint={null} />
                    <button type="button" onClick={showRanking} className="elim-rank">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      {el.ranking}
                    </button>
                  </div>
  ) : (
                  // The launch button alone, full width (the number of draws is under "More
                  // options"; when it is more than one, the button says how many).
                  <div className="flex items-stretch gap-2 justify-center w-full">
                    <DrawButton
                      onDraw={launchMain}
                      isSpinning={busy}
                      disabled={!canDrawMain && !waiting}
                      participantCount={waiting ? 2 : canDrawMain ? participants.length : 0}
                      mode="simple"
                      label={roulette ? mw.launch : multiOn ? `${t.launchDraw} ${times(multiplier)}` : undefined}
                      onSkip={onSkip}
                      skipLabel={pw.skip}
                      fillMs={spinMs}
                      busyLabel={video.recording ? vw.rec : isCalculating ? ui.running(fmtCount(multiplier)) : undefined}
                    />
                  </div>
  );

  return (
    <div className="relative">
      <Toaster position="top-center" richColors />
      <StageTitle title={drawTitle} onChange={setDrawTitle} words={gw} disabled={busy || waiting} />
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* Publish confirmation: the gallery is public */}
      {confirmPublish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmPublish(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="publish-title" className="bg-card rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h2 id="publish-title" className="text-lg font-semibold text-foreground">{ui.pubTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{sw.pubText}</p>
            <input
              value={pubTitle}
              onChange={e => setPubTitle(e.target.value.slice(0, 80))}
              onKeyDown={e => { if (e.key === 'Enter' && pubTitle.trim().length >= 3) { setConfirmPublish(false); setDrawTitle(pubTitle.trim()); handleSaveWheel(pubTitle); } }}
              placeholder={ui.titlePh}
              aria-label={ui.addTitle}
              autoFocus
              className="mt-4 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
            />
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setConfirmPublish(false)} className="px-4 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors">{ui.cancel}</button>
              <button disabled={pubTitle.trim().length < 3} onClick={() => { setConfirmPublish(false); setDrawTitle(pubTitle.trim()); handleSaveWheel(pubTitle); }} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">{ui.pubOk}</button>
            </div>
          </div>
        </div>
      )}

      {/* Share window: a short link with a preview in chat apps, and where to send it. */}
      {shareOpen && (
        <ShareDialog
          open
          onClose={() => setShareOpen(false)}
          lang={language}
          title={drawTitle}
          entries={displayParticipants.map(p => (weighted ? { pseudo: p.pseudo, weight: p.weight } : { pseudo: p.pseudo }))}
          settings={{
            p: window.location.pathname,
            th: customizeConfig.theme,
            bs: customizeConfig.borderStyle,
            sd: customizeConfig.spinDuration,
            ...(roulette ? { an: "roulette", rw: rouletteCount } : {}),
            ...sharedWheels(extraWheels),
          }}
          fallbackUrl={buildShareURL(displayParticipants, drawTitle || undefined)}
          // The other ways to send a wheel, each a row that says what it does: they were tiles
          // under the launch button.
          doors={[
            { id: "video", icon: <Video />, label: vw.act, hint: vw.hint, disabled: !video.ready, onClick: () => { setShareOpen(false); video.start(); } },
            { id: "embed", icon: <Code />, label: act.embed, hint: ui.embedTitle, href: embedHref },
            ...(supabaseEnabled && participants.length >= 2 ? [{ id: "publish", icon: <Images />, label: sw.gallery, hint: sw.galleryHint, onClick: () => { setShareOpen(false); setPubTitle(drawTitle); setConfirmPublish(true); } }] : []),
          ]}
        />
      )}
      {video.dialog}
      {/* The counts of several draws made at once: a bar per name in the paint of its slice,
          and the line of its expected share. */}
      {multiResults && (
        <div className="many" onClick={() => closeMany.current()}>
          <div className="many-sheet" role="dialog" aria-modal="true" aria-labelledby="many-title" onClick={(e) => e.stopPropagation()}>
            <div className="many-head">
              <h2 id="many-title">{ui.results(fmtCount(multiplier))}</h2>
              <button type="button" autoFocus onClick={() => closeMany.current()} aria-label={t.winnerModalClose}>
                <X aria-hidden="true" />
              </button>
            </div>
            <ol className="many-rows">
              {(() => {
                // Bars on one scale, with room for the expected line of every name.
                const top = Math.max(...multiResults.map((r) => Math.max(r.pct, r.exp))) * 1.12 || 1;
                const place = new Map(participants.map((p, i) => [p.pseudo, i]));
                return multiResults.map((r, i) => (
                  <li key={r.name} style={{ "--paint": paint(place.get(r.name) ?? i, participants.length), "--v": `${(r.pct / top) * 100}%`, "--x": `${(r.exp / top) * 100}%` } as CSSProperties}>
                    <span className="many-n">{i + 1}</span>
                    <span className="many-name">{r.name}</span>
                    <span className="many-count"><b>{fmtCount(r.count)}×</b> {fmtPct.format(r.pct / 100)}</span>
                    <span className="many-bar" aria-hidden="true" title={`${fairWords(language).expected} ${fmtPct.format(r.exp / 100)}`} />
                  </li>
                ));
              })()}
            </ol>
            <p className="many-note">{fairWords(language).note}</p>
          </div>
        </div>
      )}

      <div className="ws-bleed">
        <div className="ws home-ws is-fit has-rail" data-waiting={waiting ? (written ? "example" : "list") : undefined}>

          {/* The wheel (or the wheels, side by side) */}
          <section ref={stageRef} tabIndex={-1} className={`ws-stage on-stage${totalWheels > 1 ? " is-multi" : ""}`}>
            {/* What the elimination mode has to say, whatever tab of the panel is open. */}
            <p className="sr-only elim-said" role="status">{elimSaid}</p>
            <div className={totalWheels > 1 ? "home-wheels" : "home-wheel flex flex-row flex-nowrap justify-center items-center max-w-full gap-2"} style={totalWheels > 1 ? { "--n": totalWheels, "--half": Math.ceil(totalWheels / 2) } as CSSProperties : undefined} data-lines={totalWheels > 3 ? 2 : undefined}>
              {waiting ? <WheelPoster /> : roulette ? (
                <Roulette
                  participants={getWheelParticipants(0)}
                  isSpinning={wheelIsSpinning[0] ?? false}
                  onComplete={handleRouletteComplete}
                  onSpin={() => handleWheelSpin(0)}
                  mode={weighted ? "advanced" : "simple"}
                  winnersCount={rouletteCount}
                  colors={WHEEL_THEMES[customizeConfig.theme]?.colors}
                  skipToken={skipToken}
                />
              ) : Array.from({ length: totalWheels }, (_, idx) => {
                const wheel = (
                  <SpinningWheel
                    key={idx}
                    participants={getWheelParticipants(idx)}
                    isSpinning={wheelIsSpinning[idx] ?? false}
                    onComplete={handleWheelComplete(idx)}
                    mode={weighted && idx === 0 ? "advanced" : "simple"}
                    winnersCount={1}
                    onSpin={() => handleWheelSpin(idx)}
                    onTick={soundOn && customizeConfig.spinSoundEnabled
                      ? () => playTick(customizeConfig.tickSound, customizeConfig.spinSoundVolume / 100)
                      : undefined}
                    colors={WHEEL_THEMES[customizeConfig.theme]?.colors}
                    borderStyle={customizeConfig.borderStyle}
                    backgroundImage={idx === 0 ? (wheelBgImage ?? undefined) : undefined}
                    size={wheelSize}
                    // (the room of each wheel: styles/home-stage.css, .home-wheels)
                    displaySize={totalWheels > 1 ? "var(--wheel-w)" : undefined}
                    spinDuration={spinSeconds}
                    drive="friction"
                    fineNames
                    clickToSpinLabel={t.clickToSpin}
                    clickToSpinSub={t.clickToSpinSub}
                    // (the keys spin every wheel: said on none of them when there are several)
                    keysHint={totalWheels === 1}
                    invite="hub"
                    // Unequal chances are always said on the slices, never left to be guessed.
                    showPercent={sharesShown && idx === 0}
                    onWeigh={totalWheels === 1 && !elim && participants.length > 1 ? weighSlices : undefined}
                    compact={totalWheels > 1}
                    wheelShape={customizeConfig.wheelShape}
                    hubTheme={customizeConfig.hubTheme}
                    skipToken={skipToken}
                  />
                );
                if (totalWheels === 1) return wheel;
                // Several wheels: each has its number under it, the one the panel names. The plate
                // is a button, with the pencil of what can be changed: it opens that wheel's list.
                return (
                  <div key={idx} className={`home-wheel-n${activeWheel === idx ? " is-on" : ""}`}>
                    {wheel}
                    <button type="button" className="home-plate" aria-pressed={activeWheel === idx} title={gw.namesOf(idx + 1)} aria-label={gw.namesOf(idx + 1)} onClick={() => showList(idx, true)}>
                      <Pencil aria-hidden="true" />
                      <span>{t.wheelPrefix} {idx + 1}</span>
                    </button>
                  </div>
                );
              })}
              {totalWheels === 1 && corners}
            </div>
            {totalWheels > 1 && corners}

            <div ref={launchMobileRef} className="ws-launch-mobile">{totalWheels === 1 ? launchRow : spinAllRow}</div>
            <input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            {/* The winning ticket lies on the wheel */}
            {showWinnerModal && winners.length > 0 && (
              elimTicket ? (
                elimTicket.ranking ? (
                  // Elimination over: the winner, the ranking under the name, and the way to start again.
                  <WinnerResult
                    lean
                    overlay
                    onClose={handleCloseModal}
                    winners={winners}
                    drawTitle={drawTitle || undefined}
                    entries={elimTicket.ranking.length}
                    at={elimAt ?? undefined}
                    accent={WHEEL_THEMES[customizeConfig.theme]?.colors?.[0]}
                    note={el.lastOut(elimTicket.out)}
                    ranking={{ title: el.ranking, names: elimTicket.ranking.slice(1) }}
                    // (the wheel now holds the winner alone: the image card draws it so)
                    wheel={{ slices: [{ pseudo: winners[0], color: WHEEL_THEMES[customizeConfig.theme]?.colors?.[0] ?? DEFAULT_COLORS[0], startAngle: 0, endAngle: Math.PI * 2 }], index: 0 }}
                    shareText={`${el.ranking}\n${elimTicket.ranking.map((name, i) => `${i + 1}. ${name}`).join("\n")}`}
                    againLabel={el.restart}
                    onRelaunch={restoreElim}
                  />
                ) : (
                  // A name leaves: a quiet ticket, and the next spin one key away.
                  <WinnerResult
                    key={drawCount}
                    lean
                    overlay
                    quiet
                    onClose={handleCloseModal}
                    winners={winners}
                    drawTitle={drawTitle || undefined}
                    entries={drawStamp?.entries}
                    accent={winColor}
                    drawNumber={drawCount}
                    banner={el.out}
                    note={el.left(elimTicket.left)}
                    shareText={`${el.out}${el.colon}${elimTicket.out}\n${el.left(elimTicket.left)}`}
                    againLabel={el.next}
                    onRelaunch={() => { closeTicket(); window.setTimeout(spinAgain, 60); }}
                    autoMs={elim && elimAuto && !elimHold ? ELIM_AUTO_MS : undefined}
                    held={elim && elimAuto && elimHold}
                    onAuto={() => {
                      // The ticket goes with the button that had the focus: it is kept on the
                      // stage meanwhile, so a keyboard does not start again from the top of the page.
                      stageRef.current?.focus({ preventScroll: true });
                      closeTicket();
                      window.setTimeout(() => { quietLaunchRef.current = true; spinAgain(); quietLaunchRef.current = false; }, 60);
                    }}
                    holdLabel={el.hold}
                    onHold={() => { setElimHold(true); setElimSaid(el.hold); }}
                  />
                )
              ) : (
              <WinnerResult
                lean
                overlay
                onClose={handleCloseModal}
                winners={winners}
                drawTitle={drawTitle || undefined}
                entries={drawStamp?.entries}
                accent={winColor}
                drawNumber={drawCount}
                wheel={winStop}
                canRemoveWinners={customizeConfig.showRemoveButton && winnersForRemoval.some(({ wheelIdx }) => {
                  const wp = wheelIdx === 0 ? participants : extraWheels[wheelIdx - 1]?.participants ?? [];
                  return wp.length > 2;
                })}
                onRemoveWinnersAndRespin={() => { handleRemoveFromModal(); window.setTimeout(spinAgain, 120); }}
                onRelaunch={() => { closeTicket(); window.setTimeout(spinAgain, 60); }}
              />
              )
            )}

            {/* The band under the wheel (styles/first-screen.css). */}
            <div className="ws-under">
              {/* Unequal chances: the way back, beside the wheel they were set on. */}
              {weighted && (
                <button type="button" className="home-even" onClick={evenChances} disabled={busy}>
                  <RotateCcw aria-hidden="true" />
                  {weighWords(language).even}
                </button>
              )}
            </div>

            {/* The proof, under the wheel (a computer): where the draw is made, where the list
                stays, and the way down to the section that explains it. */}
            <p className="home-proof">
              <Lock aria-hidden="true" />
              <span>{pw.trust}</span>
              <a href={`#${METHOD_ANCHOR}`} onClick={showMethod}>
                {pw.trustLink}
                <ChevronDown aria-hidden="true" />
              </a>
            </p>
          </section>

          {/* The panel: three views under one row of tabs (styles/panel.css).
              The list: its count, its label and Import on a line, then the names, each with the
              paint of its slice; the last lists of this device, for who has several; the one
              option people use often. The results, from the first one on. The options: every
              rarer choice, a row each, its icon on a paint of the wheel, in three groups.
              Foot (a computer): the launch button, then Share. */}
          <aside className="ws-panel pn" aria-label={`${ow.names}, ${gw.settings}`} {...(customizeOpen ? { inert: "" } : {})}>
            <div className="ws-panel-head pn-head">
              <div ref={tabsRef} className="pn-tabs pn-glide" role="tablist" aria-label={`${ow.names}, ${gw.settings}`} data-tabs={views.length}>
                {views.map((v, i) => {
                  const on = view === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      id={`home-tab-${v}`}
                      aria-selected={on}
                      aria-controls="home-panel-body"
                      aria-label={v === "options" && optionsOn.length > 0 ? `${gw.settings} (${optionsOn.join(", ")})` : undefined}
                      title={v === "options" && optionsOn.length > 0 ? optionsOn.join(" · ") : undefined}
                      tabIndex={on ? 0 : -1}
                      className={`pn-tab${on ? " is-on" : ""}`}
                      onClick={() => setPanelView(v)}
                      onKeyDown={(e) => {
                        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                        const other = views[(i + (e.key === "ArrowRight" ? 1 : -1) + views.length) % views.length];
                        setPanelView(other);
                        document.getElementById(`home-tab-${other}`)?.focus();
                      }}
                    >
                      {v === "options" && <SlidersHorizontal aria-hidden="true" />}
                      {/* (in place of the word where three do not fit: a window of 1024 px) */}
                      {v === "results" && <Trophy className="pn-tab-sign" aria-hidden="true" />}
                      <span className="pn-tab-word">{v === "list" ? ow.names : v === "results" ? t.indexResultsTab : gw.settings}</span>
                      {/* (the key starts the count's small beat again at each result) */}
                      {v === "results" && <span className="pn-tab-n" key={drawCount}>{history.length}</span>}
                      {v === "options" && optionsOn.length > 0 && <span className="pn-tab-n is-set">{optionsOn.length}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ws-panel-body pn-body" id="home-panel-body" role="tabpanel" aria-labelledby={`home-tab-${viewShown}`}>
              {viewShown === "results" ? (
                <>
                  <ol className="ws-draws pn-draws" role="list" aria-label={t.indexResultsTab}>
                    {history.map((h, i) => (
                      <li key={drawCount - i} className="ws-draw">
                        <span className="ws-draw-n">{drawCount - i}</span>
                        <span className="ws-draw-name">
                          <i style={{ background: h.color ?? "hsl(var(--muted-foreground))" }} aria-hidden="true" />
                          {h.names.join(", ")}
                        </span>
                        <time className="ws-draw-meta" dateTime={new Date(h.at).toISOString()}>{timeOf(h.at)}</time>
                      </li>
                    ))}
                  </ol>
                  <div className="pn-results-tools" role="group" aria-label={t.indexResultsTab}>
                    <button type="button" className="pn-tool" data-tone="violet" onClick={copyResults}>
                      {resultsCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                      <span aria-live="polite">{resultsCopied ? sw.copied : sw.copy}</span>
                    </button>
                    <button type="button" className="pn-tool" data-tone="jade" onClick={downloadResults} aria-label={resultWords(language).csv} title={resultWords(language).csv}>
                      <Download aria-hidden="true" />
                      <span>CSV</span>
                    </button>
                    <button type="button" className="pn-tool is-danger" onClick={() => { clearResults(); setPanelView("list"); }} disabled={busy} aria-label={t.indexClearResults} title={t.indexClearResults}>
                      <Trash2 aria-hidden="true" />
                      <span>{bw.clear}</span>
                    </button>
                  </div>
                </>
              ) : viewShown === "options" ? (
                // Three groups, named after what they change: the wheel, the draw, the list. A choice
                // that needs a next step has it on the line under it ("Names on wheel 2").
                <div className="pn-options">
                  <div className="pn-group" role="group" aria-labelledby="home-g-wheel">
                    <h2 className="pn-group-name" id="home-g-wheel">{gw.gWheel}</h2>
                    {/* (not on the page of the elimination wheel: the mode needs a single one) */}
                    {!elimination && (
                      <OptionRow icon={<LoaderPinwheel />} tone="ink" label={gw.wheels} id="home-wheels-label">
                        <Stepper
                          value={totalWheels}
                          min={1}
                          max={MOST_WHEELS}
                          onLess={() => removeWheel(totalWheels - 1)}
                          onMore={addWheel}
                          less={a11y.removeWheel(totalWheels)}
                          more={t.addWheel}
                          labelledBy="home-wheels-label"
                          disabled={busy}
                        />
                      </OptionRow>
                    )}
                    {totalWheels > 1 && <OptionDoor sub label={gw.namesOf(activeWheel + 1)} onClick={() => { showList(activeWheel); document.getElementById("home-tab-list")?.focus({ preventScroll: true }); }} />}
                    <OptionDoor icon={<Palette />} tone="vermilion" id="home-look" label={t.customizeTitle} onClick={openLook} disabled={busy} />
                    {/* Wheel or roulette: the same choice as on the tool pages. */}
                    {totalWheels === 1 && (
                      <OptionRow icon={<Dices />} tone="cobalt" label={mw.label} id="home-anim-label">
                        <Choice
                          value={anim}
                          options={[{ value: "wheel", label: mw.wheel }, { value: "roulette", label: mw.roulette, title: mw.hint }]}
                          onChange={chooseAnim}
                          labelledBy="home-anim-label"
                          disabled={busy}
                        />
                      </OptionRow>
                    )}
                    {roulette && !elimOn && (
                      <OptionRow sub label={mw.winners} id="home-winners-label">
                        <Stepper
                          value={rouletteCount}
                          min={1}
                          max={maxRouletteWinners}
                          onLess={() => setRouletteWinners(Math.max(1, rouletteCount - 1))}
                          onMore={() => setRouletteWinners(Math.min(maxRouletteWinners, rouletteCount + 1))}
                          less={mw.fewer}
                          more={mw.more}
                          labelledBy="home-winners-label"
                          disabled={busy}
                        />
                      </OptionRow>
                    )}
                  </div>
                  {totalWheels === 1 && (
                    <div className="pn-group" role="group" aria-labelledby="home-g-draw">
                      <h2 className="pn-group-name" id="home-g-draw">{gw.gDraw}</h2>
                      {/* Equal chances, or a weight per name (set beside each name, in the list). */}
                      <label className="pn-row pn-switch">
                        <span className="pn-chip" data-tone="violet" aria-hidden="true"><Percent /></span>
                        <span className="pn-opt-label">{ow.uneven}</span>
                        <input type="checkbox" role="switch" className="switch" checked={weightedOn} disabled={busy} onChange={(e) => { forget(); chooseWeighted(e.target.checked); }} />
                      </label>
                      {weightedOn && (
                        <OptionDoor sub label={t.adjustProbabilities} onClick={() => { setPanelView("list"); document.getElementById("home-tab-list")?.focus({ preventScroll: true }); }} />
                      )}
                      {/* The number of draws the launch button makes at once (x10…: counted, not spun). */}
                      {!elim && !roulette && (
                        <OptionRow icon={<Repeat />} tone="jade" label={ui.drawsCount} htmlFor="home-draws">
                          <select id="home-draws" className="pn-select" value={multiplierIdx} disabled={busy} onChange={(e) => setMultiplierIdx(Number(e.target.value))}>
                            {MULTIPLIERS.map((m, i) => <option key={m} value={i}>{times(m)}</option>)}
                          </select>
                        </OptionRow>
                      )}
                    </div>
                  )}
                  <div className="pn-group is-tools" role="group" aria-labelledby="home-g-list">
                    <h2 className="pn-group-name" id="home-g-list">{gw.gList}</h2>
                    <button type="button" className="pn-tool" data-tone="cobalt" onClick={shuffleList} disabled={busy || activePanelParticipants.length < 2}>
                      <Shuffle aria-hidden="true" />
                      <span>{t.shuffle}</span>
                    </button>
                    <button type="button" className="pn-tool" data-tone="cobalt" onClick={sortList} disabled={busy || activePanelParticipants.length < 2} title={sortedAZ ? t.sortZA : t.sortAZ} aria-label={sortedAZ ? t.sortZA : t.sortAZ}>
                      {sortedAZ ? <ArrowDownZA aria-hidden="true" /> : <ArrowDownAZ aria-hidden="true" />}
                      <span>{pw.sort}</span>
                    </button>
                    {saveWord && (
                      <button type="button" className="pn-tool" data-tone="cobalt" data-act="save-file" onClick={saveWheelFile} disabled={activePanelParticipants.length < 2} title={`${saveWord} (.csv)`}>
                        <Download aria-hidden="true" />
                        <span>{saveWord}</span>
                      </button>
                    )}
                    {exampleChips}
                    {lists.length > 0 && totalWheels === 1 && (
                      <button type="button" className="pn-tool is-danger" disabled={busy} onClick={forgetLists}>
                        <History aria-hidden="true" />
                        <span>{rw.forget} ({rw.yours})</span>
                      </button>
                    )}
                  </div>
                  {changed && (
                    <button type="button" className="pn-link pn-home" onClick={resetAll} disabled={busy}>
                      <RotateCcw aria-hidden="true" />
                      {gw.reset}
                    </button>
                  )}
                  {/* (what a setting has just done, for whoever listens to the page: the list says its own) */}
                  <p className="sr-only" role="status">{noticeShown?.say ?? ""}</p>
                </div>
              ) : (
              <>
              {/* Several wheels: whose list the panel shows, by the number under each wheel. */}
              {totalWheels > 1 && (
                <div className="pn-wheels">
                  <span className="sr-only" id="home-wheel-label">{t.wheelPrefix}</span>
                  <Choice
                    value={String(activeWheel)}
                    // (the word with each number where it fits: two or three wheels)
                    options={Array.from({ length: totalWheels }, (_, idx) => ({ value: String(idx), label: totalWheels <= 3 ? `${t.wheelPrefix} ${idx + 1}` : String(idx + 1), title: gw.namesOf(idx + 1) }))}
                    onChange={(v) => setActiveWheel(Number(v))}
                    labelledBy="home-wheel-label"
                  />
                </div>
              )}

              {/* The list (it can be read, not changed, while a wheel turns). */}
              <ParticipantInput
                panel
                mode={weighted && activeWheel === 0 ? "advanced" : "simple"}
                participants={written ?? activePanelParticipants}
                onParticipantsChange={changeList}
                // The names of a new wheel are an example: the first one added, or a pasted
                // list, takes their place instead of joining them.
                exampleList={untouched || waiting}
                examplesLeft={givenNames}
                notice={waiting ? null : notice}
                onSay={(say) => { setPast((p) => (p.length > 0 ? [] : p)); setRemark(say); }}
                disabled={busy}
                // "Alice 30 %": her slice takes 30 % of the wheel (one wheel).
                onChances={totalWheels === 1 ? takeChances : undefined}
                everyLine={everyLine}
                paint={paint}
                count={fmtCount((written ?? activePanelParticipants).length)}
                labelEnd={
                  // The same file choice as before (CSV, TXT, Excel), for the list on show.
                  <ImportListButton
                    onImport={(entries) => {
                      if (busyRef.current) return;
                      const list = listFromImport(entries, activePanelParticipants, everyLine);
                      if (list.length === 0) return;
                      // (a file with a column of tickets or percentages: they are the chances)
                      if (totalWheels === 1 && list.some((p) => p.weight !== list[0].weight)) takeChances(list);
                      else changeList(list, { say: gw.replaced });
                    }}
                    label={t.navImport}
                    title={lw.importFile}
                    disabled={busy}
                    className="pn-import"
                    iconClassName=""
                  />
                }
              />
              {/* The last lists of this device, one tap each: only for someone who has others. */}
              {offerLists && (
                <div className="pn-lists" role="group" aria-label={rw.yours}>
                  <span className="pn-lists-word" aria-hidden="true">{rw.yours}</span>
                  {lists.map((l) => (
                    <button key={l.born} type="button" aria-pressed={isCurrent(l)} disabled={busy} title={l.names.slice(0, 12).join(", ")} onClick={() => openList(l)}>
                      <bdi>{listName(l)}</bdi>
                    </button>
                  ))}
                </div>
              )}
              {/* With several wheels there is no launch button to say it. */}
              {totalWheels > 1 && activePanelParticipants.length < 2 && (
                <p className="pn-note" role="status">{t.addAtLeast2}</p>
              )}
              {/* A new wheel: what else it could start with, and the way to take it off. */}
              {totalWheels > 1 && untouched && exampleChips}
              {totalWheels > 1 && (
                <button type="button" className="pn-link is-danger" onClick={() => removeWheel(activeWheel)} disabled={busy}>
                  <X aria-hidden="true" />
                  {a11y.removeWheel(activeWheel + 1)}
                </button>
              )}

              {/* The option people use often, in their words: each name drawn leaves the
                  wheel (the elimination mode, one wheel). While it is on, its hint, its
                  second switch and the way back for the names out hang from it. */}
              {totalWheels === 1 && (
                <div className={`pn-group is-often${elimOn ? " is-on" : ""}`}>
                  <label className="pn-row pn-switch">
                    <span className="pn-chip" data-tone="jade" aria-hidden="true"><UserRoundMinus /></span>
                    <span className="pn-row-text">
                      <span className="pn-opt-label"><Strong text={pw.removeWinner} bold={ow.bold.out} /></span>
                      {elimOn && <span className="pn-opt-hint">{el.hint}</span>}
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={elimOn}
                      disabled={busy}
                      onChange={(e) => toggleElim(e.target.checked)}
                    />
                  </label>
                  {elimOn && (
                    <label className="pn-row pn-switch is-sub">
                      <span className="pn-row-text">
                        <span className="pn-opt-label">{el.auto}</span>
                      </span>
                      <input
                        type="checkbox"
                        role="switch"
                        className="switch"
                        checked={elimAuto}
                        onChange={(e) => setElimAuto(e.target.checked)}
                      />
                    </label>
                  )}
                  {backCount > 0 && (
                    <button type="button" className="pn-link" onClick={restoreElim} disabled={busy}>
                      <RotateCcw aria-hidden="true" />
                      {el.restore(backCount)}
                    </button>
                  )}
                </div>
              )}

              {/* Trust, beside the tool (charter, rule 17): where the draw is made, where the
                  list stays, and the way to the method. */}
              <p className="pn-trust">
                <Lock aria-hidden="true" />
                <span>{pw.trust} <a href={methodHref}>{pw.trustLink}</a></span>
              </p>

              </>
              )}
            </div>

            {/* What a setting has just done, and the way back: over the launch button, whatever
                part of the view is on show. (For the names, it is on their paper; on a phone,
                at the foot of the screen for both.) */}
            {viewShown === "options" && noticeShown && <div className="pn-notice"><NoticeLine notice={noticeShown} disabled={busy} /></div>}

            <div className="ws-panel-foot is-desk-only">
              <div ref={launchDeskRef} className="ws-launch-desk">{totalWheels === 1 ? launchRow : spinAllRow}</div>
              {shareButton}
            </div>
          </aside>

          {/* The look of the wheel, chosen in the panel's place. */}
          {customizeOpen && (
            <CustomizePanel
              config={customizeConfig}
              onChange={setCustomizeConfig}
              onClose={closeLook}
              docked
              extra={
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-foreground">{act.image}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => imgInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                    >
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                      {wheelBgImage ? t.toolbarChangeImage : t.toolbarAddImage}
                    </button>
                    {wheelBgImage && (
                      <button
                        type="button"
                        onClick={() => setWheelBgImage(null)}
                        className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title={a11y.removeImage}
                        aria-label={a11y.removeImage}
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              }
            />
          )}

          {/* A phone, while the panel is being used: at the foot of the screen, the launch button
              once its own place is out of sight, and what was just done with the way back (over
              the whole page, so out of the tool's own layers). */}
          {floating && createPortal(
            // (the line is the lower of the two: it stays where it is when the button comes back)
            <div ref={floatRef} className="home-float">
              {launchFar && <div className="home-float-go">{totalWheels === 1 ? launchRow : spinAllRow}</div>}
              {noticeShown && <NoticeLine notice={noticeShown} disabled={busy} />}
            </div>,
            document.body,
          )}

          {/* A phone: after the list, the way to send it. */}
          <div className="ws-acts-mobile">{shareButton}</div>

          {/* Left of the wheel, on a computer: the ad's column, nothing else. */}
          <AdRail lang={language} ready={!waiting && totalWheels === 1} />
        </div>
      </div>
    </div>
  );
};

/** A row of the options: its icon on a paint of the wheel, its name, its control at the end. */
function OptionRow({ icon, tone, label, id, htmlFor, sub = false, children }: { icon?: ReactNode; tone?: string; label: string; id?: string; htmlFor?: string; sub?: boolean; children: ReactNode }) {
  return (
    <div className={`pn-row${sub ? " is-sub" : ""}`}>
      {icon && <span className="pn-chip" data-tone={tone} aria-hidden="true">{icon}</span>}
      {htmlFor ? <label className="pn-opt-label" htmlFor={htmlFor}>{label}</label> : <span className="pn-opt-label" id={id}>{label}</span>}
      <span className="pn-row-end">{children}</span>
    </div>
  );
}

/** Minus, the number, plus: understood at once, at any age (Baymard's tests of quantities), and each press undoes the other. */
function Stepper({ value, min, max, onLess, onMore, less, more, labelledBy, disabled }: { value: number; min: number; max: number; onLess: () => void; onMore: () => void; less: string; more: string; labelledBy: string; disabled: boolean }) {
  return (
    <div className="stepper" role="group" aria-labelledby={labelledBy}>
      <button type="button" onClick={onLess} disabled={disabled || value <= min} aria-label={less} title={less}>
        <Minus className="w-4 h-4" aria-hidden="true" />
      </button>
      <output className="stepper-value" aria-live="polite">{value}</output>
      <button type="button" onClick={onMore} disabled={disabled || value >= max} aria-label={more} title={more}>
        <Plus className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** A row that leads somewhere (another view, the choice of the look). */
function OptionDoor({ id, icon, tone, label, onClick, disabled, sub = false }: { id?: string; icon?: ReactNode; tone?: string; label: string; onClick: () => void; disabled?: boolean; sub?: boolean }) {
  return (
    <button id={id} type="button" className={`pn-row is-door${sub ? " is-sub" : ""}`} onClick={onClick} disabled={disabled}>
      {icon && <span className="pn-chip" data-tone={tone} aria-hidden="true">{icon}</span>}
      <span className="pn-opt-label">{label}</span>
      <ChevronRight className="pn-row-go" aria-hidden="true" />
    </button>
  );
}

/** `elimination`: the page is about the elimination mode, which is on when it opens (/elimination-wheel). */
const HomepageIsland = ({ lang, elimination = false }: { lang?: string; elimination?: boolean }) => (
  <LanguageProvider initial={lang}>
    <HomepageIslandInner elimination={elimination} />
  </LanguageProvider>
);

export default HomepageIsland;
