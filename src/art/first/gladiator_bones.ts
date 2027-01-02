// THE GLADIATOR DRAWN ANEW: HIS BONES (26 December 2026; “they just need to be the most exciting thing in the game”). Lengths of his own, how he carries his
// shield and his sword, and how he stands. The painter is gladiator.ts, his blows gladiator_moves.ts. Nothing here draws.
//   WHO HE IS IN HIS BONES: a champion of the arena, not a soldier: long strong legs, a small waist, a chest like a wedge, heavy forearms, the chin up. 72 dots from
//   sole to crown (58 before); the crest stands above that.
// Lengths are the skeleton's (art/skeleton.ts): x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { about, add, bonesAt, buildOf, cross, dot, heading, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Key3, Posed, Rot, Skeleton, V3 } from '../skeleton';
import type { Thing } from './gladiator_arena';

/** 72 from sole to crown: shoulders broad, the waist small, long in the leg, long in the arm. */
export const GF_BODY: Build = {
  ...buildOf(72, 1.18, { shoulders: 1.4, chest: 1.32, depth: 1.14, waist: 1.02, hips: 1.02, legs: 1.03, arms: 1.05, limbs: 1.3, trunk: 0.97, pad: 1.0 }),
  neck: 5.6,
  armR: [4.4, 3.5, 2.7], legR: [5.6, 4.1, 2.9],
};
/** HIS SWORD, short and broad: from the middle of his fist to the guard, the blade's length, half its breadth, the grip's length under the fist to the pommel. */
export const GF_SWORD = { guard: 3.0, blade: 27, wide: 4.5, grip: 4.2 } as const;
/** HIS SHIELD, round: half across, how far its bowl stands out, how far from the forearm's middle line it is strapped. */
export const GF_SHIELD = { r: 14, deep: 3.4, off: 3.6 } as const;
/** The picture he is painted on, and the floor point under him on it. */
export const GF_CANVAS = { w: 376, h: 288, ax: 188, ay: 184 } as const;
/** His eight sides: how far he is turned to his left on the floor before he is looked at (as the game has them). */
export const GF_SIDES = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type GfSide = keyof typeof GF_SIDES;

/** WHAT HE HAS: sword and shield; or two swords (his second way: only after the owner's yes; the bones know it already). */
export type GfArms = 'shield' | 'two';

/** A pose: the bones' own numbers, and what is his alone. */
export interface GfBones extends Bones {
  /** THE SHIELD: the way its face looks, as `heading` has it (degrees to the left of where he faces, degrees above level). It is strapped to the left forearm, so it is turned square to that. */
  sAz: number; sEl: number;
  /** It is thrown or lost: 0. */
  shield: number;
  /** The whole of him turned to his left about the floor point under him (he turns through a blow), and moved: forward, left, up. */
  spin: number; ox: number; oy: number; oz: number;
  /** TWO SWORDS: the way the left one points. */
  lAz: number; lEl: number; lRoll: number;
  /** THE DISCUS: 0 the shield is strapped to his forearm, 1 it lies in his hand by its rim, beyond the fist. */
  disc: number;
  /** The whole of him gone over forward (degrees) about a line across him, so high over the floor: his roll. */
  tumble: number; tz: number;
}
const EXTRA = ['sAz', 'sEl', 'spin', 'ox', 'oy', 'oz', 'lAz', 'lEl', 'lRoll', 'disc', 'tumble', 'tz'] as const;

/** Everything as it is when nothing is said. */
export const GF_BASE: GfBones = { ...standing(GF_BODY), sAz: 40, sEl: 0, shield: 1, spin: 0, ox: 0, oy: 0, oz: 0, lAz: 20, lEl: -20, lRoll: 0, disc: 0, tumble: 0, tz: 18 };

/**
 * HOW HE STANDS (the strongest of three black shapes, tools/first/gladiator_shapes.ts): THE CHAMPION OPENS HIS ARMS TO THE CROWD. Feet wide side by side, so that both are
 * seen from every side, the right a little before; hips turned one way, the chest the other, thrown out; the chin up. The shield hangs open at his left, the sword is held
 * low and wide at his right, its point toward whoever comes: hit me, if you can.
 */
export const GF_REST: GfBones = {
  ...GF_BASE,
  px: 0.5, py: -1.8, pz: -4.6, yaw: 15, pitch: -3, roll: 4, twist: -21, bend: -8, side: -7,
  faceTurn: 0, faceUp: 6, faceTilt: 0,
  lhIn: 0, lhx: 3.5, lhy: 14, lhz: -18.5, le: -24, sAz: 50, sEl: 6,
  rhIn: 0, rhx: 8.5, rhy: -11, rhz: -20.5, re: -16, wAz: -14, wEl: -20, wRoll: 0, lAz: 84, lEl: -16,
  lfx: -4.5, lfy: 9.5, lft: 38, lk: 32, rfx: 5, rfy: -9, rft: -16, rk: -16,
};

