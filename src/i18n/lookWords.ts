// The names of the wheel's looks in the settings (CustomizePanel), in the
// site's 22 languages: rim (border), shape and hub colour. Short words: each
// sits under a small swatch.

type Borders = "default" | "white" | "gold" | "rainbow" | "none";
type Shapes = "circle" | "star6" | "star8" | "heart" | "hexagon";
type Hubs = "default" | "gold" | "fire" | "ice" | "cosmic" | "rose" | "neon" | "forest" | "purple" | "crimson" | "teal" | "amber" | "orange";

export interface LookWords {
  borders: Record<Borders, string>;
  shapes: Record<Shapes, string>;
  hubs: Record<Hubs, string>;
}

const BORDERS: Borders[] = ["default", "white", "gold", "rainbow", "none"];
const SHAPES: Shapes[] = ["circle", "star6", "star8", "heart", "hexagon"];
const HUBS: Hubs[] = ["default", "gold", "fire", "ice", "cosmic", "rose", "neon", "forest", "purple", "crimson", "teal", "amber", "orange"];

const zip = <K extends string>(keys: K[], words: string[]): Record<K, string> =>
  Object.fromEntries(keys.map((k, i) => [k, words[i] ?? k])) as Record<K, string>;
const w = (b: string[], s: string[], h: string[]): LookWords => ({ borders: zip(BORDERS, b), shapes: zip(SHAPES, s), hubs: zip(HUBS, h) });

