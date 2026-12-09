// The truth-or-dare pages: one per language, same game (TruthOrDareIsland),
// same layout (components/TruthOrDarePage.astro). Each page uses the name
// people search for in its language (truth or dare, action ou vérité…).
// The cards themselves are in data/truthOrDare/decks/<lang>.ts.
//
// To add a language: write its cards
// file, add its entry below between markers, add it to TOD_PAGES, and create
// its page file in src/pages. Nothing else changes.
//
// Everything stated here is what the game does: the wheel draws with
// crypto.getRandomValues, players, settings, scores and the cards already
// dealt stay in the browser (localStorage), skipping is always free.
// "{count}" in title, description and lead is the number of cards of the
// language, filled in by the page.

import type { SiteLang } from "@/i18n/langs";
import type { TodDeckId, TodUi } from "@/data/truthOrDare/types";

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface LinkItem { href: string; title: string; desc: string }

export interface TodPage {
  lang: SiteLang;
  /** og:locale of the page. */
  locale: string;
  /** hreflang code of the page in the cluster. */
  hreflang: string;
  path: string;
  /** May hold {count}. About 60 characters. */
  title: string;
  /** May hold {count}. About 155 characters. */
  description: string;
  h1: string;
  /** The line under the title (hidden on a short computer screen). May hold {count}. */
  lead: string;
  /** Names in the breadcrumb data. */
  homeLabel: string;
  crumb: string;
  /** How to play: four steps. */
  stepsTitle: string;
  steps: Item[];
  /** The lists of cards printed on the page (the cards marked `pick` in the language's file). */
  listsTitle: string;
  listsLede: string;
  /** Column headings. */
  listsTruths: string;
  listsDares: string;
  /** The button of each deck that sets the game to that deck. */
  listsPlay: string;
  /** Name of the row of deck links, read aloud. */
  listsJump: string;
  /** Heading (with the words people search for) and one line per deck. */
  decks: Record<TodDeckId, Item>;
  /** Ground rules: paragraphs, may hold <strong>, <em>, <a>. */
  safetyTitle: string;
  safety: string[];
  /** The rules and the ways to vary them (text may hold a link). */
  rulesTitle: string;
  rulesLede: string;
  rules: Item[];
  faqTitle: string;
  /** Plain text or simple inline HTML: the same questions are shown and given to search engines. */
  faq: QA[];
  linksTitle: string;
  /** Pages of the site in the same language when they exist (3 or 6). */
  links: LinkItem[];
  /** Decks on at a first visit (default: friends). */
  defaultDecks?: TodDeckId[];
  /** Currency of the free offer in the structured data. */
  currency: string;
  /** Every word of the game itself. */
  game: TodUi;
}