export interface GfKey { at: number; pose: Partial<GfBones>; ease?: Key3['ease']; as?: Partial<GfBones> }
/** The pose at a moment of a move: as the bones' own `bonesAt`, his own numbers with them. `rest`: what a key does not name. */
export function gfAt(keys: readonly GfKey[], t: number, rest: GfBones = GF_REST): GfBones & Posed {
  const q = bonesAt(keys as readonly Key3[], rest, t) as GfBones & Posed;
  const a = (q.from ?? q) as GfBones, z = (q.to ?? q) as GfBones, k = q.mixK ?? 0;
  for (const f of EXTRA) q[f] = a[f] + (z[f] - a[f]) * k;
  q.shield = a.shield;
  return q;
}

/** Where everything of him is. */
export interface GfPosed {
  s: Skeleton;
  q: GfBones;
  /** The shield: the middle of its rim's circle, the way it faces, the way of the forearm across it (toward the hand); null: he has none. `back`: slung on his back. */
  shield: { c: V3; n: V3; up: V3; r: number; back: boolean } | null;
  /** The swords: the middle of the fist (or of the grip), the way each points, the line across it (its edge), its guard and its point. `back`: slung. */
  swords: readonly { hand: 'L' | 'R'; fist: V3; way: V3; edge: V3; guard: V3; tip: V3; back: boolean }[];
  /** THE CROWD ARMS HIM (gladiator_arena.ts): what he has of theirs; his sword in the loop at his hip while he uses it (gladiator_hip.ts); the hands that are open. */
  arena?: readonly Thing[]; hip?: GfPosed['swords'][number]; open?: 'L' | 'R' | 'LR';
  /** The way a thing of theirs lies through each fist, where it is said (gladiator_borrowed.ts). */ grips?: { L?: V3; R?: V3 };
}
const POINTS = ['pelvis', 'waist', 'ribs', 'back', 'neck', 'skull', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'heelL', 'heelR', 'toeL', 'toeR'] as const;
const ROTS = ['hips', 'belly', 'chest', 'upper', 'face'] as const;
const sq = (v: V3, w: V3, or: V3): V3 => norm(sub(v, mul(w, dot(v, w))), or);

export function gfPosed(q: GfBones, arms: GfArms = 'shield'): GfPosed {
  const s0 = solve(GF_BODY, q as Posed), over = (v: V3): V3 => (q.tumble ? about(v, [0, 1, 0], q.tumble) : v), turn = (v: V3): V3 => about(over(v), [0, 0, 1], q.spin);
  const at = (p: V3): V3 => add(turn(q.tumble ? sub(p, [0, 0, q.tz]) : p), [q.ox, q.oy, q.oz + (q.tumble ? q.tz : 0)]);
  const s = { ...s0 } as { -readonly [K in keyof Skeleton]: Skeleton[K] };
  if (q.spin || q.ox || q.oy || q.oz || q.tumble) {
    for (const k of POINTS) s[k] = at(s0[k]);
    for (const k of ROTS) s[k] = s0[k].map(turn) as unknown as Rot;
    s.point = turn(s0.point); s.across = turn(s0.across);
  }
  const one = (hand: 'L' | 'R', fist: V3, way: V3, edge: V3, back = false): GfPosed['swords'][number] => {
    const guard = add(fist, mul(way, GF_SWORD.guard));
    return { hand, fist, way, edge, guard, tip: add(guard, mul(way, GF_SWORD.blade)), back };
  };
  if (q.stow > 0.5) {
    // IN TOWN: the shield on his back, the sword behind it, its hilt over his right shoulder; or two swords crossed there
    const [cf, cl, cu] = s.upper, mid = add(lerp3(s.ribs, s.neck, 0.5), mul(cf, -GF_BODY.ribDeep - 2.2));
    const slung = (sg: number): GfPosed['swords'][number] => { const way = norm(add(mul(cu, -0.9), mul(cl, -sg * 0.42))), fist = add(add(mid, mul(cu, 13)), mul(cl, sg * 10.6)); return one(sg > 0 ? 'L' : 'R', add(fist, mul(cf, -0.8)), way, sq(cl, way, cl), true); };
    return { s, q, shield: arms === 'shield' && q.shield > 0.5 ? { c: add(mid, mul(cf, -3.0)), n: mul(cf, -1), up: cu, r: GF_SHIELD.r, back: true } : null, swords: arms === 'two' ? [slung(-1), slung(1)] : [slung(-1)] };
  }
  const right = one('R', s.handR, s.point, s.across);
  if (arms === 'two') {
    const way = turn(heading(q.lAz, q.lEl)), flat = sq([0, 0, 1], way, [-1, 0, 0]);
    return { s, q, shield: null, swords: [right, one('L', s.handL, way, about(flat, way, q.lRoll))] };
  }
  const fd = norm(sub(s.handL, s.elbowL)), n = sq(turn(heading(q.sAz, q.sEl)), fd, s.chest[1]);
  return { s, q, shield: q.shield > 0.5 ? { c: lerp3(add(lerp3(s.elbowL, s.handL, 0.66), mul(n, GF_SHIELD.off)), add(s.handL, mul(fd, GF_SHIELD.r - 1.5)), q.disc), n, up: fd, r: GF_SHIELD.r, back: false } : null, swords: [right] };
}
void cross;
