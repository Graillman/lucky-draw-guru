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

// ── The board of the other tool pages (components/WorkBoard.tsx) ────────────
// The same three steps, for what each tool is about: names, options of a
// decision, a fixed themed list, a range of numbers, a class, a giveaway, a
// yes or no question, a coin, the bottle game. Each kind in the ten languages
// of the tool pages that have a board (en, fr, de, es, it, pt for Brazil, nl,
// pl, tr, zh for Simplified Chinese), in the register of its pages: French
// "vous", German "du", Spanish "tú", Italian "tu", Brazilian "você", Dutch
// "je"; Turkish "siz", except the options of /sans-carki, which says "sen".
// The names keep the home's steps (BOARD_WORDS); the wheels keep the home's
// words for their results (t.indexResultsTab, t.indexNoResults).

export type BoardKind = "names" | "options" | "themed" | "numbers" | "classroom" | "giveaway" | "yesno" | "coin" | "bottle";
export type BoardLang = "en" | "fr" | "de" | "es" | "it" | "pt" | "nl" | "pl" | "tr" | "zh";

export interface BoardKindWords {
  /** 1 the list (or the question, the side), 2 the spin, 3 where the result is written: the board. */
  steps: readonly [string, string, string];
  /** The title of the panel, where the tool had none (the wheels of SEOPageIsland): what the list holds. */
  list: string;
  /** The column of the results in the CSV file. */
  col: string;
  /** What is written under a result, and its column in the file: the backups, the question. */
  sub?: string;
  /** The board's title once there are results, and the quiet line before (the wheels: the home's words). */
  results?: string;
  wait?: string;
  /** A line of trust in the board's foot (coin, bottle; the yes or no wheel has its own). */
  trust?: string;
  /** Where the list is kept, in the page's register where the site's words use another (t.localStorageSaved). */
  note?: string;
}

type KindTable = Record<BoardLang, BoardKindWords>;

const OPTIONS: KindTable = {
  en: { steps: ["Write your options, one per line.", "Spin the wheel.", "The chosen option shows up here."], list: "Options", col: "Option" },
  fr: { steps: ["Écrivez vos options, une par ligne.", "Lancez la roue.", "L’option tirée s’affiche ici."], list: "Options", col: "Option" },
  de: { steps: ["Trag deine Optionen ein, eine pro Zeile.", "Dreh das Rad.", "Die gezogene Option erscheint hier."], list: "Optionen", col: "Option" },
  es: { steps: ["Escribe tus opciones, una por línea.", "Gira la ruleta.", "La opción elegida aparece aquí."], list: "Opciones", col: "Opción" },
  it: { steps: ["Scrivi le opzioni, una per riga.", "Gira la ruota.", "L’opzione estratta compare qui."], list: "Opzioni", col: "Opzione" },
  pt: { steps: ["Escreva as opções, uma por linha.", "Gire a roleta.", "A opção sorteada aparece aqui."], list: "Opções", col: "Opção" },
  nl: { steps: ["Typ of plak je opties, één per regel.", "Draai aan het rad.", "De gekozen optie verschijnt hier."], list: "Opties", col: "Optie" },
  pl: { steps: ["Wpisz lub wklej opcje, po jednej w wierszu.", "Zakręć kołem.", "Wylosowana opcja pojawi się tutaj."], list: "Opcje", col: "Opcja" },
  // (/sans-carki says "sen": the site's own words for the results and the list say "siz")
  tr: { steps: ["Seçeneklerini her satıra bir tane gelecek şekilde yaz ya da yapıştır.", "Çarkı çevir.", "Çıkan seçenek burada görünür."], list: "Seçenekler", col: "Seçenek", wait: "Sonuçları görmek için çarkı çevir.", note: "Listen yalnızca tarayıcında saklanır." },
  zh: { steps: ["输入或粘贴选项，每行一个。", "转动转盘。", "抽中的选项会显示在这里。"], list: "选项", col: "选项" },
};

