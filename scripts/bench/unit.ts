import { takeOut, takeOutLine, withoutLines, putBack, namesOut } from "../../src/lib/drawnOut";
import { linePaints } from "../../src/lib/listTicks";
let bad = 0;
const eq = (name: string, a: unknown, b: unknown) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; console.log((ok ? "OK    " : "ECHEC ") + name + (ok ? "" : "  → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); };
const L = (s: string) => s.split(",").map((pseudo, i) => ({ pseudo, weight: i + 1 }));
const N = (l: { pseudo: string }[]) => l.map((p) => p.pseudo).join(",");
// withoutLines
eq("une ligne à sa place", N(withoutLines(L("A,B,A,C,A"), [{ name: "A", at: 2 }])), "A,B,C,A");
eq("place fausse : la première du nom", N(withoutLines(L("A,B,A,C"), [{ name: "A", at: 1 }])), "B,A,C");
eq("deux gagnants du même nom", N(withoutLines(L("A,B,A,C"), [{ name: "A", at: 0 }, { name: "A" }])), "B,C");
eq("nom absent : rien", N(withoutLines(L("A,B"), [{ name: "Z" }])), "A,B");
// takeOutLine + putBack
let list = L("A,B,A,C");
const t1 = takeOutLine(list, "A", 2); eq("sortie d'une ligne", [N(t1.next), t1.taken[0].twin, t1.taken[0].weight], ["A,B,C", true, 3]);
const t2 = takeOutLine(t1.next, "A", 0); eq("sortie de la dernière ligne du nom", [N(t2.next), t2.taken[0].twin ?? false], ["B,C", false]);
const out = [...t1.taken, ...t2.taken];
eq("noms sortis, une fois chacun", namesOut(t2.next, out), ["A"]);
eq("tout revient à sa place", N(putBack(t2.next, out, (pseudo, weight) => ({ pseudo, weight }))), "A,B,A,C");
eq("les poids reviennent", putBack(t2.next, out, (pseudo, weight) => ({ pseudo, weight })).map((p) => p.weight), [1, 2, 3, 4]);
eq("une ligne sortie pendant que le nom reste : elle revient", N(putBack(t1.next, t1.taken, (pseudo, weight) => ({ pseudo, weight }))), "A,B,A,C");
// ancien comportement gardé
const t3 = takeOut(L("A,B,A,C"), ["A"]); eq("takeOut enlève toutes les lignes du nom", N(t3.next), "B,C");
eq("putBack (ancien) ne remet pas un nom déjà revenu", N(putBack(L("A,B"), [{ pseudo: "A", weight: 1, before: "B", at: 0 }], (pseudo, weight) => ({ pseudo, weight }))), "A,B");
// couleurs des lignes
const paint = (i: number, n: number) => `${i}/${n}`;
eq("une couleur par ligne", linePaints(["A", "", "A", "B"], paint, true), ["0/3", undefined, "1/3", "2/3"]);
eq("ancien : une couleur par nom", linePaints(["A", "A, B", "C"], paint), ["0/3", "0/3", "2/3"]);
console.log(bad ? `${bad} ÉCHEC(S)` : "TOUT EST BON");
process.exit(bad ? 1 : 0);
