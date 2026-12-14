// The words of the coin (components/CoinFlipperIsland.tsx) in the six
// languages that have a coin page: fr, en, es, pt, de, it. Numbers arrive
// already written the way the language writes them (1 000, 1,000, 1.000).

export interface CoinWords {
  call: string;
  noCall: string;
  won: string;
  lost: string;
  /** "100 flips" (n: the count, s: the count as written). */
  flips: (n: number, s: string) => string;
  streak: (n: number, side: string) => string;
  score: string;
  history: string;
  reset: string;
  sound: string;
  soundOff: string;
  key: string;
  empty: string;
  flipping: string;
  /** The key under the coin: its name, and what each picture is (read by screen readers). */
  sides: string;
  headsSide: string;
  tailsSide: string;
  /** Many flips at once: the group's name, the word under each count, a button's full name. */
  many: string;
  manyUnit: string;
  manyName: (s: string) => string;
  /** "52 heads" (the count of heads in a sentence). */
  heads: (n: number, s: string) => string;
  /** The fairness band in one plain sentence, and where the visitor's count lies. */
  band: (n: string, lo: string, hi: string) => string;
  inBand: (h: string) => string;
  outBand: (h: string) => string;
  /** The tag under a series' result on the felt. */
  tagIn: string;
  tagOut: string;
  /** The game's name, on the banner of the result as an image (lib/coinCard.ts). */
  game: string;
  /** The coin lab, under the tool (components/CoinLab.tsx). */
  lab: LabWords;
}

export interface LabWords {
  /** The panel's button that opens it, and the lab's close button. */
  open: string;
  close: string;
  title: string;
  lede: string;
  add: string;
  csv: string;
  /** The file's name (the page's own address) and its columns after the flip's number. */
  file: string;
  csvCols: [flip: string, result: string, headsSoFar: string, frequency: string];
  empty: string;
  /** The chart's key and its axis. */
  line: string;
  band: string;
  axis: string;
  /** The summary under the chart (read with it by screen readers). */
  after: (n: string, heads: string, f: string) => string;
  inside: (lo: string, hi: string) => string;
  outside: (lo: string, hi: string) => string;
  longest: (n: number, side: string) => string;
  /** An interval of two frequencies, written the way the language's maths class writes it. */
  interval: (lo: string, hi: string) => string;
  table: string;
  cols: [flips: string, frequency: string, band: string];
  /** Words for the class: a heading and three short paragraphs. */
  teachTitle: string;
  teach: [string, string, string];
}