const THEMED: KindTable = {
  en: { steps: ["Use the list as it is, or edit it.", "Spin the wheel.", "The result shows up here."], list: "Entries", col: "Result" },
  fr: { steps: ["Gardez la liste telle quelle, ou modifiez-la.", "Lancez la roue.", "Le résultat s’affiche ici."], list: "Entrées", col: "Résultat" },
  de: { steps: ["Nimm die Liste, wie sie ist, oder bearbeite sie.", "Dreh das Rad.", "Das Ergebnis erscheint hier."], list: "Einträge", col: "Ergebnis" },
  es: { steps: ["Usa la lista tal como está o edítala.", "Gira la ruleta.", "El resultado aparece aquí."], list: "Entradas", col: "Resultado" },
  it: { steps: ["Usa la lista così com’è, oppure modificala.", "Gira la ruota.", "Il risultato compare qui."], list: "Voci", col: "Risultato" },
  pt: { steps: ["Use a lista como está ou edite-a.", "Gire a roleta.", "O resultado aparece aqui."], list: "Entradas", col: "Resultado" },
  nl: { steps: ["Gebruik de lijst zoals hij is, of pas hem aan.", "Draai aan het rad.", "De uitslag verschijnt hier."], list: "Items", col: "Uitslag" },
  pl: { steps: ["Użyj listy w tej postaci albo ją zmień.", "Zakręć kołem.", "Wynik pojawi się tutaj."], list: "Pozycje", col: "Wynik" },
  tr: { steps: ["Listeyi olduğu gibi kullanın ya da düzenleyin.", "Çarkı çevirin.", "Sonuç burada görünür."], list: "Liste", col: "Sonuç" },
  zh: { steps: ["直接使用这份列表，或自行修改。", "转动转盘。", "结果会显示在这里。"], list: "列表", col: "结果" },
};

const NUMBERS: KindTable = {
  en: { steps: ["Choose your range of numbers, then fill the wheel.", "Spin the wheel.", "The number drawn shows up here."], list: "Numbers", col: "Number" },
  fr: { steps: ["Choisissez votre plage de nombres, puis remplissez la roue.", "Lancez la roue.", "Le nombre tiré s’affiche ici."], list: "Nombres", col: "Nombre" },
  de: { steps: ["Leg deinen Zahlenbereich fest und füll das Rad.", "Dreh das Rad.", "Die gezogene Zahl erscheint hier."], list: "Zahlen", col: "Zahl" },
  es: { steps: ["Elige tu rango de números y llena la ruleta.", "Gira la ruleta.", "El número que sale aparece aquí."], list: "Números", col: "Número" },
  it: { steps: ["Scegli l’intervallo di numeri e riempi la ruota.", "Gira la ruota.", "Il numero estratto compare qui."], list: "Numeri", col: "Numero" },
  pt: { steps: ["Escolha o intervalo de números e preencha a roleta.", "Gire a roleta.", "O número sorteado aparece aqui."], list: "Números", col: "Número" },
  nl: { steps: ["Kies je reeks getallen en vul het rad.", "Draai aan het rad.", "Het getrokken getal verschijnt hier."], list: "Getallen", col: "Getal" },
  pl: { steps: ["Ustaw zakres liczb i wypełnij koło.", "Zakręć kołem.", "Wylosowana liczba pojawi się tutaj."], list: "Liczby", col: "Liczba" },
  tr: { steps: ["Sayı aralığını seçin ve çarkı doldurun.", "Çarkı çevirin.", "Çıkan sayı burada görünür."], list: "Sayılar", col: "Sayı" },
  zh: { steps: ["选好数字范围，然后填入转盘。", "转动转盘。", "抽中的数字会显示在这里。"], list: "数字", col: "数字" },
};

