// The example names of the site's wheels: ONE list, for every wheel that
// shows names to a new visitor (the home in its 22 languages and the
// elimination pages, the name wheels, the tool pages, the embed builder and
// the embedded wheel, the list's placeholder). Not the Secret Santa (its own
// names) nor the percentage wheel (i18n/weightedWords.ts, TOP_NAMES).
//
// What they are: the most common first names in the world, eight like the
// wheel of Wheel of Names, four women and four men, a woman and a man from
// each of four great regions (Latin Europe and America; the Muslim world,
// from North Africa to South Asia; China; Europe and the English-speaking
// world), one spelling each: Muhammad once, whatever spelling is counted.
// Source: Forebears, the most common forenames in the world (about 30 million
// names in its data), as listed by Skuola.net, "Maria e Mohammed: la
// classifica dei nomi più comuni al mondo": Maria ~61 million (1st),
// Mohammed ~45 M + Muhammad ~26 M + Mohamed ~24 M + Mohammad ~16 M (the same
// name: ~111 M), Jose ~29 M, Wei ~17 M, John ~14 M, Ying ~12 M, Anna ~11 M
// (+ Ana ~12 M). Fatima, the fourth woman, is not in that top 27: she stands
// for the balance (the Muslim world and Africa give the list one man and no
// woman otherwise).
//
// Written the way each page's language writes names: Latin letters where the
// language uses them; in the eight languages written in another script, the
// usual spelling of the same eight names in that script (one each).

/** The eight names, in Latin letters, in the order the wheel shows them (a woman, a man…). */
export const WORLD_NAMES = ['Maria', 'Muhammad', 'Ying', 'José', 'Anna', 'Wei', 'Fatima', 'John'] as const;

const IN_SCRIPT: Readonly<Record<string, readonly string[]>> = {
  ar: ['ماريا', 'محمد', 'ينغ', 'خوسيه', 'آنا', 'وي', 'فاطمة', 'جون'],
  ja: ['マリア', 'ムハンマド', 'イン', 'ホセ', 'アンナ', 'ウェイ', 'ファティマ', 'ジョン'],
  zh: ['玛丽亚', '穆罕默德', '颖', '何塞', '安娜', '伟', '法蒂玛', '约翰'],
  ko: ['마리아', '무함마드', '잉', '호세', '안나', '웨이', '파티마', '존'],
  ru: ['Мария', 'Мухаммад', 'Ин', 'Хосе', 'Анна', 'Вэй', 'Фатима', 'Джон'],
  uk: ['Марія', 'Мухаммад', 'Їн', 'Хосе', 'Анна', 'Вей', 'Фатіма', 'Джон'],
  hi: ['मारिया', 'मुहम्मद', 'यिंग', 'होसे', 'अन्ना', 'वेई', 'फ़ातिमा', 'जॉन'],
  th: ['มาเรีย', 'มุฮัมมัด', 'หยิง', 'โฮเซ', 'แอนนา', 'เว่ย', 'ฟาติมา', 'จอห์น'],
};

/** The eight names as the language of the page writes them (`lang`: "fr", "ja", "pt-BR"…). */
export function worldNames(lang?: string): string[] {
  const code = (lang ?? 'en').split('-')[0].toLowerCase();
  return [...(IN_SCRIPT[code] ?? WORLD_NAMES)];
}

/** The same, as the entries of a wheel (one ticket each). */
export const worldNameEntries = (lang?: string) => worldNames(lang).map((pseudo) => ({ pseudo, weight: 1 }));

/** Every way this list is written (a saved list equal to one of them was never edited). */
export const WORLD_NAME_LISTS: readonly (readonly string[])[] = [WORLD_NAMES, ...Object.values(IN_SCRIPT)];

/** The example names of the wheels before this list (Dec 2026): a saved list equal to one of them was never edited either. */
export const OLD_EXAMPLE_NAMES: readonly (readonly string[])[] = [
  ['Alice', 'Bruno', 'Clara', 'David', 'Emma', 'Fatima', 'Gabriel', 'Hannah'],
  ['Alice', 'Bruno', 'Clara', 'David', 'Emma', 'Fatima'],
];
