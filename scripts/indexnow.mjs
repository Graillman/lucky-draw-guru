// Tells the search engines that take part in IndexNow (Bing, Yandex, Seznam,
// Naver…) which pages changed in the deployment that just went live.
// Run by .github/workflows/indexnow.yml after each push to main.
//
// The key is public by design: IndexNow checks that the same key is served at
// https://realwheelpicker.com/<key>.txt (public/<key>.txt in this repository).
import fs from 'node:fs';

const SITE = 'https://realwheelpicker.com';
const KEY = 'a3f8b2c1d4e5f6a7b8c9d0e1f2a3b4c5';
const STATE = '.indexnow/last.json';
const commit = process.env.COMMIT || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Pages whose fingerprint is new or different, plus pages that disappeared. */
export function changedUrls(previous, current) {
  const changed = Object.keys(current).filter((u) => previous[u] !== current[u]);
  const removed = Object.keys(previous).filter((u) => !(u in current));
  return [...changed, ...removed];
}

async function liveManifest() {
  const res = await fetch(`${SITE}/page-hashes.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

async function main() {
  // Wait until the site serves this commit (Cloudflare Pages needs a few minutes).
  let manifest = null;
  for (let i = 0; i < 40; i++) {
    manifest = await liveManifest().catch(() => null);
    if (manifest && (!commit || manifest.commit === commit)) break;
    await sleep(15000);
  }
  if (!manifest || !manifest.pages) {
    console.log('No page-hashes.json on the live site yet: nothing sent.');
    return;
  }
  if (commit && manifest.commit !== commit) {
    console.log(`The live site still serves ${manifest.commit}; using what is live.`);
  }

  const previous = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
  const urlList = changedUrls(previous, manifest.pages);
  if (urlList.length === 0) {
    console.log('No page changed: nothing sent.');
  } else {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
    });
    console.log(`IndexNow: ${urlList.length} URL(s) sent, HTTP ${res.status}`);
    if (res.status !== 200 && res.status !== 202) {
      // Keep the old state so the next run sends these pages again.
      process.exitCode = 1;
      return;
    }
  }
  fs.mkdirSync('.indexnow', { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(manifest.pages));
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