const pl = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const COIN_WORDS: Record<string, CoinWords> = {
  fr: {
    call: "Votre pari", noCall: "Sans pari", won: "Bien vu !", lost: "Raté cette fois",
    flips: (n, s) => `${s} ${pl(n, "lancer", "lancers")}`,
    streak: (n, side) => `${n} × ${side} d'affilée`, score: "Paris gagnés", history: "Derniers lancers", reset: "Recommencer",
    sound: "Son activé", soundOff: "Son coupé", key: "Espace", empty: "Vos lancers s'afficheront ici.", flipping: "En l'air…",
    sides: "Les deux côtés de la pièce", headsSide: "le côté avec la tête", tailsSide: "le côté avec le chiffre 1",
    many: "Plusieurs lancers d'un coup", manyUnit: "fois", manyName: (s) => `Lancer ${s} fois`,
    heads: (_n, s) => `${s} fois face`,
    band: (n, lo, hi) => `Sur ${n} lancers, une pièce équitable tombe sur face entre ${lo} et ${hi} fois dans au moins 95 % des cas (loi binomiale).`,
    inBand: (h) => `Vous : ${h}, dans cette fourchette.`,
    outBand: (h) => `Vous : ${h}, hors de cette fourchette (moins de 5 % des cas).`,
    tagIn: "dans la fourchette", tagOut: "hors de la fourchette", game: "Pile ou face",
    lab: {
      open: "Labo\u202F: fréquence des lancers", close: "Fermer le labo",
      title: "Labo\u202F: la fréquence de face",
      lede: "Lancez la pièce 10, 100 ou 1\u202F000 fois\u202F: la courbe suit la part de face après chaque lancer.",
      add: "Ajouter", csv: "Télécharger la série (.csv)", file: "pile-ou-face",
      csvCols: ["Lancer", "Résultat", "Nombre de face", "Fréquence de face"],
      empty: "Lancez 100 fois pour voir la fréquence se stabiliser.",
      line: "Fréquence de face", band: "Intervalle de fluctuation à 95\u202F%", axis: "Nombre de lancers",
      after: (n, h, f) => `Après ${n} lancers\u202F: ${h}, soit une fréquence de ${f}.`,
      inside: (lo, hi) => `Elle est dans l'intervalle de fluctuation à 95\u202F% [${lo}\u202F; ${hi}].`,
      outside: (lo, hi) => `Elle est hors de l'intervalle de fluctuation à 95\u202F% [${lo}\u202F; ${hi}]\u202F: cela arrive dans moins de 5\u202F% des séries.`,
      longest: (n, side) => `Plus longue série\u202F: ${n} × ${side} d'affilée.`,
      interval: (lo, hi) => `[${lo}\u202F; ${hi}]`,
      table: "La série, étape par étape", cols: ["Lancers", "Fréquence", "Intervalle à 95\u202F%"],
      teachTitle: "Pour la classe",
      teach: [
        "La fréquence de face, c'est le nombre de face divisé par le nombre de lancers. Elle varie beaucoup sur les premiers lancers, puis se stabilise près de 0,5\u202F: c'est la loi des grands nombres.",
        "La zone grisée est l'intervalle de fluctuation à 95\u202F% de la loi binomiale\u202F: pour un nombre de lancers donné, une pièce équitable y tombe dans au moins 95\u202F% des cas. Il est proche de 0,5 ± 1/√n. La courbe peut en sortir un instant\u202F: l'intervalle vaut pour un nombre de lancers donné, pas pour toute la courbe à la fois.",
        "Activité\u202F: chaque élève fait une série de 100 lancers et note sa fréquence de face. Au tableau, comptez les séries hors de [0,40\u202F; 0,60]\u202F: en moyenne, moins d'une sur 20. Téléchargez la série (.csv) pour la tracer dans un tableur.",
      ],
    },
  },
  en: {
    call: "Your call", noCall: "No call", won: "You called it!", lost: "Not this time",
    flips: (n, s) => `${s} ${pl(n, "flip", "flips")}`,
    streak: (n, side) => `${n} ${side.toLowerCase()} in a row`, score: "Calls won", history: "Last flips", reset: "Start over",
    sound: "Sound on", soundOff: "Sound off", key: "Space", empty: "Your flips will show here.", flipping: "In the air…",
    sides: "The two sides of the coin", headsSide: "the side with the head", tailsSide: "the side with the 1",
    many: "Many flips at once", manyUnit: "flips", manyName: (s) => `Flip ${s} times`,
    heads: (n, s) => `${s} ${pl(n, "head", "heads")}`,
    band: (n, lo, hi) => `Over ${n} flips, a fair coin lands heads ${lo} to ${hi} times in at least 95% of cases (binomial distribution).`,
    inBand: (h) => `You: ${h}, inside this range.`,
    outBand: (h) => `You: ${h}, outside this range (under 5% of cases).`,
    tagIn: "inside the fair range", tagOut: "outside the fair range", game: "Heads or tails",
    lab: {
      open: "Coin lab: frequency chart", close: "Close the lab",
      title: "Coin lab: the frequency of heads",
      lede: "Flip 10, 100 or 1,000 times: the line follows the share of heads after each flip.",
      add: "Add", csv: "Download the series (.csv)", file: "coin-flip",
      csvCols: ["Flip", "Result", "Heads so far", "Frequency of heads"],
      empty: "Flip 100 times to watch the frequency settle.",
      line: "Frequency of heads", band: "95% range of a fair coin", axis: "Number of flips",
      after: (n, h, f) => `After ${n} flips: ${h}, a frequency of ${f}.`,
      inside: (lo, hi) => `It is inside the 95% range [${lo}, ${hi}].`,
      outside: (lo, hi) => `It is outside the 95% range [${lo}, ${hi}]: this happens in fewer than 5% of series.`,
      longest: (n, side) => `Longest run: ${n} ${side} in a row.`,
      interval: (lo, hi) => `${lo} to ${hi}`,
      table: "The series, step by step", cols: ["Flips", "Frequency", "95% range"],
      teachTitle: "For the classroom",
      teach: [
        "The relative frequency of heads is the number of heads divided by the number of flips. It swings a lot over the first flips, then settles near 0.5: the law of large numbers.",
        "The shaded area is the 95% range of the binomial distribution: for a given number of flips, a fair coin lands inside it in at least 95% of cases. It is close to 0.5 ± 1/√n. The line can leave it for a moment: the range holds for one number of flips at a time, not for the whole line at once.",
        "Activity: each pupil flips 100 times and writes down the frequency of heads. On the board, count the series outside 0.40 to 0.60: on average, fewer than 1 in 20. Download the series (.csv) to plot it in a spreadsheet.",
      ],
    },
  },
  es: {
    call: "Tu elección", noCall: "Sin elegir", won: "¡Acertaste!", lost: "Esta vez no",
    flips: (n, s) => `${s} ${pl(n, "lanzamiento", "lanzamientos")}`,
    streak: (n, side) => `${side} ${n} veces seguidas`, score: "Aciertos", history: "Últimos lanzamientos", reset: "Empezar de nuevo",
    sound: "Sonido activado", soundOff: "Sonido desactivado", key: "Espacio", empty: "Tus lanzamientos aparecerán aquí.", flipping: "En el aire…",
    sides: "Los dos lados de la moneda", headsSide: "el lado con la cabeza", tailsSide: "el lado con el número 1",
    many: "Varios lanzamientos de golpe", manyUnit: "veces", manyName: (s) => `Lanzar ${s} veces`,
    heads: (n, s) => `${s} ${pl(n, "cara", "caras")}`,
    band: (n, lo, hi) => `En ${n} lanzamientos, una moneda justa saca entre ${lo} y ${hi} caras en al menos el 95 % de los casos (distribución binomial).`,
    inBand: (h) => `Tu resultado: ${h}, dentro de este margen.`,
    outBand: (h) => `Tu resultado: ${h}, fuera de este margen (menos del 5 % de los casos).`,
    tagIn: "dentro del margen", tagOut: "fuera del margen", game: "Cara o cruz",
    lab: {
      open: "Laboratorio: gráfico de frecuencias", close: "Cerrar el laboratorio",
      title: "Laboratorio: la frecuencia de caras",
      lede: "Lanza la moneda 10, 100 o 1000 veces: la curva sigue la proporción de caras tras cada lanzamiento.",
      add: "Añadir", csv: "Descargar la serie (.csv)", file: "cara-o-cruz",
      csvCols: ["Lanzamiento", "Resultado", "Caras acumuladas", "Frecuencia de caras"],
      empty: "Lanza 100 veces para ver cómo se estabiliza la frecuencia.",
      line: "Frecuencia de caras", band: "Intervalo del 95\u00A0% de una moneda justa", axis: "Número de lanzamientos",
      after: (n, h, f) => `Tras ${n} lanzamientos: ${h}, una frecuencia de ${f}.`,
      inside: (lo, hi) => `Está dentro del intervalo del 95\u00A0% [${lo}; ${hi}].`,
      outside: (lo, hi) => `Está fuera del intervalo del 95\u00A0% [${lo}; ${hi}]: pasa en menos del 5\u00A0% de las series.`,
      longest: (n, side) => `Racha más larga: ${side} ${n} veces seguidas.`,
      interval: (lo, hi) => `[${lo}; ${hi}]`,
      table: "La serie, paso a paso", cols: ["Lanzamientos", "Frecuencia", "Intervalo del 95\u00A0%"],
      teachTitle: "Para la clase",
      teach: [
        "La frecuencia relativa de caras es el número de caras dividido entre el número de lanzamientos. Varía mucho en los primeros lanzamientos y luego se estabiliza cerca de 0,5: es la ley de los grandes números.",
        "La zona sombreada es el intervalo del 95\u00A0% de la distribución binomial: para un número de lanzamientos dado, una moneda justa cae dentro en al menos el 95\u00A0% de los casos. Se acerca a 0,5 ± 1/√n. La curva puede salirse un momento: el intervalo vale para un número de lanzamientos concreto, no para toda la curva a la vez.",
        "Actividad: cada alumno hace una serie de 100 lanzamientos y anota su frecuencia de caras. En la pizarra, contad las series fuera de [0,40; 0,60]: de media, menos de una de cada 20. Descarga la serie (.csv) para representarla en una hoja de cálculo.",
      ],
    },
  },
  pt: {
    call: "Seu palpite", noCall: "Sem palpite", won: "Acertou!", lost: "Não foi dessa vez",
    flips: (n, s) => `${s} ${pl(n, "lançamento", "lançamentos")}`,
    streak: (n, side) => `${side} ${n} vezes seguidas`, score: "Palpites certos", history: "Últimos lançamentos", reset: "Recomeçar",
    sound: "Som ligado", soundOff: "Som desligado", key: "Espaço", empty: "Seus lançamentos aparecem aqui.", flipping: "No ar…",
    sides: "Os dois lados da moeda", headsSide: "o lado com o rosto", tailsSide: "o lado com o número 1",
    many: "Vários lançamentos de uma vez", manyUnit: "vezes", manyName: (s) => `Lançar ${s} vezes`,
    heads: (n, s) => `${s} ${pl(n, "cara", "caras")}`,
    band: (n, lo, hi) => `Em ${n} lançamentos, uma moeda honesta dá entre ${lo} e ${hi} caras em pelo menos 95% dos casos (distribuição binomial).`,
    inBand: (h) => `Seu resultado: ${h}, dentro dessa faixa.`,
    outBand: (h) => `Seu resultado: ${h}, fora dessa faixa (menos de 5% dos casos).`,
    tagIn: "dentro da faixa", tagOut: "fora da faixa", game: "Cara ou coroa",
    lab: {
      open: "Laboratório: gráfico de frequência", close: "Fechar o laboratório",
      title: "Laboratório: a frequência de caras",
      lede: "Lance a moeda 10, 100 ou 1.000 vezes: a curva acompanha a proporção de caras a cada lançamento.",
      add: "Adicionar", csv: "Baixar a série (.csv)", file: "cara-ou-coroa",
      csvCols: ["Lançamento", "Resultado", "Caras acumuladas", "Frequência de caras"],
      empty: "Lance 100 vezes para ver a frequência se estabilizar.",
      line: "Frequência de caras", band: "Intervalo de 95% de uma moeda honesta", axis: "Número de lançamentos",
      after: (n, h, f) => `Depois de ${n} lançamentos: ${h}, uma frequência de ${f}.`,
      inside: (lo, hi) => `Está dentro do intervalo de 95% [${lo}; ${hi}].`,
      outside: (lo, hi) => `Está fora do intervalo de 95% [${lo}; ${hi}]: isso acontece em menos de 5% das séries.`,
      longest: (n, side) => `Maior sequência: ${side} ${n} vezes seguidas.`,
      interval: (lo, hi) => `[${lo}; ${hi}]`,
      table: "A série, passo a passo", cols: ["Lançamentos", "Frequência", "Intervalo de 95%"],
      teachTitle: "Para a sala de aula",
      teach: [
        "A frequência relativa de caras é o número de caras dividido pelo número de lançamentos. Ela varia muito nos primeiros lançamentos e depois se estabiliza perto de 0,5: é a lei dos grandes números.",
        "A área sombreada é o intervalo de 95% da distribuição binomial: para um número de lançamentos dado, uma moeda honesta cai dentro dele em pelo menos 95% dos casos. Ele fica perto de 0,5 ± 1/√n. A curva pode sair dele por um instante: o intervalo vale para um número de lançamentos de cada vez, não para a curva inteira.",
        "Atividade: cada aluno faz uma série de 100 lançamentos e anota a frequência de caras. No quadro, contem as séries fora de [0,40; 0,60]: em média, menos de uma em 20. Baixe a série (.csv) para fazer o gráfico numa planilha.",
      ],
    },
  },
  de: {
    call: "Dein Tipp", noCall: "Kein Tipp", won: "Richtig getippt!", lost: "Diesmal nicht",
    flips: (n, s) => `${s} ${pl(n, "Wurf", "Würfe")}`,
    streak: (n, side) => `${n}-mal ${side} in Folge`, score: "Richtige Tipps", history: "Letzte Würfe", reset: "Neu starten",
    sound: "Ton an", soundOff: "Ton aus", key: "Leertaste", empty: "Deine Würfe erscheinen hier.", flipping: "In der Luft …",
    sides: "Die beiden Seiten der Münze", headsSide: "die Seite mit dem Kopf", tailsSide: "die Seite mit der 1",
    many: "Viele Würfe auf einmal", manyUnit: "Würfe", manyName: (s) => `${s}-mal werfen`,
    heads: (_n, s) => `${s}-mal Kopf`,
    band: (n, lo, hi) => `Bei ${n} Würfen zeigt eine faire Münze in mindestens 95 % der Fälle ${lo}- bis ${hi}-mal Kopf (Binomialverteilung).`,
    inBand: (h) => `Dein Ergebnis: ${h}, also in diesem Bereich.`,
    outBand: (h) => `Dein Ergebnis: ${h}, außerhalb dieses Bereichs (weniger als 5 % der Fälle).`,
    tagIn: "im Normalbereich", tagOut: "außerhalb des Normalbereichs", game: "Kopf oder Zahl",
    lab: {
      open: "Münzlabor: Häufigkeit als Kurve", close: "Labor schließen",
      title: "Münzlabor: die relative Häufigkeit von Kopf",
      lede: "Wirf 10-, 100- oder 1.000-mal: Die Kurve zeigt nach jedem Wurf den Anteil von Kopf.",
      add: "Hinzufügen", csv: "Serie herunterladen (.csv)", file: "kopf-oder-zahl",
      csvCols: ["Wurf", "Ergebnis", "Kopf bisher", "Relative Häufigkeit von Kopf"],
      empty: "Wirf 100-mal und sieh zu, wie sich die Häufigkeit einpendelt.",
      line: "Relative Häufigkeit von Kopf", band: "95-%-Bereich einer fairen Münze", axis: "Anzahl der Würfe",
      after: (n, h, f) => `Nach ${n} Würfen: ${h}, eine relative Häufigkeit von ${f}.`,
      inside: (lo, hi) => `Sie liegt im 95-%-Bereich [${lo}; ${hi}].`,
      outside: (lo, hi) => `Sie liegt außerhalb des 95-%-Bereichs [${lo}; ${hi}]: Das kommt in weniger als 5\u00A0% der Serien vor.`,
      longest: (n, side) => `Längste Serie: ${n}-mal ${side} in Folge.`,
      interval: (lo, hi) => `[${lo}; ${hi}]`,
      table: "Die Serie Schritt für Schritt", cols: ["Würfe", "Häufigkeit", "95-%-Bereich"],
      teachTitle: "Für den Unterricht",
      teach: [
        "Die relative Häufigkeit von Kopf ist die Anzahl der Würfe mit Kopf geteilt durch die Anzahl aller Würfe. Sie schwankt bei den ersten Würfen stark und pendelt sich dann bei 0,5 ein: das Gesetz der großen Zahlen.",
        "Die graue Fläche ist der 95-%-Bereich der Binomialverteilung: Bei einer festen Anzahl von Würfen landet eine faire Münze in mindestens 95\u00A0% der Fälle darin. Er liegt nahe bei 0,5 ± 1/√n. Die Kurve kann ihn kurz verlassen: Der Bereich gilt jeweils für eine feste Anzahl von Würfen, nicht für die ganze Kurve auf einmal.",
        "Aufgabe: Alle werfen 100-mal und notieren die relative Häufigkeit von Kopf. Zählt an der Tafel die Serien außerhalb von [0,40; 0,60]: im Schnitt weniger als eine von 20. Lade die Serie herunter (.csv), um sie in einer Tabellenkalkulation darzustellen.",
      ],
    },
  },
  it: {
    call: "La tua scelta", noCall: "Nessuna scelta", won: "Indovinato!", lost: "Stavolta no",
    flips: (n, s) => `${s} ${pl(n, "lancio", "lanci")}`,
    streak: (n, side) => `${side} ${n} volte di fila`, score: "Scelte indovinate", history: "Ultimi lanci", reset: "Ricomincia",
    sound: "Audio attivo", soundOff: "Audio disattivato", key: "Spazio", empty: "I tuoi lanci appariranno qui.", flipping: "In aria…",
    sides: "I due lati della moneta", headsSide: "il lato con la testa", tailsSide: "il lato con il numero 1",
    many: "Tanti lanci in una volta", manyUnit: "lanci", manyName: (s) => `Lancia ${s} volte`,
    heads: (n, s) => `${s} ${pl(n, "testa", "teste")}`,
    band: (n, lo, hi) => `Su ${n} lanci, una moneta equa fa testa da ${lo} a ${hi} volte in almeno il 95% dei casi (distribuzione binomiale).`,
    inBand: (h) => `Il tuo risultato: ${h}, dentro questo intervallo.`,
    outBand: (h) => `Il tuo risultato: ${h}, fuori da questo intervallo (meno del 5% dei casi).`,
    tagIn: "nell'intervallo", tagOut: "fuori dall'intervallo", game: "Testa o croce",
    lab: {
      open: "Laboratorio: grafico delle frequenze", close: "Chiudi il laboratorio",
      title: "Laboratorio: la frequenza di testa",
      lede: "Lancia la moneta 10, 100 o 1.000 volte: la curva segue la quota di teste dopo ogni lancio.",
      add: "Aggiungi", csv: "Scarica la serie (.csv)", file: "testa-o-croce",
      csvCols: ["Lancio", "Risultato", "Teste finora", "Frequenza di testa"],
      empty: "Lancia 100 volte per vedere la frequenza stabilizzarsi.",
      line: "Frequenza di testa", band: "Intervallo al 95% di una moneta equa", axis: "Numero di lanci",
      after: (n, h, f) => `Dopo ${n} lanci: ${h}, una frequenza di ${f}.`,
      inside: (lo, hi) => `È dentro l'intervallo al 95% [${lo}; ${hi}].`,
      outside: (lo, hi) => `È fuori dall'intervallo al 95% [${lo}; ${hi}]: succede in meno del 5% delle serie.`,
      longest: (n, side) => `Serie più lunga: ${side} ${n} volte di fila.`,
      interval: (lo, hi) => `[${lo}; ${hi}]`,
      table: "La serie, passo dopo passo", cols: ["Lanci", "Frequenza", "Intervallo al 95%"],
      teachTitle: "Per la classe",
      teach: [
        "La frequenza relativa di testa è il numero di teste diviso per il numero di lanci. Oscilla molto nei primi lanci, poi si stabilizza vicino a 0,5: è la legge dei grandi numeri.",
        "L'area grigia è l'intervallo al 95% della distribuzione binomiale: per un dato numero di lanci, una moneta equa vi cade in almeno il 95% dei casi. È vicino a 0,5 ± 1/√n. La curva può uscirne per un momento: l'intervallo vale per un numero di lanci alla volta, non per tutta la curva insieme.",
        "Attività: ogni alunno fa una serie di 100 lanci e annota la frequenza di testa. Alla lavagna, contate le serie fuori da [0,40; 0,60]: in media, meno di una su 20. Scarica la serie (.csv) per disegnarla in un foglio di calcolo.",
      ],
    },
  },
};

export const coinWords = (lang?: string): CoinWords => COIN_WORDS[(lang ?? "en").split("-")[0]] ?? COIN_WORDS.en;
