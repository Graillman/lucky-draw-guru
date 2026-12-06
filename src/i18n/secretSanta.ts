// Words of the Secret Santa generator (components/SecretSantaIsland.tsx), one
// set per language. The page around the tool has its own texts in
// data/secretSantaPages.ts.

export type SantaLang = "en" | "fr" | "es" | "pt" | "de" | "it" | "nl" | "pl" | "tr" | "ru" | "uk" | "cs" | "sv" | "ro";

export interface SantaStrings {
  /** BCP 47 tag used to write dates. */
  locale: string;
  tabGroup: string;
  tabLinks: string;
  namesLabel: string;
  namesHint: string;
  count: (n: number) => string;
  needThree: string;
  duplicate: (name: string) => string;
  tooMany: (max: number) => string;
  rulesTitle: string;
  exclTitle: string;
  exclHint: string;
  /** Read aloud for the two lists of an exclusion. */
  exclGiver: string;
  exclReceiver: string;
  /** Between the two names: "Ana [must not draw] Ben". */
  exclMid: string;
  exclBoth: string;
  exclAdd: string;
  exclRemove: (a: string, b: string) => string;
  exclEmpty: string;
  noSwaps: string;
  detailsTitle: string;
  detailsHint: string;
  fTitle: string;
  fTitlePh: string;
  fBudget: string;
  fBudgetPh: string;
  fDate: string;
  fNote: string;
  fNotePh: string;
  draw: string;
  drawFoot: string;
  /** Hub of the organiser's wheel: [word, line under it, label read aloud]. */
  hub: [string, string, string];
  impossible: string;
  hard: string;
  doneBanner: string;
  doneCount: (n: number) => string;
  doneText: string;
  goLinks: string;
  close: string;
  linksIntro: string;
  sentCount: (sent: number, n: number) => string;
  send: string;
  copy: string;
  copied: string;
  whatsapp: string;
  email: string;
  showHere: string;
  markSent: (name: string) => string;
  sentTag: string;
  message: (name: string, title: string, url: string) => string;
  mailSubject: (title: string) => string;
  redraw: string;
  redrawWarn: string;
  redrawYes: string;
  cancel: string;
  spoilerTitle: string;
  spoilerWarn: string;
  spoilerShow: string;
  /** "Ana [gives to] Ben" */
  arrow: string;
  startOver: string;
  startOverWarn: string;
  startOverYes: string;
  stale: string;
  drawnAt: (when: string) => string;
  noLinksYet: string;
  rvKicker: string;
  rvFor: (name: string) => string;
  rvLead: string;
  rvSpin: (name: string) => string;
  rvNotYou: (name: string) => string;
  rvSkip: string;
  rvHub: [string, string, string];
  rvBanner: string;
  rvSecret: string;
  rvBudget: string;
  rvDate: string;
  rvNote: string;
  rvHide: string;
  rvHidden: string;
  rvAgain: string;
  rvOwn: string;
  rvOwnText: string;
  rvBadTitle: string;
  rvBadText: string;
  hoTitle: (name: string) => string;
  hoBack: string;
  hoDone: string;
  /** The wishes each person writes before the draw (shown to the one who draws them). */
  wishesTitle: string;
  wishesHint: string;
  wishPh: string;
  /** Read aloud for the field of one person. */
  wishFor: (name: string) => string;
  /** On the tag of the person who drew them. */
  rvWish: string;
  /** Days left before the exchange (n ≥ 0). */
  rvDays: (n: number) => string;
  rvCalendar: string;
  /** Under the tag, where the page has gift ideas: it closes the tag and goes to them. */
  rvIdeas: string;
  /** In the calendar event: the private link, then the reminder two days before. */
  icsLink: string;
  icsAlarm: string;
  groupCopy: string;
  groupCopied: string;
  /** One message for the group's chat: the draw is done, the rules (budget, date). */
  groupMessage: (title: string, budget: string, when: string, n: number) => string;
  /** Names on the wheel before anything is typed (never drawn). */
  examples: string[];
}

const en: SantaStrings = {
  locale: "en",
  tabGroup: "Group",
  tabLinks: "Links",
  namesLabel: "Names",
  namesHint: "One per line.",
  count: (n) => `${n} name${n === 1 ? "" : "s"}`,
  needThree: "Add at least 3 names. With 2, each person would know who drew them.",
  duplicate: (name) => `“${name}” is written twice. Add a surname or an initial to tell them apart.`,
  tooMany: (max) => `This draw takes up to ${max} names.`,
  rulesTitle: "Rules (optional)",
  exclTitle: "Who must not draw whom",
  exclHint: "Couples, people of the same household, a manager and their team.",
  exclGiver: "Person who gives",
  exclReceiver: "Person they must not draw",
  exclMid: "must not draw",
  exclBoth: "and the other way round",
  exclAdd: "Add",
  exclRemove: (a, b) => `Remove the rule ${a} – ${b}`,
  exclEmpty: "Write the names first: the rules are chosen from them.",
  noSwaps: "No two people draw each other",
  detailsTitle: "Event details (optional)",
  detailsHint: "Shown to each person with the name they drew.",
  fTitle: "Event name",
  fTitlePh: "Office party",
  fBudget: "Budget",
  fBudgetPh: "$20",
  fDate: "Date of the exchange",
  fNote: "Message to everyone",
  fNotePh: "Gifts under the tree by Friday.",
  draw: "Draw names",
  drawFoot: "The draw happens in your browser. You will not see who gives to whom.",
  hub: ["DRAW", "the names", "Draw the names"],
  impossible: "These rules leave no possible draw: someone has nobody left to give to. Remove a rule and draw again.",
  hard: "No draw was found with these rules. Remove a rule and draw again.",
  doneBanner: "Draw done",
  doneCount: (n) => `${n} names drawn`,
  doneText: "Nobody drew their own name, and you have not seen who gives to whom.",
  goLinks: "Send the links",
  close: "Close",
  linksIntro: "Send each person their own link. A link shows one name: do not open the others’.",
  sentCount: (sent, n) => `${sent} of ${n} sent`,
  send: "Send",
  copy: "Copy",
  copied: "Copied",
  whatsapp: "WhatsApp",
  email: "Email",
  showHere: "Show here",
  markSent: (name) => `${name}: link sent`,
  sentTag: "Sent",
  message: (name, title, url) =>
    `Hi ${name}! Your Secret Santa draw${title ? ` for ${title}` : ""} is ready. Open this link to see who you are giving a gift to, and keep it secret: ${url}`,
  mailSubject: (title) => `Your Secret Santa draw${title ? `: ${title}` : ""}`,
  redraw: "Draw again",
  redrawWarn: "A new draw changes every name. Links already sent will no longer match: everyone will need their new link.",
  redrawYes: "Yes, draw again",
  cancel: "Cancel",
  spoilerTitle: "See who gives to whom",
  spoilerWarn: "This spoils the surprise for you. Useful if someone drops out or loses their link.",
  spoilerShow: "Show the full draw",
  arrow: "gives to",
  startOver: "Start over",
  startOverWarn: "The names, the rules and the draw will be erased from this browser.",
  startOverYes: "Yes, erase everything",
  stale: "The group has changed since this draw. Draw again to take the changes into account.",
  drawnAt: (when) => `Draw of ${when}`,
  noLinksYet: "The links appear here once the names are drawn.",
  rvKicker: "Secret Santa",
  rvFor: (name) => `${name}, your draw is ready`,
  rvLead: "Spin the wheel to find out who you are giving a gift to.",
  rvSpin: (name) => `I’m ${name}: spin the wheel`,
  rvNotYou: (name) => `Not ${name}? This link is theirs: please close this page.`,
  rvSkip: "Show the name without spinning",
  rvHub: ["SPIN", "to reveal", "Spin the wheel to reveal the name"],
  rvBanner: "You give a gift to",
  rvSecret: "Keep it secret until the exchange.",
  rvBudget: "Budget",
  rvDate: "Date",
  rvNote: "From the organizer",
  rvHide: "Hide the name",
  rvHidden: "The name is hidden.",
  rvAgain: "Show the name again",
  rvOwn: "Organize your own Secret Santa",
  rvOwnText: "Free, no email, no sign-up.",
  rvBadTitle: "This link is incomplete",
  rvBadText: "Part of it was lost on the way. Ask the organizer to send it again, and open it from the message you received.",
  hoTitle: (name) => `Hand this device to ${name}`,
  hoBack: "Back to the links",
  hoDone: "Hide and go back to the list",
  wishesTitle: "Wishes (optional)",
  wishesHint: "What each person would like. Whoever draws them sees it with their name.",
  wishPh: "A book, tea, nothing to eat…",
  wishFor: (name) => `Wishes of ${name}`,
  rvWish: "Their wishes",
  rvDays: (n) => (n === 0 ? "It's today" : n === 1 ? "It's tomorrow" : `${n} days to go`),
  rvCalendar: "Add to my calendar",
  rvIdeas: "Need gift ideas?",
  icsLink: "Your private link (keep it to yourself)",
  icsAlarm: "Time to get your Secret Santa gift",
  groupCopy: "Copy a message for the group",
  groupCopied: "Message copied",
  groupMessage: (title, budget, when, n) =>
    `The Secret Santa draw${title ? ` “${title}”` : ""} is done: ${n} names. Each of you will get a private link that shows one name, the person you give a gift to.${budget ? ` Budget: ${budget}.` : ""}${when ? ` Exchange: ${when}.` : ""} Keep it secret!`,
  examples: ["Ana", "Ben", "Chloé", "David", "Emma", "Farid", "Grace", "Hugo"],
};

