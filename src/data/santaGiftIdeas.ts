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

const es: GiftIdeasContent = {
  title: (amount) => `¿Una idea de regalo de ${amount}?`,
  lede: "Elige el presupuesto y la persona, y gira la ruleta: sale una idea. Aquí no hay nada que comprar ni marcas.",
  budgetLabel: "Presupuesto",
  kindLabel: "Para",
  kinds: { any: "Da igual", colleague: "Un compañero", friend: "Un amigo", family: "La familia" },
  spin: "Sacar una idea",
  again: "Otra idea",
  hub: ["IDEA", "", "Sacar una idea de regalo"],
  empty: "Gira la ruleta: la idea se escribe aquí.",
  kicker: (amount, kind) => `Hasta ${amount}${kind === "colleague" ? " · para un compañero" : kind === "friend" ? " · para un amigo" : kind === "family" ? " · para la familia" : ""}`,
  copy: "Copiar",
  copied: "Copiado",
  note: "Si la persona ha anotado deseos, esos van primero.",
  tiers: [
    // 5 €
    [
      "Unos bombones o una tableta de buen chocolate, con una nota escrita a mano",
      "Unos polvorones o mantecados de una pastelería del barrio",
      "Un tarro de miel o de mermelada de la zona",
      "Un adorno para el árbol elegido pensando en esa persona",
      "Un sobre de semillas para sembrar en primavera",
      "Una baraja de cartas",
      "Una velita con aroma",
      "Un marcapáginas y el título de un libro que te encantó",
      "Una libretita de bolsillo",
      "Un llavero con gracia",
      "Unas galletas navideñas caseras en un tarro",
      "Un té de Navidad a granel en una bolsita",
      ["Un boli que escriba de maravilla", WORK],
      ["Un bálsamo labial para el invierno", NOT_WORK],
      ["Una bomba de baño efervescente", NOT_WORK],
      ["Un cortador de galletas navideño con su receta", NOT_WORK],
    ],
    // 10 €
    [
      "Una libreta bonita y un boli que escriba bien",
      "Un café o un té de un tostadero de la zona",
      "Unos calcetines navideños bien calentitos",
      "Una suculenta pequeña en su maceta",
      "Una baraja para jugar en grupo",
      "Una taza y un sobre de chocolate a la taza",
      "Un libro de bolsillo que te gustó, con una nota",
      "Tres tarritos de mermelada o de miel",
      "Una vela aromática en su vaso",
      "Un cuaderno de pasatiempos o de sudokus, con su lápiz",
      "Un rompecabezas de madera",
      "Una bolsa de tela con un dibujo con gracia",
      "Una lata bonita para el té o las galletas",
      ["Un paño de cocina o un delantal con un estampado divertido", NOT_WORK],
      ["Un jabón artesano envuelto en papel bonito", NOT_WORK],
      ["Un soporte para el móvil para la mesa de la oficina", WORK],
    ],
    // 15 €
    [
      "Un libro de bolsillo elegido según sus gustos y un marcapáginas",
      "Una vela aromática en un vaso bonito",
      "Un estuche de tés o de infusiones",
      "Un juego de mesa de bolsillo",
      "Una botella reutilizable de acero",
      "Una planta de interior fácil de cuidar, con su cubremacetas",
      "Una caja de bombones artesanos",
      "Un puzle de 500 piezas",
      "Una taza térmica para el camino al trabajo",
      "Un kit para cultivar hierbas aromáticas",
      "Una agenda o un calendario ilustrado para el año nuevo",
      "Unos dados en su cajita de metal",
      ["Un cuaderno de recetas para rellenar", NOT_WORK],
      ["Unos guantes o un gorro suavitos", NOT_WORK],
      ["Una fiambrera para la comida de la oficina", WORK],
      ["Un organizador o un lapicero para su mesa", WORK],
    ],
    // 20 €
    [
      "Un juego de mesa para reírse en grupo",
      "Una manta suave para el sofá",
      "Una caja de turrones y mazapanes de un obrador artesano",
      "Un libro ilustrado sobre lo que le apasiona",
      "Dos entradas de cine",
      "Una tetera o una cafetera de émbolo",
      "Un puzle de 1000 piezas",
      "Una lámpara de lectura con pinza",
      "Una cesta de aperitivo: untables y picos",
      "Una planta en una maceta de cerámica bonita",
      "Un ambientador de varillas",
      "Dos tazas o dos vasos bonitos",
      ["Una bufanda suave de un color sobrio", NOT_WORK],
      ["Un libro de cocina ilustrado", NOT_WORK],
      ["Una guía o una libreta para su próximo viaje", NOT_WORK],
      ["Un juguete de oficina: dardos magnéticos o minicanasta", WORK],
    ],
    // 30 €
    [
      "Un juego de mesa de los grandes",
      "Un altavoz portátil pequeño",
      "Una cesta con productos típicos de la zona",
      "Una lámpara de mesilla o de escritorio",
      "Una salida para dos: cine, teatro o museo",
      "Una batería externa para el móvil",
      "Un estuche de tés con su tetera",
      "Una planta de interior bonita con su cubremacetas",
      "Tres meses de suscripción a una revista que le guste",
      "Una libreta encuadernada y una pluma",
      "Un paraguas bueno, resistente y plegable",
      "Una entrada para un taller de cerámica o de cocina",
      ["Una manta gruesa y una vela", NOT_WORK],
      ["Un libro de cocina y el utensilio que le acompaña", NOT_WORK],
      ["Un juego para el aire libre: petanca o palas de playa", NOT_WORK],
      ["Una bolsa de tela resistente", NOT_WORK],
    ],
  ],
};

