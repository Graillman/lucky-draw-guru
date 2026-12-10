// The names of the wheel's sounds in the settings (CustomizePanel), in the
// site's 22 languages. Keys: the tick profiles of hooks/useWheelSound.ts and
// its WIN_SOUNDS. Short words: each sits on a small button.

export interface SoundWords {
  /** Heading of the row of winner's sounds. */
  winStyle: string;
  /** Click, tick, wood, ping, rattle (the "casino" profile), deep, soft, spring. */
  ticks: Record<"click" | "tick" | "wood" | "ping" | "casino" | "deep" | "soft" | "spring", string>;
  wins: Record<"fanfare" | "chime" | "jingle" | "applause" | "drum", string>;
  /** Heading of the music row, then: none, the Christmas music box, suspense drums. */
  musicStyle: string;
  music: Record<"none" | "jingle" | "suspense", string>;
}

const t = (
  winStyle: string,
  [click, tick, wood, ping, casino, deep, soft, spring]: string[],
  [fanfare, chime, jingle, applause, drum]: string[],
): SoundWords => ({
  winStyle,
  ticks: { click, tick, wood, ping, casino, deep, soft, spring },
  wins: { fanfare, chime, jingle, applause, drum },
  musicStyle: "",
  music: { none: "", jingle: "", suspense: "" },
});

// Music while the wheel turns: [heading, none, Christmas music box, suspense].
const MUSIC: Record<string, [string, string, string, string]> = {
  en: ["Music during the spin", "None", "Christmas music box", "Suspense"],
  fr: ["Musique pendant le lancer", "Aucune", "Boîte à musique de Noël", "Suspense"],
  es: ["Música durante el giro", "Ninguna", "Caja de música navideña", "Suspense"],
  pt: ["Música durante o giro", "Nenhuma", "Caixinha de música de Natal", "Suspense"],
  de: ["Musik beim Drehen", "Keine", "Weihnachtliche Spieluhr", "Spannung"],
  it: ["Musica durante il giro", "Nessuna", "Carillon di Natale", "Suspense"],
  ja: ["回転中の音楽", "なし", "クリスマスのオルゴール", "サスペンス"],
  ko: ["회전 중 음악", "없음", "크리스마스 오르골", "긴장감"],
  zh: ["旋转时的音乐", "无", "圣诞音乐盒", "悬念"],
  ru: ["Музыка во время вращения", "Нет", "Рождественская шкатулка", "Напряжение"],
  pl: ["Muzyka podczas kręcenia", "Brak", "Świąteczna pozytywka", "Napięcie"],
  tr: ["Dönerken müzik", "Yok", "Yılbaşı müzik kutusu", "Gerilim"],
  nl: ["Muziek tijdens het draaien", "Geen", "Kerstspeeldoos", "Spanning"],
  id: ["Musik saat berputar", "Tidak ada", "Kotak musik Natal", "Tegang"],
  vi: ["Nhạc khi quay", "Không", "Hộp nhạc Giáng sinh", "Hồi hộp"],
  ar: ["موسيقى أثناء الدوران", "بلا", "صندوق موسيقى الميلاد", "تشويق"],
  th: ["เพลงระหว่างหมุน", "ไม่มี", "กล่องดนตรีคริสต์มาส", "ลุ้นระทึก"],
  hi: ["घूमते समय संगीत", "कोई नहीं", "क्रिसमस म्यूज़िक बॉक्स", "रोमांच"],
  uk: ["Музика під час обертання", "Немає", "Різдвяна музична скринька", "Напруга"],
  sv: ["Musik medan hjulet snurrar", "Ingen", "Speldosa med julmusik", "Spänning"],
  cs: ["Hudba během točení", "Žádná", "Vánoční hrací skříňka", "Napětí"],
  ro: ["Muzică în timpul rotirii", "Fără", "Cutie muzicală de Crăciun", "Suspans"],
};

