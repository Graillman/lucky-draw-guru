// The home wheel's "chances" switch: every name the same chance, or a weight
// per name (the list then shows a weight and a percentage on each line).
// [label, equal, weighted], in the site's 22 languages.

const W: Record<string, [string, string, string]> = {
  en: ["Chances", "Equal", "Weighted"],
  fr: ["Chances", "Égales", "Pondérées"],
  es: ["Probabilidad", "Igual", "Ponderada"],
  pt: ["Chances", "Iguais", "Ponderadas"],
  de: ["Chancen", "Gleich", "Gewichtet"],
  it: ["Probabilità", "Uguali", "Ponderate"],
  ja: ["確率", "均等", "重み付け"],
  ko: ["확률", "균등", "가중치"],
  zh: ["概率", "均等", "加权"],
  ru: ["Шансы", "Равные", "Взвешенные"],
  pl: ["Szanse", "Równe", "Ważone"],
  tr: ["Şans", "Eşit", "Ağırlıklı"],
  nl: ["Kansen", "Gelijk", "Gewogen"],
  id: ["Peluang", "Sama", "Berbobot"],
  vi: ["Tỉ lệ", "Bằng nhau", "Theo trọng số"],
  ar: ["الفرص", "متساوية", "مرجّحة"],
  th: ["โอกาส", "เท่ากัน", "ถ่วงน้ำหนัก"],
  hi: ["संभावना", "बराबर", "भारित"],
  uk: ["Шанси", "Рівні", "Зважені"],
  sv: ["Chanser", "Lika", "Viktade"],
  cs: ["Šance", "Stejné", "Vážené"],
  ro: ["Șanse", "Egale", "Ponderate"],
};

export const chanceWords = (lang: string) => {
  const [label, equal, weighted] = W[lang] ?? W.en;
  return { label, equal, weighted };
};

const KEY = "rwp:weighted";
export const readWeighted = (): boolean => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};
export const saveWeighted = (on: boolean) => {
  try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* private mode */ }
};
