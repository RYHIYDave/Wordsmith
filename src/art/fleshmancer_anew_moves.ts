// HOW THE FLESHMANCER PAINTED ANEW MOVES (art/fleshmancer_anew.ts paints him): his twelve lists, each as long and each blow on the very frame as
// today's (art/fleshmancer_action.ts, godot/scripts/fleshmancer.gd ACTS), the whole body thrown into it. Poses at moments (`Beat`), each reached by
// its own ease: what is held is held, trembling; a blow is two frames; the follow-through is long.
// HIS CLOTH (`hangsOf`): his robe is a chain hung from his hips, stepped 120 times a second through the move, in the world he glides through: it
// trails, comes on under him when he halts, stands out when he drops and wraps him when he is thrown round.
import { FA_BODY, GRIP, STAFF, clamp, mixn, staffOfAnew } from './fleshmancer_anew';
import type { DeadArm, Extra, FaFrame, Hang } from './fleshmancer_anew';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { add, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
const f = (n: number): number => n / 30;
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const ramp = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));

/** What a beat can say: the bones, and what the bones do not know. `phi`: the staff's swing fore and aft (90 upright, 0 back, 180 forward), `lean`: to
 * his left; `spin`: all of him turned on the floor; `lon`: his left hand on the staff (0 to 1), `lat`: how far under the right; `rw`: his staff
 * planted in the floor (`PLANT`), `rg`, `lg`: how high on it his hands are, `rl`: his right hand off it. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number;
  faceTurn: number; faceUp: number; faceTilt: number; rhx: number; rhy: number; rhz: number; re: number; lhx: number; lhy: number; lhz: number; le: number;
  phi: number; lean: number; spin: number; lon: number; lat: number; rw: number; rg: number; lg: number; rl: number; lp: number;
  jaw: number; heat: number; curl: number; wrist: number; turnh: number; palm: number; eyes: number; slv: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2 };

/** HOW HE FLOATS AT REST: upright, his staff out at his right, his left hand open before him, palm up, the fire over it. */
export const REST: Pose = {
  px: 0, py: 0, pz: 4.5, yaw: -6, pitch: -1, roll: 0, twist: 6, bend: 2, side: 0, faceTurn: 4, faceUp: 5, faceTilt: 0,
  rhx: 5, rhy: -12.5, rhz: -10, re: 34, lhx: 12, lhy: 9, lhz: -6, le: 30,
  phi: 88, lean: -0.13, spin: 0, lon: 0, lat: 10, rw: 0, rg: 40, lg: 48, rl: 0, lp: 0,
  jaw: 0.12, heat: 0.75, curl: 0.22, wrist: -58, turnh: 180, palm: 1, eyes: 1, slv: 0,
};
const KEYS = Object.keys(REST) as Key[];
const R = REST;

export function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, ends: { start?: Partial<Pose>; end?: Partial<Pose> } = {}, rest = REST): (t: number) => Pose {
  const all: Beat[] = [[0, { ...rest, ...ends.start }], ...list, [long, { ...rest, ...ends.end }]];
  const tr = KEYS.map((k) => {
    const pts: [number, number, Ease][] = [];
    let v = rest[k];
    for (const [t, p, e] of all) { if (p[k] !== undefined) v = p[k] as number; pts.push([t, v, e ?? 'io']); }
    return pts;
  });
  return (t) => {
    const out = {} as Record<Key, number>;
    KEYS.forEach((k, n) => {
      const pts = tr[n];
      let v = pts[pts.length - 1][1];
      if (t <= pts[0][0]) v = pts[0][1];
      else for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i];
        v = v0 + (v1 - v0) * EASE[e](clamp((t - t0) / Math.max(1e-9, t1 - t0)));
        break;
      }
      out[k] = v + (more[k]?.(t) ?? 0);
    });
    return out as Pose;
  };
}
/** Held, trembling: 1 from `a` to `b`. */
export const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));
export const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);

/** Whose move it is, where it is not his: the body, how high on the staff the hand is, the robe's links and how wide it falls (his apprentice). */
export interface Body { build: Build; grip: number; links: number; link: number; wide: readonly number[] }
export interface FaMove {
  who?: Body;
  /** Where he rams his staff in, if not where his death of today does (his last act's end). */
  plant?: { foot: V3; way: V3 };
  /** Which picture is shown for picture `i` (one held for two where he is slow). */
  hold?: (i: number) => number;
  long: number;
  fps: number;
  n: number;
  loop?: boolean;
  /** How fast he is carried over the floor, his own lengths a second. */
  go?: (t: number) => number;
  pose: (t: number) => Pose;
  /** The pit under him, and what of his dead has hold of him. */
  pit?: (t: number) => { r: number; seed: number; lit: number } | null;
  dead?: (t: number, s: Skeleton) => DeadArm[];
  out?: (t: number) => number;
  /** How he stands at a moment, where that is said another way than by `pose` (his entrance). */
  stood?: (t: number) => Stood;
}

