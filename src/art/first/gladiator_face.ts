// HIS SHOULDER STAYS OUT OF HIS FACE (the owner, 1 January 2027, of the borrowed arms: “I mean the first frame of that video the shoulder is too far in his face”). Wound up, his chest stood 70 to 97 degrees side on while he
// looked ahead, and the shoulder in front stood right before the helmet's opening. Here the chest is turned back to where that shoulder is beside his jaw: the winding up is left to hips, knees, the drawn-back elbow and the hand.
// BOTH HANDS STAY WHERE THEY WERE, to the dot, and so does all they hold: way, reach and moment of a blow do not change; only chest, shoulders, elbows and chin do. Smooth in the pose, so nothing jumps.
// Measured on the picture, all eight sides: tools/first/gladiator_borrowed_shoulder.ts.
import { GF_BODY as BUILD } from './gladiator_bones';
import type { GBones, Move } from './gladiator_keys';
import { add, dot, len, mul, solve, sub } from '../skeleton';
import type { Posed, Skeleton, V3 } from '../skeleton';

/** To his right (the bare shoulder before) and to his left (the bronze one, twice as large): from where on the chest is turned less, and the most it is; what leans, how far the chin comes up, and how much sooner it begins for each degree he is bent back. */
export const FREE = { right: { from: 40, most: 57, side: -5, bend: 4, up: 12, look: 0, back: 0 }, left: { from: 25, most: 57, side: 7, bend: 12, up: 17, look: 7, back: 1.2 } } as const;
const soft = (x: number, a: number, m: number): number => (x <= a ? x : a + (m - a) * (1 - Math.exp(-(x - a) / (m - a)))), ramp = (a: number, b: number, x: number): number => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, turned = (d: number): number => ((d + 540) % 360) - 180;
const inChest = (s: Skeleton, p: V3, sh: V3): V3 => { const d = sub(p, sh); return [dot(d, s.chest[0]), dot(d, s.chest[1]), dot(d, s.chest[2])]; };
/** The elbow's turn round the arm's line that leaves it nearest to `want`. */
function elbow(q: GBones, side: 'L' | 'R', want: V3, near: number): number {
  const k = side === 'L' ? 'le' : 're', far = (a: number): number => len(sub(solve(BUILD, { ...q, [k]: a } as Posed)[side === 'L' ? 'elbowL' : 'elbowR'], want)) + 0.002 * Math.abs(a - near);
  let best = near, least = 1e9; for (let a = near - 180; a < near + 180; a += 20) { const d = far(a); if (d < least) { least = d; best = a; } }
  for (let w = 10; w > 0.3; w /= 2) for (const a of [best - w, best + w]) { const d = far(a); if (d < least) { least = d; best = a; } }
  return best;
}
/** The pose with his shoulders out of his face; `much`: how much of it (0: as it was). */
export function faceFree(q: GBones, much = 1): GBones {
  // (bent far over his front knee his head is before his shoulders, and they are under it: nothing to do)
  const lean = q.pitch + q.bend, w = much * (1 - ramp(30, 44, lean)), t = turned(q.yaw + q.twist - q.faceTurn), F0 = t < 0 ? FREE.right : FREE.left, back = Math.max(0, -lean), x = Math.abs(t),
    // (bent back, his shoulders come up to his jaw sooner)
    F = { ...F0, from: Math.max(6, F0.from - F0.back * back), most: F0.most - F0.back * 0.6 * back }, u = w * ramp(F.from, F.most + 10, x), g = soft(x, F.from, F.most);
  if (w <= 0 || x <= F.from || q.tumble) return q;
  const s0 = solve(BUILD, q as Posed), out: GBones = { ...q, twist: q.twist - Math.sign(t) * (x - g) * w, side: q.side + (F.side - q.side - q.roll) * u, bend: q.bend + Math.max(0, F.bend - q.bend - q.pitch) * u, faceUp: q.faceUp + Math.max(0, F.up - q.faceUp) * u, faceTurn: q.faceTurn + Math.sign(t) * F.look * u, lhIn: 0, rhIn: 0 };
  const s1 = solve(BUILD, out as Posed);
  [out.lhx, out.lhy, out.lhz] = inChest(s1, s0.handL, s1.shoulderL); [out.rhx, out.rhy, out.rhz] = inChest(s1, s0.handR, s1.shoulderR);
  // (the elbows go half way with their shoulders)
  out.le = elbow(out, 'L', add(s0.elbowL, mul(sub(s1.shoulderL, s0.shoulderL), 0.5)), q.le); out.re = elbow(out, 'R', add(s0.elbowR, mul(sub(s1.shoulderR, s0.shoulderR), 0.5)), q.re);
  return out;
}
/** How much of it in a list whose blows are to stay as they are: none as each lands and in the picture after, all again `after` it. */
export const betweenBlows = (hits: readonly number[], after = 6) => (f: number): number => Math.min(1, ...hits.map((h) => (f <= h ? h - f : ramp(h + 1, h + after, f))));
/** A list with his shoulders out of his face, picture by picture (`w`: how much of it at each). */
export function freed(m: Move, at: (m: Move, f: number) => GBones, w: (f: number) => number = () => 1): Move {
  const have = new Map<number, GBones>();
  return { ...m, bones: (f) => { let q = have.get(f); if (!q) have.set(f, (q = faceFree(at(m, f), w(f)))); return q; } };
}
