// What the home's tool says to guide its visitor (Dec 2026: "even a grandmother
// must manage each thing with ease"), in the 22 languages, each in the register
// of its pages. Three kinds of words, and nothing else:
//  - the action, on the thing it changes ("Add a name", "Change the title");
//  - what has just been done, beside a way back ("Removed: Maria" · Undo);
//  - what comes next, where there is one ("Names on wheel 2").
// {x}: a name, {n}: a number ("Names removed: 3" rather than "3 names removed":
// one form, right in every language).
//
// The order of each line is the order of KEYS.
const KEYS = [
  /** The panel's third view. */
  "settings",
  /** Above the list: how a name is changed. */
  "change",
  /** The line that follows the last name. */
  "add",
  /** The button of that line, once something is written on it. */
  "addGo",
  /** On the line of a name. */
  "remove",
  /** Said after: a name was taken off… */
  "removed",
  /** …several names… */
  "removedN",
  /** …a name was not added, it is there… */
  "already",
  /** …the example names left… */
  "exOut",
  /** …some of them stay among the visitor's names (a button takes them off). */
  "exLeft",
  /** The order of the list was changed. */
  "shuffled",
  "sorted",
  /** Another list took its place (a file, a paste, an example). */
  "replaced",
  /** How many wheels are on the stage. */
  "wheels",
  "wheelIn",
  "wheelOut",
  /** The way to the list of a wheel. */
  "namesOf",
  /** The title above the wheel: what the button does… */
  "editTitle",
  /** …and its word, beside the title. */
  "edit",
  /** The way home, for whoever is lost. */
  "reset",
  "resetDone",
  /** The three groups of the settings. */
  "gWheel",
  "gDraw",
  "gList",
  /** The chances were made equal again. */
  "evened",
] as const;

