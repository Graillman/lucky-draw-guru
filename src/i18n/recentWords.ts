// Words of the home's panel for a visitor who comes back (HomepageIsland: the last
// three lists of this device, lib/recentLists.ts) and for a list written with its
// percentages (ParticipantInput, lib/chanceText.ts), in the 22 languages, each in
// the register of its pages.
// [before the lists, forgets them, said once they are, takes the percentages as chances]
const W: Record<string, [string, string, string, string]> = {
  en: ["Your lists", "Forget", "Lists forgotten.", "Use these % as odds"],
  fr: ["Vos listes", "Oublier", "Listes oubliées.", "Régler les chances avec ces %"],
  es: ["Tus listas", "Olvidar", "Listas olvidadas.", "Usar estos % como probabilidad"],
  pt: ["Suas listas", "Esquecer", "Listas esquecidas.", "Usar estes % como chances"],
  de: ["Deine Listen", "Vergessen", "Listen vergessen.", "Diese % als Chancen nutzen"],
  it: ["I tuoi elenchi", "Dimentica", "Elenchi dimenticati.", "Usa questi % come probabilità"],
  ja: ["前回のリスト", "消去", "リストを消去しました。", "この%を確率として使う"],
  ko: ["내 목록", "지우기", "목록을 지웠습니다.", "이 %를 확률로 사용"],
  zh: ["你的名单", "清除", "名单已清除。", "把这些百分比设为概率"],
  ru: ["Ваши списки", "Забыть", "Списки удалены.", "Использовать эти % как шансы"],
  pl: ["Twoje listy", "Zapomnij", "Listy usunięte.", "Użyj tych % jako szans"],
  tr: ["Listeleriniz", "Unut", "Listeler silindi.", "Bu yüzdeleri şans olarak kullanın"],
  nl: ["Je lijsten", "Vergeten", "Lijsten vergeten.", "Gebruik deze % als kansen"],
  id: ["Daftarmu", "Lupakan", "Daftar dihapus.", "Pakai % ini sebagai peluang"],
  vi: ["Danh sách của bạn", "Xóa", "Đã xóa danh sách.", "Dùng các % này làm tỉ lệ"],
  ar: ["قوائمك", "نسيان", "حُذفت القوائم.", "استخدام هذه النسب كفرص"],
  th: ["รายการของคุณ", "ลบ", "ลบรายการแล้ว", "ใช้ % เหล่านี้เป็นโอกาส"],
  hi: ["आपकी सूचियाँ", "हटाएँ", "सूचियाँ हटा दी गईं।", "इन % को संभावना बनाएँ"],
  uk: ["Ваші списки", "Забути", "Списки видалено.", "Використати ці % як шанси"],
  sv: ["Dina listor", "Glöm", "Listorna är borttagna.", "Använd dessa % som chanser"],
  cs: ["Vaše seznamy", "Zapomenout", "Seznamy smazány.", "Použít tato % jako šance"],
  ro: ["Listele tale", "Uită", "Liste șterse.", "Folosește aceste % ca șanse"],
};

export const recentWords = (lang: string) => {
  const [yours, forget, forgotten, asChances] = W[lang] ?? W.en;
  return { yours, forget, forgotten, asChances };
};
