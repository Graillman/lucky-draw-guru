// Proof of "Limited quantities" on the percentage wheel (src/lib/weightedDraw.ts), without a browser.
//
//   node scripts/check-weighted-stock.mjs            (Node 22.18+ reads the .ts file itself;
//                                                     older Node: needs `esbuild` in node_modules)
//
// What it proves:
//  1. At each state of the stock (full, one slice gone, two gone…), 10 000 draws
//     follow the renormalised odds: the percentages of the slices still in, over
//     their total (a chi-squared test per state, crypto and seeded generators);
//     a slice with none left never comes up.
//  2. Drawn until nothing is left, one spin at a time and several winners at a
//     time: the stock never goes below 0, the number of wins equals the stock
//     the list started with, and each slice wins exactly its quantity.
//  3. A draw of several winners never gives a slice more than its stock, never
//     gives more winners than the stock holds, and its successive picks follow
//     the odds (pairs counted against the theory).
//  4. Unlimited slices mixed with limited ones: the limited ones run out, the
//     unlimited ones never do, and the odds between them stay right.
//  5. Nothing limited: the stock draw of one winner is the plain draw (same
//     winners from the same random numbers).
//  6. A share link carries the quantities typed, never what is left; old links
//     still open; the page draws with the stock in one place only.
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
    for (const c of ['esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js']) {
      try {
        const esbuild = await import(c);
        const out = (esbuild.transformSync ?? esbuild.default.transformSync)(fs.readFileSync(libFile, 'utf8'), { loader: 'ts', format: 'esm' }).code;
        const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'wstock-')), 'weightedDraw.mjs');
        fs.writeFileSync(tmp, out);
        return await import(pathToFileURL(tmp).href);
      } catch { /* next */ }
    }
    throw new Error('Cannot load src/lib/weightedDraw.ts: use Node 22.18+ or install esbuild.');
  }
}
const { drawFromStock, drawWinners, stockWeights, stockLeft, inStock, asStock, asQty, chances, fit, encodeShared, decodeShared, MAX_QTY } = await loadLib();

let failed = 0;
const ok = (cond, label, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};
const pct = (x) => `${(x * 100).toFixed(2)}%`;
const show = (s) => s.map((v) => (v === null ? '∞' : v)).join(' · ');

// A seeded generator (mulberry32): the same draws at every run.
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
const RUNS = 10000;
let totalDraws = 0;