// French: « vous », narrow no-break spaces before ? ! : ; and inside « ».
const fr: SantaStrings = {
  locale: "fr",
  tabGroup: "Groupe",
  tabLinks: "Liens",
  namesLabel: "Prénoms",
  namesHint: "Un par ligne.",
  count: (n) => `${n} prénom${n > 1 ? "s" : ""}`,
  needThree: "Ajoutez au moins 3 prénoms. À 2, chacun saurait qui l’a tiré.",
  duplicate: (name) => `« ${name} » est écrit deux fois. Ajoutez un nom ou une initiale pour les distinguer.`,
  tooMany: (max) => `Ce tirage accepte jusqu’à ${max} prénoms.`,
  rulesTitle: "Règles (facultatif)",
  exclTitle: "Qui ne doit pas tirer qui",
  exclHint: "Couples, personnes du même foyer, un responsable et son équipe.",
  exclGiver: "Personne qui offre",
  exclReceiver: "Personne qu’elle ne doit pas tirer",
  exclMid: "ne doit pas tirer",
  exclBoth: "et inversement",
  exclAdd: "Ajouter",
  exclRemove: (a, b) => `Retirer la règle ${a} – ${b}`,
  exclEmpty: "Écrivez d’abord les prénoms : les règles se choisissent parmi eux.",
  noSwaps: "Deux personnes ne se tirent pas l’une l’autre",
  detailsTitle: "Détails de l’événement (facultatif)",
  detailsHint: "Affichés à chaque personne avec le prénom qu’elle a tiré.",
  fTitle: "Nom de l’événement",
  fTitlePh: "Noël du bureau",
  fBudget: "Budget",
  fBudgetPh: "20 €",
  fDate: "Date de l’échange",
  fNote: "Message pour tout le monde",
  fNotePh: "Cadeaux sous le sapin avant vendredi.",
  draw: "Lancer le tirage",
  drawFoot: "Le tirage se fait dans votre navigateur. Vous ne verrez pas qui offre à qui.",
  hub: ["TIRER", "les prénoms", "Lancer le tirage"],
  impossible: "Ces règles ne laissent aucun tirage possible : quelqu’un n’a plus personne à qui offrir. Retirez une règle et relancez.",
  hard: "Aucun tirage trouvé avec ces règles. Retirez une règle et relancez.",
  doneBanner: "Tirage fait",
  doneCount: (n) => `${n} prénoms tirés`,
  doneText: "Personne n’a tiré son propre prénom, et vous n’avez pas vu qui offre à qui.",
  goLinks: "Envoyer les liens",
  close: "Fermer",
  linksIntro: "Envoyez à chaque personne son lien. Un lien montre un seul prénom : n’ouvrez pas ceux des autres.",
  sentCount: (sent, n) => `${sent} sur ${n} envoyé${sent > 1 ? "s" : ""}`,
  send: "Envoyer",
  copy: "Copier",
  copied: "Copié",
  whatsapp: "WhatsApp",
  email: "E-mail",
  showHere: "Montrer ici",
  markSent: (name) => `${name} : lien envoyé`,
  sentTag: "Envoyé",
  message: (name, title, url) =>
    `Bonjour ${name} ! Le tirage du Secret Santa${title ? ` « ${title} »` : ""} est fait. Ce lien montre à qui offrir un cadeau, à garder secret : ${url}`,
  mailSubject: (title) => `Tirage du Secret Santa${title ? ` : ${title}` : ""}`,
  redraw: "Refaire le tirage",
  redrawWarn: "Un nouveau tirage change tous les prénoms. Les liens déjà envoyés ne seront plus bons : chacun devra recevoir son nouveau lien.",
  redrawYes: "Oui, refaire le tirage",
  cancel: "Annuler",
  spoilerTitle: "Voir qui offre à qui",
  spoilerWarn: "Vous perdez la surprise. Utile si quelqu’un se désiste ou perd son lien.",
  spoilerShow: "Afficher tout le tirage",
  arrow: "offre à",
  startOver: "Tout effacer",
  startOverWarn: "Les prénoms, les règles et le tirage seront effacés de ce navigateur.",
  startOverYes: "Oui, tout effacer",
  stale: "Le groupe a changé depuis ce tirage. Refaites le tirage pour en tenir compte.",
  drawnAt: (when) => `Tirage du ${when}`,
  noLinksYet: "Les liens apparaissent ici une fois le tirage fait.",
  rvKicker: "Secret Santa",
  rvFor: (name) => `${name}, votre tirage est prêt`,
  rvLead: "Faites tourner la roue pour découvrir à qui vous offrez un cadeau.",
  rvSpin: (name) => `Je suis ${name} : lancer la roue`,
  rvNotYou: (name) => `Vous n’êtes pas ${name} ? Ce lien est le sien : fermez cette page.`,
  rvSkip: "Afficher le prénom sans la roue",
  rvHub: ["LANCER", "pour découvrir", "Lancer la roue pour découvrir le prénom"],
  rvBanner: "Vous offrez à",
  rvSecret: "Gardez le secret jusqu’à l’échange.",
  rvBudget: "Budget",
  rvDate: "Date",
  rvNote: "Mot de l’organisateur",
  rvHide: "Cacher le prénom",
  rvHidden: "Le prénom est caché.",
  rvAgain: "Revoir le prénom",
  rvOwn: "Organiser votre propre Secret Santa",
  rvOwnText: "Gratuit, sans e-mail, sans inscription.",
  rvBadTitle: "Ce lien est incomplet",
  rvBadText: "Une partie s’est perdue en route. Demandez à l’organisateur de vous le renvoyer, et ouvrez-le depuis le message reçu.",
  hoTitle: (name) => `Passez l’appareil à ${name}`,
  hoBack: "Retour aux liens",
  hoDone: "Cacher et revenir à la liste",
  wishesTitle: "Envies de chacun (facultatif)",
  wishesHint: "Ce que chacun aimerait recevoir. La personne qui le tire le lira avec son prénom.",
  wishPh: "Un livre, du thé, rien qui se mange…",
  wishFor: (name) => `Envies de ${name}`,
  rvWish: "Ses envies",
  rvDays: (n) => (n === 0 ? "C’est aujourd’hui" : n === 1 ? "C’est demain" : `Plus que ${n} jours`),
  rvCalendar: "Ajouter à mon agenda",
  rvIdeas: "Besoin d’idées de cadeaux ?",
  icsLink: "Votre lien privé (à garder pour vous)",
  icsAlarm: "Pensez à votre cadeau Secret Santa",
  groupCopy: "Copier un message pour le groupe",
  groupCopied: "Message copié",
  groupMessage: (title, budget, when, n) =>
    `Le tirage du Secret Santa${title ? ` « ${title} »` : ""} est fait : ${n} prénoms. Chacun va recevoir un lien privé qui montre un seul prénom, celui de la personne à qui offrir un cadeau.${budget ? ` Budget : ${budget}.` : ""}${when ? ` Échange le ${when}.` : ""} Gardez le secret !`,
  examples: ["Léa", "Hugo", "Chloé", "Nathan", "Emma", "Karim", "Inès", "Louis"],
};

const es: SantaStrings = {
  locale: "es",
  tabGroup: "Grupo",
  tabLinks: "Enlaces",
  namesLabel: "Nombres",
  namesHint: "Uno por línea.",
  count: (n) => `${n} nombre${n === 1 ? "" : "s"}`,
  needThree: "Añade al menos 3 nombres. Con 2, cada persona sabría quién le regala.",
  duplicate: (name) => `«${name}» está escrito dos veces. Añade un apellido o una inicial para distinguirlos.`,
  tooMany: (max) => `Este sorteo admite hasta ${max} nombres.`,
  rulesTitle: "Reglas (opcional)",
  exclTitle: "Quién no puede regalar a quién",
  exclHint: "Parejas, personas de la misma casa, un jefe y su equipo.",
  exclGiver: "Persona que regala",
  exclReceiver: "Persona que no le puede tocar",
  exclMid: "no puede regalar a",
  exclBoth: "y viceversa",
  exclAdd: "Añadir",
  exclRemove: (a, b) => `Quitar la regla ${a} – ${b}`,
  exclEmpty: "Escribe primero los nombres: las reglas se eligen entre ellos.",
  noSwaps: "Dos personas no se regalan entre sí",
  detailsTitle: "Datos del evento (opcional)",
  detailsHint: "Cada persona los ve junto al nombre que le ha tocado.",
  fTitle: "Nombre del evento",
  fTitlePh: "Cena de Navidad",
  fBudget: "Presupuesto",
  fBudgetPh: "20 €",
  fDate: "Fecha del intercambio",
  fNote: "Mensaje para todos",
  fNotePh: "Los regalos, bajo el árbol antes del viernes.",
  draw: "Hacer el sorteo",
  drawFoot: "El sorteo se hace en tu navegador. No verás quién regala a quién.",
  hub: ["SORTEAR", "los nombres", "Hacer el sorteo"],
  impossible: "Con estas reglas no hay ningún sorteo posible: alguien se queda sin nadie a quien regalar. Quita una regla y vuelve a sortear.",
  hard: "No se ha encontrado ningún sorteo con estas reglas. Quita una regla y vuelve a sortear.",
  doneBanner: "Sorteo hecho",
  doneCount: (n) => `${n} nombres sorteados`,
  doneText: "A nadie le ha tocado su propio nombre, y tú no has visto quién regala a quién.",
  goLinks: "Enviar los enlaces",
  close: "Cerrar",
  linksIntro: "Envía a cada persona su enlace. Cada enlace muestra un solo nombre: no abras los de los demás.",
  sentCount: (sent, n) => `${sent} de ${n} enviado${sent === 1 ? "" : "s"}`,
  send: "Enviar",
  copy: "Copiar",
  copied: "Copiado",
  whatsapp: "WhatsApp",
  email: "Correo",
  showHere: "Mostrar aquí",
  markSent: (name) => `${name}: enlace enviado`,
  sentTag: "Enviado",
  message: (name, title, url) =>
    `¡Hola, ${name}! Ya está hecho el sorteo del amigo invisible${title ? ` «${title}»` : ""}. Abre este enlace para descubrir a quién le regalas, y guarda el secreto: ${url}`,
  mailSubject: (title) => `Sorteo del amigo invisible${title ? `: ${title}` : ""}`,
  redraw: "Repetir el sorteo",
  redrawWarn: "Un nuevo sorteo cambia todos los nombres. Los enlaces ya enviados dejarán de valer: cada persona necesitará su nuevo enlace.",
  redrawYes: "Sí, repetir el sorteo",
  cancel: "Cancelar",
  spoilerTitle: "Ver quién regala a quién",
  spoilerWarn: "Te quedas sin sorpresa. Útil si alguien se da de baja o pierde su enlace.",
  spoilerShow: "Mostrar todo el sorteo",
  arrow: "regala a",
  startOver: "Borrar todo",
  startOverWarn: "Los nombres, las reglas y el sorteo se borrarán de este navegador.",
  startOverYes: "Sí, borrar todo",
  stale: "El grupo ha cambiado desde este sorteo. Repite el sorteo para tenerlo en cuenta.",
  drawnAt: (when) => `Sorteo del ${when}`,
  noLinksYet: "Los enlaces aparecen aquí cuando se hace el sorteo.",
  rvKicker: "Amigo invisible",
  rvFor: (name) => `${name}, tu sorteo está listo`,
  rvLead: "Gira la ruleta para descubrir a quién le regalas.",
  rvSpin: (name) => `Soy ${name}: girar la ruleta`,
  rvNotYou: (name) => `¿No eres ${name}? Este enlace es suyo: cierra esta página.`,
  rvSkip: "Ver el nombre sin girar",
  rvHub: ["GIRAR", "para descubrir", "Girar la ruleta para descubrir el nombre"],
  rvBanner: "Le regalas a",
  rvSecret: "Guarda el secreto hasta el intercambio.",
  rvBudget: "Presupuesto",
  rvDate: "Fecha",
  rvNote: "Mensaje del organizador",
  rvHide: "Ocultar el nombre",
  rvHidden: "El nombre está oculto.",
  rvAgain: "Ver el nombre otra vez",
  rvOwn: "Organiza tu propio amigo invisible",
  rvOwnText: "Gratis, sin correo y sin registro.",
  rvBadTitle: "Este enlace está incompleto",
  rvBadText: "Una parte se ha perdido por el camino. Pide al organizador que te lo envíe de nuevo y ábrelo desde el mensaje recibido.",
  hoTitle: (name) => `Pásale el dispositivo a ${name}`,
  hoBack: "Volver a los enlaces",
  hoDone: "Ocultar y volver a la lista",
  wishesTitle: "Deseos de cada uno (opcional)",
  wishesHint: "Lo que a cada persona le gustaría recibir. Quien la saque lo verá junto a su nombre.",
  wishPh: "Un libro, té, nada de comida…",
  wishFor: (name) => `Deseos de ${name}`,
  rvWish: "Sus deseos",
  rvDays: (n) => (n === 0 ? "Es hoy" : n === 1 ? "Es mañana" : `Faltan ${n} días`),
  rvCalendar: "Añadir a mi calendario",
  rvIdeas: "¿Necesitas ideas de regalo?",
  icsLink: "Tu enlace privado (guárdalo para ti)",
  icsAlarm: "Acuérdate del regalo del amigo invisible",
  groupCopy: "Copiar un mensaje para el grupo",
  groupCopied: "Mensaje copiado",
  groupMessage: (title, budget, when, n) =>
    `¡El sorteo del amigo invisible${title ? ` «${title}»` : ""} está hecho! ${n} nombres. Cada uno recibirá un enlace privado que muestra un solo nombre: el de la persona a quien regala.${budget ? ` Presupuesto: ${budget}.` : ""}${when ? ` Intercambio: ${when}.` : ""} ¡Que nadie lo cuente!`,
  examples: ["Lucía", "Hugo", "Martina", "Pablo", "Sofía", "Daniel", "Valeria", "Mateo"],
};

