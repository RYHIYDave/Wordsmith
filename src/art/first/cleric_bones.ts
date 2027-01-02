// THE CLERIC DRAWN LARGE: HER BONES, WHAT SHE HOLDS, AND HOW SHE STANDS (27 December 2026). The figure: art/first/cleric.ts; her blows: art/first/cleric_moves.ts.
// A WARRIOR NUN: slow, planted and sure. 72 dots from sole to crown (57 before), broad in the shoulder and the hip, long in the leg, thick in the forearm.
// Nothing here is taken from the old painter. Lengths: art/skeleton.ts (x the way she faces, y to her left, z up; an upright length of 1 is a dot).
// RIGHT HAND: THE FLAIL, always. LEFT HAND: empty, open, and before its palm THE SHIELD OF LIGHT, always. Neither ever changes hands.
import { add, buildOf, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';

export const CF_BODY: Build = { ...buildOf(72, 1.4, { shoulders: 1.2, chest: 1.16, waist: 1.04, hips: 1.2, depth: 1.12, arms: 1.03, limbs: 1.16, legs: 1.02, pad: 1.5 }), neck: 5.2 };
const B = CF_BODY, D = Math.PI / 180;

/** THE FLAIL. Along its haft from the middle of her right fist: to its cap (`out`), to its butt (`butt`). The chain: so many links, so long in all when it is taut (from the cap to the ring on the head).
 *  The head: from the ring to its middle (`neck`), the iron's radius, how far its spikes stand out of its middle. */
export const CF_FLAIL = { out: 21, butt: 8, links: 5, chain: 24, neck: 9.8, iron: 7.8, spikes: 13.4 } as const;
/** From the cap of the haft to the middle of the head, all of it taut. */
export const CF_LINE = CF_FLAIL.chain + CF_FLAIL.neck;
/** THE SHIELD OF LIGHT: half as wide, how far up and down from the point before her palm, how far before the palm it stands. */
export const CF_SHIELD = { half: 13.5, up: 17, down: 25, off: 5 } as const;

/** Her hands in the figure's own space (measured from the floor under her), and the way the haft points: `az` degrees to her left of ahead, `el` above level. */
export const rightHand = (x: number, y: number, z: number, az: number, el: number): Partial<Bones> => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el });
export const leftHand = (x: number, y: number, z: number): Partial<Bones> => ({ lhIn: 2, lhx: x, lhy: y, lhz: z });
/** A foot: ahead, to her left, up; on its toes by so many degrees (the ankle rises with it); turned; which way its knee looks. */
const onToes = (deg: number): number => { const a = deg * D; return B.ball * Math.sin(a) + B.ankle * Math.cos(a) - B.ankle; };
export const leftFoot = (x: number, y: number, z = 0, toes = 0, turn = 10, knee = 10): Partial<Bones> => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
export const rightFoot = (x: number, y: number, z = 0, toes = 0, turn = -40, knee = -30): Partial<Bones> => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });

/** THREE WAYS TO STAND, tried as flat black shapes (tools/first/cleric_shapes.ts). What the first three taught: one foot ahead and the other behind is one post from the front left; so she
 *  stands ASTRIDE, wide across, the flail out to her right. THE SHIELD IS PUSHED OUT AHEAD, where she looks: the left arm straight out before its shoulder, the pane square to the way she faces;
 *  never out to her side, never over her head. `gate` is the one kept. */
export const CF_STANDS: Record<'gate' | 'swung' | 'low', Bones> = {
  // THE GATE: nobody gets past her. Her weight over the right leg, the left one planted wide, chest up, chin up; the shield thrust out before her, the flail out from her side
  gate: { ...standing(B), px: -1, py: -4.5, pz: -3.6, yaw: -20, pitch: 0, roll: 3, twist: 14, bend: 1, side: -5, faceTurn: 3, faceUp: 4,
    ...rightHand(-3, -28.5, 39, -66, 34), re: -10, ...leftHand(25.5, 9.5, 45), le: -6, ...leftFoot(5, 13, 0, 0, 34, 34), ...rightFoot(-3, -6, 0, 0, -46, -40) } as Bones,
  // the flail let swing behind her, the shield before her: about to step in
  swung: { ...standing(B), px: 2, py: -1, pz: -8, yaw: -34, pitch: 5, roll: 0, twist: 14, bend: 4, side: -2, faceTurn: 3, faceUp: 1,
    ...rightHand(-9, -24, 40, -120, 26), re: 0, ...leftHand(19, 22, 48), le: -10, ...leftFoot(12, 11, 0, 0, 16, 18), ...rightFoot(-14, -9, 0, 0, -58, -46) } as Bones,
  // knees deep, both hands low, the shield's foot near the floor
  low: { ...standing(B), px: 0, py: 0, pz: -9.5, yaw: -10, pitch: 6, roll: 0, twist: 10, bend: 6, side: 0, faceTurn: 2, faceUp: 0,
    ...rightHand(6, -26, 36, -40, 40), re: -6, ...leftHand(14, 25, 38), le: -10, ...leftFoot(4, 14, 0, 0, 36, 36), ...rightFoot(2, -14, 0, 0, -36, -36) } as Bones,
};