// --- STANDING AND GLIDING -------------------------------------------------------------------------------------------------------------------
const IDLE = 3.6;
const idle: FaMove = {
  long: IDLE, fps: 12, n: 43, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2;
    // (once round his hand closes on the fire, draws it up and lets it open again, and his hood goes down to it)
    const q = ramp(t, 1.1, 1.7) * (1 - ramp(t, 2.3, 2.9));
    return {
      ...R, pz: R.pz + 2.6 * Math.sin(a), px: 0.7 * Math.sin(a + 2), py: 0.8 * Math.sin(a + 1), roll: 1.3 * Math.sin(a + 1.2), twist: R.twist + 3 * Math.sin(a + 0.4) + 6 * q,
      bend: R.bend + 1.2 * Math.sin(a) + 3 * q, faceTurn: R.faceTurn + 13 * Math.sin(a - 0.5) * (1 - q) + 22 * q, faceUp: R.faceUp - 7 * q,
      lhx: R.lhx + 1.5 * q, lhy: R.lhy - 3 * q, lhz: R.lhz + 1.2 * Math.sin(a + 0.6) + 6 * q, curl: R.curl + 0.08 * Math.sin(3 * a) + 0.5 * q, palm: 1 + 0.6 * q,
      rhz: R.rhz + 0.7 * Math.sin(a + 0.8), phi: R.phi + 1.2 * Math.sin(a + 0.5), heat: R.heat + 0.12 * Math.sin(2 * a), eyes: 1 + 0.6 * q,
    };
  },
};
/** Carried 1.6 tiles a second (fleshmancer.gd: his own speed). */
const SPEED = 1.6 * TILE3;
const GLIDE: Partial<Pose> = { pitch: 13, bend: 9, pz: 6.5, px: 1, faceUp: 2, twist: -4, rhx: 9, rhy: -9, rhz: -8, phi: 104, lean: -0.12, lhx: 3, lhy: 13, lhz: -6, le: 44, wrist: -20, curl: 0.12, palm: 1.2, heat: 1, eyes: 1.3 };
const glideAt = (t: number): Pose => {
  const a = t * Math.PI * 2, g = { ...R, ...GLIDE } as Pose;
  return { ...g, pz: g.pz + 1.8 * Math.sin(a), roll: 1.6 * Math.sin(a + 2), twist: g.twist + 3 * Math.sin(a), lhz: g.lhz + 1.2 * Math.sin(a + 1), phi: g.phi + 1.6 * Math.sin(a + 0.4), curl: g.curl + 0.06 * Math.sin(2 * a) };
};
const walk: FaMove = { long: 1, fps: 16, n: 16, loop: true, go: () => SPEED, pose: glideAt };
const setOff: FaMove = {
  long: f(15), fps: 30, n: 16, go: (t) => SPEED * ramp(t, 0.03, 0.3),
  pose: beats(f(15), [[f(4), { px: -3.5, pz: 2, pitch: -7, bend: -4, phi: 80 }], [f(10), { ...GLIDE, pitch: 19, bend: 12, phi: 110 }]], {}, { end: glideAt(0) }),
};
const halt: FaMove = {
  long: f(18), fps: 30, n: 19, go: (t) => SPEED * (1 - ramp(t, 0.0, 0.3)),
  pose: beats(f(18), [[f(6), { pitch: -8, bend: -3, px: 3, pz: 6.5, phi: 80 }], [f(12), { pitch: 2, bend: 4, px: 0.6, pz: 3.5, phi: 91 }]], {}, { start: glideAt(0) }),
};

// --- THE SHARDS -----------------------------------------------------------------------------------------------------------------------------
/** Hauled back over his right shoulder with both arms, his body bent like a bow, his face still on you. */
const COCKED: Partial<Pose> = {
  pz: 13, px: -7, yaw: -26, pitch: -17, bend: -25, twist: -30, side: 4, faceUp: 2, faceTurn: 6, rhx: -6, rhy: -2, rhz: 12, re: 70, phi: 14, lean: 0.12,
  lon: 1, lat: 13, le: 60, jaw: 0.9, heat: 1.6, palm: 0, eyes: 2, curl: 1,
};
const HAMMERED: Partial<Pose> = {
  pz: -4, px: 13, yaw: 15, pitch: 22, bend: 32, twist: 22, side: -3, faceUp: 12, faceTurn: 0, rhx: 16, rhy: 3, rhz: -4, re: 24, phi: 197, lean: 0.05,
  lon: 1, lat: 13, le: 24, jaw: 1, heat: 2,
};
const DIPPED: Partial<Pose> = { ...HAMMERED, pz: -6, px: 13.5, bend: 35, pitch: 23.5, twist: 25, phi: 198, rhz: -3.5, heat: 1.7 };
const SH = [[f(24), f(26)], [f(50), f(52)]] as const;
const heldSh = (t: number): number => held(f(14), SH[0][0])(t) + held(f(44), SH[1][0])(t);
const attack: FaMove = {
  long: f(80), fps: 30, n: 81,
  pose: beats(f(80), [
    [f(5), { pz: 1, px: 4, pitch: 9, bend: 14, phi: 118, lon: 0.6, rhx: 13, rhz: -8, jaw: 0.4, palm: 0.4, curl: 0.8 }],
    [f(14), COCKED], [SH[0][0], { ...COCKED, px: -8.5, bend: -29, phi: 8 }, 'lin'], [SH[0][1], HAMMERED, 'lin'], [f(34), DIPPED, 'out'],
    [f(44), { ...COCKED, twist: -34 }], [SH[1][0], { ...COCKED, px: -8.5, bend: -29, phi: 8, twist: -36 }, 'lin'], [SH[1][1], HAMMERED, 'lin'], [f(60), DIPPED, 'out'],
    [f(71), { pz: 3, px: 3, pitch: 5, bend: 8, phi: 122, lon: 0.4, jaw: 0.3, heat: 0.8, rhx: 11, rhz: -10, curl: 0.7, palm: 0.2 }],
  ], { rhz: (t) => shiver(t, 0.7, 2) * heldSh(t), phi: (t) => shiver(t, 1.4, 1) * heldSh(t), pz: (t) => shiver(t, 0.5, 4) * heldSh(t) }),
};