// <tod-lang en>
const en: TodPage = {
  lang: "en",
  locale: "en_US",
  hreflang: "en",
  path: "/truth-or-dare-wheel",
  title: "Truth or Dare Wheel: Spin Online, {count} Questions & Dares",
  description:
    "Free truth or dare game: the wheel picks who plays, you pick a card. {count} questions and dares for kids, teens, friends, couples, work and video calls.",
  h1: "Truth or Dare Wheel",
  lead: "The wheel picks who plays. You pick truth or dare. {count} cards in eight decks, from kids to couples, and anyone can skip a turn.",
  homeLabel: "Home",
  crumb: "Truth or Dare",
  stepsTitle: "How to play truth or dare online",
  steps: [
    { title: "Write the players", text: "One name per line, from 2 to 20 players. The wheel fills in as you type." },
    { title: "Choose your cards", text: "One deck or several: kids & family, teens, friends, party, couples, work, video call, Christmas. Then the level: <em>Easy</em>, <em>Fun</em> or <em>Bold</em>." },
    { title: "Spin, then pick a pile", text: "The wheel picks who plays. That player taps <em>Truth</em> or <em>Dare</em>, or lets the wheel decide, and reads the card out loud." },
    { title: "Done, or skip", text: "A truth answered scores 1 point, a dare done scores 2. A skip scores nothing and costs nothing. Nobody plays twice before everyone has played once." },
  ],
  listsTitle: "Truth or dare questions for every group",
  listsLede: "Ten truths and ten dares from each deck of the game. In the game, “another player” is a real name from your list.",
  listsTruths: "Truths",
  listsDares: "Dares",
  listsPlay: "Play these cards",
  listsJump: "Decks",
  decks: {
    kids: { title: "Truth or dare for kids", text: "Written for ages 8 and up, to play with the grown-ups: imagination, silly voices, nothing embarrassing." },
    teens: { title: "Truth or dare questions for teens", text: "School, friends, crushes and phones, talked about and never handed over." },
    friends: { title: "Truth or dare questions for friends", text: "For people who already know each other: old stories, odd habits and small confessions." },
    party: { title: "Party truth or dare", text: "For a bigger group: the dares turn into a show and the whole room joins in." },
    couples: { title: "Truth or dare for couples", text: "Romantic and sweet, as two or with other couples. Never more than that." },
    work: { title: "Truth or dare for work and icebreakers", text: "Safe for colleagues: nothing private, everyone at ease, in the room or on a call." },
    online: { title: "Truth or dare over video call", text: "Every dare works on camera, with whatever is within reach." },
    christmas: { title: "Christmas truth or dare", text: "Presents, Santa, snow and family dinners. No spoilers for the little ones." },
  },
  safetyTitle: "Ground rules that keep it fun",
  safety: [
    "<strong>Anyone can skip, always.</strong> No reason needed and no forfeit: the Skip button is on every card, and it costs nothing.",
    "<strong>Pick the deck for the youngest player.</strong> With children at the table, play the Kids &amp; family deck at the Easy or Fun level: every card in it was written for an eight-year-old.",
    "<strong>Ask before a dare involves someone else.</strong> Some cards name another player. That player can say no too, and you draw another card.",
    "<strong>What is said in the game stays in the game.</strong> No card asks anyone to call, text or post anything, or to hand over a phone.",
    "<strong>Nothing dangerous.</strong> Every dare can be done in a living room, or on camera for the video-call deck. If a card does not suit your space, draw another one.",
  ],
  rulesTitle: "Truth or dare rules, and six ways to play",
  rulesLede: "The classic rules fit in one line: choose truth and answer honestly, or choose dare and do it now.",
  rules: [
    { title: "The classic game", text: "Players take turns. The player whose turn it is chooses truth, a question to answer honestly, or dare, a challenge to do right away. Here the wheel picks who plays, so nobody argues about whose turn it is." },
    { title: "Truths only", text: "A gentle way to get to know each other, with colleagues or new friends: set <em>Play with</em> to <em>Truths</em>." },
    { title: "Dares only", text: "For a loud party: <em>Dares</em> only, the Party deck, the Bold level and the timer on." },
    { title: "Your own cards", text: "Write your own truths and dares in the panel, one per line. They join the decks, or play alone with <em>Only our cards</em>. They stay in this browser." },
    { title: "Points and rounds", text: "Truth answered: 1 point. Dare done: 2 points. Everyone plays once per round, and the score board shows the leader at the end of each round." },
    { title: "Spin the bottle", text: "Prefer a bottle to a wheel? Our <a href=\"/spin-the-bottle\">spin the bottle</a> game deals the same cards." },
    { title: "Over a video call", text: "Share your screen and the group sees the wheel and the cards. The Video call deck only has dares that work on camera." },
  ],
  faqTitle: "Questions about truth or dare",
  faq: [
    { q: "How do you play truth or dare online?", a: "Write the players’ names, choose the decks and spin. The wheel picks who plays; that player chooses Truth or Dare, or lets the wheel decide, and reads the card out loud. Then Done or Skip, and the wheel picks the next player." },
    { q: "Is this truth or dare game free?", a: "Yes. It runs in your browser, with no app, no account and no sign-up. Your players, settings and scores stay in this browser." },
    { q: "How many players do you need?", a: "From 2 to 20. With two, it becomes a game for two: try the Couples deck. With a big group, keep “Everyone plays once per round” on, so nobody waits too long for a turn." },
    { q: "Is it suitable for kids?", a: "Yes, with the Kids & family deck: its truths and dares were written for ages 8 and up, with nothing embarrassing. Choose the Easy or Fun level and play along with them. The other decks are meant for teens and adults." },
    { q: "Can we add our own questions and dares?", a: "Yes. Open “Your own cards” in the panel and write one truth or dare per line. They mix with the decks you chose, or play alone with “Only our cards”. They stay in this browser." },
    { q: "Will the same question come up twice?", a: "Not until every card of the pile has been dealt. Then the pile is shuffled again, and the card says so. The game remembers which cards were dealt in this browser, even after you reload the page." },
    { q: "What if someone doesn’t want to answer or do a dare?", a: "They tap Skip. It scores nothing, costs nothing, and nobody has to give a reason. Anyone can skip at any time." },
    { q: "How do the points work?", a: "A truth answered is worth 1 point, a dare done is worth 2, a skip is worth 0. The board next to the wheel keeps the score, and the leader gets the trophy at the end of each round. “New game” puts everyone back to zero." },
    { q: "How do we play truth or dare on a video call?", a: "One person shares their screen with the game open and spins for everyone. Choose the Video call deck: all of its dares can be done on camera with what is within reach." },
    { q: "Is the wheel really random?", a: "Yes. The player is drawn with crypto.getRandomValues(), your browser’s cryptographic random generator, before the wheel turns, and the cards are drawn the same way. With “Everyone plays once per round” on, the draw is among the players who have not played yet in the round." },
    { q: "What are good truth or dare questions for couples?", a: "Ones that bring back good memories and say what you love: your first impression, the moment you knew, the song that makes you think of each other. The Couples deck has 30 of them and 30 sweet dares, never anything more." },
    { q: "Where does truth or dare come from?", a: "It is centuries old. An English parlor game called “Questions and Commands”, recorded as early as 1712, already had a commander putting questions and orders to the players, with a forfeit for anyone who refused." },
  ],
  linksTitle: "More games for your group",
  links: [
    { href: "/spin-the-bottle", title: "Spin the Bottle", desc: "The bottle picks a player, then truth or dare." },
    { href: "/party-wheel", title: "Party Wheel", desc: "Party games and challenges on one wheel." },
    { href: "/templates/would-you-rather-wheel", title: "Would You Rather Wheel", desc: "Two choices, no easy way out." },
    { href: "/templates/never-have-i-ever-wheel", title: "Never Have I Ever Wheel", desc: "Confessions, one spin at a time." },
    { href: "/random-team-generator", title: "Team Generator", desc: "Split the group into even teams." },
    { href: "/wheel-of-names", title: "Wheel of Names", desc: "Pick a random name from any list." },
  ],
  defaultDecks: ["friends"],
  currency: "USD",
  game: {
    names: ["Maya", "Leo", "Ava", "Noah", "Zoe", "Sam"],
    playerFallback: "another player",
    hub: ["SPIN", "who plays?", "Spin the wheel to pick who plays"],
    spin: "Spin the wheel",
    next: "Next player",
    spinning: "Spinning…",
    minPlayers: "Add at least 2 players",
    players: "Players",
    cards: "Cards",
    decks: "Decks",
    deckNames: { kids: "Kids & family", teens: "Teens", friends: "Friends", party: "Party", couples: "Couples", work: "Work", online: "Video call", christmas: "Christmas" },
    deckHints: {
      kids: "Ages 8 and up, with the grown-ups",
      teens: "13 and up: school, friends, crushes",
      friends: "Friends who know each other",
      party: "A bigger, louder group",
      couples: "Romantic and sweet, never more",
      work: "Colleagues and icebreakers",
      online: "Dares that work on camera",
      christmas: "Presents, Santa and snow",
    },
    level: "Level",
    levels: ["Easy", "Fun", "Bold"],
    levelHints: ["Gentle cards for a first round.", "A little embarrassing, a lot of laughs.", "More personal truths, bigger dares."],
    mix: "Play with",
    mixes: ["Both", "Truths", "Dares"],
    once: "Everyone plays once per round",
    onceHint: "The wheel only picks players who have not played yet in this round",
    timer: "Timer on timed dares",
    timerHint: "Dares that last a set time get a countdown",
    score: "Keep score",
    scoreHint: "Truth answered: 1 point. Dare done: 2 points. Skip: 0.",
    own: "Your own cards",
    ownTruths: "Your truths, one per line",
    ownDares: "Your dares, one per line",
    ownTruthsExample: "What was your first concert?\nWho here would you call to help you move?",
    ownDaresExample: "Do your best impression of our host\nSing the chorus of our team song",
    ownOnly: "Only our cards",
    ownNote: "Your cards mix with the decks you chose. They stay in this browser.",
    ownDeck: "Your cards",
    noDeck: "Choose at least one deck, or write your own cards below.",
    cardCount: { one: "{n} card", other: "{n} cards" },
    board: "Score",
    round: "Round {n}",
    toPlay: { other: "{n} still to play" },
    points: { one: "{n} point", other: "{n} points" },
    now: "Playing",
    played: "Played this round",
    leader: "Leader",
    newGame: "New game",
    boardEmpty: "Write the players’ names in the panel.",
    yourTurn: "Your turn",
    question: "Truth or dare?",
    truth: "Truth",
    dare: "Dare",
    random: "Let the wheel decide",
    skipTurn: "Skip this turn",
    skipNote: "Anyone can skip, no reason needed.",
    doneTruth: "Answered",
    doneDare: "Done",
    skip: "Skip",
    anotherTruth: "Another truth",
    anotherDare: "Another dare",
    timerStart: "Start the timer · {s} s",
    timerLeft: "{s} seconds left",
    timesUp: "Time!",
    reshuffled: "Every card of this pile has been played: shuffled again.",
    emptyPile: "No card in this pile with these decks and this level.",
    changeCards: "Change the cards",
    loading: "Shuffling the cards…",
    close: "Close",
    roundEnd: "End of round {n}",
    leads: "{name} leads with {pts}",
    tied: "Tied at {pts}: {names}",
    nextRound: "Next round",
  },
};
// </tod-lang en>