// --- WHAT HANGS FROM THE HAFT ------------------------------------------------------------------------------------------------------------------------
/** The haft's two ends, for her bones. */
export function haftOf(s: Skeleton): { butt: V3; tip: V3 } {
  return { butt: add(s.handR, mul(s.point, -CF_FLAIL.butt)), tip: add(s.handR, mul(s.point, CF_FLAIL.out)) };
}
/** THE CHAIN from the haft's cap to the ring of the head: taut it is straight; slack, it sags as a chain does. `n` + 1 points. */
export function chainOf(tip: V3, head: V3, n: number = CF_FLAIL.links, long: number = CF_FLAIL.chain): { pts: V3[]; ring: V3; up: V3 } {
  const to = sub(tip, head), l = len(to) || 1e-3, up = mul(to, 1 / l), ring = add(head, mul(up, Math.min(CF_FLAIL.neck, l * 0.6))), d = len(sub(ring, tip));
  // (how far it hangs through: the more, the nearer its ends are)
  const sag = d < long ? Math.sqrt(Math.max(0, long ** 2 - d ** 2)) * 0.46 : 0;
  return { pts: Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return add(lerp3(tip, ring, k), [0, 0, -sag * 4 * k * (1 - k) * (1 - 0.5 * Math.abs(up[2]))]); }), ring, up };
}
/** THE HEAD ON ITS CHAIN, left to itself: a weight on a line that is never longer than it is, that swings, is thrown, is held off the floor. Step it with the haft's cap, 240 times a second. */
export class Weight {
  p: V3; v: V3 = [0, 0, 0];
  constructor(tip: V3, p?: V3) { this.p = p ?? add(tip, [0, 0, -CF_LINE]); }
  /** `air`: how much the air holds it back; `g`: how heavy (lengths a second each second); `floor`: how low its middle goes. */
  step(tip: V3, dt: number, o: { air?: number; g?: number; floor?: number; push?: V3 } = {}): V3 {
    const { air = 0.5, g = 620, floor = CF_FLAIL.iron + 1.5, push = [0, 0, 0] } = o, was = this.p;
    this.v = add(mul(this.v, Math.max(0, 1 - air * dt)), mul(add(push, [0, 0, -g]), dt));
    let q = add(was, mul(this.v, dt)); const d = sub(q, tip), l = len(d);
    if (l > CF_LINE) q = add(tip, mul(d, CF_LINE / l));
    if (q[2] < floor) q = [q[0], q[1], floor];
    this.v = mul(sub(q, was), 1 / dt); this.p = q;
    return q;
  }
}

// --- THE SHIELD OF LIGHT -----------------------------------------------------------------------------------------------------------------------------
/** Where it stands: `c` the point before her palm it is thrown from, `n` the way it faces (away from her), `u` up along it, `l` to its left as she sees it. */
export interface ShieldAt { c: V3; n: V3; u: V3; l: V3 }
/** `az`, `el`: the way it faces; `roll`: tipped to her right. */
export function shieldAt(s: Skeleton, az: number, el = 0, roll = 0): ShieldAt {
  const n = heading(az, el), l0 = norm(cross([0, 0, 1], n), [0, 1, 0]), u0 = cross(n, l0), c = Math.cos(roll * D), si = Math.sin(roll * D);
  const u = add(mul(u0, c), mul(l0, -si)), l = add(mul(l0, c), mul(u0, si));
  return { c: add(s.handL, mul(n, CF_SHIELD.off)), n, u, l };
}

/** HOW SHE STANDS IN A FIGHT: what every pose of hers starts from. */
export const CF_REST: Bones = CF_STANDS.gate;
export const restSkeleton = (): Skeleton => solve(B, CF_REST as Posed);
export { dot };