// ── 1. The renormalised odds, state by state ────────────────────────────────
// Each list goes through its states as the stock runs out; at each state the
// next draw is made 10 000 times from that same state (the stock is not used
// up between them) and counted against the percentages of the slices still in.
const lists = [
  {
    name: 'the page\'s "Prizes" example (5, 15, 30, 50 %; 1, 5, 20, ∞)',
    weights: [5, 15, 30, 50],
    states: [[1, 5, 20, null], [0, 5, 20, null], [0, 0, 20, null], [0, 0, 0, null]],
  },
  {
    name: 'all limited (10, 45, 45 %; 2, 3, 1)',
    weights: [10, 45, 45],
    states: [[2, 3, 1], [0, 3, 1], [0, 3, 0], [1, 0, 1]],
  },
  {
    name: 'decimals and a mix (0.5, 12.5, 12.5, 24.5, 25, 25 %)',
    weights: [0.5, 12.5, 12.5, 24.5, 25, 25],
    states: [[1, null, 3, 2, null, 5], [0, null, 3, 2, null, 5], [0, null, 0, 2, null, 0], [1, null, 0, 0, null, 0]],
  },
  {
    name: 'a total that is not 100 (30, 20, 10; 4, 4, ∞)',
    weights: [30, 20, 10],
    states: [[4, 4, null], [0, 4, null], [4, 0, null]],
  },
  {
    name: '20 slices, weights 1 to 20, one of each',
    weights: Array.from({ length: 20 }, (_, i) => i + 1),
    states: [Array(20).fill(1), Array.from({ length: 20 }, (_, i) => (i % 2 ? 1 : 0)), Array.from({ length: 20 }, (_, i) => (i < 17 ? 0 : 1))],
  },
];
console.log(`\n1. ${RUNS.toLocaleString('en')} draws per state, counted against the renormalised odds`);
let states = 0;
for (const list of lists) {
  console.log(`   ${list.name}`);
  for (const stock of list.states) {
    // the odds the page announces at this state: the percentages of the slices still in, over their total
    const renorm = chances(list.weights.map((w, i) => (inStock(stock[i]) ? w : 0)));
    for (const [gen, rand] of [['crypto', undefined], ['seeded', seeded(20261214 + states)]]) {
      const observed = new Array(list.weights.length).fill(0);
      for (let k = 0; k < RUNS; k++) {
        const { order } = rand ? drawFromStock(list.weights, stock, 1, rand) : drawFromStock(list.weights, stock, 1);
        observed[order[0]]++;
      }
      totalDraws += RUNS;
      const r = fit(observed, renorm);
      const gap = Math.max(...observed.map((n, i) => Math.abs(n / RUNS - renorm[i])));
      const outWon = observed.some((n, i) => !inStock(stock[i]) && n > 0);
      const inIdx = renorm.map((p, i) => i).filter((i) => renorm[i] > 0);
      // Chance alone gives p < 0.001 once in a thousand runs: below that, the draw is off.
      ok(r.pValue > 0.001 && gap < 0.02 && !outWon,
        `stock ${show(stock)} [${gen}]`,
        `${inIdx.length > 1 ? `chi2 = ${r.chi2.toFixed(2)}, df = ${r.df}, p = ${r.pValue.toFixed(3)}` : 'one slice left: every draw is it'}, largest gap = ${pct(gap)}${inIdx.length <= 6 ? `, odds ${inIdx.map((i) => pct(renorm[i])).join(' / ')}` : ''}`);
    }
    states++;
  }
}
{
  // The proportions between the slices still in do not move: 15 : 30 : 50 before and after the 5 % prize leaves.
  const before = chances([5, 15, 30, 50]), after = chances(stockWeights([5, 15, 30, 50], [0, 5, 20, null]));
  const kept = [1, 2, 3].every((i) => Math.abs(after[i] / after[3] - before[i] / before[3]) < 1e-12);
  ok(kept && after[0] === 0 && Math.abs(after.reduce((s, p) => s + p, 0) - 1) < 1e-12, 'the slices still in keep their proportions; the odds add up to 100 %',
    `${[15, 30, 50].map((w, k) => `${w} % → ${pct(after[k + 1])}`).join(', ')}`);
}

// ── 2. Drawn until nothing is left ──────────────────────────────────────────
console.log('\n2. Drawn until nothing is left');
function untilGone(weights, start, perDraw, rand, seqs) {
  const total = start.reduce((s, v) => s + v, 0);
  let negative = 0, wrongTotal = 0, wrongSlice = 0, overStock = 0, draws = 0;
  for (let q = 0; q < seqs; q++) {
    let left = [...start];
    const wins = new Array(weights.length).fill(0);
    let n = 0;
    for (let guard = 0; guard < 100000; guard++) {
      const k = perDraw();
      const before = [...left];
      const r = drawFromStock(weights, left, k, rand);
      draws++;
      if (r.order.length === 0) break;
      const got = new Array(weights.length).fill(0);
      for (const i of r.order) { got[i]++; wins[i]++; n++; }
      if (got.some((g, i) => g > before[i])) overStock++;
      left = r.left;
      if (left.some((v) => v < 0)) negative++;
    }
    if (n !== total) wrongTotal++;
    if (wins.some((w, i) => w !== start[i])) wrongSlice++;
  }
  return { negative, wrongTotal, wrongSlice, overStock, draws };
}
for (const [name, weights, start] of [
  ['10, 45, 45 %; 2, 3, 1', [10, 45, 45], [2, 3, 1]],
  ['the "Prizes" example without its unlimited line (5, 15, 30 %; 1, 5, 20)', [5, 15, 30], [1, 5, 20]],
  ['a rare slice (0.5 %, 99.5 %; 3, 40)', [0.5, 99.5], [3, 40]],
  ['12 slices, weights 1 to 12, 1 to 12 each', Array.from({ length: 12 }, (_, i) => i + 1), Array.from({ length: 12 }, (_, i) => i + 1)],
]) {
  const total = start.reduce((s, v) => s + v, 0);
  for (const [how, perDraw] of [['one spin at a time', () => 1], ['1 to 5 winners at a time', null]]) {
    const rand = seeded(total * 31 + (perDraw ? 1 : 2));
    const per = perDraw ?? (() => 1 + Math.floor(rand() * 5));
    const r = untilGone(weights, start, per, rand, 2000);
    totalDraws += r.draws;
    ok(r.negative === 0 && r.wrongTotal === 0 && r.wrongSlice === 0 && r.overStock === 0,
      `${name}, ${how}: 2 000 sequences`,
      `${total} wins each; stock below 0: ${r.negative}, wrong total: ${r.wrongTotal}, a slice off its quantity: ${r.wrongSlice}, a draw over a slice's stock: ${r.overStock}`);
  }
}
{
  const r = drawFromStock([5, 15, 30], [0, 0, 0], 3);
  ok(r.order.length === 0 && r.left.every((v) => v === 0), 'nothing left: a draw gives no winner and leaves the stock at 0');
}

