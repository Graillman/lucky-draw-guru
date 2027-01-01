// The elimination wheel, in each of its languages (ELIM_LANGS below): the
// texts of each page (components/EliminationPage.astro). Every page shows the
// home's wheel with its elimination mode switched on (HomepageIsland, prop
// `elimination`): each name drawn leaves the wheel and the last one left
// wins, with the ranking.
//
// The pages added after English and French are written for their own readers
// (their classroom words, their party games), not translated line by line,
// and speak to the reader as the rest of the site does in that language. They
// say what the list does with a name typed twice: identical lines count once
// (ParticipantInput keeps each name once), so nobody has two slices.
//
// Addresses: a search by page titles (December 2026) found no competing tool
// with a page of its own for this draw in these languages, only general
// wheels whose titles name the wheel the way the site does ("Ruleta
// aleatoria online gratis y sin registro", "Ruleta de Nombres Online"). Each
// address joins that word for the wheel to the word the tool shows for the
// format (ELIM_UI), in the form of the site's other wheels in that language:
// - es: "ruleta de eliminación" (the switch says "Quitar al ganador tras cada giro").
// - pt: "roleta de eliminação" (Brazilian wheels: "Roleta de Sorteio Online
//   Grátis", "Roleta de Nomes Online Grátis"; the switch: "Remover o vencedor após cada giro").
// - de: "Glücksrad mit Ausscheiden" (German wheels: "Glücksrad online
//   erstellen und drehen", "Namens-Generator Glücksrad"; the switch:
//   "Gewinner nach jeder Ziehung entfernen"). "Spiele mit / ohne Ausscheiden" is how German
//   speakers sort party and school games; the address follows
//   /gluecksrad-mit-prozent. ("Ausscheidung" alone also means excretion.)
// - it: "ruota a eliminazione" (Italian wheels: "Gira la ruota online", "Ruota
//   della fortuna", "Ruota dei nomi"; the switch: "Togli il vincitore dopo ogni giro"),
//   "a eliminazione" being the Italian form for games and tournaments.
//
// Every sentence describes what the tool does (components/HomepageIsland.tsx,
// lib/drawnOut.ts) and quotes its buttons as they are shown in that language
// (ELIM_UI in HomepageIsland.tsx): change them together.
//
// The odds given in "Is it fair?": with n names and one name drawn evenly at
// each spin, a name is still there after k spins with probability (n-k)/n, so
// it leaves at any given spin, or stays last, with probability 1/n.

/** The languages this page exists in; the first one is the default of the hreflang cluster. */
export const ELIM_LANGS = ['en', 'fr', 'es', 'pt', 'de', 'it'] as const;
export type ElimLang = (typeof ELIM_LANGS)[number];

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface Link { href: string; title: string; desc: string }

export interface EliminationPage {
  path: string;
  locale: string;
  title: string;
  description: string;
  h1: string;
  /** The word on the price tag next to the title. */
  free: string;
  sub: string;
  /** Home page of the language, for the breadcrumb. */
  homeLabel: string;
  homePath: string;
  crumb: string;
  stepsTitle: string;
  steps: Item[];
  /** Under the drawing of a run (eight wheels, from eight slices to one). */
  runCaption: string;
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  fairTitle: string;
  fair: string[];
  usesTitle: string;
  uses: Item[];
  faqTitle: string;
  faq: QA[];
  linksTitle: string;
  links: Link[];
}

const SITE = 'https://realwheelpicker.com';

