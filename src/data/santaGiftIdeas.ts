// Secret Santa: gift ideas by budget, for the small idea wheel under the draw
// and on each participant's page (components/santa/GiftIdeaWheel.tsx).
//
// What people look for most around a Secret Santa is not the draw, it is the
// gift: "idée cadeau secret santa 10 €", "secret santa gift ideas under $20",
// "pour un collègue" (research of 11 Dec 2026, see the task's notes). The
// pages that answer are shops and magazines: products, prices that go stale,
// affiliate links. Here: one idea at a time, drawn for a budget and a kind
// of person, at the moment the question is asked.
//
// Rules of the lists: generic things (no brand, no product name, nothing
// that dates), that a person can find in a shop near them or make; safe to
// open in front of a group; five lists per language, cheapest first, one per
// budget step of the page (data/santaBudgets.ts: the amounts are the page's
// own, and an English reader in the United Kingdom sees pounds on the same
// five lists). An idea is for everyone unless it names who it suits.
//
// A language without a list here shows no idea wheel.

import type { SantaLang } from "@/i18n/secretSanta";

export type GiftKind = "colleague" | "friend" | "family";
export type GiftFor = "any" | GiftKind;
/** An idea: its words alone (it suits everyone), or with the kinds of people it suits. */
export type GiftIdea = string | [string, GiftKind[]];

export interface GiftIdeasContent {
  /** Above the wheel, with the chosen amount as the page writes it: "A gift idea for $20?". */
  title: (amount: string) => string;
  lede: string;
  budgetLabel: string;
  kindLabel: string;
  kinds: Record<GiftFor, string>;
  /** The button: before the first idea, then for the next one. */
  spin: string;
  again: string;
  /** Hub of the wheel: [word, line under it, label read aloud]. */
  hub: [string, string, string];
  /** Where the idea will be written, before the first spin. */
  empty: string;
  /** Above the idea: "Up to $20 · for a coworker". */
  kicker: (amount: string, kind: GiftFor) => string;
  copy: string;
  copied: string;
  /** Under the idea, once: what comes before any idea of ours. */
  note: string;
  /** Five lists, cheapest first. */
  tiers: [GiftIdea[], GiftIdea[], GiftIdea[], GiftIdea[], GiftIdea[]];
}

const NOT_WORK: GiftKind[] = ["friend", "family"];
const WORK: GiftKind[] = ["colleague"];

