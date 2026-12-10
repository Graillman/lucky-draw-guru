import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Clock, Dices, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";
import { ActBar, FullscreenAct, actWords } from "@/components/WheelActions";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ParticipantInput, { type ParticipantEntry } from "@/components/ParticipantInput";
import { SpinningWheel, DEFAULT_COLORS, sliceColor } from "@/components/SpinningWheel";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { useHeaderImport } from "@/hooks/useHeaderImport";
import { useToolKeys } from "@/hooks/useToolKeys";
import { useWheelSound } from "@/hooks/useWheelSound";
import { cryptoRandomInts } from "@/lib/cryptoRandom";
import { hapticWin } from "@/lib/haptics";
import { loadPrompts } from "@/data/truthOrDare/load";
import {
  TOD_DECK_IDS, TOD_DECK_PAINT, TOD_LIGHT_PAINT, LEVELS_FOR, POINTS, PLAYER, plural,
  type TodCounts, type TodDeckId, type TodKind, type TodLevel, type TodPrompt, type TodUi,
} from "@/data/truthOrDare/types";

// Truth or dare on the site's wheel. The wheel picks who plays (everyone once
// per round, unless the group turns that off); the player picks a pile, Truth
// or Dare, or lets the wheel decide; a card comes from the chosen decks, never
// the same one twice until the pile has been played through. Done scores,
// Skip never costs anything: anyone can skip, always.
//
// The cards are not in this script: they are loaded for the page's language
// once the page is open (data/truthOrDare/load.ts). The words come from the
// page (data/truthOrDare/pages/<lang>.ts, `game`). Everything chosen here (players,
// decks, scores, cards already seen) stays in this browser.

type Mix = "both" | "truth" | "dare";
const MIXES: Mix[] = ["both", "truth", "dare"];
const LEVELS: TodLevel[] = [1, 2, 3];
const MAX_PLAYERS = 20;
const SOUND_PREF_KEY = "rwp:sound-on";
/** Sent by the page's "Play these cards" links: the deck to play with. */
export const TOD_DECK_EVENT = "rwp:tod-deck";

const LIGHT_PAINT = new Set<TodDeckId>(TOD_LIGHT_PAINT);

interface Settings {
  decks: TodDeckId[];
  level: TodLevel;
  mix: Mix;
  timer: boolean;
  once: boolean;
  score: boolean;
  ownTruths: string;
  ownDares: string;
  ownOnly: boolean;
}

interface Progress {
  scores: Record<string, number>;
  /** Who has played in this round (with "everyone once per round"). */
  played: string[];
  round: number;
  /** Keys of the cards already dealt, so none comes back before its pile is played through. */
  seen: string[];
}

/** A card on the table: its text keeps {player}; `other` is the name put in its place. */
interface Dealt {
  key: string;
  kind: TodKind;
  text: string;
  deck: TodDeckId | "own";
  secs?: number;
  other: string;
  reshuffled: boolean;
}

type Overlay =
  | { type: "choose"; name: string; color: string; flash?: TodKind; shuffling?: boolean }
  | { type: "card"; name: string; color: string; kind: TodKind; card: Dealt | null; loading?: boolean }
  | { type: "round"; round: number; leaders: string[]; points: number };

const rand = (k: number) => cryptoRandomInts(1, k)[0];

const reducedMotion = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A short stable key for a card the players wrote (its text decides it). */
function ownKey(kind: TodKind, text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `own-${kind[0]}${(h >>> 0).toString(36)}`;
}

/** Lines of a box, trimmed, without blanks or repeats. */
const lines = (text: string) => [...new Set(text.split("\n").map((l) => l.trim()).filter(Boolean))].slice(0, 200);

/** Names joined as the page's language lists them ("Ana, Ben and Léo"); with commas where Intl.ListFormat is missing. */
function listOf(names: string[], lang: string): string {
  try {
    return new Intl.ListFormat(lang, { type: "conjunction" }).format(names);
  } catch {
    return names.join(", ");
  }
}

/** The names of a list, trimmed, without blanks or repeats, at most 20. */
function cleanPlayers(list: ParticipantEntry[]): ParticipantEntry[] {
  const seen = new Set<string>();
  const out: ParticipantEntry[] = [];
  for (const p of list) {
    const pseudo = String(p?.pseudo ?? "").trim();
    if (!pseudo || seen.has(pseudo)) continue;
    seen.add(pseudo);
    out.push({ pseudo, weight: 1 });
    if (out.length === MAX_PLAYERS) break;
  }
  return out;
}

