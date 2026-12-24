// HOW THE QUEEN OF GLASS PAINTED ANEW MOVES (art/gqueen_anew.ts paints her): her nine lists, each as long and each blow on the very frame as today's
// (art/queen_moves.ts; godot/scripts/act3/gqueen.gd ACTS): cold and still, then sudden, the whole body in it. Poses at moments (`Beat`), each
// reached by its own ease: what is held is held, trembling; a blow is two frames; the follow-through is long.
// HER CLOTH (`clothOf`): her skirt and her hanging sleeves are chains stepped 120 times a second through the move; her train is drawn after her
// over the floor. Her panes, her looking-glass and her death: art/gqueen_anew_glass.ts.
import { QA_BODY, SCALE, clamp, combIn, mixn } from './gqueen_anew';
import type { QaCloth, QaExtra, QaFrame } from './gqueen_anew';
import { TILE3 } from './new_mobs3';
import { add, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
const f = (n: number): number => n / 30;
export const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const ramp = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));

export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number;
  faceTurn: number; faceUp: number; faceTilt: number; rhx: number; rhy: number; rhz: number; re: number; lhx: number; lhy: number; lhz: number; le: number;
  /** The way the comb's teeth point (degrees to her left, up), and how it is rolled about that. */
  az: number; el: number; cr: number;
  curl: number; wrist: number; turnh: number; eyes: number; hot: number; flash: number; crown: number; crack: number; wide: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2 };

/** HOW SHE STANDS: very upright, her chin raised, the comb hung from her hand well out from her, teeth down; her left hand lifted a little, open. */
export const REST: Pose = {
  px: 0, py: 0, pz: 3, yaw: 0, pitch: -2, roll: 0, twist: 4, bend: -3, side: 0, faceTurn: -6, faceUp: 3, faceTilt: -4,
  rhx: 3, rhy: -24, rhz: -6, re: 6, lhx: 14, lhy: 10, lhz: -11, le: -10, az: -46, el: -50, cr: 70,
  curl: 0.3, wrist: 20, turnh: 0, eyes: 1, hot: 0, flash: -1, crown: 0, crack: 0, wide: 0,
};
const KEYS = Object.keys(REST) as Key[];
const R = REST;

export function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, ends: { start?: Partial<Pose>; end?: Partial<Pose> } = {}): (t: number) => Pose {
  const all: Beat[] = [[0, { ...REST, ...ends.start }], ...list, [long, { ...REST, ...ends.end }]];
  const tr = KEYS.map((k) => {
    const pts: [number, number, Ease][] = [];
    let v = REST[k];
    for (const [t, p, e] of all) { if (p[k] !== undefined) v = p[k]; pts.push([t, v, e ?? 'io']); }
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
const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));
const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);
/** The flash down her mirrors: from `a` to `b`; `flash` is -1 between. */
const flashes = (...w: readonly (readonly [number, number])[]) => (t: number): number => { for (const [a, b] of w) if (t >= a && t <= b) return 1 + mixn(-0.12, 1.12, (t - a) / (b - a)); return 0; };

