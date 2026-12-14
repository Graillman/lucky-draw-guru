// The comparison of three wheels (Real Wheel Picker, Wheel of Names, Picker
// Wheel), one page per language: components/ComparePage.astro draws it.
//
// Every line about another tool comes from that tool's own pages, read on 13
// and 14 December 2026, and is linked at the head of its column:
//   Wheel of Names: https://wheelofnames.com/faq and https://wheelofnames.com/
//   Picker Wheel:   https://pickerwheel.com/
// (the facts sheet of the lead, BRIEF_compare_facts.md, plus four facts read
// that day: Wheel of Names names crypto.getRandomValues() on its FAQ and home
// page, its home page says "available in 65 languages"; Picker Wheel's home
// page says "the advanced algorithm", keeps progress in the browser and offers
// a results image). "Not described" means those pages do not describe the
// feature: never write that a rival lacks something its pages are silent on.
// What this site does is what the code does today (site/v30): if a tool
// changes, this table changes with it.

export type CompareLang = 'en' | 'fr' | 'es' | 'de' | 'pt' | 'it';

/** The mark before a cell: has it, has not, not described by its pages, or a plain fact. */
export type Mark = 'yes' | 'no' | 'nd' | 'info';
export interface Cell { m: Mark; t: string }
export interface Row { f: string; us: Cell; won: Cell; pw: Cell }
export interface Group { title: string; rows: Row[] }
export interface Card { title: string; text: string; href?: string; cta?: string }