const de: GiftIdeasContent = {
  title: (amount) => `Eine Geschenkidee für ${amount}?`,
  lede: "Wähle Budget und Person, dann dreh das Rad: Eine Idee kommt heraus. Hier gibt es nichts zu kaufen und keine Marken.",
  budgetLabel: "Budget",
  kindLabel: "Für",
  kinds: { any: "Egal", colleague: "Kollegen", friend: "Freunde", family: "Die Familie" },
  spin: "Idee ziehen",
  again: "Noch eine Idee",
  hub: ["IDEE", "", "Eine Geschenkidee ziehen"],
  empty: "Dreh das Rad: Die Idee erscheint hier.",
  kicker: (amount, kind) => `Bis ${amount}${kind === "colleague" ? " · für Kollegen" : kind === "friend" ? " · für Freunde" : kind === "family" ? " · für die Familie" : ""}`,
  copy: "Kopieren",
  copied: "Kopiert",
  note: "Hat die Person Wünsche notiert, gehen die vor.",
  tiers: [
    // 5 €
    [
      "Eine Tafel gute Schokolade mit handgeschriebener Karte",
      "Lebkuchen in einer hübschen Tüte",
      "Ein Glas Honig oder Marmelade aus der Region",
      "Selbstgebackene Plätzchen im Glas",
      "Ein Weihnachtstee, lose, im Säckchen",
      "Ein Christbaumanhänger, der zur Person passt",
      "Ein Samentütchen zum Aussäen im Frühling",
      "Ein Kartenspiel für die Pause",
      "Eine kleine Duftkerze",
      "Ein Lesezeichen und der Titel eines Buchs, das dir gefallen hat",
      "Ein Mini-Notizbuch für die Jackentasche",
      "Ein Schlüsselanhänger, der zur Person passt",
      ["Ein Kugelschreiber, der richtig gut schreibt", WORK],
      ["Ein Lippenpflegestift für den Winter", NOT_WORK],
      ["Eine Badekugel", NOT_WORK],
      ["Eine Ausstechform mit Rezept", NOT_WORK],
    ],
    // 10 €
    [
      "Ein schönes Notizbuch und ein Stift, der gut schreibt",
      "Tee oder Kaffee aus einer Rösterei in der Nähe",
      "Kuschelsocken mit Weihnachtsmotiv",
      "Eine kleine Sukkulente im Topf",
      "Ein Kartenspiel für mehrere",
      "Eine Tasse und ein Päckchen Trinkschokolade",
      "Ein Taschenbuch, das dir gefallen hat, mit ein paar Zeilen dazu",
      "Drei kleine Marmeladen oder Honigsorten",
      "Eine Duftkerze im Glas",
      "Ein Rätselheft oder Sudokuheft mit Bleistift",
      "Ein Knobelspiel aus Holz",
      "Ein Stoffbeutel mit lustigem Aufdruck",
      "Eine schöne Blechdose für Tee oder Plätzchen",
      ["Ein Geschirrtuch oder eine Schürze mit lustigem Muster", NOT_WORK],
      ["Eine handgemachte Seife in schönem Papier", NOT_WORK],
      ["Ein Handyständer für den Schreibtisch", WORK],
    ],
    // 15 €
    [
      "Ein Taschenbuch nach seinem Geschmack und ein Lesezeichen",
      "Eine Duftkerze in einem schönen Glas",
      "Eine Box mit Tees oder Kräutertees",
      "Ein kleines Spiel im Taschenformat",
      "Eine Trinkflasche aus Edelstahl",
      "Eine pflegeleichte Zimmerpflanze mit Übertopf",
      "Eine Schachtel handgemachte Pralinen",
      "Ein Puzzle mit 500 Teilen",
      "Ein Thermobecher für den Weg zur Arbeit",
      "Ein Set zum Anbauen von Kräutern auf der Fensterbank",
      "Ein Wandkalender oder Terminplaner für das neue Jahr",
      "Ein Würfelspiel in der Metalldose",
      ["Ein Rezeptbuch zum Selbstausfüllen", NOT_WORK],
      ["Weiche Handschuhe oder eine Mütze", NOT_WORK],
      ["Eine Brotdose für die Mittagspause", WORK],
      ["Eine Schreibtischunterlage oder ein Stiftehalter", WORK],
    ],
    // 20 €
    [
      "Ein Partyspiel für den Spieleabend",
      "Eine weiche Kuscheldecke",
      "Eine Schachtel feine Lebkuchen und Schokolade vom Konditor",
      "Ein schöner Bildband zu einem Thema, das die Person begeistert",
      "Zwei Kinokarten",
      "Eine Teekanne oder eine Stempelkanne",
      "Ein Puzzle mit 1000 Teilen",
      "Eine Leselampe zum Anklemmen",
      "Ein Snackset für den Abend: Aufstriche und Salzgebäck",
      "Eine Pflanze im schönen Keramiktopf",
      "Ein Raumduft mit Stäbchen",
      "Zwei schöne Tassen oder Gläser",
      ["Ein weicher Schal in einer dezenten Farbe", NOT_WORK],
      ["Ein illustriertes Kochbuch", NOT_WORK],
      ["Ein Reiseführer oder ein Notizbuch für die nächste Reise", NOT_WORK],
      ["Ein kleines Büro-Spiel: Magnetdartscheibe oder Mini-Basketballkorb", WORK],
    ],
    // 30 €
    [
      "Ein großes Brettspiel",
      "Ein kleiner tragbarer Lautsprecher",
      "Ein Genusskorb mit Spezialitäten aus der Region",
      "Eine Nachttisch- oder Schreibtischlampe",
      "Ein Ausflug zu zweit: Kino, Theater oder Museum",
      "Eine Powerbank fürs Handy",
      "Ein Teeset mit Kanne",
      "Eine schöne Zimmerpflanze mit Übertopf",
      "Ein Drei-Monats-Abo für eine Zeitschrift, die die Person mag",
      "Ein gebundenes Notizbuch und ein Füller",
      "Ein stabiler, kompakter Regenschirm",
      "Ein Set mit Säften und Limonaden aus kleiner Manufaktur",
      ["Eine dicke Wolldecke und eine Kerze", NOT_WORK],
      ["Ein Kochbuch mit dem passenden Küchenhelfer", NOT_WORK],
      ["Ein Spiel für draußen: Boule oder Wikingerschach", NOT_WORK],
      ["Ein stabiler Stoffbeutel", NOT_WORK],
    ],
  ],
};

