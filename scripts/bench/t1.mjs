import { open, pasteList, state, click, check, done } from './lib.mjs';
const { browser, page, errors } = await open();
const A7 = 'Alice\nAlice\nAlice\nAlice\nAlice\nAlice\nAlice\nBob\nChloé';
// T1 : une ligne = une part
await pasteList(page, A7);
let s = await state(page);
check('T1 9 lignes, compteur 9', s.count === '9' && s.lines.length === 9, s);
check('T1 lien « Retirer les doublons (6) »', s.links.some(l => /\(6\)/.test(l)), s.links);
await click(page, /doublons|duplicates/);
s = await state(page);
check('T1 après retrait des doublons : 3 lignes', s.count === '3' && s.lines.join() === 'Alice,Bob,Chloé', s);
check('T1 « Annuler » proposé', /Annuler/.test(s.notice ?? ''), s.notice);
await click(page, /^Annuler$/);
s = await state(page);
check('T1 Annuler rend les 9 lignes', s.count === '9', s);
// T2 : « Nom, Prénom »
await pasteList(page, 'Dupont, Marie\nMartin, Paul\nDurand, Léa\nPetit, Marie');
s = await state(page);
check('T2 quatre élèves, quatre parts', s.count === '4' && s.lines[0] === 'Dupont, Marie', s);
// T5c : dans une liste « Nom, Prénom », la ligne d'ajout garde la virgule
const add = async (text) => { await page.evaluate(async (text) => {
  const input = [...document.querySelectorAll('input')].find(i => i.type === 'text' || !i.type);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  input.focus(); setter.call(input, text); input.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 60));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
  const form = input.closest('form'); if (form) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}, text); await page.waitForTimeout(250); };
await add('Leroy, Tom');
s = await state(page);
check('T5c ajout « Leroy, Tom » = une part', s.count === '5' && s.lines[4] === 'Leroy, Tom', s);
// T3/T4 : une seule ligne avec des virgules ou des points-virgules
await pasteList(page, 'Alice, Bob, Chloé');
s = await state(page);
check('T3 « Alice, Bob, Chloé » = 3 noms', s.count === '3' && s.lines.join('|') === 'Alice|Bob|Chloé', s);
await pasteList(page, 'Un; Deux; Trois; Quatre');
s = await state(page);
check('T4 points-virgules = 4 noms', s.count === '4', s);
// T5 : ligne d'ajout
await add('Deux');
s = await state(page);
check('T5 un nom déjà là peut être ajouté', s.count === '5' && s.lines[4] === 'Deux', s);
await add('Zoé, Yann');
s = await state(page);
check('T5b « Zoé, Yann » ajoute deux noms', s.count === '7' && s.lines.slice(5).join('|') === 'Zoé|Yann', s);
// T11 : écrire une virgule dans une ligne
await page.evaluate(() => { const box = document.querySelector('textarea'); const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; box.focus(); setter.call(box, box.value.replace('Zoé', 'Zoé, la grande')); box.dispatchEvent(new Event('input', { bubbles: true })); });
await page.waitForTimeout(250);
s = await state(page);
check('T11 une virgule écrite reste dans sa ligne', s.count === '7' && s.lines[5] === 'Zoé, la grande', s);
// T10 : pourcentages incomplets
await pasteList(page, 'Paul 50 %\nMamie 30 %\nTom 20 %\nLéa');
s = await state(page);
check('T10 lien « Régler les chances avec ces % »', s.links.some(l => /chances avec ces/.test(l)), s);
await click(page, /chances avec ces/);
const odds = await page.evaluate(() => [...document.querySelectorAll('.pn-odds li')].map(li => li.innerText.replace(/\s+/g, ' ').trim()));
check('T10 parts lues : Paul 37,5 %, Léa 25 %', odds.length === 4 && /Paul\s*37,5/.test(odds[0]) && /Léa\s*25/.test(odds[3]), odds);
// T10b : liste sûre toujours lue seule
await page.evaluate(() => { const row = document.querySelector('.pn-label-row'); const b = [...row.querySelectorAll('button,[role=radio],label,input')].find(e => /Noms/.test(e.innerText || e.value || e.getAttribute('aria-label') || '')); (b || row).click(); });
await page.waitForTimeout(300);
await pasteList(page, 'Paul 50 %\nMamie 30 %\nTom 20 %');
s = await state(page);
check('T10b liste à 100 % lue seule (noms sans %)', s.lines.join() === 'Paul,Mamie,Tom', s);
await done(browser, errors);