// --- THE RINGS OF HANDS -----------------------------------------------------------------------------------------------------------------------
const RI = [[f(34), f(36)], [f(58), f(60)]] as const;
/** Risen half his height, both arms flung up, hanging there; then down on the staff with all of himself. */
const HUNG: Partial<Pose> = {
  pz: 49, px: -4, yaw: -4, pitch: -12, bend: -17, twist: 0, faceUp: -12, rhx: 3, rhy: -10, rhz: 23, re: 70, phi: 92, lean: -0.16, lhx: 4, lhy: 13, lhz: 21, le: 70,
  curl: 0, wrist: 18, turnh: 0, palm: 2, jaw: 0.8, heat: 1.8, eyes: 2, lon: 0,
};
const RAMMED: Partial<Pose> = {
  pz: -14, px: 3, yaw: 10, pitch: 13, bend: 23, twist: 10, faceUp: 16, rhx: 13, rhy: 1, rhz: -9, re: 40, phi: 93, lean: 0.02, lon: 1, lat: -10, le: 40, palm: 0, curl: 1, jaw: 1, heat: 2,
};
const PRESSED: Partial<Pose> = { ...RAMMED, pz: -17, bend: 27, pitch: 14.5, rhz: -8, heat: 1.5 };
const heldRi = (t: number): number => held(f(16), RI[0][0])(t) + held(f(52), RI[1][0])(t);
const rings: FaMove = {
  long: f(92), fps: 30, n: 93,
  pose: beats(f(92), [
    [f(5), { pz: -6, pitch: 9, bend: 18, px: 2, rhz: -13, lhz: -15, lhx: 11, curl: 0.9, palm: 0.6 }],
    [f(16), HUNG], [RI[0][0], { ...HUNG, pz: 53, bend: -20 }, 'lin'], [RI[0][1], RAMMED, 'lin'], [f(43), PRESSED, 'out'],
    [f(52), { ...HUNG, pz: 48, bend: -22, twist: -10 }], [RI[1][0], { ...HUNG, pz: 52, bend: -25, twist: -12 }, 'lin'], [RI[1][1], RAMMED, 'lin'], [f(68), PRESSED, 'out'],
    [f(80), { pz: 2, bend: 9, pitch: 4, phi: 90, lon: 0.5, lat: -4, rhx: 9, rhz: -12, jaw: 0.3, heat: 0.9, curl: 0.7, palm: 0.3 }],
  ], { rhz: (t) => shiver(t, 0.6, 2) * heldRi(t), lhz: (t) => shiver(t, 0.8, 5) * heldRi(t), pz: (t) => shiver(t, 0.5, 3) * heldRi(t) }),
};

// --- THE FIRE --------------------------------------------------------------------------------------------------------------------------------
export const FIRE_HIT = f(32), FIRE_STOP = f(68);
/** Which way it pours, degrees to his left (fleshmancer_action.ts WHIP). */
export const whipAt = (t: number): number => (-0.75 + ((385 * Math.PI) / 180) * (1 - (1 - clamp((t - FIRE_HIT) / (FIRE_STOP - FIRE_HIT))) ** 1.45)) / D;
const pour = (t: number): number => ramp(t, FIRE_HIT, FIRE_HIT + 0.1) * (1 - ramp(t, FIRE_STOP - 0.1, FIRE_STOP + 0.05));
const FA0 = f(30);
const REARED: Partial<Pose> = {
  pz: 14, px: -7, pitch: -16, bend: -22, twist: -22, faceUp: 0, rhx: -2, rhy: -4, rhz: 13, re: 70, phi: 36, lean: 0.02, lon: 1, lat: 13, le: 58, jaw: 0.75, heat: 1.9, eyes: 2, palm: 0, curl: 1,
};
/** Braced against it: the staff out before him in both hands, his whole weight leant on it, the robe blown back. */
const POURING: Partial<Pose> = {
  pz: 1, px: 1, pitch: 22, bend: 14, twist: 4, faceUp: 0, rhx: 13, rhy: 4, rhz: -1, re: 44, phi: 146, lean: 0, lon: 1, lat: 14, le: 34, jaw: 1, heat: 2.2,
};
const fire: FaMove = {
  long: f(102), fps: 30, n: 103,
  pose: (() => {
    const base = beats(f(102), [
      [f(5), { pz: 0, px: 3, pitch: 7, bend: 13, phi: 112, lon: 0.5, rhx: 11, jaw: 0.3, palm: 0.4, curl: 0.8 }],
      [f(15), REARED], [FA0, { ...REARED, bend: -27, px: -8 }, 'lin'], [FIRE_HIT, { ...POURING, px: 6, pitch: 26, phi: 152 }, 'lin'], [f(37), POURING, 'out'], [FIRE_STOP, POURING, 'lin'],
      [f(78), { pz: 0, pitch: 10, bend: 24, phi: 152, lon: 1, jaw: 0.7, heat: 0.5, rhz: -7 }], [f(90), { pz: 3, pitch: 3, bend: 6, phi: 104, lon: 0.3, jaw: 0.2, heat: 0.7, curl: 0.6, palm: 0.4 }],
    ], {
      rhz: (t) => shiver(t, 0.7, 2) * held(f(15), FA0)(t) + shiver(t, 0.8, 3) * pour(t), pz: (t) => shiver(t, 0.8, 4) * pour(t), phi: (t) => shiver(t, 2, 5) * pour(t),
      roll: (t) => 9 * pour(t), side: (t) => 7 * pour(t),
    });
    return (t) => {
      const p = base(t), w0 = whipAt(FIRE_HIT), w1 = whipAt(FIRE_STOP);
      const spin = t < FIRE_HIT ? w0 * ramp(t, f(6), f(16)) : t < FIRE_STOP ? whipAt(t) : w1 + (360 - w1) * ramp(t, FIRE_STOP, f(86));
      return { ...p, spin };
    };
  })(),
};

