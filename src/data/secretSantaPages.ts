// The Secret Santa pages: one per language, same tool (SecretSantaIsland),
// same structure (components/SecretSantaPage.astro). Each language uses the
// name people search for: Secret Santa, Père Noël secret, amigo invisible,
// amigo secreto, Wichteln, Babbo Natale segreto, lootjes trekken, losowanie
// mikołajkowe, yılbaşı çekilişi.
//
// Everything stated here is what the tool does: no account, no email
// collected, the draw made in the browser, the name carried in the link after
// "#" (never sent to a server), links that anyone who opens them can read.

import type { SantaLang } from "@/i18n/secretSanta";

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface LinkItem { href: string; title: string; desc: string }
/** Gift ideas for one budget. */
interface IdeaTier { budget: string; items: string[] }
/** Lines to write on the card, under a heading. */
interface WordGroup { title: string; lines: string[] }
/** A custom of another country: its name, where, what is special about it; a link where the site has that language. */
interface Custom { name: string; place: string; text: string; lang?: string; href?: string; hreflang?: string }

export interface SantaPage {
  lang: SantaLang;
  /** og:locale of the page. */
  locale: string;
  /** hreflang code of the page in the cluster. */
  hreflang: string;
  path: string;
  title: string;
  description: string;
  h1: string;
  h1Sub: string;
  /** Names in the breadcrumb data. */
  homeLabel: string;
  crumb: string;
  stepsTitle: string;
  steps: Item[];
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  seeTitle: string;
  see: string[];
  faqTitle: string;
  /** Plain text: the same questions are shown on the page and given to search engines. */
  faq: QA[];
  linksTitle: string;
  links: LinkItem[];
  /** Gift ideas by budget (written language by language: a page without them shows no such band). */
  ideasTitle?: string;
  ideasLede?: string;
  ideas?: IdeaTier[];
  ideasNote?: string;
  /** Gifts for a coworker: groups of ideas (useful, funny) and what to avoid. */
  colleagueTitle?: string;
  colleagueLede?: string;
  colleague?: IdeaTier[];
  colleagueNote?: string;
  /** What to write on the card: groups of lines, and two tips. */
  wordsTitle?: string;
  wordsLede?: string;
  words?: WordGroup[];
  wordsNote?: string;
  /** Themes that make the exchange more fun or more tender. */
  themesTitle?: string;
  themes?: Item[];
  /** The same game in other countries. */
  worldTitle?: string;
  worldLede?: string;
  world?: Custom[];
  /** What research says about gifts (each item names its study). */
  scienceTitle?: string;
  scienceLede?: string;
  science?: Item[];
}

