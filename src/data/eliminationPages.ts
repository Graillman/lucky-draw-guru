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
// - es: "ruleta de eliminación" (the switch says "Modo eliminación").
//
// Every sentence describes what the tool does (components/HomepageIsland.tsx,
// lib/drawnOut.ts) and quotes its buttons as they are shown in that language
// (ELIM_UI in HomepageIsland.tsx): change them together.
//
// The odds given in "Is it fair?": with n names and one name drawn evenly at
// each spin, a name is still there after k spins with probability (n-k)/n, so
// it leaves at any given spin, or stays last, with probability 1/n.

/** The languages this page exists in; the first one is the default of the hreflang cluster. */
export const ELIM_LANGS = ['en', 'fr', 'es'] as const;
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
      { title: "Enter the names", text: "One name per line: type them, paste a list, or use Import for a file. Elimination mode is already on." },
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
      { q: "Can the wheel run the whole elimination by itself?", a: "Yes. Under the “Elimination mode” switch, turn on “Keep spinning automatically”: press the spin button once, and the wheel eliminates the names one after the other until the winner. Each eliminated name stays on screen for a few seconds; “Pause”, on the ticket, stops the wait and “Continue” starts the next spin." },
      { q: "Can I bring back the eliminated names?", a: "Yes, between two spins: a button under the list, for example “Put back the 3 eliminated names”, returns each one to its place. At the end of a run, “Start again” does it too." },
      { q: "Can I see the ranking again after closing the winner's ticket?", a: "Yes. A “Final ranking” link appears under the “Start again” button and reopens it, even after the page is reloaded. From the ticket you can copy the ranking or share it." },
      { q: "What if I write the same name twice?", a: "The repeated line counts once: the name has a single slice and the same chance as the others. The number above the list shows how many names are in play. For two people with the same first name, add an initial to tell them apart." },
      { q: "Can I switch elimination off?", a: "Yes, with the “Elimination mode” switch under the list. The wheel then names a winner at each spin and no name leaves. The same switch is on the <a href=\"/\">main wheel</a>, where it is off until you turn it on." },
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
      { title: "Entrez les noms", text: "Un nom par ligne\u202F: tapez-les, collez une liste ou utilisez «\u202FImporter\u202F» pour un fichier. Le mode élimination est déjà activé." },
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
      { q: "La roue peut-elle enchaîner toute l'élimination seule\u202F?", a: "Oui. Sous l'interrupteur «\u202FMode élimination\u202F», activez «\u202FEnchaîner les lancers automatiquement\u202F»\u202F: un seul lancer, et la roue élimine les noms l'un après l'autre jusqu'au gagnant. Chaque nom éliminé reste affiché quelques secondes\u202F; «\u202FPause\u202F», sur le ticket, suspend l'enchaînement et «\u202FContinuer\u202F» lance le tirage suivant." },
      { q: "Peut-on faire revenir les noms éliminés\u202F?", a: "Oui, entre deux lancers\u202F: sous la liste, un bouton (par exemple «\u202FRemettre les 3 noms éliminés\u202F») replace chacun à son rang. À la fin d'un tirage, «\u202FRecommencer\u202F» le fait aussi." },
      { q: "Peut-on revoir le classement après avoir fermé le ticket\u202F?", a: "Oui. Un lien «\u202FClassement final\u202F» apparaît sous le bouton «\u202FRecommencer\u202F» et le rouvre, même après un rechargement de la page. Depuis le ticket, vous pouvez copier le classement ou le partager." },
      { q: "Que se passe-t-il si j'écris deux fois le même nom\u202F?", a: "La ligne répétée ne compte qu'une fois\u202F: le nom n'a qu'une part et la même chance que les autres. Le nombre affiché au-dessus de la liste indique combien de noms sont en jeu. Pour deux personnes qui portent le même prénom, ajoutez une initiale pour les distinguer." },
      { q: "Peut-on désactiver l'élimination\u202F?", a: "Oui, avec l'interrupteur «\u202FMode élimination\u202F», sous la liste. La roue désigne alors un gagnant à chaque lancer et aucun nom ne sort. Le même interrupteur se trouve sur la <a href=\"/tirage-au-sort\">roue principale</a>, où il reste désactivé tant que vous ne l'activez pas." },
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
      { q: "¿Puede la ruleta hacer sola toda la eliminación?", a: "Sí. Debajo del interruptor «Modo eliminación», activa «Seguir girando automáticamente»: pulsa una vez «Girar la ruleta» y la ruleta irá eliminando nombres, uno tras otro, hasta que solo quede el ganador. Cada nombre eliminado se queda unos segundos en pantalla; «Pausar», en el ticket, detiene la espera y «Continuar» lanza el siguiente giro." },
      { q: "¿Puedo recuperar los nombres eliminados?", a: "Sí, entre dos giros: debajo de la lista, un botón (por ejemplo, «Devolver los 3 nombres eliminados») vuelve a poner cada uno en su sitio. Al terminar el sorteo, «Empezar de nuevo» hace lo mismo." },
      { q: "¿Puedo volver a ver la clasificación después de cerrar el ticket del ganador?", a: "Sí. Debajo del botón «Empezar de nuevo» aparece un enlace «Clasificación final» que la vuelve a abrir, incluso después de recargar la página. Desde el ticket puedes copiar la clasificación o compartirla." },
      { q: "¿Qué pasa si escribo el mismo nombre dos veces?", a: "Cuenta una sola vez: dos líneas idénticas son un único nombre para la ruleta, con una sola porción y la misma probabilidad que los demás. El contador que hay encima de la lista te dice cuántos nombres entran en el sorteo. Si hay dos personas con el mismo nombre, añade algo que las distinga, como la inicial del apellido: así serán dos nombres en la ruleta." },
      { q: "¿Se puede desactivar la eliminación?", a: "Sí, con el interruptor «Modo eliminación», debajo de la lista. A partir de ahí la ruleta señala un ganador en cada giro y ningún nombre sale de ella. El mismo interruptor aparece en la <a href=\"/sorteo-online\">ruleta principal</a>, donde está apagado hasta que tú lo actives." },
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
};

/** The pages are language versions of each other: each one names them all, and the English page is the default. */
export const ELIMINATION_HREFLANG: { hreflang: string; href: string }[] = [
  ...ELIM_LANGS.map((lang) => ({ hreflang: lang as string, href: SITE + ELIMINATION_PAGES[lang].path })),
  { hreflang: 'x-default', href: SITE + ELIMINATION_PAGES[ELIM_LANGS[0]].path },
];