export const LOOK_WORDS: Record<string, LookWords> = {
  en: w(["Default", "White", "Gold", "Rainbow", "None"], ["Circle", "Star 6", "Star 8", "Heart", "Hexagon"],
    ["Default", "Gold", "Fire", "Ice", "Cosmos", "Rose", "Neon", "Forest", "Purple", "Crimson", "Teal", "Amber", "Orange"]),
  fr: w(["Par défaut", "Blanc", "Or", "Arc-en-ciel", "Aucun"], ["Cercle", "Étoile 6", "Étoile 8", "Cœur", "Hexagone"],
    ["Par défaut", "Or", "Feu", "Glace", "Cosmos", "Rose", "Néon", "Forêt", "Violet", "Cramoisi", "Turquoise", "Ambre", "Orange"]),
  es: w(["Predeterminado", "Blanco", "Oro", "Arcoíris", "Ninguno"], ["Círculo", "Estrella 6", "Estrella 8", "Corazón", "Hexágono"],
    ["Predeterminado", "Oro", "Fuego", "Hielo", "Cosmos", "Rosa", "Neón", "Bosque", "Morado", "Carmesí", "Turquesa", "Ámbar", "Naranja"]),
  pt: w(["Padrão", "Branco", "Ouro", "Arco-íris", "Nenhum"], ["Círculo", "Estrela 6", "Estrela 8", "Coração", "Hexágono"],
    ["Padrão", "Ouro", "Fogo", "Gelo", "Cosmos", "Rosa", "Neon", "Floresta", "Roxo", "Carmesim", "Turquesa", "Âmbar", "Laranja"]),
  de: w(["Standard", "Weiß", "Gold", "Regenbogen", "Keiner"], ["Kreis", "Stern 6", "Stern 8", "Herz", "Sechseck"],
    ["Standard", "Gold", "Feuer", "Eis", "Kosmos", "Rosa", "Neon", "Wald", "Lila", "Karmesin", "Türkis", "Bernstein", "Orange"]),
  it: w(["Predefinito", "Bianco", "Oro", "Arcobaleno", "Nessuno"], ["Cerchio", "Stella 6", "Stella 8", "Cuore", "Esagono"],
    ["Predefinito", "Oro", "Fuoco", "Ghiaccio", "Cosmo", "Rosa", "Neon", "Foresta", "Viola", "Cremisi", "Turchese", "Ambra", "Arancione"]),
  ja: w(["標準", "白", "金", "虹", "なし"], ["円", "六芒星", "八芒星", "ハート", "六角形"],
    ["標準", "金", "炎", "氷", "宇宙", "ローズ", "ネオン", "森", "紫", "深紅", "ティール", "琥珀", "オレンジ"]),
  ko: w(["기본", "흰색", "금색", "무지개", "없음"], ["원", "6각 별", "8각 별", "하트", "육각형"],
    ["기본", "금색", "불꽃", "얼음", "우주", "로즈", "네온", "숲", "보라", "진홍", "청록", "호박색", "주황"]),
  zh: w(["默认", "白色", "金色", "彩虹", "无"], ["圆形", "六角星", "八角星", "心形", "六边形"],
    ["默认", "金色", "火焰", "冰", "宇宙", "玫瑰", "霓虹", "森林", "紫色", "深红", "青色", "琥珀", "橙色"]),
  ru: w(["Обычная", "Белая", "Золотая", "Радуга", "Нет"], ["Круг", "Звезда 6", "Звезда 8", "Сердце", "Шестиугольник"],
    ["Обычный", "Золото", "Огонь", "Лёд", "Космос", "Роза", "Неон", "Лес", "Фиолетовый", "Малиновый", "Бирюзовый", "Янтарь", "Оранжевый"]),
  pl: w(["Domyślna", "Biała", "Złota", "Tęcza", "Brak"], ["Koło", "Gwiazda 6", "Gwiazda 8", "Serce", "Sześciokąt"],
    ["Domyślny", "Złoto", "Ogień", "Lód", "Kosmos", "Róża", "Neon", "Las", "Fiolet", "Karmazyn", "Morski", "Bursztyn", "Pomarańcz"]),
  tr: w(["Varsayılan", "Beyaz", "Altın", "Gökkuşağı", "Yok"], ["Daire", "Yıldız 6", "Yıldız 8", "Kalp", "Altıgen"],
    ["Varsayılan", "Altın", "Ateş", "Buz", "Kozmos", "Gül", "Neon", "Orman", "Mor", "Kızıl", "Turkuaz", "Kehribar", "Turuncu"]),
  nl: w(["Standaard", "Wit", "Goud", "Regenboog", "Geen"], ["Cirkel", "Ster 6", "Ster 8", "Hart", "Zeshoek"],
    ["Standaard", "Goud", "Vuur", "IJs", "Kosmos", "Roze", "Neon", "Bos", "Paars", "Karmozijn", "Blauwgroen", "Amber", "Oranje"]),
  id: w(["Bawaan", "Putih", "Emas", "Pelangi", "Tanpa"], ["Lingkaran", "Bintang 6", "Bintang 8", "Hati", "Segi enam"],
    ["Bawaan", "Emas", "Api", "Es", "Kosmos", "Mawar", "Neon", "Hutan", "Ungu", "Merah tua", "Toska", "Amber", "Oranye"]),
  vi: w(["Mặc định", "Trắng", "Vàng kim", "Cầu vồng", "Không"], ["Tròn", "Sao 6 cánh", "Sao 8 cánh", "Trái tim", "Lục giác"],
    ["Mặc định", "Vàng kim", "Lửa", "Băng", "Vũ trụ", "Hồng", "Neon", "Rừng", "Tím", "Đỏ thẫm", "Xanh lục lam", "Hổ phách", "Cam"]),
  ar: w(["افتراضي", "أبيض", "ذهبي", "قوس قزح", "بلا"], ["دائرة", "نجمة سداسية", "نجمة ثمانية", "قلب", "سداسي"],
    ["افتراضي", "ذهبي", "نار", "جليد", "كون", "وردي", "نيون", "غابة", "بنفسجي", "قرمزي", "أزرق مخضر", "كهرماني", "برتقالي"]),
  th: w(["ค่าเริ่มต้น", "ขาว", "ทอง", "สายรุ้ง", "ไม่มี"], ["วงกลม", "ดาว 6 แฉก", "ดาว 8 แฉก", "หัวใจ", "หกเหลี่ยม"],
    ["ค่าเริ่มต้น", "ทอง", "ไฟ", "น้ำแข็ง", "จักรวาล", "กุหลาบ", "นีออน", "ป่า", "ม่วง", "แดงเข้ม", "เขียวอมฟ้า", "อำพัน", "ส้ม"]),
  hi: w(["डिफ़ॉल्ट", "सफ़ेद", "सुनहरा", "इंद्रधनुष", "कोई नहीं"], ["वृत्त", "6 कोण तारा", "8 कोण तारा", "दिल", "षट्भुज"],
    ["डिफ़ॉल्ट", "सुनहरा", "आग", "बर्फ़", "ब्रह्मांड", "गुलाबी", "नियॉन", "जंगल", "बैंगनी", "गहरा लाल", "हरा-नीला", "अंबर", "नारंगी"]),
  uk: w(["Звичайна", "Біла", "Золота", "Веселка", "Немає"], ["Коло", "Зірка 6", "Зірка 8", "Серце", "Шестикутник"],
    ["Звичайний", "Золото", "Вогонь", "Лід", "Космос", "Троянда", "Неон", "Ліс", "Фіолетовий", "Малиновий", "Бірюзовий", "Бурштин", "Помаранчевий"]),
  sv: w(["Standard", "Vit", "Guld", "Regnbåge", "Ingen"], ["Cirkel", "Stjärna 6", "Stjärna 8", "Hjärta", "Hexagon"],
    ["Standard", "Guld", "Eld", "Is", "Kosmos", "Ros", "Neon", "Skog", "Lila", "Karmosin", "Blågrön", "Bärnsten", "Orange"]),
  cs: w(["Výchozí", "Bílý", "Zlatý", "Duha", "Žádný"], ["Kruh", "Hvězda 6", "Hvězda 8", "Srdce", "Šestiúhelník"],
    ["Výchozí", "Zlatý", "Oheň", "Led", "Vesmír", "Růže", "Neon", "Les", "Fialový", "Karmínový", "Modrozelený", "Jantar", "Oranžový"]),
  ro: w(["Implicit", "Alb", "Auriu", "Curcubeu", "Fără"], ["Cerc", "Stea 6", "Stea 8", "Inimă", "Hexagon"],
    ["Implicit", "Auriu", "Foc", "Gheață", "Cosmos", "Trandafir", "Neon", "Pădure", "Mov", "Carmin", "Turcoaz", "Chihlimbar", "Portocaliu"]),
};

