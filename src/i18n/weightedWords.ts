// Words of the percentage wheel (components/WeightedPickerProIsland.tsx), in
// the six languages that have the page. Each language keeps the register of
// its page (French "vous", Spanish "tú", German "du", Brazilian "você",
// Italian "tu") and its own word for a slice of the wheel (part, slice,
// porción, fatia, Feld, spicchio): the word the page's text uses.
// `n`, `t` and `d` given to the functions are numbers already written the way
// the language writes them.

export type WLang = "en" | "fr" | "es" | "pt" | "de" | "it";

/** An example list: [name, chance in percent] per slice; the chances add up to 100. */
export type ExampleList = readonly (readonly [string, number])[];

export interface WeightedWords {
  locale: string;
  /** The percent sign with the space the language puts before it. */
  pct: string;

  // ── Under the wheel ──
  /** The switch: what is ON (NN/g: the label of a switch says the state it turns on). */
  oddsLabel: string;
  /** Beside the switch while it is off: calm, not a warning. */
  oddsHelpPct: string;
  oddsHelpWeight: string;
  /** Said once at the switch, after the first chance typed while the odds are hidden. */
  hintPct: string;
  hintWeight: string;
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
  unitLabel: string;
  unitPercent: string;
  unitWeight: string;
  namePh: string;
  nameAria: (i: number) => string;
  pctAria: (name: string) => string;
  weightAria: (name: string) => string;
  realTitle: string;
  removeAria: (name: string) => string;
  /** The − and + beside a chance, for screen readers. */
  lessAria: (name: string) => string;
  moreAria: (name: string) => string;
  /** Name given to a new slice. */
  entry: (i: number) => string;
  add: string;
  addMax: (n: number) => string;
  totalOk: string;
  totalUnder: (t: string, d: string) => string;
  totalOver: (t: string, d: string) => string;
  totalNote: string;
  adjust: string;
  totalWeights: (t: string) => string;
  examples: string;
  exPrizes: string;
  exNames: string;
  exYesNo: string;
  winnersLabel: string;
  fewer: string;
  more: string;
  winnersNote: string;
  moreOptions: string;
  presetsTitle: string;
  pEqual: string;
  pDouble: string;
  pPodium: string;
  pStairs: string;
  /** The list's tools: small buttons under the list, each with its word. */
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

  // ── Limited prizes ──
  limitedLabel: string;
  limitedHint: string;
  qtyHead: string;
  qtyAria: (name: string) => string;
  soldOut: string;
  restock: string;
  /** Under the winner's name: how many of that prize are left. */
  leftAfter: (n: number) => string;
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

  /** What the page opens with, and the two other one-tap examples. */
  prizes: ExampleList;
  names: ExampleList;
  yesNo: ExampleList;
}

const NN = " "; // narrow no-break space: before "%" and ":" where the language asks for one