const W: Record<string, readonly string[]> = {
  en: ["Settings", "Click a name to change it", "Add a name", "Add", "Remove", "Removed: {x}", "Names removed: {n}", "Already in the list: {x}", "Examples removed.", "Examples left: {n}", "List shuffled.", "List sorted.", "List replaced.", "Number of wheels", "Wheel {n} added.", "Wheel {n} removed.", "Names on wheel {n}", "Change the title", "Edit", "Put everything back to the start", "Everything is back to the start.", "The wheel", "The draw", "The list", "Equal chances."],
  fr: ["Réglages", "Cliquez sur un nom pour le changer", "Ajouter un nom", "Ajouter", "Retirer", "Retiré\u202f: {x}", "Noms retirés\u202f: {n}", "Déjà dans la liste\u202f: {x}", "Exemples retirés.", "Exemples restants\u202f: {n}", "Liste mélangée.", "Liste triée.", "Liste remplacée.", "Nombre de roues", "Roue {n} ajoutée.", "Roue {n} supprimée.", "Noms de la roue {n}", "Modifier le titre", "Modifier", "Tout remettre comme au début", "Tout est comme au début.", "La roue", "Le tirage", "La liste", "Chances égales."],
  es: ["Ajustes", "Haz clic en un nombre para cambiarlo", "Añadir un nombre", "Añadir", "Quitar", "Quitado: {x}", "Nombres quitados: {n}", "Ya está en la lista: {x}", "Ejemplos quitados.", "Ejemplos que quedan: {n}", "Lista mezclada.", "Lista ordenada.", "Lista reemplazada.", "Número de ruletas", "Ruleta {n} añadida.", "Ruleta {n} eliminada.", "Nombres de la ruleta {n}", "Cambiar el título", "Editar", "Dejar todo como al principio", "Todo está como al principio.", "La ruleta", "El sorteo", "La lista", "Probabilidades iguales."],
  pt: ["Ajustes", "Clique em um nome para mudá-lo", "Adicionar um nome", "Adicionar", "Remover", "Removido: {x}", "Nomes removidos: {n}", "Já está na lista: {x}", "Exemplos removidos.", "Exemplos restantes: {n}", "Lista embaralhada.", "Lista ordenada.", "Lista substituída.", "Número de roletas", "Roleta {n} adicionada.", "Roleta {n} removida.", "Nomes da roleta {n}", "Mudar o título", "Editar", "Deixar tudo como no início", "Tudo voltou ao início.", "A roleta", "O sorteio", "A lista", "Chances iguais."],
  de: ["Einstellungen", "Klicke auf einen Namen, um ihn zu ändern", "Namen hinzufügen", "Hinzufügen", "Entfernen", "Entfernt: {x}", "Entfernte Namen: {n}", "Schon in der Liste: {x}", "Beispiele entfernt.", "Übrige Beispiele: {n}", "Liste gemischt.", "Liste sortiert.", "Liste ersetzt.", "Anzahl der Räder", "Rad {n} hinzugefügt.", "Rad {n} entfernt.", "Namen auf Rad {n}", "Titel ändern", "Ändern", "Alles auf Anfang zurücksetzen", "Alles ist wie am Anfang.", "Das Rad", "Die Ziehung", "Die Liste", "Gleiche Chancen."],
  it: ["Impostazioni", "Clicca su un nome per cambiarlo", "Aggiungi un nome", "Aggiungi", "Togli", "Tolto: {x}", "Nomi tolti: {n}", "Già nell’elenco: {x}", "Esempi tolti.", "Esempi rimasti: {n}", "Elenco mescolato.", "Elenco ordinato.", "Elenco sostituito.", "Numero di ruote", "Ruota {n} aggiunta.", "Ruota {n} rimossa.", "Nomi della ruota {n}", "Cambia il titolo", "Modifica", "Rimetti tutto come all’inizio", "Tutto è come all’inizio.", "La ruota", "L’estrazione", "L’elenco", "Probabilità uguali."],
  ja: ["設定", "名前をクリックすると変更できます", "名前を追加", "追加", "外す", "外しました：{x}", "外した名前：{n}", "すでにリストにあります：{x}", "例を消しました。", "残りの例：{n}", "リストをシャッフルしました。", "リストを並べ替えました。", "リストを入れ替えました。", "ルーレットの数", "ルーレット{n}を追加しました。", "ルーレット{n}を削除しました。", "ルーレット{n}の名前", "タイトルを変更", "編集", "すべて最初の状態に戻す", "最初の状態に戻しました。", "ルーレット", "抽選", "リスト", "確率を同じにしました。"],
  ko: ["설정", "이름을 클릭하면 바꿀 수 있습니다", "이름 추가", "추가", "빼기", "뺐습니다: {x}", "뺀 이름: {n}개", "이미 목록에 있습니다: {x}", "예시를 지웠습니다.", "남은 예시: {n}개", "목록을 섞었습니다.", "목록을 정렬했습니다.", "목록을 바꿨습니다.", "돌림판 개수", "돌림판 {n} 추가됨", "돌림판 {n} 삭제됨", "돌림판 {n}의 이름", "제목 바꾸기", "수정", "모두 처음 상태로 되돌리기", "처음 상태로 되돌렸습니다.", "돌림판", "추첨", "목록", "확률을 같게 했습니다."],
  zh: ["设置", "点击名字即可修改", "添加名字", "添加", "移除", "已移除：{x}", "已移除的名字：{n}", "名单里已有：{x}", "示例已移除。", "剩余示例：{n}", "名单已打乱。", "名单已排序。", "名单已替换。", "转盘数量", "已添加转盘 {n}。", "已删除转盘 {n}。", "转盘 {n} 的名字", "修改标题", "修改", "全部恢复到最初", "已恢复到最初。", "转盘", "抽奖", "名单", "概率已相等。"],
  ru: ["Настройки", "Нажмите на имя, чтобы изменить его", "Добавить имя", "Добавить", "Убрать", "Убрано: {x}", "Убрано имён: {n}", "Уже есть в списке: {x}", "Примеры убраны.", "Осталось примеров: {n}", "Список перемешан.", "Список отсортирован.", "Список заменён.", "Число колёс", "Колесо {n} добавлено.", "Колесо {n} удалено.", "Имена на колесе {n}", "Изменить название", "Изменить", "Вернуть всё как было вначале", "Всё снова как вначале.", "Колесо", "Розыгрыш", "Список", "Шансы равны."],
  uk: ["Налаштування", "Натисніть на ім’я, щоб змінити його", "Додати ім’я", "Додати", "Прибрати", "Прибрано: {x}", "Прибрано імен: {n}", "Уже є у списку: {x}", "Приклади прибрано.", "Залишилося прикладів: {n}", "Список перемішано.", "Список відсортовано.", "Список замінено.", "Кількість коліс", "Колесо {n} додано.", "Колесо {n} видалено.", "Імена на колесі {n}", "Змінити назву", "Змінити", "Повернути все як було спочатку", "Усе знову як спочатку.", "Колесо", "Розіграш", "Список", "Шанси рівні."],
  pl: ["Ustawienia", "Kliknij imię, aby je zmienić", "Dodaj imię", "Dodaj", "Usuń", "Usunięto: {x}", "Usunięte imiona: {n}", "Już jest na liście: {x}", "Przykłady usunięte.", "Pozostałe przykłady: {n}", "Lista przetasowana.", "Lista posortowana.", "Lista zastąpiona.", "Liczba kół", "Dodano koło {n}.", "Usunięto koło {n}.", "Imiona na kole {n}", "Zmień tytuł", "Zmień", "Przywróć wszystko do początku", "Wszystko jest jak na początku.", "Koło", "Losowanie", "Lista", "Równe szanse."],
  cs: ["Nastavení", "Kliknutím na jméno ho změníte", "Přidat jméno", "Přidat", "Odebrat", "Odebráno: {x}", "Odebraná jména: {n}", "Už je v seznamu: {x}", "Příklady odebrány.", "Zbývající příklady: {n}", "Seznam zamíchán.", "Seznam seřazen.", "Seznam nahrazen.", "Počet kol", "Kolo {n} přidáno.", "Kolo {n} odstraněno.", "Jména na kole {n}", "Změnit název", "Upravit", "Vrátit vše na začátek", "Vše je jako na začátku.", "Kolo", "Losování", "Seznam", "Stejné šance."],
  ro: ["Setări", "Apasă pe un nume ca să-l schimbi", "Adaugă un nume", "Adaugă", "Scoate", "Scos: {x}", "Nume scoase: {n}", "E deja în listă: {x}", "Exemplele au fost scoase.", "Exemple rămase: {n}", "Listă amestecată.", "Listă sortată.", "Listă înlocuită.", "Numărul de roți", "Roata {n} a fost adăugată.", "Roata {n} a fost eliminată.", "Numele de pe roata {n}", "Schimbă titlul", "Modifică", "Pune totul ca la început", "Totul e ca la început.", "Roata", "Extragerea", "Lista", "Șanse egale."],
  tr: ["Ayarlar", "Değiştirmek için bir isme tıklayın", "İsim ekle", "Ekle", "Çıkar", "Çıkarıldı: {x}", "Çıkarılan isim: {n}", "Zaten listede: {x}", "Örnekler çıkarıldı.", "Kalan örnek: {n}", "Liste karıştırıldı.", "Liste sıralandı.", "Liste değiştirildi.", "Çark sayısı", "Çark {n} eklendi.", "Çark {n} kaldırıldı.", "Çark {n} isimleri", "Başlığı değiştir", "Düzenle", "Her şeyi başa döndür", "Her şey başa döndü.", "Çark", "Çekiliş", "Liste", "Şanslar eşit."],
  nl: ["Instellingen", "Klik op een naam om die te wijzigen", "Naam toevoegen", "Toevoegen", "Weghalen", "Weggehaald: {x}", "Weggehaalde namen: {n}", "Staat al in de lijst: {x}", "Voorbeelden weggehaald.", "Resterende voorbeelden: {n}", "Lijst geschud.", "Lijst gesorteerd.", "Lijst vervangen.", "Aantal raderen", "Rad {n} toegevoegd.", "Rad {n} verwijderd.", "Namen op rad {n}", "Titel wijzigen", "Wijzigen", "Alles terug naar het begin", "Alles is weer als in het begin.", "Het rad", "De loting", "De lijst", "Gelijke kansen."],
  sv: ["Inställningar", "Klicka på ett namn för att ändra det", "Lägg till ett namn", "Lägg till", "Ta bort", "Borttaget: {x}", "Borttagna namn: {n}", "Finns redan i listan: {x}", "Exemplen är borttagna.", "Exempel kvar: {n}", "Listan är blandad.", "Listan är sorterad.", "Listan är utbytt.", "Antal hjul", "Hjul {n} är tillagt.", "Hjul {n} är borttaget.", "Namn på hjul {n}", "Ändra titeln", "Ändra", "Återställ allt till början", "Allt är som i början.", "Hjulet", "Lottningen", "Listan", "Lika chanser."],
  id: ["Pengaturan", "Klik nama untuk mengubahnya", "Tambah nama", "Tambah", "Hapus", "Dihapus: {x}", "Nama dihapus: {n}", "Sudah ada di daftar: {x}", "Contoh dihapus.", "Sisa contoh: {n}", "Daftar diacak.", "Daftar diurutkan.", "Daftar diganti.", "Jumlah roda", "Roda {n} ditambahkan.", "Roda {n} dihapus.", "Nama di roda {n}", "Ubah judul", "Ubah", "Kembalikan semua seperti awal", "Semua kembali seperti awal.", "Roda", "Undian", "Daftar", "Peluang sama."],
  vi: ["Cài đặt", "Nhấp vào tên để sửa", "Thêm tên", "Thêm", "Bỏ", "Đã bỏ: {x}", "Số tên đã bỏ: {n}", "Đã có trong danh sách: {x}", "Đã bỏ các tên mẫu.", "Tên mẫu còn lại: {n}", "Đã xáo trộn danh sách.", "Đã sắp xếp danh sách.", "Đã thay danh sách.", "Số vòng quay", "Đã thêm vòng quay {n}.", "Đã xóa vòng quay {n}.", "Tên trên vòng quay {n}", "Sửa tiêu đề", "Sửa", "Đưa tất cả về ban đầu", "Tất cả đã về ban đầu.", "Vòng quay", "Lượt quay", "Danh sách", "Tỉ lệ bằng nhau."],
  th: ["การตั้งค่า", "คลิกที่ชื่อเพื่อแก้ไข", "เพิ่มชื่อ", "เพิ่ม", "เอาออก", "เอาออกแล้ว: {x}", "ชื่อที่เอาออก: {n}", "มีในรายการแล้ว: {x}", "เอาตัวอย่างออกแล้ว", "ตัวอย่างที่เหลือ: {n}", "สลับรายการแล้ว", "เรียงรายการแล้ว", "เปลี่ยนรายการแล้ว", "จำนวนวงล้อ", "เพิ่มวงล้อ {n} แล้ว", "ลบวงล้อ {n} แล้ว", "ชื่อในวงล้อ {n}", "แก้ไขชื่อเรื่อง", "แก้ไข", "คืนทุกอย่างเป็นเหมือนตอนแรก", "ทุกอย่างกลับเป็นเหมือนตอนแรกแล้ว", "วงล้อ", "การสุ่ม", "รายการ", "โอกาสเท่ากันแล้ว"],
  hi: ["सेटिंग", "बदलने के लिए नाम पर क्लिक करें", "नाम जोड़ें", "जोड़ें", "हटाएँ", "हटाया गया: {x}", "हटाए गए नाम: {n}", "सूची में पहले से है: {x}", "उदाहरण हटा दिए गए।", "बचे हुए उदाहरण: {n}", "सूची मिला दी गई।", "सूची क्रम से लगा दी गई।", "सूची बदल दी गई।", "पहियों की संख्या", "पहिया {n} जोड़ा गया।", "पहिया {n} हटाया गया।", "पहिया {n} के नाम", "शीर्षक बदलें", "बदलें", "सब कुछ शुरू जैसा करें", "सब कुछ शुरू जैसा हो गया।", "पहिया", "ड्रॉ", "सूची", "संभावना बराबर हो गई।"],
  ar: ["الإعدادات", "انقر على اسم لتغييره", "إضافة اسم", "إضافة", "إزالة", "أُزيل: {x}", "الأسماء المُزالة: {n}", "موجود في القائمة: {x}", "أُزيلت الأمثلة.", "الأمثلة المتبقية: {n}", "خُلطت القائمة.", "رُتبت القائمة.", "استُبدلت القائمة.", "عدد العجلات", "أُضيفت العجلة {n}.", "حُذفت العجلة {n}.", "أسماء العجلة {n}", "تغيير العنوان", "تعديل", "إعادة كل شيء كما كان في البداية", "عاد كل شيء كما كان في البداية.", "العجلة", "السحب", "القائمة", "أصبحت الفرص متساوية."],
};

type Key = (typeof KEYS)[number];
type WithName = "removed" | "already";
type WithNumber = "removedN" | "exLeft" | "wheelIn" | "wheelOut" | "namesOf";
export type GuideWords = { [K in Key]: K extends WithName ? (name: string) => string : K extends WithNumber ? (n: number) => string : string };

const made = new Map<string, GuideWords>();

export function guideWords(lang: string): GuideWords {
  const known = made.get(lang);
  if (known) return known;
  const line = W[lang] ?? W.en;
  const words: Record<string, unknown> = {};
  KEYS.forEach((key, i) => {
    const s = line[i];
    // (the name keeps its own direction: a Latin name in an Arabic sentence, and the reverse)
    words[key] = s.includes("{x}") ? (name: string) => s.replace("{x}", () => `\u2068${name}\u2069`)
      : s.includes("{n}") ? (n: number) => s.replace("{n}", String(n))
      : s;
  });
  made.set(lang, words as GuideWords);
  return words as GuideWords;
}
