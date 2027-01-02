// WHERE HER FEET GO SO THAT BOTH LEGS ARE SEEN, from the front left and the front right: tried for one picture of a move, the best told.   npx tsx tools/first/cleric_stance.ts tap1 10 ...
import { paintCleric } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { MOVES, nowOf } from '../../src/art/first/cleric_blows';
import { drape } from '../../src/art/first/cleric_habit';
const [m, f0, windy = '260'] = process.argv.slice(2), f = Number(f0), N = (MOVES[m].nums as (f: number) => Record<string, number[]>)(f), g = MOVES[m].gone?.(f) ?? 0, out: string[][] = [];
const best: { s: number; t: string }[] = [];
for (const lead of ['L', 'R']) for (const fx of [16, 24, 32]) for (const bx of [-30, -20, -8]) for (const fy of [0, 9, 18]) for (const by of [-4, -14, -24]) {
  const a = [N.hip[0] + fx, fy, 0, 0, 10, 12], b = [N.hip[0] + bx, by, 0, 50, -24, -16], n = { ...N, lf: lead === 'L' ? a : [b[0], -by, 0, 50, 24, 16], rf: lead === 'L' ? b : [a[0], -fy, 0, 0, -10, -12] }, p = nowOf(n as unknown as Parameters<typeof nowOf>[0], g), cl = drape(() => p.s, 1, { wind: () => [-Number(windy), -14, 0] });
  const c = (['frontL', 'front'] as CfSide[]).map((sd) => { const { drawn } = paintCleric(p.s, sd, { cloth: cl[0], head: p.iron, shield: p.shield, grown: 1 + p.grown }); let l = 0, q = 0; for (let k = 0; k < drawn.part.length; k++) { const x = drawn.part[k] < 0 ? '' : drawn.names[drawn.part[k]]; if (/^(greave|cop|shoe|toe)L/.test(x)) l++; else if (/^(greave|cop|shoe|toe)R/.test(x)) q++; } return [l, q]; });
  best.push({ s: Math.min(c[0][0], c[0][1]) + 0.7 * Math.min(c[1][0], c[1][1]), t: `${lead} ahead ${fx},${fy} behind ${bx},${by}: front left ${c[0].join('/')}, front right ${c[1].join('/')}` });
}
best.filter((b) => !process.env.LEAD || b.t[0] === process.env.LEAD).sort((a, b) => b.s - a.s).slice(0, 6).forEach((b) => console.log(m, f, b.s.toFixed(0), b.t)); const L = best.find((b) => b.t[0] === (best[0].t[0] === 'L' ? 'R' : 'L')); console.log('   the other lead', L?.s.toFixed(0), L?.t); void out;
