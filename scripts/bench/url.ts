const loc: any = { origin: "https://x.test", pathname: "/tirage-au-sort", hash: "", search: "", href: "" };
(globalThis as any).window = { location: loc };
import { buildShareURL, readShareURLConfig } from "../../src/hooks/useShareableURL";
let bad = 0;
const check = (label: string, names: string[], title?: string) => {
  const url = buildShareURL(names.map((pseudo) => ({ pseudo, weight: 1 })), title);
  loc.hash = url.slice(url.indexOf("#")); loc.search = "";
  const back = readShareURLConfig();
  const got = back ? back.items.map((i) => i.pseudo) : null;
  const ok = JSON.stringify(got) === JSON.stringify(names) && (back?.title ?? undefined) === (title || undefined);
  if (!ok) bad++;
  console.log(ok ? "PASS" : "FAIL", label, "|", url.slice(url.indexOf("#")), "|", JSON.stringify(got));
};
check("simple", ["Paul", "Mamie", "Tom"]);
check("doublons", ["Alice", "Alice", "Alice", "Bob"]);
check("virgule dans un nom", ["Alice", "Alice", "Alice", "Bob", "Dupont, Marie"]);
check("virgule + titre", ["Dupont, Marie", "Martin, Paul"], "Classe de 5e B");
check("accents, espaces, &, #", ["Zoé & Léa", "N° 12 #3", "Ça va ?"], "Fête");
// old links
loc.hash = "#entries=A%2CB%2CC&title=T"; loc.search = "";
let o = readShareURLConfig(); let ok = JSON.stringify(o?.items.map((i) => i.pseudo)) === '["A","B","C"]' && o?.title === "T"; if (!ok) bad++;
console.log(ok ? "PASS" : "FAIL", "ancien lien #entries=A,B,C");
loc.hash = ""; loc.search = "?entries=A,B%20b,C";
o = readShareURLConfig(); ok = JSON.stringify(o?.items.map((i) => i.pseudo)) === '["A","B b","C"]'; if (!ok) bad++;
console.log(ok ? "PASS" : "FAIL", "très ancien lien ?entries=");
console.log(bad ? `ECHECS: ${bad}` : "TOUT PASSE");
