import { useState, useCallback, useRef, useEffect, useMemo, type ChangeEvent, type MouseEvent } from "react";
import { useSpinCounter } from "@/hooks/useSpinCounter";
import { useWheelSound } from "@/hooks/useWheelSound";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import ParticipantInput, { ParticipantEntry, listFromImport, listWords } from "@/components/ParticipantInput";
import ImportListButton from "@/components/ImportListButton";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import { SpinningWheel, WheelPoster, DEFAULT_COLORS } from "@/components/SpinningWheel";
import type { CardWheel } from "@/lib/shareCard";
import { Roulette } from "@/components/Roulette";
import { wheelModeWords, readAnimChoice, saveAnimChoice, type AnimChoice } from "@/i18n/wheelModes";
import { useLocalStorageParticipants, listKey } from "@/hooks/useLocalStorageParticipants";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { WHEEL_THEMES } from "@/components/WheelThemePicker";
import { useCustomizeConfig, CustomizePanel, DEFAULT_CONFIG } from "@/components/CustomizePanel";
import { Share2, ImagePlus, Plus, Minus, X, ChevronDown, Pencil, Code, Volume2, VolumeX, RotateCcw, Trophy, Palette, Copy, Check, Download, Trash2, Lock } from "lucide-react";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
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
import { fairWords } from "@/i18n/fairWords";
import type { ListRequest } from "@/components/FairTest";
import { chanceWords, readWeighted, saveWeighted } from "@/i18n/chanceWords";
import { weighWords } from "@/i18n/weighWords";
import { recentWords } from "@/i18n/recentWords";
import { type SavedList, keepList, listName, readLists, writeLists } from "@/lib/recentLists";
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress, settingOf } from "@/lib/shareLinks";
import { cryptoRandomInts, cryptoWeightedPicks } from "@/lib/cryptoRandom";
import { EMBED_MAX_ENTRIES, embedQuery, isEmbedLang } from "@/lib/embedWheel";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { EXTRA_UI } from "@/i18n/extra";
import { type DrawnOut, isDrawnOut, takeOut, putBack, namesOut } from "@/lib/drawnOut";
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
/** "More options" left open on this device. */
const MORE_KEY = "rwp:home-more";
/** The first spin of a list takes its time; those that follow it (the next winner, once more) go
 *  faster. A length chosen in the settings is always kept. Seconds. */
