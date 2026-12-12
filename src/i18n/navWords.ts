// Words of the top bar and of the "More tools" panel, in the 22 languages:
// the headings of the families, one line under each tool, the shorter labels
// of the bar's pills and the one or two words of the phone's shortcuts.
// The tools' full labels stay where they were (lib/i18n.ts, i18n/ui/*.ts and,
// for the tools a few languages have, i18n/nav.ts).
import type { ToolIconName } from '@/components/ToolIcon';

/** The tools present in every language. */
export type CommonTool =
  | 'wheel' | 'weighted' | 'names' | 'number' | 'yesno' | 'coin' | 'decision'
  | 'classroom' | 'truth' | 'bottle' | 'party' | 'giveaway';

export interface NavWords {
  /** Headings of the panel: draw, decide, groups, games, giveaways. */
  fam: [string, string, string, string, string];
  /** One line under each tool: what it does, in the visitor's words. */
  sub: Record<CommonTool, string>;
  /** Label in the bar, where the menu's label is long (18 characters at most). */
  bar?: Partial<Record<ToolIconName, string>>;
  /** One or two words under the glyph, in the phone's row of shortcuts. */
  tiny?: Partial<Record<ToolIconName, string>>;
  /** A label of the menu written here instead of lib/i18n.ts (English: sentence case). */
  label?: Partial<Record<ToolIconName, string>>;
}

