// The tools of the site and where each one lives in each language. The top
// bar (its pills, its "More tools" panel) and the
// footer's Tools column are all built from here, so they send a visitor to the
// page written in their language whenever there is one (the pairs declared in
// each page's hreflang), and to the English page otherwise. The colour and the
// glyph of each tool are in components/ToolIcon.tsx; the short texts of the
// bar and of the panel in i18n/navWords.ts.
import type { Translations } from '@/lib/i18n';
import { TOOL_FAMILY, type ToolFamily, type ToolIconName } from '@/components/ToolIcon';
import { LANG_META, type LangMeta } from './langs';
import { NAV_WORDS, type CommonTool } from './navWords';

export interface ToolLink {
  path: string;
  label: string;
  /** One line under the label, in the panel. */
  subtitle?: string;
  /** The tool: names its glyph and its colour. */
  icon: ToolIconName;
  /** Label of its pill in the bar, where `label` is long. */
  short?: string;
  /** A shorter label for the bar of a phone (the Secret Santa only). */
  tiny?: string;
  /** The page is written in the visitor's language (an English page otherwise). */
  local?: boolean;
}

/** Same tool, page written in the visitor's language. Without this the French menu sent people to English pages. */
export const LOCAL_PATHS: Record<string, Record<string, string>> = {
  fr: { '/': '/tirage-au-sort', '/wheel-of-names': '/roue-des-noms', '/weighted-random-picker': '/tirage-au-sort-pondere', '/yes-no-wheel': '/roue-oui-ou-non', '/coin-flip': '/pile-ou-face', '/decision-wheel': '/roue-de-decision', '/giveaway-picker': '/tirage-au-sort-instagram', '/instagram-giveaway-picker': '/tirage-au-sort-instagram', '/random-number-picker': '/tirage-au-sort-nombres', '/random-number-generator': '/tirage-au-sort-nombres', '/random-team-generator': '/tirage-au-sort-equipes', '/list-randomizer': '/ordre-de-passage-aleatoire', '/elimination-wheel': '/tirage-au-sort-par-elimination', '/spin-the-bottle': '/jeu-de-la-bouteille', '/truth-or-dare-wheel': '/action-ou-verite', '/did-i-really-win': '/ai-je-vraiment-gagne', '/wheel-of-names-alternative': '/alternative-wheel-of-names', '/christmas-wheel': '/roue-de-noel' },
  es: { '/': '/sorteo-online', '/wheel-of-names': '/rueda-de-la-suerte', '/weighted-random-picker': '/ruleta-con-porcentajes', '/yes-no-wheel': '/ruleta-si-o-no', '/coin-flip': '/cara-o-cruz', '/decision-wheel': '/ruleta-de-decisiones', '/random-number-picker': '/generador-de-numeros-aleatorios', '/random-number-generator': '/generador-de-numeros-aleatorios', '/random-team-generator': '/generador-de-equipos-aleatorios', '/list-randomizer': '/orden-aleatorio', '/elimination-wheel': '/ruleta-de-eliminacion', '/truth-or-dare-wheel': '/verdad-o-reto', '/wheel-of-names-alternative': '/alternativa-a-wheel-of-names' },
  pt: { '/': '/sorteio-online', '/wheel-of-names': '/roleta-de-nomes', '/weighted-random-picker': '/roleta-com-porcentagem', '/yes-no-wheel': '/roleta-sim-ou-nao', '/coin-flip': '/cara-ou-coroa', '/decision-wheel': '/roleta-de-decisoes', '/random-number-picker': '/sorteador-de-numeros', '/random-number-generator': '/sorteador-de-numeros', '/random-team-generator': '/sorteador-de-times', '/list-randomizer': '/embaralhar-lista', '/elimination-wheel': '/roleta-de-eliminacao', '/truth-or-dare-wheel': '/verdade-ou-desafio', '/wheel-of-names-alternative': '/alternativa-ao-wheel-of-names' },
  it: { '/': '/sorteggio-online', '/wheel-of-names': '/ruota-dei-nomi', '/weighted-random-picker': '/ruota-con-percentuali', '/yes-no-wheel': '/ruota-si-o-no', '/coin-flip': '/testa-o-croce', '/decision-wheel': '/ruota-delle-decisioni', '/random-number-picker': '/generatore-di-numeri-casuali', '/random-number-generator': '/generatore-di-numeri-casuali', '/random-team-generator': '/generatore-di-squadre-casuali', '/list-randomizer': '/ordine-casuale', '/elimination-wheel': '/ruota-a-eliminazione', '/truth-or-dare-wheel': '/obbligo-o-verita', '/wheel-of-names-alternative': '/alternativa-wheel-of-names' },
  de: { '/': '/zufallsgenerator', '/wheel-of-names': '/namenrad', '/weighted-random-picker': '/gluecksrad-mit-prozent', '/yes-no-wheel': '/ja-oder-nein', '/coin-flip': '/kopf-oder-zahl', '/decision-wheel': '/entscheidungsrad', '/random-number-picker': '/zufallszahlengenerator', '/random-number-generator': '/zufallszahlengenerator', '/random-team-generator': '/gruppen-einteilen', '/list-randomizer': '/liste-mischen', '/elimination-wheel': '/gluecksrad-mit-ausscheiden', '/truth-or-dare-wheel': '/wahrheit-oder-pflicht', '/wheel-of-names-alternative': '/alternative-zu-wheel-of-names' },
  // <draw-lang ru> Russian
  ru: { '/random-number-picker': '/generator-sluchainykh-chisel', '/random-number-generator': '/generator-sluchainykh-chisel', '/random-team-generator': '/razdelit-na-komandy', '/list-randomizer': '/peremeshat-spisok', '/truth-or-dare-wheel': '/pravda-ili-deistvie' },
  // </draw-lang ru>
  uk: { '/truth-or-dare-wheel': '/pravda-chy-diia' },
  zh: { '/truth-or-dare-wheel': '/zhenxinhua-damaoxian' },
  ar: { '/truth-or-dare-wheel': '/saraha-am-jura' },
  sv: { '/truth-or-dare-wheel': '/sanning-eller-konsekvens' },
  ro: { '/truth-or-dare-wheel': '/adevar-sau-provocare' },
  cs: { '/truth-or-dare-wheel': '/pravda-nebo-ukol' },
  hi: { '/truth-or-dare-wheel': '/truth-and-dare-sawal' },
  th: { '/truth-or-dare-wheel': '/ching-rue-kla' },
  // <draw-lang pl> Polish
  pl: { '/random-number-picker': '/losowanie-liczb', '/random-number-generator': '/losowanie-liczb', '/random-team-generator': '/losowanie-druzyn', '/list-randomizer': '/losowa-kolejnosc', '/truth-or-dare-wheel': '/prawda-czy-wyzwanie' },
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  tr: { '/random-number-picker': '/rastgele-sayi-uretici', '/random-number-generator': '/rastgele-sayi-uretici', '/random-team-generator': '/rastgele-takim-olusturma', '/list-randomizer': '/rastgele-siralama', '/truth-or-dare-wheel': '/dogruluk-mu-cesaret-mi' },
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  nl: { '/random-number-picker': '/random-nummer-generator', '/random-number-generator': '/random-nummer-generator', '/random-team-generator': '/teams-maken', '/list-randomizer': '/willekeurige-volgorde', '/truth-or-dare-wheel': '/truth-or-dare-vragen' },
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  ja: { '/random-number-picker': '/ransu-seisei', '/random-number-generator': '/ransu-seisei', '/random-team-generator': '/chiimu-wake', '/list-randomizer': '/junban-kime', '/truth-or-dare-wheel': '/shinjitsu-ka-chousen-ka' },
  // </draw-lang ja>
  // <draw-lang ko> Korean
  ko: { '/truth-or-dare-wheel': '/jinsil-hogeun-dojeon', '/random-number-picker': '/raendeom-sutja-saengseonggi', '/random-number-generator': '/raendeom-sutja-saengseonggi', '/random-team-generator': '/tim-nanugi', '/list-randomizer': '/sunseo-jeonghagi' },
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  vi: { '/random-number-picker': '/quay-so-ngau-nhien', '/random-number-generator': '/quay-so-ngau-nhien', '/random-team-generator': '/chia-nhom-ngau-nhien', '/list-randomizer': '/sap-xep-ngau-nhien', '/truth-or-dare-wheel': '/that-hay-thach' },
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  id: { '/random-number-picker': '/angka-acak', '/random-number-generator': '/angka-acak', '/random-team-generator': '/bagi-kelompok', '/list-randomizer': '/acak-urutan', '/truth-or-dare-wheel': '/permainan-truth-or-dare' },
  // </draw-lang id>
};

