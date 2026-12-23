// THE WARDEN DRAWN ANEW, SCULPTED (23 Dec 2026): the boss of floor 1, the last boss in the old drawing (art/monster_warden.ts, two
// sides and flat). A figure of his own beside the old one, which stays as it is; in the game only behind its switch, off
// (godot/scripts/act1/warden2.gd WARDEN_REDRAW).
//
// WHO HE IS, and stays: a dead knight who keeps the prison. A skull with two pink eyes deep in a great horned helm; black-violet
// plate; round pauldrons with a spike each; a long torn red cape; a square-headed maul with his rune in its face; a ring of keys.
// WHAT IS NEW: weight, and a will. Broad and top-heavy, his head sunk forward between his pauldrons; plate that is thick, dented and
// riveted, each piece lying over the next, on joints that bend; a heavy cape hung from his shoulders and laid over his own body so
// that it never goes through him; a maul's head as big as his chest on a haft in two closed hands; the keys on a ring as big as a
// plate, hung from the spike of his left pauldron.
//
// Sculpted as the red troll is (art/brute2_sculpt.ts; dev/sculpt.ts: solids melted together, a ray to each pixel, lit and inked as the
// style asks). Everything here is said in HIS OWN LENGTHS (`f` forward, `l` to his left, `u` up, from the floor under him; a length is
// a picture's pixel) and turned to the eye once, at the end (`sculptWarden`).

import type { Ramp } from './kit';
import { INK, edge } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, graft, primDist } from '../dev/sculpt';
import type { Drawn, Hit, Prim } from '../dev/sculpt';
import { capeDown, comeApart } from './warden2_fall';

const D = Math.PI / 180;
/** TORN IRON (his bolts, in his fist and in the air: godot/scripts/arrow.gd "iron"). */
export const SHARD: Ramp = ['#0e0c18', '#1e1a34', '#3c3266', '#5a48a0', '#c8a4ff'];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** His canvas: room for the maul raised over his horns and brought down before him, from any side. */
export const WD_CANVAS = { w: 560, h: 480, ax: 280, ay: 330 } as const;

// HIS COLOURS
/** His plate: black-violet, its worn edges catching the light. */
const PLATE: Ramp = ['#1c0d26', '#341a3e', '#5c305e', '#905684', '#cc9ac4'];
/** Iron worn bright: rolled edges, rivets, the maul's bands. */
const WORN: Ramp = ['#1c1a3a', '#2f2b58', '#565092', '#8f89cc', '#cdc8f6'];
/** Mail and leather in his joints: nearly black. */
const MAIL: Ramp = ['#100a1c', '#1a1228', '#2a1e3c', '#423058', '#5a4470'];
/** Old bone. */
const BONE: Ramp = ['#4a3c74', '#7a6ca8', '#b4a8de', '#e6def8', '#fffaff'];
/** His horns: dark at the root, bone at the tip. */
const HORN: Ramp = ['#2c2650', '#4c4478', '#8278b0', '#bcb2e2', '#eee8ff'];
/** His cape: heavy red cloth, and its lining. */
const CAPE: Ramp = ['#3a081e', '#64102c', '#9c1a38', '#cc3048', '#ea5660'];
const LINING: Ramp = ['#1c0614', '#2e0a1c', '#4a1026', '#661830', '#7e2238'];
/** The maul's head: black iron, colder than his plate. */
const BLACK: Ramp = ['#100e22', '#1e1b3a', '#343060', '#565090', '#8680c0'];
/** Its haft, and the leather wound round it. */
const HAFT: Ramp = ['#1c1420', '#33222e', '#523644', '#74505a', '#946c70'];
/** The keys: old brass. */
const BRASS: Ramp = ['#5a2c00', '#a05e08', '#eaa010', '#ffd21e', '#fff070'];
const RUST: Ramp = ['#2a1430', '#44203e', '#64304c', '#86485a', '#a0606a'];

// HIS LENGTHS
const PIV: V3 = [0, 0, 47];
const WAIST: V3 = [0, 0, 57];
const NECK: V3 = [8, 0, 90];
/** Where his neck turns, in his head's own lengths. */
const HEAD0: V3 = [5, 0, 88];
const SHOULDER: V3 = [-1, 25.5, 83.5];
const HIP_J: V3 = [0, 9.5, 46];
export const ARM_UP = 26.5;
export const ARM_FORE = 28;
const HAND = 7;
export const THIGH = 24;
export const SHIN = 23;
/** The maul: its butt to the middle of its head; its head's half-lengths (along the way it strikes, across, along the haft). */
export const MAUL = 64;
export const MAUL_HEAD: V3 = [22.5, 13.6, 13.6];
/** The great key: from the middle of its bow to the end of its bit. */
export const GREAT = 46;
/** The ring of keys: its radius. */
const RING = 11;

/** How he stands at a moment. */
/** (`wrap`: how far round a skin turned from it its light still creeps, 0 to 1: a fire on the floor lights more than what faces it) */
export interface Lamp { at: V3; color: string; reach: number; power: number; wrap?: number }
export interface WdPose {
  breath: number;
  /** His pelvis, from where it stands. */
  hip: V3;
  /** His chest pitched forward, turned to his left, leant to his left (degrees); his hips' own share if not a third of it. */
  lean: number;
  twist: number;
  roll: number;
  hipLean?: number;
  hipTwist?: number;
  hipRoll?: number;
  headUp: number;
  headTurn: number;
  headTilt: number;
  jaw: number;
  /** THE MAUL: a point of its haft (his right fist), the way it runs from butt to head, the way it strikes; how far up from the butt each fist is. */
  grip: V3;
  haft: V3;
  strike: V3;
  gripR: number;
  gripL: number;
  /** His left fist on the haft (1; between, on its way), or where `handL` puts it, and the way his palm's knuckles then point. */
  two: number;
  handL: V3;
  /** THE KEYS: hung from his left pauldron's spike, or in his left fist. */
  keys: 'spike' | 'hand';
  /** How far the keys are swung (his own lengths a length down). */
  keySwing: V3;
  /** Each shoulder drawn up and forward (his lengths). */
  shL: V3;
  shR: V3;
  footL: V3;
  footR: V3;
  /** Each foot turned out (degrees to his left), and rocked onto its toes (degrees). */
  outL: number;
  outR: number;
  toeL: number;
  toeR: number;
  kneeL?: V3;
  kneeR?: V3;
  elbowL?: V3;
  elbowR?: V3;
  /** What his cape is left behind by, and how far it is flung (his lengths a length down). */
  swing: V3;
  /** ... its hem's own, later than its shoulders' (his `swing` if not said); and how far round its ripple is (turns). */
  swingLow?: V3;
  wave?: number;
  /** The ring of keys this many times as big. */
  keysBig?: number;
  /** THE GREAT KEY, taken off its ring (1): in his left fist, the way it points, how far it is turned about that way (degrees), how hot;
   *  or, `keyAt` given, stood where that says (its bow's middle). */
  great?: number;
  greatWay?: V3;
  greatTurn?: number;
  greatHot?: number;
  /** ... and the way its bit stands out, if it is to be held to one. */
  greatY?: V3;
  keyAt?: V3;
  /** A FISTFUL OF IRON in his left hand: seven spikes, the way they point. */
  irons?: number;
  ironsWay?: V3;
  /** No fire in him below this height (his death: it goes out from his feet up); and his armour let go, so many seconds ago. */
  cold?: number;
  apart?: number;
  /** LAMPS that light him besides the style's own light: where (his own lengths), its colour, how far it reaches, how strong; `overLight`: the runes
   *  on the maul as he holds it over him, 0 to 1. None, and he is painted as ever. */
  lamps?: readonly Lamp[];
  overLight?: number;
  /** HIS RIGHT HAND OFF THE MAUL, where this says, closed on what runs `handRWay` (the maul then stands where `grip` and `haft` have it). */
  handR?: V3;
  handRWay?: V3;
  handLWay?: V3;
  /** The great key this many times as big; how much of it is sunk in what it stands in. */
  greatBig?: number;
  /** What flies or lies about him, painted with him: over him, or under him on the floor (a point, a colour, how many pixels). */
  over?: readonly (readonly [V3, string, number])[];
  under?: readonly (readonly [V3, string, number])[];
  /** How hot he burns, 0 to 1: the cracks in his plate, the rune, his eyes. */
  heat: number;
  rimless?: boolean;
}

/** HIM STANDING: broad on both feet, sunk on bent knees, his head low between his pauldrons, looking at you from under his brow; the maul stood on its head beside him, his right fist closed round the top of its haft, that shoulder a little up; his left fist closed on his breast, its elbow out. */
export const WD_STAND: WdPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 13, twist: 6, roll: -4,
  headUp: -2, headTurn: -4, headTilt: 0, jaw: 0,
  grip: [15, -47, 74.4], haft: [0, 0, -1], strike: [1, 0, 0], gripR: 5, gripL: 24, two: 0,
  handL: [25, 13, 70], elbowL: [-0.75, 1, -0.25],
  keys: 'spike', keySwing: [0.09, 0, 0],
  shL: [0, 0, 0], shR: [1, 0, 3],
  footL: [4, 18, 7], footR: [-5, -17, 7], outL: 30, outR: -30, toeL: 0, toeR: 0,
  swing: [0, 0, 0],
  heat: 0.25,
};