// ── 3. Several winners in one draw ──────────────────────────────────────────
console.log('\n3. Several winners in one draw');
{
  const weights = [70, 20, 10], start = [1, 2, 3];
  const rand = seeded(42);
  let over = 0, tooMany = 0, short = 0;
  for (let q = 0; q < RUNS; q++) {
    const k = 1 + Math.floor(rand() * 10);
    const r = drawFromStock(weights, start, k, rand);
    const got = [0, 0, 0];
    for (const i of r.order) got[i]++;
    if (got.some((g, i) => g > start[i])) over++;
    if (r.order.length > 6) tooMany++;
    if (r.order.length !== Math.min(k, 6)) short++;
  }
  totalDraws += RUNS;
  ok(over === 0 && tooMany === 0 && short === 0, `${RUNS.toLocaleString('en')} draws of 1 to 10 winners from stock 1 · 2 · 3`,
    `a slice over its stock: ${over}, more winners than the stock (6): ${tooMany}, fewer than asked while stock was left: ${short}`);
  const all = drawFromStock(weights, start, 6, rand);
  const got = [0, 0, 0];
  all.order.forEach((i) => got[i]++);
  ok(got.join() === start.join() && all.left.every((v) => v === 0), 'asking for the whole stock gives each slice exactly its quantity', `${got.join(' · ')}`);
  ok(drawFromStock(weights, start, 50, rand).order.length === 6, 'asking for more than the stock gives the stock, no more');
}
{
  // Successive picks: 50 / 50 with stock 1 · ∞, two winners.
  // P(A then B) = 1/2 (A is then gone); P(B then A) = 1/2 × 1/2; P(B then B) = 1/2 × 1/2.
  const rand = seeded(5);
  const pairs = {};
  for (let k = 0; k < RUNS; k++) { const key = drawFromStock([50, 50], [1, null], 2, rand).order.join('>'); pairs[key] = (pairs[key] ?? 0) + 1; }
  totalDraws += RUNS;
  const theory = { '0>1': 0.5, '1>0': 0.25, '1>1': 0.25 };
  const gap = Math.max(...Object.entries(theory).map(([k, p]) => Math.abs((pairs[k] ?? 0) / RUNS - p)));
  ok(!pairs['0>0'] && gap < 0.015, 'two winners: the pairs come up as successive spins say, and the slice with 1 left never twice', `${Object.entries(pairs).map(([k, n]) => `${k} ${n}`).join(', ')}; largest gap ${pct(gap)}`);
}

// ── 4. Unlimited slices mixed with limited ones ─────────────────────────────
console.log('\n4. Unlimited slices among limited ones');
{
  const weights = [30, 70];
  let left = [3, null];
  const wins = [0, 0];
  let lastLimited = -1;
  for (let k = 0; k < RUNS; k++) {
    const r = drawFromStock(weights, left, 1);
    wins[r.order[0]]++;
    if (r.order[0] === 0) lastLimited = k;
    left = r.left;
  }
  totalDraws += RUNS;
  ok(wins[0] === 3 && wins[1] === RUNS - 3 && left[0] === 0 && left[1] === null,
    `${RUNS.toLocaleString('en')} spins, 30 % ×3 beside 70 % unlimited: the limited slice wins exactly 3 times, the unlimited one all the other spins`,
    `the 3rd and last limited win at spin ${lastLimited + 1}; unlimited ${wins[1]}`);
  ok(stockLeft([30, 70], [3, null]) === Infinity && stockLeft([30, 70], [3, 2]) === 5 && stockLeft([30, 0], [3, null]) === 3,
    'the stock a draw can give: Infinity with an unlimited slice in, the sum otherwise (a slice weighing 0 does not count)');
  ok(inStock(null) && inStock(undefined) && inStock(1) && !inStock(0) && asStock('x') === null && asStock(2.7) === 2 && asStock(-3) === 0,
    'a stock is a whole number from 0 up, or no limit');
  ok(asQty(0) === undefined && asQty(1.5) === undefined && asQty(5) === 5 && asQty(1e9) === MAX_QTY && asQty('5') === undefined,
    `a quantity typed is a whole number from 1 to ${MAX_QTY}`);
}

