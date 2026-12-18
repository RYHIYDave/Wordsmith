// THE TEMPLAR'S WARD ARM, MEASURED (heroes6, 18 Dec 2026): in every frame of her stance, walk and run, how far her left
// elbow is bent (0 straight), how far her open hand is ahead of her chest and how high, against her chest's own ways.
//   npx tsx tools/heroes6_templar_elbow.ts
import { LONG, bonesAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { MATRON_BODY } from '../src/dev/sculpt_matron3';
import { dot, norm, solve, sub } from '../src/art/skeleton';
import type { Posed } from '../src/art/skeleton';
for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) {
  const bends: number[] = []; const ahead: number[] = []; const up: number[] = [];
  for (let f = 0; f < LONG[m]; f++) {
    const s = solve(MATRON_BODY, bonesAt(m, f) as Posed);
    const a = norm(sub(s.shoulderL, s.elbowL)), b = norm(sub(s.handL, s.elbowL));
    bends.push(180 - (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180) / Math.PI);
    const [cf, , cu] = s.chest;
    const v = sub(s.handL, s.shoulderL);
    ahead.push(dot(v, cf)); up.push(dot(v, cu));
  }
  const r = (x: number[]) => `${Math.min(...x).toFixed(0)}-${Math.max(...x).toFixed(0)}`;
  console.log(`${m}: elbow bent ${r(bends)} degrees; hand ahead of her shoulder ${r(ahead)}, above it ${r(up)}; frames bent under 45: ${bends.map((v, i) => (v < 45 ? i : -1)).filter((i) => i >= 0).join(',') || 'none'}`);
}
