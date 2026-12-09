// Truth or dare: the format of the cards and of the game's words, shared by
// every language.
//
// - The cards of a language live in ./decks/<lang>.ts (default export: TodDecks).
//   The game (components/TruthOrDareIsland.tsx) loads only the file of its
//   page's language, once the page is open (./load.ts): the cards never weigh
//   on the first paint. The page (components/TruthOrDarePage.astro) reads the
//   same file at build time for the lists it prints.
// - The words of the game (buttons, options, deck names) are the `game` field
//   of the language's texts file, data/truthOrDare/pages/<lang>.ts.
//
// Every card is written for the player whose turn it is ("you"), in the
// language itself (not translated word for word), and follows the rules of
// the site: doable in a living room (or on camera for the video-call deck),
// safe and kind; nothing sexual, no alcohol, drugs, smoking or gambling;
// nothing about anyone's body, weight, health, religion, origin or
// orientation; nobody outside the game is called, messaged or met, nothing is
// posted online, nobody goes through someone else's phone. The couples deck is
// romantic and sweet; the kids deck suits an eight-year-old.

/** The decks, by audience, in the order the game shows them. The ids never change (saved settings use them). */
export const TOD_DECK_IDS = ["kids", "teens", "friends", "party", "couples", "work", "online", "christmas"] as const;
export type TodDeckId = (typeof TOD_DECK_IDS)[number];

/** Each deck's paint (the wheel's own colours): its button in the game, its list on the page. */
export const TOD_DECK_PAINT: Record<TodDeckId, string> = {
  kids: "#f4b72f", teens: "#5b47a8", friends: "#178f66", party: "#e0452f",
  couples: "#f28c9b", work: "#2d5cc8", online: "#7cc4d6", christmas: "#17704a",
};
/** Decks whose paint is light: dark lettering on them. */
export const TOD_LIGHT_PAINT: readonly TodDeckId[] = ["kids", "couples", "online"];

/** truth: a question to answer honestly. dare: something to do right away. */
export type TodKind = "truth" | "dare";

/**
 * 1 easy: anyone can answer or do it, a good first round.
 * 2 fun: a little embarrassing, a lot of laughs (most cards).
 * 3 bold: a more personal truth, a bigger performance. Never more than that.
 */
export type TodLevel = 1 | 2 | 3;

/** Stands for another player's name in a card's text. The game puts a real name in; the page's lists use the language's `playerFallback`. */
export const PLAYER = "{player}";

/** One card. */
export interface TodCard {
  /**
   * "t01"…"t30" for truths, "d01"…"d30" for dares: unique within its deck,
   * kept for the life of the card (the game remembers which cards were seen
   * by their id). A new card takes a new number; a removed card's number is
   * not given to another one.
   */
  id: string;
  level: TodLevel;
  /** What the card says, one or two short sentences. May hold {player} (see PLAYER). */
  text: string;
  /** A dare that lasts a set time: its seconds (5 to 120). The game then offers a countdown. Never on a truth. */
  secs?: number;
  /** Printed in the page's lists (about ten truths and ten dares per deck: the best ones). */
  pick?: boolean;
}

/** The cards of one deck. */
export interface TodDeckCards { truth: TodCard[]; dare: TodCard[] }

/** Every deck of a language (the default export of ./decks/<lang>.ts). */
export type TodDecks = Record<TodDeckId, TodDeckCards>;

/** A card as the game handles it: with its deck, its kind and a key unique in the language. */
export interface TodPrompt extends TodCard {
  /** `${deck}-${id}`, e.g. "kids-t04"; "own-…" for the players' own cards. */
  key: string;
  deck: TodDeckId | "own";
  kind: TodKind;
}

/** All the cards of a language in one list. */
export function flattenDecks(decks: TodDecks): TodPrompt[] {
  const out: TodPrompt[] = [];
  for (const deck of TOD_DECK_IDS) {
    const cards = decks[deck];
    if (!cards) continue;
    for (const kind of ["truth", "dare"] as const) {
      for (const card of cards[kind] ?? []) out.push({ ...card, key: `${deck}-${card.id}`, deck, kind });
    }
  }
  return out;
}

/** How many cards: [deck][kind][level - 1]. Small enough to travel to the game in its props. */
export type TodCounts = Record<TodDeckId, Record<TodKind, [number, number, number]>>;

export function countDecks(decks: TodDecks): TodCounts {
  const out = {} as TodCounts;
  for (const deck of TOD_DECK_IDS) {
    out[deck] = { truth: [0, 0, 0], dare: [0, 0, 0] };
    for (const kind of ["truth", "dare"] as const) {
      for (const card of decks[deck]?.[kind] ?? []) out[deck][kind][card.level - 1]++;
    }
  }
  return out;
}