// Brazilian Portuguese.
const pt: SantaStrings = {
  locale: "pt-BR",
  tabGroup: "Grupo",
  tabLinks: "Links",
  namesLabel: "Nomes",
  namesHint: "Um por linha.",
  count: (n) => `${n} nome${n === 1 ? "" : "s"}`,
  needThree: "Adicione pelo menos 3 nomes. Com 2, cada pessoa saberia quem a tirou.",
  duplicate: (name) => `“${name}” está escrito duas vezes. Adicione um sobrenome ou uma inicial para diferenciar.`,
  tooMany: (max) => `Este sorteio aceita até ${max} nomes.`,
  rulesTitle: "Regras (opcional)",
  exclTitle: "Quem não pode tirar quem",
  exclHint: "Casais, pessoas da mesma casa, um chefe e sua equipe.",
  exclGiver: "Pessoa que presenteia",
  exclReceiver: "Pessoa que ela não pode tirar",
  exclMid: "não pode tirar",
  exclBoth: "e vice-versa",
  exclAdd: "Adicionar",
  exclRemove: (a, b) => `Remover a regra ${a} – ${b}`,
  exclEmpty: "Escreva primeiro os nomes: as regras são escolhidas entre eles.",
  noSwaps: "Duas pessoas não tiram uma à outra",
  detailsTitle: "Detalhes do evento (opcional)",
  detailsHint: "Aparecem para cada pessoa junto com o nome que ela tirou.",
  fTitle: "Nome do evento",
  fTitlePh: "Confraternização da empresa",
  fBudget: "Valor do presente",
  fBudgetPh: "R$ 50",
  fDate: "Data da troca",
  fNote: "Mensagem para todos",
  fNotePh: "Presentes embaixo da árvore até sexta.",
  draw: "Fazer o sorteio",
  drawFoot: "O sorteio é feito no seu navegador. Você não verá quem tirou quem.",
  hub: ["SORTEAR", "os nomes", "Fazer o sorteio"],
  impossible: "Com essas regras não existe sorteio possível: alguém ficou sem ninguém para presentear. Remova uma regra e sorteie de novo.",
  hard: "Nenhum sorteio foi encontrado com essas regras. Remova uma regra e sorteie de novo.",
  doneBanner: "Sorteio feito",
  doneCount: (n) => `${n} nomes sorteados`,
  doneText: "Ninguém tirou o próprio nome, e você não viu quem tirou quem.",
  goLinks: "Enviar os links",
  close: "Fechar",
  linksIntro: "Envie a cada pessoa o link dela. Cada link mostra um só nome: não abra os dos outros.",
  sentCount: (sent, n) => `${sent} de ${n} enviado${sent === 1 ? "" : "s"}`,
  send: "Enviar",
  copy: "Copiar",
  copied: "Copiado",
  whatsapp: "WhatsApp",
  email: "E-mail",
  showHere: "Mostrar aqui",
  markSent: (name) => `${name}: link enviado`,
  sentTag: "Enviado",
  message: (name, title, url) =>
    `Oi, ${name}! O sorteio do amigo secreto${title ? ` “${title}”` : ""} já foi feito. Abra este link para descobrir quem você tirou, e guarde segredo: ${url}`,
  mailSubject: (title) => `Sorteio do amigo secreto${title ? `: ${title}` : ""}`,
  redraw: "Sortear de novo",
  redrawWarn: "Um novo sorteio muda todos os nomes. Os links já enviados deixam de valer: cada pessoa vai precisar do novo link.",
  redrawYes: "Sim, sortear de novo",
  cancel: "Cancelar",
  spoilerTitle: "Ver quem tirou quem",
  spoilerWarn: "Você perde a surpresa. Útil se alguém desistir ou perder o link.",
  spoilerShow: "Mostrar o sorteio completo",
  arrow: "tirou",
  startOver: "Apagar tudo",
  startOverWarn: "Os nomes, as regras e o sorteio serão apagados deste navegador.",
  startOverYes: "Sim, apagar tudo",
  stale: "O grupo mudou depois deste sorteio. Sorteie de novo para incluir as mudanças.",
  drawnAt: (when) => `Sorteio de ${when}`,
  noLinksYet: "Os links aparecem aqui depois do sorteio.",
  rvKicker: "Amigo secreto",
  rvFor: (name) => `${name}, seu sorteio está pronto`,
  rvLead: "Gire a roleta para descobrir quem você tirou.",
  rvSpin: (name) => `Sou ${name}: girar a roleta`,
  rvNotYou: (name) => `Você não é ${name}? Este link é dessa pessoa: feche esta página.`,
  rvSkip: "Ver o nome sem girar",
  rvHub: ["GIRAR", "para descobrir", "Girar a roleta para descobrir o nome"],
  rvBanner: "Você tirou",
  rvSecret: "Guarde segredo até o dia da troca.",
  rvBudget: "Valor",
  rvDate: "Data",
  rvNote: "Recado do organizador",
  rvHide: "Esconder o nome",
  rvHidden: "O nome está escondido.",
  rvAgain: "Ver o nome de novo",
  rvOwn: "Organize o seu amigo secreto",
  rvOwnText: "Grátis, sem e-mail e sem cadastro.",
  rvBadTitle: "Este link está incompleto",
  rvBadText: "Uma parte se perdeu no caminho. Peça ao organizador para enviar de novo e abra pelo link da mensagem recebida.",
  hoTitle: (name) => `Passe o aparelho para ${name}`,
  hoBack: "Voltar aos links",
  hoDone: "Esconder e voltar à lista",
  wishesTitle: "Desejos de cada um (opcional)",
  wishesHint: "O que cada pessoa gostaria de ganhar. Quem a tirar vai ver isso junto com o nome.",
  wishPh: "Um livro, chá, nada de comida…",
  wishFor: (name) => `Desejos de ${name}`,
  rvWish: "Desejos",
  rvDays: (n) => (n === 0 ? "É hoje" : n === 1 ? "É amanhã" : `Faltam ${n} dias`),
  rvCalendar: "Adicionar à minha agenda",
  rvIdeas: "Precisa de ideias de presente?",
  icsLink: "Seu link privado (não compartilhe)",
  icsAlarm: "Lembre-se do presente do amigo secreto",
  groupCopy: "Copiar mensagem para o grupo",
  groupCopied: "Mensagem copiada",
  groupMessage: (title, budget, when, n) =>
    `O sorteio do amigo secreto${title ? ` “${title}”` : ""} está feito: ${n} nomes. Cada um vai receber um link privado que mostra um só nome, o da pessoa que vai presentear.${budget ? ` Valor: ${budget}.` : ""}${when ? ` Troca de presentes: ${when}.` : ""} Guarde segredo!`,
  examples: ["Ana", "Lucas", "Beatriz", "Pedro", "Júlia", "Rafael", "Larissa", "Gabriel"],
};

