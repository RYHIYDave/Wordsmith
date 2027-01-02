// THE RAVEN QUEEN'S CROWN FROM EIGHT SIDES: how many of its seven bones are seen apart from each. npx tsx tools/first/raven_crown.ts [--find]: --find looks for how far each bone leans to or from the eye of the front left (what that eye sees stays).
import { crestAt, LEANS } from '../../src/art/first/raven';
import { SIDES, VIEW } from '../../src/art/first/raven';
import { solve } from '../../src/art/first/raven_bones';
import { shotOf } from '../../src/art/first/raven_moves';
import { viewOf } from '../../src/art/skin';
import { dot, sub } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';

/** A bone is seen apart if its upper half stands so many dots off the next, and its tip clear of the feathers of her head (so far from its middle, and over it). */
const APART = 4.5, CLEAR = 27, UP = Math.sign(viewOf(VIEW.frontL).rows[1][2]), POSES = ([['stand', 0], ['run', 4], ['tap1', 9]] as const).map(([m, i]) => solve(shotOf(m, i).q));
const seen = (s: (typeof POSES)[number], leans: readonly number[], side: string): number[][][] => { const R = viewOf(VIEW[side]).rows; return crestAt(s, leans).map((line) => line.map((p) => { const q = sub(p, s.head) as V3; return [dot(R[0], q), dot(R[1], q)]; })); };
const off = (p: number[], a: number[], b: number[]): number => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y + 1e-9))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
/** Which way each ought to go as seen from the front right: 0 the way she looks, 90 up, 180 behind her. */
const FAN = [56, 116, 146, 98, 76, 130, 160];
/** How far the upper half of each bone stands off the nearest other. */
export function gaps(s: (typeof POSES)[number], leans: readonly number[], side: string): number[] {
  const L = seen(s, leans, side);
  return L.map((me, i) => { const up = me.slice(-2).concat([[(me[2][0] + me[3][0]) / 2, (me[2][1] + me[3][1]) / 2]]); let g = 99; const long = Math.hypot(me[3][0] - me[0][0], me[3][1] - me[0][1]); L.forEach((o, j) => { if (j !== i) { const d = up.map((p) => Math.min(...[0, 1, 2].map((k) => off(p, o[k], o[k + 1])))); g = Math.min(g, d.sort((a, b) => b - a)[0] * 0.6 + d[2] * 0.4); } }); const out = Math.hypot(me[3][0], me[3][1]), rise = Math.atan2(UP * me[3][1], Math.abs(me[3][0])) * 57.3; return long < 12 || out < CLEAR || rise < 4 ? 0 : g; });
}
const told = (leans: readonly number[]): void => { for (const side of SIDES) console.log(side.padEnd(8), POSES.map((s) => { const g = gaps(s, leans, side); return `${g.filter((x) => x >= APART).length} of 7  (${g.map((x) => x.toFixed(0).padStart(2)).join(' ')})`; }).join('   ')); };
if (process.argv.includes('--find')) {
  const worth = (k: readonly number[]): number => {
    let least = 9, few = 0, sum = 0;
    for (const s of POSES) for (const side of SIDES) { const g = gaps(s, k, side), n = g.filter((x) => x >= APART).length; least = Math.min(least, n); few += Math.min(0, n - 5); sum += g.reduce((a, x) => a + Math.min(x, 12), 0) / 7; }
    // (the shape of it from the front right, where she looks to the right: two short ones out over the beak, the tall one upright over her, the others one behind the other back off her head; none far longer than it was picked)
    const turnedTo = (side: string, at: readonly number[], slack: number): number => { const L = seen(POSES[0], k, side); return L.reduce((a, l, i) => a + Math.max(0, Math.abs(Math.atan2(UP * (l[3][1] - l[0][1]), l[3][0] - l[0][0]) * 57.3 - at[i]) - slack), 0); };
    const low = turnedTo('front', FAN, 14) * 0.3 + Math.max(0, k[3] + 0.02) * 60;
    return least * 16 + few * 1.5 + sum - low - k.reduce((a, x) => a + Math.max(0, Math.abs(x + 0.1) - 0.55) * 20, 0);
  };
  let best: number[] = [], bw = -1e9, seed = 7 + 991 * +(process.env.FROM ?? 0); const rnd = (): number => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let t = +(process.env.FROM ?? 0); t < +(process.env.TO ?? 14); t++) { let k = LEANS.map(() => -0.75 + 1.3 * rnd()), w = worth(k); for (let i = 0; i < 1500; i++) { const c = k.map((x) => (rnd() < 0.3 ? x + (rnd() - 0.5) * 0.7 * (1 - i / 1700) : x)), v = worth(c); if (v > w) { k = c; w = v; } } if (w > bw) { bw = w; best = k; } }
  console.log('found', best.map((x) => x.toFixed(2)).join(', '), bw.toFixed(1)); told(best);
} else { console.log('as it was'); told(LEANS.map(() => -0.3)); console.log('now'); told(LEANS); }