export const lookWords = (lang: string): LookWords => LOOK_WORDS[lang] ?? LOOK_WORDS.en;

// The titles of two groups of the settings: the wheel's shape, its centre. (They were
// written in French in every language until December 2026.)
const LOOK_TITLES: Record<string, [string, string]> = {
  en: ["Wheel shape", "Wheel center"],
  fr: ["Forme de la roue", "Centre de la roue"],
  es: ["Forma de la ruleta", "Centro de la ruleta"],
  pt: ["Formato da roleta", "Centro da roleta"],
  de: ["Form des Rads", "Mitte des Rads"],
  it: ["Forma della ruota", "Centro della ruota"],
  ja: ["ルーレットの形", "ルーレットの中心"],
  ko: ["돌림판 모양", "돌림판 가운데"],
  zh: ["转盘形状", "转盘中心"],
  ru: ["Форма колеса", "Центр колеса"],
  uk: ["Форма колеса", "Центр колеса"],
  pl: ["Kształt koła", "Środek koła"],
  cs: ["Tvar kola", "Střed kola"],
  ro: ["Forma roții", "Centrul roții"],
  tr: ["Çark şekli", "Çark merkezi"],
  nl: ["Vorm van het rad", "Midden van het rad"],
  sv: ["Hjulets form", "Hjulets mitt"],
  id: ["Bentuk roda", "Tengah roda"],
  vi: ["Hình dạng vòng quay", "Tâm vòng quay"],
  th: ["รูปทรงวงล้อ", "ตรงกลางวงล้อ"],
  hi: ["पहिये का आकार", "पहिये का केंद्र"],
  ar: ["شكل العجلة", "مركز العجلة"],
};
export const lookTitles = (lang: string): { shape: string; hub: string } => {
  const [shape, hub] = LOOK_TITLES[lang] ?? LOOK_TITLES.en;
  return { shape, hub };
};
