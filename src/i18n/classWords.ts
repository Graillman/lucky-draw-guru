// Words of the classes remembered on the device (components/ClassLists.tsx):
// the name wheels and the classroom picker, in the six languages of those
// pages, each in the register its page already uses: French "vous", German
// "du", Spanish "tú", Brazilian Portuguese "você", Italian "tu".

export interface ClassWords {
  /** The menu button while the page's own list is shown. */
  myClasses: string;
  /** The menu's name, for screen readers. */
  menu: string;
  yourClasses: string;
  /** The page's own list, which is not one of the classes. */
  quick: string;
  count: (n: number) => string;
  saveAs: string;
  saveAsHint: string;
  newClass: string;
  rename: string;
  remove: string;
  rotation: string;
  rotationHint: string;
  move: string;
  exportJson: string;
  exportCsv: string;
  exportLog: string;
  copyLink: string;
  copyLinkHint: string;
  importFile: string;
  importHint: string;
  /** Said plainly in the menu (and in the text under the tool). */
  privacy: string;
  nameLabel: string;
  namePlaceholder: string;
  save: string;
  cancel: string;
  /** The button that shows who is here today, in place of the list. */
  attendance: string;
  whoIsHere: string;
  rosterHint: string;
  everyoneHere: string;
  done: string;
  noNames: string;
  notPicked: (left: number, total: number) => string;
  present: (here: number, total: number) => string;
  away: (n: number) => string;
  newRound: string;
  roundDone: string;
  deleted: (name: string) => string;
  logCleared: string;
  imported: (n: number) => string;
  alreadyHere: string;
  nothingFound: string;
  linkCopied: string;
  fromLink: (name: string) => string;
  undo: string;
  /** Columns of the file of who was picked, and the header of the file of names. */
  csv: { class: string; name: string; date: string; time: string };
}

const EN: ClassWords = {
  myClasses: "My classes",
  menu: "Classes",
  yourClasses: "Your classes",
  quick: "Quick list (not a class)",
  count: (n) => (n === 1 ? "1 name" : `${n} names`),
  saveAs: "Save this list as a class",
  saveAsHint: "It will be here next time, on this device.",
  newClass: "New class",
  rename: "Rename",
  remove: "Delete this class",
  rotation: "Everyone once before anyone twice",
  rotationHint: "A name drawn sits out until everyone has had a turn.",
  move: "Move to another device",
  exportJson: "Download my classes (.json)",
  exportCsv: "Names of this class (.csv)",
  exportLog: "Who was picked (.csv)",
  copyLink: "Copy a link to this class",
  copyLinkHint: "The names travel after the # in the link: our server never receives them.",
  importFile: "Import a file",
  importHint: ".json saved here, or a list in .csv, .txt or .xlsx",
  privacy: "Your lists stay on this device. Nothing is sent to our server.",
  nameLabel: "Class name",
  namePlaceholder: "e.g. 5B, Monday stand-up",
  save: "Save",
  cancel: "Cancel",
  attendance: "Take attendance",
  whoIsHere: "Who's here today?",
  rosterHint: "Untick anyone who's away: they stay on the list, off the wheel for today.",
  everyoneHere: "Everyone's here",
  done: "Done",
  noNames: "Add names to the list first.",
  notPicked: (l, t) => `Not picked yet: ${l} / ${t}`,
  present: (h, t) => `Here today: ${h} / ${t}`,
  away: (n) => `${n} absent`,
  newRound: "Start a new round",
  roundDone: "Everyone has had a turn: new round.",
  deleted: (name) => `“${name}” deleted.`,
  logCleared: "Picks cleared.",
  imported: (n) => (n === 1 ? "1 class added." : `${n} classes added.`),
  alreadyHere: "These classes are already on this device.",
  nothingFound: "No class and no names in this file.",
  linkCopied: "Link copied.",
  fromLink: (name) => `Class “${name}” added from the link.`,
  undo: "Undo",
  csv: { class: "Class", name: "Name", date: "Date", time: "Time" },
};

