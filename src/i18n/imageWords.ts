// The result as an image (components/ShareImageButton.tsx, lib/shareCard.ts),
// in the site's 22 languages: the ticket's button, what it says once the
// picture is saved, "Copy image" (computers whose clipboard takes pictures),
// the failure, and the start of the file's name (in Latin letters: a file
// name travels through every system and chat).
// The card itself prints the ticket's own words (WinnerResult).

export interface ImageWords {
  /** The button, beside Copy and Share: a short noun. */
  image: string;
  /** Under the ticket's links, once the picture is in the downloads. */
  saved: string;
  copy: string;
  failed: string;
  file: string;
}

const W: Record<string, ImageWords> = {
  en: { image: "Image", saved: "Image saved", copy: "Copy image", failed: "Couldn't make the image", file: "result" },
  fr: { image: "Image", saved: "Image enregistrée", copy: "Copier l'image", failed: "Impossible de créer l'image", file: "resultat" },
  es: { image: "Imagen", saved: "Imagen guardada", copy: "Copiar imagen", failed: "No se pudo crear la imagen", file: "resultado" },
  pt: { image: "Imagem", saved: "Imagem salva", copy: "Copiar imagem", failed: "Não foi possível criar a imagem", file: "resultado" },
  de: { image: "Bild", saved: "Bild gespeichert", copy: "Bild kopieren", failed: "Bild konnte nicht erstellt werden", file: "ergebnis" },
  it: { image: "Immagine", saved: "Immagine salvata", copy: "Copia immagine", failed: "Impossibile creare l'immagine", file: "risultato" },
  ja: { image: "画像", saved: "画像を保存しました", copy: "画像をコピー", failed: "画像を作成できませんでした", file: "kekka" },
  ko: { image: "이미지", saved: "이미지를 저장했습니다", copy: "이미지 복사", failed: "이미지를 만들지 못했습니다", file: "gyeolgwa" },
  zh: { image: "图片", saved: "图片已保存", copy: "复制图片", failed: "无法生成图片", file: "jieguo" },
  ru: { image: "Картинка", saved: "Картинка сохранена", copy: "Копировать картинку", failed: "Не удалось создать картинку", file: "rezultat" },
  uk: { image: "Картинка", saved: "Картинку збережено", copy: "Копіювати картинку", failed: "Не вдалося створити картинку", file: "rezultat" },
  pl: { image: "Obrazek", saved: "Obrazek zapisany", copy: "Kopiuj obrazek", failed: "Nie udało się utworzyć obrazka", file: "wynik" },
  cs: { image: "Obrázek", saved: "Obrázek uložen", copy: "Kopírovat obrázek", failed: "Obrázek se nepodařilo vytvořit", file: "vysledek" },
  ro: { image: "Imagine", saved: "Imagine salvată", copy: "Copiază imaginea", failed: "Imaginea nu a putut fi creată", file: "rezultat" },
  tr: { image: "Görsel", saved: "Görsel kaydedildi", copy: "Görseli kopyala", failed: "Görsel oluşturulamadı", file: "sonuc" },
  nl: { image: "Afbeelding", saved: "Afbeelding opgeslagen", copy: "Afbeelding kopiëren", failed: "Afbeelding maken is mislukt", file: "uitslag" },
  sv: { image: "Bild", saved: "Bilden har sparats", copy: "Kopiera bild", failed: "Det gick inte att skapa bilden", file: "resultat" },
  id: { image: "Gambar", saved: "Gambar tersimpan", copy: "Salin gambar", failed: "Gambar gagal dibuat", file: "hasil" },
  vi: { image: "Ảnh", saved: "Đã lưu ảnh", copy: "Sao chép ảnh", failed: "Không tạo được ảnh", file: "ket-qua" },
  th: { image: "รูปภาพ", saved: "บันทึกรูปภาพแล้ว", copy: "คัดลอกรูปภาพ", failed: "สร้างรูปภาพไม่สำเร็จ", file: "phonlap" },
  hi: { image: "इमेज", saved: "इमेज सेव हो गई", copy: "इमेज कॉपी करें", failed: "इमेज नहीं बन पाई", file: "parinam" },
  ar: { image: "صورة", saved: "تم حفظ الصورة", copy: "نسخ الصورة", failed: "تعذّر إنشاء الصورة", file: "natija" },
};

export const imageWords = (lang: string): ImageWords => W[lang] ?? W.en;
