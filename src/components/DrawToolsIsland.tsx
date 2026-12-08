import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Copy, Check, Link2, Upload, Trash2, Minus, Plus, Printer } from "lucide-react";
import { ActBar, actWords } from "@/components/WheelActions";
import {
  cryptoRng, parseNames, countDuplicates, withoutDuplicates, shuffled, teamSizes, dealTeams,
  checkNumbers, drawNumbers, encodeResult, decodeResult, resultCodeFromHash, resultAsText,
  RESULT_PARAM, LIST_MAX, NUMBERS_MAX,
  type SharedResult, type TeamsBy, type NumbersError,
} from "@/lib/groupDraw";
import { readListFile } from "@/lib/importList";

/**
 * Three draws that are not a wheel, one per page:
 *  - "teams": a list of names dealt into teams of equal size;
 *  - "order": a list of names in a random order of passage;
 *  - "numbers": whole numbers between two bounds.
 * The result is drawn first (lib/groupDraw.ts, Web Crypto), then shown name
 * by name: the animation reveals it, it does not decide it.
 *
 * The list is kept in this browser and follows the visitor from one of these
 * tools to the other. A result can be copied as text or as a link that holds
 * the result itself after the # sign.
 */
export type DrawTool = "teams" | "order" | "numbers";

interface Ui {
  names: string; count: (n: number) => string; placeholder: string; tooMany: string;
  importFile: string; dedupe: (n: number) => string; clear: string;
  byCount: string; bySize: string; settings: string; fewer: string; more: string;
  captains: string; team: (i: number) => string; captain: string;
  teamsSummary: (n: number, sizes: number[]) => string;
  orderSummary: (n: number) => string;
  numbersSummary: (count: number, min: number, max: number, unique: boolean) => string;
  launch: Record<DrawTool, string>; again: Record<DrawTool, string>;
  from: string; to: string; howMany: string; unique: string; sort: string;
  presets: string; span: (lo: number, hi: number) => string;
  errors: Record<NumbersError, string>;
  needTwo: string;
  copy: string; copied: string; link: string; linkCopied: string; linkTooLong: string; print: string;
  drawnAt: (d: string) => string; shared: string; ownDraw: string;
  orderHint: string; privacy: string; colon: string; locale: string;
  importFailed: string;
  examples: string[];
}