// --- RAISE THE DEAD --------------------------------------------------------------------------------------------------------------------------
const RA = [f(40), f(42)] as const;
const heldRa = held(f(22), RA[0]);
const raise: FaMove = {
  long: f(84), fps: 30, n: 85,
  pose: beats(f(84), [
    // the open hand let down over the floor, palm under
    [f(11), { pz: 1, px: 5, pitch: 13, bend: 21, twist: -14, faceUp: -12, lhx: 17, lhy: 6, lhz: -15, le: 12, curl: 0, wrist: 30, turnh: 0, palm: 1.4, rhx: 3, rhy: -11, rhz: -8, phi: 80, lean: -0.24, jaw: 0.4, heat: 1.2 }],
    // it takes hold, and pulls: a weight on it
    [f(22), { pz: 2, px: -1, pitch: 0, bend: 8, twist: -6, lhx: 15, lhy: 7, lhz: -8, curl: 0.62, wrist: 10, palm: 1.7, heat: 1.5, eyes: 2 }],
    [RA[0], { pz: 7, px: -6, pitch: -11, bend: -8, twist: 4, faceUp: -4, lhx: 14, lhy: 7, lhz: 0, curl: 0.78, wrist: 0, palm: 2, phi: 76, jaw: 0.7, heat: 1.8 }, 'in'],
    // and wrenches them up
    [RA[1], { pz: 17, px: -6, pitch: -14, bend: -22, twist: 16, faceUp: 4, lhx: 5, lhy: 10, lhz: 23, le: 60, curl: 1, wrist: -10, palm: 2.2, rhx: 6, rhy: -13, rhz: 6, phi: 84, lean: -0.3, jaw: 1, heat: 2 }, 'lin'],
    [f(54), { pz: 19, bend: -24, lhz: 24, jaw: 1, heat: 1.8 }, 'out'],
    [f(70), { pz: 6, bend: 0, pitch: -2, px: 0, twist: 6, lhx: 12, lhy: 11, lhz: 0, curl: 0.4, wrist: 0, turnh: 90, phi: 88, rhz: -8, jaw: 0.3, heat: 1 }],
  ], { lhz: (t) => shiver(t, 0.9, 3) * heldRa(t), pz: (t) => shiver(t, 0.5, 5) * heldRa(t), bend: (t) => shiver(t, 0.7, 2) * heldRa(t) }),
};

// --- HIS DEAD, AND WHERE THEY TAKE HOLD ----------------------------------------------------------------------------------------------------
/** Where one of them comes up (degrees round, how far out), what it takes hold of, when it bursts up, when it has hold. */
export interface Grab { a: number; r: number; of: 'hem' | 'armL' | 'armR' | 'hood' | 'mantleL' | 'mantleR' | 'robe' | 'air'; at: number; got: number; go?: number; big?: number; h?: number }
function heldBy(g: Grab, i: number, t: number, s: Skeleton, hang0: V3, downTo: number): DeadArm | null {
  if (t < g.at) return null;
  const o: V3 = [Math.cos(g.a * D), Math.sin(g.a * D), 0];
  const k = ramp(t, g.at, g.at + 0.13), got = ramp(t, g.at + 0.07, g.got), go = g.go !== undefined ? ramp(t, g.go, g.go + 0.16) : 0;
  const root: V3 = [o[0] * g.r, o[1] * g.r, -8];
  let on: V3, about: V3;
  const [cf, cl, cu] = s.chest;
  if (g.of === 'hem' || g.of === 'robe') { on = add(add(g.of === 'hem' ? hang0 : lerp3(s.pelvis, hang0, 0.45), mul(o, g.of === 'hem' ? 9.5 : 9)), [0, 0, 2]); about = [0, 0, 1]; }
  else if (g.of === 'armL') { on = lerp3(s.elbowL, s.handL, 0.45); about = norm(sub(s.handL, s.elbowL)); }
  else if (g.of === 'armR') { on = lerp3(s.elbowR, s.handR, 0.45); about = norm(sub(s.handR, s.elbowR)); }
  else if (g.of === 'hood') { on = add(add(s.head, mul(s.face[2], 8.5)), mul(o, 3)); about = s.face[1]; }
  else if (g.of === 'air') { on = [o[0] * (g.r + 2), o[1] * (g.r + 2), (g.h ?? 26)]; about = [o[1], -o[0], 0]; }
  else { on = add(add(s.neck, mul(cl, g.of === 'mantleL' ? 14 : -14)), add(mul(cu, -5), mul(cf, 3))); about = cf; }
  // (thrown up over it first, clawing, then closed on it)
  const reach: V3 = [o[0] * g.r * 0.95 + shiver(t, 1.2, i), o[1] * g.r * 0.95 + shiver(t, 1.2, i + 4), Math.max(18, Math.min(44, on[2] + 9))];
  let hand = lerp3(reach, on, got);
  const L = len(sub(hand, root));
  const most = 50 * (g.big ?? 1);
  if (L > most) hand = add(root, mul(sub(hand, root), most / L));
  hand = lerp3([root[0], root[1], -12], hand, k * (1 - go));
  if (downTo) hand = [hand[0], hand[1], hand[2] - downTo];
  if (hand[2] < -10) return null;
  const mid = lerp3(root, hand, 0.52), side = norm(cross(sub(hand, root), [0, 0, 1]), [1, 0, 0]);
  return { root, bend: add(add(mid, mul(o, 5)), mul(side, (i % 2 ? 1 : -1) * 3.5)), hand, about, shut: 0.75 * got, big: g.big };
}
export const dead = (list: readonly Grab[], sinkFrom = 99) => (t: number, s: Skeleton): DeadArm[] => {
  const hem: V3 = [s.pelvis[0], s.pelvis[1], Math.max(2, s.pelvis[2] - 32)];
  return list.map((g, i) => heldBy(g, i, t, s, hem, t > sinkFrom ? (t - sinkFrom) * 160 : 0)).filter((d): d is DeadArm => !!d);
};