// =================================================================================================
// HIS JOINTS

type Turn = (v: V3) => V3;
/** Pitched forward `lean` about his left, leant over `roll` about his forward, turned `twist` about up (degrees). */
function rotor(lean: number, roll: number, twist: number): Turn {
  const [cl, sl, cr, sr, ct, st] = [Math.cos(lean * D), Math.sin(lean * D), Math.cos(roll * D), Math.sin(roll * D), Math.cos(twist * D), Math.sin(twist * D)];
  return (q) => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    const l2 = q[1] * cr - u1 * sr;
    return [f1 * ct - l2 * st, f1 * st + l2 * ct, q[1] * sr + u1 * cr];
  };
}
/** A rigid part of him: where a point said in its own lengths is, a way of it, and a point of him back in its own lengths. */
export interface Fr { at: Turn; way: Turn; back: Turn }
function frame(at: Turn): Fr {
  const o = at([0, 0, 0]);
  const [f, l, u] = [sub(at([1, 0, 0]), o), sub(at([0, 1, 0]), o), sub(at([0, 0, 1]), o)];
  return { at, way: (v) => sum(mul(f, v[0]), mul(l, v[1]), mul(u, v[2])), back: (p) => { const q = sub(p, o); return [dot(q, f), dot(q, l), dot(q, u)]; } };
}
/** A part from its middle and three ways (units, square to each other). */
const framed = (o: V3, x: V3, y: V3, z: V3): Fr => frame((q) => sum(o, mul(x, q[0]), mul(y, q[1]), mul(z, q[2])));
/** `v` turned by the shortest turn from `a` to `b` (units), `k` of the way. */
function turned(v: V3, a: V3, b: V3, k = 1): V3 {
  const c = cross(a, b);
  const s = len(c);
  if (s < 1e-6) return v;
  const u = mul(c, 1 / s);
  const g = Math.atan2(s, dot(a, b)) * k;
  return sum(mul(v, Math.cos(g)), mul(cross(u, v), Math.sin(g)), mul(u, dot(u, v) * (1 - Math.cos(g))));
}
/** The joint between two ends of a limb, bent toward `hint`. */
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  const d = Math.max(Math.abs(la - lb) + 0.5, Math.min(len(ab), la + lb - 0.3));
  const dir = norm(ab);
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  return sum(a, mul(dir, x), mul(norm(sub(hint, mul(dir, dot(hint, dir)))), h));
}
const squared = (v: V3, to: V3, or: V3): V3 => {
  const s = sub(v, mul(to, dot(v, to)));
  return len(s) > 0.05 ? norm(s) : norm(sub(or, mul(to, dot(or, to))));
};
/** Two ways square to `v` and to each other. */
function across(v: V3): readonly [V3, V3] {
  const a = norm(cross(v, Math.abs(v[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
  return [a, norm(cross(v, a))];
}
export interface WdJoints {
  hips: Fr; waist: Fr; chest: Fr; head: Fr; maul: Fr;
  arm: Record<1 | -1, { top: V3; elbow: V3; wrist: V3; fist: V3; want: V3 }>;
  leg: Record<1 | -1, { hip: V3; knee: V3; ankle: V3 }>;
}
export function wardenJoints(Q: WdPose): WdJoints {
  const [hl, ht, hr] = [Q.hipLean ?? Q.lean * 0.3, Q.hipTwist ?? Q.twist * 0.35, Q.hipRoll ?? Q.roll * 0.3];
  const rp = rotor(hl, hr, ht);
  const rc = rotor(Q.lean - hl, Q.roll - hr, Q.twist - ht);
  const rw = rotor((Q.lean - hl) / 2, (Q.roll - hr) / 2, (Q.twist - ht) / 2);
  const hipsAt: Turn = (q) => sum(rp(sub(q, PIV)), PIV, Q.hip);
  const chestAt: Turn = (q) => hipsAt(add(rc(sub(q, WAIST)), WAIST));
  // (his head looks where it is told, whatever his chest does: `headUp` and `headTurn` are its own, on the floor's axes)
  const rh = rotor(-Q.headUp, Q.headTilt, Q.headTurn);
  const neck = chestAt(NECK);
  const chest = frame(chestAt);
  const m = framed(sub(Q.grip, mul(norm(Q.haft), Q.gripR)), squared(Q.strike, norm(Q.haft), [1, 0, 0]), cross(norm(Q.haft), squared(Q.strike, norm(Q.haft), [1, 0, 0])), norm(Q.haft));
  const arm = {} as WdJoints['arm'];
  const leg = {} as WdJoints['leg'];
  for (const s of [1, -1] as const) {
    const top = chestAt(sum([SHOULDER[0], s * SHOULDER[1], SHOULDER[2] + Q.breath], s > 0 ? Q.shL : Q.shR));
    const want = s > 0 ? lerp3(Q.handL, m.at([0, 0, Q.gripL]), Q.two) : Q.handR ?? Q.grip;
    const d = sub(want, top);
    const most = ARM_UP + ARM_FORE - 0.6;
    const fist = len(d) <= most ? want : add(top, mul(norm(d), most));
    const hint = chest.way((s > 0 ? Q.elbowL : Q.elbowR) ?? [-0.55, s * 0.75, -0.45]);
    const elbow = bend(top, fist, ARM_UP, ARM_FORE, hint);
    arm[s] = { top, elbow, fist, wrist: add(fist, mul(norm(sub(elbow, fist)), HAND)), want };
    const hip = hipsAt([HIP_J[0], s * HIP_J[1], HIP_J[2]]);
    const ankle = s > 0 ? Q.footL : Q.footR;
    const out = (s > 0 ? Q.outL : Q.outR) * D;
    leg[s] = { hip, ankle, knee: bend(hip, ankle, THIGH, SHIN, (s > 0 ? Q.kneeL : Q.kneeR) ?? [Math.cos(out), Math.sin(out), 0]) };
  }
  return { hips: frame(hipsAt), waist: frame((q) => hipsAt(add(rw(sub(q, WAIST)), WAIST))), chest, head: frame((q) => add(rh(sub(q, HEAD0)), neck)), maul: m, arm, leg };
}

// =================================================================================================
// HIM, SCULPTED

type Tagged = Prim & { fr?: Fr };
export interface WdDrawn extends Drawn { at: (p: V3) => readonly [number, number]; near: (p: V3) => number; eyes: V3[]; rune: V3; keys: V3; great: V3; prims: Prim[]; joints: WdJoints; cape: V3[][] }

/** (for the figure painted anew, art/warden_anew.ts: only where his cloak hangs and his ring of keys, nothing painted) */
export const HANGS_ONLY = { on: false };
/** THE WARDEN at `pose`, turned `yaw` degrees to his left of facing the eye's lower right. `capeless` for a check. */
export function sculptWarden(pose: Partial<WdPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = WD_CANVAS, view: PaintView = 'front', capeless = false): WdDrawn {
  const Q: WdPose = { ...WD_STAND, ...pose };
  const J = wardenJoints(Q);
  const me = new Sculpt();
  const a = yaw * D;
  const [F0, L0]: [V3, V3] = [norm([1, -1, 0]), norm([1, 1, 0])];
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const out: Turn = (q) => [F[0] * q[0] + L[0] * q[1], F[1] * q[0] + L[1] * q[1], q[2]];
  const home: Turn = (p) => [dot(p, F), dot(p, L), p[2]];
  const local = (h: Hit): V3 => { const q = home(h.p); const fr = (h.prim as Tagged).fr; return fr ? fr.back(q) : q; };

  // --- his materials ---
  // (dents, scuffs and rust on plate, by where they are on the piece; a rolled edge a step brighter)
  const plated = (seed: number) => (h: Hit): string | null => {
    const t = h.prim.tag ?? '';
    if (t === 'lip') return shadeOf(WORN, h.tone);
    const [f, l, u] = local(h);
    if (t === 'breast' || t === 'dome') {
      const c = (t === 'dome' ? u + 6 : u) < (Q.cold ?? 0) ? 9 : crackAt(t, f, l, u) * (t === 'dome' ? 1.7 : 1);
      if (c < 0.75) return Q.heat > 0.6 ? (c < 0.35 ? FLAME[4] : FLAME[3]) : c < 0.45 || Q.heat > 0.2 ? FLAME[Q.heat > 0.15 ? 2 : 1] : FLAME[1];
      if (c < 1.5) return FLAME[0];
    }
    const n = hash(Math.floor((f + 90) / 3.2), Math.floor((l + 90) / 3.2) * 17 + Math.floor((u + 9) / 3.2), seed);
    if (h.tone >= 2 && n < 0.07) return shadeOf(PLATE, h.tone - 1);
    if (h.tone >= 1 && h.tone < 4 && n > 0.985) return shadeOf(RUST, h.tone - 1);
    // (a few long scratches)
    const k = Math.abs(((f * 0.7 + l * 1.1 + u * 0.9 + seed * 7) % 23 + 23) % 23 - 11.5);
    if (k < 0.35 && h.tone >= 2 && hash(Math.floor(u / 6), Math.floor(l / 6), seed + 3) < 0.35) return shadeOf(PLATE, h.tone + 1);
    return null;
  };
  // (TWO of the same plate, laid by turns: where one lame lies over the next the style's seam is drawn between them)
  const lamps: Lamp[] = [...(Q.lamps ?? [])];
  if ((Q.overLight ?? 0) > 0) {
    // (from over his head, drawn toward the side the maul hangs on)
    const top = J.head.at([16, 0, 158]);
    lamps.push({ at: lerp3(top, J.maul.at([0, 0, MAUL]), 0.35), color: '#ff5fb0', reach: 66, power: 1.6 * (Q.overLight as number) });
  }
  const lit = lamps.map((l) => ({ at: out(l.at), c: [1, 3, 5].map((i) => parseInt(l.color.slice(i, i + 2), 16)), reach: l.reach, power: l.power, wrap: l.wrap ?? 0.08 }));
  type MatOf = Parameters<typeof me.mat>[0];
  // (what a lamp lays on a skin: by how squarely it faces the lamp and how near it is, in four steps, so that it is painted, not misted)
  const mat = (o: MatOf): ReturnType<typeof me.mat> => (!lit.length ? me.mat(o) : me.mat({ ...o, paint: (h: Hit) => {
    const was = o.paint?.(h) ?? null;
    let col: number[] | null = null;
    for (const l of lit) {
      const d = sub(l.at, h.p as V3);
      const r = Math.max(0.01, len(d));
      const k = (l.power * Math.max(0, (dot(h.n as V3, d) / r + l.wrap) / (l.wrap > 0.1 ? 1 + l.wrap : 1))) / (1 + (r / l.reach) ** 2);
      const q = k > 0.8 ? 0.62 : k > 0.52 ? 0.42 : k > 0.3 ? 0.25 : k > 0.15 ? 0.12 : 0;
      if (!q) continue;
      const base = was ?? shadeOf(o.ramp as Ramp, h.tone);
      const from: number[] = col ?? [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16));
      // (a fire takes the skin's own colour over, as bright as the skin is; a rune's glow is laid on it)
      const lum = (from[0] * 0.3 + from[1] * 0.5 + from[2] * 0.2) / 255;
      const e = Math.min(1, q * 1.45);
      col = l.wrap > 0.1 ? from.map((v, i) => Math.min(255, v * (1 - e) + l.c[i] * (0.36 + 1.35 * lum) * e)) : from.map((v, i) => Math.min(255, v * (1 + 0.5 * q) + l.c[i] * q * (0.45 + (0.55 * v) / 255)));
    }
    return col ? '#' + col.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : was;
  } }));
  const pA = mat({ ramp: PLATE, paint: plated(3) });
  const pB = mat({ ramp: PLATE, paint: plated(8) });
  const pC = mat({ ramp: PLATE, paint: plated(12) });
  const mail = mat({ ramp: MAIL, paint: (h) => ((h.x + h.y) % 2 === 0 && h.tone > 0 ? shadeOf(MAIL, h.tone - 1) : null) });
  const worn = mat({ ramp: WORN });
  const bone = mat({
    ramp: BONE,
    paint: (h) => {
      const t = h.prim.tag ?? '';
      if (t === 'teeth') { const l = local(h)[1]; return (((l + 20) % 2) + 2) % 2 < 0.75 ? INK : shadeOf(BONE, Math.max(2, h.tone)); }
      return t === 'skull' ? shadeOf(BONE, Math.max(1, h.tone)) : null;
    },
  });
  const horn = mat({
    ramp: HORN,
    paint: (h) => {
      const k = Number((h.prim.tag ?? '0').slice(4));
      const u = local(h);
      if (k < 3 && ((Math.hypot(u[1], u[2] - 98) % 3.6) + 3.6) % 3.6 < 0.7) return shadeOf(HORN, h.tone - 1.6);
      return shadeOf(HORN, h.tone - (k < 1 ? 1 : 0));
    },
  });
  const dark = me.mat({ ramp: [INK, INK, INK, '#1a1030', '#1a1030'] });
  const fire = me.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.heat > 0.7 && h.tone >= 4 ? FLAME[3] : FLAME[2]) });
  const strap = mat({ ramp: HAFT });
  // (the keys burn from their bits up as he holds them high)
  const brass = mat({ ramp: BRASS, paint: (h) => { if (Q.keys !== 'hand' || Q.heat < 0.6) return null; const u = local(h)[2]; return u < -13 ? FLAME[h.tone >= 2 ? 4 : 3] : u < -9 ? FLAME[h.tone >= 2 ? 3 : 2] : null; } });
  const capeOut = (p: V3): V3 => { const c = J.chest.at([4, 0, p[2]]); const w = J.hips.way([-1, 0, 0]); return norm(add(mul(w, 1.2), norm([p[0] - c[0], p[1] - c[1], 0], [0, 0, 0]))); };
  const cape = mat({
    ramp: CAPE, crease: 0.42,
    paint: (h) => {
      const n = home(h.n);
      const q = home(h.p);
      if (dot(n, capeOut(q)) < -0.12) return shadeOf(LINING, h.tone);
      // (darker toward its hem: the dirt of his halls)
      const low = q[2] + hash(Math.floor(q[1] / 3), 2, 23) * 9;
      return low < 24 ? shadeOf(CAPE, h.tone - 1) : null;
    },
  });
  const haft = mat({
    ramp: HAFT,
    paint: (h) => {
      const u = local(h)[2];
      // (leather wound round it where he holds it; bare dark wood above)
      if (u < 42) return ((u + local(h)[0] * 0.5) % 3.4 + 3.4) % 3.4 < 0.9 ? shadeOf(HAFT, h.tone - 1.5) : null;
      return shadeOf(HAFT, h.tone - 0.6);
    },
  });
  const blackB = mat({ ramp: BLACK, paint: (h) => rune(h, 1.05) });
  const maulM = mat({ ramp: BLACK, paint: (h) => rune(h, 1.2) });
  function rune(h: Hit, K: number): string | null {
    const fr = (h.prim as Tagged).fr!;
    const q = local(h);
    const n = sub(fr.back(home(h.n)), fr.back([0, 0, 0]));
    const y = Math.abs(q[2] - MAUL);
    // HIS RUNE: a square stood on its corner, a burning point in it, a stroke off each corner; broad in both sides of the block, smaller in its striking faces
    const side = Math.abs(n[1]) > 0.8 && h.prim.tag === 'mid';
    if (h.prim.tag !== 'spike' && (side || (Math.abs(n[0]) > 0.8 && h.prim.tag === 'end'))) {
      const x = Math.abs(side ? q[0] : q[1]);
      const d = (x + y) / K;
      const hot = Q.heat;
      if (hot <= 0.02) return d < 2.6 || Math.abs(d - 7) < 1.4 ? shadeOf(BLACK, 0) : null;
      if (d < 2.6) return FLAME[hot > 0.5 ? 4 : 3];
      const ring = Math.abs(d - 7);
      if (ring < (hot > 0.6 ? 0.8 : 1.4)) return FLAME[hot > 0.6 ? 4 : 2];
      if (ring < 2.2) return FLAME[hot > 0.6 ? 2 : 0];
      if (side && y < 1 && x > 11 && x < 15) return FLAME[2];
    }
    const c = hash(Math.floor((q[0] + 40) / 3), Math.floor((q[1] + 40) / 3) * 13 + Math.floor(q[2] / 3), 41);
    return c < 0.1 ? shadeOf(BLACK, h.tone - 1) : c > 0.96 ? shadeOf(BLACK, h.tone + 1) : null;
  }

  // --- how a solid is laid on a part of him ---
  type More = { tag?: string; carve?: boolean; cut?: [V3, V3][]; blend?: number };
  const floor = { n: [0, 0, -1] as V3, o: 0 };
  const opts = (fr: Fr, m: More): Record<string, unknown> => ({ fr, tag: m.tag, ...(m.carve ? { carve: true } : {}), cuts: [floor, ...(m.cut ?? []).map(([n, p]) => { const w = norm(fr.way(n)); return { n: w, o: dot(w, fr.at(p)) }; })] });
  const ell = (mt: number, pc: string, fr: Fr, c: V3, r: V3, m: More = {}): void => { me.ell(mt, pc, fr.at(c), [fr.way([r[0], 0, 0]), fr.way([0, r[1], 0]), fr.way([0, 0, r[2]])], m.blend ?? 0.6, opts(fr, m)); };
  const box = (mt: number, pc: string, fr: Fr, c: V3, r: V3, round: number, m: More = {}): void => { me.box(mt, pc, fr.at(c), [fr.way([r[0], 0, 0]), fr.way([0, r[1], 0]), fr.way([0, 0, r[2]])], round, m.blend ?? 0.6, opts(fr, m)); };
  const rod = (mt: number, pc: string, fr: Fr, p: V3, q: V3, ra: number, rb: number, m: More = {}): void => { me.cone(mt, pc, fr.at(p), fr.at(q), ra, rb, m.blend ?? 0.6, opts(fr, m)); };
  /** A band of plate round a part: an oval `r` (before, beside), from `lo` to `hi` up it. */
  const lame = (mt: number, pc: string, fr: Fr, c: V3, r: readonly [number, number], lo: number, hi: number, m: More = {}): void => ell(mt, pc, fr, [c[0], c[1], (lo + hi) / 2], [r[0], r[1], (hi - lo) * 1.6], { ...m, blend: 0, cut: [[[0, 0, 1], [0, 0, hi]], [[0, 0, -1], [0, 0, lo]], ...(m.cut ?? [])] });
  /** A rolled edge: a ring of `n` rods round an oval, from `from` to `to` degrees (0 before him, 90 to his left). */
  const lip = (mt: number, pc: string, fr: Fr, c: V3, r: readonly [number, number], thick: number, from = 0, to = 360, n = 16, m: More = {}): void => {
    const p = (i: number): V3 => { const g = (from + ((to - from) * i) / n) * D; return [c[0] + Math.cos(g) * r[0], c[1] + Math.sin(g) * r[1], c[2]]; };
    for (let i = 0; i < n; i++) rod(mt, pc, fr, p(i), p(i + 1), thick, thick, { tag: 'lip', blend: 0.3, ...m });
  };
  const rivet = (pc: string, fr: Fr, p: V3, r = 0.95): void => ell(worn, pc, fr, p, [r, r, r], { blend: 0 });
  /** A limb's own frame: from `p` toward `q` is its down (-u); its forward the way `fwd` lies square to that. */
  const limb = (p: V3, q: V3, fwd: V3): Fr => { const u = norm(sub(p, q)); const f = squared(fwd, u, [0, 0, 1]); return framed(p, f, cross(u, f), u); };

  // =============================================================================================
  // HIS LEGS: thick, in plate from hip to toe: a cuisse, a poleyn over it with a wing to the outside, a greave with a keel, lames over his foot
  for (const s of [1, -1] as const) {
    const pc = s > 0 ? 'legL' : 'legR';
    const { hip, knee, ankle } = J.leg[s];
    const og = (s > 0 ? Q.outL : Q.outR) * D;
    const toe = (s > 0 ? Q.toeL : Q.toeR) * D;
    const fwd: V3 = [Math.cos(og), Math.sin(og), 0];
    const kf = norm(sub(knee, lerp3(hip, ankle, 0.5)), fwd);
    const T = limb(hip, knee, add(kf, mul(fwd, 0.6)));
    const S = limb(knee, ankle, add(kf, mul(fwd, 1)));
    rod(mail, pc + 'm', T, [0, 0, 2], [0, 0, -THIGH], 8.4, 6.2);
    rod(mail, pc + 'm', S, [0, 0, 0], [0, 0, -SHIN], 5.6, 4.6);
    // the cuisse
    rod(pA, pc, T, [1, s * 0.6, -5], [0.8, s * 0.3, -THIGH + 5], 9.2, 7.6, { cut: [[[0, 0, -1], [0, 0, -THIGH + 4]]] });
    // the tasset hung over it from his fauld
    box(pB, pc + 't', T, [7.2, s * 2.2, -6], [2.6, 7.4, 8], 2.4, { blend: 0 });
    lip(worn, pc + 't', T, [6.6, s * 2.2, -13.6], [2.9, 7.2], 0.85, -80, 80, 6);
    for (const k of [-4.6, 0, 4.6]) rivet(pc + 't', T, [9.8, s * 2.2 + k, -11.4]);
    // the poleyn: a cop over his knee, a lame above and one below, its wing
    lame(pB, pc + 'k', S, [0.6, 0, 0], [8.6, 7.8], 3, 7);
    lame(pB, pc + 'k', S, [0.6, 0, 0], [8.4, 7.6], -9, -5);
    ell(pA, pc + 'c', S, [2.4, 0, -0.6], [8.4, 7.8, 7.2], { blend: 0 });
    rod(worn, pc + 'c', S, [10.2, 0, 3.4], [10.4, 0, -4.4], 1.1, 0.7, { blend: 1 });
    ell(pC, pc + 'w', S, [-0.4, s * 7.6, -0.4], [6.6, 1.9, 6.4], { blend: 0 });
    rivet(pc + 'w', S, [-0.4, s * 9.6, -0.4], 1.3);
    // the greave: his calf behind, a keel before, its lower edge rolled over his foot
    rod(pA, pc + 'g', S, [0.4, 0, -8], [0.4, 0, -SHIN + 2], 7.6, 5.8, { cut: [[[0, 0, 1], [0, 0, -6]], [[0, 0, -1], [0, 0, -SHIN + 1]]] });
    ell(pA, pc + 'g', S, [-2.2, 0, -10.4], [6.4, 6.6, 7], { blend: 1.6 });
    rod(worn, pc + 'g', S, [7.4, 0, -9], [5.8, 0, -SHIN + 2.4], 1.0, 0.7, { blend: 1 });
    lip(worn, pc + 'g', S, [0.4, 0, -SHIN + 1.8], [6.2, 6.2], 1.0, 0, 360, 12);
    // his foot: a heavy sabaton of lames, its toe blunt; rocked onto its toes about the ball of it
    const ball = sum(ankle, mul(fwd, 7), [0, 0, -7]);
    const fF: V3 = [fwd[0] * Math.cos(toe), fwd[1] * Math.cos(toe), -Math.sin(toe)];
    const fU: V3 = [fwd[0] * Math.sin(toe), fwd[1] * Math.sin(toe), Math.cos(toe)];
    const fL = cross([0, 0, 1], fwd);
    const heelAt = add(sub(ankle, mul(fU, 7)), mul(fF, 0));
    const O = framed(toe > 0 ? heelAt : sub(ankle, [0, 0, 7]), fF, fL, fU);
    const G = framed(toe > 0 ? sum(heelAt, mul(fF, 7)) : ball, fwd, fL, [0, 0, 1]);
    box(pB, pc + 'f', O, [0.6, 0, 3.8], [7.4, 5.4, 3.8], 2.8, { blend: 0 });
    ell(pA, pc + 'f2', O, [4.6, 0, 4.4], [6.4, 5.9, 4.6], { blend: 0, cut: [[[-1, 0, 0], [1.6, 0, 0]]] });
    ell(pB, pc + 'f3', G, [2.6, 0, 1.6], [7.2, 5.8, 5.4], { blend: 0, cut: [[[-1, 0, 0], [-0.4, 0, 0]]] });
    ell(pA, pc + 'f4', G, [6.8, 0, 1.0], [6.4, 5.0, 4.2], { blend: 0, cut: [[[-1, 0, 0], [5.0, 0, 0]]] });
  }

  // =============================================================================================
  // HIS TRUNK: mail under all; a fauld of three lames, each over the next; a plackart over his belly; a deep breastplate with a keel
  const { hips, waist, chest, head } = J;
  const b = Q.breath;
  ell(mail, 'mail', hips, [0, 0, 47], [12, 15.5, 10]);
  ell(mail, 'mail', waist, [0, 0, 57], [12, 15, 10]);
  lame(pA, 'fauld3', hips, [0.4, 0, 0], [15.2, 20], 41.5, 47.5);
  lame(pB, 'fauld2', hips, [0.4, 0, 0], [14.7, 19], 46.6, 52);
  lame(pA, 'fauld1', hips, [0.4, 0, 0], [14.0, 17.8], 51.2, 56.4);
  lip(worn, 'fauld3', hips, [0.4, 0, 41.8], [14.9, 19.6], 0.95, 0, 360, 22);
  for (let i = 0; i < 14; i++) { const g = (i / 14) * 360 * D; rivet('fauld2', hips, [0.4 + Math.cos(g) * 14.9, Math.sin(g) * 19.2, 49.6]); }
  lame(strap, 'belt', waist, [0.4, 0, 0], [14.8, 18.2], 55.4, 59.4);
  box(worn, 'buckle', waist, [15.2, 0, 57.4], [1.3, 3.4, 2.9], 0.8, { blend: 0 });
  box(dark, 'buckle2', waist, [16.2, 0, 57.4], [0.7, 1.7, 1.2], 0.3, { blend: 0 });
  ell(pB, 'plack', waist, [0.6, 0, 64 + b * 0.5], [14.2, 18.2, 11], { blend: 0, cut: [[[0, 0, -1], [0, 0, 58.6]]] });
  ell(pA, 'breast', chest, [1.4, 0, 76 + b], [16.4 + b * 0.4, 22, 16], { tag: 'breast', blend: 1, cut: [[[0.35, 0, -1], [15, 0, 65]]] });
  for (const s of [1, -1]) ell(pA, 'breast', chest, [8.5, s * 8.6, 79 + b], [9.4, 10, 9], { tag: 'breast', blend: 3 });
  rod(pA, 'breast', chest, [16.6, 0, 86 + b], [18.6, 0, 70 + b], 1.4, 1.8, { tag: 'breast', blend: 2.4 });
  // (dents beaten into it, and never beaten out)
  ell(pA, 'breast', chest, [19, -10, 76], [3.4, 3.8, 3], { carve: true, blend: 1.6 });
  ell(pA, 'breast', chest, [17.4, 12.5, 84], [2.8, 3.2, 3.4], { carve: true, blend: 1.4 });
  lip(worn, 'breast', chest, [1.2, 0, 63.6 + b], [15.6, 19.4], 1.05, -90, 90, 12);
  for (const s of [1, -1]) for (const [f, l, u] of [[16.6, 6.5, 66.6], [13, 13.5, 66.6], [15.6, 12, 88]] as const) if (u < 80) rivet('breast', chest, [f, s * l, u + b], 1.1);
  ell(pC, 'back', chest, [-4, 0, 75 + b], [13.4, 21, 17], { blend: 0, cut: [[[1, 0, 0], [-4, 0, 0]]] });
  for (const s of [1, -1]) ell(pC, 'back', chest, [-8, s * 8.4, 80 + b], [9.4, 10.4, 11], { blend: 3 });
  // his gorget: two lames round his neck, his head sunk in them
  lame(pB, 'gorget', chest, [3.2, 0, 0], [13.6, 15], 85 + b, 89.6 + b);
  lame(pA, 'gorget2', chest, [4.4, 0, 0], [11.6, 12.4], 88.8 + b, 93.6 + b);
  lip(worn, 'gorget2', chest, [4.4, 0, 93.6 + b], [11.2, 12], 1.05, 0, 360, 16);
  rod(mail, 'neck', head, [3, 0, 82], [9, 0, 94], 7, 6.4);

  // =============================================================================================
  // HIS HEAD: a skull, deep in a great horned helm
  // the helm: a deep bowl, its face cut open; a heavy brow, a short nasal, cheeks that come forward past his jaw; a keel over its crown
  const HC: V3 = [10.4, 0, 101];
  ell(pB, 'helm', head, HC, [12.6, 11.6, 13], { tag: 'dome', cut: [[[0, 0, -1], [0, 0, 87.6]]] });
  for (const s of [1, -1]) box(pB, 'helm', head, [14.8, s * 10.0, 94], [6.0, 1.7, 7.4], 1.8, { blend: 2 });
  box(pB, 'helm', head, [24.4, 0, 95.4], [10.6, 8.6, 9.2], 3.0, { carve: true, blend: 0.6 });
  lip(worn, 'brow', head, [10.4, 0, 104.4], [13.4, 12.2], 1.5, -72, 72, 12);
  rod(worn, 'brow', head, [23.6, 0, 106], [24.4, 0, 101.4], 1.7, 1.0);
  for (const s of [1, -1]) rod(worn, 'brow', head, [19.6, s * 10.2, 101.6], [19.4, s * 9.6, 87.6], 1.1, 1.1, { tag: 'lip' });
  lip(worn, 'helmrim', head, [10.2, 0, 88.2], [12.2, 11.4], 1.2, 62, 298, 14);
  { const p = (g: number): V3 => [10.4 + Math.cos(g * D) * 12.8, 0, 101 + Math.sin(g * D) * 13.2]; for (let g = 20; g < 180; g += 20) rod(pA, 'keel', head, p(g), p(g + 20), 1.7, 1.7, { blend: 0.4 }); }
  for (const g of [-56, -28, 28, 56, 90, 120, 150, 180, 210, 240, 270]) rivet('helm', head, [10.4 + Math.cos(g * D) * 13.4, Math.sin(g * D) * 12.4, Math.abs(g) < 60 ? 107 : 91.6], 0.95);
  ell(dark, 'void', head, [11.4, 0, 97], [10.6, 9.6, 10.4], { cut: [[[1, 0, 0], [15.6, 0, 0]]] });
  // the skull: a broad brow, hollow cheeks, a nose's hole, his teeth, a jaw that hangs when he roars
  ell(bone, 'skull', head, [14.8, 0, 99.6], [8.6, 8.0, 7.6], { tag: 'skull' });
  for (const s of [1, -1]) ell(bone, 'skull', head, [19.4, s * 5.0, 95.6], [3.2, 2.4, 1.9], { tag: 'skull', blend: 1.4 });
  box(bone, 'skull', head, [19.4, 0, 92.6], [3.6, 4.0, 2.0], 1.2, { tag: 'teeth', blend: 0.8 });
  const jaw = Q.jaw * 5;
  box(bone, 'jaw', head, [18.0 - jaw * 0.3, 0, 88.6 - jaw], [4.6, 4.6, 1.9], 1.4, { tag: 'teeth', blend: 0 });
  for (const s of [1, -1]) rod(bone, 'jaw', head, [12.4, s * 5.4, 95], [15.4, s * 4.6, 88.8 - jaw], 1.5, 1.4, { tag: 'skull', blend: 0.6 });
  for (const s of [1, -1]) ell(bone, 'skull', head, [22.6, s * 3.7, 99.0], [4.6, 2.9, 2.7], { carve: true, blend: 0.3 });
  ell(bone, 'skull', head, [23.6, 0, 95.4], [2.2, 1.2, 1.7], { carve: true, blend: 0.2 });
  for (const s of [1, -1]) ell(dark, 'socket', head, [17.8, s * 3.7, 99.0], [1.8, 2.9, 2.7]);
  const eyes: V3[] = [];
  if ((Q.cold ?? 0) < 104) for (const s of [1, -1]) { const e: V3 = [20.6, s * 3.6, 98.8]; ell(fire, 'eye', head, e, [1.7, 1.7, 1.5], { blend: 0 }); eyes.push(head.at(e)); }
  // his horns: out from the sides of the helm, forward a little, and up
  for (const s of [1, -1]) {
    const H: V3[] = [[10, 8, 105], [11.4, 16.5, 105.6], [13, 24, 109.4], [14, 28, 117], [13.4, 28, 125.6], [11.4, 25.4, 133]];
    const R = [4.6, 4.4, 3.8, 3.0, 2.0, 0.5];
    for (let i = 0; i < 5; i++) rod(horn, 'horn' + s, head, [H[i][0], s * H[i][1], H[i][2]], [H[i + 1][0], s * H[i + 1][1], H[i + 1][2]], R[i], R[i + 1], { tag: 'horn' + i, blend: 0.8 });
    const hf = limb(head.at([H[1][0], s * 13.6, 105.4]), head.at([10, s * 9, 105]), head.way([1, 0, 0]));
    lip(worn, 'horncollar' + s, hf, [0, 0, 0], [4.8, 4.8], 1.3, 0, 360, 10);
  }

  // =============================================================================================
  // HIS ARMS, his pauldrons, his hands
  const maul = J.maul;
  let spikeAt: V3 = [0, 0, 0];
  let hangWay: V3 = [1, 0, 0];
  let domeAt: V3 = [0, 0, 0];
  for (const s of [1, -1] as const) {
    const sd = s > 0 ? 'L' : 'R';
    const { top, elbow, wrist, fist } = J.arm[s];
    const ua = norm(sub(elbow, top));
    const fa = norm(sub(wrist, elbow));
    const U = limb(top, elbow, chest.way([1, 0, 0]));
    const eb = norm(sub(elbow, lerp3(top, wrist, 0.5)), chest.way([-1, 0, 0]));
    const N = limb(elbow, wrist, eb);
    rod(mail, 'arm' + sd, U, [0, 0, 0], [0, 0, -ARM_UP], 6.6, 5.0);
    rod(pA, 'arm' + sd, U, [0, 0, -9], [0, 0, -ARM_UP + 6], 7.4, 6.4);
    lip(worn, 'arm' + sd, U, [0, 0, -ARM_UP + 5.4], [6.5, 6.5], 0.95, 0, 360, 12);
    // the couter: a cop over his elbow, pointed behind, a wing to the outside
    ell(pC, 'elbow' + sd, N, [0.8, 0, 0], [7.4, 6.9, 7], { blend: 0 });
    rod(worn, 'elbow' + sd, N, [6.4, 0, 0.4], [11.6, 0, 1.6], 2.6, 0.5, { blend: 1 });
    // the vambrace: flaring to a cuff over his wrist
    const foreL = len(sub(wrist, elbow));
    rod(pB, 'fore' + sd, N, [0, 0, -5], [0, 0, -foreL + 4], 6.9, 5.6, { cut: [[[0, 0, 1], [0, 0, -4]], [[0, 0, -1], [0, 0, -foreL + 3]]] });
    rod(pA, 'cuff' + sd, N, [0, 0, -foreL + 7.4], [0, 0, -foreL + 1.2], 5.6, 7.4, { blend: 0, cut: [[[0, 0, 1], [0, 0, -foreL + 7]], [[0, 0, -1], [0, 0, -foreL + 0.4]]] });
    lip(worn, 'cuff' + sd, N, [0, 0, -foreL + 0.8], [6.9, 6.9], 0.95, 0, 360, 14);
    for (const g of [30, 110, 190, 270]) rivet('fore' + sd, N, [Math.cos(g * D) * 6.6, Math.sin(g * D) * 6.6, -foreL + 10.6]);
    // (his wrist: mail, thinner than the cuff it comes out of)
    me.cone(mail, 'wrist' + sd, add(wrist, mul(fa, -4)), add(wrist, mul(fa, 2)), 4.2, 3.9, 0.4, opts(N, {}));

    // THE PAULDRON: a great round dome, going with his arm as far as a strapped plate does; two lames under it down his arm; a rolled
    // edge, rivets, a haute-piece toward his neck; its spike
    const rest: V3 = chest.way(norm([0.05, s * 0.32, -0.95]));
    const k = 0.3;
    const [pf, pl, pu] = [chest.way([1, 0, 0]), chest.way([0, 1, 0]), chest.way([0, 0, 1])].map((v) => turned(v, rest, ua, k)) as unknown as [V3, V3, V3];
    const tilt = s * 16 * D;
    const G = framed(add(top, mul(chest.way([0, s, 0]), 1.5)), pf, add(mul(pl, Math.cos(tilt)), mul(pu, -Math.sin(tilt))), add(mul(pu, Math.cos(tilt)), mul(pl, Math.sin(tilt))));
    const over: More = { blend: 0 };
    lame(pB, 'pl3' + sd, G, [0, s * 3.4, 0], [11.4, 10.6], -10.4, -5);
    lame(pA, 'pl2' + sd, G, [0, s * 3.0, 0], [13.2, 12.4], -6.2, -1);
    lip(worn, 'pl3' + sd, G, [0, s * 3.4, -10.2], [11.0, 10.2], 0.9, 0, 360, 16);
    ell(pC, 'pl1' + sd, G, [0, s * 2.4, -1], [15.2, 14.8, 14.2], { ...over, cut: [[[0, 0, -1], [0, 0, -2]]] });
    lip(worn, 'pl1' + sd, G, [0, s * 2.4, -1.8], [15.2, 14.8], 1.35, 0, 360, 22);
    lip(worn, 'pl1' + sd, G, [0, s * 2.4, 7.2], [12.6, 12.3], 0.7, 0, 360, 20);
    for (let i = 0; i < 12; i++) { const g = i * 30 * D; rivet('pl1' + sd, G, [Math.cos(g) * 15.1, s * 2.4 + Math.sin(g) * 14.7, 2.4], 1.15); }
    ell(pC, 'pl1' + sd, G, [12.5, s * 8, 6.8], [3.2, 3.4, 2.6], { carve: true, blend: 1.4 });
    // (the spike: a square-set iron thorn on a boss, up and a little out)
    const sp0: V3 = [-0.5, s * 6, 11.4];
    lip(worn, 'spike' + sd, G, [sp0[0], sp0[1], sp0[2] + 1.0], [5, 5], 1.3, 0, 360, 10);
    rod(blackB, 'spike' + sd, G, sp0, [-2.2, s * 11.6, 30], 4.8, 0.5, { tag: 'spike', blend: 0 });
    if (s > 0) { spikeAt = G.at([1.6, 7.6, 17]); domeAt = G.at([0, 2.4, 0]); hangWay = norm(add(mul(chest.way([1, 0, 0]), 1), mul(chest.way([0, 1, 0]), 0.22))); hangWay = norm([hangWay[0], hangWay[1], 0]); }

    // HIS HAND: plate over the back of it, bone fingers closed round what it holds, one by one, his thumb over them
    const held = s > 0 && Q.two <= 0.5 ? ((Q.great ?? 0) > 0.5 ? Q.greatWay : (Q.irons ?? 0) > 0.5 ? Q.ironsWay : undefined) : undefined;
    const own = s > 0 ? Q.handLWay : Q.handR ? Q.handRWay : undefined;
    const tool = own ? norm(own) : held ? norm(held) : s < 0 || Q.two > 0.5 ? norm(Q.haft) : norm(cross([0, 0, 1], sub(fist, wrist)), [0, 1, 0]);
    const rs = own ? 2.4 : s < 0 || Q.two > 0.5 ? 2.7 : 1.9;
    const dW = sub(fist, wrist);
    const ah = norm(dW);
    let ax = sub(dW, mul(tool, dot(dW, tool)));
    ax = len(ax) < 0.8 ? squared(chest.way([1, 0, 0]), tool, [0, 0, 1]) : norm(ax);
    const qz = s > 0 ? norm(cross(ax, tool)) : norm(cross(tool, ax));
    const X = framed(fist, ax, tool, qz);
    const M = framed(wrist, ah, squared(tool, ah, chest.way([0, 0, 1])), cross(ah, squared(tool, ah, chest.way([0, 0, 1]))));
    const pz = dot(cross(ah, squared(tool, ah, [0, 0, 1])), qz) > 0 ? -1 : 1;
    box(pA, 'hand' + sd, M, [3.6, 0.6, pz * 2.4], [4.4, 5.8, 2.6], 1.9, { blend: 0 });
    box(pA, 'hand' + sd, X, [-3.8, 0.2, -0.6], [2.8, 5.2, 2.4], 1.6, { blend: 1 });
    [-4.4, -1.5, 1.5, 4.4].forEach((y, i) => {
      const rf = i === 0 ? 1.35 : 1.6;
      const R = rs + rf + 0.1;
      const p = [-95, -40, 25, 90, 140].map((g): V3 => [R * Math.cos(g * D), y, R * Math.sin(g * D)]);
      ell(worn, 'knuck' + sd + i, X, [0.2, y, -(rs + 2.2)], [2.1, 1.45, 1.7], { blend: 0 });
      for (let j = 0; j < 4; j++) rod(bone, 'finger' + sd + i, X, p[j], p[j + 1], rf * (1 - j * 0.06), rf * (0.94 - j * 0.06), { blend: 0.2 });
    });
    rod(bone, 'thumb' + sd, X, [-3.6, 5.0, 2.0], [-0.4, 4.0, rs + 2.9], 1.9, 1.7, { blend: 0.3 });
    rod(bone, 'thumb' + sd, X, [-0.4, 4.0, rs + 2.9], [2.6, 1.6, rs + 2.9], 1.7, 1.3, { blend: 0.3 });
  }

  // =============================================================================================
  // THE CAPE: heavy cloth hung from under his pauldrons and across his back. Each fold of it falls from where it hangs, a length at a
  // time, left behind by `swing`, and is laid OUT OF HIM wherever he is (his own solids asked, art/brute2_sculpt.ts kiltTongues' way)
  const body = me.prims.filter((p) => !p.carve && !/^(spike|horn|brow|keel|thumb|finger|knuck|eye|skull|jaw|void|socket)/.test(p.piece));
  const rope: V3[][] = [];
  if (!capeless) {
    const inHim = (q: V3): number => { let d = Infinity; for (const p of body) { const x = primDist(p, q); if (x < d) d = x; } return d; };
    const plates = body.filter((p) => /^pl\d/.test(p.piece));
    const COLS = 13;
    const ROWS = 10;
    const back = J.hips.way([-1, 0, 0]);
    const bw = norm([back[0], back[1], 0], [-1, 0, 0]);
    const lw = norm(cross(bw, [0, 0, 1]), [0, 1, 0]);
    const left = dot(lw, chest.way([0, 1, 0])) > 0 ? lw : mul(lw, -1);
    const CLEAR = 4.6;
    for (let i = 0; i < COLS; i++) {
      const w = (i / (COLS - 1)) * 2 - 1;
      let at0 = chest.at([-7.5 - 8.5 * (1 - w * w), w * 21.5, 88 + b + 5 * w * w - 1.5 * w ** 4]);
      // (where it hangs, too: pressed back by a pauldron drawn back into it)
      for (let pass = 0; pass < 6; pass++) { let d = Infinity; for (const p of plates) d = Math.min(d, primDist(p, at0)); if (d >= 2.4) break; at0 = add(at0, mul(norm(add(bw, [0, 0, 0.5])), 2.6 - d)); }
      const LONG = 80 - 2 * w * w + (hash(i, 3, 61) - 0.5) * 14;
      const seg = LONG / ROWS;
      const path: V3[] = [at0];
      let v: V3 = norm(sum([0, 0, -1], mul(bw, 0.35)));
      for (let r = 0; r < ROWS; r++) {
        const j = (r + 1) / ROWS;
        const fold = (i % 2 ? 1 : -1) * 0.1 * j;
        const want = norm(sum([0, 0, -1], mul(bw, 0.16 + fold), mul(left, w * 0.26), mul(lerp3(Q.swing, Q.swingLow ?? Q.swing, j), j), mul(bw, 0.07 * j * Math.sin(2 * Math.PI * ((Q.wave ?? 0) - j * 0.9 + i * 0.09)))));
        v = norm(lerp3(v, want, 0.55), want);
        let q = add(path[r], mul(v, seg));
        for (let pass = 0; pass < 28; pass++) {
          const d = inHim(q);
          if (d >= CLEAR && q[2] >= 2.2) break;
          if (d < CLEAR) {
            const e = 0.4;
            const g: V3 = [inHim([q[0] + e, q[1], q[2]]) - d, inHim([q[0], q[1] + e, q[2]]) - d, inHim([q[0], q[1], q[2] + e]) - d];
            // (out of him the way he is nearest, and always a little behind him: it never comes round before his legs)
            q = add(q, mul(norm(add(norm(g, bw), mul(bw, 1.5)), bw), CLEAR - d + 0.2));
          }
          if (q[2] < 2.2) q = [q[0] + bw[0] * (2.2 - q[2]) * 0.6, q[1] + bw[1] * (2.2 - q[2]) * 0.6, 2.2];
          q = add(path[r], mul(norm(sub(q, path[r])), seg));
        }
        // (last, clear of him whatever its length: heavy cloth gives a little before it goes through a leg)
        for (let pass = 0; pass < 16; pass++) {
          const d = inHim(q);
          if (d >= 4.1) break;
          const e = 0.4;
          const g: V3 = [inHim([q[0] + e, q[1], q[2]]) - d, inHim([q[0], q[1] + e, q[2]]) - d, inHim([q[0], q[1], q[2] + e]) - d];
          q = add(q, mul(norm(add(norm(g, bw), mul(bw, 2.6)), bw), 4.4 - d));
          if (q[2] < 2.2) q = [q[0], q[1], 2.2];
        }
        path.push(q);
      }
      rope.push(path);
    }
    if ((Q.apart ?? 0) > 0) { const down = capeDown(rope, Q.apart as number); down.forEach((q, i) => (rope[i] = q)); }
    const all = frame((q) => q);
    // (gathered along its top in a thick roll of cloth, clasped to him at both ends)
    for (let i = 0; i + 1 < COLS; i++) me.cone(cape, 'collar', rope[i][0], rope[i + 1][0], 2.6, 2.6, 0.8, opts(all, {}));
    // (and hung in two slack folds between his shoulders, under the roll)
    for (const [row, deep] of [[1, 2.6]] as const) for (let i = row; i + 1 < COLS - row; i++) { const sag = (j: number): V3 => { const w = (j / (COLS - 1)) * 2 - 1; const k = Math.max(0, Math.min(1, 0.95 - 1.15 * Math.abs(w))); return add(lerp3(rope[j][row - 1], rope[j][row], k), mul(bw, 1.3)); }; me.cone(cape, 'cape', sag(i), sag(i + 1), deep, deep, 2.6, opts(all, {})); }
    for (let i = 0; i < COLS; i++) for (let r = 0; r < ROWS; r++) {
      const last = r === ROWS - 1;
      const thick = i % 2 ? 2.5 : 1.3;
      me.cone(cape, 'cape', rope[i][r], rope[i][r + 1], thick, last ? 0.7 : thick, 0.8, opts(all, { tag: r ? '' : 'top' }));
      if (i + 1 < COLS) {
        me.tri(cape, 'cape', rope[i][r], rope[i][r + 1], rope[i + 1][r], 1.5, 0.8, opts(all, { tag: r ? '' : 'top' }));
        if (!last || hash(i, 9, 61) < 0.35) me.tri(cape, 'cape', rope[i + 1][r + 1], rope[i][r + 1], rope[i + 1][r], 1.5, 0.8, opts(all, { tag: r ? '' : 'top' }));
      }
    }
  }

  // =============================================================================================
  // THE MAUL: a square block of black iron as big as his chest, bound at both ends, its rune in every face; the haft through it, wound where he holds it
  rod(haft, 'haft', maul, [0, 0, 0], [0, 0, MAUL], 2.7, 2.9);
  ell(worn, 'butt', maul, [0, 0, -1.6], [3.9, 3.9, 3.2], { blend: 0 });
  for (const u of [42.5, MAUL - MAUL_HEAD[2] - 2.4]) lip(worn, 'haftband', maul, [0, 0, u], [3.0, 3.0], 1.3, 0, 360, 8);
  const [MS, MA, MU] = MAUL_HEAD;
  // (its middle, narrower, his rune broad in both its sides; its two striking ends flared, each a heavy square block bound in iron, bevelled)
  box(maulM, 'maul', maul, [0, 0, MAUL], [MS - 6, MA - 2.4, MU - 1.8], 1.2, { tag: 'mid', blend: 0 });
  for (const e of [1, -1]) {
    box(blackB, 'maulend', maul, [e * (MS - 4.6), 0, MAUL], [4.6, MA, MU], 2.6, { tag: 'end', blend: 0 });
    box(worn, 'maulband', maul, [e * (MS - 8.6), 0, MAUL], [1.5, MA + 0.7, MU + 0.7], 0.9, { blend: 0 });
    for (const y of [1, -1]) for (const z of [1, -1]) rivet('maulend', maul, [e * MS, y * (MA - 4), MAUL + z * (MU - 4)], 1.5);
  }
  box(worn, 'maulcap', maul, [0, 0, MAUL + MU], [5.5, 5.5, 2.2], 1.2, { blend: 0 });
  box(worn, 'maulcap', maul, [0, 0, MAUL - MU - 0.4], [5, 5, 2.4], 1.2, { blend: 0 });

  // =============================================================================================
  // THE RING OF KEYS, as big as a plate: hung by a link from his left pauldron's spike, lying down the front of the dome; or in his fist
  let keysAt: V3 = [0, 0, 0];
  let ringAt: { c: V3; nrm: V3; down: V3; side: V3 } | null = null;
  {
    const inHand = Q.keys === 'hand';
    const down = norm(add([0, 0, -1], mul(Q.keySwing, 1)));
    let c: V3;
    let nrm: V3;
    if (inHand) {
      const g = J.arm[1].fist;
      nrm = norm([chest.way([1, 0, 0])[0], chest.way([1, 0, 0])[1], 0]);
      c = add(g, mul(down, RING * (Q.keysBig ?? 1)));
    } else {
      nrm = hangWay;
      c = sum([domeAt[0], domeAt[1], domeAt[2]], mul(hangWay, 18.6), [0, 0, 0.5]);
      // (they hang free: his own arm coming by, or his breast as he bows, pushes them aside, and never goes through them)
      const by = me.prims.filter((p) => /^(armL|foreL|cuffL|elbowL|handL|wristL|breast|plack|legLt|pl1L)/.test(p.piece) && !p.carve);
      const acr = norm(cross(down, nrm));
      const pts: V3[] = [];
      for (let i = 0; i < 12; i++) { const g = (i / 12) * 2 * Math.PI; pts.push(add(mul(acr, Math.cos(g) * RING), mul(down, Math.sin(g) * RING))); }
      for (const [g, long] of [[-54, 15], [-27, 19], [2, 27], [30, 18], [56, 14]] as const) for (const u of [0.35, 0.7, 1]) pts.push(add(mul(acr, Math.sin(g * D) * (RING + long * u * 0.3)), mul(down, Math.cos(g * D) * RING + long * u)));
      const aside = norm(add(hangWay, mul(chest.way([0, 1, 0]), 0.35)));
      let off = 0;
      const near = (o: number): number => { let d = 9; for (const q of pts) { const w = sum(c, q, mul(aside, o)); for (const p of by) d = Math.min(d, primDist(p, w)); } return d; };
      while (off < 26 && near(off) < 3.4) off += 1.2;
      c = add(c, mul(aside, off));
      const topAt = sum(c, [0, 0, RING]);
      const A = across(norm(sub(spikeAt, topAt)));
      const n = 4;
      const lift = (t: number): V3 => sum(lerp3(topAt, spikeAt, t), mul(hangWay, Math.sin(Math.PI * t) * 3.4), [0, 0, Math.sin(Math.PI * t) * 3.4]);
      for (let i = 0; i < n; i++) me.cone(worn, 'link' + i, lift(i / n), lift((i + 0.72) / n), i % 2 ? 1.5 : 1.15, i % 2 ? 1.5 : 1.15, 0, opts(frame((q) => q), {}));
      const S = framed(spikeAt, A[0], A[1], norm(sub(spikeAt, topAt)));
      void S;
    }
    keysAt = add(c, mul(down, 16 * (Q.keysBig ?? 1)));
    const side = norm(cross(down, nrm));
    const big = Q.keysBig ?? 1;
    const RR = RING * big;
    ringAt = { c, nrm, down, side };
    const K = framed(c, nrm, side, mul(down, -1));
    { const p = (i: number): V3 => [0, Math.cos((i / 18) * 2 * Math.PI) * RR, Math.sin((i / 18) * 2 * Math.PI) * RR]; for (let i = 0; i < 18; i++) rod(worn, 'ring', K, p(i), p(i + 1), 1.35 * big, 1.35 * big, { blend: 0.3 }); }
    // (each key: a bow the ring goes through, a shank, a bit with its wards; THE GREAT KEY in the middle, half as long again)
    const KEYS: readonly (readonly [number, number, number])[] = [[-54, 15, 1.1], [-27, 19, 1.1], [2, 25, 1.65], [30, 18, 1.1], [56, 14, 1.1]];
    KEYS.forEach(([g, long0, big0], i) => {
      if (i === 2 && (Q.great ?? 0) > 0.5) return;
      const long = long0 * big;
      const k = big0 * big;
      const at0: V3 = [i % 2 ? 1.5 : -0.4, Math.sin(g * D) * RR, -Math.cos(g * D) * RR];
      const spread = (inHand ? 0.62 : 0.2) * Math.sin(g * D);
      const Y = framed(K.at(at0), nrm, norm(add(side, mul(down, -spread))), norm(sub(mul(down, -1), mul(side, spread))));
      const R = 2.5 * k;
      const q = (t: number): V3 => [0, Math.cos((t / 8) * 2 * Math.PI) * R, -R * 0.75 + Math.sin((t / 8) * 2 * Math.PI) * R];
      for (let t = 0; t < 8; t++) rod(brass, 'key' + i, Y, q(t), q(t + 1), 0.8 * k, 0.8 * k, { blend: 0.2 });
      rod(brass, 'key' + i, Y, [0, 0, -R * 1.7], [0, 0, -long], 0.95 * k, 0.95 * k, { blend: 0.3 });
      const e = i % 2 ? 1 : -1;
      for (const [u, w] of [[-long + 0.8 * k, 3.4], [-long + 3.6 * k, 2.5]] as const) box(brass, 'key' + i, Y, [0, e * (w * k) / 2, u * 1], [0.9 * k, (w * k) / 2 + 0.5, 0.95 * k], 0.3, { blend: 0.2 });
    });
  }

  // THE GREAT KEY, by itself: a bow like a wheel, a shank as thick as a wrist, a bit of four wards; it burns from the bit up
  let greatTip: V3 = [0, 0, 0];
  if ((Q.great ?? 0) > 0.5) {
    const w = norm(Q.greatWay ?? [1, 0, 0]);
    const [x0, y0] = across(w);
    const g = (Q.greatTurn ?? 0) * D;
    const x = Q.greatY ? norm(cross(Q.greatY, w)) : add(mul(x0, Math.cos(g)), mul(y0, Math.sin(g)));
    const y = cross(w, x);
    const bowAt = Q.keyAt ?? sub(J.arm[1].fist, mul(w, 13 * (Q.greatBig ?? 1)));
    const B = Q.greatBig ?? 1;
    const K = framed(bowAt, x, y, w);
    // (stood in a lock: what is under the floor is not seen)
    const sunk: More['cut'] = Q.keyAt && Q.greatBig ? [[[0, 0, 1], [0, 0, bowAt[2]]]] : [];
    const Rod = (p1: V3, q1: V3, ra: number, rb: number, m: More): void => rod(gm, 'great', K, mul(p1, B), mul(q1, B), ra * B, rb * B, { ...m, cut: sunk });
    const hot = Q.greatHot ?? 0;
    const gm = mat({ ramp: BRASS, paint: (h) => { const u = local(h)[2] / B; const k = hot * 1.3 - (GREAT - u) / GREAT; return k > 0.75 ? FLAME[4] : k > 0.45 ? FLAME[3] : k > 0.2 ? shadeOf(BRASS, h.tone + 1) : null; } });
    const p = (t: number): V3 => [0, Math.cos((t / 12) * 2 * Math.PI) * 8.5, Math.sin((t / 12) * 2 * Math.PI) * 8.5];
    for (let t = 0; t < 12; t++) Rod(p(t), p(t + 1), 2.1, 2.1, { blend: 0.3 });
    for (const t of [1.5, 4.5, 7.5, 10.5]) Rod([0, 0, 0], p(t), 1.2, 1.2, { blend: 0.3 });
    Rod([0, 0, 8], [0, 0, GREAT], 2.5, 2.3, { blend: 0.5 });
    lip(gm, 'great', K, [0, 0, (20.5) * B], [2.6 * B, 2.6 * B], 1.3 * B, 0, 360, 8);
    lip(gm, 'great', K, [0, 0, (GREAT - 17) * B], [2.6 * B, 2.6 * B], 1.2 * B, 0, 360, 8);
    for (const [u, long] of [[GREAT - 1.8, 13], [GREAT - 6.4, 9], [GREAT - 11, 13]] as const) box(gm, 'great', K, [0, (long / 2) * B, u * B], [1.6 * B, (long / 2) * B, 1.8 * B], 0.4, { blend: 0.2, cut: sunk });
    box(gm, 'great', K, [0, 4 * B, (GREAT - 6.4) * B], [1.6 * B, 3.5 * B, 6.4 * B], 0.4, { blend: 0.2, cut: sunk });
    greatTip = K.at([0, 5 * B, (GREAT - 5) * B]);
  }
  // SEVEN SPIKES OF IRON in his fist, torn out from under his cape, burning at their points
  if ((Q.irons ?? 0) > 0.5) {
    const w = norm(Q.ironsWay ?? [0, 0, 1]);
    // (its broad side to the eye, from whichever side he is seen: his wrist turned so)
    const eye = home(norm([1, -1, 0.8]));
    const flat = cross(w, eye);
    const y = len(flat) > 0.2 ? norm(flat) : across(w)[1];
    // (torn iron: dark, a violet edge where the light takes it, only its points still hot from the tearing)
    const sm = me.mat({ ramp: SHARD, paint: (h) => { const u = local(h)[2]; return u > 23 ? FLAME[4] : u > 20 ? FLAME[2] : null; } });
    for (let i = -3; i <= 3; i++) {
      const d = norm(add(w, mul(y, i * 0.17)));
      const [a, b] = across(d);
      const K = framed(add(J.arm[1].fist, mul(y, i * 0.9)), a, b, d);
      rod(sm, 'iron' + i, K, [0, 0, -9], [0, 0, 14], 1.9, 1.8, { blend: 0 });
      rod(sm, 'iron' + i, K, [0, 0, 14], [0, 0, 27 - Math.abs(i)], 1.8, 0.4, { blend: 0 });
    }
  }
  if ((Q.apart ?? 0) > 0) comeApart(me.prims, Q.apart as number);

  if (HANGS_ONLY.on) return { cape: rope, ring: ringAt, spikeAt, joints: J } as unknown as WdDrawn;
  const sc = new Sculpt();
  graft(sc, me, out, [0, 0, 0]);
  // (drawn without its edge first: the dark seams the style draws inside the cape, where one fold stands over the next, are flecks at
  // his size; each is given the cape's own dark, then the edge is drawn round him)
  const d = draw(sc, view, size.ax, size.ay, size, undefined, null);
  {
    const W = size.w;
    const px = d.px.d;
    const ink = [0x0e, 0x0c, 0x24];
    const dk = [[0x4a, 0x0c, 0x24], [0x24, 0x08, 0x18]];
    for (let y = 1; y < size.h - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (d.stuff[k] !== cape || px[k * 4] !== ink[0] || px[k * 4 + 1] !== ink[1] || px[k * 4 + 2] !== ink[2]) continue;
      if ([k - 1, k + 1, k - W, k + W].some((j) => d.stuff[j] !== cape)) continue;
      const c = dk[0];
      px[k * 4] = c[0]; px[k * 4 + 1] = c[1]; px[k * 4 + 2] = c[2];
    }
  }
  if (!Q.rimless) edge(d.px, ENEMY_RIM);
  // (what flies and lies about him, after his edge, so that it gets none of its own: under him only where nothing of him is)
  for (const [list, under] of [[Q.under ?? [], true], [Q.over ?? [], false]] as const) for (const [p, c, n] of list) {
    const [x, y] = d.st.at(out(p));
    const nz = d.st.near(out(p));
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (X < 0 || Y < 0 || X >= size.w || Y >= size.h) continue;
      const k = (Y * size.w + X) * 4;
      // (and what flies behind him is hidden by him)
      if (d.stuff[k >> 2] >= 0 && (under || d.z[k >> 2] > nz + 1)) continue;
      d.px.d[k] = r; d.px.d[k + 1] = g; d.px.d[k + 2] = bl; d.px.d[k + 3] = 255;
    }
  }
  return { ...d, at: (p) => d.st.at(out(p)) as unknown as readonly [number, number], near: (p) => d.st.near(out(p)), eyes, rune: maul.at([0, 0, MAUL]), keys: keysAt, great: greatTip, prims: me.prims, joints: J, cape: rope };
}

