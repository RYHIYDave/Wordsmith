// THE CLERIC'S STEP, MEASURED: does the foot that stands stay where it is while the floor goes under her; is the flail clear of the floor, of her legs, her habit
// and her shield; how far her head rides.      npx tsx tools/heroes6_cleric_steps.ts [run|town_walk|hold_walk]
import { CLERIC as B, paneAt, robe } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, STRIDE as RUN, UNITS, WARD_STRIDE, poseOf } from '../src/art/heroes6/cleric_moves';
import { add, dot, len, lerp3, mul, sub, trunkOf } from '../src/art/skeleton';
import { girdle } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[]; exitCode?: number };
const near = (p: V3, a: V3, b: V3): number => { const d = sub(b, a), u = Math.max(0, Math.min(1, dot(sub(p, a), d) / Math.max(1e-6, dot(d, d)))); return len(sub(p, lerp3(a, b, u))); };
let bad = 0;
for (const name of process.argv[2] ? [process.argv[2]] : ['run', 'town_walk', 'hold_walk']) {
  const STRIDE = name === 'hold_walk' ? WARD_STRIDE : RUN, m = MOVES[name], n = m.frames, SUB = 4, step = (STRIDE * UNITS) / n, least = { floor: [99, 0], leg: [99, 0], habit: [99, 0], pane: [99, 0], legs: [99, 0] } as Record<string, number[]>, head: number[] = [];
  const held = { L: [] as [number, number][], R: [] as [number, number][] };
  const low = (k: string, v: number, f: number): void => { if (v < least[k][0]) least[k] = [v, f]; };
  for (let i = 0; i < n * SUB; i++) {
    const f = i / SUB, p = poseOf(m, f * FR), s = p.s, F = paneAt(p);
    head.push(s.head[2]);
    // (the ball: a sphere of 6, its spikes to 10.6; the pane's middle line and its two edges)
    low('floor', p.iron[2] - 10.6, f);
    for (const S of ['L', 'R'] as const) { low('leg', Math.min(near(p.iron, s[`hip${S}`], s[`knee${S}`]), near(p.iron, s[`knee${S}`], s[`ankle${S}`]), near(p.iron, s[`heel${S}`], s[`toe${S}`])) - 6 - B.legR[1], f); }
    if (p.pane.s > 0.2) for (const u of [-0.9, -0.5, 0, 0.5, 0.9]) if (p.pane.grown < 0.5) low('pane', near(p.iron, F.at(u, Math.abs(u) > 0.6 ? 0.45 : 0.05), F.at(u, 1)) - 9, f);
    const w = girdle(trunkOf(B, s)[2], 0.6, 1.5), rows = robe(p, w);
    for (let r = 0; r < rows.length - 1; r++) for (let j = 0; j < rows[r].length; j++) low('habit', near(p.iron, rows[r][j], rows[r + 1][j]) - 7, f);
    // (a leg through the wool, no more than half a dot (a dot behind her ward, in one picture of the sixteen): every point of the sheet from the middle line of each limb)
    for (let r = 1; r < rows.length; r++) for (let j = 0; j < rows[r].length - 1; j++) { const q = mul(add(rows[r][j], rows[r][j + 1]), 0.5); for (const S of ['L', 'R'] as const) low('legs', Math.min(near(q, s[`hip${S}`], s[`knee${S}`]), near(q, s[`knee${S}`], s[`ankle${S}`])) - B.legR[1] - 0.8, f); }
    // (the foot on the floor: where the ball of it is in the world, the floor going back under her)
    for (const [S, ph] of [['L', 0], ['R', 0.5]] as const) { const h = (((f / n + ph) % 1) + 1) % 1; if (h > 0.07 && h < 0.37) held[S].push([h, s[`toe${S}`][0] + h * n * step]); }
  }
  console.log(`${name}: ${STRIDE} tiles in ${n} pictures, ${step.toFixed(2)} a picture; head rides ${(Math.max(...head) - Math.min(...head)).toFixed(1)}`);
  for (const S of ['L', 'R'] as const) { const x = held[S].map((q) => q[1]), slip = Math.max(...x) - Math.min(...x); console.log(`  foot ${S} on the floor slips ${slip.toFixed(2)} dots`); if (slip > 1) bad++; }
  for (const [k, [v, f]] of Object.entries(least)) { console.log(`  ${k === 'legs' ? 'habit from her legs' : `flail from ${k}`}: at the least ${v.toFixed(1)} (picture ${f})`); if (v < (k === 'legs' ? (name === 'hold_walk' ? -1.2 : -0.5) : 0)) bad++; }
}
console.log(bad ? `${bad} NOT RIGHT` : 'ALL RIGHT');
if (bad) process.exitCode = 1;