/** The levels each setting deals: easy only the easy cards, fun the easy and fun ones, bold the fun and bold ones. */
export const LEVELS_FOR: Record<TodLevel, TodLevel[]> = { 1: [1], 2: [1, 2], 3: [2, 3] };

/** Points when the card is played (a skipped card scores nothing). */
export const POINTS: Record<TodKind, number> = { truth: 1, dare: 2 };

/** A card's text with a name in place of {player}. */
export function withPlayer(text: string, name: string): string {
  return text.split(PLAYER).join(name);
}

/**
 * Words that change with a number, by plural category of the language
 * (Intl.PluralRules: "one", "few", "many", "other"…). "{n}" is the number.
 * Only "other" is required; a missing category falls back to it.
 */
export interface TodPlural { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string }

export function plural(lang: string, forms: TodPlural, n: number): string {
  let key: string = "other";
  try { key = new Intl.PluralRules(lang).select(n); } catch { /* "other" */ }
  const form = (forms as unknown as Record<string, string | undefined>)[key] ?? forms.other;
  let num = String(n);
  try { num = new Intl.NumberFormat(lang).format(n); } catch { /* digits as they are */ }
  return form.split("{n}").join(num);
}

/**
 * Every word of the game, in one language. Plain strings only (they travel to
 * the game as props): "{name}", "{n}", "{s}" and "{kind}" are filled in by the
 * game. Keep buttons short: they share a phone's width.
 */
export interface TodUi {
  /** Six example players, as people of the language are commonly named. */
  names: string[];
  /** In the page's lists, in place of {player} ("the player on your left"). Must read well wherever a card uses {player}. */
  playerFallback: string;

  // The wheel and the launch button
  /** Hub of the wheel: [word on the hub, small line under it, label read aloud]. */
  hub: [string, string, string];
  /** Launch button before the first turn. */
  spin: string;
  /** Launch button once someone has played. */
  next: string;
  spinning: string;
  /** Shown instead of the launch button under two players. */
  minPlayers: string;

  // The panel
  players: string;
  /** Heading of the card settings. */
  cards: string;
  decks: string;
  deckNames: Record<TodDeckId, string>;
  /** One short line per deck, shown as its tooltip: who it is for. */
  deckHints: Record<TodDeckId, string>;
  level: string;
  /** Easy, fun, bold. */
  levels: [string, string, string];
  levelHints: [string, string, string];
  /** Truths and dares, truths only, dares only. */
  mix: string;
  mixes: [string, string, string];
  once: string;
  onceHint: string;
  timer: string;
  timerHint: string;
  score: string;
  /** How points are counted (truth 1, dare 2, skip 0). */
  scoreHint: string;
  /** "Your own cards": the summary of the box where players write theirs. */
  own: string;
  ownTruths: string;
  ownDares: string;
  /** Example lines shown in the empty boxes. */
  ownTruthsExample: string;
  ownDaresExample: string;
  ownOnly: string;
  /** Under the boxes: what happens to these cards (mixed in, kept in this browser). */
  ownNote: string;
  /** Deck name shown on a card the players wrote. */
  ownDeck: string;
  /** No deck chosen and no card of their own. */
  noDeck: string;
  /** "{n} cards" (a deck's count, a pile's count). */
  cardCount: TodPlural;

  // The score board (left of the wheel on a computer, under it on a phone)
  board: string;
  /** "Round {n}". */
  round: string;
  /** "{n} still to play" this round. */
  toPlay: TodPlural;
  points: TodPlural;
  /** Badge of the player whose turn it is. */
  now: string;
  /** Read aloud for a player who has played this round. */
  played: string;
  /** Read aloud for the leader. */
  leader: string;
  /** Starts again: scores and rounds to zero (the players and settings stay). */
  newGame: string;
  boardEmpty: string;

  // The turn (over the wheel)
  /** Line above the name: "Your turn". */
  yourTurn: string;
  /** "Truth or dare?" */
  question: string;
  truth: string;
  dare: string;
  random: string;
  skipTurn: string;
  /** Always shown with the card: anyone can skip, no reason needed. */
  skipNote: string;
  /** The played button of a truth ("Answered") and of a dare ("Done"). */
  doneTruth: string;
  doneDare: string;
  skip: string;
  anotherTruth: string;
  anotherDare: string;
  /** "Start the timer · {s} s". */
  timerStart: string;
  /** "{s} s left", read aloud. */
  timerLeft: string;
  timesUp: string;
  /** Shown on the first card after every card of a pile has been played: the pile is shuffled again. */
  reshuffled: string;
  /** The pile has no card with these decks and this level. */
  emptyPile: string;
  /** Link to the settings from the empty pile. */
  changeCards: string;
  /** Before the cards are loaded (a slow network). */
  loading: string;
  close: string;
  /** "End of round {n}". */
  roundEnd: string;
  /** "{name} leads with {pts}". */
  leads: string;
  /** "Tied at {pts}: {names}". */
  tied: string;
  nextRound: string;
}
