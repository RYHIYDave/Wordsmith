// THE QUARRY GOLEM REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”, the third of them after
// the Brute and his pack leader; his words, 11 Dec 2026: “Find the 10 dumbest looking enemies and upgrade them using our new art
// ruleset”). Behind its switch (Godot: act1/qgolem2.gd), off until his yes: the game's golem is as it was till then. Nothing of the
// game imports this file but its bake and its check.
//
// WHAT WAS WRONG WITH IT (art/floor6_mobs.ts QUARRY_GOLEM): plain square blocks stacked, each ringed in ink (his rule of 24 Oct, “make
// sure the characters don’t just look like circles and squares slapped together”), a square for a fist, seen from two sides and
// flipped for the other two (his rule of 8 Dec, four real paintings for a monster).
//
// THE QUARRY GOLEM (floor 6, the mob of the quarry pits; not the Foreman, the master mason's finished golem, art/foreman_sculpt.ts):
// a hulk of ROUGH-HEWN PALE QUARRY STONE, never finished: blocks split off the bedrock and set one on another by the cult's rune,
// their faces left as the wedges split them, the lines of DRILL HOLES still along their edges where they were split, the marks of the
// pick across them, chipped at every corner. Top-heavy, an ape's build: a great chest and shoulders of three stacked courses, a waist
// that narrows to a wedge of a pelvis, short pillar legs on slab feet set wide, long arms hanging to its knees ending in HUGE FISTS
// (a real fist: the back of the hand, a row of knuckles, four fingers curled into the palm, the thumb across them), a small head sunk
// forward between its shoulders, a heavy brow over two burning slits. Rubble packed into every joint. Iron QUARRY DOGS (the staples
// a quarryman drives across a crack) bind its chest to its shoulders. THE RUNE that holds it together cut deep into the slab of its
// chest, burning pink at its edges and gold at its heart (the art rulebook's Monsters 6, pink is theirs), brighter as it gathers a
// blow. The enemy's one-pixel pink edge. Nothing cyan. Sculpted as the game's newest figures are (dev/sculpt.ts: solids melted into
// each other, each pixel's ray, lit and inked as the style asks), on no other figure's bones.

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, graft } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Its canvas: room for its fists raised over its head and its boulder held up. */
export const QG_CANVAS = { w: 320, h: 300, ax: 160, ay: 232 } as const;
/** Lengths to a tile (a figure's own lengths, the picture's pixels, to a tile: art/foreman_sculpt.ts TILE3). */
export const TILE3 = 39.191835884530846;

// ITS COLOURS: a deeper, rust-stained vein of the quarry's sandstone, warmer and a step darker than the pale floor of the pits it
// walks (the game's own check, 11 Dec 2026: the quarry's pale stone for it was lost against the quarry's pale floor); its shadows cool
export const STONE: Ramp = ['#2a2129', '#4d3e47', '#7a6560', '#a58a70', '#c9ad88'];
/** Its fists: the same stone a touch lighter, so that a fist reads against its own body. */
const FIST: Ramp = ['#30262e', '#56464c', '#846e66', '#b09478', '#d4b892'];
/** The rubble packed in its joints: darker, grittier. */
const RUBBLE: Ramp = ['#241c24', '#3c3038', '#5c4a4c', '#7e6860', '#9c8470'];
/** Iron: the quarry dogs. */
const IRON: Ramp = ['#12121a', '#262634', '#424256', '#6a6a82', '#a6a6be'];
/** The bedrock its boulder is torn from: darker and bluer than its own stone, so the boulder reads apart from it; its split faces fresh. */
const BEDROCK: Ramp = ['#201c28', '#3a3344', '#5c5468', '#857a8c', '#ab9fae'];
const FRESH: Ramp = ['#4a4250', '#6e6470', '#9a8e92', '#c2b6ac', '#e0d6c8'];
/** The rune's fire: pink at its edge burning to gold at its heart. */
export const RUNE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];

// ITS RIG (its own lengths, about the floor point under it: forward, its left, up)
export const PIV: V3 = [0, 0, 34];
const WAIST: V3 = [0, 0, 44];
const NECK: V3 = [6, 0, 70];
const SHOULDER: V3 = [-2, 25, 64];
export const ARM_UP = 24;
/** Elbow to the middle of its fist. */
export const ARM_FORE = 28;
/** Wrist to the middle of its fist. */
const HAND = 7.5;
export const THIGH = 17;
export const SHIN = 16;
const HIP_OUT = 11;

/** ITS POSE: where it stands and how its body is turned; where its fists and its feet are (its own lengths about the floor point under
 *  it). Angles in degrees. */
export interface QgPose {
  breath: number;
  /** Its pelvis moved from where it stands. */
  hip: V3;
  lean: number;
  twist: number;
  roll: number;
  hipLean?: number;
  hipTwist?: number;
  hipRoll?: number;
  headUp: number;
  headTurn: number;
  /** The middles of its fists. */
  handL: V3;
  handR: V3;
  /** Its ankles; how far each foot is rocked onto its toes (0 flat, 1 on its toes). */
  footL: V3;
  footR: V3;
  toeL: number;
  toeR: number;
  kneeL?: V3;
  kneeR?: V3;
  elbowL?: V3;
  elbowR?: V3;
  /** How its rune burns (0 out, 1 at its brightest) and its eyes. */
  glow: number;
  eyes: number;
  /** Its fists' palms turned from facing its middle toward facing down (0 to 1). */
  palmDown?: number;
  /** A boulder in its hands or before it: its middle, its turn (degrees about its left), how far torn up out of the floor (0 to 1). */
  boulder?: { c: V3; spin: number; up: number };
  /** Coming apart as it dies (0 whole, 1 a heap of its stones). */
  burst?: number;
  /** Only its boulder (rolling down its lane: the game's `rolling` list). */
  only?: 'boulder';
  rimless?: boolean;
}

