// "Clear results" can be taken back: the same "Undo" as a name taken off, on the list's
// view, until the next change or the next spin.
import { open, pasteList, state, click, check, done, PAGE } from './lib.mjs';
const ticket = (page) => page.evaluate(() => [...document.querySelectorAll('button')].some(b => /^(Relancer|Continuer)/i.test(b.innerText.trim())));
async function draw(page) {
  const ok = await click(page, /^Lancer la roue$/, 1000);
  if (!ok) return false;
  await click(page, /^Passer$/, 300);
  for (let i = 0; i < 60; i++) { if (await ticket(page)) return true; await page.waitForTimeout(250); }
  return false;
}
const closeTicket = async (page) => { await page.evaluate(() => { const b = document.querySelector('[aria-label="Fermer"]'); b && b.click(); }); await page.waitForTimeout(500); };
const results = (page) => page.evaluate(() => {
  const tab = [...document.querySelectorAll('.pn-tab')].find((t) => /R.sultats/.test(t.innerText));
  const stored = localStorage.getItem('rwp:results:home');
  return { tab: tab ? tab.innerText.replace(/\s+/g, ' ').trim() : null, stored: stored ? JSON.parse(stored) : null };
});
const rows = async (page) => {
  await page.evaluate(() => { const t = [...document.querySelectorAll('.pn-tab')].find((x) => /R.sultats/.test(x.innerText)); t && t.click(); });
  await page.waitForTimeout(400);
  return page.evaluate(() => [...document.querySelectorAll('.ws-draw')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()));
};
const clear = async (page) => {
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && /^Effacer/i.test((x.innerText || '').trim())); b && b.click(); });
  await page.waitForTimeout(500);
};
const reload = async (page) => { await page.goto(PAGE); await page.waitForSelector('textarea', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(700); };

const { browser, page, errors } = await open();
await pasteList(page, 'Paul\nMamie\nTom\nLéa\nNina');
for (let i = 0; i < 3; i++) { check(`tirage ${i + 1}`, await draw(page)); await closeTicket(page); }
const before = await rows(page);
check('trois résultats avant d\'effacer', before.length === 3, before);
await clear(page);
let r = await results(page);
let s = await state(page);
check('effacés : plus d\'onglet, plus rien d\'écrit', r.tab === null && r.stored === null, r);
check('la phrase dit ce qui vient d\'être fait', /R.sultats effac.s/.test(s.notice || ''), s.notice);
const undoShown = await page.evaluate(() => { const line = document.querySelector('.pn-toast'); return !!line && [...line.querySelectorAll('button')].some((b) => /^Annuler$/i.test(b.innerText.trim())); });
check('« Annuler » est dans la même ligne', undoShown, s.notice);
check('la liste n\'a pas bougé', s.lines.join('|') === 'Paul|Mamie|Tom|Léa|Nina', s.lines);
await click(page, /^Annuler$/, 500);
r = await results(page);
check('annulé : l\'onglet revient avec ses 3 résultats', /3/.test(r.tab || ''), r.tab);
check('annulé : ils sont de nouveau écrits sur l\'appareil', !!r.stored && r.stored.n === 3 && r.stored.h.length === 3, r.stored && [r.stored.n, r.stored.h.length]);
const after = await rows(page);
check('annulé : les mêmes lignes, dans le même ordre', JSON.stringify(after) === JSON.stringify(before), after);
await page.evaluate(() => document.querySelectorAll('.pn-tab')[0].click());
await page.waitForTimeout(300);
s = await state(page);
check('annulé : la liste n\'a toujours pas bougé', s.lines.join('|') === 'Paul|Mamie|Tom|Léa|Nina', s.lines);
// the number of the next draw goes on
await page.evaluate(() => document.querySelectorAll('.pn-tab')[0].click());
await page.waitForTimeout(300);
check('tirage 4', await draw(page));
const n4 = await page.evaluate(() => (document.querySelector('.win-ticket')?.innerText || '').replace(/\s+/g, ' ').match(/n° ?\d+/)?.[0]);
check('le numéro continue après « Annuler »', n4 === 'n° 4', n4);
await closeTicket(page);
// cleared, then a spin: nothing to take back (the results start again at 1)
await rows(page);
await clear(page);
await page.evaluate(() => document.querySelectorAll('.pn-tab')[0].click());
await page.waitForTimeout(300);
check('tirage après effacement', await draw(page));
const n1 = await page.evaluate(() => (document.querySelector('.win-ticket')?.innerText || '').replace(/\s+/g, ' ').match(/n° ?\d+/)?.[0]);
check('effacés puis un tirage : on repart à 1', n1 === 'n° 1', n1);
await closeTicket(page);
s = await state(page);
check('après ce tirage, « Annuler » ne ramène plus les anciens', !/R.sultats effac.s/.test(s.notice || ''), s.notice);
// Ctrl+Z does the same as the word
await rows(page);
await clear(page);
await page.evaluate(() => document.body.focus());
await page.keyboard.press('Control+z');
await page.waitForTimeout(500);
r = await results(page);
check('Ctrl+Z ramène aussi les résultats', /1/.test(r.tab || '') && !!r.stored && r.stored.h.length === 1, r);
// cleared, then the page is left: they do not come back by themselves
await rows(page);
await clear(page);
await reload(page);
r = await results(page);
check('effacés puis rechargé : ils ne reviennent pas', r.tab === null && r.stored === null, r);
await done(browser, errors);
