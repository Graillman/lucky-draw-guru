// Words of the percentage wheel (components/WeightedPickerProIsland.tsx), in
// the six languages that have the page. Each language keeps the register of
// its page (French "vous", Spanish "tú", German "du", Brazilian "você",
// Italian "tu") and its own word for a slice of the wheel (part, slice,
// porción, fatia, Feld, spicchio): the word the page's text uses.
// `n`, `t` and `d` given to the functions are numbers already written the way
// the language writes them.

export type WLang = "en" | "fr" | "es" | "pt" | "de" | "it";

/** An example list: [name, chance in percent] per slice, and a quantity when the example has limited quantities
 *  (none on a line: that slice never runs out); the chances add up to 100. */
export type ExampleList = readonly (readonly [string, number, number?])[];

export interface WeightedWords {
  locale: string;
  /** The percent sign with the space the language puts before it. */
  pct: string;

  // ── Under the wheel ──
  /** The switch: what is ON (NN/g: the label of a switch says the state it turns on). */
  oddsLabel: string;
  /** Beside the switch while it is off and the chances differ: a weighted wheel is never passed off as an even one. */
  capWeighted: string;
  /** Beside the switch while it is off and every slice has the same chance. */
  capEqual: string;
  /** Said once at the switch, after the first chance typed while the odds are hidden. */
  hintPct: string;
  hintClose: string;
  viewsAria: string;
  tabWheel: string;
  tabPie: string;
  tabSim: string;
  pieAria: string;
  pieNote: string;
  simTitle: string;
  simText: (n: string) => string;
  simRun: (n: string) => string;
  simRunning: string;
  simHead: (n: string) => string;
  simObserved: string;
  simExpected: string;
  simOk: string;
  simWarn: string;
  chi: string;
  df: string;
  pval: string;

  // ── The panel ──
  listTitle: string;
  count: (n: number) => string;
  ioLabel: string;
  ioAria: string;
  ioImport: string;
  ioExport: string;
  ioPaste: string;
  ioPasteHint: string;
  ioFile: string;
  ioFileHint: string;
  ioCsv: string;
  ioCsvHint: string;
  namePh: string;
  nameAria: (i: number) => string;
  pctAria: (name: string) => string;
  removeAria: (name: string) => string;
  /** Name given to a new slice. */
  entry: (i: number) => string;
  add: string;
  /** The same button in a narrow panel (the list is right above it). */
  addShort: string;
  addMax: (n: number) => string;
  /** Under the column of numbers: the word before their sum. */
  totalLabel: string;
  /** The percentages do not add up to 100 (`d` is the gap, written with its percent sign). */
  missing: (d: string) => string;
  extra: (d: string) => string;
  totalNote: string;
  adjust: string;
  examples: string;
  exPrizes: string;
  exNames: string;
  exYesNo: string;
  /** The Christmas example, offered in season only (isSantaSeason). */
  exXmas: string;
  winnersLabel: string;
  fewer: string;
  more: string;
  winnersNote: string;
  moreOptions: string;

  // ── Limited quantities (the switch is in "More options") ──
  /** The switch: what is ON. */
  stockLabel: string;
  /** One line under it: what it does. */
  stockHelp: string;
  /** Over the column of quantities, in the list (the word of the switch, short). */
  qtyHead: string;
  /** The quantity field of a slice, read aloud. */
  qtyAria: (name: string) => string;
  /** Read with every quantity field: what an empty one means. */
  qtyBlank: string;
  /** On a slice with none left (it has left the wheel, it stays in the list). */
  soldOut: string;
  /** The stock left in all, in the total line, read aloud (`n`: null when nothing is limited). */
  stockLeftSr: (n: number | null) => string;
  /** Under the total once a slice has none left. */
  recomputed: string;
  /** When nothing is left to draw: on the wheel, and under the total. */
  allGone: string;
  /** Fills every stock again with the numbers last typed. */
  refill: string;
  refilled: string;
  /** On the winner's ticket: what is left of that prize (`n` ≥ 1), and when it was the last one. */
  leftN: (n: number) => string;
  lastOne: string;
  /** Under "Winners to draw" while quantities are limited: a draw is like that many spins. */
  winnersNoteStock: string;
  /** The two columns the CSV of the list gets while quantities are limited: the quantity typed, what is left. */
  csvQty: readonly [string, string];

  presetsTitle: string;
  pEqual: string;
  pDouble: string;
  pPodium: string;
  pStairs: string;
  /** The list's tools: small buttons under the list, each with its word. */
  toolsAria: string;
  shuffle: string;
  sort: string;
  sortAria: string;
  clear: string;
  cleared: string;
  replaced: string;
  changed: string;
  reordered: string;
  removed: string;
  imported: (n: number) => string;
  importedNone: string;
  undo: string;

  // ── The board, left of the wheel on a computer ──
  /** Before the first spin: its title, then three steps written for this tool (the slices and their chances, the spin, the winner). */
  howTitle: string;
  steps: readonly [string, string, string];
  /** From the first spin on: its title, and the number of draws read aloud beside it. */
  resultsTitle: string;
  resultsCount: (n: number) => string;
  /** The results' place before the first spin: where the winner will show up. */
  resultsEmpty: string;
  /** The word that empties the results (the word the home wheel uses for its own), and what the note says once done. */
  resultsClear: string;
  resultsCleared: string;
  /** The results as a file: number of the draw, when, who won, the chance that slice had (written only while the odds are shown). */
  resultsHead: readonly [string, string, string, string];
  resultsFile: string;

  /** At the end of the panel: where the draw is made (the trust line), and the link to the section of the page where the
   *  visitor checks it (its words are that section's title, shortened: "How it works" is the board's title). */
  trust: string;
  trustLink: string;
  /** Under the winner's name while the odds are shown: the chance that slice had (`p` ends with the percent sign). */
  chanceNote: (p: string) => string;
  /** Title of a video filmed while the chances differ and are not drawn on the wheel: the film says so too. */
  videoCaption: string;