const de: SantaStrings = {
  locale: "de",
  tabGroup: "Gruppe",
  tabLinks: "Links",
  namesLabel: "Namen",
  namesHint: "Einer pro Zeile.",
  count: (n) => `${n} Name${n === 1 ? "" : "n"}`,
  needThree: "Trage mindestens 3 Namen ein. Bei 2 wüssten beide, wer sie gezogen hat.",
  duplicate: (name) => `„${name}“ steht zweimal in der Liste. Ergänze einen Nachnamen oder einen Buchstaben.`,
  tooMany: (max) => `Diese Auslosung fasst bis zu ${max} Namen.`,
  rulesTitle: "Regeln (optional)",
  exclTitle: "Wer wen nicht ziehen darf",
  exclHint: "Paare, Menschen aus einem Haushalt, Vorgesetzte und ihr Team.",
  exclGiver: "Person, die schenkt",
  exclReceiver: "Person, die sie nicht ziehen darf",
  exclMid: "zieht nicht",
  exclBoth: "und umgekehrt",
  exclAdd: "Hinzufügen",
  exclRemove: (a, b) => `Regel ${a} – ${b} entfernen`,
  exclEmpty: "Trage zuerst die Namen ein: Die Regeln werden aus ihnen gewählt.",
  noSwaps: "Zwei Personen ziehen sich nicht gegenseitig",
  detailsTitle: "Angaben zur Runde (optional)",
  detailsHint: "Jede Person sieht sie zusammen mit dem gezogenen Namen.",
  fTitle: "Name der Runde",
  fTitlePh: "Weihnachtsfeier im Büro",
  fBudget: "Budget",
  fBudgetPh: "15 €",
  fDate: "Tag der Bescherung",
  fNote: "Nachricht an alle",
  fNotePh: "Geschenke bis Freitag unter den Baum.",
  draw: "Namen auslosen",
  drawFoot: "Die Auslosung läuft in deinem Browser. Du siehst nicht, wer wen beschenkt.",
  hub: ["LOSEN", "Namen ziehen", "Namen auslosen"],
  impossible: "Mit diesen Regeln ist keine Auslosung möglich: Jemand hat niemanden mehr, den er beschenken kann. Entferne eine Regel und lose noch einmal.",
  hard: "Mit diesen Regeln wurde keine Auslosung gefunden. Entferne eine Regel und lose noch einmal.",
  doneBanner: "Ausgelost",
  doneCount: (n) => `${n} Namen gezogen`,
  doneText: "Niemand hat sich selbst gezogen, und du hast nicht gesehen, wer wen beschenkt.",
  goLinks: "Links verschicken",
  close: "Schließen",
  linksIntro: "Schicke jeder Person ihren eigenen Link. Ein Link zeigt genau einen Namen: Öffne die Links der anderen nicht.",
  sentCount: (sent, n) => `${sent} von ${n} verschickt`,
  send: "Senden",
  copy: "Kopieren",
  copied: "Kopiert",
  whatsapp: "WhatsApp",
  email: "E-Mail",
  showHere: "Hier zeigen",
  markSent: (name) => `${name}: Link verschickt`,
  sentTag: "Verschickt",
  message: (name, title, url) =>
    `Hallo ${name}! Die Wichtel-Auslosung${title ? ` „${title}“` : ""} ist fertig. Öffne diesen Link, um zu sehen, wen du beschenkst, und behalte es für dich: ${url}`,
  mailSubject: (title) => `Wichteln${title ? `: ${title}` : ""} – deine Auslosung`,
  redraw: "Neu auslosen",
  redrawWarn: "Eine neue Auslosung ändert alle Namen. Bereits verschickte Links stimmen dann nicht mehr: Alle brauchen ihren neuen Link.",
  redrawYes: "Ja, neu auslosen",
  cancel: "Abbrechen",
  spoilerTitle: "Sehen, wer wen beschenkt",
  spoilerWarn: "Damit ist die Überraschung für dich weg. Nützlich, wenn jemand abspringt oder seinen Link verliert.",
  spoilerShow: "Ganze Auslosung anzeigen",
  arrow: "beschenkt",
  startOver: "Alles löschen",
  startOverWarn: "Namen, Regeln und Auslosung werden aus diesem Browser gelöscht.",
  startOverYes: "Ja, alles löschen",
  stale: "Die Gruppe hat sich seit dieser Auslosung geändert. Lose neu aus, damit die Änderungen gelten.",
  drawnAt: (when) => `Auslosung vom ${when}`,
  noLinksYet: "Die Links erscheinen hier, sobald ausgelost ist.",
  rvKicker: "Wichteln",
  rvFor: (name) => `${name}, deine Auslosung ist da`,
  rvLead: "Dreh das Rad und sieh, wen du beschenkst.",
  rvSpin: (name) => `Ich bin ${name}: Rad drehen`,
  rvNotYou: (name) => `Du bist nicht ${name}? Dieser Link gehört jemand anderem: Schließe bitte diese Seite.`,
  rvSkip: "Namen ohne Rad anzeigen",
  rvHub: ["DREHEN", "und aufdecken", "Rad drehen und den Namen aufdecken"],
  rvBanner: "Du beschenkst",
  rvSecret: "Behalte es bis zur Bescherung für dich.",
  rvBudget: "Budget",
  rvDate: "Datum",
  rvNote: "Nachricht vom Organisator",
  rvHide: "Namen verbergen",
  rvHidden: "Der Name ist verborgen.",
  rvAgain: "Namen wieder anzeigen",
  rvOwn: "Eigenes Wichteln auslosen",
  rvOwnText: "Kostenlos, ohne E-Mail, ohne Anmeldung.",
  rvBadTitle: "Dieser Link ist unvollständig",
  rvBadText: "Ein Teil ist unterwegs verloren gegangen. Bitte den Organisator, ihn noch einmal zu schicken, und öffne ihn direkt aus der Nachricht.",
  hoTitle: (name) => `Gib das Gerät an ${name}`,
  hoBack: "Zurück zu den Links",
  hoDone: "Verbergen und zurück zur Liste",
  wishesTitle: "Wünsche (optional)",
  wishesHint: "Was sich jede Person wünscht. Wer sie zieht, sieht es zusammen mit dem Namen.",
  wishPh: "Ein Buch, Tee, nichts zum Essen …",
  wishFor: (name) => `Wünsche von ${name}`,
  rvWish: "Wünsche",
  rvDays: (n) => (n === 0 ? "Heute ist es so weit" : n === 1 ? "Morgen ist es so weit" : `Noch ${n} Tage`),
  rvCalendar: "Zum Kalender hinzufügen",
  rvIdeas: "Brauchst du Geschenkideen?",
  icsLink: "Dein privater Link (nicht weitergeben)",
  icsAlarm: "Denk an dein Wichtelgeschenk",
  groupCopy: "Nachricht für die Gruppe kopieren",
  groupCopied: "Nachricht kopiert",
  groupMessage: (title, budget, when, n) =>
    `Die Wichtel-Auslosung${title ? ` „${title}“` : ""} ist fertig: ${n} Namen. Alle bekommen einen privaten Link, der nur einen Namen zeigt: den der Person, die man beschenkt.${budget ? ` Budget: ${budget}.` : ""}${when ? ` Geschenketausch: ${when}.` : ""} Nicht verraten!`,
  examples: ["Anna", "Ben", "Clara", "David", "Emma", "Felix", "Hannah", "Jonas"],
};

const it: SantaStrings = {
  locale: "it",
  tabGroup: "Gruppo",
  tabLinks: "Link",
  namesLabel: "Nomi",
  namesHint: "Uno per riga.",
  count: (n) => `${n} nom${n === 1 ? "e" : "i"}`,
  needThree: "Aggiungi almeno 3 nomi. In 2, ognuno saprebbe chi l’ha pescato.",
  duplicate: (name) => `«${name}» è scritto due volte. Aggiungi un cognome o un’iniziale per distinguerli.`,
  tooMany: (max) => `Questa estrazione accetta fino a ${max} nomi.`,
  rulesTitle: "Regole (facoltative)",
  exclTitle: "Chi non deve pescare chi",
  exclHint: "Coppie, persone della stessa casa, un responsabile e il suo team.",
  exclGiver: "Persona che fa il regalo",
  exclReceiver: "Persona che non deve pescare",
  exclMid: "non deve pescare",
  exclBoth: "e viceversa",
  exclAdd: "Aggiungi",
  exclRemove: (a, b) => `Togli la regola ${a} – ${b}`,
  exclEmpty: "Scrivi prima i nomi: le regole si scelgono tra loro.",
  noSwaps: "Due persone non si pescano a vicenda",
  detailsTitle: "Dettagli dell’evento (facoltativi)",
  detailsHint: "Ogni persona li vede insieme al nome che ha pescato.",
  fTitle: "Nome dell’evento",
  fTitlePh: "Cena di Natale",
  fBudget: "Budget",
  fBudgetPh: "20 €",
  fDate: "Data dello scambio",
  fNote: "Messaggio per tutti",
  fNotePh: "Regali sotto l’albero entro venerdì.",
  draw: "Fai l’estrazione",
  drawFoot: "L’estrazione avviene nel tuo browser. Non vedrai chi fa il regalo a chi.",
  hub: ["ESTRAI", "i nomi", "Fai l’estrazione"],
  impossible: "Con queste regole nessuna estrazione è possibile: qualcuno resta senza nessuno a cui fare il regalo. Togli una regola e riprova.",
  hard: "Nessuna estrazione trovata con queste regole. Togli una regola e riprova.",
  doneBanner: "Estrazione fatta",
  doneCount: (n) => `${n} nomi estratti`,
  doneText: "Nessuno ha pescato sé stesso, e tu non hai visto chi fa il regalo a chi.",
  goLinks: "Invia i link",
  close: "Chiudi",
  linksIntro: "Invia a ogni persona il suo link. Ogni link mostra un solo nome: non aprire quelli degli altri.",
  sentCount: (sent, n) => `${sent} su ${n} inviat${sent === 1 ? "o" : "i"}`,
  send: "Invia",
  copy: "Copia",
  copied: "Copiato",
  whatsapp: "WhatsApp",
  email: "Email",
  showHere: "Mostra qui",
  markSent: (name) => `${name}: link inviato`,
  sentTag: "Inviato",
  message: (name, title, url) =>
    `Ciao ${name}! L’estrazione del Babbo Natale segreto${title ? ` «${title}»` : ""} è fatta. Apri questo link per scoprire a chi fai il regalo, e tieni il segreto: ${url}`,
  mailSubject: (title) => `Babbo Natale segreto${title ? `: ${title}` : ""}`,
  redraw: "Rifai l’estrazione",
  redrawWarn: "Una nuova estrazione cambia tutti i nomi. I link già inviati non saranno più validi: ognuno dovrà ricevere il nuovo link.",
  redrawYes: "Sì, rifai l’estrazione",
  cancel: "Annulla",
  spoilerTitle: "Vedi chi fa il regalo a chi",
  spoilerWarn: "Ti rovini la sorpresa. Utile se qualcuno si ritira o perde il link.",
  spoilerShow: "Mostra tutta l’estrazione",
  arrow: "fa il regalo a",
  startOver: "Cancella tutto",
  startOverWarn: "Nomi, regole ed estrazione saranno cancellati da questo browser.",
  startOverYes: "Sì, cancella tutto",
  stale: "Il gruppo è cambiato dopo questa estrazione. Rifai l’estrazione per tenerne conto.",
  drawnAt: (when) => `Estrazione del ${when}`,
  noLinksYet: "I link compaiono qui dopo l’estrazione.",
  rvKicker: "Babbo Natale segreto",
  rvFor: (name) => `${name}, la tua estrazione è pronta`,
  rvLead: "Gira la ruota per scoprire a chi fai il regalo.",
  rvSpin: (name) => `Sono ${name}: gira la ruota`,
  rvNotYou: (name) => `Non sei ${name}? Questo link è suo: chiudi questa pagina.`,
  rvSkip: "Mostra il nome senza girare",
  rvHub: ["GIRA", "per scoprire", "Gira la ruota per scoprire il nome"],
  rvBanner: "Fai il regalo a",
  rvSecret: "Tieni il segreto fino allo scambio.",
  rvBudget: "Budget",
  rvDate: "Data",
  rvNote: "Messaggio dell’organizzatore",
  rvHide: "Nascondi il nome",
  rvHidden: "Il nome è nascosto.",
  rvAgain: "Rivedi il nome",
  rvOwn: "Organizza il tuo Babbo Natale segreto",
  rvOwnText: "Gratis, senza email, senza registrazione.",
  rvBadTitle: "Questo link è incompleto",
  rvBadText: "Una parte si è persa per strada. Chiedi all’organizzatore di rimandartelo e aprilo dal messaggio ricevuto.",
  hoTitle: (name) => `Passa il dispositivo a ${name}`,
  hoBack: "Torna ai link",
  hoDone: "Nascondi e torna alla lista",
  wishesTitle: "Desideri di ciascuno (facoltativo)",
  wishesHint: "Quello che ognuno vorrebbe ricevere. Chi lo estrae lo vedrà insieme al nome.",
  wishPh: "Un libro, del tè, niente da mangiare…",
  wishFor: (name) => `Desideri di ${name}`,
  rvWish: "I suoi desideri",
  rvDays: (n) => (n === 0 ? "È oggi" : n === 1 ? "È domani" : `Mancano ${n} giorni`),
  rvCalendar: "Aggiungi al mio calendario",
  rvIdeas: "Ti servono idee regalo?",
  icsLink: "Il tuo link privato (tienilo per te)",
  icsAlarm: "Ricordati del regalo del Babbo Natale segreto",
  groupCopy: "Copia un messaggio per il gruppo",
  groupCopied: "Messaggio copiato",
  groupMessage: (title, budget, when, n) =>
    `L’estrazione del Babbo Natale segreto${title ? ` «${title}»` : ""} è fatta: ${n} nomi. Ognuno riceverà un link privato che mostra un solo nome, quello della persona a cui fare il regalo.${budget ? ` Budget: ${budget}.` : ""}${when ? ` Scambio dei regali: ${when}.` : ""} Acqua in bocca!`,
  examples: ["Giulia", "Marco", "Sofia", "Luca", "Chiara", "Matteo", "Elena", "Davide"],
};