/** A card's text with the other player's name set apart. */
function CardText({ text, other }: { text: string; other: string }) {
  const parts = text.split(PLAYER);
  const out: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (i > 0) out.push(<strong key={`w${i}`} className="tod-who">{other}</strong>);
    out.push(part);
  });
  return <>{out}</>;
}

/** The back of a pile: its glyph, its word and how many cards are left. */
function Pile({ kind, label, count, onPick, flash, disabled, autoFocus }: {
  kind: TodKind; label: string; count: string; onPick: () => void; flash?: boolean; disabled?: boolean; autoFocus?: boolean;
}) {
  return (
    <button
      type="button"
      className={`tod-pile is-${kind}${flash ? " is-flash" : ""}`}
      onClick={onPick}
      disabled={disabled}
      autoFocus={autoFocus}
    >
      <span className="tod-pile-card" aria-hidden="true">
        <span className="tod-pile-glyph">{kind === "truth" ? "?" : "!"}</span>
      </span>
      <span className="tod-pile-word">{label}</span>
      <span className="tod-pile-count">{count}</span>
    </button>
  );
}

interface Props {
  lang: string;
  ui: TodUi;
  /** How many cards each deck has, by kind and level (computed by the page). */
  counts: TodCounts;
  /** Decks on at a first visit. */
  defaultDecks?: TodDeckId[];
}

