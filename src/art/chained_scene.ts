// THE CHAINED ONE'S ENTRANCE: HE PULLS THE PILLARS DOWN (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports
// this file: his entrance's pictures are painted from it alone, and his fight's Mob (art/chained_look.ts) is as it was.
//
// THE SCENE, in his hall, facing the gate you come in by: HUNG between two pillars by the chains of his wrists (`hung`); THE HAUL, his
// feet dragged under him and planted, his whole body leaned out against the chains (`haul`); THE FALL, loose, both pillars bursting on the
// floor one on each side of him, nothing of them near the hero (`fall`); FREE, at his full height among what is left (`free`).
// The pillars are pictures of their own (art/chained_pillars.ts).
//
// HIS CHAINS ARE HIS FIGHT'S: as long, from the same cuffs; each runs up through a ring and hangs its end back down from it (the right
// one's end his hook), so that when the ring lets go of it he has the very chain he fights with. The ball lies behind him as it does in his fight.
//
// STEP 1: FOUR POSES, each a move of one key. No motion is drawn yet.

import { CO_KIT, footOn, leaning } from './bosses3';
import type { CoRope, Plant } from './bosses3';
import { LOOK_K, chainedLookMob, collarOf, cuffOf } from './chained_look';
import { SCENE_TURN, awayOf, ringOf } from './chained_pillars';
import type { Lean, SceneView } from './chained_pillars';
import type { Bit, Mob, MobMove, Moment, Ropes } from './new_mobs3';
import { FLAME } from './mkit';
import { add, elbowFor, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from './skeleton';

type P = Partial<Bones>;
const BASE = chainedLookMob(0);
const B: Build = BASE.build;
const REST: Bones = BASE.stand.rest as Bones;
const K = LOOK_K;

/** How his chains are: each wrist's as long as in his fight; the part of it between his cuff and the ring; the ball where it lies. */
export const WRIST_LONG = CO_KIT.spec.L.long * K;
/** (NOT straight behind him, where it lies in his fight: from here it would hang between his legs. Off to his right and back, plain on the
 * floor; the last of his rising drags it round to where his fight has it.) */
const BALL_BY: Readonly<Record<string, V3>> = { hung: [-66, -26, CO_KIT.ballR * K], haul: [-42, -30, CO_KIT.ballR * K], fall: [-50, -40, CO_KIT.ballR * K], free: [-31, -45, CO_KIT.ballR * K] };

/** How the pillars stand in each pose. */
export const STANDING: Lean = { fwd: 0, inw: 0, crack: 0 };
export const HAULED: Lean = { fwd: 16, inw: 5, crack: 1 };

/** Points along a line of `pts`, evenly, about 3 apart. */
function drawn(pts: readonly V3[]): V3[] {
  const out: V3[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const n = Math.max(1, Math.round(len(sub(pts[i], pts[i - 1])) / 3));
    for (let j = 1; j <= n; j++) out.push(lerp3(pts[i - 1], pts[i], j / n));
  }
  return out;
}
/** A chain from `a` to `b` through the points between, smooth (a curve through them). */
function curve(pts: readonly V3[]): V3[] {
  const out: V3[] = [];
  const at = (i: number): V3 => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const n = Math.max(2, Math.round(len(sub(p2, p1)) / 3));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push([0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t)) as unknown as V3);
    }
  }
  out.push(pts[pts.length - 1]);
  return out.map((p) => [p[0], p[1], Math.max(p[2], 1.3)]);
}
/** A chain cut to `long` along its line. */
function cut(pts: readonly V3[], long: number): V3[] {
  const out: V3[] = [pts[0]];
  let l = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = len(sub(pts[i], pts[i - 1]));
    if (l + d >= long) {
      out.push(lerp3(pts[i - 1], pts[i], (long - l) / d));
      return out;
    }
    l += d;
    out.push(pts[i]);
  }
  return out;
}
/** His wrist's chain held by a pillar: straight from his cuff to the ring, through it, and what is left of it hanging down from it. */
function held(s: Skeleton, side: 'L' | 'R', l: Lean): V3[] {
  const ring = ringOf(side, l);
  const down: V3 = add(ring, [1.5, side === 'L' ? -1.5 : 1.5, -60]);
  return cut(drawn([cuffOf(s, side), ring, add(ring, [2.5, side === 'L' ? -2 : 2, -4]), down]), WRIST_LONG);
}
/** The ball's chain: from the ring at the back of his collar, down behind him, along the floor to the ball where it lies. */
function toBall(s: Skeleton, BALL: V3): V3[] {
  const g = Math.sign(BALL[1]);
  const from = collarOf(s);
  const back = mul(s.chest[0], -1);
  const p1 = add(add(s.ribs, mul(back, B.ribDeep + 7)), [0, 5 * g, 0]);
  const p2 = add(s.pelvis, [-(B.pelvisDeep + 13), 10 * g, -8]);
  const floor: V3 = [Math.min(p2[0] - 5, BALL[0] + 22), BALL[1] - 12 * g, 1.4];
  return curve([from, p1, p2, floor, lerp3(floor, BALL, 0.6), BALL]).map((p, i, a) => (i === a.length - 1 ? BALL : p));
}

