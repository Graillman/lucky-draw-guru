// Proof of the coin's arithmetic (src/lib/coinLab.ts), without a browser.
//
//   node scripts/check-coin.mjs          (Node 22.18+ reads the .ts files itself;
//                                         older Node: needs `esbuild` in node_modules)
//
// What it proves:
//  1. The fairness band is the exact binomial one: for every n from 1 to 1 000
//     (and 2 000, 5 000, 10 000), fairBand(n) = [lo, n - lo] with lo the
//     largest count such that a fair coin gives fewer heads at most 2.5 % of
//     the time, computed with whole numbers (BigInt), and its stated share is
//     the exact one. For a million flips it agrees with the bell curve.
//  2. 10 000 series of 100 flips, drawn like the page draws them (drawFlips
//     with the browser's cryptographic generator, then with a seeded one):
//     at least 95 % fall in the band, near its exact share (96.48 %). The
//     same for series of 10 and of 1 000 flips.
//  3. The running frequency of heads, the counts, the streak, the longest
//     run and the last flips of FlipLog agree with a plain count, flip by
//     flip, over series added in pieces; the chart's and the table's counts
//     are in order and end on the total.
//  4. 1 000 000 flips with the cryptographic generator: heads and tails each
//     about 50 % (within 0.25 point: five standard deviations).
//  5. The streak figures the pages quote, exactly and in 10 000 simulated
//     series (FlipLog.longestRun).
//  6. The page uses this draw and this band (checked in the island's source).
// Exit code 0 when everything holds, 1 otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadTs(rel) {
  const file = path.join(root, rel);
  try {
    return await import(pathToFileURL(file).href);
  } catch {
    // Node cannot read TypeScript here: strip the types with esbuild.
    for (const c of ['esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js']) {
      try {
        const esbuild = await import(c);
        const out = (esbuild.transformSync ?? esbuild.default.transformSync)(fs.readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm' }).code;
        const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'coin-')), path.basename(file, '.ts') + '.mjs');
        fs.writeFileSync(tmp, out);
        return await import(pathToFileURL(tmp).href);
      } catch { /* next */ }
    }
    throw new Error(`Cannot load ${rel}: use Node 22.18+ or install esbuild.`);
  }
}
const lab = await loadTs('src/lib/coinLab.ts');
const { cryptoRandomInts } = await loadTs('src/lib/cryptoRandom.ts');
const { fairBand, inBand, drawFlips, FlipLog, chartCounts, checkpoints, MAX_FLIPS } = lab;

let failed = 0;
const ok = (cond, label, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};
const pct = (x, d = 2) => `${(100 * x).toFixed(d)} %`;

// A seeded generator (mulberry32): the same series at every run.
function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (count, max) => Array.from({ length: count }, () => Math.floor(next() * max));
}

// ── 1. The band, against whole-number arithmetic ─────────────────────────
// Row n of Pascal's triangle, as BigInt.
function pascalRow(n) {
  const row = new Array(n + 1);
  row[0] = 1n;
  for (let k = 1; k <= n; k++) row[k] = (row[k - 1] * BigInt(n - k + 1)) / BigInt(k);
  return row;
}
function exactBand(n) {
  const row = pascalRow(n);
  const total = 1n << BigInt(n);
  // the largest lo ≤ n/2 with P(X < lo) ≤ 2.5 %, i.e. 40 · Σ_{k<lo} C(n,k) ≤ 2^n
  let below = 0n, lo = 0;
  for (let k = 0; k <= Math.floor(n / 2); k++) {
    if (40n * below > total) break;
    lo = k;
    below += row[k];
  }
  // (the loop leaves lo at the last k whose tail Σ_{j<k} was ≤ 2.5 %)
  let tail = 0n;
  for (let k = 0; k < lo; k++) tail += row[k];
  const mass = Number(((total - 2n * tail) * 10n ** 15n) / total) / 1e15;
  return { lo, hi: n - lo, mass };
}
{
  let bad = [], worstMass = 0;
  const ns = [...Array.from({ length: 1000 }, (_, i) => i + 1), 2000, 5000, 10000];
  for (const n of ns) {
    const b = fairBand(n), e = exactBand(n);
    if (b.lo !== e.lo || b.hi !== e.hi) bad.push(`${n}: [${b.lo}, ${b.hi}] instead of [${e.lo}, ${e.hi}]`);
    worstMass = Math.max(worstMass, Math.abs(b.mass - e.mass));
    if (e.mass < 0.95) bad.push(`${n}: exact share ${e.mass} under 95 %`);
  }
  ok(bad.length === 0, `band = exact binomial band for n = 1…1 000, 2 000, 5 000, 10 000 (${ns.length} sizes)`, bad.slice(0, 3).join('; '));
  ok(worstMass < 1e-9, 'the stated share of each band is the exact one', `worst gap ${worstMass.toExponential(2)}`);
  for (const [n, lo, hi] of [[10, 2, 8], [50, 18, 32], [100, 40, 60], [1000, 469, 531]]) {
    const b = fairBand(n);
    ok(b.lo === lo && b.hi === hi, `n = ${n}: ${b.lo} to ${b.hi} heads (share ${pct(b.mass)})`);
  }
  // A million flips: the bell curve gives n/2 ± 1.96·√n/2, to a head or two.
  const n = 1_000_000, b = fairBand(n), half = (1.959964 * Math.sqrt(n)) / 2;
  ok(Math.abs(b.lo - (n / 2 - half)) <= 2 && b.hi === n - b.lo && b.mass >= 0.95 && b.mass < 0.951,
    `n = 1 000 000: ${b.lo} to ${b.hi} (bell curve: ${Math.round(n / 2 - half)} to ${Math.round(n / 2 + half)}), share ${pct(b.mass, 3)}`);
}

