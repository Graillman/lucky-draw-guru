// Everything the yes or no wheel says (components/YesNoWheelIsland.tsx), in
// the six languages that have the page. Written the way each language says
// it, in the register of its page (vous in French, tu / du / você elsewhere).
//
// The lines of the gut check (feelLine) are deliberately modest: a reaction
// CAN be a clue; nothing here says the wheel, or we, know what the visitor
// wants.
import type { Answer } from "@/lib/yesNoDraw";

export type YnLang = "en" | "fr" | "es" | "pt" | "de" | "it";
/** What the visitor says they felt when the answer came. */
export type Feel = "relieved" | "disappointed" | "unsure";

export interface YesNoWords {
  /** The answers, as painted on the wheel and printed on the answer card. */
  words: Record<Answer, string>;
  spin: string;
  again: string;
  spinning: string;
  question: string;
  optional: string;
  /** A short question as an example, never a sentence that could be cut. */
  placeholder: string;
  options: string;
  /** Switch: its label names the ON state. */
  maybe: string;
  maybeNote: string;
  more: string;
  /** Switch under "More options", never on by default. */
  bestOf3: string;
  bestOf3Note: string;
  /** The launch button during a best of three: "{n}" is the spin being played. */
  spinOf: string;
  tally: string;
  reset: string;
  resetDone: string;
  undo: string;
  past: string;
  trust: string;
  trustLink: string;
  /** Name of the answer card, for screen readers. */
  answer: string;
  close: string;
  /** "{k}" is replaced by the key, drawn as a key. */
  keyHint: string;
  key: string;
  feelAsk: string;
  feel: Record<Feel, string>;
  feelLine: Record<Feel, string>;
  feelChange: string;
  /** The verdict card: an image made on the device, to save or to share. */
  cardTitle: string;
  /** Printed on the image, above the answer. */
  cardKicker: string;
  /** Checkbox, off by default: a question can be personal. */
  cardWithQuestion: string;
  cardNote: string;
  cardShare: string;
  cardSave: string;
  cardSaved: string;
}