// --- THE TELEPORT: hauled under, fighting; and up again through the floor -------------------------------------------------------------------------
const SEIZED: Partial<Pose> = {
  pz: 9, px: -3, pitch: -12, bend: -16, twist: -14, faceUp: -8, rhx: 2, rhy: -9, rhz: 17, re: 72, phi: 74, lean: -0.3, lhx: 7, lhy: 13, lhz: 12, le: 60, curl: 0, wrist: 10, turnh: 0, palm: 2, jaw: 1, heat: 2, eyes: 2,
};
const SINKS: Grab[] = [
  { a: 20, r: 13, of: 'hem', at: 0.1, got: 0.24 }, { a: -40, r: 14, of: 'hem', at: 0.13, got: 0.28 }, { a: 78, r: 15, of: 'armL', at: 0.14, got: 0.32 }, { a: -82, r: 15, of: 'armR', at: 0.17, got: 0.34 },
  { a: 150, r: 13, of: 'mantleL', at: 0.18, got: 0.36 }, { a: -145, r: 13, of: 'robe', at: 0.12, got: 0.3 }, { a: 178, r: 11, of: 'mantleR', at: 0.22, got: 0.38 },
];
const fightAt = held(f(9), f(19));
const sink: FaMove = {
  long: 1, fps: 30, n: 31,
  pose: beats(1, [
    [f(8), SEIZED], [f(12), { ...SEIZED, pz: 1, twist: 16, bend: -4, roll: 9, rhz: 14, phi: 60, lean: -0.45 }], [f(16), { ...SEIZED, pz: -12, twist: -20, roll: -10, bend: -18, lhz: 19, phi: 88 }],
    [f(18), { pz: -26, roll: 0, twist: -6 }, 'lin'], [f(20), { pz: -96, bend: -6, rhz: 22, lhz: 24, phi: 92, lean: 0 }, 'lin'], [f(24), { pz: -150 }, 'lin'],
  ], { twist: (t) => 7 * Math.sin(t * 27) * fightAt(t) }, { end: { ...SEIZED, pz: -160 } }),
  pit: (t) => ({ r: 19 * ramp(t, 0.06, 0.22) * (1 - ramp(t, 0.8, 0.98)), seed: 3, lit: ramp(t, 0.05, 0.2) * (1 - 0.6 * ramp(t, 0.75, 0.98)) }),
  dead: dead(SINKS, 0.6),
};
const RISES: Grab[] = [
  { a: 30, r: 14, of: 'hem', at: 0.52, got: 0.6, go: 0.86 }, { a: -50, r: 15, of: 'robe', at: 0.52, got: 0.6, go: 0.82 }, { a: 95, r: 15, of: 'air', at: 0.5, got: 0.62, go: 0.9, h: 30 }, { a: -100, r: 15, of: 'air', at: 0.53, got: 0.64, go: 0.88, h: 34 },
  { a: 155, r: 14, of: 'robe', at: 0.52, got: 0.6, go: 0.84 }, { a: -150, r: 14, of: 'air', at: 0.55, got: 0.66, go: 0.92, h: 24 },
];
const rise: FaMove = {
  long: f(42), fps: 30, n: 43,
  pose: beats(f(42), [
    [f(16), { ...SEIZED, pz: -150, lhz: 24, rhz: 22, phi: 92, lean: -0.05 }, 'lin'], [f(18), { pz: -70 }, 'lin'], [f(20), { pz: 26, pitch: -14, bend: -20, lhy: 16, lhz: 20, rhy: -15, rhz: 20, lean: -0.3, twist: 0 }, 'lin'], [f(26), { pz: 34, bend: -22 }, 'out'],
    [f(34), { pz: -2, bend: 16, pitch: 9, phi: 100, lean: -0.1, lhx: 12, lhy: 12, lhz: -11, rhx: 7, rhy: -10, rhz: -11, jaw: 0.5, heat: 1.2, palm: 1, curl: 0.3 }, 'io'],
  ], {}, { start: { ...SEIZED, pz: -160 } }),
  pit: (t) => ({ r: 20 * ramp(t, 0.42, 0.62) * (1 - ramp(t, 0.95, 1.2)), seed: 5, lit: ramp(t, 0.4, 0.6) * (1 - 0.6 * ramp(t, 0.9, 1.2)) }),
  dead: dead(RISES),
};

