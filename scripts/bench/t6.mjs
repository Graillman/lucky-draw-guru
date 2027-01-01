import fs from 'fs';
import { open, pasteList, state, click, check, done } from './lib.mjs';
const { browser, page, errors } = await open('', { acceptDownloads: true });
const openSettings = async () => { await page.evaluate(() => { const t = [...document.querySelectorAll('.pn-tab')]; t[t.length - 1].click(); }); await page.waitForTimeout(300); };
const openNames = async () => { await page.evaluate(() => { document.querySelectorAll('.pn-tab')[0].click(); }); await page.waitForTimeout(300); };
await page.evaluate(() => {
  const make = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (b) => { window.__blob = b; return make(b); };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl = this.download; return; } return click.call(this); };
});
const save = async () => {
  await openSettings();
  await page.evaluate(() => { window.__dl = null; window.__blob = null; });
  await page.evaluate(() => document.querySelector('[data-act="save-file"]').click());
  await page.waitForTimeout(200);
  const got = await page.evaluate(async () => ({ name: window.__dl, text: window.__blob ? await window.__blob.text() : null, type: window.__blob && window.__blob.type, bytes: window.__blob ? [...new Uint8Array(await window.__blob.arrayBuffer()).slice(0, 3)] : null }));
  const p = '/tmp/roue-' + Date.now() + '.csv';
  // (blob.text() drops the byte-order mark; the file on disk keeps it, as the download does)
  fs.writeFileSync(p, (got.bytes && got.bytes.join() === '239,187,191' ? '\uFEFF' : '') + (got.text ?? ''), 'utf8');
  await openNames();
  return { name: got.name, path: p, text: fs.readFileSync(p, 'utf8'), bom: got.bytes && got.bytes.join() === '239,187,191', type: got.type };
};
const importFile = async (path) => {
  await openNames();
  const input = await page.$('.ws-panel input[type=file]:not([accept="image/*"])') || await page.$('input[type=file]:not([accept="image/*"])');
  await input.setInputFiles(path);
  await page.waitForTimeout(500);
};
const chances = () => page.evaluate(() => document.querySelector('.ws-panel').innerText.replace(/\s+/g, ' '));

// 1. Simple list with duplicates, commas, a formula-like name, a long name, a header-like first name
const long = 'Qui fait la vaisselle ce soir après le grand dîner de famille du dimanche ?';
const L1 = ['Nom', 'Alice', 'Alice', 'Alice', 'Dupont, Marie', 'Zoé "Zo" Martin', '=SOMME(1;2)', '-5', '+33 6 12', long, 'Léa; Tom'];
await pasteList(page, L1.join('\n'));
let s = await state(page);
check('liste de départ : 11 lignes', s.count === '11' && s.lines.join('|') === L1.join('|'), s);
await openSettings();
const btn = await page.evaluate(() => { const b = document.querySelector('[data-act="save-file"]'); return b ? { text: b.innerText.trim(), title: b.title, disabled: b.disabled } : null; });
check('bouton « Enregistrer » dans Réglages', btn && btn.text === 'Enregistrer' && !btn.disabled, btn);
const f1 = await save();
check('nom du fichier par défaut', f1.name === 'real-wheel-picker.csv', f1.name);
check('le fichier commence par le titre de colonne', f1.text.replace(/^\uFEFF/, '').startsWith('"Name (Real Wheel Picker)"\r\n"Nom"\r\n"Alice"'), f1.text.slice(0, 80));
check('formules neutralisées dans le fichier', f1.text.includes(`"'=SOMME(1;2)"`) && f1.text.includes(`"'-5"`) && f1.text.includes(`"'+33 6 12"`), f1.text);
await pasteList(page, 'Un\nDeux\nTrois');
await importFile(f1.path);
s = await state(page);
check('le fichier rouvre la même liste, ligne pour ligne', s.count === '11' && s.lines.join('|') === L1.join('|'), s);
check('un mot et un retour après l\'import', /Annuler/.test(s.notice || ''), s.notice);

// 2. Weighted wheel
await pasteList(page, 'Paul 50%\nMamie 30%\nTom 20%\nLéa');
await click(page, /Régler les chances/);
let txt = await chances();
check('chances réglées', /Paul ?37,5 %/.test(txt) && /Léa ?25 %/.test(txt), txt.slice(0, 200));
const f2 = await save();
check('fichier avec la colonne des chances', /^\uFEFF?"Name \(Real Wheel Picker\)","Weight"\r\n"Paul",/.test(f2.text), f2.text.slice(0, 120));
// other list, equal chances
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Chances égales/.test(x.innerText)); b && b.click(); });
await page.waitForTimeout(300);
await openNames();
await page.evaluate(() => { const ns = [...document.querySelectorAll('.ws-panel button')].filter((b) => /^Noms$/.test(b.innerText.trim())); ns[ns.length - 1].click(); });
await page.waitForTimeout(300);
await pasteList(page, 'Paul\nX\nY');
await importFile(f2.path);
txt = await chances();
check('le fichier rouvre les chances : 37,5 / 22,5 / 15 / 25', /Paul ?37,5 %/.test(txt) && /Mamie ?22,5 %/.test(txt) && /Tom ?15 %/.test(txt) && /Léa ?25 %/.test(txt), txt.slice(0, 260));

// 3. Title in the file name; 1,200 names
await page.evaluate(() => { const ns = [...document.querySelectorAll('.ws-panel button')].filter((b) => /^Noms$/.test(b.innerText.trim())); ns[ns.length - 1].click(); });
await page.waitForTimeout(300);
const big = Array.from({ length: 1200 }, (_, i) => 'Invité ' + (i + 1));
await pasteList(page, big.join('\n'));
const f3 = await save();
await pasteList(page, 'A\nB');
await importFile(f3.path);
s = await state(page);
check('1 200 noms : tous relus', s.lines.length === 1200 && s.lines[1199] === 'Invité 1200', [s.count, s.lines.length]);
await done(browser, errors);