/** Secret Santa has a page in fourteen languages, each under the name people search for. */
const SANTA: Record<string, ToolLink> = {
  en: { path: '/secret-santa-generator', label: 'Secret Santa', subtitle: 'One private link per person', icon: 'santa' },
  fr: { path: '/secret-santa-tirage-au-sort', label: 'Secret Santa', subtitle: 'Un lien privé par personne', icon: 'santa' },
  es: { path: '/amigo-invisible', label: 'Amigo invisible', subtitle: 'Enlace privado por persona', icon: 'santa' },
  pt: { path: '/amigo-secreto', label: 'Amigo secreto', subtitle: 'Um link privado por pessoa', icon: 'santa' },
  de: { path: '/wichteln-auslosen', label: 'Wichteln auslosen', subtitle: 'Ein privater Link pro Person', icon: 'santa', tiny: 'Wichteln' },
  it: { path: '/babbo-natale-segreto', label: 'Babbo Natale segreto', subtitle: 'Un link privato a testa', icon: 'santa', short: 'Secret Santa' },
  nl: { path: '/lootjes-trekken', label: 'Lootjes trekken', subtitle: 'Eén privélink per persoon', icon: 'santa', tiny: 'Lootjes' },
  pl: { path: '/losowanie-mikolajkowe', label: 'Losowanie mikołajkowe', subtitle: 'Prywatny link dla każdego', icon: 'santa', short: 'Mikołajki' },
  tr: { path: '/yilbasi-cekilisi', label: 'Hediye çekilişi', subtitle: 'Herkese özel bir bağlantı', icon: 'santa' },
  ru: { path: '/tainyi-santa', label: 'Тайный Санта', subtitle: 'Личная ссылка для каждого', icon: 'santa', tiny: 'Санта' },
  uk: { path: '/taiemnyi-santa', label: 'Таємний Санта', subtitle: 'Посилання для кожного', icon: 'santa', tiny: 'Санта' },
  cs: { path: '/tajny-santa', label: 'Tajný Santa', subtitle: 'Soukromý odkaz pro každého', icon: 'santa' },
  sv: { path: '/hemlig-tomte', label: 'Hemlig tomte', subtitle: 'En privat länk per person', icon: 'santa' },
  ro: { path: '/mos-craciun-secret', label: 'Secret Santa', subtitle: 'Link privat pentru fiecare', icon: 'santa' },
};