export interface QaMove {
  long: number; fps: number; n: number; loop?: boolean;
  go?: (t: number) => number;
  pose: (t: number) => Pose;
  /** What the skeleton cannot say: her comb out of her hand. */
  comb?: (t: number) => QaExtra['comb'];
  /** How she stands at a moment, where that is said another way than by `pose` (her entrance). */
  stood?: (t: number) => Stood;
  /** She lies in the picture some other way than whole (art/gqueen_anew_glass.ts): into the glass, out of it, dying. */
  kind?: 'in' | 'out' | 'die' | 'reflect' | 'shatter';
}
// --- STANDING AND GLIDING ---
const IDLE = 2.8;
const idle: QaMove = {
  long: IDLE, fps: 10, n: 28, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, q = ramp(t, 0.5, 1.0) * (1 - ramp(t, 1.9, 2.5));
    // (her head turns first, as if she listened to her mirror; then, a little, all of her: and the flash runs down her)
    return { ...R, pz: R.pz + 0.8 * Math.sin(a), faceTurn: R.faceTurn + 26 * q, faceTilt: R.faceTilt - 5 * q, twist: R.twist + 7 * ramp(t, 0.8, 1.3) * (1 - ramp(t, 2.0, 2.7)), bend: R.bend + 0.7 * Math.sin(a),
      lhz: R.lhz + 0.7 * Math.sin(a + 0.6), rhz: R.rhz + 0.5 * Math.sin(a + 1), curl: R.curl + 0.1 * Math.sin(a), flash: -1 + flashes([0.7, 2.0])(t) };
  },
};
const SPEED = (2.0 * TILE3) / SCALE, WALK = 16 / 12;
const walk: QaMove = {
  long: WALK, fps: 12, n: 16, loop: true, go: () => SPEED,
  pose: (t) => { const a = (t / WALK) * Math.PI * 2; return { ...R, pz: R.pz + 1 + 0.6 * Math.sin(a), pitch: 5, bend: 0, faceUp: 4, faceTurn: -3, twist: 0, rhx: 0, rhy: -24, lhx: 11, lhy: 13, lhz: -12, side: 0.6 * Math.sin(a), flash: -1 + flashes([0.1, 1.2])(t) }; },
};
// --- THE COMB: from a statue to full length in two frames ---
export const LUNGE = (1.6 * TILE3) / SCALE;
const CB = [f(22), f(24)] as const;
const COCKED: Partial<Pose> = {
  pz: 17, px: -9, yaw: -34, twist: -34, pitch: -14, bend: -20, side: 3, faceTurn: 6, faceUp: 0, faceTilt: 6, rhx: -14, rhy: -11, rhz: 24, re: 60, az: 6, el: 16, cr: 80,
  lhx: 26, lhy: 4, lhz: 3, le: -10, curl: 0.05, wrist: 30, eyes: 2, hot: 1,
};
const STABBED: Partial<Pose> = {
  pz: -9, px: LUNGE * 0.9, yaw: 30, twist: 32, pitch: 19, bend: 24, side: 0, faceTurn: 0, faceUp: 4, faceTilt: 0, rhx: 29, rhy: -13, rhz: 2, re: 0, az: -4, el: 0, cr: 80,
  lhx: -22, lhy: 15, lhz: 10, le: 0, curl: 0, wrist: -10, eyes: 2, hot: 1,
};
const attack: QaMove = {
  long: 1.5, fps: 30, n: 46,
  pose: beats(1.5, [
    [f(5), { pz: 0, px: 3, pitch: 4, bend: 5, yaw: -12, twist: -10, faceTurn: 4, rhx: 2, rhy: -18, rhz: -2, az: -30, el: -30, cr: 70, lhx: 20, lhz: -6, eyes: 1.5 }],
    [f(12), COCKED], [CB[0], { ...COCKED, px: -11, bend: -25, twist: -39, pz: 19 }, 'lin'], [CB[1], STABBED, 'lin'],
    [f(32), { ...STABBED, px: LUNGE * 0.95, pz: -11, bend: 27, pitch: 21, twist: 37, rhx: 30, rhz: -1, hot: 0.6 }, 'out'],
    [f(38), { px: LUNGE, pz: 0, yaw: 6, twist: 10, pitch: 8, bend: 9, faceUp: 4, rhx: 18, rhy: -12, rhz: -10, az: -20, el: -50, cr: 70, lhx: 4, lhy: 16, lhz: -10, eyes: 1.2, hot: 0 }],
  ], { rhz: (t) => shiver(t, 0.7, 2) * held(f(12), CB[0])(t), pz: (t) => shiver(t, 0.4, 4) * held(f(12), CB[0])(t), flash: flashes([f(6), f(15)], [f(22), f(29)]) }, { end: { px: LUNGE } }),
};
// --- LOOKING GLASS ---
/** WHERE HER GLASS STANDS, degrees to her left of the way she faces, by the side she is seen from: always beyond her and broad to the eye, never on its
 * edge and never before her. She turns to it, whichever way that is. */
