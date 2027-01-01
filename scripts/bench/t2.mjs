import { open, pasteList, state, click, check, done } from './lib.mjs';
const ticket = (page) => page.evaluate(() => [...document.querySelectorAll('button')].some(b => /^(Relancer|Continuer)/i.test(b.innerText.trim())));
async function draw(page) {
  const ok = await click(page, /^Lancer la roue$/, 1000);
  if (!ok) return false;
  await click(page, /^Passer$/, 300);
  for (let i = 0; i < 60; i++) { if (await ticket(page)) return true; await page.waitForTimeout(250); }
  return false;
}
const { browser, page, errors } = await open();
// T6 : « Retirer le gagnant et relancer » retire une seule ligne, et se rattrape
await pasteList(page, 'Alice\nAlice\nAlice\nAlice\nBob\nBob\nChloé');
check('T6 tirage fait', await draw(page));
const before = await state(page);
const winner = await page.evaluate(() => [...document.querySelectorAll('.ws-draw-name')].map(e => e.innerText.trim())[0] ?? null);
await click(page, /Retirer le gagnant et relancer/, 1500);
await click(page, /^Passer$/, 300);
for (let i = 0; i < 60; i++) { if (await ticket(page)) break; await page.waitForTimeout(250); }
let s = await state(page);
check('T6 une seule ligne en moins (7 → 6)', before.count === '7' && s.count === '6', { before: before.count, after: s.count, lines: s.lines });
await click(page, /^Fermer$/, 400);
s = await state(page);
check('T6 « Annuler » encore là après le relancement', /Annuler/.test(s.notice ?? ''), s);
await click(page, /^Annuler$/, 400);
s = await state(page);
check('T6 Annuler rend la ligne (7)', s.count === '7', s);
// T9 : plus de 20 résultats gardés
for (let i = 0; i < 23; i++) { const ok = await draw(page); if (!ok) { check('T9 tirage ' + i, false); break; } await click(page, /^Fermer$/, 150); }
const kept = await page.evaluate(() => document.querySelector('#home-tab-results .pn-tab-n')?.textContent);
check('T9 25 résultats gardés', kept === '25', kept);
// T7 : « Retirer le gagnant après chaque tirage » : une ligne part, les autres restent
await pasteList(page, 'Alice\nAlice\nAlice\nBob\nChloé');
const toggled = await page.evaluate(() => { const sw = [...document.querySelectorAll('input[role=switch]')].find(i => /Retirer le gagnant/i.test(i.closest('label,div')?.innerText ?? '')); if (sw) sw.click(); return !!sw; });
await page.waitForTimeout(300);
check('T7 interrupteur trouvé', toggled);
let names = [];
for (let i = 0; i < 3; i++) { await draw(page); names.push(await page.evaluate(() => document.querySelector('.ws-draw-name')?.innerText.trim())); await click(page, /^(Fermer|Continuer)$/, 300); }
s = await state(page);
check('T7 trois tirages, trois lignes en moins (5 → 2)', s.count === '2', { s, names });
const link = s.links.find(l => /Remettre/.test(l));
check('T7 « Remettre… » proposé', !!link, s.links);
await click(page, /Remettre/, 400);
s = await state(page);
check('T7 tout revient (5 lignes, dont 3 Alice)', s.count === '5' && s.lines.filter(l => l === 'Alice').length === 3, s);
await done(browser, errors);
