// THE RANGER DRAWN LARGE: HIS BONES (26 December 2026; “they just need to be the most exciting thing in the game”). 72 dots from sole to crown, 58 before.
// Everything here is shared by the two who draw him: how long he is, where his longbow is and how it bends, how his two hands find it, the eight sides, and
// his two stands. Nothing here paints. The painter: art/first/ranger.ts; how he stands and runs: art/first/ranger_stand.ts.
//   WHO HE IS: a scout who lives in a wood and by his wits: long legs, a small waist, an archer's shoulders and long arms. Lithe, never sturdy.
//   HIS LONGBOW is as tall as he is, nock to nock. In his LEFT hand from every side; the string is drawn with the right; the arrow lies on the bow's left.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot of the picture.
import { camera } from './ranger_paint';
import type { Cam } from './ranger_paint';
import { about, add, buildOf, cross, dot, elbowFor, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';

/** HIS LENGTHS. Knee to floor 22.2, hip to knee 17.2: long below the knee (the owner, of his old one: “long upper legs and short legs below the knee”). */
export const RF_BODY: Build = {
  ...buildOf(72, 1.3, { shoulders: 1.06, chest: 0.98, waist: 0.84, hips: 0.92, depth: 1.02, arms: 1.05, limbs: 0.9, pad: 1.1 }),
  ankle: 3, shank: 19.2, thigh: 17.2, waist: 5.2, ribs: 6.2, chest: 8.8, neck: 4.5, stance: 4.2,
};
const B = RF_BODY;

/** HIS LONGBOW: how long each limb is from the grip's middle to its nock; how far the string stands from the grip unstrung of his hand; from the grip to the
 * string at full draw. HIS ARROW: from nock to point. */
export const RF_BOW = { limb: 37, brace: 7.5, draw: 30, arrow: 34 } as const;
export interface Bowed { /** from the lower nock up to the upper one, the grip in the middle (13 points) */ back: V3[]; top: V3; foot: V3; /** where the string is pulled to (the arrow's nock) */ nock: V3; point: V3; across: V3; side: V3 }
/** One limb's line, bent so far that its nock stands `pull` lengths behind the grip: out from the grip (t 0 to 1) as [behind, along]. */
function limbAt(bend: number, t: number): readonly [number, number] {
  // (stiff at the grip, bending more toward the nock; its line found by steps)
  const n = 24; let x = 0, y = 0;
  for (let i = 0; i < Math.round(n * t); i++) { const k = (i + 0.5) / n, a = bend * (0.18 * k + 0.82 * k * k * (1.6 - 0.6 * k)); x += (Math.sin(a) * RF_BOW.limb) / n; y += (Math.cos(a) * RF_BOW.limb) / n; }
  return [x, y];
}
const HALF_STRING = ((): number => { let lo = 0, hi = 2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (limbAt(m, 1)[0] < RF_BOW.brace) lo = m; else hi = m; } return limbAt(lo, 1)[1]; })();
const BENT = new Map<number, number>();
/** How far the limbs are bent when the string is `d` behind the grip (its length never changes). */
function bendFor(d: number): number {
  const key = Math.round(d * 20), have = BENT.get(key);
  if (have !== undefined) return have;
  let lo = 0, hi = 2.6;
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, [x, y] = limbAt(m, 1); if (d <= RF_BOW.brace + 0.01 ? x < RF_BOW.brace : Math.hypot(d - x, y) > HALF_STRING) lo = m; else hi = m; }
  BENT.set(key, lo);
  return lo;
}
/** THE BOW: `grip` its middle in his left hand, `point` the way the arrow goes, `across` toward its upper nock; `d`: the string pulled so far behind the grip. */
export function bowAt(grip: V3, point: V3, across: V3, d: number): Bowed {
  const p = norm(point), up = norm(sub(across, mul(p, dot(across, p)))), b = bendFor(Math.max(RF_BOW.brace, d)), back: V3[] = [];
  for (let i = -6; i <= 6; i++) { const [x, y] = limbAt(b, Math.abs(i) / 6); back.push(add(grip, add(mul(p, -x), mul(up, Math.sign(i) * y)))); }
  return { back, top: back[12], foot: back[0], nock: add(grip, mul(p, -Math.max(RF_BOW.brace, d))), point: p, across: up, side: cross(up, p) };
}
/** The bow of a pose: `draw` is how far it is pulled, 0 at rest to 1. */
export const bowOf = (s: Skeleton, q: Pick<Bones, 'draw'>): Bowed => bowAt(s.handL, s.point, s.across, RF_BOW.brace + (RF_BOW.draw - RF_BOW.brace) * q.draw);

