// Her upper arms outside her robe (the dispatcher's test, 18 Dec 2026): for every frame of standing, walking and running,
// each arm, how far the sleeve's surface stands clear of her trunk's (the habit over torso and hips), from three fifths
// way down the upper arm to the elbow (above that the arm is joined to her at the shoulder and armpit). Under 0.5 is a fail.
// Also the elbow's height against the bottom of her ribs. `npx tsx tools/heroes6_templar_upperarm.ts [move,frame ...]`
import { LONG, matronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { primDist } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';

type V3 = [number, number, number];
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function clearance(m: MMove, f: number, side: 'L' | 'R'): number {
  const fig = matronAt(m, f, 0);
  const s = fig.s as unknown as Record<string, V3>;
  const trunk = fig.sc.prims.filter((p: Prim) => !p.carve && (p.piece === 'torso' || p.piece === 'hips'));
  const sleeve = fig.sc.prims.find((p: Prim) => p.piece === `arm${side}` && p.tag === 'sleeve' && p.k === 'cone') as Prim & { ra: number; rb: number };
  const sh = s[`shoulder${side}`];
  const el = s[`elbow${side}`];
  let best = Infinity;
  for (let i = 0; i <= 10; i++) {
    const t = 0.6 + (0.4 * i) / 10;
    const p = lerp(sh, el, t);
    const r = sleeve.ra + (sleeve.rb - sleeve.ra) * t;
    for (const q of trunk) best = Math.min(best, primDist(q, p) - r);
  }
  return best;
}

if (process.argv[1]?.includes("upperarm")) {
const only = process.argv.slice(2);
for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) {
  for (const side of ['R', 'L'] as const) {
    const bad: string[] = [];
    let worst = Infinity;
    let wf = -1;
    for (let f = 0; f < LONG[m]; f++) {
      if (only.length && !only.includes(`${m},${f}`)) continue;
      const c = clearance(m, f, side);
      if (c < worst) { worst = c; wf = f; }
      if (c < 0.5) bad.push(`${f}(${c.toFixed(2)})`);
    }
    console.log(`${m} ${side === 'R' ? 'censer arm' : 'ward arm'}: upper arm clear of the robe at least ${worst.toFixed(2)} (frame ${wf}); frames under 0.5: ${bad.length}${bad.length ? ' ' + bad.join(' ') : ''}`);
  }
}
}
