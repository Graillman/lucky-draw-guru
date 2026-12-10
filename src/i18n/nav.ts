// The tools of the site and where each one lives in each language. The header
// menu and the footer's Tools column are both built from here, so they send a
// visitor to the page written in their language whenever there is one (the
// pairs declared in each page's hreflang), and to the English page otherwise.
import type { Translations } from '@/lib/i18n';
import type { ToolIconName } from '@/components/ToolIcon';
import { LANG_META, type LangMeta } from './langs';

export interface ToolLink { path: string; label: string; subtitle?: string; icon: ToolIconName }

/** Same tool, page written in the visitor's language. Without this the French menu sent people to English pages. */
export const LOCAL_PATHS: Record<string, Record<string, string>> = {
  fr: { '/': '/tirage-au-sort', '/wheel-of-names': '/roue-des-noms', '/weighted-random-picker': '/tirage-au-sort-pondere', '/yes-no-wheel': '/roue-oui-ou-non', '/coin-flip': '/pile-ou-face', '/decision-wheel': '/roue-de-decision', '/giveaway-picker': '/tirage-au-sort-instagram', '/instagram-giveaway-picker': '/tirage-au-sort-instagram', '/random-number-picker': '/tirage-au-sort-nombres', '/random-number-generator': '/tirage-au-sort-nombres', '/random-team-generator': '/tirage-au-sort-equipes', '/list-randomizer': '/ordre-de-passage-aleatoire', '/elimination-wheel': '/tirage-au-sort-par-elimination', '/spin-the-bottle': '/jeu-de-la-bouteille', '/truth-or-dare-wheel': '/action-ou-verite' },
  es: { '/': '/sorteo-online', '/wheel-of-names': '/rueda-de-la-suerte', '/weighted-random-picker': '/ruleta-con-porcentajes', '/yes-no-wheel': '/ruleta-si-o-no', '/coin-flip': '/cara-o-cruz', '/decision-wheel': '/ruleta-de-decisiones', '/random-number-picker': '/generador-de-numeros-aleatorios', '/random-number-generator': '/generador-de-numeros-aleatorios', '/random-team-generator': '/generador-de-equipos-aleatorios', '/list-randomizer': '/orden-aleatorio', '/elimination-wheel': '/ruleta-de-eliminacion', '/truth-or-dare-wheel': '/verdad-o-reto' },
  pt: { '/': '/sorteio-online', '/wheel-of-names': '/roleta-de-nomes', '/weighted-random-picker': '/roleta-com-porcentagem', '/yes-no-wheel': '/roleta-sim-ou-nao', '/coin-flip': '/cara-ou-coroa', '/decision-wheel': '/roleta-de-decisoes', '/random-number-picker': '/sorteador-de-numeros', '/random-number-generator': '/sorteador-de-numeros', '/random-team-generator': '/sorteador-de-times', '/list-randomizer': '/embaralhar-lista', '/elimination-wheel': '/roleta-de-eliminacao', '/truth-or-dare-wheel': '/verdade-ou-desafio' },
  it: { '/': '/sorteggio-online', '/wheel-of-names': '/ruota-dei-nomi', '/weighted-random-picker': '/ruota-con-percentuali', '/yes-no-wheel': '/ruota-si-o-no', '/coin-flip': '/testa-o-croce', '/decision-wheel': '/ruota-delle-decisioni', '/random-number-picker': '/generatore-di-numeri-casuali', '/random-number-generator': '/generatore-di-numeri-casuali', '/random-team-generator': '/generatore-di-squadre-casuali', '/list-randomizer': '/ordine-casuale', '/elimination-wheel': '/ruota-a-eliminazione', '/truth-or-dare-wheel': '/obbligo-o-verita' },
  de: { '/': '/zufallsgenerator', '/wheel-of-names': '/namenrad', '/weighted-random-picker': '/gluecksrad-mit-prozent', '/yes-no-wheel': '/ja-oder-nein', '/coin-flip': '/kopf-oder-zahl', '/decision-wheel': '/entscheidungsrad', '/random-number-picker': '/zufallszahlengenerator', '/random-number-generator': '/zufallszahlengenerator', '/random-team-generator': '/gruppen-einteilen', '/list-randomizer': '/liste-mischen', '/elimination-wheel': '/gluecksrad-mit-ausscheiden', '/truth-or-dare-wheel': '/wahrheit-oder-pflicht' },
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
  en: { path: '/secret-santa-generator', label: 'Secret Santa', subtitle: 'Draw names, one private link each', icon: 'santa' },
  fr: { path: '/secret-santa-tirage-au-sort', label: 'Secret Santa', subtitle: 'Un lien privé par personne', icon: 'santa' },
  es: { path: '/amigo-invisible', label: 'Amigo invisible', subtitle: 'Un enlace privado por persona', icon: 'santa' },
  pt: { path: '/amigo-secreto', label: 'Amigo secreto', subtitle: 'Um link privado por pessoa', icon: 'santa' },
  de: { path: '/wichteln-auslosen', label: 'Wichteln auslosen', subtitle: 'Ein privater Link pro Person', icon: 'santa' },
  it: { path: '/babbo-natale-segreto', label: 'Babbo Natale segreto', subtitle: 'Un link privato a testa', icon: 'santa' },
  nl: { path: '/lootjes-trekken', label: 'Lootjes trekken', subtitle: 'Eén privélink per persoon', icon: 'santa' },
  pl: { path: '/losowanie-mikolajkowe', label: 'Losowanie mikołajkowe', subtitle: 'Prywatny link dla każdej osoby', icon: 'santa' },
  tr: { path: '/yilbasi-cekilisi', label: 'Hediye çekilişi', subtitle: 'Herkese özel bir bağlantı', icon: 'santa' },
  ru: { path: '/tainyi-santa', label: 'Тайный Санта', subtitle: 'Личная ссылка для каждого', icon: 'santa' },
  uk: { path: '/taiemnyi-santa', label: 'Таємний Санта', subtitle: 'Особисте посилання для кожного', icon: 'santa' },
  cs: { path: '/tajny-santa', label: 'Tajný Santa', subtitle: 'Soukromý odkaz pro každého', icon: 'santa' },
  sv: { path: '/hemlig-tomte', label: 'Hemlig tomte', subtitle: 'En privat länk per person', icon: 'santa' },
  ro: { path: '/mos-craciun-secret', label: 'Secret Santa', subtitle: 'Un link privat pentru fiecare', icon: 'santa' },
};