export interface ComparePageText {
  path: string;
  locale: string;
  /** hreflang code of the page. */
  hreflang: string;
  title: string;
  description: string;
  homeLabel: string;
  crumb: string;
  h1: string;
  lede: string;
  /** The answer in two lines: when to take each wheel. */
  short: { won: [string, string]; us: [string, string] };
  disclosure: string;
  tableTitle: string;
  tableLede: string;
  cols: { feature: string; us: string; usSub: string; won: string; wonSub: string; pw: string; pwSub: string };
  groups: Group[];
  tableNote: string;
  chooseTitle: string;
  chooseLede: string;
  choose: Card[];
  wonTitle: string;
  wonLede: string;
  won: Card[];
  pwTitle: string;
  pwLede: string;
  pw: Card[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  methodTitle: string;
  method: string[];
  linksTitle: string;
  links: { href: string; title: string; desc: string }[];
}

const WON_FAQ = 'https://wheelofnames.com/faq';
const WON_HOME = 'https://wheelofnames.com/';
const PW_HOME = 'https://pickerwheel.com/';
/** A link to a source: no endorsement passed on. */
export const src = (href: string, text: string) => `<a href="${href}" rel="nofollow noopener">${text}</a>`;
export const SOURCES = { WON_FAQ, WON_HOME, PW_HOME };

const y = (t: string): Cell => ({ m: 'yes', t });
const n = (t: string): Cell => ({ m: 'no', t });
const nd = (t: string): Cell => ({ m: 'nd', t });
const i = (t: string): Cell => ({ m: 'info', t });
const GEN = '<code>crypto.<wbr>getRandomValues()</code>';

const en: ComparePageText = {
  path: '/wheel-of-names-alternative',
  locale: 'en_US',
  hreflang: 'en',
  title: 'Free Wheel of Names Alternative: An Honest Comparison',
  description: 'Real Wheel Picker, Wheel of Names and Picker Wheel side by side: features, privacy, ads and price, with sources, and what each one does better.',
  homeLabel: 'Home',
  crumb: 'Wheel of Names alternative',
  h1: 'Wheel of Names alternative: an honest comparison',
  lede: 'Real Wheel Picker is a free wheel spinner, independent of Wheel of Names. Here is how it compares with Wheel of Names and Picker Wheel, feature by feature, from their own pages.',
  short: {
    won: ['Take Wheel of Names for', 'pictures on the slices, music, a custom look, an account that saves your wheels, streaming tools.'],
    us: ['Take Real Wheel Picker for', 'percentage wheels with limited prizes, classes that take turns, giveaways drawn from comments, private Secret Santa links, draws anyone can check.'],
  },
  disclosure: 'We make Real Wheel Picker. What this page says about the other two comes from their own pages, as of December 2026.',
  tableTitle: 'The three wheels side by side',
  tableLede: 'As of December 2026. “Not described” means the tool’s own pages do not describe it: it may still exist.',
  cols: {
    feature: 'Feature',
    us: 'Real Wheel Picker', usSub: 'This site',
    won: 'Wheel of Names', wonSub: `From its ${src(WON_FAQ, 'FAQ')} and ${src(WON_HOME, 'home page')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'From its home page'),
  },
  groups: [
    {
      title: 'Price, account and privacy',
      rows: [
        { f: 'Price', us: i('Free, paid for by Google AdSense ads. No paid plan.'), won: i('Free, with ads; “Close ads” hides them for the session. No paid plan.'), pw: i('Free, with ads. Premium removes them.') },
        { f: 'Account', us: i('None: nothing to sign up for.'), won: i('Optional: log in to save wheels in its cloud.'), pw: i('Optional free account for cloud files: 15, or 120 with Premium.') },
        { f: 'Where your list is kept', us: i('In your browser, until you share a wheel.'), won: i('On your device; in its cloud (US data centres) once you log in and save.'), pw: i('In your browser; in its cloud with an account.') },
        { f: 'How the winner is drawn', us: i(`${GEN}, the browser’s cryptographic generator; the <a href="/how-the-wheel-works">method</a> is published.`), won: i(`${GEN}, as its FAQ says.`), pw: i('“The advanced algorithm behind it”; the generator is not named.') },
        { f: 'Languages', us: i('22'), won: i('Interface in 65 languages'), pw: nd('Not stated on its home page') },
      ],
    },
    {
      title: 'Drawing and results',
      rows: [
        { f: 'Weights and percentages', us: y('A percentage per entry, “Adjust to 100%”, odds shown or hidden.'), won: y('Weights, in Advanced mode.'), pw: y('A weight per entry.') },
        { f: 'Limited quantities per prize', us: y('A prize that runs out leaves the wheel.'), won: nd('Not described in its FAQ.'), pw: nd('Not described on its home page.') },
        { f: 'No repeats', us: y('“Remove each winner”, or a saved class: everyone once before anyone twice.'), won: y('A Remove button after each spin.'), pw: y('Elimination mode.') },
        { f: 'Classes remembered', us: y('On your device: turns, absences, a log to download (CSV).'), won: nd('Not described in its FAQ.'), pw: nd('Not described on its home page.') },
        { f: 'Results history', us: y('Each result with its time; Copy or CSV.'), won: nd('Not described in its FAQ.'), pw: y('Results of the visit, a score summary, a results page.') },
        { f: 'Giveaways from comments', us: y('Paste the comments: duplicates, bots, tag and word rules; winners and backups.'), won: nd('Not described in its FAQ.'), pw: nd('Not described on its home page.') },
        { f: 'Secret Santa', us: y('One private link per person, no email address.'), won: nd('Not described in its FAQ.'), pw: nd('Not among the tools on its home page.') },
        { f: 'Result as an image', us: y('A 1080×1350 card, drawn on your device.'), won: nd('Not described in its FAQ.'), pw: y('A results image, from its results page.') },
        { f: 'A draw anyone can check', us: y('Official draws: a fingerprint before the spin, a certificate after.'), won: nd('Not described in its FAQ.'), pw: nd('Not described on its home page.') },
      ],
    },
    {
      title: 'Look, sound and integrations',
      rows: [
        { f: 'Pictures on entries', us: n('No: text only.'), won: y('Upload, or search Unsplash.'), pw: y('Yes; HD images with Premium.') },
        { f: 'Sound and music', us: i('Sound on or off.'), won: y('Ticks and cheers; 150+ music tracks and sound effects.'), pw: y('Sound on or off, custom sounds.') },
        { f: 'Custom look', us: i('Colour themes.'), won: y('Centre logo, background image, colour themes, centre size.'), pw: y('Colours and themes; background image and logo with Premium.') },
        { f: 'Sharing', us: y('Short links, a link that stores nothing, embed code.'), won: y('Share links, spin-only links, embed code.'), pw: y('Shared files and results pages.') },
        { f: 'Streaming and developers', us: n('No API, no streaming panel.'), won: y('OBS and Streamlabs source, a streaming control panel, a public API.'), pw: nd('Not described on its home page.') },
        { f: 'Open source', us: n('No.'), won: y('Yes, and it can be self-hosted.'), pw: nd('Not stated on its home page.') },
      ],
    },
  ],
  tableNote: `Sources: Wheel of Names’ ${src(WON_FAQ, 'FAQ')} and ${src(WON_HOME, 'home page')}; Picker Wheel’s ${src(PW_HOME, 'home page')}; read on 13 and 14 December 2026.`,
  chooseTitle: 'Choose Real Wheel Picker if…',
  chooseLede: 'Eight jobs it was built for, each with the tool that does it.',
  choose: [
    { title: 'Your prizes have set odds, and some run out', text: 'Give each prize its percentage, press “Adjust to 100%” and turn on “Limited quantities”: a prize that runs out leaves the wheel, and the odds of the others are recalculated.', href: '/weighted-random-picker', cta: 'Open the percentage wheel' },
    { title: 'You pick pupils every day', text: 'Save each class under “My classes”: everyone gets a turn before anyone gets a second, “Take attendance” leaves out who is away, and every pick is logged for a CSV file.', href: '/wheel-of-names', cta: 'Open the wheel of names' },
    { title: 'You draw a giveaway from comments', text: 'Paste the comments as you copied them: duplicates merge, suspected bots and your own account are set aside, tag and word rules apply. Then draw winners and backups.', href: '/instagram-giveaway-picker', cta: 'Open the Instagram picker' },
    { title: 'You organise a Secret Santa', text: 'Each person gets a private link that shows the name they drew: no email address, no account, exclusions if two people must not draw each other.', href: '/secret-santa-generator', cta: 'Open the Secret Santa' },
    { title: 'You want to post the result', text: 'The result’s ticket has an “Image” button: a 1080×1350 card drawn on your device, ready for a story or a group chat. The yes or no card can show the question too.', href: '/yes-no-wheel', cta: 'Open the yes or no wheel' },
    { title: 'You need a record of who won', text: 'Each result is listed with the time it came out. Copy the list, or download it as a CSV file for your records.', href: '/', cta: 'Spin the wheel' },
    { title: 'You need more than a wheel', text: 'A yes or no wheel that can play best of 3, a coin flip that throws 10, 100 or 1,000 coins and shows the range a fair coin stays in, a team generator, a list shuffler.', href: '/coin-flip', cta: 'Flip a coin' },
    { title: 'You must show the draw was fair', text: 'The method is published. An <a href="/wheel-spinner-for-presentations">official draw</a> seals the result before the spin and gives a certificate anyone can check; a winner can check it on <a href="/did-i-really-win">Did I really win?</a>', href: '/how-the-wheel-works', cta: 'How the wheel picks' },
  ],
  wonTitle: 'What Wheel of Names does better',
  wonLede: 'From its FAQ and home page, December 2026. If these matter most to you, it is the better choice.',
  won: [
    { title: 'Pictures on the slices', text: 'Each entry can carry an image, uploaded or found through an Unsplash search. Real Wheel Picker has text entries only.' },
    { title: 'Sound and music', text: 'Ticking and cheering sounds, and a library of more than 150 music tracks and sound effects.' },
    { title: 'Your own look', text: 'A logo in the centre, a background image, colour themes, and a centre from XS to XXL.' },
    { title: 'An account that saves your wheels', text: 'Log in and your wheels are saved in its cloud, ready on another device. Here, lists stay on the device unless you share them.' },
    { title: 'Streamers and developers', text: 'A browser source for OBS and Streamlabs, a streaming control panel, an embed you can drive from JavaScript, and a public API for saved wheels.' },
    { title: 'Open source', text: 'Its code is a fork of an open-source project, and it can be self-hosted.' },
    { title: 'Big lists', text: 'Up to 1,000 names on the wheel at once, import from Google Sheets, and several wheels spun together.' },
    { title: 'More languages, a known name', text: 'An interface in 65 languages, and the name people know: teaching blogs say “wheel of names” to mean it.' },
  ],
  pwTitle: 'What Picker Wheel does better',
  pwLede: 'From its home page, December 2026.',
  pw: [
    { title: 'Three modes', text: 'Normal, Elimination (the result leaves the wheel) and Accumulation (each result is counted from spin to spin).' },
    { title: 'Pictures and a results page', text: 'Image entries, a results page to share or save as an image, and videos of the 10 most recent spins.' },
    { title: 'A paid plan without ads', text: 'Premium removes the ads and adds HD images, a background image, a logo and more cloud files (120 instead of 15).' },
    { title: 'Entry ideas by AI', text: 'It can suggest the entries of a wheel with AI, within a daily quota.' },
  ],
  faqTitle: 'Questions people ask',
  faq: [
    { q: 'Is Real Wheel Picker part of Wheel of Names?', a: 'No. Real Wheel Picker (realwheelpicker.com) is an independent site, not affiliated with Wheel of Names (wheelofnames.com) or Picker Wheel (pickerwheel.com). Their names appear on this page only to compare the tools.' },
    { q: 'Is Real Wheel Picker free? Are there ads?', a: 'It is free, with no account and no paid plan. The site is paid for by Google AdSense ads, kept away from the wheel and its button; the cookie banner lets you refuse personalised ads.' },
    { q: 'Which is more random, Wheel of Names or Real Wheel Picker?', a: 'Neither: both say they draw with crypto.getRandomValues(), the browser’s cryptographic generator. Real Wheel Picker also publishes <a href="/how-the-wheel-works">how a random number becomes a name</a>, and its official draws seal the result before the spin so that anyone can check it. Picker Wheel’s home page speaks of “the advanced algorithm behind it” without naming its generator.' },
    { q: 'Can I move my list from Wheel of Names?', a: 'Yes. Copy the entries from its text box and paste them into the list, one per line, or import a CSV, TXT or Excel file, or a Google Sheets link shared with “Anyone with the link”. Weights go on the <a href="/weighted-random-picker">percentage wheel</a>; pictures do not carry over, as entries here are text only.' },
    { q: 'Does Real Wheel Picker keep a history of results?', a: 'Yes. Each result is listed with the time it came out, and the list can be copied or downloaded as a CSV file; the last results are kept on your device for the next visit, and a saved class keeps every pick. Wheel of Names’ FAQ does not describe a results history; Picker Wheel lists the results of the current visit and has a results page.' },
    { q: 'When is Wheel of Names the better choice?', a: 'When you want pictures on the slices, music and sound effects, a logo and a background image, an account that saves your wheels in the cloud, a public API or a setup for streaming in OBS. It is also open source.' },
  ],
  methodTitle: 'How this page was made',
  method: [
    `We make Real Wheel Picker, so read this page as one maker’s comparison. What it says about Wheel of Names comes from ${src(WON_FAQ, 'its FAQ')} and ${src(WON_HOME, 'its home page')}; about Picker Wheel, from ${src(PW_HOME, 'its home page')}. We read them on 13 and 14 December 2026.`,
    '“Not described” means those pages do not describe a feature: it may exist elsewhere, or arrive later. We gave no scores and counted no users: the table says what each tool states, nothing more.',
    'Wheel of Names and Picker Wheel are the names of their owners’ tools, used here only to compare them. Spotted a mistake or a change? <a href="/contact">Tell us</a>, and we will correct the page.',
  ],
  linksTitle: 'The tools on this page',
  links: [
    { href: '/weighted-random-picker', title: 'Percentage wheel', desc: 'Odds in %, limited quantities.' },
    { href: '/wheel-of-names', title: 'Wheel of names', desc: 'Classes remembered, fair turns.' },
    { href: '/instagram-giveaway-picker', title: 'Instagram giveaway picker', desc: 'Comments in, winners and backups out.' },
    { href: '/secret-santa-generator', title: 'Secret Santa', desc: 'One private link per person.' },
    { href: '/yes-no-wheel', title: 'Yes or no wheel', desc: 'One spin, or best of 3.' },
    { href: '/coin-flip', title: 'Coin flip', desc: '1, 10, 100 or 1,000 coins.' },
    { href: '/wheel-spinner-for-presentations', title: 'Official draw', desc: 'Sealed before the spin, with a certificate.' },
    { href: '/how-the-wheel-works', title: 'How the wheel picks', desc: 'The method, step by step.' },
  ],
};

/** French spacing: a narrow no-break space before : ; ? ! % » and after «, and in 1 000. */
const frenchSpaces = <T,>(v: T): T => {
  if (typeof v === 'string') {
    return v
      .replace(/ ([:;?!%»])/g, ' $1')
      .replace(/« /g, '« ')
      .replace(/(\d) (\d{3})(?!\d)/g, '$1 $2') as T;
  }
  if (Array.isArray(v)) return v.map(frenchSpaces) as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, frenchSpaces(x)])) as T;
  return v;
};

const fr: ComparePageText = frenchSpaces({
  path: '/alternative-wheel-of-names',
  locale: 'fr_FR',
  hreflang: 'fr',
  title: 'Alternative gratuite à Wheel of Names : comparatif honnête',
  description: 'Real Wheel Picker, Wheel of Names et Picker Wheel côte à côte : fonctions, vie privée, publicité et prix, sources à l’appui, et ce que chacun fait mieux.',
  homeLabel: 'Accueil',
  crumb: 'Alternative à Wheel of Names',
  h1: 'Alternative à Wheel of Names : le comparatif honnête',
  lede: 'Real Wheel Picker est une roue gratuite, indépendante de Wheel of Names. Voici comment elle se compare à Wheel of Names et à Picker Wheel, fonction par fonction, d’après leurs propres pages.',
  short: {
    won: ['Prenez Wheel of Names pour', 'des images sur les parts, de la musique, une roue à vos couleurs, un compte qui garde vos roues, des outils pour le streaming.'],
    us: ['Prenez Real Wheel Picker pour', 'une roue avec pourcentages et lots limités, des classes où chacun passe à son tour, un tirage parmi des commentaires, des liens Secret Santa privés, un tirage que chacun peut vérifier.'],
  },
  disclosure: 'Real Wheel Picker, c’est nous. Ce que cette page dit des deux autres vient de leurs propres pages, en décembre 2026.',
  tableTitle: 'Les trois roues côte à côte',
  tableLede: 'En décembre 2026. « Non décrit » signifie que les pages de l’outil n’en parlent pas : la fonction peut tout de même exister.',
  cols: {
    feature: 'Fonction',
    us: 'Real Wheel Picker', usSub: 'Ce site',
    won: 'Wheel of Names', wonSub: `D’après sa ${src(WON_FAQ, 'FAQ')} et sa ${src(WON_HOME, 'page d’accueil')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'D’après sa page d’accueil'),
  },
  groups: [
    {
      title: 'Prix, compte et vie privée',
      rows: [
        { f: 'Prix', us: i('Gratuit, financé par des annonces Google AdSense. Aucune offre payante.'), won: i('Gratuit, avec publicité ; « Close ads » la masque pour la session. Aucune offre payante.'), pw: i('Gratuit, avec publicité. L’offre Premium la retire.') },
        { f: 'Compte', us: i('Aucun : rien à créer.'), won: i('Facultatif : connectez-vous pour garder vos roues dans son cloud.'), pw: i('Compte gratuit facultatif pour les fichiers en ligne : 15, ou 120 en Premium.') },
        { f: 'Où est gardée votre liste', us: i('Dans votre navigateur, tant que vous ne partagez pas la roue.'), won: i('Sur votre appareil ; dans son cloud (centres de données aux États-Unis) une fois connecté.'), pw: i('Dans votre navigateur ; dans son cloud avec un compte.') },
        { f: 'Comment le gagnant est tiré', us: i(`${GEN}, le générateur cryptographique du navigateur ; la <a href="/how-the-wheel-works" hreflang="en">méthode</a> est publiée (en anglais).`), won: i(`${GEN}, d’après sa FAQ.`), pw: i('Un « algorithme avancé », sans nommer le générateur.') },
        { f: 'Langues', us: i('22'), won: i('Interface en 65 langues'), pw: nd('Non indiqué sur sa page d’accueil') },
      ],
    },
    {
      title: 'Tirage et résultats',
      rows: [
        { f: 'Poids et pourcentages', us: y('Un pourcentage par entrée, « Ajuster à 100 % », chances affichées ou cachées.'), won: y('Des poids, en mode Advanced.'), pw: y('Un poids par entrée.') },
        { f: 'Quantités limitées par lot', us: y('Un lot épuisé quitte la roue.'), won: nd('Non décrit dans sa FAQ.'), pw: nd('Non décrit sur sa page d’accueil.') },
        { f: 'Sans répétition', us: y('« Retirer chaque gagnant », ou une classe enregistrée : chacun une fois avant que quelqu’un passe deux fois.'), won: y('Un bouton Remove après chaque tirage.'), pw: y('Le mode Elimination.') },
        { f: 'Classes mémorisées', us: y('Sur votre appareil : chacun son tour, les absents, un historique à télécharger (CSV).'), won: nd('Non décrit dans sa FAQ.'), pw: nd('Non décrit sur sa page d’accueil.') },
        { f: 'Historique des résultats', us: y('Chaque résultat avec son heure ; Copier ou CSV.'), won: nd('Non décrit dans sa FAQ.'), pw: y('Les résultats de la visite, le total des scores, une page de résultats.') },
        { f: 'Tirage parmi des commentaires', us: y('Collez les commentaires : doublons, bots, règles de mention et de mot-clé ; gagnants et suppléants.'), won: nd('Non décrit dans sa FAQ.'), pw: nd('Non décrit sur sa page d’accueil.') },
        { f: 'Secret Santa', us: y('Un lien privé par personne, sans adresse e-mail.'), won: nd('Non décrit dans sa FAQ.'), pw: nd('Pas parmi les outils de sa page d’accueil.') },
        { f: 'Résultat en image', us: y('Une carte 1080 × 1350 dessinée sur votre appareil.'), won: nd('Non décrit dans sa FAQ.'), pw: y('Une image des résultats, depuis sa page de résultats.') },
        { f: 'Un tirage que chacun peut vérifier', us: y('Tirage professionnel : une empreinte avant le lancer, un certificat après.'), won: nd('Non décrit dans sa FAQ.'), pw: nd('Non décrit sur sa page d’accueil.') },
      ],
    },
    {
      title: 'Apparence, son et intégrations',
      rows: [
        { f: 'Images sur les entrées', us: n('Non : du texte seulement.'), won: y('Import d’image, ou recherche dans Unsplash.'), pw: y('Oui ; images HD en Premium.') },
        { f: 'Son et musique', us: i('Son activé ou coupé.'), won: y('Tic-tac et applaudissements ; plus de 150 musiques et effets sonores.'), pw: y('Son activé ou coupé, sons personnalisés.') },
        { f: 'Apparence', us: i('Thèmes de couleurs.'), won: y('Logo au centre, image de fond, thèmes de couleurs, taille du centre.'), pw: y('Couleurs et thèmes ; image de fond et logo en Premium.') },
        { f: 'Partage', us: y('Liens courts, un lien qui ne stocke rien, code d’intégration.'), won: y('Liens de partage, liens pour lancer seulement, code d’intégration.'), pw: y('Fichiers partagés et pages de résultats.') },
        { f: 'Streaming et développeurs', us: n('Ni API ni panneau de streaming.'), won: y('Source OBS et Streamlabs, panneau de contrôle pour le streaming, API publique.'), pw: nd('Non décrit sur sa page d’accueil.') },
        { f: 'Open source', us: n('Non.'), won: y('Oui, et il peut être auto-hébergé.'), pw: nd('Non indiqué sur sa page d’accueil.') },
      ],
    },
  ],
  tableNote: `Sources : la ${src(WON_FAQ, 'FAQ')} et la ${src(WON_HOME, 'page d’accueil')} de Wheel of Names ; la ${src(PW_HOME, 'page d’accueil')} de Picker Wheel ; lues les 13 et 14 décembre 2026.`,
  chooseTitle: 'Choisissez Real Wheel Picker si…',
  chooseLede: 'Huit besoins pour lesquels il a été conçu, chacun avec l’outil qui y répond.',
  choose: [
    { title: 'Vos lots ont des chances fixées, et certains s’épuisent', text: 'Donnez à chaque lot son pourcentage, appuyez sur « Ajuster à 100 % » et activez « Quantités limitées » : un lot épuisé quitte la roue, et les chances des autres sont recalculées.', href: '/tirage-au-sort-pondere', cta: 'Ouvrir la roue avec pourcentage' },
    { title: 'Vous interrogez des élèves chaque jour', text: 'Enregistrez chaque classe dans « Mes classes » : chacun passe avant que quelqu’un repasse, « Faire l’appel » écarte les absents du jour, et chaque tirage est noté, prêt pour un fichier CSV.', href: '/roue-des-noms', cta: 'Ouvrir la roue des noms' },
    { title: 'Vous tirez au sort parmi des commentaires', text: 'Collez les commentaires tels que copiés : doublons fusionnés, bots présumés et votre propre compte mis de côté, règles de mention et de mot-clé appliquées. Puis tirez gagnants et suppléants.', href: '/tirage-au-sort-instagram', cta: 'Ouvrir le tirage Instagram' },
    { title: 'Vous organisez un Secret Santa', text: 'Chacun reçoit un lien privé qui montre le nom qu’il a tiré : sans adresse e-mail, sans compte, avec des exclusions si deux personnes ne doivent pas se tirer.', href: '/secret-santa-tirage-au-sort', cta: 'Ouvrir le Secret Santa' },
    { title: 'Vous voulez publier le résultat', text: 'Le bouton « Image » du ticket dessine sur votre appareil une carte 1080 × 1350, prête pour une story ou un groupe ; celle de la roue oui ou non peut montrer la question.', href: '/roue-oui-ou-non', cta: 'Ouvrir la roue oui ou non' },
    { title: 'Vous devez garder une trace des gagnants', text: 'Chaque résultat est listé avec l’heure du tirage. Copiez la liste, ou téléchargez-la en fichier CSV pour vos archives.', href: '/tirage-au-sort', cta: 'Lancer la roue' },
    { title: 'Il vous faut plus qu’une roue', text: 'Une roue oui ou non qui peut jouer au meilleur des 3, un pile ou face qui lance 10, 100 ou 1 000 pièces et montre la fourchette d’une pièce équitable, un tirage d’équipes, un ordre de passage.', href: '/pile-ou-face', cta: 'Lancer une pièce' },
    { title: 'Vous devez prouver que le tirage était honnête', text: 'Le <a href="/tirage-au-sort-professionnel">tirage au sort professionnel</a> scelle le résultat avant le lancer et donne un certificat que chacun peut vérifier ; un gagnant peut le contrôler sur <a href="/ai-je-vraiment-gagne">Ai-je vraiment gagné ?</a>', href: '/comment-faire-un-tirage-au-sort', cta: 'Comment faire un tirage au sort' },
  ],
  wonTitle: 'Ce que Wheel of Names fait mieux',
  wonLede: 'D’après sa FAQ et sa page d’accueil, en décembre 2026. Si c’est ce qui compte le plus pour vous, c’est lui qu’il vous faut.',
  won: [
    { title: 'Des images sur les parts', text: 'Chaque entrée peut porter une image, importée ou trouvée par une recherche dans Unsplash. Real Wheel Picker ne propose que du texte.' },
    { title: 'Du son et de la musique', text: 'Tic-tac et applaudissements, et une bibliothèque de plus de 150 musiques et effets sonores.' },
    { title: 'Une roue à votre image', text: 'Un logo au centre, une image de fond, des thèmes de couleurs, et un centre de la taille XS à XXL.' },
    { title: 'Un compte qui garde vos roues', text: 'Une fois connecté, vous retrouvez vos roues dans son cloud, sur un autre appareil. Ici, les listes restent sur l’appareil, sauf si vous les partagez.' },
    { title: 'Streamers et développeurs', text: 'Une source pour OBS et Streamlabs, un panneau de contrôle pour le streaming, une intégration pilotable en JavaScript et une API publique pour les roues enregistrées.' },
    { title: 'Open source', text: 'Son code est un fork d’un projet open source, et il peut être auto-hébergé.' },
    { title: 'Les grandes listes', text: 'Jusqu’à 1 000 noms sur la roue à la fois, l’import depuis Google Sheets, et plusieurs roues lancées ensemble.' },
    { title: 'Plus de langues, un nom connu', text: 'Une interface en 65 langues, et le nom que beaucoup connaissent : des blogs d’enseignants disent « wheel of names » pour parler de lui.' },
  ],
  pwTitle: 'Ce que Picker Wheel fait mieux',
  pwLede: 'D’après sa page d’accueil, en décembre 2026.',
  pw: [
    { title: 'Trois modes', text: 'Normal, Elimination (le résultat quitte la roue) et Accumulation (chaque résultat est compté d’un lancer à l’autre).' },
    { title: 'Des images et une page de résultats', text: 'Des entrées en image, une page de résultats à partager ou à enregistrer en image, et la vidéo des 10 derniers lancers.' },
    { title: 'Une offre payante sans publicité', text: 'L’offre Premium retire la publicité et ajoute les images HD, une image de fond, un logo et plus de fichiers en ligne (120 au lieu de 15).' },
    { title: 'Des idées d’entrées par IA', text: 'Il peut proposer les entrées d’une roue grâce à l’IA, dans une limite quotidienne.' },
  ],
  faqTitle: 'Les questions qu’on nous pose',
  faq: [
    { q: 'Real Wheel Picker fait-il partie de Wheel of Names ?', a: 'Non. Real Wheel Picker (realwheelpicker.com) est un site indépendant, sans lien avec Wheel of Names (wheelofnames.com) ni avec Picker Wheel (pickerwheel.com). Leurs noms ne figurent sur cette page que pour comparer les outils.' },
    { q: 'Real Wheel Picker est-il gratuit ? Y a-t-il de la publicité ?', a: 'Il est gratuit, sans compte et sans offre payante. Le site est financé par des annonces Google AdSense, tenues à l’écart de la roue et de son bouton ; la bannière des cookies vous permet de refuser les annonces personnalisées.' },
    { q: 'Lequel est le plus aléatoire, Wheel of Names ou Real Wheel Picker ?', a: 'Aucun des deux : tous deux disent tirer avec crypto.getRandomValues(), le générateur cryptographique du navigateur. Real Wheel Picker publie en plus <a href="/how-the-wheel-works" hreflang="en">comment un nombre aléatoire devient un nom</a> (en anglais), et son <a href="/tirage-au-sort-professionnel">tirage au sort professionnel</a> scelle le résultat avant le lancer pour que chacun puisse le vérifier. La page d’accueil de Picker Wheel parle d’un « algorithme avancé » sans nommer son générateur.' },
    { q: 'Puis-je reprendre ma liste de Wheel of Names ?', a: 'Oui. Copiez les entrées de sa zone de texte et collez-les dans la liste, une par ligne, ou importez un fichier CSV, TXT ou Excel, ou le lien d’un Google Sheets partagé avec « Tous les utilisateurs disposant du lien ». Les poids vont sur la <a href="/tirage-au-sort-pondere">roue avec pourcentage</a> ; les images ne suivent pas, les entrées étant ici du texte seulement.' },
    { q: 'Real Wheel Picker garde-t-il un historique des résultats ?', a: 'Oui. Chaque résultat est listé avec l’heure du tirage, et la liste se copie ou se télécharge en fichier CSV ; les derniers résultats restent sur votre appareil pour la visite suivante, et une classe enregistrée garde tous ses tirages. La FAQ de Wheel of Names ne décrit pas d’historique ; Picker Wheel liste les résultats de la visite en cours et propose une page de résultats.' },
    { q: 'Quand vaut-il mieux prendre Wheel of Names ?', a: 'Quand vous voulez des images sur les parts, de la musique et des effets sonores, un logo et une image de fond, un compte qui garde vos roues dans le cloud, une API publique ou une configuration pour le streaming dans OBS. Il est aussi open source.' },
  ],
  methodTitle: 'Comment cette page a été faite',
  method: [
    `Real Wheel Picker, c’est nous : lisez donc cette page comme le comparatif de l’un des éditeurs. Ce qu’elle dit de Wheel of Names vient de ${src(WON_FAQ, 'sa FAQ')} et de ${src(WON_HOME, 'sa page d’accueil')} ; ce qu’elle dit de Picker Wheel, de ${src(PW_HOME, 'sa page d’accueil')}. Nous les avons lues les 13 et 14 décembre 2026.`,
    '« Non décrit » signifie que ces pages ne décrivent pas une fonction : elle peut exister ailleurs, ou arriver plus tard. Ni notes ni nombre d’utilisateurs : le tableau dit ce que chaque outil affirme, rien de plus.',
    'Wheel of Names et Picker Wheel sont les noms des outils de leurs propriétaires, cités ici pour les comparer. Une erreur, un changement ? <a href="/contact">Écrivez-nous</a>, et nous corrigerons la page.',
  ],
  linksTitle: 'Les outils de cette page',
  links: [
    { href: '/tirage-au-sort-pondere', title: 'Roue avec pourcentage', desc: 'Chances en %, quantités limitées.' },
    { href: '/roue-des-noms', title: 'Roue des noms', desc: 'Classes mémorisées, chacun son tour.' },
    { href: '/tirage-au-sort-instagram', title: 'Tirage au sort Instagram', desc: 'Les commentaires, puis gagnants et suppléants.' },
    { href: '/secret-santa-tirage-au-sort', title: 'Secret Santa', desc: 'Un lien privé par personne.' },
    { href: '/roue-oui-ou-non', title: 'Roue oui ou non', desc: 'Un lancer, ou au meilleur des 3.' },
    { href: '/pile-ou-face', title: 'Pile ou face', desc: '1, 10, 100 ou 1 000 pièces.' },
    { href: '/tirage-au-sort-professionnel', title: 'Tirage au sort professionnel', desc: 'Scellé avant le lancer, avec certificat.' },
    { href: '/comment-faire-un-tirage-au-sort', title: 'Comment faire un tirage au sort', desc: 'Méthode, preuve et règles, pas à pas.' },
  ],
});

export const COMPARE_PAGES: Record<CompareLang, ComparePageText> = { en, fr } as Record<CompareLang, ComparePageText>;

/** The pages of the cluster that exist, each naming all the others (and English as x-default). */
export const compareHreflang = () => {
  const pages = Object.values(COMPARE_PAGES).filter(Boolean);
  return [
    ...pages.map((p) => ({ hreflang: p.hreflang, href: `https://realwheelpicker.com${p.path}` })),
    { hreflang: 'x-default', href: `https://realwheelpicker.com${COMPARE_PAGES.en.path}` },
  ];
};
