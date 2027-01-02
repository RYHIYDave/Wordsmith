// WHERE HER RIGHT ELBOW HANGS in the keys of her blows, so that it never jumps from one side to the other: tried key by key, the least of its greatest step is kept.   npx tsx tools/first/cleric_elbows.ts
import { ELBOWS, ONE, THREE, TWO, down, keyed, slowly } from '../../src/art/first/cleric_blows';
import type { Key } from '../../src/art/first/cleric_blows';
import { len, sub } from '../../src/art/skeleton';
const worst = (n: string, K: readonly Key[]): number => { const m = keyed(n, n === 'tap3' || n.startsWith('big') ? K : slowly(K)), hit = n.startsWith('tap') ? 10 : 9; let w = 0, sum = 0; for (const v of Object.values(ELBOWS[n])) sum += (v / 30) ** 2 * 1.5; for (let f = 0.5; f < m.frames; f += 0.5) { if (f > hit - 1 && f < hit + (n === 'tap3' ? 4 : 1)) continue; const d = 2 * len(sub(m.at(f).s.elbowR, m.at(f - 0.5).s.elbowR)); w = Math.max(w, d); sum += Math.max(0, d - 7) ** 2 * 0.3; } return w + sum * 0.2; };
for (const [n, K] of [['tap1', ONE], ['tap2', TWO], ['tap3', THREE], ['big_go0', down(0, 1)], ['big_go1', down(1, 1)], ['big_go2', down(2, 1)], ['big_go3', down(3, 1)]] as const) {
  ELBOWS[n] = {}; let best = worst(n, K); const from = best;
  for (let round = 0; round < 3; round++) for (let i = n.startsWith('tap') ? 1 : 0; i < K.length - 1; i++) { let keep = ELBOWS[n][i]; for (const v of [-70, -50, -35, -20, -10, 0, 15, 30, 50, 75]) { ELBOWS[n][i] = v; const w = worst(n, K); if (w < best - 0.15) { best = w; keep = v; } } if (keep === undefined) delete ELBOWS[n][i]; else ELBOWS[n][i] = keep; }
  console.log(`  ${n}: ${JSON.stringify(ELBOWS[n]).replace(/"/g, '')}, // ${from.toFixed(1)} to ${best.toFixed(1)}`);
}