const CLASSROOM: KindTable = {
  en: { steps: ["Write or paste your students’ names, one per line.", "Spin the wheel.", "The student picked shows up here."], list: "Students", col: "Student" },
  fr: { steps: ["Écrivez ou collez les prénoms de vos élèves, un par ligne.", "Lancez la roue.", "L’élève tiré s’affiche ici."], list: "Élèves", col: "Élève" },
  de: { steps: ["Schreib die Namen deiner Schüler oder füg sie ein, einen pro Zeile.", "Dreh das Rad.", "Wer drankommt, erscheint hier."], list: "Schüler", col: "Schüler" },
  es: { steps: ["Escribe o pega los nombres de tus alumnos, uno por línea.", "Gira la ruleta.", "El alumno elegido aparece aquí."], list: "Alumnos", col: "Alumno" },
  it: { steps: ["Scrivi o incolla i nomi dei tuoi studenti, uno per riga.", "Gira la ruota.", "Lo studente estratto compare qui."], list: "Studenti", col: "Studente" },
  pt: { steps: ["Escreva ou cole os nomes dos alunos, um por linha.", "Gire a roleta.", "O aluno sorteado aparece aqui."], list: "Alunos", col: "Aluno" },
  nl: { steps: ["Typ of plak de namen van je leerlingen, één per regel.", "Draai aan het rad.", "Wie aan de beurt is, verschijnt hier."], list: "Leerlingen", col: "Leerling" },
  pl: { steps: ["Wpisz lub wklej imiona uczniów, jedno w wierszu.", "Zakręć kołem.", "Wylosowany uczeń pojawi się tutaj."], list: "Uczniowie", col: "Uczeń" },
  tr: { steps: ["Öğrencilerin isimlerini her satıra bir tane gelecek şekilde yazın ya da yapıştırın.", "Çarkı çevirin.", "Seçilen öğrenci burada görünür."], list: "Öğrenciler", col: "Öğrenci" },
  zh: { steps: ["输入或粘贴学生名字，每行一个。", "转动转盘。", "被抽中的学生会显示在这里。"], list: "学生", col: "学生" },
};

const GIVEAWAY: KindTable = {
  en: { steps: ["Paste the list of entrants, or the comments of your post.", "Spin the wheel.", "The winner, and the backups if any, show up here."], list: "Entrants", col: "Winner", sub: "Backups" },
  fr: { steps: ["Collez la liste des participants, ou les commentaires de votre publication.", "Lancez la roue.", "Le gagnant et les éventuels suppléants s’affichent ici."], list: "Participants", col: "Gagnant", sub: "Suppléants" },
  de: { steps: ["Füg die Liste der Teilnehmer oder die Kommentare deines Beitrags ein.", "Dreh das Rad.", "Der Gewinner und eventuelle Nachrücker erscheinen hier."], list: "Teilnehmer", col: "Gewinner", sub: "Nachrücker" },
  es: { steps: ["Pega la lista de participantes o los comentarios de tu publicación.", "Gira la ruleta.", "El ganador y los suplentes, si los hay, aparecen aquí."], list: "Participantes", col: "Ganador", sub: "Suplentes" },
  it: { steps: ["Incolla l’elenco dei partecipanti o i commenti del tuo post.", "Gira la ruota.", "Il vincitore e le eventuali riserve compaiono qui."], list: "Partecipanti", col: "Vincitore", sub: "Riserve" },
  pt: { steps: ["Cole a lista de participantes ou os comentários da sua publicação.", "Gire a roleta.", "O ganhador e os suplentes, se houver, aparecem aqui."], list: "Participantes", col: "Ganhador", sub: "Suplentes" },
  nl: { steps: ["Plak de lijst met deelnemers of de reacties onder je bericht.", "Draai aan het rad.", "De winnaar en eventuele reserves verschijnen hier."], list: "Deelnemers", col: "Winnaar", sub: "Reserves" },
  pl: { steps: ["Wklej listę uczestników albo komentarze spod swojego posta.", "Zakręć kołem.", "Zwycięzca i ewentualni rezerwowi pojawią się tutaj."], list: "Uczestnicy", col: "Zwycięzca", sub: "Rezerwowi" },
  tr: { steps: ["Katılımcı listesini ya da gönderinizin yorumlarını yapıştırın.", "Çarkı çevirin.", "Kazanan ve varsa yedekler burada görünür."], list: "Katılımcılar", col: "Kazanan", sub: "Yedekler" },
  zh: { steps: ["粘贴参与者名单，或你帖子下的评论。", "转动转盘。", "中奖者和候补（如有）会显示在这里。"], list: "参与者", col: "中奖者", sub: "候补" },
};