export const QG_STAND: QgPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 14,
  twist: 0,
  roll: 0,
  headUp: 6,
  headTurn: 0,
  handL: [8, 29, 17],
  handR: [8, -29, 17],
  footL: [1, 13.5, 4],
  footR: [-1, -13.5, 4],
  toeL: 0,
  toeR: 0,
  glow: 0.45,
  eyes: 1,
};

/** A joint between two ends `a` and `b` of limbs `la` and `lb` long, bent toward `hint`. */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len3(ab);
  const dir = mul(ab, 1 / (d || 1));
  d = Math.max(Math.abs(la - lb) + 0.5, Math.min(d, la + lb - 0.5));
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  const perp = norm(sub(hint, mul(dir, dot3(hint, dir))));
  return add(add(a, mul(dir, x)), mul(perp, h));
}

/** A turn: pitched forward `lean` about its left, leant over `roll` about its forward, turned `twist` about up (degrees). */
function rotor(lean: number, roll: number, twist: number): (q: V3) => V3 {
  const cl = Math.cos(lean * D);
  const sl = Math.sin(lean * D);
  const cr = Math.cos(roll * D);
  const sr = Math.sin(roll * D);
  const ct = Math.cos(twist * D);
  const st = Math.sin(twist * D);
  return (q: V3): V3 => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    const l2 = q[1] * cr - u1 * sr;
    const u2 = q[1] * sr + u1 * cr;
    return [f1 * ct - l2 * st, f1 * st + l2 * ct, u2];
  };
}
type Seg = (q: V3) => V3;
const HIP_SHARE = { lean: 0.3, twist: 0.4, roll: 0.35 } as const;
type Trunk = Pick<QgPose, 'lean' | 'twist' | 'roll' | 'hip' | 'hipLean' | 'hipTwist' | 'hipRoll'>;
/** ITS BODY IN THREE: its hips, its waist and its chest, each a point of it as it stands, where it is now. */
export function segsOf(Q: Trunk): { hips: Seg; waist: Seg; chest: Seg } {
  const pl = Q.hipLean ?? Q.lean * HIP_SHARE.lean;
  const pt = Q.hipTwist ?? Q.twist * HIP_SHARE.twist;
  const pr = Q.hipRoll ?? Q.roll * HIP_SHARE.roll;
  const rp = rotor(pl, pr, pt);
  const rc = rotor(Q.lean - pl, Q.roll - pr, Q.twist - pt);
  const rw = rotor((Q.lean - pl) * 0.5, (Q.roll - pr) * 0.5, (Q.twist - pt) * 0.5);
  const hips: Seg = (q) => add(add(rp(sub(q, PIV)), PIV), Q.hip);
  return { hips, waist: (q) => hips(add(rw(sub(q, WAIST)), WAIST)), chest: (q) => hips(add(rc(sub(q, WAIST)), WAIST)) };
}
export function trunkOf(Q: Trunk): Seg {
  return segsOf(Q).chest;
}
function axesOf(seg: Seg): { o: V3; f: V3; l: V3; u: V3; back: (p: V3) => V3; way: (v: V3) => V3 } {
  const o = seg([0, 0, 0]);
  const f = sub(seg([1, 0, 0]), o);
  const l = sub(seg([0, 1, 0]), o);
  const u = sub(seg([0, 0, 1]), o);
  return { o, f, l, u, back: (p) => {
    const q = sub(p, o);
    return [dot3(q, f), dot3(q, l), dot3(q, u)];
  }, way: (v) => add(add(mul(f, v[0]), mul(l, v[1])), mul(u, v[2])) };
}
/** The ball of its shoulder at a pose (`s` 1 its left, -1 its right), set in its chest and going with it. */
export function shoulderOf(Q: QgPose, s: number): V3 {
  return trunkOf(Q)([SHOULDER[0], s * SHOULDER[1], SHOULDER[2] + Q.breath * 0.9]);
}
/** The furthest its fist's middle is from its shoulder (its arm straight but for a little). */
export const REACH = ARM_UP + ARM_FORE - 1.2;
/** Its fist held within its arm's reach of its shoulder (never an arm stretched). */
export function inReach(Q: QgPose, s: number, at: V3): V3 {
  const sh = shoulderOf(Q, s);
  const d = sub(at, sh);
  const L = len3(d);
  return L <= REACH ? at : add(sh, mul(d, REACH / L));
}
/** Which way an elbow goes, as an ape's does (its chest's own lengths; `d` the way from its shoulder to its fist). */
const ELBOW_WAYS: readonly (readonly [V3, V3])[] = [
  [[0, 0, -1], [-0.75, 0.55, 0]],
  [[1, 0, 0], [-0.1, 0.6, -0.8]],
  [[0, 0, 1], [0.55, 0.8, 0]],
  [[0, 1, 0], [-0.62, 0, -0.78]],
  [[0, -1, 0], [0.3, 0.72, -0.6]],
  [[-1, 0, 0], [-0.1, 0.72, 0.68]],
];
function elbowWay(d: V3, s: number): V3 {
  const m: V3 = [d[0], d[1] * s, d[2]];
  let w: V3 = [0, 0, 0];
  for (const [a, p] of ELBOW_WAYS) {
    const k = Math.max(0, dot3(m, a));
    w = add(w, mul(p, k * k));
  }
  return [w[0], w[1] * s, w[2]];
}