// ── 5. Nothing limited: the plain draw ──────────────────────────────────────
console.log('\n5. Nothing limited');
{
  const a = seeded(99), b = seeded(99);
  let same = true;
  for (let k = 0; k < RUNS && same; k++) same = drawFromStock([5, 15, 30, 50], [null, null, null, null], 1, a).order[0] === drawWinners([5, 15, 30, 50], 1, b)[0];
  totalDraws += RUNS * 2;
  ok(same, `${RUNS.toLocaleString('en')} single draws with no limit and the plain draw, from the same random numbers: the same winners`);
}

// ── 6. Links, and the page ──────────────────────────────────────────────────
console.log('\n6. A share link, and the page');
{
  const entries = [{ name: 'Gros lot', weight: 5, qty: 1 }, { name: 'Lot moyen', weight: 15, qty: 5 }, { name: 'Petit lot', weight: 30, qty: 20 }, { name: 'Rejouez', weight: 50 }];
  const back = decodeShared(encodeShared({ entries, winners: 3, percent: true, odds: false, stock: true }));
  ok(!!back && JSON.stringify(back.entries) === JSON.stringify(entries) && back.stock === true && back.winners === 3,
    'a link carries the quantities typed and the switch', back ? back.entries.map((e) => `${e.name} ${e.weight} %${e.qty ? ` ×${e.qty}` : ''}`).join(' · ') : '');
  const raw = JSON.parse(decodeURIComponent(atob(encodeShared({ entries, winners: 1, percent: true, odds: false, stock: true }).replace(/-/g, '+').replace(/_/g, '/'))));
  ok(raw.i.every((row, k) => row[0] === entries[k].name && row[1] === entries[k].weight), 'each row still starts with the name and the percentage (what older pages read)');
  ok(!JSON.stringify(raw).includes('left'), 'nothing of what is left travels in a link: only the quantities typed');
  const plain = decodeShared(encodeShared({ entries: entries.map(({ name, weight }) => ({ name, weight })), winners: 1, percent: true, odds: true }));
  ok(!!plain && plain.stock === undefined && plain.entries.every((e) => e.qty === undefined), 'a link made without quantities opens without them');
  const old = btoa(encodeURIComponent(JSON.stringify({ i: [['Alice', 3], ['Bob', 1]], w: 1 }))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const o = decodeShared(old);
  ok(!!o && o.entries.length === 2 && o.stock === undefined && o.entries.every((e) => e.qty === undefined), 'an older link still opens, as before');
  const bad = decodeShared(btoa(encodeURIComponent(JSON.stringify({ i: [['A', 50, 0], ['B', 50, -2], ['C', 1, 2.5], ['D', 1, 'x']], w: 1, q: 1 }))));
  ok(!!bad && bad.entries.every((e) => e.qty === undefined), 'a quantity that is not a whole number of 1 or more is read as no limit');
}
{
  const island = fs.readFileSync(path.join(root, 'src/components/WeightedPickerProIsland.tsx'), 'utf8');
  ok((island.match(/\bdrawFromStock\(/g) ?? []).length === 1, 'the page draws with the stock in one place only');
  const start = island.indexOf('const startSpin = useCallback(');
  const end = island.indexOf('}, []);', start);
  const body = start >= 0 && end > start ? island.slice(start, end) : '';
  ok(/drawFromStock\(/.test(body) && /drawWinners\(/.test(body), 'that place is the function that draws, beside the plain draw');
  ok(body.length > 0 && !/oddsShown|ODDS_SHOWN_BY_DEFAULT/.test(body), 'nothing in it reads "Show the odds": the stock draw is the same, odds shown or hidden');
}

console.log(`\n${totalDraws.toLocaleString('en')} draws in all, ${states} stock states.`);
console.log(failed ? `${failed} check(s) FAILED` : 'All checks passed.');
process.exit(failed ? 1 : 0);