/** The Secret Santa page of a language, if it has one (fourteen languages). */
export const santaLink = (lang: string): ToolLink | undefined => SANTA[lang];

/** Tools outside the list common to every language: Secret Santa (fourteen languages), teams and order of passage (fourteen languages), the elimination wheel (English, French, Spanish, Portuguese, German, Italian), the presentation and fantasy wheels and the rules template (English and French). */
export const EXTRA_TOOLS: Record<string, ToolLink[]> = {
  en: [
    SANTA.en,
    { path: '/random-team-generator', label: 'Team Generator', subtitle: 'Even teams, picked at random', icon: 'teams' },
    { path: '/list-randomizer', label: 'List Randomizer', subtitle: 'A random order for any list', icon: 'order' },
    { path: '/elimination-wheel', label: 'Elimination Wheel', subtitle: 'One name out per spin, the last one wins', icon: 'elimination' },
    { path: '/wheel-spinner-for-presentations', label: 'Presentation Wheel', subtitle: 'Full screen, verifiable draw', icon: 'presentation' },
    { path: '/giveaway-rules-template', label: 'Giveaway Rules Template', subtitle: 'Official rules, written from a form', icon: 'giveaway' },
    { path: '/fantasy-wheel-spinner', label: 'Fantasy Wheel', subtitle: 'Themed wheels for game nights', icon: 'fantasy' },
  ],
  fr: [
    SANTA.fr,
    { path: '/tirage-au-sort-equipes', label: "Tirage d'équipes", subtitle: 'Des équipes égales, au hasard', icon: 'teams' },
    { path: '/ordre-de-passage-aleatoire', label: 'Ordre de passage', subtitle: 'Une liste mélangée et numérotée', icon: 'order' },
    { path: '/tirage-au-sort-par-elimination', label: 'Tirage par élimination', subtitle: 'Un nom sort à chaque lancer, le dernier gagne', icon: 'elimination' },
    { path: '/tirage-au-sort-professionnel', label: 'Roue pro', subtitle: 'Plein écran, tirage vérifiable', icon: 'presentation' },
    { path: '/modele-reglement-jeu-concours', label: 'Modèle de règlement', subtitle: 'Le règlement de votre jeu-concours', icon: 'giveaway' },
    { path: '/roue-fantasy', label: 'Roue fantasy', subtitle: 'Roues à thème pour vos parties', icon: 'fantasy' },
  ],
  es: [
    SANTA.es,
    { path: '/generador-de-equipos-aleatorios', label: 'Generador de equipos', subtitle: 'Equipos iguales, hechos al azar', icon: 'teams' },
    { path: '/orden-aleatorio', label: 'Orden aleatorio', subtitle: 'Una lista barajada y numerada', icon: 'order' },
    { path: '/ruleta-de-eliminacion', label: 'Ruleta de eliminación', subtitle: 'Un nombre fuera en cada giro, gana el último', icon: 'elimination' },
  ],
  pt: [
    SANTA.pt,
    { path: '/sorteador-de-times', label: 'Sorteador de times', subtitle: 'Times iguais, sorteados na hora', icon: 'teams' },
    { path: '/embaralhar-lista', label: 'Embaralhar lista', subtitle: 'Uma lista embaralhada e numerada', icon: 'order' },
    { path: '/roleta-de-eliminacao', label: 'Roleta de eliminação', subtitle: 'Um nome sai a cada giro, ganha o último', icon: 'elimination' },
  ],
  de: [
    SANTA.de,
    { path: '/gruppen-einteilen', label: 'Gruppen einteilen', subtitle: 'Gleich große Teams, per Zufall', icon: 'teams' },
    { path: '/liste-mischen', label: 'Liste mischen', subtitle: 'Eine Liste, gemischt und nummeriert', icon: 'order' },
    { path: '/gluecksrad-mit-ausscheiden', label: 'Glücksrad mit Ausscheiden', subtitle: 'Pro Drehung scheidet einer aus, der Letzte gewinnt', icon: 'elimination' },
  ],
  it: [
    SANTA.it,
    { path: '/generatore-di-squadre-casuali', label: 'Generatore di squadre', subtitle: 'Squadre uguali, formate a caso', icon: 'teams' },
    { path: '/ordine-casuale', label: 'Ordine casuale', subtitle: 'Un elenco mescolato e numerato', icon: 'order' },
    { path: '/ruota-a-eliminazione', label: 'Ruota a eliminazione', subtitle: "A ogni giro esce un nome, vince l'ultimo", icon: 'elimination' },
  ],
  // <draw-lang nl> Dutch
  nl: [
    SANTA.nl,
    { path: '/teams-maken', label: 'Teams maken', subtitle: 'Gelijke teams, willekeurig ingedeeld', icon: 'teams' },
    { path: '/willekeurige-volgorde', label: 'Willekeurige volgorde', subtitle: 'Een lijst, gehusseld en genummerd', icon: 'order' },
  ],
  // </draw-lang nl>
  // <draw-lang pl> Polish
  pl: [
    SANTA.pl,
    { path: '/losowanie-druzyn', label: 'Losowanie drużyn', subtitle: 'Równe drużyny z listy imion', icon: 'teams' },
    { path: '/losowa-kolejnosc', label: 'Losowa kolejność', subtitle: 'Lista przetasowana i ponumerowana', icon: 'order' },
  ],
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  tr: [
    SANTA.tr,
    { path: '/rastgele-takim-olusturma', label: 'Takım oluşturma', subtitle: 'Kurayla eşit takımlar', icon: 'teams' },
    { path: '/rastgele-siralama', label: 'Rastgele sıralama', subtitle: 'Karıştırılmış, numaralı bir liste', icon: 'order' },
  ],
  // </draw-lang tr>
  // <draw-lang ru> Russian
  ru: [
    SANTA.ru,
    { path: '/razdelit-na-komandy', label: 'Разделить на команды', subtitle: 'Равные команды по жребию', icon: 'teams' },
    { path: '/peremeshat-spisok', label: 'Перемешать список', subtitle: 'Случайный порядок с номерами', icon: 'order' },
  ],
  // </draw-lang ru>
  uk: [SANTA.uk],
  cs: [SANTA.cs],
  sv: [SANTA.sv],
  ro: [SANTA.ro],
  // <draw-lang ja> Japanese
  ja: [
    { path: '/chiimu-wake', label: 'チーム分け', subtitle: '同じ人数のチームをランダムに作成', icon: 'teams' },
    { path: '/junban-kime', label: '順番決め', subtitle: 'リストをシャッフルして番号順に', icon: 'order' },
  ],
  // </draw-lang ja>
  // <draw-lang ko> Korean
  ko: [
    { path: '/tim-nanugi', label: '팀 나누기', subtitle: '인원을 맞춰 무작위로 팀 구성', icon: 'teams' },
    { path: '/sunseo-jeonghagi', label: '순서 정하기', subtitle: '목록을 섞어 번호 순서대로', icon: 'order' },
  ],
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  vi: [
    { path: '/chia-nhom-ngau-nhien', label: 'Chia nhóm ngẫu nhiên', subtitle: 'Các nhóm đều nhau, chia ngẫu nhiên', icon: 'teams' },
    { path: '/sap-xep-ngau-nhien', label: 'Sắp xếp ngẫu nhiên', subtitle: 'Danh sách xáo trộn, có đánh số', icon: 'order' },
  ],
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  id: [
    { path: '/bagi-kelompok', label: 'Bagi kelompok', subtitle: 'Kelompok sama besar, diundi acak', icon: 'teams' },
    { path: '/acak-urutan', label: 'Acak urutan', subtitle: 'Daftar diacak dan diberi nomor', icon: 'order' },
  ],
  // </draw-lang id>
};

/** The tools present in every language, with the address of their English page, ordered by search traffic. */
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

/** Every tool of the menu, labelled in the language of `t`, each pointing to its page in `lang`. */
export const toolLinks = (t: Translations, lang: string): ToolLink[] => {
  const base = buildToolLinks(t).map((l) => ({ ...l, path: localPath(lang, l.path) }));
  return [...base.slice(0, 3), ...(EXTRA_TOOLS[lang] ?? []), ...base.slice(3)];
};
