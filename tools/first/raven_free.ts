// FREE GROUND: how far her scythe stands off her crown, face and throat as each of the eight sides sees it (dots between their edges; less than 0: one lies over the other), and how broad the blade shows itself there (1: its
// whole breadth, 0: only its edge). npx tsx tools/first/raven_free.ts [move:picture ...]; `freeOf` and `broadOf` are asked by others.
import { SIDES, VIEW, crestAt } from '../../src/art/first/raven';
import { REST, solve } from '../../src/art/first/raven_bones';
import type { Pose, Sk } from '../../src/art/first/raven_bones';
import { shotOf } from '../../src/art/first/raven_moves';
import { viewOf } from '../../src/art/skin';
import { at3, dot, even } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
type P = readonly [number, number, number];
/** [a place, how thick] */
const headOf = (s: Sk): [V3, number][] => { const [f, , u] = s.face, H = (a: number, b: number): V3 => at3(at3(s.head, f, a * 1.12), u, b * 1.12); return [[H(-1, 5), 8], [H(4, 7), 6], [H(9, 4), 3], [H(11, 0), 2], [H(1, 0), 6.5], [H(1, -5), 5], [s.neck, 6], [at3(s.neck, u, 5), 5], ...crestAt(s).flatMap((l) => even(l, 10).map((p, i): [V3, number] => [p, 2 - i * 0.12]))]; };
const scytheOf = (s: Sk): [V3, number][] => [...even(s.s.blade, 24).map((p, i): [V3, number] => [p, i < 3 ? 2 : i > 20 ? 1.5 : 4]), ...Array.from({ length: 12 }, (_, i): [V3, number] => [at3(s.s.joint, s.s.way, -i * 3), 1.4])];
export function freeOf(s: Sk, side: string): number { const R = viewOf(VIEW[side]).rows, seen = (l: [V3, number][]): P[] => l.map(([p, r]) => [dot(R[0], p), dot(R[1], p), r]), A = seen(headOf(s)), B = seen(scytheOf(s)); let g = 999; for (const a of A) for (const b of B) g = Math.min(g, Math.hypot(a[0] - b[0], a[1] - b[1]) - a[2] - b[2]); return g; }
/** How many dots of its length lie over her head, throat or crown, or closer than two dots to them (over her face and throat twice). */
export function overOf(s: Sk, side: string): number { const R = viewOf(VIEW[side]).rows, seen = (l: [V3, number][]): P[] => l.map(([p, r]) => [dot(R[0], p), dot(R[1], p), r]), A = seen(headOf(s)), B = seen(scytheOf(s)); let n = 0; for (const b of B) { let most = 0; A.forEach((a, i) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) - a[2] - b[2] < 2) most = Math.max(most, i < 8 ? 2 : 1); }); n += most * 3; } return n; }
export const broadOf = (s: Sk, side: string): number => Math.abs(dot(s.s.flat, viewOf(VIEW[side]).rows[2]));
export { SIDES };
if (process.argv[1].endsWith('raven_free.ts')) {
  if (process.argv.includes('--find')) {
    // (the hold: looked for, a grid and then closer round the best: how much of the scythe lies over her head from any side, how broad it is seen, how upright it stands)
    const worth = (q: Pose): { w: number; s: Sk } => { const s = solve(q); if (s.miss > 0.05 || s.s.butt[2] < 5 || s.s.butt[2] > 16) return { w: -999, s }; const ov = SIDES.map((v) => overOf(s, v)), br = SIDES.map((v) => Math.min(0.36, broadOf(s, v))); return { s, w: -1.2 * ov.reduce((a, b) => a + b) - 1.5 * Math.max(...ov) + 50 * Math.min(...br) - 0.35 * Math.max(0, 70 - q.se) - 0.15 * Math.max(0, q.hr - 32) }; };
    const of = process.argv.find((a) => a.startsWith('--of='))?.slice(5), BASE: Pose = of ? shotOf(of, 0).q : REST;
    let best: { w: number; q: Pose }[] = []; const rnd = (a: number, b: number): number => a + (b - a) * Math.random(), B = { ha: [-85, -20], hr: [26, 37], hz: [43, 52], sa: [-95, 0], se: [54, 78], fold: [0.15, 0.6] } as const;
    for (let n = 0; n < 7000; n++) { const from = n > 3500 ? best[Math.floor(Math.random() * best.length)].q : null, j = (k: keyof typeof B): number => (from ? Math.max(B[k][0], Math.min(B[k][1], from[k] + rnd(-0.06, 0.06) * (B[k][1] - B[k][0]))) : rnd(B[k][0], B[k][1])), sa = j('sa'), A = Math.max(-38, Math.min(-18, from ? from.sr + from.sa + 180 + rnd(-2, 2) : rnd(-38, -18))), q: Pose = { ...BASE, ha: j('ha'), hr: j('hr'), hz: j('hz'), sa, se: j('se'), sr: A - sa - 180, fold: j('fold'), rs: 36.5 }; best.push({ w: worth(q).w, q }); best.sort((a, b) => b.w - a.w); if (best.length > 10) best.length = 10; }
    for (const { w, q } of best.slice(0, 2)) { const s = solve(q); console.log(w.toFixed(1), ['ha', 'hr', 'hz', 'sa', 'se', 'sr', 'fold'].map((k) => `${k}: ${q[k as keyof Pose].toFixed(1)}`).join(', '), 'looks', (q.sr + q.sa + 180).toFixed(0), 'butt', s.s.butt[2].toFixed(0)); console.log('   over', SIDES.map((v) => `${v} ${overOf(s, v).toFixed(0)}`).join('  ')); console.log('   broad', SIDES.map((v) => broadOf(s, v).toFixed(2)).join('  ')); }
  } else for (const a of process.argv.slice(2).length ? process.argv.slice(2) : ['stand:0', 'run:0']) { const [m, i] = a.split(':'), s = solve(shotOf(m, Number(i)).q); console.log(a.padEnd(9), SIDES.map((v) => `${v} ${freeOf(s, v).toFixed(0)}/${overOf(s, v)} (${broadOf(s, v).toFixed(2)})`).join('  ')); }
}
