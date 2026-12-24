// How wide a title is in the site's title letters (Bitter 800), in ems, without a browser
// to measure it: the pages are written ahead, and a title that has to share its line with
// something (the pencil after it, components/StageTitle.tsx) is sized before the first
// paint, so nothing moves when the tool wakes. Within 3 % of the browser's own
// measure on the 28 titles of the home tool; scripts/check-home-panel.mjs looks at the
// result in every language.

/** Advance widths of the letters, in hundredths of an em. */
const WIDTHS: [number, string][] = [
  [17, " "], [25, ".:’'·,;"], [31, "іїijl!ıîí|"], [37, "IÍÎfłţțt1-–()"], [46, "?гrřґ"], [51, "szşșšżźcçčć"],
  [55, "зтevéèêëęěєэĕ"], [57, "aàáâãäåăąyýьхя2357б"], [60, "goòóôõöőğqbß69ESксеаоЕСПГТ48"], [62, "dkpчблпуPTLF"],
  [65, "huùúûüůűвнийnñńňCÇČZBYЗБВУ0рд"], [70, "RDGцъ"], [73, "AKVXOQUКОАХУÄÀÁÂÖÓŞŚ"], [78, "NHНДП"], [83, "мфыwMМ"], [89, "жшюЖШЮЩщ"], [96, "mW%"],
];
const OF = new Map<string, number>();
for (const [w, letters] of WIDTHS) for (const c of letters) OF.set(c, w);

/** The width of `text`, in ems. */
export function titleEm(text: string): number {
  let sum = 0;
  for (const c of text) {
    const known = OF.get(c);
    if (known !== undefined) sum += known;
    // ideograms and kana are a full em, Hangul nearly; marks written over a letter are nothing
    else if (/\p{Mn}|\p{Cf}/u.test(c)) sum += 0;
    else if (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uff60]/.test(c)) sum += 100;
    else if (/[\uac00-\ud7af]/.test(c)) sum += 92;
    else if (/[\u0600-\u06ff]/.test(c)) sum += 53;
    else if (/[\u0900-\u097f]/.test(c)) sum += /\p{Mc}/u.test(c) ? 26 : 46;
    else if (/\p{Extended_Pictographic}/u.test(c)) sum += 125;
    else sum += /\p{Lu}/u.test(c) ? 72 : 59;
  }
  return Math.round(sum) / 100;
}

/** The same on two lines, as even as its words allow (the longer of the two). */
export function titleHalfEm(text: string): number {
  const words = text.trim().split(/\s+/);
  let best = titleEm(text);
  for (let i = 1; i < words.length; i++) {
    best = Math.min(best, Math.max(titleEm(words.slice(0, i).join(" ")), titleEm(words.slice(i).join(" "))));
  }
  return best;
}