const YESNO: KindTable = {
  en: { steps: ["Type your question, if you like.", "Spin the wheel.", "The answer shows up here."], list: "Your question", col: "Answer", sub: "Question", results: "Answers", wait: "Your answers will show here." },
  fr: { steps: ["Posez votre question, si vous le souhaitez.", "Lancez la roue.", "La réponse s’affiche ici."], list: "Votre question", col: "Réponse", sub: "Question", results: "Réponses", wait: "Vos réponses s’afficheront ici." },
  de: { steps: ["Stell deine Frage, wenn du magst.", "Dreh das Rad.", "Die Antwort erscheint hier."], list: "Deine Frage", col: "Antwort", sub: "Frage", results: "Antworten", wait: "Deine Antworten erscheinen hier." },
  es: { steps: ["Escribe tu pregunta, si quieres.", "Gira la ruleta.", "La respuesta aparece aquí."], list: "Tu pregunta", col: "Respuesta", sub: "Pregunta", results: "Respuestas", wait: "Tus respuestas aparecerán aquí." },
  it: { steps: ["Scrivi la tua domanda, se vuoi.", "Gira la ruota.", "La risposta compare qui."], list: "La tua domanda", col: "Risposta", sub: "Domanda", results: "Risposte", wait: "Le tue risposte compariranno qui." },
  pt: { steps: ["Escreva sua pergunta, se quiser.", "Gire a roleta.", "A resposta aparece aqui."], list: "Sua pergunta", col: "Resposta", sub: "Pergunta", results: "Respostas", wait: "Suas respostas aparecem aqui." },
  nl: { steps: ["Typ je vraag, als je wilt.", "Draai aan het rad.", "Het antwoord verschijnt hier."], list: "Je vraag", col: "Antwoord", sub: "Vraag", results: "Antwoorden", wait: "Je antwoorden verschijnen hier." },
  pl: { steps: ["Wpisz swoje pytanie, jeśli chcesz.", "Zakręć kołem.", "Odpowiedź pojawi się tutaj."], list: "Twoje pytanie", col: "Odpowiedź", sub: "Pytanie", results: "Odpowiedzi", wait: "Tutaj pojawią się Twoje odpowiedzi." },
  tr: { steps: ["İsterseniz sorunuzu yazın.", "Çarkı çevirin.", "Cevap burada görünür."], list: "Sorunuz", col: "Cevap", sub: "Soru", results: "Cevaplar", wait: "Cevaplarınız burada görünecek." },
  zh: { steps: ["输入你的问题（可不填）。", "转动转盘。", "答案会显示在这里。"], list: "你的问题", col: "答案", sub: "问题", results: "答案", wait: "你的答案会显示在这里。" },
};

