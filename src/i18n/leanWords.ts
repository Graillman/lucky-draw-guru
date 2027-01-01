// Words of the home's tool once its commands were cut down (Dec 2026), in the 22
// languages, each in the register of its pages: the one Share button of the ticket
// and what its menu offers, the last place of a row of apps, the panel's first view,
// and, in a sentence the panel already had, the words written in bold.
// [saves the picture, copies the text, any other app, the rest of the apps, the switch that gives
//  each name its own chance, the names (the first view; the list seen as names, beside "Chances")]
const W: Record<string, [string, string, string, string, string, string]> = {
  en: ["Save the image", "Copy the text", "Another app…", "More", "Unequal chances", "Names"],
  fr: ["Enregistrer l’image", "Copier le texte", "Autre application…", "Plus", "Chances inégales", "Noms"],
  es: ["Guardar la imagen", "Copiar el texto", "Otra aplicación…", "Más", "Probabilidades distintas", "Nombres"],
  pt: ["Salvar a imagem", "Copiar o texto", "Outro aplicativo…", "Mais", "Chances diferentes", "Nomes"],
  de: ["Bild speichern", "Text kopieren", "Andere App …", "Mehr", "Ungleiche Chancen", "Namen"],
  it: ["Salva l’immagine", "Copia il testo", "Un’altra app…", "Altro", "Probabilità diverse", "Nomi"],
  ja: ["画像を保存", "テキストをコピー", "ほかのアプリ…", "その他", "確率に差をつける", "名前"],
  ko: ["이미지 저장", "텍스트 복사", "다른 앱…", "더보기", "확률 다르게", "이름"],
  zh: ["保存图片", "复制文字", "其他应用…", "更多", "概率不等", "名字"],
  ru: ["Сохранить картинку", "Копировать текст", "Другое приложение…", "Ещё", "Разные шансы", "Имена"],
  uk: ["Зберегти картинку", "Копіювати текст", "Інший застосунок…", "Ще", "Різні шанси", "Імена"],
  pl: ["Zapisz obrazek", "Kopiuj tekst", "Inna aplikacja…", "Więcej", "Różne szanse", "Imiona"],
  cs: ["Uložit obrázek", "Kopírovat text", "Jiná aplikace…", "Další", "Různé šance", "Jména"],
  ro: ["Salvează imaginea", "Copiază textul", "Altă aplicație…", "Mai multe", "Șanse diferite", "Nume"],
  tr: ["Görseli kaydet", "Metni kopyala", "Başka uygulama…", "Diğer", "Farklı şanslar", "İsimler"],
  nl: ["Afbeelding opslaan", "Tekst kopiëren", "Andere app…", "Meer", "Ongelijke kansen", "Namen"],
  sv: ["Spara bilden", "Kopiera texten", "Annan app…", "Mer", "Olika chanser", "Namn"],
  id: ["Simpan gambar", "Salin teks", "Aplikasi lain…", "Lainnya", "Peluang berbeda", "Nama"],
  vi: ["Lưu ảnh", "Sao chép văn bản", "Ứng dụng khác…", "Thêm", "Tỉ lệ khác nhau", "Tên"],
  th: ["บันทึกรูปภาพ", "คัดลอกข้อความ", "แอปอื่น…", "เพิ่มเติม", "โอกาสไม่เท่ากัน", "รายชื่อ"],
  hi: ["इमेज सेव करें", "टेक्स्ट कॉपी करें", "दूसरा ऐप…", "और", "अलग-अलग संभावना", "नाम"],
  ar: ["حفظ الصورة", "نسخ النص", "تطبيق آخر…", "المزيد", "فرص غير متساوية", "الأسماء"],
};

/** The words that carry the meaning of panelWords' `removeWinner`, written in bold there. */
const BOLD: Record<string, { out: string[] }> = {
  en: { out: ["Remove the winner"] },
  fr: { out: ["Retirer le gagnant"] },
  es: { out: ["Quitar al ganador"] },
  pt: { out: ["Remover o vencedor"] },
  de: { out: ["Gewinner", "entfernen"] },
  it: { out: ["Togli il vincitore"] },
  ja: { out: ["当選者を外す"] },
  ko: { out: ["당첨자 빼기"] },
  zh: { out: ["移除中奖者"] },
  ru: { out: ["Убирать победителя"] },
  uk: { out: ["Прибирати переможця"] },
  pl: { out: ["Usuwaj zwycięzcę"] },
  cs: { out: ["odebrat vítěze"] },
  ro: { out: ["Scoate câștigătorul"] },
  tr: { out: ["kazananı çıkar"] },
  nl: { out: ["Winnaar", "weghalen"] },
  sv: { out: ["Ta bort vinnaren"] },
  id: { out: ["Keluarkan pemenang"] },
  vi: { out: ["Loại người thắng"] },
  th: { out: ["เอาผู้ชนะออก"] },
  hi: { out: ["विजेता को हटाएँ"] },
  ar: { out: ["إزالة الفائز"] },
};

export const leanWords = (lang: string) => {
  const [saveImage, copyText, otherApp, more, uneven, names] = W[lang] ?? W.en;
  return { saveImage, copyText, otherApp, more, uneven, names, bold: BOLD[lang] ?? BOLD.en };
};
