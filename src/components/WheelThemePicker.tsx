export const WHEEL_THEMES: Record<string, { label: string; preview: string; colors: string[] }> = {
  // The site's own wheel: eight enamel paints, dark and light, warm and cool
  // in turn (same list as SpinningWheel's DEFAULT_COLORS).
  signature: {
    label: "Signature",
    preview: "#e0452f",
    colors: ["#e0452f", "#f4b72f", "#2d5cc8", "#f28c9b", "#178f66", "#f08a2a", "#5b47a8", "#7cc4d6"],
  },
  // December: holly red and pine, brass and cream, a frosted blue.
  christmas: {
    label: "Christmas",
    preview: "#c8323f",
    colors: ["#c8323f", "#1f6b45", "#e3bb5c", "#f3ead8", "#8c1d2b", "#2f8f5b", "#d9a441", "#cfe3ee"],
  },
  classic: {
    label: "Classic",
    preview: "#e53e3e",
    colors: [
      "hsl(348,83%,47%)", "hsl(45,100%,51%)", "hsl(210,80%,45%)", "hsl(145,63%,42%)",
      "hsl(25,95%,53%)", "hsl(280,68%,50%)", "hsl(190,90%,45%)", "hsl(340,75%,55%)",
      "hsl(160,60%,40%)", "hsl(35,100%,50%)", "hsl(220,70%,55%)", "hsl(0,75%,55%)",
    ],
  },
  candy: {
    label: "Candy",
    preview: "#f687b3",
    colors: [
      "hsl(330,100%,62%)", "hsl(300,100%,68%)", "hsl(270,100%,68%)", "hsl(315,100%,58%)",
      "hsl(345,100%,68%)", "hsl(285,100%,63%)", "hsl(255,100%,68%)", "hsl(0,100%,68%)",
      "hsl(320,90%,60%)", "hsl(280,85%,65%)",
    ],
  },
  ocean: {
    label: "Ocean",
    preview: "#3182ce",
    colors: [
      "hsl(200,100%,42%)", "hsl(180,100%,37%)", "hsl(220,80%,52%)", "hsl(160,80%,37%)",
      "hsl(240,70%,57%)", "hsl(195,90%,47%)", "hsl(170,85%,32%)", "hsl(210,90%,42%)",
      "hsl(190,95%,38%)", "hsl(230,75%,55%)",
    ],
  },
  fire: {
    label: "Fire",
    preview: "#dd6b20",
    colors: [
      "hsl(0,100%,48%)", "hsl(20,100%,48%)", "hsl(40,100%,48%)", "hsl(10,100%,43%)",
      "hsl(30,100%,53%)", "hsl(50,100%,48%)", "hsl(5,90%,52%)", "hsl(25,95%,43%)",
      "hsl(15,100%,45%)", "hsl(35,95%,50%)",
    ],
  },
  forest: {
    label: "Forest",
    preview: "#38a169",
    colors: [
      "hsl(120,50%,32%)", "hsl(80,60%,28%)", "hsl(140,55%,38%)", "hsl(100,45%,32%)",
      "hsl(60,50%,38%)", "hsl(30,60%,32%)", "hsl(160,45%,28%)", "hsl(40,55%,32%)",
      "hsl(110,55%,35%)", "hsl(70,50%,30%)",
    ],
  },
  sunset: {
    label: "Sunset",
    preview: "#805ad5",
    colors: [
      "hsl(280,80%,52%)", "hsl(320,85%,58%)", "hsl(350,90%,52%)", "hsl(30,100%,52%)",
      "hsl(260,75%,58%)", "hsl(310,80%,52%)", "hsl(15,90%,52%)", "hsl(300,75%,48%)",
      "hsl(340,85%,55%)", "hsl(20,95%,50%)",
    ],
  },
  neon: {
    label: "Neon",
    preview: "#00ff88",
    colors: [
      "hsl(150,100%,50%)", "hsl(180,100%,50%)", "hsl(120,100%,50%)", "hsl(60,100%,50%)",
      "hsl(300,100%,50%)", "hsl(240,100%,60%)", "hsl(30,100%,55%)", "hsl(330,100%,55%)",
      "hsl(90,100%,50%)", "hsl(210,100%,60%)",
    ],
  },
  gold: {
    label: "Gold",
    preview: "#c8960c",
    colors: [
      "hsl(43,100%,42%)", "hsl(30,60%,18%)", "hsl(46,100%,48%)", "hsl(28,55%,15%)",
      "hsl(44,100%,44%)", "hsl(32,58%,20%)", "hsl(48,100%,46%)", "hsl(26,52%,17%)",
      "hsl(42,100%,40%)", "hsl(34,60%,18%)",
    ],
  },
  pastel: {
    label: "Pastel",
    preview: "#fbb6ce",
    colors: [
      "hsl(350,100%,83%)", "hsl(280,80%,82%)", "hsl(200,90%,80%)", "hsl(140,70%,78%)",
      "hsl(40,100%,80%)", "hsl(320,80%,82%)", "hsl(170,70%,75%)", "hsl(60,90%,80%)",
      "hsl(260,70%,82%)", "hsl(20,100%,80%)",
    ],
  },
  galaxy: {
    label: "Galaxy",
    preview: "#6B46C1",
    colors: [
      "hsl(250,80%,25%)", "hsl(270,90%,30%)", "hsl(220,80%,28%)", "hsl(300,70%,32%)",
      "hsl(240,85%,35%)", "hsl(280,75%,28%)", "hsl(260,80%,30%)", "hsl(230,90%,32%)",
      "hsl(290,70%,30%)", "hsl(210,80%,30%)",
    ],
  },
  mono: {
    label: "B&W",
    preview: "#718096",
    colors: [
      "hsl(0,0%,20%)", "hsl(0,0%,65%)", "hsl(0,0%,30%)", "hsl(0,0%,75%)",
      "hsl(0,0%,40%)", "hsl(0,0%,85%)", "hsl(0,0%,50%)", "hsl(0,0%,55%)",
      "hsl(0,0%,35%)", "hsl(0,0%,70%)",
    ],
  },
  halloween: {
    label: "Halloween",
    preview: "#ff6a00",
    colors: [
      "hsl(24,100%,43%)", "hsl(0,0%,10%)", "hsl(28,100%,50%)", "hsl(270,60%,28%)",
      "hsl(22,100%,38%)", "hsl(0,0%,15%)", "hsl(30,100%,45%)", "hsl(260,65%,22%)",
      "hsl(20,100%,40%)", "hsl(275,55%,30%)",
    ],
  },
  cosmic: {
    label: "Cosmic",
    preview: "#7b2ff7",
    colors: [
      "hsl(260,90%,35%)", "hsl(290,100%,45%)", "hsl(220,100%,40%)", "hsl(180,100%,35%)",
      "hsl(310,90%,38%)", "hsl(240,100%,42%)", "hsl(200,100%,38%)", "hsl(280,95%,40%)",
      "hsl(330,90%,42%)", "hsl(250,100%,45%)",
    ],
  },
  tropical: {
    label: "Tropical",
    preview: "#00c897",
    colors: [
      "hsl(165,100%,38%)", "hsl(45,100%,55%)", "hsl(190,100%,42%)", "hsl(330,90%,52%)",
      "hsl(140,80%,40%)", "hsl(30,100%,55%)", "hsl(200,95%,45%)", "hsl(310,80%,50%)",
      "hsl(160,90%,38%)", "hsl(50,100%,50%)",
    ],
  },
  rose: {
    label: "Rose Gold",
    preview: "#e8a0a0",
    colors: [
      "hsl(350,60%,72%)", "hsl(15,65%,70%)", "hsl(330,55%,68%)", "hsl(5,60%,74%)",
      "hsl(340,58%,70%)", "hsl(20,62%,72%)", "hsl(345,55%,66%)", "hsl(10,58%,68%)",
      "hsl(355,62%,72%)", "hsl(25,60%,70%)",
    ],
  },
};