export const GLASS_AT: Readonly<Record<string, number>> = { front: 90, back: 90, toward: 135, side: 135, away: 45, backL: -90, frontL: -90, sideL: -135 };
export const IN_HIT = f(26), OUT_GO = f(18), OUT_HIT = f(20);
const INS = new Map<number, QaMove>();
export function glassInAt(deg: number): QaMove {
  const have = INS.get(deg);
  if (have) return have;
  const c = Math.cos((deg - 90) * D), n = Math.sin((deg - 90) * D), t = (x: number, y: number): [number, number] => [x * c - y * n, x * n + y * c], [lx, ly] = t(2, 25), [rx, ry] = t(14, 4);
  const back = (k: number): Partial<Pose> => { const [px, py] = t(0, k); return { px, py }; };
  const at: Partial<Pose> = { yaw: deg - 10, twist: 8, pitch: 3, bend: 4, ...back(-5), faceTurn: deg - 6, faceUp: 3, faceTilt: 0, lhx: lx, lhy: ly, lhz: 4, le: -20, curl: 0, wrist: 50, rhx: rx, rhy: ry, rhz: -14, az: deg - 50, el: -65, cr: 90, eyes: 1.6 };
  const m: QaMove = {
    long: 1.4, fps: 30, n: 43, kind: 'in',
    pose: beats(1.4, [[f(4), { faceTurn: deg * 0.55, yaw: deg * 0.16 }], [f(13), at], [f(23), { ...at, ...back(-4), pitch: 5, eyes: 2 }, 'lin'], [IN_HIT, { ...at, ...back(0), pitch: 9 }, 'lin']], { flash: flashes([f(5), f(20)]) }, { end: { ...at } }),
  };
  INS.set(deg, m);
  return m;
}
const glassIn = glassInAt(90);
const COMING: Partial<Pose> = { px: 8, py: 4, pz: 8, yaw: 4, twist: 22, pitch: 22, bend: 18, faceTurn: 0, faceUp: 2, rhx: 29, rhy: 0, rhz: 8, re: 10, az: 0, el: -14, cr: 80, lhx: -14, lhy: 18, lhz: 8, curl: 0, eyes: 2, hot: 1 };
const glassOut: QaMove = {
  long: 1.5, fps: 30, n: 46, kind: 'out',
  pose: beats(1.5, [[f(19), { ...COMING, pitch: 10, rhx: 6, rhz: 20, bend: 0 }], [OUT_HIT, COMING, 'lin'], [f(25), { ...COMING, px: 11, pz: 1, bend: 24, rhz: 3, el: -24 }, 'out'], [f(34), { pz: 3, px: 4, pitch: 6, bend: 6, rhx: 14, rhy: -14, rhz: -6, az: -24, el: -50, hot: 0, eyes: 1.4 }]],
    { flash: flashes([f(20), f(32)]) }, { start: { ...COMING, pitch: 10, rhx: 6, rhz: 20, bend: 0 } }),
};
// --- REFLECTIONS ---
const RF = [f(28), f(30)] as const;
const BECKON: Partial<Pose> = { pz: 15, px: -4, yaw: 18, twist: 24, pitch: -8, bend: -17, side: -6, faceTurn: 20, faceUp: 16, lhx: 2, lhy: 12, lhz: 31, le: 40, curl: 0, wrist: 34, turnh: 0, rhx: 0, rhy: -20, rhz: -11, eyes: 2 };
const SWEPT: Partial<Pose> = { pz: -5, px: 7, yaw: -16, twist: -26, pitch: 15, bend: 24, side: 4, faceTurn: 0, faceUp: 2, lhx: 26, lhy: -8, lhz: -13, le: 0, curl: 0, wrist: 10, turnh: 60, rhx: -12, rhy: -20, rhz: -2, az: -90, el: -50, eyes: 2 };
const reflect: QaMove = {
  long: 1.8, fps: 30, n: 55, kind: 'reflect',
  pose: beats(1.8, [[f(6), { pz: 0, bend: 5, faceTurn: 10, lhx: 13, lhy: 4, lhz: -18, curl: 0.8 }], [f(16), BECKON], [RF[0], { ...BECKON, pz: 17, bend: -21, twist: 28 }, 'lin'], [RF[1], SWEPT, 'lin'], [f(37), { ...SWEPT, bend: 28, pz: -7, twist: -30 }, 'out'], [f(47), { pz: 2, bend: 4, pitch: 3, lhx: 17, lhy: 4, lhz: -14, twist: 0 }]],
    { lhz: (t) => shiver(t, 0.7, 2) * held(f(16), RF[0])(t), flash: flashes([f(6), f(18)], [f(28), f(36)]) }),
};
// --- SHATTER: her greatest ---
export const SH = [f(39), f(41)] as const;
const ARMS_UP: Partial<Pose> = { pz: 30, px: -6, yaw: 0, twist: 0, pitch: -9, bend: -21, faceTurn: 0, faceUp: 22, faceTilt: 0, lhx: 6, lhy: 24, lhz: 22, le: -20, curl: 0, wrist: 34, turnh: 0, rhx: 0, rhy: -23, rhz: 24, re: 20, az: -130, el: 62, cr: 60, eyes: 2, hot: 1 };
const SLAMMED: Partial<Pose> = { pz: -14, px: 15, yaw: 0, twist: 0, pitch: 10, bend: 15, faceTurn: 0, faceUp: 4, lhx: 5, lhy: 29, lhz: -13, le: 0, curl: 0, wrist: -10, turnh: 0, rhx: 9, rhy: -28, rhz: -15, re: 0, az: -54, el: -44, cr: 60, eyes: 2, hot: 1 };
const shatter: QaMove = {
  long: 2.5, fps: 30, n: 76, kind: 'shatter',
  pose: beats(2.5, [[f(7), { pz: -5, bend: 16, pitch: 7, faceUp: -10, lhx: 14, lhy: 1, lhz: -20, curl: 0.8, rhx: 13, rhy: -6, rhz: -18, az: -10, el: -60, cr: 80 }], [f(16), ARMS_UP], [SH[0], { ...ARMS_UP, pz: 40, px: -9, bend: -28, lhz: 26, rhz: 26 }, 'lin'], [SH[1], SLAMMED, 'lin'],
    [f(50), { ...SLAMMED, pz: -17, bend: 20, pitch: 12, lhz: -17, rhz: -17, hot: 0.4 }, 'out'], [f(63), { pz: 2, px: 1, bend: 8, pitch: 4, lhx: 13, lhy: 13, lhz: -14, rhx: 9, rhy: -18, rhz: -13, hot: 0, eyes: 1.2 }]],
    { lhz: (t) => shiver(t, 0.8, 2) * held(f(16), SH[0])(t), rhz: (t) => shiver(t, 0.8, 5) * held(f(16), SH[0])(t), pz: (t) => shiver(t, 0.6, 3) * held(f(16), SH[0])(t), flash: flashes([f(8), f(20)], [f(24), f(36)], [f(41), f(49)]) }),
};
// --- STRUCK, AND HER DEATH ---
const reel: QaMove = { long: 0.4, fps: 30, n: 13, pose: beats(0.4, [[f(2), { px: -7, pitch: -13, bend: -14, twist: -10, faceUp: 18, faceTurn: 16, lhx: 8, lhy: 21, lhz: -3, rhx: 4, rhy: -23, rhz: -3, az: -70, el: -40, curl: 0, pz: 5 }, 'out']], { flash: flashes([0, f(6)]) }) };
/** HER DEATH, in two parts. First as the owner passed it: struck, her hand to her crown, the comb falls from her fist, she sinks slowly to her knees.
 * Then the crack runs down her, she kneels a breath as a figure of glass, and goes from the top down (gqueen_anew_glass.ts). */
