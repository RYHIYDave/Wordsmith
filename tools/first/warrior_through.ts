// WHETHER HIS BLADE GOES THROUGH HIM, by the sculpt, in every half picture of a blow:  npx tsx tools/first/warrior_through.ts [blow ...]
// the blade from a hand's breadth beyond the guard to its point, against his head, trunk, thighs, shins and shoulders as he is painted (rods as thick as the plates on them). Nothing said: it does not.
import { WF_BODY, swordOf } from '../../src/art/warrior_first';
import { BLOWS, blowSkeleton } from '../../src/art/first/warrior_blows';
import type { V3 } from '../../src/art/skeleton';

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], at = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** How near two lengths of line come. */
function near(p: V3, q: V3, r: V3, s: V3): number {
  let best = 1e9;
  for (let i = 0; i <= 40; i++) { const a = at(p, q, i / 40), d = sub(s, r), l = dot(d, d), k = l > 0 ? Math.max(0, Math.min(1, dot(sub(a, r), d) / l)) : 0, c = sub(a, at(r, s, k)); best = Math.min(best, Math.hypot(...c)); }
  return best;
}
const B = WF_BODY;
let worst = 0, said = 0;
for (const id of (process.argv.slice(2).length ? process.argv.slice(2) : ['cut1', 'cut2', 'cut3']) as (keyof typeof BLOWS)[]) {
  const m = BLOWS[id], found = new Map<string, [number, number, number]>();
  for (let f = 0; f < m.n; f += 0.5) {
    const s = blowSkeleton(m.keys, f), w = swordOf(s), from = at(w.guard, w.tip, 0.1);
    const rods: [string, V3, V3, number][] = [
      ['his head', s.head, s.head, B.headR[2]], ['his trunk', s.waist ?? s.pelvis, s.neck, B.ribDeep], ['his hips', s.hipL, s.hipR, B.pelvisDeep],
      ['his left thigh', s.hipL, s.kneeL, B.legR[0] * 0.9], ['his right thigh', s.hipR, s.kneeR, B.legR[0] * 0.9], ['his left shin', s.kneeL, s.ankleL, B.legR[1] * 0.9], ['his right shin', s.kneeR, s.ankleR, B.legR[1] * 0.9],
      ['his left shoulder', s.shoulderL, s.shoulderL, 6.5], ['his right shoulder', s.shoulderR, s.shoulderR, 5.5], ['his left upper arm', s.shoulderL, s.elbowL, B.armR[0]], ['his right upper arm', s.shoulderR, s.elbowR, B.armR[0]],
    ];
    for (const [name, a, b, r] of rods) { const deep = r - near(from, w.tip, a, b); if (deep > 0.5) { const had = found.get(name); found.set(name, had ? [had[0], f, Math.max(had[2], deep)] : [f, f, deep]); worst = Math.max(worst, deep); } }
  }
  for (const [name, [a, b, d]] of found) { said++; console.log(`${id}: through ${name}, pictures ${a} to ${b}, ${d.toFixed(1)} dots deep`); }
}
console.log(said ? `${said} places, the deepest ${worst.toFixed(1)} dots` : 'the blade goes through nothing of him');