// Theme names in the other languages, by theme id (English: the `label` above).
const THEME_NAMES: Record<string, Record<string, string>> = {
  fr: { signature: "Signature", classic: "Classique", candy: "Bonbon", ocean: "Océan", fire: "Feu", forest: "Forêt", sunset: "Coucher de soleil", neon: "Néon", gold: "Or", pastel: "Pastel", galaxy: "Galaxie", mono: "Noir et blanc", halloween: "Halloween", christmas: "Noël", cosmic: "Cosmique", tropical: "Tropical", rose: "Or rose" },
  es: { signature: "Original", classic: "Clásico", candy: "Caramelo", ocean: "Océano", fire: "Fuego", forest: "Bosque", sunset: "Atardecer", neon: "Neón", gold: "Oro", pastel: "Pastel", galaxy: "Galaxia", mono: "Blanco y negro", halloween: "Halloween", christmas: "Navidad", cosmic: "Cósmico", tropical: "Tropical", rose: "Oro rosa" },
  de: { signature: "Original", classic: "Klassisch", candy: "Bonbon", ocean: "Ozean", fire: "Feuer", forest: "Wald", sunset: "Sonnenuntergang", neon: "Neon", gold: "Gold", pastel: "Pastell", galaxy: "Galaxie", mono: "Schwarz-Weiß", halloween: "Halloween", christmas: "Weihnachten", cosmic: "Kosmisch", tropical: "Tropisch", rose: "Roségold" },
  pt: { signature: "Original", classic: "Clássico", candy: "Doce", ocean: "Oceano", fire: "Fogo", forest: "Floresta", sunset: "Pôr do sol", neon: "Neon", gold: "Ouro", pastel: "Pastel", galaxy: "Galáxia", mono: "Preto e branco", halloween: "Halloween", christmas: "Natal", cosmic: "Cósmico", tropical: "Tropical", rose: "Ouro rosé" },
  it: { signature: "Originale", classic: "Classico", candy: "Caramella", ocean: "Oceano", fire: "Fuoco", forest: "Foresta", sunset: "Tramonto", neon: "Neon", gold: "Oro", pastel: "Pastello", galaxy: "Galassia", mono: "Bianco e nero", halloween: "Halloween", christmas: "Natale", cosmic: "Cosmico", tropical: "Tropicale", rose: "Oro rosa" },
  ja: { signature: "シグネチャー", christmas: "クリスマス", classic: "クラシック", candy: "キャンディ", ocean: "オーシャン", fire: "ファイア", forest: "フォレスト", sunset: "サンセット", neon: "ネオン", gold: "ゴールド", pastel: "パステル", galaxy: "ギャラクシー", mono: "モノクロ", halloween: "ハロウィン", cosmic: "コズミック", tropical: "トロピカル", rose: "ローズゴールド" },
  ko: { signature: "시그니처", christmas: "크리스마스", classic: "클래식", candy: "캔디", ocean: "오션", fire: "파이어", forest: "포레스트", sunset: "선셋", neon: "네온", gold: "골드", pastel: "파스텔", galaxy: "갤럭시", mono: "흑백", halloween: "핼러윈", cosmic: "코스믹", tropical: "트로피컬", rose: "로즈골드" },
  zh: { signature: "招牌", christmas: "圣诞", classic: "经典", candy: "糖果", ocean: "海洋", fire: "火焰", forest: "森林", sunset: "日落", neon: "霓虹", gold: "金色", pastel: "粉彩", galaxy: "银河", mono: "黑白", halloween: "万圣节", cosmic: "宇宙", tropical: "热带", rose: "玫瑰金" },
  ru: { signature: "Фирменная", christmas: "Рождество", classic: "Классика", candy: "Конфеты", ocean: "Океан", fire: "Огонь", forest: "Лес", sunset: "Закат", neon: "Неон", gold: "Золото", pastel: "Пастель", galaxy: "Галактика", mono: "Чёрно-белая", halloween: "Хэллоуин", cosmic: "Космос", tropical: "Тропики", rose: "Розовое золото" },
  pl: { signature: "Firmowy", christmas: "Święta", classic: "Klasyczny", candy: "Cukierki", ocean: "Ocean", fire: "Ogień", forest: "Las", sunset: "Zachód słońca", neon: "Neon", gold: "Złoto", pastel: "Pastele", galaxy: "Galaktyka", mono: "Czarno-biały", halloween: "Halloween", cosmic: "Kosmos", tropical: "Tropiki", rose: "Różowe złoto" },
  tr: { signature: "İmza", christmas: "Noel", classic: "Klasik", candy: "Şeker", ocean: "Okyanus", fire: "Ateş", forest: "Orman", sunset: "Gün batımı", neon: "Neon", gold: "Altın", pastel: "Pastel", galaxy: "Galaksi", mono: "Siyah beyaz", halloween: "Cadılar Bayramı", cosmic: "Kozmik", tropical: "Tropikal", rose: "Roz altın" },
  nl: { signature: "Signature", christmas: "Kerst", classic: "Klassiek", candy: "Snoep", ocean: "Oceaan", fire: "Vuur", forest: "Bos", sunset: "Zonsondergang", neon: "Neon", gold: "Goud", pastel: "Pastel", galaxy: "Melkweg", mono: "Zwart-wit", halloween: "Halloween", cosmic: "Kosmisch", tropical: "Tropisch", rose: "Roségoud" },
  id: { signature: "Khas", christmas: "Natal", classic: "Klasik", candy: "Permen", ocean: "Samudra", fire: "Api", forest: "Hutan", sunset: "Senja", neon: "Neon", gold: "Emas", pastel: "Pastel", galaxy: "Galaksi", mono: "Hitam putih", halloween: "Halloween", cosmic: "Kosmik", tropical: "Tropis", rose: "Emas mawar" },
  vi: { signature: "Đặc trưng", christmas: "Giáng sinh", classic: "Cổ điển", candy: "Kẹo", ocean: "Đại dương", fire: "Lửa", forest: "Rừng", sunset: "Hoàng hôn", neon: "Neon", gold: "Vàng", pastel: "Pastel", galaxy: "Thiên hà", mono: "Đen trắng", halloween: "Halloween", cosmic: "Vũ trụ", tropical: "Nhiệt đới", rose: "Vàng hồng" },
  ar: { signature: "المميز", christmas: "عيد الميلاد", classic: "كلاسيكي", candy: "حلوى", ocean: "محيط", fire: "نار", forest: "غابة", sunset: "غروب", neon: "نيون", gold: "ذهبي", pastel: "باستيل", galaxy: "مجرة", mono: "أبيض وأسود", halloween: "هالوين", cosmic: "كوني", tropical: "استوائي", rose: "ذهبي وردي" },
  th: { signature: "ซิกเนเจอร์", christmas: "คริสต์มาส", classic: "คลาสสิก", candy: "ลูกกวาด", ocean: "มหาสมุทร", fire: "ไฟ", forest: "ป่า", sunset: "พระอาทิตย์ตก", neon: "นีออน", gold: "ทอง", pastel: "พาสเทล", galaxy: "กาแล็กซี", mono: "ขาวดำ", halloween: "ฮาโลวีน", cosmic: "คอสมิก", tropical: "ทรอปิคอล", rose: "โรสโกลด์" },
  hi: { signature: "सिग्नेचर", christmas: "क्रिसमस", classic: "क्लासिक", candy: "कैंडी", ocean: "समुद्र", fire: "आग", forest: "जंगल", sunset: "सूर्यास्त", neon: "नियॉन", gold: "सुनहरा", pastel: "पेस्टल", galaxy: "आकाशगंगा", mono: "श्वेत-श्याम", halloween: "हैलोवीन", cosmic: "कॉस्मिक", tropical: "ट्रॉपिकल", rose: "रोज़ गोल्ड" },
  uk: { signature: "Фірмова", christmas: "Різдво", classic: "Класика", candy: "Цукерки", ocean: "Океан", fire: "Вогонь", forest: "Ліс", sunset: "Захід сонця", neon: "Неон", gold: "Золото", pastel: "Пастель", galaxy: "Галактика", mono: "Чорно-біла", halloween: "Гелловін", cosmic: "Космос", tropical: "Тропіки", rose: "Рожеве золото" },
  sv: { signature: "Signatur", christmas: "Jul", classic: "Klassisk", candy: "Godis", ocean: "Hav", fire: "Eld", forest: "Skog", sunset: "Solnedgång", neon: "Neon", gold: "Guld", pastel: "Pastell", galaxy: "Galax", mono: "Svartvit", halloween: "Halloween", cosmic: "Kosmisk", tropical: "Tropisk", rose: "Roséguld" },
  cs: { signature: "Typický", christmas: "Vánoce", classic: "Klasický", candy: "Bonbon", ocean: "Oceán", fire: "Oheň", forest: "Les", sunset: "Západ slunce", neon: "Neon", gold: "Zlato", pastel: "Pastel", galaxy: "Galaxie", mono: "Černobílý", halloween: "Halloween", cosmic: "Kosmický", tropical: "Tropický", rose: "Růžové zlato" },
  ro: { signature: "Semnătură", christmas: "Crăciun", classic: "Clasic", candy: "Bomboane", ocean: "Ocean", fire: "Foc", forest: "Pădure", sunset: "Apus", neon: "Neon", gold: "Auriu", pastel: "Pastel", galaxy: "Galaxie", mono: "Alb-negru", halloween: "Halloween", cosmic: "Cosmic", tropical: "Tropical", rose: "Aur roz" },
};