export const ELIMINATION_PAGES: Record<ElimLang, EliminationPage> = {
  en: {
    path: "/elimination-wheel",
    locale: "en_US",
    title: "Elimination Wheel: Last One Standing Wheel Spinner",
    description: "Spin the wheel: the name drawn is out. Keep spinning until one name is left, the winner, with the full ranking. Free, fair, no sign-up.",
    h1: "Elimination Wheel",
    free: "Free",
    sub: "one name out per spin, the last one left wins",
    homeLabel: "Spin the Wheel",
    homePath: "/",
    crumb: "Elimination Wheel",
    stepsTitle: "How the elimination wheel works",
    steps: [
      { title: "Enter the names", text: "One name per line: type them, paste a list, or use Import for a file. “Remove the winner after each spin” is already on." },
      { title: "Spin the wheel", text: "The name it stops on is eliminated: it leaves the wheel and the list, and the ticket tells you how many are left." },
      { title: "Press Continue", text: "The next spin starts at once, with one name fewer. Repeat until a single name remains." },
      { title: "The last name wins", text: "The winner's ticket shows the final ranking: the winner first, then everyone else, from the last name eliminated to the first." },
    ],
    runCaption: "Eight names, seven spins, one winner: the wheel loses a slice at each spin.",
    factsTitle: "What elimination mode does, exactly",
    factsLede: "No hidden rule: this is everything that happens between the first spin and the last.",
    facts: [
      { title: "One name out per spin", text: "Each spin draws one of the names still on the wheel, all with the same chance, using your browser's cryptographic generator (<code>crypto.getRandomValues</code>)." },
      { title: "A ranking, not just a winner", text: "The order of elimination ranks the whole list. The last name out is second, the one before is third, and so on: enough to award several prizes in a single run." },
      { title: "Everyone can come back", text: "A button under the list, for example “Put back the 3 eliminated names”, returns each name to its place between two spins. At the end of a run, “Start again” does the same." },
      { title: "It can run by itself", text: "Under the mode's switch, turn on “Keep spinning automatically”: after each elimination the next spin starts by itself, until one name is left. “Pause”, on the ticket, stops the wait." },
      { title: "The run is kept", text: "The names out and the final ranking are saved in your browser, on your own device. Reload the page or close the tab: the run is where you left it." },
    ],
    fairTitle: "Is an elimination draw fair?",
    fair: [
      "Yes, and the arithmetic is short. Take eight names. At the first spin each has 1 chance in 8 of going out. A name that stays then has 1 chance in 7 at the second spin, 1 in 6 at the third, and so on.",
      "Multiply the steps and every place comes out the same: each name has exactly 1 chance in 8 of going out first, 1 in 8 of finishing second, and 1 in 8 of being the last one standing. The final ranking is a random order of your list, in which every order is equally likely.",
      "So eliminating changes nobody's odds compared with a single spin. What it changes is the show: the suspense lasts seven spins instead of one, and you end with a complete ranking. If that order is all you need, without the spins, the <a href=\"/list-randomizer\">list randomizer</a> gives it in one click.",
      "One thing cannot tilt the odds: writing a name twice. A repeated line counts once, so every name has a single slice of the wheel; the number above the list shows how many names are in play. For two people with the same first name, add an initial.",
    ],
    usesTitle: "When an elimination beats a single draw",
    uses: [
      { title: "Giveaways and live streams", text: "Viewers watch the names fall one by one, and the last one standing takes the prize. With “Keep spinning automatically”, a single press of the spin button runs the whole elimination while you comment. Record your screen: the recording is your proof." },
      { title: "In class", text: "Use the order of elimination as the order of the presentations, or let the last name left choose the next activity. Nobody is drawn twice, nobody is forgotten." },
      { title: "Choosing between options", text: "Films, restaurants, names for a project: put every option on the wheel and strike them out one at a time until a single one is left." },
      { title: "Party games and forfeits", text: "A last-one-standing round between friends, or the reverse rule: the first three names out do the washing-up." },
    ],
    faqTitle: "Questions about the elimination wheel",
    faq: [
      { q: "Is the last name standing really chosen at random?", a: "Yes. Each spin draws one of the remaining names with crypto.getRandomValues(), the cryptographically secure generator built into your browser, and every name still on the wheel has the same chance. The wheel has no setting to protect a name or to send one out." },
      { q: "Does the order of elimination favour anyone?", a: "No. Every name has the same chance of each place: with 10 names, 1 chance in 10 of going out first and 1 in 10 of winning. Writing a name twice changes nothing: a repeated line counts once." },
      { q: "Can the wheel run the whole elimination by itself?", a: "Yes. Under “Remove the winner after each spin”, turn on “Keep spinning automatically”: press the spin button once, and the wheel eliminates the names one after the other until the winner. Each eliminated name stays on screen for a few seconds; “Pause”, on the ticket, stops the wait and “Continue” starts the next spin." },
      { q: "Can I bring back the eliminated names?", a: "Yes, between two spins: a button under the list, for example “Put back the 3 eliminated names”, returns each one to its place. At the end of a run, “Start again” does it too." },
      { q: "Can I see the ranking again after closing the winner's ticket?", a: "Yes. A “Final ranking” link appears under the “Start again” button and reopens it, even after the page is reloaded. From the ticket you can copy the ranking or share it." },
      { q: "What if I write the same name twice?", a: "The repeated line counts once: the name has a single slice and the same chance as the others. The number above the list shows how many names are in play. For two people with the same first name, add an initial to tell them apart." },
      { q: "Can I switch elimination off?", a: "Yes, with the “Remove the winner after each spin” switch under the list. The wheel then names a winner at each spin and no name leaves. The same switch is on the <a href=\"/\">main wheel</a>, where it is off until you turn it on." },
      { q: "How long does a run take?", a: "One spin for each name eliminated: 7 spins for 8 names, 29 for a class of 30. For a much longer list, the <a href=\"/list-randomizer\">list randomizer</a> gives the complete order in one click." },
      { q: "Is it free?", a: "Yes, and there is no account to create. The site is paid for by advertising." },
    ],
    linksTitle: "Other ways to draw",
    links: [
      { href: "/", title: "Spin the Wheel", desc: "The main wheel: one winner at each spin." },
      { href: "/list-randomizer", title: "List Randomizer", desc: "The whole list in a random order, in one click." },
      { href: "/wheel-of-names", title: "Wheel of Names", desc: "Paste a list of names and draw one at random." },
      { href: "/random-team-generator", title: "Team Generator", desc: "Even teams, picked at random." },
      { href: "/giveaway-picker", title: "Giveaway Picker", desc: "Draw the winners of a giveaway from a list of entrants." },
      { href: "/weighted-random-picker", title: "Weighted Picker", desc: "A wheel where each entry has its own odds." },
    ],
  },
  fr: {
    path: "/tirage-au-sort-par-elimination",
    locale: "fr_FR",
    title: "Tirage au sort par élimination\u202F: la roue où le dernier gagne",
    description: "Lancez la roue\u202F: le nom tiré est éliminé. Continuez jusqu'au dernier nom, qui gagne, avec le classement complet. Gratuit, sans inscription.",
    h1: "Tirage au sort par élimination",
    free: "Gratuit",
    sub: "un nom sort à chaque lancer, le dernier qui reste gagne",
    homeLabel: "Tirage au sort",
    homePath: "/tirage-au-sort",
    crumb: "Tirage au sort par élimination",
    stepsTitle: "Comment se déroule un tirage par élimination",
    steps: [
      { title: "Entrez les noms", text: "Un nom par ligne\u202F: tapez-les, collez une liste ou utilisez «\u202FImporter\u202F» pour un fichier. «\u202FRetirer le gagnant après chaque tirage\u202F» est déjà activé." },
      { title: "Lancez la roue", text: "Le nom sur lequel elle s'arrête est éliminé\u202F: il quitte la roue et la liste, et le ticket indique combien il en reste." },
      { title: "Cliquez sur «\u202FContinuer\u202F»", text: "Le lancer suivant part aussitôt, avec un nom de moins. Recommencez jusqu'à ce qu'il n'en reste qu'un." },
      { title: "Le dernier nom gagne", text: "Son ticket affiche le classement final\u202F: le gagnant d'abord, puis tous les autres, du dernier éliminé au premier." },
    ],
    runCaption: "Huit noms, sept lancers, un gagnant\u202F: la roue perd une part à chaque lancer.",
    factsTitle: "Ce que fait le mode élimination, exactement",
    factsLede: "Aucune règle cachée\u202F: voici tout ce qui se passe entre le premier lancer et le dernier.",
    facts: [
      { title: "Un nom sort à chaque lancer", text: "Chaque lancer tire l'un des noms encore sur la roue, tous avec la même chance, grâce au générateur cryptographique de votre navigateur (<code>crypto.getRandomValues</code>)." },
      { title: "Un classement, pas seulement un gagnant", text: "L'ordre d'élimination classe toute la liste. Le dernier éliminé est deuxième, l'avant-dernier troisième, et ainsi de suite\u202F: de quoi attribuer plusieurs lots en un seul tirage." },
      { title: "Tout le monde peut revenir", text: "Sous la liste, un bouton (par exemple «\u202FRemettre les 3 noms éliminés\u202F») replace chaque nom à son rang, entre deux lancers. À la fin d'un tirage, «\u202FRecommencer\u202F» fait la même chose." },
      { title: "Il peut tourner tout seul", text: "Sous l'interrupteur du mode, activez «\u202FEnchaîner les lancers automatiquement\u202F»\u202F: après chaque élimination, le lancer suivant part tout seul, jusqu'au dernier nom. «\u202FPause\u202F», sur le ticket, suspend l'enchaînement." },
      { title: "Le tirage est conservé", text: "Les noms éliminés et le classement final sont enregistrés dans votre navigateur, sur votre appareil. Rechargez la page ou fermez l'onglet\u202F: vous retrouvez le tirage là où vous l'avez laissé." },
    ],
    fairTitle: "Un tirage par élimination est-il équitable\u202F?",
    fair: [
      "Oui, et le calcul est court. Prenez huit noms. Au premier lancer, chacun a 1 chance sur 8 de sortir. Un nom qui reste a ensuite 1 chance sur 7 au deuxième lancer, 1 sur 6 au troisième, et ainsi de suite.",
      "Multipliez les étapes\u202F: toutes les places se valent. Chaque nom a exactement 1 chance sur 8 de sortir le premier, 1 sur 8 de finir deuxième et 1 sur 8 d'être le dernier en lice. Le classement final est un ordre aléatoire de votre liste, où tous les ordres sont également probables.",
      "Éliminer ne change donc les chances de personne par rapport à un lancer unique. Ce qui change, c'est le spectacle\u202F: le suspense dure sept lancers au lieu d'un, et vous obtenez un classement complet. Si seul cet ordre vous intéresse, sans les lancers, l'<a href=\"/ordre-de-passage-aleatoire\">ordre de passage aléatoire</a> le donne en un clic.",
      "Une chose ne change pas les chances\u202F: écrire un nom deux fois. Une ligne répétée ne compte qu'une fois, et chaque nom n'a donc qu'une part de la roue\u202F; le nombre affiché au-dessus de la liste indique combien de noms sont en jeu. Pour deux personnes qui portent le même prénom, ajoutez une initiale.",
    ],
    usesTitle: "Quand éliminer vaut mieux qu'un tirage unique",
    uses: [
      { title: "Jeux-concours et lives", text: "Les spectateurs voient les noms tomber un à un, et le dernier en lice remporte le lot. Avec «\u202FEnchaîner les lancers automatiquement\u202F», un seul lancer déroule toute l'élimination pendant que vous commentez. Enregistrez votre écran\u202F: la vidéo sert de preuve." },
      { title: "En classe", text: "L'ordre d'élimination devient l'ordre de passage des exposés, ou bien le dernier nom restant choisit la prochaine activité. Personne n'est tiré deux fois, personne n'est oublié." },
      { title: "Choisir entre plusieurs options", text: "Films, restaurants, noms de projet\u202F: mettez toutes les options sur la roue et éliminez-les une à une jusqu'à la dernière." },
      { title: "Soirées et gages", text: "Une manche «\u202Fle dernier debout\u202F» entre amis, ou la règle inverse\u202F: les trois premiers noms éliminés font la vaisselle." },
    ],
    faqTitle: "Questions sur le tirage par élimination",
    faq: [
      { q: "Le dernier nom restant est-il vraiment tiré au hasard\u202F?", a: "Oui. Chaque lancer tire l'un des noms restants avec crypto.getRandomValues(), le générateur cryptographique intégré à votre navigateur, et tous les noms encore sur la roue ont la même chance. La roue n'a aucun réglage pour protéger un nom ou en faire sortir un." },
      { q: "L'ordre d'élimination avantage-t-il quelqu'un\u202F?", a: "Non. Chaque nom a la même chance d'occuper chaque place\u202F: avec 10 noms, 1 chance sur 10 de sortir le premier et 1 sur 10 de gagner. Écrire un nom deux fois n'y change rien\u202F: une ligne répétée ne compte qu'une fois." },
      { q: "La roue peut-elle enchaîner toute l'élimination seule\u202F?", a: "Oui. Sous l'interrupteur «\u202FRetirer le gagnant après chaque tirage\u202F», activez «\u202FEnchaîner les lancers automatiquement\u202F»\u202F: un seul lancer, et la roue élimine les noms l'un après l'autre jusqu'au gagnant. Chaque nom éliminé reste affiché quelques secondes\u202F; «\u202FPause\u202F», sur le ticket, suspend l'enchaînement et «\u202FContinuer\u202F» lance le tirage suivant." },
      { q: "Peut-on faire revenir les noms éliminés\u202F?", a: "Oui, entre deux lancers\u202F: sous la liste, un bouton (par exemple «\u202FRemettre les 3 noms éliminés\u202F») replace chacun à son rang. À la fin d'un tirage, «\u202FRecommencer\u202F» le fait aussi." },
      { q: "Peut-on revoir le classement après avoir fermé le ticket\u202F?", a: "Oui. Un lien «\u202FClassement final\u202F» apparaît sous le bouton «\u202FRecommencer\u202F» et le rouvre, même après un rechargement de la page. Depuis le ticket, vous pouvez copier le classement ou le partager." },
      { q: "Que se passe-t-il si j'écris deux fois le même nom\u202F?", a: "La ligne répétée ne compte qu'une fois\u202F: le nom n'a qu'une part et la même chance que les autres. Le nombre affiché au-dessus de la liste indique combien de noms sont en jeu. Pour deux personnes qui portent le même prénom, ajoutez une initiale pour les distinguer." },
      { q: "Peut-on désactiver l'élimination\u202F?", a: "Oui, avec l'interrupteur «\u202FRetirer le gagnant après chaque tirage\u202F», sous la liste. La roue désigne alors un gagnant à chaque lancer et aucun nom ne sort. Le même interrupteur se trouve sur la <a href=\"/tirage-au-sort\">roue principale</a>, où il reste désactivé tant que vous ne l'activez pas." },
      { q: "Combien de temps dure un tirage\u202F?", a: "Un lancer par nom éliminé\u202F: 7 lancers pour 8 noms, 29 pour une classe de 30. Pour une liste bien plus longue, l'<a href=\"/ordre-de-passage-aleatoire\">ordre de passage aléatoire</a> donne le classement complet en un clic." },
      { q: "Est-ce gratuit\u202F?", a: "Oui, et il n'y a aucun compte à créer. Le site est financé par la publicité." },
    ],
    linksTitle: "D'autres tirages au sort",
    links: [
      { href: "/tirage-au-sort", title: "Tirage au sort en ligne", desc: "La roue principale\u202F: un gagnant à chaque lancer." },
      { href: "/ordre-de-passage-aleatoire", title: "Ordre de passage aléatoire", desc: "Toute la liste dans un ordre tiré au hasard, en un clic." },
      { href: "/roue-des-noms", title: "Roue des noms", desc: "Collez une liste de prénoms et tirez un nom au hasard." },
      { href: "/tirage-au-sort-equipes", title: "Tirage au sort d'équipes", desc: "Des équipes de taille égale, tirées au hasard." },
      { href: "/tirage-au-sort-instagram", title: "Tirage au sort Instagram", desc: "Désignez le gagnant d'un jeu-concours parmi les commentaires." },
      { href: "/tirage-au-sort-pondere", title: "Roue de la chance avec pourcentage", desc: "Une roue où chaque part a sa propre chance." },
    ],
  },
  es: {
    path: "/ruleta-de-eliminacion",
    locale: "es_ES",
    title: "Ruleta de eliminación: gana el último nombre que queda",
    description: "Gira la ruleta: el nombre que sale queda eliminado. Sigue hasta que solo quede uno, el ganador, y obtén la clasificación completa. Gratis y sin registro.",
    h1: "Ruleta de eliminación",
    free: "Gratis",
    sub: "un nombre fuera en cada giro, gana el último que queda",
    homeLabel: "Sorteo online",
    homePath: "/sorteo-online",
    crumb: "Ruleta de eliminación",
    stepsTitle: "Cómo funciona la ruleta de eliminación",
    steps: [
      { title: "Escribe los nombres", text: "Un nombre por línea: escríbelos, pega una lista o usa «Importar» para cargar un archivo. El modo eliminación ya está activado." },
      { title: "Gira la ruleta", text: "El nombre en el que se detiene queda eliminado: sale de la ruleta y de la lista, y el ticket te dice cuántos quedan." },
      { title: "Pulsa «Continuar»", text: "El siguiente giro arranca al momento, con un nombre menos. Repite hasta que solo quede uno." },
      { title: "Gana el último nombre", text: "Su ticket muestra la clasificación final: primero el ganador y después todos los demás, del último eliminado al primero." },
    ],
    runCaption: "Ocho nombres, siete giros, un ganador: la ruleta pierde una porción en cada giro.",
    factsTitle: "Qué hace exactamente el modo eliminación",
    factsLede: "Sin reglas ocultas: esto es todo lo que pasa entre el primer giro y el último.",
    facts: [
      { title: "Un nombre fuera en cada giro", text: "Cada giro saca uno de los nombres que siguen en la ruleta, todos con la misma probabilidad, gracias al generador criptográfico de tu navegador (<code>crypto.getRandomValues</code>)." },
      { title: "Una clasificación, no solo un ganador", text: "El orden de eliminación clasifica toda la lista: el último eliminado queda segundo; el penúltimo, tercero, y así sucesivamente. Con un solo sorteo puedes repartir varios premios." },
      { title: "Todos pueden volver", text: "Debajo de la lista, un botón (por ejemplo, «Devolver los 3 nombres eliminados») vuelve a poner cada nombre en su sitio, entre dos giros. Al terminar el sorteo, «Empezar de nuevo» hace lo mismo." },
      { title: "Puede girar sola", text: "Debajo del interruptor del modo, activa «Seguir girando automáticamente»: después de cada eliminación, el siguiente giro arranca solo, hasta que queda un único nombre. «Pausar», en el ticket, detiene la espera." },
      { title: "El sorteo se guarda", text: "Los nombres eliminados y la clasificación final se guardan en tu navegador, en tu propio dispositivo. Recarga la página o cierra la pestaña: el sorteo sigue donde lo dejaste." },
    ],
    fairTitle: "¿Es justo un sorteo por eliminación?",
    fair: [
      "Sí, y la cuenta es corta. Pongamos ocho nombres. En el primer giro, cada uno tiene 1 posibilidad entre 8 de quedar eliminado. Un nombre que sigue en la ruleta tiene después 1 entre 7 en el segundo giro, 1 entre 6 en el tercero, y así sucesivamente.",
      "Multiplica los pasos y todos los puestos salen iguales: cada nombre tiene exactamente 1 posibilidad entre 8 de caer el primero, 1 entre 8 de quedar segundo y 1 entre 8 de ser el último en pie. La clasificación final es un orden al azar de tu lista, y todos los órdenes posibles son igual de probables.",
      "Así que eliminar no cambia las probabilidades de nadie respecto a un único giro. Lo que cambia es el espectáculo: la emoción dura siete giros en lugar de uno, y al final tienes una clasificación completa. Si solo necesitas ese orden, sin los giros, el <a href=\"/orden-aleatorio\">orden aleatorio</a> te lo da en un clic.",
      "Tampoco cambia nada escribir un nombre dos veces: dos líneas idénticas cuentan como una, así que cada nombre tiene una sola porción de la ruleta. El contador que hay encima de la lista te dice cuántos nombres entran en el sorteo. Si dos personas se llaman igual, distínguelas, por ejemplo con la inicial del apellido.",
    ],
    usesTitle: "Cuándo eliminar es mejor que un solo sorteo",
    uses: [
      { title: "Sorteos y directos", text: "Tu público ve caer los nombres uno a uno, y el último en pie se lleva el premio. Con «Seguir girando automáticamente», basta con pulsar una vez «Girar la ruleta» para que toda la eliminación se haga sola mientras tú la comentas. Graba la pantalla: la grabación es tu prueba." },
      { title: "En clase", text: "Usa el orden de eliminación como orden de las exposiciones, o deja que el último nombre que quede elija la siguiente actividad. Nadie sale dos veces y nadie se queda sin su turno." },
      { title: "Elegir entre varias opciones", text: "Películas, restaurantes, nombres para el equipo: pon todas las opciones en la ruleta y ve descartándolas una a una hasta que solo quede una." },
      { title: "Fiestas y castigos", text: "Una ronda entre amigos en la que gana el último en pie, o la regla al revés: los tres primeros eliminados friegan los platos." },
    ],
    faqTitle: "Preguntas sobre la ruleta de eliminación",
    faq: [
      { q: "¿El último nombre que queda se elige de verdad al azar?", a: "Sí. Cada giro saca uno de los nombres que quedan con crypto.getRandomValues(), el generador criptográfico integrado en tu navegador, y todos los nombres que siguen en la ruleta tienen la misma probabilidad. La ruleta no tiene ningún ajuste para proteger un nombre ni para hacer que salga otro." },
      { q: "¿El orden de eliminación favorece a alguien?", a: "No. Cada nombre tiene la misma probabilidad de ocupar cada puesto: con 10 nombres, 1 posibilidad entre 10 de caer el primero y 1 entre 10 de ganar. Escribir un nombre en varias líneas tampoco cambia nada: las líneas idénticas cuentan como una sola." },
      { q: "¿Puede la ruleta hacer sola toda la eliminación?", a: "Sí. Debajo del interruptor «Quitar al ganador tras cada giro», activa «Seguir girando automáticamente»: pulsa una vez «Girar la ruleta» y la ruleta irá eliminando nombres, uno tras otro, hasta que solo quede el ganador. Cada nombre eliminado se queda unos segundos en pantalla; «Pausar», en el ticket, detiene la espera y «Continuar» lanza el siguiente giro." },
      { q: "¿Puedo recuperar los nombres eliminados?", a: "Sí, entre dos giros: debajo de la lista, un botón (por ejemplo, «Devolver los 3 nombres eliminados») vuelve a poner cada uno en su sitio. Al terminar el sorteo, «Empezar de nuevo» hace lo mismo." },
      { q: "¿Puedo volver a ver la clasificación después de cerrar el ticket del ganador?", a: "Sí. Debajo del botón «Empezar de nuevo» aparece un enlace «Clasificación final» que la vuelve a abrir, incluso después de recargar la página. Desde el ticket puedes copiar la clasificación o compartirla." },
      { q: "¿Qué pasa si escribo el mismo nombre dos veces?", a: "Cuenta una sola vez: dos líneas idénticas son un único nombre para la ruleta, con una sola porción y la misma probabilidad que los demás. El contador que hay encima de la lista te dice cuántos nombres entran en el sorteo. Si hay dos personas con el mismo nombre, añade algo que las distinga, como la inicial del apellido: así serán dos nombres en la ruleta." },
      { q: "¿Se puede desactivar la eliminación?", a: "Sí, con el interruptor «Quitar al ganador tras cada giro», debajo de la lista. A partir de ahí la ruleta señala un ganador en cada giro y ningún nombre sale de ella. El mismo interruptor aparece en la <a href=\"/sorteo-online\">ruleta principal</a>, donde está apagado hasta que tú lo actives." },
      { q: "¿Cuánto dura un sorteo por eliminación?", a: "Un giro por cada nombre eliminado: 7 giros para 8 nombres, 29 para una clase de 30. Para una lista mucho más larga, el <a href=\"/orden-aleatorio\">orden aleatorio</a> da la clasificación completa en un clic." },
      { q: "¿Es gratis?", a: "Sí, y no hay que crear ninguna cuenta. La web se financia con publicidad." },
    ],
    linksTitle: "Otros sorteos",
    links: [
      { href: "/sorteo-online", title: "Sorteo online", desc: "La ruleta principal: un ganador en cada giro." },
      { href: "/orden-aleatorio", title: "Orden aleatorio", desc: "Toda la lista en un orden al azar, en un clic." },
      { href: "/rueda-de-la-suerte", title: "Ruleta de nombres", desc: "Pega una lista de nombres y saca uno al azar." },
      { href: "/generador-de-equipos-aleatorios", title: "Generador de equipos aleatorios", desc: "Equipos del mismo tamaño, hechos al azar." },
      { href: "/generador-de-numeros-aleatorios", title: "Generador de números aleatorios", desc: "Uno o varios números entre dos límites." },
      { href: "/ruleta-con-porcentajes", title: "Ruleta con porcentajes", desc: "Una ruleta en la que cada opción tiene su propia probabilidad." },
    ],
  },
  pt: {
    path: "/roleta-de-eliminacao",
    locale: "pt_BR",
    title: "Roleta de eliminação: ganha o último nome que sobrar",
    description: "Gire a roleta: o nome sorteado é eliminado. Continue girando até sobrar um só nome, o vencedor, e veja a classificação completa. Grátis e sem cadastro.",
    h1: "Roleta de eliminação",
    free: "Grátis",
    sub: "um nome sai a cada giro, ganha o último que sobrar",
    homeLabel: "Sorteio online",
    homePath: "/sorteio-online",
    crumb: "Roleta de eliminação",
    stepsTitle: "Como funciona a roleta de eliminação",
    steps: [
      { title: "Escreva os nomes", text: "Um nome por linha: digite os nomes, cole uma lista ou use “Importar” para carregar um arquivo. O modo eliminação já vem ativado." },
      { title: "Gire a roleta", text: "O nome em que ela para é eliminado: sai da roleta e da lista, e o bilhete mostra quantos ainda restam." },
      { title: "Clique em “Continuar”", text: "O próximo giro começa na hora, com um nome a menos. Repita até sobrar um só." },
      { title: "O último nome ganha", text: "O bilhete dele mostra a classificação final: primeiro o vencedor, depois todos os outros, do último eliminado ao primeiro." },
    ],
    runCaption: "Oito nomes, sete giros, um vencedor: a roleta perde uma fatia a cada giro.",
    factsTitle: "O que o modo eliminação faz, exatamente",
    factsLede: "Nenhuma regra escondida: isto é tudo o que acontece entre o primeiro giro e o último.",
    facts: [
      { title: "Um nome sai a cada giro", text: "Cada giro sorteia um dos nomes que ainda estão na roleta, todos com a mesma chance, usando o gerador criptográfico do seu navegador (<code>crypto.getRandomValues</code>)." },
      { title: "Uma classificação, não só um vencedor", text: "A ordem de eliminação classifica a lista inteira: o último eliminado fica em segundo lugar, o penúltimo em terceiro, e assim por diante. Com um único sorteio, dá para distribuir vários prêmios." },
      { title: "Todo mundo pode voltar", text: "Abaixo da lista, um botão (por exemplo, “Devolver os 3 nomes eliminados”) põe cada nome de volta no seu lugar, entre dois giros. No fim do sorteio, “Recomeçar” faz a mesma coisa." },
      { title: "A roleta pode girar sozinha", text: "Logo abaixo de “Remover o vencedor após cada giro”, ative “Continuar girando automaticamente”: depois de cada eliminação, o próximo giro começa sozinho, até sobrar um só nome. “Pausar”, no bilhete, interrompe a espera." },
      { title: "O sorteio fica salvo", text: "Os nomes eliminados e a classificação final ficam salvos no seu navegador, no seu próprio aparelho. Recarregue a página ou feche a aba: o sorteio continua de onde você parou." },
    ],
    fairTitle: "Um sorteio por eliminação é justo?",
    fair: [
      "Sim, e a conta é rápida. Pegue oito nomes. No primeiro giro, cada um tem 1 chance em 8 de sair. Um nome que continua na roleta tem depois 1 chance em 7 no segundo giro, 1 em 6 no terceiro, e assim por diante.",
      "Multiplique as etapas e todas as posições se equivalem: cada nome tem exatamente 1 chance em 8 de sair primeiro, 1 em 8 de terminar em segundo e 1 em 8 de ser o último que sobra. A classificação final é uma ordem aleatória da sua lista, em que todas as ordens são igualmente prováveis.",
      "Ou seja, eliminar não muda a chance de ninguém em relação a um giro único. O que muda é o espetáculo: o suspense dura sete giros em vez de um, e no fim você tem uma classificação completa. Se você só precisa dessa ordem, sem os giros, dá para <a href=\"/embaralhar-lista\">embaralhar a lista</a> em um clique.",
      "Uma coisa não altera as chances: escrever um nome duas vezes. Uma linha repetida conta uma vez só, então cada nome tem uma única fatia da roleta. O número que aparece acima da lista mostra quantos nomes estão no sorteio. Para duas pessoas com o mesmo nome, acrescente a inicial do sobrenome.",
    ],
    usesTitle: "Quando eliminar é melhor que um sorteio único",
    uses: [
      { title: "Sorteios e lives", text: "Quem assiste vê os nomes caírem um a um, e o último que sobra leva o prêmio. Com “Continuar girando automaticamente”, basta clicar uma vez em “Girar a roleta” para a eliminação inteira acontecer sozinha enquanto você comenta. Grave a tela: a gravação é a sua prova." },
      { title: "Na sala de aula", text: "Use a ordem de eliminação como ordem das apresentações, ou deixe o último nome que sobrar escolher a próxima atividade. Ninguém sai duas vezes, ninguém fica esquecido." },
      { title: "Escolher entre opções", text: "Filmes, restaurantes, nomes para um projeto: coloque todas as opções na roleta e vá eliminando uma por uma até sobrar só uma." },
      { title: "Festas e desafios", text: "Uma rodada entre amigos em que ganha o último que sobrar, ou a regra ao contrário: os três primeiros eliminados lavam a louça." },
    ],
    faqTitle: "Perguntas sobre a roleta de eliminação",
    faq: [
      { q: "O último nome que sobra é mesmo sorteado ao acaso?", a: "Sim. Cada giro sorteia um dos nomes restantes com crypto.getRandomValues(), o gerador criptográfico embutido no seu navegador, e todos os nomes que ainda estão na roleta têm a mesma chance. A roleta não tem nenhuma configuração para proteger um nome ou para fazer outro sair." },
      { q: "A ordem de eliminação favorece alguém?", a: "Não. Cada nome tem a mesma chance de ocupar cada posição: com 10 nomes, 1 chance em 10 de sair primeiro e 1 em 10 de ganhar. Escrever um nome duas vezes não muda nada: uma linha repetida conta uma vez só." },
      { q: "A roleta consegue fazer a eliminação inteira sozinha?", a: "Sim. Logo abaixo de “Remover o vencedor após cada giro”, ative “Continuar girando automaticamente”: clique uma vez em “Girar a roleta” e ela vai eliminando os nomes, um depois do outro, até sobrar o vencedor. Cada nome eliminado fica alguns segundos na tela; “Pausar”, no bilhete, interrompe a espera e “Continuar” começa o próximo giro." },
      { q: "Dá para trazer de volta os nomes eliminados?", a: "Sim, entre dois giros: abaixo da lista, um botão (por exemplo, “Devolver os 3 nomes eliminados”) põe cada um de volta no seu lugar. No fim do sorteio, “Recomeçar” faz o mesmo." },
      { q: "Dá para ver a classificação de novo depois de fechar o bilhete do vencedor?", a: "Sim. Um link “Classificação final” aparece abaixo do botão “Recomeçar” e mostra a classificação de novo, mesmo depois de recarregar a página. No bilhete, você pode copiar a classificação ou compartilhá-la." },
      { q: "E se eu escrever o mesmo nome duas vezes?", a: "A linha repetida conta uma vez só: o nome tem uma única fatia e a mesma chance que os outros. O número que aparece acima da lista mostra quantos nomes estão no sorteio. Para duas pessoas com o mesmo nome, acrescente a inicial do sobrenome para diferenciar uma da outra." },
      { q: "Dá para desligar a eliminação?", a: "Sim, é só desativar “Remover o vencedor após cada giro”, abaixo da lista. A partir daí, a roleta aponta um vencedor a cada giro e nenhum nome sai dela. A mesma opção existe na <a href=\"/sorteio-online\">roleta principal</a>, onde fica desativada até você ativá-la." },
      { q: "Quanto tempo dura um sorteio por eliminação?", a: "Um giro para cada nome eliminado: 7 giros para 8 nomes, 29 para uma turma de 30. Para uma lista bem mais longa, dá para <a href=\"/embaralhar-lista\">embaralhar a lista</a> e ter a classificação completa em um clique." },
      { q: "É grátis?", a: "Sim, e não precisa fazer cadastro. O site é mantido por anúncios." },
    ],
    linksTitle: "Outros sorteios",
    links: [
      { href: "/sorteio-online", title: "Sorteio online", desc: "A roleta principal: um vencedor a cada giro." },
      { href: "/embaralhar-lista", title: "Embaralhar lista", desc: "A lista inteira em ordem aleatória, em um clique." },
      { href: "/roleta-de-nomes", title: "Roleta de nomes", desc: "Cole uma lista de nomes e sorteie um ao acaso." },
      { href: "/sorteador-de-times", title: "Sorteador de times", desc: "Times do mesmo tamanho, sorteados na hora." },
      { href: "/sorteador-de-numeros", title: "Sorteador de números", desc: "Um ou vários números entre dois limites." },
      { href: "/roleta-com-porcentagem", title: "Roleta com porcentagem", desc: "Uma roleta em que cada opção tem a sua própria chance." },
    ],
  },
  de: {
    path: "/gluecksrad-mit-ausscheiden",
    locale: "de_DE",
    title: "Glücksrad mit Ausscheiden: Wer zuletzt übrig bleibt, gewinnt",
    description: "Dreh das Rad: Der gezogene Name scheidet aus. Dreh weiter, bis nur noch einer übrig ist: der Gewinner. Mit komplettem Endstand, kostenlos, ohne Anmeldung.",
    h1: "Glücksrad mit Ausscheiden",
    free: "Kostenlos",
    sub: "pro Drehung scheidet ein Name aus, der letzte gewinnt",
    homeLabel: "Zufallsgenerator",
    homePath: "/zufallsgenerator",
    crumb: "Glücksrad mit Ausscheiden",
    stepsTitle: "So funktioniert das Glücksrad mit Ausscheiden",
    steps: [
      { title: "Namen eingeben", text: "Ein Name pro Zeile: Tipp die Namen ein, füg eine Liste ein oder lade über „Importieren“ eine Datei. „Gewinner nach jeder Ziehung entfernen“ ist schon eingeschaltet." },
      { title: "Rad drehen", text: "Der Name, auf dem es stehen bleibt, scheidet aus: Er verschwindet vom Rad und aus der Liste, und das Ticket zeigt, wie viele noch übrig sind." },
      { title: "Auf „Weiter“ klicken", text: "Die nächste Drehung startet sofort, mit einem Namen weniger. Wiederhol das, bis nur noch einer übrig ist." },
      { title: "Der letzte Name gewinnt", text: "Sein Ticket zeigt den Endstand: zuerst den Gewinner, dann alle anderen, vom zuletzt ausgeschiedenen Namen bis zum ersten." },
    ],
    runCaption: "Acht Namen, sieben Drehungen, ein Gewinner: Mit jeder Drehung verliert das Rad ein Feld.",
    factsTitle: "Was beim Ausscheiden genau passiert",
    factsLede: "Keine versteckte Regel: Das ist alles, was zwischen der ersten und der letzten Drehung passiert.",
    facts: [
      { title: "Pro Drehung scheidet ein Name aus", text: "Jede Drehung zieht einen der Namen, die noch auf dem Rad sind, und alle haben dieselbe Chance. Dafür sorgt der kryptografische Zufallsgenerator deines Browsers (<code>crypto.getRandomValues</code>)." },
      { title: "Eine Rangliste, nicht nur ein Gewinner", text: "Die Reihenfolge des Ausscheidens ordnet die ganze Liste: Der zuletzt ausgeschiedene Name landet auf Platz 2, der davor auf Platz 3 und so weiter. So vergibst du mit einer einzigen Auslosung mehrere Preise." },
      { title: "Alle können zurück", text: "Unter der Liste holt ein Knopf (zum Beispiel „Die 3 ausgeschiedenen Namen zurückholen“) jeden Namen zwischen zwei Drehungen an seinen Platz zurück. Am Ende einer Runde macht „Neu starten“ dasselbe." },
      { title: "Das Rad dreht auch allein weiter", text: "Schalte direkt unter „Gewinner nach jeder Ziehung entfernen“ die Option „Automatisch weiterdrehen“ ein: Nach jedem Ausscheiden startet die nächste Drehung von selbst, bis nur noch ein Name übrig ist. „Pause“ auf dem Ticket hält das Warten an." },
      { title: "Die Runde bleibt gespeichert", text: "Die ausgeschiedenen Namen und der Endstand werden in deinem Browser gespeichert, auf deinem eigenen Gerät. Lade die Seite neu oder schließ den Tab: Die Runde geht da weiter, wo du aufgehört hast." },
    ],
    fairTitle: "Ist eine Auslosung mit Ausscheiden fair?",
    fair: [
      "Ja, und die Rechnung ist kurz. Nimm acht Namen. Bei der ersten Drehung scheidet jeder mit einer Wahrscheinlichkeit von 1/8 aus. Einen Namen, der bleibt, trifft es bei der zweiten Drehung dann mit 1/7, bei der dritten mit 1/6 und so weiter.",
      "Multipliziert man die Schritte, kommt für jeden Platz dasselbe heraus: Jeder Name scheidet mit genau 1/8 als Erster aus, landet mit 1/8 auf Platz 2 und bleibt mit 1/8 als Letzter übrig. Der Endstand ist eine zufällige Reihenfolge deiner Liste, in der jede Reihenfolge gleich wahrscheinlich ist.",
      "Das Ausscheiden ändert also niemandes Chancen im Vergleich zu einer einzigen Drehung. Was sich ändert, ist die Show: Die Spannung dauert sieben Drehungen statt nur einer, und am Ende hast du einen vollständigen Endstand. Brauchst du nur diese Reihenfolge, ohne die Drehungen, liefert sie dir das Tool <a href=\"/liste-mischen\">Liste mischen</a> mit einem Klick.",
      "Eines ändert die Chancen garantiert nicht: einen Namen doppelt zu schreiben. Eine wiederholte Zeile zählt nur einmal, also hat jeder Name genau ein Feld auf dem Rad. Die Zahl über der Liste zeigt, wie viele Namen im Spiel sind. Haben zwei Personen denselben Vornamen, häng einfach eine Initiale an.",
    ],
    usesTitle: "Wann Ausscheiden besser ist als eine einzelne Auslosung",
    uses: [
      { title: "Gewinnspiele und Livestreams", text: "Deine Zuschauer sehen die Namen einen nach dem anderen ausscheiden, und wer zuletzt übrig bleibt, bekommt den Preis. Mit „Automatisch weiterdrehen“ reicht ein einziger Klick auf „Rad drehen“, und die ganze Runde läuft von selbst, während du kommentierst. Nimm den Bildschirm auf: Die Aufnahme ist dein Beweis." },
      { title: "Im Unterricht", text: "Nimm die Reihenfolge des Ausscheidens als Reihenfolge für die Referate, oder lass den letzten verbleibenden Namen die nächste Aktivität aussuchen. Niemand kommt doppelt dran, niemand wird vergessen." },
      { title: "Zwischen Optionen wählen", text: "Filme, Restaurants, Namen für ein Projekt: Schreib alle Optionen aufs Rad und lass sie eine nach der anderen ausscheiden, bis nur noch eine übrig ist." },
      { title: "Partyspiele und Pfänder", text: "Eine Runde unter Freunden, in der gewinnt, wer übrig bleibt, oder die umgekehrte Regel: Die ersten drei, die ausscheiden, müssen abspülen." },
    ],
    faqTitle: "Fragen zum Glücksrad mit Ausscheiden",
    faq: [
      { q: "Wird der letzte Name wirklich zufällig bestimmt?", a: "Ja. Jede Drehung zieht einen der übrigen Namen mit crypto.getRandomValues(), dem kryptografisch sicheren Zufallsgenerator in deinem Browser, und jeder Name, der noch auf dem Rad ist, hat dieselbe Chance. Das Rad hat keine Einstellung, die einen Namen schützt oder einen anderen gezielt ausscheiden lässt." },
      { q: "Bevorzugt die Reihenfolge des Ausscheidens jemanden?", a: "Nein. Jeder Name hat für jeden Platz dieselbe Chance: Bei 10 Namen scheidet er mit 1/10 als Erster aus und gewinnt mit 1/10. Einen Namen doppelt zu schreiben ändert nichts: Eine wiederholte Zeile zählt nur einmal." },
      { q: "Kann das Rad die ganze Runde allein durchziehen?", a: "Ja. Schalte unter „Gewinner nach jeder Ziehung entfernen“ die Option „Automatisch weiterdrehen“ ein: Ein Klick auf „Rad drehen“, und das Rad lässt einen Namen nach dem anderen ausscheiden, bis der Gewinner feststeht. Jeder ausgeschiedene Name bleibt ein paar Sekunden zu sehen; „Pause“ auf dem Ticket hält das Warten an, und „Weiter“ startet die nächste Drehung." },
      { q: "Kann ich ausgeschiedene Namen zurückholen?", a: "Ja, zwischen zwei Drehungen: Unter der Liste holt ein Knopf (zum Beispiel „Die 3 ausgeschiedenen Namen zurückholen“) jeden an seinen Platz zurück. Am Ende einer Runde macht „Neu starten“ dasselbe." },
      { q: "Kann ich den Endstand noch einmal sehen, nachdem ich das Ticket geschlossen habe?", a: "Ja. Unter dem Knopf „Neu starten“ erscheint ein Link „Endstand“, der die Rangliste wieder öffnet, auch nachdem du die Seite neu geladen hast. Auf dem Ticket kannst du den Endstand kopieren oder teilen." },
      { q: "Was passiert, wenn ich denselben Namen zweimal eingebe?", a: "Die wiederholte Zeile zählt nur einmal: Der Name hat ein einziges Feld und dieselbe Chance wie alle anderen. Die Zahl über der Liste zeigt, wie viele Namen im Spiel sind. Haben zwei Personen denselben Vornamen, häng eine Initiale an, um sie zu unterscheiden." },
      { q: "Kann ich das Ausscheiden abschalten?", a: "Ja, mit dem Schalter „Gewinner nach jeder Ziehung entfernen“ unter der Liste. Das Rad zieht dann bei jeder Drehung einen Gewinner, und kein Name scheidet aus. Denselben Schalter gibt es beim <a href=\"/zufallsgenerator\">Glücksrad auf der Startseite</a>; dort ist er aus, bis du ihn einschaltest." },
      { q: "Wie lange dauert eine Runde?", a: "Eine Drehung pro ausgeschiedenem Namen: 7 Drehungen bei 8 Namen, 29 bei einer Klasse mit 30 Schülern. Für eine viel längere Liste liefert das Tool <a href=\"/liste-mischen\">Liste mischen</a> die komplette Reihenfolge mit einem Klick." },
      { q: "Ist das kostenlos?", a: "Ja, und du musst kein Konto anlegen. Die Seite finanziert sich über Werbung." },
    ],
    linksTitle: "Weitere Auslosungen",
    links: [
      { href: "/zufallsgenerator", title: "Glücksrad online", desc: "Das Hauptrad: ein Gewinner pro Drehung." },
      { href: "/liste-mischen", title: "Liste mischen", desc: "Die ganze Liste in zufälliger Reihenfolge, mit einem Klick." },
      { href: "/namenrad", title: "Glücksrad mit Namen", desc: "Eine Namensliste einfügen und einen Namen zufällig ziehen." },
      { href: "/gruppen-einteilen", title: "Gruppen einteilen", desc: "Gleich große Teams, per Zufall." },
      { href: "/zufallszahlengenerator", title: "Zufallszahlengenerator", desc: "Eine oder mehrere Zahlen zwischen zwei Grenzen." },
      { href: "/gluecksrad-mit-prozent", title: "Glücksrad mit Prozent", desc: "Ein Rad, auf dem jede Option ihre eigene Chance hat." },
    ],
  },
  it: {
    path: "/ruota-a-eliminazione",
    locale: "it_IT",
    title: "Ruota a eliminazione: vince l'ultimo nome rimasto",
    description: "Gira la ruota: il nome estratto viene eliminato. Continua finché ne resta uno solo, il vincitore, con la classifica completa. Gratis e senza registrazione.",
    h1: "Ruota a eliminazione",
    free: "Gratis",
    sub: "a ogni giro esce un nome, vince l'ultimo rimasto",
    homeLabel: "Sorteggio online",
    homePath: "/sorteggio-online",
    crumb: "Ruota a eliminazione",
    stepsTitle: "Come funziona la ruota a eliminazione",
    steps: [
      { title: "Scrivi i nomi", text: "Un nome per riga: digitali, incolla un elenco o usa «Importa» per caricare un file. La modalità eliminazione è già attiva." },
      { title: "Gira la ruota", text: "Il nome su cui si ferma viene eliminato: esce dalla ruota e dall'elenco, e il biglietto ti dice quanti ne restano." },
      { title: "Premi «Continua»", text: "Il giro successivo parte subito, con un nome in meno. Ripeti finché ne resta uno solo." },
      { title: "Vince l'ultimo nome", text: "Il suo biglietto mostra la classifica finale: prima il vincitore, poi tutti gli altri, dall'ultimo eliminato al primo." },
    ],
    runCaption: "Otto nomi, sette giri, un vincitore: a ogni giro la ruota perde uno spicchio.",
    factsTitle: "Cosa fa, esattamente, la modalità eliminazione",
    factsLede: "Nessuna regola nascosta: ecco tutto quello che succede tra il primo giro e l'ultimo.",
    facts: [
      { title: "Un nome esce a ogni giro", text: "Ogni giro estrae uno dei nomi ancora sulla ruota, tutti con la stessa probabilità, grazie al generatore crittografico del tuo browser (<code>crypto.getRandomValues</code>)." },
      { title: "Una classifica, non solo un vincitore", text: "L'ordine di eliminazione mette in classifica tutto l'elenco: l'ultimo eliminato arriva secondo, il penultimo terzo, e così via. Con una sola estrazione puoi assegnare più premi." },
      { title: "Tutti possono rientrare", text: "Sotto l'elenco, un pulsante (per esempio «Rimetti i 3 nomi eliminati») rimette ogni nome al suo posto, tra un giro e l'altro. Alla fine dell'estrazione, «Ricomincia» fa la stessa cosa." },
      { title: "La ruota può girare da sola", text: "Subito sotto «Togli il vincitore dopo ogni giro», attiva «Continua a girare in automatico»: dopo ogni eliminazione il giro successivo parte da solo, finché resta un solo nome. «Pausa», sul biglietto, ferma l'attesa." },
      { title: "L'estrazione resta salvata", text: "I nomi eliminati e la classifica finale vengono salvati nel tuo browser, sul tuo dispositivo. Ricarica la pagina o chiudi la scheda: ritrovi l'estrazione dove l'avevi lasciata." },
    ],
    fairTitle: "Un'estrazione a eliminazione è equa?",
    fair: [
      "Sì, e il calcolo è breve. Prendi otto nomi. Al primo giro ognuno ha 1 probabilità su 8 di uscire. Un nome che resta sulla ruota ha poi 1 probabilità su 7 al secondo giro, 1 su 6 al terzo, e così via.",
      "Moltiplica i passaggi e tutti i posti si equivalgono: ogni nome ha esattamente 1 probabilità su 8 di uscire per primo, 1 su 8 di arrivare secondo e 1 su 8 di essere l'ultimo rimasto. La classifica finale è un ordine casuale del tuo elenco, in cui tutti gli ordini sono ugualmente probabili.",
      "Eliminare, quindi, non cambia le probabilità di nessuno rispetto a un giro solo. Quello che cambia è lo spettacolo: la suspense dura sette giri invece di uno, e alla fine hai una classifica completa. Se ti serve solo quell'ordine, senza i giri, l'<a href=\"/ordine-casuale\">ordine casuale</a> te lo dà in un clic.",
      "C'è una cosa che non cambia le probabilità: scrivere un nome due volte. Una riga ripetuta conta una sola volta, quindi ogni nome ha un solo spicchio della ruota. Il numero sopra l'elenco indica quanti nomi sono in gioco. Per due persone con lo stesso nome, aggiungi l'iniziale del cognome.",
    ],
    usesTitle: "Quando eliminare è meglio di un'estrazione sola",
    uses: [
      { title: "Giveaway e dirette", text: "Il pubblico vede cadere i nomi uno a uno, e l'ultimo rimasto si porta a casa il premio. Con «Continua a girare in automatico» basta premere una volta «Gira la ruota» e tutta l'eliminazione va avanti da sola mentre commenti. Registra lo schermo: la registrazione è la tua prova." },
      { title: "In classe", text: "Usa l'ordine di eliminazione come ordine delle interrogazioni o delle esposizioni, oppure lascia che l'ultimo nome rimasto scelga la prossima attività. Nessuno esce due volte, nessuno viene dimenticato." },
      { title: "Scegliere tra più opzioni", text: "Film, ristoranti, nomi per un progetto: metti tutte le opzioni sulla ruota ed eliminale una alla volta finché ne resta una sola." },
      { title: "Feste e penitenze", text: "Una sfida tra amici in cui vince l'ultimo rimasto, o la regola al contrario: i primi tre eliminati lavano i piatti." },
    ],
    faqTitle: "Domande sulla ruota a eliminazione",
    faq: [
      { q: "L'ultimo nome rimasto è davvero estratto a caso?", a: "Sì. Ogni giro estrae uno dei nomi rimasti con crypto.getRandomValues(), il generatore crittografico integrato nel tuo browser, e tutti i nomi ancora sulla ruota hanno la stessa probabilità. La ruota non ha nessuna impostazione per proteggere un nome o per farne uscire un altro." },
      { q: "L'ordine di eliminazione favorisce qualcuno?", a: "No. Ogni nome ha la stessa probabilità di occupare ogni posto: con 10 nomi, 1 su 10 di uscire per primo e 1 su 10 di vincere. Scrivere un nome due volte non cambia nulla: una riga ripetuta conta una sola volta." },
      { q: "La ruota può fare da sola tutta l'eliminazione?", a: "Sì. Subito sotto «Togli il vincitore dopo ogni giro», attiva «Continua a girare in automatico»: premi una volta «Gira la ruota» e i nomi verranno eliminati uno dopo l'altro, finché resta solo il vincitore. Ogni nome eliminato resta sullo schermo per qualche secondo; «Pausa», sul biglietto, ferma l'attesa e «Continua» fa partire il giro successivo." },
      { q: "Posso far rientrare i nomi eliminati?", a: "Sì, tra un giro e l'altro: sotto l'elenco, un pulsante (per esempio «Rimetti i 3 nomi eliminati») rimette ognuno al suo posto. Alla fine dell'estrazione lo fa anche «Ricomincia»." },
      { q: "Posso rivedere la classifica dopo aver chiuso il biglietto del vincitore?", a: "Sì. Sotto il pulsante «Ricomincia» compare un link «Classifica finale» che la riapre, anche dopo aver ricaricato la pagina. Dal biglietto puoi copiare la classifica o condividerla." },
      { q: "Che succede se scrivo due volte lo stesso nome?", a: "La riga ripetuta conta una sola volta: il nome ha un solo spicchio e la stessa probabilità degli altri. Il numero sopra l'elenco indica quanti nomi sono in gioco. Per due persone con lo stesso nome, aggiungi l'iniziale del cognome per distinguerle." },
      { q: "Posso disattivare l'eliminazione?", a: "Sì, con l'interruttore «Togli il vincitore dopo ogni giro», sotto l'elenco. A quel punto la ruota indica un vincitore a ogni giro e nessun nome esce. Lo stesso interruttore si trova sulla <a href=\"/sorteggio-online\">ruota principale</a>, dove resta spento finché non lo attivi." },
      { q: "Quanto dura un'estrazione a eliminazione?", a: "Un giro per ogni nome eliminato: 7 giri per 8 nomi, 29 per una classe di 30. Per un elenco molto più lungo, l'<a href=\"/ordine-casuale\">ordine casuale</a> ti dà la classifica completa in un clic." },
      { q: "È gratis?", a: "Sì, e non c'è nessun account da creare. Il sito si mantiene con la pubblicità." },
    ],
    linksTitle: "Altri sorteggi",
    links: [
      { href: "/sorteggio-online", title: "Sorteggio online", desc: "La ruota principale: un vincitore a ogni giro." },
      { href: "/ordine-casuale", title: "Ordine casuale", desc: "Tutto l'elenco in un ordine casuale, in un clic." },
      { href: "/ruota-dei-nomi", title: "Ruota dei nomi", desc: "Incolla un elenco di nomi ed estraine uno a caso." },
      { href: "/generatore-di-squadre-casuali", title: "Generatore di squadre casuali", desc: "Squadre della stessa grandezza, formate a caso." },
      { href: "/generatore-di-numeri-casuali", title: "Generatore di numeri casuali", desc: "Uno o più numeri tra due estremi." },
      { href: "/ruota-con-percentuali", title: "Ruota con percentuali", desc: "Una ruota in cui ogni opzione ha la sua probabilità." },
    ],
  },
};

/** The pages are language versions of each other: each one names them all, and the English page is the default. */
export const ELIMINATION_HREFLANG: { hreflang: string; href: string }[] = [
  ...ELIM_LANGS.map((lang) => ({ hreflang: lang as string, href: SITE + ELIMINATION_PAGES[lang].path })),
  { hreflang: 'x-default', href: SITE + ELIMINATION_PAGES[ELIM_LANGS[0]].path },
];
