import { readListFile } from "../../src/lib/importList";
import { wheelFileText, wheelFileName } from "../../src/lib/wheelFile";
let bad = 0;
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const read = async (text: string, name = "roue.csv") => (await readListFile(new File([text], name, { type: "text/csv" }))).map((e) => [e.pseudo, e.weight, !!e.own]);
const t = async (label: string, text: string, want: unknown) => { const got = await read(text); const ok = eq(got, want); if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", label, ok ? "" : "| " + JSON.stringify(got).slice(0, 220)); };
const L = ["Nom", "Alice", "Alice", "Dupont, Marie", 'Zoé "Zo" Martin', "=SOMME(1;2)", "'=déjà", "-5", "Léa; Tom", "x".repeat(80)];
await t("fichier écrit par la page, une colonne", wheelFileText(L.map((pseudo) => ({ pseudo, weight: 1 })), false), L.map((p) => [p, 1, true]));
const W = [{ pseudo: "Paul", weight: 37.5 }, { pseudo: "Léa; Tom; Ana", weight: 1 }, { pseudo: "Dupont, Marie", weight: 0.25 }, { pseudo: "Paul", weight: 2 }];
{ const text = wheelFileText(W, true); const got = await read(text); const sum = W.reduce((s, e) => s + e.weight, 0);
  const ok = got.length === W.length && got.every((g, i) => g[0] === W[i].pseudo && Math.abs((g[1] as number) - (W[i].weight / sum) * 100) < 1e-5 && g[2] === true) && Math.abs(got.reduce((s, g) => s + (g[1] as number), 0) - 100) < 1e-4;
  if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", "fichier écrit par la page, avec chances (en %)", ok ? "" : JSON.stringify(got) + " | " + text); }
{ const third = wheelFileText([{ pseudo: "A", weight: 1 }, { pseudo: "B", weight: 1 }, { pseudo: "C", weight: 1 }, { pseudo: "D", weight: 0 }], true); const ok = third.includes('"A",33.333333') && third.includes('"D",0'); if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", "tiers et part nulle lisibles", ok ? "" : third); }
await t("réenregistré par Excel FR (points-virgules, virgule décimale, sans guillemets)", "Name (Real Wheel Picker);Weight\r\nPaul;37,5\r\nMamie;22,5\r\n\"Léa; Tom\";1\r\n", [["Paul", 37.5, true], ["Mamie", 22.5, true], ["Léa; Tom", 1, true]]);
await t("réenregistré par un tableur, une colonne sans guillemets", "Name (Real Wheel Picker)\r\nAlice\r\nAlice\r\nDupont, Marie\r\nLéa; Tom\r\n\"Zoé \"\"Zo\"\" Martin\"\r\n", [["Alice", 1, true], ["Alice", 1, true], ["Dupont, Marie", 1, true], ["Léa; Tom", 1, true], ['Zoé "Zo" Martin', 1, true]]);
await t("réenregistré avec tabulations", "Name (Real Wheel Picker)\tWeight\nA\t2\nB\t3\n", [["A", 2, true], ["B", 3, true]]);
await t("poids illisible ou négatif → 1", "\"Name (Real Wheel Picker)\",\"Weight\"\r\n\"A\",abc\r\n\"B\",-4\r\n\"C\",0\r\n", [["A", 1, true], ["B", 1, true], ["C", 0, true]]);
// files that are not ours are read as before
await t("liste ordinaire : inchangée", "Name\nAna\nBen\nAna\n", [["Ana", 1, false], ["Ben", 1, false], ["Ana", 1, false]]);
await t("tableau ordinaire avec tickets : inchangé", "Name,Tickets\nAna,3\nBen,1\nCléo,2\n", [["Ana", 3, false], ["Ben", 1, false], ["Cléo", 2, false]]);
await t("texte qui commence presque pareil", "Name (Real Wheel Picker) est un bon site\nAna\nBen\n", [["Name (Real Wheel Picker) est un bon site", 1, false], ["Ana", 1, false], ["Ben", 1, false]]);
const names: [string | undefined, string][] = [[undefined, "real-wheel-picker.csv"], ["", "real-wheel-picker.csv"], ["Qui paie ?", "Qui paie.csv"], ["a/b\\c:d*e", "a b c d e.csv"], ["  ..  ", "real-wheel-picker.csv"], ["Classe de 5e B", "Classe de 5e B.csv"]];
for (const [title, want] of names) { const got = wheelFileName(title); const ok = got === want; if (!ok) bad++; console.log(ok ? "PASS" : "FAIL", "nom de fichier", JSON.stringify(title), ok ? "" : "| " + got); }
console.log(bad ? `ECHECS: ${bad}` : "TOUT PASSE");
