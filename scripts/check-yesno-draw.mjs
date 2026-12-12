// Proof of the yes or no wheel's draw (src/lib/yesNoDraw.ts), without a browser.
//
//   node scripts/check-yesno-draw.mjs            (Node 22.18+ reads the .ts file itself;
//                                                 older Node: needs `esbuild` in node_modules)
//
// What it proves:
//  1. 10 000 spins in "yes or no": the number of YES is inside the range a
//     fair coin allows (99.9 %: 5 000 ± 165), with the browser's generator
//     (crypto) and with a seeded one; every slice comes up as often as the
//     others (chi-squared).
//  2. 10 000 spins with "maybe": each of the three answers is inside the range
//     of one chance in three (3 333 ± 155).
//  3. Best of three: 10 000 series, each won by the answer that came up twice,
//     in two or three spins, YES as often as NO.
//  4. The page uses this draw and no other: the island calls drawSpin() and
//     tells the wheel which slice to stop on (checked in its source).
// Exit code 0 when everything holds, 1 otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const libFile = path.join(root, 'src/lib/yesNoDraw.ts');

async function loadLib() {
  try {
    return await import(pathToFileURL(libFile).href);
  } catch {
    // Node cannot read TypeScript here: strip the types with esbuild.
    for (const c of ['esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js']) {
      try {
        const esbuild = await import(c);
        const out = (esbuild.transformSync ?? esbuild.default.transformSync)(fs.readFileSync(libFile, 'utf8'), { loader: 'ts', format: 'esm' }).code;
        const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'yndraw-')), 'yesNoDraw.mjs');
        fs.writeFileSync(tmp, out);
        return await import(pathToFileURL(tmp).href);
      } catch { /* next */ }
    }
    throw new Error('Cannot load src/lib/yesNoDraw.ts: use Node 22.18+ or install esbuild.');
  }
}
const { SLICES, drawSpin, drawSeries, seriesWinner, cryptoInt } = await loadLib();

let failed = 0;
const ok = (cond, label, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};

// A seeded generator (mulberry32): the same 10 000 spins at every run.
function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (n) => Math.floor(next() * n);
}

const N = 10000;
/** Half-width of the 99.9 % range of a count out of n with chance p (normal approximation). */
const range = (n, p) => 3.2905 * Math.sqrt(n * p * (1 - p));
// chi-squared limits at 99.9 % for 7 and 8 degrees of freedom
const CHI = { 7: 24.32, 8: 26.12 };

function play(mode, randomInt, label) {
  const slices = SLICES[mode];
  const perAnswer = {};
  const perSlice = new Array(slices.length).fill(0);
  for (let i = 0; i < N; i++) {
    const s = drawSpin(mode, randomInt);
    if (slices[s.slice] !== s.answer) { ok(false, `${label}: the answer is the word on the slice drawn`); return; }
    perAnswer[s.answer] = (perAnswer[s.answer] ?? 0) + 1;
    perSlice[s.slice]++;
  }
  const answers = [...new Set(slices)];
  const p = 1 / answers.length;
  const half = range(N, p);
  for (const a of answers) {
    const n = perAnswer[a] ?? 0;
    ok(Math.abs(n - N * p) <= half, `${label}: ${a.toUpperCase()} ${n} of ${N}`, `fair range ${Math.ceil(N * p - half)}–${Math.floor(N * p + half)}`);
  }
  const expected = N / slices.length;
  const chi = perSlice.reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0);
  ok(chi <= CHI[slices.length - 1], `${label}: the ${slices.length} slices come up evenly`, `chi² ${chi.toFixed(2)} ≤ ${CHI[slices.length - 1]}`);
}

console.log('\n1. Yes or no: 10 000 spins');
ok(SLICES.yn.filter((a) => a === 'yes').length === SLICES.yn.filter((a) => a === 'no').length && !SLICES.yn.includes('maybe'), 'as many YES slices as NO slices', `${SLICES.yn.length} slices`);
play('yn', cryptoInt, 'crypto');
play('yn', seeded(20261213), 'seeded');

console.log('\n2. Yes, no or maybe: 10 000 spins');
ok(['yes', 'no', 'maybe'].every((a) => SLICES.ynm.filter((s) => s === a).length === SLICES.ynm.length / 3), 'a third of the slices for each answer', `${SLICES.ynm.length} slices`);
play('ynm', cryptoInt, 'crypto');
play('ynm', seeded(7), 'seeded');

console.log('\n3. Best of three: 10 000 series');
for (const [label, rnd] of [['crypto', cryptoInt], ['seeded', seeded(3)]]) {
  let yes = 0, short = 0, bad = 0;
  for (let i = 0; i < N; i++) {
    const { spins, winner } = drawSeries(rnd);
    const count = spins.filter((s) => s === winner).length;
    if (count !== 2 || spins.length < 2 || spins.length > 3 || spins[spins.length - 1] !== winner || seriesWinner(spins.slice(0, -1)) !== null) bad++;
    if (winner === 'yes') yes++;
    if (spins.length === 2) short++;
  }
  ok(bad === 0, `${label}: every series ends when an answer has come up twice, in 2 or 3 spins`);
  ok(Math.abs(yes - N / 2) <= range(N, 0.5), `${label}: YES wins ${yes} of ${N} series`, `fair range ${Math.ceil(N / 2 - range(N, 0.5))}–${Math.floor(N / 2 + range(N, 0.5))}`);
  ok(Math.abs(short - N / 2) <= range(N, 0.5), `${label}: ${short} series end 2–0`, 'expected half');
}
ok(seriesWinner(['yes']) === null && seriesWinner(['yes', 'no']) === null && seriesWinner(['no', 'yes', 'no']) === 'no' && seriesWinner(['yes', 'yes']) === 'yes', 'the winner is the answer with two spins, no one before');

console.log('\n4. The page uses this draw');
const island = fs.readFileSync(path.join(root, 'src/components/YesNoWheelIsland.tsx'), 'utf8');
ok(/from "@\/lib\/yesNoDraw"/.test(island) && /drawSpin\(/.test(island), 'the island draws with drawSpin()');
ok(/landOnIndex=\{landOn\}/.test(island) && /setLandOn\(drawn\.slice\)/.test(island), 'the wheel is told which slice to stop on');
ok(!/Math\.random\(/.test(island) && !/Math\.random\(/.test(fs.readFileSync(libFile, 'utf8')), 'no Math.random() in the draw or in the island');
const lib = fs.readFileSync(libFile, 'utf8');
ok(/crypto\.getRandomValues\(/.test(lib), 'the generator is crypto.getRandomValues()');

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks hold');
process.exit(failed ? 1 : 0);