const nl: SantaStrings = {
  locale: "nl",
  tabGroup: "Groep",
  tabLinks: "Links",
  namesLabel: "Namen",
  namesHint: "Eén per regel.",
  count: (n) => `${n} ${n === 1 ? "naam" : "namen"}`,
  needThree: "Voeg minstens 3 namen toe. Met 2 weet iedereen door wie hij of zij is getrokken.",
  duplicate: (name) => `‘${name}’ staat er twee keer in. Voeg een achternaam of een letter toe.`,
  tooMany: (max) => `Deze trekking kan tot ${max} namen aan.`,
  rulesTitle: "Regels (optioneel)",
  exclTitle: "Wie wie niet mag trekken",
  exclHint: "Stellen, huisgenoten, een leidinggevende en het team.",
  exclGiver: "Persoon die geeft",
  exclReceiver: "Persoon die hij of zij niet mag trekken",
  exclMid: "trekt niet",
  exclBoth: "en andersom",
  exclAdd: "Toevoegen",
  exclRemove: (a, b) => `Regel ${a} – ${b} verwijderen`,
  exclEmpty: "Vul eerst de namen in: de regels kies je daaruit.",
  noSwaps: "Twee mensen trekken elkaar niet",
  detailsTitle: "Gegevens van het feest (optioneel)",
  detailsHint: "Iedereen ziet ze bij de naam die hij of zij heeft getrokken.",
  fTitle: "Naam van het feest",
  fTitlePh: "Kerstborrel op kantoor",
  fBudget: "Budget",
  fBudgetPh: "€ 15",
  fDate: "Datum van het feest",
  fNote: "Bericht aan iedereen",
  fNotePh: "Cadeaus uiterlijk vrijdag onder de boom.",
  draw: "Lootjes trekken",
  drawFoot: "De trekking gebeurt in je browser. Je ziet niet wie wie heeft.",
  hub: ["TREK", "de lootjes", "Lootjes trekken"],
  impossible: "Met deze regels is geen trekking mogelijk: iemand heeft niemand meer om een cadeau aan te geven. Haal een regel weg en trek opnieuw.",
  hard: "Geen trekking gevonden met deze regels. Haal een regel weg en trek opnieuw.",
  doneBanner: "Lootjes getrokken",
  doneCount: (n) => `${n} namen getrokken`,
  doneText: "Niemand heeft zichzelf getrokken, en jij hebt niet gezien wie wie heeft.",
  goLinks: "Links versturen",
  close: "Sluiten",
  linksIntro: "Stuur iedereen zijn of haar eigen link. Een link toont één naam: open die van de anderen niet.",
  sentCount: (sent, n) => `${sent} van ${n} verstuurd`,
  send: "Versturen",
  copy: "Kopiëren",
  copied: "Gekopieerd",
  whatsapp: "WhatsApp",
  email: "E-mail",
  showHere: "Hier tonen",
  markSent: (name) => `${name}: link verstuurd`,
  sentTag: "Verstuurd",
  message: (name, title, url) =>
    `Hoi ${name}! De lootjes${title ? ` voor ‘${title}’` : ""} zijn getrokken. Open deze link om te zien voor wie jij een cadeau koopt, en houd het geheim: ${url}`,
  mailSubject: (title) => `Lootjes trekken${title ? `: ${title}` : ""}`,
  redraw: "Opnieuw trekken",
  redrawWarn: "Een nieuwe trekking verandert alle namen. Links die al verstuurd zijn kloppen dan niet meer: iedereen heeft zijn nieuwe link nodig.",
  redrawYes: "Ja, opnieuw trekken",
  cancel: "Annuleren",
  spoilerTitle: "Zien wie wie heeft",
  spoilerWarn: "Dan is de verrassing voor jou weg. Handig als iemand afhaakt of zijn link kwijt is.",
  spoilerShow: "Hele trekking tonen",
  arrow: "geeft aan",
  startOver: "Alles wissen",
  startOverWarn: "De namen, de regels en de trekking worden uit deze browser gewist.",
  startOverYes: "Ja, alles wissen",
  stale: "De groep is veranderd sinds deze trekking. Trek opnieuw om de wijzigingen mee te nemen.",
  drawnAt: (when) => `Trekking van ${when}`,
  noLinksYet: "De links verschijnen hier zodra de lootjes zijn getrokken.",
  rvKicker: "Lootjes trekken",
  rvFor: (name) => `${name}, je lootje ligt klaar`,
  rvLead: "Draai aan het rad om te zien voor wie jij een cadeau koopt.",
  rvSpin: (name) => `Ik ben ${name}: draai aan het rad`,
  rvNotYou: (name) => `Ben je niet ${name}? Deze link is van iemand anders: sluit deze pagina.`,
  rvSkip: "Naam tonen zonder te draaien",
  rvHub: ["DRAAI", "en ontdek", "Draai aan het rad om de naam te zien"],
  rvBanner: "Jouw lootje",
  rvSecret: "Houd het geheim tot het feest.",
  rvBudget: "Budget",
  rvDate: "Datum",
  rvNote: "Bericht van de organisator",
  rvHide: "Naam verbergen",
  rvHidden: "De naam is verborgen.",
  rvAgain: "Naam weer tonen",
  rvOwn: "Zelf lootjes trekken",
  rvOwnText: "Gratis, zonder e-mail, zonder account.",
  rvBadTitle: "Deze link is niet compleet",
  rvBadText: "Een stuk is onderweg verloren gegaan. Vraag de organisator om hem opnieuw te sturen en open hem vanuit het bericht.",
  hoTitle: (name) => `Geef het toestel aan ${name}`,
  hoBack: "Terug naar de links",
  hoDone: "Verbergen en terug naar de lijst",
  wishesTitle: "Verlanglijstjes (optioneel)",
  wishesHint: "Wat iedereen graag zou krijgen. Wie die naam trekt, ziet het erbij.",
  wishPh: "Een boek, thee, niets om te eten…",
  wishFor: (name) => `Wensen van ${name}`,
  rvWish: "Verlanglijstje",
  rvDays: (n) => (n === 0 ? "Het is vandaag" : n === 1 ? "Het is morgen" : `Nog ${n} dagen`),
  rvCalendar: "Toevoegen aan mijn agenda",
  rvIdeas: "Cadeau-ideeën nodig?",
  icsLink: "Je privélink (houd hem voor jezelf)",
  icsAlarm: "Denk aan het cadeautje voor je lootje",
  groupCopy: "Bericht voor de groep kopiëren",
  groupCopied: "Bericht gekopieerd",
  groupMessage: (title, budget, when, n) =>
    `De lootjes${title ? ` voor ‘${title}’` : ""} zijn getrokken: ${n} namen. Iedereen krijgt een privélink die één naam laat zien: die van de persoon voor wie je een cadeau koopt.${budget ? ` Budget: ${budget}.` : ""}${when ? ` Cadeaus uitpakken: ${when}.` : ""} Niets verklappen!`,
  examples: ["Emma", "Daan", "Sophie", "Lucas", "Julia", "Sem", "Anna", "Finn"],
};

// ── Counted nouns ───────────────────────────────────────────────────────────

/**
 * Which of its three forms a Polish noun takes after a number:
 * 0 for 1 (1 imię) · 1 for 2–4, 22–24, 32–34… but not 12–14 (3 imiona) ·
 * 2 for everything else: 0, 5–21, 25–31… (5 imion).
 */
export const polishForm = (n: number): 0 | 1 | 2 => {
  if (n === 1) return 0;
  const ones = n % 10;
  const tens = n % 100;
  return ones >= 2 && ones <= 4 && (tens < 12 || tens > 14) ? 1 : 2;
};

/** A number with its Polish noun: `polishCount(22, "imię", "imiona", "imion")` → "22 imiona". */
export const polishCount = (n: number, one: string, few: string, many: string): string =>
  `${n} ${[one, few, many][polishForm(n)]}`;

/**
 * A number with its Turkish noun. The noun stays singular after a number
 * ("5 isim"), so there is one form; no suffix is ever hung on the number
 * itself, since it would follow the vowels of the number as it is read aloud.
 */
export const turkishCount = (n: number, noun: string): string => `${n} ${noun}`;

