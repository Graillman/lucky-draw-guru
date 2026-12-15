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
  /** The main call to action under the two short answers: the language's home wheel. */
  cta: string;
  ctaHref: string;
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
  cta: 'Spin the wheel now',
  ctaHref: '/',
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
    { href: '/best-free-wheel-spinner', title: 'Best free spinning wheels', desc: 'What to check before you spin.' },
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
  cta: 'Lancer la roue maintenant',
  ctaHref: '/tirage-au-sort',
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

const es: ComparePageText = {
  path: '/alternativa-a-wheel-of-names',
  locale: 'es_ES',
  hreflang: 'es',
  title: 'Alternativa gratis a Wheel of Names: comparativa honesta',
  description: 'Real Wheel Picker, Wheel of Names y Picker Wheel frente a frente: funciones, privacidad, anuncios y precio, con fuentes, y lo que cada uno hace mejor.',
  homeLabel: 'Inicio',
  crumb: 'Alternativa a Wheel of Names',
  h1: 'Alternativa a Wheel of Names: una comparativa honesta',
  lede: 'Real Wheel Picker es una ruleta gratuita, independiente de Wheel of Names. Así se compara con Wheel of Names y Picker Wheel, función por función, según sus propias páginas.',
  short: {
    won: ['Elige Wheel of Names para', 'imágenes en los sectores, música, una ruleta a tu estilo, una cuenta que guarda tus ruletas, herramientas para streaming.'],
    us: ['Elige Real Wheel Picker para', 'ruletas con porcentajes y premios limitados, clases en las que todos tienen su turno, sorteos entre comentarios, enlaces privados de amigo invisible, sorteos que cualquiera puede comprobar.'],
  },
  disclosure: 'Real Wheel Picker es nuestro. Lo que esta página dice de los otros dos sale de sus propias páginas, en diciembre de 2026.',
  cta: 'Girar la ruleta ahora',
  ctaHref: '/sorteo-online',
  tableTitle: 'Las tres ruletas, frente a frente',
  tableLede: 'En diciembre de 2026. «No descrito» significa que las páginas de la herramienta no lo mencionan: puede existir igualmente.',
  cols: {
    feature: 'Función',
    us: 'Real Wheel Picker', usSub: 'Este sitio',
    won: 'Wheel of Names', wonSub: `Según sus ${src(WON_FAQ, 'preguntas frecuentes')} y su ${src(WON_HOME, 'página de inicio')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'Según su página de inicio'),
  },
  groups: [
    {
      title: 'Precio, cuenta y privacidad',
      rows: [
        { f: 'Precio', us: i('Gratis, financiado con anuncios de Google AdSense. Sin plan de pago.'), won: i('Gratis, con anuncios; «Close ads» los oculta durante la sesión. Sin plan de pago.'), pw: i('Gratis, con anuncios. El plan Premium los quita.') },
        { f: 'Cuenta', us: i('Ninguna: no hay nada que crear.'), won: i('Opcional: inicia sesión para guardar ruletas en su nube.'), pw: i('Cuenta gratuita opcional para archivos en la nube: 15, o 120 con Premium.') },
        { f: 'Dónde se guarda tu lista', us: i('En tu navegador, mientras no compartas la ruleta.'), won: i('En tu dispositivo; en su nube (centros de datos en EE. UU.) al iniciar sesión y guardar.'), pw: i('En tu navegador; en su nube con una cuenta.') },
        { f: 'Cómo se elige al ganador', us: i(`${GEN}, el generador criptográfico del navegador; el <a href="/how-the-wheel-works" hreflang="en">método</a> está publicado (en inglés).`), won: i(`${GEN}, según sus preguntas frecuentes.`), pw: i('Un «algoritmo avanzado», sin nombrar el generador.') },
        { f: 'Idiomas', us: i('22'), won: i('Interfaz en 65 idiomas'), pw: nd('No indicado en su página de inicio') },
      ],
    },
    {
      title: 'Sorteo y resultados',
      rows: [
        { f: 'Pesos y porcentajes', us: y('Un porcentaje por entrada, «Ajustar a 100 %», probabilidades visibles u ocultas.'), won: y('Pesos, en el modo Advanced.'), pw: y('Un peso por entrada.') },
        { f: 'Cantidades limitadas por premio', us: y('Un premio agotado sale de la ruleta.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: nd('No descrito en su página de inicio.') },
        { f: 'Sin repetir', us: y('Quitar a cada ganador, o una clase guardada: todos una vez antes de que alguien repita.'), won: y('Un botón Remove tras cada giro.'), pw: y('El modo Elimination.') },
        { f: 'Clases guardadas', us: y('En tu dispositivo: turnos, ausencias y un registro para descargar (CSV).'), won: nd('No descrito en sus preguntas frecuentes.'), pw: nd('No descrito en su página de inicio.') },
        { f: 'Historial de resultados', us: y('Cada resultado con su hora; Copiar o CSV.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: y('Los resultados de la visita, un resumen de puntuaciones, una página de resultados.') },
        { f: 'Sorteos entre comentarios', us: y('Pega los comentarios: duplicados, bots, reglas de mención y de palabra; ganadores y suplentes.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: nd('No descrito en su página de inicio.') },
        { f: 'Amigo invisible', us: y('Un enlace privado por persona, sin correo electrónico.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: nd('No figura entre las herramientas de su página de inicio.') },
        { f: 'Resultado como imagen', us: y('Una tarjeta de 1080 × 1350 creada en tu dispositivo.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: y('Una imagen de los resultados, desde su página de resultados.') },
        { f: 'Un sorteo que cualquiera puede comprobar', us: y('Sorteos oficiales: una huella antes del giro, un certificado después.'), won: nd('No descrito en sus preguntas frecuentes.'), pw: nd('No descrito en su página de inicio.') },
      ],
    },
    {
      title: 'Aspecto, sonido e integraciones',
      rows: [
        { f: 'Imágenes en las entradas', us: n('No: solo texto.'), won: y('Sube una imagen o búscala en Unsplash.'), pw: y('Sí; imágenes HD con Premium.') },
        { f: 'Sonido y música', us: i('Sonido activado o desactivado.'), won: y('Tictac y aplausos; más de 150 pistas de música y efectos de sonido.'), pw: y('Sonido activado o desactivado, sonidos propios.') },
        { f: 'Aspecto', us: i('Temas de colores.'), won: y('Logo en el centro, imagen de fondo, temas de colores, tamaño del centro.'), pw: y('Colores y temas; imagen de fondo y logo con Premium.') },
        { f: 'Compartir', us: y('Enlaces cortos, un enlace que no guarda nada, código para insertar.'), won: y('Enlaces para compartir, enlaces solo para girar, código para insertar.'), pw: y('Archivos compartidos y páginas de resultados.') },
        { f: 'Streaming y desarrolladores', us: n('Sin API ni panel de streaming.'), won: y('Fuente para OBS y Streamlabs, panel de control para streaming, API pública.'), pw: nd('No descrito en su página de inicio.') },
        { f: 'Código abierto', us: n('No.'), won: y('Sí, y se puede alojar en un servidor propio.'), pw: nd('No indicado en su página de inicio.') },
      ],
    },
  ],
  tableNote: `Fuentes: las ${src(WON_FAQ, 'preguntas frecuentes')} y la ${src(WON_HOME, 'página de inicio')} de Wheel of Names; la ${src(PW_HOME, 'página de inicio')} de Picker Wheel; consultadas el 13 y el 14 de diciembre de 2026.`,
  chooseTitle: 'Elige Real Wheel Picker si…',
  chooseLede: 'Ocho necesidades para las que está hecho, cada una con la herramienta que la cubre.',
  choose: [
    { title: 'Tus premios tienen probabilidades fijas, y algunos se agotan', text: 'Da a cada premio su porcentaje, pulsa «Ajustar a 100 %» y activa «Cantidades limitadas»: un premio agotado sale de la ruleta y las probabilidades de los demás se recalculan.', href: '/ruleta-con-porcentajes', cta: 'Abrir la ruleta con porcentajes' },
    { title: 'Sacas a alumnos cada día', text: 'Guarda cada clase en «Mis clases»: todos salen una vez antes de que alguien repita, «Pasar lista» deja fuera a quien falta hoy y cada elección queda anotada para un archivo CSV.', href: '/rueda-de-la-suerte', cta: 'Abrir la ruleta de nombres' },
    { title: 'Sorteas entre los comentarios de una publicación', text: 'Pega los comentarios tal como los copiaste: se juntan los duplicados, se apartan los posibles bots y tu propia cuenta, se aplican las reglas de mención y de palabra. Luego sortea ganadores y suplentes.', href: '/instagram-giveaway-picker', cta: 'Abrir el sorteo de Instagram (en inglés)' },
    { title: 'Organizas un amigo invisible', text: 'Cada persona recibe un enlace privado que muestra el nombre que le tocó: sin correo electrónico, sin cuenta, con exclusiones si dos personas no deben tocarse entre sí.', href: '/amigo-invisible', cta: 'Abrir el amigo invisible' },
    { title: 'Quieres publicar el resultado', text: 'El botón «Imagen» del resultado crea en tu dispositivo una tarjeta de 1080 × 1350, lista para una historia o un grupo; la de la ruleta sí o no puede mostrar la pregunta.', href: '/ruleta-si-o-no', cta: 'Abrir la ruleta sí o no' },
    { title: 'Necesitas un registro de quién ganó', text: 'Cada resultado aparece con la hora en que salió. Copia la lista o descárgala como archivo CSV para tus registros.', href: '/sorteo-online', cta: 'Girar la ruleta' },
    { title: 'Necesitas algo más que una ruleta', text: 'Una ruleta sí o no que puede jugar al mejor de 3, un cara o cruz que lanza 10, 100 o 1000 monedas y muestra el margen de una moneda justa, un generador de equipos, un orden aleatorio.', href: '/cara-o-cruz', cta: 'Lanzar una moneda' },
    { title: 'Tienes que demostrar que el sorteo fue limpio', text: 'El método está publicado. Un <a href="/wheel-spinner-for-presentations" hreflang="en">sorteo oficial</a> sella el resultado antes del giro y da un certificado que cualquiera puede comprobar (páginas en inglés).', href: '/how-the-wheel-works', cta: 'Cómo elige la ruleta (en inglés)' },
  ],
  wonTitle: 'Lo que Wheel of Names hace mejor',
  wonLede: 'Según sus preguntas frecuentes y su página de inicio, en diciembre de 2026. Si es lo que más te importa, es la que te conviene.',
  won: [
    { title: 'Imágenes en los sectores', text: 'Cada entrada puede llevar una imagen, subida o buscada en Unsplash. Real Wheel Picker solo admite texto.' },
    { title: 'Sonido y música', text: 'Tictac y aplausos, y una biblioteca de más de 150 pistas de música y efectos de sonido.' },
    { title: 'Una ruleta a tu estilo', text: 'Un logo en el centro, una imagen de fondo, temas de colores y un centro de tamaño XS a XXL.' },
    { title: 'Una cuenta que guarda tus ruletas', text: 'Con la sesión iniciada, tus ruletas quedan en su nube y las abres en otro dispositivo. Aquí, las listas se quedan en el dispositivo salvo que las compartas.' },
    { title: 'Streamers y desarrolladores', text: 'Una fuente para OBS y Streamlabs, un panel de control para streaming, un código para insertar que se maneja con JavaScript y una API pública para las ruletas guardadas.' },
    { title: 'Código abierto', text: 'Su código es una bifurcación de un proyecto de código abierto, y se puede alojar en un servidor propio.' },
    { title: 'Listas grandes', text: 'Hasta 1000 nombres en la ruleta a la vez, importación desde Google Sheets y varias ruletas girando juntas.' },
    { title: 'Más idiomas, un nombre conocido', text: 'Una interfaz en 65 idiomas, y el nombre que mucha gente conoce: hay blogs de docentes que dicen «wheel of names» para referirse a ella.' },
  ],
  pwTitle: 'Lo que Picker Wheel hace mejor',
  pwLede: 'Según su página de inicio, en diciembre de 2026.',
  pw: [
    { title: 'Tres modos', text: 'Normal, Elimination (el resultado sale de la ruleta) y Accumulation (cada resultado se cuenta de un giro a otro).' },
    { title: 'Imágenes y una página de resultados', text: 'Entradas con imagen, una página de resultados para compartir o guardar como imagen, y el vídeo de los 10 últimos giros.' },
    { title: 'Un plan de pago sin anuncios', text: 'Premium quita los anuncios y añade imágenes HD, una imagen de fondo, un logo y más archivos en la nube (120 en lugar de 15).' },
    { title: 'Ideas de entradas con IA', text: 'Puede proponer las entradas de una ruleta con IA, con un límite diario.' },
  ],
  faqTitle: 'Lo que nos preguntan',
  faq: [
    { q: '¿Real Wheel Picker es parte de Wheel of Names?', a: 'No. Real Wheel Picker (realwheelpicker.com) es un sitio independiente, sin relación con Wheel of Names (wheelofnames.com) ni con Picker Wheel (pickerwheel.com). Sus nombres aparecen en esta página solo para comparar las herramientas.' },
    { q: '¿Real Wheel Picker es gratis? ¿Tiene anuncios?', a: 'Es gratis, sin cuenta y sin plan de pago. El sitio se financia con anuncios de Google AdSense, apartados de la ruleta y de su botón; el aviso de cookies te permite rechazar los anuncios personalizados.' },
    { q: '¿Cuál es más aleatoria, Wheel of Names o Real Wheel Picker?', a: 'Ninguna: las dos dicen sortear con crypto.getRandomValues(), el generador criptográfico del navegador. Real Wheel Picker publica además <a href="/how-the-wheel-works" hreflang="en">cómo un número aleatorio se convierte en un nombre</a> (en inglés), y sus sorteos oficiales sellan el resultado antes del giro para que cualquiera pueda comprobarlo. La página de inicio de Picker Wheel habla de un «algoritmo avanzado» sin nombrar su generador.' },
    { q: '¿Puedo pasar mi lista desde Wheel of Names?', a: 'Sí. Copia las entradas de su cuadro de texto y pégalas en la lista, una por línea, o importa un archivo CSV, TXT o Excel, o el enlace de una hoja de Google Sheets compartida con «Cualquier persona con el enlace». Los pesos van en la <a href="/ruleta-con-porcentajes">ruleta con porcentajes</a>; las imágenes no se pasan, porque aquí las entradas son solo texto.' },
    { q: '¿Real Wheel Picker guarda un historial de resultados?', a: 'Sí. Cada resultado aparece con la hora en que salió, y la lista se puede copiar o descargar como archivo CSV; los últimos resultados se quedan en tu dispositivo para la próxima visita, y una clase guardada conserva todas sus elecciones. Las preguntas frecuentes de Wheel of Names no describen un historial; Picker Wheel muestra los resultados de la visita actual y tiene una página de resultados.' },
    { q: '¿Cuándo conviene más Wheel of Names?', a: 'Cuando quieres imágenes en los sectores, música y efectos de sonido, un logo y una imagen de fondo, una cuenta que guarde tus ruletas en la nube, una API pública o una configuración para hacer streaming en OBS. Además, es de código abierto.' },
  ],
  methodTitle: 'Cómo se hizo esta página',
  method: [
    `Real Wheel Picker es nuestro, así que lee esta página como la comparativa de uno de los creadores. Lo que dice de Wheel of Names sale de ${src(WON_FAQ, 'sus preguntas frecuentes')} y de ${src(WON_HOME, 'su página de inicio')}; lo que dice de Picker Wheel, de ${src(PW_HOME, 'su página de inicio')}. Las consultamos el 13 y el 14 de diciembre de 2026.`,
    '«No descrito» significa que esas páginas no describen una función: puede existir en otro sitio o llegar más adelante. Ni notas ni cifras de usuarios: la tabla dice lo que cada herramienta afirma, nada más.',
    'Wheel of Names y Picker Wheel son los nombres de las herramientas de sus propietarios, citados aquí solo para compararlas. ¿Has visto un error o un cambio? <a href="/contact">Escríbenos</a> y corregiremos la página.',
  ],
  linksTitle: 'Las herramientas de esta página',
  links: [
    { href: '/ruleta-con-porcentajes', title: 'Ruleta con porcentajes', desc: 'Probabilidades en %, cantidades limitadas.' },
    { href: '/rueda-de-la-suerte', title: 'Ruleta de nombres', desc: 'Clases guardadas, turnos justos.' },
    { href: '/amigo-invisible', title: 'Amigo invisible', desc: 'Un enlace privado por persona.' },
    { href: '/ruleta-si-o-no', title: 'Ruleta sí o no', desc: 'Un giro, o al mejor de 3.' },
    { href: '/cara-o-cruz', title: 'Cara o cruz', desc: '1, 10, 100 o 1000 monedas.' },
    { href: '/generador-de-equipos-aleatorios', title: 'Generador de equipos', desc: 'Equipos igualados al azar.' },
    { href: '/instagram-giveaway-picker', title: 'Sorteo de Instagram', desc: 'Comentarios, ganadores y suplentes (en inglés).' },
    { href: '/wheel-spinner-for-presentations', title: 'Sorteo oficial', desc: 'Sellado antes del giro (en inglés).' },
  ],
};

const de: ComparePageText = {
  path: '/alternative-zu-wheel-of-names',
  locale: 'de_DE',
  hreflang: 'de',
  title: 'Alternative zu Wheel of Names: ein ehrlicher Vergleich',
  description: 'Real Wheel Picker, Wheel of Names und Picker Wheel im Vergleich: Funktionen, Datenschutz, Werbung und Preis, mit Quellen – und was jedes Tool besser kann.',
  homeLabel: 'Startseite',
  crumb: 'Alternative zu Wheel of Names',
  h1: 'Alternative zu Wheel of Names: ein ehrlicher Vergleich',
  lede: 'Real Wheel Picker ist ein kostenloses Glücksrad, unabhängig von Wheel of Names. So schneidet es neben Wheel of Names und Picker Wheel ab, Funktion für Funktion, nach deren eigenen Seiten.',
  short: {
    won: ['Nimm Wheel of Names für', 'Bilder auf den Feldern, Musik, ein Rad im eigenen Look, ein Konto, das deine Räder speichert, Werkzeuge fürs Streaming.'],
    us: ['Nimm Real Wheel Picker für', 'Glücksräder mit Prozenten und begrenzten Preisen, Klassen, in denen jeder drankommt, Auslosungen aus Kommentaren, private Wichtel-Links, Ziehungen, die jeder prüfen kann.'],
  },
  disclosure: 'Real Wheel Picker ist unser Projekt. Was diese Seite über die beiden anderen sagt, stammt von deren eigenen Seiten, Stand Dezember 2026.',
  cta: 'Jetzt das Rad drehen',
  ctaHref: '/zufallsgenerator',
  tableTitle: 'Die drei Räder im Vergleich',
  tableLede: 'Stand Dezember 2026. „Nicht beschrieben“ heißt: Die Seiten des Tools erwähnen es nicht – es kann trotzdem existieren.',
  cols: {
    feature: 'Funktion',
    us: 'Real Wheel Picker', usSub: 'Diese Website',
    won: 'Wheel of Names', wonSub: `Laut ${src(WON_FAQ, 'FAQ')} und ${src(WON_HOME, 'Startseite')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'Laut Startseite'),
  },
  groups: [
    {
      title: 'Preis, Konto und Datenschutz',
      rows: [
        { f: 'Preis', us: i('Kostenlos, finanziert durch Google-AdSense-Anzeigen. Kein Bezahlplan.'), won: i('Kostenlos, mit Werbung; „Close ads“ blendet sie für die Sitzung aus. Kein Bezahlplan.'), pw: i('Kostenlos, mit Werbung. Premium entfernt sie.') },
        { f: 'Konto', us: i('Keins: nichts anzulegen.'), won: i('Optional: Mit Anmeldung speicherst du Räder in seiner Cloud.'), pw: i('Optionales kostenloses Konto für Cloud-Dateien: 15, mit Premium 120.') },
        { f: 'Wo deine Liste liegt', us: i('In deinem Browser, solange du das Rad nicht teilst.'), won: i('Auf deinem Gerät; mit Anmeldung in seiner Cloud (Rechenzentren in den USA).'), pw: i('In deinem Browser; mit Konto in seiner Cloud.') },
        { f: 'Wie der Gewinner gezogen wird', us: i(`${GEN}, der kryptografische Zufallsgenerator des Browsers; die <a href="/how-the-wheel-works" hreflang="en">Methode</a> ist veröffentlicht (auf Englisch).`), won: i(`${GEN}, laut FAQ.`), pw: i('Ein „fortschrittlicher Algorithmus“, ohne den Generator zu nennen.') },
        { f: 'Sprachen', us: i('22'), won: i('Oberfläche in 65 Sprachen'), pw: nd('Auf der Startseite nicht angegeben') },
      ],
    },
    {
      title: 'Ziehung und Ergebnisse',
      rows: [
        { f: 'Gewichte und Prozente', us: y('Ein Prozentwert pro Eintrag, „Auf 100 % anpassen“, Chancen sichtbar oder verborgen.'), won: y('Gewichte im Advanced-Modus.'), pw: y('Ein Gewicht pro Eintrag.') },
        { f: 'Begrenzte Stückzahl pro Preis', us: y('Ein ausgegangener Preis verlässt das Rad.'), won: nd('In der FAQ nicht beschrieben.'), pw: nd('Auf der Startseite nicht beschrieben.') },
        { f: 'Ohne Wiederholung', us: y('Jeden Gewinner entfernen oder eine gespeicherte Klasse: jeder einmal, bevor jemand zweimal drankommt.'), won: y('Ein Remove-Button nach jeder Drehung.'), pw: y('Der Elimination-Modus.') },
        { f: 'Gespeicherte Klassen', us: y('Auf deinem Gerät: Reihenfolge, Abwesende und ein Protokoll zum Herunterladen (CSV).'), won: nd('In der FAQ nicht beschrieben.'), pw: nd('Auf der Startseite nicht beschrieben.') },
        { f: 'Ergebnisverlauf', us: y('Jedes Ergebnis mit Uhrzeit; Kopieren oder CSV.'), won: nd('In der FAQ nicht beschrieben.'), pw: y('Die Ergebnisse des Besuchs, eine Punkteübersicht, eine Ergebnisseite.') },
        { f: 'Auslosung aus Kommentaren', us: y('Kommentare einfügen: Duplikate, Bots, Regeln für Markierungen und Wörter; Gewinner und Nachrücker.'), won: nd('In der FAQ nicht beschrieben.'), pw: nd('Auf der Startseite nicht beschrieben.') },
        { f: 'Wichteln', us: y('Ein privater Link pro Person, ohne E-Mail-Adresse.'), won: nd('In der FAQ nicht beschrieben.'), pw: nd('Nicht unter den Tools seiner Startseite.') },
        { f: 'Ergebnis als Bild', us: y('Eine Karte im Format 1080 × 1350, erstellt auf deinem Gerät.'), won: nd('In der FAQ nicht beschrieben.'), pw: y('Ein Ergebnisbild, über seine Ergebnisseite.') },
        { f: 'Eine Ziehung, die jeder prüfen kann', us: y('Offizielle Ziehungen: ein Fingerabdruck vor der Drehung, ein Zertifikat danach.'), won: nd('In der FAQ nicht beschrieben.'), pw: nd('Auf der Startseite nicht beschrieben.') },
      ],
    },
    {
      title: 'Aussehen, Ton und Integrationen',
      rows: [
        { f: 'Bilder auf Einträgen', us: n('Nein: nur Text.'), won: y('Hochladen oder in Unsplash suchen.'), pw: y('Ja; HD-Bilder mit Premium.') },
        { f: 'Ton und Musik', us: i('Ton an oder aus.'), won: y('Ticken und Jubel; über 150 Musikstücke und Soundeffekte.'), pw: y('Ton an oder aus, eigene Sounds.') },
        { f: 'Aussehen', us: i('Farbthemen.'), won: y('Logo in der Mitte, Hintergrundbild, Farbthemen, Größe der Mitte.'), pw: y('Farben und Themen; Hintergrundbild und Logo mit Premium.') },
        { f: 'Teilen', us: y('Kurzlinks, ein Link, der nichts speichert, Einbettungscode.'), won: y('Teilen-Links, Links nur zum Drehen, Einbettungscode.'), pw: y('Geteilte Dateien und Ergebnisseiten.') },
        { f: 'Streaming und Entwickler', us: n('Keine API, kein Streaming-Panel.'), won: y('Quelle für OBS und Streamlabs, Steuerpanel fürs Streaming, öffentliche API.'), pw: nd('Auf der Startseite nicht beschrieben.') },
        { f: 'Open Source', us: n('Nein.'), won: y('Ja, und es lässt sich selbst hosten.'), pw: nd('Auf der Startseite nicht angegeben.') },
      ],
    },
  ],
  tableNote: `Quellen: ${src(WON_FAQ, 'FAQ')} und ${src(WON_HOME, 'Startseite')} von Wheel of Names; ${src(PW_HOME, 'Startseite')} von Picker Wheel; gelesen am 13. und 14. Dezember 2026.`,
  chooseTitle: 'Nimm Real Wheel Picker, wenn …',
  chooseLede: 'Acht Aufgaben, für die es gebaut ist, jede mit dem passenden Tool.',
  choose: [
    { title: 'Deine Preise haben feste Chancen, und manche gehen aus', text: 'Gib jedem Preis seinen Prozentwert, drück „Auf 100 % anpassen“ und schalte „Begrenzte Stückzahl“ ein: Ein ausgegangener Preis verlässt das Rad, die Chancen der übrigen werden neu berechnet.', href: '/gluecksrad-mit-prozent', cta: 'Glücksrad mit Prozent öffnen' },
    { title: 'Du nimmst jeden Tag Schüler dran', text: 'Speichere jede Klasse unter „Meine Klassen“: Jeder kommt einmal dran, bevor jemand zweimal drankommt, „Anwesenheit“ lässt Fehlende heute aus, und jede Ziehung wird für eine CSV-Datei protokolliert.', href: '/namenrad', cta: 'Glücksrad mit Namen öffnen' },
    { title: 'Du verlost unter Kommentaren', text: 'Füge die Kommentare so ein, wie du sie kopiert hast: Duplikate werden zusammengeführt, mutmaßliche Bots und dein eigenes Konto aussortiert, Regeln für Markierungen und Wörter angewendet. Dann Gewinner und Nachrücker ziehen.', href: '/instagram-giveaway-picker', cta: 'Instagram-Gewinnspiel öffnen (auf Englisch)' },
    { title: 'Du organisierst ein Wichteln', text: 'Jede Person bekommt einen privaten Link, der den gezogenen Namen zeigt: ohne E-Mail-Adresse, ohne Konto, mit Ausschlüssen, wenn sich zwei nicht gegenseitig ziehen sollen.', href: '/wichteln-auslosen', cta: 'Wichteln auslosen' },
    { title: 'Du willst das Ergebnis posten', text: 'Der Button „Bild“ beim Ergebnis erstellt auf deinem Gerät eine Karte im Format 1080 × 1350, bereit für eine Story oder einen Gruppenchat; beim Ja-oder-Nein-Rad auf Wunsch mit der Frage.', href: '/ja-oder-nein', cta: 'Ja-oder-Nein-Rad öffnen' },
    { title: 'Du brauchst einen Nachweis, wer gewonnen hat', text: 'Jedes Ergebnis steht mit der Uhrzeit in der Liste. Kopiere sie oder lade sie als CSV-Datei für deine Unterlagen herunter.', href: '/zufallsgenerator', cta: 'Rad drehen' },
    { title: 'Du brauchst mehr als ein Rad', text: 'Ein Ja-oder-Nein-Rad mit Best of 3, ein Münzwurf mit 10, 100 oder 1000 Münzen, der zeigt, in welchem Bereich eine faire Münze bleibt, ein Gruppen-Generator, ein Listen-Mischer.', href: '/kopf-oder-zahl', cta: 'Münze werfen' },
    { title: 'Du musst zeigen, dass die Ziehung fair war', text: 'Die Methode ist veröffentlicht. Eine <a href="/wheel-spinner-for-presentations" hreflang="en">offizielle Ziehung</a> versiegelt das Ergebnis vor der Drehung und gibt ein Zertifikat, das jeder prüfen kann (Seiten auf Englisch).', href: '/how-the-wheel-works', cta: 'So wählt das Rad (auf Englisch)' },
  ],
  wonTitle: 'Was Wheel of Names besser kann',
  wonLede: 'Laut FAQ und Startseite, Stand Dezember 2026. Wenn dir das am wichtigsten ist, bist du dort richtig.',
  won: [
    { title: 'Bilder auf den Feldern', text: 'Jeder Eintrag kann ein Bild tragen, hochgeladen oder über Unsplash gesucht. Real Wheel Picker kennt nur Text.' },
    { title: 'Ton und Musik', text: 'Ticken und Jubel, dazu eine Bibliothek mit über 150 Musikstücken und Soundeffekten.' },
    { title: 'Dein eigener Look', text: 'Ein Logo in der Mitte, ein Hintergrundbild, Farbthemen und eine Mitte von XS bis XXL.' },
    { title: 'Ein Konto, das deine Räder speichert', text: 'Angemeldet liegen deine Räder in seiner Cloud, bereit auf einem anderen Gerät. Hier bleiben Listen auf dem Gerät, außer du teilst sie.' },
    { title: 'Streamer und Entwickler', text: 'Eine Browserquelle für OBS und Streamlabs, ein Steuerpanel fürs Streaming, eine per JavaScript steuerbare Einbettung und eine öffentliche API für gespeicherte Räder.' },
    { title: 'Open Source', text: 'Sein Code ist ein Fork eines Open-Source-Projekts und lässt sich selbst hosten.' },
    { title: 'Große Listen', text: 'Bis zu 1000 Namen gleichzeitig auf dem Rad, Import aus Google Sheets und mehrere Räder, die zusammen drehen.' },
    { title: 'Mehr Sprachen, ein bekannter Name', text: 'Eine Oberfläche in 65 Sprachen und der Name, den viele kennen: Manche Lehrerblogs sagen „wheel of names“ und meinen dieses Tool.' },
  ],
  pwTitle: 'Was Picker Wheel besser kann',
  pwLede: 'Laut Startseite, Stand Dezember 2026.',
  pw: [
    { title: 'Drei Modi', text: 'Normal, Elimination (das Ergebnis verlässt das Rad) und Accumulation (jedes Ergebnis wird von Drehung zu Drehung gezählt).' },
    { title: 'Bilder und eine Ergebnisseite', text: 'Einträge mit Bild, eine Ergebnisseite zum Teilen oder als Bild zum Speichern und Videos der 10 letzten Drehungen.' },
    { title: 'Ein Bezahlplan ohne Werbung', text: 'Premium entfernt die Werbung und bringt HD-Bilder, ein Hintergrundbild, ein Logo und mehr Cloud-Dateien (120 statt 15).' },
    { title: 'Eintragsideen per KI', text: 'Es schlägt die Einträge eines Rads per KI vor, mit einem Tageskontingent.' },
  ],
  faqTitle: 'Was uns gefragt wird',
  faq: [
    { q: 'Gehört Real Wheel Picker zu Wheel of Names?', a: 'Nein. Real Wheel Picker (realwheelpicker.com) ist eine unabhängige Website, ohne Verbindung zu Wheel of Names (wheelofnames.com) oder Picker Wheel (pickerwheel.com). Ihre Namen stehen hier nur, um die Tools zu vergleichen.' },
    { q: 'Ist Real Wheel Picker kostenlos? Gibt es Werbung?', a: 'Es ist kostenlos, ohne Konto und ohne Bezahlplan. Die Website finanziert sich über Google-AdSense-Anzeigen, die vom Rad und seinem Button ferngehalten werden; im Cookie-Banner kannst du personalisierte Werbung ablehnen.' },
    { q: 'Was ist zufälliger, Wheel of Names oder Real Wheel Picker?', a: 'Keins von beiden: Beide geben an, mit crypto.getRandomValues() zu ziehen, dem kryptografischen Zufallsgenerator des Browsers. Real Wheel Picker veröffentlicht zusätzlich, <a href="/how-the-wheel-works" hreflang="en">wie aus einer Zufallszahl ein Name wird</a> (auf Englisch), und seine offiziellen Ziehungen versiegeln das Ergebnis vor der Drehung, damit jeder es prüfen kann. Die Startseite von Picker Wheel spricht von einem „fortschrittlichen Algorithmus“, ohne den Generator zu nennen.' },
    { q: 'Kann ich meine Liste von Wheel of Names übernehmen?', a: 'Ja. Kopiere die Einträge aus seinem Textfeld und füge sie in die Liste ein, einen pro Zeile, oder importiere eine CSV-, TXT- oder Excel-Datei oder den Link einer Google-Sheets-Tabelle, die für „Jeder, der über den Link verfügt“ freigegeben ist. Gewichte kommen auf das <a href="/gluecksrad-mit-prozent">Glücksrad mit Prozent</a>; Bilder werden nicht übernommen, denn Einträge sind hier reiner Text.' },
    { q: 'Speichert Real Wheel Picker einen Ergebnisverlauf?', a: 'Ja. Jedes Ergebnis steht mit der Uhrzeit in der Liste, die sich kopieren oder als CSV-Datei herunterladen lässt; die letzten Ergebnisse bleiben für den nächsten Besuch auf deinem Gerät, und eine gespeicherte Klasse behält alle ihre Ziehungen. Die FAQ von Wheel of Names beschreibt keinen Verlauf; Picker Wheel listet die Ergebnisse des aktuellen Besuchs und hat eine Ergebnisseite.' },
    { q: 'Wann ist Wheel of Names die bessere Wahl?', a: 'Wenn du Bilder auf den Feldern willst, Musik und Soundeffekte, ein Logo und ein Hintergrundbild, ein Konto, das deine Räder in der Cloud speichert, eine öffentliche API oder ein Setup fürs Streaming in OBS. Außerdem ist es Open Source.' },
  ],
  methodTitle: 'Wie diese Seite entstanden ist',
  method: [
    `Real Wheel Picker ist unser Projekt: Lies diese Seite also als Vergleich eines der Anbieter. Was sie über Wheel of Names sagt, stammt aus ${src(WON_FAQ, 'seiner FAQ')} und von ${src(WON_HOME, 'seiner Startseite')}; was sie über Picker Wheel sagt, von ${src(PW_HOME, 'seiner Startseite')}. Gelesen haben wir sie am 13. und 14. Dezember 2026.`,
    '„Nicht beschrieben“ heißt, dass diese Seiten eine Funktion nicht beschreiben: Sie kann anderswo existieren oder später kommen. Keine Noten, keine Nutzerzahlen: Die Tabelle sagt, was jedes Tool über sich angibt, mehr nicht.',
    'Wheel of Names und Picker Wheel sind die Namen der Tools ihrer Inhaber und stehen hier nur zum Vergleich. Fehler oder Änderung entdeckt? <a href="/contact">Schreib uns</a>, dann korrigieren wir die Seite.',
  ],
  linksTitle: 'Die Tools dieser Seite',
  links: [
    { href: '/gluecksrad-mit-prozent', title: 'Glücksrad mit Prozent', desc: 'Chancen in %, begrenzte Stückzahl.' },
    { href: '/namenrad', title: 'Glücksrad mit Namen', desc: 'Gespeicherte Klassen, faire Reihenfolge.' },
    { href: '/wichteln-auslosen', title: 'Wichteln auslosen', desc: 'Ein privater Link pro Person.' },
    { href: '/ja-oder-nein', title: 'Ja-oder-Nein-Rad', desc: 'Eine Drehung oder Best of 3.' },
    { href: '/kopf-oder-zahl', title: 'Kopf oder Zahl', desc: '1, 10, 100 oder 1000 Münzen.' },
    { href: '/gruppen-einteilen', title: 'Gruppen einteilen', desc: 'Gleich große Zufallsteams.' },
    { href: '/instagram-giveaway-picker', title: 'Instagram-Gewinnspiel', desc: 'Kommentare, Gewinner, Nachrücker (auf Englisch).' },
    { href: '/wheel-spinner-for-presentations', title: 'Offizielle Ziehung', desc: 'Vor der Drehung versiegelt (auf Englisch).' },
  ],
};