// ── 2. 10 000 series in the band ─────────────────────────────────────────
function coverage(n, series, ints) {
  const band = fairBand(n);
  let inside = 0;
  for (let s = 0; s < series; s++) {
    const f = drawFlips(n, ints);
    let h = 0;
    for (let i = 0; i < f.length; i++) h += f[i];
    if (inBand(band, h)) inside++;
  }
  return { band, share: inside / series };
}
for (const [name, ints] of [['crypto', cryptoRandomInts], ['seeded', seeded(20261214)]]) {
  for (const n of [10, 100, 1000]) {
    const { band, share } = coverage(n, 10_000, ints);
    // the share of 10 000 series varies by √(p(1-p)/10 000): 4 standard deviations of room
    const sd = Math.sqrt((band.mass * (1 - band.mass)) / 10_000);
    ok(share >= 0.95 && Math.abs(share - band.mass) <= 4 * sd,
      `${name}: 10 000 series of ${n} flips, ${pct(share)} in [${band.lo}, ${band.hi}]`, `exact share ${pct(band.mass)} ± ${pct(4 * sd)}`);
  }
}

// ── 3. The running frequency and the counts ──────────────────────────────
{
  const ints = seeded(7);
  const log = new FlipLog();
  const all = [];
  for (const size of [1, 1, 10, 100, 1, 1000, 10, 2500, 1, 100]) {
    const f = drawFlips(size, ints);
    log.add(f);
    all.push(...f);
  }
  let heads = 0, badFreq = 0, badHeads = 0;
  for (let k = 1; k <= all.length; k++) {
    heads += all[k - 1];
    if (log.headsUpTo(k) !== heads) badHeads++;
    if (Math.abs(log.frequency(k) - heads / k) > 1e-15) badFreq++;
    if (log.at(k) !== all[k - 1]) badHeads++;
  }
  ok(log.length === all.length && badHeads === 0 && badFreq === 0,
    `frequency of heads after each of ${all.length} flips = heads ÷ flips`, `${badHeads + badFreq} differences`);
  ok(log.frequency(0) === 0 && log.headsUpTo() === heads, 'before the first flip 0; all flips: the total');
  // the streak and the longest run
  let s = 1;
  while (s < all.length && all[all.length - 1 - s] === all[all.length - 1]) s++;
  let best = 0, bestFlip = 1, cur = 0;
  for (let i = 0; i < all.length; i++) {
    cur = i > 0 && all[i] === all[i - 1] ? cur + 1 : 1;
    if (cur > best) { best = cur; bestFlip = all[i]; }
  }
  const st = log.streak(), lr = log.longestRun();
  ok(st.length === s && st.flip === all[all.length - 1], `current streak: ${st.length}`);
  ok(lr.length === best && lr.flip === bestFlip, `longest run: ${lr.length} ${lr.flip ? 'heads' : 'tails'}`);
  const last = log.last(24);
  ok(last.length === 24 && last.every((v, i) => v === all[all.length - 1 - i]), 'the last 24 flips, newest first');
  // the chart's points and the table's stops
  const cc = chartCounts(log.length);
  ok(cc.length <= 601 && cc[0] === 1 && cc[cc.length - 1] === log.length && cc.every((v, i) => i === 0 || v > cc[i - 1]),
    `chart: ${cc.length} points from 1 to ${log.length}, in order`);
  ok(JSON.stringify(checkpoints(1000)) === '[10,20,50,100,200,500,1000]' && JSON.stringify(checkpoints(110)) === '[10,20,50,100,110]',
    'table stops: 10, 20, 50, 100, 200, 500, 1 000 … and the total');
  log.clear();
  ok(log.length === 0 && log.headsUpTo() === 0 && log.streak().length === 0, 'start over empties the series');
  // the cap
  const big = new FlipLog();
  big.add(new Uint8Array(MAX_FLIPS - 5));
  const added = big.add(new Uint8Array(10).fill(1));
  ok(added === 5 && big.length === MAX_FLIPS && big.headsUpTo() === 5, `at most ${MAX_FLIPS.toLocaleString('en')} flips kept`);
}