/** The Christmas wheel (dares and games for the holidays), in English and French. It wears the
 * Secret Santa's red hat but sits with the games: it is played, not drawn between people. */
const CHRISTMAS_WHEEL: Record<'en' | 'fr', ToolLink> = {
  en: { path: '/christmas-wheel', label: 'Christmas wheel', subtitle: 'Holiday dares and games', icon: 'santa' },
  fr: { path: '/roue-de-noel', label: 'Roue de Noël', subtitle: 'Gages et jeux du réveillon', icon: 'santa' },
};
const isSantaPage = (l: ToolLink): boolean => Object.values(SANTA).some((s) => s.path === l.path);

/** The Secret Santa page of a language, if it has one (fourteen languages). */
export const santaLink = (lang: string): ToolLink | undefined => SANTA[lang];

/** From November to Christmas the Secret Santa leads the bar and the panel. */
export const isSantaSeason = (now: Date = new Date()): boolean =>
  now.getMonth() === 10 || (now.getMonth() === 11 && now.getDate() <= 25);

/** Tools outside the list common to every language: Secret Santa (fourteen languages), teams and order of passage (fourteen languages), the elimination wheel (English, French, Spanish, Portuguese, German, Italian), the presentation and fantasy wheels and the rules template (English and French). Each with its line for the panel, written to fit on one line. */
export const EXTRA_TOOLS: Record<string, ToolLink[]> = {
  en: [
    SANTA.en,
    CHRISTMAS_WHEEL.en,
    { path: '/random-team-generator', label: 'Team generator', subtitle: 'Even teams in one click', icon: 'teams' },
    { path: '/list-randomizer', label: 'List randomizer', subtitle: 'Shuffle any list', icon: 'order' },
    { path: '/elimination-wheel', label: 'Elimination wheel', subtitle: 'Last name standing wins', icon: 'elimination' },
    { path: '/wheel-spinner-for-presentations', label: 'Presentation wheel', subtitle: 'Full screen, verifiable draw', icon: 'presentation' },
    { path: '/giveaway-rules-template', label: 'Giveaway rules template', subtitle: 'Official rules from a form', icon: 'rules' },
    { path: '/fantasy-wheel-spinner', label: 'Fantasy wheel', subtitle: 'Creatures, classes and loot', icon: 'fantasy' },
  ],
  fr: [
    SANTA.fr,
    CHRISTMAS_WHEEL.fr,
    { path: '/tirage-au-sort-equipes', label: "Tirage d'équipes", subtitle: 'Des équipes équilibrées', icon: 'teams' },
    { path: '/ordre-de-passage-aleatoire', label: 'Ordre de passage', subtitle: 'Qui passe en premier ?', icon: 'order' },
    { path: '/tirage-au-sort-par-elimination', label: 'Tirage par élimination', subtitle: 'Le dernier restant gagne', icon: 'elimination' },
    { path: '/tirage-au-sort-professionnel', label: 'Roue pro', subtitle: 'Plein écran et vérifiable', icon: 'presentation' },
    { path: '/modele-reglement-jeu-concours', label: 'Modèle de règlement', subtitle: 'Pour votre jeu-concours', icon: 'rules' },
    { path: '/roue-fantasy', label: 'Roue fantasy', subtitle: 'Pour vos jeux de rôle', icon: 'fantasy' },
  ],
  es: [
    SANTA.es,
    { path: '/generador-de-equipos-aleatorios', label: 'Generador de equipos', subtitle: 'Equipos igualados al azar', icon: 'teams' },
    { path: '/orden-aleatorio', label: 'Orden aleatorio', subtitle: '¿Quién va primero?', icon: 'order' },
    { path: '/ruleta-de-eliminacion', label: 'Ruleta de eliminación', subtitle: 'Gana el último que queda', icon: 'elimination' },
  ],
  pt: [
    SANTA.pt,
    { path: '/sorteador-de-times', label: 'Sorteador de times', subtitle: 'Times equilibrados na hora', icon: 'teams' },
    { path: '/embaralhar-lista', label: 'Embaralhar lista', subtitle: 'Quem vai primeiro?', icon: 'order' },
    { path: '/roleta-de-eliminacao', label: 'Roleta de eliminação', subtitle: 'Ganha o último que sobrar', icon: 'elimination' },
  ],
  de: [
    SANTA.de,
    { path: '/gruppen-einteilen', label: 'Gruppen einteilen', subtitle: 'Gleich große Zufallsteams', icon: 'teams' },
    { path: '/liste-mischen', label: 'Liste mischen', subtitle: 'Wer ist zuerst dran?', icon: 'order' },
    { path: '/gluecksrad-mit-ausscheiden', label: 'Glücksrad mit Ausscheiden', subtitle: 'Der Letzte im Rad gewinnt', icon: 'elimination' },
  ],
  it: [
    SANTA.it,
    { path: '/generatore-di-squadre-casuali', label: 'Generatore di squadre', subtitle: 'Squadre equilibrate a caso', icon: 'teams' },
    { path: '/ordine-casuale', label: 'Ordine casuale', subtitle: 'Chi comincia per primo?', icon: 'order' },
    { path: '/ruota-a-eliminazione', label: 'Ruota a eliminazione', subtitle: "Vince l'ultimo che resta", icon: 'elimination' },
  ],
  // <draw-lang nl> Dutch
  nl: [
    SANTA.nl,
    { path: '/teams-maken', label: 'Teams maken', subtitle: 'Gelijke teams, willekeurig', icon: 'teams' },
    { path: '/willekeurige-volgorde', label: 'Willekeurige volgorde', subtitle: 'Wie mag er eerst?', icon: 'order' },
  ],
  // </draw-lang nl>
  // <draw-lang pl> Polish
  pl: [
    SANTA.pl,
    { path: '/losowanie-druzyn', label: 'Losowanie drużyn', subtitle: 'Równe drużyny z listy imion', icon: 'teams' },
    { path: '/losowa-kolejnosc', label: 'Losowa kolejność', subtitle: 'Kto zaczyna?', icon: 'order' },
  ],
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  tr: [
    SANTA.tr,
    { path: '/rastgele-takim-olusturma', label: 'Takım oluşturma', subtitle: 'Kurayla eşit takımlar', icon: 'teams' },
    { path: '/rastgele-siralama', label: 'Rastgele sıralama', subtitle: 'İlk kim başlıyor?', icon: 'order' },
  ],
  // </draw-lang tr>
  // <draw-lang ru> Russian
  ru: [
    SANTA.ru,
    { path: '/razdelit-na-komandy', label: 'Разделить на команды', subtitle: 'Равные команды по жребию', icon: 'teams', short: 'Деление на команды' },
    { path: '/peremeshat-spisok', label: 'Перемешать список', subtitle: 'Кто идёт первым?', icon: 'order' },
  ],
  // </draw-lang ru>
  uk: [SANTA.uk],
  cs: [SANTA.cs],
  sv: [SANTA.sv],
  ro: [SANTA.ro],
  // <draw-lang ja> Japanese
  ja: [
    { path: '/chiimu-wake', label: 'チーム分け', subtitle: '同じ人数でランダムに分ける', icon: 'teams' },
    { path: '/junban-kime', label: '順番決め', subtitle: '発表や順番をシャッフル', icon: 'order' },
  ],
  // </draw-lang ja>
  // <draw-lang ko> Korean
  ko: [
    { path: '/tim-nanugi', label: '팀 나누기', subtitle: '같은 인원으로 무작위 편성', icon: 'teams' },
    { path: '/sunseo-jeonghagi', label: '순서 정하기', subtitle: '누가 먼저 할지 정하기', icon: 'order' },
  ],
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  vi: [
    { path: '/chia-nhom-ngau-nhien', label: 'Chia nhóm ngẫu nhiên', subtitle: 'Các nhóm đều nhau', icon: 'teams', short: 'Chia nhóm' },
    { path: '/sap-xep-ngau-nhien', label: 'Sắp xếp ngẫu nhiên', subtitle: 'Ai lên trước?', icon: 'order' },
  ],
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  id: [
    { path: '/bagi-kelompok', label: 'Bagi kelompok', subtitle: 'Kelompok sama besar, acak', icon: 'teams' },
    { path: '/acak-urutan', label: 'Acak urutan', subtitle: 'Siapa maju duluan?', icon: 'order' },
  ],
  // </draw-lang id>
};