/** ITS JOINTS AT A POSE (its own lengths): each arm's shoulder, elbow, wrist and fist; each leg's hip, knee and ankle. */
export interface QgJoints {
  arm: Record<1 | -1, { top: V3; elbow: V3; wrist: V3; fist: V3 }>;
  leg: Record<1 | -1, { hip: V3; knee: V3; ankle: V3 }>;
}
export function jointsOf(Q: QgPose): QgJoints {
  const segs = segsOf(Q);
  const C = axesOf(segs.chest);
  const arm = {} as QgJoints['arm'];
  for (const s of [1, -1] as const) {
    const top = shoulderOf(Q, s);
    const fist = inReach(Q, s, s > 0 ? Q.handL : Q.handR);
    const own = s > 0 ? Q.elbowL : Q.elbowR;
    let way = own ? C.way(own) : C.way(elbowWay(norm(sub(C.back(fist), C.back(top)), [0, 0, -1]), s));
    let elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    // (never through its body: an elbow come inside its chest is turned out of it)
    for (let k = 0; k < 4; k++) {
      const e = C.back(elbow);
      if (s * e[1] > 20 || e[2] < 30 || e[2] > 76 || e[0] > 16 || e[0] < -14) break;
      way = add(norm(way), C.way([0, s * 0.8, 0]));
      elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    }
    const wrist = add(fist, mul(norm(sub(elbow, fist)), HAND));
    arm[s] = { top, elbow, wrist, fist };
  }
  const leg = {} as QgJoints['leg'];
  for (const s of [1, -1] as const) {
    const hip = segs.hips([0, s * HIP_OUT, 31]);
    const ankle = s > 0 ? Q.footL : Q.footR;
    const hint = (s > 0 ? Q.kneeL : Q.kneeR) ?? [1, s * 0.25, 0];
    leg[s] = { hip, knee: bend(hip, ankle, THIGH, SHIN, hint), ankle };
  }
  return { arm, leg };
}

/** A frame for the figure: forward, to its left, up, built facing the eye's lower right turned by `yaw` degrees. */
export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}

/** Its boulder's half across (the game's BOULDER_R: 20 of its lengths). */
export const BOULDER_R = 20;

// =================================================================================================
// IT, SCULPTED

/** A STONE (one piece of it, for its coming apart): the prims laid for it, and the middle it turns about. */
interface StoneOf {
  from: number;
  to: number;
  c: V3;
}

/** THE QUARRY GOLEM at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. Also where a point of
 *  it falls on the picture (`at`), and its eyes' and its rune's middles (its own lengths), for their light. */
