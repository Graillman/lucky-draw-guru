// Words of the home's tool once its commands were cut down (Dec 2026), in the 22
// languages, each in the register of its pages: the panel's third view, the one
// Share button of the ticket and what its menu offers, the last place of a row of
// apps, and, in two sentences the panel already had, the words written in bold.
// [the view of the options, saves the picture, copies the text, any other app, the rest of the apps,
//  the switch that gives each name its own chance, the list seen as names (beside "Chances", chanceWords.ts)]
const W: Record<string, [string, string, string, string, string, string, string]> = {
  en: ["Options", "Save the image", "Copy the text", "Another app…", "More", "Unequal chances", "Names"],
  fr: ["Options", "Enregistrer l’image", "Copier le texte", "Autre application…", "Plus", "Chances inégales", "Noms"],
  es: ["Opciones", "Guardar la imagen", "Copiar el texto", "Otra aplicación…", "Más", "Probabilidades distintas", "Nombres"],
  pt: ["Opções", "Salvar a imagem", "Copiar o texto", "Outro aplicativo…", "Mais", "Chances diferentes", "Nomes"],
  de: ["Optionen", "Bild speichern", "Text kopieren", "Andere App …", "Mehr", "Ungleiche Chancen", "Namen"],
  it: ["Opzioni", "Salva l’immagine", "Copia il testo", "Un’altra app…", "Altro", "Probabilità diverse", "Nomi"],
  ja: ["設定", "画像を保存", "テキストをコピー", "ほかのアプリ…", "その他", "確率に差をつける", "名前"],
  ko: ["옵션", "이미지 저장", "텍스트 복사", "다른 앱…", "더보기", "확률 다르게", "이름"],
  zh: ["选项", "保存图片", "复制文字", "其他应用…", "更多", "概率不等", "名字"],
  ru: ["Опции", "Сохранить картинку", "Копировать текст", "Другое приложение…", "Ещё", "Разные шансы", "Имена"],
  uk: ["Опції", "Зберегти картинку", "Копіювати текст", "Інший застосунок…", "Ще", "Різні шанси", "Імена"],
  pl: ["Opcje", "Zapisz obrazek", "Kopiuj tekst", "Inna aplikacja…", "Więcej", "Różne szanse", "Imiona"],
  cs: ["Možnosti", "Uložit obrázek", "Kopírovat text", "Jiná aplikace…", "Další", "Různé šance", "Jména"],
  ro: ["Opțiuni", "Salvează imaginea", "Copiază textul", "Altă aplicație…", "Mai multe", "Șanse diferite", "Nume"],
  tr: ["Seçenekler", "Görseli kaydet", "Metni kopyala", "Başka uygulama…", "Diğer", "Farklı şanslar", "İsimler"],
  nl: ["Opties", "Afbeelding opslaan", "Tekst kopiëren", "Andere app…", "Meer", "Ongelijke kansen", "Namen"],
  sv: ["Alternativ", "Spara bilden", "Kopiera texten", "Annan app…", "Mer", "Olika chanser", "Namn"],
  id: ["Opsi", "Simpan gambar", "Salin teks", "Aplikasi lain…", "Lainnya", "Peluang berbeda", "Nama"],
  vi: ["Tùy chọn", "Lưu ảnh", "Sao chép văn bản", "Ứng dụng khác…", "Thêm", "Tỉ lệ khác nhau", "Tên"],
  th: ["ตัวเลือก", "บันทึกรูปภาพ", "คัดลอกข้อความ", "แอปอื่น…", "เพิ่มเติม", "โอกาสไม่เท่ากัน", "รายชื่อ"],
  hi: ["विकल्प", "इमेज सेव करें", "टेक्स्ट कॉपी करें", "दूसरा ऐप…", "और", "अलग-अलग संभावना", "नाम"],
  ar: ["خيارات", "حفظ الصورة", "نسخ النص", "تطبيق آخر…", "المزيد", "فرص غير متساوية", "الأسماء"],
};

/** The words that carry the meaning of panelWords' `listLabel` and `removeWinner`, written in bold there. */
const BOLD: Record<string, { list: string[]; out: string[] }> = {
  en: { list: ["Names"], out: ["Remove the winner"] },
  fr: { list: ["Noms"], out: ["Retirer le gagnant"] },
  es: { list: ["Nombres"], out: ["Quitar al ganador"] },
  pt: { list: ["Nomes"], out: ["Remover o vencedor"] },
  de: { list: ["Namen"], out: ["Gewinner", "entfernen"] },
  it: { list: ["Nomi"], out: ["Togli il vincitore"] },
  ja: { list: ["名前"], out: ["当選者を外す"] },
  ko: { list: ["이름"], out: ["당첨자 빼기"] },
  zh: { list: ["名字"], out: ["移除中奖者"] },
  ru: { list: ["По имени"], out: ["Убирать победителя"] },
  uk: { list: ["По імені"], out: ["Прибирати переможця"] },
  pl: { list: ["Imiona"], out: ["Usuwaj zwycięzcę"] },
  cs: { list: ["Jména"], out: ["odebrat vítěze"] },
  ro: { list: ["Nume"], out: ["Scoate câștigătorul"] },
  tr: { list: ["bir isim"], out: ["kazananı çıkar"] },
  nl: { list: ["Namen"], out: ["Winnaar", "weghalen"] },
  sv: { list: ["Namn"], out: ["Ta bort vinnaren"] },
  id: { list: ["Nama"], out: ["Keluarkan pemenang"] },
  vi: { list: ["Tên"], out: ["Loại người thắng"] },
  th: { list: ["รายชื่อ"], out: ["เอาผู้ชนะออก"] },
  hi: { list: ["नाम"], out: ["विजेता को हटाएँ"] },
  ar: { list: ["الأسماء"], out: ["إزالة الفائز"] },
};

export const leanWords = (lang: string) => {
  const [options, saveImage, copyText, otherApp, more, uneven, names] = W[lang] ?? W.en;
  return { options, saveImage, copyText, otherApp, more, uneven, names, bold: BOLD[lang] ?? BOLD.en };
};
