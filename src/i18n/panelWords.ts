// Words of the home tool's panel (HomepageIsland: the home in 22 languages and
// the elimination pages), the ones it did not have yet: the label above the
// list, the list's tools, the switch that takes the winner off the wheel, the
// "More options" group and what it says while it is closed, the line of trust
// and the button that skips a spin. The panel takes every other word from the
// dictionaries it already read (lib/i18n.ts, i18n/ui/*.ts, wheelModes,
// chanceWords, HOME_UI). Where the percentage wheel (i18n/weightedWords.ts)
// has the same control, the word is the same (Shuffle, Sort, Clear, More
// options), copied here rather than imported: that dictionary is large and the
// home does not load it.
//
// Each language keeps the register of its page (French "vous", German "du",
// Spanish "tú", Polish "Ty" written with a capital, Indonesian "-mu"…).

export interface PanelWords {
  /** Above the list field: what to write in it, and how. */
  listLabel: string;
  /** Name of the group of the list's tools, for screen readers. */
  toolsAria: string;
  /** Sorts the list (A to Z, then Z to A at the next press). */
  sort: string;
  /** Empties the list at once (the way back is offered for a few seconds). */
  clear: string;
  /** The switch of the elimination mode, in the visitor's words. */
  removeWinner: string;
  /** The group of the rarer options, closed by default. */
  more: string;
  /** One sentence: where the draw is made, and that the list stays there. (Share
   *  keeps a copy of the list for the link, and its window says so when it opens.) */
  trust: string;
  /** The link after it, to the method. */
  trustLink: string;
  /** The launch button while the wheel turns: straight to the result. */
  skip: string;
  /** Said on the closed "More options" while several wheels are on the stage. */
  wheels: (n: number) => string;
  /** Said on the closed "More options" while the roulette draws several winners. */
  winners: (n: number) => string;
}

/** "1 колесо, 2 колеса, 5 колёс": East Slavic forms after a number. */
const eastSlavic = (one: string, few: string, many: string) => (n: number) => {
  const d = n % 10, h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};