  // ── The window where a list is pasted ──
  pasteTitle: string;
  pasteHelp: string;
  pasteFormats: readonly string[];
  pasteSample: string;
  pasteArea: string;
  cancel: string;
  pasteReplace: (n: number) => string;

  /** At the end of the list on a phone: the wheel is above. */
  spinFromList: string;
  csvHead: readonly [string, string, string, string, string];
  yes: string;
  no: string;
  csvFile: string;

  /** The one-tap examples; `names` is also what the page opens with (TOP_NAMES, the same in every language).
   *  `prizes` carries limited quantities (1, 5, 20, and no limit on "spin again"): one tap shows the feature. */
  prizes: ExampleList;
  names: ExampleList;
  yesNo: ExampleList;
  /** A Christmas raffle: one big present, sweets of the country, a dare, a second try. */
  xmas: ExampleList;
}

const NN = " "; // narrow no-break space: before "%" and ":" where the language asks for one

/**
 * What the percentage wheel opens with, in every language: the first names
 * most given to babies in France and in the United States in 2025, a girl and
 * a boy for each country, with four different chances so that the idea of the
 * tool shows at once.
 *  - France, Insee: "Louise et Gabriel, prénoms les plus donnés en 2025"
 *    (Insee Première n° 2127, « 80 ans de prénoms : de plus en plus de
 *    diversité », 2026; Louise 3 070 births).
 *  - United States, Social Security Administration, press release of
 *    8 May 2026: "Olivia and Liam Top America's Most Popular Baby Names for the
 *    Seventh Straight Year" (births of 2025).
 * Until 15 December 2026 the wheel opened with the names most given over the
 * generations (Marie, Jean, Mary, James); Marie and Mary read as one name
 * written twice, so the page took this year's names instead. A list saved with
 * those four untouched is treated as an old example (OLD_EXAMPLES).
 */
export const TOP_NAMES: ExampleList = [["Louise", 40], ["Gabriel", 30], ["Olivia", 20], ["Liam", 10]];