export const WEIGHTED_WORDS: Record<WLang, WeightedWords> = {
  en: {
    locale: "en-US", pct: "%",
    oddsLabel: "Show the odds",
    oddsHelpPct: "Your percentages count in the draw; they are just not drawn on the wheel.",
    oddsHelpWeight: "Your weights count in the draw; they are just not drawn on the wheel.",
    hintPct: "Your percentages are taken into account. Switch this on to see them on the wheel.",
    hintWeight: "Your weights are taken into account. Switch this on to see them on the wheel.",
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
    unitLabel: "Chances in", unitPercent: "Percent", unitWeight: "Weight",
    namePh: "Slice name", nameAria: (i) => `Name of slice ${i}`,
    pctAria: (name) => `Percentage for ${name}`, weightAria: (name) => `Weight for ${name}`,
    realTitle: "Real chance",
    removeAria: (name) => `Remove ${name}`, lessAria: (name) => `Less for ${name}`, moreAria: (name) => `More for ${name}`, entry: (i) => `Slice ${i}`,
    add: "Add a slice", addMax: (n) => `${n} slices at most`,
    totalOk: "Total: 100%",
    totalUnder: (t, d) => `Total: ${t}%. ${d}% is missing.`,
    totalOver: (t, d) => `Total: ${t}%. That is ${d}% too much.`,
    totalNote: "The wheel keeps the proportions: the real chance shows on each line.",
    adjust: "Adjust to 100%",
    totalWeights: (t) => `Total weight: ${t}`,
    examples: "Examples", exPrizes: "Prizes", exNames: "First names", exYesNo: "Yes / No",
    winnersLabel: "Winners to draw", fewer: "One winner fewer", more: "One more winner",
    winnersNote: "Nobody wins twice in the same draw.",
    moreOptions: "More options",
    presetsTitle: "Spread the chances",
    pEqual: "Same for all", pDouble: "Double each line", pPodium: "Gold, silver, bronze", pStairs: "Stairs",
    shuffle: "Shuffle", sort: "Sort", sortAria: "Sort from the biggest chance to the smallest", clear: "Clear",
    cleared: "List cleared.", replaced: "List replaced.", changed: "Chances changed.", reordered: "Order changed.", removed: "Slice removed.",
    imported: (n) => (n === 1 ? "1 slice imported." : `${n} slices imported.`), importedNone: "No slice found in this file.",
    undo: "Undo",

    limitedLabel: "Limited prizes", limitedHint: "Each slice has a stock: at zero, it leaves the wheel.",
    qtyHead: "Stock", qtyAria: (name) => `Quantity left for ${name}`, soldOut: "Gone", restock: "Refill the stock",
    leftAfter: (n) => (n === 0 ? "That was the last one." : `${n} left.`),
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Unequal odds, not shown on the wheel",

    pasteTitle: "Paste a list",
    pasteHelp: "One slice per line. Add its percentage or its weight after the name, if you have one.",
    pasteFormats: ["Jackpot 5%", "Alice, 3", "Alice (3)"],
    pasteSample: "Jackpot 5%\nBig prize 15%\nSmall prize 30%\nSpin again 50%",
    pasteArea: "List to paste", cancel: "Cancel",
    pasteReplace: (n) => (n === 1 ? "Replace the list" : `Replace with these ${n} slices`),

    spinFromList: "Spin the wheel",
    csvHead: ["Timestamp", "Slice", "Value typed", "Chance (%)", "Winner"], yes: "Yes", no: "No", csvFile: "percentage-wheel",

    prizes: [["Jackpot", 5], ["Big prize", 15], ["Small prize", 30], ["Spin again", 50]],
    names: [["Alice", 40], ["Bob", 30], ["Carol", 20], ["David", 10]],
    yesNo: [["Yes", 45], ["No", 45], ["Maybe", 10]],
  },

  fr: {
    locale: "fr-FR", pct: `${NN}%`,
    oddsLabel: "Afficher les chances",
    oddsHelpPct: `Les pourcentages comptent pour le tirage${NN}; ils ne sont pas dessinés sur la roue.`,
    oddsHelpWeight: `Les poids comptent pour le tirage${NN}; ils ne sont pas dessinés sur la roue.`,
    hintPct: "Vos pourcentages sont bien pris en compte. Activez ce bouton pour les voir sur la roue.",
    hintWeight: "Vos poids sont bien pris en compte. Activez ce bouton pour les voir sur la roue.",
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
    unitLabel: "Chances en", unitPercent: "Pourcentage", unitWeight: "Poids",
    namePh: "Nom de la part", nameAria: (i) => `Nom de la part ${i}`,
    pctAria: (name) => `Pourcentage de ${name}`, weightAria: (name) => `Poids de ${name}`,
    realTitle: "Chance réelle",
    removeAria: (name) => `Supprimer ${name}`, lessAria: (name) => `Moins pour ${name}`, moreAria: (name) => `Plus pour ${name}`, entry: (i) => `Part ${i}`,
    add: "Ajouter une part", addMax: (n) => `${n} parts au maximum`,
    totalOk: `Total${NN}: 100${NN}%`,
    totalUnder: (t, d) => `Total${NN}: ${t}${NN}%. Il manque ${d}${NN}%.`,
    totalOver: (t, d) => `Total${NN}: ${t}${NN}%. Il y a ${d}${NN}% de trop.`,
    totalNote: `La roue garde les proportions${NN}: la chance réelle s’affiche sur chaque ligne.`,
    adjust: `Ajuster à 100${NN}%`,
    totalWeights: (t) => `Total des poids${NN}: ${t}`,
    examples: "Exemples", exPrizes: "Lots", exNames: "Prénoms", exYesNo: "Oui / Non",
    winnersLabel: "Gagnants à tirer", fewer: "Un gagnant de moins", more: "Un gagnant de plus",
    winnersNote: "Personne ne gagne deux fois dans le même tirage.",
    moreOptions: "Plus d’options",
    presetsTitle: "Répartir les chances",
    pEqual: "Mêmes chances", pDouble: "Le double à chaque ligne", pPodium: "Or, argent, bronze", pStairs: "En escalier",
    shuffle: "Mélanger", sort: "Trier", sortAria: "Trier de la plus grande chance à la plus petite", clear: "Vider",
    cleared: "Liste vidée.", replaced: "Liste remplacée.", changed: "Chances modifiées.", reordered: "Ordre modifié.", removed: "Part supprimée.",
    imported: (n) => (n > 1 ? `${n} parts importées.` : "1 part importée."), importedNone: "Aucune part trouvée dans ce fichier.",
    undo: "Annuler",

    limitedLabel: "Lots en quantité limitée", limitedHint: `Chaque part a un stock${NN}: à zéro, elle quitte la roue.`,
    qtyHead: "Stock", qtyAria: (name) => `Quantité restante de ${name}`, soldOut: "Épuisé", restock: "Remettre les stocks",
    leftAfter: (n) => (n === 0 ? "C’était le dernier." : n === 1 ? "Il en reste 1." : `Il en reste ${n}.`),
    chanceNote: (p) => `Chance${NN}: ${p}`, videoCaption: "Chances inégales, non affichées sur la roue",

    pasteTitle: "Coller une liste",
    pasteHelp: "Une part par ligne. Ajoutez son pourcentage ou son poids après le nom, si vous en avez un.",
    pasteFormats: [`Gros lot 5${NN}%`, "Alice, 3", "Alice (3)"],
    pasteSample: "Gros lot 5 %\nLot moyen 15 %\nPetit lot 30 %\nRejouez 50 %",
    pasteArea: "Liste à coller", cancel: "Annuler",
    pasteReplace: (n) => (n > 1 ? `Remplacer par ces ${n} parts` : "Remplacer la liste"),

    spinFromList: "Lancer la roue",
    csvHead: ["Horodatage", "Part", "Valeur saisie", "Chance (%)", "Gagnant"], yes: "Oui", no: "Non", csvFile: "roue-pourcentage",

    prizes: [["Gros lot", 5], ["Lot moyen", 15], ["Petit lot", 30], ["Rejouez", 50]],
    names: [["Alice", 40], ["Bastien", 30], ["Chloé", 20], ["David", 10]],
    yesNo: [["Oui", 45], ["Non", 45], ["Peut-être", 10]],
  },

  es: {
    locale: "es-ES", pct: `${NN}%`,
    oddsLabel: "Mostrar las probabilidades",
    oddsHelpPct: "Los porcentajes cuentan en el sorteo; solo que no se dibujan en la ruleta.",
    oddsHelpWeight: "Los pesos cuentan en el sorteo; solo que no se dibujan en la ruleta.",
    hintPct: "Tus porcentajes ya se tienen en cuenta. Activa este botón para verlos en la ruleta.",
    hintWeight: "Tus pesos ya se tienen en cuenta. Activa este botón para verlos en la ruleta.",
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
    unitLabel: "Probabilidad en", unitPercent: "Porcentaje", unitWeight: "Peso",
    namePh: "Nombre de la porción", nameAria: (i) => `Nombre de la porción ${i}`,
    pctAria: (name) => `Porcentaje de ${name}`, weightAria: (name) => `Peso de ${name}`,
    realTitle: "Probabilidad real",
    removeAria: (name) => `Eliminar ${name}`, lessAria: (name) => `Menos para ${name}`, moreAria: (name) => `Más para ${name}`, entry: (i) => `Porción ${i}`,
    add: "Añadir una porción", addMax: (n) => `${n} porciones como máximo`,
    totalOk: `Total: 100${NN}%`,
    totalUnder: (t, d) => `Total: ${t}${NN}%. Falta un ${d}${NN}%.`,
    totalOver: (t, d) => `Total: ${t}${NN}%. Sobra un ${d}${NN}%.`,
    totalNote: "La ruleta mantiene las proporciones: la probabilidad real aparece en cada línea.",
    adjust: `Ajustar a 100${NN}%`,
    totalWeights: (t) => `Total de pesos: ${t}`,
    examples: "Ejemplos", exPrizes: "Premios", exNames: "Nombres", exYesNo: "Sí / No",
    winnersLabel: "Ganadores a sortear", fewer: "Un ganador menos", more: "Un ganador más",
    winnersNote: "Nadie gana dos veces en el mismo sorteo.",
    moreOptions: "Más opciones",
    presetsTitle: "Repartir las probabilidades",
    pEqual: "Iguales para todos", pDouble: "El doble en cada línea", pPodium: "Oro, plata, bronce", pStairs: "En escalera",
    shuffle: "Mezclar", sort: "Ordenar", sortAria: "Ordenar de la mayor probabilidad a la menor", clear: "Vaciar",
    cleared: "Lista vaciada.", replaced: "Lista reemplazada.", changed: "Probabilidades cambiadas.", reordered: "Orden cambiado.", removed: "Porción eliminada.",
    imported: (n) => (n === 1 ? "1 porción importada." : `${n} porciones importadas.`), importedNone: "No se ha encontrado ninguna porción en este archivo.",
    undo: "Deshacer",

    limitedLabel: "Premios limitados", limitedHint: "Cada porción tiene existencias: al llegar a cero, sale de la ruleta.",
    qtyHead: "Existencias", qtyAria: (name) => `Cantidad restante de ${name}`, soldOut: "Agotado", restock: "Reponer existencias",
    leftAfter: (n) => (n === 0 ? "Era el último." : n === 1 ? "Queda 1." : `Quedan ${n}.`),
    chanceNote: (p) => `Probabilidad: ${p}`, videoCaption: "Probabilidades desiguales, no mostradas",

    pasteTitle: "Pegar una lista",
    pasteHelp: "Una porción por línea. Añade su porcentaje o su peso después del nombre, si lo tienes.",
    pasteFormats: [`Gran premio 5${NN}%`, "Ana, 3", "Ana (3)"],
    pasteSample: "Gran premio 5 %\nPremio mediano 15 %\nPremio pequeño 30 %\nOtra tirada 50 %",
    pasteArea: "Lista para pegar", cancel: "Cancelar",
    pasteReplace: (n) => (n === 1 ? "Reemplazar la lista" : `Reemplazar por estas ${n} porciones`),

    spinFromList: "Girar la ruleta",
    csvHead: ["Fecha y hora", "Porción", "Valor escrito", "Probabilidad (%)", "Ganador"], yes: "Sí", no: "No", csvFile: "ruleta-porcentajes",

    prizes: [["Gran premio", 5], ["Premio mediano", 15], ["Premio pequeño", 30], ["Otra tirada", 50]],
    names: [["Ana", 40], ["Bruno", 30], ["Carmen", 20], ["Diego", 10]],
    yesNo: [["Sí", 45], ["No", 45], ["Quizás", 10]],
  },

  pt: {
    locale: "pt-BR", pct: "%",
    oddsLabel: "Mostrar as chances",
    oddsHelpPct: "As porcentagens valem no sorteio; só não são desenhadas na roleta.",
    oddsHelpWeight: "Os pesos valem no sorteio; só não são desenhados na roleta.",
    hintPct: "Suas porcentagens já estão valendo. Ative este botão para vê-las na roleta.",
    hintWeight: "Seus pesos já estão valendo. Ative este botão para vê-los na roleta.",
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
    unitLabel: "Chances em", unitPercent: "Porcentagem", unitWeight: "Peso",
    namePh: "Nome da fatia", nameAria: (i) => `Nome da fatia ${i}`,
    pctAria: (name) => `Porcentagem de ${name}`, weightAria: (name) => `Peso de ${name}`,
    realTitle: "Chance real",
    removeAria: (name) => `Remover ${name}`, lessAria: (name) => `Menos para ${name}`, moreAria: (name) => `Mais para ${name}`, entry: (i) => `Fatia ${i}`,
    add: "Adicionar uma fatia", addMax: (n) => `No máximo ${n} fatias`,
    totalOk: "Total: 100%",
    totalUnder: (t, d) => `Total: ${t}%. Faltam ${d}%.`,
    totalOver: (t, d) => `Total: ${t}%. Sobram ${d}%.`,
    totalNote: "A roleta mantém as proporções: a chance real aparece em cada linha.",
    adjust: "Ajustar para 100%",
    totalWeights: (t) => `Total dos pesos: ${t}`,
    examples: "Exemplos", exPrizes: "Prêmios", exNames: "Nomes", exYesNo: "Sim / Não",
    winnersLabel: "Ganhadores a sortear", fewer: "Um ganhador a menos", more: "Um ganhador a mais",
    winnersNote: "Ninguém ganha duas vezes no mesmo sorteio.",
    moreOptions: "Mais opções",
    presetsTitle: "Distribuir as chances",
    pEqual: "Iguais para todos", pDouble: "O dobro a cada linha", pPodium: "Ouro, prata, bronze", pStairs: "Em escada",
    shuffle: "Embaralhar", sort: "Ordenar", sortAria: "Ordenar da maior chance para a menor", clear: "Limpar",
    cleared: "Lista limpa.", replaced: "Lista substituída.", changed: "Chances alteradas.", reordered: "Ordem alterada.", removed: "Fatia removida.",
    imported: (n) => (n === 1 ? "1 fatia importada." : `${n} fatias importadas.`), importedNone: "Nenhuma fatia encontrada neste arquivo.",
    undo: "Desfazer",

    limitedLabel: "Prêmios limitados", limitedHint: "Cada fatia tem um estoque: no zero, ela sai da roleta.",
    qtyHead: "Estoque", qtyAria: (name) => `Quantidade restante de ${name}`, soldOut: "Esgotado", restock: "Repor o estoque",
    leftAfter: (n) => (n === 0 ? "Era o último." : n === 1 ? "Resta 1." : `Restam ${n}.`),
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Chances diferentes, não mostradas na roleta",

    pasteTitle: "Colar uma lista",
    pasteHelp: "Uma fatia por linha. Coloque a porcentagem ou o peso depois do nome, se tiver.",
    pasteFormats: ["Prêmio máximo 5%", "Ana, 3", "Ana (3)"],
    pasteSample: "Prêmio máximo 5%\nPrêmio médio 15%\nBrinde 30%\nGire de novo 50%",
    pasteArea: "Lista para colar", cancel: "Cancelar",
    pasteReplace: (n) => (n === 1 ? "Substituir a lista" : `Substituir por estas ${n} fatias`),

    spinFromList: "Girar a roleta",
    csvHead: ["Data e hora", "Fatia", "Valor digitado", "Chance (%)", "Ganhador"], yes: "Sim", no: "Não", csvFile: "roleta-porcentagem",

    prizes: [["Prêmio máximo", 5], ["Prêmio médio", 15], ["Brinde", 30], ["Gire de novo", 50]],
    names: [["Ana", 40], ["Bruno", 30], ["Camila", 20], ["Daniel", 10]],
    yesNo: [["Sim", 45], ["Não", 45], ["Talvez", 10]],
  },

  de: {
    locale: "de-DE", pct: `${NN}%`,
    oddsLabel: "Chancen anzeigen",
    oddsHelpPct: "Die Prozente zählen bei der Ziehung; sie werden nur nicht aufs Rad gezeichnet.",
    oddsHelpWeight: "Die Gewichte zählen bei der Ziehung; sie werden nur nicht aufs Rad gezeichnet.",
    hintPct: "Deine Prozente werden berücksichtigt. Schalte das hier ein, um sie auf dem Rad zu sehen.",
    hintWeight: "Deine Gewichte werden berücksichtigt. Schalte das hier ein, um sie auf dem Rad zu sehen.",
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
    unitLabel: "Chancen in", unitPercent: "Prozent", unitWeight: "Gewicht",
    namePh: "Name des Feldes", nameAria: (i) => `Name von Feld ${i}`,
    pctAria: (name) => `Prozentsatz von ${name}`, weightAria: (name) => `Gewicht von ${name}`,
    realTitle: "Tatsächliche Chance",
    removeAria: (name) => `${name} entfernen`, lessAria: (name) => `Weniger für ${name}`, moreAria: (name) => `Mehr für ${name}`, entry: (i) => `Feld ${i}`,
    add: "Feld hinzufügen", addMax: (n) => `Höchstens ${n} Felder`,
    totalOk: `Summe: 100${NN}%`,
    totalUnder: (t, d) => `Summe: ${t}${NN}%. Es fehlen ${d}${NN}%.`,
    totalOver: (t, d) => `Summe: ${t}${NN}%. Das sind ${d}${NN}% zu viel.`,
    totalNote: "Das Rad behält die Verhältnisse bei: Die tatsächliche Chance steht in jeder Zeile.",
    adjust: `Auf 100${NN}% anpassen`,
    totalWeights: (t) => `Summe der Gewichte: ${t}`,
    examples: "Beispiele", exPrizes: "Preise", exNames: "Vornamen", exYesNo: "Ja / Nein",
    winnersLabel: "Anzahl Gewinner", fewer: "Ein Gewinner weniger", more: "Ein Gewinner mehr",
    winnersNote: "Niemand gewinnt zweimal in derselben Ziehung.",
    moreOptions: "Weitere Optionen",
    presetsTitle: "Chancen verteilen",
    pEqual: "Alle gleich", pDouble: "Jede Zeile doppelt", pPodium: "Gold, Silber, Bronze", pStairs: "Treppe",
    shuffle: "Mischen", sort: "Sortieren", sortAria: "Von der größten zur kleinsten Chance sortieren", clear: "Leeren",
    cleared: "Liste geleert.", replaced: "Liste ersetzt.", changed: "Chancen geändert.", reordered: "Reihenfolge geändert.", removed: "Feld entfernt.",
    imported: (n) => (n === 1 ? "1 Feld importiert." : `${n} Felder importiert.`), importedNone: "In dieser Datei wurde kein Feld gefunden.",
    undo: "Rückgängig",

    limitedLabel: "Begrenzte Preise", limitedHint: "Jedes Feld hat einen Vorrat: Bei null verschwindet es vom Rad.",
    qtyHead: "Vorrat", qtyAria: (name) => `Restmenge von ${name}`, soldOut: "Vergriffen", restock: "Vorrat auffüllen",
    leftAfter: (n) => (n === 0 ? "Das war der letzte." : `Noch ${n} übrig.`),
    chanceNote: (p) => `Chance: ${p}`, videoCaption: "Ungleiche Chancen, auf dem Rad nicht angezeigt",

    pasteTitle: "Liste einfügen",
    pasteHelp: "Ein Feld pro Zeile. Schreib den Prozentsatz oder das Gewicht hinter den Namen, wenn du einen hast.",
    pasteFormats: [`Hauptgewinn 5${NN}%`, "Anna, 3", "Anna (3)"],
    pasteSample: "Hauptgewinn 5 %\nGroßer Preis 15 %\nKleiner Preis 30 %\nNochmal drehen 50 %",
    pasteArea: "Liste zum Einfügen", cancel: "Abbrechen",
    pasteReplace: (n) => (n === 1 ? "Liste ersetzen" : `Durch diese ${n} Felder ersetzen`),

    spinFromList: "Rad drehen",
    csvHead: ["Zeitpunkt", "Feld", "Eingegebener Wert", "Chance (%)", "Gewonnen"], yes: "Ja", no: "Nein", csvFile: "gluecksrad-prozent",

    prizes: [["Hauptgewinn", 5], ["Großer Preis", 15], ["Kleiner Preis", 30], ["Nochmal drehen", 50]],
    names: [["Anna", 40], ["Ben", 30], ["Clara", 20], ["David", 10]],
    yesNo: [["Ja", 45], ["Nein", 45], ["Vielleicht", 10]],
  },

  it: {
    locale: "it-IT", pct: "%",
    oddsLabel: "Mostra le probabilità",
    oddsHelpPct: "Le percentuali valgono per l’estrazione: solo, non sono disegnate sulla ruota.",
    oddsHelpWeight: "I pesi valgono per l’estrazione: solo, non sono disegnati sulla ruota.",
    hintPct: "Le tue percentuali sono già applicate. Attiva questo pulsante per vederle sulla ruota.",
    hintWeight: "I tuoi pesi sono già applicati. Attiva questo pulsante per vederli sulla ruota.",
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
    unitLabel: "Probabilità in", unitPercent: "Percentuale", unitWeight: "Peso",
    namePh: "Nome dello spicchio", nameAria: (i) => `Nome dello spicchio ${i}`,
    pctAria: (name) => `Percentuale di ${name}`, weightAria: (name) => `Peso di ${name}`,
    realTitle: "Probabilità reale",
    removeAria: (name) => `Rimuovi ${name}`, lessAria: (name) => `Meno per ${name}`, moreAria: (name) => `Più per ${name}`, entry: (i) => `Spicchio ${i}`,
    add: "Aggiungi uno spicchio", addMax: (n) => `Al massimo ${n} spicchi`,
    totalOk: "Totale: 100%",
    totalUnder: (t, d) => `Totale: ${t}%. Manca il ${d}%.`,
    totalOver: (t, d) => `Totale: ${t}%. C’è un ${d}% di troppo.`,
    totalNote: "La ruota mantiene le proporzioni: la probabilità reale compare su ogni riga.",
    adjust: "Porta a 100%",
    totalWeights: (t) => `Totale dei pesi: ${t}`,
    examples: "Esempi", exPrizes: "Premi", exNames: "Nomi", exYesNo: "Sì / No",
    winnersLabel: "Vincitori da estrarre", fewer: "Un vincitore in meno", more: "Un vincitore in più",
    winnersNote: "Nessuno vince due volte nella stessa estrazione.",
    moreOptions: "Altre impostazioni",
    presetsTitle: "Distribuisci le probabilità",
    pEqual: "Uguali per tutti", pDouble: "Il doppio a ogni riga", pPodium: "Oro, argento, bronzo", pStairs: "A scala",
    shuffle: "Mescola", sort: "Ordina", sortAria: "Ordina dalla probabilità più alta alla più bassa", clear: "Svuota",
    cleared: "Elenco svuotato.", replaced: "Elenco sostituito.", changed: "Probabilità modificate.", reordered: "Ordine modificato.", removed: "Spicchio rimosso.",
    imported: (n) => (n === 1 ? "1 spicchio importato." : `${n} spicchi importati.`), importedNone: "Nessuno spicchio trovato in questo file.",
    undo: "Annulla",

    limitedLabel: "Premi limitati", limitedHint: "Ogni spicchio ha una scorta: a zero, esce dalla ruota.",
    qtyHead: "Scorta", qtyAria: (name) => `Quantità rimasta di ${name}`, soldOut: "Esaurito", restock: "Ripristina le scorte",
    leftAfter: (n) => (n === 0 ? "Era l’ultimo." : n === 1 ? "Ne resta 1." : `Ne restano ${n}.`),
    chanceNote: (p) => `Probabilità: ${p}`, videoCaption: "Probabilità diverse, non mostrate sulla ruota",

    pasteTitle: "Incolla un elenco",
    pasteHelp: "Uno spicchio per riga. Aggiungi la percentuale o il peso dopo il nome, se ne hai uno.",
    pasteFormats: ["Primo premio 5%", "Alessia, 3", "Alessia (3)"],
    pasteSample: "Primo premio 5%\nPremio medio 15%\nPiccolo premio 30%\nGira ancora 50%",
    pasteArea: "Elenco da incollare", cancel: "Annulla",
    pasteReplace: (n) => (n === 1 ? "Sostituisci l’elenco" : `Sostituisci con questi ${n} spicchi`),

    spinFromList: "Gira la ruota",
    csvHead: ["Data e ora", "Spicchio", "Valore inserito", "Probabilità (%)", "Vincitore"], yes: "Sì", no: "No", csvFile: "ruota-percentuali",

    prizes: [["Primo premio", 5], ["Premio medio", 15], ["Piccolo premio", 30], ["Gira ancora", 50]],
    names: [["Alessia", 40], ["Bruno", 30], ["Chiara", 20], ["Davide", 10]],
    yesNo: [["Sì", 45], ["No", 45], ["Forse", 10]],
  },
};

/** The words of a language (English when the page's language has none here). */
export const weightedWords = (lang: string | undefined): WeightedWords =>
  WEIGHTED_WORDS[(lang ?? "en") as WLang] ?? WEIGHTED_WORDS.en;

/** True for the languages that have the percentage wheel. */
export const isWLang = (lang: string | undefined): lang is WLang =>
  !!lang && Object.prototype.hasOwnProperty.call(WEIGHTED_WORDS, lang);