/** Polish: 1, then 2–4 (not 12–14), then the rest. */
const polish = (one: string, few: string, many: string) => (n: number) => {
  const d = n % 10, h = n % 100;
  return `${n} ${n === 1 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};
/** Czech: 1, 2–4, then 5 and more. */
const czech = (one: string, few: string, many: string) => (n: number) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;

export const PANEL_WORDS: Record<string, PanelWords> = {
  en: {
    listLabel: "Names — one per line", toolsAria: "List tools", sort: "Sort", clear: "Clear",
    removeWinner: "Remove the winner after each spin", more: "More options",
    trust: "Cryptographic draw, made in your browser, where your list stays.", trustLink: "See the method",
    skip: "Skip", wheels: (n) => `${n} wheels`, winners: (n) => (n === 1 ? "1 winner" : `${n} winners`),
  },
  fr: {
    listLabel: "Noms — un par ligne", toolsAria: "Outils de la liste", sort: "Trier", clear: "Vider",
    removeWinner: "Retirer le gagnant après chaque tirage", more: "Plus d’options",
    trust: "Tirage cryptographique dans votre navigateur, où reste votre liste.", trustLink: "Voir la méthode",
    skip: "Passer", wheels: (n) => `${n} roues`, winners: (n) => (n > 1 ? `${n} gagnants` : `${n} gagnant`),
  },
  es: {
    listLabel: "Nombres — uno por línea", toolsAria: "Herramientas de la lista", sort: "Ordenar", clear: "Vaciar",
    removeWinner: "Quitar al ganador tras cada giro", more: "Más opciones",
    trust: "Sorteo criptográfico hecho en tu navegador, donde se queda tu lista.", trustLink: "Ver el método",
    skip: "Saltar", wheels: (n) => `${n} ruletas`, winners: (n) => (n === 1 ? "1 ganador" : `${n} ganadores`),
  },
  pt: {
    listLabel: "Nomes — um por linha", toolsAria: "Ferramentas da lista", sort: "Ordenar", clear: "Limpar",
    removeWinner: "Remover o vencedor após cada giro", more: "Mais opções",
    trust: "Sorteio criptográfico feito no seu navegador, onde sua lista fica.", trustLink: "Ver o método",
    skip: "Pular", wheels: (n) => `${n} roletas`, winners: (n) => (n === 1 ? "1 vencedor" : `${n} vencedores`),
  },
  de: {
    listLabel: "Namen – einer pro Zeile", toolsAria: "Listenwerkzeuge", sort: "Sortieren", clear: "Leeren",
    removeWinner: "Gewinner nach jeder Ziehung entfernen", more: "Weitere Optionen",
    trust: "Kryptografische Ziehung in deinem Browser, wo deine Liste bleibt.", trustLink: "Zur Methode",
    skip: "Überspringen", wheels: (n) => `${n} Räder`, winners: (n) => `${n} Gewinner`,
  },
  it: {
    listLabel: "Nomi — uno per riga", toolsAria: "Strumenti dell’elenco", sort: "Ordina", clear: "Svuota",
    removeWinner: "Togli il vincitore dopo ogni giro", more: "Altre impostazioni",
    trust: "Estrazione crittografica nel tuo browser, dove resta il tuo elenco.", trustLink: "Vedi il metodo",
    skip: "Salta", wheels: (n) => `${n} ruote`, winners: (n) => (n === 1 ? "1 vincitore" : `${n} vincitori`),
  },
  ja: {
    listLabel: "名前（1行に1つ）", toolsAria: "リストの操作", sort: "並べ替え", clear: "クリア",
    removeWinner: "抽選のたびに当選者を外す", more: "その他の設定",
    trust: "抽選はブラウザ内の暗号論的乱数で行われ、リストは端末の外に出ません。", trustLink: "仕組みを見る",
    skip: "スキップ", wheels: (n) => `ルーレット${n}つ`, winners: (n) => `当選者${n}人`,
  },
  ko: {
    listLabel: "이름 — 한 줄에 하나씩", toolsAria: "목록 도구", sort: "정렬", clear: "비우기",
    removeWinner: "추첨할 때마다 당첨자 빼기", more: "옵션 더 보기",
    trust: "브라우저에서 암호학적 난수로 추첨하고, 목록은 기기에만 남습니다.", trustLink: "방법 보기",
    skip: "건너뛰기", wheels: (n) => `돌림판 ${n}개`, winners: (n) => `당첨자 ${n}명`,
  },
  zh: {
    listLabel: "名字（每行一个）", toolsAria: "名单工具", sort: "排序", clear: "清空",
    removeWinner: "每次抽完移除中奖者", more: "更多选项",
    trust: "抽奖在你的浏览器里用加密随机数完成，名单不会离开你的设备。", trustLink: "查看原理",
    skip: "跳过", wheels: (n) => `${n} 个转盘`, winners: (n) => `${n} 位中奖者`,
  },
  ru: {
    listLabel: "Имена — по одному в строке", toolsAria: "Действия со списком", sort: "Сортировать", clear: "Очистить",
    removeWinner: "Убирать победителя после каждого розыгрыша", more: "Ещё настройки",
    trust: "Криптографический розыгрыш в браузере, где остаётся ваш список.", trustLink: "О методе",
    skip: "Пропустить", wheels: eastSlavic("колесо", "колеса", "колёс"), winners: eastSlavic("победитель", "победителя", "победителей"),
  },
  pl: {
    listLabel: "Imiona — jedno w wierszu", toolsAria: "Narzędzia listy", sort: "Sortuj", clear: "Wyczyść",
    removeWinner: "Usuwaj zwycięzcę po każdym losowaniu", more: "Więcej opcji",
    trust: "Kryptograficzne losowanie w przeglądarce, gdzie zostaje Twoja lista.", trustLink: "Zobacz metodę",
    skip: "Pomiń", wheels: polish("koło", "koła", "kół"), winners: polish("zwycięzca", "zwycięzców", "zwycięzców"),
  },
  tr: {
    listLabel: "İsimler — her satıra bir tane", toolsAria: "Liste araçları", sort: "Sırala", clear: "Temizle",
    removeWinner: "Her çekilişten sonra kazananı çıkar", more: "Diğer seçenekler",
    trust: "Kriptografik çekiliş, listenizin kaldığı tarayıcınızda yapılır.", trustLink: "Yöntemi görün",
    skip: "Atla", wheels: (n) => `${n} çark`, winners: (n) => `${n} kazanan`,
  },
  nl: {
    listLabel: "Namen — één per regel", toolsAria: "Lijstacties", sort: "Sorteren", clear: "Wissen",
    removeWinner: "Winnaar na elke draai weghalen", more: "Meer opties",
    trust: "Cryptografische trekking in je browser, waar je lijst blijft.", trustLink: "Bekijk de methode",
    skip: "Overslaan", wheels: (n) => `${n} raderen`, winners: (n) => (n === 1 ? "1 winnaar" : `${n} winnaars`),
  },
  id: {
    listLabel: "Nama — satu per baris", toolsAria: "Alat daftar", sort: "Urutkan", clear: "Kosongkan",
    removeWinner: "Keluarkan pemenang setiap selesai memutar", more: "Opsi lainnya",
    trust: "Undian kriptografis di browsermu, tempat daftarmu tetap tersimpan.", trustLink: "Lihat metodenya",
    skip: "Lewati", wheels: (n) => `${n} roda`, winners: (n) => `${n} pemenang`,
  },
  vi: {
    listLabel: "Tên — mỗi dòng một tên", toolsAria: "Công cụ danh sách", sort: "Sắp xếp", clear: "Xóa hết",
    removeWinner: "Loại người thắng sau mỗi lượt quay", more: "Tùy chọn khác",
    trust: "Bốc thăm bằng mật mã trong trình duyệt, nơi danh sách của bạn ở lại.", trustLink: "Xem phương pháp",
    skip: "Bỏ qua", wheels: (n) => `${n} vòng quay`, winners: (n) => `${n} người thắng`,
  },
  ar: {
    listLabel: "الأسماء — اسم في كل سطر", toolsAria: "أدوات القائمة", sort: "ترتيب", clear: "إفراغ",
    removeWinner: "إزالة الفائز بعد كل سحب", more: "خيارات أخرى",
    trust: "سحب مشفّر يجري في متصفحك، حيث تبقى قائمتك.", trustLink: "اطّلع على الطريقة",
    skip: "تخطي",
    wheels: (n) => (n === 2 ? "عجلتان" : `${n} عجلات`),
    winners: (n) => (n === 1 ? "فائز واحد" : n === 2 ? "فائزان" : n <= 10 ? `${n} فائزين` : `${n} فائزًا`),
  },
  th: {
    listLabel: "รายชื่อ — บรรทัดละหนึ่งชื่อ", toolsAria: "เครื่องมือรายการ", sort: "เรียงลำดับ", clear: "ล้าง",
    removeWinner: "เอาผู้ชนะออกหลังหมุนทุกครั้ง", more: "ตัวเลือกเพิ่มเติม",
    trust: "การสุ่มแบบเข้ารหัสทำในเบราว์เซอร์ของคุณ และรายชื่อก็อยู่ในเครื่องของคุณ", trustLink: "ดูวิธีการ",
    skip: "ข้าม", wheels: (n) => `${n} วงล้อ`, winners: (n) => `ผู้ชนะ ${n} คน`,
  },
  hi: {
    listLabel: "नाम — हर पंक्ति में एक", toolsAria: "सूची के टूल", sort: "क्रम से लगाएँ", clear: "खाली करें",
    removeWinner: "हर ड्रॉ के बाद विजेता को हटाएँ", more: "और विकल्प",
    trust: "क्रिप्टोग्राफ़िक ड्रॉ आपके ब्राउज़र में होता है, जहाँ आपकी सूची रहती है।", trustLink: "तरीका देखें",
    skip: "छोड़ें", wheels: (n) => `${n} पहिये`, winners: (n) => `${n} विजेता`,
  },
  uk: {
    listLabel: "Імена — по одному в рядку", toolsAria: "Дії зі списком", sort: "Сортувати", clear: "Очистити",
    removeWinner: "Прибирати переможця після кожного розіграшу", more: "Ще налаштування",
    trust: "Криптографічний розіграш у браузері, де залишається ваш список.", trustLink: "Як це влаштовано",
    skip: "Пропустити", wheels: eastSlavic("колесо", "колеса", "коліс"), winners: eastSlavic("переможець", "переможці", "переможців"),
  },
  sv: {
    listLabel: "Namn – ett per rad", toolsAria: "Listverktyg", sort: "Sortera", clear: "Töm",
    removeWinner: "Ta bort vinnaren efter varje snurr", more: "Fler alternativ",
    trust: "Kryptografisk dragning i din webbläsare, där din lista stannar.", trustLink: "Se metoden",
    skip: "Hoppa över", wheels: (n) => `${n} hjul`, winners: (n) => `${n} vinnare`,
  },
  cs: {
    listLabel: "Jména — jedno na řádek", toolsAria: "Nástroje seznamu", sort: "Seřadit", clear: "Vyprázdnit",
    removeWinner: "Po každém losování odebrat vítěze", more: "Další možnosti",
    trust: "Kryptografické losování přímo v prohlížeči, kde zůstává váš seznam.", trustLink: "Zobrazit metodu",
    skip: "Přeskočit", wheels: czech("kolo", "kola", "kol"), winners: czech("výherce", "výherci", "výherců"),
  },
  ro: {
    listLabel: "Nume — câte unul pe rând", toolsAria: "Instrumentele listei", sort: "Sortează", clear: "Golește",
    removeWinner: "Scoate câștigătorul după fiecare extragere", more: "Mai multe opțiuni",
    trust: "Extragere criptografică în browserul tău, unde îți rămâne lista.", trustLink: "Vezi metoda",
    skip: "Omite", wheels: (n) => `${n} roți`, winners: (n) => (n === 1 ? "1 câștigător" : n < 20 ? `${n} câștigători` : `${n} de câștigători`),
  },
};

export const panelWords = (lang?: string): PanelWords => PANEL_WORDS[(lang ?? "en").split("-")[0].toLowerCase()] ?? PANEL_WORDS.en;