interface Pose {
  body: P;
  feet: Record<'L' | 'R', Plant & { lift?: number }>;
  hands: Record<'L' | 'R', V3>;
  /** The ways his elbows point. */
  elbows: Record<'L' | 'R', V3>;
}
/** A pose's bones: his hands put on the floor's axes, his elbows found. */
function bonesOf(p: Pose): P {
  const q: P = {
    ...p.body,
    ...footOn(B, 'L', p.feet.L, p.feet.L.lift ?? 0), ...footOn(B, 'R', p.feet.R, p.feet.R.lift ?? 0),
    lhIn: 2, lhx: p.hands.L[0], lhy: p.hands.L[1], lhz: p.hands.L[2],
    rhIn: 2, rhx: p.hands.R[0], rhy: p.hands.R[1], rhz: p.hands.R[2],
  };
  const whole = { ...REST, ...q } as Posed;
  return { ...q, le: elbowFor(B, whole, true, norm(p.elbows.L)), re: elbowFor(B, whole, false, norm(p.elbows.R)) };
}
/** Each hand on the straight line from its shoulder to its ring, `short` of his arm's whole length: so a chain that pulls and the arm it pulls are one line. */
function strung(body: P, feet: Pose['feet'], l: Lean, short: number): Pose['hands'] {
  const s = solve(B, { ...REST, ...body, ...footOn(B, 'L', feet.L), ...footOn(B, 'R', feet.R) } as Posed);
  const hand = (side: 'L' | 'R'): V3 => {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    return add(sh, mul(norm(sub(ringOf(side, l), sh)), B.upperArm + B.foreArm - short));
  };
  return { L: hand('L'), R: hand('R') };
}

/** 0. HUNG: all his weight in the chains; his shoulders dragged up round his sunken head, his chest sagged forward, his knees bent, his feet trailing on their toes. */
const HUNG_BODY: P = { px: 0, py: 0, pz: -20, yaw: 0, pitch: 9, roll: 3, twist: 0, bend: 15, side: -3, hunch: 12, shrug: 0.9, faceTurn: 6, faceUp: -30, faceTilt: 12, lk: 12, rk: -14, lkUp: 0, rkUp: 0, out: 1 };
const HUNG_FEET: Pose['feet'] = { L: { at: [-14, 10], turn: 10, pitch: 56 }, R: { at: [-32, -11], turn: -10, pitch: 66 } };
export const HUNG: Pose = { body: HUNG_BODY, feet: HUNG_FEET, hands: strung(HUNG_BODY, HUNG_FEET, STANDING, 1.5), elbows: { L: [0, 0.5, -1], R: [0, -0.5, -1] } };

/** 2. THE HAUL at its height: his feet planted wide, his whole body leaned out over the front one, his chest out, his head low, his arms drawn out and back behind him. */
const HAUL_BODY: P = { px: 40, py: 0, pz: -21, yaw: 0, pitch: 34, roll: 0, twist: 0, bend: 8, side: 0, hunch: 0, shrug: 0.3, faceTurn: 0, faceUp: 0, faceTilt: 0, lk: 24, rk: -26, lkUp: 0, rkUp: 0, out: 0, pt: 0.9 };
const HAUL_FEET: Pose['feet'] = { L: { at: [88, 20], turn: 14 }, R: { at: [-6, -25], turn: -26, pitch: 16 } };
export const HAUL: Pose = { body: HAUL_BODY, feet: HAUL_FEET, hands: strung(HAUL_BODY, HAUL_FEET, HAULED, 1.5), elbows: { L: [-0.2, 0.2, -1], R: [-0.2, -0.2, -1] } };

/** 3. THE FALL: loose. Both pillars go down round him and he stands braced in the middle of it, chest out, head back, his arms flung up and
 * wide with the chains whipping from them, broad to the eye (he comes round to the way his fight faces as he rises after it). It is him getting loose, not a blow: nothing of it touches the hero. */
export const FALL: Pose = {
  body: { px: 20, py: 0, pz: -14, yaw: 0, pitch: 8, roll: 0, twist: 0, bend: -6, side: 0, hunch: 0, shrug: 0.2, faceTurn: 0, faceUp: 22, faceTilt: 0, lk: 34, rk: -36, lkUp: 0, rkUp: 0, out: 0, pt: 1 },
  feet: { L: { at: [54, 30], turn: 24 }, R: { at: [0, -34], turn: -34 } },
  hands: { L: [30, 88, 136], R: [30, -86, 156] },
  elbows: { L: [-0.6, 0.2, -0.6], R: [-0.6, -0.2, -0.6] },
};