export function sculptGolem(view: PaintView, pose: Partial<QgPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = QG_CANVAS): Drawn & { at: (p: V3) => [number, number]; eyes: V3[]; rune: V3 } {
  const Q: QgPose = { ...QG_STAND, ...pose };
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const burst = Q.burst ?? 0;
  let eyes: V3[];
  let rune: V3;
  if (burst > 0) {
    // COMING APART: each of its stones sculpted where it was, then thrown and fallen as the rune lets go of it
    const h = new Sculpt();
    const stones: StoneOf[] = [];
    ({ eyes, rune } = body(h, Q, yaw, true, stones));
    if (Q.boulder) boulder(h, Q, yaw, true);
    for (const m of h.mats) sc.mats.push(m);
    stones.forEach((st, n) => {
      const part = new Sculpt();
      part.mats.push(...h.mats);
      for (let i = st.from; i < st.to; i++) part.prims.push(h.prims[i]);
      const { turn, by } = flung(st.c, n, burst, F, L);
      const n0 = sc.prims.length;
      graft(sc, part, turn, by);
      // (graft laid the materials again: point the prims back at the first)
      const k0 = sc.mats.length - h.mats.length;
      for (let i = n0; i < sc.prims.length; i++) {
        const p = sc.prims[i] as unknown as { mat: number; cuts?: { n: V3; o: number }[]; inv?: (v: V3) => V3 };
        if (p.mat >= k0) p.mat -= k0;
        p.cuts = [...(p.cuts ?? []), { n: [0, 0, -1], o: 0 }];
        p.inv = (q: V3): V3 => unturn(q, st.c, n, burst, F, L);
      }
      sc.mats.length = h.mats.length;
    });
  } else if (Q.only === 'boulder') {
    eyes = [];
    rune = [0, 0, 0];
    boulder(sc, Q, yaw, false);
  } else {
    ({ eyes, rune } = body(sc, Q, yaw, false));
    if (Q.boulder) boulder(sc, Q, yaw, false);
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  void L;
  return { ...d, at, eyes, rune };
}

/** Where a stone goes as it comes apart (`n` which stone; `k` 0 whole to 1 lying): out from its middle, up a little and down to the
 *  floor, tumbling. Its turn and its move, as `graft` takes them. */
function flung(c: V3, n: number, k: number, F: V3, L: V3): { turn: (v: V3) => V3; by: V3 } {
  const { R, by } = flight(c, n, k, F, L);
  const o = world(c, F, L);
  return { turn: (v: V3): V3 => R(v), by: sub(add(o, by), R(o)) };
}
function unturn(q: V3, c: V3, n: number, k: number, F: V3, L: V3): V3 {
  const { Ri, by } = flight(c, n, k, F, L);
  const o = world(c, F, L);
  return add(Ri(sub(sub(q, by), o)), o);
}
const world = (c: V3, F: V3, L: V3): V3 => add(add(mul(F, c[0]), mul(L, c[1])), [0, 0, c[2]]);
function flight(c: V3, n: number, k: number, F: V3, L: V3): { R: (v: V3) => V3; Ri: (v: V3) => V3; by: V3 } {
  // (out from the middle of its chest, more the higher it was; falling to the floor as a thrown thing does)
  const out = norm([c[0] - 2, c[1], 0], [Math.cos(n * 2.4), Math.sin(n * 2.4), 0]);
  const spread = 6 + hash(n, 3, 9) * 12 + c[2] * 0.12;
  const e = Math.min(1, k);
  // (more forward than to its sides, so that it comes down in a heap where it stood, not in a line)
  const f = out[0] * spread * e + 8 * e;
  const l = out[1] * spread * 0.55 * e;
  const lift = Math.sin(Math.min(1, e * 1.6) * Math.PI * 0.5) * (3 + hash(n, 5, 2) * 4) * (1 - e);
  // (down to where it lies: its middle near the floor, its height lost as it falls)
  const rest = 4 + hash(n, 7, 3) * 5;
  const u = -(c[2] - rest) * (e * e) + lift;
  const by = add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  // (tumbling about a way across its flight)
  const ax = norm(cross([out[0], out[1], 0], [0, 0, 1]), [0, 1, 0]);
  const axW = norm(add(mul(F, ax[0]), mul(L, ax[1])));
  const ang = e * (40 + hash(n, 11, 4) * 70) * D * (hash(n, 13, 5) < 0.5 ? 1 : -1);
  const rot = (a: number) => (v: V3): V3 => {
    const cs = Math.cos(a);
    const sn = Math.sin(a);
    return add(add(mul(v, cs), mul(cross(axW, v), sn)), mul(axW, dot3(axW, v) * (1 - cs)));
  };
  return { R: rot(ang), Ri: rot(-ang), by };
}

/** ITS BODY sculpted into `sc` at pose `Q`; the middles of its eyes and its rune (its own lengths). With `stones`, each of its stones
 *  is noted as it is laid (for its coming apart). */
function body(sc: Sculpt, Q: QgPose, yaw: number, noFloor: boolean, stones?: StoneOf[]): { eyes: V3[]; rune: V3 } {
  const { F, L, P } = frameOf(yaw);
  const b = Q.breath;
  const segs = segsOf(Q);
  const T = segs.chest;
  const J = jointsOf(Q);
  const ch = Math.cos(-Q.headUp * D);
  const shh = Math.sin(-Q.headUp * D);
  const cht = Math.cos(Q.headTurn * D);
  const sht = Math.sin(Q.headTurn * D);
  const headRot = (q: V3): V3 => {
    const f1 = q[0] * ch + q[2] * shh;
    const u1 = -q[0] * shh + q[2] * ch;
    return [f1 * cht - q[1] * sht, f1 * sht + q[1] * cht, u1];
  };
  const H = (q: V3): V3 => T(add(headRot(sub(q, NECK)), NECK));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const back = (w: V3): V3 => [dot3(w, F), dot3(w, L), w[2]];
  const cut = (m: Record<string, unknown> = {}): Record<string, unknown> => (noFloor ? { ...m } : { ...m, cuts: [{ n: [0, 0, -1] as V3, o: 0 }] });
  // (a point of it as painted, back where it was on it before it came apart)
  const unfall = (h: Hit, p: V3): V3 => {
    const inv = (h.prim as unknown as { inv?: (v: V3) => V3 }).inv;
    return inv ? inv(p) : p;
  };
  /** Where a pixel of a block is on that block: across its own three ways, from its middle. */
  const onBlock = (h: Hit): V3 => {
    // (its own middle and ways go with it as it is flung: the point as it is, not as it was)
    const pr = h.prim as unknown as { c?: V3; a?: V3; b?: V3; axes?: readonly [V3, V3, V3] };
    const p = h.p;
    if (pr.axes && pr.c) {
      const v = sub(p, pr.c);
      return pr.axes.map((a) => dot3(v, a) / (len3(a) || 1)) as unknown as V3;
    }
    if (pr.a && pr.b) {
      const v = sub(p, pr.a);
      const along = norm(sub(pr.b, pr.a));
      return [dot3(v, along), dot3(v, norm(cross(along, [0, 0, 1]), [0, 1, 0])), 0];
    }
    return sub(p, pr.c ?? [0, 0, 0]);
  };
  const SEGS = { chest: axesOf(T), waist: axesOf(segs.waist), hips: axesOf(segs.hips) };

  // HOW A ROUGH-HEWN BLOCK IS LAID: a block with its corners knocked off at random depths (as a wedge and a pick leave a split stone),
  // its edges a little rounded, melted a little into what it is set on; its faces scored by the pick and, along an edge, the half
  // drill holes where it was split off the bedrock (`drill`: which of its own ways that edge runs along, and on which side).
  let seed = 1;
  const hewn = (mat: number, piece: string, c: V3, ax: readonly [V3, V3, V3], round: number, blend: number, tag: string, chipK = 0.32, drill?: { along: number; side: V3 }): void => {
    const u = ax.map((a) => norm(a)) as unknown as readonly [V3, V3, V3];
    const hl = ax.map((a) => len3(a));
    const cuts: { n: V3; o: number }[] = noFloor ? [] : [{ n: [0, 0, -1], o: 0 }];
    const s0 = seed++;
    for (let i = 0; i < 8; i++) {
      const sg = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      const r = hash(s0, i, 3);
      if (r < 0.25) continue;
      // (each chip its own slant: the corner's way, pulled toward one of its faces)
      const tilt = [1 + hash(s0, i, 5) * 0.8, 1 + hash(s0, i, 7) * 0.8, 1 + hash(s0, i, 8) * 0.8];
      const nW = norm(add(add(mul(u[0], (sg[0] * tilt[0]) / hl[0]), mul(u[1], (sg[1] * tilt[1]) / hl[1])), mul(u[2], (sg[2] * tilt[2]) / hl[2])));
      const corner = add(add(add(c, mul(u[0], sg[0] * hl[0])), mul(u[1], sg[1] * hl[1])), mul(u[2], sg[2] * hl[2]));
      const depth = Math.min(hl[0], hl[1], hl[2]) * chipK * (0.6 + r * 0.9);
      cuts.push({ n: nW, o: dot3(corner, nW) - depth });
    }
    sc.box(mat, piece, c, ax, round, blend, { tag, cuts, drill: drill ? { along: drill.along, side: drill.side } : undefined } as Record<string, unknown>);
  };
  /** A block lying from `a` to `c` (a limb's), `w` across and `d` deep; `side` a way square-ish to it for its sides. */
  const limb = (mat: number, piece: string, a: V3, c: V3, w: number, d: number, side0: V3, tag: string, blend = 0.6): void => {
    const along = norm(sub(c, a));
    let side = sub(side0, mul(along, dot3(side0, along)));
    if (len3(side) < 0.3) side = sub([0, 0, 1], mul(along, along[2]));
    side = norm(side);
    const fr = norm(cross(side, along));
    const half = len3(sub(c, a)) / 2;
    hewn(mat, piece, W(mul(add(a, c), 0.5)), [mul(W0(along), half), mul(W0(side), w), mul(W0(fr), d)], 1.4, blend, tag, 0.28);
  };
  const W0 = (v: V3): V3 => add(add(mul(F, v[0]), mul(L, v[1])), [0, 0, v[2]]);
  const SX = (seg: Seg, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const o = seg([0, 0, 0]);
    return [W0(mul(sub(seg([1, 0, 0]), o), rf)), W0(mul(sub(seg([0, 1, 0]), o), rl)), W0(mul(sub(seg([0, 0, 1]), o), ru))];
  };
  const begin = (c: V3): void => {
    if (stones) stones.push({ from: sc.prims.length, to: sc.prims.length, c });
  };
  const end = (): void => {
    if (stones && stones.length) stones[stones.length - 1].to = sc.prims.length;
  };

  // ITS STONE: the pick's marks across its faces, the half drill holes along a split edge, a crack here and there
  const stone = sc.mat({
    ramp: STONE,
    paint: (h) => {
      const m = onBlock(h);
      const tag = h.prim.tag ?? '';
      const pr = h.prim as unknown as { drill?: { along: number; side: V3 }; axes?: readonly [V3, V3, V3] };
      if (pr.drill && pr.axes) {
        // (the drill holes: a row of half-round grooves down the split edge, each a dark notch with a lit lip)
        const hl = pr.axes.map((a) => len3(a));
        const s = pr.drill.side;
        const near = [0, 1, 2].every((i) => i === pr.drill!.along || s[i] === 0 || Math.abs(m[i] - s[i] * hl[i]) < 2.2);
        if (near) {
          const k = ((m[pr.drill.along] + 40) % 3.6 + 3.6) % 3.6;
          if (k < 1.3) return INK;
          if (k < 1.8 && h.tone >= 2) return STONE[4];
        }
      }
      // (a crack across the chest's slab and the big blocks)
      if (tag === 'chest' || tag === 'shoulder' || tag === 'belly') {
        const cr = Math.abs(m[2] - (m[1] * 0.35 + Math.sin(m[1] * 0.7 + seedOf(h)) * 1.6 + (seedOf(h) % 3) - 1));
        if (cr < 0.4 && Math.abs(m[1]) < 9 && h.tone >= 1) return shadeOf(STONE, h.tone - 2);
      }
      // (the pick's marks: short strokes slanting across its faces, a step darker where the light is on them)
      const k = m[0] * 0.55 + m[1] * 0.75 + m[2] * 0.95;
      const row = Math.floor(k / 2.6);
      if (h.tone >= 2 && ((k % 2.6) + 2.6) % 2.6 < 0.55 && hash(row, Math.floor((m[1] - m[2]) / 3), seedOf(h)) < 0.55) return shadeOf(STONE, h.tone - 1);
      // (pits in the stone)
      if (hash(Math.floor(m[0] / 1.6), Math.floor(m[1] / 1.6) + Math.floor(m[2] / 1.6) * 7, seedOf(h)) < 0.05) return shadeOf(STONE, h.tone - 1);
      return null;
    },
  });
  const seedOf = (h: Hit): number => (h.prim.piece.length * 7 + (h.prim.tag ?? '').length) % 9;
  const fist = sc.mat({
    ramp: FIST,
    paint: (h) => {
      if (h.prim.tag === 'knuckle' && h.tone >= 2) return FIST[4];
      const m = onBlock(h);
      // (a dark groove between each finger and the next)
      const ax = (h.prim as unknown as { axes?: readonly [V3, V3, V3] }).axes;
      if (h.prim.tag === 'finger' && ax && Math.abs(m[1]) > len3(ax[1]) - 0.55) return shadeOf(FIST, Math.min(h.tone - 2, 1));
      if (hash(Math.floor(m[0] / 1.5), Math.floor(m[1] / 1.5) + Math.floor(m[2] / 1.5) * 5, 4) < 0.06) return shadeOf(FIST, h.tone - 1);
      return null;
    },
  });
  const rubble = sc.mat({
    ramp: RUBBLE,
    crease: 0.5,
    paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 21) < 0.3 ? shadeOf(RUBBLE, h.tone - 1) : null),
  });
  const iron = sc.mat({ ramp: IRON, paint: (h) => (h.prim.tag === 'nail' && h.tone >= 2 ? IRON[4] : null) });
  const glow = Q.glow;
  const fire = (k: number): string => RUNE[Math.max(0, Math.min(4, Math.round(k)))];
  // THE RUNE cut into the slab of its chest: an original mark (a stroke down, a chevron over it, a bar across, a hook at its foot), its
  // edges pink, its heart gold, burning as `glow` says; out, a dark groove
  const RUNE_AT: readonly [number, number] = [0, 57];
  const runeIn = (l: number, u: number): number => {
    // (how far inside a stroke of the mark, 0 its middle line, 1 its edge, more outside)
    // (cut big across the slab)
    const x = l / 1.35;
    const y = (u - RUNE_AT[1]) / 1.35;
    const strokes = [
      Math.abs(x) / 1.1 + (Math.abs(y) > 7 ? 9 : 0),
      Math.abs(y - (3.5 - Math.abs(x) * 0.75)) / 1.0 + (Math.abs(x) > 5.6 ? 9 : 0),
      Math.abs(y + 2.2) / 0.95 + (Math.abs(x) > 4 ? 9 : 0),
      Math.hypot(x - 2.3, y + 7) < 2.6 && Math.hypot(x - 2.3, y + 7) > 1.2 && x > 0.5 ? 0.5 : 9,
    ];
    return Math.min(...strokes);
  };
  const slab = sc.mat({
    ramp: STONE,
    paint: (h) => {
      const [f, l, u] = SEGS.chest.back(back(unfall(h, h.p)));
      if (f > 8.5) {
        const k = runeIn(l, u - b);
        if (k <= 1) {
          if (glow < 0.05) return k < 0.6 ? INK : shadeOf(STONE, 0);
          return fire(k < 0.45 ? 2.2 + glow * 2 : 1.3 + glow * 1.4);
        }
        // (the stone round the rune lit by it)
        if (k < 1.8 && glow > 0.3 && h.tone >= 1) return fire(0.4 + glow * 0.8);
      }
      return null;
    },
  });
  const eye = sc.mat({
    ramp: RUNE,
    paint: (h) => {
      if (Q.eyes <= 0.02) return shadeOf(STONE, 0);
      const k = (h.tone >= 2 ? 3.4 : 2) + glow * 0.6 - (1 - Q.eyes) * 3;
      return k < 0.6 ? INK : fire(k);
    },
  });

  // ITS LEGS: short pillars, a block of a thigh and a block of a shin turning on a knee of packed rubble, a slab of a foot
  for (const s of [1, -1] as const) {
    const sd = s > 0 ? 'L' : 'R';
    const { hip: hipJ, knee, ankle } = J.leg[s];
    const toe = s > 0 ? Q.toeL : Q.toeR;
    begin(add(hipJ, knee).map((v) => v / 2) as unknown as V3);
    limb(stone, 'leg' + sd, add(hipJ, mul(norm(sub(knee, hipJ)), -2)), add(knee, mul(norm(sub(knee, hipJ)), 1.5)), 8, 7.5, [0, 1, 0], 'thigh', 0.4);
    end();
    begin(knee);
    sc.ell(rubble, 'knee' + sd, W(knee), [mul(F, 5.6), mul(L, 5.6), [0, 0, 5.2]], 0.8, cut({ tag: 'joint' }));
    end();
    begin(add(knee, ankle).map((v) => v / 2) as unknown as V3);
    limb(stone, 'shin' + sd, add(knee, mul(norm(sub(ankle, knee)), 1)), add(ankle, mul(norm(sub(ankle, knee)), 2)), 7, 7, [0, 1, 0], 'shin', 0.4);
    // (the foot: a slab from the heel forward, splayed a little out, rocked onto its toes as it pushes off)
    const pitch = toe * 45 * D;
    const out = s * 0.18;
    const fx = norm([Math.cos(pitch), out, -Math.sin(pitch)]);
    const fu: V3 = norm([Math.sin(pitch), 0, Math.cos(pitch)]);
    const fl = norm(cross(fu, fx));
    const heel = add(ankle, [-4, 0, -3.6]);
    const mid = add(heel, add(mul(fx, 8), mul(fu, 0.4)));
    hewn(stone, 'shin' + sd, W(mid), [W0(mul(fx, 10)), W0(mul(fl, 7.5)), W0(mul(fu, 3.6))], 1.2, 0.8, 'foot', 0.4);
    end();
  }

  // ITS PELVIS: a wedge of stone, narrowing down to its legs
  const PP = (f: number, l: number, u: number): V3 => W(segs.hips([f, l, u]));
  const MP = (f: number, l: number, u: number): V3 => W(segs.waist([f, l, u]));
  const TP = (f: number, l: number, u: number): V3 => W(T([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(H([f, l, u]));
  begin(segs.hips([0, 0, 34]));
  hewn(stone, 'body', PP(0, 0, 34.5), SX(segs.hips, 8.5, 14, 5.5), 1.6, 1.0, 'belly', 0.45);
  for (const s of [1, -1]) sc.ell(rubble, 'body', PP(0, s * 11, 29.5), SX(segs.hips, 5, 5, 4), 0.6, cut({ tag: 'joint' }));
  end();
  // ITS WAIST: a narrower course, rubble packed round it
  begin(segs.waist([2, 0, 44]));
  hewn(stone, 'body', MP(1.5, 0, 44 + b * 0.3), SX(segs.waist, 8.5, 12, 5), 1.6, 0.9, 'belly', 0.4, { along: 1, side: [1, 0, 1] });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    sc.ell(rubble, 'body', MP(Math.cos(a) * 8.5 + 1, Math.sin(a) * 11.5, 39.5 + (i % 2)), SX(segs.waist, 2.6 + (i % 3) * 0.5, 2.8, 2.2), 0.4, cut({ tag: 'joint' }));
  }
  end();
  // ITS CHEST: the great slab before (the rune cut into it), a course behind it, a hump of a block over its back
  begin(T([0, 0, 58]));
  hewn(slab, 'body', TP(4.5, 0, 57 + b), SX(T, 6, 17, 10.5), 1.8, 1.0, 'chest', 0.36, { along: 1, side: [1, 0, 1] });
  hewn(stone, 'body', TP(-4.5, 0, 59 + b), SX(T, 8, 19, 11), 1.8, 1.2, 'back', 0.36, { along: 2, side: [-1, 1, 0] });
  hewn(stone, 'body', TP(-6, 0, 70.5 + b), SX(T, 7.5, 13, 4.5), 1.6, 1.0, 'back', 0.45);
  sc.ell(rubble, 'body', TP(1, 0, 47.5 + b * 0.5), SX(T, 9, 14, 2.4), 0.6, cut({ tag: 'joint' }));
  // (the quarry dogs: an iron staple across each join of its chest and a shoulder, its spikes driven into both)
  for (const s of [1, -1]) {
    const a = TP(9, s * 12.5, 66.5 + b);
    const c = TP(6, s * 19.5, 68.5 + b);
    sc.cone(iron, 'dog', a, c, 0.95, 0.95, 0.2, cut({ tag: 'dog' }));
    for (const e of [a, c]) sc.ell(iron, 'dog', e, [mul(F, 1.3), mul(L, 1.3), [0, 0, 1.3]], 0.2, cut({ tag: 'nail' }));
  }
  {
    // (one more across the crack low on its slab)
    const a = TP(10.5, -9, 50 + b);
    const c = TP(10.5, -4, 48 + b);
    sc.cone(iron, 'dog', a, c, 0.85, 0.85, 0.2, cut({ tag: 'dog' }));
    for (const e of [a, c]) sc.ell(iron, 'dog', e, [mul(F, 1.15), mul(L, 1.15), [0, 0, 1.15]], 0.2, cut({ tag: 'nail' }));
  }
  end();
  // ITS SHOULDERS: a great rough block either side, the ball of its shoulder in it
  for (const s of [1, -1] as const) {
    begin(T([-1, s * 23, 64]));
    hewn(stone, 'body', TP(-1, s * 22.5, 64.5 + b), SX(T, 9.5, 8.5, 8.5), 2.6, 1.4, 'shoulder', 0.4, { along: 0, side: [0, s, 1] });
    end();
  }
  // ITS HEAD: a small block sunk forward between its shoulders; a heavy brow over its eyes, a jutting jaw
  begin(H([10, 0, 72]));
  hewn(stone, 'head', HP(10, 0, 73 + b), SX((q) => H(q), 6, 6.5, 5.5), 1.6, 0.8, 'head', 0.4);
  hewn(stone, 'head', HP(14.5, 0, 76.5 + b), SX((q) => H(q), 2.6, 7, 1.8), 0.8, 0.6, 'head', 0.3);
  hewn(stone, 'head', HP(12.5, 0, 67.5 + b), SX((q) => H(q), 4.2, 5.5, 2.4), 1.0, 0.7, 'head', 0.4);
  const eyes: V3[] = [];
  for (const s of [1, -1]) {
    const e = H([15.4, s * 3.1, 73.6 + b]);
    sc.box(eye, 'eye', W(e), SX((q) => H(q), 1.1, 2.1, 0.95), 0.3, 0.1, cut());
    eyes.push(e);
  }
  end();

  // ITS ARMS: a rough block of an upper arm and a heavier one of a forearm, turning on clumps of rubble at its shoulder, elbow and
  // wrist; its FISTS, huge and real
  const C3 = axesOf(T);
  for (const s of [1, -1] as const) {
    const sd = s > 0 ? 'L' : 'R';
    const { top, elbow, wrist, fist: fc } = J.arm[s];
    begin(add(top, elbow).map((v) => v / 2) as unknown as V3);
    sc.ell(rubble, 'arm' + sd, W(top), [mul(F, 6.4), mul(L, 6.4), [0, 0, 6.4]], 0.6, cut({ tag: 'joint' }));
    limb(stone, 'arm' + sd, add(top, mul(norm(sub(elbow, top)), 3)), add(elbow, mul(norm(sub(elbow, top)), -1.5)), 6.2, 6, C3.l, 'armUp');
    end();
    begin(add(elbow, wrist).map((v) => v / 2) as unknown as V3);
    sc.ell(rubble, 'arm' + sd, W(elbow), [mul(F, 5.4), mul(L, 5.4), [0, 0, 5.4]], 0.6, cut({ tag: 'joint' }));
    limb(stone, 'fore' + sd, add(elbow, mul(norm(sub(wrist, elbow)), 2)), add(wrist, mul(norm(sub(wrist, elbow)), -1)), 7, 6.6, C3.l, 'fore');
    end();
    begin(fc);
    sc.ell(rubble, 'fore' + sd, W(wrist), [mul(F, 4.4), mul(L, 4.4), [0, 0, 4.4]], 0.5, cut({ tag: 'joint' }));
    fistOf(sc, fist, s, sd, elbow, wrist, fc, C3, Q, W, W0, cut);
    end();
  }
  return { eyes, rune: T([10.5, 0, RUNE_AT[1] + b]) };
}

/** A REAL FIST, closed (Movement 10): the back of its hand from its wrist to a row of four knuckles, its four fingers curled down into
 *  its palm, each its own, its thumb across the middle of them; its palm turned toward its middle (or down, as the pose says). */
function fistOf(sc: Sculpt, mat: number, s: 1 | -1, sd: string, elbow: V3, wrist: V3, fc: V3, C3: { l: V3; u: V3; f: V3 }, Q: QgPose, W: (q: V3) => V3, W0: (v: V3) => V3, cut: (m?: Record<string, unknown>) => Record<string, unknown>): void {
  const ah = norm(sub(fc, wrist), norm(sub(fc, elbow)));
  // (its palm: toward its middle, turned toward the floor as the pose asks; square to its forearm)
  const inward = mul(C3.l, -s);
  const down: V3 = [0, 0, -1];
  const pd = Q.palmDown ?? 0;
  let pz = add(mul(inward, 1 - pd), mul(down, pd));
  pz = sub(pz, mul(ah, dot3(pz, ah)));
  pz = len3(pz) < 0.2 ? norm(cross(ah, C3.f)) : norm(pz);
  // (across its knuckles, its thumb's side toward its forward)
  let sy = norm(cross(pz, ah));
  if (dot3(sy, C3.f) < 0 && pd < 0.5) sy = mul(sy, -1);
  const at = (x: number, y: number, z: number): V3 => add(add(add(wrist, mul(ah, x)), mul(sy, y)), mul(pz, z));
  const box = (c: V3, a: V3, hx: number, hy: number, hz: number, round: number, tag: string, piece = 'hand' + sd): void => {
    const y = norm(sub(sy, mul(a, dot3(sy, a))), sy);
    const z = norm(cross(a, y));
    sc.box(mat, piece, W(c), [W0(mul(a, hx)), W0(mul(y, hy)), W0(mul(z, hz))], round, 0.5, cut({ tag }));
  };
  // (the back of its hand: a broad block from its wrist to its knuckles, behind its palm)
  box(at(5.2, 0, -1.6), ah, 5.4, 6.8, 3.4, 1.6, 'hand');
  // (the heel of its palm)
  box(at(3.4, -1.4, 2.2), ah, 3.4, 5.4, 2.0, 1.4, 'hand');
  // (its knuckles, and its fingers curled down from them into its palm: two blocks each, the little finger the least)
  const ROWS = [-5.1, -1.7, 1.7, 5.1];
  ROWS.forEach((y, k) => {
    const w = k === 0 ? 1.45 : 1.7;
    const K = at(10.4, y, -1.4);
    box(K, ah, 1.9, w, 1.9, 0.8, 'knuckle');
    const m1 = add(K, add(mul(pz, 3.8), mul(ah, 0.9)));
    box(mul(add(K, m1), 0.5), norm(sub(m1, K)), 2.4, w, 1.8, 0.7, 'finger', 'finger' + sd + k);
    const m2 = add(m1, add(mul(ah, -3.4), mul(pz, 0.9)));
    box(mul(add(m1, m2), 0.5), norm(sub(m2, m1)), 2.0, w * 0.95, 1.7, 0.7, 'finger', 'finger' + sd + k);
  });
  // (its thumb: from its root at the heel of its palm on the thumb's side, across the middle of its first two fingers)
  const t0 = at(3.2, 6.8, 1.6);
  const t1 = at(6.6, 5.6, 5.4);
  const t2 = at(7.2, 1.4, 6.6);
  box(mul(add(t0, t1), 0.5), norm(sub(t1, t0)), 2.6, 2.1, 1.9, 0.8, 'thumb', 'thumb' + sd);
  box(mul(add(t1, t2), 0.5), norm(sub(t2, t1)), 2.3, 1.9, 1.7, 0.8, 'thumb', 'thumb' + sd);
}

/** ITS BOULDER, torn up out of the floor and held, or bowled: a rough lump of the quarry's stone, its split faces showing. */
function boulder(sc: Sculpt, Q: QgPose, yaw: number, noFloor: boolean): void {
  const B = Q.boulder;
  if (!B) return;
  const { F, L } = frameOf(yaw);
  const W0 = (v: V3): V3 => add(add(mul(F, v[0]), mul(L, v[1])), [0, 0, v[2]]);
  const c = W0(B.c);
  const a = B.spin * D;
  // (turned about its left as it rolls forward)
  const rot = (v: V3): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
  const mat = sc.mat({
    ramp: BEDROCK,
    paint: (h) => {
      const v = sub(h.p, c);
      const q: V3 = [dot3(v, F), dot3(v, L), v[2]];
      // (back on the boulder as it lies unturned)
      const r: V3 = [q[0] * Math.cos(a) - q[2] * Math.sin(a), q[1], q[0] * Math.sin(a) + q[2] * Math.cos(a)];
      const k = r[0] * 0.6 + r[1] * 0.8 + r[2] * 0.4;
      if (h.tone >= 2 && ((k % 2.8) + 2.8) % 2.8 < 0.5) return shadeOf(BEDROCK, h.tone - 1);
      // (the split faces: flat, fresh stone, paler than the weathered rock round them)
      if (fc.some((f) => dot3(h.n, f.n) > 0.985)) return shadeOf(FRESH, h.tone);
      if (hash(Math.floor(r[0] / 2), Math.floor(r[1] / 2) + Math.floor(r[2] / 2) * 7, 8) < 0.06) return shadeOf(BEDROCK, h.tone - 1);
      return null;
    },
  });
  const R = BOULDER_R;
  const cuts = (extra: { n: V3; o: number }[]): { n: V3; o: number }[] => (noFloor ? extra : [...extra, { n: [0, 0, -1], o: 0 }]);
  // (a lump of the bedrock, never a ball: longer one way, its faces split flat where the wedges broke it out, a knob of rock on it)
  const faces: readonly (readonly [number, number, number, number])[] = [
    [1, 0.2, 0.3, 0.74], [-0.6, 0.7, 0.2, 0.72], [0.1, -0.8, 0.5, 0.7], [0.3, 0.4, -0.9, 0.7], [-0.5, -0.4, -0.6, 0.76],
    [0.2, 0.1, 1, 0.72], [-0.9, -0.2, 0.4, 0.78], [0.6, -0.5, -0.3, 0.8], [0.4, 0.9, -0.1, 0.78],
  ];
  const fc = faces.map(([x, y, z, k]) => {
    const n = norm(W0(rot(norm([x, y, z]))));
    return { n, o: dot3(c, n) + R * k };
  });
  sc.ell(mat, 'boulder', c, [W0(rot([R * 1.08, 0, 0])), W0(rot([0, R * 0.9, 0])), W0(rot([0, 0, R * 0.84]))], 0.4, { tag: 'boulder', cuts: cuts(fc) });
  sc.box(mat, 'boulder', W0(add(B.c, rot([-6, 8, 9]))), [W0(rot([7, 0, 2])), W0(rot([0, 6, 0])), W0(rot([-2, 0, 5]))], 2.2, 2.0, { tag: 'boulder', cuts: cuts([]) });
  // (torn up out of the floor: the floor's own stone cut by it, lower as it is not yet out)
  void Q;
}

export { STONE as QG_STONE };