// ── 4. A million flips ───────────────────────────────────────────────────
{
  const n = 1_000_000;
  const f = drawFlips(n, cryptoRandomInts);
  let h = 0;
  for (let i = 0; i < n; i++) h += f[i];
  const share = h / n;
  ok(Math.abs(share - 0.5) <= 0.0025, `1 000 000 flips: heads ${pct(share, 3)}, tails ${pct(1 - share, 3)}`, 'within 0.25 point of 50 %');
  // one flip at a time, as the coin's tap draws it
  let one = 0;
  for (let i = 0; i < 100_000; i++) one += drawFlips(1, cryptoRandomInts)[0];
  ok(Math.abs(one / 100_000 - 0.5) <= 0.008, `100 000 single flips: heads ${pct(one / 100_000)}`, 'within 0.8 point (5 sd)');
}

// ── 5. The streaks the pages quote ───────────────────────────────────────
// The FAQ says: 5 heads in a row = 1 in 32, 10 = 1 in 1 024; in 100 flips a
// run of at least 6 identical results comes about 4 times in 5, at least 7
// about half the time; the facts: in 50 flips a run of 5 or 6 is normal.
// Exact (whole-number counting of the sequences with no such run), then
// checked against 10 000 simulated series and FlipLog.longestRun().
function pRun(n, k) {
  // ways[r]: sequences so far whose last run has length r (< k), both sides
  let ways = new Array(k).fill(0n);
  ways[1] = 2n;
  for (let i = 2; i <= n; i++) {
    const next = new Array(k).fill(0n);
    let all = 0n;
    for (let r = 1; r < k; r++) all += ways[r];
    next[1] = all;
    for (let r = 1; r < k - 1; r++) next[r + 1] = ways[r];
    ways = next;
  }
  const none = ways.reduce((a, b) => a + b, 0n);
  return 1 - Number((none * 10n ** 12n) / (1n << BigInt(n))) / 1e12;
}
{
  ok(2 ** -5 === 1 / 32 && 2 ** -10 === 1 / 1024, '5 heads in a row: 1 in 32; 10 in a row: 1 in 1 024');
  const p6 = pRun(100, 6), p7 = pRun(100, 7), p5of50 = pRun(50, 5), p6of50 = pRun(50, 6);
  ok(Math.abs(p6 - 0.8) < 0.02, `100 flips, a run of 6 or more: ${pct(p6)} ("about 4 times in 5")`);
  ok(Math.abs(p7 - 0.5) < 0.05, `100 flips, a run of 7 or more: ${pct(p7)} ("about half the time")`);
  ok(p5of50 > 0.8 && p6of50 > 0.5, `50 flips, a run of 5 or more: ${pct(p5of50)}, of 6 or more: ${pct(p6of50)} ("normal")`);
  const ints = seeded(99);
  let six = 0, seven = 0;
  for (let i = 0; i < 10_000; i++) {
    const log = new FlipLog();
    log.add(drawFlips(100, ints));
    const r = log.longestRun().length;
    if (r >= 6) six++;
    if (r >= 7) seven++;
  }
  const sd6 = Math.sqrt((p6 * (1 - p6)) / 10_000), sd7 = Math.sqrt((p7 * (1 - p7)) / 10_000);
  ok(Math.abs(six / 10_000 - p6) <= 4 * sd6 && Math.abs(seven / 10_000 - p7) <= 4 * sd7,
    `10 000 simulated series of 100: run ≥ 6 in ${pct(six / 10_000)}, ≥ 7 in ${pct(seven / 10_000)} (longestRun agrees with the exact count)`);
}

// ── 6. The page draws with this ──────────────────────────────────────────
{
  const src = fs.readFileSync(path.join(root, 'src/components/CoinFlipperIsland.tsx'), 'utf8');
  const draws = src.split('\n').filter((l) => l.includes('drawFlips('));
  ok(draws.length === 2 && draws.every((l) => /drawFlips\(.*, cryptoRandomInts\);/.test(l)) && draws.some((l) => l.includes('drawFlips(1, ')),
    'the island draws one flip and a series with drawFlips(…, cryptoRandomInts)', `${draws.length} draws`);
  ok(/fairBand\(total\)/.test(src) && /fairBand\(shown\.count\)/.test(src), 'the panel and the felt use fairBand');
  ok(!/Math\.random/.test(src), 'no Math.random in the island');
}

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