const fr: GiftIdeasContent = {
  title: (amount) => `Une idée de cadeau à ${amount} ?`,
  lede: "Choisissez le budget et la personne, puis lancez la roue : une idée sort. Rien à acheter ici, aucune marque.",
  budgetLabel: "Budget",
  kindLabel: "Pour",
  kinds: { any: "Peu importe", colleague: "Un collègue", friend: "Un ami", family: "La famille" },
  spin: "Tirer une idée",
  again: "Une autre idée",
  hub: ["IDÉE", "", "Tirer une idée de cadeau"],
  empty: "Lancez la roue : l’idée s’écrit ici.",
  kicker: (amount, kind) => `Jusqu’à ${amount}${kind === "colleague" ? " · pour un collègue" : kind === "friend" ? " · pour un ami" : kind === "family" ? " · pour la famille" : ""}`,
  copy: "Copier",
  copied: "Copié",
  note: "Si la personne a noté des envies, elles passent avant.",
  tiers: [
    // 5 €
    [
      "Des chocolats de Noël dans un joli sachet",
      "Un pot de miel ou de confiture d’un producteur du coin",
      "Une tablette de chocolat d’artisan, avec un mot écrit à la main",
      "Un thé de Noël en vrac, dans un petit sachet",
      "Une décoration de sapin choisie pour lui ressembler",
      "Des biscuits de Noël faits maison, dans un bocal",
      "Un sachet de graines à semer au printemps",
      "Un jeu de cartes, pour la pause ou l’apéro",
      "Une petite bougie parfumée",
      "Un marque-page, et le titre d’un livre que vous avez aimé",
      "Un mini-carnet à glisser dans la poche",
      "Un porte-clés qui lui ressemble",
      ["Un stylo qui écrit vraiment bien", WORK],
      ["Un baume à lèvres pour l’hiver", NOT_WORK],
      ["Une boule de bain effervescente", NOT_WORK],
      ["Un emporte-pièce de Noël et la recette qui va avec", NOT_WORK],
    ],
    // 10 €
    [
      "Un beau carnet et un stylo qui écrit bien",
      "Un thé ou un café d’un torréfacteur du coin",
      "Des chaussettes de Noël bien chaudes",
      "Une petite plante grasse dans son pot",
      "Un jeu de cartes d’ambiance, pour jouer à plusieurs",
      "Un mug et un sachet de chocolat chaud",
      "Un livre de poche que vous avez aimé, avec un mot",
      "Un coffret de trois petites confitures ou de trois miels",
      "Une bougie parfumée dans son verre",
      "Un cahier de mots fléchés ou de sudoku, avec un crayon",
      "Un casse-tête en bois",
      "Un sac en toile illustré",
      "Une jolie boîte en métal, à thé ou à biscuits",
      ["Un torchon ou un tablier au motif amusant", NOT_WORK],
      ["Un savon artisanal dans un beau papier", NOT_WORK],
      ["Un support de téléphone pour le bureau", WORK],
    ],
    // 15 €
    [
      "Un livre de poche choisi selon ses goûts, et un marque-page",
      "Une bougie parfumée dans un beau verre",
      "Un coffret de thés ou de tisanes",
      "Un jeu de société de poche",
      "Une gourde en inox",
      "Une plante d’intérieur facile à vivre, avec son cache-pot",
      "Un coffret de chocolats d’artisan",
      "Un puzzle de 500 pièces",
      "Un mug isotherme pour le trajet du matin",
      "Un kit pour faire pousser des herbes aromatiques",
      "Un agenda ou un calendrier illustré pour la nouvelle année",
      "Un jeu de dés dans sa boîte en métal",
      ["Un carnet de recettes à remplir", NOT_WORK],
      ["Des gants ou un bonnet tout doux", NOT_WORK],
      ["Une boîte à repas pour la pause déjeuner", WORK],
      ["Un sous-main ou un pot à crayons pour son bureau", WORK],
    ],
    // 20 €
    [
      "Un jeu de société d’ambiance",
      "Un plaid tout doux",
      "Un coffret de chocolats et de pâtes de fruits d’artisan",
      "Un beau livre illustré sur ce qui le passionne",
      "Deux places de cinéma",
      "Une théière ou une cafetière à piston",
      "Un puzzle de 1 000 pièces",
      "Une lampe de lecture à pince",
      "Un coffret pour l’apéritif : tartinades et biscuits salés",
      "Une plante dans un beau pot en céramique",
      "Un diffuseur de parfum d’intérieur à bâtonnets",
      "Deux jolies tasses ou deux verres",
      ["Une écharpe douce, d’une couleur sobre", NOT_WORK],
      ["Un livre de cuisine illustré", NOT_WORK],
      ["Un guide ou un carnet pour son prochain voyage", NOT_WORK],
      ["Un petit jeu de bureau : fléchettes aimantées, mini-panier", WORK],
    ],
    // 30 €
    [
      "Un grand jeu de société",
      "Une petite enceinte portable",
      "Un coffret gourmand de produits de sa région",
      "Une lampe de chevet ou de bureau",
      "Une sortie pour deux : cinéma, théâtre ou musée",
      "Une batterie externe pour le téléphone",
      "Un coffret de thés avec sa théière",
      "Une belle plante d’intérieur dans son cache-pot",
      "Trois mois d’abonnement à un magazine qu’il aime",
      "Un carnet relié et un stylo-plume",
      "Un bon parapluie, solide et compact",
      "Un coffret de jus, de sirops ou de bières d’artisan, selon ses goûts",
      ["Un plaid épais et une bougie", NOT_WORK],
      ["Un livre de cuisine et l’ustensile qui va avec", NOT_WORK],
      ["Un jeu de plein air : pétanque ou quilles finlandaises", NOT_WORK],
      ["Un beau sac en toile épaisse", NOT_WORK],
    ],
  ],
};

