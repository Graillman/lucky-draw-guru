// The button of the test under the home's tool (components/FairTest.tsx): draw
// thousands of times from the list and see each name's share, in the site's 22
// languages. {n} is the number of draws, written in the language's own figures.
// The note under the bars is the one of the ×10,000 results (fairWords.ts).
const W: Record<string, string> = {
  en: "Test it with {n} draws",
  fr: "Tester avec {n} tirages",
  es: "Probar con {n} sorteos",
  pt: "Testar com {n} sorteios",
  de: "Mit {n} Ziehungen testen",
  it: "Prova con {n} estrazioni",
  ja: "{n}回の抽選で試す",
  ko: "{n}번 추첨으로 확인하기",
  zh: "用 {n} 次抽取来检验",
  ru: "Проверить на {n} розыгрышей",
  pl: "Sprawdź na {n} losowań",
  tr: "{n} çekilişle dene",
  nl: "Test met {n} trekkingen",
  id: "Uji dengan {n} undian",
  vi: "Thử với {n} lượt quay",
  ar: "اختبر {n} سحبة",
  th: "ทดสอบด้วยการสุ่ม {n} ครั้ง",
  hi: "{n} ड्रॉ से जाँचें",
  uk: "Перевірити на {n} розіграшів",
  sv: "Testa med {n} lottningar",
  cs: "Vyzkoušet na {n} losování",
  ro: "Testează cu {n} de trageri",
};

export const fairTestLabel = (lang: string, n: string): string => (W[lang] ?? W.en).replace("{n}", n);
