import { useState, useCallback, useRef, useEffect, useMemo, type CSSProperties, type RefObject } from "react";
import { RotateCcw, Share2, Code, Volume2, VolumeX } from "lucide-react";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { useSpinCounter } from "@/hooks/useSpinCounter";
import { useWheelSound } from "@/hooks/useWheelSound";
import { useSpinShortcut } from "@/hooks/useSpinShortcut";
import DrawModes from "@/components/DrawModes";
import ParticipantInput from "@/components/ParticipantInput";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import { SpinningWheel } from "@/components/SpinningWheel";
import type { CardWheel } from "@/lib/shareCard";
import { Roulette } from "@/components/Roulette";
import { wheelModeWords, readAnimChoice, saveAnimChoice, type AnimChoice } from "@/i18n/wheelModes";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { DrawTitleInput } from "@/components/DrawTitleInput";
import { WinnersCountInput } from "@/components/WinnersCountInput";
import AdvancedModeExplainer from "@/components/AdvancedModeExplainer";
import LocalStorageNotice from "@/components/LocalStorageNotice";
import { useLocalStorageParticipants, listKey } from "@/hooks/useLocalStorageParticipants";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { ParticipantEntry } from "@/components/ParticipantInput";
import { EXTRA_UI } from "@/i18n/extra";
import { BAND_WORDS, FAQ_VISIBLE } from "@/components/bands/bandWords";
import { igFromBookmarklet } from "@/lib/instagramComments";
import { accountKey, sourceFromInstagram, sourceFromNames } from "@/lib/giveawayEntries";
import { useGiveawayEntries, type GwFunnel } from "@/components/GiveawayEntries";
import GiveawayResults, { announcement, backupsLeft, giveawayCsv, type GwDraw } from "@/components/GiveawayResults";
import { giveawayWords, GW_PRESET } from "@/i18n/giveawayWords";
import { type DrawnOut, isDrawnOut, takeOut, putBack, namesOut } from "@/lib/drawnOut";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import ShareDialog from "@/components/share/ShareDialog";
import { useWheelVideo } from "@/components/share/VideoAct";
import { shareWords } from "@/i18n/share";
import { sharedIdFromLocation, loadSharedWheel, leaveSharedAddress, settingOf } from "@/lib/shareLinks";
import { buildShareURL } from "@/hooks/useShareableURL";
import { EMBED_MAX_ENTRIES, embedQuery, isEmbedLang } from "@/lib/embedWheel";
import { worldNameEntries, WORLD_NAME_LISTS, OLD_EXAMPLE_NAMES } from "@/i18n/worldNames";
import WorkBoard, { BoardNote, type BoardRow } from "@/components/WorkBoard";
import { boardWords, boardKindWords, type BoardKind } from "@/i18n/boardWords";
import { resultWords } from "@/i18n/resultWords";
import { boardCsv, boardLocale, boardText, boardTime, downloadCsv, useBoardCopy, useDroppedCount, type BoardLine } from "@/lib/boardResults";
import { useClassLists } from "@/components/ClassLists";
import "@/styles/classes.css";
// (the giveaway pages: their results take the hub's look; their list, its own)
import "@/styles/giveaway.css";
import "@/styles/giveaway-pages.css";

// Same entries, in the same order, with the same weights.
const sameList = (a: ParticipantEntry[], b: ParticipantEntry[]) =>
  a.length === b.length && a.every((p, i) => p.pseudo === b[i].pseudo && (p.weight ?? 1) === (b[i].weight ?? 1));

// The example names (i18n/worldNames.ts, in any script), and those the pages showed before
// them: a list that is still one of them was never edited.
const EXAMPLE_LISTS: ParticipantEntry[][] = [
  ...[...WORLD_NAME_LISTS, ...OLD_EXAMPLE_NAMES].map((l) => l.map((pseudo) => ({ pseudo, weight: 1 }))),
  ...Object.values(EXTRA_UI).map((u) => (u?.names ?? []).map((pseudo: string) => ({ pseudo, weight: 1 }))),
];


interface UseCase {
  icon: string;
  title: string;
  description: string;
}

interface SEOPageIslandProps {
  slug: string;
  h1?: string;
  subtitle?: string;
  microText?: string;
  howItWorksTitle?: string;
  howItWorksText?: string;
  whenToUseTitle?: string;
  useCases?: UseCase[];
  seoTitle?: string;
  seoText?: string;
  faqs?: Array<{ question: string; answer: string }>;
  relatedBlogPost?: { slug: string; title: string };
  defaultParticipants?: ParticipantEntry[];
  /** Pass `true` when the hosting Astro page already renders its own
   *  hero (h1 + subtitle). Prevents the duplicate h1 bug that surfaces
   *  for slugs that have a translated `pageT.h1` (e.g. random-name-picker
   *  in FR rendered both the English hero h1 from the Astro page AND the
   *  French h1 from this island, stacked one on top of the other).
   */
  hideHero?: boolean;
  /** The page writes its own sections under the tool: the island draws only the tool and the recent draws. */
  hideSections?: boolean;
  /** Language of the page, for a page not written in English (the French Instagram draw). */
  lang?: string;
  /** The board left of the wheel on a computer (how it works, then the draws): the page
   *  imports styles/workspace.css. */
  board?: boolean;
  /** Classes remembered on this device (components/ClassLists.tsx): the name pages that opt in. */
  classes?: boolean;
}

// Pages where the "Tirage Personnalisé" (advanced/weighted) mode is relevant
// Giveaway pages: entries are accounts. The box cleans up a pasted page copy
// into @usernames, and the draw has excluded accounts and backup winners.
const SOCIAL_SLUGS = new Set([
  'twitter-giveaway-picker', 'instagram-giveaway-picker', 'tiktok-giveaway-picker',
  'youtube-giveaway-picker', 'discord-giveaway-picker', 'facebook-giveaway-picker',
  'twitch-giveaway-picker', 'reddit-giveaway-picker', 'linkedin-giveaway-picker',
  'snapchat-giveaway-picker',
  // (a list of entrants rather than comments, with the same draw: winners, backups, exclusions)
  'sweepstakes-picker',
]);

const normAccount = (name: string) => name.trim().replace(/^@+/, '').toLowerCase();

const ADVANCED_ALLOWED_SLUGS = new Set([
  'weighted-random-picker',
  'classroom-picker',
  'instagram-giveaway-picker',
  'tiktok-giveaway-picker',
  'youtube-giveaway-picker',
  'twitter-giveaway-picker',
  'facebook-giveaway-picker',
  'twitch-giveaway-picker',
  'reddit-giveaway-picker',
  'linkedin-giveaway-picker',
  'discord-giveaway-picker',
  'snapchat-giveaway-picker',
]);

// Pages where each winner leaves the wheel until the visitor turns it off.
// (Never on giveaway pages: there, "Remove winner & re-spin" draws the next prize.)
const NO_REPEAT_SLUGS = new Set(['random-picker-no-repeat', 'classroom-picker']);
// The page whose wheel can be filled with a range of whole numbers.
const NUMBER_RANGE_SLUG = 'random-number-picker';
// The classroom page (in English only) speaks of students, where the shared texts speak of giveaways.
const CLASSROOM_TEXT = { hint: 'Every student has the same chance.', title: 'e.g. Oral questions' };
const MAX_RANGE = 1000;
// What the board explains, by page (the giveaway wheels: the social pages and the sweepstakes).
const BOARD_KIND: Record<string, BoardKind> = {
  'classroom-picker': 'classroom',
  'random-number-picker': 'numbers',
  'decision-wheel': 'options',
  'sweepstakes-picker': 'giveaway',
};
/** The recent draws kept with the page (rw_hist_<slug>). */
const HISTORY_KEPT = 5;

// The giveaway options of the panel; the rest of the giveaway pages' words are
// in i18n/giveawayWords.ts. English and French: the pages that show them exist in
// these two languages.
interface GiveawayUi {
  waiting: string; waitingHint: string; cancel: string;
  backups: string; backupsTitle: string;
  exclude: string; excludePlaceholder: string;
  excluded: (n: number) => string;
  countdown: string; countdownTitle: string;
  /** The page that runs the same list as a certified draw. */
  officialPath: string;
}
const GIVEAWAY_UI: Record<string, GiveawayUi> = {
  en: {
    waiting: "Waiting for the comments from Instagram…",
    waitingHint: "They appear here as soon as the Instagram tab has read them. Keep that tab open.",
    cancel: "Cancel",
    backups: "Backup winners", backupsTitle: "Drawn after the winners, used in order if a winner does not answer.",
    exclude: "Exclude", excludePlaceholder: "@yourbrand, @teammate",
    excluded: (n) => `${n} ${n === 1 ? "account is" : "accounts are"} in the list but cannot win.`,
    countdown: "3-2-1 countdown", countdownTitle: "Shows 3, 2, 1 before each spin. Handy on a stream or in front of a class.",
    officialPath: "/wheel-spinner-for-presentations",
  },
  fr: {
    waiting: "En attente des commentaires d'Instagram…",
    waitingHint: "Ils s'affichent ici dès que l'onglet Instagram les a lus. Gardez cet onglet ouvert.",
    cancel: "Annuler",
    backups: "Suppléants", backupsTitle: "Tirés après les gagnants, utilisés dans l'ordre si un gagnant ne répond pas.",
    exclude: "Exclure", excludePlaceholder: "@votremarque, @collegue",
    excluded: (n) => (n > 1 ? `${n} comptes sont dans la liste mais ne peuvent pas gagner.` : `${n} compte est dans la liste mais ne peut pas gagner.`),
    countdown: "Compte à rebours 3-2-1", countdownTitle: "Affiche 3, 2, 1 avant chaque tirage. Pratique en live ou devant une classe.",
    officialPath: "/tirage-au-sort-professionnel",
  },
};