// Polish: informal "ty", written with a capital (Ty, Twój), as on the other
// Polish pages; „…” quotation marks. A typed name is never declined: every
// sentence keeps it in the nominative ("kupuje prezent dla: Ola"), and nothing
// is said in the past tense about "you", which would need a gender.
// The tradition: mikołajki (6 December) at school and at work, and the family
// draw before Wigilia; people call the draw "losowanie mikołajkowe".
const pl: SantaStrings = {
  locale: "pl-PL",
  tabGroup: "Grupa",
  tabLinks: "Linki",
  namesLabel: "Imiona",
  namesHint: "Jedno w wierszu.",
  count: (n) => polishCount(n, "imię", "imiona", "imion"),
  needThree: "Dodaj co najmniej 3 imiona. Przy 2 osobach każdy wiedziałby, kto go wylosował.",
  duplicate: (name) => `„${name}” jest na liście dwa razy. Dopisz nazwisko albo inicjał, żeby odróżnić te osoby.`,
  tooMany: (max) => `Lista może mieć najwyżej ${polishCount(max, "imię", "imiona", "imion")}.`,
  rulesTitle: "Zasady (opcjonalnie)",
  exclTitle: "Kto kogo nie może wylosować",
  exclHint: "Pary, domownicy, szef i jego zespół.",
  exclGiver: "Osoba, która daje prezent",
  exclReceiver: "Osoba, której nie może wylosować",
  exclMid: "nie może wylosować osoby",
  exclBoth: "i odwrotnie",
  exclAdd: "Dodaj",
  exclRemove: (a, b) => `Usuń zasadę ${a} – ${b}`,
  exclEmpty: "Najpierw wpisz imiona: zasady wybiera się spośród nich.",
  noSwaps: "Dwie osoby nie losują siebie nawzajem",
  detailsTitle: "Szczegóły wydarzenia (opcjonalnie)",
  detailsHint: "Każda osoba zobaczy je razem z wylosowanym imieniem.",
  fTitle: "Nazwa wydarzenia",
  fTitlePh: "Mikołajki w biurze",
  fBudget: "Budżet",
  fBudgetPh: "50 zł",
  fDate: "Dzień wymiany",
  fNote: "Wiadomość dla wszystkich",
  fNotePh: "Prezenty pod choinkę do piątku.",
  draw: "Losuj imiona",
  drawFoot: "Losowanie odbywa się w Twojej przeglądarce. Nie zobaczysz, kto kogo wylosował.",
  hub: ["LOSUJ", "imiona", "Losuj imiona"],
  impossible: "Przy tych zasadach losowanie jest niemożliwe: komuś nie zostaje nikt do wylosowania. Usuń jedną zasadę i losuj ponownie.",
  hard: "Nie udało się znaleźć losowania zgodnego z tymi zasadami. Usuń jedną zasadę i losuj ponownie.",
  doneBanner: "Losowanie gotowe",
  doneCount: (n) => polishCount(n, "imię wylosowane", "imiona wylosowane", "imion wylosowanych"),
  doneText: "Nikt nie wylosował samego siebie, a Ty nie wiesz, kto kogo wylosował.",
  goLinks: "Wyślij linki",
  close: "Zamknij",
  linksIntro: "Wyślij każdej osobie jej link. Link pokazuje jedno imię: nie otwieraj cudzych.",
  sentCount: (sent, n) => `Wysłano ${sent} z ${n}`,
  send: "Wyślij",
  copy: "Kopiuj",
  copied: "Skopiowano",
  whatsapp: "WhatsApp",
  email: "E-mail",
  showHere: "Pokaż tutaj",
  markSent: (name) => `${name}: link wysłany`,
  sentTag: "Wysłano",
  message: (name, title, url) =>
    `Cześć, ${name}! Losowanie mikołajkowe${title ? ` „${title}”` : ""} gotowe. Otwórz ten link, żeby zobaczyć, komu kupujesz prezent, i zachowaj to w tajemnicy: ${url}`,
  mailSubject: (title) => `Losowanie mikołajkowe${title ? `: ${title}` : ""}`,
  redraw: "Losuj ponownie",
  redrawWarn: "Nowe losowanie zmienia wszystkie imiona. Wysłane już linki przestaną się zgadzać: każdy będzie potrzebować nowego linku.",
  redrawYes: "Tak, losuj ponownie",
  cancel: "Anuluj",
  spoilerTitle: "Zobacz, kto kogo wylosował",
  spoilerWarn: "Psujesz sobie niespodziankę. Przydaje się, gdy ktoś rezygnuje albo zgubi link.",
  spoilerShow: "Pokaż całe losowanie",
  arrow: "kupuje prezent dla:",
  startOver: "Zacznij od nowa",
  startOverWarn: "Imiona, zasady i losowanie zostaną usunięte z tej przeglądarki.",
  startOverYes: "Tak, usuń wszystko",
  stale: "Grupa zmieniła się od czasu tego losowania. Losuj ponownie, żeby uwzględnić zmiany.",
  drawnAt: (when) => `Losowanie z ${when}`,
  noLinksYet: "Linki pojawią się tutaj po losowaniu.",
  rvKicker: "Losowanie mikołajkowe",
  rvFor: (name) => `${name}, Twoje losowanie jest gotowe`,
  rvLead: "Zakręć kołem i sprawdź, komu kupujesz prezent.",
  rvSpin: (name) => `Jestem ${name}: kręcę`,
  rvNotYou: (name) => `${name} to nie Ty? Ten link jest dla kogoś innego: zamknij tę stronę.`,
  rvSkip: "Pokaż imię bez kręcenia",
  rvHub: ["KRĘĆ", "i odkryj", "Zakręć kołem, żeby odkryć imię"],
  rvBanner: "Wylosowana osoba",
  rvSecret: "Zachowaj to w tajemnicy do wręczenia prezentów.",
  rvBudget: "Budżet",
  rvDate: "Data",
  rvNote: "Od organizatora",
  rvHide: "Ukryj imię",
  rvHidden: "Imię jest ukryte.",
  rvAgain: "Pokaż imię ponownie",
  rvOwn: "Zorganizuj własne losowanie",
  rvOwnText: "Za darmo, bez e-maila i bez rejestracji.",
  rvBadTitle: "Ten link jest niepełny",
  rvBadText: "Jego część zgubiła się po drodze. Poproś organizatora o ponowne wysłanie linku i otwórz go prosto z otrzymanej wiadomości.",
  hoTitle: (name) => `Teraz ${name}: przekaż urządzenie`,
  hoBack: "Wróć do linków",
  hoDone: "Ukryj i wróć do listy",
  wishesTitle: "Życzenia (opcjonalnie)",
  wishesHint: "Co każdy chciałby dostać. Osoba, która go wylosuje, zobaczy to obok imienia.",
  wishPh: "Książka, herbata, nic do jedzenia…",
  wishFor: (name) => `Życzenia: ${name}`,
  rvWish: "Życzenia",
  rvDays: (n) => (n === 0 ? "To już dziś" : n === 1 ? "To już jutro" : `Jeszcze ${n} dni`),
  rvCalendar: "Dodaj do kalendarza",
  rvIdeas: "Potrzebujesz pomysłu na prezent?",
  icsLink: "Twój prywatny link (zachowaj go dla siebie)",
  icsAlarm: "Pamiętaj o prezencie mikołajkowym",
  groupCopy: "Kopiuj wiadomość dla grupy",
  groupCopied: "Skopiowano wiadomość",
  groupMessage: (title, budget, when) =>
    `Losowanie mikołajkowe${title ? ` „${title}”` : ""} gotowe! Każdy dostanie prywatny link, który pokazuje tylko jedno imię: osoby, której robi prezent.${budget ? ` Budżet: ${budget}.` : ""}${when ? ` Wymiana prezentów: ${when}.` : ""} Ani słowa nikomu!`,
  examples: ["Zuzanna", "Jakub", "Julia", "Antoni", "Maja", "Szymon", "Lena", "Filip"],
};

// Turkish: informal "sen", as on the other Turkish pages; “…” quotation marks.
// A typed name never takes a case ending (it would have to follow the vowels
// of the name): every sentence keeps it bare ("şu kişiye hediye alacak: Elif").
// The tradition is the New Year draw, "yılbaşı çekilişi", not a Christmas one.
// Capitals: the buttons and banners are upper-cased by the style sheet, which
// needs <html lang="tr"> to turn i into İ and ı into I; the hub words are
// written in capitals here, with their dotted İ.
const tr: SantaStrings = {
  locale: "tr-TR",
  tabGroup: "Grup",
  tabLinks: "Bağlantılar",
  namesLabel: "İsimler",
  namesHint: "Her satıra bir isim.",
  count: (n) => turkishCount(n, "isim"),
  needThree: "En az 3 isim ekle. 2 kişi olursa herkes kendisini kimin çektiğini bilir.",
  duplicate: (name) => `“${name}” iki kez yazılmış. Ayırt etmek için soyadı ya da baş harf ekle.`,
  tooMany: (max) => `Bu çekilişe en fazla ${turkishCount(max, "kişi")} katılabilir.`,
  rulesTitle: "Kurallar (isteğe bağlı)",
  exclTitle: "Kim kimi çekmesin",
  exclHint: "Çiftler, aynı evde yaşayanlar, bir yönetici ve ekibi.",
  exclGiver: "Hediye veren kişi",
  exclReceiver: "Çekmemesi gereken kişi",
  exclMid: "şu kişiyi çekmesin:",
  exclBoth: "ve tam tersi",
  exclAdd: "Ekle",
  exclRemove: (a, b) => `${a} – ${b} kuralını kaldır`,
  exclEmpty: "Önce isimleri yaz: kurallar bu isimler arasından seçilir.",
  noSwaps: "İki kişi birbirini çekmesin",
  detailsTitle: "Etkinlik bilgileri (isteğe bağlı)",
  detailsHint: "Herkes bunları kendisine çıkan isimle birlikte görür.",
  fTitle: "Etkinlik adı",
  fTitlePh: "Ofis yılbaşı partisi",
  fBudget: "Bütçe",
  fBudgetPh: "500 TL",
  fDate: "Hediyeleşme tarihi",
  fNote: "Herkese mesaj",
  fNotePh: "Hediyeleri cumaya kadar ağacın altına bırakın.",
  draw: "Çekilişi yap",
  drawFoot: "Çekiliş tarayıcında yapılır. Kimin kime hediye alacağını sen de görmezsin.",
  hub: ["ÇEK", "isimleri", "Çekilişi yap"],
  impossible: "Bu kurallarla çekiliş yapılamaz: birinin çekebileceği kimse kalmıyor. Bir kuralı kaldırıp yeniden dene.",
  hard: "Bu kurallara uyan bir çekiliş bulunamadı. Bir kuralı kaldırıp yeniden dene.",
  doneBanner: "Çekiliş tamam",
  doneCount: (n) => `${turkishCount(n, "isim")} çekildi`,
  doneText: "Kimse kendine çıkmadı; kimin kime hediye alacağını sen de görmedin.",
  goLinks: "Bağlantıları gönder",
  close: "Kapat",
  linksIntro: "Herkese kendi bağlantısını gönder. Bir bağlantı tek bir isim gösterir: başkalarının bağlantısını açma.",
  sentCount: (sent, n) => `Gönderilen: ${sent}/${n}`,
  send: "Gönder",
  copy: "Kopyala",
  copied: "Kopyalandı",
  whatsapp: "WhatsApp",
  email: "E-posta",
  showHere: "Burada göster",
  markSent: (name) => `${name}: bağlantı gönderildi`,
  sentTag: "Gönderildi",
  message: (name, title, url) =>
    `Merhaba ${name}! ${title ? `“${title}” çekilişi` : "Yılbaşı çekilişi"} yapıldı. Kime hediye alacağını görmek için bu bağlantıyı aç ve kimseye söyleme: ${url}`,
  mailSubject: (title) => `Yılbaşı çekilişi${title ? `: ${title}` : ""}`,
  redraw: "Yeniden çek",
  redrawWarn: "Yeni çekiliş bütün isimleri değiştirir. Daha önce gönderdiğin bağlantılar geçersiz olur: herkese yeni bağlantısını göndermen gerekir.",
  redrawYes: "Evet, yeniden çek",
  cancel: "Vazgeç",
  spoilerTitle: "Kimin kime hediye alacağını gör",
  spoilerWarn: "Sürpriz senin için bozulur. Biri çekilişten ayrılırsa ya da bağlantısını kaybederse işe yarar.",
  spoilerShow: "Tüm eşleşmeleri göster",
  arrow: "şu kişiye hediye alacak:",
  startOver: "Baştan başla",
  startOverWarn: "İsimler, kurallar ve çekiliş bu tarayıcıdan silinir.",
  startOverYes: "Evet, hepsini sil",
  stale: "Grup bu çekilişten sonra değişti. Değişikliklerin geçerli olması için yeniden çek.",
  drawnAt: (when) => `${when} tarihli çekiliş`,
  noLinksYet: "Bağlantılar çekiliş yapılınca burada görünür.",
  rvKicker: "Yılbaşı çekilişi",
  rvFor: (name) => `${name}, çekiliş sonucun hazır`,
  rvLead: "Kime hediye alacağını öğrenmek için çarkı çevir.",
  rvSpin: (name) => `Ben ${name}: çarkı çevir`,
  rvNotYou: (name) => `${name} değil misin? Bu bağlantı başkasına ait: lütfen bu sayfayı kapat.`,
  rvSkip: "İsmi çarkı çevirmeden göster",
  rvHub: ["ÇEVİR", "ve öğren", "İsmi görmek için çarkı çevir"],
  rvBanner: "Sana çıkan kişi",
  rvSecret: "Hediyeleşme gününe kadar kimseye söyleme.",
  rvBudget: "Bütçe",
  rvDate: "Tarih",
  rvNote: "Düzenleyenin notu",
  rvHide: "İsmi gizle",
  rvHidden: "İsim gizlendi.",
  rvAgain: "İsmi yeniden göster",
  rvOwn: "Kendi yılbaşı çekilişini düzenle",
  rvOwnText: "Ücretsiz, e-postasız, üyeliksiz.",
  rvBadTitle: "Bu bağlantı eksik",
  rvBadText: "Bir kısmı yolda kaybolmuş. Düzenleyen kişiden bağlantıyı yeniden göndermesini iste ve bağlantıyı aldığın mesajdan aç.",
  hoTitle: (name) => `Cihazı şimdi ${name} alsın`,
  hoBack: "Bağlantılara dön",
  hoDone: "Gizle ve listeye dön",
  wishesTitle: "Dilekler (isteğe bağlı)",
  wishesHint: "Herkesin almak istediği. Onu çeken kişi bunu ismin yanında görür.",
  wishPh: "Bir kitap, çay, yiyecek olmasın…",
  wishFor: (name) => `${name} için dilekler`,
  rvWish: "Dilekleri",
  rvDays: (n) => (n === 0 ? "Bugün" : n === 1 ? "Yarın" : `${n} gün kaldı`),
  rvCalendar: "Takvimime ekle",
  rvIdeas: "Hediye fikrine mi ihtiyacın var?",
  icsLink: "Özel bağlantın (kimseyle paylaşma)",
  icsAlarm: "Yılbaşı hediyeni unutma",
  groupCopy: "Grup için mesajı kopyala",
  groupCopied: "Mesaj kopyalandı",
  groupMessage: (title, budget, when, n) =>
    `Yılbaşı çekilişi${title ? ` “${title}”` : ""} yapıldı: ${n} kişi. Herkes yalnızca bir ismi gösteren özel bir bağlantı alacak: hediye alacağı kişinin ismini.${budget ? ` Bütçe: ${budget}.` : ""}${when ? ` Hediyeleşme: ${when}.` : ""} Sır olarak kalsın!`,
  examples: ["Zeynep", "Yusuf", "Elif", "Mehmet", "Defne", "Emir", "Asel", "Kerem"],
};