const COIN: KindTable = {
  en: { steps: ["Call a side, if you like.", "Flip the coin.", "The result shows up here."], list: "Your call", col: "Result", results: "Flips", wait: "Your flips will show here.", trust: "Exactly 50/50: each flip is drawn by your browser. Nothing is saved or sent." },
  fr: { steps: ["Pariez sur un côté, si vous le souhaitez.", "Lancez la pièce.", "Le résultat s’affiche ici."], list: "Votre pari", col: "Résultat", results: "Lancers", wait: "Vos lancers s’afficheront ici.", trust: "Exactement 50/50\u202F: chaque lancer est tiré par votre navigateur. Rien n’est enregistré ni envoyé." },
  de: { steps: ["Tipp auf eine Seite, wenn du magst.", "Wirf die Münze.", "Das Ergebnis erscheint hier."], list: "Dein Tipp", col: "Ergebnis", results: "Würfe", wait: "Deine Würfe erscheinen hier.", trust: "Genau 50/50: Jeder Wurf wird von deinem Browser ausgelost. Nichts wird gespeichert oder gesendet." },
  es: { steps: ["Apuesta por un lado, si quieres.", "Lanza la moneda.", "El resultado aparece aquí."], list: "Tu apuesta", col: "Resultado", results: "Lanzamientos", wait: "Tus lanzamientos aparecerán aquí.", trust: "Exactamente 50/50: tu navegador sortea cada lanzamiento. No se guarda ni se envía nada." },
  it: { steps: ["Scegli un lato, se vuoi.", "Lancia la moneta.", "Il risultato compare qui."], list: "La tua scelta", col: "Risultato", results: "Lanci", wait: "I tuoi lanci appariranno qui.", trust: "Esattamente 50/50: ogni lancio è estratto dal tuo browser. Niente viene salvato o inviato." },
  pt: { steps: ["Aposte em um lado, se quiser.", "Lance a moeda.", "O resultado aparece aqui."], list: "Sua aposta", col: "Resultado", results: "Lançamentos", wait: "Seus lançamentos aparecem aqui.", trust: "Exatamente 50/50: cada lançamento é sorteado pelo seu navegador. Nada é salvo nem enviado." },
  nl: { steps: ["Kies een kant, als je wilt.", "Gooi de munt op.", "De uitslag verschijnt hier."], list: "Jouw keuze", col: "Uitslag", results: "Worpen", wait: "Je worpen verschijnen hier.", trust: "Precies 50/50: elke worp wordt door je browser getrokken. Er wordt niets bewaard of verstuurd." },
  pl: { steps: ["Obstaw stronę, jeśli chcesz.", "Rzuć monetą.", "Wynik pojawi się tutaj."], list: "Twój typ", col: "Wynik", results: "Rzuty", wait: "Tutaj pojawią się Twoje rzuty.", trust: "Dokładnie 50/50: każdy rzut losuje Twoja przeglądarka. Nic nie jest zapisywane ani wysyłane." },
  tr: { steps: ["İsterseniz bir taraf seçin.", "Parayı atın.", "Sonuç burada görünür."], list: "Tahmininiz", col: "Sonuç", results: "Atışlar", wait: "Atışlarınız burada görünecek.", trust: "Tam olarak 50/50: her atışı tarayıcınız belirler. Hiçbir şey kaydedilmez ya da gönderilmez." },
  zh: { steps: ["想猜的话，先选一面。", "抛硬币。", "结果会显示在这里。"], list: "你的猜测", col: "结果", results: "抛掷记录", wait: "你的抛掷结果会显示在这里。", trust: "正反面各占 50%：每次结果都由你的浏览器抽取，不会保存或上传任何内容。" },
};

