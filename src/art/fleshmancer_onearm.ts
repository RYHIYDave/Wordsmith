// THE FLESHMANCER WITH ONE GREAT ARM (stills only: nothing of it is in the game yet; tools/flesh_onearm_look.ts, _page.py). His weight always rests on something one can see:
// his own two feet, the great hand, or the staff; the arm weighs more than he does. His live painter (art/fleshmancer_anew.ts) and his borrowed flesh
// (art/fleshmancer_fight.ts), with what was missing under his robe: two legs. A moment says where things ARE on the floor (x before him, y to his left, z up), not
// how far they are from his shoulder: so nothing slides, floats or sinks.
import type { FaFrame, FaMore } from './fleshmancer_anew';
import { boneOf, skullSolid, staffOfAnew } from './fleshmancer_anew';
import { REST, frameOf } from './fleshmancer_anew_moves';
import type { FaMove, Pose } from './fleshmancer_anew_moves';
import { greatRib, limb } from './fleshmancer_fight';
import { fireOnFlesh, fleshLimb } from './fleshmancer_flesh';
import { RIBBED, asFlesh, handNow } from './fleshmancer_hand';
import { litByFire } from './fleshmancer_lit';
import { BIG } from './fleshmancer_fight_moves';
import { along } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, reach, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

type Mats = Record<string, number>;
const at3 = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };
/** The great hand: its wrist on the floor's own ground, its way, how its back looks, shut, where the elbow goes; `on`: it stands on the floor, on its spread fingers or on its knuckles. */
export interface Great {
  w: V3; d: V3; n: V3; c: number; p: V3; on?: 'open' | 'fist'; spread?: number;
  /** In the air it is turned to whoever looks: its back to the eye, half tipped up; or, raised to strike, its palm to who stands before him and its back to who stands behind. A hand seen on
   * its edge is a club, and as a flat shape a trunk: so `n` is not its own there, it goes with the side he is painted from. */
  air?: 'back' | 'palm';
  /** (moving, art/fleshmancer_onearm_moves.ts) How much it still stands on its fingers, 1 to 0, on its way off the floor or down to it; how much of `palm` there is in how it is turned to the eye. */
  stands?: number; palm?: number;
  /** How much flesh is on it: 1 as he has it, over it swollen with what he drinks, under it withered. */
  fat?: number;
  /** (act two's) How far it has slid off him, down into the floor: 0 to 1. */
  goes?: number;
  /** A rib in his fist: which way it points, how much of it is out (0 to 1), where along it he has it (0 its root, 1 its tip); `rooted`: how much it still sits in his back (1 to 0). */
  bone?: { way: V3; k: number; at: number; rooted?: number } | null;
}
/** Where the eye is, as he himself stands (x before him, y to his left), for each side he is painted from (art/facings_turn.ts EIGHT_VIEW). */
export const EYES: Readonly<Record<string, V3>> = (([['toward', 0], ['frontL', 45], ['sideL', 90], ['backL', 135], ['away', 180], ['back', -135], ['side', -90], ['front', -45]] as const).reduce((o, [k, a]) => ({ ...o, [k]: [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180), 0] as V3 }), {}));
export const turned = (g: Great, eye: V3): Pick<Great, 'd' | 'n'> => {
  // (over his head and pointing straight at the eye it would hide behind its own fingers: there it stands up, its palm coming at you)
  if (g.air === 'back' && g.d[2] > 0 && dot(norm(g.d), eye) > 0.75) return { d: norm(at3([0, 0, 0.95], g.d, 0.3)), n: norm(at3([0, 0, 0.3], eye, -1)) };
  const s = g.air === 'palm' && eye[0] > -0.1 ? -1 : 1, d = norm(g.d), v = at3([0, 0, g.air === 'palm' ? 0.12 : 0.7], eye, 0.72 * s); return { d: g.d, n: norm(at3(v, d, -dot(v, d)), [0, 0, 1]) };
};
/** A foot: its heel's place, where its toes look (degrees to his left), how far the heel is up (degrees, 90 on the toes' tips), the knee's way. */
export interface Foot { at: V3; to?: number; heel?: number; knee?: V3 }
export interface Moment {
  pose: Partial<Pose>; arm: Great; feet: readonly [Foot, Foot];
  /** The staff: its foot, its way, how high his hand is on it, and which of his hands; `up`: off the floor, it goes where his hand is. Null: across his back. */
  staff: { foot: V3; way: V3; high: number; left?: boolean; up?: boolean } | null;
  /** What the cloth does: where its hem has gone from hanging, how short it is drawn up, how wide. */
  blown?: V3; short?: number; wide?: number;
  /** The second body: carried by the right one of his two great arms, the left one gone. */
  second?: boolean;
  /** How much there is of each rib over his hood (art/fleshmancer_anew.ts FaMore). */
  ribs?: readonly number[];
}
/** What throws no shadow from the staff's fire: what holds it, and the thin bones round his hood. */
const HOLDS = /^(skull|staff|crook|neckbone|ferrule|spur|rib|spine|handR|fringe)/;
const SHIN = 18.5, THIGH = 18.5;
/** HIS OWN LEGS: grey skin on bone, wound in strips of robe from the ankle up, bare long toes: what one sees under the torn hem. */
export function legs(b: Solid7, m: Mats, s: Skeleton, F: readonly [Foot, Foot], air: V3): void {
  const [hf, hl, hu] = s.hips;
  F.forEach((f, k) => {
    const S = k ? -1 : 1, a = ((f.to ?? S * 18) * Math.PI) / 180, up = ((f.heel ?? 0) * Math.PI) / 180, fw: V3 = [Math.cos(a), Math.sin(a), 0], sd: V3 = [-Math.sin(a), Math.cos(a), 0];
    const toes: V3 = norm([fw[0] * Math.cos(up), fw[1] * Math.cos(up), -Math.sin(up)]), top = cross(toes, sd), ankle = at3(f.at, top, 5, toes, 1.5);
    const hip = at3(s.pelvis, hl, S * 4.6, hu, -1.5), r = reach(hip, ankle, THIGH, SHIN, f.knee ?? norm(at3(fw, sd, S * 0.25))), kn = r.mid, an = r.end, heel = add(f.at, sub(an, ankle));
    // (the robe goes with the leg: tight over the thigh, and from the knee it hangs, or flies, in folds, its hem torn)
    { const dn = norm(at3([0, 0, -1], air, 1.6)), out = norm(sub(at3(kn, dn, -dot(sub(kn, hip), dn)), hip), fw), C: V3[] = [hip, lerp3(hip, kn, 0.45), at3(kn, out, 0.6), at3(kn, dn, 5.5, out, 0.8), at3(kn, dn, 11.5, out, 0.4)], W = [4.4, 4.6, 4.2, 5.0, 5.9];
      const rows = C.map((c, i) => { const t = i < 2 ? norm(sub(kn, hip)) : i === 2 ? norm(add(norm(sub(kn, hip)), dn)) : dn, x = norm(sub(out, mul(t, dot(out, t))), fw), y = cross(t, x); return Array.from({ length: 12 }, (_, j) => { const g = (j / 12) * Math.PI * 2, r = W[i] * (1 + (i > 2 ? 0.16 : 0.06) * [1, 0.2, -1, -0.2][j % 4]); return at3(c, x, Math.cos(g) * r, y, Math.sin(g) * r, dn, i === 4 ? [3.4, 0.6, 1.8, -0.8][j % 4] * (0.5 + hash(j, k, 8)) : 0); }); });
      b.loft(`th${k}`, m.wool, rows, { back: m.lining, cap: [true, false], dk: (i, j) => (j % 4 === 1 || j % 4 === 2 ? -0.09 : 0.04) - (i > 2 ? 0.02 : 0) }); }
    const P = [0, 0.2, 0.45, 0.7, 1].map((u) => lerp3(kn, an, u)), W = [3.0, 3.5, 3.1, 2.3, 2.0], back = mul(fw, -1);
    b.loft(`sh${k}`, m.old, along(P.map((p, i) => ({ p: at3(p, back, i === 1 || i === 2 ? 0.8 : 0), x: W[i], y: W[i] * 0.92 })), fw, 8), { cap: [true, true], dk: (_i, j) => (j % 4 === 2 ? -0.12 : 0.02) });
    // (the strips: each a little askew, one end hanging)
    for (let i = 0; i < 4; i++) { const u = 0.3 + 0.2 * i, p = lerp3(kn, an, u), t = norm(at3(norm(sub(an, kn)), fw, 0.35 * (hash(i, k, 3) - 0.5), sd, 0.3 * (hash(i, k, 4) - 0.5))), w = 3.75 - 0.36 * i; b.loft(`st${k}${i}`, i % 2 ? m.trim : m.wool, along([{ p: at3(p, t, -1.5), x: w, y: w }, { p: at3(p, t, 1.5), x: w * 0.97, y: w * 0.97 }], fw, 8), { dk: (_i, j) => (j % 3 ? 0.02 : -0.12) }); }
    const e = lerp3(kn, an, 0.62); b.quad(`sx${k}`, m.trim, at3(e, sd, S * 2.6), at3(e, sd, S * 3.2, fw, -2), at3(e, sd, S * 4.6, fw, -4, [0, 0, 1], -7), at3(e, sd, S * 4.2, fw, -1.6, [0, 0, 1], -6));
    // (the foot: heel, a high instep with its sinews, five long toes, spread)
    const row = (u: number, w: number, h: number, z = 0): V3[] => [[-1, 0], [-0.9, 0.6], [-0.35, 1], [0.35, 1], [0.9, 0.6], [1, 0]].map(([p, q]) => at3(heel, toes, u, sd, p * w, top, z + q * h + 0.3));
    b.loft(`ft${k}`, m.old, [row(-2.6, 1.6, 3.2), row(-0.5, 2.4, 5.2), row(3, 2.6, 4.9), row(7, 3.3, 3.2), row(9.6, 3.5, 2.0)], { cap: [true, true], dk: (i, j) => (j === 2 ? 0.05 : -0.04) - (i === 0 ? 0.06 : 0) });
    for (let i = 0; i < 5; i++) { const y = (i - 2) * 1.5, L = 4.4 - 0.5 * Math.abs(i - (k ? 3.4 : 0.6)), q = at3(heel, toes, 9.2, sd, y, top, 1.5), way = norm(at3(at3(toes, sd, y * 0.07), [0, 0, -1], up > 0.3 ? -0.5 : 0.08)), j = at3(q, way, L * 0.55, top, 0.6); b.loft(`to${k}${i}`, m.old, along([{ p: q, x: 0.95, y: 0.9 }, { p: j, x: 1.0, y: 0.85 }, { p: at3(j, way, L * 0.6, top, -0.7), x: 0.55, y: 0.5 }], top, 5), { cap: [true, true], dk: (_i, jj) => (jj % 5 === 0 ? 0.05 : -0.04) }); }
  });
}
const UP1 = 31, FORE1 = 38;
/** ACT ONE'S ARM, at his left shoulder, as it is in the game: only its hand is said by where it is on the floor. */
function one(b: Solid7, m: Mats, s: Skeleton, q: Great): V3 {
  const S = s.shoulderL, P = (v: V3): V3 => add(S, v), root = P([-3, 4, -3.5]), fat = q.fat ?? 1, R = 11 * (0.25 + 0.75 * fat);
  const r = reach(root, q.w, UP1, FORE1, q.p), e = r.mid, w = r.end;
  fleshLimb(b, 'great', [P([-5, -4, -6]), root, add(lerp3(root, e, 0.5), [0, 1, 1.5]), e, add(lerp3(e, w, 0.45), [0, 0, 0.5]), w], [R * 0.8, R * 1.1, R, R * 0.84, R * 1.05, R * 0.66], [0, 0, 1], 2, 14, { elbow: 0.6, whose: [3, 1, 2, 0] });
  handNow(b, 'ghand', { w, d: q.d, n: q.n, big: 26 * (fat < 1 ? 0.62 + 0.38 * fat : 1 + 0.3 * (fat - 1)), side: 1, how: q.stands !== undefined ? { stands: q.stands, c: q.c } : q.on ?? q.c, spread: q.spread ?? 1.1 });
  if (q.bone && q.bone.k > 0.05) {
    // (as it flies: tools/flesh_fight_props.ts spear; bowed upward)
    const { way, k, at, rooted = 0 } = q.bone, L = 94 * k, v = norm(way), up = norm(sub([0, 0, 1], mul(v, v[2])), [1, 0, 0]), c = at3(w, norm(q.d), 12), P0 = (u: number, h: number): V3 => at3(c, v, (u - at) * L, up, (h - Math.sin(Math.PI * at) * 0.17) * L);
    // (while it sits in his back it stands bent between there and the fist)
    const N = at3(s.neck, s.chest[0], -4), on = sub(c, N), out = norm(cross(norm(on), s.chest[0]), [0, 1, 0]), S0 = [N, at3(lerp3(N, c, 0.4), out, 7), at3(lerp3(N, c, 0.8), out, 5), at3(c, norm(on), 16)];
    const Q = [P0(0, 0), P0(0.24, 0.14), P0(0.58, 0.17), P0(1, 0.02)].map((p, i) => lerp3(p, S0[i], rooted));
    greatRib(b, 'grib', m.bone, Q, 4.6 * Math.min(1, 0.55 + 0.45 * k), up);
  }
  return w;
}
const UP2 = 42, FORE2 = 77;
/** Where its shoulder sits on him, and how far it reaches from there. */
export const rootTwo = (s: Skeleton): V3 => at3(s.neck, s.chest[0], -13, s.chest[1], -21, s.chest[2], 3), LONG2 = UP2 + FORE2 - 0.8;
/** ACT TWO'S, the right one of the two; where the left one was, a stump bound with a strip. */
function two(b: Solid7, m: Mats, s: Skeleton, q: Great): V3 {
  const [cf, cl, cu] = s.chest, N = add(s.neck, mul([0, -26, -118], q.goes ?? 0)), at = (x: number, y: number, z: number): V3 => at3(N, cf, x, cl, y, cu, z);
  limb(b, 'yoke', 0, [at(-13, -23, 3), at(-17, -11, 7), at(-17, 0, 7), at(-15, 11, 5), at(-12, 19, 1)], [10, 11, 9.5, 9, 7.5], [0, 0, 1], 4, 12);
  fleshLimb(b, 'stump', [at(-13, 15, 3), at(-12, 24, 2), at(-10, 30, -3)], [9.4, 8.6, 5.2], [0, 0, 1], 9, 7, { cuts: [], whose: [1], shut: true, veins: false });
  const S = -1, root = at(-13, S * 21, 3), k = reach(root, q.w, UP2, FORE2, q.p), e = k.mid, w = k.end, mid = (a: V3, c: V3, u: number, up: number): V3 => add(lerp3(a, c, u), [0, 0, up]);
  const ref: V3 = Math.abs(norm(sub(e, root))[2]) > 0.9 ? [1, 0, 0.2] : [0.2, 0, 1], L = fleshLimb(b, 'two', [root, mid(root, e, 0.5, 3), e, mid(e, w, 0.42, 1), w], [10, 15, 9.5, 14.5, 7.4], ref, 4, 18, { elbow: 0.5, whose: [3, 1, 2, 0], ribs: RIBBED });
  boneOf(b, 'ulna', m.bone, at3(e, norm(sub(e, lerp3(root, w, 0.5))), 9), at3(L[13], norm(sub(e, lerp3(root, w, 0.5))), 13), 2.6, 1.7);
  skullSolid(b, 'sk', { bone: m.old, black: m.black, fire: m.fire }, at(-7, S * 25, 12), cf, cl, cu, 0.5, 0.02, 0.95);
  handNow(b, 'twoh', { w, d: q.d, n: q.n, big: 27, side: S, how: q.stands !== undefined ? { stands: q.stands, c: q.c } : q.on ?? q.c, thumb: 0.1, spread: q.spread ?? 1.2, skins: [1, 0, 3] });
  return w;
}
/** Any picture of him in his own fire's light, his face to be seen in the hood: what the staff's skull throws on him goes with its heat. */
export const inHisLight = (fr: FaFrame, o: FaMore, f: { r?: number; k?: number } = {}): FaMore => ({ ...o, embers: true, add: (b, m, s) => { asFlesh(b); o.add?.(b, m, s); const t = staffOfAnew(s, fr.x), h = fr.x.heat * (1 - (fr.out ?? 0)); if (h > 0.05) litByFire(b, [{ at: at3(t.skull, t.way, 7), r: f.r ?? 50 + 15 * h, k: f.k ?? 1.02 + 0.08 * h, skip: HOLDS }], fireOnFlesh(b)); } });
/** `side`: the side he is painted from: a hand in the air turns with it. */
/** (`now`: a moment out of a move: its cloth as it hangs then, how the skull goes, the clock: art/fleshmancer_onearm_moves.ts) */
export function moment(q0: Moment, side?: string, now?: { hang: FaFrame['hang']; skullV: V3; t: number; pit?: FaFrame['pit'] }): { fr: FaFrame; o: FaMore; wrist: () => V3 } {
  const q = q0.arm.air && side && EYES[side] ? { ...q0, arm: { ...q0.arm, ...turned(q0.arm, EYES[side]) } } : q0;
  const st = q.staff, P: Pose = { ...REST, palm: 0, yaw: 0, ...q.pose, ...(st ? (st.left ? { rw: 1, rl: 1, lp: 1, lg: st.high } : { rw: 1, rg: st.high }) : {}) };
  const mv: FaMove = { long: 1, fps: 1, n: 1, pose: () => P, ...(st ? { plant: { foot: st.foot, way: norm(st.way) } } : {}) };
  let fr = frameOf(mv, 0);
  if (st?.up) { const h = st.left ? fr.s.handL : fr.s.handR, on = at3(st.foot, norm(st.way), st.high); fr = frameOf({ ...mv, plant: { foot: add(st.foot, sub(h, on)), way: norm(st.way) } }, 0); }
  const s = fr.s, nod = (q.pose as { nod?: number }).nod;
  if (nod) fr.x = { ...fr.x, nod };
  if (!st) { const [cf, cl, cu] = s.chest, way = norm(at3(mul(cu, 0.86), cl, -0.5, cf, -0.1)), mid = at3(s.neck, cf, -10, cu, -4, cl, 2); fr.x = { ...fr.x, onStaff: null, staff: { foot: at3(mid, way, -43), way } }; } else if (!st.left) fr.x = { ...fr.x, gripR: true };
  // THE CLOTH, hung for this one moment: from his hips down, its hem gone where the air and the last step have taken it
  const n = fr.hang.c.length, L = 5.2 * (1 - (q.short ?? 0.12)), bl = q.blown ?? [0, 0, 0], dn = norm(add(mul(s.hips[2], -0.45), [0, 0, -0.55])); let c = s.pelvis;
  fr.hang = { ...fr.hang, c: fr.hang.c.map((_, i) => { const k = (i + 1) / n; c = add(c, mul(norm(add(dn, mul(bl, k ** 1.2))), L)); return [c[0], c[1], Math.max(c[2], 5)] as V3; }), flare: fr.hang.flare.map((w, i) => w * (1 + (q.wide ?? 0.12) * ((i + 1) / n))), turn: fr.hang.turn.map(() => (P.yaw ?? 0) * 0.8) };
  if (now) fr = { ...fr, ...now };
  let wr: V3 = [0, 0, 0];
  return { fr, o: inHisLight(fr, { k: BIG, again: true, noLeft: !q.second, gone: [], ribs: q.ribs, add: (b, m, sk) => { legs(b, m as Mats, sk, q.feet, q.blown ?? [0, 0, 0]); wr = (q.second ? two : one)(b, m as Mats, sk, q.arm); } }), wrist: () => wr };
}
// --- HOW A GREAT HAND LIES ------------------------------------------------------------------------------------------------------------------------------
/** Stood on its spread fingers, its wrist over (x, y): the picked way, for act one as for act two (a child names it at once; the fist, `hand_fist` below, he does not). `lean`: where
 * its way goes from straight ahead; `up`: how high the wrist. */