const en: SantaPage = {
  lang: "en",
  locale: "en_US",
  hreflang: "en",
  path: "/secret-santa-generator",
  title: "Secret Santa Generator: Draw Names Online, No Email Needed",
  description:
    "Free Secret Santa generator: write the names, add exclusions, and send each person a private link. A wheel reveals who they got. No email, no sign-up.",
  h1: "Secret Santa Generator",
  h1Sub: "Draw names online, one private link per person",
  homeLabel: "Home",
  crumb: "Secret Santa Generator",
  stepsTitle: "How to draw names for Secret Santa",
  steps: [
    { title: "Write the names", text: "One per line, three people or more. The wheel fills in as you type." },
    { title: "Add rules and wishes, if you need them", text: "Open <em>Rules</em> to stop two people from drawing each other: a couple, housemates, a manager and their team. In <em>Wishes</em>, note what each person would like: whoever draws them will see it with their name." },
    { title: "Draw the names", text: "Press <em>Draw names</em>. The draw is made in your browser, and the page does not show you who gives to whom." },
    { title: "Send each person their link", text: "Next to each name is a <em>Copy</em> button and, depending on your device, <em>Send</em> or WhatsApp and Email. The person opens the link, spins the wheel and sees the one name they drew, on a gift tag that recalls the budget, the date and the wishes, with a button to add it to their calendar." },
  ],
  factsTitle: "How this Secret Santa works",
  factsLede: "What happens when you press Draw names.",
  facts: [
    { title: "A fair shuffle", text: "The names are shuffled with <code>crypto.getRandomValues()</code>, the cryptographic generator of your browser. The first shuffle that respects every rule is kept, so every valid draw has the same chance. Nobody draws their own name." },
    { title: "No account, no email addresses", text: "You do not collect anyone’s email. Each person gets their link through the app your group already uses: WhatsApp, a text message, an email, the chat at work." },
    { title: "The name travels in the link", text: "Everything a link shows is written in the link itself, after the # sign: its owner’s name, the name they drew, the other names on their wheel and the event details. Browsers never send that part of an address to a web server. Our server does not receive the names." },
    { title: "Kept in your browser", text: "Your group and its draw stay in this browser’s storage, so you can come back and copy a link again. <em>Start over</em> erases them." },
  ],
  seeTitle: "Can the organizer see who got whom?",
  see: [
    "Only if they choose to. The list of links shows names and buttons, never the names drawn, and each link is scrambled so that the name cannot be read in the address. But a link is a key, not a safe: whoever opens it sees the name inside, the organizer included. If you take part in the draw yourself, send the links without opening them and open only your own.",
    "Someone dropped out, or lost their link? <em>See who gives to whom</em> shows the whole draw, after a warning.",
  ],
  faqTitle: "Questions about the Secret Santa generator",
  faq: [
    { q: "How does a Secret Santa generator work without email?", a: "You write the names and press Draw names. The page makes the draw in your browser and gives you one private link per person. You send each link yourself, by WhatsApp, text message or email. Nobody creates an account and no email address is asked for." },
    { q: "Can the organizer take part without knowing who has whom?", a: "Yes. The page never shows you who gives to whom unless you ask for it. Send each link without opening it and open only your own: you will see the one name you drew, like everyone else." },
    { q: "Can I stop couples or family members from drawing each other?", a: "Yes. Open Rules, choose two people and add the rule. It applies both ways by default. If the rules make a draw impossible, for example three people of whom two are a couple, the page tells you." },
    { q: "Is the draw really random?", a: "Yes. The names are shuffled with crypto.getRandomValues(), the cryptographic generator of your browser, and the first shuffle that respects every rule is kept, so every valid draw has the same chance. When the rules are so tight that almost no shuffle passes, the draw is built one person at a time instead, still at random." },
    { q: "What if someone loses their link?", a: "Open this page again in the browser you used for the draw: the Links tab still holds every link, and you can copy theirs again. A person’s link does not change unless you draw again." },
    { q: "How many people can take part?", a: "From 3 to 100. With 2 people there is nothing to keep secret: each would know who has their name." },
    { q: "Do the links expire? Are the names stored on a server?", a: "No to both. A link holds its own information and works for as long as this page exists. The names stay in your browser and in the links you send; they are not sent to our server." },
    { q: "What budget should we set for a Secret Santa?", a: "An amount everyone can afford: often $10 to $20 among colleagues, a little more for family or close friends. Set it before the draw in Event details: it appears on everyone’s gift tag. A pricier gift does not please more anyway, according to research on the subject." },
    { q: "How can each person say what they would like?", a: "Before the draw, open Wishes and note a few ideas next to each name: a book, tea, a size, things to avoid. The wishes travel in the link of the person who draws that name, and nowhere else. Ask the group for them in your chat before you draw." },
    { q: "Can I add the exchange date to my calendar?", a: "Yes. If the organizer set a date, each gift tag offers Add to my calendar: an .ics file that most calendars open (Apple Calendar, Outlook, Google Calendar on a computer), with a reminder two days before and the private link to find your name again." },
    { q: "How do we run a Secret Santa remotely?", a: "Just as in person: everyone gets their link by message and sees their name from home. For the exchange, set a date, have each gift delivered to the person who receives it, and open them together on a video call." },
    { q: "What is a Secret Santa?", a: "A year-end gift exchange: each person draws the name of someone in the group and gives them a gift without saying it comes from them. The budget is the same for everyone, and people sometimes find out who their Secret Santa was on exchange day." },
    { q: "How do you organize a Secret Santa at work?", a: "Suggest it a few weeks before the holidays, agree on a budget and a date, then draw the names here: everyone gets their private link through the team’s chat. On the day, the gifts go under the tree or are handed over with a note." },
    { q: "How do you reveal who your Secret Santa was?", a: "Some groups never do. Others play it the Brazilian way: each person describes the one they drew, clue after clue, until the group guesses. You can also slip a clue into your note." },
    { q: "What Secret Santa gift for a man or a woman?", a: "Start from their tastes rather than their gender: coffee or tea, reading, games, cooking, plants, sport. The ideas by budget on this page suit everyone. If you know nothing, ask someone close to them discreetly or read the wishes written before the draw." },
  ],
  ideasTitle: "Secret Santa gift ideas by budget",
  ideasLede: "Ideas that please almost anyone, for when you hardly know the person. If they wrote down wishes, those come first.",
  ideas: [
    { budget: "Up to $5", items: ["Christmas chocolates in a pretty bag", "A jar of local honey or jam", "An illustrated card with a real note inside", "Homemade Christmas cookies", "A packet of flower or herb seeds", "A tree ornament picked to suit them"] },
    { budget: "Up to $10", items: ["A good notebook and a pen that writes well", "Tea or coffee from a local roaster", "Warm Christmas socks", "Homemade cookies or jam in a pretty jar", "A small potted succulent", "A deck of cards for family games"] },
    { budget: "Up to $20", items: ["A paperback picked for their taste", "A small party game", "A scented candle", "A box of chocolates from a local maker", "A mug with a few herbal teas", "A movie ticket, with a note"] },
    { budget: "Up to $30", items: ["A soft throw blanket", "An insulated bottle or travel mug", "A 1,000-piece puzzle", "An illustrated cookbook", "A kit to grow herbs on the windowsill", "Two movie tickets"] },
    { budget: "Up to $50", items: ["A class to try: pottery, cooking, tasting", "A big board game", "A small portable speaker", "A reading lamp", "A sturdy canvas tote", "A box of treats from their region"] },
  ],
  ideasNote: "Whatever the budget, add a handwritten note: it is often what people keep.",
  colleagueTitle: "Secret Santa gift ideas for coworkers",
  colleagueLede: "The safe bet at work: a gift anyone can open in front of everyone and use at the office or at home.",
  colleague: [
    { budget: "Useful and safe", items: ["An easy-going plant, such as a pothos or a succulent", "An insulated mug for meetings that run long", "A good notebook and a pen that writes well", "A selection of teas or coffees", "Chocolates or cookies from a local maker", "A phone stand or a small desk lamp"] },
    { budget: "Funny but kind", items: ["A mug with a line that sounds like them", "A Monday-morning survival kit: coffee, cookies, a stress ball", "Gloriously tacky Christmas socks", "A “Coworker of the Year” trophy you award yourself", "A party game for the lunch break", "A reindeer headband to wear on exchange day"] },
    { budget: "Best avoided", items: ["Perfume and cosmetics: too personal", "Clothes, in the right size… or not", "Alcohol, unless you know they drink", "Anything about diets, age or hair loss", "Jokes only you find funny", "A regifted present people will recognize"] },
  ],
  colleagueNote: "Don’t know their tastes? Ask a close coworker discreetly, or read the wishes written before the draw.",
  wordsTitle: "What to write in a Secret Santa card",
  wordsLede: "A few lines for the card or the gift tag, signed “Your Secret Santa”.",
  words: [
    { title: "To keep the mystery", lines: ["I know you better than you think. Guess who I am…", "This gift was chosen with care, and a little spying.", "Signed: someone you see more often than you think."] },
    { title: "For a coworker", lines: ["Thanks for your good mood all year. Merry Christmas!", "For the person who makes Mondays a little softer.", "No chimney at the office, so I took the elevator. Happy holidays!"] },
    { title: "For a friend or family", lines: ["A small gift for someone with a big place in my heart.", "May this Christmas be like you: warm and a little bit crazy.", "Open it gently: there is a lot of love inside."] },
    { title: "To make them laugh", lines: ["Santa was swamped, so he handed me your file.", "Guarantee: no refunds, one hundred percent love.", "My reindeer did their best. Please don’t blame them."] },
  ],
  wordsNote: "To stay anonymous, write in capitals or print your note. And skip jokes about money, age, weight or love life.",
  themesTitle: "Six ideas for a Secret Santa people remember",
  themes: [
    { title: "The book swap", text: "In Iceland, people give each other books on the evening of December 24 and spend the night reading: it is called <em lang=\"is\">jólabókaflóð</em>, the Christmas book flood. Everyone gives a book they loved, with a note that says why." },
    { title: "Homemade", text: "Cookies, jam, knitting, a drawing, a playlist: the budget hardly matters, the time spent makes the gift." },
    { title: "The ugly sweater", text: "Everyone gives the most garish Christmas sweater they can find, and the whole group wears them for the exchange. Take the group photo." },
    { title: "A gift to live", text: "A class, two movie tickets, a breakfast to share: gifts you live through bring people closer than objects, according to a 2017 study (see below)." },
    { title: "Small challenges, the Filipino way", text: "Monito Monita lasts several weeks: each week a small gift on a theme (something soft, something red, something sweet), then the real gift on the day everyone reveals who they drew. Great at the office." },
    { title: "A Christmas that gives", text: "The group can also fill Christmas boxes for people who are alone or homeless: something warm, something tasty, something to pass the time, a toiletry and a kind note, to drop at a local collection point or shelter." },
  ],
  worldTitle: "The same game around the world",
  worldLede: "Drawing names to give a gift is a year-end tradition in many countries, each with its own twist. Where we have the draw in that language, the name takes you there.",
  world: [
    { name: "Wichteln", place: "Germany, Austria, Switzerland", text: "The draw is named after the elves, the <em lang=\"de\">Wichtel</em>. A favourite variant is <em lang=\"de\">Schrottwichteln</em>: everyone gives the most useless thing they own.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Sweden, northern Germany", text: "People used to knock on a door, throw the gift inside with a little rhyme and run away. In Swedish, <em lang=\"sv\">julklapp</em> still means a Christmas present.", lang: "sv" },
    { name: "Lootjes trekken", place: "Netherlands", text: "For Saint Nicholas, on December 5, everyone draws a “lootje”. The gift comes hidden in a handmade “surprise”, with a rhyming poem about the person.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Poland", text: "On December 6, Saint Nicholas Day, schools and offices draw names for a small gift.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "France", text: "The French also say Secret Santa, and the draw often happens over the first weeks of December, at the office or for the family dinner.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spain", text: "A classic of year-end dinners with colleagues or friends; some families exchange gifts on Three Kings’ Day, January 6.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brazil", text: "On exchange day, each person describes the one they drew, clue after clue, until the group guesses who it is.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italy", text: "The Italian Secret Santa, among colleagues and friends. Children also wait for the Befana, who brings sweets on January 6.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turkey", text: "The draw is for New Year rather than Christmas: gifts are exchanged around December 31.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Philippines", text: "Weeks of small themed gifts before the big day, when everyone finally reveals who they drew.", lang: "fil" },
  ],
  scienceTitle: "What research says about gifts",
  scienceLede: "Four findings that help you choose well without overspending.",
  science: [
    { title: "Giving makes you happy", text: "In an experiment published in <em>Science</em> in 2008, students were given $5 or $20 to spend that day. Those who spent it on someone else were happier that evening than those who spent it on themselves, and the amount made no difference (Dunn, Aknin and Norton)." },
    { title: "A requested gift pleases more", text: "People appreciate a gift they asked for more than a surprise, while givers believe the opposite (Gino and Flynn, 2011). That is why this draw keeps room for everyone’s wishes." },
    { title: "Price matters less than you think", text: "Givers expect a pricier gift to be more appreciated; recipients do not feel it that way (Flynn and Adams, 2009). A small budget, the same for all, spoils nothing." },
    { title: "Moments bring people closer", text: "A gift to live through (a class, a concert, a meal) brings people closer than an object, even when they do not share it, because it stirs more emotion (Chan and Mogilner, 2017)." },
  ],
  linksTitle: "More for the party",
  links: [
    { href: "/blog/secret-santa-guide", title: "Secret Santa guide", desc: "Budget, rules and timing for a group that enjoys it." },
    { href: "/templates/christmas-gift-wheel", title: "Christmas gift wheel", desc: "Stuck on a present? Spin for an idea." },
    { href: "/templates/gift-idea-wheel", title: "Gift idea wheel", desc: "Gift ideas for any occasion, on a wheel." },
    { href: "/wheel-of-names", title: "Wheel of names", desc: "Pick one person from a list, in front of everyone." },
    { href: "/party-wheel", title: "Party wheel", desc: "Games and dares for the evening itself." },
    { href: "/yes-no-wheel", title: "Yes or no wheel", desc: "One question, one answer." },
  ],
};

// French: « vous »; narrow no-break space before ? ! : ; (U+202F).
const fr: SantaPage = {
  lang: "fr",
  locale: "fr_FR",
  hreflang: "fr",
  path: "/secret-santa-tirage-au-sort",
  title: "Secret Santa : tirage au sort en ligne, gratuit, sans e-mail",
  description:
    "Tirage au sort de Secret Santa (Père Noël secret) : écrivez les prénoms, ajoutez des exclusions, envoyez à chacun son lien privé. Gratuit, sans inscription.",
  h1: "Tirage au sort Secret Santa",
  h1Sub: "Un lien privé par personne, sans e-mail ni inscription",
  homeLabel: "Accueil",
  crumb: "Tirage au sort Secret Santa",
  stepsTitle: "Comment faire le tirage au sort d’un Secret Santa",
  steps: [
    { title: "Écrivez les prénoms", text: "Un par ligne, trois personnes au minimum. La roue se remplit à mesure que vous écrivez." },
    { title: "Ajoutez des règles et des envies, si besoin", text: "Ouvrez <em>Règles</em> pour empêcher deux personnes de se tirer : un couple, des colocataires, un responsable et son équipe. Dans <em>Envies de chacun</em>, notez ce que chacun aimerait recevoir : la personne qui le tirera le lira avec son prénom." },
    { title: "Lancez le tirage", text: "Appuyez sur <em>Lancer le tirage</em>. Le tirage se fait dans votre navigateur, et la page ne vous montre pas qui offre à qui." },
    { title: "Envoyez à chacun son lien", text: "À côté de chaque prénom se trouvent le bouton <em>Copier</em> et, selon votre appareil, <em>Envoyer</em> ou WhatsApp et E-mail. La personne ouvre le lien, lance la roue et découvre le seul prénom qu’elle a tiré, sur une étiquette qui rappelle le budget, la date et ses envies, avec un bouton pour l’ajouter à son agenda." },
  ],
  factsTitle: "Comment fonctionne ce Père Noël secret",
  factsLede: "Ce qui se passe quand vous lancez le tirage.",
  facts: [
    { title: "Un mélange équitable", text: "Les prénoms sont mélangés avec <code>crypto.getRandomValues()</code>, le générateur cryptographique de votre navigateur. Le premier mélange qui respecte toutes les règles est gardé : chaque tirage valable a donc la même chance. Personne ne tire son propre prénom." },
    { title: "Ni compte ni adresse e-mail", text: "Vous ne collectez l’adresse de personne. Chacun reçoit son lien par l’application que le groupe utilise déjà : WhatsApp, SMS, e-mail, messagerie du travail." },
    { title: "Le prénom voyage dans le lien", text: "Tout ce qu’un lien affiche est écrit dans le lien lui-même, après le signe # : le prénom de son destinataire, celui qu’il a tiré, les autres prénoms de sa roue et les détails de l’événement. Les navigateurs n’envoient jamais cette partie d’une adresse à un serveur. Notre serveur ne reçoit pas les prénoms." },
    { title: "Gardé dans votre navigateur", text: "Le groupe et son tirage restent dans la mémoire de ce navigateur : vous pouvez revenir copier un lien. <em>Tout effacer</em> les supprime." },
  ],
  seeTitle: "L’organisateur peut-il voir qui a tiré qui ?",
  see: [
    "Seulement s’il le décide. La liste des liens montre des prénoms et des boutons, jamais les prénoms tirés, et chaque lien est brouillé : le prénom ne se lit pas dans l’adresse. Mais un lien est une clé, pas un coffre : quiconque l’ouvre voit le prénom qu’il contient, organisateur compris. Si vous participez au tirage, envoyez les liens sans les ouvrir et n’ouvrez que le vôtre.",
    "Quelqu’un se désiste ou a perdu son lien ? <em>Voir qui offre à qui</em> affiche tout le tirage, après un avertissement.",
  ],
  faqTitle: "Questions sur le tirage au sort du Secret Santa",
  faq: [
    { q: "Comment faire un Secret Santa en ligne sans adresse e-mail ?", a: "Écrivez les prénoms et lancez le tirage. La page fait le tirage dans votre navigateur et vous donne un lien privé par personne. Vous envoyez chaque lien vous-même, par WhatsApp, SMS ou e-mail. Personne ne crée de compte et aucune adresse n’est demandée." },
    { q: "L’organisateur peut-il participer sans savoir qui offre à qui ?", a: "Oui. La page ne vous montre jamais qui offre à qui, sauf si vous le demandez. Envoyez chaque lien sans l’ouvrir et n’ouvrez que le vôtre : vous verrez le seul prénom que vous avez tiré, comme tout le monde." },
    { q: "Peut-on empêcher un couple ou des proches de se tirer ?", a: "Oui. Ouvrez Règles, choisissez deux personnes et ajoutez la règle. Elle vaut dans les deux sens par défaut. Si les règles rendent le tirage impossible, par exemple trois personnes dont deux en couple, la page vous le dit." },
    { q: "Le tirage est-il vraiment aléatoire ?", a: "Oui. Les prénoms sont mélangés avec crypto.getRandomValues(), le générateur cryptographique du navigateur, et le premier mélange qui respecte toutes les règles est gardé : chaque tirage valable a la même chance. Quand les règles sont si serrées que presque aucun mélange ne passe, le tirage est construit personne par personne, toujours au hasard." },
    { q: "Que faire si quelqu’un perd son lien ?", a: "Rouvrez cette page dans le navigateur qui a servi au tirage : l’onglet Liens contient toujours tous les liens, et vous pouvez recopier le sien. Le lien d’une personne ne change pas tant que vous ne refaites pas le tirage." },
    { q: "Combien de personnes peuvent participer ?", a: "De 3 à 100. À 2, il n’y a rien à garder secret : chacun saurait qui a son prénom." },
    { q: "Les liens expirent-ils ? Les prénoms sont-ils enregistrés sur un serveur ?", a: "Non, dans les deux cas. Un lien contient ses propres informations et fonctionne tant que cette page existe. Les prénoms restent dans votre navigateur et dans les liens que vous envoyez ; ils ne sont pas envoyés à notre serveur." },
    { q: "Quel budget fixer pour un Secret Santa ?", a: "Un montant que tout le monde peut se permettre : souvent 10 à 20 € entre collègues, un peu plus en famille ou entre amis proches. Fixez-le avant le tirage dans Détails de l’événement : il s’affiche sur l’étiquette de chacun. Un cadeau plus cher ne fait d’ailleurs pas davantage plaisir, selon les études sur le sujet." },
    { q: "Comment chacun peut-il dire ce qu’il aimerait recevoir ?", a: "Avant le tirage, ouvrez Envies de chacun et notez quelques idées à côté de chaque prénom : un livre, du thé, une taille, ce qu’il vaut mieux éviter. Ces envies voyagent dans le lien de la personne qui tire ce prénom, et nulle part ailleurs. Demandez-les au groupe dans votre discussion avant de lancer le tirage." },
    { q: "Peut-on ajouter la date de l’échange à son agenda ?", a: "Oui. Si l’organisateur a indiqué une date, l’étiquette de chacun propose Ajouter à mon agenda : un fichier .ics que la plupart des agendas savent ouvrir (Apple Calendrier, Outlook, Google Agenda sur ordinateur), avec un rappel deux jours avant et le lien privé pour retrouver son prénom." },
    { q: "Comment faire un Secret Santa à distance ?", a: "Comme sur place : chacun reçoit son lien par message et découvre son prénom depuis chez lui. Pour l’échange, fixez une date, faites livrer chaque cadeau chez la personne qui le reçoit, et ouvrez-les ensemble en appel vidéo." },
    { q: "C’est quoi un Secret Santa ?", a: "Un échange de cadeaux de fin d’année : chaque participant tire au sort le nom d’une personne du groupe et lui offre un cadeau sans dire qu’il vient de lui. Le budget est le même pour tous, et l’on découvre parfois son Père Noël secret le jour de l’échange." },
    { q: "Comment organiser un Secret Santa au bureau ?", a: "Proposez-le quelques semaines avant les fêtes, fixez ensemble un budget et une date, puis faites le tirage ici : chacun reçoit son lien privé par la messagerie de l’équipe. Le jour venu, les cadeaux sont posés sous le sapin ou remis en main propre, avec un mot." },
    { q: "Comment révéler qui était son Père Noël secret ?", a: "Certains groupes ne le révèlent jamais. D’autres jouent à la brésilienne : chacun décrit la personne qu’il a tirée, indice après indice, jusqu’à ce que le groupe devine. On peut aussi glisser un indice dans son mot." },
    { q: "Quelle idée de cadeau Secret Santa pour un homme ou pour une femme ?", a: "Partez de ses goûts plutôt que de son genre : café ou thé, lecture, jeux, cuisine, plantes, sport. Les idées par budget de cette page conviennent à tout le monde. Si vous ne savez rien, demandez discrètement à un proche ou lisez les envies notées avant le tirage." },
  ],
  ideasTitle: "Idées de cadeaux Secret Santa par budget",
  ideasLede: "Des idées qui plaisent à presque tout le monde, quand on connaît peu la personne. Si elle a noté des envies, elles passent avant.",
  ideas: [
    { budget: "Jusqu’à 5 €", items: ["Des chocolats de Noël dans un joli sachet", "Un pot de miel ou de confiture d’un producteur local", "Une carte illustrée avec un vrai mot dedans", "Des biscuits de Noël faits maison", "Un sachet de graines de fleurs ou d’herbes à semer", "Une décoration de sapin choisie pour lui ressembler"] },
    { budget: "Jusqu’à 10 €", items: ["Un beau carnet et un stylo qui écrit bien", "Un thé ou un café d’un torréfacteur du coin", "Des chaussettes de Noël bien chaudes", "Des biscuits ou une confiture faits maison, dans un joli bocal", "Une petite plante grasse en pot", "Un jeu de cartes à sortir en famille"] },
    { budget: "Jusqu’à 20 €", items: ["Un livre de poche choisi selon ses goûts", "Un jeu de société d’ambiance en petit format", "Une bougie parfumée", "Un coffret de chocolats d’artisan", "Un mug et sa sélection de tisanes", "Une place de cinéma, avec un mot"] },
    { budget: "Jusqu’à 30 €", items: ["Un plaid tout doux", "Une gourde ou un mug isotherme", "Un puzzle de 1 000 pièces", "Un livre de cuisine illustré", "Un kit pour faire pousser des herbes aromatiques", "Deux places de cinéma"] },
    { budget: "Jusqu’à 50 €", items: ["Un atelier à vivre : poterie, cuisine, dégustation", "Un grand jeu de société", "Une petite enceinte portable", "Une lampe de lecture", "Un beau sac en toile épaisse", "Un coffret de produits de sa région"] },
  ],
  ideasNote: "Et quel que soit le budget, un mot écrit à la main : c’est souvent ce qu’on garde.",
  colleagueTitle: "Idées de cadeaux Secret Santa pour un collègue",
  colleagueLede: "La valeur sûre au bureau : un cadeau qu’on peut ouvrir devant tout le monde et utiliser au travail comme à la maison.",
  colleague: [
    { budget: "Utiles et sûrs", items: ["Une plante facile à vivre, comme un pothos ou une succulente", "Un mug isotherme pour les réunions qui s’éternisent", "Un beau carnet et un stylo qui écrit bien", "Un assortiment de thés ou de cafés", "Des chocolats ou des biscuits d’artisan", "Un support de téléphone ou une petite lampe de bureau"] },
    { budget: "Drôles mais gentils", items: ["Un mug avec une phrase qui lui ressemble", "Un kit de survie du lundi matin : café, biscuits, balle anti-stress", "Des chaussettes de Noël bien kitsch", "Un trophée du « collègue de l’année » à décerner vous-même", "Un jeu d’ambiance pour la pause déjeuner", "Un serre-tête de renne à porter le jour de l’échange"] },
    { budget: "À éviter", items: ["Le parfum et les cosmétiques : trop personnels", "Les vêtements, à la bonne taille… ou pas", "L’alcool, si vous ne savez pas s’il en boit", "Tout ce qui parle de régime, d’âge ou de calvitie", "Les blagues qui ne font rire que vous", "Le cadeau recyclé qu’on reconnaît"] },
  ],
  colleagueNote: "Vous ne connaissez pas ses goûts ? Demandez discrètement à un collègue proche, ou lisez les envies notées avant le tirage.",
  wordsTitle: "Idées de mots pour un Secret Santa",
  wordsLede: "Quelques lignes à écrire sur la carte ou l’étiquette du cadeau, à signer « Ton Père Noël secret ».",
  words: [
    { title: "Pour garder le mystère", lines: ["Je te connais mieux que tu ne le crois. Devine qui je suis…", "Ce cadeau a été choisi avec soin, et avec un peu d’espionnage.", "Signé : quelqu’un que tu croises plus souvent que tu ne penses."] },
    { title: "Pour un collègue", lines: ["Merci pour ta bonne humeur toute l’année. Joyeux Noël !", "Pour la personne qui rend les lundis un peu plus doux.", "Pas de cheminée au bureau : j’ai pris l’ascenseur. Joyeuses fêtes !"] },
    { title: "Pour un ami ou la famille", lines: ["Un petit cadeau pour quelqu’un qui a une grande place dans mon cœur.", "Que ce Noël te ressemble : chaleureux et un peu fou.", "Ouvre-le doucement : il y a beaucoup d’affection dedans."] },
    { title: "Pour faire rire", lines: ["Le Père Noël était débordé, il m’a confié ton dossier.", "Garantie : zéro remboursement, cent pour cent d’amour.", "Mes rennes ont fait de leur mieux. Ne leur en veux pas."] },
  ],
  wordsNote: "Pour rester anonyme, écrivez en capitales ou imprimez le mot. Et évitez les plaisanteries sur l’argent, l’âge, le poids ou la vie amoureuse.",
  themesTitle: "Six idées pour un Secret Santa qui marque",
  themes: [
    { title: "Le Secret Santa des livres", text: "En Islande, on s’offre des livres le soir du 24 décembre et on passe la nuit à lire : c’est le <em lang=\"is\">jólabókaflóð</em>, le « déluge de livres de Noël ». Chacun offre un livre qu’il a aimé, avec un mot qui dit pourquoi." },
    { title: "Fait maison", text: "Biscuits, confiture, tricot, dessin, playlist : le budget ne compte presque plus, le temps passé fait le cadeau." },
    { title: "Le pull moche", text: "Chacun offre le pull de Noël le plus kitsch qu’il trouve, et tout le monde le porte pour l’échange. La photo de groupe vaut le détour." },
    { title: "Un cadeau à vivre", text: "Un atelier, deux places de cinéma, un petit-déjeuner à partager : les cadeaux à vivre rapprochent davantage que les objets, selon une étude de 2017 (voir plus bas)." },
    { title: "Des petits défis, comme aux Philippines", text: "Le Monito Monita dure plusieurs semaines : chaque semaine, un petit cadeau sur un thème (quelque chose de doux, de rouge, de sucré), puis le vrai cadeau le jour où chacun révèle qui il avait tiré. Idéal au bureau." },
    { title: "Un Noël solidaire", text: "Le groupe peut aussi préparer des boîtes de Noël solidaires pour des personnes seules ou à la rue : un truc chaud, un truc bon, un loisir, un produit d’hygiène et un mot doux, à déposer dans un point de collecte près de chez vous." },
  ],
  worldTitle: "Le même jeu, partout dans le monde",
  worldLede: "Tirer au sort à qui faire un cadeau est une tradition de fin d’année dans bien des pays. Chacun y met sa touche ; quand nous avons le tirage dans leur langue, le nom y mène.",
  world: [
    { name: "Wichteln", place: "Allemagne, Autriche, Suisse", text: "Le tirage porte le nom des lutins, les <em lang=\"de\">Wichtel</em>. Variante très drôle : le <em lang=\"de\">Schrottwichteln</em>, où l’on offre l’objet le plus inutile qu’on ait chez soi.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Suède, nord de l’Allemagne", text: "Autrefois, on frappait à la porte, on lançait le cadeau à l’intérieur avec un petit poème, puis on s’enfuyait. En suédois, <em lang=\"sv\">julklapp</em> veut encore dire « cadeau de Noël ».", lang: "sv" },
    { name: "Lootjes trekken", place: "Pays-Bas", text: "Pour la Saint-Nicolas, le 5 décembre, chacun tire un « lootje ». Le cadeau arrive caché dans une « surprise » fabriquée à la main, avec un poème rimé sur la personne.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Pologne", text: "Le 6 décembre, jour de la Saint-Nicolas, écoles et bureaux tirent au sort à qui faire un petit cadeau.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Amigo invisible", place: "Espagne", text: "Un classique des dîners de fin d’année entre collègues ou entre amis ; en famille, certains échangent leurs cadeaux le jour des Rois, le 6 janvier.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brésil", text: "Le jour de l’échange, chacun décrit la personne qu’il a tirée, indice après indice, jusqu’à ce que le groupe devine de qui il parle.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italie", text: "Le Père Noël secret à l’italienne, entre collègues comme entre amis. Les enfants, eux, attendent aussi la Befana, qui apporte des friandises le 6 janvier.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turquie", text: "On tire au sort pour le Nouvel An plutôt que pour Noël : les cadeaux s’échangent autour du 31 décembre.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Philippines", text: "Plusieurs semaines de petits cadeaux à thème avant le grand jour, où chacun révèle enfin qui il avait tiré.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlande", text: "Le nom irlandais du Secret Santa, au bureau comme en famille. Au Royaume-Uni et aux États-Unis, on dit simplement Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Ce que disent les études sur les cadeaux",
  scienceLede: "Quatre résultats de recherche qui aident à bien choisir, sans trop dépenser.",
  science: [
    { title: "Offrir rend heureux", text: "Dans une expérience publiée dans <em>Science</em> en 2008, des étudiants recevaient 5 ou 20 dollars à dépenser dans la journée. Ceux qui les avaient dépensés pour quelqu’un d’autre étaient plus heureux le soir que ceux qui les avaient dépensés pour eux, et la somme ne changeait rien (Dunn, Aknin et Norton)." },
    { title: "Le cadeau demandé fait plus plaisir", text: "On apprécie davantage un cadeau qu’on a demandé qu’un cadeau surprise, alors que ceux qui offrent pensent l’inverse (Gino et Flynn, 2011). C’est pour cela que ce tirage garde une place pour les envies de chacun." },
    { title: "Le prix compte moins qu’on le croit", text: "Ceux qui offrent pensent qu’un cadeau plus cher sera plus apprécié ; ceux qui reçoivent ne le ressentent pas ainsi (Flynn et Adams, 2009). Un petit budget, le même pour tous, ne gâche rien." },
    { title: "Les moments rapprochent", text: "Un cadeau à vivre (un atelier, un concert, un repas) rapproche davantage qu’un objet, même quand on ne le vit pas ensemble, parce qu’il fait éprouver plus d’émotions (Chan et Mogilner, 2017)." },
  ],
  linksTitle: "Pour la fête, aussi",
  links: [
    { href: "/tirage-au-sort", title: "Tirage au sort", desc: "Une liste, un ou plusieurs gagnants." },
    { href: "/roue-des-noms", title: "Roue des noms", desc: "Écrivez les prénoms et lancez la roue." },
    { href: "/pile-ou-face", title: "Pile ou face", desc: "Une pièce, une chance sur deux." },
    { href: "/jeu-de-la-bouteille", title: "Jeu de la bouteille", desc: "La bouteille désigne un joueur." },
    { href: "/tirage-au-sort-pondere", title: "Tirage au sort pondéré", desc: "Des chances différentes pour chacun." },
    { href: "/roue-fantasy", title: "Roue fantasy", desc: "Des roues à thème pour vos soirées." },
  ],
};

const es: SantaPage = {
  lang: "es",
  locale: "es_ES",
  hreflang: "es",
  path: "/amigo-invisible",
  title: "Amigo invisible online: sorteo gratis, sin correo ni registro",
  description:
    "Sorteo del amigo invisible (amigo secreto): escribe los nombres, añade exclusiones y envía a cada persona su enlace privado. Gratis, sin correo ni registro.",
  h1: "Sorteo del amigo invisible",
  h1Sub: "Un enlace privado por persona, sin correo ni registro",
  homeLabel: "Inicio",
  crumb: "Amigo invisible",
  stepsTitle: "Cómo hacer el sorteo del amigo invisible",
  steps: [
    { title: "Escribe los nombres", text: "Uno por línea, tres personas como mínimo. La ruleta se llena mientras escribes." },
    { title: "Añade reglas, si hace falta", text: "Abre <em>Reglas</em> para evitar que dos personas se toquen: una pareja, compañeros de piso, un jefe y su equipo. También puedes impedir los intercambios cruzados." },
    { title: "Haz el sorteo", text: "Pulsa <em>Hacer el sorteo</em>. El sorteo se hace en tu navegador, y la página no te muestra quién regala a quién." },
    { title: "Envía a cada uno su enlace", text: "Junto a cada nombre están el botón <em>Copiar</em> y, según tu dispositivo, <em>Enviar</em> o WhatsApp y Correo. La persona abre el enlace, gira la ruleta y descubre el único nombre que le ha tocado." },
  ],
  factsTitle: "Cómo funciona este amigo invisible",
  factsLede: "Lo que ocurre cuando haces el sorteo.",
  facts: [
    { title: "Un reparto justo", text: "Los nombres se barajan con <code>crypto.getRandomValues()</code>, el generador criptográfico de tu navegador. Se conserva la primera mezcla que respeta todas las reglas, así que cada sorteo válido tiene la misma probabilidad. A nadie le toca su propio nombre." },
    { title: "Sin cuenta ni correos", text: "No recoges el correo de nadie. Cada persona recibe su enlace por la aplicación que el grupo ya usa: WhatsApp, SMS, correo o el chat del trabajo." },
    { title: "El nombre viaja en el enlace", text: "Todo lo que muestra un enlace está escrito en el propio enlace, después del signo #: el nombre de su destinatario, el que le ha tocado, los demás nombres de su ruleta y los datos del evento. Los navegadores nunca envían esa parte de una dirección a un servidor. Nuestro servidor no recibe los nombres." },
    { title: "Guardado en tu navegador", text: "El grupo y su sorteo se quedan en la memoria de este navegador: puedes volver para copiar un enlace. <em>Borrar todo</em> los elimina." },
  ],
  seeTitle: "¿Puede el organizador ver quién regala a quién?",
  see: [
    "Solo si quiere. La lista de enlaces muestra nombres y botones, nunca los nombres sorteados, y cada enlace va codificado: el nombre no se lee en la dirección. Pero un enlace es una llave, no una caja fuerte: quien lo abre ve el nombre que contiene, también el organizador. Si participas en el sorteo, envía los enlaces sin abrirlos y abre solo el tuyo.",
    "¿Alguien se da de baja o ha perdido su enlace? <em>Ver quién regala a quién</em> muestra todo el sorteo, tras un aviso.",
  ],
  faqTitle: "Preguntas sobre el sorteo del amigo invisible",
  faq: [
    { q: "¿Cómo hacer el amigo invisible online sin correo electrónico?", a: "Escribe los nombres y haz el sorteo. La página sortea en tu navegador y te da un enlace privado por persona. Tú envías cada enlace por WhatsApp, SMS o correo. Nadie crea una cuenta y no se pide ningún correo." },
    { q: "¿Puede participar el organizador sin saber quién regala a quién?", a: "Sí. La página nunca te muestra quién regala a quién, salvo que lo pidas. Envía cada enlace sin abrirlo y abre solo el tuyo: verás el único nombre que te ha tocado, como los demás." },
    { q: "¿Se puede evitar que una pareja o unos familiares se toquen?", a: "Sí. Abre Reglas, elige a dos personas y añade la regla. Por defecto vale en los dos sentidos. Si las reglas hacen imposible el sorteo, por ejemplo tres personas de las que dos son pareja, la página te avisa." },
    { q: "¿El sorteo es realmente aleatorio?", a: "Sí. Los nombres se barajan con crypto.getRandomValues(), el generador criptográfico del navegador, y se conserva la primera mezcla que respeta todas las reglas: cada sorteo válido tiene la misma probabilidad. Cuando las reglas son tan estrictas que casi ninguna mezcla sirve, el sorteo se construye persona a persona, también al azar." },
    { q: "¿Qué pasa si alguien pierde su enlace?", a: "Vuelve a abrir esta página en el navegador con el que hiciste el sorteo: la pestaña Enlaces conserva todos los enlaces y puedes copiar el suyo otra vez. El enlace de una persona no cambia mientras no repitas el sorteo." },
    { q: "¿Cuántas personas pueden participar?", a: "De 3 a 100. Con 2 no hay nada que guardar en secreto: cada una sabría quién tiene su nombre." },
    { q: "¿Caducan los enlaces? ¿Se guardan los nombres en un servidor?", a: "No, en ambos casos. Un enlace contiene su propia información y funciona mientras exista esta página. Los nombres se quedan en tu navegador y en los enlaces que envías; no se envían a nuestro servidor." },
  ],
  linksTitle: "Más para la fiesta",
  links: [
    { href: "/sorteo-online", title: "Sorteo online", desc: "Una lista, uno o varios ganadores." },
    { href: "/rueda-de-la-suerte", title: "Rueda de la suerte", desc: "Escribe los nombres y gira la rueda." },
    { href: "/ruleta-con-porcentajes", title: "Ruleta con porcentajes", desc: "Probabilidades distintas para cada opción." },
  ],
};

// Brazilian Portuguese.
const pt: SantaPage = {
  lang: "pt",
  locale: "pt_BR",
  hreflang: "pt",
  path: "/amigo-secreto",
  title: "Amigo secreto online: sorteio grátis, sem e-mail nem cadastro",
  description:
    "Sorteio de amigo secreto (amigo oculto): escreva os nomes, adicione restrições e envie a cada pessoa o link privado dela. Grátis, sem e-mail nem cadastro.",
  h1: "Sorteio de amigo secreto",
  h1Sub: "Um link privado por pessoa, sem e-mail nem cadastro",
  homeLabel: "Início",
  crumb: "Amigo secreto",
  stepsTitle: "Como fazer o sorteio do amigo secreto",
  steps: [
    { title: "Escreva os nomes", text: "Um por linha, no mínimo três pessoas. A roleta se preenche enquanto você escreve." },
    { title: "Adicione regras, se precisar", text: "Abra <em>Regras</em> para impedir que duas pessoas se tirem: um casal, quem mora junto, um chefe e sua equipe. Também dá para impedir trocas diretas." },
    { title: "Faça o sorteio", text: "Toque em <em>Fazer o sorteio</em>. O sorteio é feito no seu navegador, e a página não mostra quem tirou quem." },
    { title: "Envie a cada um o seu link", text: "Ao lado de cada nome ficam o botão <em>Copiar</em> e, conforme o seu aparelho, <em>Enviar</em> ou WhatsApp e E-mail. A pessoa abre o link, gira a roleta e descobre o único nome que ela tirou." },
  ],
  factsTitle: "Como funciona este amigo secreto",
  factsLede: "O que acontece quando você faz o sorteio.",
  facts: [
    { title: "Um sorteio justo", text: "Os nomes são embaralhados com <code>crypto.getRandomValues()</code>, o gerador criptográfico do seu navegador. Vale o primeiro embaralhamento que respeita todas as regras: cada sorteio válido tem a mesma chance. Ninguém tira o próprio nome." },
    { title: "Sem conta e sem e-mails", text: "Você não recolhe o e-mail de ninguém. Cada pessoa recebe o link pelo aplicativo que o grupo já usa: WhatsApp, SMS, e-mail ou o chat do trabalho." },
    { title: "O nome viaja dentro do link", text: "Tudo o que um link mostra está escrito no próprio link, depois do sinal #: o nome do destinatário, o nome que ele tirou, os outros nomes da roleta dele e os detalhes do evento. Os navegadores nunca enviam essa parte de um endereço a um servidor. Nosso servidor não recebe os nomes." },
    { title: "Guardado no seu navegador", text: "O grupo e o sorteio ficam na memória deste navegador: você pode voltar para copiar um link de novo. <em>Apagar tudo</em> remove os dois." },
  ],
  seeTitle: "O organizador consegue ver quem tirou quem?",
  see: [
    "Só se quiser. A lista de links mostra nomes e botões, nunca os nomes sorteados, e cada link é embaralhado: não dá para ler o nome no endereço. Mas um link é uma chave, não um cofre: quem abre vê o nome que está nele, inclusive o organizador. Se você participa do sorteio, envie os links sem abrir e abra só o seu.",
    "Alguém desistiu ou perdeu o link? <em>Ver quem tirou quem</em> mostra o sorteio completo, depois de um aviso.",
  ],
  faqTitle: "Perguntas sobre o sorteio do amigo secreto",
  faq: [
    { q: "Como fazer amigo secreto online sem e-mail?", a: "Escreva os nomes e faça o sorteio. A página sorteia no seu navegador e entrega um link privado por pessoa. Você mesmo envia cada link, por WhatsApp, SMS ou e-mail. Ninguém cria conta e nenhum e-mail é pedido." },
    { q: "O organizador pode participar sem saber quem tirou quem?", a: "Sim. A página nunca mostra quem tirou quem, a não ser que você peça. Envie cada link sem abrir e abra só o seu: você verá o único nome que tirou, como todo mundo." },
    { q: "Dá para impedir que um casal ou parentes se tirem?", a: "Sim. Abra Regras, escolha duas pessoas e adicione a regra. Por padrão ela vale nos dois sentidos. Se as regras tornarem o sorteio impossível, por exemplo três pessoas das quais duas são um casal, a página avisa." },
    { q: "O sorteio é mesmo aleatório?", a: "Sim. Os nomes são embaralhados com crypto.getRandomValues(), o gerador criptográfico do navegador, e vale o primeiro embaralhamento que respeita todas as regras: cada sorteio válido tem a mesma chance. Quando as regras são tão apertadas que quase nenhum embaralhamento serve, o sorteio é montado pessoa por pessoa, também ao acaso." },
    { q: "E se alguém perder o link?", a: "Abra esta página de novo no navegador em que você fez o sorteio: a aba Links guarda todos os links, e você pode copiar o dessa pessoa outra vez. O link de uma pessoa não muda enquanto você não sortear de novo." },
    { q: "Quantas pessoas podem participar?", a: "De 3 a 100. Com 2 não há segredo: cada uma saberia quem tirou o seu nome." },
    { q: "Os links expiram? Os nomes ficam em algum servidor?", a: "Não, nos dois casos. O link carrega as próprias informações e funciona enquanto esta página existir. Os nomes ficam no seu navegador e nos links que você envia; eles não são enviados ao nosso servidor." },
  ],
  linksTitle: "Mais para a festa",
  links: [
    { href: "/sorteio-online", title: "Sorteio online", desc: "Uma lista, um ou vários ganhadores." },
    { href: "/roleta-de-nomes", title: "Roleta de nomes", desc: "Escreva os nomes e gire a roleta." },
    { href: "/roleta-com-porcentagem", title: "Roleta com porcentagem", desc: "Chances diferentes para cada opção." },
  ],
};

const de: SantaPage = {
  lang: "de",
  locale: "de_DE",
  hreflang: "de",
  path: "/wichteln-auslosen",
  title: "Wichteln auslosen: online, kostenlos, ohne E-Mail und Anmeldung",
  description:
    "Wichteln online auslosen: Namen eintragen, Ausschlüsse festlegen und jeder Person ihren privaten Link schicken. Kostenlos, ohne E-Mail, ohne Anmeldung.",
  h1: "Wichteln auslosen",
  h1Sub: "Ein privater Link pro Person, ohne E-Mail und Anmeldung",
  homeLabel: "Startseite",
  crumb: "Wichteln auslosen",
  stepsTitle: "So lost du das Wichteln aus",
  steps: [
    { title: "Namen eintragen", text: "Einer pro Zeile, mindestens drei Personen. Das Rad füllt sich beim Tippen." },
    { title: "Regeln festlegen, falls nötig", text: "Öffne <em>Regeln</em>, damit sich zwei Personen nicht ziehen: ein Paar, Mitbewohner, Vorgesetzte und ihr Team. Du kannst auch verhindern, dass sich zwei gegenseitig ziehen." },
    { title: "Auslosen", text: "Tippe auf <em>Namen auslosen</em>. Die Auslosung läuft in deinem Browser, und die Seite zeigt dir nicht, wer wen beschenkt." },
    { title: "Jeder Person ihren Link schicken", text: "Neben jedem Namen stehen <em>Kopieren</em> und, je nach Gerät, <em>Senden</em> oder WhatsApp und E-Mail. Die Person öffnet den Link, dreht das Rad und sieht den einen Namen, den sie gezogen hat." },
  ],
  factsTitle: "So funktioniert dieser Wichtelgenerator",
  factsLede: "Was passiert, wenn du die Namen auslost.",
  facts: [
    { title: "Fair gemischt", text: "Die Namen werden mit <code>crypto.getRandomValues()</code> gemischt, dem kryptografischen Zufallsgenerator deines Browsers. Die erste Mischung, die alle Regeln einhält, gilt: Jede gültige Auslosung ist gleich wahrscheinlich. Niemand zieht sich selbst." },
    { title: "Kein Konto, keine E-Mail-Adressen", text: "Du sammelst von niemandem die E-Mail-Adresse ein. Jede Person bekommt ihren Link über die App, die eure Gruppe ohnehin nutzt: WhatsApp, SMS, E-Mail oder den Chat bei der Arbeit." },
    { title: "Der Name steckt im Link", text: "Alles, was ein Link zeigt, steht im Link selbst, hinter dem Zeichen #: der Name der Person, der Name, den sie gezogen hat, die übrigen Namen auf ihrem Rad und die Angaben zur Runde. Diesen Teil einer Adresse senden Browser nie an einen Server. Unser Server erhält die Namen nicht." },
    { title: "In deinem Browser gespeichert", text: "Gruppe und Auslosung bleiben im Speicher dieses Browsers: Du kannst zurückkommen und einen Link erneut kopieren. <em>Alles löschen</em> entfernt sie." },
  ],
  seeTitle: "Kann der Organisator sehen, wer wen gezogen hat?",
  see: [
    "Nur, wenn er es will. Die Liste der Links zeigt Namen und Schaltflächen, nie die gezogenen Namen, und jeder Link ist verschleiert: Der Name lässt sich in der Adresse nicht lesen. Aber ein Link ist ein Schlüssel, kein Tresor: Wer ihn öffnet, sieht den Namen darin, auch der Organisator. Wenn du selbst mitmachst, verschicke die Links ungeöffnet und öffne nur deinen eigenen.",
    "Jemand springt ab oder hat seinen Link verloren? <em>Sehen, wer wen beschenkt</em> zeigt nach einer Warnung die ganze Auslosung.",
  ],
  faqTitle: "Fragen zum Auslosen beim Wichteln",
  faq: [
    { q: "Wie kann man Wichteln online auslosen, ohne E-Mail-Adressen?", a: "Trage die Namen ein und lose aus. Die Seite lost in deinem Browser aus und gibt dir pro Person einen privaten Link. Du verschickst jeden Link selbst, per WhatsApp, SMS oder E-Mail. Niemand legt ein Konto an, und es wird keine E-Mail-Adresse abgefragt." },
    { q: "Kann der Organisator mitmachen, ohne zu wissen, wer wen beschenkt?", a: "Ja. Die Seite zeigt dir nie, wer wen beschenkt, außer du verlangst es. Verschicke jeden Link ungeöffnet und öffne nur deinen eigenen: Du siehst wie alle anderen nur den einen Namen, den du gezogen hast." },
    { q: "Kann man verhindern, dass sich Paare oder Verwandte ziehen?", a: "Ja. Öffne Regeln, wähle zwei Personen und füge die Regel hinzu. Sie gilt standardmäßig in beide Richtungen. Machen die Regeln eine Auslosung unmöglich, zum Beispiel bei drei Personen, von denen zwei ein Paar sind, sagt dir die Seite das." },
    { q: "Ist die Auslosung wirklich zufällig?", a: "Ja. Die Namen werden mit crypto.getRandomValues() gemischt, dem kryptografischen Zufallsgenerator des Browsers, und die erste Mischung, die alle Regeln einhält, gilt: Jede gültige Auslosung ist gleich wahrscheinlich. Sind die Regeln so eng, dass fast keine Mischung passt, wird die Auslosung Person für Person aufgebaut, ebenfalls zufällig." },
    { q: "Was, wenn jemand seinen Link verliert?", a: "Öffne diese Seite wieder in dem Browser, mit dem du ausgelost hast: Im Reiter Links stehen weiterhin alle Links, und du kannst den passenden noch einmal kopieren. Der Link einer Person ändert sich nicht, solange du nicht neu auslost." },
    { q: "Wie viele Personen können mitmachen?", a: "3 bis 100. Bei 2 gibt es nichts geheim zu halten: Beide wüssten, wer ihren Namen hat." },
    { q: "Laufen die Links ab? Werden die Namen auf einem Server gespeichert?", a: "Beides nein. Ein Link enthält seine eigenen Angaben und funktioniert, solange es diese Seite gibt. Die Namen bleiben in deinem Browser und in den Links, die du verschickst; an unseren Server werden sie nicht gesendet." },
  ],
  linksTitle: "Mehr für die Feier",
  links: [
    { href: "/zufallsgenerator", title: "Zufallsgenerator", desc: "Eine Liste, ein oder mehrere Gewinner." },
    { href: "/namenrad", title: "Namenrad", desc: "Namen eintragen und das Rad drehen." },
    { href: "/gluecksrad-mit-prozent", title: "Glücksrad mit Prozent", desc: "Unterschiedliche Chancen für jede Option." },
  ],
};

const it: SantaPage = {
  lang: "it",
  locale: "it_IT",
  hreflang: "it",
  path: "/babbo-natale-segreto",
  title: "Babbo Natale segreto: estrazione online gratis, senza email",
  description:
    "Babbo Natale segreto (Secret Santa): scrivi i nomi, aggiungi le esclusioni e invia a ognuno il suo link privato. Gratis, senza email né registrazione.",
  h1: "Babbo Natale segreto",
  h1Sub: "Estrazione online: un link privato a testa, senza email",
  homeLabel: "Home",
  crumb: "Babbo Natale segreto",
  stepsTitle: "Come fare l’estrazione del Babbo Natale segreto",
  steps: [
    { title: "Scrivi i nomi", text: "Uno per riga, almeno tre persone. La ruota si riempie mentre scrivi." },
    { title: "Aggiungi le regole, se servono", text: "Apri <em>Regole</em> per evitare che due persone si peschino: una coppia, dei coinquilini, un responsabile e il suo team. Puoi anche vietare gli scambi incrociati." },
    { title: "Fai l’estrazione", text: "Premi <em>Fai l’estrazione</em>. L’estrazione avviene nel tuo browser, e la pagina non ti mostra chi fa il regalo a chi." },
    { title: "Invia a ognuno il suo link", text: "Accanto a ogni nome trovi <em>Copia</em> e, a seconda del dispositivo, <em>Invia</em> oppure WhatsApp ed Email. La persona apre il link, gira la ruota e scopre l’unico nome che ha pescato." },
  ],
  factsTitle: "Come funziona questo Babbo Natale segreto",
  factsLede: "Che cosa succede quando fai l’estrazione.",
  facts: [
    { title: "Un’estrazione equa", text: "I nomi vengono mescolati con <code>crypto.getRandomValues()</code>, il generatore crittografico del tuo browser. Vale il primo mescolamento che rispetta tutte le regole: ogni estrazione valida ha la stessa probabilità. Nessuno pesca sé stesso." },
    { title: "Niente account, niente email", text: "Non raccogli l’email di nessuno. Ognuno riceve il link con l’app che il gruppo usa già: WhatsApp, SMS, email o la chat di lavoro." },
    { title: "Il nome viaggia nel link", text: "Tutto ciò che un link mostra è scritto nel link stesso, dopo il segno #: il nome del destinatario, quello che ha pescato, gli altri nomi della sua ruota e i dettagli dell’evento. I browser non inviano mai questa parte di un indirizzo a un server. Il nostro server non riceve i nomi." },
    { title: "Salvato nel tuo browser", text: "Il gruppo e l’estrazione restano nella memoria di questo browser: puoi tornare a copiare un link. <em>Cancella tutto</em> li elimina." },
  ],
  seeTitle: "L’organizzatore può vedere chi ha pescato chi?",
  see: [
    "Solo se lo vuole. L’elenco dei link mostra nomi e pulsanti, mai i nomi estratti, e ogni link è offuscato: il nome non si legge nell’indirizzo. Ma un link è una chiave, non una cassaforte: chi lo apre vede il nome che contiene, organizzatore compreso. Se partecipi all’estrazione, invia i link senza aprirli e apri solo il tuo.",
    "Qualcuno si ritira o ha perso il link? <em>Vedi chi fa il regalo a chi</em> mostra tutta l’estrazione, dopo un avviso.",
  ],
  faqTitle: "Domande sull’estrazione del Babbo Natale segreto",
  faq: [
    { q: "Come fare il Babbo Natale segreto online senza email?", a: "Scrivi i nomi e fai l’estrazione. La pagina estrae nel tuo browser e ti dà un link privato per persona. Sei tu a inviare ogni link, con WhatsApp, SMS o email. Nessuno crea un account e non viene chiesta nessuna email." },
    { q: "L’organizzatore può partecipare senza sapere chi fa il regalo a chi?", a: "Sì. La pagina non ti mostra mai chi fa il regalo a chi, a meno che tu lo chieda. Invia ogni link senza aprirlo e apri solo il tuo: vedrai l’unico nome che hai pescato, come tutti gli altri." },
    { q: "Si può evitare che una coppia o dei parenti si peschino?", a: "Sì. Apri Regole, scegli due persone e aggiungi la regola. Vale nei due sensi, se non indichi altro. Se le regole rendono impossibile l’estrazione, per esempio tre persone di cui due sono una coppia, la pagina te lo dice." },
    { q: "L’estrazione è davvero casuale?", a: "Sì. I nomi vengono mescolati con crypto.getRandomValues(), il generatore crittografico del browser, e vale il primo mescolamento che rispetta tutte le regole: ogni estrazione valida ha la stessa probabilità. Quando le regole sono così strette che quasi nessun mescolamento va bene, l’estrazione viene costruita persona per persona, sempre a caso." },
    { q: "E se qualcuno perde il link?", a: "Riapri questa pagina nel browser con cui hai fatto l’estrazione: la scheda Link conserva tutti i link e puoi copiare di nuovo il suo. Il link di una persona non cambia finché non rifai l’estrazione." },
    { q: "Quante persone possono partecipare?", a: "Da 3 a 100. In 2 non c’è niente da tenere segreto: ognuno saprebbe chi ha il suo nome." },
    { q: "I link scadono? I nomi vengono salvati su un server?", a: "No, in entrambi i casi. Un link contiene le proprie informazioni e funziona finché esiste questa pagina. I nomi restano nel tuo browser e nei link che invii; non vengono inviati al nostro server." },
  ],
  linksTitle: "Altro per la festa",
  links: [
    { href: "/sorteggio-online", title: "Sorteggio online", desc: "Una lista, uno o più vincitori." },
    { href: "/ruota-dei-nomi", title: "Ruota dei nomi", desc: "Scrivi i nomi e gira la ruota." },
    { href: "/ruota-con-percentuali", title: "Ruota con percentuali", desc: "Probabilità diverse per ogni opzione." },
  ],
};

const nl: SantaPage = {
  lang: "nl",
  locale: "nl_NL",
  hreflang: "nl",
  path: "/lootjes-trekken",
  title: "Lootjes trekken online: gratis, zonder e-mail of account",
  description:
    "Online lootjes trekken voor Sinterklaas of kerst: vul de namen in, stel regels in en stuur iedereen een privélink. Gratis, zonder e-mail of account.",
  h1: "Lootjes trekken",
  h1Sub: "Eén privélink per persoon, zonder e-mail of account",
  homeLabel: "Home",
  crumb: "Lootjes trekken",
  stepsTitle: "Zo trek je online lootjes",
  steps: [
    { title: "Vul de namen in", text: "Eén per regel, minstens drie mensen. Het rad vult zich terwijl je typt." },
    { title: "Stel regels in, als dat nodig is", text: "Open <em>Regels</em> om te voorkomen dat twee mensen elkaar trekken: een stel, huisgenoten, een leidinggevende en het team. Je kunt ook voorkomen dat twee mensen elkaar over en weer trekken." },
    { title: "Trek de lootjes", text: "Tik op <em>Lootjes trekken</em>. De trekking gebeurt in je browser, en de pagina laat je niet zien wie wie heeft." },
    { title: "Stuur iedereen zijn link", text: "Naast elke naam staan <em>Kopiëren</em> en, afhankelijk van je apparaat, <em>Versturen</em> of WhatsApp en E-mail. Diegene opent de link, draait aan het rad en ziet de ene naam die hij of zij heeft getrokken." },
  ],
  factsTitle: "Hoe dit lootjes trekken werkt",
  factsLede: "Wat er gebeurt als je de lootjes trekt.",
  facts: [
    { title: "Eerlijk geschud", text: "De namen worden geschud met <code>crypto.getRandomValues()</code>, de cryptografische generator van je browser. De eerste schudbeurt die aan alle regels voldoet, telt: elke geldige trekking heeft dezelfde kans. Niemand trekt zichzelf." },
    { title: "Geen account, geen e-mailadressen", text: "Je hoeft van niemand het e-mailadres te verzamelen. Iedereen krijgt zijn link via de app die jullie groep al gebruikt: WhatsApp, sms, e-mail of de chat op het werk." },
    { title: "De naam reist mee in de link", text: "Alles wat een link laat zien, staat in de link zelf, achter het teken #: de naam van de ontvanger, de naam die hij of zij heeft getrokken, de andere namen op het rad en de gegevens van het feest. Dat deel van een adres sturen browsers nooit naar een server. Onze server krijgt de namen niet." },
    { title: "Bewaard in je browser", text: "De groep en de trekking blijven in het geheugen van deze browser: je kunt terugkomen om een link opnieuw te kopiëren. <em>Alles wissen</em> verwijdert ze." },
  ],
  seeTitle: "Kan de organisator zien wie wie heeft?",
  see: [
    "Alleen als hij of zij dat wil. De lijst met links toont namen en knoppen, nooit de getrokken namen, en elke link is onleesbaar gemaakt: de naam is niet in het adres te lezen. Maar een link is een sleutel, geen kluis: wie hem opent, ziet de naam die erin zit, ook de organisator. Doe je zelf mee, verstuur de links dan zonder ze te openen en open alleen die van jezelf.",
    "Haakt iemand af of is iemand zijn link kwijt? <em>Zien wie wie heeft</em> toont na een waarschuwing de hele trekking.",
  ],
  faqTitle: "Vragen over online lootjes trekken",
  faq: [
    { q: "Hoe trek je online lootjes zonder e-mailadressen?", a: "Vul de namen in en trek de lootjes. De pagina trekt in je browser en geeft je per persoon een privélink. Je verstuurt elke link zelf, via WhatsApp, sms of e-mail. Niemand maakt een account aan en er wordt geen e-mailadres gevraagd." },
    { q: "Kan de organisator meedoen zonder te weten wie wie heeft?", a: "Ja. De pagina laat je nooit zien wie wie heeft, tenzij je erom vraagt. Verstuur elke link zonder hem te openen en open alleen die van jezelf: je ziet net als iedereen alleen de ene naam die jij hebt getrokken." },
    { q: "Kun je voorkomen dat een stel of familieleden elkaar trekken?", a: "Ja. Open Regels, kies twee mensen en voeg de regel toe. Die geldt standaard in beide richtingen. Maken de regels een trekking onmogelijk, bijvoorbeeld bij drie mensen van wie er twee een stel zijn, dan zegt de pagina dat." },
    { q: "Is de trekking echt willekeurig?", a: "Ja. De namen worden geschud met crypto.getRandomValues(), de cryptografische generator van de browser, en de eerste schudbeurt die aan alle regels voldoet, telt: elke geldige trekking heeft dezelfde kans. Zijn de regels zo streng dat bijna geen schudbeurt past, dan wordt de trekking persoon voor persoon opgebouwd, ook willekeurig." },
    { q: "Wat als iemand zijn link kwijt is?", a: "Open deze pagina opnieuw in de browser waarmee je de lootjes hebt getrokken: op het tabblad Links staan nog alle links, en je kunt de juiste opnieuw kopiëren. De link van iemand verandert niet zolang je niet opnieuw trekt." },
    { q: "Hoeveel mensen kunnen meedoen?", a: "Van 3 tot 100. Met 2 valt er niets geheim te houden: beiden weten wie hun naam heeft." },
    { q: "Verlopen de links? Worden de namen op een server bewaard?", a: "Nee, allebei niet. Een link bevat zijn eigen gegevens en werkt zolang deze pagina bestaat. De namen blijven in je browser en in de links die je verstuurt; ze worden niet naar onze server gestuurd." },
  ],
  linksTitle: "Meer voor het feest",
  links: [
    { href: "/nl", title: "Draai aan het rad", desc: "Elke lijst, één of meer winnaars." },
    { href: "/rad-van-fortuin", title: "Rad van fortuin", desc: "Vul de namen in en draai." },
  ],
};

// Polish: the draw belongs to mikołajki (6 December), held in classes and at
// work, and to the family gifts of Wigilia. People search for "losowanie
// mikołajkowe" and "losowanie na mikołajki"; "Tajny Mikołaj" is the calque of
// Secret Santa. Informal "ty" with a capital, as on the other Polish pages.
const pl: SantaPage = {
  lang: "pl",
  locale: "pl_PL",
  hreflang: "pl",
  path: "/losowanie-mikolajkowe",
  title: "Losowanie mikołajkowe online: za darmo, bez e-maili i konta",
  description:
    "Losowanie na mikołajki lub Wigilię: wpisz imiona, dodaj wykluczenia i wyślij każdemu prywatny link. Koło pokaże, komu kupuje prezent. Za darmo, bez e-maili.",
  h1: "Losowanie mikołajkowe",
  h1Sub: "Prywatny link dla każdej osoby, bez e-maili i rejestracji",
  homeLabel: "Strona główna",
  crumb: "Losowanie mikołajkowe",
  stepsTitle: "Jak zrobić losowanie na mikołajki",
  steps: [
    { title: "Wpisz imiona", text: "Jedno w wierszu, co najmniej trzy osoby. Koło wypełnia się w trakcie pisania." },
    { title: "Dodaj zasady, jeśli trzeba", text: "Otwórz <em>Zasady</em>, żeby dwie osoby nie mogły się wylosować: para, domownicy, szef i jego zespół. Możesz też wykluczyć sytuację, w której dwie osoby losują siebie nawzajem." },
    { title: "Rozlosuj imiona", text: "Naciśnij <em>Losuj imiona</em>. Losowanie odbywa się w Twojej przeglądarce, a strona nie pokazuje Ci, kto kogo wylosował." },
    { title: "Wyślij każdemu jego link", text: "Przy każdym imieniu jest przycisk <em>Kopiuj</em>, a obok, zależnie od urządzenia, <em>Wyślij</em> albo WhatsApp i E-mail. Osoba otwiera link, kręci kołem i widzi jedno imię: to, które wylosowała." },
  ],
  factsTitle: "Jak działa to losowanie prezentów",
  factsLede: "Co się dzieje, gdy naciskasz Losuj imiona.",
  facts: [
    { title: "Uczciwe tasowanie", text: "Imiona tasuje <code>crypto.getRandomValues()</code>, kryptograficzny generator Twojej przeglądarki. Zostaje pierwsze ułożenie zgodne ze wszystkimi zasadami, więc każde poprawne losowanie jest tak samo prawdopodobne. Nikt nie losuje samego siebie." },
    { title: "Bez kont i bez adresów e-mail", text: "Nie zbierasz niczyich adresów. Każdy dostaje swój link tam, gdzie grupa i tak rozmawia: na WhatsAppie, SMS-em, e-mailem, na grupie klasowej albo na firmowym czacie." },
    { title: "Imię podróżuje w linku", text: "Wszystko, co pokazuje link, jest zapisane w nim samym, po znaku #: imię adresata, imię, które wylosował, pozostałe imiona widoczne na kole i szczegóły wydarzenia. Tej części adresu przeglądarki nigdy nie wysyłają na serwer. Nasz serwer nie dostaje imion." },
    { title: "Zapisane w Twojej przeglądarce", text: "Grupa i losowanie zostają w pamięci tej przeglądarki: możesz wrócić i jeszcze raz skopiować link. <em>Zacznij od nowa</em> usuwa jedno i drugie." },
  ],
  seeTitle: "Czy organizator widzi, kto kogo wylosował?",
  see: [
    "Tylko jeśli sam tego chce. Lista linków pokazuje imiona i przyciski, nigdy wylosowane imiona, a każdy link jest zamaskowany: imienia nie da się odczytać z adresu. Ale link to klucz, a nie sejf: kto go otworzy, zobaczy imię, które jest w środku, organizator też. Jeśli bierzesz udział w losowaniu, wyślij linki bez otwierania i otwórz tylko swój.",
    "Ktoś zrezygnował albo zgubił link? <em>Zobacz, kto kogo wylosował</em> pokazuje całe losowanie, po ostrzeżeniu.",
  ],
  faqTitle: "Pytania o losowanie mikołajkowe",
  faq: [
    { q: "Na czym polega losowanie mikołajkowe?", a: "Każdy losuje jedną osobę i kupuje prezent tylko jej, zwykle do ustalonej wcześniej kwoty, a nikt nie wie, kto go wylosował. W Polsce robi się tak na mikołajki, 6 grudnia, w klasach i w pracy, a w wielu rodzinach także przed Wigilią. Tę samą zabawę nazywa się też Tajnym Mikołajem albo Secret Santa." },
    { q: "Jak zrobić losowanie mikołajkowe online bez adresów e-mail?", a: "Wpisz imiona i naciśnij Losuj imiona. Strona losuje w Twojej przeglądarce i daje Ci jeden prywatny link dla każdej osoby. Linki wysyłasz samodzielnie: WhatsAppem, SMS-em albo e-mailem. Nikt nie zakłada konta i nikt nie podaje adresu e-mail." },
    { q: "Czy sprawdzi się w klasie, w pracy i w rodzinie?", a: "Tak. W klasie wychowawca albo rodzic wpisuje imiona uczniów i wysyła linki rodzicom; uczeń bez telefonu zobaczy wylosowane imię na urządzeniu organizatora, po naciśnięciu Pokaż tutaj. W firmie link dotrze też do osób pracujących zdalnie. W rodzinie, gdy na Wigilię każdy kupuje jeden prezent, zasady dopilnują, żeby małżonkowie nie wylosowali siebie nawzajem. Budżet i dzień wymiany wpisane w szczegółach wydarzenia każdy zobaczy przy wylosowanym imieniu." },
    { q: "Czy organizator może brać udział i nie wiedzieć, kto kogo wylosował?", a: "Tak. Strona nie pokazuje Ci, kto kogo wylosował, dopóki o to nie poprosisz. Wyślij każdy link bez otwierania i otwórz tylko swój: zobaczysz jedno imię, tak jak wszyscy." },
    { q: "Czy można sprawić, żeby małżonkowie albo domownicy nie wylosowali siebie nawzajem?", a: "Tak. Otwórz Zasady, wybierz dwie osoby i dodaj zasadę. Domyślnie działa ona w obie strony. Jeśli zasady uniemożliwiają losowanie, na przykład przy trzech osobach, z których dwie są parą, strona o tym powie." },
    { q: "Czy losowanie jest naprawdę losowe?", a: "Tak. Imiona tasuje crypto.getRandomValues(), kryptograficzny generator przeglądarki, i zostaje pierwsze ułożenie zgodne ze wszystkimi zasadami: każde poprawne losowanie jest tak samo prawdopodobne. Gdy zasady są tak ciasne, że prawie żadne ułożenie nie pasuje, losowanie powstaje osoba po osobie, nadal losowo." },
    { q: "Co zrobić, gdy ktoś zgubi swój link?", a: "Otwórz tę stronę ponownie w przeglądarce, w której odbyło się losowanie: zakładka Linki nadal zawiera wszystkie linki i możesz skopiować właściwy jeszcze raz. Link danej osoby nie zmienia się, dopóki nie losujesz ponownie." },
    { q: "Ile osób może wziąć udział?", a: "Od 3 do 100, więc zmieści się i cała klasa, i spory dział w firmie. Przy 2 osobach nie ma czego trzymać w tajemnicy: każda wiedziałaby, kto ma jej imię." },
    { q: "Czy linki wygasają? Czy imiona są zapisywane na serwerze?", a: "Nie i nie. Link zawiera własne dane i działa tak długo, jak istnieje ta strona. Imiona zostają w Twojej przeglądarce i w linkach, które wysyłasz; nie trafiają na nasz serwer." },
  ],
  linksTitle: "Więcej narzędzi",
  links: [
    { href: "/pl", title: "Koło fortuny online", desc: "Dowolna lista, jeden lub kilku zwycięzców." },
    { href: "/losowanie-online", title: "Losowanie online", desc: "Wklej listę imion i wylosuj jedną osobę." },
  ],
};

// Turkish: gifts are exchanged for the New Year (yılbaşı), not for Christmas.
// The draw is called "yılbaşı çekilişi" (also "yılbaşı kurası", "gizli Noel
// Baba"); "X, Y'ye çıktı" is how people say who got whom. Informal "sen", as
// on the other Turkish pages.
const tr: SantaPage = {
  lang: "tr",
  locale: "tr_TR",
  hreflang: "tr",
  path: "/yilbasi-cekilisi",
  title: "Online yılbaşı çekilişi: ücretsiz, e-postasız, üyeliksiz",
  description:
    "Yılbaşı hediye çekilişini online yap: isimleri yaz, kural ekle, herkese özel bağlantısını gönder. Çark, kime hediye alacağını gösterir. Ücretsiz, üyeliksiz.",
  h1: "Yılbaşı çekilişi",
  h1Sub: "Herkese özel bir bağlantı; e-posta ve üyelik yok",
  homeLabel: "Ana sayfa",
  crumb: "Yılbaşı çekilişi",
  stepsTitle: "Online yılbaşı çekilişi nasıl yapılır?",
  steps: [
    { title: "İsimleri yaz", text: "Her satıra bir isim, en az üç kişi. Sen yazdıkça çark dolar." },
    { title: "Gerekirse kural ekle", text: "Belirli iki kişinin birbirini çekmesini önlemek için <em>Kurallar</em> bölümünü aç: çiftler, aynı evde yaşayanlar, bir yönetici ve ekibi. Ayrıca hiç kimsenin, kendisini çeken kişiyi çekmemesini de sağlayabilirsin." },
    { title: "Çekilişi yap", text: "<em>Çekilişi yap</em> düğmesine bas. Çekiliş tarayıcında yapılır ve sayfa sana kimin kime hediye alacağını göstermez." },
    { title: "Herkese kendi bağlantısını gönder", text: "Her ismin yanında <em>Kopyala</em> düğmesi, cihazına göre de <em>Gönder</em> ya da WhatsApp ve E-posta düğmeleri bulunur. Bağlantıyı açan kişi çarkı çevirir ve yalnızca kendisine çıkan ismi görür." },
  ],
  factsTitle: "Bu yılbaşı çekilişi nasıl çalışır?",
  factsLede: "Çekilişi yap düğmesine bastığında olanlar.",
  facts: [
    { title: "Adil bir karıştırma", text: "İsimleri tarayıcının kriptografik üreteci <code>crypto.getRandomValues()</code> karıştırır. Bütün kurallara uyan ilk karışım kabul edilir; böylece geçerli her çekilişin şansı eşittir. Kimse kendine çıkmaz." },
    { title: "Üyelik yok, e-posta adresi yok", text: "Kimsenin e-posta adresini toplamazsın. Herkes bağlantısını grubun zaten kullandığı yerden alır: WhatsApp, SMS, e-posta ya da iş yerindeki sohbet." },
    { title: "İsim bağlantının içinde yol alır", text: "Bağlantının gösterdiği her şey bağlantının kendisinde, # işaretinden sonra yazılıdır: sahibinin adı, ona çıkan isim, çarkta görünen diğer isimler ve etkinlik bilgileri. Tarayıcılar adresin bu kısmını sunucuya hiç göndermez. Sunucumuz isimleri almaz." },
    { title: "Tarayıcında saklanır", text: "Grup ve çekiliş bu tarayıcının belleğinde kalır: geri gelip bir bağlantıyı yeniden kopyalayabilirsin. <em>Baştan başla</em> ikisini de siler." },
  ],
  seeTitle: "Düzenleyen kişi eşleşmeleri görebilir mi?",
  see: [
    "Yalnızca kendisi isterse. Bağlantı listesinde isimler ve düğmeler görünür, çıkan isimler asla; her bağlantı da maskelenir, yani isim adreste okunmaz. Ama bağlantı kasa değil, anahtardır: açan herkes içindeki ismi görür, düzenleyen kişi de. Çekilişe sen de katılıyorsan bağlantıları açmadan gönder, yalnızca kendininkini aç.",
    "Biri vazgeçti ya da bağlantısını mı kaybetti? <em>Kimin kime hediye alacağını gör</em>, bir uyarıdan sonra bütün çekilişi gösterir.",
  ],
  faqTitle: "Yılbaşı çekilişi hakkında sorular",
  faq: [
    { q: "Yılbaşı çekilişi nedir?", a: "Herkesin bir isim çektiği ve yalnızca o kişiye yılbaşı hediyesi aldığı bir hediyeleşme oyunu: kimin kime çıktığı, hediyeler verilene kadar sır olarak kalır. Türkiye’de Noel’de değil yılbaşında oynanır; yılbaşı kurası ya da gizli Noel Baba da denir, İngilizce adı Secret Santa’dır." },
    { q: "E-posta adresi olmadan online yılbaşı çekilişi nasıl yapılır?", a: "İsimleri yaz ve Çekilişi yap düğmesine bas. Sayfa çekilişi tarayıcında yapar ve sana kişi başına bir özel bağlantı verir. Bağlantıları kendin gönderirsin: WhatsApp, SMS ya da e-postayla. Kimse hesap açmaz, kimseden e-posta adresi istenmez." },
    { q: "Ofiste, sınıfta ya da arkadaş grubunda kullanılabilir mi?", a: "Evet. Ofiste bağlantılar uzaktan çalışanlara da ulaşır. Bağlantısını açamayan biri, kendisine çıkan ismi düzenleyen kişinin cihazında Burada göster ile görebilir. Bütçeyi ve hediyeleşme tarihini etkinlik bilgilerine yazarsan herkes bunları kendisine çıkan isimle birlikte görür." },
    { q: "Düzenleyen kişi, kimin kime çıktığını bilmeden çekilişe katılabilir mi?", a: "Evet. Sen istemedikçe sayfa kimin kime hediye alacağını göstermez. Her bağlantıyı açmadan gönder, yalnızca kendininkini aç: herkes gibi sen de yalnızca sana çıkan ismi görürsün." },
    { q: "Eşlerin ya da kardeşlerin birbirine çıkması engellenebilir mi?", a: "Evet. Kurallar bölümünü aç, iki kişiyi seç ve kuralı ekle. Kural, sen değiştirmedikçe iki yönde de geçerlidir. Kurallar çekilişi imkânsız kılıyorsa, örneğin ikisi çift olan üç kişide, sayfa bunu söyler." },
    { q: "Çekiliş gerçekten rastgele mi?", a: "Evet. İsimleri tarayıcının kriptografik üreteci crypto.getRandomValues() karıştırır ve bütün kurallara uyan ilk karışım kabul edilir: geçerli her çekilişin şansı eşittir. Kurallar neredeyse hiçbir karışımın uymayacağı kadar sıkıysa çekiliş kişi kişi kurulur; yine rastgele." },
    { q: "Biri bağlantısını kaybederse ne olur?", a: "Bu sayfayı çekilişi yaptığın tarayıcıda yeniden aç: Bağlantılar sekmesinde bütün bağlantılar durur, onunkini yeniden kopyalayabilirsin. Yeniden çekiliş yapmadıkça kimsenin bağlantısı değişmez." },
    { q: "Kaç kişi katılabilir?", a: "3 ile 100 arasında. 2 kişiyle saklanacak bir sır kalmaz: herkes adının kimde olduğunu bilir." },
    { q: "Bağlantıların süresi dolar mı? İsimler bir sunucuda saklanır mı?", a: "İkisi de hayır. Bir bağlantı kendi bilgisini taşır ve bu sayfa var oldukça çalışır. İsimler tarayıcında ve gönderdiğin bağlantılarda kalır; sunucumuza gönderilmez." },
  ],
  linksTitle: "Diğer araçlar",
  links: [
    { href: "/tr", title: "Çark çevir", desc: "Her liste için: bir ya da birden fazla kazanan." },
    { href: "/sans-carki", title: "Şans çarkı", desc: "Listeni yapıştır, çark bir isim seçsin." },
  ],
};

// Russian, Ukrainian, Czech, Swedish, Romanian. Each language stays between
// its two markers.

// <santa-lang ru> Russian
// Russian: informal «ты», as in the tool; «…» quotation marks; budgets in
// roubles, with non-breaking spaces in 1 000 and before ₽. In Russia the
// gifts come at New Year (Дед Мороз and Снегурочка bring them): the game is
// «Тайный Санта», the draw «жеребьёвка», the office party «корпоратив».
const ru: SantaPage = {
  lang: "ru",
  locale: "ru_RU",
  hreflang: "ru",
  path: "/tainyi-santa",
  title: "Тайный Санта онлайн: бесплатная жеребьёвка без регистрации",
  description:
    "Тайный Санта онлайн: впиши имена, добавь исключения и отправь каждому личную ссылку. Колесо покажет, кому дарить подарок. Бесплатно, без регистрации.",
  h1: "Тайный Санта: жеребьёвка онлайн",
  h1Sub: "Личная ссылка для каждого — без почты и регистрации",
  homeLabel: "Главная",
  crumb: "Тайный Санта",
  stepsTitle: "Как провести жеребьёвку Тайного Санты",
  steps: [
    { title: "Впиши имена", text: "По одному в строке, минимум три человека. Колесо заполняется, пока ты пишешь." },
    { title: "Добавь правила и пожелания, если нужно", text: "Открой <em>Правила</em>, чтобы двое не вытянули друг друга: пара, соседи по квартире, руководитель и его команда. В разделе <em>Пожелания</em> запиши, что хотел бы получить каждый: тот, кто вытянет это имя, увидит их рядом с ним." },
    { title: "Проведи жеребьёвку", text: "Нажми <em>Провести жеребьёвку</em>. Жеребьёвка проходит в твоём браузере, и страница не показывает тебе, кто кому дарит." },
    { title: "Отправь каждому его ссылку", text: "Рядом с каждым именем есть кнопка <em>Копировать</em> и, в зависимости от устройства, <em>Отправить</em> или <em>WhatsApp</em> и <em>Почта</em>. Человек открывает ссылку, крутит колесо и видит одно-единственное имя — то, что выпало ему. Оно появляется на подарочной бирке вместе с бюджетом, датой и пожеланиями, а кнопка рядом добавит праздник в календарь." },
  ],
  factsTitle: "Как устроен этот Тайный Санта",
  factsLede: "Что происходит, когда ты нажимаешь «Провести жеребьёвку».",
  facts: [
    { title: "Честное перемешивание", text: "Имена перемешиваются с помощью <code>crypto.getRandomValues()</code> — криптографического генератора случайных чисел твоего браузера. Сохраняется первое перемешивание, при котором соблюдены все правила, поэтому у каждого допустимого варианта жеребьёвки одинаковые шансы. Никто не вытягивает собственное имя." },
    { title: "Ни аккаунтов, ни адресов почты", text: "Тебе не нужно ни у кого спрашивать адрес почты. Каждый получает ссылку там, где группа и так общается: в мессенджере, по SMS, по почте или в рабочем чате." },
    { title: "Имя спрятано в ссылке", text: "Всё, что показывает ссылка, записано в ней самой, после знака #: имя её владельца, вытянутое им имя, остальные имена на его колесе и сведения о празднике. Браузеры никогда не отправляют эту часть адреса на сервер. Наш сервер имён не получает." },
    { title: "Хранится в твоём браузере", text: "Группа и жеребьёвка остаются в памяти этого браузера: можно вернуться и снова скопировать ссылку. Кнопка <em>Начать заново</em> всё стирает." },
  ],
  seeTitle: "Может ли организатор узнать, кто кому дарит?",
  see: [
    "Только если сам захочет. В списке ссылок видны имена и кнопки, но никогда — вытянутые имена, а каждая ссылка закодирована: имя в адресе не прочитать. Однако ссылка — это ключ, а не сейф: кто её откроет, тот и увидит имя внутри, даже организатор. Если ты тоже участвуешь, отправляй ссылки, не открывая их, и открой только свою.",
    "Кто-то выбыл или потерял ссылку? Раздел <em>Посмотреть, кто кому дарит</em> покажет всю жеребьёвку — после предупреждения.",
  ],
  faqTitle: "Вопросы о Тайном Санте",
  faq: [
    { q: "Как провести Тайного Санту онлайн без электронной почты?", a: "Впиши имена и нажми «Провести жеребьёвку». Страница проводит жеребьёвку в твоём браузере и выдаёт по личной ссылке на каждого. Каждую ссылку отправляешь ты: в мессенджере, по SMS или по почте. Никто не создаёт аккаунт, и адрес почты ни у кого не спрашивают." },
    { q: "Может ли организатор участвовать и не знать, кто кому дарит?", a: "Да. Страница никогда не показывает тебе, кто кому дарит, пока ты об этом не попросишь. Отправляй ссылки, не открывая их, и открой только свою: как и любой участник, ты увидишь только одно имя — то, что выпало тебе." },
    { q: "Можно ли сделать так, чтобы пары или родственники не вытянули друг друга?", a: "Да. Открой «Правила», выбери двух человек и добавь правило. По умолчанию оно действует в обе стороны. Если правила делают жеребьёвку невозможной (например, из трёх человек двое — пара), страница об этом скажет." },
    { q: "Жеребьёвка действительно случайная?", a: "Да. Имена перемешиваются с помощью crypto.getRandomValues(), криптографического генератора браузера, и сохраняется первое перемешивание, при котором соблюдены все правила: у каждого допустимого варианта жеребьёвки одинаковые шансы. Если правила настолько строгие, что почти ни одно перемешивание не подходит, жеребьёвка строится шаг за шагом, по одному человеку, и тоже случайно." },
    { q: "Что делать, если кто-то потерял ссылку?", a: "Снова открой эту страницу в браузере, где прошла жеребьёвка: во вкладке «Ссылки» по-прежнему лежат все ссылки, и нужную можно скопировать ещё раз. Ссылка человека не меняется, пока ты не проведёшь жеребьёвку заново." },
    { q: "Сколько человек может участвовать?", a: "От 3 до 100. Вдвоём секрета не получится: каждый знал бы, кому выпало его имя." },
    { q: "У ссылок есть срок действия? Имена хранятся на сервере?", a: "Нет и нет. Ссылка содержит всё нужное в себе и работает, пока существует эта страница. Имена остаются в твоём браузере и в ссылках, которые ты отправляешь; на наш сервер они не попадают." },
    { q: "Какой бюджет выбрать для Тайного Санты?", a: "Сумму, которую может позволить себе каждый: среди коллег часто 500–1 000 ₽, в семье или среди близких друзей — чуть больше. Укажи её до жеребьёвки в разделе «О празднике»: она появится на бирке у каждого. К тому же, по данным исследований, подарок подороже не радует сильнее." },
    { q: "Как каждому рассказать, что он хотел бы получить?", a: "Перед жеребьёвкой открой «Пожелания» и впиши пару идей рядом с каждым именем: книга, чай, размер, чего лучше избегать. Пожелания попадают только в ссылку того, кто вытянет это имя, и больше никуда. Собери их в общем чате до жеребьёвки." },
    { q: "Можно ли добавить дату обмена подарками в календарь?", a: "Да. Если организатор указал дату, на бирке у каждого есть кнопка «Добавить в календарь»: это файл .ics, который открывают почти все календари (Календарь Apple, Outlook, Google Календарь на компьютере), с напоминанием за два дня и личной ссылкой, чтобы снова найти своё имя." },
    { q: "Как провести Тайного Санту на расстоянии?", a: "Так же, как вживую: каждый получает ссылку в сообщении и узнаёт имя, не выходя из дома. Для обмена назначь дату, пусть каждый отправит подарок получателю с доставкой на дом, а открывайте подарки вместе по видеосвязи." },
    { q: "Что такое Тайный Санта?", a: "Новогодний обмен подарками: каждый участник вытягивает имя кого-то из группы и дарит ему подарок, не раскрывая, от кого он. Бюджет у всех одинаковый, а в день обмена иногда выясняют, кто чей Тайный Санта." },
    { q: "Как организовать Тайного Санту в офисе?", a: "Предложи идею за несколько недель до праздников, договоритесь о бюджете и дате, а потом проведи жеребьёвку здесь: каждый получит личную ссылку в рабочем чате. В назначенный день подарки кладут под ёлку или вручают лично, с открыткой." },
    { q: "Как узнать, кто был твоим Тайным Сантой?", a: "Некоторые группы так этого и не раскрывают. Другие играют по-бразильски: каждый описывает того, кого вытянул, подсказка за подсказкой, пока группа не угадает. А ещё можно спрятать подсказку в записке." },
    { q: "Что подарить на Тайного Санту мужчине или женщине?", a: "Исходи из увлечений человека, а не из пола: кофе или чай, книги, игры, кулинария, растения, спорт. Идеи по бюджету на этой странице подойдут всем. Если ничего о нём не знаешь, осторожно расспроси кого-нибудь из его близких или прочитай пожелания, записанные до жеребьёвки." },
  ],
  ideasTitle: "Идеи подарков для Тайного Санты по бюджету",
  ideasLede: "Идеи, которые понравятся почти любому, когда ты плохо знаешь человека. Если он записал пожелания, начни с них.",
  ideas: [
    { budget: "До 300 ₽", items: ["Мандарины и шоколадка в красивом мешочке", "Баночка мёда или варенья от местного производителя", "Открытка с рисунком и тёплыми словами от руки", "Домашние имбирные пряники", "Пакетик семян цветов или пряных трав", "Ёлочная игрушка, выбранная специально для человека"] },
    { budget: "До 500 ₽", items: ["Хороший блокнот и ручка, которая приятно пишет", "Чай или кофе свежей обжарки", "Тёплые новогодние носки", "Домашнее печенье или варенье в красивой банке", "Маленький суккулент в горшке", "Колода карт для семейных игр"] },
    { budget: "До 1 000 ₽", items: ["Книга в мягкой обложке, которая придётся по вкусу", "Небольшая настольная игра для компании", "Ароматическая свеча", "Коробка конфет ручной работы", "Кружка и несколько травяных чаёв", "Билет в кино с запиской"] },
    { budget: "До 2 000 ₽", items: ["Мягкий плед", "Термокружка или термос", "Пазл на 1 000 деталей", "Кулинарная книга с красивыми фотографиями", "Набор для выращивания зелени на подоконнике", "Два билета в кино"] },
    { budget: "До 3 000 ₽", items: ["Мастер-класс: гончарство, кулинария, дегустация", "Большая настольная игра", "Небольшая портативная колонка", "Лампа для чтения", "Прочная сумка-шопер из плотной ткани", "Набор вкусностей из его родных мест"] },
  ],
  ideasNote: "При любом бюджете добавь записку от руки: именно её часто и хранят.",
  colleagueTitle: "Что подарить коллеге на Тайного Санту",
  colleagueLede: "Беспроигрышный вариант для офиса: подарок, который можно открыть при всех, а потом пользоваться им на работе или дома.",
  colleague: [
    { budget: "Полезно и надёжно", items: ["Неприхотливое растение, например сансевиерия или суккулент", "Термокружка для затянувшихся совещаний", "Хороший блокнот и ручка, которая приятно пишет", "Набор чая или кофе", "Конфеты или печенье ручной работы", "Подставка для телефона или маленькая настольная лампа"] },
    { budget: "Смешно, но по-доброму", items: ["Кружка с фразой, которая точно про него", "Набор для выживания в понедельник: кофе, печенье, мячик-антистресс", "Самые нелепые новогодние носки", "Кубок «Коллега года» — вручи его торжественно", "Настольная игра для обеденного перерыва", "Ободок с оленьими рогами на день обмена подарками"] },
    { budget: "Лучше не дарить", items: ["Духи и косметику: это слишком личное", "Одежду: угадаешь ли с размером…", "Алкоголь, если не знаешь, пьёт ли человек", "Всё, что намекает на диету, возраст или лысину", "Шутки, смешные только тебе", "Передаренный подарок, который узнают"] },
  ],
  colleagueNote: "Не знаешь, что ему нравится? Осторожно расспроси кого-нибудь из близких коллег или прочитай пожелания, записанные до жеребьёвки.",
  wordsTitle: "Что написать в открытке Тайного Санты",
  wordsLede: "Несколько строк для открытки или бирки на подарке — с подписью «Твой Тайный Санта».",
  words: [
    { title: "Чтобы сохранить тайну", lines: ["Я знаю тебя лучше, чем ты думаешь. Угадай, кто я…", "Этот подарок выбран с любовью и капелькой шпионажа.", "Подпись: тот, кого ты видишь чаще, чем думаешь."] },
    { title: "Для коллеги", lines: ["Спасибо за хорошее настроение весь год. С Новым годом!", "Тому, с кем понедельники становятся чуточку мягче.", "В офисе нет дымохода, так что пришлось на лифте. С наступающим!"] },
    { title: "Для друга или родных", lines: ["Маленький подарок человеку, который занимает большое место в моём сердце.", "Пусть этот Новый год будет как ты: тёплым и немного сумасшедшим.", "Открывай осторожно: внутри очень много тепла."] },
    { title: "Чтобы рассмешить", lines: ["Дед Мороз зашивался и передал твоё дело мне.", "Гарантия: деньги не возвращаются, любовь — на сто процентов.", "Мои олени старались как могли. Не ругай их."] },
  ],
  wordsNote: "Чтобы тебя не узнали по почерку, пиши печатными буквами или распечатай записку. И не шути про деньги, возраст, вес или личную жизнь.",
  themesTitle: "Шесть идей для Тайного Санты, которого запомнят",
  themes: [
    { title: "Книжный обмен", text: "В Исландии вечером 24 декабря дарят друг другу книги и всю ночь читают: это называется <em lang=\"is\">jólabókaflóð</em>, «рождественский книжный потоп». Каждый дарит книгу, которая ему понравилась, с запиской, почему именно она." },
    { title: "Своими руками", text: "Печенье, варенье, вязание, рисунок, плейлист: бюджет почти не важен, подарком становится потраченное время." },
    { title: "Свитер с оленями", text: "Каждый дарит самый нелепый новогодний свитер, какой найдёт, и на обмен подарками все приходят в них. Общее фото обязательно." },
    { title: "Подарок-впечатление", text: "Мастер-класс, два билета в кино, завтрак на двоих: такие подарки сближают сильнее, чем вещи, — это показало исследование 2017 года (см. ниже)." },
    { title: "Маленькие задания, как на Филиппинах", text: "Monito Monita длится несколько недель: каждую неделю — маленький подарок на заданную тему (что-то мягкое, что-то красное, что-то сладкое), а главный подарок — в день, когда все раскрывают, кого вытянули. Отлично подходит для офиса." },
    { title: "Новый год, который согревает", text: "А ещё группа может собрать новогодние коробки для одиноких людей или тех, кто остался без крыши над головой: что-то тёплое, что-то вкусное, чем занять время, средство гигиены и добрую записку, — и отнести их в пункт сбора рядом с домом." },
  ],
  worldTitle: "Та же игра по всему миру",
  worldLede: "Тянуть жребий, кому дарить подарок, — традиция конца года во многих странах, и везде есть своя изюминка. Если у нас есть жеребьёвка на языке этой страны, название ведёт к ней.",
  world: [
    { name: "Wichteln", place: "Германия, Австрия, Швейцария", text: "Жеребьёвка названа в честь эльфов — <em lang=\"de\">Wichtel</em>. Любимый вариант — <em lang=\"de\">Schrottwichteln</em>: каждый дарит самую бесполезную вещь из тех, что есть у него дома.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Швеция, север Германии", text: "Когда-то стучали в дверь, бросали подарок внутрь вместе с коротким стишком и убегали. По-шведски <em lang=\"sv\">julklapp</em> до сих пор значит «рождественский подарок».", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Нидерланды", text: "Праздник Святого Николая здесь отмечают 5 декабря: каждый тянет свой <em lang=\"nl\">lootje</em>, то есть жребий. Подарок прячут в самодельный «сюрприз» и прикладывают к нему стихи в рифму о человеке.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Польша", text: "6 декабря, в День святого Николая, в школах и офисах тянут жребий, кому сделать небольшой подарок.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Франция", text: "Французы тоже говорят Secret Santa, а жеребьёвку часто проводят в первые недели декабря — в офисе или перед семейным ужином.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Испания", text: "Классика предновогодних ужинов с коллегами или друзьями; в некоторых семьях обмениваются подарками в День трёх королей, 6 января.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Бразилия", text: "В день обмена каждый описывает того, кого вытянул, подсказка за подсказкой, пока группа не угадает, о ком речь.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Италия", text: "Итальянский Тайный Санта — среди коллег и друзей. А дети ждут ещё и Бефану, которая приносит сладости 6 января.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Турция", text: "Жребий тянут к Новому году, а не к Рождеству: подарками обмениваются около 31 декабря.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Филиппины", text: "Несколько недель маленьких подарков на заданную тему перед главным днём, когда все наконец раскрывают, кого вытянули.", lang: "fil" },
    { name: "Kris Kindle", place: "Ирландия", text: "Ирландское название Тайного Санты — и в офисе, и в семье. В Великобритании и США говорят просто Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Что говорят исследования о подарках",
  scienceLede: "Четыре научных вывода, которые помогут выбрать удачно и не потратить лишнего.",
  science: [
    { title: "Дарить приятно", text: "В эксперименте, опубликованном в журнале <em>Science</em> в 2008 году, студенты получали 5 или 20 долларов, которые нужно было потратить в тот же день. Те, кто потратил деньги на других, вечером были счастливее тех, кто потратил их на себя, а сумма ничего не меняла (Данн, Акнин и Нортон)." },
    { title: "Подарок, о котором просили, радует больше", text: "Люди больше ценят подарок, о котором сами просили, чем сюрприз, хотя дарители уверены в обратном (Джино и Флинн, 2011). Поэтому в этой жеребьёвке есть место для пожеланий каждого." },
    { title: "Цена значит меньше, чем кажется", text: "Дарители ожидают, что подарок подороже оценят выше; получатели этого не чувствуют (Флинн и Адамс, 2009). Небольшой бюджет, одинаковый для всех, ничего не портит." },
    { title: "Впечатления сближают", text: "Подарок-впечатление (мастер-класс, концерт, ужин) сближает сильнее, чем вещь, даже если его не переживают вместе, потому что вызывает больше эмоций (Чан и Могилнер, 2017)." },
  ],
  linksTitle: "Пригодится на празднике",
  links: [
    { href: "/ru", title: "Колесо фортуны онлайн", desc: "Любой список, один или несколько победителей." },
    { href: "/templates/christmas-gift-wheel", title: "Новогоднее колесо подарков", desc: "Не знаешь, что подарить? Покрути колесо идей. Страница на английском." },
  ],
};
// </santa-lang ru>

// <santa-lang uk> Ukrainian
// Ukrainian: informal «ти», as in the tool; «…» quotation marks; the
// apostrophe ’ (U+2019) inside words; budgets in hryvnias, with non-breaking
// spaces in 1 000 and before грн. Since 2023 Ukraine keeps Christmas on
// 25 December and St Nicholas (Святий Миколай, who brings small gifts to
// children) on 6 December: the page speaks of Різдво and the winter holidays,
// not of Дід Мороз. The game is «Таємний Санта», the draw «жеребкування».
const uk: SantaPage = {
  lang: "uk",
  locale: "uk_UA",
  hreflang: "uk",
  path: "/taiemnyi-santa",
  title: "Таємний Санта онлайн: жеребкування без реєстрації",
  description:
    "Таємний Санта онлайн: впиши імена, додай винятки й надішли кожному особисте посилання. Колесо покаже, кому дарувати подарунок. Безкоштовно, без реєстрації.",
  h1: "Таємний Санта: жеребкування онлайн",
  h1Sub: "Особисте посилання для кожного — без пошти й реєстрації",
  homeLabel: "Головна",
  crumb: "Таємний Санта",
  stepsTitle: "Як провести жеребкування Таємного Санти",
  steps: [
    { title: "Впиши імена", text: "По одному в рядку, щонайменше троє людей. Колесо заповнюється, поки ти пишеш." },
    { title: "Додай правила й побажання, якщо треба", text: "Відкрий <em>Правила</em>, щоб двоє не витягнули одне одного: пара, сусіди по квартирі, керівник і його команда. У розділі <em>Побажання</em> запиши, що хотів би отримати кожен: той, хто витягне це ім’я, побачить їх поруч із ним." },
    { title: "Проведи жеребкування", text: "Натисни <em>Провести жеребкування</em>. Жеребкування відбувається у твоєму браузері, і сторінка не показує тобі, хто кому дарує." },
    { title: "Надішли кожному його посилання", text: "Біля кожного імені є кнопка <em>Копіювати</em> і, залежно від пристрою, <em>Надіслати</em> або <em>WhatsApp</em> і <em>Пошта</em>. Людина відкриває посилання, крутить колесо й бачить одне-єдине ім’я — те, що випало їй. Воно з’являється на подарунковій бірці разом із бюджетом, датою й побажаннями, а кнопка поруч додасть свято до календаря." },
  ],
  factsTitle: "Як працює цей Таємний Санта",
  factsLede: "Що відбувається, коли ти натискаєш «Провести жеребкування».",
  facts: [
    { title: "Чесне перемішування", text: "Імена перемішуються за допомогою <code>crypto.getRandomValues()</code> — криптографічного генератора випадкових чисел твого браузера. Залишається перше перемішування, яке відповідає всім правилам, тож кожен допустимий варіант жеребкування має однакові шанси. Ніхто не витягує власного імені." },
    { title: "Без акаунтів і адрес пошти", text: "Тобі не треба ні в кого питати адресу пошти. Кожен отримує посилання там, де група й так спілкується: у месенджері, через SMS, поштою чи в робочому чаті." },
    { title: "Ім’я сховане в самому посиланні", text: "Усе, що показує посилання, записано в ньому самому, після знака #: ім’я власника, витягнуте ним ім’я, інші імена на його колесі та відомості про свято. Браузери ніколи не надсилають цю частину адреси на сервер. Наш сервер імен не отримує." },
    { title: "Зберігається у твоєму браузері", text: "Група й жеребкування залишаються в пам’яті цього браузера: можна повернутися й знову скопіювати посилання. Кнопка <em>Почати заново</em> все стирає." },
  ],
  seeTitle: "Чи може організатор дізнатися, хто кому дарує?",
  see: [
    "Тільки якщо сам захоче. У списку посилань видно імена й кнопки, але ніколи — витягнуті імена, а кожне посилання закодоване: ім’я в адресі не прочитати. Проте посилання — це ключ, а не сейф: хто його відкриє, той і побачить ім’я всередині, навіть організатор. Якщо ти теж береш участь, надсилай посилання, не відкриваючи їх, і відкрий тільки своє.",
    "Хтось вибув або загубив посилання? Розділ <em>Подивитися, хто кому дарує</em> покаже все жеребкування — після попередження.",
  ],
  faqTitle: "Запитання про Таємного Санту",
  faq: [
    { q: "Як провести Таємного Санту онлайн без електронної пошти?", a: "Впиши імена й натисни «Провести жеребкування». Сторінка проводить жеребкування у твоєму браузері й створює для кожного окреме особисте посилання. Кожне посилання надсилаєш ти: у месенджері, через SMS чи поштою. Ніхто не створює акаунта, і ні в кого не питають адреси пошти." },
    { q: "Чи може організатор брати участь і не знати, хто кому дарує?", a: "Так. Сторінка ніколи не показує тобі, хто кому дарує, доки ти про це не попросиш. Надсилай посилання, не відкриваючи їх, і відкрий тільки своє: як і будь-який учасник, ти побачиш лише одне ім’я — те, що випало тобі." },
    { q: "Чи можна зробити так, щоб пари чи родичі не витягнули одне одного?", a: "Так. Відкрий «Правила», вибери двох людей і додай правило. За замовчуванням воно діє в обидва боки. Якщо правила роблять жеребкування неможливим (наприклад, із трьох людей двоє — пара), сторінка про це скаже." },
    { q: "Чи справді жеребкування випадкове?", a: "Так. Імена перемішуються за допомогою crypto.getRandomValues(), криптографічного генератора браузера, і залишається перше перемішування, яке відповідає всім правилам: кожен допустимий варіант жеребкування має однакові шанси. Якщо правила такі суворі, що майже жодне перемішування не підходить, жеребкування будується крок за кроком, по одній людині, і теж випадково." },
    { q: "Що робити, якщо хтось загубив посилання?", a: "Знову відкрий цю сторінку в браузері, де відбулося жеребкування: на вкладці «Посилання» досі є всі посилання, і потрібне можна скопіювати ще раз. Посилання людини не змінюється, доки ти не проведеш жеребкування заново." },
    { q: "Скільки людей може взяти участь?", a: "Від 3 до 100. Удвох секрету не вийде: кожен знав би, кому випало його ім’я." },
    { q: "Чи мають посилання термін дії? Чи зберігаються імена на сервері?", a: "Ні те, ні інше. Посилання містить усе потрібне в собі й працює, доки існує ця сторінка. Імена залишаються у твоєму браузері та в посиланнях, які ти надсилаєш; на наш сервер вони не потрапляють." },
    { q: "Який бюджет обрати для Таємного Санти?", a: "Суму, яку може дозволити собі кожен: серед колег часто 200–500 грн, у родині чи серед близьких друзів — трохи більше. Укажи її до жеребкування в розділі «Про свято»: вона з’явиться на бірці в кожного. До того ж, за даними досліджень, дорожчий подарунок не тішить більше." },
    { q: "Як кожному сказати, що він хотів би отримати?", a: "Перед жеребкуванням відкрий «Побажання» і впиши кілька ідей біля кожного імені: книжка, чай, розмір, чого краще уникати. Побажання потрапляють тільки в посилання того, хто витягне це ім’я, і більше нікуди. Збери їх у спільному чаті до жеребкування." },
    { q: "Чи можна додати дату обміну подарунками до календаря?", a: "Так. Якщо організатор указав дату, на бірці в кожного є кнопка «Додати до календаря»: це файл .ics, який відкривають майже всі календарі (Календар Apple, Outlook, Google Календар на комп’ютері), з нагадуванням за два дні й особистим посиланням, щоб знову знайти своє ім’я." },
    { q: "Як провести Таємного Санту на відстані?", a: "Так само, як наживо: кожен отримує посилання в повідомленні й дізнається ім’я, не виходячи з дому. Для обміну признач дату, хай кожен надішле подарунок отримувачу з доставкою додому, а відкривайте подарунки разом на відеодзвінку." },
    { q: "Що таке Таємний Санта?", a: "Обмін подарунками на зимові свята: кожен учасник витягує ім’я когось із групи й дарує йому подарунок, не розкриваючи, від кого він. Бюджет у всіх однаковий, а в день обміну іноді з’ясовують, хто чий Таємний Санта." },
    { q: "Як організувати Таємного Санту в офісі?", a: "Запропонуй ідею за кілька тижнів до свят, домовтеся про бюджет і дату, а потім проведи жеребкування тут: кожен отримає особисте посилання в робочому чаті. У призначений день подарунки кладуть під ялинку або вручають особисто, з листівкою." },
    { q: "Як дізнатися, хто був твоїм Таємним Сантою?", a: "Деякі групи так цього й не розкривають. Інші грають по-бразильськи: кожен описує того, кого витягнув, підказка за підказкою, доки група не вгадає. А ще можна сховати підказку в записці." },
    { q: "Що подарувати на Таємного Санту чоловікові чи жінці?", a: "Зважай на вподобання людини, а не на стать: кава чи чай, книжки, ігри, кулінарія, рослини, спорт. Ідеї за бюджетом на цій сторінці підійдуть усім. Якщо нічого про неї не знаєш, обережно розпитай когось із її близьких або прочитай побажання, записані до жеребкування." },
  ],
  ideasTitle: "Ідеї подарунків для Таємного Санти за бюджетом",
  ideasLede: "Ідеї, які сподобаються майже всім, коли ти мало знаєш людину. Якщо вона записала побажання, почни з них.",
  ideas: [
    { budget: "До 200 грн", items: ["Різдвяні цукерки в гарному мішечку", "Баночка меду чи варення від місцевого виробника", "Листівка з малюнком і теплими словами від руки", "Домашні імбирні пряники", "Пакетик насіння квітів або пряних трав", "Ялинкова іграшка, дібрана саме для цієї людини"] },
    { budget: "До 400 грн", items: ["Гарний блокнот і ручка, що приємно пише", "Чай або кава свіжого обсмаження", "Теплі різдвяні шкарпетки", "Домашнє печиво чи варення в гарній банці", "Маленький сукулент у горщику", "Колода карт для сімейних ігор"] },
    { budget: "До 700 грн", items: ["Книжка в м’якій обкладинці, яка припаде до смаку", "Невелика настільна гра для компанії", "Ароматична свічка", "Коробка цукерок ручної роботи", "Горнятко й кілька трав’яних чаїв", "Квиток у кіно із запискою"] },
    { budget: "До 1 000 грн", items: ["М’який плед", "Термокухоль або термос", "Пазл на 1 000 елементів", "Кулінарна книжка з гарними фотографіями", "Набір для вирощування зелені на підвіконні", "Два квитки в кіно"] },
    { budget: "До 1 500 грн", items: ["Майстер-клас: гончарство, кулінарія, дегустація", "Велика настільна гра", "Невелика портативна колонка", "Лампа для читання", "Міцна торба з цупкої тканини", "Набір смаколиків із рідного краю людини"] },
  ],
  ideasNote: "За будь-якого бюджету додай записку від руки: саме її часто й зберігають.",
  colleagueTitle: "Що подарувати колезі на Таємного Санту",
  colleagueLede: "Безпрограшний варіант для офісу: подарунок, який можна відкрити при всіх, а потім користуватися ним на роботі чи вдома.",
  colleague: [
    { budget: "Корисне й надійне", items: ["Невибаглива рослина, наприклад сансевієрія чи сукулент", "Термокухоль для нарад, що затягнулися", "Гарний блокнот і ручка, що приємно пише", "Набір чаю чи кави", "Цукерки чи печиво ручної роботи", "Підставка для телефона або маленька настільна лампа"] },
    { budget: "Смішне, але по-доброму", items: ["Горнятко з фразою, яка точно про нього", "Набір для виживання в понеділок: кава, печиво, м’ячик-антистрес", "Найбезглуздіші різдвяні шкарпетки", "Кубок «Колега року» — вручи його урочисто", "Настільна гра для обідньої перерви", "Обідок з оленячими рогами на день обміну подарунками"] },
    { budget: "Краще не дарувати", items: ["Парфуми й косметику: це надто особисте", "Одяг: чи вгадаєш із розміром…", "Алкоголь, якщо не знаєш, чи людина п’є", "Усе, що натякає на дієту, вік чи лисину", "Жарти, смішні тільки тобі", "Передарований подарунок, який упізнають"] },
  ],
  colleagueNote: "Не знаєш, що подобається колезі? Обережно розпитай когось із близьких колег або прочитай побажання, записані до жеребкування.",
  wordsTitle: "Що написати в листівці Таємного Санти",
  wordsLede: "Кілька рядків для листівки чи бірки на подарунку — з підписом «Твій Таємний Санта».",
  words: [
    { title: "Щоб зберегти таємницю", lines: ["Я знаю тебе краще, ніж ти думаєш. Угадай, хто я…", "Цей подарунок обрано з любов’ю й дрібкою шпигунства.", "Підпис: той, кого ти бачиш частіше, ніж думаєш."] },
    { title: "Для колеги", lines: ["Дякую за гарний настрій увесь рік. Веселого Різдва!", "Тому, з ким понеділки стають трохи м’якшими.", "В офісі немає комина, тож довелося ліфтом. Зі святами!"] },
    { title: "Для друга чи рідних", lines: ["Маленький подарунок людині, яка займає велике місце в моєму серці.", "Хай це Різдво буде схоже на тебе: тепле й трохи божевільне.", "Відкривай обережно: всередині дуже багато тепла."] },
    { title: "Щоб розсмішити", lines: ["Святий Миколай не встигав і передав твою справу мені.", "Гарантія: гроші не повертаємо, любові — сто відсотків.", "Мої олені старалися як могли. Не свари їх."] },
  ],
  wordsNote: "Щоб тебе не впізнали за почерком, пиши друкованими літерами або роздрукуй записку. І не жартуй про гроші, вік, вагу чи особисте життя.",
  themesTitle: "Шість ідей для Таємного Санти, якого запам’ятають",
  themes: [
    { title: "Книжковий обмін", text: "В Ісландії ввечері 24 грудня дарують одне одному книжки й цілу ніч читають: це називається <em lang=\"is\">jólabókaflóð</em>, «різдвяна книжкова повінь». Кожен дарує книжку, яка йому сподобалася, із запискою, чому саме її." },
    { title: "Своїми руками", text: "Печиво, варення, в’язання, малюнок, плейлист: бюджет майже не важить, подарунком стає витрачений час." },
    { title: "Светр з оленями", text: "Кожен дарує найбезглуздіший різдвяний светр, який знайде, і на обмін подарунками всі приходять у них. Спільне фото обов’язкове." },
    { title: "Подарунок-враження", text: "Майстер-клас, два квитки в кіно, сніданок на двох: такі подарунки зближують більше, ніж речі, — це показало дослідження 2017 року (див. нижче)." },
    { title: "Маленькі завдання, як на Філіппінах", text: "Monito Monita триває кілька тижнів: щотижня — маленький подарунок на задану тему (щось м’яке, щось червоне, щось солодке), а головний подарунок — у день, коли всі розкривають, кого витягнули. Чудово підходить для офісу." },
    { title: "Різдво, яке гріє", text: "А ще група може зібрати різдвяні коробки для самотніх людей або тих, хто залишився без даху над головою: щось тепле, щось смачне, чим зайняти час, засіб гігієни й добру записку, — і віднести їх до пункту збору поблизу." },
  ],
  worldTitle: "Та сама гра в усьому світі",
  worldLede: "Тягнути жереб, кому дарувати подарунок, — традиція кінця року в багатьох країнах, і скрізь є своя родзинка. Якщо в нас є жеребкування мовою цієї країни, назва веде до нього.",
  world: [
    { name: "Wichteln", place: "Німеччина, Австрія, Швейцарія", text: "Жеребкування назване на честь ельфів — <em lang=\"de\">Wichtel</em>. Улюблений варіант — <em lang=\"de\">Schrottwichteln</em>: кожен дарує найнепотрібнішу річ із тих, що має вдома.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Швеція, північ Німеччини", text: "Колись стукали в двері, кидали подарунок досередини разом із коротким віршиком і втікали. Шведською <em lang=\"sv\">julklapp</em> досі означає «різдвяний подарунок».", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Нідерланди", text: "Свято Святого Миколая тут відзначають 5 грудня: кожен тягне свій <em lang=\"nl\">lootje</em>, тобто жеребок. Подарунок ховають у саморобний «сюрприз» і додають до нього вірш у риму про людину.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Польща", text: "6 грудня, у День святого Миколая, у школах і офісах тягнуть жереб, кому зробити невеликий подарунок.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Франція", text: "Французи теж кажуть Secret Santa, а жеребкування часто проводять у перші тижні грудня — в офісі чи перед сімейною вечерею.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Іспанія", text: "Класика святкових застіль наприкінці року з колегами чи друзями; деякі родини обмінюються подарунками в День трьох королів, 6 січня.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Бразилія", text: "У день обміну кожен описує того, кого витягнув, підказка за підказкою, доки група не вгадає, про кого мова.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Італія", text: "Італійський Таємний Санта — серед колег і друзів. А діти чекають ще й на Бефану, яка приносить солодощі 6 січня.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Туреччина", text: "Жереб тягнуть до Нового року, а не до Різдва: подарунками обмінюються близько 31 грудня.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Філіппіни", text: "Кілька тижнів маленьких подарунків на задану тему перед головним днем, коли всі нарешті розкривають, кого витягнули.", lang: "fil" },
    { name: "Kris Kindle", place: "Ірландія", text: "Ірландська назва Таємного Санти — і в офісі, і в родині. У Великій Британії та США кажуть просто Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Що кажуть дослідження про подарунки",
  scienceLede: "Чотири наукові висновки, які допоможуть добре вибрати й не витратити зайвого.",
  science: [
    { title: "Дарувати приємно", text: "В експерименті, опублікованому в журналі <em>Science</em> 2008 року, студенти отримували 5 або 20 доларів, які треба було витратити того ж дня. Ті, хто витратив гроші на інших, увечері були щасливішими за тих, хто витратив їх на себе, а сума нічого не змінювала (Данн, Акнін і Нортон)." },
    { title: "Подарунок, про який просили, тішить більше", text: "Люди більше цінують подарунок, про який самі просили, ніж сюрприз, хоча ті, хто дарує, переконані в протилежному (Джино й Флінн, 2011). Тому в цьому жеребкуванні є місце для побажань кожного." },
    { title: "Ціна важить менше, ніж здається", text: "Ті, хто дарує, чекають, що дорожчий подарунок оцінять вище; ті, хто отримує, цього не відчувають (Флінн і Адамс, 2009). Невеликий бюджет, однаковий для всіх, нічого не псує." },
    { title: "Враження зближують", text: "Подарунок-враження (майстер-клас, концерт, вечеря) зближує більше, ніж річ, навіть якщо його не переживають разом, бо викликає більше емоцій (Чан і Могілнер, 2017)." },
  ],
  linksTitle: "Знадобиться на святі",
  links: [
    { href: "/uk", title: "Колесо фортуни онлайн", desc: "Будь-який список, один чи кілька переможців." },
    { href: "/templates/christmas-gift-wheel", title: "Різдвяне колесо подарунків", desc: "Не знаєш, що подарувати? Покрути колесо ідей. Сторінка англійською." },
  ],
};
// </santa-lang uk>

// <santa-lang cs> Czech
const cs: SantaPage = { ...en, lang: "cs", locale: "cs_CZ", hreflang: "cs", path: "/tajny-santa" };
// </santa-lang cs>

// <santa-lang sv> Swedish
const sv: SantaPage = { ...en, lang: "sv", locale: "sv_SE", hreflang: "sv", path: "/hemlig-tomte" };
// </santa-lang sv>

// <santa-lang ro> Romanian
const ro: SantaPage = { ...en, lang: "ro", locale: "ro_RO", hreflang: "ro", path: "/mos-craciun-secret" };
// </santa-lang ro>

export const SANTA_PAGES: Record<SantaLang, SantaPage> = { en, fr, es, pt, de, it, nl, pl, tr, ru, uk, cs, sv, ro };

const BASE = "https://realwheelpicker.com";

/** The same list on every page of the cluster: each one names all the others and itself. */
export const SANTA_HREFLANG = [
  ...Object.values(SANTA_PAGES).map((p) => ({ hreflang: p.hreflang, href: `${BASE}${p.path}` })),
  { hreflang: "x-default", href: `${BASE}${en.path}` },
];