export const DIE = { drop: 0.45, knees: 1.25, crack: [1.15, 1.55], parts: 1.85, crown: 2.6 } as const;
const HOLD: Partial<Pose> = { px: -1, pz: 1, pitch: 0, bend: 3, faceUp: -6, faceTurn: 0, faceTilt: 5, lhx: 9, lhy: -4, lhz: 24, le: 40, wrist: 0, curl: 0.4, rhx: 6, rhy: -17, rhz: -14, eyes: 1 };
const KNEELS: Partial<Pose> = { px: 0, pz: -26, pitch: 5, bend: 8, faceUp: -16, faceTurn: 2, faceTilt: 8, lhx: 13, lhy: -3, lhz: -21, le: -8, wrist: 0, curl: 0.35, rhx: 13, rhy: 3, rhz: -21, re: 8, eyes: 0, wide: 11 };
const diePose = beats(3.4, [[0.1, { px: -7, pitch: -13, bend: -14, faceUp: 18, lhx: 8, lhy: 20, lhz: 0, rhx: 3, rhy: -22, rhz: -4, curl: 0 }, 'out'], [0.36, HOLD], [0.6, { ...HOLD, bend: 6, faceUp: -12 }],
  [DIE.knees, KNEELS], [1.45, { ...KNEELS, bend: 11, faceUp: -20 }]], {}, { end: { ...KNEELS, bend: 11, faceUp: -20 } });
const die: QaMove = {
  long: 3.4, fps: 20, n: 69, kind: 'die', pose: diePose,
  comb: (t) => {
    if (t < DIE.drop) return null;
    const c = combIn(solve(QA_BODY, boned(diePose(DIE.drop)) as never)), u = clamp((t - DIE.drop) / 0.38), k = smooth(u), ring_ = u >= 1 ? 2.2 * Math.max(0, Math.sin((t - DIE.drop - 0.38) * 16)) * Math.exp(-(t - DIE.drop - 0.38) * 9) : 0;
    return { at: [c.back[0] + 7 * k, c.back[1] - 7 * k, mixn(c.back[2], 2.2, u * u) + ring_], way: norm(lerp3(c.way, [0.72, -0.62, -0.05], k)), across: norm(lerp3(c.across, [0.62, 0.72, 0.03], k)) };
  },
};
export const QA_MOVES: Readonly<Record<string, QaMove>> = { idle, walk, attack, die, reel, glassIn, glassOut, reflect, shatter };
/** The lists' order in her file, as today's. */
export const QA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'glassIn', 'glassOut', 'reflect', 'shatter'] as const;