const it: GiftIdeasContent = {
  title: (amount) => `Un’idea regalo da ${amount}?`,
  lede: "Scegli il budget e la persona, poi gira la ruota: esce un’idea. Qui non c’è niente da comprare e nessuna marca.",
  budgetLabel: "Budget",
  kindLabel: "Per",
  kinds: { any: "Indifferente", colleague: "Un collega", friend: "Un amico", family: "La famiglia" },
  spin: "Estrai un’idea",
  again: "Un’altra idea",
  hub: ["IDEA", "", "Estrai un’idea regalo"],
  empty: "Gira la ruota: l’idea si scrive qui.",
  kicker: (amount, kind) => `Fino a ${amount}${kind === "colleague" ? " · per un collega" : kind === "friend" ? " · per un amico" : kind === "family" ? " · per la famiglia" : ""}`,
  copy: "Copia",
  copied: "Copiato",
  note: "Se la persona ha annotato dei desideri, quelli vengono prima.",
  tiers: [
    // 5 €
    [
      "Dei cioccolatini di Natale in un sacchettino",
      "Un barattolo di miele o di marmellata di un produttore locale",
      "Una tavoletta di cioccolato artigianale, con un biglietto scritto a mano",
      "Dei biscotti di Natale fatti in casa, in un vasetto",
      "Un tè natalizio sfuso in una bustina",
      "Una decorazione per l’albero scelta pensando a quella persona",
      "Una bustina di semi da piantare in primavera",
      "Un mazzo di carte",
      "Una piccola candela profumata",
      "Un segnalibro e il titolo di un libro che ti è piaciuto",
      "Un taccuino da tasca",
      "Un portachiavi simpatico",
      ["Una penna che scrive davvero bene", WORK],
      ["Un burrocacao per l’inverno", NOT_WORK],
      ["Una bomba da bagno effervescente", NOT_WORK],
      ["Uno stampino per biscotti di Natale con la ricetta", NOT_WORK],
    ],
    // 10 €
    [
      "Un bel quaderno e una penna che scrive bene",
      "Un caffè o un tè di una torrefazione vicino a casa",
      "Dei calzini natalizi belli caldi",
      "Una piccola pianta grassa nel suo vaso",
      "Un gioco di carte per giocare in tanti",
      "Una tazza e una bustina di cioccolata calda",
      "Un tascabile che ti è piaciuto, con due righe",
      "Tre piccoli vasetti di marmellata o di miele",
      "Una candela profumata nel suo bicchiere",
      "Un libretto di enigmistica o di sudoku, con la matita",
      "Un rompicapo di legno",
      "Una borsa di tela con un disegno simpatico",
      "Una bella scatola di latta per il tè o i biscotti",
      ["Uno strofinaccio o un grembiule con una fantasia divertente", NOT_WORK],
      ["Un sapone artigianale in una bella carta", NOT_WORK],
      ["Un supporto per il telefono da scrivania", WORK],
    ],
    // 15 €
    [
      "Un tascabile scelto in base ai suoi gusti e un segnalibro",
      "Una candela profumata in un bel bicchiere",
      "Un cofanetto di tè o di tisane",
      "Un gioco da tavolo tascabile",
      "Una borraccia in acciaio",
      "Una pianta da interno facile, con il suo coprivaso",
      "Una scatola di cioccolatini artigianali",
      "Un puzzle da 500 pezzi",
      "Una tazza termica per il tragitto del mattino",
      "Un kit per coltivare le erbe aromatiche",
      "Un’agenda o un calendario illustrato per il nuovo anno",
      "Dei dadi in una scatolina di metallo",
      ["Un quaderno di ricette da compilare", NOT_WORK],
      ["Dei guanti o un cappellino morbidi", NOT_WORK],
      ["Un contenitore per il pranzo in ufficio", WORK],
      ["Un sottomano o un portapenne per la scrivania", WORK],
    ],
    // 20 €
    [
      "Un gioco da tavolo per ridere in compagnia",
      "Un plaid morbido",
      "Una scatola di torroncini e dolcetti di un pasticcere artigiano",
      "Un bel libro illustrato su una sua passione",
      "Due biglietti del cinema",
      "Una teiera o una caffettiera a pistone",
      "Un puzzle da 1000 pezzi",
      "Una lampada da lettura con clip",
      "Un cestino per l’aperitivo: creme da spalmare e grissini",
      "Una pianta in un bel vaso di ceramica",
      "Un diffusore di profumo per ambienti con i bastoncini",
      "Due belle tazze o due bei bicchieri",
      ["Una sciarpa morbida di un colore sobrio", NOT_WORK],
      ["Un libro di cucina illustrato", NOT_WORK],
      ["Una guida o un taccuino per il prossimo viaggio", NOT_WORK],
      ["Un piccolo gioco da ufficio: freccette magnetiche o mini canestro", WORK],
    ],
    // 30 €
    [
      "Un gioco da tavolo grande",
      "Un piccolo altoparlante portatile",
      "Un cesto di prodotti tipici della sua zona",
      "Una lampada da comodino o da scrivania",
      "Un’uscita per due: cinema, teatro o museo",
      "Un power bank per il telefono",
      "Un set di tè con la sua teiera",
      "Una bella pianta da appartamento nel suo coprivaso",
      "Tre mesi di abbonamento a una rivista di suo gusto",
      "Un quaderno rilegato e una stilografica",
      "Un ombrello robusto e compatto",
      "Un corso di un pomeriggio: ceramica, cucina o degustazione",
      ["Una coperta pesante e una candela", NOT_WORK],
      ["Un libro di cucina e l’utensile giusto", NOT_WORK],
      ["Un gioco all’aperto: bocce o racchettoni", NOT_WORK],
      ["Una borsa di tela robusta", NOT_WORK],
    ],
  ],
};

export const SANTA_GIFT_IDEAS: Partial<Record<SantaLang, GiftIdeasContent>> = { fr, en, es, de, it };

/** The ideas of a list that suit a kind of person (all of them for "any"), as plain words. */
export function ideasFor(list: GiftIdea[], kind: GiftFor): string[] {
  return list
    .filter((idea) => typeof idea === "string" || kind === "any" || idea[1].includes(kind))
    .map((idea) => (typeof idea === "string" ? idea : idea[0]));
}