function TruthOrDareInner({ lang, ui, counts, defaultDecks }: Props) {
  const act = actWords(lang);
  const storeKey = `rwp:tod:${lang}`;
  const [players, setPlayers] = useState<ParticipantEntry[]>(() => ui.names.slice(0, MAX_PLAYERS).map((pseudo) => ({ pseudo, weight: 1 })));
  const [settings, setSettings] = useState<Settings>(() => ({
    decks: defaultDecks?.length ? defaultDecks : ["friends"],
    level: 2, mix: "both", timer: true, once: true, score: true,
    ownTruths: "", ownDares: "", ownOnly: false,
  }));
  const [progress, setProgress] = useState<Progress>({ scores: {}, played: [], round: 1, seen: [] });
  const [loaded, setLoaded] = useState(false);
  const [prompts, setPrompts] = useState<TodPrompt[] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [target, setTarget] = useState<number | undefined>(undefined);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [confetti, setConfetti] = useState(false);
  const [timerEnd, setTimerEnd] = useState<number | null>(null);
  const [secsLeft, setSecsLeft] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const { playTick, playFanfare } = useWheelSound();

  const rootRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const launchDeskRef = useRef<HTMLButtonElement>(null);
  const launchMobileRef = useRef<HTMLButtonElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const soundRef = useRef(true);
  soundRef.current = soundOn;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const spinningRef = useRef(false);
  spinningRef.current = spinning;

  const names = players.map((p) => p.pseudo);
  const n = names.length;
  const busy = spinning || overlay !== null;

  // ── Saved game: read once, then written after each change ──────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) {
        const s = JSON.parse(raw) as Partial<Settings & Progress & { players: string[] }>;
        if (Array.isArray(s.players)) {
          const list = cleanPlayers(s.players.map((pseudo) => ({ pseudo, weight: 1 })));
          if (list.length) setPlayers(list);
        }
        setSettings((d) => ({
          decks: Array.isArray(s.decks) ? s.decks.filter((x): x is TodDeckId => (TOD_DECK_IDS as readonly string[]).includes(x)) : d.decks,
          level: s.level === 1 || s.level === 2 || s.level === 3 ? s.level : d.level,
          mix: MIXES.includes(s.mix as Mix) ? (s.mix as Mix) : d.mix,
          timer: typeof s.timer === "boolean" ? s.timer : d.timer,
          once: typeof s.once === "boolean" ? s.once : d.once,
          score: typeof s.score === "boolean" ? s.score : d.score,
          ownTruths: typeof s.ownTruths === "string" ? s.ownTruths : "",
          ownDares: typeof s.ownDares === "string" ? s.ownDares : "",
          ownOnly: typeof s.ownOnly === "boolean" ? s.ownOnly : false,
        }));
        setProgress({
          scores: s.scores && typeof s.scores === "object" ? s.scores : {},
          played: Array.isArray(s.played) ? s.played : [],
          round: Number.isInteger(s.round) && (s.round as number) > 0 ? (s.round as number) : 1,
          seen: Array.isArray(s.seen) ? s.seen.slice(-2000) : [],
        });
        if (Array.isArray(s.played) && s.played.length) setHasPlayed(true);
      }
      const v = localStorage.getItem(SOUND_PREF_KEY);
      if (v !== null) setSoundOn(v === "1");
    } catch { /* private mode: the game still works, nothing is kept */ }
    setLoaded(true);
  }, [storeKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storeKey, JSON.stringify({ players: names, ...settings, ...progress }));
    } catch { /* full or private */ }
  }, [loaded, storeKey, players, settings, progress]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── The cards of the language, loaded once the page is open ─────────────
  useEffect(() => {
    let alive = true;
    loadPrompts(lang).then((list) => { if (alive) setPrompts(list); }).catch(() => { if (alive) setPrompts([]); });
    return () => { alive = false; };
  }, [lang]);

  // The page's lists offer "Play these cards": that deck alone.
  useEffect(() => {
    const onDeck = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!(TOD_DECK_IDS as readonly string[]).includes(id)) return;
      setSettings((s) => ({ ...s, decks: [id as TodDeckId], ownOnly: false }));
    };
    window.addEventListener(TOD_DECK_EVENT, onDeck);
    return () => window.removeEventListener(TOD_DECK_EVENT, onDeck);
  }, []);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((s) => ({ ...s, [key]: value }));
  const toggleDeck = (id: TodDeckId) =>
    setSettings((s) => ({ ...s, decks: s.decks.includes(id) ? s.decks.filter((d) => d !== id) : TOD_DECK_IDS.filter((d) => d === id || s.decks.includes(d)) }));

  // ── Piles: the cards each kind can deal with these settings ──────────────
  const ownTruths = useMemo(() => lines(settings.ownTruths), [settings.ownTruths]);
  const ownDares = useMemo(() => lines(settings.ownDares), [settings.ownDares]);
  const piles = useMemo(() => {
    const levels = LEVELS_FOR[settings.level];
    const out: Record<TodKind, TodPrompt[]> = { truth: [], dare: [] };
    for (const kind of ["truth", "dare"] as const) {
      const own = (kind === "truth" ? ownTruths : ownDares).map((text): TodPrompt => ({ id: "", key: ownKey(kind, text), deck: "own", kind, level: 2, text }));
      const base = settings.ownOnly || !prompts ? [] : prompts.filter((p) => p.kind === kind && settings.decks.includes(p.deck as TodDeckId) && levels.includes(p.level));
      out[kind] = [...base, ...own];
    }
    return out;
  }, [prompts, settings.decks, settings.level, settings.ownOnly, ownTruths, ownDares]);

  /** How many cards a deck deals at this level (truths and dares), for its button. */
  const deckCount = (id: TodDeckId) => {
    const c = counts[id];
    if (!c) return 0;
    return LEVELS_FOR[settings.level].reduce((sum, l) => sum + (settings.mix !== "dare" ? c.truth[l - 1] : 0) + (settings.mix !== "truth" ? c.dare[l - 1] : 0), 0);
  };
  const noCards = settings.ownOnly
    ? ownTruths.length + ownDares.length === 0
    : settings.decks.length === 0 && ownTruths.length + ownDares.length === 0;

  /** Cards of a pile not dealt yet (the whole pile once it has been played through). */
  const leftIn = (kind: TodKind) => {
    const pile = piles[kind];
    const seen = new Set(progress.seen);
    const left = pile.filter((p) => !seen.has(p.key)).length;
    return left || pile.length;
  };

  // ── Players ──────────────────────────────────────────────────────────────
  const changePlayers = useCallback((list: ParticipantEntry[]) => {
    setPlayers(cleanPlayers(list));
  }, []);
  useHeaderImport((list) => {
    if (spinningRef.current) return;
    const clean = cleanPlayers(list);
    if (clean.length) changePlayers(clean);
  });

  // ── A turn ───────────────────────────────────────────────────────────────
  const spin = useCallback(() => {
    if (spinningRef.current || overlay || n < 2) return;
    const p = progressRef.current;
    let played = settings.once ? p.played.filter((x) => names.includes(x)) : [];
    let round = p.round;
    // everyone has played: a new round
    if (settings.once && played.length >= n) {
      played = [];
      round += 1;
    }
    const waiting = names.map((name, i) => ({ name, i })).filter(({ name }) => !played.includes(name));
    const pick = waiting[rand(waiting.length)];
    setProgress((q) => ({ ...q, played, round }));
    setTarget(pick.i);
    setCurrent(null);
    setTimeUp(false);
    setTimerEnd(null);
    setSpinning(true);
  }, [overlay, n, names, settings.once]);
  const spinRef = useRef(spin);
  spinRef.current = spin;

  const land = useCallback((winners: string[], color?: string) => {
    setSpinning(false);
    const name = winners[0];
    if (!name) return;
    setCurrent(name);
    setHasPlayed(true);
    if (settings.once) setProgress((q) => (q.played.includes(name) ? q : { ...q, played: [...q.played, name] }));
    setOverlay({ type: "choose", name, color: color ?? "#e0452f" });
    if (soundRef.current) playTick("ping");
  }, [settings.once, playTick]);

  /** Deals a card of a kind: never one seen before until the pile has been played through. */
  const deal = useCallback((kind: TodKind, name: string): Dealt | null => {
    const pile = piles[kind];
    if (!pile.length) return null;
    const p = progressRef.current;
    const seen = new Set(p.seen);
    let fresh = pile.filter((c) => !seen.has(c.key));
    let reshuffled = false;
    if (!fresh.length) {
      const keys = new Set(pile.map((c) => c.key));
      for (const k of keys) seen.delete(k);
      fresh = pile;
      reshuffled = true;
    }
    const card = fresh[rand(fresh.length)];
    seen.add(card.key);
    const next = [...seen].slice(-2000);
    progressRef.current = { ...p, seen: next };
    setProgress((q) => ({ ...q, seen: next }));
    const others = names.filter((x) => x !== name);
    const other = others.length ? others[rand(others.length)] : ui.playerFallback;
    return { key: card.key, kind, text: card.text, deck: card.deck, secs: card.secs, other, reshuffled };
  }, [piles, names, ui.playerFallback]);

  const choose = useCallback((kind: TodKind) => {
    setOverlay((o) => {
      if (!o || o.type === "round") return o;
      if (!prompts && !settings.ownOnly) return { type: "card", name: o.name, color: o.color, kind, card: null, loading: true };
      return { type: "card", name: o.name, color: o.color, kind, card: deal(kind, o.name) };
    });
    setTimerEnd(null);
    setTimeUp(false);
    if (soundRef.current) { playTick("wood"); playTick("soft"); }
  }, [prompts, settings.ownOnly, deal, playTick]);

  // A card asked for before the cards arrived is dealt as soon as they do.
  useEffect(() => {
    if (!prompts || !overlay || overlay.type !== "card" || !overlay.loading) return;
    setOverlay({ type: "card", name: overlay.name, color: overlay.color, kind: overlay.kind, card: deal(overlay.kind, overlay.name) });
  }, [prompts, overlay, deal]);

  // "Let the wheel decide": the two piles light up in turn, then one is drawn.
  const shuffleTimer = useRef<number>();
  const random = useCallback(() => {
    if (!overlay || overlay.type !== "choose" || overlay.shuffling) return;
    const kind: TodKind = settings.mix === "both" ? (rand(2) === 0 ? "truth" : "dare") : settings.mix;
    if (reducedMotion() || settings.mix !== "both") { choose(kind); return; }
    const steps = 7 + (kind === "dare" ? 1 : 0); // ends on the drawn pile
    let i = 0;
    const tick = () => {
      i++;
      const flash: TodKind = i % 2 === 1 ? "truth" : "dare";
      setOverlay((o) => (o && o.type === "choose" ? { ...o, flash, shuffling: true } : o));
      if (soundRef.current) playTick("click");
      if (i < steps) shuffleTimer.current = window.setTimeout(tick, 70 + i * 22);
      else shuffleTimer.current = window.setTimeout(() => choose(kind), 380);
    };
    tick();
  }, [overlay, settings.mix, choose, playTick]);
  useEffect(() => () => window.clearTimeout(shuffleTimer.current), []);

  const another = useCallback(() => {
    setOverlay((o) => (o && o.type === "card" ? { ...o, card: deal(o.kind, o.name) } : o));
    setTimerEnd(null);
    setTimeUp(false);
    if (soundRef.current) playTick("wood");
  }, [deal, playTick]);

  /** The turn is over: the round may be, too. */
  const endTurn = useCallback((scored: number) => {
    const o = overlay;
    setTimerEnd(null);
    setTimeUp(false);
    let scores = progressRef.current.scores;
    if (scored > 0 && o && o.type === "card") {
      scores = { ...scores, [o.name]: (scores[o.name] ?? 0) + scored };
      setProgress((q) => ({ ...q, scores }));
      if (soundRef.current) playTick("spring");
    }
    setCurrent(null);
    const p = progressRef.current;
    const roundOver = settings.once && settings.score && n >= 2 && names.every((x) => p.played.includes(x));
    if (roundOver) {
      const best = Math.max(0, ...names.map((x) => scores[x] ?? 0));
      const leaders = best > 0 ? names.filter((x) => (scores[x] ?? 0) === best) : [];
      setOverlay({ type: "round", round: p.round, leaders, points: best });
      if (best > 0) {
        setConfetti(true);
        if (soundRef.current) playFanfare();
      }
      return;
    }
    setOverlay(null);
  }, [overlay, settings.once, settings.score, n, names, playTick, playFanfare]);

  const done = useCallback(() => {
    const o = overlay;
    if (!o || o.type !== "card" || !o.card) return endTurn(0);
    endTurn(settings.score ? POINTS[o.kind] : 0);
  }, [overlay, settings.score, endTurn]);
  const skip = useCallback(() => endTurn(0), [endTurn]);
  const closeRound = useCallback(() => setOverlay(null), []);
  // (the summary goes first: the spin waits for the render without it)
  const nextRound = useCallback(() => {
    setOverlay(null);
    window.setTimeout(() => spinRef.current(), 0);
  }, []);

  // Escape: the turn is skipped (or the round summary closed).
  useEffect(() => {
    if (!overlay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      if (overlay.type === "round") closeRound();
      else skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay, skip, closeRound]);

  // The focus follows the game: the first pile, the played button, then the launch button.
  const overlayStep = overlay ? `${overlay.type}${overlay.type === "card" ? overlay.card?.key ?? "" : ""}` : "";
  const hadOverlay = useRef(false);
  useEffect(() => {
    if (overlay) {
      hadOverlay.current = true;
      if (overlay.type !== "choose") window.setTimeout(() => primaryRef.current?.focus({ preventScroll: true }), 30);
      return;
    }
    if (!hadOverlay.current) return;
    hadOverlay.current = false;
    for (const el of [launchDeskRef.current, launchMobileRef.current]) {
      if (!el || el.disabled || !el.getClientRects().length) continue;
      el.focus({ preventScroll: true });
      break;
    }
  }, [overlayStep]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Dare timer: the number changes once a second (the bar runs in CSS) ───
  useEffect(() => {
    if (timerEnd === null) return;
    let id = 0;
    const tick = () => {
      const ms = timerEnd - Date.now();
      if (ms <= 0) {
        setSecsLeft(0);
        setTimerEnd(null);
        setTimeUp(true);
        hapticWin();
        if (soundRef.current) playFanfare();
        return;
      }
      setSecsLeft(Math.ceil(ms / 1000));
      id = window.setTimeout(tick, (ms % 1000) + 15);
    };
    tick();
    return () => window.clearTimeout(id);
  }, [timerEnd, playFanfare]);
  const startTimer = (secs: number) => {
    setTimeUp(false);
    setSecsLeft(secs);
    setTimerEnd(Date.now() + secs * 1000);
  };

  // Space or Enter spins while the visitor is on the tool and no card is open.
  useToolKeys(rootRef, spin, { enabled: overlay === null });

  const toggleSound = () => setSoundOn((v) => {
    try { localStorage.setItem(SOUND_PREF_KEY, v ? "0" : "1"); } catch { /* */ }
    return !v;
  });
  const newGame = () => {
    if (spinning) return;
    setOverlay(null);
    setCurrent(null);
    setHasPlayed(false);
    setProgress((q) => ({ ...q, scores: {}, played: [], round: 1 }));
  };

  // ── What the screen shows ────────────────────────────────────────────────
  const colorOf = (name: string) => {
    const i = names.indexOf(name);
    return i < 0 ? DEFAULT_COLORS[0] : sliceColor(DEFAULT_COLORS, i, n);
  };
  const wheelList = n > 0 ? players : ui.names.map((pseudo) => ({ pseudo, weight: 1 }));
  const playedNow = settings.once ? progress.played.filter((x) => names.includes(x)) : [];
  const roundFull = settings.once && n > 0 && playedNow.length >= n;
  const toPlay = roundFull ? n : n - playedNow.length;
  const shownRound = roundFull ? progress.round + 1 : progress.round;
  const best = Math.max(0, ...names.map((x) => progress.scores[x] ?? 0));
  const showBoard = settings.score || settings.once;
  const canSpin = !busy && n >= 2 && !noCards;

  const launchLabel = spinning ? ui.spinning : hasPlayed ? ui.next : ui.spin;
  const launch = (ref: React.RefObject<HTMLButtonElement>) => (
    <button ref={ref} type="button" className="btn-launch" onClick={spin} disabled={!canSpin}>
      {launchLabel}
    </button>
  );
  const actionBar = (
    <ActBar label={act.group}>
      <button type="button" className="ws-act" data-act="sound" onClick={toggleSound} aria-pressed={soundOn}>
        {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{act.sound}</span>
      </button>
      <button type="button" className="ws-act" data-act="reset" onClick={newGame} disabled={spinning}>
        <RotateCcw aria-hidden="true" />
        <span>{ui.newGame}</span>
      </button>
      <FullscreenAct label={act.fullscreen} onLabel={act.fullscreen} offLabel={act.fullscreen} />
    </ActBar>
  );

  const kindWord = (kind: TodKind) => (kind === "truth" ? ui.truth : ui.dare);
  const deckName = (deck: TodDeckId | "own") => (deck === "own" ? ui.ownDeck : ui.deckNames[deck]);

  let veil: ReactNode = null;
  if (overlay?.type === "choose") {
    const kinds: TodKind[] = settings.mix === "both" ? ["truth", "dare"] : [settings.mix];
    veil = (
      <div className="tod-turn" role="dialog" aria-label={`${overlay.name}. ${ui.question}`} style={{ "--who": overlay.color } as CSSProperties}>
        <p className="tod-kicker">{settings.once ? `${ui.round.replace("{n}", String(progress.round))} · ${ui.yourTurn}` : ui.yourTurn}</p>
        <p className="tod-name">{overlay.name}</p>
        <p className="tod-question">{ui.question}</p>
        <div className={`tod-piles${kinds.length === 1 ? " is-single" : ""}`}>
          {kinds.map((kind, i) => (
            <Pile
              key={kind}
              kind={kind}
              label={kindWord(kind)}
              count={plural(lang, ui.cardCount, leftIn(kind))}
              onPick={() => choose(kind)}
              flash={overlay.flash === kind}
              disabled={overlay.shuffling}
              autoFocus={i === 0}
            />
          ))}
        </div>
        <div className="tod-turn-foot">
          {settings.mix === "both" && (
            <button type="button" className="tod-random" onClick={random} disabled={overlay.shuffling}>
              <Dices aria-hidden="true" />{ui.random}
            </button>
          )}
          <button type="button" className="tod-link" onClick={skip} disabled={overlay.shuffling}>{ui.skipTurn}</button>
        </div>
      </div>
    );
  } else if (overlay?.type === "card") {
    const card = overlay.card;
    const pts = POINTS[overlay.kind];
    const timed = !!card?.secs && settings.timer;
    const running = timerEnd !== null;
    veil = (
      <div className="tod-play" role="dialog" aria-label={`${overlay.name}. ${kindWord(overlay.kind)}`}>
        <article className={`tod-card is-${overlay.kind}`} aria-live="polite">
          <span className="tod-idx" aria-hidden="true">{overlay.kind === "truth" ? "?" : "!"}</span>
          <span className="tod-idx is-end" aria-hidden="true">{overlay.kind === "truth" ? "?" : "!"}</span>
          <header className="tod-card-head">
            <span className="tod-card-kind">{kindWord(overlay.kind)}</span>
            <span className="tod-card-name" style={{ "--who": overlay.color } as CSSProperties}>{overlay.name}</span>
          </header>
          {overlay.loading ? (
            <p className="tod-card-text is-quiet">{ui.loading}</p>
          ) : card ? (
            <>
              <p className="tod-card-text"><CardText text={card.text} other={card.other} /></p>
              {timed && (
                running || timeUp ? (
                  <p className={`tod-timer${timeUp ? " is-up" : ""}`} role="timer" aria-label={timeUp ? ui.timesUp : ui.timerLeft.replace("{s}", String(secsLeft))}>
                    <span className="tod-timer-bar" style={{ "--secs": `${card.secs}s` } as CSSProperties} key={timerEnd ?? "up"} />
                    <span className="tod-timer-num">{timeUp ? ui.timesUp : `${secsLeft}`}</span>
                  </p>
                ) : (
                  <button type="button" className="tod-timer-go" onClick={() => startTimer(card.secs!)}>
                    <Clock aria-hidden="true" />{ui.timerStart.replace("{s}", String(card.secs))}
                  </button>
                )
              )}
              <footer className="tod-card-foot">
                <span>{deckName(card.deck)}</span>
                {card.reshuffled && <span className="tod-card-note">{ui.reshuffled}</span>}
              </footer>
            </>
          ) : (
            <p className="tod-card-text is-quiet">
              {ui.emptyPile}{" "}
              <button type="button" className="tod-link" onClick={() => { skip(); window.setTimeout(() => cardsRef.current?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" }), 60); }}>
                {ui.changeCards}
              </button>
            </p>
          )}
        </article>
        <div className="tod-actions">
          {card || overlay.loading ? (
            <>
              <button ref={primaryRef} type="button" className="win-again tod-done" onClick={done} disabled={overlay.loading}>
                <Check className="win-again-icon" aria-hidden="true" />
                {overlay.kind === "truth" ? ui.doneTruth : ui.doneDare}
                {settings.score && card && <span className="tod-plus" dir="ltr">+{pts}</span>}
              </button>
              <div className="tod-actions-row">
                <button type="button" className="win-remove tod-skip" onClick={skip}>{ui.skip}</button>
                {card && (
                  <button type="button" className="win-remove tod-another" onClick={another}>
                    {overlay.kind === "truth" ? ui.anotherTruth : ui.anotherDare}
                  </button>
                )}
              </div>
            </>
          ) : (
            <button ref={primaryRef} type="button" className="win-again" onClick={skip}>{ui.skip}</button>
          )}
          <p className="tod-skipnote">{ui.skipNote}</p>
        </div>
      </div>
    );
  } else if (overlay?.type === "round") {
    veil = (
      <div className="tod-round" role="dialog" aria-label={ui.roundEnd.replace("{n}", String(overlay.round))}>
        <p className="tod-kicker">{ui.roundEnd.replace("{n}", String(overlay.round))}</p>
        {overlay.leaders.length === 1 ? (
          <>
            <Trophy className="tod-trophy" aria-hidden="true" />
            <p className="tod-name">{overlay.leaders[0]}</p>
            <p className="tod-question">{ui.leads.replace("{name}", overlay.leaders[0]).replace("{pts}", plural(lang, ui.points, overlay.points))}</p>
          </>
        ) : overlay.leaders.length > 1 ? (
          <>
            <Trophy className="tod-trophy" aria-hidden="true" />
            <p className="tod-question">{ui.tied.replace("{pts}", plural(lang, ui.points, overlay.points)).replace("{names}", listOf(overlay.leaders, lang))}</p>
          </>
        ) : null}
        <div className="tod-actions">
          <button ref={primaryRef} type="button" className="win-again" onClick={nextRound}>{ui.nextRound}</button>
          <button type="button" className="tod-link" onClick={closeRound}>{ui.close}</button>
        </div>
      </div>
    );
  }

  const board = showBoard && (
    <aside className="tod-board" aria-label={ui.board}>
      <div className="tod-board-head">
        <span className="tod-board-title">{settings.once ? ui.round.replace("{n}", String(shownRound)) : ui.board}</span>
        {settings.once && n >= 2 && <span className="tod-board-sub">{plural(lang, ui.toPlay, toPlay)}</span>}
      </div>
      {n === 0 ? (
        <p className="tod-board-empty">{ui.minPlayers}</p>
      ) : (
        <ol className="tod-board-list">
          {names.map((name) => {
            const pts = progress.scores[name] ?? 0;
            const isNow = current === name;
            const done = !roundFull && playedNow.includes(name) && !isNow;
            const lead = settings.score && best > 0 && pts === best;
            return (
              <li key={name} className={`${isNow ? "is-now" : ""}${done ? " is-done" : ""}`} style={{ "--who": colorOf(name) } as CSSProperties}>
                <span className="tod-dot" aria-hidden="true" />
                <span className="tod-board-name">{name}</span>
                {isNow && <span className="tod-badge">{ui.now}</span>}
                {done && <Check className="tod-check" aria-label={ui.played} />}
                {lead && <Trophy className="tod-lead" aria-label={ui.leader} />}
                {settings.score && <span className="tod-pts" title={plural(lang, ui.points, pts)}>{pts}</span>}
              </li>
            );
          })}
        </ol>
      )}
      {settings.score && <p className="tod-board-rule">{ui.scoreHint}</p>}
    </aside>
  );

  return (
    <div className="ws-bleed tod">
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
      <div className="ws is-fit tod-ws" ref={rootRef}>
        {board}
        <section className={`ws-stage tod-stage${overlay ? " has-veil" : ""}`}>
          <SpinningWheel
            participants={wheelList}
            isSpinning={spinning}
            onComplete={land}
            onSpin={spin}
            onTick={() => { if (soundRef.current) playTick("click"); }}
            mode="simple"
            winnersCount={1}
            landOnIndex={target}
            hubLabel={ui.hub}
            // a turn every minute or so: a shorter spin than the draw tools' keeps the game moving
            spinDuration={4.2}
          />
          <div className="ws-launch-mobile">
            {n < 2 ? <p className="tod-min">{ui.minPlayers}</p> : launch(launchMobileRef)}
          </div>
          <div className="ws-acts-mobile">{actionBar}</div>
          {overlay && (
            <div
              className={`tod-veil is-${overlay.type}`}
              style={{ "--who": overlay.type !== "round" ? overlay.color : "#f4b72f" } as CSSProperties}
              onClick={(e) => { if (e.target === e.currentTarget && overlay.type === "round") closeRound(); }}
            >
              {veil}
            </div>
          )}
        </section>

        <aside className="ws-panel tod-panel">
          <div className="ws-panel-head" role="presentation">
            <span className="panel-tab is-active">{ui.players}<span className="panel-tab-count">{n}</span></span>
          </div>
          <div className="ws-panel-body">
            <ParticipantInput fill mode="simple" participants={players} onParticipantsChange={changePlayers} disabled={spinning} examples={ui.names} />

            <div className="tod-cards" ref={cardsRef}>
              <p className="tod-label" id="tod-decks-label">{ui.decks}</p>
              <div className="tod-decks" role="group" aria-labelledby="tod-decks-label">
                {TOD_DECK_IDS.map((id) => {
                  const on = settings.decks.includes(id) && !settings.ownOnly;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`tod-chip${on ? " is-on" : ""}${LIGHT_PAINT.has(id) ? " is-light" : ""}`}
                      style={{ "--paint": TOD_DECK_PAINT[id] } as CSSProperties}
                      aria-pressed={on}
                      title={ui.deckHints[id]}
                      onClick={() => { if (settings.ownOnly) set("ownOnly", false); toggleDeck(id); }}
                    >
                      <span className="tod-chip-name">{ui.deckNames[id]}</span>
                      <span className="tod-chip-count">{deckCount(id)}</span>
                    </button>
                  );
                })}
              </div>
              {noCards && <p className="tod-warn" role="status">{ui.noDeck}</p>}

              <p className="tod-label" id="tod-level-label">{ui.level}</p>
              <div className="seg" role="radiogroup" aria-labelledby="tod-level-label">
                {LEVELS.map((l) => (
                  <button key={l} type="button" role="radio" aria-checked={settings.level === l} title={ui.levelHints[l - 1]} className={`seg-item${settings.level === l ? " is-active" : ""}`} onClick={() => set("level", l)}>
                    {ui.levels[l - 1]}
                  </button>
                ))}
              </div>
              <p className="tod-hint">{ui.levelHints[settings.level - 1]}</p>

              <p className="tod-label" id="tod-mix-label">{ui.mix}</p>
              <div className="seg" role="radiogroup" aria-labelledby="tod-mix-label">
                {MIXES.map((m, i) => (
                  <button key={m} type="button" role="radio" aria-checked={settings.mix === m} className={`seg-item${settings.mix === m ? " is-active" : ""}`} onClick={() => set("mix", m)}>
                    {ui.mixes[i]}
                  </button>
                ))}
              </div>
            </div>

            <div className="opt-list">
              <label className="opt-row" title={ui.onceHint}>
                <span className="opt-label tod-opt">{ui.once}</span>
                <input type="checkbox" className="switch" checked={settings.once} onChange={(e) => set("once", e.target.checked)} />
              </label>
              <label className="opt-row" title={ui.timerHint}>
                <span className="opt-label tod-opt">{ui.timer}</span>
                <input type="checkbox" className="switch" checked={settings.timer} onChange={(e) => set("timer", e.target.checked)} />
              </label>
              <label className="opt-row" title={ui.scoreHint}>
                <span className="opt-label tod-opt">{ui.score}</span>
                <input type="checkbox" className="switch" checked={settings.score} onChange={(e) => set("score", e.target.checked)} />
              </label>
            </div>

            <details className="tod-own" open={settings.ownOnly || undefined}>
              <summary>
                {ui.own}
                {ownTruths.length + ownDares.length > 0 && <span className="panel-tab-count">{ownTruths.length + ownDares.length}</span>}
              </summary>
              <label className="tod-label" htmlFor="tod-own-truths">{ui.ownTruths}</label>
              <textarea id="tod-own-truths" className="tod-own-text" rows={3} value={settings.ownTruths} placeholder={ui.ownTruthsExample} onChange={(e) => set("ownTruths", e.target.value)} />
              <label className="tod-label" htmlFor="tod-own-dares">{ui.ownDares}</label>
              <textarea id="tod-own-dares" className="tod-own-text" rows={3} value={settings.ownDares} placeholder={ui.ownDaresExample} onChange={(e) => set("ownDares", e.target.value)} />
              <label className="opt-row">
                <span className="opt-label tod-opt">{ui.ownOnly}</span>
                <input type="checkbox" className="switch" checked={settings.ownOnly} onChange={(e) => set("ownOnly", e.target.checked)} />
              </label>
              <p className="tod-hint">{ui.ownNote}</p>
            </details>
          </div>
          <div className="ws-panel-foot is-desk-only">
            <div className="ws-launch-desk">
              {n < 2 ? <p className="tod-min">{ui.minPlayers}</p> : launch(launchDeskRef)}
            </div>
            <div className="ws-acts-desk">{actionBar}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TruthOrDareIsland(props: Props) {
  return (
    <LanguageProvider initial={props.lang}>
      <TruthOrDareInner {...props} />
    </LanguageProvider>
  );
}
