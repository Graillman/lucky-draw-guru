// Proof of the percentage wheel's draw (src/lib/weightedDraw.ts), without a browser.
//
//   node scripts/check-weighted-draw.mjs            (Node 22.18+ reads the .ts file itself;
//                                                    older Node: needs `esbuild` in node_modules)
//
// What it proves:
//  1. 10 000 draws follow the chances typed, for several lists (percentages,
//     weights, decimals, a 0.5 % slice, 100 slices): a chi-squared test per
//     list, with the browser's generator (crypto) and with a seeded one.
//  2. "Odds shown" and "odds hidden" are the SAME draw: the page has one call
//     to drawWinners(), and nothing in the function that makes it reads the
//     switch (checked in the source of the island: a later change that made
//     the draw depend on the switch would fail here).
//  3. Several winners: drawn one after the other, never twice the same.
//  4. A share link gives back the list, the unit, the number of winners and
//     the state of the switch (and links made before the switch still open).
//  5. "Adjust to 100 %" keeps the proportions and adds up to exactly 100.
// Exit code 0 when everything holds, 1 otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const libFile = path.join(root, 'src/lib/weightedDraw.ts');

async function loadLib() {
  try {
    return await import(pathToFileURL(libFile).href);
  } catch {
    // Node cannot read TypeScript here: strip the types with esbuild.
    const candidates = ['esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js'];
    for (const c of candidates) {
      try {
        const esbuild = await import(c);
        const out = (esbuild.transformSync ?? esbuild.default.transformSync)(fs.readFileSync(libFile, 'utf8'), { loader: 'ts', format: 'esm' }).code;
        const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'wdraw-')), 'weightedDraw.mjs');
        fs.writeFileSync(tmp, out);
        return await import(pathToFileURL(tmp).href);
      } catch { /* next */ }
    }
    throw new Error('Cannot load src/lib/weightedDraw.ts: use Node 22.18+ or install esbuild.');
  }
}
const lib = await loadLib();
const { drawWinners, pickWeighted, chances, fit, simulate, adjustTo100, equalShares, encodeShared, decodeShared, parseList, ODDS_SHOWN_BY_DEFAULT } = lib;

let failed = 0;
const ok = (cond, label, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};
const pct = (x) => `${(x * 100).toFixed(2)}%`;

// A seeded generator (mulberry32): the same 10 000 draws at every run.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 1. 10 000 draws follow the chances ──────────────────────────────────────
const RUNS = 10000;
const lists = {
  'the page\'s example (5, 15, 30, 50 %)': [5, 15, 30, 50],
  'weights 3, 1, 1': [3, 1, 1],
  'a rare slice (0.5 %, 99.5 %)': [0.5, 99.5],
  'decimals (12.5 × 8)': new Array(8).fill(12.5),
  'a total that is not 100 (30, 20, 10)': [30, 20, 10],
  'yes / no / maybe (45, 45, 10)': [45, 45, 10],
  '100 slices, weights 1 to 100': Array.from({ length: 100 }, (_, i) => i + 1),
};
console.log(`\n1. ${RUNS.toLocaleString('en')} draws per list, counted against the chances typed`);
for (const [name, weights] of Object.entries(lists)) {
  const expected = chances(weights);
  for (const [gen, rand] of [['crypto', undefined], ['seeded', seeded(20261212)]]) {
    const observed = new Array(weights.length).fill(0);
    for (let k = 0; k < RUNS; k++) observed[rand ? drawWinners(weights, 1, rand)[0] : drawWinners(weights, 1)[0]]++;
    const r = fit(observed, weights);
    // the largest gap between a slice's share of the draws and its chance
    const gap = Math.max(...observed.map((n, i) => Math.abs(n / RUNS - expected[i])));
    // Chance alone gives p < 0.001 once in a thousand runs: below that, the draw is off.
    ok(r.pValue > 0.001 && gap < 0.02, `${name} [${gen}]`, `chi2 = ${r.chi2.toFixed(2)}, df = ${r.df}, p = ${r.pValue.toFixed(3)}, largest gap = ${pct(gap)}`);
  }
}
{
  const weights = [5, 15, 30, 50];
  const observed = new Array(4).fill(0);
  const rand = seeded(7);
  for (let k = 0; k < RUNS; k++) observed[drawWinners(weights, 1, rand)[0]]++;
  console.log(`   example, seeded: ${observed.map((n, i) => `${weights[i]} % → ${n} (expected ${Math.round(chances(weights)[i] * RUNS)})`).join(' · ')}`);
  const sim = simulate(weights, RUNS);
  ok(sim.runs === RUNS && sim.observed.reduce((s, n) => s + n, 0) === RUNS, 'the page\'s simulator counts the same function', `observed ${sim.observed.join(', ')}`);
}
ok(pickWeighted([0, 0, 5]) === 2 && pickWeighted([0, -1, NaN]) === -1, 'a weight of 0 is never drawn; nothing to draw gives no winner');

