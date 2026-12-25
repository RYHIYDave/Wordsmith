// THE FLESHMANCER PAINTED ANEW IN HIS ENTRANCE, "YOUR BONES WILL SERVE": the same scene, the same moments (art/fleshmancer_bones.ts `himNow`), played
// by the new figure, his cloth going where the pull throws it. Only HIS pictures, and the flight of what is torn off the three into the skull (the
// skull stands higher on him now); the three dead are the scene's own. Baked by tools/fleshmancer_anew_entrance_bake.ts.
import { along1 } from './along_keys';
import { FA_BODY, clamp, staffOfAnew } from './fleshmancer_anew';
import { FA_MOVES, REST, boned, frameOf, stoodAt, turned } from './fleshmancer_anew_moves';
import type { FaMove, Pose, Stood } from './fleshmancer_anew_moves';
import { GRIP as HOLDS, LOWER_LONG, QUIET, RISE, STOOD, himNow } from './fleshmancer_bones';
import { lerp3, mul, norm, solve } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const STAND = (): Skeleton => stoodAt(FA_MOVES.idle, 0).s;
/** How much longer in the arm and the leg than the figure the scene was made with. */
const LARGER = 58 / 55;

function sceneAt(t: number): Stood {
  const h = himNow(Math.min(t, QUIET - 0.1)), q0 = h.q as unknown as Record<string, number>;
  let q = { ...q0, lhIn: 2, rhIn: 2, lhx: q0.lhx * LARGER, lhy: q0.lhy * LARGER, lhz: q0.lhz * LARGER, rhx: q0.rhx * LARGER, rhy: q0.rhy * LARGER, rhz: q0.rhz * LARGER - 6 } as Record<string, number>;
  let s = solve(FA_BODY, q as unknown as Posed);
  const c = smooth((t - (QUIET - 0.1)) / (STOOD - QUIET + 0.1));
  const now = himNow(t);
  if (c > 0) {
    const ss = STAND(), b = boned(REST) as unknown as Record<string, number>, o = { ...q };
    for (const f of Object.keys(q)) if (typeof b[f] === 'number' && !/In$|^(wAz|wEl|lh[xyz]|rh[xyz]|prop)$/.test(f)) o[f] = q[f] + (b[f] - q[f]) * c;
    for (const f of ['hunch', 'shrug']) if (o[f]) o[f] *= 1 - c;
    const L = lerp3(s.handL, ss.handL, c), R = lerp3(s.handR, ss.handR, c), w = norm(lerp3(s.point, ss.point, c));
    q = { ...o, lhx: L[0], lhy: L[1], lhz: L[2], rhx: R[0], rhy: R[1], rhz: R[2], wAz: Math.atan2(w[1], w[0]) / D, wEl: Math.asin(clamp(w[2], -1, 1)) / D };
    s = solve(FA_BODY, q as unknown as Posed);
  }
  const fire = now.fire, shut = now.fist ? smooth((t - HOLDS) / 0.08) * (1 - smooth((t - QUIET) / 0.25)) : 0;
  const open = smooth((t - RISE) / 0.7);
  return {
    s: turned(s, now.deg), spin: now.deg, yaw: 0,
    x: {
      jaw: 0.12 + 0.88 * fire, heat: REST.heat + 0.75 * fire, curl: clamp(shut + (1 - shut) * (0.5 + (REST.curl - 0.5) * open)), wrist: REST.wrist * (1 - 0.8 * shut) * (0.4 + 0.6 * open), roll: REST.turnh,
      palm: (0.5 + 1.2 * now.glow) * (1 - 0.35 * shut), eyes: 1 + now.glow, onStaff: null, staff: null,
    },
  };
}
const lowered: Partial<Pose> = { pitch: 13, bend: 17, px: 6, pz: 3, twist: 16, faceUp: 6, phi: 158, lean: -0.3, rhx: 13, rhy: -10, rhz: -4, re: 26, lhx: 6, lhy: 13, lhz: -8, jaw: 0.9, heat: 2, eyes: 2, curl: 0.1, palm: 1.4 };
const lower = (deg: number): FaMove => ({
  long: LOWER_LONG, fps: 30, n: Math.round(LOWER_LONG * 30) + 1,
  pose: (t) => {
    const k = along1([0, 0.1, 0.3, 0.62, LOWER_LONG - 0.04, LOWER_LONG], [0, -0.12, 1, 1, 0, 0], t), p = { ...REST };
    for (const f of Object.keys(lowered) as (keyof Pose)[]) p[f] = REST[f] + ((lowered[f] as number) - REST[f]) * k;
    // (toward the eye: well out to his right, clear of his hood)
    return { ...p, jaw: clamp(p.jaw), curl: clamp(p.curl), spin: deg, lean: deg ? p.lean : p.lean - 0.75 * k };
  },
});
const still = sceneAt(0);
export const FA_ENTRANCE: Readonly<Record<'idle' | 'scene' | 'lowerR' | 'lowerL', FaMove>> = {
  idle: { long: 1.2, fps: 15, n: 18, loop: true, pose: () => REST, stood: (t) => { const a = (t / 1.2) * Math.PI * 2; return { ...still, x: { ...still.x, heat: still.x.heat + 0.1 * Math.sin(a), palm: still.x.palm + 0.1 * Math.sin(a + 1) } }; } },
  scene: { long: STOOD, fps: 30, n: Math.round(STOOD * 30) + 1, pose: () => REST, stood: sceneAt },
  lowerR: lower(0), lowerL: lower(-135),
};
export { frameOf };
/** Where the skull is, picture dots from his place, `t` seconds into the scene. */
export function skullOver(t: number, project: (p: V3) => readonly [number, number]): readonly [number, number] {
  const g = sceneAt(t);
  return project(staffOfAnew(g.s, g.x).skull);
}
void mul;