/** The tools present in every language, with the address of their English page. */
export const buildToolLinks = (t: Translations): ToolLink[] => [
  { path: '/', label: t.navSpinWheel, icon: 'wheel' },
  { path: '/wheel-of-names', label: t.navWheelOfNames, subtitle: t.navWheelOfNamesSubtitle, icon: 'names' },
  { path: '/weighted-random-picker', label: t.navWeighted, subtitle: t.navWeightedSubtitle, icon: 'weighted' },
  { path: '/yes-no-wheel', label: t.navYesNo, icon: 'yesno' },
  { path: '/coin-flip', label: t.navCoinFlip, icon: 'coin' },
  { path: '/decision-wheel', label: t.navDecisionWheel, icon: 'decision' },
  { path: '/random-number-picker', label: t.navNumberPicker, icon: 'number' },
  { path: '/giveaway-picker', label: t.navGiveaway, subtitle: t.navGiveawaySubtitle, icon: 'giveaway' },
  { path: '/classroom-picker', label: t.navClassroom, icon: 'classroom' },
  { path: '/truth-or-dare-wheel', label: t.navTruthDare, icon: 'truth' },
  { path: '/party-wheel', label: t.navPartyWheel, icon: 'party' },
  { path: '/spin-the-bottle', label: t.navSpinBottle, icon: 'bottle' },
];