// Russian, Ukrainian, Czech, Swedish, Romanian. Each language, with any helper
// it needs, stays between its two markers.

// <santa-lang ru> Russian
// Russian: informal «ты», as on the Polish and Turkish pages; «…» quotation
// marks; non-breaking spaces in 1 000 and before ₽. In Russia the gifts come
// at New Year; the game is «Тайный Санта», the draw «жеребьёвка». A typed name
// is never declined: every sentence keeps it in the nominative («Твой подарок
// получит» above the name, «не может вытянуть имя Боря»), and nothing is said
// in the past tense about «ты», which would need a gender. Buttons are
// infinitives, as usual in Russian interfaces (and on the site's Russian wheel).

/** The form of a Russian noun after a number: 1 имя, 2 имени, 5 имён (11–14: the last one). */
const ruN = (n: number, one: string, few: string, many: string): string => {
  const ones = n % 10;
  const tens = n % 100;
  if (tens >= 11 && tens <= 14) return many;
  if (ones === 1) return one;
  return ones >= 2 && ones <= 4 ? few : many;
};

/** Ends a sentence: a long date («25 декабря 2026 г.») or a budget («1000 руб.») already ends with a period, which is not doubled. */
const ruEnd = (s: string): string => (s.endsWith(".") ? s : `${s}.`);

const ru: SantaStrings = {
  locale: "ru-RU",
  tabGroup: "Группа",
  tabLinks: "Ссылки",
  namesLabel: "Имена",
  namesHint: "По одному имени в строке.",
  count: (n) => `${n} ${ruN(n, "имя", "имени", "имён")}`,
  needThree: "Добавь хотя бы 3 имени. Если вас двое, каждый будет знать, кто ему дарит.",
  duplicate: (name) => `Имя «${name}» записано дважды. Добавь фамилию или инициал, чтобы их различать.`,
  tooMany: (max) => `Максимум участников: ${max}.`,
  rulesTitle: "Правила (необязательно)",
  exclTitle: "Кто кому не дарит",
  exclHint: "Пары, члены одной семьи, руководитель и его команда.",
  exclGiver: "Кто дарит",
  exclReceiver: "Чьё имя нельзя вытянуть",
  exclMid: "не может вытянуть имя",
  exclBoth: "и наоборот",
  exclAdd: "Добавить",
  exclRemove: (a, b) => `Удалить правило ${a} – ${b}`,
  exclEmpty: "Сначала впиши имена: правила выбираются из них.",
  noSwaps: "Никто не дарит тому, кто дарит ему",
  detailsTitle: "О празднике (необязательно)",
  detailsHint: "Каждый увидит это рядом с вытянутым именем.",
  fTitle: "Название праздника",
  fTitlePh: "Новогодний корпоратив",
  fBudget: "Бюджет",
  fBudgetPh: "1 000 ₽",
  fDate: "Дата обмена подарками",
  fNote: "Сообщение для всех",
  fNotePh: "Подарки под ёлку до пятницы.",
  draw: "Провести жеребьёвку",
  drawFoot: "Жеребьёвка проходит в твоём браузере. Ты не увидишь, кто кому дарит.",
  hub: ["ТЯНУТЬ", "жребий", "Провести жеребьёвку"],
  impossible: "С такими правилами жеребьёвка невозможна: кому-то некому дарить. Убери одно правило и попробуй ещё раз.",
  hard: "С такими правилами провести жеребьёвку не получилось. Убери одно правило и попробуй ещё раз.",
  doneBanner: "Жеребьёвка готова",
  doneCount: (n) => `${n} ${ruN(n, "участник", "участника", "участников")}`,
  doneText: "Никто не вытянул собственное имя, а кто кому дарит, не знаешь даже ты.",
  goLinks: "Отправить ссылки",
  close: "Закрыть",
  linksIntro: "Отправь каждому его личную ссылку. В каждой — одно имя: чужие ссылки не открывай.",
  sentCount: (sent, n) => `Отправлено: ${sent} из ${n}`,
  send: "Отправить",
  copy: "Копировать",
  copied: "Скопировано",
  whatsapp: "WhatsApp",
  email: "Почта",
  showHere: "Показать здесь",
  markSent: (name) => `${name}: ссылка отправлена`,
  sentTag: "Отправлено",
  message: (name, title, url) =>
    `Привет, ${name}! Жеребьёвка Тайного Санты${title ? ` «${title}»` : ""} готова. Открой ссылку, чтобы узнать, кому ты даришь подарок, и никому не говори: ${url}`,
  mailSubject: (title) => `Жеребьёвка Тайного Санты${title ? `: ${title}` : ""}`,
  redraw: "Повторить жеребьёвку",
  redrawWarn: "Новая жеребьёвка поменяет все имена. Уже отправленные ссылки устареют: каждому придётся отправить новую.",
  redrawYes: "Да, повторить жеребьёвку",
  cancel: "Отмена",
  spoilerTitle: "Посмотреть, кто кому дарит",
  spoilerWarn: "Для тебя сюрприза уже не будет. Пригодится, если кто-то выбыл или потерял ссылку.",
  spoilerShow: "Показать все пары",
  arrow: "дарит подарок:",
  startOver: "Начать заново",
  startOverWarn: "Имена, правила и жеребьёвка будут удалены из этого браузера.",
  startOverYes: "Да, удалить всё",
  stale: "После этой жеребьёвки группа изменилась. Проведи жеребьёвку заново, чтобы учесть изменения.",
  drawnAt: (when) => `Жеребьёвка от ${when}`,
  noLinksYet: "Ссылки появятся здесь после жеребьёвки.",
  rvKicker: "Тайный Санта",
  rvFor: (name) => `${name}, жребий брошен`,
  rvLead: "Покрути колесо и узнай, кому ты даришь подарок.",
  rvSpin: (name) => `Я — ${name}: крутить колесо`,
  rvNotYou: (name) => `Ты не ${name}? Эта ссылка не для тебя: закрой, пожалуйста, страницу.`,
  rvSkip: "Показать имя без колеса",
  rvHub: ["КРУТИТЬ", "чтобы узнать", "Крутить колесо, чтобы узнать имя"],
  rvBanner: "Твой подарок получит",
  rvSecret: "Никому не говори до обмена подарками.",
  rvBudget: "Бюджет",
  rvDate: "Дата",
  rvNote: "От организатора",
  rvHide: "Скрыть имя",
  rvHidden: "Имя скрыто.",
  rvAgain: "Показать имя ещё раз",
  rvOwn: "Организовать своего Тайного Санту",
  rvOwnText: "Бесплатно, без почты и регистрации.",
  rvBadTitle: "Ссылка неполная",
  rvBadText: "Часть ссылки потерялась по дороге. Попроси организатора прислать её ещё раз и открой прямо из сообщения.",
  hoTitle: (name) => `${name}, теперь твоя очередь`,
  hoBack: "Назад к ссылкам",
  hoDone: "Скрыть и вернуться к списку",
  wishesTitle: "Пожелания (необязательно)",
  wishesHint: "Что хотел бы получить каждый. Тот, кто вытянет это имя, увидит пожелания рядом с ним.",
  wishPh: "Книга, чай, ничего съедобного…",
  wishFor: (name) => `Пожелания: ${name}`,
  rvWish: "Пожелания",
  rvDays: (n) =>
    n === 0 ? "Уже сегодня"
      : n === 1 ? "Уже завтра"
      : `${n % 10 === 1 && n % 100 !== 11 ? "Остался" : "Осталось"} ${n} ${ruN(n, "день", "дня", "дней")}`,
  rvCalendar: "Добавить в календарь",
  rvIdeas: "Нужны идеи подарков?",
  icsLink: "Твоя личная ссылка (никому не показывай)",
  icsAlarm: "Не забудь про подарок: ты чей-то Тайный Санта",
  groupCopy: "Копировать сообщение для группы",
  groupCopied: "Сообщение скопировано",
  groupMessage: (title, budget, when, n) =>
    `Жеребьёвка Тайного Санты${title ? ` «${title}»` : ""} готова: ${n} ${ruN(n, "участник", "участника", "участников")}. Каждый получит личную ссылку с одним именем — того, кому он дарит подарок.${budget ? ` Бюджет: ${ruEnd(budget)}` : ""}${when ? ` Обмен подарками: ${ruEnd(when)}` : ""} Никому ни слова!`,
  examples: ["Аня", "Дима", "Катя", "Миша", "Лена", "Артём", "Оля", "Саша"],
};
// </santa-lang ru>