const NEXT_SPIN_S = 4.5;
/** A list left alone this long (or changed) is a new draw: it gets the long spin again. */
const NEW_DRAW_MS = 120_000;
/** The wheel has stopped: its winner is read on it before the ticket comes over it. */
const TICKET_BEAT_MS = 480;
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
// Title of the list tab where the ticket's word (home.tEntries) means
// "number of entries" and would read wrong on a tab.
const ENTRIES_TAB_EXTRA: Record<string, string> = {
  ru: "Участники", uk: "Учасники", ja: "参加者", ko: "참가자", zh: "参与者", vi: "Người tham gia",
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

// Extra wheel data (wheels 2-5)
interface ExtraWheel {
  participants: ParticipantEntry[];
}

const HomepageIslandInner = ({ elimination = false }: { elimination?: boolean }) => {
  // The untouched example names are never saved: the hook is the one place
  // that decides what is kept.
  const { participants, setParticipants, isLoaded } = useLocalStorageParticipants(elimination ? ELIM_PAGE_LIST : undefined, { isExample: isUntouchedExample });
  const elimKey = elimination ? ELIM_PAGE_KEY : ELIM_KEY;
  const { t, language } = useLanguage();
  const ui = HOME_UI[language] ?? (EXTRA_UI[language]?.home as HomeUI | undefined) ?? HOME_UI.en;
  const extraA11y = EXTRA_UI[language]?.a11y;
  const a11y: HomeA11y = HOME_A11Y[language] ?? {
    ...HOME_A11Y.en,
    ...(extraA11y ? { fsOn: extraA11y.fsOn, fsOff: extraA11y.fsOff } : {}),
    removeWheel: REMOVE_WHEEL_EXTRA[language] ?? ((n: number) => `${t.removeWheel} ${t.wheelPrefix} ${n}`),
  };
  const entriesTab = ENTRIES_TAB_EXTRA[language] ?? ui.tEntries;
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
  const [editingTitle, setEditingTitle] = useState(false);
  // The draws of the visit, newest first (the last 20): who won, when, the paint of the slice.
  const [history, setHistory] = useState<{ names: string[]; at: number; color?: string }[]>([]);
  const winnerHistory = useMemo(() => history.map((h) => h.names), [history]);
  const [resultsCopied, setResultsCopied] = useState(false);
  // Number of draws since the visit began (or since the results were
  // cleared): the history keeps only the last 20, the count goes on.
  const [drawCount, setDrawCount] = useState(0);
  const titleInputRef = useRef<HTMLInputElement>(null);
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
  const [calcProgress, setCalcProgress] = useState(0);
  // pct: share drawn; exp: share expected by chance (a name written twice has twice the chance)
  const [multiResults, setMultiResults] = useState<{name: string; count: number; pct: number; exp: number}[] | null>(null);
  // The wheel whose list the panel shows (0 = the first; several wheels: a choice above the list).
  const [activeWheel, setActiveWheel] = useState(0);
  // "More options" (animation, chances, number of draws, another wheel): closed
  // until the visitor opens it, then as they left it (on this device).
  const [moreOpen, setMoreOpen] = useState(false);
  // (it unfolds when the visitor opens it, not when the page opens it as they left it)
  const [moreMoves, setMoreMoves] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem(MORE_KEY) === "1") setMoreOpen(true); } catch { /* private mode */ }
  }, []);
  const toggleMore = useCallback(() => {
    setMoreMoves(true);
    setMoreOpen((open) => {
      try { localStorage.setItem(MORE_KEY, open ? "0" : "1"); } catch { /* private mode */ }
      return !open;
    });
  }, []);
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

  // The header's Import (CSV/TXT) fills the first wheel's list (not during a spin).
  useHeaderImport((list) => {
    if (busyRef.current) return;
    setParticipants(list);
    if (list.some((p) => p.weight !== list[0].weight)) { setWeightedOn(true); saveWeighted(true); }
    setActiveWheel(0);
  });

  // Multi-wheel winner collection: wait for ALL wheels to finish
  const pendingWinnersRef = useRef<Map<number, string[]>>(new Map());
  const [winnersForRemoval, setWinnersForRemoval] = useState<Array<{name: string, wheelIdx: number}>>([]);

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
          if (settingOf<string>(w.settings, "an", "string") === "roulette") {
            setAnim("roulette");
            const rw = settingOf<number>(w.settings, "rw", "number");
            if (rw && rw >= 1 && rw <= 20) setRouletteWinners(Math.round(rw));
          }
        } else {
          toast.error(sw.missing);
          if (participants.length === 0) setParticipants(defaultNames);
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
          setParticipants(defaultNames);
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
    } else if (participants.length === 0 || isUntouchedExample(participants)) {
      // Nothing saved: the page's own examples. (An example list can only
      // come from storage if it was saved before examples stopped being
      // saved: it is shown in the page's language, and the hook drops it.)
      setParticipants(defaultNames);
      setElimOut([]);
    }
  }, [isLoaded, hasInitialized]);

  // Share: a window with a short link and the apps to send it to.
  const sw = shareWords(language);
  // ── The board's words, its examples, the results' actions ──
  const bw = boardWords(language);
  // ── The panel's own words, and the import's (shared with the list's box) ──
  const pw = panelWords(language);
  const lw = listWords(language);
  const rw = recentWords(language);
  const examples = useMemo(() => [
    { id: "names", label: bw.exNames, list: worldNameEntries(language).map((p) => p.pseudo) },
    { id: "yesno", label: `${bw.yes} / ${bw.no}`, list: [bw.yes, bw.no] },
    // (isolated left to right: in Arabic the range would read "10–1")
    { id: "numbers", label: "\u20661–10\u2069", list: Array.from({ length: 10 }, (_, k) => String(k + 1)) },
  ], [bw, language]);
  // (the examples stay offered while the list is still one of them, or the names a new wheel shows)
  const starterList = participants.length === 0 || isUntouchedExample(participants) || examples.some((ex) => sameNames(participants, ex.list));
  const loadExample = (list: string[]) => {
    if (busyRef.current) return;
    setParticipants(list.map((pseudo) => ({ pseudo, weight: 1 })));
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
  const clearResults = () => { setHistory([]); setDrawCount(0); };
  // The panel's two views, once there is a result to show: the list, or the
  // results. (Before the first spin there is one view and no tab: an empty
  // "Results" tab would be one more thing to read.)
  const [panelView, setPanelView] = useState<"list" | "results">("list");
  const showResults = panelView === "results" && history.length > 0;
  const [shareOpen, setShareOpen] = useState(false);
  const handleShare = () => setShareOpen(true);
  const [customizeOpen, setCustomizeOpen] = useState(false);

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

  // What the first wheel shows: the list as typed. An empty list shows the
  // examples so the wheel keeps its place, but nothing is ever drawn from
  // fewer than 2 entries (the launch says to add at least 2).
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
  const cw = chanceWords(language);
  // A pin of the wheel was pulled: the shares go to the list, which becomes a weighted one.
  const weighSlices = (shares: number[]) => {
    if (busyRef.current) return;
    setParticipants((participants.length > 0 ? participants : defaultNames).map((p, i) => ({ ...p, weight: shares[i] ?? p.weight })));
    if (!weightedOn) chooseWeighted(true);
  };
  const takeChances = useCallback((list: ParticipantEntry[]) => {
    if (busyRef.current) return;
    chancesFrom.current = "just pasted";
    setParticipants(list);
    setWeightedOn(true);
    saveWeighted(true);
  }, [setParticipants]);
  const evenChances = () => {
    if (busyRef.current) return;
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
  const getWheelParticipants = useCallback((idx: number): ParticipantEntry[] => {
    const own = wheelEntries(idx);
    return own.length > 0 ? own : defaultNames;
  }, [wheelEntries, defaultNames]);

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
    if (fits ? box.top >= top - 24 && box.bottom <= height + 40 : wheel.top >= top - 8 && wheel.bottom <= height + 8) return 0;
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
  const launchAfterScroll = useCallback((idx: number, wait: number) => {
    // The press shows at once (an attribute the stylesheet reads, no render), then
    // the wheel gets ready: under a tenth of a second an answer feels immediate, and
    // on a slow phone the first turn takes longer than that to prepare.
    const tool = stageRef.current?.parentElement;
    tool?.setAttribute("data-launching", "");
    const start = () => {
      pendingLaunchRef.current = false;
      tool?.removeAttribute("data-launching");
      if (entriesRef.current(idx) < 2) return;
      spinStartRef.current = Date.now();
      setSpinSeconds(spinLengthRef.current(idx));
      if (idx === 0) keepRef.current();
      setWheelIsSpinning(prev => { const a = [...prev]; a[idx] = true; return a; });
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
    if (pendingLaunchRef.current || showTicketRef.current || wheelIsSpinning[idx] || isCalculating || wheelEntries(idx).length < 2) return;
    // (with several wheels the one whose hub was pressed is in view: the page stays put)
    launchAfterScroll(idx, totalWheels === 1 ? scrollToStage() : 0);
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
    const removal = entries.flatMap(([idx, names]) => names.map(name => ({ wheelIdx: idx, name })));
    pendingWinnersRef.current.clear();

    // Elimination mode: the name drawn leaves the list. With one name left,
    // that name wins and the ticket shows the ranking. (Names are counted,
    // not lines: a name written on two lines leaves with both, and a wheel
    // that only repeats one name has nobody to eliminate.)
    const here = new Set(participants.map(p => p.pseudo));
    const leaving = elimOn && totalWheels === 1 && allWinners.length === 1 && here.size >= 2;
    const survivor = leaving && here.size === 2 ? participants.find(p => p.pseudo !== allWinners[0])?.pseudo : undefined;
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
        const { next, taken } = takeOut(participants, [name]);
        // A name typed back in the list was no longer out (it may be the one that leaves now).
        const out = [...elimOut.filter(e => !here.has(e.pseudo)), ...taken];
        const left = here.size - 1;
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
      setHistory(prev => [{ names: allWinners, at: at.getTime(), color: sliceColor }, ...prev].slice(0, 20));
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
    launchAfterScroll(0, totalWheels === 1 ? scrollToStage() : 0);
  }, [wheelIsSpinning, isCalculating, participants.length, scrollToStage, totalWheels, launchAfterScroll]);

  // Spin again from the ticket: every wheel on the stage.
  const spinAgainRef = useRef<() => void>(() => {});
  spinAgainRef.current = () => {
    if (totalWheels === 1) { handleDraw(); return; }
    for (let i = 0; i < totalWheels; i++) handleWheelSpin(i);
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
  useSpinShortcut(() => shortcutRef.current(), !showWinnerModal && !multiResults && !shareOpen && !confirmPublish && !customizeOpen);

  // The results of the x10… draws close with Escape too, as the ticket does.
  useEffect(() => {
    if (!multiResults) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMultiResults(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [multiResults]);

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

  const handleCloseModal = useCallback(() => {
    closeTicket();
    focusLaunch();
  }, [closeTicket, focusLaunch]);

  const handleRemoveFromModal = useCallback(() => {
    winnersForRemoval.forEach(({ name, wheelIdx }) => {
      if (wheelIdx === 0) {
        setParticipants(prev => prev.filter(p => p.pseudo !== name));
      } else {
        const eIdx = wheelIdx - 1;
        setExtraWheels(prev => {
          const next = [...prev];
          if (next[eIdx]) next[eIdx] = { participants: next[eIdx].participants.filter(p => p.pseudo !== name) };
          return next;
        });
      }
    });
    setShowWinnerModal(false);
    setWinners([]);
    setWinnersForRemoval([]);
  }, [winnersForRemoval, setParticipants]);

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

  // Add wheel (max 5 total)
  const addWheel = useCallback(() => {
    if (totalWheels >= 5 || busyRef.current) return;
    setExtraWheels(prev => [...prev, { participants: [...defaultNames] }]);
    setWheelIsSpinning(prev => [...prev, false]);
    setActiveWheel(totalWheels); // the panel shows the new wheel's list
  }, [totalWheels]);

  // Remove wheel N (N >= 1)
  const removeWheel = useCallback((idx: number) => {
    if (idx < 1 || busyRef.current) return;
    setExtraWheels(prev => prev.filter((_, i) => i !== idx - 1));
    setWheelIsSpinning(prev => prev.filter((_, i) => i !== idx));
    setActiveWheel(idx > 1 ? idx - 1 : 0);
  }, []);

  // The list the panel shows, and how it changes (the first wheel's, or the one chosen above it).
  const activePanelParticipants: ParticipantEntry[] =
    activeWheel === 0 ? participants :
    extraWheels[activeWheel - 1]?.participants ?? defaultNames;

  const setActivePanelParticipants = useCallback((ps: ParticipantEntry[]) => {
    if (activeWheel === 0) {
      setParticipants(ps);
    } else {
      const eIdx = activeWheel - 1;
      setExtraWheels(prev => {
        const next = [...prev];
        next[eIdx] = { participants: ps };
        return next;
      });
    }
  }, [activeWheel, setParticipants]);

  // The launch button and the number of draws: under the wheel on a phone, under the list on a computer.
  // It stays in place during the spin (disabled, "Spinning…"); under 2 entries
  // it is disabled and says to add at least 2.
  // The action bar: under the launch button in the panel on a computer, under
  // the wheel's own launch button on a phone (the same element twice, one of
  // them hidden, as the launch row itself).
  const actionBar = (
    <>
      {/* Every action is a button with its word, on a symmetric grid
          (sharing first, then what the wheel shows). */}
      <ActBar label={act.group}>
        <button type="button" onClick={handleShare} className="ws-act" data-act="share" title={t.shareWheelHint}>
          <Share2 aria-hidden="true" />
          <span>{act.share}</span>
        </button>
        {/* The vertical video of the next spin (Publish is in the Share window). */}
        {video.tile}
        <a
          href={`/spin-wheel-widget?${embedQuery(
            displayParticipants.map(p => p.pseudo.trim().slice(0, 60)).filter(Boolean).slice(0, EMBED_MAX_ENTRIES),
            (drawTitle || "").trim().slice(0, 60),
            isEmbedLang(language) ? language : "en",
            false,
          )}`}
          target="_blank"
          rel="noopener"
          className="ws-act"
          data-act="embed"
          title={ui.embedTitle}
        >
          <Code aria-hidden="true" />
          <span>{act.embed}</span>
        </a>
        {/* Look, sounds, spin time and the wheel's picture: one window. */}
        <button type="button" onClick={() => setCustomizeOpen(true)} disabled={busy} className="ws-act" data-act="customize" title={t.customizeTitle}>
          <Palette aria-hidden="true" />
          <span>{act.customize}</span>
        </button>
        {/* Same sound switch as every other wheel of the site. */}
        <button
          type="button"
          onClick={toggleSound}
          className="ws-act"
          data-act="sound"
          aria-pressed={soundOn}
          title={soundOn ? t.soundOn : t.soundOff}
        >
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          <span>{act.sound}</span>
        </button>
        <FullscreenAct label={act.fullscreen} onLabel={a11y.fsOn} offLabel={a11y.fsOff} />
      </ActBar>
    </>
  );

  // The launch button: one spin, or the x10… draws counted at once.
  const launchMain = () => {
    if (busy) return;
    if (multiplier === 1 || elim || roulette) { handleDraw(); return; }
    // Multi-spin: show calculating animation then results
    const parts = participants;
    if (parts.length < 2) return;
    setIsCalculating(true);
    setCalcProgress(0);
    // Animate progress bar
    const startTime = Date.now();
    const duration = Math.min(1200 + multiplier * 0.02, 3000);
    const tick = () => {
      const p = Math.min((Date.now() - startTime) / duration * 100, 99);
      setCalcProgress(p);
      if (p < 99) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // Calculate results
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
    setTimeout(() => {
      setCalcProgress(100);
      setTimeout(() => {
        setIsCalculating(false);
        setMultiResults(results);
        setSpinCount(prev => prev + multiplier);
        increment();
        if (customizeConfig.launchConfetti) setShowConfetti(true);
      }, 200);
    }, duration);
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

  // What "More options" holds, and what it says while it is closed: each of its
  // choices that is not at its default, so nothing that changes the draw is out of sight.
  const canAddWheel = totalWheels < 5 && !elimination;
  const moreHasContent = totalWheels === 1 || canAddWheel;
  const moreSummary = (totalWheels > 1
    ? [pw.wheels(totalWheels)]
    : [
        roulette ? (rouletteCount > 1 ? `${mw.roulette} · ${pw.winners(rouletteCount)}` : mw.roulette) : "",
        weightedOn ? cw.weighted : "",
        multiplier > 1 && !elim && !roulette ? times(multiplier) : "",
      ]).filter(Boolean).join(" · ");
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
  const spinAllRow = (
    <div className="flex items-stretch gap-2 justify-center w-full">
      <DrawButton onDraw={spinAgain} isSpinning={busy} disabled={busy} participantCount={2} mode="simple" label={mw.spinAll} hint={null} onSkip={onSkip} skipLabel={pw.skip} />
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
                    />
                  </div>
  );

  return (
    <div className="relative">
      <Toaster position="top-center" richColors />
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
          }}
          fallbackUrl={buildShareURL(displayParticipants, drawTitle || undefined)}
          onPublish={supabaseEnabled && participants.length >= 2 ? () => { setShareOpen(false); setPubTitle(drawTitle); setConfirmPublish(true); } : undefined}
        />
      )}
      {video.dialog}
      {customizeOpen && (
        <CustomizePanel
          config={customizeConfig}
          onChange={setCustomizeConfig}
          onClose={() => setCustomizeOpen(false)}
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

      {/* Multi-spin results modal */}
      {multiResults && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setMultiResults(null)}>
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="bg-primary px-6 py-3 flex items-center justify-between shrink-0">
              <p className="text-primary-foreground font-bold text-base">
                {ui.results(fmtCount(multiplier))}
              </p>
              <button onClick={() => setMultiResults(null)} aria-label={t.winnerModalClose} title={t.winnerModalClose} className="text-primary-foreground/70 hover:text-primary-foreground text-xl font-bold"><span aria-hidden="true">✕</span></button>
            </div>
            <div className="overflow-y-auto p-4 space-y-1.5">
              {(() => {
                // Bars on one scale, with room for the expected line of every name.
                const top = Math.max(...multiResults.map(r => Math.max(r.pct, r.exp))) * 1.12 || 1;
                const fw = fairWords(language);
                return multiResults.map((r, i) => (
                  <div key={r.name} className={`px-3 py-2 rounded-lg ${i === 0 ? 'bg-primary/15 border border-primary/30' : i < 3 ? 'bg-muted/50' : 'bg-muted/20'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold w-5 shrink-0 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}.</span>
                      <span className={`flex-1 font-semibold truncate ${i === 0 ? 'text-foreground text-base' : i < 3 ? 'text-foreground text-sm' : 'text-muted-foreground text-xs'}`}>{r.name}</span>
                      <span className={`font-mono font-bold shrink-0 ${i === 0 ? 'text-primary text-base' : 'text-muted-foreground text-xs'}`}>{fmtCount(r.count)}×</span>
                      <span className={`font-mono shrink-0 ${i === 0 ? 'text-primary text-sm' : 'text-muted-foreground text-xs'}`}>({fmtPct.format(r.pct / 100)})</span>
                    </div>
                    <div className="fair-bar" aria-hidden="true">
                      <span className="fair-fill" style={{ width: `${(r.pct / top) * 100}%` }} />
                      <span className="fair-exp" style={{ left: `${(r.exp / top) * 100}%` }} title={`${fw.expected} ${fmtPct.format(r.exp / 100)}`} />
                    </div>
                  </div>
                ));
              })()}
              <p className="fair-note">{fairWords(language).note}</p>
            </div>
          </div>
        </div>
      )}

      {/* Calculating overlay for multi-spin */}
      {isCalculating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-card rounded-2xl shadow-2xl p-8 text-center space-y-5 max-w-sm w-full mx-4">
            <div className="mx-auto w-10 h-10 rounded-full border-4 border-muted border-t-primary animate-spin" aria-hidden="true" />
            <div>
              <p className="text-xl font-bold text-foreground">{ui.running(fmtCount(multiplier))}</p>
              <p className="text-sm text-muted-foreground mt-1">{ui.computing}</p>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-100"
                style={{ width: `${calcProgress}%` }}
              />
            </div>
            <div className="flex justify-center gap-1">
              {[0,1,2,3,4].map(i => (
                <span key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        </div>
      )}


      <div className="ws-bleed">
        <div className="ws home-ws is-fit has-rail" data-waiting={waiting ? (written ? "example" : "list") : undefined}>

          {/* The wheel (or the wheels, side by side) */}
          <section ref={stageRef} tabIndex={-1} className={`ws-stage on-stage${totalWheels > 1 ? " is-multi" : ""}`}>
            {/* What the elimination mode has to say, whatever tab of the panel is open. */}
            <p className="sr-only elim-said" role="status">{elimSaid}</p>
            <div className={`flex flex-row flex-nowrap justify-center items-center max-w-full ${totalWheels > 1 ? "home-wheels gap-7 overflow-x-auto" : "gap-2"}`}>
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
              ) : Array.from({ length: totalWheels }, (_, idx) => (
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
                  displaySize={totalWheels > 1 ? `min(calc((88cqw - ${(totalWheels - 1) * 1.75}rem) / ${totalWheels}), calc(100svh - 260px))` : undefined}
                  spinDuration={spinSeconds}
                  drive="friction"
                  clickToSpinLabel={t.clickToSpin}
                  clickToSpinSub={t.clickToSpinSub}
                  keysHint
                  invite="hub"
                  // Unequal chances are always said on the slices, never left to be guessed.
                  showPercent={weighted && idx === 0}
                  onWeigh={totalWheels === 1 && !elim ? weighSlices : undefined}
                  compact={totalWheels > 1}
                  wheelShape={customizeConfig.wheelShape}
                  hubTheme={customizeConfig.hubTheme}
                  skipToken={skipToken}
                />
              ))}
            </div>

            <div ref={launchMobileRef} className="ws-launch-mobile">{totalWheels === 1 ? launchRow : spinAllRow}</div>
            <input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            {/* The winning ticket lies on the wheel */}
            {showWinnerModal && winners.length > 0 && (
              elimTicket ? (
                elimTicket.ranking ? (
                  // Elimination over: the winner, the ranking under the name, and the way to start again.
                  <WinnerResult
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

            {/* The band under the wheel (styles/first-screen.css): the title of the
                draw, when it has one (it is written under "More options"). */}
            <div className="ws-under">
              {editingTitle ? (
                <input
                  ref={titleInputRef}
                  autoFocus
                  value={drawTitle}
                  onChange={e => setDrawTitle(e.target.value)}
                  onBlur={() => setEditingTitle(false)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditingTitle(false); }}
                  placeholder={ui.titlePh}
                  aria-label={ui.addTitle}
                  className="home-title-input"
                />
              ) : drawTitle ? (
                <button type="button" onClick={() => setEditingTitle(true)} className="home-title group has-title">
                  <span>{drawTitle}</span>
                  <Pencil className="home-title-pen" aria-hidden="true" />
                </button>
              ) : null}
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

          {/* The panel: the list and its options, as tall as the stage (styles/panel.css).
              Head: the list's title and count; from the first result on, the results
              beside it, as a second tab. Body: the list, labelled above with Import at the
              end of the label's line, which takes the room the panel has; its tools; the
              one-tap examples while the list is one; the one option people use often;
              "More options", closed until opened (then as the visitor left it), which
              says what is on inside while it is closed; one line on where the draw is
              made. Foot (a computer): the launch button, then the six tiles. */}
          <aside className="ws-panel pn" aria-label={entriesTab}>
            <div className="ws-panel-head pn-head">
              {history.length === 0 ? (
                <h2 className="pn-title" id="home-list-title">
                  {entriesTab}
                  <span className="pn-count">{fmtCount((written ?? activePanelParticipants).length)}</span>
                </h2>
              ) : (
                <div className="pn-tabs" role="tablist" aria-label={entriesTab}>
                  {(["list", "results"] as const).map((v) => {
                    const on = showResults === (v === "results");
                    return (
                      <button
                        key={v}
                        type="button"
                        role="tab"
                        id={`home-tab-${v}`}
                        aria-selected={on}
                        aria-controls="home-panel-body"
                        tabIndex={on ? 0 : -1}
                        className={`pn-tab${on ? " is-on" : ""}`}
                        onClick={() => setPanelView(v)}
                        onKeyDown={(e) => {
                          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                          const other = v === "list" ? "results" : "list";
                          setPanelView(other);
                          document.getElementById(`home-tab-${other}`)?.focus();
                        }}
                      >
                        {v === "list" ? entriesTab : t.indexResultsTab}
                        {/* (the key starts the count's small beat again at each result) */}
                        <span className="pn-count" key={v === "list" ? "n" : drawCount}>{v === "list" ? fmtCount(activePanelParticipants.length) : history.length}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              className="ws-panel-body pn-body"
              id="home-panel-body"
              {...(history.length > 0 ? { role: "tabpanel", "aria-labelledby": showResults ? "home-tab-results" : "home-tab-list" } : {})}
            >
              {showResults ? (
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
                  <div className="ws-board-tools pn-results-tools" role="group" aria-label={t.indexResultsTab}>
                    <button type="button" onClick={copyResults}>
                      {resultsCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                      <span aria-live="polite">{resultsCopied ? sw.copied : sw.copy}</span>
                    </button>
                    <button type="button" onClick={downloadResults} aria-label={resultWords(language).csv} title={resultWords(language).csv}>
                      <Download aria-hidden="true" />
                      <span>CSV</span>
                    </button>
                    <button type="button" onClick={() => { clearResults(); setPanelView("list"); }} disabled={busy} aria-label={t.indexClearResults} title={t.indexClearResults}>
                      <Trash2 aria-hidden="true" />
                      <span>{bw.clear}</span>
                    </button>
                  </div>
                </>
              ) : (
              <>
              {/* Several wheels: whose list the panel shows (a choice of views, not tabs). */}
              {totalWheels > 1 && (
                <div className="pn-wheels">
                  <div className="pn-opt is-static">
                    <span className="pn-opt-label" id="home-wheel-label">{t.wheelPrefix}</span>
                    <div className="seg is-inline pn-seg" role="radiogroup" aria-labelledby="home-wheel-label">
                      {Array.from({ length: totalWheels }, (_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          role="radio"
                          aria-checked={activeWheel === idx}
                          aria-label={`${t.wheelPrefix} ${idx + 1}`}
                          className={`seg-item${activeWheel === idx ? " is-active" : ""}`}
                          onClick={() => setActiveWheel(idx)}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  {activeWheel > 0 && (
                    <button type="button" className="pn-link is-danger" onClick={() => removeWheel(activeWheel)} disabled={busy}>
                      <X aria-hidden="true" />
                      {a11y.removeWheel(activeWheel + 1)}
                    </button>
                  )}
                </div>
              )}

              {/* The list (it can be read, not changed, while a wheel turns). */}
              <ParticipantInput
                panel
                mode={weighted && activeWheel === 0 ? "advanced" : "simple"}
                participants={written ?? activePanelParticipants}
                onParticipantsChange={setActivePanelParticipants}
                // The names of a new wheel are an example: the first click selects them, and a
                // pasted list takes their place instead of joining them.
                exampleList={isExampleNames(activePanelParticipants)}
                disabled={busy}
                // "Alice 30 %": her slice takes 30 % of the wheel (one wheel).
                onChances={totalWheels === 1 ? takeChances : undefined}
                labelEnd={
                  // The same file choice as before (CSV, TXT, Excel), for the list on show.
                  <ImportListButton
                    onImport={(entries) => {
                      if (busyRef.current) return;
                      const list = listFromImport(entries, activePanelParticipants);
                      if (list.length === 0) return;
                      // (a file with a column of tickets or percentages: they are the chances)
                      if (totalWheels === 1 && list.some((p) => p.weight !== list[0].weight)) takeChances(list);
                      else setActivePanelParticipants(list);
                    }}
                    label={t.navImport}
                    title={lw.importFile}
                    disabled={busy}
                    className="pn-import"
                    iconClassName=""
                  />
                }
              />
              {/* One tap fills the wheel, while its list is still an example: with the last
                  lists of this device for someone who comes back, else with an example. */}
              {offerLists ? (
                <div className="pn-examples is-lists" role="group" aria-label={rw.yours}>
                  <span className="pn-examples-word" aria-hidden="true">{rw.yours}</span>
                  <button type="button" className="is-forget" disabled={busy} onClick={forgetLists}>{rw.forget}</button>
                  <div className="pn-lists">
                    {lists.map((l) => (
                      <button key={l.born} type="button" aria-pressed={isCurrent(l)} disabled={busy} title={l.names.slice(0, 12).join(", ")} onClick={() => openList(l)}>
                        <bdi>{listName(l)}</bdi>
                      </button>
                    ))}
                  </div>
                </div>
              ) : forgotten ? (
                <p className="pn-toast" role="status">
                  <span>{rw.forgotten}</span>
                  <button type="button" onClick={bringBackLists}>
                    <RotateCcw aria-hidden="true" />
                    {lw.undo}
                  </button>
                </p>
              ) : starterList && totalWheels === 1 && (
                <div className="pn-examples" role="group" aria-label={bw.examples}>
                  {examples.map((ex) => (
                    <button key={ex.id} type="button" aria-pressed={sameNames(written ?? participants, ex.list)} disabled={busy} onClick={() => loadExample(ex.list)}>
                      {ex.label}
                    </button>
                  ))}
                </div>
              )}
              {/* With several wheels there is no launch button to say it. */}
              {totalWheels > 1 && activePanelParticipants.length < 2 && (
                <p className="pn-note" role="status">{t.addAtLeast2}</p>
              )}

              {/* The option people use often, in their words: each name drawn leaves the
                  wheel (the elimination mode, one wheel). While it is on, its hint, its
                  second switch and the way back for the names out hang from it. */}
              {totalWheels === 1 && (
                <div className="pn-opts">
                  <label className={`pn-opt pn-switch${elimOn ? " is-on" : ""}`}>
                    <span className="pn-opt-text">
                      <span className="pn-opt-label">{pw.removeWinner}</span>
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
                    <label className={`pn-opt pn-switch is-sub${elimAuto ? " is-on" : ""}`}>
                      <span className="pn-opt-text">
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
                  {outCount > 0 && (
                    <button type="button" className="pn-link" onClick={restoreElim} disabled={busy}>
                      <RotateCcw aria-hidden="true" />
                      {el.restore(outCount)}
                    </button>
                  )}
                </div>
              )}

              {/* More options: the rarer choices, one click away (the same group as on the
                  percentage wheel). Closed, it names what is on inside, so nothing that
                  changes the draw is out of sight. */}
              {moreHasContent && (
                <div className={`pn-more${moreOpen ? " is-open" : ""}${moreMoves ? " is-moving" : ""}`}>
                  <button type="button" className="pn-more-btn" aria-expanded={moreOpen} aria-controls="home-more" onClick={toggleMore}>
                    <span className="pn-more-label">{pw.more}</span>
                    {!moreOpen && moreSummary && <span className="pn-more-sum">{moreSummary}</span>}
                    <ChevronDown aria-hidden="true" />
                  </button>
                  <div id="home-more" className="pn-more-body">
                    <div className="pn-more-inner">
                      {totalWheels === 1 && (
                        <>
                          {/* Wheel or roulette: the same choice as on the tool pages. */}
                          <div className="pn-opt is-static">
                            <span className="pn-opt-label" id="home-anim-label">{mw.label}</span>
                            <div className="seg is-inline" role="radiogroup" aria-labelledby="home-anim-label">
                              {(["wheel", "roulette"] as const).map((v) => (
                                <button
                                  key={v}
                                  type="button"
                                  role="radio"
                                  aria-checked={anim === v}
                                  className={`seg-item${anim === v ? " is-active" : ""}`}
                                  title={v === "roulette" ? mw.hint : undefined}
                                  disabled={busy}
                                  onClick={() => chooseAnim(v)}
                                >
                                  {mw[v]}
                                </button>
                              ))}
                            </div>
                          </div>
                          {roulette && !elimOn && (
                            <div className="pn-opt is-sub is-static">
                              <span className="pn-opt-label" id="home-winners-label">{mw.winners}</span>
                              <div className="stepper" role="group" aria-labelledby="home-winners-label">
                                <button type="button" onClick={() => setRouletteWinners(Math.max(1, rouletteCount - 1))} disabled={busy || rouletteCount <= 1} aria-label={mw.fewer}>
                                  <Minus className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <output className="stepper-value" aria-live="polite">{rouletteCount}</output>
                                <button type="button" onClick={() => setRouletteWinners(Math.min(maxRouletteWinners, rouletteCount + 1))} disabled={busy || rouletteCount >= maxRouletteWinners} aria-label={mw.more}>
                                  <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                          {/* Equal chances, or a weight per name (the list then shows them). */}
                          <div className="pn-opt is-static">
                            <span className="pn-opt-label" id="home-chance-label">{cw.label}</span>
                            <div className="seg is-inline" role="radiogroup" aria-labelledby="home-chance-label">
                              {([false, true] as const).map((on) => (
                                <button
                                  key={String(on)}
                                  type="button"
                                  role="radio"
                                  aria-checked={weightedOn === on}
                                  className={`seg-item${weightedOn === on ? " is-active" : ""}`}
                                  disabled={busy}
                                  onClick={() => chooseWeighted(on)}
                                >
                                  {on ? cw.weighted : cw.equal}
                                </button>
                              ))}
                            </div>
                          </div>
                          {/* The number of draws the launch button makes at once (x10…: counted, not spun). */}
                          {!elim && !roulette && (
                            <div className="pn-opt is-static">
                              <label className="pn-opt-label" htmlFor="home-draws">{ui.drawsCount}</label>
                              <select
                                id="home-draws"
                                className="pn-select"
                                value={multiplierIdx}
                                disabled={busy}
                                onChange={(e) => setMultiplierIdx(Number(e.target.value))}
                              >
                                {MULTIPLIERS.map((m, i) => (
                                  <option key={m} value={i}>{times(m)}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </>
                      )}
                      {/* What is drawn, in the visitor's words: written under the wheel, on the
                          ticket, the shared link and the picture of the result. */}
                      <label className="pn-opt pn-name">
                        <span className="pn-opt-label">{ui.titlePh}</span>
                        <input type="text" className="pn-input" value={drawTitle} maxLength={80} onChange={(e) => setDrawTitle(e.target.value)} />
                      </label>
                      {/* One more wheel on the stage (not on the page of the elimination
                          wheel: the mode needs a single wheel). */}
                      {canAddWheel && (
                        <div className="pn-opt">
                          <button type="button" className="pn-btn" onClick={addWheel} disabled={busy}>
                            <Plus aria-hidden="true" />
                            {t.addWheel}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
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

            <div className="ws-panel-foot is-desk-only">
              <div ref={launchDeskRef} className="ws-launch-desk">{totalWheels === 1 ? launchRow : spinAllRow}</div>
              <div className="ws-acts-desk">{actionBar}</div>
            </div>
          </aside>

          {/* A phone's tiles: after the list, so that the names can be written without
              scrolling past them (they were between the wheel and the list). */}
          <div className="ws-acts-mobile">{actionBar}</div>

          {/* Left of the wheel, on a computer: the ad's column, nothing else. */}
          <AdRail lang={language} />
        </div>
      </div>
    </div>
  );
};

/** `elimination`: the page is about the elimination mode, which is on when it opens (/elimination-wheel). */
const HomepageIsland = ({ lang, elimination = false }: { lang?: string; elimination?: boolean }) => (
  <LanguageProvider initial={lang}>
    <HomepageIslandInner elimination={elimination} />
  </LanguageProvider>
);

export default HomepageIsland;
