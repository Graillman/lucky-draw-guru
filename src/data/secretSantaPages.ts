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
    { name: "Julklapp", place: "Sweden, northern Germany", text: "People used to knock on a door, throw the gift inside with a little rhyme and run away. In Swedish, <em lang=\"sv\">julklapp</em> still means a Christmas present.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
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
    { name: "Julklapp", place: "Suède, nord de l’Allemagne", text: "Autrefois, on frappait à la porte, on lançait le cadeau à l’intérieur avec un petit poème, puis on s’enfuyait. En suédois, <em lang=\"sv\">julklapp</em> veut encore dire « cadeau de Noël ».", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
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
  title: "Amigo invisible online: sorteo gratis sin correo ni registro",
  description:
    "Sorteo del amigo invisible (amigo secreto): escribe los nombres, añade exclusiones y envía a cada persona su enlace privado. Gratis, sin correo ni registro.",
  h1: "Sorteo del amigo invisible",
  h1Sub: "Un enlace privado por persona, sin correo ni registro",
  homeLabel: "Inicio",
  crumb: "Amigo invisible",
  stepsTitle: "Cómo hacer el sorteo del amigo invisible",
  steps: [
    { title: "Escribe los nombres", text: "Uno por línea, tres personas como mínimo. La ruleta se llena mientras escribes." },
    { title: "Añade reglas y deseos, si hace falta", text: "Abre <em>Reglas</em> para evitar que dos personas se toquen: una pareja, compañeros de piso, un jefe y su equipo. En <em>Deseos de cada uno</em>, anota lo que le gustaría recibir a cada persona: quien la saque lo verá junto a su nombre." },
    { title: "Haz el sorteo", text: "Pulsa <em>Hacer el sorteo</em>. El sorteo se hace en tu navegador, y la página no te muestra quién regala a quién." },
    { title: "Envía a cada uno su enlace", text: "Junto a cada nombre están el botón <em>Copiar</em> y, según tu dispositivo, <em>Enviar</em> o WhatsApp y Correo. La persona abre el enlace, gira la ruleta y descubre el único nombre que le ha tocado, en una etiqueta de regalo que recuerda el presupuesto, la fecha y los deseos, con un botón para añadir el intercambio a su calendario." },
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
    { q: "¿Qué presupuesto poner para el amigo invisible?", a: "Una cantidad que todos puedan permitirse: a menudo de 10 a 20 € entre compañeros de trabajo, algo más en familia o entre amigos íntimos. Fíjala antes del sorteo en Datos del evento: aparece en la etiqueta de cada uno. Además, según los estudios sobre el tema, un regalo más caro no hace más ilusión." },
    { q: "¿Cómo puede cada uno decir lo que le gustaría recibir?", a: "Antes del sorteo, abre Deseos de cada uno y anota algunas ideas junto a cada nombre: un libro, té, una talla, cosas que es mejor evitar. Esos deseos viajan en el enlace de quien saque ese nombre, y en ningún otro sitio. Pídeselos al grupo en el chat antes de hacer el sorteo." },
    { q: "¿Puedo añadir la fecha del intercambio a mi calendario?", a: "Sí. Si el organizador ha puesto una fecha, la etiqueta de cada uno muestra el botón Añadir a mi calendario: un archivo .ics que abren la mayoría de los calendarios (Calendario de Apple, Outlook, Google Calendar en el ordenador), con un recordatorio dos días antes y el enlace privado para volver a ver el nombre que te ha tocado." },
    { q: "¿Cómo se hace un amigo invisible a distancia?", a: "Igual que en persona: cada uno recibe su enlace por mensaje y descubre desde casa el nombre que le ha tocado. Para el intercambio, basta con fijar una fecha, enviar cada regalo directamente a casa de quien lo recibe y abrirlos todos juntos por videollamada." },
    { q: "¿Qué es el amigo invisible?", a: "Un intercambio de regalos de fin de año: cada participante saca el nombre de una persona del grupo y le hace un regalo sin desvelar de quién viene. El presupuesto es el mismo para todos, y a veces cada uno descubre quién era su amigo invisible el día del intercambio." },
    { q: "¿Cómo se organiza un amigo invisible en el trabajo?", a: "Basta con proponerlo unas semanas antes de las fiestas, acordar entre todos un presupuesto y una fecha y hacer el sorteo aquí: cada uno recibe su enlace privado por el chat del equipo. El día señalado, los regalos se dejan bajo el árbol o se entregan en mano, con una nota." },
    { q: "¿Cómo se desvela quién era el amigo invisible de cada uno?", a: "Algunos grupos no lo desvelan nunca. Otros lo hacen a la brasileña: cada uno describe a la persona que le ha tocado, pista tras pista, hasta que el grupo la adivina. También puedes esconder una pista en tu nota." },
    { q: "¿Qué regalo de amigo invisible para un hombre o para una mujer?", a: "Parte de sus gustos más que de su género: café o té, lectura, juegos, cocina, plantas, deporte. Las ideas por presupuesto de esta página sirven para todo el mundo. Si no sabes nada, pregunta con discreción a alguien cercano o mira los deseos anotados antes del sorteo." },
  ],
  ideasTitle: "Ideas de regalo para el amigo invisible según el presupuesto",
  ideasLede: "Ideas que gustan a casi todo el mundo, para cuando apenas conoces a la persona. Si ha anotado sus deseos, eso va primero.",
  ideas: [
    { budget: "Hasta 5 €", items: ["Bombones navideños en una bolsita bonita", "Un tarrito de miel o de mermelada de la zona", "Una postal ilustrada con unas líneas escritas de verdad", "Polvorones o mantecados de una pastelería del barrio", "Un sobre de semillas de flores o de hierbas aromáticas", "Un adorno para el árbol elegido pensando en esa persona"] },
    { budget: "Hasta 10 €", items: ["Una libreta bonita y un boli que escriba bien", "Un café de un tostadero de la zona o un buen té", "Unos calcetines navideños bien calentitos", "Galletas o mermelada caseras, en un tarro bonito", "Una suculenta pequeña en su maceta", "Una baraja de cartas para las partidas en familia"] },
    { budget: "Hasta 20 €", items: ["Un libro de bolsillo elegido según sus gustos", "Un juego de mesa pequeño para reírse en grupo", "Una vela aromática", "Bombones o turrón de un obrador artesano", "Una taza con una selección de infusiones", "Una entrada de cine, con una nota"] },
    { budget: "Hasta 30 €", items: ["Una manta suave para el sofá", "Una botella térmica o una taza de viaje", "Un puzle de 1000 piezas", "Un libro de cocina ilustrado", "Un kit para cultivar hierbas aromáticas en la ventana", "Dos entradas de cine"] },
    { budget: "Hasta 50 €", items: ["Un taller para probar algo nuevo: cerámica, cocina, cata", "Un juego de mesa de los grandes", "Un altavoz portátil pequeño", "Una lámpara de lectura", "Una bolsa de tela resistente", "Una caja de productos típicos de su tierra"] },
  ],
  ideasNote: "Sea cual sea el presupuesto, añade una nota escrita a mano: muchas veces es lo que se guarda.",
  colleagueTitle: "Amigo invisible en el trabajo: ideas para compañeros",
  colleagueLede: "Lo más seguro en la oficina: un regalo que se pueda abrir delante de todos y usar tanto en el trabajo como en casa.",
  colleague: [
    { budget: "Útiles y seguros", items: ["Una planta fácil de cuidar, como un potus o una suculenta", "Una taza térmica para las reuniones que se alargan", "Una libreta bonita y un boli que escriba bien", "Un surtido de tés o de cafés", "Bombones o galletas artesanas", "Un soporte para el móvil o una lamparita de escritorio"] },
    { budget: "Divertidos pero amables", items: ["Una taza con una frase que le pegue", "Un kit de supervivencia para el lunes: café, galletas y una pelota antiestrés", "Unos calcetines navideños de lo más horteras", "Un trofeo al «compañero del año» para entregárselo en persona", "Un juego de cartas para la pausa de la comida", "Una diadema de reno para el día del intercambio"] },
    { budget: "Mejor evitar", items: ["Perfumes y cosmética: demasiado personales", "Ropa, de su talla… o no", "Alcohol, si no sabes si bebe", "Cualquier cosa sobre dietas, edad o calvicie", "Bromas que solo te hacen gracia a ti", "Un regalo reciclado que todo el mundo reconozca"] },
  ],
  colleagueNote: "¿No conoces sus gustos? Pregunta con discreción a algún compañero cercano o mira los deseos anotados antes del sorteo.",
  wordsTitle: "Frases para el amigo invisible: qué escribir en la tarjeta",
  wordsLede: "Unas líneas para la tarjeta o la etiqueta del regalo, firmadas «Tu amigo invisible».",
  words: [
    { title: "Para mantener el misterio", lines: ["Te conozco mejor de lo que crees. ¿Adivinas quién soy?", "Lo he elegido con cariño y después de investigar un poquito.", "Pista: nos cruzamos más a menudo de lo que piensas."] },
    { title: "Para alguien del trabajo", lines: ["Gracias por tu buen humor todo el año. ¡Feliz Navidad!", "Para quien hace que los lunes pesen un poco menos.", "En la oficina no hay chimenea, así que he subido en ascensor. ¡Felices fiestas!"] },
    { title: "Para amigos o familia", lines: ["Un pequeño detalle para alguien que ocupa un sitio enorme en mi corazón.", "Que esta Navidad se parezca a ti: cálida y un poco loca.", "Ábrelo con cuidado: dentro va mucho cariño."] },
    { title: "Para sacar una sonrisa", lines: ["Papá Noel iba desbordado y me pasó tu expediente.", "No incluye tique regalo, pero sí cariño garantizado.", "Los renos hicieron lo que pudieron. No se lo tengas en cuenta."] },
  ],
  wordsNote: "Para no delatarte, escribe en mayúsculas o imprime la nota. Y evita las bromas sobre dinero, edad, peso o vida sentimental.",
  themesTitle: "Seis ideas para un amigo invisible que nadie olvide",
  themes: [
    { title: "El amigo invisible de los libros", text: "En Islandia, en Nochebuena, el 24 de diciembre, la gente se regala libros y pasa la noche leyendo: es el <em lang=\"is\">jólabókaflóð</em>, la «inundación de libros de Navidad». Cada uno regala un libro que le haya gustado, con una nota que explique por qué." },
    { title: "Hecho en casa", text: "Galletas, mermelada, algo de punto, un dibujo, una playlist: el presupuesto casi deja de importar, lo que hace el regalo es el tiempo dedicado." },
    { title: "El jersey feo", text: "Cada uno regala el jersey navideño más hortera que encuentre, y todo el grupo se lo pone para el intercambio. La foto de grupo vale la pena." },
    { title: "Regalar una experiencia", text: "Un taller, dos entradas de cine, un desayuno para compartir: los regalos que se viven unen más que los objetos, según un estudio de 2017 (ver más abajo)." },
    { title: "Pequeños retos, como en Filipinas", text: "El Monito Monita dura varias semanas: cada semana, un pequeño regalo sobre un tema (algo suave, algo rojo, algo dulce), y luego el regalo de verdad, el día en que cada uno revela a quién le había tocado. Ideal en la oficina." },
    { title: "Una Navidad solidaria", text: "El grupo también puede preparar cajas solidarias de Navidad para personas solas o sin hogar: algo calentito, algo rico, un pasatiempo, un producto de higiene y una nota cariñosa, para llevar a un punto de recogida cerca de casa." },
  ],
  worldTitle: "El mismo juego en todo el mundo",
  worldLede: "Sortear a quién hacerle un regalo es una tradición de fin de año en muchos países, y cada uno le pone su toque. Cuando tenemos el sorteo en su idioma, el nombre te lleva hasta él.",
  world: [
    { name: "Wichteln", place: "Alemania, Austria, Suiza", text: "El sorteo debe su nombre a los duendes, los <em lang=\"de\">Wichtel</em>. Una variante muy querida es el <em lang=\"de\">Schrottwichteln</em>: cada uno regala lo más inútil que tenga en casa.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Suecia, norte de Alemania", text: "Antiguamente se llamaba a una puerta, se lanzaba dentro el regalo con un pequeño poema y se salía corriendo. En sueco, <em lang=\"sv\">julklapp</em> sigue significando «regalo de Navidad».", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Países Bajos", text: "Por San Nicolás, el 5 de diciembre, cada uno saca un <em lang=\"nl\">lootje</em>. El regalo llega escondido en una «sorpresa» hecha a mano, con un poema rimado sobre la persona.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polonia", text: "El 6 de diciembre, día de San Nicolás, en colegios y oficinas se sortea a quién hacerle un pequeño regalo.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Francia", text: "Los franceses también dicen Secret Santa, y el sorteo suele hacerse en las primeras semanas de diciembre, en la oficina o para la cena familiar.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo secreto", place: "Brasil", text: "El día del intercambio, cada uno describe a la persona que le ha tocado, pista tras pista, hasta que el grupo adivina quién es.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italia", text: "El amigo invisible a la italiana, entre compañeros y amigos. Los niños esperan además a la Befana, que trae dulces el 6 de enero.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turquía", text: "El sorteo es para Año Nuevo y no para Navidad: los regalos se intercambian hacia el 31 de diciembre.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipinas", text: "Semanas de pequeños regalos temáticos antes del gran día, cuando por fin cada uno revela a quién le había tocado.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlanda", text: "El nombre irlandés del Secret Santa, en la oficina y en familia. En el Reino Unido y en Estados Unidos se dice simplemente Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Lo que dicen los estudios sobre los regalos",
  scienceLede: "Cuatro conclusiones que ayudan a acertar sin gastar de más.",
  science: [
    { title: "Regalar hace feliz", text: "En un experimento publicado en <em>Science</em> en 2008, unos estudiantes recibieron 5 o 20 dólares para gastar ese mismo día. Quienes los gastaron en otra persona estaban más contentos por la noche que quienes los gastaron en sí mismos, y la cantidad no cambió nada (Dunn, Aknin y Norton)." },
    { title: "El regalo pedido gusta más", text: "Valoramos más un regalo que hemos pedido que una sorpresa, aunque quien regala cree lo contrario (Gino y Flynn, 2011). Por eso este sorteo deja sitio a los deseos de cada uno." },
    { title: "El precio importa menos de lo que crees", text: "Quien regala espera que un regalo más caro se valore más; quien lo recibe no lo vive así (Flynn y Adams, 2009). Un presupuesto pequeño, el mismo para todos, no estropea nada." },
    { title: "Los momentos unen", text: "Regalar una experiencia (un taller, un concierto, una comida) une más que regalar un objeto, incluso cuando no se comparte, porque despierta más emociones (Chan y Mogilner, 2017)." },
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
  title: "Amigo secreto online: sorteio grátis sem e-mail nem cadastro",
  description:
    "Sorteio de amigo secreto (amigo oculto): escreva os nomes, adicione restrições e envie a cada pessoa o link privado dela. Grátis, sem e-mail nem cadastro.",
  h1: "Sorteio de amigo secreto",
  h1Sub: "Um link privado por pessoa, sem e-mail nem cadastro",
  homeLabel: "Início",
  crumb: "Amigo secreto",
  stepsTitle: "Como fazer o sorteio do amigo secreto",
  steps: [
    { title: "Escreva os nomes", text: "Um por linha, no mínimo três pessoas. A roleta se preenche enquanto você escreve." },
    { title: "Adicione regras e desejos, se precisar", text: "Abra <em>Regras</em> para impedir que duas pessoas se tirem: um casal, quem mora junto, um chefe e sua equipe. Em <em>Desejos de cada um</em>, anote o que cada pessoa gostaria de ganhar: quem a tirar vai ver isso junto com o nome." },
    { title: "Faça o sorteio", text: "Toque em <em>Fazer o sorteio</em>. O sorteio é feito no seu navegador, e a página não mostra quem tirou quem." },
    { title: "Envie a cada um o seu link", text: "Ao lado de cada nome ficam o botão <em>Copiar</em> e, conforme o seu aparelho, <em>Enviar</em> ou WhatsApp e E-mail. A pessoa abre o link, gira a roleta e descobre o único nome que ela tirou, numa etiqueta de presente que lembra o valor, a data e os desejos, com um botão para colocar a troca na agenda." },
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
    { q: "Qual valor definir para o amigo secreto?", a: "Um valor que caiba no bolso de todo mundo: muitas vezes de R$ 30 a R$ 50 entre colegas de trabalho, um pouco mais em família ou entre amigos próximos. Defina o valor antes do sorteio em Detalhes do evento: ele aparece na etiqueta de cada um. Aliás, segundo as pesquisas sobre o assunto, um presente mais caro não agrada mais." },
    { q: "Como cada um pode dizer o que gostaria de ganhar?", a: "Antes do sorteio, abra Desejos de cada um e anote algumas ideias ao lado de cada nome: um livro, chá, um tamanho, o que evitar. Esses desejos viajam no link de quem tirar aquele nome, e em nenhum outro lugar. Peça as ideias no grupo de vocês antes de sortear." },
    { q: "Dá para colocar a data da troca na agenda?", a: "Sim. Se o organizador definiu uma data, a etiqueta de cada um mostra o botão Adicionar à minha agenda: um arquivo .ics que a maioria das agendas abre (Calendário da Apple, Outlook, Google Agenda no computador), com um lembrete dois dias antes e o link privado para rever o nome que você tirou." },
    { q: "Como fazer amigo secreto a distância?", a: "Do mesmo jeito que pessoalmente: cada um recebe o link por mensagem e descobre em casa quem tirou. Para a troca, basta marcar uma data, mandar entregar cada presente na casa de quem vai ganhar e abrir todos juntos numa chamada de vídeo." },
    { q: "O que é amigo secreto?", a: "Uma troca de presentes de fim de ano: cada participante tira o nome de alguém do grupo e presenteia essa pessoa em segredo. O valor é o mesmo para todos, e muitas vezes cada um descobre quem era o seu amigo secreto no dia da troca." },
    { q: "Como organizar o amigo secreto da firma?", a: "Basta propor algumas semanas antes das festas, combinar um valor e uma data e fazer o sorteio aqui: cada um recebe o link privado pelo grupo da equipe. No dia, os presentes ficam embaixo da árvore ou são entregues em mãos, com um recado." },
    { q: "Como revelar quem era o amigo secreto?", a: "Alguns grupos nunca revelam. Outros seguem a tradição: cada um descreve quem tirou, dica após dica, até o grupo adivinhar. Também dá para esconder uma dica no seu recado." },
    { q: "Qual presente de amigo secreto para homem ou para mulher?", a: "Parta dos gostos da pessoa, e não do gênero: café ou chá, leitura, jogos, cozinha, plantas, esporte. As ideias por valor desta página servem para todo mundo. Se você não sabe nada, pergunte discretamente a alguém próximo ou leia os desejos anotados antes do sorteio." },
  ],
  ideasTitle: "Ideias de presente para amigo secreto por valor",
  ideasLede: "Ideias que agradam quase todo mundo, para quando você mal conhece a pessoa. Se ela anotou desejos, eles vêm primeiro.",
  ideas: [
    { budget: "Até R$ 20", items: ["Bombons de Natal num saquinho bonito", "Um potinho de mel ou de geleia de produtor local", "Um cartão ilustrado com um recado de verdade", "Um minipanetone ou biscoitos de Natal caseiros", "Um pacotinho de sementes de flores ou de temperos", "Um enfeite de árvore com a cara da pessoa"] },
    { budget: "Até R$ 30", items: ["Um caderno bonito e uma caneta que escreve bem", "Um café de uma torrefação local ou um chá gostoso", "Meias de Natal divertidas", "Biscoitos ou geleia caseiros num pote bonito", "Uma suculenta pequena num vasinho", "Um baralho para jogar em família"] },
    { budget: "Até R$ 50", items: ["Um livro de bolso escolhido de acordo com o gosto da pessoa", "Um jogo de cartas para animar a turma", "Uma vela aromática", "Uma caixa de bombons artesanais", "Uma caneca com uma seleção de chás", "Um ingresso de cinema, com um recadinho"] },
    { budget: "Até R$ 100", items: ["Uma manta macia para o sofá", "Uma garrafa térmica ou um copo térmico", "Um quebra-cabeça de 1.000 peças", "Um livro de receitas ilustrado", "Um kit para cultivar temperos na janela", "Dois ingressos de cinema"] },
    { budget: "Até R$ 150", items: ["Uma oficina para experimentar: cerâmica, culinária, degustação", "Um jogo de tabuleiro dos grandes", "Uma caixinha de som portátil", "Uma luminária de leitura", "Uma ecobag de lona resistente", "Uma cesta com produtos típicos da terra natal da pessoa"] },
  ],
  ideasNote: "Seja qual for o valor, escreva um bilhete à mão: muitas vezes é o que a pessoa guarda.",
  colleagueTitle: "Amigo secreto da firma: ideias para colegas de trabalho",
  colleagueLede: "A aposta certa no trabalho: um presente que dá para abrir na frente de todo mundo e usar tanto no escritório quanto em casa.",
  colleague: [
    { budget: "Úteis e seguros", items: ["Uma planta fácil de cuidar, como uma jiboia ou uma suculenta", "Um copo térmico para as reuniões que não acabam nunca", "Um caderno bonito e uma caneta que escreve bem", "Uma seleção de chás ou de cafés", "Bombons ou biscoitos artesanais", "Um suporte de celular ou uma luminária de mesa pequena"] },
    { budget: "Engraçados, mas gentis", items: ["Uma caneca com uma frase que tem a cara da pessoa", "Um kit de sobrevivência para a segunda-feira: café, biscoitos e uma bolinha antiestresse", "Meias de Natal bem cafonas", "Um troféu de “colega do ano” para entregar pessoalmente", "Um jogo de cartas para a hora do almoço", "Uma tiara de rena para usar no dia da troca"] },
    { budget: "Melhor evitar", items: ["Perfume e cosméticos: pessoais demais", "Roupas, no tamanho certo… ou não", "Bebida alcoólica, se você não sabe se a pessoa bebe", "Qualquer coisa sobre dieta, idade ou calvície", "Piadas que só têm graça para você", "Um presente repassado que todo mundo reconhece"] },
  ],
  colleagueNote: "Não conhece os gostos da pessoa? Pergunte discretamente a um colega próximo ou leia os desejos anotados antes do sorteio.",
  wordsTitle: "Mensagem de amigo secreto: o que escrever no cartão",
  wordsLede: "Algumas frases para o cartão ou a etiqueta do presente, assinadas “Seu amigo secreto”.",
  words: [
    { title: "Para manter o mistério", lines: ["Eu te conheço melhor do que você imagina. Adivinha quem sou?", "Escolhido com carinho e um pouquinho de investigação.", "Dica: a gente se esbarra mais do que você pensa."] },
    { title: "Para alguém do trabalho", lines: ["Valeu pelo bom humor o ano inteiro. Feliz Natal!", "Para quem deixa as segundas-feiras um pouco mais leves.", "Escritório não tem chaminé, então vim de elevador. Boas festas!"] },
    { title: "Para amigos e família", lines: ["Um presentinho para alguém que ocupa um lugar enorme no meu coração.", "Que este Natal seja a sua cara: caloroso e um pouco maluco.", "Abra com cuidado: tem muito carinho aqui dentro."] },
    { title: "Para fazer rir", lines: ["O Papai Noel estava atolado e me passou o seu caso.", "Garantia: sem troca, sem devolução, com muito carinho.", "As renas fizeram o que puderam. Não leve a mal."] },
  ],
  wordsNote: "Para não se entregar, escreva em letra de forma ou imprima o recado. E evite brincadeiras sobre dinheiro, idade, peso ou vida amorosa.",
  themesTitle: "Seis ideias para um amigo secreto inesquecível",
  themes: [
    { title: "O amigo secreto dos livros", text: "Na Islândia, as pessoas trocam livros na véspera de Natal, 24 de dezembro, e passam a noite lendo: é o <em lang=\"is\">jólabókaflóð</em>, a “enxurrada de livros de Natal”. Cada um dá um livro de que gostou, com um bilhete explicando por quê." },
    { title: "Feito em casa", text: "Biscoitos, geleia, tricô, um desenho, uma playlist: o valor quase deixa de importar, o tempo dedicado é que faz o presente." },
    { title: "O suéter brega", text: "Cada um dá o suéter de Natal mais brega que encontrar (no calor, vale camiseta), e todo mundo veste na hora da troca. A foto do grupo vale a pena." },
    { title: "Presentear com uma experiência", text: "Uma oficina, dois ingressos de cinema, um café da manhã a dois: presentes que se vivem aproximam mais do que objetos, segundo um estudo de 2017 (veja abaixo)." },
    { title: "Pequenos desafios, como nas Filipinas", text: "O Monito Monita dura várias semanas: a cada semana, um presentinho com um tema (algo macio, algo vermelho, algo doce) e, no fim, o presente de verdade, no dia em que cada um revela quem tinha tirado. Perfeito para o trabalho." },
    { title: "Um Natal solidário", text: "O grupo também pode montar caixas solidárias de Natal para pessoas sozinhas ou em situação de rua: algo quentinho, algo gostoso, um passatempo, um item de higiene e um bilhete carinhoso, para deixar num ponto de coleta perto de você." },
  ],
  worldTitle: "O mesmo jogo pelo mundo afora",
  worldLede: "Sortear quem vai dar presente a quem é uma tradição de fim de ano em muitos países, cada um com seu toque. Quando temos o sorteio no idioma do país, o nome leva até ele.",
  world: [
    { name: "Wichteln", place: "Alemanha, Áustria, Suíça", text: "O sorteio leva o nome dos duendes, os <em lang=\"de\">Wichtel</em>. Uma variante muito querida é o <em lang=\"de\">Schrottwichteln</em>: cada um dá a coisa mais inútil que tem em casa.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Suécia, norte da Alemanha", text: "Antigamente, a pessoa batia numa porta, jogava o presente lá dentro com um versinho e saía correndo. Em sueco, <em lang=\"sv\">julklapp</em> ainda quer dizer “presente de Natal”.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Países Baixos", text: "Para São Nicolau, em 5 de dezembro, cada um tira um <em lang=\"nl\">lootje</em>. O presente chega escondido numa “surpresa” feita à mão, com um poema rimado sobre a pessoa.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polônia", text: "Em 6 de dezembro, dia de São Nicolau, escolas e escritórios sorteiam quem vai dar um presentinho a quem.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "França", text: "Os franceses também dizem Secret Santa, e o sorteio costuma acontecer nas primeiras semanas de dezembro, no trabalho ou para o jantar em família.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Espanha", text: "Um clássico dos jantares de fim de ano com colegas ou amigos; algumas famílias trocam presentes no Dia de Reis, 6 de janeiro.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Babbo Natale segreto", place: "Itália", text: "O amigo secreto à italiana, entre colegas e amigos. As crianças também esperam a Befana, que traz doces no dia 6 de janeiro.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turquia", text: "O sorteio é para o Ano-Novo, e não para o Natal: os presentes são trocados por volta de 31 de dezembro.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipinas", text: "Semanas de presentinhos temáticos antes do grande dia, quando enfim cada um revela quem tinha tirado.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlanda", text: "O nome irlandês do Secret Santa, no trabalho e em família. No Reino Unido e nos Estados Unidos, o nome é simplesmente Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "O que as pesquisas dizem sobre presentes",
  scienceLede: "Quatro descobertas que ajudam a acertar sem gastar demais.",
  science: [
    { title: "Dar presente traz felicidade", text: "Num experimento publicado na <em>Science</em> em 2008, estudantes receberam 5 ou 20 dólares para gastar naquele mesmo dia. Quem gastou com outra pessoa estava mais feliz à noite do que quem gastou consigo mesmo, e o valor não fez diferença (Dunn, Aknin e Norton)." },
    { title: "O presente pedido agrada mais", text: "As pessoas gostam mais de um presente que pediram do que de uma surpresa, enquanto quem presenteia acredita no contrário (Gino e Flynn, 2011). Por isso este sorteio guarda espaço para os desejos de cada um." },
    { title: "O preço importa menos do que parece", text: "Quem presenteia acha que um presente mais caro vai agradar mais; quem recebe não sente assim (Flynn e Adams, 2009). Um valor baixo, igual para todos, não estraga nada." },
    { title: "Momentos aproximam", text: "Um presente de experiência (uma oficina, um show, uma refeição) aproxima mais do que um objeto, mesmo quando não é vivido junto, porque desperta mais emoções (Chan e Mogilner, 2017)." },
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
  title: "Wichteln online auslosen: gratis, ohne E-Mail und Anmeldung",
  description:
    "Wichteln online auslosen: Namen eintragen, Ausschlüsse festlegen und jeder Person ihren privaten Link schicken. Kostenlos, ohne E-Mail, ohne Anmeldung.",
  h1: "Wichteln auslosen",
  h1Sub: "Ein privater Link pro Person, ohne E-Mail und Anmeldung",
  homeLabel: "Startseite",
  crumb: "Wichteln auslosen",
  stepsTitle: "So lost du das Wichteln aus",
  steps: [
    { title: "Namen eintragen", text: "Einer pro Zeile, mindestens drei Personen. Das Rad füllt sich beim Tippen." },
    { title: "Regeln und Wünsche eintragen, falls nötig", text: "Öffne <em>Regeln</em>, damit sich zwei Personen nicht ziehen: ein Paar, Mitbewohner, Vorgesetzte und ihr Team. Unter <em>Wünsche</em> notierst du, was sich jede Person wünscht: Wer sie zieht, sieht es zusammen mit ihrem Namen." },
    { title: "Auslosen", text: "Tippe auf <em>Namen auslosen</em>. Die Auslosung läuft in deinem Browser, und die Seite zeigt dir nicht, wer wen beschenkt." },
    { title: "Jeder Person ihren Link schicken", text: "Neben jedem Namen stehen <em>Kopieren</em> und, je nach Gerät, <em>Senden</em> oder WhatsApp und E-Mail. Die Person öffnet den Link, dreht das Rad und sieht den einen Namen, den sie gezogen hat, auf einem Geschenkanhänger mit Budget, Datum und Wünschen; eine Schaltfläche trägt den Termin in ihren Kalender ein." },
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
    { q: "Welches Budget sollte man beim Wichteln festlegen?", a: "Einen Betrag, den sich alle leisten können: unter Kollegen oft 10 bis 20 €, in der Familie oder unter engen Freunden etwas mehr. Lege ihn vor der Auslosung unter Angaben zur Runde fest: Er steht dann auf dem Anhänger jeder Person. Ein teureres Geschenk macht übrigens nicht mehr Freude, wie Studien zum Thema zeigen." },
    { q: "Wie kann jede Person sagen, was sie sich wünscht?", a: "Öffne vor der Auslosung den Bereich Wünsche und notiere neben jedem Namen ein paar Ideen: ein Buch, Tee, eine Größe, was man lieber meiden sollte. Die Wünsche stecken im Link der Person, die diesen Namen zieht, und sonst nirgends. Frag die Gruppe vorher in eurem Chat danach." },
    { q: "Kann ich den Tag der Bescherung in meinen Kalender eintragen?", a: "Ja. Hat der Organisator ein Datum angegeben, zeigt der Anhänger jeder Person die Schaltfläche Zum Kalender hinzufügen: eine .ics-Datei, die die meisten Kalender öffnen (Apple Kalender, Outlook, Google Kalender am Computer), mit einer Erinnerung zwei Tage vorher und dem privaten Link, unter dem du den gezogenen Namen wiederfindest." },
    { q: "Wie funktioniert Wichteln auf Distanz?", a: "Genau wie vor Ort: Alle bekommen ihren Link per Nachricht und sehen zu Hause, wen sie beschenken. Für die Bescherung legt ihr ein Datum fest, lasst jedes Geschenk direkt an die beschenkte Person liefern und packt alles gemeinsam in einem Videoanruf aus." },
    { q: "Was ist Wichteln?", a: "Ein Geschenketausch zum Jahresende: Jede Person zieht den Namen eines anderen Gruppenmitglieds und beschenkt es, ohne zu verraten, von wem das Geschenk kommt. Das Budget ist für alle gleich, und manchmal erfährt man erst bei der Bescherung, wer der eigene Wichtel war." },
    { q: "Wie organisiert man Wichteln im Büro?", a: "Am besten ein paar Wochen vor den Feiertagen vorschlagen, gemeinsam Budget und Termin festlegen und hier auslosen: Alle bekommen ihren privaten Link über den Team-Chat. Am Tag der Bescherung liegen die Geschenke unter dem Baum oder werden persönlich überreicht, mit ein paar Zeilen dazu." },
    { q: "Wie verrät man, wer wessen Wichtel war?", a: "Manche Gruppen verraten es nie. Andere machen es wie in Brasilien: Jeder beschreibt die Person, die er gezogen hat, Hinweis für Hinweis, bis die Gruppe sie errät. Du kannst auch einen Hinweis in deine Karte schmuggeln." },
    { q: "Welches Wichtelgeschenk für einen Mann oder eine Frau?", a: "Geh von den Vorlieben der Person aus, nicht vom Geschlecht: Kaffee oder Tee, Lesen, Spiele, Kochen, Pflanzen, Sport. Die Ideen nach Budget auf dieser Seite passen für alle. Weißt du gar nichts, frag diskret jemanden, der die Person gut kennt, oder lies die Wünsche, die vor der Auslosung eingetragen wurden." },
  ],
  ideasTitle: "Wichtelgeschenke: Ideen nach Budget",
  ideasLede: "Wichtelgeschenke bis 5, 10 oder 50 Euro, die fast allen gefallen, wenn du die Person kaum kennst. Hat sie Wünsche notiert, haben die Vorrang.",
  ideas: [
    { budget: "Bis 5 €", items: ["Weihnachtliche Schokolade im hübschen Tütchen", "Ein kleines Glas Honig oder Marmelade aus der Region", "Eine schöne Karte mit ein paar echten Zeilen", "Lebkuchen oder Spekulatius vom Bäcker", "Ein Tütchen Blumen- oder Kräutersamen", "Eine Christbaumkugel, die zur Person passt"] },
    { budget: "Bis 10 €", items: ["Ein schönes Notizbuch und ein Stift, der gut schreibt", "Kaffee aus einer Rösterei in der Nähe oder ein guter Tee", "Kuschelige Weihnachtssocken", "Selbst gebackene Plätzchen oder selbst gemachte Marmelade im hübschen Glas", "Eine kleine Sukkulente im Topf", "Ein Kartenspiel für Spieleabende mit der Familie"] },
    { budget: "Bis 20 €", items: ["Ein Taschenbuch, passend zum Geschmack der Person", "Ein kleines Partyspiel", "Eine Duftkerze", "Pralinen aus einer Confiserie", "Eine Tasse mit einer Auswahl an Kräutertees", "Eine Kinokarte mit ein paar netten Zeilen"] },
    { budget: "Bis 30 €", items: ["Eine kuschelige Decke", "Eine Isolierflasche oder ein Thermobecher", "Ein Puzzle mit 1000 Teilen", "Ein Kochbuch mit schönen Bildern", "Ein Set, um Kräuter auf der Fensterbank zu ziehen", "Zwei Kinokarten"] },
    { budget: "Bis 50 €", items: ["Ein Kurs zum Ausprobieren: Töpfern, Kochen, eine Verkostung", "Ein großes Brettspiel", "Ein kleiner tragbarer Lautsprecher", "Eine Leselampe", "Eine robuste Tasche aus festem Stoff", "Ein Korb mit Spezialitäten aus der Region"] },
  ],
  ideasNote: "Und ganz gleich, wie hoch das Budget ist: Leg ein paar handgeschriebene Zeilen dazu. Die hebt man oft auf.",
  colleagueTitle: "Wichtelgeschenke für Kollegen",
  colleagueLede: "Die sichere Wahl beim Wichteln im Büro: ein Geschenk, das man vor allen auspacken und bei der Arbeit wie zu Hause gebrauchen kann.",
  colleague: [
    { budget: "Nützlich und sicher", items: ["Eine pflegeleichte Pflanze, etwa eine Efeutute oder eine Sukkulente", "Ein Thermobecher für Meetings, die sich ziehen", "Ein schönes Notizbuch und ein Stift, der gut schreibt", "Eine Auswahl an Tees oder Kaffees", "Pralinen oder Kekse aus einer kleinen Manufaktur", "Ein Handyständer oder eine kleine Schreibtischlampe"] },
    { budget: "Lustig, aber nett", items: ["Eine Tasse mit einem Spruch, der zur Person passt", "Ein Überlebenspaket für den Montagmorgen: Kaffee, Kekse, Stressball", "Herrlich kitschige Weihnachtssocken", "Ein Pokal fürs „beste Teammitglied“, den du selbst überreichst", "Ein Kartenspiel für die Mittagspause", "Ein Rentier-Haarreif für den Tag der Bescherung"] },
    { budget: "Lieber nicht", items: ["Parfüm und Kosmetik: zu persönlich", "Kleidung, in der richtigen Größe … oder eben nicht", "Alkohol, wenn du nicht weißt, ob die Person trinkt", "Alles rund um Diäten, Alter oder Haarausfall", "Witze, über die nur du lachst", "Ein weiterverschenktes Geschenk, das man wiedererkennt"] },
  ],
  colleagueNote: "Du kennst den Geschmack der Person nicht? Frag diskret jemanden aus ihrem Team oder lies die Wünsche, die vor der Auslosung eingetragen wurden.",
  wordsTitle: "Wichtel-Sprüche: Was schreibe ich auf die Karte?",
  wordsLede: "Ein paar Zeilen für die Karte oder den Geschenkanhänger, unterschrieben mit „Dein Wichtel“.",
  words: [
    { title: "Damit es geheim bleibt", lines: ["Ich kenne dich besser, als du denkst. Rate mal, wer ich bin …", "Mit Liebe ausgesucht – und mit ein bisschen Spionage.", "Kleiner Tipp: Wir sehen uns öfter, als du glaubst."] },
    { title: "Für jemanden aus dem Büro", lines: ["Danke für deine gute Laune, das ganze Jahr über. Frohe Weihnachten!", "Für den Menschen, der den Montag ein bisschen leichter macht.", "Im Büro gibt es keinen Kamin, also habe ich den Aufzug genommen."] },
    { title: "Für Freunde und Familie", lines: ["Ein kleines Geschenk für jemanden, der einen großen Platz in meinem Herzen hat.", "Möge Weihnachten so sein wie du: warm und ein bisschen verrückt.", "Vorsichtig auspacken: Da steckt viel Liebe drin."] },
    { title: "Zum Schmunzeln", lines: ["Der Weihnachtsmann hatte zu viel zu tun und hat mir deine Akte gegeben.", "Umtausch ausgeschlossen, Liebe inklusive.", "Die Rentiere haben ihr Bestes gegeben. Sei nicht zu streng mit ihnen."] },
  ],
  wordsNote: "Damit dich niemand an der Schrift erkennt, schreib in Druckbuchstaben oder druck die Zeilen aus. Und lass lieber Witze über Geld, Alter, Gewicht oder Liebesleben weg.",
  themesTitle: "Sechs Ideen für ein Wichteln, das in Erinnerung bleibt",
  themes: [
    { title: "Bücherwichteln", text: "In Island schenkt man sich am Abend des 24. Dezember Bücher und verbringt die Nacht mit Lesen. Das nennt sich <em lang=\"is\">jólabókaflóð</em>, die „Weihnachtsbücherflut“. Jeder verschenkt ein Buch, das ihn begeistert hat, und schreibt ein paar Zeilen dazu, warum." },
    { title: "Selbst gemacht", text: "Plätzchen, Marmelade, Gestricktes, eine Zeichnung, eine Playlist: Das Budget spielt kaum noch eine Rolle, die investierte Zeit macht das Geschenk." },
    { title: "Der hässliche Pulli", text: "Jeder verschenkt den kitschigsten Weihnachtspulli, den er finden kann, und die ganze Gruppe trägt sie bei der Bescherung. Das Gruppenfoto lohnt sich." },
    { title: "Ein Erlebnis schenken", text: "Ein Kurs, zwei Kinokarten, ein gemeinsames Frühstück: Erlebnisse bringen Menschen einander näher als Dinge, so eine Studie von 2017 (siehe unten)." },
    { title: "Kleine Aufgaben wie auf den Philippinen", text: "Monito Monita dauert mehrere Wochen: Jede Woche gibt es ein kleines Geschenk zu einem Thema (etwas Weiches, etwas Rotes, etwas Süßes) und zum Schluss das eigentliche Geschenk, wenn alle verraten, wen sie gezogen hatten. Ideal fürs Büro." },
    { title: "Weihnachten für andere", text: "Die Gruppe kann auch Weihnachtspäckchen für Menschen packen, die allein oder obdachlos sind: etwas Warmes, etwas Leckeres, etwas zum Zeitvertreib, ein Pflegeprodukt und ein paar liebe Worte, abzugeben bei einer Sammelstelle in deiner Nähe." },
  ],
  worldTitle: "Dasselbe Spiel in aller Welt",
  worldLede: "Namen ziehen, um sich etwas zu schenken: In vielen Ländern gehört das zum Jahresende, überall mit eigener Note. Wo wir die Auslosung in der Landessprache haben, führt dich der Name dorthin.",
  world: [
    { name: "Julklapp", place: "Schweden, Norddeutschland", text: "Früher klopfte man an eine Tür, warf das Geschenk mit einem kleinen Gedicht hinein und lief davon. Auf Schwedisch heißt <em lang=\"sv\">julklapp</em> bis heute „Weihnachtsgeschenk“.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Niederlande", text: "Zum Nikolausabend am 5. Dezember zieht jeder ein <em lang=\"nl\">lootje</em>. Das Geschenk kommt versteckt in einer selbst gebastelten „Surprise“, dazu ein gereimtes Gedicht über die beschenkte Person.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polen", text: "Am 6. Dezember, dem Nikolaustag, wird in Schulen und Büros ausgelost, wer wem eine Kleinigkeit schenkt.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Frankreich", text: "Auch in Frankreich sagt man Secret Santa. Ausgelost wird oft in den ersten Dezemberwochen, im Büro oder für das Familienessen.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spanien", text: "Ein Klassiker bei den Essen zum Jahresende, mit Kollegen oder Freunden; manche Familien beschenken sich am Dreikönigstag, dem 6. Januar.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brasilien", text: "Am Tag der Bescherung beschreibt jeder die Person, die er gezogen hat, Hinweis für Hinweis, bis die Gruppe errät, wer es ist.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italien", text: "Das italienische Wichteln, unter Kollegen und Freunden. Die Kinder warten außerdem auf die Befana, die am 6. Januar Süßigkeiten bringt.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Türkei", text: "Ausgelost wird für den Jahreswechsel statt für Weihnachten: Beschenkt wird rund um den 31. Dezember.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Philippinen", text: "Wochenlang kleine Geschenke zu einem Thema, bis zum großen Tag, an dem endlich alle verraten, wen sie gezogen haben.", lang: "fil" },
    { name: "Kris Kindle", place: "Irland", text: "Der irische Name für Secret Santa, im Büro wie in der Familie. In Großbritannien und den USA sagt man einfach Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Was die Forschung über Geschenke sagt",
  scienceLede: "Vier Erkenntnisse, die dir helfen, gut auszuwählen, ohne zu viel auszugeben.",
  science: [
    { title: "Schenken macht glücklich", text: "In einem Experiment, das 2008 in <em>Science</em> erschien, bekamen Studierende 5 oder 20 Dollar, die sie am selben Tag ausgeben sollten. Diejenigen, die das Geld für andere ausgaben, waren am Abend glücklicher als die, die es für sich selbst ausgaben, und die Höhe des Betrags spielte keine Rolle (Dunn, Aknin und Norton)." },
    { title: "Ein gewünschtes Geschenk freut mehr", text: "Beschenkte freuen sich über ein Geschenk, das sie sich gewünscht haben, mehr als über eine Überraschung, während Schenkende das Gegenteil glauben (Gino und Flynn, 2011). Deshalb lässt diese Auslosung Platz für die Wünsche aller." },
    { title: "Der Preis zählt weniger, als man denkt", text: "Wer schenkt, erwartet, dass ein teureres Geschenk mehr geschätzt wird; wer beschenkt wird, empfindet das nicht so (Flynn und Adams, 2009). Ein kleines Budget, für alle gleich, verdirbt nichts." },
    { title: "Erlebnisse verbinden", text: "Ein Erlebnisgeschenk (ein Kurs, ein Konzert, ein Essen) bringt Menschen einander näher als ein Gegenstand, selbst wenn man es nicht gemeinsam erlebt, weil es mehr Gefühle weckt (Chan und Mogilner, 2017)." },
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
    { title: "Aggiungi regole e desideri, se servono", text: "Apri <em>Regole</em> per evitare che due persone si peschino: una coppia, dei coinquilini, un responsabile e il suo team. In <em>Desideri di ciascuno</em>, annota quello che ognuno vorrebbe ricevere: chi lo pesca lo vedrà insieme al nome." },
    { title: "Fai l’estrazione", text: "Premi <em>Fai l’estrazione</em>. L’estrazione avviene nel tuo browser, e la pagina non ti mostra chi fa il regalo a chi." },
    { title: "Invia a ognuno il suo link", text: "Accanto a ogni nome trovi <em>Copia</em> e, a seconda del dispositivo, <em>Invia</em> oppure WhatsApp ed Email. La persona apre il link, gira la ruota e scopre l’unico nome che ha pescato, su un’etichetta regalo che ricorda budget, data e desideri, con un pulsante per aggiungere lo scambio al calendario." },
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
    { q: "Che budget fissare per il Babbo Natale segreto?", a: "Una cifra che tutti possano permettersi: spesso dai 10 ai 20 € tra colleghi, qualcosa in più in famiglia o tra amici stretti. Fissala prima dell’estrazione in Dettagli dell’evento: compare sull’etichetta di ognuno. Del resto, secondo gli studi sul tema, un regalo più caro non fa più piacere." },
    { q: "Come può ognuno dire cosa vorrebbe ricevere?", a: "Prima dell’estrazione, apri Desideri di ciascuno e annota qualche idea accanto a ogni nome: un libro, del tè, una taglia, cosa evitare. I desideri viaggiano nel link di chi pesca quel nome, e da nessun’altra parte. Chiedili al gruppo in chat prima di fare l’estrazione." },
    { q: "Posso aggiungere la data dello scambio al calendario?", a: "Sì. Se l’organizzatore ha indicato una data, l’etichetta di ognuno propone Aggiungi al mio calendario: un file .ics che si apre con la maggior parte dei calendari (Calendario di Apple, Outlook, Google Calendar da computer), con un promemoria due giorni prima e il link privato per ritrovare il nome pescato." },
    { q: "Come si fa un Babbo Natale segreto a distanza?", a: "Come di persona: ognuno riceve il suo link per messaggio e scopre da casa chi ha pescato. Per lo scambio basta fissare una data, far consegnare ogni regalo direttamente a chi lo riceve e aprirli tutti insieme in videochiamata." },
    { q: "Che cos’è il Babbo Natale segreto?", a: "Uno scambio di regali di fine anno: ognuno pesca il nome di una persona del gruppo e le fa un regalo senza svelare da chi arriva. Il budget è uguale per tutti, e a volte si scopre il proprio Babbo Natale segreto il giorno dello scambio." },
    { q: "Come si organizza un Babbo Natale segreto in ufficio?", a: "Basta proporlo qualche settimana prima delle feste, fissare insieme un budget e una data e fare l’estrazione qui: ognuno riceve il suo link privato nella chat del team. Il giorno dello scambio, i regali si mettono sotto l’albero o si consegnano di persona, con un biglietto." },
    { q: "Come si svela chi era il proprio Babbo Natale segreto?", a: "Alcuni gruppi non lo svelano mai. Altri fanno come in Brasile: ognuno descrive la persona che ha pescato, un indizio dopo l’altro, finché il gruppo non indovina. Puoi anche nascondere un indizio nel tuo biglietto." },
    { q: "Che regalo fare a un uomo o a una donna per il Babbo Natale segreto?", a: "Parti dai suoi gusti più che dal genere: caffè o tè, lettura, giochi, cucina, piante, sport. Le idee per budget di questa pagina vanno bene per tutti. Se non sai nulla, chiedi con discrezione a qualcuno che conosce bene quella persona o leggi i desideri annotati prima dell’estrazione." },
  ],
  ideasTitle: "Idee regalo per il Babbo Natale segreto, per ogni budget",
  ideasLede: "Idee che piacciono quasi a tutti, per quando conosci poco la persona. Se ha scritto dei desideri, vengono prima quelli.",
  ideas: [
    { budget: "Fino a 5 €", items: ["Cioccolatini natalizi in un sacchettino carino", "Un vasetto di miele o di marmellata di un produttore locale", "Un biglietto illustrato con dentro due righe sincere", "Torroncini o un pandorino", "Una bustina di semi di fiori o di erbe aromatiche", "Una pallina per l’albero scelta pensando a quella persona"] },
    { budget: "Fino a 10 €", items: ["Un bel taccuino e una penna che scrive bene", "Un caffè di una torrefazione della zona o un buon tè", "Calzini natalizi belli caldi", "Biscotti o marmellata fatti in casa, in un bel barattolo", "Una piantina grassa in vaso", "Un mazzo di carte per le partite in famiglia"] },
    { budget: "Fino a 20 €", items: ["Un tascabile scelto in base ai suoi gusti", "Un piccolo gioco di società da fare in compagnia", "Una candela profumata", "Una scatola di cioccolatini artigianali", "Una tazza con una selezione di tisane", "Un biglietto del cinema, con due righe scritte a mano"] },
    { budget: "Fino a 30 €", items: ["Un plaid morbidissimo", "Una borraccia termica o una tazza da viaggio", "Un puzzle da 1000 pezzi", "Un libro di cucina illustrato", "Un kit per coltivare erbe aromatiche sul davanzale", "Due biglietti del cinema"] },
    { budget: "Fino a 50 €", items: ["Un corso da provare: ceramica, cucina, degustazione", "Un grande gioco da tavolo", "Una piccola cassa portatile", "Una lampada da lettura", "Una borsa di tela robusta", "Una cesta di prodotti tipici della sua regione"] },
  ],
  ideasNote: "Qualunque sia il budget, aggiungi un biglietto scritto a mano: spesso è quello che si conserva.",
  colleagueTitle: "Babbo Natale segreto in ufficio: idee regalo per un collega",
  colleagueLede: "La scelta sicura in ufficio: un regalo da aprire davanti a tutti e da usare al lavoro come a casa.",
  colleague: [
    { budget: "Utili e sicuri", items: ["Una pianta facile da curare, come un pothos o una piantina grassa", "Una tazza termica per le riunioni che non finiscono mai", "Un bel taccuino e una penna che scrive bene", "Un assortimento di tè o di caffè", "Cioccolatini o biscotti artigianali", "Un supporto per il telefono o una piccola lampada da scrivania"] },
    { budget: "Divertenti ma gentili", items: ["Una tazza con una frase che è tutta sua", "Un kit di sopravvivenza per il lunedì mattina: caffè, biscotti, pallina antistress", "Calzini di Natale pacchianissimi", "Un trofeo da «collega dell’anno» da consegnare di persona", "Un gioco di carte per la pausa pranzo", "Un cerchietto con le corna da renna per il giorno dello scambio"] },
    { budget: "Meglio evitare", items: ["Profumi e cosmetici: troppo personali", "Vestiti, della taglia giusta… o forse no", "Alcolici, se non sai se beve", "Tutto ciò che parla di diete, età o calvizie", "Battute che fanno ridere solo te", "Il regalo riciclato che si riconosce subito"] },
  ],
  colleagueNote: "Non conosci i suoi gusti? Chiedi con discrezione a un collega vicino, oppure leggi i desideri annotati prima dell’estrazione.",
  wordsTitle: "Frasi per il Babbo Natale segreto: cosa scrivere sul biglietto",
  wordsLede: "Qualche riga per il biglietto o l’etichetta del regalo, firmata «Il tuo Babbo Natale segreto».",
  words: [
    { title: "Per mantenere il mistero", lines: ["Ti conosco meglio di quanto immagini. Indovina chi sono…", "Scelto con cura, e con un pizzico di spionaggio.", "Un indizio: ci incrociamo più spesso di quanto pensi."] },
    { title: "Per qualcuno dell’ufficio", lines: ["Grazie per il buonumore di tutto l’anno. Buon Natale!", "Per chi rende i lunedì un po’ più leggeri.", "In ufficio non c’è il camino, così ho preso l’ascensore. Buone feste!"] },
    { title: "Per amici e famiglia", lines: ["Un piccolo regalo per qualcuno che ha un grande posto nel mio cuore.", "Che questo Natale ti somigli: caldo e un po’ matto.", "Aprilo piano: dentro c’è tanto affetto."] },
    { title: "Per far ridere", lines: ["Babbo Natale era sommerso di lavoro e ha passato la tua pratica a me.", "Niente scontrino di cortesia, ma affetto garantito.", "Le renne hanno fatto del loro meglio. Non prendertela con loro."] },
  ],
  wordsNote: "Per non farti scoprire, scrivi in stampatello o stampa il biglietto. Ed evita le battute su soldi, età, peso o vita sentimentale.",
  themesTitle: "Sei idee per un Babbo Natale segreto da ricordare",
  themes: [
    { title: "Il Babbo Natale segreto dei libri", text: "In Islanda ci si regalano libri la sera del 24 dicembre e si passa la notte a leggere: è il <em lang=\"is\">jólabókaflóð</em>, il «diluvio di libri di Natale». Ognuno regala un libro che ha amato, con due righe che spiegano perché." },
    { title: "Fatto in casa", text: "Biscotti, marmellata, lavori a maglia, un disegno, una playlist: il budget conta pochissimo, il regalo lo fa il tempo dedicato." },
    { title: "Il maglione brutto", text: "Ognuno regala il maglione natalizio più pacchiano che riesce a trovare, e tutto il gruppo li indossa per lo scambio. La foto di gruppo merita." },
    { title: "Un regalo da vivere", text: "Un corso, due biglietti del cinema, una colazione da condividere: i regali da vivere avvicinano più degli oggetti, secondo uno studio del 2017 (vedi sotto)." },
    { title: "Piccole sfide, come nelle Filippine", text: "Il Monito Monita dura diverse settimane: ogni settimana un piccolo regalo a tema (qualcosa di morbido, di rosso, di dolce), poi il regalo vero, nel giorno in cui ognuno svela chi aveva pescato. Perfetto in ufficio." },
    { title: "Un Natale solidale", text: "Il gruppo può anche preparare delle scatole di Natale solidali per chi è solo o vive per strada: una cosa calda, una cosa golosa, un passatempo, un prodotto per l’igiene e un biglietto gentile, da lasciare in un punto di raccolta vicino a casa." },
  ],
  worldTitle: "Lo stesso gioco in tutto il mondo",
  worldLede: "Estrarre a sorte a chi fare un regalo è una tradizione di fine anno in tanti paesi, ognuno con il suo tocco. Quando abbiamo l’estrazione nella loro lingua, il nome ti ci porta.",
  world: [
    { name: "Wichteln", place: "Germania, Austria, Svizzera", text: "L’estrazione prende il nome dai folletti, i <em lang=\"de\">Wichtel</em>. Una variante molto amata è lo <em lang=\"de\">Schrottwichteln</em>: ognuno regala l’oggetto più inutile che ha in casa.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Svezia, nord della Germania", text: "Un tempo si bussava a una porta, si lanciava dentro il regalo con una breve poesia e si scappava via. In svedese <em lang=\"sv\">julklapp</em> vuol dire ancora «regalo di Natale».", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Paesi Bassi", text: "Per San Nicola, che lì si festeggia il 5 dicembre, ognuno pesca un <em lang=\"nl\">lootje</em>. Il regalo arriva nascosto in una «sorpresa» fatta a mano, con una poesia in rima sulla persona.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polonia", text: "Il 6 dicembre, giorno di San Nicola, a scuola e in ufficio si estrae a sorte a chi fare un piccolo regalo.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Francia", text: "Anche i francesi dicono Secret Santa, e l’estrazione si fa spesso nelle prime settimane di dicembre, in ufficio o per la cena in famiglia.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spagna", text: "Un classico delle cene di fine anno tra colleghi o amici; alcune famiglie si scambiano i regali il giorno dei Re Magi, il 6 gennaio.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brasile", text: "Il giorno dello scambio ognuno descrive la persona che ha pescato, un indizio dopo l’altro, finché il gruppo non indovina chi è.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Yılbaşı çekilişi", place: "Turchia", text: "Si estrae per Capodanno e non per Natale: i regali si scambiano intorno al 31 dicembre.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filippine", text: "Settimane di piccoli regali a tema prima del grande giorno, quando finalmente ognuno svela chi aveva pescato.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlanda", text: "Il nome irlandese del Secret Santa, in ufficio come in famiglia. Nel Regno Unito e negli Stati Uniti si dice semplicemente Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Cosa dice la ricerca sui regali",
  scienceLede: "Quattro risultati che aiutano a scegliere bene senza spendere troppo.",
  science: [
    { title: "Regalare rende felici", text: "In un esperimento pubblicato su <em>Science</em> nel 2008, alcuni studenti ricevevano 5 o 20 dollari da spendere in giornata. Chi li aveva spesi per qualcun altro la sera era più felice di chi li aveva spesi per sé, e la somma non faceva differenza (Dunn, Aknin e Norton)." },
    { title: "Il regalo chiesto fa più piacere", text: "Un regalo che abbiamo chiesto ci piace più di una sorpresa, mentre chi regala pensa il contrario (Gino e Flynn, 2011). Ecco perché questa estrazione lascia spazio ai desideri di ciascuno." },
    { title: "Il prezzo conta meno di quanto si pensi", text: "Chi regala si aspetta che un regalo più caro sia più apprezzato; chi lo riceve non lo percepisce così (Flynn e Adams, 2009). Un budget piccolo, uguale per tutti, non rovina niente." },
    { title: "I momenti avvicinano", text: "Un regalo da vivere (un corso, un concerto, una cena) avvicina più di un oggetto, anche quando non lo si vive insieme, perché suscita più emozioni (Chan e Mogilner, 2017)." },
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
    { title: "Voeg regels en verlanglijstjes toe, als dat nodig is", text: "Open <em>Regels</em> om te voorkomen dat twee mensen elkaar trekken: een stel, huisgenoten, een leidinggevende en het team. Zet bij <em>Verlanglijstjes</em> wat iedereen graag zou krijgen: wie die naam trekt, ziet het erbij." },
    { title: "Trek de lootjes", text: "Tik op <em>Lootjes trekken</em>. De trekking gebeurt in je browser, en de pagina laat je niet zien wie wie heeft." },
    { title: "Stuur iedereen zijn link", text: "Naast elke naam staan <em>Kopiëren</em> en, afhankelijk van je apparaat, <em>Versturen</em> of WhatsApp en E-mail. Diegene opent de link, draait aan het rad en ziet de ene naam die hij of zij heeft getrokken, op een cadeaulabel met het budget, de datum en het verlanglijstje, en een knop om het feest in de agenda te zetten." },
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
    { q: "Welk budget spreek je af bij lootjes trekken?", a: "Een bedrag dat iedereen kan missen: onder collega’s vaak € 10 tot € 20, in de familie of met goede vrienden wat meer. Vul het vóór de trekking in bij Gegevens van het feest: het staat dan op ieders cadeaulabel. Een duurder cadeau maakt trouwens niet blijer, blijkt uit onderzoek naar dit onderwerp." },
    { q: "Hoe laat iedereen weten wat hij of zij graag wil?", a: "Open vóór de trekking Verlanglijstjes en zet bij elke naam een paar ideeën: een boek, thee, een maat, wat iemand liever niet krijgt. Die wensen reizen mee in de link van wie die naam trekt, en nergens anders. Vraag ze op in jullie groepsapp voordat je de lootjes trekt." },
    { q: "Kan ik de datum van het feest in mijn agenda zetten?", a: "Ja. Als de organisator een datum heeft ingevuld, staat op ieders cadeaulabel de knop Toevoegen aan mijn agenda: een .ics-bestand dat de meeste agenda’s kunnen openen (Apple Agenda, Outlook, Google Agenda op de computer), met een herinnering twee dagen van tevoren en de privélink om de getrokken naam terug te zien." },
    { q: "Hoe trek je lootjes op afstand?", a: "Net als wanneer je bij elkaar bent: iedereen krijgt zijn link via een bericht en ziet thuis wie hij of zij heeft getrokken. Spreek voor het uitpakken een datum af, laat elk cadeau bezorgen bij degene die het krijgt en pak alles samen uit in een videogesprek." },
    { q: "Wat is lootjes trekken?", a: "Een cadeautjesspel voor Sinterklaas of kerst: iedereen trekt de naam van iemand uit de groep en geeft die persoon een cadeau, zonder te zeggen van wie het komt. Het budget is voor iedereen gelijk, en soms hoor je pas op de dag van het uitpakken wie jou had getrokken." },
    { q: "Hoe organiseer je lootjes trekken op het werk?", a: "Stel het een paar weken voor de feestdagen voor, spreek samen een budget en een datum af en trek de lootjes hier: iedereen krijgt zijn privélink via de teamchat. Op de dag zelf liggen de cadeaus onder de boom of worden ze persoonlijk overhandigd, met een kaartje of een gedichtje." },
    { q: "Hoe onthul je wie wie had getrokken?", a: "Sommige groepen houden het voor altijd geheim. Andere doen het op z’n Braziliaans: iedereen beschrijft de persoon die hij of zij heeft getrokken, hint na hint, tot de groep raadt wie het is. Je kunt ook een hint in je kaartje of gedichtje verstoppen." },
    { q: "Wat geef je bij lootjes trekken aan een man of een vrouw?", a: "Ga uit van wat iemand leuk vindt, niet van man of vrouw: koffie of thee, lezen, spelletjes, koken, planten, sport. De ideeën per budget op deze pagina passen bij iedereen. Weet je niets? Vraag het voorzichtig aan iemand die de ander goed kent, of kijk naar het verlanglijstje van vóór de trekking." },
  ],
  ideasTitle: "Cadeau-ideeën voor lootjes trekken, per budget",
  ideasLede: "Ideeën waar bijna iedereen blij mee is, voor als je de ander nauwelijks kent. Heeft die een verlanglijstje ingevuld, dan gaat dat voor.",
  ideas: [
    { budget: "Tot € 5", items: ["Een chocoladeletter met de eerste letter van de naam", "Een potje honing of jam van een lokale maker", "Een mooie kaart met een echte boodschap erin", "Een pak speculaas van de bakker", "Een zakje bloemen- of kruidenzaadjes", "Een kerstbal die precies bij de ander past"] },
    { budget: "Tot € 10", items: ["Een mooi notitieboekje en een pen die fijn schrijft", "Koffie van een branderij in de buurt of lekkere thee", "Warme kerstsokken", "Zelfgebakken kruidnoten of zelfgemaakte jam in een mooie pot", "Een vetplantje in een potje", "Een kaartspel voor een spelletjesavond met de familie"] },
    { budget: "Tot € 20", items: ["Een pocket die past bij de smaak van de ander", "Een klein partyspel", "Een geurkaars", "Een doosje bonbons van een chocolatier", "Een mok met een paar soorten kruidenthee", "Een bioscoopkaartje, met een briefje erbij"] },
    { budget: "Tot € 30", items: ["Een zachte plaid", "Een thermosfles of een thermosbeker", "Een puzzel van 1000 stukjes", "Een kookboek met mooie foto’s", "Een kweekset voor kruiden op de vensterbank", "Twee bioscoopkaartjes"] },
    { budget: "Tot € 50", items: ["Een workshop om iets nieuws te proberen: pottenbakken, koken, een proeverij", "Een groot bordspel", "Een kleine draagbare speaker", "Een leeslamp", "Een stevige tas van canvas", "Een pakket met streekproducten"] },
  ],
  ideasNote: "Wat het budget ook is: schrijf er iets bij met de hand. Dat is vaak wat mensen bewaren.",
  colleagueTitle: "Lootjes trekken op het werk: cadeautips voor een collega",
  colleagueLede: "Altijd goed op kantoor: een cadeau dat je kunt uitpakken waar iedereen bij is, en dat op het werk en thuis van pas komt.",
  colleague: [
    { budget: "Handig en veilig", items: ["Een makkelijke plant, zoals een scindapsus of een vetplant", "Een thermosbeker voor vergaderingen die uitlopen", "Een mooi notitieboek en een pen die fijn schrijft", "Een selectie thee of koffie", "Bonbons of koekjes van een ambachtelijke bakker", "Een telefoonstandaard of een klein bureaulampje"] },
    { budget: "Grappig maar lief", items: ["Een mok met een tekst die helemaal bij de ander past", "Een overlevingspakket voor maandagochtend: koffie, koekjes, een stressbal", "Lekker foute kerstsokken", "Een trofee voor ‘collega van het jaar’ die je zelf uitreikt", "Een kaartspel voor in de lunchpauze", "Een diadeem met rendiergewei voor de dag van het uitpakken"] },
    { budget: "Liever niet", items: ["Parfum en make-up: te persoonlijk", "Kleding, in de goede maat… of niet", "Alcohol, als je niet weet of de ander drinkt", "Alles over diëten, leeftijd of kaal worden", "Grappen waar alleen jij om lacht", "Een doorgegeven cadeau dat iedereen herkent"] },
  ],
  colleagueNote: "Weet je niet wat de ander leuk vindt? Vraag het voorzichtig aan een collega die hem of haar goed kent, of kijk naar het verlanglijstje dat vóór de trekking is ingevuld.",
  wordsTitle: "Wat schrijf je erbij? Tekstjes en een gedichtje",
  wordsLede: "Een paar regels voor het kaartje of het cadeaulabel, ondertekend met ‘Sinterklaas’ of ‘de Kerstman’.",
  words: [
    { title: "Om het geheim te houden", lines: ["Ik ken je beter dan je vermoedt. Raad eens wie ik ben…", "Met zorg gekozen, en met een beetje speurwerk.", "Een tip: we zien elkaar vaker dan je denkt."] },
    { title: "Voor een collega", lines: ["Bedankt voor je goede humeur, het hele jaar door. Fijne feestdagen!", "Voor wie de maandag een stukje lichter maakt.", "Op kantoor is geen schoorsteen, dus ik heb de lift maar genomen."] },
    { title: "Voor vrienden en familie", lines: ["Een klein cadeau voor iemand met een grote plek in mijn hart.", "Ik wens je feestdagen die op jou lijken: warm en een beetje gek.", "Voorzichtig openmaken: er zit veel liefde in."] },
    { title: "Om te lachen", lines: ["De Sint had het te druk, dat is geen geheim, dus kreeg ik jouw lootje en schreef ik dit rijm.", "Ruilen kan niet, knuffelen wel.", "De rendieren hebben hun best gedaan. Wees niet te streng voor ze."] },
  ],
  wordsNote: "Wil je onherkenbaar blijven? Schrijf in blokletters of print je tekst. En laat grapjes over geld, leeftijd, gewicht of de liefde maar achterwege.",
  themesTitle: "Zes ideeën voor lootjes trekken waar je nog lang over praat",
  themes: [
    { title: "Lootjes trekken met boeken", text: "In IJsland geven mensen elkaar op kerstavond, 24 december, boeken en lezen ze de hele nacht: dat heet <em lang=\"is\">jólabókaflóð</em>, de ‘kerstboekenvloed’. Iedereen geeft een boek dat hij of zij mooi vond, met een briefje waarom." },
    { title: "Zelfgemaakt", text: "Koekjes, jam, iets gebreids, een tekening, een playlist: het budget doet er bijna niet meer toe, de tijd die erin zit maakt het cadeau." },
    { title: "De foute kersttrui", text: "Iedereen geeft de foutste kersttrui die hij of zij kan vinden, en de hele groep draagt ze bij het uitpakken. Vergeet de groepsfoto niet." },
    { title: "Een cadeau om te beleven", text: "Een workshop, twee bioscoopkaartjes, een ontbijt voor twee: belevenissen brengen mensen dichter bij elkaar dan spullen, volgens een onderzoek uit 2017 (zie hieronder)." },
    { title: "Kleine opdrachtjes, zoals op de Filipijnen", text: "Monito Monita duurt een paar weken: elke week een klein cadeautje rond een thema (iets zachts, iets roods, iets zoets), en dan het echte cadeau op de dag dat iedereen onthult wie hij of zij had getrokken. Ideaal op kantoor." },
    { title: "Kerst voor een ander", text: "De groep kan ook kerstdozen vullen voor mensen die alleen zijn of op straat leven: iets warms, iets lekkers, iets tegen de verveling, een verzorgingsproduct en een lief briefje, om af te geven bij een inzamelpunt bij jou in de buurt." },
  ],
  worldTitle: "Hetzelfde spel, overal ter wereld",
  worldLede: "Lootjes trekken voor een cadeau is in veel landen een traditie aan het eind van het jaar, overal met een eigen draai. Hebben we de trekking in die taal, dan brengt de naam je erheen.",
  world: [
    { name: "Wichteln", place: "Duitsland, Oostenrijk, Zwitserland", text: "De trekking is vernoemd naar de kabouters, de <em lang=\"de\">Wichtel</em>. Een geliefde variant is <em lang=\"de\">Schrottwichteln</em>: iedereen geeft het meest nutteloze ding dat hij of zij in huis heeft.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Zweden, Noord-Duitsland", text: "Vroeger klopte je ergens aan, gooide je het cadeau met een kort gedichtje naar binnen en rende je weg. In het Zweeds betekent <em lang=\"sv\">julklapp</em> nog altijd ‘kerstcadeau’.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Mikołajki", place: "Polen", text: "Op 6 december, de feestdag van Sint-Nicolaas, trekken scholen en kantoren lootjes voor een klein cadeautje.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Frankrijk", text: "Ook de Fransen zeggen Secret Santa, en de trekking is vaak in de eerste weken van december, op kantoor of voor het familiediner.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spanje", text: "Een klassieker bij etentjes aan het eind van het jaar, met collega’s of vrienden; sommige families geven elkaar cadeaus op Driekoningen, 6 januari.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brazilië", text: "Op de dag van het uitpakken beschrijft iedereen de persoon die hij of zij heeft getrokken, hint na hint, tot de groep raadt wie het is.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italië", text: "Het Italiaanse lootjes trekken, onder collega’s en vrienden. Kinderen wachten daarnaast op de Befana, die op 6 januari snoep brengt.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turkije", text: "De trekking is voor oud en nieuw in plaats van kerst: de cadeaus worden rond 31 december uitgewisseld.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipijnen", text: "Weken van kleine cadeautjes rond een thema, tot de grote dag waarop iedereen eindelijk onthult wie hij of zij had getrokken.", lang: "fil" },
    { name: "Kris Kindle", place: "Ierland", text: "De Ierse naam voor Secret Santa, op kantoor en in de familie. In het Verenigd Koninkrijk en de Verenigde Staten zeggen ze gewoon Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Wat onderzoek zegt over cadeaus",
  scienceLede: "Vier inzichten die je helpen goed te kiezen zonder te veel uit te geven.",
  science: [
    { title: "Geven maakt gelukkig", text: "In een experiment dat in 2008 in <em>Science</em> verscheen, kregen studenten 5 of 20 dollar om dezelfde dag uit te geven. Wie het aan een ander besteedde, was ’s avonds gelukkiger dan wie het aan zichzelf besteedde, en het bedrag maakte niets uit (Dunn, Aknin en Norton)." },
    { title: "Een gevraagd cadeau maakt blijer", text: "Mensen waarderen een cadeau waar ze om hebben gevraagd meer dan een verrassing, terwijl gevers het omgekeerde denken (Gino en Flynn, 2011). Daarom is er bij deze trekking ruimte voor ieders verlanglijstje." },
    { title: "De prijs telt minder dan je denkt", text: "Gevers verwachten dat een duurder cadeau meer gewaardeerd wordt; ontvangers ervaren dat niet zo (Flynn en Adams, 2009). Een klein budget, voor iedereen hetzelfde, bederft niets." },
    { title: "Belevenissen verbinden", text: "Een cadeau om te beleven (een workshop, een concert, een etentje) brengt mensen dichter bij elkaar dan een voorwerp, ook als ze het niet samen beleven, omdat het meer emoties oproept (Chan en Mogilner, 2017)." },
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
    { title: "Dodaj zasady i życzenia, jeśli trzeba", text: "Otwórz <em>Zasady</em>, żeby dwie osoby nie mogły się wylosować: para, domownicy, szef i jego zespół. W sekcji <em>Życzenia</em> wpisz, co każdy chciałby dostać: osoba, która go wylosuje, zobaczy to obok imienia." },
    { title: "Rozlosuj imiona", text: "Naciśnij <em>Losuj imiona</em>. Losowanie odbywa się w Twojej przeglądarce, a strona nie pokazuje Ci, kto kogo wylosował." },
    { title: "Wyślij każdemu jego link", text: "Przy każdym imieniu jest przycisk <em>Kopiuj</em>, a obok, zależnie od urządzenia, <em>Wyślij</em> albo WhatsApp i E-mail. Osoba otwiera link, kręci kołem i widzi jedno imię: to, które wylosowała. Imię pojawia się na zawieszce prezentowej razem z budżetem, datą i życzeniami, z przyciskiem, który dodaje wymianę do kalendarza." },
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
    { q: "Jaki budżet ustalić na mikołajki?", a: "Taki, na jaki stać wszystkich: w pracy często 30–50 zł, w rodzinie albo wśród bliskich przyjaciół trochę więcej. Ustal go przed losowaniem w sekcji Szczegóły wydarzenia: pojawi się na zawieszce każdej osoby. Zresztą droższy prezent wcale nie cieszy bardziej, jak pokazują badania na ten temat." },
    { q: "Jak każdy może napisać, co chciałby dostać?", a: "Przed losowaniem otwórz sekcję Życzenia i przy każdym imieniu wpisz kilka pomysłów: książka, herbata, rozmiar, czego lepiej unikać. Życzenia trafiają do linku osoby, która wylosuje to imię, i nigdzie indziej. Zbierz je od grupy na czacie, zanim rozlosujesz imiona." },
    { q: "Czy można dodać dzień wymiany do kalendarza?", a: "Tak. Jeśli organizator podał datę, na zawieszce każdej osoby jest przycisk Dodaj do kalendarza: plik .ics, który otworzy większość kalendarzy (Kalendarz Apple, Outlook, Kalendarz Google na komputerze), z przypomnieniem dwa dni wcześniej i prywatnym linkiem, pod którym znów zobaczysz wylosowane imię." },
    { q: "Jak zrobić losowanie mikołajkowe na odległość?", a: "Tak samo jak na miejscu: każdy dostaje link w wiadomości i sprawdza wylosowane imię u siebie w domu. Na wymianę wystarczy ustalić datę, wysłać każdy prezent prosto do osoby, która ma go dostać, i otworzyć prezenty razem podczas wideorozmowy." },
    { q: "Jak zdradzić, kto był czyim Mikołajem?", a: "Niektóre grupy nigdy tego nie zdradzają. Inne bawią się jak w Brazylii: każdy opisuje osobę, którą wylosował, wskazówka po wskazówce, aż grupa zgadnie, o kogo chodzi. Wskazówkę można też ukryć w liściku." },
    { q: "Jaki prezent mikołajkowy dla mężczyzny, a jaki dla kobiety?", a: "Zacznij od upodobań tej osoby, a nie od płci: kawa albo herbata, czytanie, gry, gotowanie, rośliny, sport. Pomysły według budżetu na tej stronie pasują do każdego. Jeśli nic nie wiesz, zapytaj dyskretnie kogoś bliskiego albo zajrzyj do życzeń wpisanych przed losowaniem." },
  ],
  ideasTitle: "Pomysły na prezent mikołajkowy według budżetu",
  ideasLede: "Pomysły, które ucieszą prawie każdego, gdy ledwo znasz obdarowaną osobę. Jeśli wpisała swoje życzenia, one mają pierwszeństwo.",
  ideas: [
    { budget: "Do 20 zł", items: ["Świąteczne czekoladki w ładnej torebce", "Mały słoik miodu albo konfitury od lokalnego producenta", "Ilustrowana kartka z prawdziwym liścikiem w środku", "Zestaw do gorącej czekolady: kakao i pianki", "Torebka nasion kwiatów albo ziół", "Bombka na choinkę dobrana do tej osoby"] },
    { budget: "Do 30 zł", items: ["Ładny notes i długopis, który dobrze pisze", "Kawa z lokalnej palarni albo dobra herbata", "Ciepłe świąteczne skarpetki", "Pierniczki albo dżem domowej roboty w ładnym słoiku", "Mały sukulent w doniczce", "Talia kart do rodzinnych rozgrywek"] },
    { budget: "Do 50 zł", items: ["Książka w miękkiej oprawie, dobrana do gustu tej osoby", "Mała gra imprezowa", "Świeca zapachowa", "Pudełko czekoladek z lokalnej manufaktury", "Kubek z zestawem herbat ziołowych", "Bilet do kina z krótkim liścikiem"] },
    { budget: "Do 100 zł", items: ["Mięciutki koc", "Butelka termiczna albo kubek termiczny", "Puzzle z 1000 elementów", "Ilustrowana książka kucharska", "Zestaw do uprawy ziół na parapecie", "Dwa bilety do kina"] },
    { budget: "Do 150 zł", items: ["Warsztaty, żeby spróbować czegoś nowego: ceramika, gotowanie, degustacja", "Duża gra planszowa", "Mały przenośny głośnik", "Lampka do czytania", "Solidna płócienna torba", "Kosz regionalnych przysmaków"] },
  ],
  ideasNote: "Bez względu na budżet dołącz liścik napisany odręcznie: często to właśnie on zostaje na dłużej.",
  colleagueTitle: "Prezent mikołajkowy dla koleżanki lub kolegi z pracy",
  colleagueLede: "Pewny wybór w pracy: prezent, który można otworzyć przy wszystkich i używać zarówno w biurze, jak i w domu.",
  colleague: [
    { budget: "Praktyczne i bezpieczne", items: ["Łatwa w uprawie roślina, na przykład epipremnum albo sukulent", "Kubek termiczny na przeciągające się zebrania", "Ładny notes i długopis, który dobrze pisze", "Zestaw herbat albo kaw", "Czekoladki albo ciastka z lokalnej cukierni", "Podstawka pod telefon albo mała lampka na biurko"] },
    { budget: "Zabawne, ale miłe", items: ["Kubek z napisem, który pasuje do tej osoby", "Zestaw przetrwania na poniedziałkowy poranek: kawa, ciastka, piłeczka antystresowa", "Okropnie kiczowate świąteczne skarpetki", "Puchar „Gwiazda zespołu” do wręczenia osobiście", "Gra karciana na przerwę na lunch", "Opaska z rogami renifera na dzień wymiany"] },
    { budget: "Lepiej unikać", items: ["Perfumy i kosmetyki: zbyt osobiste", "Ubrania, w dobrym rozmiarze… albo i nie", "Alkohol, jeśli nie wiesz, czy ta osoba pije", "Wszystko o dietach, wieku albo łysieniu", "Żarty, które śmieszą tylko Ciebie", "Prezent przechodni, który wszyscy rozpoznają"] },
  ],
  colleagueNote: "Nie znasz gustu tej osoby? Zapytaj dyskretnie kogoś, kto dobrze ją zna, albo zajrzyj do życzeń wpisanych przed losowaniem.",
  wordsTitle: "Co napisać w liściku do prezentu mikołajkowego",
  wordsLede: "Krótkie życzenia i żarty na bilecik albo zawieszkę, z podpisem „Twój Mikołaj”.",
  words: [
    { title: "Żeby zachować tajemnicę", lines: ["Znam Cię lepiej, niż myślisz. Zgadnij, kim jestem…", "Wybrany starannie i z odrobiną szpiegowania.", "Podpowiedź: mijamy się częściej, niż sądzisz."] },
    { title: "Dla kogoś z pracy", lines: ["Dziękuję za dobry humor przez cały rok. Wesołych Świąt!", "Dla osoby, dzięki której poniedziałki są trochę lżejsze.", "W biurze nie ma komina, więc musiała wystarczyć winda."] },
    { title: "Dla przyjaciół i rodziny", lines: ["Mały prezent dla kogoś, kto zajmuje wielkie miejsce w moim sercu.", "Niech te święta będą jak Ty: ciepłe i trochę szalone.", "Otwieraj ostrożnie: w środku jest dużo serca."] },
    { title: "Na wesoło", lines: ["Mikołaj nie wyrabiał, więc przekazał mi Twoją teczkę.", "Gwarancja: zwrotów brak, sympatii pod dostatkiem.", "Renifery zrobiły, co mogły. Nie miej do nich żalu."] },
  ],
  wordsNote: "Żeby nikt nie rozpoznał Twojego pisma, pisz drukowanymi literami albo wydrukuj liścik. I lepiej odpuść żarty o pieniądzach, wieku, wadze czy życiu uczuciowym.",
  themesTitle: "Sześć pomysłów na mikołajki, które zostaną w pamięci",
  themes: [
    { title: "Książkowe mikołajki", text: "Na Islandii w wigilijny wieczór, 24 grudnia, ludzie obdarowują się książkami i spędzają noc na czytaniu: to <em lang=\"is\">jólabókaflóð</em>, czyli „świąteczna powódź książek”. Każdy daje książkę, którą lubi, z liścikiem, który wyjaśnia dlaczego." },
    { title: "Własnej roboty", text: "Pierniczki, dżem, coś na drutach, rysunek, playlista: budżet prawie przestaje się liczyć, a prezentem staje się poświęcony czas." },
    { title: "Brzydki sweter", text: "Każdy daje najbardziej kiczowaty świąteczny sweter, jaki uda się znaleźć, a cała grupa zakłada je na wymianę prezentów. Wspólne zdjęcie obowiązkowe." },
    { title: "Podaruj przeżycie", text: "Warsztaty, dwa bilety do kina, wspólne śniadanie: prezenty, które się przeżywa, zbliżają bardziej niż przedmioty, jak pokazało badanie z 2017 roku (więcej niżej)." },
    { title: "Małe wyzwania, jak na Filipinach", text: "Monito Monita trwa kilka tygodni: co tydzień drobny prezent na zadany temat (coś miękkiego, coś czerwonego, coś słodkiego), a na koniec ten prawdziwy, w dniu, w którym każdy zdradza, kogo wylosował. Idealne do biura." },
    { title: "Święta z sercem", text: "Grupa może też przygotować świąteczne paczki dla osób samotnych albo w kryzysie bezdomności: coś ciepłego, coś smacznego, coś na wolny czas, kosmetyk i miły liścik, a potem zanieść je do punktu zbiórki w okolicy." },
  ],
  worldTitle: "Ta sama zabawa na całym świecie",
  worldLede: "Losowanie, komu zrobić prezent, to w wielu krajach tradycja końca roku, wszędzie z własnym akcentem. Jeśli mamy losowanie w danym języku, nazwa prowadzi do niego.",
  world: [
    { name: "Wichteln", place: "Niemcy, Austria, Szwajcaria", text: "Nazwa losowania pochodzi od skrzatów, czyli <em lang=\"de\">Wichtel</em>. Ulubiona odmiana to <em lang=\"de\">Schrottwichteln</em>: każdy daje najbardziej bezużyteczną rzecz, jaką ma w domu.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Szwecja, północne Niemcy", text: "Dawniej pukało się do drzwi, wrzucało prezent do środka z krótkim wierszykiem i uciekało. Po szwedzku <em lang=\"sv\">julklapp</em> wciąż znaczy „prezent gwiazdkowy”.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Holandia", text: "Na świętego Mikołaja, którego Holendrzy świętują 5 grudnia, każdy losuje <em lang=\"nl\">lootje</em>. Prezent przychodzi ukryty w ręcznie zrobionej „niespodziance”, z rymowanym wierszykiem o obdarowanej osobie.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Père Noël secret", place: "Francja", text: "Francuzi też mówią Secret Santa, a losowanie często odbywa się w pierwszych tygodniach grudnia, w pracy albo z myślą o rodzinnej kolacji.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Hiszpania", text: "Stały punkt firmowych i przyjacielskich kolacji na koniec roku; niektóre rodziny wymieniają się prezentami w święto Trzech Króli, 6 stycznia.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brazylia", text: "W dniu wymiany każdy opisuje osobę, którą wylosował, wskazówka po wskazówce, aż grupa zgadnie, o kogo chodzi.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Włochy", text: "Włoski Tajny Mikołaj, w pracy i wśród przyjaciół. Dzieci czekają też na Befanę, która 6 stycznia przynosi słodycze.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turcja", text: "Losuje się na Nowy Rok, a nie na Boże Narodzenie: prezenty wręcza się około 31 grudnia.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipiny", text: "Kilka tygodni drobnych prezentów na określony temat przed wielkim dniem, kiedy każdy w końcu zdradza, kogo wylosował.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlandia", text: "Irlandzka nazwa Secret Santa, w pracy i w rodzinie. W Wielkiej Brytanii i w Stanach Zjednoczonych mówi się po prostu Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Co badania mówią o prezentach",
  scienceLede: "Cztery wnioski, które pomagają dobrze wybrać i nie wydać za dużo.",
  science: [
    { title: "Dawanie uszczęśliwia", text: "W eksperymencie opublikowanym w czasopiśmie <em>Science</em> w 2008 roku studenci dostawali 5 lub 20 dolarów do wydania tego samego dnia. Ci, którzy wydali je na kogoś innego, byli wieczorem szczęśliwsi od tych, którzy wydali je na siebie, a kwota nie miała znaczenia (Dunn, Aknin i Norton)." },
    { title: "Prezent z listy życzeń cieszy bardziej", text: "Bardziej cieszy prezent, o który się prosiło, niż niespodzianka, choć dający myślą odwrotnie (Gino i Flynn, 2011). Dlatego w tym losowaniu jest miejsce na życzenia każdego." },
    { title: "Cena liczy się mniej, niż myślisz", text: "Dający spodziewają się, że droższy prezent zostanie bardziej doceniony; obdarowani wcale tego tak nie odczuwają (Flynn i Adams, 2009). Mały budżet, taki sam dla wszystkich, niczego nie psuje." },
    { title: "Przeżycia zbliżają", text: "Prezent, który się przeżywa (warsztaty, koncert, kolacja), zbliża bardziej niż przedmiot, nawet gdy nie przeżywa się go razem, bo budzi więcej emocji (Chan i Mogilner, 2017)." },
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
    { title: "Gerekirse kural ve dilek ekle", text: "Belirli iki kişinin birbirini çekmesini önlemek için <em>Kurallar</em> bölümünü aç: çiftler, aynı evde yaşayanlar, bir yönetici ve ekibi. <em>Dilekler</em> bölümüne de herkesin ne almak istediğini yaz: o kişiyi çeken kişi bunu ismin yanında görür." },
    { title: "Çekilişi yap", text: "<em>Çekilişi yap</em> düğmesine bas. Çekiliş tarayıcında yapılır ve sayfa sana kimin kime hediye alacağını göstermez." },
    { title: "Herkese kendi bağlantısını gönder", text: "Her ismin yanında <em>Kopyala</em> düğmesi, cihazına göre de <em>Gönder</em> ya da WhatsApp ve E-posta düğmeleri bulunur. Bağlantıyı açan kişi çarkı çevirir ve yalnızca kendisine çıkan ismi görür. İsim, bütçeyi, tarihi ve dilekleri hatırlatan bir hediye etiketinde çıkar; yanında tarihi takvime eklemek için bir düğme de vardır." },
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
    { q: "Yılbaşı çekilişinde bütçe ne kadar olmalı?", a: "Herkesin rahatça ayırabileceği bir tutar: iş arkadaşları arasında çoğu zaman 250–500 TL, ailede ya da yakın arkadaşlar arasında biraz daha fazla. Bütçeyi çekilişten önce Etkinlik bilgileri bölümüne yaz: herkesin hediye etiketinde görünür. Üstelik bu konudaki araştırmalara göre daha pahalı bir hediye daha çok sevindirmez." },
    { q: "Herkes ne istediğini nasıl söyleyebilir?", a: "Çekilişten önce Dilekler bölümünü aç ve her ismin yanına birkaç fikir yaz: bir kitap, çay, beden, kaçınılacak şeyler. Bu dilekler yalnızca o ismi çeken kişinin bağlantısında yer alır, başka hiçbir yerde değil. Çekilişi yapmadan önce dilekleri grubun sohbetinde sor." },
    { q: "Hediyeleşme tarihini takvimime ekleyebilir miyim?", a: "Evet. Düzenleyen kişi bir tarih girdiyse herkesin hediye etiketinde Takvimime ekle düğmesi çıkar. Bu düğme, çoğu takvimin açabildiği bir .ics dosyası verir (Apple Takvim, Outlook, bilgisayarda Google Takvim); dosyada iki gün önceden bir hatırlatma ve sana çıkan ismi yeniden görmen için özel bağlantın da bulunur." },
    { q: "Uzaktan yılbaşı çekilişi nasıl yapılır?", a: "Yüz yüze çekilişteki gibi: herkes bağlantısını mesajla alır ve kendisine çıkan ismi evinden görür. Hediyeleşme için bir tarih belirlemek, her hediyeyi alacak kişinin adresine göndermek ve hepsini görüntülü görüşmede birlikte açmak yeterli." },
    { q: "Kimin kimi çektiği nasıl açıklanır?", a: "Bazı gruplar bunu hiç açıklamaz. Bazıları ise Brezilya usulü oynar: herkes kendisine çıkan kişiyi ipucu üstüne ipucu vererek anlatır ve bu, grup kim olduğunu bulana kadar sürer. Notunun içine bir ipucu da saklayabilirsin." },
    { q: "Yılbaşı çekilişinde erkeğe ya da kadına ne hediye alınır?", a: "Cinsiyetinden çok zevklerinden yola çık: kahve ya da çay, kitap, oyunlar, yemek, bitkiler, spor. Bu sayfadaki bütçeye göre fikirler herkese uyar. Hiçbir şey bilmiyorsan ona yakın birine çaktırmadan sor ya da çekilişten önce yazılan dileklere bak." },
  ],
  ideasTitle: "Bütçeye göre yılbaşı çekilişi hediye önerileri",
  ideasLede: "Kişiyi pek tanımadığında işe yarayan, neredeyse herkesi sevindiren fikirler. Dileklerini yazdıysa önce onlara bak.",
  ideas: [
    { budget: "150 TL’ye kadar", items: ["Şirin bir kesede yılbaşı çikolataları", "Küçük bir kavanoz reçel ya da pekmez", "İçine gerçek bir not yazılmış resimli bir kart", "Esprili bir anahtarlık", "Bir paket çiçek ya da aromatik bitki tohumu", "Ona yakışacak bir yılbaşı ağacı süsü"] },
    { budget: "250 TL’ye kadar", items: ["Güzel bir defter ve iyi yazan bir kalem", "Taze çekilmiş Türk kahvesi ya da güzel bir çay", "Sıcacık yılbaşı çorapları", "Ev yapımı kurabiye ya da reçel, şık bir kavanozda", "Saksıda küçük bir sukulent", "Ailece oynamak için bir deste iskambil kâğıdı"] },
    { budget: "500 TL’ye kadar", items: ["Zevkine göre seçilmiş bir cep kitabı", "Grupla oynanacak küçük bir kutu oyunu", "Kokulu bir mum", "Bir kutu lokum ya da el yapımı çikolata", "Bitki çaylarıyla birlikte bir kupa", "Bir sinema bileti ve yanında küçük bir not"] },
    { budget: "1.000 TL’ye kadar", items: ["Yumuşacık bir battaniye", "Bir termos ya da termos bardak", "1.000 parçalık bir yapboz", "Resimli bir yemek kitabı", "Pencere önünde aromatik bitki yetiştirmek için bir set", "İki sinema bileti"] },
    { budget: "1.500 TL’ye kadar", items: ["Yeni bir şey denemek için bir atölye: seramik, yemek, tadım", "Büyük bir kutu oyunu", "Küçük, taşınabilir bir hoparlör", "Bir okuma lambası", "Sağlam bir bez çanta", "Memleketinin lezzetleriyle dolu bir kutu"] },
  ],
  ideasNote: "Bütçe ne olursa olsun, elle yazılmış bir not ekle: çoğu zaman saklanan odur.",
  colleagueTitle: "İş arkadaşına yılbaşı hediyesi: çekiliş için öneriler",
  colleagueLede: "Ofiste en sağlam seçim: herkesin önünde açılabilen, hem işte hem evde kullanılabilen bir hediye.",
  colleague: [
    { budget: "Kullanışlı ve garanti", items: ["Bakımı kolay bir bitki, örneğin salon sarmaşığı ya da sukulent", "Uzayan toplantılar için bir termos bardak", "Güzel bir defter ve iyi yazan bir kalem", "Çay ya da kahve çeşitleri", "El yapımı çikolata ya da kurabiye", "Bir telefon standı ya da küçük bir masa lambası"] },
    { budget: "Eğlenceli ama nazik", items: ["Üzerinde tam ona göre bir söz yazan bir kupa", "Pazartesi sabahı hayatta kalma kiti: kahve, kurabiye, stres topu", "Rengârenk, abartılı yılbaşı çorapları", "Kendi elinle vereceğin bir “Yılın İş Arkadaşı” ödülü", "Öğle arası için bir kart oyunu", "Hediyeleşme gününde takılacak geyik boynuzlu taç"] },
    { budget: "Kaçınılması gerekenler", items: ["Parfüm ve kozmetik: fazla kişisel", "Kıyafet: beden tutar… ya da tutmaz", "Alkol, içip içmediğini bilmiyorsan", "Diyet, yaş ya da saç dökülmesiyle ilgili her şey", "Bir tek senin güldüğün şakalar", "Herkesin tanıyacağı, elden ele dolaşmış bir hediye"] },
  ],
  colleagueNote: "Zevklerini bilmiyor musun? Ona yakın bir iş arkadaşına çaktırmadan sor ya da çekilişten önce yazılan dileklere bak.",
  wordsTitle: "Yılbaşı hediye notu: karta ne yazılır?",
  wordsLede: "Karta ya da hediye etiketine yazabileceğin birkaç satır; altına da “Gizli Noel Baban” diye imza at.",
  words: [
    { title: "Gizem sürsün diye", lines: ["Seni sandığından daha iyi tanıyorum. Bil bakalım ben kimim…", "Özenle seçildi, biraz da casusluk yapılarak.", "İpucu: düşündüğünden çok daha sık karşılaşıyoruz."] },
    { title: "İş arkadaşı için", lines: ["Yıl boyu güler yüzün için teşekkürler. Mutlu yıllar!", "Pazartesileri biraz daha çekilir kılan kişiye.", "Ofiste baca yok, ben de asansörle geldim. Nice yıllara!"] },
    { title: "Arkadaşlar ve aile için", lines: ["Kalbimde kocaman yeri olan birine küçük bir hediye.", "Yeni yılın tıpkı senin gibi olsun: sıcacık ve biraz çılgın.", "Yavaşça aç: içinde bolca sevgi var."] },
    { title: "Güldürmek için", lines: ["Noel Baba’nın işi başından aşkındı, senin dosyanı bana devretti.", "Garanti: iade yok, sevgi bol.", "Ren geyikleri ellerinden geleni yaptı. Onlara kızma."] },
  ],
  wordsNote: "Kim olduğun anlaşılmasın istiyorsan büyük harflerle yaz ya da notu yazıcıdan çıkar. Para, yaş, kilo ya da aşk hayatı üzerine şakalardan da uzak dur.",
  themesTitle: "Akılda kalan bir yılbaşı çekilişi için altı fikir",
  themes: [
    { title: "Kitap çekilişi", text: "İzlanda’da insanlar 24 Aralık akşamı birbirine kitap hediye eder ve geceyi kitap okuyarak geçirir: buna <em lang=\"is\">jólabókaflóð</em>, yani “Noel kitap seli” denir. Herkes sevdiği bir kitabı, nedenini anlatan bir notla birlikte hediye eder." },
    { title: "El yapımı", text: "Kurabiye, reçel, örgü, bir çizim, bir çalma listesi: bütçe neredeyse önemini yitirir, asıl hediye ona ayrılan zamandır." },
    { title: "Çirkin kazak", text: "Herkes bulabildiği en abartılı yılbaşı kazağını hediye eder, bütün grup da hediyeleşmede bu kazakları giyer. Grup fotoğrafını sakın unutma." },
    { title: "Bir deneyim hediye et", text: "Bir atölye, iki sinema bileti, birlikte yapılacak bir kahvaltı: 2017 tarihli bir araştırmaya göre yaşanan hediyeler insanları eşyalardan daha çok yakınlaştırır (aşağıya bak)." },
    { title: "Filipinler usulü küçük görevler", text: "Monito Monita birkaç hafta sürer: her hafta bir temaya uygun küçük bir hediye (yumuşak bir şey, kırmızı bir şey, tatlı bir şey), sonra da herkesin kimi çektiğini açıkladığı gün asıl hediye verilir. Ofiste harika olur." },
    { title: "Yılbaşında iyilik", text: "Grup, yalnız yaşayanlar ya da sokakta kalanlar için yılbaşı kutuları da hazırlayabilir: sıcak tutan bir şey, lezzetli bir şey, vakit geçirmelik bir şey, bir kişisel bakım ürünü ve güzel bir not. Kutuları yakınındaki bir toplama noktasına bırakman yeterli." },
  ],
  worldTitle: "Dünyanın dört bir yanında aynı oyun",
  worldLede: "Kime hediye alınacağını kurayla belirlemek birçok ülkede bir yıl sonu geleneğidir ve her ülke buna kendi dokunuşunu katar. O dilde çekilişimiz varsa isim seni oraya götürür.",
  world: [
    { name: "Wichteln", place: "Almanya, Avusturya, İsviçre", text: "Çekiliş adını cücelerden alır: Almancada onlara <em lang=\"de\">Wichtel</em> denir. Çok sevilen bir çeşidi de <em lang=\"de\">Schrottwichteln</em>: herkes evindeki en işe yaramaz eşyayı hediye eder.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "İsveç, Kuzey Almanya", text: "Eskiden bir kapıyı çalar, hediyeyi kısa bir şiirle içeri atar ve kaçarlardı. İsveççede <em lang=\"sv\">julklapp</em> hâlâ “Noel hediyesi” anlamına gelir.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Hollanda", text: "5 Aralık’taki Aziz Nikolaos kutlaması için herkes bir <em lang=\"nl\">lootje</em> çeker. Hediye, el yapımı bir sürpriz paketin içine gizlenir ve kişi hakkında kafiyeli bir şiirle birlikte verilir.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polonya", text: "6 Aralık’ta, Aziz Nikolaos Günü’nde, okullarda ve iş yerlerinde küçük bir hediye için kura çekilir.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Fransa", text: "Fransızlar da Secret Santa der; çekiliş çoğu zaman aralığın ilk haftalarında, iş yerinde ya da aile yemeği için yapılır.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "İspanya", text: "İş arkadaşları ya da dostlarla yapılan yıl sonu yemeklerinin klasiği; bazı aileler 6 Ocak’ta, Üç Kral Günü’nde hediyeleşir.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brezilya", text: "Hediyeleşme günü herkes kendisine çıkan kişiyi ipucu üstüne ipucu vererek anlatır ve bu, grup kim olduğunu bulana kadar sürer.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "İtalya", text: "İtalya’nın gizli Noel Baba’sı; iş arkadaşları ve dostlar arasında yapılır. Çocuklar ayrıca 6 Ocak’ta şeker getiren Befana’yı bekler.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Monito Monita", place: "Filipinler", text: "Büyük günden önce haftalarca temalı küçük hediyeler verilir; o gün herkes sonunda kimi çektiğini açıklar.", lang: "fil" },
    { name: "Kris Kindle", place: "İrlanda", text: "Secret Santa’nın İrlanda’daki adı; iş yerinde de ailede de kullanılır. Birleşik Krallık’ta ve ABD’de ise kısaca Secret Santa denir.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Araştırmalar hediyeler hakkında ne diyor?",
  scienceLede: "Fazla harcamadan doğru seçim yapmana yardım eden dört bulgu.",
  science: [
    { title: "Vermek mutlu eder", text: "2008’de <em>Science</em> dergisinde yayımlanan bir deneyde öğrencilere o gün harcamaları için 5 ya da 20 dolar verildi. Parayı başkası için harcayanlar akşam, kendileri için harcayanlardan daha mutluydu; miktarın ise hiçbir etkisi olmadı (Dunn, Aknin ve Norton)." },
    { title: "İstenen hediye daha çok sevindirir", text: "İnsanlar, istedikleri bir hediyeyi sürprizden daha çok sever; hediye verenler ise tam tersini düşünür (Gino ve Flynn, 2011). Bu çekilişte herkesin dileklerine yer ayrılmasının nedeni de bu." },
    { title: "Fiyat sandığından daha az önemli", text: "Hediye verenler, daha pahalı bir hediyenin daha çok beğenileceğini düşünür; alanlar ise bunu öyle hissetmez (Flynn ve Adams, 2009). Herkes için aynı, küçük bir bütçe hiçbir şeyi bozmaz." },
    { title: "Anlar insanları yakınlaştırır", text: "Bir deneyim hediyesi (bir atölye, bir konser, bir yemek), birlikte yaşanmasa bile insanları bir eşyadan daha çok yakınlaştırır, çünkü daha fazla duygu uyandırır (Chan ve Mogilner, 2017)." },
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
const ru: SantaPage = { ...en, lang: "ru", locale: "ru_RU", hreflang: "ru", path: "/tainyi-santa" };
// </santa-lang ru>

// <santa-lang uk> Ukrainian
const uk: SantaPage = { ...en, lang: "uk", locale: "uk_UA", hreflang: "uk", path: "/taiemnyi-santa" };
// </santa-lang uk>

// <santa-lang cs> Czech
// Czech: people say "tajný Santa" (tajného Santy, tajnému Santovi, tajného
// Santu) or simply Secret Santa, mostly for the office; at home the presents
// come from Ježíšek on Štědrý den, 24 December. Polite "vy", and nothing said
// in the past tense about "you" (it would need a gender); the lines to write
// on the card use "ty", as cards between colleagues and friends do. „…“
// quotation marks; budgets in Kč; a no-break space after the one-letter
// prepositions and conjunctions (v, k, s, z, o, u, a, i), inside "300 Kč" and
// "24. prosince".
const cs: SantaPage = {
  lang: "cs",
  locale: "cs_CZ",
  hreflang: "cs",
  path: "/tajny-santa",
  title: "Tajný Santa: losování online, zdarma a bez e-mailu",
  description:
    "Tajný Santa (Secret Santa) online: napište jména, přidejte výjimky a pošlete každému soukromý odkaz. Kolo mu ukáže, komu dá dárek. Zdarma a bez registrace.",
  h1: "Tajný Santa",
  h1Sub: "Losování online: soukromý odkaz pro každého, bez e-mailu a registrace",
  homeLabel: "Domů",
  crumb: "Tajný Santa",
  stepsTitle: "Jak na losování tajného Santy",
  steps: [
    { title: "Napište jména", text: "Jedno na řádek, aspoň tři lidé. Kolo se plní, zatímco píšete." },
    { title: "Podle potřeby přidejte pravidla a přání", text: "Otevřete <em>Pravidla</em>, aby si dva lidé nemohli vylosovat jeden druhého: pár, spolubydlící, vedoucí a jeho tým. V části <em>Přání</em> napište, co by si kdo přál: kdo ho vylosuje, uvidí to u jeho jména." },
    { title: "Vylosujte jména", text: "Klikněte na <em>Losovat jména</em>. Losování proběhne ve vašem prohlížeči a stránka vám neukáže, kdo komu dává dárek." },
    { title: "Pošlete každému jeho odkaz", text: "U každého jména je tlačítko <em>Kopírovat</em> a podle zařízení také <em>Poslat</em>, nebo WhatsApp a E-mail. Každý otevře svůj odkaz, zatočí kolem a uvidí jediné jméno, které si vylosoval, na dárkové visačce s rozpočtem, datem a přáním. Tlačítkem si pak může den předávání přidat do kalendáře." },
  ],
  factsTitle: "Jak tento tajný Santa funguje",
  factsLede: "Co se stane, když kliknete na Losovat jména.",
  facts: [
    { title: "Férové míchání", text: "Jména zamíchá <code>crypto.getRandomValues()</code>, kryptografický generátor vašeho prohlížeče. Platí první zamíchání, které splní všechna pravidla, takže každé platné losování má stejnou šanci. Nikdo si nevylosuje sám sebe." },
    { title: "Žádný účet, žádné e-mailové adresy", text: "Od nikoho nesbíráte e-mailovou adresu. Každý dostane svůj odkaz přes aplikaci, kterou skupina už používá: WhatsApp, SMS, e-mail nebo pracovní chat." },
    { title: "Jméno putuje v odkazu", text: "Všechno, co odkaz ukazuje, je zapsané přímo v něm, za znakem #: jméno toho, komu odkaz patří, jméno, které si vylosoval, ostatní jména na jeho kole a podrobnosti o akci. Prohlížeče tuto část adresy nikdy neposílají na server. Náš server jména nedostává." },
    { title: "Uloženo ve vašem prohlížeči", text: "Skupina i losování zůstávají v paměti tohoto prohlížeče, takže se můžete vrátit a odkaz zkopírovat znovu. <em>Začít znovu</em> je smaže." },
  ],
  seeTitle: "Vidí organizátor, kdo si koho vylosoval?",
  see: [
    "Jen pokud chce. Seznam odkazů ukazuje jména a tlačítka, nikdy vylosovaná jména, a každý odkaz je zakódovaný, takže jméno v adrese nepřečtete. Jenže odkaz je klíč, ne trezor: kdo ho otevře, uvidí jméno, které obsahuje, organizátor nevyjímaje. Pokud se losování účastníte i vy, rozešlete odkazy bez otevírání a otevřete jen ten svůj.",
    "Někdo odstoupil nebo ztratil odkaz? <em>Zobrazit, kdo komu dává dárek</em> po upozornění ukáže celé losování.",
  ],
  faqTitle: "Otázky k tajnému Santovi",
  faq: [
    { q: "Jak udělat tajného Santu online bez e-mailu?", a: "Napište jména a klikněte na Losovat jména. Stránka losuje ve vašem prohlížeči a dá vám soukromý odkaz pro každého. Odkazy pak rozešlete přes WhatsApp, SMS nebo e-mail. Nikdo si nezakládá účet a nikdo nezadává e-mailovou adresu." },
    { q: "Může se organizátor zúčastnit, aniž by věděl, kdo komu dává dárek?", a: "Ano. Stránka vám nikdy neukáže, kdo komu dává dárek, pokud o to nepožádáte. Každý odkaz pošlete bez otevírání a otevřete jen ten svůj: uvidíte jediné jméno, které vám padlo, stejně jako ostatní." },
    { q: "Dá se zabránit tomu, aby si páry nebo příbuzní vylosovali navzájem?", a: "Ano. Otevřete Pravidla, vyberte dva lidi a přidejte pravidlo. Ve výchozím nastavení platí oběma směry. Pokud pravidla losování znemožní, například u tří lidí, z nichž dva tvoří pár, stránka vás upozorní." },
    { q: "Je losování opravdu náhodné?", a: "Ano. Jména míchá crypto.getRandomValues(), kryptografický generátor prohlížeče, a platí první zamíchání, které splní všechna pravidla: každé platné losování má stejnou šanci. Když jsou pravidla tak přísná, že téměř žádné zamíchání neprojde, losování se místo toho skládá člověk po člověku, stále náhodně." },
    { q: "Co když někdo ztratí svůj odkaz?", a: "Otevřete tuto stránku znovu v prohlížeči, ve kterém losování proběhlo: na kartě Odkazy jsou pořád všechny odkazy a jeho odkaz můžete zkopírovat znovu. Odkaz konkrétního člověka se nezmění, dokud nebudete losovat znovu." },
    { q: "Kolik lidí se může zúčastnit?", a: "Od 3 do 100. Ve dvou není co tajit: každý by věděl, kdo má jeho jméno." },
    { q: "Vyprší platnost odkazů? Ukládají se jména na server?", a: "Ne a ne. Odkaz nese vlastní údaje a funguje, dokud tato stránka existuje. Jména zůstávají ve vašem prohlížeči a v odkazech, které posíláte; na náš server se neposílají." },
    { q: "Jaký rozpočet zvolit pro tajného Santu?", a: "Částku, kterou si může dovolit každý: mezi kolegy často 200 až 300 Kč, v rodině nebo mezi blízkými přáteli o něco víc. Stanovte ji před losováním v části Podrobnosti o akci: zobrazí se na visačce každého účastníka. Dražší dárek navíc podle výzkumů nepotěší víc." },
    { q: "Jak může každý říct, co by si přál?", a: "Před losováním otevřete Přání a ke každému jménu napište pár nápadů: knížku, čaj, velikost, co raději ne. Přání putují jen v odkazu toho, kdo si dané jméno vylosuje, a nikde jinde. Zeptejte se na ně skupiny v chatu ještě před losováním." },
    { q: "Dá se datum předávání přidat do kalendáře?", a: "Ano. Pokud organizátor zadal datum, nabízí visačka každého tlačítko Přidat do kalendáře: soubor .ics, který otevře většina kalendářů (Apple Kalendář, Outlook, Google Kalendář v počítači), s připomínkou dva dny předem a se soukromým odkazem, přes který své jméno najdete znovu." },
    { q: "Jak uspořádat tajného Santu na dálku?", a: "Stejně jako naživo: každý dostane odkaz zprávou a své jméno uvidí z domova. Pro předávání stanovte datum, nechte každý dárek doručit domů tomu, kdo ho má dostat, a rozbalte je společně na videohovoru." },
    { q: "Co je tajný Santa?", a: "Předvánoční výměna dárků: každý si vylosuje jméno někoho ze skupiny a dá mu dárek, aniž by prozradil, že je od něj. Rozpočet je pro všechny stejný a v den předávání se někdy prozradí, kdo byl čí tajný Santa. Hře se říká také Secret Santa." },
    { q: "Jak zorganizovat tajného Santu v práci?", a: "Navrhněte ho pár týdnů před svátky, domluvte se na rozpočtu a datu a pak vylosujte jména tady: každý dostane soukromý odkaz přes týmový chat. V den předávání se dárky položí pod stromeček nebo se předají osobně, s přáníčkem." },
    { q: "Jak prozradit, kdo byl čí tajný Santa?", a: "Některé skupiny to neprozradí nikdy. Jiné hrají po brazilsku: každý popisuje toho, koho si vylosoval, nápovědu po nápovědě, dokud skupina neuhodne, o koho jde. Nápovědu můžete schovat i do přáníčka." },
    { q: "Jaký dárek k tajnému Santovi vybrat pro muže a jaký pro ženu?", a: "Vycházejte z koníčků, ne z pohlaví: káva nebo čaj, čtení, hry, vaření, rostliny, sport. Nápady podle rozpočtu na této stránce se hodí pro každého. Pokud o dotyčném nic nevíte, nenápadně se zeptejte někoho, kdo ho dobře zná, nebo si přečtěte přání napsaná před losováním." },
  ],
  ideasTitle: "Tipy na dárky k tajnému Santovi podle rozpočtu",
  ideasLede: "Velké dárky nosí Ježíšek na Štědrý den, 24. prosince. Od tajného Santy stačí drobnost: tyhle nápady potěší skoro každého, i když obdarovaného moc neznáte. Pokud napsal přání, mají přednost.",
  ideas: [
    { budget: "Do 100 Kč", items: ["Vánoční čokoládky v pěkném sáčku", "Sklenička medu nebo marmelády od místního výrobce", "Ilustrované přáníčko se skutečným vzkazem", "Domácí vánoční cukroví", "Sáček semínek květin nebo bylinek", "Ozdoba na stromeček vybraná přesně pro něj"] },
    { budget: "Do 200 Kč", items: ["Pěkný zápisník a pero, které dobře píše", "Čaj nebo káva z místní pražírny", "Teplé vánoční ponožky", "Domácí sušenky nebo marmeláda v hezké sklenici", "Malý sukulent v květináči", "Balíček karet na rodinné hraní"] },
    { budget: "Do 300 Kč", items: ["Knížka v měkké vazbě podle jeho vkusu", "Malá společenská hra", "Vonná svíčka", "Bonboniéra od místního čokoládovníka", "Hrnek a výběr bylinných čajů", "Lístek do kina, s přáníčkem"] },
    { budget: "Do 500 Kč", items: ["Hebká deka", "Termoska nebo termohrnek", "Puzzle s 1 000 dílky", "Ilustrovaná kuchařka", "Sada na pěstování bylinek za oknem", "Dva lístky do kina"] },
    { budget: "Do 1 000 Kč", items: ["Kurz na vyzkoušení: keramika, vaření, degustace", "Velká společenská hra", "Malý přenosný reproduktor", "Lampička na čtení", "Pevná plátěná taška", "Balíček dobrot z jeho kraje"] },
  ],
  ideasNote: "A ať je rozpočet jakýkoli, přidejte pár slov psaných rukou: ta si lidé často schovají.",
  colleagueTitle: "Tipy na dárky pro kolegu nebo kolegyni",
  colleagueLede: "Jistota v práci: dárek, který se dá rozbalit před všemi a použít v kanceláři i doma.",
  colleague: [
    { budget: "Užitečné a bezpečné", items: ["Nenáročná pokojová rostlina, třeba potos nebo sukulent", "Termohrnek na porady, které se táhnou", "Pěkný zápisník a pero, které dobře píše", "Výběr čajů nebo káv", "Čokoláda nebo sušenky od místního výrobce", "Stojánek na telefon nebo malá stolní lampička"] },
    { budget: "Vtipné, ale milé", items: ["Hrnek s nápisem, který k němu sedí", "Balíček pro přežití pondělního rána: káva, sušenky, antistresový míček", "Krásně kýčovité vánoční ponožky", "Trofej „Kolega roku“, kterou mu předáte osobně", "Společenská hra na polední pauzu", "Čelenka se sobími parůžky na den předávání"] },
    { budget: "Raději ne", items: ["Parfémy a kosmetika: příliš osobní", "Oblečení, ve správné velikosti… nebo taky ne", "Alkohol, pokud nevíte, že pije", "Cokoli o dietách, věku nebo plešatění", "Vtipy, které baví jen vás", "Loňský dárek, který někdo pozná"] },
  ],
  colleagueNote: "Neznáte jeho vkus? Nenápadně se zeptejte blízkého kolegy, nebo si přečtěte přání napsaná před losováním.",
  wordsTitle: "Co napsat na přáníčko k dárku",
  wordsLede: "Pár řádků na přáníčko nebo visačku dárku, s podpisem „Tvůj tajný Santa“.",
  words: [
    { title: "Aby tajemství vydrželo", lines: ["Znám tě líp, než si myslíš. Hádej, kdo jsem…", "Tenhle dárek byl vybraný pečlivě a s trochou špionáže.", "Podpis: někdo, koho potkáváš častěji, než tušíš."] },
    { title: "Pro kolegu", lines: ["Díky za dobrou náladu po celý rok. Veselé Vánoce!", "Pro toho, kdo dělá pondělky o kousek snesitelnější.", "V kanceláři nemáme komín, tak dárek přijel výtahem. Krásné svátky!"] },
    { title: "Pro kamaráda nebo rodinu", lines: ["Malý dárek pro někoho, kdo má v mém srdci velké místo.", "Ať jsou tvoje Vánoce jako ty: hřejivé a trochu bláznivé.", "Rozbaluj opatrně: je v tom spousta lásky."] },
    { title: "Pro zasmání", lines: ["Ježíšek toho měl moc, tak tvou složku předal mně.", "Záruka: peníze nevracíme, zato láska je stoprocentní.", "Moji sobi se snažili, jak mohli. Nezlob se na ně."] },
  ],
  wordsNote: "Chcete-li zůstat v anonymitě, pište tiskacím písmem nebo vzkaz vytiskněte. A vynechte vtipy o penězích, věku, váze nebo milostném životě.",
  themesTitle: "Šest nápadů na tajného Santu, na kterého se nezapomíná",
  themes: [
    { title: "Knižní tajný Santa", text: "Na Islandu si lidé na Štědrý večer, 24. prosince, dávají knihy a pak celou noc čtou: říká se tomu <em lang=\"is\">jólabókaflóð</em>, vánoční záplava knih. Každý daruje knihu, která ho bavila, s pár slovy o tom, proč." },
    { title: "Domácí výroba", text: "Cukroví, marmeláda, pletení, kresba, seznam skladeb: na rozpočtu skoro nezáleží, dárek dělá čas, který mu věnujete." },
    { title: "Ošklivý svetr", text: "Každý daruje ten nejkýčovitější vánoční svetr, jaký najde, a celá skupina si je na předávání oblékne. Nezapomeňte na společnou fotku." },
    { title: "Zážitek místo věci", text: "Kurz, dva lístky do kina, snídaně ve dvou: zážitky lidi sblíží víc než věci, podle studie z roku 2017 (viz níže)." },
    { title: "Malé výzvy jako na Filipínách", text: "Monito Monita trvá několik týdnů: každý týden malý dárek na dané téma (něco měkkého, něco červeného, něco sladkého) a nakonec ten pravý dárek v den, kdy každý prozradí, koho si vylosoval. Ideální do práce." },
    { title: "Vánoce, které pomáhají", text: "Skupina může také naplnit vánoční krabice pro lidi, kteří jsou sami nebo bez domova: něco teplého, něco dobrého, něco pro zábavu, něco z drogerie a milý vzkaz. Krabice pak odneste na sběrné místo ve svém okolí." },
  ],
  worldTitle: "Stejná hra po celém světě",
  worldLede: "Losovat, komu dát dárek, je předvánoční zvyk v mnoha zemích a každá země si ho upravila po svém. Kde máme losování v daném jazyce, vede na něj odkaz v názvu.",
  world: [
    { name: "Wichteln", place: "Německo, Rakousko, Švýcarsko", text: "Losování je pojmenované po skřítcích, <em lang=\"de\">Wichtel</em>. Oblíbenou variantou je <em lang=\"de\">Schrottwichteln</em>: každý daruje tu nejzbytečnější věc, kterou doma má.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Švédsko, severní Německo", text: "Kdysi se zaklepalo na dveře, dárek se s krátkou básničkou hodil dovnitř a dárce utekl. Ve švédštině <em lang=\"sv\">julklapp</em> dodnes znamená vánoční dárek.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Nizozemsko", text: "Na svatého Mikuláše, 5. prosince, si každý vylosuje „lootje“. Dárek přijde schovaný v ručně vyrobeném „surprise“ a s rýmovanou básní o obdarovaném.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polsko", text: "V den svatého Mikuláše, 6. prosince, se ve školách a kancelářích losuje, kdo komu dá malý dárek.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Francie", text: "Francouzi také říkají Secret Santa a losuje se často během prvních prosincových týdnů, v práci nebo na rodinnou večeři.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Španělsko", text: "Klasika předvánočních večeří s kolegy nebo s přáteli; některé rodiny si dávají dárky na Tři krále, 6. ledna.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brazílie", text: "V den předávání každý popisuje toho, koho si vylosoval, nápovědu po nápovědě, dokud skupina neuhodne, o koho jde.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Itálie", text: "Italský tajný Santa, mezi kolegy i přáteli. Děti navíc čekají na Befanu, která 6. ledna nosí sladkosti.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turecko", text: "Losuje se na Nový rok, ne na Vánoce: dárky se předávají kolem 31. prosince.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipíny", text: "Několik týdnů malých dárků na různá témata před velkým dnem, kdy každý konečně prozradí, koho si vylosoval.", lang: "fil" },
    { name: "Kris Kindle", place: "Irsko", text: "Irský název pro Secret Santa, v práci i v rodině. Ve Spojeném království a v USA se říká prostě Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Co o dárcích říká výzkum",
  scienceLede: "Čtyři zjištění, která pomáhají dobře vybrat a zbytečně neutrácet.",
  science: [
    { title: "Kdo dává, je šťastnější", text: "V experimentu, který v roce 2008 vyšel v časopise <em>Science</em>, dostali studenti 5 nebo 20 dolarů, které měli ten den utratit. Ti, kdo je utratili za někoho jiného, byli večer šťastnější než ti, kdo je utratili za sebe, a na výši částky nezáleželo (Dunn, Aknin a Norton)." },
    { title: "Dárek na přání potěší víc", text: "Lidé si víc cení dárku, o který požádali, než překvapení, zatímco dárci si myslí opak (Gino a Flynn, 2011). Proto má v tomto losování místo i přání každého." },
    { title: "Cena hraje menší roli, než si myslíme", text: "Dárci čekají, že dražší dárek bude víc oceněn; obdarovaní to tak necítí (Flynn a Adams, 2009). Malý rozpočet, stejný pro všechny, nic nezkazí." },
    { title: "Zážitky sbližují", text: "Darovaný zážitek (kurz, koncert, jídlo) sblíží lidi víc než věc, i když ho neprožijí spolu, protože vyvolá silnější emoce (Chan a Mogilner, 2017)." },
  ],
  linksTitle: "Další nástroje",
  links: [
    { href: "/cs", title: "Kolo štěstí online", desc: "Jakýkoli seznam, jeden nebo více vítězů." },
    { href: "/templates/christmas-gift-wheel", title: "Vánoční kolo dárků", desc: "Nevíte, co koupit? Zatočte a máte nápad (anglicky)." },
  ],
};
// </santa-lang cs>

// <santa-lang sv> Swedish
// Swedish: "hemlig tomte" is the usual name (people also say Secret Santa);
// the draw is a "lottning" and the gifts are opened on julafton, 24 December.
// The julklappsrim, the little rhyme on the parcel that hints at what is
// inside, belongs to the Swedish Christmas: it has its place in the lines to
// write. Informal "du"; ”…” quotation marks; budgets in kronor, with a no-break
// space before "kr". "Hen" is avoided: the sentences say "personen" or "alla".
// Julklapp is the custom of this page: it has no link here.
const sv: SantaPage = {
  lang: "sv",
  locale: "sv_SE",
  hreflang: "sv",
  path: "/hemlig-tomte",
  title: "Hemlig tomte: gratis lottning online, utan e-post och konto",
  description:
    "Lottning till hemlig tomte (Secret Santa): skriv in namnen, lägg till undantag och skicka var och en sin privata länk. Gratis, utan e-post och utan konto.",
  h1: "Hemlig tomte",
  h1Sub: "Lotta namnen online: en privat länk per person, utan e-post",
  homeLabel: "Startsida",
  crumb: "Hemlig tomte",
  stepsTitle: "Så lottar du hemlig tomte",
  steps: [
    { title: "Skriv in namnen", text: "Ett per rad, minst tre personer. Hjulet fylls på medan du skriver." },
    { title: "Lägg till regler och önskelistor om det behövs", text: "Öppna <em>Regler</em> om två personer inte ska dra varandra: ett par, några som bor ihop, en chef och teamet. Under <em>Önskelistor</em> skriver du vad var och en önskar sig: den som drar personen ser det tillsammans med namnet." },
    { title: "Lotta namnen", text: "Tryck på <em>Lotta namnen</em>. Lottningen sker i din webbläsare, och sidan visar dig inte vem som ger till vem." },
    { title: "Skicka varje person sin länk", text: "Bredvid varje namn finns knappen <em>Kopiera</em> och, beroende på enhet, <em>Skicka</em> eller WhatsApp och E-post. Var och en öppnar sin länk, snurrar hjulet och får se ett enda namn: det man har dragit. Det står på en julklappsetikett med budget, datum och önskelista, och en knapp lägger in dagen i kalendern." },
  ],
  factsTitle: "Så fungerar lottningen",
  factsLede: "Det här händer när du trycker på Lotta namnen.",
  facts: [
    { title: "En rättvis blandning", text: "Namnen blandas med <code>crypto.getRandomValues()</code>, webbläsarens kryptografiska slumpgenerator. Den första blandningen som följer alla regler behålls, så varje giltig lottning har samma chans. Ingen drar sitt eget namn." },
    { title: "Inget konto, inga e-postadresser", text: "Du samlar inte in någons e-postadress. Var och en får sin länk i appen som gruppen redan använder: WhatsApp, sms, e-post eller chatten på jobbet." },
    { title: "Namnet följer med i länken", text: "Allt som en länk visar står i själva länken, efter tecknet #: namnet på den som länken är till, namnet den personen har dragit, de andra namnen på hjulet och detaljerna om julklappsbytet. Webbläsare skickar aldrig den delen av en adress till en server. Vår server får inte namnen." },
    { title: "Sparas i din webbläsare", text: "Gruppen och lottningen ligger kvar i den här webbläsaren, så du kan komma tillbaka och kopiera en länk igen. <em>Börja om</em> raderar dem." },
  ],
  seeTitle: "Kan arrangören se vem som fått vem?",
  see: [
    "Bara om arrangören själv vill. Listan med länkar visar namn och knappar, aldrig de dragna namnen, och varje länk är förvrängd så att namnet inte går att läsa i adressen. Men en länk är en nyckel, inte ett kassaskåp: den som öppnar den ser namnet som finns i den, även arrangören. Är du själv med i lottningen, skicka länkarna utan att öppna dem och öppna bara din egen.",
    "Har någon hoppat av eller tappat bort sin länk? <em>Se vem som ger till vem</em> visar hela lottningen, efter en varning.",
  ],
  faqTitle: "Frågor om hemlig tomte",
  faq: [
    { q: "Hur lottar man hemlig tomte online utan e-post?", a: "Skriv in namnen och tryck på Lotta namnen. Sidan lottar i din webbläsare och ger dig en privat länk per person. Du skickar varje länk själv, via WhatsApp, sms eller e-post. Ingen behöver skapa ett konto och ingen e-postadress efterfrågas." },
    { q: "Kan arrangören vara med utan att veta vem som fått vem?", a: "Ja. Sidan visar aldrig vem som ger till vem om du inte ber om det. Skicka varje länk utan att öppna den och öppna bara din egen: du ser det enda namn du har dragit, precis som alla andra." },
    { q: "Kan man hindra par eller familjemedlemmar från att dra varandra?", a: "Ja. Öppna Regler, välj två personer och lägg till regeln. Den gäller åt båda hållen som standard. Om reglerna gör lottningen omöjlig, till exempel tre personer där två är ett par, säger sidan till." },
    { q: "Är lottningen verkligen slumpmässig?", a: "Ja. Namnen blandas med crypto.getRandomValues(), webbläsarens kryptografiska slumpgenerator, och den första blandningen som följer alla regler behålls: varje giltig lottning har samma chans. När reglerna är så snäva att nästan ingen blandning går igenom byggs lottningen i stället upp en person i taget, fortfarande slumpmässigt." },
    { q: "Vad gör man om någon tappar bort sin länk?", a: "Öppna sidan igen i webbläsaren som du lottade i: fliken Länkar har kvar alla länkar, och du kan kopiera personens länk en gång till. En persons länk ändras inte så länge du inte lottar om." },
    { q: "Hur många kan vara med?", a: "Från 3 till 100. Med 2 finns det inget att hålla hemligt: båda skulle veta vem som har deras namn." },
    { q: "Slutar länkarna att fungera? Sparas namnen på en server?", a: "Nej på båda frågorna. En länk bär sin egen information och fungerar så länge den här sidan finns. Namnen stannar i din webbläsare och i länkarna du skickar; de skickas inte till vår server." },
    { q: "Vilken budget ska man ha för hemlig tomte?", a: "Ett belopp som alla har råd med: ofta 100–200 kr bland kollegor, lite mer i familjen eller bland nära vänner. Bestäm det före lottningen under Detaljer om julklappsbytet: då står det på allas julklappsetikett. En dyrare julklapp gör dessutom inte mer glädje, enligt forskningen på området." },
    { q: "Hur kan alla tala om vad de önskar sig?", a: "Öppna Önskelistor före lottningen och skriv några idéer bredvid varje namn: en bok, te, en storlek, sådant som personen helst slipper. Önskningarna följer bara med i länken till den som drar det namnet, ingen annanstans. Fråga gruppen i er chatt innan du lottar." },
    { q: "Kan man lägga in datumet för julklappsbytet i kalendern?", a: "Ja. Om arrangören har angett ett datum finns Lägg till i min kalender på allas julklappsetikett: en .ics-fil som de flesta kalendrar kan öppna (Apple Kalender, Outlook, Google Kalender på datorn), med en påminnelse två dagar innan och den privata länken för att hitta namnet igen." },
    { q: "Hur kör man hemlig tomte på distans?", a: "Precis som på plats: alla får sin länk i ett meddelande och ser sitt namn hemifrån. Bestäm ett datum för julklappsbytet, skicka varje julklapp hem till den som ska få den och öppna dem tillsammans i ett videosamtal." },
    { q: "Vad är hemlig tomte?", a: "Ett julklappsspel där alla drar namnet på någon i gruppen och ger den personen en julklapp utan att avslöja vem den kommer från. Budgeten är densamma för alla, och ibland får man veta vem som var ens hemliga tomte när julklapparna delas ut. På engelska heter leken Secret Santa." },
    { q: "Hur ordnar man hemlig tomte på jobbet?", a: "Föreslå det några veckor före helgerna, kom överens om budget och datum och lotta sedan namnen här: alla får sin privata länk i teamets chatt. På dagen läggs julklapparna under granen eller lämnas över personligen, med en hälsning." },
    { q: "Hur avslöjar man vem som var ens hemliga tomte?", a: "Vissa grupper gör det aldrig. Andra kör på brasilianskt vis: alla beskriver i tur och ordning personen de har dragit, ledtråd för ledtråd, tills gruppen gissar rätt. Man kan också gömma en ledtråd i sin hälsning." },
    { q: "Vilken julklapp till hemlig tomte passar en man eller en kvinna?", a: "Utgå från intressena snarare än könet: kaffe eller te, läsning, spel, matlagning, växter, träning. Tipsen efter budget på den här sidan passar alla. Vet du ingenting, fråga i smyg någon som står personen nära eller läs önskelistan som skrevs före lottningen." },
  ],
  ideasTitle: "Julklappstips till hemlig tomte, efter budget",
  ideasLede: "Tips som passar nästan alla, när man inte känner personen så väl. Finns det en önskelista har den förtur.",
  ideas: [
    { budget: "Upp till 50 kr", items: ["Julgodis i en fin påse", "En liten burk honung eller lingonsylt", "Ett illustrerat kort med en riktig hälsning i", "Hembakade pepparkakor", "En fröpåse med blommor eller kryddväxter", "En julgransprydnad som passar personen"] },
    { budget: "Upp till 100 kr", items: ["En fin anteckningsbok och en penna som skriver bra", "Te eller kaffe från ett lokalt rosteri", "Ett par varma julsockor", "Hembakade kakor eller hemkokt sylt i en fin burk", "En liten suckulent i kruka", "En kortlek för familjens spelkvällar"] },
    { budget: "Upp till 200 kr", items: ["En pocketbok som passar personens smak", "Ett litet sällskapsspel", "Ett doftljus", "En ask choklad från ett lokalt chokladeri", "En mugg med några sorters örtte", "En biobiljett, med en hälsning"] },
    { budget: "Upp till 300 kr", items: ["En mjuk pläd", "En termosmugg eller en termosflaska", "Ett pussel med 1 000 bitar", "En illustrerad kokbok", "En odlingssats för kryddor i fönstret", "Två biobiljetter"] },
    { budget: "Upp till 500 kr", items: ["En prova-på-kurs: keramik, matlagning, provsmakning", "Ett stort sällskapsspel", "En liten bärbar högtalare", "En läslampa", "En rejäl tygkasse", "En låda med delikatesser från personens hemtrakt"] },
  ],
  ideasNote: "Oavsett budget: skriv några rader för hand. Det är ofta dem man sparar.",
  colleagueTitle: "Julklappstips till en kollega",
  colleagueLede: "Det säkra kortet på jobbet: en julklapp som går att öppna inför alla och använda både på kontoret och hemma.",
  colleague: [
    { budget: "Användbart och säkert", items: ["En lättskött växt, som en gullranka eller en suckulent", "En termosmugg för möten som drar ut på tiden", "En fin anteckningsbok och en penna som skriver bra", "Ett urval av te eller kaffe", "Choklad eller kakor från ett lokalt bageri", "Ett mobilställ eller en liten skrivbordslampa"] },
    { budget: "Roligt men snällt", items: ["En mugg med en text som är typisk för personen", "Ett överlevnadskit för måndagsmorgnar: kaffe, kakor, en stressboll", "Härligt fula julstrumpor", "En pokal för ”Årets kollega” som du delar ut själv", "Ett sällskapsspel för lunchrasten", "Ett diadem med renhorn att bära på bytesdagen"] },
    { budget: "Undvik helst", items: ["Parfym och smink: för personligt", "Kläder, i rätt storlek… eller inte", "Alkohol, om du inte vet att personen dricker", "Allt som handlar om bantning, ålder eller håravfall", "Skämt som bara du tycker är roliga", "Fjolårets julklapp, som någon känner igen"] },
  ],
  colleagueNote: "Vet du inte vad personen gillar? Fråga en nära kollega i smyg, eller läs önskelistan som skrevs före lottningen.",
  wordsTitle: "Vad ska man skriva på julklappen?",
  wordsLede: "Några rader till kortet eller julklappsetiketten, undertecknade ”Din hemliga tomte”. Eller skriv ett julklappsrim: några rimmade rader på paketet som antyder vad det innehåller, utan att avslöja för mycket.",
  words: [
    { title: "För att hålla det hemligt", lines: ["Jag känner dig bättre än du tror. Gissa vem jag är…", "Vem som skickat detta paket är något bara tomten vet.", "Från någon du ser oftare än du anar."] },
    { title: "Till en kollega", lines: ["Tack för ditt goda humör hela året. God jul!", "Till den som gör måndagarna lite lättare.", "Ingen skorsten på kontoret, så jag tog hissen. God jul och gott nytt år!"] },
    { title: "Till en vän eller familjen", lines: ["En liten klapp till någon med en stor plats i mitt hjärta.", "Må din jul bli som du: varm och lite galen.", "Öppna försiktigt: här inne finns massor av kärlek."] },
    { title: "För ett gott skratt", lines: ["Tomten hade fullt upp, så han lämnade över ditt ärende till mig.", "Garanti: inga pengar tillbaka, men hundra procent kärlek.", "Mina renar gjorde sitt bästa. Var inte arg på dem."] },
  ],
  wordsNote: "Vill du vara anonym, skriv med versaler eller skriv ut hälsningen. Och hoppa över skämt om pengar, ålder, vikt eller kärleksliv.",
  themesTitle: "Sex idéer för en hemlig tomte som alla minns",
  themes: [
    { title: "Bokbytet", text: "På Island ger man varandra böcker på julaftonskvällen, den 24 december, och läser sedan hela natten: det kallas <em lang=\"is\">jólabókaflóð</em>, julbokfloden. Alla ger bort en bok de själva tyckt om, med en rad om varför." },
    { title: "Hemgjort", text: "Pepparkakor, sylt, något stickat, en teckning, en spellista: budgeten spelar nästan ingen roll, det är tiden du lägger ner som gör julklappen." },
    { title: "Den fula jultröjan", text: "Alla ger bort den mest gräsliga jultröja de kan hitta, och hela gruppen har dem på sig vid julklappsbytet. Glöm inte gruppfotot." },
    { title: "En upplevelse i present", text: "En kurs, två biobiljetter, en frukost att dela: upplevelser för människor närmare varandra än saker gör, enligt en studie från 2017 (se nedan)." },
    { title: "Små utmaningar, som i Filippinerna", text: "Monito Monita pågår i flera veckor: varje vecka en liten present på ett tema (något mjukt, något rött, något sött), sedan den riktiga julklappen på dagen då alla avslöjar vem de har dragit. Perfekt på jobbet." },
    { title: "En jul som delar med sig", text: "Gruppen kan också fylla julklappslådor till människor som är ensamma eller hemlösa: något varmt, något gott, något att fördriva tiden med, en hygienartikel och en vänlig hälsning, att lämna på en insamlingsplats nära dig." },
  ],
  worldTitle: "Samma lek runt om i världen",
  worldLede: "Att lotta vem man ska ge en julklapp till är en tradition i många länder, och alla gör det på sitt sätt. Där vi har lottningen på landets språk leder namnet dit.",
  world: [
    { name: "Wichteln", place: "Tyskland, Österrike, Schweiz", text: "Lottningen har fått sitt namn efter de små tomtenissarna, <em lang=\"de\">Wichtel</em>. En populär variant är <em lang=\"de\">Schrottwichteln</em>: alla ger bort det mest onödiga de har hemma.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Sverige, norra Tyskland", text: "Förr knackade man på en dörr, kastade in klappen tillsammans med ett litet rim och sprang sin väg. Ordet julklapp lever kvar, och julklappsrimmet likaså.", lang: "sv" },
    { name: "Lootjes trekken", place: "Nederländerna", text: "Inför Sankt Nikolaus den 5 december drar alla ett ”lootje”, en lapp med ett namn. Julklappen kommer gömd i en hemgjord ”surprise”, med en rimmad dikt om personen.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polen", text: "Den 6 december, Sankt Nikolaus dag, lottar skolor och arbetsplatser vem som ska ge vem en liten present.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Frankrike", text: "Fransmännen säger också Secret Santa, och lottningen görs ofta under de första veckorna i december, på jobbet eller inför familjemiddagen.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spanien", text: "En klassiker på årets sista middagar med kollegor eller vänner; en del familjer byter julklappar på trettondagen, den 6 januari.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brasilien", text: "På bytesdagen beskriver alla i tur och ordning personen de har dragit, ledtråd för ledtråd, tills gruppen gissar vem det är.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italien", text: "Italiens hemliga tomte, bland kollegor och vänner. Barnen väntar också på Befana, som kommer med godis den 6 januari.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turkiet", text: "Lottningen görs till nyår snarare än till jul: presenterna byts runt den 31 december.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filippinerna", text: "Flera veckor av små presenter på olika teman före den stora dagen, då alla till slut avslöjar vem de har dragit.", lang: "fil" },
    { name: "Kris Kindle", place: "Irland", text: "Det irländska namnet på Secret Santa, på jobbet och i familjen. I Storbritannien och USA säger man helt enkelt Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Vad forskningen säger om presenter",
  scienceLede: "Fyra resultat som hjälper dig att välja rätt utan att lägga för mycket pengar.",
  science: [
    { title: "Att ge gör dig lycklig", text: "I ett experiment som publicerades i <em>Science</em> 2008 fick studenter 5 eller 20 dollar att göra av med under dagen. De som lade pengarna på någon annan var lyckligare på kvällen än de som lade dem på sig själva, och summan spelade ingen roll (Dunn, Aknin och Norton)." },
    { title: "En önskad present gör mer glädje", text: "Vi uppskattar en present som vi har önskat oss mer än en överraskning, medan givarna tror motsatsen (Gino och Flynn, 2011). Därför finns det plats för allas önskelistor i den här lottningen." },
    { title: "Priset betyder mindre än man tror", text: "Givare tror att en dyrare present uppskattas mer; mottagarna upplever det inte så (Flynn och Adams, 2009). En liten budget, samma för alla, förstör ingenting." },
    { title: "Upplevelser för oss närmare", text: "En present att uppleva (en kurs, en konsert, en middag) för människor närmare varandra än en sak, även när de inte upplever den tillsammans, eftersom den väcker starkare känslor (Chan och Mogilner, 2017)." },
  ],
  linksTitle: "Mer till festen",
  links: [
    { href: "/sv", title: "Lyckohjul online", desc: "Vilken lista som helst, en eller flera vinnare." },
    { href: "/templates/christmas-gift-wheel", title: "Julklappshjul", desc: "Vet du inte vad du ska köpa? Snurra fram en idé (på engelska)." },
  ],
};
// </santa-lang sv>

// <santa-lang ro> Romanian
// Romanian: people say Secret Santa (at work above all) and Moș Crăciun
// secret; the draw is a "tragere la sorți". Moș Nicolae leaves small gifts in
// boots on the night of 5 to 6 December, Moș Crăciun brings the presents at
// Christmas. Informal "tu", „…” quotation marks, ș and ț with a comma below;
// "20 de lei" but "15 lei". A person is never named in the dative: "cadou
// pentru Ioana", not "Ioanei".
const ro: SantaPage = {
  lang: "ro",
  locale: "ro_RO",
  hreflang: "ro",
  path: "/mos-craciun-secret",
  title: "Secret Santa (Moș Crăciun secret): tragere la sorți online",
  description:
    "Tragere la sorți Secret Santa (Moș Crăciun secret): scrie numele, adaugă excluderi și trimite-i fiecăruia linkul lui privat. Gratuit, fără cont, fără e-mail.",
  h1: "Tragere la sorți Secret Santa",
  h1Sub: "Un link privat pentru fiecare, fără e-mail și fără cont",
  homeLabel: "Acasă",
  crumb: "Tragere la sorți Secret Santa",
  stepsTitle: "Cum faci tragerea la sorți pentru Secret Santa",
  steps: [
    { title: "Scrie numele", text: "Câte unul pe rând, cel puțin trei persoane. Roata se umple pe măsură ce scrii." },
    { title: "Adaugă reguli și dorințe, dacă e nevoie", text: "Deschide <em>Reguli</em> ca două persoane să nu-și poată face cadou una alteia: un cuplu, colegi de apartament, un șef și echipa lui. La <em>Dorințe</em>, notează ce și-ar dori fiecare: cine îi trage numele va vedea asta alături de el." },
    { title: "Trage la sorți", text: "Apasă <em>Trage la sorți</em>. Tragerea se face în browserul tău, iar pagina nu îți arată cine cui face cadou." },
    { title: "Trimite-i fiecăruia linkul lui", text: "Lângă fiecare nume găsești butonul <em>Copiază</em> și, în funcție de dispozitiv, <em>Trimite</em> sau WhatsApp și E-mail. Persoana deschide linkul, învârte roata și descoperă singurul nume pe care l-a tras, pe o etichetă care amintește bugetul, data și dorințele, cu un buton care adaugă data în calendar." },
  ],
  factsTitle: "Cum funcționează acest Moș Crăciun secret",
  factsLede: "Ce se întâmplă când apeși Trage la sorți.",
  facts: [
    { title: "O amestecare cinstită", text: "Numele sunt amestecate cu <code>crypto.getRandomValues()</code>, generatorul criptografic al browserului tău. Se păstrează prima amestecare care respectă toate regulile, așa că fiecare tragere valabilă are aceeași șansă. Nimeni nu își trage propriul nume." },
    { title: "Fără cont, fără adrese de e-mail", text: "Nu strângi adresa nimănui. Fiecare își primește linkul prin aplicația pe care grupul o folosește deja: WhatsApp, SMS, e-mail sau aplicația de mesagerie de la birou." },
    { title: "Numele călătorește în link", text: "Tot ce arată un link e scris chiar în link, după semnul #: numele celui care îl primește, numele pe care l-a tras, celelalte nume de pe roata lui și detaliile evenimentului. Browserele nu trimit niciodată această parte a unei adrese către un server. Serverul nostru nu primește numele." },
    { title: "Păstrat în browserul tău", text: "Grupul și tragerea rămân în memoria acestui browser, așa că poți reveni să copiezi din nou un link. <em>Șterge tot</em> le elimină." },
  ],
  seeTitle: "Poate organizatorul să vadă cine cui face cadou?",
  see: [
    "Doar dacă vrea. Lista de linkuri arată nume și butoane, niciodată numele trase, iar fiecare link e codificat: numele nu se poate citi în adresă. Dar un link e o cheie, nu un seif: oricine îl deschide vede numele din el, inclusiv organizatorul. Dacă participi și tu la tragere, trimite linkurile fără să le deschizi și deschide-l doar pe al tău.",
    "Cineva renunță sau și-a pierdut linkul? <em>Vezi cine cui face cadou</em> arată toată tragerea, după un avertisment.",
  ],
  faqTitle: "Întrebări despre tragerea la sorți Secret Santa",
  faq: [
    { q: "Cum faci un Secret Santa online fără adrese de e-mail?", a: "Scrie numele și apasă Trage la sorți. Pagina face tragerea în browserul tău și îți dă câte un link privat pentru fiecare persoană. Trimiți tu fiecare link, pe WhatsApp, prin SMS sau pe e-mail. Nimeni nu își face cont și nu se cere nicio adresă de e-mail." },
    { q: "Poate organizatorul să participe fără să știe cine cui face cadou?", a: "Da. Pagina nu îți arată niciodată cine cui face cadou, decât dacă ceri asta. Trimite fiecare link fără să-l deschizi și deschide-l doar pe al tău: vei vedea singurul nume pe care l-ai tras, ca toată lumea." },
    { q: "Pot împiedica un cuplu sau rudele apropiate să-și facă cadou între ei?", a: "Da. Deschide Reguli, alege două persoane și adaugă regula. Implicit, ea se aplică în ambele sensuri. Dacă regulile fac tragerea imposibilă, de exemplu la trei persoane dintre care două formează un cuplu, pagina te anunță." },
    { q: "Tragerea este cu adevărat aleatorie?", a: "Da. Numele sunt amestecate cu crypto.getRandomValues(), generatorul criptografic al browserului, și se păstrează prima amestecare care respectă toate regulile: fiecare tragere valabilă are aceeași șansă. Când regulile sunt atât de stricte încât aproape nicio amestecare nu trece, tragerea se construiește persoană cu persoană, tot la întâmplare." },
    { q: "Ce faci dacă cineva își pierde linkul?", a: "Deschide din nou această pagină în browserul cu care ai făcut tragerea: fila Linkuri păstrează toate linkurile, iar pe cel al persoanei respective îl poți copia din nou. Linkul unei persoane nu se schimbă cât timp nu refaci tragerea." },
    { q: "Câte persoane pot participa?", a: "De la 3 la 100. La 2 persoane nu mai e nimic de ținut secret: fiecare ar ști cine are numele lui." },
    { q: "Linkurile expiră? Numele sunt salvate pe un server?", a: "Nu, în ambele cazuri. Un link își poartă singur informațiile și funcționează cât timp există această pagină. Numele rămân în browserul tău și în linkurile pe care le trimiți; nu sunt trimise la serverul nostru." },
    { q: "Ce buget stabilim pentru Secret Santa?", a: "O sumă pe care și-o poate permite toată lumea: de obicei 50–100 de lei între colegi, ceva mai mult în familie sau între prieteni apropiați. Stabilește-o înainte de tragere, în Detaliile evenimentului: apare pe eticheta fiecăruia. De altfel, un cadou mai scump nu bucură mai mult, potrivit studiilor pe această temă." },
    { q: "Cum poate spune fiecare ce și-ar dori?", a: "Înainte de tragere, deschide Dorințe și notează câteva idei lângă fiecare nume: o carte, ceai, o mărime, ce e mai bine de evitat. Dorințele călătoresc în linkul persoanei care trage acel nume, și nicăieri altundeva. Întreabă-i pe toți, pe grupul vostru, înainte de tragere." },
    { q: "Pot adăuga data schimbului de cadouri în calendar?", a: "Da. Dacă organizatorul a pus o dată, pe eticheta fiecăruia apare butonul Adaugă în calendar: un fișier .ics pe care îl deschid majoritatea calendarelor (Apple Calendar, Outlook, Google Calendar pe calculator), cu un memento cu două zile înainte și linkul privat, ca să-ți regăsești numele." },
    { q: "Cum facem un Secret Santa la distanță?", a: "La fel ca față în față: fiecare își primește linkul prin mesaj și își descoperă numele de acasă. Pentru schimbul de cadouri, stabiliți o dată, trimiteți fiecare cadou prin curier direct la cel care îl primește și deschideți-le împreună, într-un apel video." },
    { q: "Ce este Secret Santa?", a: "Un schimb de cadouri de sfârșit de an: fiecare participant trage la sorți numele cuiva din grup și îi face un cadou fără să spună că e de la el. Bugetul e același pentru toți, iar uneori afli abia în ziua schimbului cine ți-a fost Moș Crăciun secret." },
    { q: "Cum organizezi un Secret Santa la birou?", a: "Propune-l cu câteva săptămâni înainte de sărbători, stabiliți împreună un buget și o dată, apoi fă tragerea aici: fiecare își primește linkul privat pe grupul echipei. În ziua stabilită, cadourile se pun sub brad sau se dau personal, cu un bilețel." },
    { q: "Cum afli cine ți-a fost Moș Crăciun secret?", a: "Unele grupuri nu dezvăluie asta niciodată. Altele se joacă în stil brazilian: fiecare o descrie pe persoana pe care a tras-o la sorți, indiciu după indiciu, până când grupul ghicește. Poți strecura și un indiciu în bilețelul tău." },
    { q: "Ce cadou de Secret Santa să iei pentru un bărbat sau pentru o femeie?", a: "Pornește de la gusturile persoanei, nu de la gen: cafea sau ceai, lectură, jocuri, gătit, plante, sport. Ideile pe bugete de pe această pagină se potrivesc oricui. Dacă nu știi nimic despre ea, întreabă discret pe cineva apropiat sau citește dorințele notate înainte de tragere." },
  ],
  ideasTitle: "Idei de cadouri Secret Santa pe bugete",
  ideasLede: "Idei care plac aproape oricui, când nu cunoști prea bine persoana. Dacă și-a notat dorințele, ele au întâietate. Cadourile mici din primul buget încap și în ghetuțe, de Moș Nicolae, în noaptea de 5 spre 6 decembrie.",
  ideas: [
    { budget: "Până la 25 de lei", items: ["Bomboane de ciocolată de Crăciun, într-o pungă frumoasă", "Un borcan de miere sau de dulceață de la un producător local", "O felicitare ilustrată, cu un mesaj adevărat înăuntru", "Turtă dulce sau fursecuri de Crăciun făcute în casă", "Un plic cu semințe de flori sau de plante aromatice", "Un glob pentru brad, ales să i se potrivească"] },
    { budget: "Până la 50 de lei", items: ["Un carnet frumos și un pix care scrie bine", "Cafea de la o prăjitorie locală sau un ceai bun", "Șosete groase cu model de Crăciun", "Un cozonac de casă sau de la brutăria din cartier", "O suculentă mică, în ghiveci", "Un pachet de cărți de joc pentru serile în familie"] },
    { budget: "Până la 100 de lei", items: ["O carte aleasă după gusturile persoanei", "Un joc de societate mic, de petrecere", "O lumânare parfumată", "O cutie de bomboane de ciocolată artizanale", "O cană cu câteva ceaiuri de plante", "Un bilet la film, însoțit de câteva rânduri"] },
    { budget: "Până la 150 de lei", items: ["Un pled moale", "Un termos sau o cană termoizolantă", "Un puzzle de 1.000 de piese", "O carte de bucate ilustrată", "Un kit de plante aromatice de crescut pe pervaz", "Două bilete la film"] },
    { budget: "Până la 250 de lei", items: ["Un atelier de încercat: olărit, gătit, degustare", "Un joc de societate mare", "O boxă portabilă mică", "O lampă de citit", "O sacoșă rezistentă din pânză groasă", "Un coș cu produse tradiționale din zona de unde vine"] },
  ],
  ideasNote: "Oricare ar fi bugetul, adaugă un bilețel scris de mână: de multe ori, el e cel care se păstrează.",
  colleagueTitle: "Idei de cadouri Secret Santa pentru colegi",
  colleagueLede: "Varianta sigură la birou: un cadou care poate fi desfăcut în fața tuturor și folosit la birou sau acasă.",
  colleague: [
    { budget: "Utile și sigure", items: ["O plantă ușor de îngrijit, ca un potos sau o suculentă", "O cană termoizolantă pentru ședințele care se lungesc", "Un carnet frumos și un pix care scrie bine", "Un sortiment de ceaiuri sau de cafea", "Ciocolată sau biscuiți de la o cofetărie din oraș", "Un suport de telefon sau o lampă mică de birou"] },
    { budget: "Amuzante, dar drăguțe", items: ["O cană cu o replică ce i se potrivește", "Un kit de supraviețuire pentru luni dimineața: cafea, biscuiți, o minge antistres", "Șosete de Crăciun de un kitsch desăvârșit", "Un trofeu „Colegul anului”, decernat chiar de tine", "Un joc de petrecere pentru pauza de prânz", "O bentiță cu coarne de ren, de purtat în ziua schimbului"] },
    { budget: "De evitat", items: ["Parfumurile și cosmeticele: prea personale", "Hainele, pe măsură… sau nu", "Alcoolul, dacă nu știi sigur că bea", "Orice aluzie la diete, vârstă sau chelie", "Glumele care te amuză doar pe tine", "Cadoul primit și dat mai departe, pe care cineva îl recunoaște"] },
  ],
  colleagueNote: "Nu-i știi gusturile? Întreabă discret un coleg apropiat sau citește dorințele notate înainte de tragere.",
  wordsTitle: "Ce să scrii pe felicitarea de Secret Santa",
  wordsLede: "Câteva rânduri pentru felicitare sau pentru eticheta cadoului, semnate „Al tău Moș Crăciun secret”.",
  words: [
    { title: "Ca să păstrezi misterul", lines: ["Te cunosc mai bine decât crezi. Ghicește cine sunt…", "Cadoul ăsta a fost ales cu grijă și cu un pic de spionaj.", "Semnat: cineva pe care îl vezi mai des decât ți-ai închipui."] },
    { title: "Pentru un coleg", lines: ["Mulțumesc pentru buna dispoziție de tot anul. Crăciun fericit!", "Pentru omul care face zilele de luni mai ușoare.", "La birou nu avem horn, așa că am luat liftul. Sărbători fericite!"] },
    { title: "Pentru prieteni și familie", lines: ["Un cadou mic pentru cineva care are un loc mare în inima mea.", "Să ai un Crăciun ca tine: cald și cu un strop de nebunie.", "Deschide-l cu grijă: e plin de drag."] },
    { title: "Pentru o porție de râs", lines: ["Moș Crăciun a avut prea mult de lucru, așa că mi-a dat mie dosarul tău.", "Garanție: zero rambursări, sută la sută dragoste.", "Renii mei au făcut tot ce au putut. Nu te supăra pe ei."] },
  ],
  wordsNote: "Ca să rămâi anonim, scrie cu majuscule sau tipărește bilețelul. Și evită glumele despre bani, vârstă, kilograme sau viața amoroasă.",
  themesTitle: "Șase idei pentru un Secret Santa de neuitat",
  themes: [
    { title: "Secret Santa cu cărți", text: "În Islanda, oamenii își dăruiesc cărți în seara de 24 decembrie și petrec noaptea citind: se numește <em lang=\"is\">jólabókaflóð</em>, „potopul de cărți de Crăciun”. Fiecare dăruiește o carte care i-a plăcut, cu un bilețel care spune de ce." },
    { title: "Făcut în casă", text: "Fursecuri, dulceață, ceva tricotat, un desen, o listă de melodii: bugetul aproape că nu mai contează, timpul dăruit face cadoul." },
    { title: "Puloverul urât", text: "Fiecare dăruiește cel mai țipător pulover de Crăciun pe care îl găsește, iar tot grupul îl poartă la schimbul de cadouri. Poza de grup merită din plin." },
    { title: "O experiență în dar", text: "Un atelier, două bilete la film, un mic dejun împreună: experiențele dăruite îi apropie pe oameni mai mult decât obiectele, potrivit unui studiu din 2017 (vezi mai jos)." },
    { title: "Mici provocări, ca în Filipine", text: "Monito Monita durează câteva săptămâni: în fiecare săptămână, un mic cadou pe o temă (ceva moale, ceva roșu, ceva dulce), apoi adevăratul cadou, în ziua în care fiecare dezvăluie pe cine a tras la sorți. Perfect pentru birou." },
    { title: "Un Crăciun solidar", text: "Grupul poate pregăti și cutii de Crăciun pentru oameni singuri sau fără adăpost: ceva călduros, ceva bun de mâncat, ceva cu care să-și treacă timpul, un produs de igienă și un bilețel cu vorbe bune, de dus la un punct de colectare din apropiere." },
  ],
  worldTitle: "Același joc, în toată lumea",
  worldLede: "Să tragi la sorți cui să-i faci cadou e o tradiție de sfârșit de an în multe țări, fiecare cu stilul ei. Acolo unde avem tragerea în limba lor, numele te duce la ea.",
  world: [
    { name: "Wichteln", place: "Germania, Austria, Elveția", text: "Tragerea poartă numele spiridușilor, <em lang=\"de\">Wichtel</em>. O variantă foarte îndrăgită e <em lang=\"de\">Schrottwichteln</em>: fiecare dăruiește cel mai inutil lucru pe care îl are acasă.", lang: "de", href: "/wichteln-auslosen", hreflang: "de" },
    { name: "Julklapp", place: "Suedia, nordul Germaniei", text: "Pe vremuri, cineva bătea la ușă, arunca înăuntru cadoul, însoțit de o mică poezie, și fugea. În suedeză, <em lang=\"sv\">julklapp</em> înseamnă și azi „cadou de Crăciun”.", lang: "sv", href: "/hemlig-tomte", hreflang: "sv" },
    { name: "Lootjes trekken", place: "Țările de Jos", text: "Pentru Sfântul Nicolae, pe 5 decembrie, fiecare trage un <em lang=\"nl\">lootje</em>. Cadoul vine ascuns într-o „surpriză” meșterită de mână, cu o poezie cu rimă despre persoana respectivă.", lang: "nl", href: "/lootjes-trekken", hreflang: "nl" },
    { name: "Mikołajki", place: "Polonia", text: "Pe 6 decembrie, de Sfântul Nicolae, școlile și birourile trag la sorți cui să facă un mic cadou.", lang: "pl", href: "/losowanie-mikolajkowe", hreflang: "pl" },
    { name: "Père Noël secret", place: "Franța", text: "Și francezii spun Secret Santa, iar tragerea la sorți are loc adesea în primele săptămâni din decembrie, la birou sau pentru masa în familie.", lang: "fr", href: "/secret-santa-tirage-au-sort", hreflang: "fr" },
    { name: "Amigo invisible", place: "Spania", text: "Un clasic al meselor de sfârșit de an cu colegii sau cu prietenii; în familie, unii își schimbă cadourile de Ziua Regilor Magi, pe 6 ianuarie.", lang: "es", href: "/amigo-invisible", hreflang: "es" },
    { name: "Amigo secreto", place: "Brazilia", text: "În ziua schimbului, fiecare o descrie pe persoana pe care a tras-o la sorți, indiciu după indiciu, până când grupul ghicește despre cine e vorba.", lang: "pt", href: "/amigo-secreto", hreflang: "pt" },
    { name: "Babbo Natale segreto", place: "Italia", text: "Moș Crăciun secret în varianta italiană, între colegi sau între prieteni. Copiii o așteaptă și pe Befana, care aduce dulciuri pe 6 ianuarie.", lang: "it", href: "/babbo-natale-segreto", hreflang: "it" },
    { name: "Yılbaşı çekilişi", place: "Turcia", text: "Tragerea se face de Anul Nou, nu de Crăciun: cadourile se schimbă în jurul datei de 31 decembrie.", lang: "tr", href: "/yilbasi-cekilisi", hreflang: "tr" },
    { name: "Monito Monita", place: "Filipine", text: "Săptămâni întregi de mici cadouri pe teme, înainte de ziua cea mare, când fiecare dezvăluie, în sfârșit, pe cine a tras la sorți.", lang: "fil" },
    { name: "Kris Kindle", place: "Irlanda", text: "Numele irlandez al jocului Secret Santa, la birou sau în familie. În Regatul Unit și în Statele Unite i se spune simplu Secret Santa.", lang: "en", href: "/secret-santa-generator", hreflang: "en" },
  ],
  scienceTitle: "Ce spun studiile despre cadouri",
  scienceLede: "Patru rezultate care te ajută să alegi bine, fără să cheltuiești prea mult.",
  science: [
    { title: "Să dăruiești te face fericit", text: "Într-un experiment publicat în <em>Science</em> în 2008, unor studenți li s-au dat 5 sau 20 de dolari de cheltuit în aceeași zi. Cei care i-au cheltuit pentru altcineva erau seara mai fericiți decât cei care i-au cheltuit pentru ei înșiși, iar suma nu a schimbat nimic (Dunn, Aknin și Norton)." },
    { title: "Cadoul cerut bucură mai mult", text: "Oamenii apreciază mai mult un cadou pe care l-au cerut decât unul surpriză, în timp ce cei care dăruiesc cred contrariul (Gino și Flynn, 2011). De aceea, această tragere lasă loc pentru dorințele fiecăruia." },
    { title: "Prețul contează mai puțin decât crezi", text: "Cei care dăruiesc cred că un cadou mai scump va fi mai apreciat; cei care îl primesc nu simt la fel (Flynn și Adams, 2009). Un buget mic, același pentru toți, nu strică nimic." },
    { title: "Experiențele apropie", text: "Un cadou-experiență (un atelier, un concert, o masă în oraș) apropie mai mult decât un obiect, chiar și atunci când nu e trăit împreună, pentru că stârnește mai multe emoții (Chan și Mogilner, 2017)." },
  ],
  linksTitle: "Alte roți",
  links: [
    { href: "/ro", title: "Roata norocului online", desc: "Orice listă, unul sau mai mulți câștigători." },
    { href: "/templates/christmas-gift-wheel", title: "Roata cadourilor de Crăciun", desc: "Nu știi ce cadou să alegi? Învârte roata și primești o idee (în engleză)." },
  ],
};
// </santa-lang ro>

export const SANTA_PAGES: Record<SantaLang, SantaPage> = { en, fr, es, pt, de, it, nl, pl, tr, ru, uk, cs, sv, ro };

const BASE = "https://realwheelpicker.com";

/** The same list on every page of the cluster: each one names all the others and itself. */
export const SANTA_HREFLANG = [
  ...Object.values(SANTA_PAGES).map((p) => ({ hreflang: p.hreflang, href: `${BASE}${p.path}` })),
  { hreflang: "x-default", href: `${BASE}${en.path}` },
];