const OPEN = (x: number, y: number, up = 17, lean: V3 = [0, 0, 0]): Pick<Great, 'w' | 'd' | 'n' | 'c' | 'on'> => ({ w: [x, y, up], d: norm(add([0.95, 0.16, -0.24], lean)), n: [0.25, 0, 1], c: 0, on: 'open' });
export const MOMENTS: Readonly<Record<string, Moment>> = {
  // --- ACT ONE: HE STANDS. The hand on the floor beside him, that shoulder pulled down; he hangs away from it to the other side, on two wide feet; the staff his third leg.
  stand: { pose: { py: -10, pz: -5, roll: -11, side: 16, twist: 6, bend: 11, pitch: 3, faceTurn: 10, faceUp: 4, heat: 1.05 }, arm: { ...OPEN(20, 34, 17, [0, 0.08, 0]), p: [-0.7, 1, 0.5] }, feet: [{ at: [-2, 5, 0], to: 28 }, { at: [2, -25, 0], to: -30 }], staff: { foot: [16, -37, 0], way: [-0.1, 0.15, 1], high: 42 } },
  // --- HE WALKS. 1 the great hand goes down ahead of him, all of him leaning on it
  walk1: { pose: { px: 0, py: -3, pz: -6, pitch: 25, bend: 20, roll: 4, side: 8, twist: -28, faceUp: 16, heat: 1.1 }, arm: { ...OPEN(42, 36), p: [-0.3, 1, 0.6] }, feet: [{ at: [-24, 8, 5], heel: 50 }, { at: [2, -14, 0] }], staff: { foot: [-14, -30, 3], way: [0.42, 0.1, 1], high: 44, up: true }, blown: [-0.35, 0, 0] },
  // 2 he swings himself past it: both feet off the floor, all his weight on the arm
  walk2: { pose: { px: 36, py: 0, pz: 11, pitch: -8, bend: 8, roll: 12, side: 6, twist: 4, faceUp: 4, heat: 1.2 }, arm: { ...OPEN(42, 36), p: [-0.6, 1, 0.5] }, feet: [{ at: [52, 1, 17], heel: -16, knee: [1, 0.2, 0.6] }, { at: [45, -15, 13], heel: -10, knee: [1, -0.2, 0.6] }], staff: { foot: [20, -38, 14], way: [0.5, 0.12, 1], high: 42, up: true }, blown: [-0.8, 0, 0.1] },
  // 3 down on both feet, wide, the knees taking it; the arm is behind him now, its heel lifted off the floor
  walk3: { pose: { px: 72, py: -5, pz: -12, pitch: 16, bend: 20, roll: -4, side: 10, twist: 30, faceUp: 16, faceTurn: -14, heat: 1.2 }, arm: { ...OPEN(44, 38, 21, [-0.1, 0.12, -0.25]), p: [-0.5, 0.9, 0.9] }, feet: [{ at: [74, 9, 0], to: 24 }, { at: [82, -21, 0], to: -26 }], staff: { foot: [99, -32, 0], way: [-0.2, 0.12, 1], high: 40 }, blown: [-0.25, 0, 0], short: 0.2 },
  // 4 hip and shoulder wrenched round: the arm comes off the floor, dragged after him, he is nearly pulled over by it
  walk4: { pose: { px: 76, py: -15, pz: -9, pitch: 12, bend: 12, roll: -27, side: -12, twist: -18, faceUp: 6, faceTurn: 16, heat: 1.4, jaw: 0.5 }, arm: { w: [62, 54, 40], d: [0.3, 0.75, -0.6], n: [0.85, 0, 0.5], c: 0.05, p: [-0.6, 0.2, 1], spread: 1.4, air: 'back' }, feet: [{ at: [64, 3, 5], heel: 42, to: 20 }, { at: [83, -27, 0], to: -20 }], staff: { foot: [99, -46, 0], way: [-0.12, 0.3, 1], high: 38 }, blown: [-0.2, 0.3, 0], short: 0.15 },
  // 5 it swings forward round him, and he hangs back from it on the staff and one foot
  walk5: { pose: { px: 74, py: -11, pz: -4, pitch: -13, bend: -8, roll: -11, side: -6, twist: -34, faceUp: 2, faceTurn: 8, heat: 1.3 }, arm: { w: [108, 47, 40], d: [0.9, 0.2, -0.3], n: [0.1, 0.35, 0.95], c: 0.08, p: [0, 1, -0.2], spread: 1.4, air: 'back' }, feet: [{ at: [94, 6, 9], heel: -22, to: 8, knee: [1, 0, 0.8] }, { at: [72, -21, 0], to: -20 }], staff: { foot: [62, -46, 0], way: [0.16, 0.32, 1], high: 40 }, blown: [0.3, 0.1, 0] },
  // --- TWO BLOWS OUT OF ONE WIND-UP: right down, the hand on the floor as far behind him as it goes, his face to you: he is about to throw himself round
  wind: { pose: { px: -6, py: -8, pz: -14, yaw: 10, pitch: 16, bend: 22, roll: -14, side: 4, twist: 10, faceTurn: -66, faceUp: 8, heat: 1.4, eyes: 2 }, arm: { ...OPEN(-44, 20, 17), d: norm([-0.72, -0.64, -0.24]), n: [-0.2, -0.2, 1], p: [0, 0.8, 0.9], spread: 1.25 }, feet: [{ at: [-22, 6, 0], to: 70 }, { at: [16, -18, 0], to: 4 }], staff: { foot: [19, -34, 0], way: [0.2, 0.03, 1], high: 35 }, short: 0.2 },
  // --- THE SWING, the everyday one. 2 level, low, the hand a foot over the stones: he lies back against it with all he has, his heels dug in
  swing2: { pose: { px: -10, py: -8, pz: -12, yaw: 2, pitch: -16, bend: -10, roll: -14, side: -8, twist: -14, faceTurn: -52, faceUp: 6, heat: 1.8, jaw: 0.8, eyes: 2, rhx: -12, rhy: -18, rhz: 2 }, arm: { w: [60, 2, 24], d: [0.97, 0.2, -0.1], n: [0.1, -0.7, 0.7], c: 0, p: [0, 0.5, 1], spread: 1.4, air: 'back' }, feet: [{ at: [20, 8, 0], heel: -20, to: 12 }, { at: [-20, -22, 0], to: -34 }], staff: { foot: [-6, -34, 14], way: [-0.85, -0.12, 0.42], high: 36, up: true }, blown: [0.1, 0.6, 0.05], wide: 0.25 },
  // 3 past you and on round: it has him now. He is dragged after it, one leg flung out in a long stride
  swing3: { pose: { px: 24, py: -14, pz: -6, yaw: -42, pitch: 26, bend: 6, roll: 4, side: 2, twist: -8, faceTurn: -66, faceUp: 14, heat: 1.7, jaw: 1, eyes: 2, rhx: -14, rhy: -14, rhz: 8 }, arm: { w: [92, -54, 24], d: [0.94, -0.3, -0.1], n: [-0.1, -0.7, 0.7], c: 0, p: [0.2, 0.6, 1], spread: 1.4, air: 'back' }, feet: [{ at: [-4, 12, 7], heel: 74, to: -38, knee: [0.6, -0.4, -0.8] }, { at: [34, -34, 0], to: -44 }], staff: { foot: [26, -50, 8], way: [-0.8, -0.1, 0.55], high: 38, up: true }, blown: [-0.7, 0.55, 0.1], wide: 0.2 },
  // 4 the staff and one bent knee have caught him; he hangs there, panting, the great hand lying where it ran out
  swing4: { pose: { px: 40, py: -34, pz: -13, yaw: -66, pitch: 2, bend: 16, roll: 12, side: 10, twist: 4, faceTurn: -84, faceUp: 4, heat: 0.8, jaw: 0.4 }, arm: { w: [100, -74, 15], d: [0.85, -0.5, -0.2], n: [0, 0, 1], c: 0, on: 'open', p: [0.2, 0.5, 0.7], spread: 1.1 }, feet: [{ at: [35, -14, 5], heel: 72, to: -62, knee: [0.3, -0.4, -1] }, { at: [46, -56, 0], to: -72 }], staff: { foot: [12, -58, 0], way: [0.16, 0.26, 1], high: 48 }, blown: [0, 0.1, 0], short: 0.05 },
  // --- THE THROW, the big one. 2 round: it leaves the floor and climbs behind him; he is bent back under it like a bow, up on his toes
  throw2: { pose: { px: 0, py: -4, pz: 2, yaw: -10, pitch: -20, bend: -26, roll: -8, side: -8, twist: 0, faceTurn: -80, faceUp: 10, heat: 1.8, jaw: 0.8, eyes: 2 }, arm: { w: [-46, 22, 88], d: [-0.7, 0, 0.75], n: [-0.62, 0.72, -0.4], c: 0.06, p: [-0.4, 1, -0.3], spread: 1.35, air: 'palm' }, feet: [{ at: [-14, 8, 7], heel: 55 }, { at: [12, -12, 4], heel: 30, to: -4 }], staff: { foot: [34, -36, 6], way: [0.4, -0.1, 1], high: 38, up: true }, blown: [0.25, 0, 0] },
  // 3 over the top: it takes him off his feet
  throw3: { pose: { px: 14, py: 0, pz: 30, yaw: -6, pitch: 34, bend: 8, roll: 0, side: -4, twist: -50, faceTurn: -80, faceUp: 14, heat: 2, jaw: 1, eyes: 2 }, arm: { w: [70, 10, 112], d: [0.92, 0, 0.12], n: [-0.1, -0.62, 0.75], c: 0, p: [-0.3, 1, 0.3], spread: 1.4, air: 'back' }, feet: [{ at: [-26, 9, 38], heel: 74, knee: [0.6, 0.3, -1] }, { at: [-14, -9, 26], heel: 66, knee: [0.8, -0.2, -0.6] }], staff: { foot: [2, -44, 30], way: [-0.62, -0.14, 0.72], high: 40, up: true }, blown: [-0.9, 0, 0.35], short: 0.05 },
  // 4 flat, and it has flung him after it: he lies stretched out behind his own hand
  throw4: { pose: { px: 34, py: 0, pz: -22, yaw: -4, pitch: 66, bend: 10, roll: 0, side: 0, twist: -14, faceUp: 34, heat: 1.6, jaw: 0.8, eyes: 2 }, arm: { ...OPEN(110, 12, 12), d: [0.86, -0.46, -0.14], n: [0.05, 0, 1], p: [0, 0.8, 1], spread: 1.3 }, feet: [{ at: [-9, 12, 9], heel: 76, to: 14, knee: [0.4, 0.3, -1] }, { at: [-2, -11, 8], heel: 74, to: -14, knee: [0.4, -0.3, -1] }], staff: { foot: [8, -30, 4], way: [0.86, -0.42, 0.1], high: 42 }, blown: [-0.9, 0, 0], short: 0.05 },
  // --- ACT TWO, ONE HAND LEFT: IT IS HIS CRUTCH. 1 he crouches on it, the elbow bent, his feet and the staff just holding the side where nothing is
  crutch1: { second: true, pose: { px: 0, py: 4, pz: -2, pitch: 20, bend: 16, roll: 10, side: 4, twist: 8, faceUp: 8, heat: 1.5, jaw: 0.5, eyes: 2 }, arm: { w: [44, -24, 17], d: [0.9, -0.2, -0.24], n: [0.2, 0, 1], c: 0.1, on: 'open', p: [-0.8, -0.8, 0.9] }, feet: [{ at: [-10, 14, 2], heel: 26 }, { at: [2, -6, 1], heel: 20 }], staff: { foot: [4, 26, 0], way: [-0.2, 0.05, 1], high: 38, left: true } },
  // 2 it straightens, and up he goes, his feet leaving the floor
  crutch2: { second: true, pose: { px: 24, py: -2, pz: 32, pitch: 24, bend: 4, roll: -4, side: 2, twist: 0, faceUp: 6, heat: 1.8, jaw: 0.7, eyes: 2 }, arm: { w: [48, -22, 18], d: [0.9, -0.2, -0.26], n: [0.2, 0, 1], c: 0.1, on: 'open', p: [-0.7, -0.7, 0.6] }, feet: [{ at: [-10, 8, 34], heel: 70, knee: [0.9, 0.2, -0.4] }, { at: [2, -6, 28], heel: 60, knee: [1, 0, -0.2] }], staff: { foot: [4, 34, 20], way: [0, 0.71, 0.71], high: 20, left: true, up: true }, blown: [-0.5, 0, 0.1] },
  // 3 he swings through past it, legs first
  crutch3: { second: true, pose: { px: 78, py: 0, pz: 20, pitch: -16, bend: 8, roll: -8, side: 4, twist: -10, faceUp: 2, heat: 1.8, jaw: 0.6, eyes: 2 }, arm: { w: [50, -26, 18], d: [0.9, -0.3, -0.28], n: [0.1, 0, 1], c: 0.1, on: 'open', p: [-0.4, -1, 0.7] }, feet: [{ at: [108, 9, 18], heel: -26, knee: [0.7, 0.2, 1] }, { at: [104, -8, 14], heel: -22, knee: [0.7, -0.1, 1] }], staff: { foot: [90, 36, 16], way: [0.05, 0.5, 0.86], high: 34, left: true, up: true }, blown: [-0.6, 0, 0.15] },
  // 4 down on his feet and the staff, wobbling, the great arm still behind him
  crutch4: { second: true, pose: { px: 104, py: 8, pz: -10, pitch: 18, bend: 18, roll: 16, side: 8, twist: -18, faceUp: 10, faceTurn: -8, heat: 1.4, jaw: 0.4, eyes: 2 }, arm: { w: [62, -52, 21], d: [0.62, -0.62, -0.42], n: [0.2, -0.2, 1], c: 0.2, on: 'open', p: [-0.2, -0.6, 1] }, feet: [{ at: [104, 22, 0], to: 28 }, { at: [112, -8, 0], to: -14 }], staff: { foot: [122, 40, 0], way: [-0.2, -0.22, 1], high: 40, left: true }, blown: [0.3, 0, 0], short: 0.18 },
  // --- ITS BLOW IS A LEAP OFF IT. 1 right down on it, the elbow high behind him, his face to you
  leap1: { second: true, pose: { px: 14, py: 2, pz: -15, yaw: -40, pitch: 24, bend: 24, roll: 6, side: 2, twist: -20, faceTurn: -78, faceUp: 6, heat: 1.8, jaw: 0.5, eyes: 2 }, arm: { w: [6, -52, 17], d: [0.7, -0.6, -0.24], n: [0.1, -0.2, 1], c: 0.1, on: 'open', p: [-1, 0, 0.9] }, feet: [{ at: [-6, 20, 3], heel: 36, to: -10 }, { at: [10, -2, 2], heel: 26, to: -40 }], staff: { foot: [34, 26, 0], way: [0.06, -0.12, 1], high: 32, left: true }, short: 0.25 },
  // 2 it throws him up: the arm straight under him, the hand still pushing
  leap2: { second: true, pose: { px: 26, py: -8, pz: 72, yaw: -14, pitch: 8, bend: -12, roll: -2, side: 0, twist: -30, faceTurn: -80, faceUp: -4, heat: 2, jaw: 1, eyes: 2 }, arm: { w: [6, -30, 22], d: [0.5, -0.5, -0.7], n: [0.4, -0.6, 0.7], c: 0, on: 'open', spread: 1.3, p: [-1, -0.4, 0.1] }, feet: [{ at: [-4, 6, 72], heel: 78, knee: [1, 0.2, -0.3] }, { at: [2, -12, 64], heel: 76, knee: [1, -0.1, -0.1] }], staff: { foot: [30, 32, 62], way: [0.22, 0.84, 0.5], high: 20, left: true, up: true }, blown: [-0.15, 0, -0.5], short: 0 },
  // 3 over, and coming down: the whole man in one line in the air behind the open hand
  leap3: { second: true, pose: { px: 46, py: 0, pz: 96, yaw: -16, pitch: 72, bend: 6, roll: 0, side: 0, twist: -60, faceTurn: -84, faceUp: 14, heat: 2.2, jaw: 1, eyes: 2 }, arm: { w: [180, -14, 128], d: [0.95, -0.05, -0.12], n: [0.1, -0.6, 0.78], c: 0, p: [-0.3, -0.6, 1], spread: 1.4, air: 'back' }, feet: [{ at: [-4, 12, 122], heel: 100, knee: [0.4, 0.3, -1] }, { at: [2, -8, 108], heel: 92, knee: [0.6, -0.2, -1] }], staff: { foot: [30, 38, 74], way: [-0.24, 0.91, 0.34], high: 12, left: true, up: true }, blown: [-0.7, 0, 0.75], short: 0 },
  // 4 flat down, and he after it: on his side under his own shoulder, his face to us
  leap4: { second: true, pose: { px: 74, py: 0, pz: -18, yaw: -30, pitch: 62, bend: 12, roll: 0, side: 0, twist: -50, faceTurn: -80, faceUp: 22, heat: 2.2, jaw: 1, eyes: 2 }, arm: { w: [180, -16, 15], d: [0.72, -0.66, -0.18], n: [0.1, -0.1, 1], c: 0, on: 'open', spread: 1.35, p: [-0.1, -0.5, 1] }, feet: [{ at: [30, 12, 12], heel: 78, to: 14, knee: [0.4, 0.3, -1] }, { at: [38, -10, 9], heel: 74, to: -14, knee: [0.4, -0.3, -1] }], staff: { foot: [76, 26, 4], way: [-0.26, 0.97, 0.05], high: 20, left: true }, blown: [-0.9, 0, 0.1], short: 0.05 },
};
/** The great hand both ways, in the same stand: which one does a child name? (the open one) */
export const HANDS: Readonly<Record<string, Moment>> = { hand_open: MOMENTS.stand, hand_fist: { ...MOMENTS.stand, arm: { w: [16, 33, 29], d: [0.35, 0.05, -0.9], n: [0.9, 0.1, 0.35], c: 0, p: [-0.7, 1, 0.4], on: 'fist' } } };
/** The same moment, its arm `deg` degrees earlier in its round (for the after-images of a still). */
const before = (q: Moment, deg: number, x = 0, y = 0): Moment => { const a = (deg * Math.PI) / 180, r = (v: V3, o: V3): V3 => { const X = v[0] - o[0], Y = v[1] - o[1]; return [o[0] + X * Math.cos(a) - Y * Math.sin(a), o[1] + X * Math.sin(a) + Y * Math.cos(a), v[2]]; }; return { ...q, arm: { ...q.arm, w: r(q.arm.w, [x, y, 0]), d: r(q.arm.d, [0, 0, 0]), n: r(q.arm.n, [0, 0, 0]) } }; };
export const EARLIER: Readonly<Record<string, Moment>> = { swing2a: before(MOMENTS.swing2, 15, -15, 6), swing2b: before(MOMENTS.swing2, 32, -15, 6), swing3a: before(MOMENTS.swing3, 13, 38, -10), swing3b: before(MOMENTS.swing3, 28, 38, -10) };