// --- A POSE MADE A SKELETON ---
const STAND = standing(QA_BODY);
export function boned(p: Pose): Bones {
  return {
    ...STAND, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side, faceTurn: p.faceTurn, faceUp: p.faceUp, faceTilt: p.faceTilt,
    lfz: p.pz + 5, rfz: p.pz + 5, lfx: p.px, rfx: p.px, lfp: 45, rfp: 45,
    rhIn: 1, rhx: p.rhx, rhy: p.rhy, rhz: p.rhz, re: p.re, lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, le: p.le, wAz: p.az, wEl: p.el, wRoll: p.cr,
  } as Bones;
}
export interface Stood { s: Skeleton; x: QaExtra; yaw: number }
export function stoodAt(m: QaMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  if (m.stood) return m.stood(t);
  return stand(m.pose(t), m.comb?.(t));
}
export function stand(p: Pose, comb: QaExtra['comb'] = null): Stood {
  return { s: solve(QA_BODY, boned(p) as never), yaw: p.yaw, x: { curl: clamp(p.curl), wrist: p.wrist, roll: p.turnh, eyes: p.eyes, hot: clamp(p.hot), flash: p.flash, crown: p.crown, crack: p.crack, comb } };
}

// --- HER CLOTH ---
const LINKS = 5;
const WIDE = [8.6, 9.6, 11.2, 13.6, 17.4];
const TRAIN = 5, TL = 8.6, TW = [18.5, 21, 22.5, 23.5, 24];
/** How her train lies as she stands: behind her, swept round to her right. */
const LIE = [172, 180, 192, 208, 226];
class Chain {
  P: V3[]; V: V3[]; was: V3 | null = null;
  constructor(at: V3, n: number, public link: number, public drag: number) { this.P = Array.from({ length: n }, (_, i) => [at[0], at[1], at[2] - link * (i + 1)] as V3); this.V = this.P.map(() => [0, 0, 0] as V3); }
  /** `take`: how much of its root's own way it is carried along (heavy cloth over legs that go with her). */
  step(root: V3, way: V3 | null, floor: number, dt: number, take = 0): void {
    if (take && this.was) { const d = mul(sub(root, this.was), take); this.P = this.P.map((p, i) => add(p, mul([d[0], d[1], d[2] * 0.6], 1 - 0.1 * i))); }
    this.was = root;
    const Q = this.P.map((p, i) => { const v = this.V[i], k = 1 - this.drag * (1 + 0.2 * i) * dt; this.V[i] = [v[0] * k, v[1] * k, v[2] * (1 - 2.2 * dt) - 620 * dt]; return add(p, mul(this.V[i], dt)); });
    for (let it = 0; it < 6; it++) {
      let up = root;
      for (let i = 0; i < Q.length; i++) {
        if (way && i === 0) Q[0] = lerp3(Q[0], add(root, mul(way, this.link)), 0.12);
        const d = sub(Q[i], up), L = len(d) || 1;
        if (L > this.link || L < this.link * 0.5) Q[i] = add(up, mul(d, (L > this.link ? this.link : this.link * 0.5) / L));
        const fl = floor + (Q.length - 1 - i) * 1.2;
        if (Q[i][2] < fl) Q[i] = [Q[i][0], Q[i][1], fl];
        up = Q[i];
      }
    }
    this.V = Q.map((q, i) => mul(sub(q, this.P[i]), 1 / dt));
    this.P = Q;
  }
}
const CLOTHS = new Map<QaMove, QaCloth[]>();
/** What hangs on her through all of a move, a picture at a time. */
export function clothOf(m: QaMove): QaCloth[] {
  const have = CLOTHS.get(m);
  if (have) return have;
  const dt = 1 / 120, out: QaCloth[] = [], lead = m.loop ? m.long * 3 : 1.6;
  const at = (t: number): Stood => stoodAt(m, m.loop ? t : Math.max(0, t));
  const first = at(-lead), hipOf = (g: Stood): V3 => g.s.pelvis;
  const LINK = (hipOf(stand(REST))[2] - 1.4) / LINKS;
  const skirt = new Chain(hipOf(first), LINKS, LINK, 2.8), sl = new Chain(first.s.handL, 4, 5.6, 3.4), sr = new Chain(first.s.handR, 4, 5.6, 3.4);
  const A = skirt.P.map(() => first.yaw), W = A.map(() => 0);
  let X = 0, past = first.s.pelvis, vz = 0, next = 0;
  const lieAt = (hem: V3, yaw: number): V3[] => { let p = hem; return LIE.map((a) => { const r = (a + yaw) * D; p = [p[0] + Math.cos(r) * TL, p[1] + Math.sin(r) * TL, 0.8]; return p; }); };
  const hemBack = (): V3 => { const c = skirt.P[LINKS - 1], a = A[LINKS - 1] * D; return [c[0] - Math.cos(a) * 13, c[1] - Math.sin(a) * 13, 1]; };
  let T = lieAt(hemBack(), 0);
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = at(t), go = m.go ? m.go(m.loop ? t : Math.max(0, t)) : 0;
    X += go * dt;
    const w = (p: V3): V3 => [p[0] + X, p[1], p[2]];
    vz += ((g.s.pelvis[2] - past[2]) / dt - vz) * 0.2;
    past = g.s.pelvis;
    const down = mul(g.s.hips[2], -1);
    skirt.step(w(g.s.pelvis), norm(lerp3(down, [0, 0, -1], 0.35)), 1.2, dt, m.go ? 0 : 0.55);
    sl.step(w(lerp3(g.s.elbowL, g.s.handL, 0.45)), null, 1.2, dt);
    sr.step(w(lerp3(g.s.elbowR, g.s.handR, 0.45)), null, 1.2, dt);
    for (let i = 0; i < LINKS; i++) { const to = i ? A[i - 1] : g.yaw; W[i] += ((to - A[i]) * (260 - i * 26) - W[i] * 15) * dt; A[i] += W[i] * dt; }
    // (the train: each of it drawn after the one before it, and, standing, let lie as she likes it)
    const hem = hemBack(), lie = lieAt(hem, A[LINKS - 1]);
    let up = hem;
    const calm = m.loop ? (m.go ? 0 : 1) : t < 0 ? 1 : 1.2 * dt / 0.12 * ramp(t, m.long - 0.5, m.long);
    T = T.map((p, i) => {
      const d = sub(p, up), L = Math.hypot(d[0], d[1]) || 1, k = L > TL ? TL / L : L < TL * 0.72 ? (TL * 0.72) / L : 1;
      let q: V3 = [up[0] + d[0] * k, up[1] + d[1] * k, 0.8];
      if (calm > 0) q = lerp3(q, lie[i], Math.min(1, calm));
      up = q;
      return q;
    });
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const fall = clamp(-vz * 0.02, -3, 9), un = (p: V3): V3 => [p[0] - X, p[1], p[2]], ph = m.loop ? (t / m.long) * Math.PI * 2 : t * 5;
      out.push({
        c: skirt.P.map(un), turn: [...A], flare: WIDE.map((v, i) => v + (m.stood ? 0 : m.pose(m.loop ? t : Math.max(0, t)).wide) * ((i + 1) / LINKS) + (fall + clamp(Math.abs(W[i]) * 0.012, 0, 7)) * ((i + 1) / LINKS) ** 1.3),
        // (as she rises out of it her train is lifted off the floor at its root, and lies down again)
        train: T.map((p, i) => { const q = un(p); return [q[0], q[1] + (m.go ? 1.6 * Math.sin(ph - i * 1.1) * (i / TRAIN) : 0), 0.9 + Math.max(0, skirt.P[LINKS - 1][2] - 2) * (1 - (i + 1) / TRAIN) ** 1.5 + clamp(fall * 0.4, 0, 3) * (i & 1)] as V3; }),
        wide: TW.map((v, i) => v + fall * 0.3 * (i / TRAIN)), sleeveL: [...sl.P.map(un)], sleeveR: [...sr.P.map(un)],
      });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  CLOTHS.set(m, out);
  return out;
}
/** Picture `i` of a move. */
export function frameOf(m: QaMove, i: number): QaFrame {
  const t = i / m.fps, g = stoodAt(m, t);
  return { s: g.s, x: g.x, cloth: clothOf(m)[i], t };
}
void combIn;
