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
const openResults = async (page) => { await page.evaluate(() => { const t = [...document.querySelectorAll('.pn-tab')].find((x) => /R.sultats/.test(x.innerText)); t && t.click(); }); await page.waitForTimeout(400); return page.evaluate(() => [...document.querySelectorAll('.ws-draw')].map((li) => li.innerText.replace(/\s+/g, ' ').trim())); };
const reload = async (page, query = '') => { await page.goto(PAGE + query); await page.waitForSelector('textarea', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(700); };

const { browser, page, errors } = await open();
await pasteList(page, 'Paul\nMamie\nTom\nLéa\nNina');
for (let i = 0; i < 3; i++) { check(`tirage ${i + 1}`, await draw(page)); await closeTicket(page); }
let r = await results(page);
check('trois résultats dans l\'onglet', /3/.test(r.tab || ''), r.tab);
check('trois résultats écrits sur l\'appareil, avec leur numéro', r.stored && r.stored.n === 3 && r.stored.h.length === 3 && r.stored.h.every((d) => Array.isArray(d.names) && typeof d.at === 'number'), r.stored);
const avant = await openResults(page);
await reload(page);
r = await results(page);
check('après rechargement : l\'onglet Résultats revient avec 3', /3/.test(r.tab || ''), r.tab);
const apres = await openResults(page);
check('mêmes lignes, même ordre, mêmes numéros', JSON.stringify(apres) === JSON.stringify(avant) && apres.length === 3, { avant, apres });
await page.evaluate(() => document.querySelectorAll('.pn-tab')[0].click()); await page.waitForTimeout(300);
check('un tirage de plus après rechargement', await draw(page));
const billet = await page.evaluate(() => (document.querySelector('.win-ticket')?.innerText || '').replace(/\s+/g, ' '));
check('le billet porte le numéro 4', /n°\s*4\b/.test(billet), billet.slice(0, 160));
await closeTicket(page);
r = await results(page);
check('quatre résultats gardés', r.stored && r.stored.n === 4 && r.stored.h.length === 4, r.stored && [r.stored.n, r.stored.h.length]);
// a wheel received by a link keeps the device's results
await reload(page, '?lien=1#entries=Ana%2CBen%2CChlo%C3%A9');
let s = await state(page);
r = await results(page);
check('roue reçue par lien : la liste est celle du lien', s.lines.join('|') === 'Ana|Ben|Chloé', s.lines);
check('roue reçue par lien : les résultats de l\'appareil sont encore là', /4/.test(r.tab || '') && r.stored && r.stored.h.length === 4, [r.tab, r.stored && r.stored.h.length]);
// clear
await openResults(page);
const cleared = await page.evaluate(() => { const b = [...document.querySelectorAll('button.pn-tool.is-danger, button')].find((x) => x.offsetParent !== null && /^(Effacer|Vider les r.sultats|Effacer les r.sultats)$/i.test((x.innerText || x.getAttribute('aria-label') || '').trim())); if (b) b.click(); return b ? (b.innerText || b.getAttribute('aria-label')) : [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null).map((x) => (x.innerText || x.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 30); });
await page.waitForTimeout(400);
r = await results(page);
check('« Effacer » vide aussi l\'appareil', typeof cleared === 'string' && r.stored === null && r.tab === null, { cleared, r });
await reload(page);
r = await results(page);
check('après rechargement : plus de résultats', r.tab === null && r.stored === null, r);
// corrupted storage
await page.evaluate(() => localStorage.setItem('rwp:results:home', '{"n":"x","h":[{"names":"pas une liste"},{"at":5},null,42]}'));
await reload(page);
r = await results(page);
check('valeur abîmée : la page s\'ouvre sans résultat', r.tab === null, r);
await page.evaluate(() => localStorage.setItem('rwp:results:home', 'pas du json'));
await reload(page);
s = await state(page);
check('valeur illisible : la page s\'ouvre quand même', s.count !== null, s.count);
// elimination pages keep nothing
await reload(page, '?elim=1');
await page.evaluate(() => localStorage.removeItem('rwp:results:home'));
await pasteList(page, 'A\nB\nC\nD');
await click(page, /^Lancer/, 1000); await click(page, /^Passer$/, 300);
for (let i = 0; i < 40; i++) { if (await page.evaluate(() => !!document.querySelector('.win-ticket, .ticket'))) break; await page.waitForTimeout(250); }
await page.waitForTimeout(500);
r = await results(page);
check('page par élimination : rien n\'est écrit', r.stored === null, r.stored);
await done(browser, errors);