// --- STRUCK: he folds over it -------------------------------------------------------------------------------------------------------------------
const reel: FaMove = {
  long: 0.5, fps: 30, n: 16,
  pose: beats(0.5, [
    [f(2), { px: -11, pz: 0, pitch: 4, bend: 44, twist: 18, side: 5, faceUp: -30, faceTilt: 12, rhx: 10, rhy: -8, rhz: -16, phi: 72, lean: -0.3, lhx: 9, lhy: 1, lhz: -13, le: 30, curl: 0.7, wrist: 0, palm: 0.1, heat: 0.12, jaw: 0.7, eyes: 0.4 }, 'lin'],
    [f(6), { px: -14, pz: -4, bend: 47, heat: 0.05 }, 'out'],
    [f(11), { px: -5, pz: 1, bend: 18, pitch: 1, heat: 0.4, faceUp: -8, phi: 82, lhz: -11, lhy: 6, curl: 0.4, palm: 0.5 }],
  ]),
};

// --- HIS DEATH ------------------------------------------------------------------------------------------------------------------------------------
/** Where he rams his staff in to hold himself by, and where it stands when he is gone. */
export const PLANT = { foot: [6, -22, -9] as V3, way: norm([-0.06, 0.06, 1]) };
const DYING: Grab[] = [
  { a: 25, r: 13, of: 'hem', at: 0.16, got: 0.34 }, { a: 200, r: 13, of: 'hem', at: 0.2, got: 0.38 }, { a: 110, r: 14, of: 'robe', at: 0.26, got: 0.46 },
  { a: -70, r: 15, of: 'air', at: 0.36, got: 0.5, go: 0.72, h: 30 }, { a: 60, r: 16, of: 'air', at: 0.5, got: 0.62, go: 1.02, h: 33 },
  { a: 85, r: 15, of: 'armL', at: 0.95, got: 1.14 }, { a: 160, r: 14, of: 'mantleL', at: 0.8, got: 1.0 }, { a: -150, r: 14, of: 'mantleR', at: 1.0, got: 1.2 },
  { a: 178, r: 11, of: 'hood', at: 1.12, got: 1.34, big: 1.12 }, { a: -105, r: 15, of: 'robe', at: 0.75, got: 0.95 }, { a: 130, r: 16, of: 'air', at: 1.3, got: 1.5, h: 36 }, { a: -35, r: 16, of: 'air', at: 1.45, got: 1.62, h: 24 },
];
const die: FaMove = {
  long: 3, fps: 20, n: 61,
  pose: beats(3, [
    [0.1, { px: -10, pz: 0, bend: 40, pitch: 6, twist: 16, faceUp: -20, heat: 0.3, jaw: 0.7, palm: 0.2, curl: 0.6, lhx: 9, lhz: -12, phi: 74 }, 'lin'],
    [0.32, { px: -2, pz: -5, bend: 6, pitch: -4, twist: -10, faceUp: -20, heat: 1.6, jaw: 1, eyes: 2, rhx: 0, rhy: -9, rhz: 14, phi: 40, lean: -0.5, lhx: 10, lhy: 12, lhz: 2, curl: 0, palm: 0.6, wrist: 40, turnh: 0 }],
    // he beats at them: down on his right, then down on his left
    [0.5, { bend: -14, twist: -30, rhz: 17, phi: 30, lean: -0.5 }], [0.6, { px: 4, pz: -9, bend: 30, pitch: 10, twist: 14, rhx: 13, rhy: -8, rhz: -1, phi: 186, lean: -0.7, heat: 2 }, 'lin'], [0.72, { bend: 32, phi: 190 }, 'out'],
    [0.9, { px: -2, pz: -13, bend: -14, twist: 24, pitch: -6, rhx: 3, rhy: 0, rhz: 16, phi: 30, lean: 0.5 }], [1.0, { px: 4, pz: -16, bend: 28, twist: 34, pitch: 9, rhx: 13, rhy: 7, rhz: 0, phi: 184, lean: 0.8 }, 'lin'], [1.08, { bend: 31 }, 'out'],
    // rams it in, and holds on
    [1.25, { px: 0, pz: -19, bend: -2, twist: -16, pitch: -4, rw: 1, rg: 46, lg: 37, lp: 1, phi: 92, lean: -0.05, curl: 1, palm: 0, faceUp: 8, roll: -8 }],
    [1.5, { pz: -21, bend: -16, twist: -8, pitch: -10, faceUp: 18, rg: 45, lg: 36, roll: 4 }], [1.75, { pz: -29, bend: -8, faceUp: 26, rg: 42, lg: 33, roll: -8, heat: 1.8 }],
    [1.95, { pz: -43, bend: -18, rg: 38, lg: 28, lp: 1, faceUp: 34 }, 'in'], [2.08, { pz: -64, rg: 28, lg: 18, lp: 0.3, rl: 0 }, 'lin'], [2.2, { pz: -104, rl: 1, lp: 0, rg: 14, rhz: 22, lhz: 22, heat: 1.3, jaw: 0.8 }, 'lin'],
    [2.35, { pz: -150, heat: 1.0 }, 'lin'], [2.6, { heat: 0.55, jaw: 0.5 }], [2.72, { heat: 0.8 }, 'lin'], [2.86, { heat: 0.2, jaw: 0.35 }],
  ], {
    twist: (t) => 8 * Math.sin(t * 17) * held(1.2, 2.0)(t), roll: (t) => 5 * Math.sin(t * 13) * held(0.4, 2.0)(t), rg: (t) => shiver(t, 0.4, 1) * held(1.25, 1.95)(t),
  }, { end: { pz: -160, heat: 0, jaw: 0.35, rw: 1, rl: 1, eyes: 0, palm: 0 } }),
  pit: (t) => ({ r: 20 * ramp(t, 0.12, 0.4) + 3 * ramp(t, 0.9, 1.6) - 8 * ramp(t, 2.3, 2.8), seed: 7, lit: ramp(t, 0.1, 0.3) * (1 - ramp(t, 2.1, 2.9)) }),
  dead: dead(DYING, 2.12),
};