const pt: ComparePageText = {
  path: '/alternativa-ao-wheel-of-names',
  locale: 'pt_BR',
  hreflang: 'pt',
  title: 'Alternativa grátis ao Wheel of Names: comparativo honesto',
  description: 'Real Wheel Picker, Wheel of Names e Picker Wheel lado a lado: recursos, privacidade, anúncios e preço, com fontes, e o que cada um faz melhor.',
  homeLabel: 'Início',
  crumb: 'Alternativa ao Wheel of Names',
  h1: 'Alternativa ao Wheel of Names: um comparativo honesto',
  lede: 'O Real Wheel Picker é uma roleta grátis, independente do Wheel of Names. Veja como ele se compara ao Wheel of Names e ao Picker Wheel, recurso por recurso, segundo as próprias páginas deles.',
  short: {
    won: ['Escolha o Wheel of Names para', 'imagens nas fatias, música, uma roleta com a sua cara, uma conta que guarda suas roletas, ferramentas para streaming.'],
    us: ['Escolha o Real Wheel Picker para', 'roletas com porcentagens e prêmios limitados, turmas em que todos têm a sua vez, sorteios entre comentários, links privados de amigo secreto, sorteios que qualquer um pode conferir.'],
  },
  disclosure: 'O Real Wheel Picker é nosso. O que esta página diz dos outros dois vem das próprias páginas deles, em dezembro de 2026.',
  cta: 'Girar a roleta agora',
  ctaHref: '/sorteio-online',
  tableTitle: 'As três roletas lado a lado',
  tableLede: 'Em dezembro de 2026. “Não descrito” significa que as páginas da ferramenta não falam disso: o recurso pode existir mesmo assim.',
  cols: {
    feature: 'Recurso',
    us: 'Real Wheel Picker', usSub: 'Este site',
    won: 'Wheel of Names', wonSub: `Segundo as ${src(WON_FAQ, 'perguntas frequentes')} e a ${src(WON_HOME, 'página inicial')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'Segundo a página inicial'),
  },
  groups: [
    {
      title: 'Preço, conta e privacidade',
      rows: [
        { f: 'Preço', us: i('Grátis, mantido por anúncios do Google AdSense. Sem plano pago.'), won: i('Grátis, com anúncios; “Close ads” os esconde durante a sessão. Sem plano pago.'), pw: i('Grátis, com anúncios. O Premium os remove.') },
        { f: 'Conta', us: i('Nenhuma: nada para cadastrar.'), won: i('Opcional: entre na conta para salvar roletas na nuvem dele.'), pw: i('Conta grátis opcional para arquivos na nuvem: 15, ou 120 com Premium.') },
        { f: 'Onde fica sua lista', us: i('No seu navegador, enquanto você não compartilhar a roleta.'), won: i('No seu aparelho; na nuvem dele (data centers nos EUA) ao entrar e salvar.'), pw: i('No seu navegador; na nuvem dele com uma conta.') },
        { f: 'Como o vencedor é sorteado', us: i(`${GEN}, o gerador criptográfico do navegador; o <a href="/how-the-wheel-works" hreflang="en">método</a> está publicado (em inglês).`), won: i(`${GEN}, segundo as perguntas frequentes.`), pw: i('Um “algoritmo avançado”, sem nomear o gerador.') },
        { f: 'Idiomas', us: i('22'), won: i('Interface em 65 idiomas'), pw: nd('Não informado na página inicial') },
      ],
    },
    {
      title: 'Sorteio e resultados',
      rows: [
        { f: 'Pesos e porcentagens', us: y('Uma porcentagem por entrada, “Ajustar para 100%”, chances visíveis ou ocultas.'), won: y('Pesos, no modo Advanced.'), pw: y('Um peso por entrada.') },
        { f: 'Quantidades limitadas por prêmio', us: y('Um prêmio esgotado sai da roleta.'), won: nd('Não descrito nas perguntas frequentes.'), pw: nd('Não descrito na página inicial.') },
        { f: 'Sem repetir', us: y('Remover cada vencedor, ou uma turma salva: todos uma vez antes que alguém repita.'), won: y('Um botão Remove após cada giro.'), pw: y('O modo Elimination.') },
        { f: 'Turmas salvas', us: y('No seu aparelho: a vez de cada um, faltas e um registro para baixar (CSV).'), won: nd('Não descrito nas perguntas frequentes.'), pw: nd('Não descrito na página inicial.') },
        { f: 'Histórico de resultados', us: y('Cada resultado com o horário; Copiar ou CSV.'), won: nd('Não descrito nas perguntas frequentes.'), pw: y('Os resultados da visita, um placar, uma página de resultados.') },
        { f: 'Sorteio entre comentários', us: y('Cole os comentários: duplicados, bots, regras de marcação e de palavra; vencedores e suplentes.'), won: nd('Não descrito nas perguntas frequentes.'), pw: nd('Não descrito na página inicial.') },
        { f: 'Amigo secreto', us: y('Um link privado por pessoa, sem e-mail.'), won: nd('Não descrito nas perguntas frequentes.'), pw: nd('Não está entre as ferramentas da página inicial.') },
        { f: 'Resultado em imagem', us: y('Um cartão de 1080 × 1350 criado no seu aparelho.'), won: nd('Não descrito nas perguntas frequentes.'), pw: y('Uma imagem dos resultados, na página de resultados.') },
        { f: 'Um sorteio que qualquer um confere', us: y('Sorteios oficiais: uma impressão digital antes do giro, um certificado depois.'), won: nd('Não descrito nas perguntas frequentes.'), pw: nd('Não descrito na página inicial.') },
      ],
    },
    {
      title: 'Visual, som e integrações',
      rows: [
        { f: 'Imagens nas entradas', us: n('Não: só texto.'), won: y('Envio de imagem ou busca no Unsplash.'), pw: y('Sim; imagens HD com Premium.') },
        { f: 'Som e música', us: i('Som ligado ou desligado.'), won: y('Tique-taque e aplausos; mais de 150 músicas e efeitos sonoros.'), pw: y('Som ligado ou desligado, sons personalizados.') },
        { f: 'Visual', us: i('Temas de cores.'), won: y('Logo no centro, imagem de fundo, temas de cores, tamanho do centro.'), pw: y('Cores e temas; imagem de fundo e logo com Premium.') },
        { f: 'Compartilhar', us: y('Links curtos, um link que não guarda nada, código para incorporar.'), won: y('Links de compartilhamento, links só para girar, código para incorporar.'), pw: y('Arquivos compartilhados e páginas de resultados.') },
        { f: 'Streaming e desenvolvedores', us: n('Sem API e sem painel de streaming.'), won: y('Fonte para OBS e Streamlabs, painel de controle para streaming, API pública.'), pw: nd('Não descrito na página inicial.') },
        { f: 'Código aberto', us: n('Não.'), won: y('Sim, e pode ser hospedado por conta própria.'), pw: nd('Não informado na página inicial.') },
      ],
    },
  ],
  tableNote: `Fontes: as ${src(WON_FAQ, 'perguntas frequentes')} e a ${src(WON_HOME, 'página inicial')} do Wheel of Names; a ${src(PW_HOME, 'página inicial')} do Picker Wheel; consultadas em 13 e 14 de dezembro de 2026.`,
  chooseTitle: 'Escolha o Real Wheel Picker se…',
  chooseLede: 'Oito tarefas para as quais ele foi feito, cada uma com a ferramenta certa.',
  choose: [
    { title: 'Seus prêmios têm chances definidas, e alguns acabam', text: 'Dê a cada prêmio sua porcentagem, toque em “Ajustar para 100%” e ative “Quantidades limitadas”: um prêmio esgotado sai da roleta e as chances dos outros são recalculadas.', href: '/roleta-com-porcentagem', cta: 'Abrir a roleta com porcentagem' },
    { title: 'Você chama alunos todos os dias', text: 'Salve cada turma em “Minhas turmas”: todos têm a sua vez antes que alguém repita, “Fazer chamada” deixa de fora quem faltou hoje e cada sorteio fica registrado para um arquivo CSV.', href: '/roleta-de-nomes', cta: 'Abrir a roleta de nomes' },
    { title: 'Você sorteia entre comentários', text: 'Cole os comentários como copiou: duplicados se juntam, possíveis bots e a sua própria conta ficam de fora, regras de marcação e de palavra se aplicam. Depois, sorteie vencedores e suplentes.', href: '/instagram-giveaway-picker', cta: 'Abrir o sorteio do Instagram (em inglês)' },
    { title: 'Você organiza um amigo secreto', text: 'Cada pessoa recebe um link privado que mostra o nome que tirou: sem e-mail, sem cadastro, com exclusões se duas pessoas não puderem tirar uma à outra.', href: '/amigo-secreto', cta: 'Abrir o amigo secreto' },
    { title: 'Você quer postar o resultado', text: 'O botão “Imagem” do resultado cria no seu aparelho um cartão de 1080 × 1350, pronto para um story ou um grupo; o da roleta sim ou não pode mostrar a pergunta.', href: '/roleta-sim-ou-nao', cta: 'Abrir a roleta sim ou não' },
    { title: 'Você precisa registrar quem ganhou', text: 'Cada resultado aparece com o horário em que saiu. Copie a lista ou baixe-a como arquivo CSV para seus registros.', href: '/sorteio-online', cta: 'Girar a roleta' },
    { title: 'Você precisa de mais que uma roleta', text: 'Uma roleta sim ou não que pode jogar melhor de 3, um cara ou coroa que lança 10, 100 ou 1.000 moedas e mostra a faixa de uma moeda justa, um sorteador de times, um embaralhador de listas.', href: '/cara-ou-coroa', cta: 'Jogar uma moeda' },
    { title: 'Você precisa provar que o sorteio foi limpo', text: 'O método está publicado. Um <a href="/wheel-spinner-for-presentations" hreflang="en">sorteio oficial</a> lacra o resultado antes do giro e dá um certificado que qualquer um pode conferir (páginas em inglês).', href: '/how-the-wheel-works', cta: 'Como a roleta escolhe (em inglês)' },
  ],
  wonTitle: 'O que o Wheel of Names faz melhor',
  wonLede: 'Segundo as perguntas frequentes e a página inicial dele, em dezembro de 2026. Se é isso que mais importa para você, ele é a escolha certa.',
  won: [
    { title: 'Imagens nas fatias', text: 'Cada entrada pode ter uma imagem, enviada ou encontrada numa busca no Unsplash. O Real Wheel Picker aceita só texto.' },
    { title: 'Som e música', text: 'Tique-taque e aplausos, e uma biblioteca com mais de 150 músicas e efeitos sonoros.' },
    { title: 'Uma roleta com a sua cara', text: 'Um logo no centro, uma imagem de fundo, temas de cores e um centro do tamanho XS ao XXL.' },
    { title: 'Uma conta que guarda suas roletas', text: 'Com login, suas roletas ficam na nuvem dele, prontas em outro aparelho. Aqui, as listas ficam no aparelho, a não ser que você as compartilhe.' },
    { title: 'Streamers e desenvolvedores', text: 'Uma fonte de navegador para OBS e Streamlabs, um painel de controle para streaming, uma incorporação controlável por JavaScript e uma API pública para roletas salvas.' },
    { title: 'Código aberto', text: 'O código dele é um fork de um projeto de código aberto e pode ser hospedado por conta própria.' },
    { title: 'Listas grandes', text: 'Até 1.000 nomes na roleta ao mesmo tempo, importação do Google Sheets e várias roletas girando juntas.' },
    { title: 'Mais idiomas, um nome conhecido', text: 'Uma interface em 65 idiomas e o nome que muita gente conhece: há blogs de professores que dizem “wheel of names” para falar dele.' },
  ],
  pwTitle: 'O que o Picker Wheel faz melhor',
  pwLede: 'Segundo a página inicial dele, em dezembro de 2026.',
  pw: [
    { title: 'Três modos', text: 'Normal, Elimination (o resultado sai da roleta) e Accumulation (cada resultado é contado de um giro para o outro).' },
    { title: 'Imagens e uma página de resultados', text: 'Entradas com imagem, uma página de resultados para compartilhar ou salvar como imagem e o vídeo dos 10 últimos giros.' },
    { title: 'Um plano pago sem anúncios', text: 'O Premium remove os anúncios e adiciona imagens HD, imagem de fundo, logo e mais arquivos na nuvem (120 em vez de 15).' },
    { title: 'Ideias de entradas com IA', text: 'Ele pode sugerir as entradas de uma roleta com IA, dentro de uma cota diária.' },
  ],
  faqTitle: 'O que nos perguntam',
  faq: [
    { q: 'O Real Wheel Picker faz parte do Wheel of Names?', a: 'Não. O Real Wheel Picker (realwheelpicker.com) é um site independente, sem ligação com o Wheel of Names (wheelofnames.com) nem com o Picker Wheel (pickerwheel.com). Os nomes deles aparecem nesta página só para comparar as ferramentas.' },
    { q: 'O Real Wheel Picker é grátis? Tem anúncios?', a: 'É grátis, sem cadastro e sem plano pago. O site é mantido por anúncios do Google AdSense, afastados da roleta e do botão de girar; o aviso de cookies permite recusar anúncios personalizados.' },
    { q: 'Qual é mais aleatório, o Wheel of Names ou o Real Wheel Picker?', a: 'Nenhum dos dois: ambos dizem sortear com crypto.getRandomValues(), o gerador criptográfico do navegador. O Real Wheel Picker publica também <a href="/how-the-wheel-works" hreflang="en">como um número aleatório vira um nome</a> (em inglês), e os sorteios oficiais dele lacram o resultado antes do giro para que qualquer um possa conferir. A página inicial do Picker Wheel fala de um “algoritmo avançado” sem nomear o gerador.' },
    { q: 'Posso trazer minha lista do Wheel of Names?', a: 'Sim. Copie as entradas da caixa de texto dele e cole na lista, uma por linha, ou importe um arquivo CSV, TXT ou Excel, ou o link de uma planilha do Google Sheets compartilhada com “Qualquer pessoa com o link”. Os pesos vão para a <a href="/roleta-com-porcentagem">roleta com porcentagem</a>; as imagens não vêm junto, porque aqui as entradas são só texto.' },
    { q: 'O Real Wheel Picker guarda um histórico de resultados?', a: 'Sim. Cada resultado aparece com o horário em que saiu, e a lista pode ser copiada ou baixada como arquivo CSV; os últimos resultados ficam no seu aparelho para a próxima visita, e uma turma salva guarda todos os sorteios. As perguntas frequentes do Wheel of Names não descrevem um histórico; o Picker Wheel lista os resultados da visita atual e tem uma página de resultados.' },
    { q: 'Quando vale mais a pena usar o Wheel of Names?', a: 'Quando você quer imagens nas fatias, música e efeitos sonoros, um logo e uma imagem de fundo, uma conta que guarda suas roletas na nuvem, uma API pública ou uma configuração para streaming no OBS. Ele também é de código aberto.' },
  ],
  methodTitle: 'Como esta página foi feita',
  method: [
    `O Real Wheel Picker é nosso, então leia esta página como o comparativo de um dos criadores. O que ela diz do Wheel of Names vem das ${src(WON_FAQ, 'perguntas frequentes')} e da ${src(WON_HOME, 'página inicial')} dele; o que diz do Picker Wheel, da ${src(PW_HOME, 'página inicial')} dele. Nós as consultamos em 13 e 14 de dezembro de 2026.`,
    '“Não descrito” significa que essas páginas não descrevem um recurso: ele pode existir em outro lugar ou chegar depois. Sem notas e sem número de usuários: a tabela diz o que cada ferramenta afirma, nada mais.',
    'Wheel of Names e Picker Wheel são os nomes das ferramentas de seus donos, citados aqui só para compará-las. Viu um erro ou uma mudança? <a href="/contact">Escreva para nós</a> e corrigiremos a página.',
  ],
  linksTitle: 'As ferramentas desta página',
  links: [
    { href: '/roleta-com-porcentagem', title: 'Roleta com porcentagem', desc: 'Chances em %, quantidades limitadas.' },
    { href: '/roleta-de-nomes', title: 'Roleta de nomes', desc: 'Turmas salvas, a vez de cada um.' },
    { href: '/amigo-secreto', title: 'Amigo secreto', desc: 'Um link privado por pessoa.' },
    { href: '/roleta-sim-ou-nao', title: 'Roleta sim ou não', desc: 'Um giro, ou melhor de 3.' },
    { href: '/cara-ou-coroa', title: 'Cara ou coroa', desc: '1, 10, 100 ou 1.000 moedas.' },
    { href: '/sorteador-de-times', title: 'Sorteador de times', desc: 'Times equilibrados na hora.' },
    { href: '/instagram-giveaway-picker', title: 'Sorteio do Instagram', desc: 'Comentários, vencedores e suplentes (em inglês).' },
    { href: '/wheel-spinner-for-presentations', title: 'Sorteio oficial', desc: 'Lacrado antes do giro (em inglês).' },
  ],
};

const it: ComparePageText = {
  path: '/alternativa-wheel-of-names',
  locale: 'it_IT',
  hreflang: 'it',
  title: 'Alternativa gratis a Wheel of Names: confronto onesto',
  description: 'Real Wheel Picker, Wheel of Names e Picker Wheel a confronto: funzioni, privacy, pubblicità e prezzo, con le fonti, e cosa fa meglio ciascuno.',
  homeLabel: 'Home',
  crumb: 'Alternativa a Wheel of Names',
  h1: 'Alternativa a Wheel of Names: un confronto onesto',
  lede: 'Real Wheel Picker è una ruota gratuita, indipendente da Wheel of Names. Ecco come si confronta con Wheel of Names e Picker Wheel, funzione per funzione, secondo le loro stesse pagine.',
  short: {
    won: ['Scegli Wheel of Names per', 'le immagini sugli spicchi, la musica, una ruota a tuo gusto, un account che salva le tue ruote, gli strumenti per lo streaming.'],
    us: ['Scegli Real Wheel Picker per', 'ruote con percentuali e premi limitati, classi in cui ognuno ha il suo turno, estrazioni tra i commenti, link privati per il Babbo Natale segreto, estrazioni che chiunque può verificare.'],
  },
  disclosure: 'Real Wheel Picker è nostro. Ciò che questa pagina dice degli altri due viene dalle loro stesse pagine, a dicembre 2026.',
  cta: 'Gira la ruota ora',
  ctaHref: '/sorteggio-online',
  tableTitle: 'Le tre ruote a confronto',
  tableLede: 'A dicembre 2026. «Non descritto» significa che le pagine dello strumento non ne parlano: la funzione può comunque esistere.',
  cols: {
    feature: 'Funzione',
    us: 'Real Wheel Picker', usSub: 'Questo sito',
    won: 'Wheel of Names', wonSub: `Secondo le ${src(WON_FAQ, 'FAQ')} e la ${src(WON_HOME, 'home page')}`,
    pw: 'Picker Wheel', pwSub: src(PW_HOME, 'Secondo la home page'),
  },
  groups: [
    {
      title: 'Prezzo, account e privacy',
      rows: [
        { f: 'Prezzo', us: i('Gratis, finanziato dagli annunci Google AdSense. Nessun piano a pagamento.'), won: i('Gratis, con pubblicità; «Close ads» la nasconde per la sessione. Nessun piano a pagamento.'), pw: i('Gratis, con pubblicità. Il piano Premium la toglie.') },
        { f: 'Account', us: i('Nessuno: niente da creare.'), won: i('Facoltativo: accedi per salvare le ruote nel suo cloud.'), pw: i('Account gratuito facoltativo per i file nel cloud: 15, o 120 con Premium.') },
        { f: 'Dove resta il tuo elenco', us: i('Nel tuo browser, finché non condividi la ruota.'), won: i('Sul tuo dispositivo; nel suo cloud (data center negli Stati Uniti) se accedi e salvi.'), pw: i('Nel tuo browser; nel suo cloud con un account.') },
        { f: 'Come viene estratto il vincitore', us: i(`${GEN}, il generatore crittografico del browser; il <a href="/how-the-wheel-works" hreflang="en">metodo</a> è pubblicato (in inglese).`), won: i(`${GEN}, secondo le sue FAQ.`), pw: i('Un «algoritmo avanzato», senza nominare il generatore.') },
        { f: 'Lingue', us: i('22'), won: i('Interfaccia in 65 lingue'), pw: nd('Non indicato nella home page') },
      ],
    },
    {
      title: 'Estrazione e risultati',
      rows: [
        { f: 'Pesi e percentuali', us: y('Una percentuale per voce, «Porta a 100%», probabilità visibili o nascoste.'), won: y('Pesi, in modalità Advanced.'), pw: y('Un peso per voce.') },
        { f: 'Quantità limitate per premio', us: y('Un premio esaurito esce dalla ruota.'), won: nd('Non descritto nelle FAQ.'), pw: nd('Non descritto nella home page.') },
        { f: 'Senza ripetizioni', us: y('Togliere ogni vincitore, o una classe salvata: tutti una volta prima che qualcuno esca due volte.'), won: y('Un pulsante Remove dopo ogni giro.'), pw: y('La modalità Elimination.') },
        { f: 'Classi salvate', us: y('Sul tuo dispositivo: turni, assenti e un registro da scaricare (CSV).'), won: nd('Non descritto nelle FAQ.'), pw: nd('Non descritto nella home page.') },
        { f: 'Cronologia dei risultati', us: y('Ogni risultato con l’ora; Copia o CSV.'), won: nd('Non descritto nelle FAQ.'), pw: y('I risultati della visita, un riepilogo dei punteggi, una pagina dei risultati.') },
        { f: 'Estrazioni tra i commenti', us: y('Incolla i commenti: doppioni, bot, regole su menzioni e parole; vincitori e riserve.'), won: nd('Non descritto nelle FAQ.'), pw: nd('Non descritto nella home page.') },
        { f: 'Babbo Natale segreto', us: y('Un link privato a testa, senza indirizzo e-mail.'), won: nd('Non descritto nelle FAQ.'), pw: nd('Non tra gli strumenti della sua home page.') },
        { f: 'Risultato come immagine', us: y('Una scheda 1080 × 1350 creata sul tuo dispositivo.'), won: nd('Non descritto nelle FAQ.'), pw: y('Un’immagine dei risultati, dalla sua pagina dei risultati.') },
        { f: 'Un’estrazione che chiunque può verificare', us: y('Estrazioni ufficiali: un’impronta prima del giro, un certificato dopo.'), won: nd('Non descritto nelle FAQ.'), pw: nd('Non descritto nella home page.') },
      ],
    },
    {
      title: 'Aspetto, suono e integrazioni',
      rows: [
        { f: 'Immagini sulle voci', us: n('No: solo testo.'), won: y('Caricale o cercale su Unsplash.'), pw: y('Sì; immagini HD con Premium.') },
        { f: 'Suoni e musica', us: i('Audio attivo o disattivato.'), won: y('Ticchettio e applausi; più di 150 brani musicali ed effetti sonori.'), pw: y('Audio attivo o disattivato, suoni personalizzati.') },
        { f: 'Aspetto', us: i('Temi di colori.'), won: y('Logo al centro, immagine di sfondo, temi di colori, dimensione del centro.'), pw: y('Colori e temi; immagine di sfondo e logo con Premium.') },
        { f: 'Condivisione', us: y('Link brevi, un link che non salva nulla, codice da incorporare.'), won: y('Link di condivisione, link solo per girare, codice da incorporare.'), pw: y('File condivisi e pagine dei risultati.') },
        { f: 'Streaming e sviluppatori', us: n('Nessuna API, nessun pannello per lo streaming.'), won: y('Sorgente per OBS e Streamlabs, pannello di controllo per lo streaming, API pubblica.'), pw: nd('Non descritto nella home page.') },
        { f: 'Open source', us: n('No.'), won: y('Sì, e si può ospitare in proprio.'), pw: nd('Non indicato nella home page.') },
      ],
    },
  ],
  tableNote: `Fonti: le ${src(WON_FAQ, 'FAQ')} e la ${src(WON_HOME, 'home page')} di Wheel of Names; la ${src(PW_HOME, 'home page')} di Picker Wheel; consultate il 13 e il 14 dicembre 2026.`,
  chooseTitle: 'Scegli Real Wheel Picker se…',
  chooseLede: 'Otto compiti per cui è fatto, ciascuno con lo strumento giusto.',
  choose: [
    { title: 'I tuoi premi hanno probabilità fissate, e alcuni finiscono', text: 'Dai a ogni premio la sua percentuale, premi «Porta a 100%» e attiva «Quantità limitate»: un premio esaurito esce dalla ruota e le probabilità degli altri vengono ricalcolate.', href: '/ruota-con-percentuali', cta: 'Apri la ruota con percentuali' },
    { title: 'Interroghi gli studenti ogni giorno', text: 'Salva ogni classe in «Le mie classi»: tutti escono una volta prima che qualcuno esca di nuovo, «Fai l’appello» lascia fuori gli assenti di oggi e ogni estrazione resta registrata per un file CSV.', href: '/ruota-dei-nomi', cta: 'Apri la ruota dei nomi' },
    { title: 'Estrai tra i commenti di un post', text: 'Incolla i commenti così come li hai copiati: i doppioni si uniscono, i possibili bot e il tuo account restano fuori, si applicano le regole su menzioni e parole. Poi estrai vincitori e riserve.', href: '/instagram-giveaway-picker', cta: 'Apri l’estrazione Instagram (in inglese)' },
    { title: 'Organizzi un Babbo Natale segreto', text: 'Ognuno riceve un link privato che mostra il nome che ha pescato: senza e-mail, senza account, con esclusioni se due persone non devono pescarsi a vicenda.', href: '/babbo-natale-segreto', cta: 'Apri il Babbo Natale segreto' },
    { title: 'Vuoi pubblicare il risultato', text: 'Il pulsante «Immagine» del risultato crea sul tuo dispositivo una scheda 1080 × 1350, pronta per una storia o un gruppo; quella della ruota sì o no può mostrare la domanda.', href: '/ruota-si-o-no', cta: 'Apri la ruota sì o no' },
    { title: 'Ti serve una traccia di chi ha vinto', text: 'Ogni risultato è elencato con l’ora in cui è uscito. Copia l’elenco o scaricalo come file CSV per il tuo archivio.', href: '/sorteggio-online', cta: 'Gira la ruota' },
    { title: 'Ti serve più di una ruota', text: 'Una ruota sì o no che può giocare al meglio di 3, un testa o croce che lancia 10, 100 o 1000 monete e mostra l’intervallo di una moneta equa, un generatore di squadre, un ordine casuale.', href: '/testa-o-croce', cta: 'Lancia una moneta' },
    { title: 'Devi dimostrare che l’estrazione è stata regolare', text: 'Il metodo è pubblicato. Un’<a href="/wheel-spinner-for-presentations" hreflang="en">estrazione ufficiale</a> sigilla il risultato prima del giro e rilascia un certificato che chiunque può verificare (pagine in inglese).', href: '/how-the-wheel-works', cta: 'Come sceglie la ruota (in inglese)' },
  ],
  wonTitle: 'Cosa fa meglio Wheel of Names',
  wonLede: 'Secondo le sue FAQ e la sua home page, a dicembre 2026. Se è questo che ti interessa di più, è la scelta giusta.',
  won: [
    { title: 'Immagini sugli spicchi', text: 'Ogni voce può avere un’immagine, caricata o trovata con una ricerca su Unsplash. Real Wheel Picker accetta solo testo.' },
    { title: 'Suoni e musica', text: 'Ticchettio e applausi, e una libreria di oltre 150 brani musicali ed effetti sonori.' },
    { title: 'Una ruota a tuo gusto', text: 'Un logo al centro, un’immagine di sfondo, temi di colori e un centro dalla taglia XS alla XXL.' },
    { title: 'Un account che salva le tue ruote', text: 'Con l’accesso, le tue ruote restano nel suo cloud, pronte su un altro dispositivo. Qui gli elenchi restano sul dispositivo, a meno che tu non li condivida.' },
    { title: 'Streamer e sviluppatori', text: 'Una sorgente browser per OBS e Streamlabs, un pannello di controllo per lo streaming, un incorporamento pilotabile in JavaScript e un’API pubblica per le ruote salvate.' },
    { title: 'Open source', text: 'Il suo codice è un fork di un progetto open source e si può ospitare in proprio.' },
    { title: 'Elenchi grandi', text: 'Fino a 1000 nomi sulla ruota contemporaneamente, l’importazione da Google Sheets e più ruote che girano insieme.' },
    { title: 'Più lingue, un nome noto', text: 'Un’interfaccia in 65 lingue e il nome che molti conoscono: alcuni blog di insegnanti dicono «wheel of names» per indicarlo.' },
  ],
  pwTitle: 'Cosa fa meglio Picker Wheel',
  pwLede: 'Secondo la sua home page, a dicembre 2026.',
  pw: [
    { title: 'Tre modalità', text: 'Normal, Elimination (il risultato esce dalla ruota) e Accumulation (ogni risultato viene contato da un giro all’altro).' },
    { title: 'Immagini e una pagina dei risultati', text: 'Voci con immagine, una pagina dei risultati da condividere o salvare come immagine e il video degli ultimi 10 giri.' },
    { title: 'Un piano a pagamento senza pubblicità', text: 'Premium toglie la pubblicità e aggiunge immagini HD, un’immagine di sfondo, un logo e più file nel cloud (120 invece di 15).' },
    { title: 'Idee per le voci con l’IA', text: 'Può suggerire le voci di una ruota con l’IA, entro un limite giornaliero.' },
  ],
  faqTitle: 'Le domande che ci fanno',
  faq: [
    { q: 'Real Wheel Picker fa parte di Wheel of Names?', a: 'No. Real Wheel Picker (realwheelpicker.com) è un sito indipendente, senza legami con Wheel of Names (wheelofnames.com) né con Picker Wheel (pickerwheel.com). I loro nomi compaiono in questa pagina solo per confrontare gli strumenti.' },
    { q: 'Real Wheel Picker è gratis? C’è pubblicità?', a: 'È gratis, senza account e senza piani a pagamento. Il sito si finanzia con gli annunci Google AdSense, tenuti lontani dalla ruota e dal suo pulsante; il banner dei cookie ti permette di rifiutare gli annunci personalizzati.' },
    { q: 'Qual è più casuale, Wheel of Names o Real Wheel Picker?', a: 'Nessuno dei due: entrambi dichiarano di estrarre con crypto.getRandomValues(), il generatore crittografico del browser. Real Wheel Picker pubblica inoltre <a href="/how-the-wheel-works" hreflang="en">come un numero casuale diventa un nome</a> (in inglese), e le sue estrazioni ufficiali sigillano il risultato prima del giro perché chiunque possa verificarlo. La home page di Picker Wheel parla di un «algoritmo avanzato» senza nominare il generatore.' },
    { q: 'Posso portare il mio elenco da Wheel of Names?', a: 'Sì. Copia le voci dalla sua casella di testo e incollale nell’elenco, una per riga, oppure importa un file CSV, TXT o Excel, o il link di un foglio Google Sheets condiviso con «Chiunque abbia il link». I pesi vanno sulla <a href="/ruota-con-percentuali">ruota con percentuali</a>; le immagini non vengono riprese, perché qui le voci sono solo testo.' },
    { q: 'Real Wheel Picker tiene una cronologia dei risultati?', a: 'Sì. Ogni risultato è elencato con l’ora in cui è uscito, e l’elenco si può copiare o scaricare come file CSV; gli ultimi risultati restano sul tuo dispositivo per la visita successiva, e una classe salvata conserva tutte le sue estrazioni. Le FAQ di Wheel of Names non descrivono una cronologia; Picker Wheel elenca i risultati della visita in corso e ha una pagina dei risultati.' },
    { q: 'Quando conviene di più Wheel of Names?', a: 'Quando vuoi immagini sugli spicchi, musica ed effetti sonori, un logo e un’immagine di sfondo, un account che salva le tue ruote nel cloud, un’API pubblica o una configurazione per lo streaming in OBS. Inoltre è open source.' },
  ],
  methodTitle: 'Come è stata fatta questa pagina',
  method: [
    `Real Wheel Picker è nostro: leggi quindi questa pagina come il confronto di uno dei creatori. Ciò che dice di Wheel of Names viene dalle ${src(WON_FAQ, 'sue FAQ')} e dalla ${src(WON_HOME, 'sua home page')}; ciò che dice di Picker Wheel, dalla ${src(PW_HOME, 'sua home page')}. Le abbiamo consultate il 13 e il 14 dicembre 2026.`,
    '«Non descritto» significa che quelle pagine non descrivono una funzione: può esistere altrove o arrivare più avanti. Niente voti né numeri di utenti: la tabella dice ciò che ogni strumento dichiara, niente di più.',
    'Wheel of Names e Picker Wheel sono i nomi degli strumenti dei rispettivi proprietari, citati qui solo per confrontarli. Hai visto un errore o un cambiamento? <a href="/contact">Scrivici</a> e correggeremo la pagina.',
  ],
  linksTitle: 'Gli strumenti di questa pagina',
  links: [
    { href: '/ruota-con-percentuali', title: 'Ruota con percentuali', desc: 'Probabilità in %, quantità limitate.' },
    { href: '/ruota-dei-nomi', title: 'Ruota dei nomi', desc: 'Classi salvate, turni equi.' },
    { href: '/babbo-natale-segreto', title: 'Babbo Natale segreto', desc: 'Un link privato a testa.' },
    { href: '/ruota-si-o-no', title: 'Ruota sì o no', desc: 'Un giro, o al meglio di 3.' },
    { href: '/testa-o-croce', title: 'Testa o croce', desc: '1, 10, 100 o 1000 monete.' },
    { href: '/generatore-di-squadre-casuali', title: 'Generatore di squadre', desc: 'Squadre equilibrate a caso.' },
    { href: '/instagram-giveaway-picker', title: 'Estrazione Instagram', desc: 'Commenti, vincitori e riserve (in inglese).' },
    { href: '/wheel-spinner-for-presentations', title: 'Estrazione ufficiale', desc: 'Sigillata prima del giro (in inglese).' },
  ],
};

export const COMPARE_PAGES: Record<CompareLang, ComparePageText> = { en, fr, es, de, pt, it };

/** The pages of the cluster that exist, each naming all the others (and English as x-default). */
export const compareHreflang = () => {
  const pages = Object.values(COMPARE_PAGES).filter(Boolean);
  return [
    ...pages.map((p) => ({ hreflang: p.hreflang, href: `https://realwheelpicker.com${p.path}` })),
    { hreflang: 'x-default', href: `https://realwheelpicker.com${COMPARE_PAGES.en.path}` },
  ];
};