const en: GiftIdeasContent = {
  title: (amount) => `A gift idea for ${amount}?`,
  lede: "Pick the budget and who it is for, then spin: one idea comes out. Nothing to buy here, no brands.",
  budgetLabel: "Budget",
  kindLabel: "For",
  kinds: { any: "Anyone", colleague: "A coworker", friend: "A friend", family: "Family" },
  spin: "Spin for an idea",
  again: "Another idea",
  hub: ["IDEA", "", "Spin for a gift idea"],
  empty: "Spin the wheel: the idea is written here.",
  kicker: (amount, kind) => `Up to ${amount}${kind === "colleague" ? " · for a coworker" : kind === "friend" ? " · for a friend" : kind === "family" ? " · for family" : ""}`,
  copy: "Copy",
  copied: "Copied",
  note: "If the person wrote down wishes, those come first.",
  tiers: [
    // $10 · £5
    [
      "A bar of good chocolate and a handwritten note",
      "A festive mug with a sachet of hot chocolate",
      "Cosy Christmas socks",
      "A small succulent in a pot",
      "A pocket notebook and a pen that writes well",
      "A tin of loose-leaf tea",
      "A jar of local honey or jam",
      "A deck of playing cards",
      "A tree ornament picked to suit them",
      "Homemade cookies in a jar",
      "A book of crosswords or sudoku, with a pencil",
      "A small scented candle",
      "A packet of seeds to sow in spring",
      ["A lip balm and a hand cream for winter", NOT_WORK],
      ["A set of cookie cutters with a recipe card", NOT_WORK],
      ["A pack of bright sticky notes and a good pen", WORK],
    ],
    // $15 · £10
    [
      "A paperback you loved, with a note saying why",
      "A scented candle in a nice jar",
      "A box of assorted teas, or a bag of coffee from a local roaster",
      "A card game for a group",
      "A reusable water bottle",
      "A plant that is hard to kill",
      "A small box of artisan chocolates",
      "A wooden brain-teaser puzzle",
      "A tote bag with a print they would like",
      "A hot sauce or spice sampler",
      "A pretty tin for tea or biscuits",
      "A bookmark and a book of short stories",
      ["A pair of warm gloves or a beanie", NOT_WORK],
      ["A handmade soap in nice paper", NOT_WORK],
      ["A funny apron or tea towel", NOT_WORK],
      ["A phone stand for the desk", WORK],
    ],
    // $20 · £15
    [
      "A party game in a small box",
      "An insulated travel mug",
      "A soft throw blanket",
      "A 500-piece jigsaw puzzle",
      "A herb-growing kit for the windowsill",
      "A hardcover notebook and a good pen",
      "A gourmet popcorn or snack box",
      "A house plant with its pot",
      "A clip-on reading light",
      "An illustrated calendar or planner for the new year",
      "A reed diffuser",
      "Two movie tickets",
      ["A cookbook for a cuisine they like", NOT_WORK],
      ["A cosy scarf in a neutral colour", NOT_WORK],
      ["A lunch box for the office", WORK],
      ["A desk organiser or a pen pot", WORK],
    ],
    // $25 · £20
    [
      "A board game for game night",
      "A French press or a teapot",
      "A 1,000-piece jigsaw puzzle",
      "A box of chocolates and a candle",
      "A coffee-table book on something they love",
      "A fleece blanket",
      "A snack board set: crackers, spreads and olives",
      "A plant in a ceramic pot",
      "A set of two nice glasses or mugs",
      "A portable phone charger",
      "A book of walks or day trips near where they live",
      "A candle-making or soap-making kit",
      ["A travel guide or a journal for their next trip", NOT_WORK],
      ["A baking kit: a tin, a mix and a spatula", NOT_WORK],
      ["A small desk lamp", WORK],
      ["A laptop stand or a wireless mouse", WORK],
    ],
    // $50 · £30
    [
      "A portable speaker",
      "A big board game",
      "A gourmet gift basket",
      "A good bedside or desk lamp",
      "Tickets for two: a movie, a play or a museum",
      "A power bank for the phone",
      "A tea set: a teapot and three teas",
      "A large house plant in its pot",
      "A three-month subscription to a magazine they like",
      "A bound notebook and a fountain pen",
      "A sturdy, compact umbrella",
      "A craft soda, juice or beer selection, to their taste",
      ["A thick blanket and a candle", NOT_WORK],
      ["A cookbook and the tool that goes with it", NOT_WORK],
      ["An outdoor game: boules, ring toss or a flying disc", NOT_WORK],
      ["A sturdy canvas bag", NOT_WORK],
    ],
  ],
};

export const SANTA_GIFT_IDEAS: Partial<Record<SantaLang, GiftIdeasContent>> = { fr, en };

/** The ideas of a list that suit a kind of person (all of them for "any"), as plain words. */
export function ideasFor(list: GiftIdea[], kind: GiftFor): string[] {
  return list
    .filter((idea) => typeof idea === "string" || kind === "any" || idea[1].includes(kind))
    .map((idea) => (typeof idea === "string" ? idea : idea[0]));
}