export const SOUND_WORDS: Record<string, SoundWords> = {
  en: t("Winner's sound", ["Click", "Tick", "Wood", "Ping", "Rattle", "Deep", "Soft", "Spring"], ["Fanfare", "Chime", "Jingle Bells", "Applause", "Drum roll"]),
  fr: t("Son du gagnant", ["Clic", "Tic-tac", "Bois", "Ping", "Crécelle", "Grave", "Doux", "Ressort"], ["Fanfare", "Carillon", "Jingle Bells", "Applaudissements", "Roulement"]),
  es: t("Sonido del ganador", ["Clic", "Tictac", "Madera", "Ping", "Carraca", "Grave", "Suave", "Muelle"], ["Fanfarria", "Campanillas", "Jingle Bells", "Aplausos", "Redoble"]),
  pt: t("Som do vencedor", ["Clique", "Tique-taque", "Madeira", "Ping", "Matraca", "Grave", "Suave", "Mola"], ["Fanfarra", "Carrilhão", "Jingle Bells", "Aplausos", "Rufar"]),
  de: t("Gewinner-Sound", ["Klick", "Ticken", "Holz", "Ping", "Ratsche", "Tief", "Sanft", "Feder"], ["Fanfare", "Glockenspiel", "Jingle Bells", "Applaus", "Trommelwirbel"]),
  it: t("Suono del vincitore", ["Clic", "Tic-tac", "Legno", "Ping", "Raganella", "Grave", "Morbido", "Molla"], ["Fanfara", "Carillon", "Jingle Bells", "Applausi", "Rullo"]),
  ja: t("当選の音", ["クリック", "チクタク", "木", "ピン", "ガラガラ", "低音", "やさしい", "バネ"], ["ファンファーレ", "チャイム", "ジングルベル", "拍手", "ドラムロール"]),
  ko: t("당첨 소리", ["클릭", "똑딱", "나무", "핑", "딸랑이", "저음", "부드럽게", "스프링"], ["팡파르", "차임", "징글벨", "박수", "드럼롤"]),
  zh: t("中奖音效", ["咔哒", "滴答", "木头", "叮", "嘎啦", "低沉", "轻柔", "弹簧"], ["号角", "钟声", "铃儿响叮当", "掌声", "击鼓"]),
  ru: t("Звук победы", ["Щелчок", "Тиканье", "Дерево", "Звон", "Трещотка", "Низкий", "Мягкий", "Пружина"], ["Фанфары", "Колокольчики", "Jingle Bells", "Аплодисменты", "Барабанная дробь"]),
  pl: t("Dźwięk wygranej", ["Klik", "Tykanie", "Drewno", "Ping", "Grzechotka", "Niski", "Miękki", "Sprężyna"], ["Fanfara", "Dzwonki", "Jingle Bells", "Brawa", "Werbel"]),
  tr: t("Kazanan sesi", ["Tık", "Tik tak", "Tahta", "Çın", "Cırcır", "Derin", "Yumuşak", "Yay"], ["Fanfar", "Çan", "Jingle Bells", "Alkış", "Davul"]),
  nl: t("Winnaarsgeluid", ["Klik", "Tik", "Hout", "Ping", "Ratel", "Diep", "Zacht", "Veer"], ["Fanfare", "Klokkenspel", "Jingle Bells", "Applaus", "Tromgeroffel"]),
  id: t("Suara pemenang", ["Klik", "Tik-tak", "Kayu", "Ting", "Derak", "Rendah", "Lembut", "Pegas"], ["Fanfare", "Lonceng", "Jingle Bells", "Tepuk tangan", "Tabuhan drum"]),
  vi: t("Âm thanh chiến thắng", ["Nhấp", "Tích tắc", "Gỗ", "Ting", "Lạch cạch", "Trầm", "Nhẹ", "Lò xo"], ["Kèn", "Chuông", "Jingle Bells", "Vỗ tay", "Hồi trống"]),
  ar: t("صوت الفائز", ["نقرة", "تكتكة", "خشب", "رنين", "خشخشة", "عميق", "ناعم", "نابض"], ["أبواق", "أجراس", "Jingle Bells", "تصفيق", "قرع طبول"]),
  th: t("เสียงผู้ชนะ", ["คลิก", "ติ๊กต็อก", "ไม้", "กริ๊ง", "กรอกแกรก", "ทุ้ม", "นุ่ม", "สปริง"], ["แตร", "ระฆัง", "Jingle Bells", "ปรบมือ", "รัวกลอง"]),
  hi: t("विजेता की आवाज़", ["क्लिक", "टिक-टिक", "लकड़ी", "टन", "खड़खड़", "गहरी", "मधुर", "स्प्रिंग"], ["तुरही", "घंटी", "जिंगल बेल्स", "तालियाँ", "ढोल"]),
  uk: t("Звук перемоги", ["Клацання", "Цокання", "Дерево", "Дзвін", "Тріскачка", "Низький", "М’який", "Пружина"], ["Фанфари", "Дзвіночки", "Jingle Bells", "Оплески", "Барабанний дріб"]),
  sv: t("Vinnarljud", ["Klick", "Tick", "Trä", "Pling", "Skallra", "Djup", "Mjuk", "Fjäder"], ["Fanfar", "Klockspel", "Jingle Bells", "Applåder", "Trumvirvel"]),
  cs: t("Zvuk výhry", ["Cvaknutí", "Tikání", "Dřevo", "Cink", "Řehtačka", "Hluboký", "Jemný", "Pružina"], ["Fanfára", "Zvonkohra", "Jingle Bells", "Potlesk", "Vířivý buben"]),
  ro: t("Sunetul câștigătorului", ["Clic", "Tic-tac", "Lemn", "Ping", "Hârâitoare", "Grav", "Blând", "Arc"], ["Fanfară", "Clopoței", "Jingle Bells", "Aplauze", "Rafală de tobe"]),
};

export const soundWords = (lang: string): SoundWords => {
  const base = SOUND_WORDS[lang] ?? SOUND_WORDS.en;
  const [musicStyle, none, jingle, suspense] = MUSIC[lang] ?? MUSIC.en;
  return { ...base, musicStyle, music: { none, jingle, suspense } };
};
