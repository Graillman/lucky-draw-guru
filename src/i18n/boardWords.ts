// Words of the board left of the home wheel (HomepageIsland, 22 languages):
// how it works in three steps, then the one-tap examples. The results take
// the words the home already had (t.indexResultsTab, t.indexNoResults,
// t.indexClearResults), the copy button its share words. Each language keeps
// the register of its page (French "vous", German "du", Spanish "tú"…).

export interface BoardWords {
  howTitle: string;
  /** 1 the list, 2 the spin, 3 where the winner is written (the board itself). */
  steps: readonly [string, string, string];
  examples: string;
  /** The one-tap lists: the site's example names, yes / no, the numbers 1 to 10. */
  exNames: string;
  yes: string;
  no: string;
  /** Empties the results (its full words, the home's "Clear results", are its accessible name). */
  clear: string;
}

export const BOARD_WORDS: Record<string, BoardWords> = {
  en: { howTitle: "How it works", steps: ["Write or paste your names, one per line.", "Spin the wheel.", "The winner shows up here."], examples: "Examples", exNames: "First names", yes: "Yes", no: "No", clear: "Clear" },
  fr: { howTitle: "Comment ça marche", steps: ["Écrivez ou collez vos noms, un par ligne.", "Lancez la roue.", "Le gagnant s’affiche ici."], examples: "Exemples", exNames: "Prénoms", yes: "Oui", no: "Non", clear: "Effacer" },
  es: { howTitle: "Cómo funciona", steps: ["Escribe o pega tus nombres, uno por línea.", "Gira la ruleta.", "El ganador aparece aquí."], examples: "Ejemplos", exNames: "Nombres", yes: "Sí", no: "No", clear: "Borrar" },
  pt: { howTitle: "Como funciona", steps: ["Escreva ou cole os nomes, um por linha.", "Gire a roleta.", "O ganhador aparece aqui."], examples: "Exemplos", exNames: "Nomes", yes: "Sim", no: "Não", clear: "Limpar" },
  de: { howTitle: "So funktioniert’s", steps: ["Schreib deine Namen oder füg sie ein, einen pro Zeile.", "Dreh das Rad.", "Der Gewinner erscheint hier."], examples: "Beispiele", exNames: "Vornamen", yes: "Ja", no: "Nein", clear: "Löschen" },
  it: { howTitle: "Come funziona", steps: ["Scrivi o incolla i nomi, uno per riga.", "Gira la ruota.", "Il vincitore compare qui."], examples: "Esempi", exNames: "Nomi", yes: "Sì", no: "No", clear: "Cancella" },
  ja: { howTitle: "使い方", steps: ["名前を1行に1つずつ入力するか、貼り付けます。", "ルーレットを回します。", "当選者がここに表示されます。"], examples: "例", exNames: "名前", yes: "はい", no: "いいえ", clear: "消去" },
  ko: { howTitle: "사용 방법", steps: ["이름을 한 줄에 하나씩 쓰거나 붙여 넣으세요.", "돌림판을 돌리세요.", "당첨자가 여기에 표시됩니다."], examples: "예시", exNames: "이름", yes: "예", no: "아니요", clear: "지우기" },
  zh: { howTitle: "使用方法", steps: ["输入或粘贴名字，每行一个。", "转动转盘。", "中奖者会显示在这里。"], examples: "示例", exNames: "名字", yes: "是", no: "否", clear: "清除" },
  ru: { howTitle: "Как это работает", steps: ["Впишите или вставьте имена, по одному в строке.", "Крутите колесо.", "Победитель появится здесь."], examples: "Примеры", exNames: "Имена", yes: "Да", no: "Нет", clear: "Очистить" },
  pl: { howTitle: "Jak to działa", steps: ["Wpisz lub wklej imiona, jedno w wierszu.", "Zakręć kołem.", "Zwycięzca pojawi się tutaj."], examples: "Przykłady", exNames: "Imiona", yes: "Tak", no: "Nie", clear: "Wyczyść" },
  tr: { howTitle: "Nasıl çalışır", steps: ["İsimleri her satıra bir tane gelecek şekilde yazın ya da yapıştırın.", "Çarkı çevirin.", "Kazanan burada görünür."], examples: "Örnekler", exNames: "İsimler", yes: "Evet", no: "Hayır", clear: "Temizle" },
  nl: { howTitle: "Zo werkt het", steps: ["Typ of plak je namen, één per regel.", "Draai aan het rad.", "De winnaar verschijnt hier."], examples: "Voorbeelden", exNames: "Voornamen", yes: "Ja", no: "Nee", clear: "Wissen" },
  id: { howTitle: "Cara kerjanya", steps: ["Tulis atau tempel nama, satu per baris.", "Putar rodanya.", "Pemenangnya muncul di sini."], examples: "Contoh", exNames: "Nama", yes: "Ya", no: "Tidak", clear: "Hapus" },
  vi: { howTitle: "Cách dùng", steps: ["Nhập hoặc dán tên, mỗi dòng một tên.", "Quay vòng quay.", "Người thắng sẽ hiện ở đây."], examples: "Ví dụ", exNames: "Tên", yes: "Có", no: "Không", clear: "Xóa" },
  ar: { howTitle: "طريقة الاستخدام", steps: ["اكتب الأسماء أو الصقها، اسمًا في كل سطر.", "أدر العجلة.", "يظهر الفائز هنا."], examples: "أمثلة", exNames: "أسماء", yes: "نعم", no: "لا", clear: "مسح" },
  th: { howTitle: "วิธีใช้", steps: ["พิมพ์หรือวางรายชื่อ บรรทัดละหนึ่งชื่อ", "หมุนวงล้อ", "ผู้ชนะจะแสดงที่นี่"], examples: "ตัวอย่าง", exNames: "ชื่อ", yes: "ใช่", no: "ไม่ใช่", clear: "ล้าง" },
  hi: { howTitle: "यह कैसे काम करता है", steps: ["नाम लिखें या पेस्ट करें, हर पंक्ति में एक।", "पहिया घुमाएँ।", "विजेता यहाँ दिखेगा।"], examples: "उदाहरण", exNames: "नाम", yes: "हाँ", no: "नहीं", clear: "साफ़ करें" },
  uk: { howTitle: "Як це працює", steps: ["Впишіть або вставте імена, по одному в рядку.", "Крутіть колесо.", "Переможець з’явиться тут."], examples: "Приклади", exNames: "Імена", yes: "Так", no: "Ні", clear: "Очистити" },
  sv: { howTitle: "Så fungerar det", steps: ["Skriv eller klistra in namnen, ett per rad.", "Snurra hjulet.", "Vinnaren visas här."], examples: "Exempel", exNames: "Förnamn", yes: "Ja", no: "Nej", clear: "Rensa" },
  cs: { howTitle: "Jak to funguje", steps: ["Napište nebo vložte jména, jedno na řádek.", "Roztočte kolo.", "Vítěz se zobrazí tady."], examples: "Příklady", exNames: "Jména", yes: "Ano", no: "Ne", clear: "Vymazat" },
  ro: { howTitle: "Cum funcționează", steps: ["Scrie sau lipește numele, câte unul pe rând.", "Învârte roata.", "Câștigătorul apare aici."], examples: "Exemple", exNames: "Prenume", yes: "Da", no: "Nu", clear: "Șterge" },
};

export const boardWords = (lang?: string): BoardWords => BOARD_WORDS[(lang ?? "en").split("-")[0].toLowerCase()] ?? BOARD_WORDS.en;
