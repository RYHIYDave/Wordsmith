// THE RED TROLL'S LEGS AND FEET, EVERY CLIP, EVERY FRAME (the main chat's facts 3 and 4 of 19 Dec 2026,
// docs/art/attacks/guardian/swing/main_chat/README.md): the sculpt draws a leg from hip to ankle however far apart a pose puts them,
// so a pose can stretch a leg silently: no leg is ever longer than a leg (24.5: thigh 12.5, shin 12) from hip to ankle (jointsOf);
// and a foot rocked onto its toes must have its ankle raised and moved forward, or its toes go under the floor: no toe is ever
// lower than it stands on a flat foot (the foot as the sculpt lays it, brute2_sculpt.ts HIS LEGS). His swing at all three strengths; his death's
// toppled frames are left out of the toes (the floor cuts him where he lies).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jointsOf } from '../src/art/brute2_sculpt';
import type { BrPose } from '../src/art/brute2_sculpt';
import { GD_CLIPS, gdSwing, poseAt } from '../src/art/brute2_moves';
import type { BrClip } from '../src/art/brute2_moves';
import { add, cross, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const LEG = 24.5;
const FLAT = 1.2;
const D = Math.PI / 180;
const len = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The lowest of a foot's three toes' tips (the sculpt's own construction of the foot; the main chat's `onToes` keeps the middle
 *  toe's tip where it is when the foot stands flat, 1.2 over the floor, as the foot rocks onto its toes). */
function lowestClaw(Q: BrPose, s: 1 | -1, ankle: V3): number {
  const toe = s > 0 ? Q.toeL : Q.toeR;
  const pitch = toe * 50 * D;
  const fx = norm([Math.cos(pitch), s * 0.22, -Math.sin(pitch)]);
  const fu: V3 = norm([Math.sin(pitch), 0, Math.cos(pitch)]);
  const fl = norm(cross(fu, fx));
  const heel = add(ankle, [-2.6, 0, -2.6]);
  const mid = add(heel, add(mul(fx, 6), mul(fu, 0.6)));
  let low = Infinity;
  for (const k of [-1, 0, 1]) {
    const root = add(add(mid, mul(fx, 5.4)), mul(fl, k * 3));
    const tip = add(add(root, mul(fx, 4 - Math.abs(k) * 0.8)), mul(fu, -0.8));
    low = Math.min(low, tip[2]);
  }
  return low;
}
// KNOWN, NOT YET MENDED (19 Dec 2026): the lists the main chat did not hand back for mending. His walk (the brutes' shared walkPose)
// lays a lifted foot's toes under the floor; his charge, parked by the main chat's ruling of 19 Dec, stretches a leg in its stop and
// lays toes under the floor in its wind-up and its run. Reported (todo), not failed, until they are taken up.
const KNOWN: Record<string, { legs?: string; toes?: string }> = {
  walk: { toes: 'his walk: the toes of a lifted foot under the floor (the shared walkPose), not yet mended' },
  chargeWind: { toes: 'the charge (parked, the main chat 19 Dec): toes under the floor in its wind-up' },
  charge: { toes: 'the charge (parked, the main chat 19 Dec): toes under the floor in its run' },
  chargeStop: { legs: 'the charge (parked, the main chat 19 Dec): a leg longer than a leg in its stop' },
};
const CLIPS: [string, BrClip][] = [...Object.entries(GD_CLIPS), ['swing at strength 2', gdSwing(2)], ['swing at strength 3', gdSwing(3)]];

for (const [name, c] of CLIPS) {
  const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
  test(`the red troll's ${name}: no leg longer than ${LEG} from hip to ankle, on any frame`, { todo: KNOWN[name]?.legs }, () => {
    for (let i = 0; i < n; i++) {
      const J = jointsOf(poseAt(c, i / c.fps));
      for (const s of [1, -1] as const) {
        const l = len(J.leg[s].hip, J.leg[s].ankle);
        assert.ok(l <= LEG + 1e-6, `${name} frame ${i}: his ${s > 0 ? 'left' : 'right'} leg ${l.toFixed(2)} long`);
      }
    }
  });
  test(`the red troll's ${name}: no toe under the floor, on any frame`, { todo: KNOWN[name]?.toes }, () => {
    for (let i = 0; i < n; i++) {
      const Q = poseAt(c, i / c.fps);
      if (Q.fall) continue;
      for (const s of [1, -1] as const) {
        const z = lowestClaw(Q, s, s > 0 ? Q.footL : Q.footR);
        // (a flat foot's toes' tips stand 1.2 over the floor: no lower)
        assert.ok(z >= FLAT - 0.05, `${name} frame ${i}: his ${s > 0 ? 'left' : 'right'} foot's toes ${(FLAT - z).toFixed(2)} under where they stand flat`);
      }
    }
  });
}