const META = LANG_META as Record<string, LangMeta | undefined>;

/** Home page of a language: the one written in it (/tirage-au-sort, /ja…), the English home otherwise. */
export const homePath = (lang: string): string => LOCAL_PATHS[lang]?.['/'] ?? META[lang]?.home ?? '/';

/** Address of a tool in a language, from the address of its English page. */
export const localPath = (lang: string, path: string): string =>
  path === '/' ? homePath(lang) : LOCAL_PATHS[lang]?.[path] ?? path;

// Order of the tools inside the panel and the footer: by family, the most
// searched first in each.
const ORDER: ToolIconName[] = [
  'santa',
  'wheel', 'weighted', 'names', 'number', 'elimination', 'presentation',
  'yesno', 'coin', 'decision',
  'teams', 'order', 'classroom',
  'truth', 'bottle', 'party', 'fantasy',
  'giveaway', 'rules',
];
const rank = (icon: ToolIconName) => ORDER.indexOf(icon);

/** Every tool, labelled in the language of `t`, each pointing to its page in `lang`, with its short texts; ordered by family. */
export const toolLinks = (t: Translations, lang: string): ToolLink[] => {
  const words = NAV_WORDS[lang] ?? NAV_WORDS.en;
  const common = buildToolLinks(t).map((l): ToolLink => ({
    ...l,
    path: localPath(lang, l.path),
    label: words.label?.[l.icon] ?? l.label,
    subtitle: words.sub[l.icon as CommonTool] ?? l.subtitle,
    // the home page of every language is written in it
    local: lang === 'en' || l.path === '/' || !!LOCAL_PATHS[lang]?.[l.path],
  }));
  const extra = (EXTRA_TOOLS[lang] ?? []).map((l): ToolLink => ({ ...l, local: true }));
  return [...common, ...extra]
    .map((l) => ({ ...l, short: l.short ?? words.bar?.[l.icon] }))
    .sort((a, b) => rank(a.icon) - rank(b.icon));
};