const UI: Record<string, Ui> = {
  en: {
    names: "Your names", count: (n) => `${n} ${n === 1 ? "name" : "names"}`, placeholder: "One name per line", tooMany: `The list stops at ${LIST_MAX} names.`,
    importFile: "Import", dedupe: (n) => `Remove ${n} ${n === 1 ? "duplicate" : "duplicates"}`, clear: "Clear",
    byCount: "Number of teams", bySize: "People per team", settings: "How to split the group", fewer: "One fewer", more: "One more",
    captains: "Name a captain for each team", team: (i) => `Team ${i + 1}`, captain: "captain",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} names · ${sizes.length} ${sizes.length === 1 ? "team" : "teams"} ${even ? `of ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "name" : "names"} to put in order`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "number" : "numbers"} between ${min} and ${max}${unique && count > 1 ? ", no repeats" : ""}`,
    launch: { teams: "Make the teams", order: "Shuffle the list", numbers: "Draw the numbers" },
    again: { teams: "Make new teams", order: "Shuffle again", numbers: "Draw again" },
    from: "From", to: "To", howMany: "How many", unique: "No repeats", sort: "Sort from lowest to highest",
    presets: "Common ranges", span: (lo, hi) => `${lo} to ${hi}`,
    errors: {
      range: "Enter two whole numbers, the first one lower than the second.",
      count: `Between 1 and ${NUMBERS_MAX} numbers per draw.`,
      unique: "This range does not hold enough numbers for a draw with no repeats.",
    },
    needTwo: "Add at least 2 names.",
    copy: "Copy", copied: "Copied", link: "Copy link", linkCopied: "Link copied", linkTooLong: "Too long for a link: copy the text instead.", print: "Print",
    drawnAt: (d) => `Drawn on ${d}`, shared: "Result opened from a link", ownDraw: "Make my own draw",
    orderHint: "The list as you typed it. Shuffle it to get the order of passage.",
    privacy: "Your names stay in this browser: nothing is sent.", colon: ": ", locale: "en",
    importFailed: "This file could not be read. Try a .txt, .csv or .xlsx file.",
    examples: ["Olivia", "Liam", "Emma", "Noah", "Ava", "Elijah", "Mia", "Lucas", "Sofia", "Mateo", "Zoe", "Leo"],
  },
  fr: {
    names: "Vos noms", count: (n) => `${n} ${n === 1 ? "nom" : "noms"}`, placeholder: "Un nom par ligne", tooMany: `La liste s'arrête à ${LIST_MAX} noms.`,
    importFile: "Importer", dedupe: (n) => `Retirer ${n} ${n === 1 ? "doublon" : "doublons"}`, clear: "Effacer",
    byCount: "Nombre d'équipes", bySize: "Personnes par équipe", settings: "Façon de répartir le groupe", fewer: "Un de moins", more: "Un de plus",
    captains: "Désigner un capitaine par équipe", team: (i) => `Équipe ${i + 1}`, captain: "capitaine",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} noms · ${sizes.length} ${sizes.length === 1 ? "équipe" : "équipes"} ${even ? `de ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "nom" : "noms"} à mettre dans l'ordre`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "nombre" : "nombres"} entre ${min} et ${max}${unique && count > 1 ? ", sans doublon" : ""}`,
    launch: { teams: "Former les équipes", order: "Tirer l'ordre de passage", numbers: "Tirer les nombres" },
    again: { teams: "Refaire les équipes", order: "Tirer un nouvel ordre", numbers: "Tirer à nouveau" },
    from: "De", to: "À", howMany: "Combien", unique: "Sans doublon", sort: "Trier du plus petit au plus grand",
    presets: "Intervalles courants", span: (lo, hi) => `${lo} à ${hi}`,
    errors: {
      range: "Indiquez deux nombres entiers, le premier plus petit que le second.",
      count: `Entre 1 et ${NUMBERS_MAX} nombres par tirage.`,
      unique: "Cet intervalle ne contient pas assez de nombres pour un tirage sans doublon.",
    },
    needTwo: "Ajoutez au moins 2 noms.",
    copy: "Copier", copied: "Copié", link: "Copier le lien", linkCopied: "Lien copié", linkTooLong: "Liste trop longue pour un lien : copiez le texte.", print: "Imprimer",
    drawnAt: (d) => `Tirage du ${d}`, shared: "Résultat reçu par lien", ownDraw: "Faire mon tirage",
    orderHint: "La liste telle que vous l'avez saisie. Lancez le tirage pour obtenir l'ordre de passage.",
    privacy: "Vos noms restent dans ce navigateur : rien n'est envoyé.", colon: " : ", locale: "fr",
    importFailed: "Ce fichier n'a pas pu être lu. Essayez un fichier .txt, .csv ou .xlsx.",
    examples: ["Léa", "Hugo", "Inès", "Noah", "Chloé", "Louis", "Jade", "Adam", "Manon", "Lucas", "Zoé", "Nathan"],
  },
  es: {
    names: "Tus nombres", count: (n) => `${n} ${n === 1 ? "nombre" : "nombres"}`, placeholder: "Un nombre por línea", tooMany: `La lista admite ${LIST_MAX} nombres como máximo.`,
    importFile: "Importar", dedupe: (n) => `Eliminar ${n} ${n === 1 ? "duplicado" : "duplicados"}`, clear: "Borrar",
    byCount: "Número de equipos", bySize: "Personas por equipo", settings: "Cómo repartir el grupo", fewer: "Uno menos", more: "Uno más",
    captains: "Elegir un capitán por equipo", team: (i) => `Equipo ${i + 1}`, captain: "capitán",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} nombres · ${sizes.length} ${sizes.length === 1 ? "equipo" : "equipos"} ${even ? `de ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "nombre" : "nombres"} por ordenar`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "número" : "números"} entre ${min} y ${max}${unique && count > 1 ? ", sin repetir" : ""}`,
    launch: { teams: "Formar los equipos", order: "Sortear el orden", numbers: "Sortear los números" },
    again: { teams: "Formar otros equipos", order: "Sortear otro orden", numbers: "Sortear de nuevo" },
    from: "Desde", to: "Hasta", howMany: "Cuántos", unique: "Sin repetir", sort: "Ordenar de menor a mayor",
    presets: "Rangos habituales", span: (lo, hi) => `${lo} a ${hi}`,
    errors: {
      range: "Escribe dos números enteros, el primero menor que el segundo.",
      count: `Entre 1 y ${NUMBERS_MAX} números por sorteo.`,
      unique: "En este rango no hay suficientes números para un sorteo sin repetir.",
    },
    needTwo: "Añade al menos 2 nombres.",
    copy: "Copiar", copied: "Copiado", link: "Copiar enlace", linkCopied: "Enlace copiado", linkTooLong: "Demasiado largo para un enlace: copia el texto.", print: "Imprimir",
    drawnAt: (d) => `Sorteo del ${d}`, shared: "Resultado abierto desde un enlace", ownDraw: "Hacer mi propio sorteo",
    orderHint: "La lista tal como la has escrito. Sortea el orden para saber quién va primero.",
    privacy: "Tus nombres se quedan en este navegador: no se envía nada.", colon: ": ", locale: "es",
    importFailed: "No se ha podido leer este archivo. Prueba con un archivo .txt, .csv o .xlsx.",
    examples: ["Lucía", "Hugo", "Martina", "Mateo", "Sofía", "Leo", "Valeria", "Daniel", "Paula", "Pablo", "Carmen", "Álvaro"],
  },
  pt: {
    names: "Seus nomes", count: (n) => `${n} ${n === 1 ? "nome" : "nomes"}`, placeholder: "Um nome por linha", tooMany: `A lista aceita no máximo ${LIST_MAX} nomes.`,
    importFile: "Importar", dedupe: (n) => `Remover ${n} ${n === 1 ? "duplicado" : "duplicados"}`, clear: "Limpar",
    byCount: "Número de times", bySize: "Pessoas por time", settings: "Como dividir o grupo", fewer: "Um a menos", more: "Um a mais",
    captains: "Escolher um capitão por time", team: (i) => `Time ${i + 1}`, captain: "capitão",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} nomes · ${sizes.length} ${sizes.length === 1 ? "time" : "times"} ${even ? `de ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "nome" : "nomes"} para embaralhar`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "número" : "números"} entre ${min} e ${max}${unique && count > 1 ? ", sem repetição" : ""}`,
    launch: { teams: "Sortear os times", order: "Embaralhar a lista", numbers: "Sortear os números" },
    again: { teams: "Sortear novos times", order: "Embaralhar de novo", numbers: "Sortear de novo" },
    from: "De", to: "Até", howMany: "Quantos", unique: "Sem repetição", sort: "Ordenar do menor para o maior",
    presets: "Intervalos comuns", span: (lo, hi) => `${lo} a ${hi}`,
    errors: {
      range: "Digite dois números inteiros, o primeiro menor que o segundo.",
      count: `De 1 a ${NUMBERS_MAX} números por sorteio.`,
      unique: "Este intervalo não tem números suficientes para um sorteio sem repetição.",
    },
    needTwo: "Adicione pelo menos 2 nomes.",
    copy: "Copiar", copied: "Copiado", link: "Copiar link", linkCopied: "Link copiado", linkTooLong: "Longo demais para um link: copie o texto.", print: "Imprimir",
    drawnAt: (d) => `Sorteio de ${d}`, shared: "Resultado aberto por um link", ownDraw: "Fazer meu sorteio",
    orderHint: "A lista como você digitou. Embaralhe para definir a ordem.",
    privacy: "Seus nomes ficam neste navegador: nada é enviado.", colon: ": ", locale: "pt-BR",
    importFailed: "Não foi possível ler este arquivo. Tente um arquivo .txt, .csv ou .xlsx.",
    examples: ["Ana", "Lucas", "Júlia", "Pedro", "Mariana", "Gabriel", "Beatriz", "Rafael", "Larissa", "Thiago", "Camila", "Bruno"],
  },
  de: {
    names: "Deine Namen", count: (n) => `${n} ${n === 1 ? "Name" : "Namen"}`, placeholder: "Ein Name pro Zeile", tooMany: `Die Liste fasst höchstens ${LIST_MAX} Namen.`,
    importFile: "Importieren", dedupe: (n) => `${n} ${n === 1 ? "Duplikat" : "Duplikate"} entfernen`, clear: "Leeren",
    byCount: "Anzahl der Teams", bySize: "Personen pro Team", settings: "Aufteilung der Gruppe", fewer: "Eins weniger", more: "Eins mehr",
    captains: "Pro Team einen Kapitän bestimmen", team: (i) => `Team ${i + 1}`, captain: "Kapitän",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      const of = sizes.length === 1 ? `mit ${sizes[0]}` : `mit je ${sizes[0]}`;
      return `${n} Namen · ${sizes.length} ${sizes.length === 1 ? "Team" : "Teams"} ${even ? of : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "Name" : "Namen"} zum Mischen`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "Zahl" : "Zahlen"} zwischen ${min} und ${max}${unique && count > 1 ? ", ohne Wiederholung" : ""}`,
    launch: { teams: "Teams auslosen", order: "Liste mischen", numbers: "Zahlen ziehen" },
    again: { teams: "Neue Teams auslosen", order: "Neu mischen", numbers: "Neu ziehen" },
    from: "Von", to: "Bis", howMany: "Anzahl", unique: "Ohne Wiederholung", sort: "Aufsteigend sortieren",
    presets: "Häufige Bereiche", span: (lo, hi) => `${lo}–${hi}`,
    errors: {
      range: "Gib zwei ganze Zahlen ein, die erste kleiner als die zweite.",
      count: `Zwischen 1 und ${NUMBERS_MAX} Zahlen pro Ziehung.`,
      unique: "Dieser Bereich enthält nicht genug Zahlen für eine Ziehung ohne Wiederholung.",
    },
    needTwo: "Trag mindestens 2 Namen ein.",
    copy: "Kopieren", copied: "Kopiert", link: "Link kopieren", linkCopied: "Link kopiert", linkTooLong: "Zu lang für einen Link: Kopier stattdessen den Text.", print: "Drucken",
    drawnAt: (d) => `Auslosung vom ${d}`, shared: "Ergebnis aus einem Link", ownDraw: "Selbst auslosen",
    orderHint: "Die Liste, wie du sie eingegeben hast. Misch sie, um die Reihenfolge auszulosen.",
    privacy: "Deine Namen bleiben in diesem Browser: Es wird nichts gesendet.", colon: ": ", locale: "de",
    importFailed: "Diese Datei konnte nicht gelesen werden. Versuch es mit einer .txt-, .csv- oder .xlsx-Datei.",
    examples: ["Emma", "Noah", "Mia", "Leon", "Hannah", "Paul", "Lena", "Felix", "Marie", "Jonas", "Clara", "Max"],
  },
  it: {
    names: "I tuoi nomi", count: (n) => `${n} ${n === 1 ? "nome" : "nomi"}`, placeholder: "Un nome per riga", tooMany: `L'elenco può contenere al massimo ${LIST_MAX} nomi.`,
    importFile: "Importa", dedupe: (n) => `Rimuovi ${n} ${n === 1 ? "duplicato" : "duplicati"}`, clear: "Svuota",
    byCount: "Numero di squadre", bySize: "Persone per squadra", settings: "Come dividere il gruppo", fewer: "Uno in meno", more: "Uno in più",
    captains: "Scegli un capitano per squadra", team: (i) => `Squadra ${i + 1}`, captain: "capitano",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} nomi · ${sizes.length} ${sizes.length === 1 ? "squadra" : "squadre"} ${even ? `da ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "nome" : "nomi"} da mettere in ordine`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "numero" : "numeri"} tra ${min} e ${max}${unique && count > 1 ? ", senza ripetizioni" : ""}`,
    launch: { teams: "Crea le squadre", order: "Estrai l'ordine", numbers: "Estrai i numeri" },
    again: { teams: "Crea nuove squadre", order: "Estrai un nuovo ordine", numbers: "Estrai di nuovo" },
    from: "Da", to: "A", howMany: "Quanti", unique: "Senza ripetizioni", sort: "Ordina dal più piccolo al più grande",
    presets: "Intervalli comuni", span: (lo, hi) => `${lo}–${hi}`,
    errors: {
      range: "Inserisci due numeri interi, il primo più piccolo del secondo.",
      count: `Da 1 a ${NUMBERS_MAX} numeri per estrazione.`,
      unique: "Questo intervallo non contiene abbastanza numeri per un'estrazione senza ripetizioni.",
    },
    needTwo: "Aggiungi almeno 2 nomi.",
    copy: "Copia", copied: "Copiato", link: "Copia link", linkCopied: "Link copiato", linkTooLong: "Troppo lungo per un link: copia il testo.", print: "Stampa",
    drawnAt: (d) => `Estrazione del ${d}`, shared: "Risultato aperto da un link", ownDraw: "Fai la tua estrazione",
    orderHint: "L'elenco come l'hai scritto. Estrai l'ordine per sapere chi comincia.",
    privacy: "I tuoi nomi restano in questo browser: non viene inviato nulla.", colon: ": ", locale: "it",
    importFailed: "Impossibile leggere questo file. Prova con un file .txt, .csv o .xlsx.",
    examples: ["Sofia", "Leonardo", "Giulia", "Francesco", "Aurora", "Alessandro", "Ginevra", "Lorenzo", "Alice", "Mattia", "Emma", "Tommaso"],
  },
  // <draw-lang ru> Russian
  // Formal «вы», as on /ru. Plurals: 1, 21, 31… имя; 2–4, 22–24… имени; 0, 5–20, 25–30… имён.
  ru: ((): Ui => {
    const plural = (n: number, one: string, few: string, many: string) => {
      const d = n % 10, h = n % 100;
      return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
    };
    const names = (n: number) => `${n} ${plural(n, "имя", "имени", "имён")}`;
    return {
      names: "Имена", count: names, placeholder: "По одному имени на строку", tooMany: `В списке может быть не больше ${LIST_MAX} имён.`,
      importFile: "Импорт", dedupe: (n) => `Убрать ${n} ${plural(n, "повтор", "повтора", "повторов")}`, clear: "Очистить",
      byCount: "Число команд", bySize: "Человек в команде", settings: "Как разделить группу", fewer: "Уменьшить", more: "Увеличить",
      captains: "Назначить капитанов", team: (i) => `Команда ${i + 1}`, captain: "капитан",
      // "12 имён · 3 команды по 4"; one team needs no size (it holds every name).
      teamsSummary: (n, sizes) => {
        const even = sizes.every((s) => s === sizes[0]);
        const teams = `${sizes.length} ${plural(sizes.length, "команда", "команды", "команд")}`;
        return `${names(n)} · ${teams}${sizes.length === 1 ? "" : even ? ` по ${sizes[0]}` : ` (${sizes.join(", ")})`}`;
      },
      orderSummary: (n) => `${names(n)}: порядок решит жребий`,
      numbersSummary: (count, min, max, unique) => `${count} ${plural(count, "число", "числа", "чисел")} от ${min} до ${max}${unique && count > 1 ? ", без повторов" : ""}`,
      launch: { teams: "Разделить на команды", order: "Перемешать список", numbers: "Сгенерировать числа" },
      again: { teams: "Разделить заново", order: "Перемешать ещё раз", numbers: "Сгенерировать ещё раз" },
      from: "От", to: "До", howMany: "Количество", unique: "Без повторов", sort: "Сортировать по возрастанию",
      presets: "Популярные диапазоны", span: (lo, hi) => `${lo}–${hi}`,
      errors: {
        range: "Введите два целых числа: первое не больше второго, а в диапазоне не больше миллиарда чисел.",
        count: `От 1 до ${NUMBERS_MAX} чисел за раз.`,
        unique: "В этом диапазоне не хватит чисел, чтобы обойтись без повторов.",
      },
      needTwo: "Добавьте хотя бы 2 имени.",
      copy: "Копировать", copied: "Скопировано", link: "Копировать ссылку", linkCopied: "Ссылка скопирована", linkTooLong: "Результат слишком длинный для ссылки: скопируйте текст.", print: "Распечатать",
      drawnAt: (d) => `Результат от ${d}`, shared: "Результат открыт по ссылке", ownDraw: "Провести свою жеребьёвку",
      orderHint: "Список в том виде, в каком вы его ввели. Перемешайте его, чтобы получить очерёдность.",
      privacy: "Имена остаются в этом браузере: ничего не отправляется.", colon: ": ", locale: "ru",
      importFailed: "Не удалось прочитать файл. Попробуйте файл .txt, .csv или .xlsx.",
      examples: ["Анна", "Иван", "Мария", "Дмитрий", "Алиса", "Максим", "София", "Артём", "Полина", "Михаил", "Ева", "Лев"],
    };
  })(),
  // </draw-lang ru>
  // <draw-lang pl> Polish
  // Informal "ty", as on /pl. Plurals: 1 imię; 2–4, 22–24… imiona; 0, 5–21, 25… imion.
  pl: ((): Ui => {
    const plural = (n: number, one: string, few: string, many: string) => {
      const d = n % 10, h = n % 100;
      return n === 1 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
    };
    const names = (n: number) => `${n} ${plural(n, "imię", "imiona", "imion")}`;
    return {
      names: "Imiona", count: names, placeholder: "Jedno imię w wierszu", tooMany: `Lista mieści najwyżej ${LIST_MAX} imion.`,
      importFile: "Importuj", dedupe: (n) => `Usuń ${n} ${plural(n, "duplikat", "duplikaty", "duplikatów")}`, clear: "Wyczyść",
      byCount: "Liczba drużyn", bySize: "Osób w drużynie", settings: "Jak podzielić grupę", fewer: "Zmniejsz", more: "Zwiększ",
      captains: "Wyznacz kapitanów", team: (i) => `Drużyna ${i + 1}`, captain: "kapitan",
      // "12 imion · 3 drużyny po 4"; one team needs no size (it holds every name).
      teamsSummary: (n, sizes) => {
        const even = sizes.every((s) => s === sizes[0]);
        const teams = `${sizes.length} ${plural(sizes.length, "drużyna", "drużyny", "drużyn")}`;
        return `${names(n)} · ${teams}${sizes.length === 1 ? "" : even ? ` po ${sizes[0]}` : ` (${sizes.join(", ")})`}`;
      },
      orderSummary: (n) => `${names(n)}: o kolejności zdecyduje los`,
      numbersSummary: (count, min, max, unique) => `${count} ${plural(count, "liczba", "liczby", "liczb")} od ${min} do ${max}${unique && count > 1 ? ", bez powtórzeń" : ""}`,
      launch: { teams: "Losuj drużyny", order: "Losuj kolejność", numbers: "Losuj liczby" },
      again: { teams: "Losuj nowe drużyny", order: "Losuj nową kolejność", numbers: "Losuj jeszcze raz" },
      from: "Od", to: "Do", howMany: "Ile liczb", unique: "Bez powtórzeń", sort: "Sortuj rosnąco",
      presets: "Popularne zakresy", span: (lo, hi) => `${lo}–${hi}`,
      errors: {
        range: "Wpisz dwie liczby całkowite: pierwsza nie może być większa od drugiej, a zakres nie może przekraczać miliarda liczb.",
        count: `Od 1 do ${NUMBERS_MAX} liczb w jednym losowaniu.`,
        unique: "W tym zakresie jest za mało liczb, żeby losować bez powtórzeń.",
      },
      needTwo: "Dodaj co najmniej 2 imiona.",
      copy: "Kopiuj", copied: "Skopiowano", link: "Kopiuj link", linkCopied: "Link skopiowany", linkTooLong: "Wynik jest za długi na link: skopiuj tekst.", print: "Drukuj",
      drawnAt: (d) => `Wylosowano: ${d}`, shared: "Wynik otwarty z linku", ownDraw: "Zrób własne losowanie",
      orderHint: "Lista w kolejności, w jakiej została wpisana. Wylosuj kolejność, żeby wiedzieć, kto jest pierwszy.",
      privacy: "Imiona zostają w tej przeglądarce: nic nie jest wysyłane.", colon: ": ", locale: "pl",
      importFailed: "Nie udało się odczytać tego pliku. Spróbuj z plikiem .txt, .csv lub .xlsx.",
      examples: ["Zuzanna", "Jakub", "Julia", "Antoni", "Maja", "Szymon", "Lena", "Filip", "Zofia", "Jan", "Hanna", "Aleksander"],
    };
  })(),
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  // Informal "sen", as on the other Turkish pages; “…” quotation marks. A noun
  // stays singular after a number (5 isim, 3 takım), and no suffix is hung on
  // a number, since it would follow the vowels of the number read aloud.
  tr: {
    names: "İsimler", count: (n) => `${n} isim`, placeholder: "Her satıra bir isim", tooMany: `Liste en fazla ${LIST_MAX} isim alır.`,
    importFile: "İçe aktar", dedupe: (n) => `${n} tekrarı kaldır`, clear: "Temizle",
    byCount: "Takım sayısı", bySize: "Takım başına kişi", settings: "Grubu takımlara ayırma şekli", fewer: "Bir azalt", more: "Bir artır",
    captains: "Her takıma bir kaptan seç", team: (i) => `${i + 1}. Takım`, captain: "kaptan",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} isim · ${even ? `${sizes[0]} kişilik ${sizes.length} takım` : `${sizes.length} takım (${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `Sıralanacak ${n} isim`,
    numbersSummary: (count, min, max, unique) => `${min} ile ${max} arasında ${count} sayı${unique && count > 1 ? ", tekrarsız" : ""}`,
    launch: { teams: "Takımları oluştur", order: "Rastgele sırala", numbers: "Sayıları çek" },
    again: { teams: "Yeni takımlar oluştur", order: "Yeniden sırala", numbers: "Yeniden çek" },
    from: "En küçük", to: "En büyük", howMany: "Kaç sayı", unique: "Tekrarsız", sort: "Küçükten büyüğe sırala",
    presets: "Sık kullanılan aralıklar", span: (lo, hi) => `${lo}–${hi}`,
    errors: {
      range: "İki tam sayı gir; ilki ikincisinden küçük olsun.",
      count: `Bir çekilişte en az 1, en çok ${NUMBERS_MAX} sayı çekilebilir.`,
      unique: "Bu aralıkta tekrarsız bir çekiliş için yeterli sayı yok.",
    },
    needTwo: "En az 2 isim ekle.",
    copy: "Kopyala", copied: "Kopyalandı", link: "Bağlantıyı kopyala", linkCopied: "Bağlantı kopyalandı", linkTooLong: "Bağlantı için çok uzun: metni kopyala.", print: "Yazdır",
    drawnAt: (d) => `Çekiliş tarihi: ${d}`, shared: "Bağlantıyla açılan sonuç", ownDraw: "Kendi çekilişimi yap",
    orderHint: "Liste şimdilik yazdığın sırada. Sırayı kurayla belirlemek için “Rastgele sırala” düğmesine bas.",
    privacy: "İsimler bu tarayıcıda kalır: hiçbir şey gönderilmez.", colon: ": ", locale: "tr",
    importFailed: "Bu dosya okunamadı. Bir .txt, .csv ya da .xlsx dosyası dene.",
    examples: ["Zeynep", "Yusuf", "Elif", "Mehmet", "Defne", "Emir", "Ayşe", "Kerem", "Azra", "Ömer", "İrem", "Can"],
  },
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  // Informal "je", as on the other Dutch pages; ‘…’ quotation marks. A range
  // reads "1 t/m 100" (tot en met: both bounds included). "Lootjes trekken"
  // stays the name of the Sinterklaas draw: here teams and an order are
  // "geloot", numbers "getrokken".
  nl: {
    names: "Je namen", count: (n) => `${n} ${n === 1 ? "naam" : "namen"}`, placeholder: "Eén naam per regel", tooMany: `De lijst kan maximaal ${LIST_MAX} namen bevatten.`,
    importFile: "Importeren", dedupe: (n) => `${n} ${n === 1 ? "dubbele naam" : "dubbele namen"} verwijderen`, clear: "Wissen",
    byCount: "Aantal teams", bySize: "Personen per team", settings: "Verdeling van de groep", fewer: "Eén minder", more: "Eén meer",
    captains: "Per team een aanvoerder aanwijzen", team: (i) => `Team ${i + 1}`, captain: "aanvoerder",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} ${n === 1 ? "naam" : "namen"} · ${sizes.length} ${sizes.length === 1 ? "team" : "teams"} ${even ? `van ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "naam" : "namen"}, klaar om te loten`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "getal" : "getallen"} van ${min} t/m ${max}${unique && count > 1 ? ", zonder herhaling" : ""}`,
    launch: { teams: "Teams maken", order: "Volgorde loten", numbers: "Getallen trekken" },
    again: { teams: "Nieuwe teams maken", order: "Opnieuw loten", numbers: "Opnieuw trekken" },
    from: "Van", to: "Tot en met", howMany: "Aantal", unique: "Zonder herhaling", sort: "Van laag naar hoog sorteren",
    presets: "Veelgebruikte bereiken", span: (lo, hi) => `${lo} t/m ${hi}`,
    errors: {
      range: "Vul twee hele getallen in, het eerste lager dan het tweede.",
      count: `Kies per trekking 1 tot en met ${NUMBERS_MAX} getallen.`,
      unique: "Dit bereik bevat niet genoeg getallen voor een trekking zonder herhaling.",
    },
    needTwo: "Voeg minstens 2 namen toe.",
    copy: "Kopiëren", copied: "Gekopieerd", link: "Link kopiëren", linkCopied: "Link gekopieerd", linkTooLong: "Te lang voor een link: kopieer de tekst.", print: "Afdrukken",
    drawnAt: (d) => `Trekking van ${d}`, shared: "Uitslag geopend via een link", ownDraw: "Zelf loten",
    orderHint: "De lijst zoals je hem hebt ingevuld. Loot de volgorde om te zien wie begint.",
    privacy: "Je namen blijven in deze browser: er wordt niets verstuurd.", colon: ": ", locale: "nl",
    importFailed: "Dit bestand kon niet worden gelezen. Probeer een .txt-, .csv- of .xlsx-bestand.",
    examples: ["Emma", "Daan", "Julia", "Sem", "Sophie", "Lucas", "Tess", "Finn", "Mila", "Noah", "Saar", "Luuk"],
  },
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  ja: {
    names: "名前リスト", count: (n) => `${n}人`, placeholder: "1行に1つずつ名前を入力", tooMany: `リストに入るのは${LIST_MAX}人までです。`,
    importFile: "読み込み", dedupe: (n) => `重複を削除（${n}件）`, clear: "すべて消去",
    byCount: "チーム数", bySize: "1チームの人数", settings: "チームの分け方", fewer: "1つ減らす", more: "1つ増やす",
    captains: "各チームのリーダーを決める", team: (i) => `チーム${i + 1}`, captain: "リーダー",
    teamsSummary: (n, sizes) => {
      if (sizes.length === 1) return `${n}人で1チーム`;
      const even = sizes.every((s) => s === sizes[0]);
      return `${n}人を${sizes.length}チームに分けます（${even ? `各${sizes[0]}人` : sizes.map((s) => `${s}人`).join("・")}）`;
    },
    orderSummary: (n) => `${n}人の順番を決めます`,
    numbersSummary: (count, min, max, unique) => `${min}〜${max}の中から${count}個${unique && count > 1 ? "（重複なし）" : ""}`,
    launch: { teams: "チームを分ける", order: "順番を決める", numbers: "数字を抽選する" },
    again: { teams: "チームを分け直す", order: "順番を決め直す", numbers: "もう一度抽選する" },
    from: "最小値", to: "最大値", howMany: "個数", unique: "重複なし", sort: "小さい順に並べる",
    presets: "よく使う範囲", span: (lo, hi) => `${lo}〜${hi}`,
    errors: {
      range: "整数を2つ入力し、最小値を最大値以下にしてください。",
      count: `1回に引けるのは1〜${NUMBERS_MAX}個です。`,
      unique: "この範囲には、重複なしで引けるだけの数字がありません。",
    },
    needTwo: "2人以上の名前を入力してください。",
    copy: "コピー", copied: "コピーしました", link: "リンクをコピー", linkCopied: "リンクをコピーしました", linkTooLong: "リンクにするには長すぎます。テキストをコピーしてください。", print: "印刷",
    drawnAt: (d) => `抽選日時：${d}`, shared: "リンクから開いた結果", ownDraw: "自分で抽選する",
    orderHint: "入力したままの並びです。シャッフルすると順番が決まります。",
    privacy: "名前はこのブラウザに保存され、どこにも送信されません。", colon: "：", locale: "ja-JP",
    importFailed: "このファイルは読み込めませんでした。.txt、.csv、.xlsx のファイルをお試しください。",
    examples: ["さくら", "はると", "ゆい", "そうた", "ひな", "れん", "あおい", "みなと", "ひまり", "ゆうま", "りん", "いつき"],
  },
  // </draw-lang ja>
  // <draw-lang ko> Korean
  ko: {
    names: "이름 목록", count: (n) => `${n}명`, placeholder: "한 줄에 이름 하나씩", tooMany: `목록에는 ${LIST_MAX}명까지 넣을 수 있습니다.`,
    importFile: "가져오기", dedupe: (n) => `중복 ${n}개 제거`, clear: "모두 지우기",
    byCount: "팀 수", bySize: "팀당 인원", settings: "팀 나누는 방식", fewer: "하나 줄이기", more: "하나 늘리기",
    captains: "팀마다 팀장 정하기", team: (i) => `${i + 1}팀`, captain: "팀장",
    teamsSummary: (n, sizes) => {
      if (sizes.length === 1) return `${n}명이 한 팀이 됩니다`;
      const even = sizes.every((s) => s === sizes[0]);
      return `${n}명을 ${sizes.length}팀으로 나눕니다 (${even ? `팀당 ${sizes[0]}명` : sizes.map((s) => `${s}명`).join(", ")})`;
    },
    orderSummary: (n) => `${n}명의 순서를 정합니다`,
    numbersSummary: (count, min, max, unique) => `${min}~${max}에서 숫자 ${count}개${unique && count > 1 ? " (중복 없이)" : ""}`,
    launch: { teams: "팀 나누기", order: "순서 정하기", numbers: "숫자 뽑기" },
    again: { teams: "다시 나누기", order: "다시 정하기", numbers: "다시 뽑기" },
    from: "최소", to: "최대", howMany: "개수", unique: "중복 없이", sort: "작은 수부터 정렬",
    presets: "자주 쓰는 범위", span: (lo, hi) => `${lo}~${hi}`,
    errors: {
      range: "정수 두 개를 입력하세요. 최소는 최대보다 클 수 없습니다.",
      count: `한 번에 1~${NUMBERS_MAX}개까지 뽑을 수 있습니다.`,
      unique: "이 범위에는 중복 없이 뽑을 만큼 숫자가 많지 않습니다.",
    },
    needTwo: "이름을 2개 이상 입력하세요.",
    copy: "복사", copied: "복사됨", link: "링크 복사", linkCopied: "링크 복사됨", linkTooLong: "링크로 만들기에는 너무 깁니다. 텍스트를 복사하세요.", print: "인쇄",
    drawnAt: (d) => `추첨 일시: ${d}`, shared: "링크로 받은 결과", ownDraw: "직접 추첨하기",
    orderHint: "입력한 그대로의 목록입니다. 섞으면 순서가 정해집니다.",
    privacy: "이름은 이 브라우저에만 저장되며 어디로도 전송되지 않습니다.", colon: ": ", locale: "ko-KR",
    importFailed: "이 파일을 읽지 못했습니다. .txt, .csv, .xlsx 파일로 다시 시도하세요.",
    examples: ["지민", "서준", "하은", "도윤", "서연", "민준", "지우", "예준", "수아", "시우", "하윤", "주원"],
  },
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  vi: {
    names: "Danh sách tên", count: (n) => `${n} tên`, placeholder: "Mỗi dòng một tên", tooMany: `Danh sách chỉ nhận tối đa ${LIST_MAX} tên.`,
    importFile: "Nhập tệp", dedupe: (n) => `Xóa ${n} tên trùng`, clear: "Xóa hết",
    byCount: "Số nhóm", bySize: "Số người mỗi nhóm", settings: "Cách chia nhóm", fewer: "Bớt một", more: "Thêm một",
    captains: "Chọn nhóm trưởng cho mỗi nhóm", team: (i) => `Nhóm ${i + 1}`, captain: "nhóm trưởng",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      const each = sizes.length === 1 ? ` ${sizes[0]} người` : `, mỗi nhóm ${sizes[0]} người`;
      return `${n} tên · ${sizes.length} nhóm${even ? each : ` (${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} tên cần xếp thứ tự`,
    numbersSummary: (count, min, max, unique) => `${count} số từ ${min} đến ${max}${unique && count > 1 ? ", không trùng" : ""}`,
    launch: { teams: "Chia nhóm", order: "Xáo trộn danh sách", numbers: "Quay số" },
    again: { teams: "Chia lại nhóm", order: "Xáo trộn lại", numbers: "Quay lần nữa" },
    from: "Từ", to: "Đến", howMany: "Số lượng", unique: "Không trùng số", sort: "Sắp xếp từ nhỏ đến lớn",
    presets: "Khoảng thường dùng", span: (lo, hi) => `${lo}–${hi}`,
    errors: {
      range: "Hãy nhập hai số nguyên, số đầu nhỏ hơn số sau.",
      count: `Mỗi lượt quay từ 1 đến ${NUMBERS_MAX} số.`,
      unique: "Khoảng này không đủ số để quay không trùng.",
    },
    needTwo: "Thêm ít nhất 2 tên.",
    copy: "Sao chép", copied: "Đã sao chép", link: "Sao chép liên kết", linkCopied: "Đã chép liên kết", linkTooLong: "Quá dài để tạo liên kết: hãy sao chép văn bản.", print: "In",
    // The date comes as "lúc 14:05 6 tháng 12, 2026".
    drawnAt: (d) => `Kết quả ${d}`, shared: "Kết quả được mở từ liên kết", ownDraw: "Tự bốc thăm",
    orderHint: "Danh sách theo đúng thứ tự bạn đã nhập. Hãy xáo trộn để có thứ tự ngẫu nhiên.",
    privacy: "Danh sách tên chỉ nằm trong trình duyệt này: không có gì được gửi đi.", colon: ": ", locale: "vi-VN",
    importFailed: "Không đọc được tệp này. Hãy thử tệp .txt, .csv hoặc .xlsx.",
    examples: ["Anh", "Minh", "Linh", "Huy", "Trang", "Nam", "Ngọc", "Khoa", "Thảo", "Phúc", "Vy", "Bảo"],
  },
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  id: {
    names: "Daftar nama", count: (n) => `${n} nama`, placeholder: "Satu nama per baris", tooMany: `Daftar maksimal berisi ${LIST_MAX} nama.`,
    importFile: "Impor", dedupe: (n) => `Hapus ${n} duplikat`, clear: "Kosongkan",
    byCount: "Jumlah kelompok", bySize: "Orang per kelompok", settings: "Cara membagi kelompok", fewer: "Kurangi satu", more: "Tambah satu",
    captains: "Pilih ketua untuk tiap kelompok", team: (i) => `Kelompok ${i + 1}`, captain: "ketua",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      const each = sizes.length === 1 ? ` berisi ${sizes[0]} orang` : `, masing-masing ${sizes[0]} orang`;
      return `${n} nama · ${sizes.length} kelompok${even ? each : ` (${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} nama siap diacak urutannya`,
    numbersSummary: (count, min, max, unique) => `${count} angka dari ${min} sampai ${max}${unique && count > 1 ? ", tanpa pengulangan" : ""}`,
    launch: { teams: "Bagi kelompok", order: "Acak urutan", numbers: "Acak angka" },
    again: { teams: "Bagi ulang", order: "Acak lagi", numbers: "Acak lagi" },
    from: "Dari", to: "Sampai", howMany: "Jumlah", unique: "Tanpa pengulangan", sort: "Urutkan dari kecil ke besar",
    presets: "Rentang umum", span: (lo, hi) => `${lo}–${hi}`,
    errors: {
      range: "Masukkan dua bilangan bulat, yang pertama lebih kecil dari yang kedua.",
      count: `Antara 1 dan ${NUMBERS_MAX} angka per undian.`,
      unique: "Rentang ini tidak berisi cukup angka untuk undian tanpa pengulangan.",
    },
    needTwo: "Tambahkan minimal 2 nama.",
    copy: "Salin", copied: "Tersalin", link: "Salin tautan", linkCopied: "Tautan disalin", linkTooLong: "Terlalu panjang untuk tautan: salin teksnya saja.", print: "Cetak",
    drawnAt: (d) => `Diundi pada ${d}`, shared: "Hasil dibuka dari tautan", ownDraw: "Undi sendiri",
    orderHint: "Daftar sesuai urutan yang kamu tulis. Acak untuk mendapatkan urutan tampil.",
    privacy: "Nama-namamu tetap di browser ini: tidak ada yang dikirim.", colon: ": ", locale: "id-ID",
    importFailed: "Berkas ini tidak bisa dibaca. Coba berkas .txt, .csv, atau .xlsx.",
    examples: ["Putri", "Rizky", "Ayu", "Dimas", "Dewi", "Fajar", "Nabila", "Budi", "Intan", "Bayu", "Sari", "Yusuf"],
  },
  // </draw-lang id>
};

// The colours of the wheel, in turn; `ink` says which ones need dark text.
const PALETTE: { bg: string; ink: boolean }[] = [
  { bg: "var(--rose)", ink: false },
  { bg: "var(--sky)", ink: false },
  { bg: "var(--amber)", ink: true },
  { bg: "var(--emerald)", ink: false },
  { bg: "var(--violet)", ink: false },
  { bg: "var(--amber-2)", ink: true },
];
const tint = (i: number) => PALETTE[i % PALETTE.length];

/** Ranges one tap away: a die, a short list, a hundred, a thousand. */
const PRESETS: [number, number][] = [[1, 6], [1, 10], [1, 100], [1, 1000]];

const LIST_KEY = "rwp:list:draw-tools";
const PREFS_KEY = "rwp:prefs:draw-tools";
const REVEAL_MS = 2400;
/** Before the draw, a team shows at most this many empty places. */
const PREVIEW_ROWS = 6;
const STEP_MS = 70;

const clampInt = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v) || lo));
const toInt = (s: string): number => (/^\s*-?\d+\s*$/.test(s) ? Number(s) : NaN);

interface Prefs { by?: TeamsBy; value?: number; captains?: boolean; min?: string; max?: string; count?: string; unique?: boolean; sort?: boolean }

function readPrefs(): Prefs {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return data && typeof data === "object" ? (data as Prefs) : {};
  } catch { return {}; }
}

const DrawToolsIsland = ({ tool, lang = "en" }: { tool: DrawTool; lang?: string }) => {
  const ui = UI[lang] ?? UI.en;
  // Japanese lists names with 、 (its colon is the full-width ：).
  const listSep = ui.colon.trim() === "：" ? "、" : ", ";
  const [text, setText] = useState(() => ui.examples.join("\n"));
  const [by, setBy] = useState<TeamsBy>("count");
  const [value, setValue] = useState(tool === "teams" ? 3 : 2);
  const [captains, setCaptains] = useState(false);
  const [minText, setMinText] = useState("1");
  const [maxText, setMaxText] = useState("100");
  const [countText, setCountText] = useState("5");
  const [unique, setUnique] = useState(true);
  const [sort, setSort] = useState(false);
  const [result, setResult] = useState<SharedResult | null>(null);
  const [fromLink, setFromLink] = useState(false);
  const [run, setRun] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "link" | "long">("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const rng = useMemo(() => (typeof crypto !== "undefined" ? cryptoRng() : null), []);

  const names = useMemo(() => parseNames(text), [text]);
  const duplicates = useMemo(() => countDuplicates(names), [names]);
  const sizes = useMemo(() => teamSizes(names.length, by, value), [names.length, by, value]);
  const ask = useMemo(() => ({ min: toInt(minText), max: toInt(maxText), count: toInt(countText), unique }), [minText, maxText, countText, unique]);
  const numbersError = tool === "numbers" ? checkNumbers(ask) : null;

  // A result carried by the address (after "#r="): shown as it is, with its names in the list.
  const showLinked = useCallback((): boolean => {
    const code = resultCodeFromHash(window.location.hash);
    const shared = code ? decodeResult(code) : null;
    if (!shared || shared.tool !== tool) return false;
    setResult(shared);
    setFromLink(true);
    setRun((n) => n + 1);
    if (shared.tool === "teams") { setText(shared.teams.flat().join("\n")); setCaptains(shared.captains); setBy("count"); setValue(shared.teams.length); }
    if (shared.tool === "order") setText(shared.order.join("\n"));
    if (shared.tool === "numbers") { setMinText(String(shared.min)); setMaxText(String(shared.max)); setCountText(String(shared.numbers.length)); }
    return true;
  }, [tool]);

  // After the first paint: the visitor's settings, then a linked result, else their own list.
  useEffect(() => {
    const prefs = readPrefs();
    if (prefs.by === "count" || prefs.by === "size") setBy(prefs.by);
    if (typeof prefs.value === "number") setValue(clampInt(prefs.value, 2, LIST_MAX));
    if (typeof prefs.captains === "boolean") setCaptains(prefs.captains);
    if (typeof prefs.min === "string") setMinText(prefs.min);
    if (typeof prefs.max === "string") setMaxText(prefs.max);
    if (typeof prefs.count === "string") setCountText(prefs.count);
    if (typeof prefs.unique === "boolean") setUnique(prefs.unique);
    if (typeof prefs.sort === "boolean") setSort(prefs.sort);
    if (!showLinked()) {
      try {
        const saved = localStorage.getItem(LIST_KEY);
        if (saved !== null && parseNames(saved).length > 0) setText(saved);
      } catch { /* private mode */ }
    }
    setReady(true);
    // another result link opened in the same tab
    const onHash = () => { showLinked(); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [showLinked]);

  // The list and the settings are kept in this browser (never while showing someone else's result).
  useEffect(() => {
    if (!ready || fromLink) return;
    try {
      const prefs: Prefs = { by, value, captains, min: minText, max: maxText, count: countText, unique, sort };
      localStorage.setItem(LIST_KEY, text);
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch { /* private mode */ }
  }, [ready, fromLink, text, by, value, captains, minText, maxText, countText, unique, sort]);

  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(""), 2200);
    return () => window.clearTimeout(id);
  }, [flash]);

  const leaveLink = useCallback(() => {
    if (!fromLink) return;
    setFromLink(false);
    try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
  }, [fromLink]);

  const canDraw = tool === "numbers" ? numbersError === null : names.length >= 2;

  const draw = useCallback(() => {
    if (!rng || !canDraw) return;
    leaveLink();
    const at = Date.now();
    if (tool === "teams") setResult({ tool, at, teams: dealTeams(names, sizes, rng), captains });
    else if (tool === "order") setResult({ tool, at, order: shuffled(names, rng) });
    else {
      const numbers = drawNumbers(ask, rng);
      if (sort) numbers.sort((a, b) => a - b);
      setResult({ tool, at, numbers, min: ask.min, max: ask.max });
    }
    setRun((n) => n + 1);
    setFlash("");
    // on a phone the result is above the button that asked for it
    window.requestAnimationFrame(() => {
      const el = stageRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }, [rng, canDraw, leaveLink, tool, names, sizes, captains, ask, sort]);

  // A setting or the list changed: the result on screen no longer matches it.
  const stale = useCallback(() => { if (!fromLink) setResult(null); }, [fromLink]);

  const copyText = useCallback(async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultAsText(result, ui.team, ui.colon, listSep)); setFlash("copy"); } catch { /* clipboard refused */ }
  }, [result, ui]);

  const copyLink = useCallback(async () => {
    if (!result) return;
    const code = encodeResult(result);
    if (!code) { setFlash("long"); return; }
    const url = `${window.location.origin}${window.location.pathname}#${RESULT_PARAM}=${code}`;
    try { await navigator.clipboard.writeText(url); setFlash("link"); } catch { /* clipboard refused */ }
  }, [result]);

  const onFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    try {
      const entries = await readListFile(file);
      const list = entries.map((e) => e.pseudo).filter(Boolean);
      if (list.length === 0) { setNotice(ui.importFailed); return; }
      leaveLink();
      setText(list.slice(0, LIST_MAX).join("\n"));
      setResult(null);
      setNotice(list.length > LIST_MAX ? ui.tooMany : "");
    } catch {
      setNotice(ui.importFailed);
    }
  }, [leaveLink, ui]);

  const maxValue = Math.max(2, by === "count" ? Math.min(names.length, 100) : names.length);
  const setTeamValue = (v: number) => { setValue(clampInt(v, 2, maxValue)); stale(); };

  const shown = result && result.tool === tool ? result : null;
  const total = shown ? (shown.tool === "teams" ? shown.teams.flat().length : shown.tool === "order" ? shown.order.length : shown.numbers.length) : 0;
  const step = total > 0 ? Math.min(STEP_MS, REVEAL_MS / total) : STEP_MS;
  const when = shown ? new Intl.DateTimeFormat(ui.locale, { dateStyle: "long", timeStyle: "short" }).format(shown.at) : "";

  const orderRows = shown && shown.tool === "order" ? shown.order : names.slice(0, 60);

  const summary =
    tool === "teams" ? (names.length >= 2 ? ui.teamsSummary(names.length, sizes) : ui.needTwo)
    : tool === "order" ? (names.length >= 2 ? ui.orderSummary(names.length) : ui.needTwo)
    : numbersError ? ui.errors[numbersError] : ui.numbersSummary(ask.count, ask.min, ask.max, unique);

  const launch = (
    <button type="button" className="btn-launch" onClick={draw} disabled={!canDraw}>
      {shown && !fromLink ? ui.again[tool] : ui.launch[tool]}
    </button>
  );

  const live = shown ? `${ui.drawnAt(when)}. ${resultAsText(shown, ui.team, ui.colon, listSep).replace(/\n/g, ". ")}` : "";

  return (
    <div className="ws-bleed">
      <div className="ws gd" data-tool={tool}>
        <section className="ws-stage gd-stage" ref={stageRef} style={{ "--gd-step": `${step}ms` } as CSSProperties}>
          {fromLink && shown && (
            <div className="gd-shared">
              <span>{ui.shared}</span>
              <button type="button" className="gd-shared-btn" onClick={() => { leaveLink(); setResult(null); }}>{ui.ownDraw}</button>
            </div>
          )}
          <p className={`gd-summary ${!shown && !canDraw ? "is-warn" : ""}`}>{shown ? ui.drawnAt(when) : summary}</p>

          {tool === "teams" && (
            <div className="gd-teams" key={`t${run}`} data-drawn={shown ? "true" : "false"}>
              {(shown && shown.tool === "teams" ? shown.teams : sizes.map((n) => Array.from({ length: Math.min(n, PREVIEW_ROWS) }, () => ""))).map((team, t, all) => (
                <section key={t} className={`gd-team ${tint(t).ink ? "is-ink" : ""}`} style={{ "--gd-tint": tint(t).bg } as CSSProperties}>
                  <h3 className="gd-team-name">
                    <span>{ui.team(t)}</span>
                    <span className="gd-team-count">{shown ? team.length : sizes[t]}</span>
                  </h3>
                  <ol className="gd-members" role="list">
                    {team.map((name, p) => (
                      <li
                        key={p}
                        className={name ? "gd-member" : "gd-member is-empty"}
                        style={{ "--i": p * all.length + t } as CSSProperties}
                      >
                        {name && <span className="gd-member-name">{name}</span>}
                        {name && p === 0 && shown && shown.tool === "teams" && shown.captains && <span className="gd-captain">{ui.captain}</span>}
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}

          {tool === "order" && (
            <ol
              className={`gd-order ${orderRows.length > 12 ? "is-long" : ""}`}
              key={`o${run}`}
              role="list"
              data-drawn={shown ? "true" : "false"}
              style={{ "--gd-rows": Math.ceil(orderRows.length / 2) } as CSSProperties}
            >
              {orderRows.map((name, i) => (
                <li key={i} className="gd-rank" style={{ "--i": i, "--gd-tint": tint(i).bg } as CSSProperties}>
                  <span className={`gd-rank-n ${tint(i).ink ? "is-ink" : ""}`}>{shown ? i + 1 : ""}</span>
                  <span className="gd-rank-name">{name}</span>
                </li>
              ))}
            </ol>
          )}
          {tool === "order" && !shown && names.length >= 2 && <p className="gd-hint">{ui.orderHint}</p>}

          {tool === "numbers" && (
            <ol className="gd-balls" key={`n${run}`} role="list" data-drawn={shown ? "true" : "false"}>
              {(shown && shown.tool === "numbers"
                ? shown.numbers.map(String)
                : Array.from({ length: numbersError ? 5 : Math.min(ask.count, NUMBERS_MAX) }, () => "?")
              ).map((n, i) => (
                <li
                  key={i}
                  className={`gd-ball ${tint(i).ink ? "is-ink" : ""}`}
                  style={{ "--i": i, "--gd-tint": tint(i).bg, "--gd-digits": Math.max(2, n.length) } as CSSProperties}
                >
                  {n}
                </li>
              ))}
            </ol>
          )}

          {shown && (
            <div className="gd-actions">
              {/* What to do with the result: the action bar of every tool. */}
              <ActBar label={actWords(lang).group}>
                <button type="button" className="ws-act" data-act="copy" onClick={copyText}>
                  {flash === "copy" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  <span>{flash === "copy" ? ui.copied : ui.copy}</span>
                </button>
                <button type="button" className="ws-act" data-act="share" onClick={copyLink}>
                  {flash === "link" ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
                  <span>{flash === "link" ? ui.linkCopied : ui.link}</span>
                </button>
                <button type="button" className="ws-act" data-act="print" onClick={() => window.print()}>
                  <Printer aria-hidden="true" />
                  <span>{ui.print}</span>
                </button>
              </ActBar>
              {flash === "long" && <span className="gd-note" role="status">{ui.linkTooLong}</span>}
            </div>
          )}

          <div className="ws-launch-mobile">{launch}</div>
          <p className="sr-only" aria-live="polite">{live}</p>
        </section>

        <aside className="ws-panel">
          <div className="ws-panel-body">
            {tool !== "numbers" && (
              <div className="santa-field ws-fill">
                <div className="santa-label-row">
                  <label htmlFor="gd-names" className="santa-label">{ui.names}</label>
                  <span className="santa-count">{ui.count(names.length)}</span>
                </div>
                <textarea
                  id="gd-names"
                  className="santa-input gd-names"
                  value={text}
                  onChange={(e) => { leaveLink(); setText(e.target.value); setResult(null); setNotice(parseNames(e.target.value).length >= LIST_MAX ? ui.tooMany : ""); }}
                  placeholder={ui.placeholder}
                  rows={8}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="words"
                />
                <div className="ws-tools gd-list-tools">
                  <button type="button" className="ws-tool" onClick={() => fileRef.current?.click()}>
                    <Upload aria-hidden="true" /><span>{ui.importFile}</span>
                  </button>
                  {duplicates > 0 && (
                    <button type="button" className="ws-tool" onClick={() => { leaveLink(); setText(withoutDuplicates(names).join("\n")); setResult(null); }}>
                      <span>{ui.dedupe(duplicates)}</span>
                    </button>
                  )}
                  <button type="button" className="ws-tool" onClick={() => { leaveLink(); setText(""); setResult(null); setNotice(""); }} disabled={text === ""}>
                    <Trash2 aria-hidden="true" /><span>{ui.clear}</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,.txt,.tsv,.xlsx"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }}
                  />
                </div>
                {notice && <p className="gd-note" role="status">{notice}</p>}
              </div>
            )}

            {tool === "teams" && (
              <div className="gd-settings">
                <div className="seg" role="radiogroup" aria-label={ui.settings}>
                  {([["count", ui.byCount], ["size", ui.bySize]] as [TeamsBy, string][]).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={by === k}
                      className={`seg-item ${by === k ? "is-active" : ""}`}
                      onClick={() => { setBy(k); stale(); }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="gd-stepper">
                  <button type="button" className="gd-step" onClick={() => setTeamValue(value - 1)} disabled={value <= 2} aria-label={ui.fewer}><Minus aria-hidden="true" /></button>
                  <input
                    className="santa-input gd-step-input"
                    type="number"
                    inputMode="numeric"
                    min={2}
                    max={maxValue}
                    value={value}
                    onChange={(e) => setTeamValue(Number(e.target.value))}
                    aria-label={by === "count" ? ui.byCount : ui.bySize}
                  />
                  <button type="button" className="gd-step" onClick={() => setTeamValue(value + 1)} disabled={value >= maxValue} aria-label={ui.more}><Plus aria-hidden="true" /></button>
                </div>
                <label className="santa-switch-row">
                  <span>{ui.captains}</span>
                  <input type="checkbox" className="switch" role="switch" checked={captains} onChange={(e) => { setCaptains(e.target.checked); stale(); }} />
                </label>
              </div>
            )}

            {tool === "numbers" && (
              <div className="gd-settings">
                <div className="gd-range">
                  <label className="santa-field">
                    <span className="santa-label">{ui.from}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} value={minText} onChange={(e) => { setMinText(e.target.value); stale(); }} />
                  </label>
                  <label className="santa-field">
                    <span className="santa-label">{ui.to}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} value={maxText} onChange={(e) => { setMaxText(e.target.value); stale(); }} />
                  </label>
                  <label className="santa-field">
                    <span className="santa-label">{ui.howMany}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} min={1} max={NUMBERS_MAX} value={countText} onChange={(e) => { setCountText(e.target.value); stale(); }} />
                  </label>
                </div>
                <div className="gd-presets" role="group" aria-label={ui.presets}>
                  {PRESETS.map(([lo, hi]) => (
                    <button
                      key={hi}
                      type="button"
                      className={`gd-preset ${ask.min === lo && ask.max === hi ? "is-active" : ""}`}
                      aria-pressed={ask.min === lo && ask.max === hi}
                      onClick={() => { setMinText(String(lo)); setMaxText(String(hi)); stale(); }}
                    >
                      {ui.span(lo, hi)}
                    </button>
                  ))}
                </div>
                <label className="santa-switch-row">
                  <span>{ui.unique}</span>
                  <input type="checkbox" className="switch" role="switch" checked={unique} onChange={(e) => { setUnique(e.target.checked); stale(); }} />
                </label>
                <label className="santa-switch-row">
                  <span>{ui.sort}</span>
                  <input type="checkbox" className="switch" role="switch" checked={sort} onChange={(e) => { setSort(e.target.checked); stale(); }} />
                </label>
              </div>
            )}

            {tool !== "numbers" && <p className="text-xs text-muted-foreground">{ui.privacy}</p>}
          </div>
          <div className="ws-panel-foot">
            <div className="ws-launch-desk">{launch}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DrawToolsIsland;