// ── 2. Shown or hidden: one and the same draw ───────────────────────────────
console.log('\n2. The switch "Show the odds" does not touch the draw');
{
  const island = fs.readFileSync(path.join(root, 'src/components/WeightedPickerProIsland.tsx'), 'utf8');
  const calls = island.match(/\bdrawWinners\(/g) ?? [];
  ok(calls.length === 1, 'the page draws in one place only', `${calls.length} call(s) to drawWinners()`);
  const start = island.indexOf('const startSpin = useCallback(');
  const end = island.indexOf('}, []);', start);
  const body = start >= 0 && end > start ? island.slice(start, end) : '';
  ok(body.includes('drawWinners(now.items.map((i) => i.weight), count)'), 'the draw is made from the numbers of the list');
  ok(body.length > 0 && !/oddsShown|ODDS_SHOWN_BY_DEFAULT/.test(body), 'nothing in the function that draws reads the switch');
  ok(/landOnIndex=\{landOn\}/.test(island), 'the wheel is told which slice to stop on (it never draws by itself)');
  ok(!/Math\.random\(\)/.test(fs.readFileSync(libFile, 'utf8')), 'the draw uses the cryptographic generator, never Math.random()');
  // The same call twice ("shown", "hidden") with the same stream of random numbers gives the same winners.
  const a = seeded(99), b = seeded(99);
  let same = true;
  for (let k = 0; k < RUNS && same; k++) same = drawWinners([5, 15, 30, 50], 1, a)[0] === drawWinners([5, 15, 30, 50], 1, b)[0];
  ok(same, `${RUNS.toLocaleString('en')} draws "shown" and "hidden" from the same random numbers: the same winners`);
  ok(ODDS_SHOWN_BY_DEFAULT === false || ODDS_SHOWN_BY_DEFAULT === true, 'the default is one constant', `ODDS_SHOWN_BY_DEFAULT = ${ODDS_SHOWN_BY_DEFAULT}`);
}

// ── 3. Several winners ──────────────────────────────────────────────────────
console.log('\n3. Several winners: one after the other, never twice the same');
{
  const weights = [3, 1, 1];
  const rand = seeded(3);
  const first = [0, 0, 0];
  const pairs = {};
  let twice = 0;
  for (let k = 0; k < RUNS; k++) {
    const w = drawWinners(weights, 2, rand);
    if (w.length !== 2 || w[0] === w[1]) twice++;
    first[w[0]]++;
    pairs[w.join('>')] = (pairs[w.join('>')] ?? 0) + 1;
  }
  ok(twice === 0, 'nobody wins twice in a draw');
  ok(fit(first, weights).pValue > 0.001, 'the first winner follows the chances', `p = ${fit(first, weights).pValue.toFixed(3)}`);
  // P(A then B) = 3/5 × 1/2; P(B then A) = 1/5 × 3/4; P(B then C) = 1/5 × 1/4 …
  const theory = { '0>1': 0.3, '0>2': 0.3, '1>0': 0.15, '2>0': 0.15, '1>2': 0.05, '2>1': 0.05 };
  const gap = Math.max(...Object.entries(theory).map(([k, p]) => Math.abs((pairs[k] ?? 0) / RUNS - p)));
  ok(gap < 0.015, 'the pairs come up as often as successive draws say', `largest gap = ${pct(gap)}`);
  ok(drawWinners([1, 1], 5).length === 2, 'asking for more winners than slices gives every slice once');
}

// ── 4. A share link ─────────────────────────────────────────────────────────
console.log('\n4. A share link gives the wheel back');
{
  const entries = [{ name: 'Gros lot', weight: 5 }, { name: 'Lot moyen', weight: 15 }, { name: 'Chloé & Zoë 🎁', weight: 30.25 }, { name: 'Rejouez', weight: 49.75 }];
  for (const odds of [true, false]) {
    for (const percent of [true, false]) {
      const back = decodeShared(encodeShared({ entries, winners: 2, percent, odds }));
      ok(!!back && JSON.stringify(back.entries) === JSON.stringify(entries) && back.winners === 2 && back.percent === percent && back.odds === odds,
        `odds ${odds ? 'shown' : 'hidden'}, ${percent ? 'percent' : 'weights'}`);
    }
  }
  const code = encodeShared({ entries, winners: 1, percent: true, odds: false });
  ok(/^[A-Za-z0-9_-]+$/.test(code), 'the code is safe in an address', `${code.length} characters`);
  // a link made before the switch and the unit were stored
  const old = btoa(encodeURIComponent(JSON.stringify({ i: [['Alice', 3], ['Bob', 1]], w: 1 }))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const o = decodeShared(old);
  ok(!!o && o.entries.length === 2 && o.odds === undefined && o.percent === undefined, 'an older link still opens (the switch then follows the visitor\'s choice, or the default)');
  ok(decodeShared('not a link') === null && decodeShared('') === null, 'a broken code is refused');
}

// ── 5. Adjust to 100 %, a pasted list ───────────────────────────────────────
console.log('\n5. "Adjust to 100 %" and a pasted list');
{
  for (const w of [[30, 20, 10], [1, 1, 1], [5, 15, 30, 57], [0.01, 99], [7, 7, 7, 7, 7, 7, 7]]) {
    const a = adjustTo100(w);
    const sum = Math.round(a.reduce((s, v) => s + v, 0) * 100) / 100;
    const p0 = chances(w), p1 = chances(a);
    const drift = Math.max(...p0.map((p, i) => Math.abs(p - p1[i])));
    ok(sum === 100 && drift < 0.0011, `${w.join(', ')} → ${a.join(', ')}`, `total ${sum}, proportions moved by ${pct(drift)} at most`);
  }
  ok(Math.round(equalShares(3).reduce((s, v) => s + v, 0) * 100) / 100 === 100, 'three equal shares add up to 100', equalShares(3).join(' + '));
  const parsed = parseList('Gros lot 5 %\nAlice, 3\nBob; 2,5\nCarol (4)\nDan\t7\nEve');
  ok(JSON.stringify(parsed.map((e) => [e.name, e.value, e.percent])) === JSON.stringify([['Gros lot', 5, true], ['Alice', 3, false], ['Bob', 2.5, false], ['Carol', 4, false], ['Dan', 7, false], ['Eve', null, false]]),
    'pasted lines are read ("5 %", "Alice, 3", "Bob; 2,5", "Carol (4)", a tab, a name alone)');
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