// <tod-lang fr>
const fr: TodPage = {
  lang: "fr",
  locale: "fr_FR",
  hreflang: "fr",
  path: "/action-ou-verite",
  title: "Action ou vérité en ligne : {count} questions et actions",
  description:
    "Action ou vérité en ligne et gratuit : la roue désigne qui joue, vous tirez une carte. {count} questions et actions : enfants, ados, couple, soirée, visio.",
  h1: "Action ou vérité",
  lead: "La roue désigne qui joue, vous choisissez action ou vérité. {count} cartes en huit paquets, des enfants aux couples, et chacun peut passer son tour.",
  homeLabel: "Accueil",
  crumb: "Action ou vérité",
  stepsTitle: "Comment jouer à action ou vérité en ligne",
  steps: [
    { title: "Écrivez les prénoms", text: "Un par ligne, de 2 à 20 joueurs. La roue se remplit au fur et à mesure." },
    { title: "Choisissez vos cartes", text: "Un paquet ou plusieurs : enfants et famille, ados, entre amis, soirée, couple, collègues, en visio, Noël. Puis le niveau : <em>doux</em>, <em>marrant</em> ou <em>culotté</em>." },
    { title: "Lancez, puis tirez une carte", text: "La roue désigne qui joue. Ce joueur choisit <em>Vérité</em> ou <em>Action</em>, ou laisse la roue décider, et lit la carte à voix haute." },
    { title: "Fait, ou on passe", text: "Une vérité répondue rapporte 1 point, une action réalisée en rapporte 2. Passer son tour ne rapporte rien et ne coûte rien. Personne ne rejoue avant que tout le monde ait joué." },
  ],
  listsTitle: "Questions action ou vérité pour tous les groupes",
  listsLede: "Dix vérités et dix actions de chaque paquet du jeu. Dans le jeu, « quelqu’un du groupe » devient un vrai prénom de votre liste.",
  listsTruths: "Vérités",
  listsDares: "Actions",
  listsPlay: "Jouer avec ce paquet",
  listsJump: "Paquets",
  decks: {
    kids: { title: "Action ou vérité pour enfants", text: "Écrit pour les 8 ans et plus, à jouer avec les grands : de l’imagination, des voix rigolotes, rien de gênant." },
    teens: { title: "Action ou vérité pour ados", text: "Collège, lycée, copains, crushs et téléphone : on en parle, on ne le passe jamais." },
    friends: { title: "Action ou vérité entre amis", text: "Pour ceux qui se connaissent déjà : vieilles histoires, manies bizarres et petits aveux." },
    party: { title: "Action ou vérité pour une soirée", text: "Pour un groupe plus grand : les actions tournent au spectacle et toute la pièce s’y met." },
    couples: { title: "Action ou vérité en couple", text: "Romantique et tendre, à deux ou entre couples. Jamais plus que ça." },
    work: { title: "Action ou vérité entre collègues", text: "Rien de privé, tout le monde reste à l’aise, en salle ou en visio. Parfait pour briser la glace." },
    online: { title: "Action ou vérité en visio", text: "Toutes les actions se font face caméra, avec ce qu’on a sous la main." },
    christmas: { title: "Action ou vérité de Noël", text: "Cadeaux, Père Noël, sapin et repas de famille. Aucune révélation pour les petits." },
  },
  safetyTitle: "Les règles d’or pour que ça reste drôle",
  safety: [
    "<strong>Chacun peut passer son tour, toujours.</strong> Sans raison et sans gage : le bouton « Passer » est sur chaque carte, et il ne coûte rien.",
    "<strong>Choisissez le paquet du plus jeune.</strong> Avec des enfants à table, jouez avec le paquet Enfants et famille au niveau doux ou marrant : chaque carte a été écrite pour un enfant de 8 ans.",
    "<strong>Demandez avant d’embarquer quelqu’un.</strong> Certaines actions nomment un autre joueur. Lui aussi peut dire non, et on tire une autre carte.",
    "<strong>Ce qui se dit dans le jeu reste dans le jeu.</strong> Aucune carte ne demande d’appeler, d’écrire ou de publier quoi que ce soit, ni de passer son téléphone.",
    "<strong>Rien de dangereux.</strong> Toutes les actions se font dans un salon, ou face caméra pour le paquet En visio. Si une carte ne convient pas à votre pièce, tirez-en une autre.",
  ],
  rulesTitle: "Les règles d’action ou vérité, et six façons de jouer",
  rulesLede: "La règle tient en une ligne : on choisit vérité et on répond franchement, ou on choisit action et on la fait tout de suite.",
  rules: [
    { title: "La partie classique", text: "Chacun son tour, le joueur choisit vérité, une question à laquelle il répond honnêtement, ou action, un défi à relever sur-le-champ. Ici, c’est la roue qui désigne qui joue : fini les « c’est pas mon tour »." },
    { title: "Vérités seulement", text: "Pour faire connaissance en douceur, entre collègues ou avec de nouveaux amis : réglez <em>Jouer avec</em> sur <em>Vérités</em>." },
    { title: "Actions seulement", text: "Pour une soirée qui bouge : <em>Actions</em> seulement, le paquet Soirée, le niveau culotté et le minuteur." },
    { title: "Vos propres cartes", text: "Écrivez vos vérités et vos actions dans le panneau, une par ligne. Elles rejoignent les paquets, ou jouent seules avec <em>Seulement nos cartes</em>. Elles restent dans ce navigateur." },
    { title: "Points et tours", text: "Vérité répondue : 1 point. Action réalisée : 2 points. Chacun joue une fois par tour, et le tableau des scores désigne le meneur à la fin de chaque tour." },
    { title: "Le jeu de la bouteille", text: "Vous préférez une bouteille à une roue ? Notre <a href=\"/jeu-de-la-bouteille\">jeu de la bouteille</a> pioche dans les mêmes cartes." },
    { title: "En visio", text: "Partagez votre écran : le groupe voit la roue et les cartes. Le paquet En visio ne contient que des actions faisables face caméra." },
  ],
  faqTitle: "Questions sur action ou vérité",
  faq: [
    { q: "Comment jouer à action ou vérité en ligne ?", a: "Écrivez les prénoms des joueurs, choisissez les paquets et lancez la roue. Elle désigne qui joue ; ce joueur choisit Vérité ou Action, ou laisse la roue décider, et lit la carte à voix haute. Ensuite « Fait » ou « Passer », et la roue désigne le joueur suivant." },
    { q: "Ce jeu d’action ou vérité est-il gratuit ?", a: "Oui. Il fonctionne dans votre navigateur, sans application, sans compte et sans inscription. Les joueurs, les réglages et les scores restent dans ce navigateur." },
    { q: "Combien faut-il de joueurs ?", a: "De 2 à 20. À deux, il devient un jeu de couple : essayez le paquet Couple. En grand groupe, gardez « Chacun joue une fois par tour » pour que personne n’attende trop longtemps." },
    { q: "Peut-on y jouer avec des enfants ?", a: "Oui, avec le paquet Enfants et famille : ses vérités et ses actions ont été écrites pour les 8 ans et plus, sans rien de gênant. Choisissez le niveau doux ou marrant et jouez avec eux. Les autres paquets s’adressent aux ados et aux adultes." },
    { q: "Peut-on ajouter ses propres questions et actions ?", a: "Oui. Ouvrez « Vos propres cartes » dans le panneau et écrivez une vérité ou une action par ligne. Elles se mélangent aux paquets choisis, ou jouent seules avec « Seulement nos cartes ». Elles restent dans ce navigateur." },
    { q: "La même question peut-elle revenir ?", a: "Pas avant que toutes les cartes de la pile aient été tirées. La pile est alors remélangée, et la carte vous le signale. Le jeu retient les cartes déjà tirées dans ce navigateur, même si vous rechargez la page." },
    { q: "Et si quelqu’un ne veut pas répondre, ou pas faire l’action ?", a: "Il appuie sur « Passer ». Ça ne rapporte rien, ça ne coûte rien, et personne n’a à se justifier. Chacun peut passer son tour à tout moment, sans gage." },
    { q: "Comment marchent les points ?", a: "Une vérité répondue vaut 1 point, une action réalisée 2 points, un tour passé 0. Le tableau à côté de la roue tient les comptes, et le meneur reçoit le trophée à la fin de chaque tour. « Nouvelle partie » remet tout le monde à zéro." },
    { q: "Comment jouer à action ou vérité en visio ?", a: "Une personne partage son écran, le jeu ouvert, et lance la roue pour tout le monde. Choisissez le paquet En visio : toutes ses actions se font face caméra, avec ce qu’on a sous la main." },
    { q: "La roue est-elle vraiment aléatoire ?", a: "Oui. Le joueur est tiré avec crypto.getRandomValues(), le générateur aléatoire cryptographique de votre navigateur, avant que la roue ne tourne, et les cartes sont tirées de la même façon. Avec « Chacun joue une fois par tour », le tirage se fait parmi ceux qui n’ont pas encore joué." },
    { q: "Quelles questions action ou vérité poser en couple ?", a: "Celles qui ravivent de bons souvenirs et disent ce qu’on aime : la première impression, le moment où vous avez su, la chanson qui vous fait penser à l’autre. Le paquet Couple en compte 30, avec 30 actions tendres, jamais plus." },
    { q: "D’où vient le jeu action ou vérité ?", a: "Il a plusieurs siècles. En Angleterre, un jeu de société appelé « Questions and Commands », attesté dès 1712, faisait déjà poser des questions et donner des ordres aux joueurs par un « commandant », avec un gage pour qui refusait." },
  ],
  linksTitle: "D’autres jeux pour votre groupe",
  links: [
    { href: "/jeu-de-la-bouteille", title: "Jeu de la bouteille", desc: "La bouteille désigne un joueur, puis action ou vérité." },
    { href: "/tirage-au-sort-equipes", title: "Tirage d’équipes", desc: "Des équipes égales pour vos jeux de soirée." },
    { href: "/roue-des-noms", title: "Roue des noms", desc: "Un prénom tiré au hasard, en classe ou entre amis." },
    { href: "/roue-oui-ou-non", title: "Roue oui ou non", desc: "Une réponse franche, en un tour de roue." },
    { href: "/pile-ou-face", title: "Pile ou face", desc: "Une pièce lancée en 3D, exactement 50/50." },
    { href: "/tirage-au-sort", title: "Tirage au sort", desc: "La roue de tirage au sort, pour n’importe quelle liste." },
  ],
  defaultDecks: ["friends"],
  currency: "EUR",
  game: {
    names: ["Léa", "Hugo", "Chloé", "Nathan", "Inès", "Lucas"],
    playerFallback: "quelqu’un du groupe",
    hub: ["LANCER", "qui joue ?", "Lancer la roue pour désigner qui joue"],
    spin: "Lancer la roue",
    next: "Joueur suivant",
    spinning: "La roue tourne…",
    minPlayers: "Ajoutez au moins 2 joueurs",
    players: "Joueurs",
    cards: "Cartes",
    decks: "Paquets",
    deckNames: { kids: "Enfants et famille", teens: "Ados", friends: "Entre amis", party: "Soirée", couples: "Couple", work: "Collègues", online: "En visio", christmas: "Noël" },
    deckHints: {
      kids: "Dès 8 ans, avec les grands",
      teens: "Dès 13 ans : collège, copains, crushs",
      friends: "Entre amis qui se connaissent",
      party: "Un groupe plus grand et plus bruyant",
      couples: "Romantique et tendre, jamais plus",
      work: "Entre collègues, pour briser la glace",
      online: "Des actions faisables face caméra",
      christmas: "Cadeaux, Père Noël et sapin",
    },
    level: "Niveau",
    levels: ["Doux", "Marrant", "Culotté"],
    levelHints: ["Des cartes faciles pour un premier tour.", "Un peu gênant, beaucoup de rires.", "Des vérités plus perso, des actions plus grandes."],
    mix: "Jouer avec",
    mixes: ["Les deux", "Vérités", "Actions"],
    once: "Chacun joue une fois par tour",
    onceHint: "La roue ne désigne que les joueurs qui n’ont pas encore joué dans ce tour",
    timer: "Minuteur sur les actions chronométrées",
    timerHint: "Les actions qui durent un temps donné ont un compte à rebours",
    score: "Compter les points",
    scoreHint: "Vérité répondue : 1 point. Action réalisée : 2 points. Tour passé : 0.",
    own: "Vos propres cartes",
    ownTruths: "Vos vérités, une par ligne",
    ownDares: "Vos actions, une par ligne",
    ownTruthsExample: "Quel a été ton premier concert ?\nQui ici appellerais-tu pour t’aider à déménager ?",
    ownDaresExample: "Imite la personne qui reçoit ce soir\nChante le refrain de notre chanson de colo",
    ownOnly: "Seulement nos cartes",
    ownNote: "Vos cartes se mélangent aux paquets choisis. Elles restent dans ce navigateur.",
    ownDeck: "Vos cartes",
    noDeck: "Choisissez au moins un paquet, ou écrivez vos propres cartes plus bas.",
    cardCount: { one: "{n} carte", other: "{n} cartes" },
    board: "Scores",
    round: "Tour {n}",
    toPlay: { other: "encore {n} à jouer" },
    points: { one: "{n} point", other: "{n} points" },
    now: "Joue",
    played: "A joué dans ce tour",
    leader: "En tête",
    newGame: "Nouvelle partie",
    boardEmpty: "Écrivez les prénoms des joueurs dans le panneau.",
    yourTurn: "À toi de jouer",
    question: "Action ou vérité ?",
    truth: "Vérité",
    dare: "Action",
    random: "La roue décide",
    skipTurn: "Passer mon tour",
    skipNote: "Chacun peut passer son tour, sans se justifier.",
    doneTruth: "Répondu",
    doneDare: "Fait",
    skip: "Passer",
    anotherTruth: "Une autre vérité",
    anotherDare: "Une autre action",
    timerStart: "Lancer le minuteur · {s} s",
    timerLeft: "Encore {s} secondes",
    timesUp: "Temps écoulé !",
    reshuffled: "Toutes les cartes de cette pile sont passées : elle a été remélangée.",
    emptyPile: "Aucune carte dans cette pile avec ces paquets et ce niveau.",
    changeCards: "Changer les cartes",
    loading: "On mélange les cartes…",
    close: "Fermer",
    roundEnd: "Fin du tour {n}",
    leads: "{name} mène avec {pts}",
    tied: "Égalité à {pts} : {names}",
    nextRound: "Tour suivant",
  },
};
// </tod-lang fr>

/** Every language with a truth-or-dare page. Add a language here once its entry and its cards file exist. */
export const TOD_PAGES: Partial<Record<SiteLang, TodPage>> = { en, fr };

const BASE = "https://realwheelpicker.com";

/** The same list on every page of the cluster: each one names all the others and itself. */
export const TOD_HREFLANG = [
  ...Object.values(TOD_PAGES).map((p) => ({ hreflang: p!.hreflang, href: `${BASE}${p!.path}` })),
  { hreflang: "x-default", href: `${BASE}${en.path}` },
];