// <santa-lang uk> Ukrainian
// Ukrainian: informal «ти»; «…» quotation marks; the apostrophe inside words
// is ’ (U+2019): ім’я, п’ятниця. Since 2023 Ukraine keeps Christmas on
// 25 December and St Nicholas on 6 December: the examples speak of Різдво,
// never of Дід Мороз. The game is «Таємний Санта», the draw «жеребкування».
// A typed name is never declined: every sentence keeps it in the nominative
// («Твій подарунок отримає» above the name, «не може витягнути ім’я Андрій»),
// and nothing is said in the past tense about «ти», which would need a
// gender. Buttons are infinitives, as on the site's Ukrainian wheel.

/** The form of a Ukrainian noun after a number: 1 ім’я, 2 імені, 5 імен (11–14: the last one). */
const ukN = (n: number, one: string, few: string, many: string): string => {
  const ones = n % 10;
  const tens = n % 100;
  if (tens >= 11 && tens <= 14) return many;
  if (ones === 1) return one;
  return ones >= 2 && ones <= 4 ? few : many;
};

/** Ends a sentence: a long date («25 грудня 2026 р.») or a budget («500 грн.») already ends with a period, which is not doubled. */
const ukEnd = (s: string): string => (s.endsWith(".") ? s : `${s}.`);

const uk: SantaStrings = {
  locale: "uk-UA",
  tabGroup: "Група",
  tabLinks: "Посилання",
  namesLabel: "Імена",
  namesHint: "По одному імені в рядку.",
  count: (n) => `${n} ${ukN(n, "ім’я", "імені", "імен")}`,
  needThree: "Додай щонайменше 3 імені. Якщо вас двоє, кожен знатиме, хто йому дарує.",
  duplicate: (name) => `Ім’я «${name}» записано двічі. Додай прізвище або ініціал, щоб їх розрізняти.`,
  tooMany: (max) => `Максимум учасників: ${max}.`,
  rulesTitle: "Правила (необов’язково)",
  exclTitle: "Хто кому не дарує",
  exclHint: "Пари, члени однієї сім’ї, керівник і його команда.",
  exclGiver: "Хто дарує",
  exclReceiver: "Чиє ім’я не можна витягнути",
  exclMid: "не може витягнути ім’я",
  exclBoth: "і навпаки",
  exclAdd: "Додати",
  exclRemove: (a, b) => `Видалити правило ${a} – ${b}`,
  exclEmpty: "Спочатку впиши імена: правила обирають серед них.",
  noSwaps: "Ніхто не дарує тому, хто дарує йому",
  detailsTitle: "Про свято (необов’язково)",
  detailsHint: "Кожен побачить це поруч із витягнутим ім’ям.",
  fTitle: "Назва свята",
  fTitlePh: "Різдвяний корпоратив",
  fBudget: "Бюджет",
  fBudgetPh: "500 грн",
  fDate: "Дата обміну подарунками",
  fNote: "Повідомлення для всіх",
  fNotePh: "Подарунки під ялинку до п’ятниці.",
  draw: "Провести жеребкування",
  drawFoot: "Жеребкування відбувається у твоєму браузері. Ти не побачиш, хто кому дарує.",
  hub: ["ТЯГНУТИ", "жереб", "Провести жеребкування"],
  impossible: "З такими правилами жеребкування неможливе: комусь немає кому дарувати. Прибери одне правило й спробуй ще раз.",
  hard: "З такими правилами провести жеребкування не вдалося. Прибери одне правило й спробуй ще раз.",
  doneBanner: "Жеребкування готове",
  doneCount: (n) => `${n} ${ukN(n, "учасник", "учасники", "учасників")}`,
  doneText: "Ніхто не витягнув власного імені, а хто кому дарує, не знаєш навіть ти.",
  goLinks: "Надіслати посилання",
  close: "Закрити",
  linksIntro: "Надішли кожному його особисте посилання. У кожному — одне ім’я: чужих посилань не відкривай.",
  sentCount: (sent, n) => `Надіслано: ${sent} з ${n}`,
  send: "Надіслати",
  copy: "Копіювати",
  copied: "Скопійовано",
  whatsapp: "WhatsApp",
  email: "Пошта",
  showHere: "Показати тут",
  markSent: (name) => `${name}: посилання надіслано`,
  sentTag: "Надіслано",
  message: (name, title, url) =>
    `Привіт, ${name}! Жеребкування Таємного Санти${title ? ` «${title}»` : ""} готове. Відкрий посилання, щоб дізнатися, кому ти даруєш подарунок, і нікому не кажи: ${url}`,
  mailSubject: (title) => `Жеребкування Таємного Санти${title ? `: ${title}` : ""}`,
  redraw: "Повторити жеребкування",
  redrawWarn: "Нове жеребкування змінить усі імена. Уже надіслані посилання застаріють: кожному доведеться надіслати нове.",
  redrawYes: "Так, повторити жеребкування",
  cancel: "Скасувати",
  spoilerTitle: "Подивитися, хто кому дарує",
  spoilerWarn: "Для тебе сюрпризу вже не буде. Знадобиться, якщо хтось вибув або загубив посилання.",
  spoilerShow: "Показати всі пари",
  arrow: "дарує подарунок:",
  startOver: "Почати заново",
  startOverWarn: "Імена, правила й жеребкування буде видалено з цього браузера.",
  startOverYes: "Так, видалити все",
  stale: "Після цього жеребкування група змінилася. Проведи жеребкування ще раз, щоб урахувати зміни.",
  drawnAt: (when) => `Жеребкування від ${when}`,
  noLinksYet: "Посилання з’являться тут після жеребкування.",
  rvKicker: "Таємний Санта",
  rvFor: (name) => `${name}, жереб кинуто`,
  rvLead: "Покрути колесо й дізнайся, кому ти даруєш подарунок.",
  rvSpin: (name) => `Я — ${name}: крутити колесо`,
  rvNotYou: (name) => `Ти не ${name}? Це посилання не для тебе: будь ласка, закрий сторінку.`,
  rvSkip: "Показати ім’я без колеса",
  rvHub: ["КРУТИТИ", "щоб дізнатися", "Крутити колесо, щоб дізнатися ім’я"],
  rvBanner: "Твій подарунок отримає",
  rvSecret: "Нікому не кажи до обміну подарунками.",
  rvBudget: "Бюджет",
  rvDate: "Дата",
  rvNote: "Від організатора",
  rvHide: "Сховати ім’я",
  rvHidden: "Ім’я сховано.",
  rvAgain: "Показати ім’я ще раз",
  rvOwn: "Організувати свого Таємного Санту",
  rvOwnText: "Безкоштовно, без пошти й реєстрації.",
  rvBadTitle: "Посилання неповне",
  rvBadText: "Частина посилання загубилася дорогою. Попроси організатора надіслати його ще раз і відкрий безпосередньо з повідомлення.",
  hoTitle: (name) => `${name}, тепер твоя черга`,
  hoBack: "Назад до посилань",
  hoDone: "Сховати й повернутися до списку",
  wishesTitle: "Побажання (необов’язково)",
  wishesHint: "Що кожен хотів би отримати. Той, хто витягне це ім’я, побачить побажання поруч із ним.",
  wishPh: "Книжка, чай, нічого їстівного…",
  wishFor: (name) => `Побажання: ${name}`,
  rvWish: "Побажання",
  rvDays: (n) =>
    n === 0 ? "Уже сьогодні"
      : n === 1 ? "Уже завтра"
      : `${n % 10 === 1 && n % 100 !== 11 ? "Залишився" : "Залишилося"} ${n} ${ukN(n, "день", "дні", "днів")}`,
  rvCalendar: "Додати до календаря",
  rvIdeas: "Потрібні ідеї подарунків?",
  icsLink: "Твоє особисте посилання (нікому не показуй)",
  icsAlarm: "Не забудь про подарунок: ти чийсь Таємний Санта",
  groupCopy: "Копіювати повідомлення для групи",
  groupCopied: "Повідомлення скопійовано",
  groupMessage: (title, budget, when, n) =>
    `Жеребкування Таємного Санти${title ? ` «${title}»` : ""} готове: ${n} ${ukN(n, "учасник", "учасники", "учасників")}. Кожен отримає особисте посилання з одним ім’ям — того, кому він дарує подарунок.${budget ? ` Бюджет: ${ukEnd(budget)}` : ""}${when ? ` Обмін подарунками: ${ukEnd(when)}` : ""} Нікому ані слова!`,
  examples: ["Оля", "Андрій", "Ірина", "Тарас", "Соломія", "Дмитро", "Оксана", "Богдан"],
};
// </santa-lang uk>

// <santa-lang cs> Czech
const cs: SantaStrings = { ...en, locale: "cs" };
// </santa-lang cs>

// <santa-lang sv> Swedish
const sv: SantaStrings = { ...en, locale: "sv" };
// </santa-lang sv>

// <santa-lang ro> Romanian
const ro: SantaStrings = { ...en, locale: "ro" };
// </santa-lang ro>

export const SANTA_STRINGS: Record<SantaLang, SantaStrings> = { en, fr, es, pt, de, it, nl, pl, tr, ru, uk, cs, sv, ro };

export const santaStrings = (lang: string | undefined): SantaStrings =>
  SANTA_STRINGS[(lang ?? "en") as SantaLang] ?? en;