/** Name of a theme in a language, for the theme pickers (CustomizePanel, SimpleWheelIsland). */
export const themeLabel = (key: string, lang?: string): string =>
  (lang && THEME_NAMES[lang]?.[key]) || WHEEL_THEMES[key]?.label || key;

const PICKER_LABEL: Record<string, string> = {
  en: "Wheel theme:",
  fr: "Thème de la roue :",
  es: "Tema de la ruleta:",
  de: "Rad-Design:",
  pt: "Tema da roleta:",
  it: "Tema della ruota:",
};

interface WheelThemePickerProps {
  selected: string;
  onChange: (theme: string) => void;
  /** Language of the page (en, fr…). */
  lang?: string;
}

export function WheelThemePicker({ selected, onChange, lang = "en" }: WheelThemePickerProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-muted-foreground font-medium">{PICKER_LABEL[lang] ?? PICKER_LABEL.en}</span>
      <div className="flex gap-2">
        {Object.entries(WHEEL_THEMES).map(([key, theme]) => (
          <button
            key={key}
            type="button"
            title={themeLabel(key, lang)}
            aria-label={themeLabel(key, lang)}
            aria-pressed={selected === key}
            onClick={() => onChange(key)}
            className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
              selected === key ? "border-foreground scale-110 shadow-md" : "border-transparent"
            }`}
            style={{ background: theme.preview }}
          />
        ))}
      </div>
    </div>
  );
}