// The countdown switch shows on every page of this tool, so it has its words
// in the four other languages of the localized pages too.
const COUNTDOWN_UI: Record<string, { label: string; title: string }> = {
  es: { label: "Cuenta atrás 3-2-1", title: "Muestra 3, 2, 1 antes de cada giro. Útil en directo o delante de una clase." },
  pt: { label: "Contagem regressiva 3-2-1", title: "Mostra 3, 2, 1 antes de cada giro. Útil em uma live ou diante de uma turma." },
  de: { label: "Countdown 3-2-1", title: "Zeigt 3, 2, 1 vor jedem Dreh. Praktisch im Stream oder vor einer Klasse." },
  it: { label: "Conto alla rovescia 3-2-1", title: "Mostra 3, 2, 1 prima di ogni giro. Utile in diretta o davanti a una classe." },
};


// "Remove each winner from the wheel": the switch, the way back, the end of a round.
const NO_REPEAT_UI: Record<string, { label: string; hint: string; putBack: (n: number) => string; allDrawn: string }> = {
  en: { label: "Remove each winner from the wheel", hint: "Each winner leaves the wheel, so nobody is drawn twice until you put everyone back.", putBack: (n) => `Put everyone back (${n})`, allDrawn: "Everyone has been drawn. Put everyone back to start again." },
  fr: { label: "Retirer chaque gagnant de la roue", hint: "Chaque gagnant quitte la roue : personne n'est tiré deux fois tant que vous ne remettez pas tout le monde.", putBack: (n) => `Remettre tout le monde (${n})`, allDrawn: "Tout le monde a été tiré. Remettez tout le monde pour recommencer." },
  es: { label: "Quitar a cada ganador de la ruleta", hint: "Cada ganador sale de la ruleta: nadie sale dos veces hasta que vuelvas a poner a todos.", putBack: (n) => `Volver a poner a todos (${n})`, allDrawn: "Ya han salido todos. Vuelve a poner a todos para empezar de nuevo." },
  de: { label: "Jeden Gewinner vom Rad nehmen", hint: "Jeder Gewinner verlässt das Rad: Niemand wird zweimal gezogen, bis alle zurück aufs Rad kommen.", putBack: (n) => `Alle zurück aufs Rad (${n})`, allDrawn: "Alle wurden gezogen. Alle zurück aufs Rad holen, um neu zu beginnen." },
  pt: { label: "Remover cada vencedor da roleta", hint: "Cada vencedor sai da roleta: ninguém é sorteado duas vezes até você colocar todos de volta.", putBack: (n) => `Colocar todos de volta (${n})`, allDrawn: "Todos já foram sorteados. Coloque todos de volta para recomeçar." },
  it: { label: "Togli ogni vincitore dalla ruota", hint: "Ogni vincitore lascia la ruota: nessuno viene estratto due volte finché non rimetti tutti.", putBack: (n) => `Rimetti tutti sulla ruota (${n})`, allDrawn: "Sono stati estratti tutti. Rimetti tutti sulla ruota per ricominciare." },
};

// The number picker's range: two fields, a button, and what is wrong with the range.
const RANGE_UI: Record<string, { group: string; from: string; to: string; fill: string; whole: string; order: string; tooMany: (max: string) => string }> = {
  en: { group: "Range of numbers", from: "From", to: "To", fill: "Fill the wheel", whole: "Enter whole numbers in From and To.", order: "From must not be greater than To.", tooMany: (m) => `At most ${m} numbers at a time.` },
  fr: { group: "Plage de nombres", from: "De", to: "À", fill: "Remplir la roue", whole: "Saisissez des nombres entiers dans De et À.", order: "De ne doit pas dépasser À.", tooMany: (m) => `${m} nombres au maximum à la fois.` },
  es: { group: "Rango de números", from: "Desde", to: "Hasta", fill: "Llenar la ruleta", whole: "Escribe números enteros en Desde y Hasta.", order: "Desde no puede ser mayor que Hasta.", tooMany: (m) => `Como máximo ${m} números a la vez.` },
  de: { group: "Zahlenbereich", from: "Von", to: "Bis", fill: "Rad füllen", whole: "Bei Von und Bis ganze Zahlen eingeben.", order: "Von darf nicht größer als Bis sein.", tooMany: (m) => `Höchstens ${m} Zahlen auf einmal.` },
  pt: { group: "Intervalo de números", from: "De", to: "Até", fill: "Preencher a roleta", whole: "Digite números inteiros em De e Até.", order: "De não pode ser maior que Até.", tooMany: (m) => `No máximo ${m} números de cada vez.` },
  it: { group: "Intervallo di numeri", from: "Da", to: "A", fill: "Riempi la ruota", whole: "Inserisci numeri interi in Da e A.", order: "Da non può essere maggiore di A.", tooMany: (m) => `Al massimo ${m} numeri alla volta.` },
};

// The recent draws under the tool.
const HISTORY_UI: Record<string, { title: string; clear: string; now: string; min: (n: number) => string; hours: (n: number) => string }> = {
  en: { title: "Recent draws", clear: "Clear", now: "just now", min: (n) => `${n} min ago`, hours: (n) => `${n} h ago` },
  fr: { title: "Derniers tirages", clear: "Effacer", now: "à l'instant", min: (n) => `il y a ${n} min`, hours: (n) => `il y a ${n} h` },
  es: { title: "Sorteos recientes", clear: "Borrar", now: "ahora mismo", min: (n) => `hace ${n} min`, hours: (n) => `hace ${n} h` },
  de: { title: "Letzte Ziehungen", clear: "Löschen", now: "gerade eben", min: (n) => `vor ${n} Min.`, hours: (n) => `vor ${n} Std.` },
  pt: { title: "Sorteios recentes", clear: "Limpar", now: "agora mesmo", min: (n) => `há ${n} min`, hours: (n) => `há ${n} h` },
  it: { title: "Estrazioni recenti", clear: "Cancella", now: "proprio ora", min: (n) => `${n} min fa`, hours: (n) => `${n} ${n === 1 ? "ora" : "ore"} fa` },
};

// Under the tool: how many spins the site has counted, written as the page's language writes numbers.
const SPINS_SO_FAR: Record<string, (n: string) => string> = {
  en: (n) => `${n} spins on this site so far`,
  fr: (n) => `${n} tirages lancés sur ce site`,
  es: (n) => `${n} giros en este sitio hasta hoy`,
  pt: (n) => `${n} giros neste site até agora`,
  de: (n) => `${n} Drehungen auf dieser Seite bisher`,
  it: (n) => `${n} giri su questo sito finora`,
};
const formatCount = (n: number, language: string): string => {
  try { return new Intl.NumberFormat(SPINS_SO_FAR[language] ? language : "en-US").format(n); }
  catch { return new Intl.NumberFormat("en-US").format(n); }
};

/** An entry put back on the wheel, as the list holds it. */
const backOnList = (pseudo: string, weight: number): ParticipantEntry => ({ pseudo, weight });

/** A whole number typed in a field ("12", "+3", "-3", "−3"), or NaN. */
function parseWhole(text: string): number {
  const s = text.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(s) ? Number(s) : NaN;
}

/** The bounds of a list of consecutive whole numbers ("5", "6", "7"), or null. */
function rangeOf(list: ParticipantEntry[]): [number, number] | null {
  if (list.length === 0) return null;
  const first = parseWhole(list[0].pseudo);
  if (!Number.isSafeInteger(first)) return null;
  return list.every((p, i) => p.pseudo === String(first + i)) ? [first, first + list.length - 1] : null;
}

// Once every entry has been drawn the wheel is left blank (one plain slice):
// the example names would look like entries still waiting.
const BLANK_WHEEL: ParticipantEntry[] = [{ pseudo: "", weight: 1 }];
const BLANK_COLORS = ["#e7e3da"];
// During the spin the launch button is out of sight, as it always was, but it
// stays in place: the focus and the layout do not move.
const HIDDEN: CSSProperties = { visibility: "hidden" };
// A fieldset that only locks its controls while a draw runs: it takes the place of a div.
const LOCK: CSSProperties = { minWidth: 0 };
const RANGE_ROW: CSSProperties = { flexWrap: "wrap", rowGap: "0.5rem", paddingBlock: "0.4375rem" };
const RANGE_FIELDS: CSSProperties = { display: "flex", alignItems: "center", gap: "0.5rem" };
const RANGE_FIELD: CSSProperties = { flex: "none", width: "4.25rem" };

/** One draw: what the wheel showed and how, fixed from the countdown until the ticket closes. */
interface DrawSnapshot {
  list: ParticipantEntry[];
  winners: number;
  backups: number;
  mode: "simple" | "advanced";
  anim: "wheel" | "roulette";
  /** The winners leave the list once the draw is done. */
  noRepeat: boolean;
  /** Giveaway pages: what the paste was, for the stamp of the draw. */
  gw?: { funnel: GwFunnel | null; comments: Record<string, string>; sample: boolean };
  /** Giveaway pages: one replacement for a disqualified winner of the draw made at `time`. */
  replace?: { time: number; name: string; slot: number };
}