// The pills of the bar after the Secret Santa: the first three of this list
// that have a page written in the visitor's language. The order comes from
// Search Console (10 Dec 2026): the percentage wheel brings 62 % of the
// clicks, the yes/no wheel the most impressions, then the giveaway pickers.
const FEATURED: ToolIconName[] = ['weighted', 'yesno', 'giveaway', 'names', 'truth', 'teams', 'number', 'coin', 'decision', 'order'];

/** The tools shown as pills in the bar: three at most, each with a page in the visitor's language. */
export const featuredTools = (links: ToolLink[]): ToolLink[] =>
  FEATURED.map((icon) => links.find((l) => l.icon === icon && l.local))
    .filter((l): l is ToolLink => !!l)
    .slice(0, 3);

export interface ToolGroup { family: ToolFamily; title: string; tools: ToolLink[] }

/**
 * The tools of the panel by family (draw, decide, groups, games, giveaways),
 * each under its heading. In season the Secret Santa is left out: it has its
 * own tile above the groups; the rest of the year it sits with the groups.
 */
export const toolGroups = (links: ToolLink[], lang: string, santa: boolean): ToolGroup[] => {
  const words = NAV_WORDS[lang] ?? NAV_WORDS.en;
  const families: ToolFamily[] = ['draw', 'decide', 'groups', 'games', 'giveaways'];
  // the Secret Santa sits with the groups, the Christmas wheel with the games
  const family = (l: ToolLink): ToolFamily => (l.icon === 'santa' ? (isSantaPage(l) ? 'groups' : 'games') : TOOL_FAMILY[l.icon]);
  return families
    .map((f, i) => ({ family: f, title: words.fam[i], tools: links.filter((l) => family(l) === f && !(santa && isSantaPage(l))) }))
    .filter((g) => g.tools.length > 0);
};

/** The label of a tool's pill in the bar: its short form where it has one. */
export const barLabel = (l: ToolLink): string => l.short ?? l.label;

/** Pills whose label is longer than 18 characters: the game's own name in the language, kept whole (people search it under that name, and these bars have room). */
export const BAR_LABEL_EXCEPTIONS = ['ru:truth', 'pl:truth', 'sv:truth', 'ro:truth'];

/** "More tools" in a language: the word of the interface files, or the one of navWords. */
export const moreLabel = (t: Translations, lang: string): string => NAV_WORDS[lang]?.more ?? t.navExploreTools;