/** 4. FREE: risen to his full height, his chest out, his arms held off his sides, his chains swinging from his wrists. */
export const FREE: Pose = {
  body: { px: 6, py: 0, pz: -3, yaw: -4, pitch: 0, roll: 0, twist: 6, bend: -4, side: 0, hunch: 0, shrug: 0, faceTurn: 0, faceUp: 6, faceTilt: 0, lk: 24, rk: -26, lkUp: 0, rkUp: 0, out: 0, pt: 0.8 },
  feet: { L: { at: [24, 22], turn: 18 }, R: { at: [6, -26], turn: -26 } },
  hands: { L: [22, 50, 62], R: [18, -52, 60] },
  elbows: { L: [-0.9, 0.4, 0], R: [-0.9, -0.4, 0] },
};

/** A POSE TURNED ROUND on his spot by the way the pillars fall (chained_pillars.ts): from there on he faces as his fight has him. */
function round(p: Pose, view: SceneView): Pose {
  const deg = awayOf(view) * SCENE_TURN;
  const c = Math.cos((deg * Math.PI) / 180);
  const n = Math.sin((deg * Math.PI) / 180);
  const v = (q: V3): V3 => [q[0] * c - q[1] * n, q[0] * n + q[1] * c, q[2]];
  const b = p.body;
  const at = v([b.px as number, b.py as number, 0]);
  const yaw = (b.yaw as number) + deg;
  const foot = (f: Plant): Plant => ({ ...f, at: [v([f.at[0], f.at[1], 0])[0], v([f.at[0], f.at[1], 0])[1]], turn: f.turn + deg });
  return {
    body: { ...b, px: at[0], py: at[1], yaw, ...leaning(yaw, b.pitch as number, b.bend as number, b.twist as number), faceTurn: (b.faceTurn as number) + deg, lk: (b.lk as number) + deg, rk: (b.rk as number) + deg },
    feet: { L: foot(p.feet.L), R: foot(p.feet.R) },
    hands: { L: v(p.hands.L), R: v(p.hands.R) },
    elbows: { L: v(p.elbows.L), R: v(p.elbows.R) },
  };
}

/** A pose as a move of one key. */
function still(view: SceneView, name: string, p: Pose, wrists: (s: Skeleton, side: 'L' | 'R') => V3[], glint: number): MobMove {
  const pose = bonesOf(p);
  const s = solve(B, { ...REST, ...pose } as Posed);
  const b = BALL_BY[name];
  const ropes: Record<CoRope, V3[]> = { L: wrists(s, 'L'), R: wrists(s, 'R'), ball: toBall(s, [b[0], b[1] * awayOf(view), b[2]]) };
  return { name: `entrance: ${name}`, rest: REST, motion: { keys: [{ at: 0, pose }] }, glint: () => glint, ropes: () => ropes } as MobMove;
}
/** (each said on the way he faces, `way`) */
const flat = (s: Skeleton, q: V3): V3 => {
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  return [f[0] * q[0] - f[1] * q[1], f[1] * q[0] + f[0] * q[1], q[2]];
};
const whipped = (s: Skeleton, side: 'L' | 'R'): V3[] => {
  const c = cuffOf(s, side);
  const g = side === 'L' ? 1 : -1;
  const o = (x: number, y: number, z: number): V3 => add(c, flat(s, [x, y * g, z]));
  return cut(curve([c, o(4, 12, 12), o(10, 26, 16), o(18, 42, 8), o(26, 54, -8), o(34, 62, -26)]), WRIST_LONG);
};
const swinging = (s: Skeleton, side: 'L' | 'R'): V3[] => {
  const c = cuffOf(s, side);
  const g = side === 'L' ? 1 : -1;
  const o = (x: number, y: number, z: number): V3 => add(c, flat(s, [x, y * g, z]));
  return cut(curve([c, o(-2, 3, -22), o(3, 9, -44), o(14, 16, -62), o(26, 20, -78)]), WRIST_LONG);
};

export const scenePoses = (view: SceneView): Readonly<Record<string, MobMove>> => ({
  hung: still(view, 'hung', HUNG, (s, side) => held(s, side, STANDING), 0),
  haul: still(view, 'haul', HAUL, (s, side) => held(s, side, HAULED), 1),
  fall: still(view, 'fall', FALL, whipped, 1),
  free: still(view, 'free', round(FREE, view), swinging, 1),
});

/** THE EMBER in his dark cage as he hangs: one low coal of it and no eyes. */
function emberBits(m: Moment): Bit[] {
  const f = m.s.face;
  const p = add(m.s.head, add(mul(f[0], B.headR[0] * 0.95), mul(f[2], -B.headR[2] * 0.3)));
  return [
    { part: 'head', piece: 'head', shape: { k: 'dot', p, c: FLAME[2], facing: f[0], c2: FLAME[1] } },
    { part: 'head', piece: 'head', shape: { k: 'glow', p, c: FLAME[2], r: 8, a: 0.45 } },
  ];
}

/** HIM, WITH HIS ENTRANCE'S POSES beside his fight's moves, as each hall sees him (chained_pillars.ts SceneView). */
export const chainedEntrance = (view: SceneView): Mob => ({
  ...BASE,
  more: { ...BASE.more, ...scenePoses(view) },
  bits: (st, m) => (m.move === 'entrance: hung' ? [...BASE.bits(st, m), ...emberBits(m)] : BASE.bits(st, m)),
});