const SEOPageIslandInner = ({ slug, h1, subtitle, microText, howItWorksTitle, howItWorksText, whenToUseTitle, useCases, seoTitle, seoText, faqs, relatedBlogPost, defaultParticipants: propDefaults, hideHero, hideSections, board = false, classes = false }: SEOPageIslandProps) => {
  const { t, language } = useLanguage();
  const isSocial = SOCIAL_SLUGS.has(slug);
  const gw = GIVEAWAY_UI[language] ?? GIVEAWAY_UI.en;
  const isNumberPicker = slug === NUMBER_RANGE_SLUG;
  // The page's example: its own entries (1 to 10 on the number picker), or
  // example names in the language of the page.
  const pageDefaults = useMemo<ParticipantEntry[]>(
    () => propDefaults ?? worldNameEntries(language),
    [propDefaults, language],
  );
  const isExampleList = useCallback(
    (list: ParticipantEntry[]) => (propDefaults ? sameList(list, propDefaults) : EXAMPLE_LISTS.some((ex) => sameList(list, ex))),
    [propDefaults],
  );
  // Each tool page keeps its own list (a class roster typed on one page never
  // shows up as the numbers of the number picker). An untouched example is not
  // saved, so the page shows its own example until the visitor writes a list.
  const { participants, setParticipants, isLoaded } = useLocalStorageParticipants(listKey(slug), { isExample: isExampleList });
  const allowAdvanced = ADVANCED_ALLOWED_SLUGS.has(slug);
  const [mode, setMode] = useState<"simple" | "advanced">(
    slug === "weighted-random-picker" ? "advanced" : "simple"
  );
  const [winners, setWinners] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [drawTitle, setDrawTitle] = useState("");
  const [winnersCount, setWinnersCount] = useState(1);
  const wheelSectionRef = useRef<HTMLDivElement>(null);

  // The pegs' click and the fanfare, as on the home page: the same switch,
  // kept on this device for every wheel of the site.
  const { playTick, playFanfare } = useWheelSound();
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => {
    try { const v = localStorage.getItem("rwp:sound-on"); if (v !== null) setSoundOn(v === "1"); } catch { /* private mode */ }
  }, []);
  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      try { localStorage.setItem("rwp:sound-on", next ? "1" : "0"); } catch { /* private mode */ }
      return next;
    });
  }, []);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  // Between a click on launch and the start of the countdown or of the spin
  // (the wheel may first be scrolled into view).
  const [starting, setStarting] = useState(false);
  // Countdown timer (null = off)
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownEnabled, setCountdownEnabled] = useState(false);
  // While a draw runs, nothing that could change it can be touched: the list,
  // the options, the launch button.
  const busy = starting || countdown !== null || isSpinning;

  // Entries taken off the wheel by "Remove each winner from the wheel". Kept on
  // this device with the list, so "Put everyone back" still works after a reload.
  const drawnKey = `rwp:drawnOut:${slug}`;
  const [drawnOut, setDrawnOut] = useState<DrawnOut[]>([]);
  const [drawnLoaded, setDrawnLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(drawnKey) ?? "null");
      if (Array.isArray(saved)) setDrawnOut(saved.filter(isDrawnOut));
    } catch { /* nothing kept */ }
    setDrawnLoaded(true);
  }, [drawnKey]);
  useEffect(() => {
    if (!drawnLoaded) return;
    try {
      if (drawnOut.length > 0) localStorage.setItem(drawnKey, JSON.stringify(drawnOut));
      else localStorage.removeItem(drawnKey);
    } catch { /* private mode, storage full */ }
  }, [drawnOut, drawnLoaded, drawnKey]);

  // Until the visitor edits the list, the example names are shown in the box as
  // well as on the wheel (the box used to say "0 participants" under a wheel
  // full of names). They are only saved once the visitor changes something.
  // A list emptied by the draws stays empty.
  const [touched, setTouched] = useState(false);
  const editableList = !touched && participants.length === 0 && drawnOut.length === 0 ? pageDefaults : participants;
  // Every change of the list: from now on it is the visitor's own.
  const commitList = useCallback((next: ParticipantEntry[]) => {
    setTouched(true);
    setParticipants(next);
  }, [setParticipants]);
  // A new list (a file, a range of numbers): what was drawn out of the old one is forgotten.
  const replaceList = useCallback((next: ParticipantEntry[]) => {
    commitList(next);
    setDrawnOut([]);
  }, [commitList]);
  // Read by the stable callbacks below (a new function on each render would
  // make the Instagram rules rebuild the list).
  const drawnOutRef = useRef(drawnOut);
  drawnOutRef.current = drawnOut;
  const lastListRef = useRef<ParticipantEntry[]>([]);
  // Edits in the box. Typing or pasting over the whole list starts a new list:
  // the entries drawn out of the old one are not offered back any more.
  // (a giveaway page's paste hears about the edits made by hand: see useGiveawayEntries)
  const gwManualRef = useRef<(next: ParticipantEntry[]) => void>(() => {});
  const handleListChange = useCallback((next: ParticipantEntry[]) => {
    const out = drawnOutRef.current;
    if (next.length > 0 && out.length > 0) {
      const known = new Set([...out.map((e) => e.pseudo), ...lastListRef.current.map((p) => p.pseudo)]);
      if (!next.some((p) => known.has(p.pseudo))) setDrawnOut([]);
    }
    gwManualRef.current(next);
    commitList(next);
  }, [commitList]);
  if (editableList.length > 0) lastListRef.current = editableList;
  // Classes remembered on this device (only where the page opts in): the open
  // class is the list; the wheel leaves out who is away today and, with the
  // rule of turns, who was already drawn in this round.
  const cls = useClassLists({
    enabled: classes,
    lang: language,
    names: editableList.map((p) => p.pseudo),
    setNames: (list) => {
      commitList(list.map((pseudo) => ({ pseudo, weight: 1 })));
      setWinners([]);
    },
    isExample: isExampleList(editableList),
    busy,
    ready: isLoaded,
    // (a list saved as a class keeps the names this page's round took out, as already picked)
    quickRound: classes && drawnOut.length > 0 ? {
      out: namesOut(editableList, drawnOut),
      full: putBack(editableList, drawnOut, backOnList).map((p) => p.pseudo),
      clear: () => setDrawnOut([]),
    } : undefined,
  });
  const clsRef = useRef(cls);
  clsRef.current = cls;
  // Accounts that may not win (the host, the team): kept in the list, left out of the draw.
  const [excludeText, setExcludeText] = useState("");
  const excluded = useMemo(() => new Set(excludeText.split(/[\s,;]+/).map(normAccount).filter(Boolean)), [excludeText]);
  const classPool = cls.pool;
  const eligible = useMemo(
    () => classPool(excluded.size ? editableList.filter((p) => !excluded.has(normAccount(p.pseudo))) : editableList),
    [editableList, excluded, classPool],
  );
  const excludedCount = editableList.length - eligible.length;
  // The official draw page (ProDraw) takes the list in its address, after the #:
  // one line per entry, so "each comment is an entry" keeps its extra chances.
  const openOfficialDraw = () => {
    const lines: string[] = [];
    for (const p of eligible) for (let i = 0; i < Math.max(1, Math.round(p.weight || 1)); i++) lines.push(p.pseudo);
    const bytes = new TextEncoder().encode(JSON.stringify({ n: lines.slice(0, 20000), ti: drawTitle || '' }));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    window.location.href = gw.officialPath + '#w=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  // Giveaway pages: what a paste brought (comments, a page copy, a file), read by
  // the giveaway hub's engine, and the host's entry rules (components/GiveawayEntries).
  const gwEntries = useGiveawayEntries({
    enabled: isSocial,
    slug,
    lang: language,
    list: editableList,
    isExample: isExampleList(editableList),
    write: commitList,
    excluded,
    busy,
  });
  gwManualRef.current = gwEntries.onManualChange;
  const gwTakeRef = useRef(gwEntries.take);
  gwTakeRef.current = gwEntries.take;

  // Comments sent by the Instagram bookmark (see igBookmarklet): this tab was
  // opened by it at #from-instagram; it says "ready" to the Instagram tab and
  // takes the comments posted back, from www.instagram.com only.
  const [igWaiting, setIgWaiting] = useState(false);
  useEffect(() => {
    if (!isSocial || window.location.hash !== "#from-instagram") return;
    setIgWaiting(true);
    const opener = window.opener as Window | null;
    const ping = () => {
      try {
        opener?.postMessage({ rwp: "ready" }, "https://www.instagram.com");
      } catch {
        /* the Instagram tab was closed */
      }
    };
    ping();
    const timer = window.setInterval(ping, 1500);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://www.instagram.com") return;
      const paste = igFromBookmarklet(e.data);
      if (!paste) return;
      window.clearInterval(timer);
      setIgWaiting(false);
      gwTakeRef.current(sourceFromInstagram(paste), [], "");
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {
        /* keep the address as it is */
      }
      wheelSectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [isSocial]);
  // (every comment may count: the wheel weighs each account by its entries)
  const wheelMode = gwEntries.weighted ? "advanced" : mode;
  // Backup winners, drawn after the winners, in case a winner does not answer.
  const [backups, setBackups] = useState(0);
  const maxBackups = Math.max(0, Math.min(5, eligible.length - 1 - winnersCount));
  const backupsUsed = isSocial ? Math.min(backups, maxBackups) : 0;
  const totalWinners = winnersCount + backupsUsed;

  // The roulette or the wheel: the visitor's choice is kept on this device;
  // until there is one, the roulette takes the draws with several winners.
  const [animChoice, setAnimChoice] = useState<AnimChoice | null>(null);
  useEffect(() => { setAnimChoice(readAnimChoice()); }, []);
  const anim = animChoice ?? (totalWinners > 1 ? "roulette" : "wheel");
  const chooseAnim = (v: AnimChoice) => {
    setAnimChoice(v);
    saveAnimChoice(v);
  };
  const animUi = wheelModeWords(language);

  // A wheel someone shared (/w/<id>): its list, title and options replace the
  // page's own, then the address becomes the page's again.
  const sw = shareWords(language);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharedMissing, setSharedMissing] = useState(false);
  const sharedChecked = useRef(false);
  useEffect(() => {
    if (!isLoaded || sharedChecked.current) return;
    sharedChecked.current = true;
    const id = sharedIdFromLocation();
    if (!id) return;
    loadSharedWheel(id).then((w) => {
      if (w) {
        clsRef.current.detach();
        setParticipants(w.entries);
        setDrawTitle(w.title);
        if (allowAdvanced && w.entries.some((e) => e.weight !== 1)) setMode("advanced");
        const wc = settingOf<number>(w.settings, "wc", "number");
        if (wc && wc >= 1 && wc <= 100) setWinnersCount(Math.round(wc));
        const an = settingOf<string>(w.settings, "an", "string");
        if (an === "wheel" || an === "roulette") setAnimChoice(an);
      } else {
        setSharedMissing(true);
      }
      leaveSharedAddress();
    });
  }, [isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const nrUi = NO_REPEAT_UI[language] ?? NO_REPEAT_UI.en;
  const rangeLang = RANGE_UI[language] ? language : "en";
  const rangeUi = RANGE_UI[rangeLang];
  const historyUi = HISTORY_UI[language] ?? HISTORY_UI.en;
  const [showConfetti, setShowConfetti] = useState(false);

  // "Remove each winner from the wheel": on by default on the pages made for
  // it, the visitor's choice kept per page on this device. Not on giveaways.
  const noRepeatKey = `rwp:noRepeat:${slug}`;
  const [noRepeat, setNoRepeat] = useState(() => NO_REPEAT_SLUGS.has(slug));
  useEffect(() => {
    try {
      const v = localStorage.getItem(noRepeatKey);
      if (v === "1" || v === "0") setNoRepeat(v === "1");
    } catch {}
  }, [noRepeatKey]);
  const chooseNoRepeat = (on: boolean) => {
    setNoRepeat(on);
    try { localStorage.setItem(noRepeatKey, on ? "1" : "0"); } catch {}
  };
  // (an open class has its own rule of turns, which never takes a name off its list)
  const noRepeatOn = noRepeat && !isSocial && !cls.active;
  // Entries drawn out and not back in the list (one typed in again is back).
  const outCount = useMemo(() => {
    if (drawnOut.length === 0) return 0;
    const here = new Set(editableList.map((p) => p.pseudo));
    return new Set(drawnOut.filter((e) => !here.has(e.pseudo)).map((e) => e.pseudo)).size;
  }, [drawnOut, editableList]);

  // What can be drawn. Never anything that is not in the visitor's list: with
  // fewer than 2 entries the launch waits (the wheel used to fall back on the
  // example names, and an example name could win). Once a round of
  // "Remove each winner" is under way, the last entries may be drawn one by
  // one, so that everyone gets exactly one turn.
  const quickRound = noRepeatOn && outCount > 0;
  const roundUnderWay = quickRound || cls.underWay;
  const canDraw = roundUnderWay ? eligible.length >= Math.max(1, winnersCount) : eligible.length >= 2;
  const allDrawn = quickRound && !canDraw;
  const launchHint = busy || canDraw ? null : allDrawn ? nrUi.allDrawn : t.addAtLeast2;

  // Social proof counter
  const { globalCount, increment } = useSpinCounter({ withCount: true });
  // Draw history: last 5 results with timestamps
  // (on a giveaway page each draw also keeps its backups, so that a reload still lists them)
  const [drawHistory, setDrawHistory] = useState<Array<{ winners: string[]; time: number; backups?: string[] }>>([]);
  // Giveaway pages: the draws of this visit in full (what each winner wrote, the
  // stamp, the replacements), by the time of the draw; Disqualify works on these.
  const [gwDraws, setGwDraws] = useState<Record<number, GwDraw>>({});
  const gwDrawsRef = useRef(gwDraws);
  gwDrawsRef.current = gwDraws;
  // What a draw or a replacement just said, read out; and a line on the results (nobody left to replace…).
  const [gwLive, setGwLive] = useState("");
  const [gwNotice, setGwNotice] = useState("");
  // For the board, the draws of this visit also keep the colour of the winning
  // slice and the backups drawn after the winners (in memory only), and their
  // numbers go on when the oldest of the 5 kept draws is dropped.
  const drawExtras = useRef(new Map<number, { color?: string; backups: string[] }>());
  const { dropped: droppedDraws, onAdd: onDrawAdded, reset: resetDropped } = useDroppedCount();
  const historyLength = useRef(0);
  historyLength.current = drawHistory.length;
  const drawHistoryRef = useRef(drawHistory);
  drawHistoryRef.current = drawHistory;
  // A kept draw rewritten (a giveaway's winner replaced), on the device too.
  const patchKeptDraw = useCallback((time: number, winnersNow: string[]) => {
    setDrawHistory((prev) => {
      const updated = prev.map((e) => (e.time === time ? { ...e, winners: winnersNow } : e));
      try { localStorage.setItem(`rw_hist_${slug}`, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, [slug]);
  const gwWords = giveawayWords(language);
  const gwWordsRef = useRef(gwWords);
  gwWordsRef.current = gwWords;

  // Resolve page content from translations or fall back to English config props
  const pageT = t.seoPages?.[slug];
  const displayH1 = pageT?.h1 ?? h1;
  const displaySubtitle = pageT?.subtitle ?? subtitle;
  const displayMicroText = pageT?.microText ?? microText;
  const displayHowItWorksTitle = pageT?.howItWorksTitle ?? howItWorksTitle;
  const displayHowItWorksText = pageT?.howItWorksText ?? howItWorksText;
  const displayWhenToUseTitle = pageT?.whenToUseTitle ?? whenToUseTitle;
  const displayUseCases = pageT?.useCases ?? useCases;
  const displaySeoTitle = pageT?.seoTitle ?? seoTitle;
  const displaySeoText = pageT?.seoText ?? seoText;
  const displayFaqs = pageT?.faqs ?? faqs;

  // Load draw history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`rw_hist_${slug}`);
      if (saved) setDrawHistory(JSON.parse(saved));
    } catch {}
  }, [slug]);

  // The draw in progress, or the last one while its ticket is open. The wheel
  // shows it whatever happens to the list and the options meanwhile: a list
  // that changed under a spinning wheel stopped it for good, and the winners
  // taken out by "Remove each winner" must stay on it behind their ticket.
  const [draw, setDraw] = useState<DrawSnapshot | null>(null);
  const ticketOpen = winners.length > 0 && !isSpinning;
  // After a replacement (giveaway pages; no ticket) the wheel keeps the slices it
  // drew from, its new winner under the pointer, until the list changes or the next spin.
  const [holdReplace, setHoldReplace] = useState(false);
  // (by its content: `eligible` is a new array on each render of a page without classes)
  const eligibleKey = eligible.map((p) => `${p.pseudo}\u0000${p.weight}`).join("\n");
  useEffect(() => { setHoldReplace(false); }, [eligibleKey]);
  const shown = draw && (isSpinning || countdown !== null || ticketOpen || (holdReplace && !!draw.replace)) ? draw : null;
  const liveWheel = eligible.length > 0 ? eligible : outCount > 0 || cls.active ? BLANK_WHEEL : pageDefaults;
  const wheelList = shown ? shown.list : liveWheel;
  const wheelAnim = shown ? shown.anim : anim;
  const wheelModeShown = shown ? shown.mode : wheelMode;
  const wheelWinners = shown ? shown.winners + shown.backups : totalWinners;
  const wheelColors = wheelList === BLANK_WHEEL ? BLANK_COLORS : undefined;

  // The latest values, for callbacks that run later (a timer, the end of the spin).
  const gwSample = isExampleList(editableList);
  const latest = useRef({ busy, canDraw, eligible, winnersCount, backupsUsed, wheelMode, anim, noRepeatOn, countdownEnabled, editableList, draw, gwFunnel: gwEntries.funnel, gwComments: gwEntries.comments, gwSample });
  latest.current = { busy, canDraw, eligible, winnersCount, backupsUsed, wheelMode, anim, noRepeatOn, countdownEnabled, editableList, draw, gwFunnel: gwEntries.funnel, gwComments: gwEntries.comments, gwSample };

  // Countdown: tick down every second, spin at 0
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setIsSpinning(true);
      setWinners([]);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c !== null ? c - 1 : null), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // A wheel partly off screen is brought into view before it spins; returns
  // the time to wait for the scroll.
  const scrollToWheel = useCallback(() => {
    const box = wheelSectionRef.current?.getBoundingClientRect();
    if (!box || (box.top >= 0 && box.bottom <= window.innerHeight + 40)) return 0;
    wheelSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    return 300;
  }, []);

  // Every launch comes here: the button, the hub of the wheel, "spin again",
  // "remove winners & re-spin". The list and the options are read when the
  // countdown or the spin starts, so a list changed by the same click counts.
  const handleDraw = useCallback(() => {
    const now = latest.current;
    if (now.busy || !now.canDraw) return;
    now.busy = true;
    setStarting(true);
    setWinners([]);
    const wait = scrollToWheel();
    window.setTimeout(() => {
      const at = latest.current;
      setStarting(false);
      if (!at.canDraw) return;
      setHoldReplace(false);
      setDraw({
        list: at.eligible, winners: at.winnersCount, backups: at.backupsUsed, mode: at.wheelMode, anim: at.anim, noRepeat: at.noRepeatOn,
        ...(isSocial ? { gw: { funnel: at.gwFunnel, comments: at.gwComments, sample: at.gwSample } } : {}),
      });
      if (at.countdownEnabled) setCountdown(3);
      else setIsSpinning(true);
    }, wait);
  }, [scrollToWheel, isSocial]);

  const [winColor, setWinColor] = useState<string | undefined>();
  // The wheel as it stopped: the ticket's image card draws it (not on the giveaway pages).
  const [winStop, setWinStop] = useState<CardWheel | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  // Told the winner when a vertical video is being filmed (see useWheelVideo below).
  const videoDoneRef = useRef<(winner: string, color?: string) => void>(() => {});
  const handleWheelComplete = useCallback((selectedWinners: string[], color?: string, stop?: CardWheel) => {
    const now = latest.current;
    const d = now.draw;
    videoDoneRef.current(selectedWinners.slice(0, d?.winners ?? now.winnersCount).join(", "), color);
    if (selectedWinners.length > 0) {
      setShowConfetti(true);
      if (soundOnRef.current) playFanfare();
    }
    // A giveaway's replacement for a disqualified winner: it takes the place in
    // that draw (no ticket: the results say it, and the wheel keeps its slices).
    if (d?.replace) {
      setIsSpinning(false);
      increment();
      const r = d.replace;
      const inName = selectedWinners[0];
      const top = gwDrawsRef.current[r.time];
      if (!inName || !top) return;
      const winnersNow = [...top.winners];
      winnersNow[r.slot] = inName;
      setGwDraws((m) => ({ ...m, [r.time]: { ...top, winners: winnersNow, out: [...top.out, r.name], replacements: [...top.replacements, { at: Date.now(), out: r.name, in: inName, backup: null, pool: d.list.length }] } }));
      patchKeptDraw(r.time, winnersNow);
      setGwLive(`${gwWordsRef.current.liveReplace(inName, r.name)} ${gwWordsRef.current.live(winnersNow)}`);
      setHoldReplace(true);
      // (a phone: the results, under the wheel, show who replaces whom)
      window.setTimeout(() => {
        const card = document.querySelector(".gwp-phone");
        if (card && card.getClientRects().length) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 400);
      return;
    }
    setWinColor(color);
    setWinStop(stop);
    setDrawCount((n) => n + 1);
    setWinners(selectedWinners);
    setIsSpinning(false);
    increment();
    // The winners, without the backups drawn after them.
    const main = selectedWinners.slice(0, d?.winners ?? now.winnersCount);
    if (main.length === 0) return;
    clsRef.current.onDrawn(main, color);
    const backupsDrawn = d ? selectedWinners.slice(d.winners, d.winners + d.backups) : [];
    const entry = { winners: main, time: Date.now(), ...(d?.gw && backupsDrawn.length > 0 ? { backups: backupsDrawn } : {}) };
    drawExtras.current.set(entry.time, { color, backups: backupsDrawn });
    // A giveaway's draw in full: what each winner wrote, the stamp; Disqualify works on it.
    if (d?.gw) {
      const gwd: GwDraw = {
        n: 0, time: entry.time, first: main, winners: main, backups: backupsDrawn, out: [], replacements: [],
        onWheel: d.list.length, entries: d.list.reduce((t, x) => t + (x.weight || 1), 0),
        funnel: d.gw.funnel, sample: d.gw.sample, comments: d.gw.comments, live: true,
        pool: { list: d.list, mode: d.mode },
      };
      setGwDraws((m) => ({ ...m, [entry.time]: gwd }));
      setGwNotice("");
      setGwLive(gwWordsRef.current.live(main));
    }
    onDrawAdded(historyLength.current, HISTORY_KEPT);
    setDrawHistory(prev => {
      const updated = [entry, ...prev].slice(0, HISTORY_KEPT);
      try { localStorage.setItem(`rw_hist_${slug}`, JSON.stringify(updated)); } catch {}
      return updated;
    });
    // "Remove each winner from the wheel": the winners leave the list (and the
    // saved list) now; the ticket names them, and the wheel keeps showing this
    // draw until the ticket is closed.
    if (d?.noRepeat) {
      const { next, taken } = takeOut(now.editableList, main);
      if (taken.length > 0) {
        commitList(next);
        setDrawnOut((out) => [...out, ...taken]);
      }
    }
  }, [slug, increment, commitList, playFanfare, onDrawAdded, patchKeptDraw]);

  const handleRelaunch = useCallback(() => { setWinners([]); handleDraw(); }, [handleDraw]);

  // The vertical video (TikTok, Reels, Shorts) of the next spin, wheel or roulette.
  const video = useWheelVideo({
    lang: language,
    getSource: () => wheelSectionRef.current?.querySelector<HTMLCanvasElement>("canvas.wheel-face, canvas.roulette-canvas") ?? null,
    title: drawTitle,
    kind: anim,
    soundOn,
    startSpin: handleDraw,
    canSpin: !busy && canDraw,
  });
  videoDoneRef.current = video.done;

  // Ctrl+Enter (Cmd+Enter) from anywhere, the list's text box included: a new
  // draw, or the next one when a result is shown.
  useSpinShortcut(() => (winners.length > 0 ? handleRelaunch() : handleDraw()), !shareOpen);
  const closeTicket = useCallback(() => setWinners([]), []);

  // Takes the winners off the list (not the backups drawn after them) and
  // spins again, with the countdown when it is on, like any launch.
  const handleRemoveWinnersAndRespin = useCallback(() => {
    const now = latest.current;
    if (winners.length === 0 || now.busy) return;
    const main = new Set(winners.slice(0, now.draw?.winners ?? now.winnersCount));
    commitList(now.editableList.filter((p) => !main.has(p.pseudo)));
    setWinners([]);
    handleDraw();
  }, [winners, commitList, handleDraw]);
  const ticketMain = draw ? winners.slice(0, draw.winners) : winners;
  const canRemoveWinners = !!draw && !draw.noRepeat && !cls.active && eligible.filter((p) => !ticketMain.includes(p.pseudo)).length >= 2;

  // Giveaway pages: a winner disqualified (no answer, a rule broken). The other
  // winners keep their place; the next backup takes this one; with no backup
  // left, the wheel draws one replacement from the entries of that draw that are
  // neither a winner, a backup nor disqualified (the stamp writes it down).
  const gwDisqualify = useCallback((name: string) => {
    const now = latest.current;
    if (now.busy) return;
    const top = drawHistoryRef.current[0];
    const d = top ? gwDrawsRef.current[top.time] : undefined;
    if (!d || !d.live) return;
    const slot = d.winners.findIndex((x) => accountKey(x) === accountKey(name));
    if (slot < 0) return;
    const w = gwWordsRef.current;
    setGwNotice("");
    const left = backupsLeft(d);
    if (left.length > 0) {
      const next = left[0];
      const winnersNow = [...d.winners];
      winnersNow[slot] = next;
      setGwDraws((m) => ({ ...m, [d.time]: { ...d, winners: winnersNow, out: [...d.out, name], replacements: [...d.replacements, { at: Date.now(), out: name, in: next, backup: d.backups.indexOf(next) + 1, pool: 0 }] } }));
      patchKeptDraw(d.time, winnersNow);
      setGwLive(`${w.liveReplace(next, name)} ${w.live(winnersNow)}`);
      return;
    }
    const taken = new Set([...d.winners, ...d.backups, ...d.out].map(accountKey));
    const pool = (d.pool?.list ?? []).filter((p) => !taken.has(accountKey(p.pseudo)));
    if (pool.length === 0) {
      const winnersNow = d.winners.filter((_, i) => i !== slot);
      setGwDraws((m) => ({ ...m, [d.time]: { ...d, winners: winnersNow, out: [...d.out, name] } }));
      patchKeptDraw(d.time, winnersNow);
      setGwNotice(w.noneLeft(name));
      setGwLive(w.noneLeft(name));
      return;
    }
    setWinners([]);
    setStarting(true);
    const wait = scrollToWheel();
    window.setTimeout(() => {
      setStarting(false);
      setDraw({ list: pool, winners: 1, backups: 0, mode: d.pool?.mode ?? "simple", anim: latest.current.anim, noRepeat: false, replace: { time: d.time, name, slot } });
      setIsSpinning(true);
    }, wait);
  }, [patchKeptDraw, scrollToWheel]);

  // Giveaway pages: Clear empties the results at once, with a few seconds to take it back.
  const [gwCleared, setGwCleared] = useState<{ history: typeof drawHistory; draws: Record<number, GwDraw> } | null>(null);
  useEffect(() => {
    if (!gwCleared) return;
    const timer = window.setTimeout(() => setGwCleared(null), 7000);
    return () => window.clearTimeout(timer);
  }, [gwCleared]);
  const [gwCopied, setGwCopied] = useState<"ok" | "error" | null>(null);
  useEffect(() => {
    if (!gwCopied) return;
    const timer = window.setTimeout(() => setGwCopied(null), gwCopied === "ok" ? 2000 : 6000);
    return () => window.clearTimeout(timer);
  }, [gwCopied]);

  // The launch button stays in the page during the spin; when the ticket
  // closes, the focus goes back to it (or, when nothing is left to draw, to
  // "Put everyone back").
  const launchMobileRef = useRef<HTMLButtonElement>(null);
  const launchDeskRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLButtonElement>(null);
  const focusLaunch = useCallback(() => {
    for (const el of [launchDeskRef.current, launchMobileRef.current, restoreRef.current]) {
      if (!el || el.matches(":disabled") || el.getClientRects().length === 0) continue;
      el.focus({ preventScroll: true });
      if (document.activeElement === el) return;
    }
  }, []);
  const ticketWasOpen = useRef(false);
  useEffect(() => {
    const was = ticketWasOpen.current;
    ticketWasOpen.current = ticketOpen;
    // Not when "spin again" started a new draw (its ticket takes the focus),
    // nor when the visitor is busy elsewhere (Escape while typing in the list).
    if (!was || ticketOpen || busy) return;
    const active = document.activeElement;
    if (active && active !== document.body && !wheelSectionRef.current?.contains(active)) return;
    focusLaunch();
  }, [ticketOpen, busy, focusLaunch]);

  const putEveryoneBack = () => {
    if (busy || drawnOut.length === 0) return;
    commitList(putBack(editableList, drawnOut, backOnList));
    setDrawnOut([]);
    // The button goes away with the entries it brought back.
    window.setTimeout(focusLaunch, 0);
  };

  // The header's Import (CSV/TXT): the file's entries replace the list (not
  // while a draw runs).
  useHeaderImport((list) => {
    if (latest.current.busy) return;
    const seen = new Set<string>();
    const next: ParticipantEntry[] = [];
    for (const p of list) {
      const pseudo = String(p?.pseudo ?? "").trim();
      if (!pseudo || seen.has(pseudo)) continue;
      seen.add(pseudo);
      const weight = Number(p.weight);
      next.push({ pseudo, weight: Number.isFinite(weight) && weight > 0 ? weight : 1 });
    }
    if (next.length === 0) return;
    if (isSocial && next.every((p) => p.weight === 1)) {
      const names = list.map((p) => String(p?.pseudo ?? "").trim()).filter(Boolean);
      gwTakeRef.current(sourceFromNames(names), [], names.join("\n"));
      return;
    }
    replaceList(next);
  });

  // The number picker: From and To put every whole number of the range on the wheel.
  const [rangeFrom, setRangeFrom] = useState("1");
  const [rangeTo, setRangeTo] = useState("10");
  const [rangeError, setRangeError] = useState<string | null>(null);
  // The fields start from the saved range, when the saved list is one.
  useEffect(() => {
    if (!isNumberPicker || !isLoaded) return;
    const r = rangeOf(participants);
    if (r) {
      setRangeFrom(String(r[0]));
      setRangeTo(String(r[1]));
    }
  }, [isNumberPicker, isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const fillRange = () => {
    if (busy) return;
    const from = parseWhole(rangeFrom);
    const to = parseWhole(rangeTo);
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to)) return setRangeError(rangeUi.whole);
    if (from > to) return setRangeError(rangeUi.order);
    if (to - from + 1 > MAX_RANGE) return setRangeError(rangeUi.tooMany(MAX_RANGE.toLocaleString(rangeLang)));
    setRangeError(null);
    const list: ParticipantEntry[] = [];
    for (let n = from; n <= to; n++) list.push({ pseudo: String(n), weight: 1 });
    replaceList(list);
  };
  const rangeKeyDown = (e: { key: string; preventDefault: () => void }) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    fillRange();
  };

  // The whole page is rendered on the server (it used to send only a grey
  // placeholder until the saved list was read, so none of the text below was in
  // the HTML). Until the saved list is known the wheel shows the example names.
  const launch = (ref: RefObject<HTMLButtonElement>) => (
    <DrawButton
      onDraw={handleDraw}
      // Out of sight while the wheel spins (see HIDDEN): keeping its label keeps its size.
      isSpinning={false}
      disabled={busy || !canDraw}
      participantCount={eligible.length}
      mode={mode}
      label={anim === "roulette" ? animUi.launch : undefined}
      hint={launchHint}
      buttonRef={ref}
    />
  );
  const useCaseCols = displayUseCases && displayUseCases.length % 3 === 0 ? "facts facts-cols is-three" : "facts facts-cols";

  // The same action bar as the home page's: share, put on a website, full screen.
  const act = actWords(language);
  const shownList = participants.length > 0 ? participants : pageDefaults;
  const actionBar = (
    <ActBar label={act.group}>
      <button type="button" onClick={() => setShareOpen(true)} disabled={busy} className="ws-act" data-act="share" title={sw.title}>
        <Share2 aria-hidden="true" />
        <span>{act.share}</span>
      </button>
      {video.tile}
      <a
        href={`/spin-wheel-widget?${embedQuery(
          shownList.map((p) => p.pseudo.trim().slice(0, 60)).filter(Boolean).slice(0, EMBED_MAX_ENTRIES),
          drawTitle.trim().slice(0, 60),
          isEmbedLang(language) ? language : "en",
          false,
        )}`}
        target="_blank"
        rel="noopener"
        className="ws-act"
        data-act="embed"
      >
        <Code aria-hidden="true" />
        <span>{act.embed}</span>
      </a>
      <button type="button" onClick={toggleSound} className="ws-act" data-act="sound" aria-pressed={soundOn} title={soundOn ? t.soundOn : t.soundOff}>
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
    </ActBar>
  );

  // ── The board (a computer): how the page's tool works, then its recent draws,
  // newest first. They are the draws kept under the tool on a phone (the same list).
  const boardKind: BoardKind = BOARD_KIND[slug] ?? (isSocial ? "giveaway" : "names");
  const bw = boardWords(language);
  const kw = boardKindWords(boardKind, language);
  const boardLoc = boardLocale(language);
  const [resultsCopied, copyResults] = useBoardCopy();
  // "Backups: Anna" ("Suppléants : Anna")
  const backupsPrefix = kw.sub ? `${kw.sub}${language === "fr" ? "\u202F:" : ":"}` : "";
  const boardRows: BoardRow[] = drawHistory.map((entry, i) => {
    const extra = drawExtras.current.get(entry.time);
    const backupsDrawn = extra?.backups ?? [];
    return {
      key: entry.time,
      n: droppedDraws + drawHistory.length - i,
      label: entry.winners.join(", "),
      sub: backupsDrawn.length > 0 && backupsPrefix ? `${backupsPrefix} ${backupsDrawn.join(", ")}` : undefined,
      color: extra?.color,
      at: entry.time,
      time: boardTime(entry.time, boardLoc),
    };
  });
  const boardLines: BoardLine[] = drawHistory.map((entry, i) => ({
    n: droppedDraws + drawHistory.length - i,
    cells: [entry.winners.join(", "), ...(isSocial ? [(drawExtras.current.get(entry.time)?.backups ?? []).join(", ")] : [])],
  }));
  const clearDrawHistory = () => {
    setDrawHistory([]);
    drawExtras.current.clear();
    resetDropped();
    try { localStorage.removeItem(`rw_hist_${slug}`); } catch {}
  };
  // The same list as an official draw (giveaways): in the panel, or on a computer in
  // the board's foot. Said as it is: a certificate link by default; the public proof
  // page, which saves the draw on the site, only if the host turns it on there.
  const officialDraw = (inBoard = false) => (
    <>
      <span className="gwp-official-ask">{gwWords.officialAsk}</span>{" "}
      {/* (in the board's narrow column its lines start at the left, as the note under it) */}
      <button type="button" className="link-ink font-semibold disabled:opacity-50" disabled={busy} onClick={openOfficialDraw} style={inBoard ? { textAlign: "start" } : undefined}>{gwWords.officialGo}</button>
      <span className="block text-xs text-muted-foreground" style={{ marginTop: "0.125rem" }}>{gwWords.officialHint}</span>
    </>
  );
  // Giveaway pages: the results in full (the hub's view), on the board and, on a phone, under the wheel.
  const gwViews: GwDraw[] = isSocial ? drawHistory.map((e, i) => {
    const n = droppedDraws + drawHistory.length - i;
    const full = gwDraws[e.time];
    return full ? { ...full, n } : {
      n, time: e.time, first: e.winners, winners: e.winners, backups: e.backups ?? [], out: [], replacements: [],
      onWheel: 0, entries: 0, funnel: null, sample: false, comments: {}, live: false,
    };
  }) : [];
  const gwHasResults = isSocial && (drawHistory.length > 0 || !!gwCleared);
  const clearGiveaway = () => {
    if (busy || drawHistory.length === 0) return;
    setGwCleared({ history: drawHistory, draws: gwDraws });
    clearDrawHistory();
    setGwDraws({});
    setGwNotice("");
    setGwCopied(null);
    setHoldReplace(false);
  };
  const undoGiveawayClear = () => {
    if (!gwCleared || busy) return;
    setDrawHistory(gwCleared.history);
    try { localStorage.setItem(`rw_hist_${slug}`, JSON.stringify(gwCleared.history)); } catch {}
    setGwDraws(gwCleared.draws);
    setGwCleared(null);
  };
  const copyGiveaway = () => {
    const d = gwViews[0];
    if (!d) return;
    if (!navigator.clipboard) { setGwCopied("error"); return; }
    navigator.clipboard.writeText(announcement(d, language)).then(() => setGwCopied("ok"), () => setGwCopied("error"));
  };
  const gwResults = (where: "board" | "phone") => (
    <GiveawayResults
      where={where}
      lang={language}
      locale={boardLoc}
      latest={gwViews[0] ?? null}
      earlier={gwViews.slice(1).map((v) => ({ n: v.n, time: v.time, label: v.winners.join(", ") || "—", timeText: boardTime(v.time, boardLoc) }))}
      busy={busy}
      notice={gwNotice}
      onDisqualify={gwDisqualify}
      copied={gwCopied}
      onCopy={copyGiveaway}
      onCsv={() => downloadCsv(giveawayCsv(gwViews, language, boardLoc))}
      onClear={clearGiveaway}
      cleared={!!gwCleared}
      onUndo={undoGiveawayClear}
    />
  );
  const gwPreset = GW_PRESET[slug] ?? { key: "sweepstakes" as const, bots: false };
  const boardEl = board ? (
    <WorkBoard
      id={`board-${slug}`}
      howTitle={bw.howTitle}
      resultsTitle={t.indexResultsTab}
      // (the giveaway pages: what to copy on that platform, the count, the winners and backups)
      steps={isSocial ? [gwWords.step1[gwPreset.key], gwPreset.bots ? gwWords.step2 : gwWords.step2Plain, gwWords.step3] : kw.steps}
      waitTitle={t.indexResultsTab}
      waitText={kw.wait ?? t.indexNoResults}
      rows={cls.board?.rows ?? boardRows}
      copyLabel={sw.copy}
      copiedLabel={sw.copied}
      copied={resultsCopied}
      onCopy={() => copyResults(cls.board ? cls.board.copyText() : boardText(boardLines, [backupsPrefix]))}
      csvLabel={resultWords(language).csv}
      onCsv={cls.board ? cls.board.onCsv : () => downloadCsv(boardCsv(isSocial && kw.sub ? [kw.col, kw.sub] : [kw.col], boardLines, boardLoc))}
      clearLabel={bw.clear}
      clearTitle={t.indexClearResults}
      onClear={cls.board ? cls.board.onClear : clearDrawHistory}
      aside={cls.board?.aside}
      busy={busy}
      results={gwHasResults ? gwResults("board") : undefined}
      resultsCount={drawHistory.length}
      foot={isSocial ? (
        <>
          <p className="text-sm">{officialDraw(true)}</p>
          <BoardNote>
            {gwWords.trust}
            {gwWords.trustHref && <>{" "}<a className="link-ink" href={gwWords.trustHref}>{gwWords.trustLink}</a></>}
          </BoardNote>
        </>
      ) : (
        <BoardNote>{kw.note ?? t.localStorageSaved}</BoardNote>
      )}
    />
  ) : null;

  return (
    <div>
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {/* Giveaway pages: what a draw or a replacement gave, read out */}
      {isSocial && <p className="sr-only" aria-live="polite" aria-atomic="true">{gwLive}</p>}
      {shareOpen && (
        <ShareDialog
          open
          onClose={() => setShareOpen(false)}
          lang={language}
          title={drawTitle}
          entries={shownList.map((p) => (mode === "advanced" ? { pseudo: p.pseudo, weight: p.weight } : { pseudo: p.pseudo }))}
          settings={{ p: window.location.pathname, wc: winnersCount, an: anim, ...(mode === "advanced" ? { md: "advanced" } : {}) }}
          fallbackUrl={buildShareURL(shownList, drawTitle || undefined)}
        />
      )}
      {video.dialog}
      {/* Hero: only when the page has not written its own */}
      {!hideHero && (displayH1 || displaySubtitle) && (
        <section className="page-hero is-compact">
          {displayH1 && <h1>{displayH1}</h1>}
          {displaySubtitle && <p>{displaySubtitle}</p>}
        </section>
      )}

      {/* The tool: the wheel as large as the screen allows, the list and the options beside it */}
      <div className="ws-bleed">
        <div className={`ws is-fit${board ? " has-board work-ws" : ""}`}>
          <section ref={wheelSectionRef} className="ws-stage">
            {countdown !== null && (
              <div className="tool-countdown" aria-live="assertive">{countdown === 0 ? "" : countdown}</div>
            )}
            {drawTitle && <h2 className="tool-title">{drawTitle}</h2>}
            {/* The roulette throws one ball per winner. The wheel lands on the first
                winner and draws the others without repeats; the ticket lists them all. */}
            {wheelAnim === "roulette" ? (
              <Roulette
                participants={wheelList}
                isSpinning={isSpinning}
                onComplete={handleWheelComplete}
                onSpin={handleDraw}
                mode={wheelModeShown}
                winnersCount={wheelWinners}
                colors={wheelColors}
              />
            ) : (
              <SpinningWheel
                participants={wheelList}
                isSpinning={isSpinning}
                onComplete={handleWheelComplete}
                onSpin={handleDraw}
                mode={wheelModeShown}
                winnersCount={wheelWinners}
                colors={wheelColors}
                clickToSpinLabel={t.clickToSpin}
                keysHint
                onTick={soundOn ? () => playTick("click") : undefined}
              />
            )}
            <div className="ws-launch-mobile" style={isSpinning ? HIDDEN : undefined}>{launch(launchMobileRef)}</div>
            <div className="ws-acts-mobile">{actionBar}</div>
            {ticketOpen && (
              <WinnerResult
                overlay
                onClose={closeTicket}
                winners={winners}
                onRelaunch={handleRelaunch}
                onRemoveWinnersAndRespin={handleRemoveWinnersAndRespin}
                canRemoveWinners={canRemoveWinners}
                backups={draw?.backups ?? backupsUsed}
                entries={draw?.list.length ?? eligible.length}
                drawTitle={drawTitle}
                mode={mode}
                accent={winColor}
                drawNumber={drawCount}
                againLabel={wheelAnim === "roulette" ? animUi.again : undefined}
                wheel={isSocial ? undefined : winStop}
              />
            )}
          </section>

          {/* Giveaway pages on a phone: the results under the wheel and its button (a computer has them on the board) */}
          {board && gwHasResults && (
            <section className="gw-phone gwp-phone" aria-labelledby={`gwp-phone-${slug}`}>
              <div className="ws-board-card gw-phone-card">
                <div className="ws-board-head">
                  <h2 className="ws-board-title" id={`gwp-phone-${slug}`}>
                    {gwWords.results}
                    {drawHistory.length > 0 && <span className="ws-count">{drawHistory.length}</span>}
                  </h2>
                </div>
                <div className="ws-board-body">{gwResults("phone")}</div>
              </div>
            </section>
          )}

          <aside className="ws-panel">
            {/* With the board, a computer names the list in a head, the twin of the board's */}
            {board && (
              <div className="ws-panel-head is-desk-head" role="presentation">
                <span className="panel-tab is-active">{kw.list}<span className="panel-tab-count">{editableList.length}</span></span>
              </div>
            )}
            <div className="ws-panel-body">
          {allowAdvanced && (
            <fieldset disabled={busy} style={LOCK}>
              <DrawModes mode={mode} onModeChange={setMode} simpleHint={slug === 'classroom-picker' ? CLASSROOM_TEXT.hint : undefined} />
            </fieldset>
          )}
          {mode === "advanced" && <AdvancedModeExplainer participants={editableList} mode={mode} />}
          {cls.bar}
          {cls.rosterOpen ? cls.roster : (
          <ParticipantInput
            fill={mode !== "advanced"}
            mode={mode}
            participants={editableList}
            onParticipantsChange={handleListChange}
            exampleList={isExampleList(editableList)}
            onSmartPaste={isSocial ? gwEntries.onSmartPaste : undefined}
            disabled={busy}
            examples={propDefaults?.map((p) => p.pseudo)}
          />
          )}
          {igWaiting && !gwEntries.hasSource && (
            <div className="rounded-lg bg-foreground/[0.05] px-3 py-2 text-xs leading-relaxed text-foreground" role="status">
              <p><span className="font-semibold">{gw.waiting}</span> {gw.waitingHint}</p>
              <button type="button" className="mt-1 underline underline-offset-2 text-muted-foreground hover:text-foreground" onClick={() => setIgWaiting(false)}>{gw.cancel}</button>
            </div>
          )}
          {/* What the paste brought, and why some of it is not on the wheel; or how to copy the comments of a pasted link */}
          {gwEntries.linkNote}
          {gwEntries.funnelBox}
          {/* Only when this page really has a list saved (an untouched example is not saved). */}
          {sharedMissing && <p className="text-sm text-destructive" role="status">{sw.missing}</p>}
          {isLoaded && participants.length > 0 && !isExampleList(participants) && (
            // (with the board, a computer says it in the board's foot)
            board ? <div className="is-board-twin"><LocalStorageNotice mode="simple" /></div> : <LocalStorageNotice mode="simple" />
          )}
          {/* One fieldset locks every option while a draw runs: changing one could swap
              the wheel for the roulette or change the result. */}
          <fieldset className="opt-list" disabled={busy} style={LOCK}>
            {isNumberPicker && (
              <>
                <div className="opt-row" role="group" aria-label={rangeUi.group} style={RANGE_ROW}>
                  <div style={RANGE_FIELDS}>
                    <label htmlFor="range-from" className="opt-label">{rangeUi.from}</label>
                    <input
                      id="range-from"
                      value={rangeFrom}
                      onChange={(e) => { setRangeFrom(e.target.value); setRangeError(null); }}
                      onKeyDown={rangeKeyDown}
                      inputMode="numeric"
                      enterKeyHint="go"
                      autoComplete="off"
                      maxLength={12}
                      className="opt-input"
                      style={RANGE_FIELD}
                      aria-invalid={rangeError ? true : undefined}
                      aria-describedby={rangeError ? "range-error" : undefined}
                    />
                    <label htmlFor="range-to" className="opt-label">{rangeUi.to}</label>
                    <input
                      id="range-to"
                      value={rangeTo}
                      onChange={(e) => { setRangeTo(e.target.value); setRangeError(null); }}
                      onKeyDown={rangeKeyDown}
                      inputMode="numeric"
                      enterKeyHint="go"
                      autoComplete="off"
                      maxLength={12}
                      className="opt-input"
                      style={RANGE_FIELD}
                      aria-invalid={rangeError ? true : undefined}
                      aria-describedby={rangeError ? "range-error" : undefined}
                    />
                  </div>
                  <div className="seg is-inline" style={{ marginLeft: "auto" }}>
                    <button type="button" className="seg-item is-active" onClick={fillRange}>{rangeUi.fill}</button>
                  </div>
                </div>
                {rangeError && (
                  <p id="range-error" role="alert" className="text-xs text-destructive" style={{ marginTop: "0.375rem", marginBottom: "0.375rem" }}>
                    {rangeError}
                  </p>
                )}
              </>
            )}
            <DrawTitleInput title={drawTitle} onTitleChange={setDrawTitle} placeholder={slug === 'classroom-picker' ? CLASSROOM_TEXT.title : undefined} />
            <WinnersCountInput
              count={winnersCount}
              onCountChange={setWinnersCount}
              maxWinners={Math.max(1, eligible.length - 1)}
              disabled={busy}
            />
            <div className="opt-row">
              <span className="opt-label" id="anim-label">{animUi.label}</span>
              <div className="seg is-inline" role="radiogroup" aria-labelledby="anim-label">
                {(["wheel", "roulette"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={anim === v}
                    className={`seg-item${anim === v ? " is-active" : ""}`}
                    title={v === "roulette" ? animUi.hint : undefined}
                    onClick={() => chooseAnim(v)}
                  >
                    {animUi[v]}
                  </button>
                ))}
              </div>
            </div>
            {!isSocial && !cls.active && (
              <>
                <label className="opt-row" style={{ cursor: busy ? "default" : "pointer" }} title={nrUi.hint}>
                  <span className="opt-label" style={{ flexShrink: 1 }}>{nrUi.label}</span>
                  <input
                    type="checkbox"
                    className="switch"
                    checked={noRepeat}
                    onChange={(e) => chooseNoRepeat(e.target.checked)}
                  />
                </label>
                {outCount > 0 && (
                  <p className="text-sm" style={{ marginTop: "0.625rem", marginBottom: "0.625rem" }}>
                    <button
                      ref={restoreRef}
                      type="button"
                      className="link-ink inline-flex items-center gap-1.5 disabled:opacity-50 disabled:no-underline"
                      onClick={putEveryoneBack}
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      {nrUi.putBack(outCount)}
                    </button>
                  </p>
                )}
              </>
            )}
            {isSocial && (
              <>
                <div className="opt-row">
                  <span className="opt-label" id="backups-label" title={gw.backupsTitle}>{gw.backups}</span>
                  <div className="stepper" role="group" aria-labelledby="backups-label">
                    <button type="button" onClick={() => setBackups(Math.max(0, backupsUsed - 1))} disabled={backupsUsed <= 0} aria-label="−1">−</button>
                    <output className="stepper-value" aria-live="polite">{backupsUsed}</output>
                    <button type="button" onClick={() => setBackups(Math.min(maxBackups, backupsUsed + 1))} disabled={backupsUsed >= maxBackups} aria-label="+1">+</button>
                  </div>
                </div>
                <div className="opt-row">
                  <label htmlFor="exclude-accounts" className="opt-label">{gw.exclude}</label>
                  <input
                    id="exclude-accounts"
                    value={excludeText}
                    onChange={(e) => setExcludeText(e.target.value)}
                    placeholder={gw.excludePlaceholder}
                    className="opt-input"
                    aria-describedby={excludedCount > 0 ? "exclude-hint" : undefined}
                  />
                </div>
                {excludedCount > 0 && (
                  <p id="exclude-hint" className="text-xs text-muted-foreground" style={{ marginTop: "0.375rem" }}>
                    {gw.excluded(excludedCount)}
                  </p>
                )}
                {gwEntries.rulesRows}
              </>
            )}
            <label className="opt-row" style={{ cursor: busy ? "default" : "pointer" }} title={COUNTDOWN_UI[language]?.title ?? gw.countdownTitle}>
              <span className="opt-label">{COUNTDOWN_UI[language]?.label ?? gw.countdown}</span>
              <input
                type="checkbox"
                className="switch"
                checked={countdownEnabled}
                onChange={(e) => setCountdownEnabled(e.target.checked)}
              />
            </label>
          </fieldset>
          {isSocial && (
            // (with the board, a computer offers it in the board's foot, under the draws)
            <div className={board ? "is-board-twin" : undefined}>
              <p className="text-sm" style={{ marginTop: "0.875rem" }}>{officialDraw()}</p>
            </div>
          )}
            </div>
            <div className="ws-panel-foot">
              <div className="ws-launch-desk" style={isSpinning ? HIDDEN : undefined}>{launch(launchDeskRef)}</div>
              <div className="ws-acts-desk">{actionBar}</div>
            </div>
          </aside>
          {boardEl}
        </div>
      </div>

      {/* The open class's picks (a phone; a computer shows them on the board) */}
      {cls.active && cls.recent.length > 0 && (
        <div className={`draw-log${board ? " is-board-twin" : ""}`} style={{ marginTop: "2.5rem" }}>
          <div className="draw-log-head">
            <span>{historyUi.title} · {cls.active.name}</span>
            <button
              type="button"
              onClick={cls.clearLog}
              className="font-medium text-muted-foreground hover:text-foreground underline underline-offset-2"
            >
              {historyUi.clear}
            </button>
          </div>
          {cls.recent.slice(0, 10).map((entry) => {
            const diff = Math.floor((Date.now() - entry.at) / 1000);
            const rel = diff < 60 ? historyUi.now : diff < 3600 ? historyUi.min(Math.floor(diff / 60)) : diff < 86400 ? historyUi.hours(Math.floor(diff / 3600)) : boardTime(entry.at, boardLoc);
            return (
              <div key={entry.key} className="draw-log-row">
                <span className="font-medium text-foreground">{entry.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{rel}</span>
              </div>
            );
          })}
        </div>
      )}
      {/* Recent draws on this device (with the board, a computer shows them there) */}
      {!cls.active && drawHistory.length > 0 && !(isSocial && board) && (
        <div className={`draw-log${board ? " is-board-twin" : ""}`} style={{ marginTop: "2.5rem" }}>
          <div className="draw-log-head">
            <span>{historyUi.title}</span>
            <button
              type="button"
              onClick={clearDrawHistory}
              className="font-medium text-muted-foreground hover:text-foreground underline underline-offset-2"
            >
              {historyUi.clear}
            </button>
          </div>
          {drawHistory.map((entry, i) => {
            const diff = Math.floor((Date.now() - entry.time) / 1000);
            const rel = diff < 60 ? historyUi.now : diff < 3600 ? historyUi.min(Math.floor(diff / 60)) : historyUi.hours(Math.floor(diff / 3600));
            return (
              <div key={i} className="draw-log-row">
                <span className="font-medium text-foreground">{entry.winners.join(", ")}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{rel}</span>
              </div>
            );
          })}
        </div>
      )}

      {globalCount > 500 && (
        <p className="text-center text-xs text-muted-foreground" style={{ marginTop: "1.5rem" }}>
          {(SPINS_SO_FAR[language] ?? SPINS_SO_FAR.en)(formatCount(globalCount, language))}
        </p>
      )}

      {/* How it works */}
      {!hideSections && (displayHowItWorksTitle || displayHowItWorksText) && (
        <section className="band band-ruled band-split">
          {displayHowItWorksTitle && <h2 className="band-title">{displayHowItWorksTitle}</h2>}
          {displayHowItWorksText && <p className="doc-p">{displayHowItWorksText}</p>}
        </section>
      )}

      {/* When to use it */}
      {!hideSections && displayWhenToUseTitle && displayUseCases && displayUseCases.length > 0 && (
        <section className="band band-ruled">
          <h2 className="band-title">{displayWhenToUseTitle}</h2>
          <div className={useCaseCols}>
            {displayUseCases.map((useCase, i) => (
              <div key={i}>
                <h3>{useCase.title}</h3>
                <p>{useCase.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Longer explanation (a div: the text may hold its own paragraphs and lists) */}
      {!hideSections && (displaySeoTitle || displaySeoText) && (
        <section className="band band-ruled band-split">
          {displaySeoTitle && <h2 className="band-title">{displaySeoTitle}</h2>}
          <div>
            {displaySeoText && <div className="doc-p" dangerouslySetInnerHTML={{ __html: displaySeoText }} />}
            {relatedBlogPost && (
              <p className="doc-p" style={{ marginTop: "1rem" }}>
                {t.relatedBlogPostLabel} <a href={relatedBlogPost.slug}>{relatedBlogPost.title}</a>
              </p>
            )}
          </div>
        </section>
      )}

      {/* Questions */}
      {!hideSections && displayFaqs && displayFaqs.length > 0 && (
        <section className="band band-ruled band-split">
          <h2 className="band-title">{t.faqsTitle}</h2>
          {/* the six questions asked most in view, the others under one line
              (the same as components/bands/BandFaq.astro) */}
          <div className="faq">
            {(displayFaqs.length > FAQ_VISIBLE + 1 ? displayFaqs.slice(0, FAQ_VISIBLE) : displayFaqs).map(({ question, answer }, i) => (
              <details key={i}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
            {displayFaqs.length > FAQ_VISIBLE + 1 && (
              <details className="faq-more">
                <summary>{(BAND_WORDS[language] ?? BAND_WORDS.en).all} ({displayFaqs.length})</summary>
                <div className="faq">
                  {displayFaqs.slice(FAQ_VISIBLE).map(({ question, answer }, i) => (
                    <details key={i}>
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
                </div>
              </details>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

const SEOPageIsland = (props: SEOPageIslandProps) => (
  <LanguageProvider initial={props.lang}>
    <SEOPageIslandInner {...props} />
  </LanguageProvider>
);

export default SEOPageIsland;