export const WEIGHTED_WORDS: Record<WLang, WeightedWords> = {
  en: {
    locale: "en-US", pct: "%",
    oddsLabel: "Show the odds",
    capWeighted: "Weighted wheel: odds hidden", capEqual: "Equal odds",
    hintPct: "Your percentages already count. Turn on “Show the odds” to see them on the wheel.",
    hintClose: "Close",
    viewsAria: "View", tabWheel: "Wheel", tabPie: "Pie chart", tabSim: "Simulator",
    pieAria: "Pie chart of the odds", pieNote: "The size of each slice is its chance of coming up.",
    simTitle: "Check the randomness",
    simText: (n) => `The simulator makes ${n} draws with your settings and compares, slice by slice, what comes up with what is expected.`,
    simRun: (n) => `Run ${n} draws`, simRunning: "Running…",
    simHead: (n) => `Result of ${n} draws`,
    simObserved: "drawn", simExpected: "expected",
    simOk: "As expected: every slice comes up as often as it should.",
    simWarn: "Unusual gap. Run it again to confirm: pure chance does this one time in twenty.",
    chi: "chi-squared", df: "df", pval: "p-value",

    listTitle: "Slices", count: (n) => (n === 1 ? "1 slice" : `${n} slices`),
    ioLabel: "Import / export", ioAria: "Import or export the list",
    ioImport: "Import", ioExport: "Export",
    ioPaste: "Paste a list", ioPasteHint: "From Excel, Google Sheets or any text",
    ioFile: "Choose a file", ioFileHint: "CSV, TXT or Excel",
    ioCsv: "Download as CSV", ioCsvHint: "The slices, their odds and the last draw",
    namePh: "Slice name", nameAria: (i) => `Name of slice ${i}`,
    pctAria: (name) => `Percentage for ${name}`,
    removeAria: (name) => `Remove ${name}`, entry: (i) => `Slice ${i}`,
    add: "Add a slice", addShort: "Add", addMax: (n) => `${n} slices at most`,
    totalLabel: "Total", missing: (d) => `${d} missing.`, extra: (d) => `${d} too much.`,
    totalNote: "The wheel keeps the proportions.",
    adjust: "Adjust to 100%",
    examples: "Examples", exPrizes: "Prizes", exNames: "First names", exYesNo: "Yes / No", exXmas: "Christmas",
    winnersLabel: "Winners to draw", fewer: "One winner fewer", more: "One more winner",
    winnersNote: "Nobody wins twice in the same draw.",
    moreOptions: "More options",
    stockLabel: "Limited quantities",
    stockHelp: "Each win takes one. At zero, the slice leaves the wheel.",
    qtyHead: "Quantity", qtyAria: (name) => `Quantity for ${name}`, qtyBlank: "Leave it empty for no limit.",
    soldOut: "None left",
    stockLeftSr: (n) => (n === null ? "no limit" : `${n} left`),
    recomputed: "The odds of the remaining slices are recalculated.",
    allGone: "All the prizes are gone",
    refill: "Reset quantities", refilled: "Quantities reset.",
    leftN: (n) => `${n} left`, lastOne: "The last one!",
    winnersNoteStock: "A slice can come up more than once, as long as some are left.",
    csvQty: ["Quantity", "Left"],
    presetsTitle: "Spread the chances",
    pEqual: "Same for all", pDouble: "Double each line", pPodium: "Gold, silver, bronze", pStairs: "Stairs",
    toolsAria: "List tools",
    shuffle: "Shuffle", sort: "Sort", sortAria: "Sort from the biggest chance to the smallest", clear: "Clear",
    cleared: "List cleared.", replaced: "List replaced.", changed: "Chances changed.", reordered: "Order changed.", removed: "Slice removed.",
    imported: (n) => (n === 1 ? "1 slice imported." : `${n} slices imported.`), importedNone: "No slice found in this file.",
    undo: "Undo",

    howTitle: "How it works",
    steps: ["Name the slices and give each one its chance.", "Spin the wheel.", "The winner shows up here."],
    resultsTitle: "Results", resultsCount: (n) => (n === 1 ? "1 draw" : `${n} draws`), resultsEmpty: "No draws yet",
    resultsClear: "Clear", resultsCleared: "Results cleared.",
    resultsHead: ["No.", "Timestamp", "Winner", "Chance (%)"], resultsFile: "percentage-wheel-results",

    trust: "Cryptographic draw, made in your browser.",
    trustLink: "Verify it yourself",
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Unequal odds, not shown on the wheel",

    pasteTitle: "Paste a list",
    pasteHelp: "One slice per line, its percentage after the name.",
    pasteFormats: ["Jackpot 5%", "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40%\nGabriel 30%\nOlivia 20%\nLiam 10%`,
    pasteArea: "List to paste", cancel: "Cancel",
    pasteReplace: (n) => (n > 1 ? `Replace with these ${n} slices` : "Replace the list"),

    spinFromList: "Spin the wheel",
    csvHead: ["Timestamp", "Slice", "Value typed", "Chance (%)", "Winner"], yes: "Yes", no: "No", csvFile: "percentage-wheel",

    prizes: [["Jackpot", 5, 1], ["Big prize", 15, 5], ["Small prize", 30, 20], ["Spin again", 50]],

    xmas: [["Big present", 5], ["Chocolates", 25], ["Candy cane", 30], ["A dare", 15], ["Spin again", 25]],
    names: TOP_NAMES,
    yesNo: [["Yes", 45], ["No", 45], ["Maybe", 10]],
  },

  fr: {
    locale: "fr-FR", pct: `${NN}%`,
    oddsLabel: "Afficher les chances",
    capWeighted: `Roue pondérée${NN}: chances masquées`, capEqual: "Chances égales",
    hintPct: "Vos pourcentages comptent déjà. Activez « Afficher les chances » pour les voir sur la roue.",
    hintClose: "Fermer",
    viewsAria: "Vue", tabWheel: "Roue", tabPie: "Camembert", tabSim: "Simulateur",
    pieAria: "Camembert des chances", pieNote: "La taille de chaque part est sa chance de sortir.",
    simTitle: "Vérifier le hasard",
    simText: (n) => `Le simulateur refait ${n} tirages avec vos réglages et compare, part par part, ce qui sort avec ce qui est attendu.`,
    simRun: (n) => `Lancer ${n} tirages`, simRunning: "Calcul…",
    simHead: (n) => `Résultat de ${n} tirages`,
    simObserved: "obtenu", simExpected: "attendu",
    simOk: `Conforme${NN}: chaque part sort aussi souvent que prévu.`,
    simWarn: `Écart inhabituel. Relancez pour confirmer${NN}: par simple hasard, cela arrive une fois sur vingt.`,
    chi: "khi-deux", df: "ddl", pval: "valeur p",

    listTitle: "Parts", count: (n) => (n > 1 ? `${n} parts` : `${n} part`),
    ioLabel: "Import / export", ioAria: "Importer ou exporter la liste",
    ioImport: "Importer", ioExport: "Exporter",
    ioPaste: "Coller une liste", ioPasteHint: "Depuis Excel, Google Sheets ou un texte",
    ioFile: "Choisir un fichier", ioFileHint: "CSV, TXT ou Excel",
    ioCsv: "Télécharger en CSV", ioCsvHint: "Les parts, leurs chances et le dernier tirage",
    namePh: "Nom de la part", nameAria: (i) => `Nom de la part ${i}`,
    pctAria: (name) => `Pourcentage de ${name}`,
    removeAria: (name) => `Supprimer ${name}`, entry: (i) => `Part ${i}`,
    add: "Ajouter une part", addShort: "Ajouter", addMax: (n) => `${n} parts au maximum`,
    totalLabel: "Total", missing: (d) => `Il manque ${d}.`, extra: (d) => `Il y a ${d} de trop.`,
    totalNote: "La roue garde les proportions.",
    adjust: `Ajuster à 100${NN}%`,
    examples: "Exemples", exPrizes: "Lots", exNames: "Prénoms", exYesNo: "Oui / Non", exXmas: "Noël",
    winnersLabel: "Gagnants à tirer", fewer: "Un gagnant de moins", more: "Un gagnant de plus",
    winnersNote: "Personne ne gagne deux fois dans le même tirage.",
    moreOptions: "Plus d’options",
    stockLabel: "Quantités limitées",
    stockHelp: "Chaque gain en retire un. À zéro, la part quitte la roue.",
    qtyHead: "Quantité", qtyAria: (name) => `Quantité de ${name}`, qtyBlank: "Laissez vide pour ne pas limiter.",
    soldOut: "Épuisé",
    stockLeftSr: (n) => (n === null ? "sans limite" : `${n} en stock`),
    recomputed: "Les chances des parts restantes sont recalculées.",
    allGone: "Tous les lots sont partis",
    refill: "Remettre les quantités", refilled: "Quantités remises.",
    leftN: (n) => `Il en reste ${n}`, lastOne: `Dernier exemplaire${NN}!`,
    winnersNoteStock: "Une même part peut sortir plusieurs fois, tant qu’il en reste.",
    csvQty: ["Quantité", "Restant"],
    presetsTitle: "Répartir les chances",
    pEqual: "Mêmes chances", pDouble: "Le double à chaque ligne", pPodium: "Or, argent, bronze", pStairs: "En escalier",
    toolsAria: "Outils de la liste",
    shuffle: "Mélanger", sort: "Trier", sortAria: "Trier de la plus grande chance à la plus petite", clear: "Vider",
    cleared: "Liste vidée.", replaced: "Liste remplacée.", changed: "Chances modifiées.", reordered: "Ordre modifié.", removed: "Part supprimée.",
    imported: (n) => (n > 1 ? `${n} parts importées.` : "1 part importée."), importedNone: "Aucune part trouvée dans ce fichier.",
    undo: "Annuler",

    howTitle: "Comment ça marche",
    steps: ["Nommez les parts et donnez à chacune sa chance.", "Lancez la roue.", "Le gagnant s’affiche ici."],
    resultsTitle: "Résultats", resultsCount: (n) => (n > 1 ? `${n} tirages` : `${n} tirage`), resultsEmpty: "Aucun tirage pour l’instant",
    resultsClear: "Effacer", resultsCleared: "Résultats effacés.",
    resultsHead: ["N°", "Horodatage", "Gagnant", "Chance (%)"], resultsFile: "roue-pourcentage-resultats",

    trust: "Tirage cryptographique, fait dans votre navigateur.",
    trustLink: "Vérifiez-le vous-même",
    chanceNote: (p) => `Chance${NN}: ${p}`, videoCaption: "Chances inégales, non affichées sur la roue",

    pasteTitle: "Coller une liste",
    pasteHelp: "Une part par ligne, avec son pourcentage après le nom.",
    pasteFormats: [`Gros lot 5${NN}%`, "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40${NN}%\nGabriel 30${NN}%\nOlivia 20${NN}%\nLiam 10${NN}%`,
    pasteArea: "Liste à coller", cancel: "Annuler",
    pasteReplace: (n) => (n > 1 ? `Remplacer par ces ${n} parts` : "Remplacer la liste"),

    spinFromList: "Lancer la roue",
    csvHead: ["Horodatage", "Part", "Valeur saisie", "Chance (%)", "Gagnant"], yes: "Oui", no: "Non", csvFile: "roue-pourcentage",

    prizes: [["Gros lot", 5, 1], ["Lot moyen", 15, 5], ["Petit lot", 30, 20], ["Rejouez", 50]],

    xmas: [["Gros cadeau", 5], ["Chocolats", 25], ["Clémentine", 30], ["Un gage", 15], ["Rejouez", 25]],
    names: TOP_NAMES,
    yesNo: [["Oui", 45], ["Non", 45], ["Peut-être", 10]],
  },

  es: {
    locale: "es-ES", pct: `${NN}%`,
    oddsLabel: "Mostrar probabilidades",
    capWeighted: "Ruleta ponderada: probabilidades ocultas", capEqual: "Probabilidades iguales",
    hintPct: "Tus porcentajes ya cuentan. Activa «Mostrar probabilidades» para verlos en la ruleta.",
    hintClose: "Cerrar",
    viewsAria: "Vista", tabWheel: "Ruleta", tabPie: "Gráfico circular", tabSim: "Simulador",
    pieAria: "Gráfico circular de las probabilidades", pieNote: "El tamaño de cada porción es su probabilidad de salir.",
    simTitle: "Comprobar el azar",
    simText: (n) => `El simulador repite ${n} sorteos con tus ajustes y compara, porción por porción, lo que sale con lo esperado.`,
    simRun: (n) => `Lanzar ${n} sorteos`, simRunning: "Calculando…",
    simHead: (n) => `Resultado de ${n} sorteos`,
    simObserved: "obtenido", simExpected: "esperado",
    simOk: "Conforme: cada porción sale tantas veces como estaba previsto.",
    simWarn: "Diferencia poco habitual. Vuelve a lanzarlo para confirmar: por puro azar ocurre una vez de cada veinte.",
    chi: "chi cuadrado", df: "gl", pval: "valor p",

    listTitle: "Porciones", count: (n) => (n === 1 ? "1 porción" : `${n} porciones`),
    ioLabel: "Importar / exportar", ioAria: "Importar o exportar la lista",
    ioImport: "Importar", ioExport: "Exportar",
    ioPaste: "Pegar una lista", ioPasteHint: "Desde Excel, Google Sheets o un texto",
    ioFile: "Elegir un archivo", ioFileHint: "CSV, TXT o Excel",
    ioCsv: "Descargar en CSV", ioCsvHint: "Las porciones, sus probabilidades y el último sorteo",
    namePh: "Nombre de la porción", nameAria: (i) => `Nombre de la porción ${i}`,
    pctAria: (name) => `Porcentaje de ${name}`,
    removeAria: (name) => `Eliminar ${name}`, entry: (i) => `Porción ${i}`,
    add: "Añadir una porción", addShort: "Añadir", addMax: (n) => `${n} porciones como máximo`,
    totalLabel: "Total", missing: (d) => `Falta un ${d}.`, extra: (d) => `Sobra un ${d}.`,
    totalNote: "La ruleta mantiene las proporciones.",
    adjust: `Ajustar a 100${NN}%`,
    examples: "Ejemplos", exPrizes: "Premios", exNames: "Nombres", exYesNo: "Sí / No", exXmas: "Navidad",
    winnersLabel: "Ganadores a sortear", fewer: "Un ganador menos", more: "Un ganador más",
    winnersNote: "Nadie gana dos veces en el mismo sorteo.",
    moreOptions: "Más opciones",
    stockLabel: "Cantidades limitadas",
    stockHelp: "Cada vez que sale, se descuenta uno. Al llegar a cero, la porción desaparece de la ruleta.",
    qtyHead: "Cantidad", qtyAria: (name) => `Cantidad de ${name}`, qtyBlank: "Déjala vacía para que no tenga límite.",
    soldOut: "Agotado",
    stockLeftSr: (n) => (n === null ? "sin límite" : n === 1 ? "queda 1" : `quedan ${n}`),
    recomputed: "Las probabilidades de las porciones restantes se recalculan.",
    allGone: "Ya no quedan premios",
    refill: "Reponer las cantidades", refilled: "Cantidades repuestas.",
    leftN: (n) => (n === 1 ? "Queda 1" : `Quedan ${n}`), lastOne: "¡Última unidad!",
    winnersNoteStock: "Una misma porción puede salir varias veces mientras queden unidades.",
    csvQty: ["Cantidad", "Restantes"],
    presetsTitle: "Repartir las probabilidades",
    pEqual: "Iguales para todos", pDouble: "El doble en cada línea", pPodium: "Oro, plata, bronce", pStairs: "En escalera",
    toolsAria: "Herramientas de la lista",
    shuffle: "Mezclar", sort: "Ordenar", sortAria: "Ordenar de la mayor probabilidad a la menor", clear: "Vaciar",
    cleared: "Lista vaciada.", replaced: "Lista reemplazada.", changed: "Probabilidades cambiadas.", reordered: "Orden cambiado.", removed: "Porción eliminada.",
    imported: (n) => (n === 1 ? "1 porción importada." : `${n} porciones importadas.`), importedNone: "No se ha encontrado ninguna porción en este archivo.",
    undo: "Deshacer",

    howTitle: "Cómo funciona",
    steps: ["Pon nombre a las porciones y dale a cada una su probabilidad.", "Gira la ruleta.", "El ganador aparece aquí."],
    resultsTitle: "Resultados", resultsCount: (n) => (n === 1 ? "1 sorteo" : `${n} sorteos`), resultsEmpty: "Todavía no hay tiradas",
    resultsClear: "Borrar", resultsCleared: "Resultados borrados.",
    resultsHead: ["N.º", "Fecha y hora", "Ganador", "Probabilidad (%)"], resultsFile: "ruleta-porcentajes-resultados",

    trust: "Sorteo criptográfico, hecho en tu navegador.",
    trustLink: "Compruébalo tú mismo",
    chanceNote: (p) => `Probabilidad: ${p}`, videoCaption: "Probabilidades desiguales, no mostradas",

    pasteTitle: "Pegar una lista",
    pasteHelp: "Una porción por línea, con su porcentaje después del nombre.",
    pasteFormats: [`Gran premio 5${NN}%`, "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40${NN}%\nGabriel 30${NN}%\nOlivia 20${NN}%\nLiam 10${NN}%`,
    pasteArea: "Lista para pegar", cancel: "Cancelar",
    pasteReplace: (n) => (n > 1 ? `Reemplazar por estas ${n} porciones` : "Reemplazar la lista"),

    spinFromList: "Girar la ruleta",
    csvHead: ["Fecha y hora", "Porción", "Valor escrito", "Probabilidad (%)", "Ganador"], yes: "Sí", no: "No", csvFile: "ruleta-porcentajes",

    prizes: [["Gran premio", 5, 1], ["Premio medio", 15, 5], ["Premio menor", 30, 20], ["Otra tirada", 50]],

    xmas: [["Gran regalo", 5], ["Bombones", 25], ["Turrón", 30], ["Un reto", 15], ["Otra tirada", 25]],
    names: TOP_NAMES,
    yesNo: [["Sí", 45], ["No", 45], ["Quizás", 10]],
  },

  pt: {
    locale: "pt-BR", pct: "%",
    oddsLabel: "Mostrar as chances",
    capWeighted: "Roleta ponderada: chances ocultas", capEqual: "Chances iguais",
    hintPct: "Suas porcentagens já estão valendo. Ative “Mostrar as chances” para vê-las na roleta.",
    hintClose: "Fechar",
    viewsAria: "Visualização", tabWheel: "Roleta", tabPie: "Gráfico de pizza", tabSim: "Simulador",
    pieAria: "Gráfico de pizza das chances", pieNote: "O tamanho de cada fatia é a chance de ela sair.",
    simTitle: "Conferir o acaso",
    simText: (n) => `O simulador refaz ${n} sorteios com os seus ajustes e compara, fatia por fatia, o que saiu com o esperado.`,
    simRun: (n) => `Fazer ${n} sorteios`, simRunning: "Calculando…",
    simHead: (n) => `Resultado de ${n} sorteios`,
    simObserved: "saiu", simExpected: "esperado",
    simOk: "Tudo certo: cada fatia sai tantas vezes quanto o previsto.",
    simWarn: "Diferença incomum. Rode de novo para confirmar: por puro acaso, isso acontece uma vez em vinte.",
    chi: "qui-quadrado", df: "gl", pval: "valor-p",

    listTitle: "Fatias", count: (n) => (n === 1 ? "1 fatia" : `${n} fatias`),
    ioLabel: "Importar / exportar", ioAria: "Importar ou exportar a lista",
    ioImport: "Importar", ioExport: "Exportar",
    ioPaste: "Colar uma lista", ioPasteHint: "Do Excel, do Google Sheets ou de um texto",
    ioFile: "Escolher um arquivo", ioFileHint: "CSV, TXT ou Excel",
    ioCsv: "Baixar em CSV", ioCsvHint: "As fatias, as chances e o último sorteio",
    namePh: "Nome da fatia", nameAria: (i) => `Nome da fatia ${i}`,
    pctAria: (name) => `Porcentagem de ${name}`,
    removeAria: (name) => `Remover ${name}`, entry: (i) => `Fatia ${i}`,
    add: "Adicionar uma fatia", addShort: "Adicionar", addMax: (n) => `No máximo ${n} fatias`,
    totalLabel: "Total", missing: (d) => `Faltam ${d}.`, extra: (d) => `Sobram ${d}.`,
    totalNote: "A roleta mantém as proporções.",
    adjust: "Ajustar para 100%",
    examples: "Exemplos", exPrizes: "Prêmios", exNames: "Nomes", exYesNo: "Sim / Não", exXmas: "Natal",
    winnersLabel: "Ganhadores a sortear", fewer: "Um ganhador a menos", more: "Um ganhador a mais",
    winnersNote: "Ninguém ganha duas vezes no mesmo sorteio.",
    moreOptions: "Mais opções",
    stockLabel: "Quantidades limitadas",
    stockHelp: "Cada vez que a fatia sai, uma unidade é descontada. Ao chegar a zero, ela deixa a roleta.",
    qtyHead: "Quantidade", qtyAria: (name) => `Quantidade de ${name}`, qtyBlank: "Deixe em branco para não ter limite.",
    soldOut: "Esgotado",
    stockLeftSr: (n) => (n === null ? "sem limite" : n === 1 ? "resta 1" : `restam ${n}`),
    recomputed: "As chances das fatias restantes são recalculadas.",
    allGone: "Todos os prêmios já saíram",
    refill: "Repor as quantidades", refilled: "Quantidades repostas.",
    leftN: (n) => (n === 1 ? "Resta 1" : `Restam ${n}`), lastOne: "Última unidade!",
    winnersNoteStock: "A mesma fatia pode sair mais de uma vez enquanto houver unidades.",
    csvQty: ["Quantidade", "Restante"],
    presetsTitle: "Distribuir as chances",
    pEqual: "Iguais para todos", pDouble: "O dobro a cada linha", pPodium: "Ouro, prata, bronze", pStairs: "Em escada",
    toolsAria: "Ferramentas da lista",
    shuffle: "Misturar", sort: "Ordenar", sortAria: "Ordenar da maior chance para a menor", clear: "Limpar",
    cleared: "Lista limpa.", replaced: "Lista substituída.", changed: "Chances alteradas.", reordered: "Ordem alterada.", removed: "Fatia removida.",
    imported: (n) => (n === 1 ? "1 fatia importada." : `${n} fatias importadas.`), importedNone: "Nenhuma fatia encontrada neste arquivo.",
    undo: "Desfazer",

    howTitle: "Como funciona",
    steps: ["Dê um nome às fatias e defina a chance de cada uma.", "Gire a roleta.", "O ganhador aparece aqui."],
    resultsTitle: "Resultados", resultsCount: (n) => (n === 1 ? "1 sorteio" : `${n} sorteios`), resultsEmpty: "Nenhum sorteio ainda",
    resultsClear: "Limpar", resultsCleared: "Resultados apagados.",
    resultsHead: ["Nº", "Data e hora", "Ganhador", "Chance (%)"], resultsFile: "roleta-porcentagem-resultados",

    trust: "Sorteio criptográfico, feito no seu navegador.",
    trustLink: "Confira você mesmo",
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Chances diferentes, não mostradas na roleta",

    pasteTitle: "Colar uma lista",
    pasteHelp: "Uma fatia por linha, com a porcentagem depois do nome.",
    pasteFormats: ["1º prêmio 5%", "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40%\nGabriel 30%\nOlivia 20%\nLiam 10%`,
    pasteArea: "Lista para colar", cancel: "Cancelar",
    pasteReplace: (n) => (n > 1 ? `Substituir por estas ${n} fatias` : "Substituir a lista"),

    spinFromList: "Girar a roleta",
    csvHead: ["Data e hora", "Fatia", "Valor digitado", "Chance (%)", "Ganhador"], yes: "Sim", no: "Não", csvFile: "roleta-porcentagem",

    prizes: [["1º prêmio", 5, 1], ["2º prêmio", 15, 5], ["Brinde", 30, 20], ["Gire de novo", 50]],

    xmas: [["Presentão", 5], ["Bombons", 25], ["Panetone", 30], ["Um desafio", 15], ["Gire de novo", 25]],
    names: TOP_NAMES,
    yesNo: [["Sim", 45], ["Não", 45], ["Talvez", 10]],
  },

  de: {
    locale: "de-DE", pct: `${NN}%`,
    oddsLabel: "Chancen anzeigen",
    capWeighted: "Gewichtetes Rad: Chancen ausgeblendet", capEqual: "Gleiche Chancen",
    hintPct: "Deine Prozente zählen bereits. Schalte „Chancen anzeigen“ ein, um sie auf dem Rad zu sehen.",
    hintClose: "Schließen",
    viewsAria: "Ansicht", tabWheel: "Rad", tabPie: "Kreisdiagramm", tabSim: "Simulator",
    pieAria: "Kreisdiagramm der Chancen", pieNote: "Die Größe jedes Feldes ist seine Chance, gezogen zu werden.",
    simTitle: "Den Zufall prüfen",
    simText: (n) => `Der Simulator zieht ${n}-mal mit deinen Einstellungen und vergleicht Feld für Feld, was herauskommt, mit dem, was zu erwarten ist.`,
    simRun: (n) => `${n} Ziehungen starten`, simRunning: "Wird berechnet…",
    simHead: (n) => `Ergebnis von ${n} Ziehungen`,
    simObserved: "gezogen", simExpected: "erwartet",
    simOk: "Passt: Jedes Feld kommt so oft, wie es soll.",
    simWarn: "Ungewöhnliche Abweichung. Starte zur Bestätigung noch einmal: Durch reinen Zufall passiert das in einem von zwanzig Fällen.",
    chi: "Chi-Quadrat", df: "df", pval: "p-Wert",

    listTitle: "Felder", count: (n) => (n === 1 ? "1 Feld" : `${n} Felder`),
    ioLabel: "Import / Export", ioAria: "Liste importieren oder exportieren",
    ioImport: "Importieren", ioExport: "Exportieren",
    ioPaste: "Liste einfügen", ioPasteHint: "Aus Excel, Google Sheets oder als Text",
    ioFile: "Datei auswählen", ioFileHint: "CSV, TXT oder Excel",
    ioCsv: "Als CSV herunterladen", ioCsvHint: "Die Felder, ihre Chancen und die letzte Ziehung",
    namePh: "Name des Feldes", nameAria: (i) => `Name von Feld ${i}`,
    pctAria: (name) => `Prozentsatz von ${name}`,
    removeAria: (name) => `${name} entfernen`, entry: (i) => `Feld ${i}`,
    add: "Feld hinzufügen", addShort: "Feld", addMax: (n) => `Höchstens ${n} Felder`,
    totalLabel: "Summe", missing: (d) => `Es fehlen ${d}.`, extra: (d) => `Das sind ${d} zu viel.`,
    totalNote: "Das Rad behält die Verhältnisse bei.",
    adjust: `Auf 100${NN}% anpassen`,
    examples: "Beispiele", exPrizes: "Preise", exNames: "Vornamen", exYesNo: "Ja / Nein", exXmas: "Weihnachten",
    winnersLabel: "Anzahl Gewinner", fewer: "Ein Gewinner weniger", more: "Ein Gewinner mehr",
    winnersNote: "Niemand gewinnt zweimal in derselben Ziehung.",
    moreOptions: "Weitere Optionen",
    stockLabel: "Begrenzte Stückzahl",
    stockHelp: "Jeder Gewinn zieht ein Stück ab. Bei null verschwindet das Feld vom Rad.",
    qtyHead: "Stück", qtyAria: (name) => `Stückzahl von ${name}`, qtyBlank: "Leer lassen für unbegrenzt.",
    soldOut: "Vergriffen",
    stockLeftSr: (n) => (n === null ? "unbegrenzt" : `noch ${n} übrig`),
    recomputed: "Die Chancen der übrigen Felder werden neu berechnet.",
    allGone: "Alle Preise sind vergeben",
    refill: "Stückzahlen zurücksetzen", refilled: "Stückzahlen zurückgesetzt.",
    leftN: (n) => `Noch ${n} übrig`, lastOne: "Das letzte Stück!",
    winnersNoteStock: "Dasselbe Feld kann mehrmals kommen, solange noch welche übrig sind.",
    csvQty: ["Stückzahl", "Übrig"],
    presetsTitle: "Chancen verteilen",
    pEqual: "Alle gleich", pDouble: "Jede Zeile doppelt", pPodium: "Gold, Silber, Bronze", pStairs: "Treppe",
    toolsAria: "Listenwerkzeuge",
    shuffle: "Mischen", sort: "Sortieren", sortAria: "Von der größten zur kleinsten Chance sortieren", clear: "Leeren",
    cleared: "Liste geleert.", replaced: "Liste ersetzt.", changed: "Chancen geändert.", reordered: "Reihenfolge geändert.", removed: "Feld entfernt.",
    imported: (n) => (n === 1 ? "1 Feld importiert." : `${n} Felder importiert.`), importedNone: "In dieser Datei wurde kein Feld gefunden.",
    undo: "Rückgängig",

    howTitle: "So funktioniert’s",
    steps: ["Benenne die Felder und gib jedem seine Chance.", "Dreh das Rad.", "Der Gewinner erscheint hier."],
    resultsTitle: "Ergebnisse", resultsCount: (n) => (n === 1 ? "1 Ziehung" : `${n} Ziehungen`), resultsEmpty: "Noch keine Ziehung",
    resultsClear: "Löschen", resultsCleared: "Ergebnisse gelöscht.",
    resultsHead: ["Nr.", "Zeitpunkt", "Gewinner", "Chance (%)"], resultsFile: "gluecksrad-prozent-ergebnisse",

    trust: "Kryptografische Ziehung, direkt in deinem Browser.",
    trustLink: "Prüf es selbst",
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Ungleiche Chancen, auf dem Rad nicht angezeigt",

    pasteTitle: "Liste einfügen",
    pasteHelp: "Ein Feld pro Zeile, der Prozentsatz hinter dem Namen.",
    pasteFormats: [`Hauptgewinn 5${NN}%`, "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40${NN}%\nGabriel 30${NN}%\nOlivia 20${NN}%\nLiam 10${NN}%`,
    pasteArea: "Liste zum Einfügen", cancel: "Abbrechen",
    pasteReplace: (n) => (n > 1 ? `Durch diese ${n} Felder ersetzen` : "Liste ersetzen"),

    spinFromList: "Rad drehen",
    csvHead: ["Zeitpunkt", "Feld", "Eingegebener Wert", "Chance (%)", "Gewonnen"], yes: "Ja", no: "Nein", csvFile: "gluecksrad-prozent",

    prizes: [["Hauptgewinn", 5, 1], ["Großer Preis", 15, 5], ["Kleiner Preis", 30, 20], ["Noch einmal", 50]],

    xmas: [["Großes Geschenk", 5], ["Schokolade", 25], ["Plätzchen", 30], ["Eine Aufgabe", 15], ["Noch einmal", 25]],
    names: TOP_NAMES,
    yesNo: [["Ja", 45], ["Nein", 45], ["Vielleicht", 10]],
  },

  it: {
    locale: "it-IT", pct: "%",
    oddsLabel: "Mostra le probabilità",
    capWeighted: "Ruota ponderata: probabilità nascoste", capEqual: "Probabilità uguali",
    hintPct: "Le tue percentuali valgono già. Attiva «Mostra le probabilità» per vederle sulla ruota.",
    hintClose: "Chiudi",
    viewsAria: "Vista", tabWheel: "Ruota", tabPie: "Grafico a torta", tabSim: "Simulatore",
    pieAria: "Grafico a torta delle probabilità", pieNote: "La grandezza di ogni spicchio è la sua probabilità di uscire.",
    simTitle: "Verifica il caso",
    simText: (n) => `Il simulatore ripete ${n} estrazioni con le tue impostazioni e confronta, spicchio per spicchio, ciò che esce con ciò che è atteso.`,
    simRun: (n) => `Esegui ${n} estrazioni`, simRunning: "Calcolo…",
    simHead: (n) => `Risultato di ${n} estrazioni`,
    simObserved: "uscito", simExpected: "atteso",
    simOk: "Tutto regolare: ogni spicchio esce quanto previsto.",
    simWarn: "Scarto insolito. Ripeti per conferma: per puro caso succede una volta su venti.",
    chi: "chi quadrato", df: "gdl", pval: "valore p",

    listTitle: "Spicchi", count: (n) => (n === 1 ? "1 spicchio" : `${n} spicchi`),
    ioLabel: "Importa / esporta", ioAria: "Importa o esporta l’elenco",
    ioImport: "Importa", ioExport: "Esporta",
    ioPaste: "Incolla un elenco", ioPasteHint: "Da Excel, Google Sheets o da un testo",
    ioFile: "Scegli un file", ioFileHint: "CSV, TXT o Excel",
    ioCsv: "Scarica in CSV", ioCsvHint: "Gli spicchi, le probabilità e l’ultima estrazione",
    namePh: "Nome dello spicchio", nameAria: (i) => `Nome dello spicchio ${i}`,
    pctAria: (name) => `Percentuale di ${name}`,
    removeAria: (name) => `Rimuovi ${name}`, entry: (i) => `Spicchio ${i}`,
    add: "Aggiungi uno spicchio", addShort: "Aggiungi", addMax: (n) => `Al massimo ${n} spicchi`,
    totalLabel: "Totale", missing: (d) => `Manca il ${d}.`, extra: (d) => `C’è un ${d} di troppo.`,
    totalNote: "La ruota mantiene le proporzioni.",
    adjust: "Porta a 100%",
    examples: "Esempi", exPrizes: "Premi", exNames: "Nomi", exYesNo: "Sì / No", exXmas: "Natale",
    winnersLabel: "Vincitori da estrarre", fewer: "Un vincitore in meno", more: "Un vincitore in più",
    winnersNote: "Nessuno vince due volte nella stessa estrazione.",
    moreOptions: "Altre impostazioni",
    stockLabel: "Quantità limitate",
    stockHelp: "Ogni vincita ne toglie uno. A zero, lo spicchio esce dalla ruota.",
    qtyHead: "Quantità", qtyAria: (name) => `Quantità di ${name}`, qtyBlank: "Lascia vuoto per non porre limiti.",
    soldOut: "Esaurito",
    stockLeftSr: (n) => (n === null ? "senza limite" : n === 1 ? "ne resta 1" : `ne restano ${n}`),
    recomputed: "Le probabilità degli spicchi rimasti vengono ricalcolate.",
    allGone: "Tutti i premi sono stati vinti",
    refill: "Ripristina le quantità", refilled: "Quantità ripristinate.",
    leftN: (n) => (n === 1 ? "Ne resta 1" : `Ne restano ${n}`), lastOne: "Ultimo pezzo!",
    winnersNoteStock: "Lo stesso spicchio può uscire più volte, finché ce ne sono.",
    csvQty: ["Quantità", "Rimasti"],
    presetsTitle: "Distribuisci le probabilità",
    pEqual: "Uguali per tutti", pDouble: "Il doppio a ogni riga", pPodium: "Oro, argento, bronzo", pStairs: "A scala",
    toolsAria: "Strumenti dell’elenco",
    shuffle: "Mescola", sort: "Ordina", sortAria: "Ordina dalla probabilità più alta alla più bassa", clear: "Svuota",
    cleared: "Elenco svuotato.", replaced: "Elenco sostituito.", changed: "Probabilità modificate.", reordered: "Ordine modificato.", removed: "Spicchio rimosso.",
    imported: (n) => (n === 1 ? "1 spicchio importato." : `${n} spicchi importati.`), importedNone: "Nessuno spicchio trovato in questo file.",
    undo: "Annulla",

    howTitle: "Come funziona",
    steps: ["Dai un nome agli spicchi e a ciascuno la sua probabilità.", "Gira la ruota.", "Il vincitore compare qui."],
    resultsTitle: "Risultati", resultsCount: (n) => (n === 1 ? "1 estrazione" : `${n} estrazioni`), resultsEmpty: "Ancora nessuna estrazione",
    resultsClear: "Cancella", resultsCleared: "Risultati cancellati.",
    resultsHead: ["N.", "Data e ora", "Vincitore", "Probabilità (%)"], resultsFile: "ruota-percentuali-risultati",

    trust: "Estrazione crittografica, fatta nel tuo browser.",
    trustLink: "Verificalo tu stesso",
    chanceNote: (p) => `Probabilità: ${p}`, videoCaption: "Probabilità diverse, non mostrate sulla ruota",

    pasteTitle: "Incolla un elenco",
    pasteHelp: "Uno spicchio per riga, con la percentuale dopo il nome.",
    pasteFormats: ["Primo premio 5%", "Louise, 40", "Louise (40)"],
    pasteSample: `Louise 40%\nGabriel 30%\nOlivia 20%\nLiam 10%`,
    pasteArea: "Elenco da incollare", cancel: "Annulla",
    pasteReplace: (n) => (n > 1 ? `Sostituisci con questi ${n} spicchi` : "Sostituisci l’elenco"),

    spinFromList: "Gira la ruota",
    csvHead: ["Data e ora", "Spicchio", "Valore inserito", "Probabilità (%)", "Vincitore"], yes: "Sì", no: "No", csvFile: "ruota-percentuali",

    prizes: [["Primo premio", 5, 1], ["Premio medio", 15, 5], ["Piccolo premio", 30, 20], ["Gira ancora", 50]],

    xmas: [["Regalone", 5], ["Cioccolatini", 25], ["Torrone", 30], ["Una penitenza", 15], ["Gira ancora", 25]],
    names: TOP_NAMES,
    yesNo: [["Sì", 45], ["No", 45], ["Forse", 10]],
  },
};

/** The words of a language (English when the page's language has none here). */
export const weightedWords = (lang: string | undefined): WeightedWords =>
  WEIGHTED_WORDS[(lang ?? "en") as WLang] ?? WEIGHTED_WORDS.en;

/** True for the languages that have the percentage wheel. */
export const isWLang = (lang: string | undefined): lang is WLang =>
  !!lang && Object.prototype.hasOwnProperty.call(WEIGHTED_WORDS, lang);
