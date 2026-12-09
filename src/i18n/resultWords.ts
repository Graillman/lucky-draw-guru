// The results tab of the home wheel: the download button and the heading of
// the winners' column in the file, in the site's 22 languages ("Copy" and
// "Copied" come from the share window's words).

const W: Record<string, [csv: string, winner: string]> = {
  en: ["Download (.csv)", "Winner"],
  fr: ["Télécharger (.csv)", "Gagnant"],
  es: ["Descargar (.csv)", "Ganador"],
  pt: ["Baixar (.csv)", "Vencedor"],
  de: ["Herunterladen (.csv)", "Gewinner"],
  it: ["Scarica (.csv)", "Vincitore"],
  ja: ["ダウンロード（.csv）", "当選者"],
  ko: ["다운로드 (.csv)", "당첨자"],
  zh: ["下载（.csv）", "中奖者"],
  ru: ["Скачать (.csv)", "Победитель"],
  pl: ["Pobierz (.csv)", "Zwycięzca"],
  tr: ["İndir (.csv)", "Kazanan"],
  nl: ["Downloaden (.csv)", "Winnaar"],
  id: ["Unduh (.csv)", "Pemenang"],
  vi: ["Tải xuống (.csv)", "Người thắng"],
  ar: ["تنزيل (.csv)", "الفائز"],
  th: ["ดาวน์โหลด (.csv)", "ผู้ชนะ"],
  hi: ["डाउनलोड (.csv)", "विजेता"],
  uk: ["Завантажити (.csv)", "Переможець"],
  sv: ["Ladda ner (.csv)", "Vinnare"],
  cs: ["Stáhnout (.csv)", "Výherce"],
  ro: ["Descarcă (.csv)", "Câștigător"],
};

export const resultWords = (lang: string) => {
  const [csv, winner] = W[lang] ?? W.en;
  return { csv, winner };
};

/**
 * The draws as a spreadsheet file, oldest first: "#", then the winners of the
 * draw. Languages that write decimals with a comma get semicolons, which is
 * what their spreadsheet programs expect; a byte-order mark keeps accents.
 */
export function resultsCsv(history: string[][], lastNumber: number, lang: string, locale: string): string {
  let sep = ",";
  try {
    if ((1.5).toLocaleString(locale).includes(",")) sep = ";";
  } catch { /* "," */ }
  const cell = (v: string) => (/[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = history
    .map((draw, i) => [String(lastNumber - i), draw.join(", ")])
    .reverse()
    .map((r) => r.map(cell).join(sep));
  return "﻿" + [["#", resultWords(lang).winner].map(cell).join(sep), ...rows].join("\r\n") + "\r\n";
}
