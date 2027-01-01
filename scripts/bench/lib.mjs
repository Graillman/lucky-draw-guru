import { createRequire } from 'module';
const require = createRequire((process.env.TOOLS || '/opt/npm-tools/node_modules') + '/');
/** The bench's page, a file beside this one. */
export const PAGE = new URL('./index.html', import.meta.url).href;
const { chromium } = require('playwright');
export async function open(query = '', opts = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|supabase|fetch/i.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await page.goto(PAGE + query);
  await page.waitForSelector('textarea', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  return { browser, page, errors };
}
/** Pastes text over the whole list (as a visitor who selects all and pastes). */
export async function pasteList(page, text) {
  await page.evaluate((text) => {
    const box = document.querySelector('textarea');
    box.focus(); box.select();
    const dt = new DataTransfer(); dt.setData('text/plain', text);
    box.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, text);
  await page.waitForTimeout(250);
}
export const state = (page) => page.evaluate(() => ({
  count: document.querySelector('.pn-count')?.textContent ?? null,
  lines: document.querySelector('textarea')?.value.split('\n') ?? [],
  notice: document.querySelector('.pn-toast')?.innerText?.replace(/\s+/g, ' ') ?? null,
  links: [...document.querySelectorAll('.pn-link')].map((b) => b.innerText.trim()),
}));
export const click = async (page, re, wait = 250) => {
  const ok = await page.evaluate((src) => {
    const re = new RegExp(src, 'i');
    const b = [...document.querySelectorAll('button')].find((b) => !b.disabled && re.test((b.innerText || b.getAttribute('aria-label') || '').trim()));
    if (b) b.click();
    return !!b;
  }, re.source);
  await page.waitForTimeout(wait);
  return ok;
};
let failed = 0;
export const check = (name, ok, detail = '') => { if (!ok) failed++; console.log((ok ? 'OK   ' : 'ECHEC') + ' ' + name + (ok ? '' : '  → ' + JSON.stringify(detail))); };
export const done = async (browser, errors) => { check('aucune erreur dans la page', errors.length === 0, errors.slice(0, 4)); await browser.close(); console.log(failed ? `\n${failed} ÉCHEC(S)` : '\nTOUT EST BON'); process.exit(failed ? 1 : 0); };