export const FA_MOVES: Readonly<Record<string, FaMove>> = { idle, walk, attack, die, reel, setOff, halt, rings, raise, fire, sink, rise };
/** The lists' order in his file, as today's (godot/assets/monsters/lists.json). */
export const FA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'setOff', 'halt', 'rings', 'raise', 'fire', 'sink', 'rise'] as const;

// --- A POSE MADE A SKELETON ---------------------------------------------------------------------------------------------------------------------------
const STAND = standing(FA_BODY);
export function boned(p: Pose, stand: Bones = STAND): Bones {
  const w = [Math.atan2(p.lean, -Math.cos(p.phi * D)) / D, Math.asin(clamp(Math.sin(p.phi * D) / Math.hypot(Math.cos(p.phi * D), p.lean, Math.sin(p.phi * D)), -1, 1)) / D];
  return {
    ...stand, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side, faceTurn: p.faceTurn, faceUp: p.faceUp, faceTilt: p.faceTilt,
    lfz: p.pz + 6, rfz: p.pz + 6, lfx: p.px - 1, rfx: p.px - 1, lfp: 45, rfp: 45,
    rhIn: 1, rhx: p.rhx, rhy: p.rhy, rhz: p.rhz, re: p.re, lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, le: p.le, wAz: w[0], wEl: w[1], wRoll: 0,
  } as Bones;
}
/** All of a skeleton turned on the floor by `deg`. */
export function turned(s: Skeleton, deg: number): Skeleton {
  if (!deg) return s;
  const c = Math.cos(deg * D), q = Math.sin(deg * D);
  const v = (a: V3): V3 => [a[0] * c - a[1] * q, a[0] * q + a[1] * c, a[2]];
  const out: Record<string, unknown> = {};
  for (const [k, a] of Object.entries(s)) out[k] = Array.isArray(a) ? (Array.isArray(a[0]) ? (a as unknown as Rot).map((e) => v(e as V3)) : k === 'point' || k === 'across' || typeof a[0] === 'number' ? v(a as unknown as V3) : a) : a;
  return out as unknown as Skeleton;
}
export interface Stood { s: Skeleton; x: Extra; spin: number; yaw: number }
export function stoodAt(m: FaMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  if (m.stood) return m.stood(t);
  const p = m.pose(t);
  const body = m.who?.build ?? FA_BODY, GR = m.who?.grip ?? GRIP;
  const q = boned(p, m.who ? standing(body) : STAND);
  let s = solve(body, q as never);
  let staff: Extra['staff'] = null;
  const way0 = heading((q.wAz as number), (q.wEl as number));
  let foot = add(s.handR, mul(way0, -GR)), way = way0, hr = s.handR, hl = s.handL;
  if (p.rw > 0) {
    foot = lerp3(foot, (m.plant ?? PLANT).foot, p.rw);
    way = norm(lerp3(way0, (m.plant ?? PLANT).way, p.rw));
    hr = lerp3(lerp3(hr, add(foot, mul(way, p.rg)), p.rw), s.handR, p.rl);
    staff = { foot, way };
  }
  if (p.lon > 0) hl = lerp3(hl, add(foot, mul(way, GR - p.lat)), p.lon);
  if (p.lp > 0) hl = lerp3(hl, add(foot, mul(way, p.lg)), p.lp);
  if (p.rw > 0 || p.lon > 0 || p.lp > 0) {
    s = solve(body, { ...q, rhIn: 2, rhx: hr[0], rhy: hr[1], rhz: hr[2], lhIn: 2, lhx: hl[0], lhy: hl[1], lhz: hl[2] } as never);
    if (!staff) {
      // (the staff goes with the hand as it came out)
      foot = add(s.handR, mul(way, -GR));
    }
  }
  const x: Extra = {
    jaw: clamp(p.jaw), heat: Math.max(0, p.heat), curl: clamp(p.curl), wrist: p.wrist, roll: p.turnh, palm: Math.max(0, p.palm), eyes: p.eyes, slv: p.slv,
    onStaff: p.lon > 0.93 || p.lp > 0.93 ? p.lat : null, staff,
  };
  if (p.spin) {
    s = turned(s, p.spin);
    if (x.staff) x.staff = { foot: x.staff.foot, way: x.staff.way };
  }
  void STAFF;
  return { s, x, spin: p.spin, yaw: p.yaw };
}