export const NAV_WORDS: Record<string, NavWords> = {
  en: {
    fam: ['Wheels', 'Decisions', 'Groups', 'Games', 'Giveaways'],
    sub: {
      wheel: 'Any list, one random pick', weighted: 'Set the odds of each slice', names: 'Pick a name at random',
      number: 'Random numbers, any range', yesno: 'One spin, one answer', coin: 'Heads or tails, instantly',
      decision: 'Can’t choose? Let it pick', classroom: 'Pick a student at random', truth: 'Questions and dares to spin',
      bottle: 'The party classic, online', party: 'Party games on a wheel', giveaway: 'Draw a winner from a list',
    },
    label: {
      wheel: 'Spin the wheel', names: 'Wheel of names', yesno: 'Yes or no wheel', coin: 'Coin flip', decision: 'Decision wheel',
      number: 'Number picker', giveaway: 'Giveaway picker', classroom: 'Classroom picker', truth: 'Truth or dare',
      party: 'Party wheel', bottle: 'Spin the bottle',
    },
    bar: { weighted: 'Percentage wheel' },
    tiny: { weighted: 'Percentages', yesno: 'Yes / no', giveaway: 'Giveaway' },
  },
  fr: {
    fam: ['Tirages', 'Décisions', 'Groupes', 'Jeux', 'Concours'],
    sub: {
      wheel: 'Une liste, un nom au hasard', weighted: 'Un pourcentage par part', names: 'Des prénoms sur une roue',
      number: 'Des numéros tirés au sort', yesno: 'Une question, une réponse', coin: 'Une pièce lancée en ligne',
      decision: 'Pour trancher sans débat', classroom: 'Un élève désigné au hasard', truth: 'Des questions et des défis',
      bottle: 'Le classique des soirées', party: 'Jeux et défis de soirée', giveaway: 'Tirez au sort votre gagnant',
    },
    bar: { weighted: 'Roue pourcentage' },
    tiny: { weighted: 'Pourcentage', yesno: 'Oui / non', giveaway: 'Concours' },
  },
  es: {
    fam: ['Ruletas', 'Decisiones', 'Grupos', 'Juegos', 'Sorteos'],
    sub: {
      wheel: 'Una lista, un nombre al azar', weighted: 'Un porcentaje por opción', names: 'Elige un nombre al azar',
      number: 'Números sorteados al azar', yesno: 'Una pregunta, una respuesta', coin: 'Lanza una moneda en línea',
      decision: 'Para cuando no te decides', classroom: 'Para preguntar en clase', truth: 'Preguntas y retos',
      bottle: 'El clásico de las fiestas', party: 'Juegos y retos de fiesta', giveaway: 'Elige al ganador al azar',
    },
    bar: { weighted: 'Ruleta porcentajes' },
    tiny: { weighted: 'Porcentajes', yesno: 'Sí / no', names: 'Nombres' },
  },
  pt: {
    fam: ['Roletas', 'Decisões', 'Grupos', 'Jogos', 'Sorteios'],
    sub: {
      wheel: 'Uma lista, um nome sorteado', weighted: 'Uma porcentagem por opção', names: 'Sorteie um nome da lista',
      number: 'Números sorteados na hora', yesno: 'Uma pergunta, uma resposta', coin: 'Jogue uma moeda online',
      decision: 'Para quando bate a dúvida', classroom: 'Um aluno sorteado na hora', truth: 'Perguntas e desafios',
      bottle: 'O clássico das festas', party: 'Jogos e desafios de festa', giveaway: 'Sorteie o ganhador da lista',
    },
    bar: { weighted: 'Roleta porcentagem' },
    tiny: { weighted: 'Porcentagem', yesno: 'Sim / não', names: 'Nomes' },
  },
  de: {
    fam: ['Glücksräder', 'Entscheidungen', 'Gruppen', 'Spiele', 'Gewinnspiele'],
    sub: {
      wheel: 'Eine Liste, ein Gewinner', weighted: 'Ein Prozentwert pro Feld', names: 'Einen Namen auslosen',
      number: 'Zahlen im Wunschbereich', yesno: 'Eine Frage, eine Antwort', coin: 'Kopf oder Zahl, sofort',
      decision: 'Wenn die Wahl schwerfällt', classroom: 'Wer kommt dran?', truth: 'Fragen und Aufgaben',
      bottle: 'Der Partyklassiker, online', party: 'Partyspiele am Rad', giveaway: 'Gewinner fair auslosen',
    },
    bar: { weighted: 'Prozentrad', names: 'Namenrad' },
    tiny: { weighted: 'Prozent', yesno: 'Ja / Nein', names: 'Namen' },
  },
  it: {
    fam: ['Ruote', 'Decisioni', 'Gruppi', 'Giochi', 'Giveaway'],
    sub: {
      wheel: 'Una lista, un nome a caso', weighted: 'Una percentuale per spicchio', names: 'Estrai un nome a caso',
      number: 'Numeri estratti a caso', yesno: 'Una domanda, una risposta', coin: 'Lancia una moneta online',
      decision: 'Quando non sai scegliere', classroom: 'Chi viene interrogato?', truth: 'Domande e sfide',
      bottle: 'Il classico delle feste', party: 'Giochi e sfide per la serata', giveaway: 'Estrai il vincitore',
    },
    bar: { weighted: 'Ruota percentuali' },
    tiny: { weighted: 'Percentuali', yesno: 'Sì / no', names: 'Nomi' },
  },
  ja: {
    fam: ['ルーレット', '決める', 'グループ', 'ゲーム', 'プレゼント企画'],
    sub: {
      wheel: 'リストからランダムに1つ', weighted: '項目ごとに当たる確率を設定', names: '名前をランダムに選ぶ',
      number: '範囲を決めて数字を抽選', yesno: '質問ひとつ、答えひとつ', coin: '表か裏か、すぐに決まる',
      decision: '迷ったときはおまかせ', classroom: '生徒をランダムに指名', truth: '質問とお題で盛り上がる',
      bottle: 'パーティーの定番ゲーム', party: '飲み会やパーティーのお題', giveaway: '当選者を公平に抽選',
    },
    tiny: { number: '乱数' },
  },
  ko: {
    fam: ['돌림판', '결정', '그룹', '게임', '경품 추첨'],
    sub: {
      wheel: '목록에서 하나를 무작위로', weighted: '항목마다 확률을 설정', names: '이름을 무작위로 뽑기',
      number: '범위를 정해 숫자 추첨', yesno: '질문 하나, 답 하나', coin: '앞면 또는 뒷면, 바로 결정',
      decision: '고민될 땐 돌림판에게', classroom: '발표할 학생을 무작위로', truth: '질문과 미션으로 즐기기',
      bottle: '파티의 단골 게임', party: '모임을 살리는 게임과 벌칙', giveaway: '당첨자를 공정하게 추첨',
    },
  },
  zh: {
    fam: ['转盘', '做决定', '小组', '游戏', '抽奖活动'],
    sub: {
      wheel: '输入名单，随机选一个', weighted: '为每个选项设置概率', names: '随机抽取一个名字',
      number: '设定范围，随机抽号', yesno: '一个问题，一个答案', coin: '正面还是反面，马上揭晓',
      decision: '拿不定主意时让它选', classroom: '随机抽一名学生回答', truth: '真心话和大冒险题目',
      bottle: '聚会经典游戏', party: '聚会游戏和小挑战', giveaway: '公平抽出中奖者',
    },
    tiny: { wheel: '转盘' },
  },
  ru: {
    fam: ['Жребий', 'Решения', 'Группы', 'Игры', 'Розыгрыши'],
    sub: {
      wheel: 'Список — и случайный выбор', weighted: 'Шансы задаёте вы', names: 'Случайное имя из списка',
      number: 'Числа в нужном диапазоне', yesno: 'Один вопрос — один ответ', coin: 'Монетка онлайн',
      decision: 'Когда трудно выбрать', classroom: 'Случайный ученик', truth: 'Вопросы и задания',
      bottle: 'Классика любой вечеринки', party: 'Игры для компании', giveaway: 'Честный выбор победителя',
    },
    bar: { teams: 'Деление на команды' },
    tiny: { teams: 'Команды', number: 'Числа' },
  },
  pl: {
    fam: ['Losowanie', 'Decyzje', 'Grupy', 'Gry', 'Konkursy'],
    sub: {
      wheel: 'Lista i jeden losowy wybór', weighted: 'Własna szansa każdego pola', names: 'Wylosuj imię z listy',
      number: 'Liczby z wybranego zakresu', yesno: 'Pytanie i szybka odpowiedź', coin: 'Orzeł czy reszka, od razu',
      decision: 'Gdy trudno się zdecydować', classroom: 'Kto idzie do odpowiedzi?', truth: 'Pytania i wyzwania',
      bottle: 'Klasyk każdej imprezy', party: 'Gry i zadania na imprezę', giveaway: 'Uczciwe losowanie zwycięzcy',
    },
    tiny: { santa: 'Mikołajki', teams: 'Drużyny', number: 'Liczby' },
  },
  tr: {
    fam: ['Çarklar', 'Kararlar', 'Gruplar', 'Oyunlar', 'Çekilişler'],
    sub: {
      wheel: 'Listeden rastgele bir seçim', weighted: 'Her dilime kendi şansı', names: 'Listeden rastgele bir isim',
      number: 'Seçtiğiniz aralıkta sayılar', yesno: 'Bir soru, bir cevap', coin: 'Anında yazı mı tura mı',
      decision: 'Karar veremediğinizde', classroom: 'Rastgele bir öğrenci', truth: 'Sorular ve görevler',
      bottle: 'Partilerin klasiği', party: 'Parti oyunları ve görevler', giveaway: 'Kazananı adil şekilde seçin',
    },
    bar: { truth: 'Doğruluk cesaret' },
    tiny: { teams: 'Takımlar', number: 'Sayılar' },
  },
  nl: {
    fam: ['Raderen', 'Beslissingen', 'Groepen', 'Spellen', 'Winacties'],
    sub: {
      wheel: 'Een lijst, één winnaar', weighted: 'Een eigen kans per vak', names: 'Kies willekeurig een naam',
      number: 'Getallen uit jouw bereik', yesno: 'Eén vraag, één antwoord', coin: 'Gooi online een muntje op',
      decision: 'Als je niet kunt kiezen', classroom: 'Wie krijgt de beurt?', truth: 'Vragen en opdrachten',
      bottle: 'De klassieker op elk feest', party: 'Spellen en opdrachten', giveaway: 'Eerlijk een winnaar trekken',
    },
    tiny: { santa: 'Lootjes', teams: 'Teams', number: 'Getallen' },
  },
  id: {
    fam: ['Roda', 'Keputusan', 'Kelompok', 'Permainan', 'Giveaway'],
    sub: {
      wheel: 'Pilih acak dari daftar Anda', weighted: 'Atur peluang tiap pilihan', names: 'Pilih satu nama secara acak',
      number: 'Angka acak dari rentang Anda', yesno: 'Satu tanya, satu jawaban', coin: 'Angka atau gambar, seketika',
      decision: 'Saat sulit memilih', classroom: 'Tunjuk murid secara acak', truth: 'Pertanyaan dan tantangan',
      bottle: 'Permainan klasik saat kumpul', party: 'Permainan seru untuk pesta', giveaway: 'Undi pemenang dengan adil',
    },
    tiny: { teams: 'Kelompok' },
  },
  vi: {
    fam: ['Vòng quay', 'Quyết định', 'Nhóm', 'Trò chơi', 'Minigame'],
    sub: {
      wheel: 'Chọn ngẫu nhiên từ danh sách', weighted: 'Mỗi ô một tỉ lệ riêng', names: 'Chọn ngẫu nhiên một cái tên',
      number: 'Quay số trong khoảng tùy ý', yesno: 'Một câu hỏi, một câu trả lời', coin: 'Sấp hay ngửa, biết ngay',
      decision: 'Khi bạn khó chọn', classroom: 'Gọi ngẫu nhiên một học sinh', truth: 'Câu hỏi và thử thách',
      bottle: 'Trò chơi tiệc tùng kinh điển', party: 'Trò chơi và thử thách vui', giveaway: 'Chọn người thắng công bằng',
    },
    bar: { teams: 'Chia nhóm' },
    tiny: { teams: 'Chia nhóm', number: 'Quay số' },
  },
  ar: {
    fam: ['العجلات', 'القرارات', 'المجموعات', 'الألعاب', 'المسابقات'],
    sub: {
      wheel: 'قائمة واحدة واختيار عشوائي', weighted: 'نسبة خاصة لكل خيار', names: 'اختيار اسم عشوائي',
      number: 'أرقام ضمن النطاق الذي تحدده', yesno: 'سؤال واحد وجواب واحد', coin: 'صورة أم كتابة في لحظة',
      decision: 'عندما يصعب الاختيار', classroom: 'طالب عشوائي من القائمة', truth: 'أسئلة وتحديات',
      bottle: 'لعبة السهرات المعروفة', party: 'ألعاب وتحديات للسهرة', giveaway: 'اختيار الفائز بنزاهة',
    },
  },
  th: {
    fam: ['วงล้อ', 'ตัดสินใจ', 'กลุ่ม', 'เกม', 'แจกของรางวัล'],
    sub: {
      wheel: 'ใส่รายชื่อ แล้วสุ่มหนึ่งรายการ', weighted: 'กำหนดโอกาสให้แต่ละช่อง', names: 'สุ่มเลือกหนึ่งชื่อ',
      number: 'สุ่มเลขในช่วงที่กำหนด', yesno: 'หนึ่งคำถาม หนึ่งคำตอบ', coin: 'หัวหรือก้อย รู้ผลทันที',
      decision: 'เมื่อเลือกไม่ถูก', classroom: 'สุ่มเรียกนักเรียนหนึ่งคน', truth: 'คำถามและคำท้า',
      bottle: 'เกมคลาสสิกในวงปาร์ตี้', party: 'เกมและคำท้าสำหรับปาร์ตี้', giveaway: 'สุ่มผู้โชคดีอย่างยุติธรรม',
    },
  },
  hi: {
    fam: ['व्हील', 'फ़ैसले', 'ग्रुप', 'गेम', 'गिवअवे'],
    sub: {
      wheel: 'एक सूची, एक रैंडम चुनाव', weighted: 'हर विकल्प का अपना चांस', names: 'रैंडम तरीके से एक नाम',
      number: 'अपनी रेंज में रैंडम नंबर', yesno: 'एक सवाल, एक जवाब', coin: 'हेड या टेल, तुरंत',
      decision: 'जब चुनना मुश्किल हो', classroom: 'रैंडम तरीके से एक छात्र', truth: 'सवाल और चुनौतियाँ',
      bottle: 'पार्टी का पुराना खेल', party: 'पार्टी के खेल और डेयर', giveaway: 'विजेता का निष्पक्ष चुनाव',
    },
  },
  uk: {
    fam: ['Жереб', 'Рішення', 'Групи', 'Ігри', 'Розіграші'],
    sub: {
      wheel: 'Один зі списку навмання', weighted: 'Шанси задаєте ви', names: 'Випадкове ім’я зі списку',
      number: 'Числа з вашого діапазону', yesno: 'Питання — і відповідь', coin: 'Орел чи решка онлайн',
      decision: 'Коли важко обрати', classroom: 'Випадковий учень', truth: 'Запитання і завдання',
      bottle: 'Класика будь-якої вечірки', party: 'Ігри для компанії', giveaway: 'Чесний вибір переможця',
    },
    tiny: { wheel: 'Колесо' },
  },
  sv: {
    fam: ['Hjul', 'Beslut', 'Grupper', 'Spel', 'Utlottningar'],
    sub: {
      wheel: 'En lista, ett slumpat val', weighted: 'Egen chans för varje fält', names: 'Slumpa fram ett namn',
      number: 'Tal i valfritt intervall', yesno: 'En fråga, ett svar', coin: 'Krona eller klave direkt',
      decision: 'När du inte kan välja', classroom: 'Slumpa fram en elev', truth: 'Frågor och utmaningar',
      bottle: 'Festklassikern, online', party: 'Lekar och utmaningar', giveaway: 'Lotta fram en vinnare',
    },
  },
  cs: {
    fam: ['Losování', 'Rozhodování', 'Skupiny', 'Hry', 'Soutěže'],
    sub: {
      wheel: 'Jeden seznam, jeden los', weighted: 'Vlastní šance každé volby', names: 'Vylosujte jméno ze seznamu',
      number: 'Čísla ze zvoleného rozsahu', yesno: 'Jedna otázka, jedna odpověď', coin: 'Panna, nebo orel? Hned.',
      decision: 'Když si nemůžete vybrat', classroom: 'Kdo půjde k tabuli?', truth: 'Otázky a úkoly',
      bottle: 'Klasika každé párty', party: 'Hry a úkoly na večírek', giveaway: 'Férové losování výherce',
    },
  },
  ro: {
    fam: ['Roți', 'Decizii', 'Grupuri', 'Jocuri', 'Concursuri'],
    sub: {
      wheel: 'O listă, un nume extras', weighted: 'Șanse setate de tine', names: 'Extrage un nume din listă',
      number: 'Numere din intervalul ales', yesno: 'O întrebare, un răspuns', coin: 'Dă cu banul online',
      decision: 'Când nu te poți hotărî', classroom: 'Cine iese la tablă?', truth: 'Întrebări și provocări',
      bottle: 'Clasicul petrecerilor', party: 'Jocuri și provocări', giveaway: 'Alege corect câștigătorul',
    },
  },
};