const BOTTLE: KindTable = {
  en: { steps: ["Write the players’ names, one per line.", "Spin the bottle.", "The player it points at shows up here."], list: "Players", col: "Player", results: "Spins", wait: "Who the bottle chose will show here.", trust: "Every player has the same chance, drawn by your browser before the bottle turns." },
  fr: { steps: ["Écrivez les prénoms des joueurs, un par ligne.", "Tournez la bouteille.", "Le joueur désigné s’affiche ici."], list: "Joueurs", col: "Joueur", results: "Tours", wait: "Les joueurs désignés s’afficheront ici.", trust: "Chaque joueur a la même chance, tirée par votre navigateur avant que la bouteille ne tourne." },
  de: { steps: ["Schreib die Namen der Mitspieler auf, einen pro Zeile.", "Dreh die Flasche.", "Auf wen sie zeigt, erscheint hier."], list: "Mitspieler", col: "Spieler", results: "Runden", wait: "Auf wen die Flasche zeigt, erscheint hier.", trust: "Alle haben die gleiche Chance: Dein Browser lost aus, bevor sich die Flasche dreht." },
  es: { steps: ["Escribe los nombres de los jugadores, uno por línea.", "Gira la botella.", "El jugador señalado aparece aquí."], list: "Jugadores", col: "Jugador", results: "Turnos", wait: "Los jugadores señalados aparecerán aquí.", trust: "Todos tienen la misma probabilidad: tu navegador sortea antes de que gire la botella." },
  it: { steps: ["Scrivi i nomi dei giocatori, uno per riga.", "Gira la bottiglia.", "Il giocatore indicato compare qui."], list: "Giocatori", col: "Giocatore", results: "Turni", wait: "I giocatori indicati compariranno qui.", trust: "Tutti hanno la stessa probabilità: il tuo browser estrae prima che la bottiglia giri." },
  pt: { steps: ["Escreva os nomes dos jogadores, um por linha.", "Gire a garrafa.", "O jogador apontado aparece aqui."], list: "Jogadores", col: "Jogador", results: "Rodadas", wait: "Os jogadores apontados aparecem aqui.", trust: "Todos têm a mesma chance: seu navegador sorteia antes de a garrafa girar." },
  nl: { steps: ["Typ de namen van de spelers, één per regel.", "Draai aan de fles.", "Naar wie de fles wijst, verschijnt hier."], list: "Spelers", col: "Speler", results: "Beurten", wait: "Naar wie de fles wees, verschijnt hier.", trust: "Iedereen heeft dezelfde kans: je browser trekt voordat de fles draait." },
  pl: { steps: ["Wpisz imiona graczy, jedno w wierszu.", "Zakręć butelką.", "Wskazany gracz pojawi się tutaj."], list: "Gracze", col: "Gracz", results: "Kolejki", wait: "Tutaj pojawią się wskazani gracze.", trust: "Każdy ma taką samą szansę: przeglądarka losuje, zanim butelka się zakręci." },
  tr: { steps: ["Oyuncuların isimlerini her satıra bir tane gelecek şekilde yazın.", "Şişeyi çevirin.", "Şişenin gösterdiği oyuncu burada görünür."], list: "Oyuncular", col: "Oyuncu", results: "Turlar", wait: "Şişenin seçtiği oyuncular burada görünecek.", trust: "Herkesin şansı eşit: şişe dönmeden önce seçimi tarayıcınız yapar." },
  zh: { steps: ["输入玩家名字，每行一个。", "转动瓶子。", "瓶口指向的玩家会显示在这里。"], list: "玩家", col: "玩家", results: "记录", wait: "瓶口指向的玩家会显示在这里。", trust: "每位玩家机会均等：瓶子转动前，由你的浏览器抽取。" },
};

/** The list's title and the file's column for the names (their steps are the home's). */
const NAMES: Record<BoardLang, { list: string; col: string }> = {
  en: { list: "Entries", col: "Winner" },
  fr: { list: "Entrées", col: "Gagnant" },
  de: { list: "Einträge", col: "Gewinner" },
  es: { list: "Entradas", col: "Ganador" },
  it: { list: "Voci", col: "Vincitore" },
  pt: { list: "Entradas", col: "Vencedor" },
  nl: { list: "Deelnemers", col: "Winnaar" },
  pl: { list: "Uczestnicy", col: "Zwycięzca" },
  tr: { list: "Katılımcılar", col: "Kazanan" },
  zh: { list: "名单", col: "中奖者" },
};

const KINDS: Record<Exclude<BoardKind, "names">, KindTable> = {
  options: OPTIONS, themed: THEMED, numbers: NUMBERS, classroom: CLASSROOM, giveaway: GIVEAWAY, yesno: YESNO, coin: COIN, bottle: BOTTLE,
};

const boardLang = (lang?: string): BoardLang => {
  const l = (lang ?? "en").split("-")[0].toLowerCase();
  return (l in NAMES ? l : "en") as BoardLang;
};

/** What the board says for this kind of tool, in this language (English where the page's language has none). */
export const boardKindWords = (kind: BoardKind, lang?: string): BoardKindWords => {
  const l = boardLang(lang);
  if (kind === "names") return { steps: boardWords(l).steps, ...NAMES[l] };
  return KINDS[kind][l];
};
