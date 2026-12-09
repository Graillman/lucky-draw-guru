// Words of the Wheel / Roulette choice and of the number of winners, in every
// language of the site. Used by the home page (HomepageIsland), the tool pages
// (SEOPageIsland) and the winners stepper (WinnersCountInput).

export interface WheelModeWords {
  /** Name of the choice. */
  label: string;
  wheel: string;
  roulette: string;
  /** Launch button and "again" button while the roulette is chosen. */
  launch: string;
  again: string;
  /** Tooltip of the roulette choice. */
  hint: string;
  /** Row of the winners stepper, and its two buttons for screen readers. */
  winners: string;
  fewer: string;
  more: string;
  /** The launch button when several wheels are on the stage. */
  spinAll: string;
}

const WORDS: Record<string, WheelModeWords> = {
  en: { label: "Animation", wheel: "Wheel", roulette: "Roulette", launch: "Spin the Roulette", again: "Spin again", hint: "One ball per winner", winners: "Number of winners", fewer: "Fewer winners", more: "More winners", spinAll: "Spin all wheels" },
  fr: { label: "Animation", wheel: "Roue", roulette: "Roulette", launch: "Lancer la roulette", again: "Relancer la roulette", hint: "Une boule par gagnant", winners: "Nombre de gagnants", fewer: "Moins de gagnants", more: "Plus de gagnants", spinAll: "Lancer toutes les roues" },
  es: { label: "Animación", wheel: "Rueda", roulette: "Ruleta", launch: "Girar la ruleta", again: "Girar de nuevo", hint: "Una bola por ganador", winners: "Número de ganadores", fewer: "Menos ganadores", more: "Más ganadores", spinAll: "Girar todas las ruedas" },
  pt: { label: "Animação", wheel: "Roda", roulette: "Roleta", launch: "Girar a roleta", again: "Girar novamente", hint: "Uma bola por vencedor", winners: "Número de vencedores", fewer: "Menos vencedores", more: "Mais vencedores", spinAll: "Girar todas as roletas" },
  de: { label: "Animation", wheel: "Rad", roulette: "Roulette", launch: "Roulette drehen", again: "Erneut drehen", hint: "Eine Kugel pro Gewinner", winners: "Anzahl der Gewinner", fewer: "Weniger Gewinner", more: "Mehr Gewinner", spinAll: "Alle Räder drehen" },
  it: { label: "Animazione", wheel: "Ruota", roulette: "Roulette", launch: "Gira la roulette", again: "Gira di nuovo", hint: "Una pallina per vincitore", winners: "Numero di vincitori", fewer: "Meno vincitori", more: "Più vincitori", spinAll: "Gira tutte le ruote" },
  ja: { label: "演出", wheel: "ルーレット", roulette: "ボール", launch: "ボールを投げる", again: "もう一度投げる", hint: "当選者1人につきボール1個", winners: "当選者の数", fewer: "当選者を減らす", more: "当選者を増やす", spinAll: "すべて回す" },
  ko: { label: "애니메이션", wheel: "돌림판", roulette: "공 룰렛", launch: "룰렛 돌리기", again: "다시 돌리기", hint: "당첨자 한 명당 공 하나", winners: "당첨자 수", fewer: "당첨자 줄이기", more: "당첨자 늘리기", spinAll: "모두 돌리기" },
  zh: { label: "动画", wheel: "转盘", roulette: "小球轮盘", launch: "转动轮盘", again: "再转一次", hint: "每位中奖者一颗球", winners: "中奖人数", fewer: "减少中奖人数", more: "增加中奖人数", spinAll: "全部转动" },
  ru: { label: "Анимация", wheel: "Колесо", roulette: "Рулетка", launch: "Запустить рулетку", again: "Ещё раз", hint: "Один шарик на каждого победителя", winners: "Число победителей", fewer: "Меньше победителей", more: "Больше победителей", spinAll: "Крутить все колёса" },
  pl: { label: "Animacja", wheel: "Koło", roulette: "Ruletka", launch: "Zakręć ruletką", again: "Zakręć ponownie", hint: "Jedna kulka na każdego zwycięzcę", winners: "Liczba zwycięzców", fewer: "Mniej zwycięzców", more: "Więcej zwycięzców", spinAll: "Zakręć wszystkimi" },
  tr: { label: "Animasyon", wheel: "Çark", roulette: "Rulet", launch: "Ruleti çevir", again: "Tekrar çevir", hint: "Her kazanan için bir top", winners: "Kazanan sayısı", fewer: "Daha az kazanan", more: "Daha fazla kazanan", spinAll: "Tüm çarkları çevir" },
  nl: { label: "Animatie", wheel: "Rad", roulette: "Roulette", launch: "Draai de roulette", again: "Opnieuw draaien", hint: "Eén balletje per winnaar", winners: "Aantal winnaars", fewer: "Minder winnaars", more: "Meer winnaars", spinAll: "Alle raderen draaien" },
  id: { label: "Animasi", wheel: "Roda", roulette: "Rolet", launch: "Putar rolet", again: "Putar lagi", hint: "Satu bola untuk setiap pemenang", winners: "Jumlah pemenang", fewer: "Kurangi pemenang", more: "Tambah pemenang", spinAll: "Putar semua roda" },
  vi: { label: "Hiệu ứng", wheel: "Vòng quay", roulette: "Roulette", launch: "Quay roulette", again: "Quay lại", hint: "Mỗi người thắng một viên bi", winners: "Số người thắng", fewer: "Bớt người thắng", more: "Thêm người thắng", spinAll: "Quay tất cả" },
  ar: { label: "الحركة", wheel: "العجلة", roulette: "الروليت", launch: "أدر الروليت", again: "أدر مرة أخرى", hint: "كرة لكل فائز", winners: "عدد الفائزين", fewer: "فائزون أقل", more: "فائزون أكثر", spinAll: "أدر كل العجلات" },
  th: { label: "แอนิเมชัน", wheel: "วงล้อ", roulette: "รูเล็ต", launch: "หมุนรูเล็ต", again: "หมุนอีกครั้ง", hint: "ลูกบอลหนึ่งลูกต่อผู้ชนะหนึ่งคน", winners: "จำนวนผู้ชนะ", fewer: "ลดจำนวนผู้ชนะ", more: "เพิ่มจำนวนผู้ชนะ", spinAll: "หมุนทุกวงล้อ" },
  hi: { label: "एनिमेशन", wheel: "चक्र", roulette: "रूलेट", launch: "रूलेट घुमाएँ", again: "फिर से घुमाएँ", hint: "हर विजेता के लिए एक गेंद", winners: "विजेताओं की संख्या", fewer: "कम विजेता", more: "ज़्यादा विजेता", spinAll: "सभी चक्र घुमाएँ" },
  uk: { label: "Анімація", wheel: "Колесо", roulette: "Рулетка", launch: "Запустити рулетку", again: "Ще раз", hint: "Одна кулька на кожного переможця", winners: "Кількість переможців", fewer: "Менше переможців", more: "Більше переможців", spinAll: "Крутити всі колеса" },
  sv: { label: "Animation", wheel: "Hjul", roulette: "Roulette", launch: "Snurra rouletten", again: "Snurra igen", hint: "En kula per vinnare", winners: "Antal vinnare", fewer: "Färre vinnare", more: "Fler vinnare", spinAll: "Snurra alla hjul" },
  cs: { label: "Animace", wheel: "Kolo", roulette: "Ruleta", launch: "Roztočit ruletu", again: "Znovu", hint: "Jedna kulička na každého výherce", winners: "Počet výherců", fewer: "Méně výherců", more: "Více výherců", spinAll: "Roztočit všechna kola" },
  ro: { label: "Animație", wheel: "Roată", roulette: "Ruletă", launch: "Învârte ruleta", again: "Învârte din nou", hint: "O bilă pentru fiecare câștigător", winners: "Număr de câștigători", fewer: "Mai puțini câștigători", more: "Mai mulți câștigători", spinAll: "Învârte toate roțile" },
};

export const wheelModeWords = (lang: string | undefined): WheelModeWords => WORDS[lang ?? "en"] ?? WORDS.en;

/** The visitor's last explicit choice between the wheel and the roulette, kept on this device. */
export const ANIM_KEY = "rwp:anim";
export type AnimChoice = "wheel" | "roulette";

export function readAnimChoice(): AnimChoice | null {
  try {
    const v = localStorage.getItem(ANIM_KEY);
    return v === "wheel" || v === "roulette" ? v : null;
  } catch {
    return null;
  }
}

export function saveAnimChoice(v: AnimChoice): void {
  try { localStorage.setItem(ANIM_KEY, v); } catch { /* private mode */ }
}