const WORDS: Record<YnLang, YesNoWords> = {
  en: {
    words: { yes: "YES", no: "NO", maybe: "MAYBE" },
    spin: "Spin the wheel", again: "Spin again", spinning: "Spinning…",
    question: "Your question", optional: "optional", placeholder: "Should I go for it?",
    options: "Options",
    maybe: "Add “Maybe”", maybeNote: "Each answer then has one chance in three.",
    more: "More options", bestOf3: "Best of 3", spinOf: "Spin {n} of 3…",
    bestOf3Note: "Up to three spins: the first answer to come up twice wins. Yes or no only.",
    tally: "Tally", reset: "Reset", resetDone: "Tally reset", undo: "Undo", past: "Your last questions",
    trust: "Even odds, drawn in your browser. Your question never leaves this page.", trustLink: "How it works",
    answer: "The answer", close: "Close",
    keyHint: "Press {k} to spin", key: "Space",
    feelAsk: "Your first reaction?",
    feel: { relieved: "Relieved", disappointed: "Disappointed", unsure: "Not sure" },
    feelLine: {
      relieved: "Relief can be a clue: you may have been hoping for this answer. The wheel does not decide for you.",
      disappointed: "Disappointment can be a clue: you may have been hoping for a different answer. The wheel does not decide for you.",
      unsure: "No clear reaction can be a clue too: both answers may suit you. The wheel does not decide for you.",
    },
    feelChange: "Change",
    cardTitle: "Share the answer", cardKicker: "The wheel says",
    cardWithQuestion: "Print my question on the image",
    cardNote: "The image is made on your device: nothing is sent to us.",
    cardShare: "Share the image", cardSave: "Save the image", cardSaved: "Image saved.",
  },
  fr: {
    words: { yes: "OUI", no: "NON", maybe: "PEUT-ÊTRE" },
    spin: "Lancer la roue", again: "Relancer la roue", spinning: "La roue tourne…",
    question: "Votre question", optional: "facultatif", placeholder: "Je me lance ?",
    options: "Options",
    maybe: "Ajouter « peut-être »", maybeNote: "Chaque réponse a alors une chance sur trois.",
    more: "Plus d’options", bestOf3: "Au meilleur des 3", spinOf: "Lancer {n} sur 3…",
    bestOf3Note: "Trois lancers au plus : la première réponse qui sort deux fois l’emporte. Oui ou non seulement.",
    tally: "Compteur", reset: "Remettre à zéro", resetDone: "Compteur remis à zéro", undo: "Annuler", past: "Vos dernières questions",
    trust: "Chances égales, tirage fait dans votre navigateur. Votre question ne quitte pas cette page.", trustLink: "Comment ça marche",
    answer: "La réponse", close: "Fermer",
    keyHint: "Appuyez sur {k} pour lancer", key: "Espace",
    feelAsk: "Votre première réaction ?",
    feel: { relieved: "Soulagement", disappointed: "Déception", unsure: "Je ne sais pas" },
    feelLine: {
      relieved: "Le soulagement peut être un indice : vous espériez peut-être cette réponse. La roue ne décide pas à votre place.",
      disappointed: "La déception peut être un indice : vous espériez peut-être une autre réponse. La roue ne décide pas à votre place.",
      unsure: "Ne rien ressentir de net peut aussi être un indice : les deux réponses vous conviennent peut-être. La roue ne décide pas à votre place.",
    },
    feelChange: "Modifier",
    cardTitle: "Partager la réponse", cardKicker: "La roue a dit",
    cardWithQuestion: "Écrire ma question sur l’image",
    cardNote: "L’image est créée sur votre appareil\u202F: rien ne nous est envoyé.",
    cardShare: "Partager l’image", cardSave: "Enregistrer l’image", cardSaved: "Image enregistrée.",
  },
  es: {
    words: { yes: "SÍ", no: "NO", maybe: "QUIZÁS" },
    spin: "Girar la ruleta", again: "Girar de nuevo", spinning: "Girando…",
    question: "Tu pregunta", optional: "opcional", placeholder: "¿Me lanzo?",
    options: "Opciones",
    maybe: "Añadir «quizás»", maybeNote: "Cada respuesta tiene entonces una posibilidad entre tres.",
    more: "Más opciones", bestOf3: "Al mejor de 3", spinOf: "Giro {n} de 3…",
    bestOf3Note: "Hasta tres giros: gana la primera respuesta que salga dos veces. Solo sí o no.",
    tally: "Marcador", reset: "Reiniciar", resetDone: "Marcador reiniciado", undo: "Deshacer", past: "Tus últimas preguntas",
    trust: "Misma probabilidad, sorteo hecho en tu navegador. Tu pregunta no sale de esta página.", trustLink: "Cómo funciona",
    answer: "La respuesta", close: "Cerrar",
    keyHint: "Pulsa {k} para girar", key: "Espacio",
    feelAsk: "¿Tu primera reacción?",
    feel: { relieved: "Alivio", disappointed: "Decepción", unsure: "No lo sé" },
    feelLine: {
      relieved: "El alivio puede ser una pista: quizá esperabas esta respuesta. La ruleta no decide por ti.",
      disappointed: "La decepción puede ser una pista: quizá esperabas otra respuesta. La ruleta no decide por ti.",
      unsure: "No sentir nada claro también puede ser una pista: quizá te valen las dos respuestas. La ruleta no decide por ti.",
    },
    feelChange: "Cambiar",
    cardTitle: "Compartir la respuesta", cardKicker: "La ruleta dice",
    cardWithQuestion: "Poner mi pregunta en la imagen",
    cardNote: "La imagen se crea en tu dispositivo: no se nos envía nada.",
    cardShare: "Compartir la imagen", cardSave: "Guardar la imagen", cardSaved: "Imagen guardada.",
  },
  pt: {
    words: { yes: "SIM", no: "NÃO", maybe: "TALVEZ" },
    spin: "Girar a roleta", again: "Girar de novo", spinning: "Girando…",
    question: "Sua pergunta", optional: "opcional", placeholder: "Devo arriscar?",
    options: "Opções",
    maybe: "Adicionar “talvez”", maybeNote: "Cada resposta passa a ter uma chance em três.",
    more: "Mais opções", bestOf3: "Melhor de 3", spinOf: "Giro {n} de 3…",
    bestOf3Note: "Até três giros: vence a primeira resposta que sair duas vezes. Só sim ou não.",
    tally: "Placar", reset: "Zerar", resetDone: "Placar zerado", undo: "Desfazer", past: "Suas últimas perguntas",
    trust: "Chances iguais, sorteio feito no seu navegador. Sua pergunta não sai desta página.", trustLink: "Como funciona",
    answer: "A resposta", close: "Fechar",
    keyHint: "Aperte {k} para girar", key: "Espaço",
    feelAsk: "Sua primeira reação?",
    feel: { relieved: "Alívio", disappointed: "Decepção", unsure: "Não sei" },
    feelLine: {
      relieved: "O alívio pode ser uma pista: talvez você esperasse essa resposta. A roleta não decide por você.",
      disappointed: "A decepção pode ser uma pista: talvez você esperasse outra resposta. A roleta não decide por você.",
      unsure: "Não sentir nada claro também pode ser uma pista: talvez as duas respostas sirvam. A roleta não decide por você.",
    },
    feelChange: "Alterar",
    cardTitle: "Compartilhar a resposta", cardKicker: "A roleta disse",
    cardWithQuestion: "Colocar minha pergunta na imagem",
    cardNote: "A imagem é criada no seu aparelho: nada é enviado para nós.",
    cardShare: "Compartilhar a imagem", cardSave: "Salvar a imagem", cardSaved: "Imagem salva.",
  },
  de: {
    words: { yes: "JA", no: "NEIN", maybe: "VIELLEICHT" },
    spin: "Rad drehen", again: "Erneut drehen", spinning: "Dreht sich …",
    question: "Deine Frage", optional: "optional", placeholder: "Soll ich es wagen?",
    options: "Optionen",
    maybe: "Mit „Vielleicht“", maybeNote: "Jede Antwort hat dann eine Chance von einem Drittel.",
    more: "Weitere Optionen", bestOf3: "Best of 3", spinOf: "Drehung {n} von 3 …",
    bestOf3Note: "Bis zu drei Drehungen: Es gewinnt die Antwort, die zuerst zweimal kommt. Nur Ja oder Nein.",
    tally: "Zähler", reset: "Zurücksetzen", resetDone: "Zähler zurückgesetzt", undo: "Rückgängig", past: "Deine letzten Fragen",
    trust: "Gleiche Chancen, ausgelost in deinem Browser. Deine Frage verlässt diese Seite nicht.", trustLink: "So funktioniert’s",
    answer: "Die Antwort", close: "Schließen",
    keyHint: "{k} drücken, um zu drehen", key: "Leertaste",
    feelAsk: "Deine erste Reaktion?",
    feel: { relieved: "Erleichtert", disappointed: "Enttäuscht", unsure: "Weiß nicht" },
    feelLine: {
      relieved: "Erleichterung kann ein Hinweis sein: Vielleicht hast du auf diese Antwort gehofft. Das Rad entscheidet nicht für dich.",
      disappointed: "Enttäuschung kann ein Hinweis sein: Vielleicht hast du auf eine andere Antwort gehofft. Das Rad entscheidet nicht für dich.",
      unsure: "Auch keine klare Reaktion kann ein Hinweis sein: Vielleicht passen dir beide Antworten. Das Rad entscheidet nicht für dich.",
    },
    feelChange: "Ändern",
    cardTitle: "Antwort teilen", cardKicker: "Das Rad sagt",
    cardWithQuestion: "Meine Frage auf das Bild schreiben",
    cardNote: "Das Bild entsteht auf deinem Gerät: Nichts wird an uns gesendet.",
    cardShare: "Bild teilen", cardSave: "Bild speichern", cardSaved: "Bild gespeichert.",
  },
  it: {
    words: { yes: "SÌ", no: "NO", maybe: "FORSE" },
    spin: "Gira la ruota", again: "Gira di nuovo", spinning: "Sta girando…",
    question: "La tua domanda", optional: "facoltativo", placeholder: "Mi butto?",
    options: "Opzioni",
    maybe: "Aggiungi «forse»", maybeNote: "Ogni risposta ha allora una probabilità su tre.",
    more: "Altre opzioni", bestOf3: "Al meglio di 3", spinOf: "Giro {n} di 3…",
    bestOf3Note: "Fino a tre giri: vince la prima risposta che esce due volte. Solo sì o no.",
    tally: "Conteggio", reset: "Azzera", resetDone: "Conteggio azzerato", undo: "Annulla", past: "Le tue ultime domande",
    trust: "Stesse probabilità, estrazione fatta nel tuo browser. La tua domanda non lascia questa pagina.", trustLink: "Come funziona",
    answer: "La risposta", close: "Chiudi",
    keyHint: "Premi {k} per girare", key: "Spazio",
    feelAsk: "La tua prima reazione?",
    feel: { relieved: "Sollievo", disappointed: "Delusione", unsure: "Non lo so" },
    feelLine: {
      relieved: "Il sollievo può essere un indizio: forse speravi in questa risposta. La ruota non decide al posto tuo.",
      disappointed: "La delusione può essere un indizio: forse speravi in un’altra risposta. La ruota non decide al posto tuo.",
      unsure: "Anche non provare nulla di netto può essere un indizio: forse ti vanno bene entrambe le risposte. La ruota non decide al posto tuo.",
    },
    feelChange: "Cambia",
    cardTitle: "Condividi la risposta", cardKicker: "La ruota dice",
    cardWithQuestion: "Scrivi la mia domanda sull’immagine",
    cardNote: "L’immagine è creata sul tuo dispositivo: non ci viene inviato nulla.",
    cardShare: "Condividi l’immagine", cardSave: "Salva l’immagine", cardSaved: "Immagine salvata.",
  },
};

/**
 * Width of each answer in em, set in the wheel's typeface (weight 800, letter
 * spacing 0.02em), measured in the browser: the answer card gives the word the
 * largest size that fits. A word that is not listed counts 0.72em per letter.
 */
const WORD_EM: Record<string, number> = {
  YES: 1.91, NO: 1.53, MAYBE: 3.48, OUI: 1.89, NON: 2.31, "PEUT-ÊTRE": 5.57, "SÍ": 1, "QUIZÁS": 3.86,
  SIM: 1.89, "NÃO": 2.23, TALVEZ: 3.79, JA: 1.06, NEIN: 2.58, VIELLEICHT: 5.99, "SÌ": 1, FORSE: 3.24,
};
export const wordEm = (word: string): number => WORD_EM[word] ?? word.length * 0.72;

export const isYnLang = (l: string | undefined): l is YnLang => !!l && l in WORDS;
export const yesNoWords = (lang: string | undefined): YesNoWords => WORDS[isYnLang(lang) ? lang : "en"];
/** "Peut-être" from "PEUT-ÊTRE": the word as written in a sentence or a chip. */
export const sentenceCase = (word: string): string => word.charAt(0) + word.slice(1).toLocaleLowerCase();