// --- HIS CLOTH ----------------------------------------------------------------------------------------------------------------------------------------
const HIS_LINKS = 5, HIS_LINK = 5.9;
const HIS_WIDE = [8.6, 9.4, 10.5, 11.6, 12.8];
const HANGS = new Map<FaMove, Hang[]>();
/** The robe through all of a move, a picture at a time. */
export function hangsOf(m: FaMove): Hang[] {
  const have = HANGS.get(m);
  if (have) return have;
  const LINKS = m.who?.links ?? HIS_LINKS, LINK = m.who?.link ?? HIS_LINK, WIDE = m.who?.wide ?? HIS_WIDE;
  const dt = 1 / 120, out: Hang[] = [];
  const lead = m.loop ? m.long * 3 : 1.6;
  const X = { v: 0 };
  const at = (t: number): Stood => stoodAt(m, m.loop ? t : Math.max(0, t));
  const first = at(-lead);
  let P: V3[] = Array.from({ length: LINKS }, (_, i) => [first.s.pelvis[0], first.s.pelvis[1], first.s.pelvis[2] - LINK * (i + 1)] as V3);
  let V: V3[] = P.map(() => [0, 0, 0] as V3);
  let A = P.map(() => first.spin + first.yaw), W = P.map(() => 0);
  let past = first.s.pelvis, vz = 0;
  let next = 0;
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt;
    const g = at(t), go = m.go ? m.go(m.loop ? t : Math.max(0, t)) : 0;
    X.v += go * dt;
    const pel: V3 = [g.s.pelvis[0] + X.v, g.s.pelvis[1], g.s.pelvis[2]];
    vz += ((g.s.pelvis[2] - past[2]) / dt - vz) * 0.2;
    past = g.s.pelvis;
    const down = mul(g.s.hips[2], -1);
    const hip = add(pel, mul(down, 1));
    // a step of the chain: its weight, the air, its links, a little of its own stiffness
    const Q = P.map((p, i) => {
      const drag = 2.6 + i * 0.5;
      V[i] = [V[i][0] * (1 - drag * dt), V[i][1] * (1 - drag * dt), V[i][2] * (1 - 2.2 * dt) - 620 * dt];
      return add(p, mul(V[i], dt));
    });
    const pitf = m.pit?.(Math.max(0, t))?.r ?? 0;
    for (let it = 0; it < 6; it++) {
      let up = hip;
      for (let i = 0; i < LINKS; i++) {
        const want = add(up, mul(i === 0 ? down : norm(sub(up, i > 1 ? Q[i - 2] : pel)), LINK));
        Q[i] = lerp3(Q[i], want, i === 0 ? 0.12 : 0.012);
        const d = sub(Q[i], up), L = len(d) || 1;
        // (it may fold short, never stretch)
        if (L > LINK || L < LINK * 0.5) Q[i] = add(up, mul(d, (L > LINK ? LINK : LINK * 0.5) / L));
        if (pitf < 4 && Q[i][2] < 2.2) Q[i] = [Q[i][0], Q[i][1], 2.2 + (LINKS - 1 - i) * 1.1];
        up = Q[i];
      }
    }
    V = Q.map((q, i) => mul(sub(q, P[i]), 1 / dt));
    P = Q;
    for (let i = 0; i < LINKS; i++) {
      const to = i ? A[i - 1] : g.spin + g.yaw * 0.8;
      const k = 260 - i * 26;
      W[i] += ((to - A[i]) * k - W[i] * 15) * dt;
      A[i] += W[i] * dt;
    }
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const fall = clamp(-vz * 0.02, -2.5, 7), whirl = (i: number): number => clamp(Math.abs(W[i]) * 0.011, 0, 7);
      const sp = V[LINKS - 1];
      const ph = m.loop ? (t / m.long) * Math.PI * 2 * Math.round(m.long * 1.2) : t * 7.5;
      out.push({
        c: P.map((p) => [p[0] - X.v, p[1], p[2]] as V3), turn: [...A],
        flare: WIDE.map((w, i) => w + fall * ((i + 1) / LINKS) ** 1.3 + whirl(i) * ((i + 1) / LINKS)),
        // (each torn end by itself: the air under it, and where the hem is going)
        flap: Array.from({ length: 7 }, (_, j) => 0.9 * Math.sin(ph + j * 1.9) + clamp(Math.hypot(sp[0] - go, sp[1]) * 0.012, 0, 2.2) + 0.5 * fall + 0.6 * hash(j, 2, 7)),
      });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  HANGS.set(m, out);
  return out;
}
/** Picture `i` of a move. */
export function frameOf(m: FaMove, i: number): FaFrame {
  const t = i / m.fps, g = stoodAt(m, t), h = 1 / 60;
  const a = staffOfAnew(g.s, g.x).skull, b = stoodAt(m, m.loop ? t - h : Math.max(0, t - h));
  const go = m.go ? m.go(t) : 0;
  const v = m.loop || t > h ? mul(sub(a, staffOfAnew(b.s, b.x).skull), 1 / h) : ([0, 0, 0] as V3);
  return { s: g.s, x: g.x, hang: hangsOf(m)[i], t: m.loop ? (i / m.n) * Math.max(1, Math.round(m.long * 1.25)) / 1.25 : t, skullV: [v[0] + go, v[1], v[2]], pit: m.pit?.(t) ?? null, dead: m.dead?.(t, g.s) ?? [] };
}
void dot; void mixn;