/** THE CRACKS in his plate the fire shows through: down the left of his breastplate, and from the brow of his helm; how far a point of the piece is from the nearest. */
const CRACK_B: readonly (readonly [number, number])[] = [[13, 89], [9, 84], [11, 80], [4, 76], [6, 72], [0, 67]];
const CRACK_B2: readonly (readonly [number, number])[] = [[4, 76], [-3, 78], [-7, 74]];
const CRACK_H: readonly (readonly [number, number])[] = [[5, 106], [7, 109], [4, 111.5], [6, 115]];
function crackAt(t: string, f: number, l: number, u: number): number {
  if (t === 'breast' ? f < 6 : f < 8) return 9;
  let best = 9;
  for (const c of t === 'breast' ? [CRACK_B, CRACK_B2] : [CRACK_H]) for (let i = 0; i + 1 < c.length; i++) {
    const [ax, ay] = c[i];
    const [bx, by] = c[i + 1];
    const k = Math.max(0, Math.min(1, ((l - ax) * (bx - ax) + (u - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    best = Math.min(best, Math.hypot(l - ax - (bx - ax) * k, u - ay - (by - ay) * k));
  }
  return best;
}

/** HIS EIGHT SIDES, each truly turned (godot/scripts/baked_figure.gd EIGHT_ORDER): how far he is turned to his left of facing down and to the right. */
export const WD_TURN: Record<string, number> = { front: 45, back: 135, toward: 0, frontL: -45, sideL: -90, backL: -135, away: 180, side: 90 };
