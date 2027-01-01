import { open, pasteList, state, click, check, done } from './lib.mjs';
const ticket = (page) => page.evaluate(() => [...document.querySelectorAll('button')].some(b => /^(Relancer|Continuer|Recommencer)/i.test(b.innerText.trim())));
async function draw(page) {
  if (!(await click(page, /^Lancer la roue$/, 1000))) return false;
  await click(page, /^Passer$/, 300);
  for (let i = 0; i < 60; i++) { if (await ticket(page)) return true; await page.waitForTimeout(250); }
  return false;
}
const toggle = (page) => page.evaluate(() => { const sw = [...document.querySelectorAll('input[role=switch]')].find(i => /Retirer le gagnant/i.test(i.closest('label')?.innerText ?? '')); if (sw && !sw.checked) sw.click(); return !!sw && sw.checked; });
// ── accueil : élimination jusqu'au bout avec un nom répété ──
{
  const { browser, page, errors } = await open();
  await pasteList(page, 'Alice\nAlice\nBob');
  await toggle(page); await page.waitForTimeout(200);
  let text = '';
  for (let i = 0; i < 4; i++) {
    const ok = await draw(page);
    if (!ok) break;
    text = await page.evaluate(() => document.body.innerText);
    if (/Classement final/.test(text)) break;
    await click(page, /^(Fermer|Continuer)/, 300);
  }
  const s = await state(page);
  check('T7b la manche finit par un classement', /Classement final/.test(text), { s });
  check('T7b un seul nom reste', new Set(s.lines).size === 1, s);
  await click(page, /^Fermer/, 300);
  await click(page, /Recommencer|Remettre/, 400);
  const r = await state(page);
  check('T7b « Recommencer » rend les 3 lignes', r.count === '3' && r.lines.filter(l => l === 'Alice').length === 2, r);
  check('T7b aucune erreur', errors.length === 0, errors);
  await browser.close();
}
// ── pages d'élimination : rien ne change (un nom compte une fois, les virgules séparent) ──
{
  const { browser, page, errors } = await open('?elim=1');
  await pasteList(page, 'Alice\nAlice\nBob\nChloé');
  let s = await state(page);
  check('T8 élimination : « Alice » écrit deux fois compte une fois', s.count === '3', s);
  await pasteList(page, 'Dupont, Marie\nMartin, Paul');
  s = await state(page);
  check('T8 élimination : les virgules séparent toujours (4)', s.count === '4', s);
  await pasteList(page, 'Un\nDeux\nTrois');
  let text = '';
  for (let i = 0; i < 3; i++) { if (!(await draw(page))) break; text = await page.evaluate(() => document.body.innerText); if (/Classement final/.test(text)) break; await click(page, /^(Fermer|Continuer)/, 300); }
  check('T8 élimination : classement final après 2 tirages', /Classement final/.test(text), (await state(page)));
  await done(browser, errors);
}