/**
 * HIS TWO HANDS ON BOW AND STRING for a body posed as `q`: the bow hand at `grip` (from his left shoulder, along the figure's own ways), the string pulled
 * `pull` of the way, the arrow the way `az` (degrees to his left), `el` (above level); `cant`: the bow laid over (positive: its upper limb to his left).
 * The string hand is where the string is, so arrow, string and hand are one from every side. `out`: how far his drawing elbow stands from hanging.
 */
export function handsOn(q: Bones, o: { grip: V3; pull: number; az: number; el: number; cant: number; elbow?: V3; bowElbow?: V3 }): Bones {
  const body: Bones = { ...q, wAz: o.az, wEl: o.el, wRoll: -o.cant, draw: o.pull, lhIn: 1, lhx: o.grip[0], lhy: o.grip[1], lhz: o.grip[2] };
  const s = solve(B, body as Posed), way = heading(o.az, o.el), d = RF_BOW.brace + (RF_BOW.draw - RF_BOW.brace) * o.pull;
  const r = sub(add(s.handL, mul(way, -d)), s.shoulderR);
  const out: Bones = { ...body, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2] };
  out.re = elbowFor(B, out as Posed, false, o.elbow ?? add(mul(way, -1), [0, -0.8, 0.1]), 0);
  if (o.bowElbow) out.le = elbowFor(B, out as Posed, true, o.bowElbow, 0);
  return out;
}
/** THE SAME, by where the arrow's nock is: `nock` from the root of his neck, along the figure's own ways. AN ARROW PASSES BEFORE AN ARCHER'S CHEST: he stands with
 * his left shoulder first and his chest to his right, so the nock is on his RIGHT of the neck (its y below 0), or the string hand would be behind his back. */
export function nocked(q: Bones, o: { nock: V3; pull: number; az: number; el: number; cant: number; elbow?: V3; bowElbow?: V3 }): Bones {
  const s = solve(B, q as Posed), g = sub(add(add(s.neck, o.nock), mul(heading(o.az, o.el), RF_BOW.brace + (RF_BOW.draw - RF_BOW.brace) * o.pull)), s.shoulderL);
  return handsOn(q, { ...o, grip: g });
}
/** AT FULL DRAW the string is at the corner of his mouth and the bow hand at his arm's length on the arrow's line: found from the body, for an aim `el`. */
export function fullDraw(q: Bones, az: number, el: number, cant = -8, pull = 1): Bones {
  const s = solve(B, q as Posed), way = heading(az, el), R = B.headR;
  const anchor = add(s.head, add(mul(s.face[0], R[0] * 0.72), add(mul(s.face[1], -R[1] * 0.55), mul(s.face[2], -R[2] * 0.62))));
  const grip = add(anchor, mul(way, RF_BOW.draw)), g = sub(grip, s.shoulderL);
  return handsOn(q, { grip: g, pull, az, el, cant, elbow: add(mul(way, -1), [0, -0.12, 0.3]), bowElbow: add(mul(s.chest[0], 1), [0, 0, -0.5]) });
}

// --- HIS EIGHT SIDES, each him truly turned before the game's camera (as art/warrior_up.ts WU_SPIN; wuFacing chooses) -------------------------
export type RfSide = 'front' | 'toward' | 'frontL' | 'sideL' | 'backL' | 'away' | 'back' | 'side';
export const RF_SIDES: readonly RfSide[] = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'];
export const RF_SPIN: Readonly<Record<RfSide, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
/** The picture he is painted on, and the floor point under him. */
export const RF_CANVAS = { w: 320, h: 260, ax: 160, ay: 184 } as const;
export const rfCam = (side: RfSide, c: { w: number; h: number; ax: number; ay: number } = RF_CANVAS): Cam => camera(RF_SPIN[side], c.ax, c.ay, c.w, c.h);

void about; void lerp3; void len; void standing;
export type { Bones, Build, Posed, Skeleton, V3 };
