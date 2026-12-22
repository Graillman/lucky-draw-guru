// Words of the wheel's handles (SpinningWheel, onWeigh), in the 22 languages:
// beside the pin under the mouse, what pulling it does; under a wheel whose
// slices are unequal, the way back. Each in the register of its pages.
// [pull, even]
const W: Record<string, [string, string]> = {
  en: ["Pull to change the odds", "Equal odds"],
  fr: ["Tirez pour changer les chances", "Chances égales"],
  es: ["Arrastra para cambiar la probabilidad", "Misma probabilidad"],
  pt: ["Arraste para mudar as chances", "Chances iguais"],
  de: ["Ziehen ändert die Chancen", "Gleiche Chancen"],
  it: ["Trascina per cambiare le probabilità", "Probabilità uguali"],
  ja: ["ドラッグで確率を変更", "確率を均等に戻す"],
  ko: ["끌어서 확률 바꾸기", "확률 똑같이"],
  zh: ["拖动即可调整概率", "恢复均等概率"],
  ru: ["Потяните, чтобы изменить шансы", "Равные шансы"],
  pl: ["Przeciągnij, aby zmienić szanse", "Równe szanse"],
  tr: ["Şansı değiştirmek için sürükleyin", "Eşit şans"],
  nl: ["Sleep om de kansen te wijzigen", "Gelijke kansen"],
  id: ["Geser untuk mengubah peluang", "Peluang sama"],
  vi: ["Kéo để đổi tỉ lệ", "Tỉ lệ bằng nhau"],
  ar: ["اسحب لتغيير الفرص", "فرص متساوية"],
  th: ["ลากเพื่อปรับโอกาส", "โอกาสเท่ากัน"],
  hi: ["संभावना बदलने के लिए खींचें", "बराबर संभावना"],
  uk: ["Потягніть, щоб змінити шанси", "Рівні шанси"],
  sv: ["Dra för att ändra chanserna", "Lika chanser"],
  cs: ["Tažením změníte šance", "Stejné šance"],
  ro: ["Trage ca să schimbi șansele", "Șanse egale"],
};

export const weighWords = (lang: string): { pull: string; even: string } => {
  const [pull, even] = W[lang] ?? W.en;
  return { pull, even };
};