const WORDS: Record<string, ClassWords> = {
  en: EN,
  fr: {
    myClasses: "Mes classes",
    menu: "Classes",
    yourClasses: "Vos classes",
    quick: "Liste libre (hors classe)",
    count: (n) => (n < 2 ? `${n} nom` : `${n} noms`),
    saveAs: "Enregistrer cette liste comme classe",
    saveAsHint: "Vous la retrouverez ici, sur cet appareil.",
    newClass: "Nouvelle classe",
    rename: "Renommer",
    remove: "Supprimer cette classe",
    rotation: "Chacun son tour",
    rotationHint: "Un nom tiré attend que tout le monde soit passé.",
    move: "Vers un autre appareil",
    exportJson: "Télécharger mes classes (.json)",
    exportCsv: "Noms de cette classe (.csv)",
    exportLog: "Qui a été tiré (.csv)",
    copyLink: "Copier un lien vers cette classe",
    copyLinkHint: "Les noms voyagent après le # du lien : notre serveur ne les reçoit jamais.",
    importFile: "Importer un fichier",
    importHint: ".json enregistré ici, ou une liste en .csv, .txt ou .xlsx",
    privacy: "Vos listes restent sur cet appareil. Rien n'est envoyé à notre serveur.",
    nameLabel: "Nom de la classe",
    namePlaceholder: "ex. : 5e B, réunion du lundi",
    save: "Enregistrer",
    cancel: "Annuler",
    attendance: "Faire l'appel",
    whoIsHere: "Qui est là aujourd'hui ?",
    rosterHint: "Décochez les absents : ils restent dans la liste, mais pas sur la roue aujourd'hui.",
    everyoneHere: "Tout le monde est là",
    done: "Terminé",
    noNames: "Ajoutez d'abord des noms à la liste.",
    notPicked: (l, t) => `Pas encore tirés : ${l} / ${t}`,
    present: (h, t) => `Présents : ${h} / ${t}`,
    away: (n) => (n < 2 ? `${n} absent` : `${n} absents`),
    newRound: "Commencer un nouveau tour",
    roundDone: "Tout le monde est passé : nouveau tour.",
    deleted: (name) => `« ${name} » supprimée.`,
    logCleared: "Tirages de la classe effacés.",
    imported: (n) => (n < 2 ? `${n} classe ajoutée.` : `${n} classes ajoutées.`),
    alreadyHere: "Ces classes sont déjà sur cet appareil.",
    nothingFound: "Aucune classe ni aucun nom dans ce fichier.",
    linkCopied: "Lien copié.",
    fromLink: (name) => `Classe « ${name} » ajoutée depuis le lien.`,
    undo: "Annuler",
    csv: { class: "Classe", name: "Nom", date: "Date", time: "Heure" },
  },
  es: {
    myClasses: "Mis clases",
    menu: "Clases",
    yourClasses: "Tus clases",
    quick: "Lista libre (sin clase)",
    count: (n) => (n === 1 ? "1 nombre" : `${n} nombres`),
    saveAs: "Guardar esta lista como clase",
    saveAsHint: "La encontrarás aquí la próxima vez, en este dispositivo.",
    newClass: "Nueva clase",
    rename: "Cambiar nombre",
    remove: "Eliminar esta clase",
    rotation: "Todos una vez antes de repetir",
    rotationHint: "Quien sale espera a que hayan salido todos.",
    move: "Llevar a otro dispositivo",
    exportJson: "Descargar mis clases (.json)",
    exportCsv: "Nombres de esta clase (.csv)",
    exportLog: "Quién ha salido (.csv)",
    copyLink: "Copiar un enlace a esta clase",
    copyLinkHint: "Los nombres van después del # del enlace: nuestro servidor nunca los recibe.",
    importFile: "Importar un archivo",
    importHint: ".json guardado aquí, o una lista en .csv, .txt o .xlsx",
    privacy: "Tus listas se quedan en este dispositivo. No se envía nada a nuestro servidor.",
    nameLabel: "Nombre de la clase",
    namePlaceholder: "p. ej., 2.º B, reunión del lunes",
    save: "Guardar",
    cancel: "Cancelar",
    attendance: "Pasar lista",
    whoIsHere: "¿Quién está hoy?",
    rosterHint: "Desmarca a quien falte: sigue en la lista, pero hoy no entra en la ruleta.",
    everyoneHere: "Están todos",
    done: "Listo",
    noNames: "Primero añade nombres a la lista.",
    notPicked: (l, t) => `Faltan por salir: ${l} / ${t}`,
    present: (h, t) => `Presentes: ${h} / ${t}`,
    away: (n) => (n === 1 ? "1 ausente" : `${n} ausentes`),
    newRound: "Empezar una nueva ronda",
    roundDone: "Ya han salido todos: nueva ronda.",
    deleted: (name) => `«${name}» eliminada.`,
    logCleared: "Historial de la clase borrado.",
    imported: (n) => (n === 1 ? "1 clase añadida." : `${n} clases añadidas.`),
    alreadyHere: "Estas clases ya están en este dispositivo.",
    nothingFound: "Este archivo no tiene ninguna clase ni ningún nombre.",
    linkCopied: "Enlace copiado.",
    fromLink: (name) => `Clase «${name}» añadida desde el enlace.`,
    undo: "Deshacer",
    csv: { class: "Clase", name: "Nombre", date: "Fecha", time: "Hora" },
  },
  pt: {
    myClasses: "Minhas turmas",
    menu: "Turmas",
    yourClasses: "Suas turmas",
    quick: "Lista avulsa (sem turma)",
    count: (n) => (n === 1 ? "1 nome" : `${n} nomes`),
    saveAs: "Salvar esta lista como turma",
    saveAsHint: "Ela vai estar aqui da próxima vez, neste aparelho.",
    newClass: "Nova turma",
    rename: "Renomear",
    remove: "Excluir esta turma",
    rotation: "Todos uma vez antes de repetir",
    rotationHint: "Quem foi sorteado espera até todos terem saído.",
    move: "Levar para outro aparelho",
    exportJson: "Baixar minhas turmas (.json)",
    exportCsv: "Nomes desta turma (.csv)",
    exportLog: "Quem foi sorteado (.csv)",
    copyLink: "Copiar um link desta turma",
    copyLinkHint: "Os nomes vão depois do # do link: nosso servidor nunca os recebe.",
    importFile: "Importar um arquivo",
    importHint: ".json salvo aqui, ou uma lista em .csv, .txt ou .xlsx",
    privacy: "Suas listas ficam neste aparelho. Nada é enviado ao nosso servidor.",
    nameLabel: "Nome da turma",
    namePlaceholder: "ex.: 7º B, reunião de segunda",
    save: "Salvar",
    cancel: "Cancelar",
    attendance: "Fazer chamada",
    whoIsHere: "Quem está aqui hoje?",
    rosterHint: "Desmarque quem faltou: continua na lista, mas fica fora da roleta hoje.",
    everyoneHere: "Todos presentes",
    done: "Pronto",
    noNames: "Primeiro adicione nomes à lista.",
    notPicked: (l, t) => `Ainda não sorteados: ${l} / ${t}`,
    present: (h, t) => `Presentes: ${h} / ${t}`,
    away: (n) => (n === 1 ? "1 ausente" : `${n} ausentes`),
    newRound: "Começar uma nova rodada",
    roundDone: "Todos já foram sorteados: nova rodada.",
    deleted: (name) => `“${name}” excluída.`,
    logCleared: "Histórico da turma apagado.",
    imported: (n) => (n === 1 ? "1 turma adicionada." : `${n} turmas adicionadas.`),
    alreadyHere: "Essas turmas já estão neste aparelho.",
    nothingFound: "Nenhuma turma e nenhum nome neste arquivo.",
    linkCopied: "Link copiado.",
    fromLink: (name) => `Turma “${name}” adicionada pelo link.`,
    undo: "Desfazer",
    csv: { class: "Turma", name: "Nome", date: "Data", time: "Hora" },
  },
  de: {
    myClasses: "Meine Klassen",
    menu: "Klassen",
    yourClasses: "Deine Klassen",
    quick: "Freie Liste (keine Klasse)",
    count: (n) => (n === 1 ? "1 Name" : `${n} Namen`),
    saveAs: "Diese Liste als Klasse speichern",
    saveAsHint: "Beim nächsten Mal ist sie hier, auf diesem Gerät.",
    newClass: "Neue Klasse",
    rename: "Umbenennen",
    remove: "Diese Klasse löschen",
    rotation: "Jeder kommt einmal dran",
    rotationHint: "Wer gezogen wurde, wartet, bis alle dran waren.",
    move: "Auf ein anderes Gerät",
    exportJson: "Meine Klassen herunterladen (.json)",
    exportCsv: "Namen dieser Klasse (.csv)",
    exportLog: "Wer gezogen wurde (.csv)",
    copyLink: "Link zu dieser Klasse kopieren",
    copyLinkHint: "Die Namen stehen im Link hinter dem #: Unser Server bekommt sie nie.",
    importFile: "Datei importieren",
    importHint: ".json von hier oder eine Liste als .csv, .txt oder .xlsx",
    privacy: "Deine Listen bleiben auf diesem Gerät. Nichts wird an unseren Server gesendet.",
    nameLabel: "Name der Klasse",
    namePlaceholder: "z. B. 7b, Montagsrunde",
    save: "Speichern",
    cancel: "Abbrechen",
    attendance: "Anwesenheit",
    whoIsHere: "Wer ist heute da?",
    rosterHint: "Nimm den Haken bei allen weg, die fehlen: Sie bleiben in der Liste, sind heute aber nicht auf dem Rad.",
    everyoneHere: "Alle da",
    done: "Fertig",
    noNames: "Füg zuerst Namen in die Liste ein.",
    notPicked: (l, t) => `Noch nicht dran: ${l} / ${t}`,
    present: (h, t) => `Anwesend: ${h} / ${t}`,
    away: (n) => `${n} abwesend`,
    newRound: "Neue Runde starten",
    roundDone: "Alle waren dran: neue Runde.",
    deleted: (name) => `„${name}“ gelöscht.`,
    logCleared: "Verlauf der Klasse gelöscht.",
    imported: (n) => (n === 1 ? "1 Klasse hinzugefügt." : `${n} Klassen hinzugefügt.`),
    alreadyHere: "Diese Klassen sind schon auf diesem Gerät.",
    nothingFound: "In dieser Datei ist keine Klasse und kein Name.",
    linkCopied: "Link kopiert.",
    fromLink: (name) => `Klasse „${name}“ aus dem Link hinzugefügt.`,
    undo: "Rückgängig",
    csv: { class: "Klasse", name: "Name", date: "Datum", time: "Uhrzeit" },
  },
  it: {
    myClasses: "Le mie classi",
    menu: "Classi",
    yourClasses: "Le tue classi",
    quick: "Elenco libero (senza classe)",
    count: (n) => (n === 1 ? "1 nome" : `${n} nomi`),
    saveAs: "Salva questo elenco come classe",
    saveAsHint: "La ritrovi qui la prossima volta, su questo dispositivo.",
    newClass: "Nuova classe",
    rename: "Rinomina",
    remove: "Elimina questa classe",
    rotation: "Tutti una volta prima di ripetere",
    rotationHint: "Chi è stato estratto aspetta che escano tutti.",
    move: "Su un altro dispositivo",
    exportJson: "Scarica le mie classi (.json)",
    exportCsv: "Nomi di questa classe (.csv)",
    exportLog: "Chi è stato estratto (.csv)",
    copyLink: "Copia un link a questa classe",
    copyLinkHint: "I nomi viaggiano dopo il # del link: il nostro server non li riceve mai.",
    importFile: "Importa un file",
    importHint: ".json salvato qui, o un elenco in .csv, .txt o .xlsx",
    privacy: "I tuoi elenchi restano su questo dispositivo. Nulla viene inviato al nostro server.",
    nameLabel: "Nome della classe",
    namePlaceholder: "es. 3ª B, riunione del lunedì",
    save: "Salva",
    cancel: "Annulla",
    attendance: "Fai l'appello",
    whoIsHere: "Chi c'è oggi?",
    rosterHint: "Togli la spunta a chi è assente: resta nell'elenco, ma oggi non è sulla ruota.",
    everyoneHere: "Ci sono tutti",
    done: "Fatto",
    noNames: "Prima aggiungi dei nomi all'elenco.",
    notPicked: (l, t) => `Non ancora estratti: ${l} / ${t}`,
    present: (h, t) => `Presenti: ${h} / ${t}`,
    away: (n) => (n === 1 ? "1 assente" : `${n} assenti`),
    newRound: "Inizia un nuovo giro",
    roundDone: "Sono usciti tutti: nuovo giro.",
    deleted: (name) => `«${name}» eliminata.`,
    logCleared: "Storico della classe cancellato.",
    imported: (n) => (n === 1 ? "1 classe aggiunta." : `${n} classi aggiunte.`),
    alreadyHere: "Queste classi sono già su questo dispositivo.",
    nothingFound: "In questo file non c'è nessuna classe e nessun nome.",
    linkCopied: "Link copiato.",
    fromLink: (name) => `Classe «${name}» aggiunta dal link.`,
    undo: "Annulla",
    csv: { class: "Classe", name: "Nome", date: "Data", time: "Ora" },
  },
};

/** The words in a page's language ("fr", "pt-BR"…); English for a language not here. */
export const classWords = (lang?: string): ClassWords => WORDS[(lang ?? "en").split("-")[0].toLowerCase()] ?? EN;
