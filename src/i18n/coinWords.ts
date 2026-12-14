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
    tagIn: "dans la fourchette", tagOut: "hors de la fourchette",
  },
  en: {
    call: "Your call", noCall: "No call", won: "You called it!", lost: "Not this time",
    flips: (n, s) => `${s} ${pl(n, "flip", "flips")}`,
    streak: (n, side) => `${n} ${side} in a row`, score: "Calls won", history: "Last flips", reset: "Start over",
    sound: "Sound on", soundOff: "Sound off", key: "Space", empty: "Your flips will show here.", flipping: "In the air…",
    sides: "The two sides of the coin", headsSide: "the side with the head", tailsSide: "the side with the 1",
    many: "Many flips at once", manyUnit: "flips", manyName: (s) => `Flip ${s} times`,
    heads: (n, s) => `${s} ${pl(n, "head", "heads")}`,
    band: (n, lo, hi) => `Over ${n} flips, a fair coin lands heads ${lo} to ${hi} times in at least 95% of cases (binomial distribution).`,
    inBand: (h) => `You: ${h}, inside this range.`,
    outBand: (h) => `You: ${h}, outside this range (under 5% of cases).`,
    tagIn: "inside the fair range", tagOut: "outside the fair range",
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
    tagIn: "dentro del margen", tagOut: "fuera del margen",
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
    tagIn: "dentro da faixa", tagOut: "fora da faixa",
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
    tagIn: "im Normalbereich", tagOut: "außerhalb des Normalbereichs",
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
    tagIn: "nell'intervallo", tagOut: "fuori dall'intervallo",
  },
};

export const coinWords = (lang?: string): CoinWords => COIN_WORDS[(lang ?? "en").split("-")[0]] ?? COIN_WORDS.en;
