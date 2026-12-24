// THE PHYSICIAN'S ENTRANCE (floor 14), THE NEXT BED: HIM. His own body, clothes and colours (art/physician.ts by way of art/physician_action.ts,
// his fight's); only the movement is new, and what he has in his hands: a brass watch while he counts, then his cane, taken up from the head of
// the dead man's table. One movement from the counting to his fight's own stand (KEYS), said on his own axes; `spin` is which way he is turned
// (skeleton.ts TurnView: -135 to the left of the picture, -45 at us, 45 to its right, 0 as his fight's `front`).
// Nothing of the game imports this file; baked by tools/bake_physician_next.ts.
// The tables, the dead man and the lamp: art/physician_beds.ts.
import type { Painted, Ramp } from './kit';
import { physicianActionMob } from './physician_action';
import { PH_BODY, PH_REST, caneOf, physicianStand } from './physician';
import { paintMobOn, sphere } from './new_mobs3';
import type { Bit, Mob, MobMove, Moment, Put } from './new_mobs3';
import { stage } from './skin';
import { turnedStage } from './warrior_up';
import type { Stage } from './skin';
import { add, bonesAt, cross, elbowFor, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import type { Dead } from './physician_beds';

const BRASS: Ramp = ['#38280f', '#5a4218', '#a07a36', '#d0a656', '#ecca7c'];
const B = PH_BODY;
const R = PH_REST;
const D = Math.PI / 180;
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl(v) ** 2 * (3 - 2 * cl(v));
/** WHERE HE STANDS by the dead man's table: on its far side, by the chest (the table's own measure, art/physician_beds.ts: 40 to a tile). */
export const AT_TABLE: readonly [number, number] = [6, -25];
/** A point of that table (x, y, height) on his own axes, him turned `spin`: forward, to his left, up. */
export function fromTable(spin: number, t: V3): V3 {
  const k = 39.19 / 40;
  const x = (t[0] - AT_TABLE[0]) * k;
  const y = -(t[1] - AT_TABLE[1]) * k;
  const [c, n] = [Math.cos(-spin * D), Math.sin(-spin * D)];
  return [x * c - y * n, x * n + y * c, t[2]];
}
/** On the picture: dots from his place on the floor (right, down) of a point on his own axes. */
export function onPicture(spin: number, p: V3): [number, number] {
  const G = Math.sqrt(2 / 3);
  const [c, n] = [Math.cos(spin * D), Math.sin(spin * D)];
  const [a, b] = [p[0] * c - p[1] * n, p[0] * n + p[1] * c];
  return [G * (a + b), G * 0.5 * (a - b) - p[2]];
}

// =============================================================================================
// WHEN, seconds from the scene's beginning (written for the game: godot/scripts/physician_next_times.gd)

export const T = {
  /** The nods as he counts, the last he makes, and the watch's lid. */
  NODS: 4, NOD: 0.45, LID: 2.0,
  /** The wrist let go; the sheet taken, over the face, smoothed. */
  DROP: 2.3, SHEET: 2.72, COVER: 3.5,
  /** The cane in his hand; his whole height; on the chain; the lamp comes; over the hero; off the cane. */
  TAKE: 4.1, TALL: 4.7, HOOK: 5.1, GO: 5.6, MID: 6.45, FREE: 6.6,
  /** The cane at the empty table; his fight's stand; the end. */
  POINT: 7.3, STAND: 9.0, OVER: 9.6,
} as const;
/** The dead man's wrist as he holds it; where his cane leans at the table's head (its knob, its foot). */
export const WRIST: V3 = [1, 3, 45];
export const LEANS: { knob: V3; foot: V3 } = { knob: [-31.6, 6, 32], foot: [-38, 9, 0.4] };

export interface Key {
  readonly t: number;
  readonly spin: number;
  readonly p: Partial<Bones>;
  /** Each hand from the floor under him; the cane's way; where each elbow points. */
  readonly l: V3;
  readonly r: V3;
  readonly az?: number;
  readonly el?: number;
  readonly wl?: V3;
  readonly wr?: V3;
  readonly ease?: 'in' | 'out' | 'lin' | 'io';
}
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'bend', 'twist', 'side', 'roll', 'faceUp', 'faceTurn', 'faceTilt', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz', 'lft', 'rft', 'lk', 'rk'] as const;
const Z = R.pz;
const SL = -135;
const at = (t: V3): V3 => fromTable(SL, t);
const STAND = bonesAt(physicianStand().keys, R, 0);
const standS = solve(B, STAND);
const BENT: Partial<Bones> = { px: 3, pz: Z - 1.5, pitch: 12, bend: 26, twist: -8, faceUp: -22, faceTurn: 4, faceTilt: 16, lfx: 4, lfy: 4, rfx: -9, rfy: -4 };
const OVER_HIM: Partial<Bones> = { ...BENT, px: 6, pz: Z - 3, pitch: 17, bend: 33, twist: 2, faceUp: -28, faceTurn: 6, faceTilt: 4 };
const WATCH: V3 = [37, -3, 55];
const WL: V3 = [0, 0.75, -0.65];
const WR: V3 = [-0.2, -0.6, -0.8];
const caneWay = (() => { const w = norm(sub(at(LEANS.foot), at(LEANS.knob))); return { az: Math.atan2(w[1], w[0]) / D, el: Math.asin(w[2]) / D }; })();
const GRIP = add(at(LEANS.knob), mul(norm(sub(at(LEANS.foot), at(LEANS.knob))), 2.6));
export const KEYS: readonly Key[] = [
  { t: 0, spin: SL, p: BENT, l: at(WRIST), r: WATCH },
  { t: T.LID + 0.12, spin: SL, p: BENT, l: at(WRIST), r: WATCH },
  // (he has his answer: a breath, the wrist opened out of his fingers)
  { t: T.DROP, spin: SL, p: { ...BENT, bend: 21, faceUp: -16, faceTilt: 6 }, l: at(WRIST), r: [34, -4, 50] },
  { t: T.DROP + 0.2, spin: SL, p: { ...BENT, bend: 21, faceUp: -18, faceTilt: 4 }, l: add(at(WRIST), [-3, 1, 5]), r: [20, -3, 46] },
  // THE SHEET, by its edge, from the chest up over the face
  { t: T.SHEET, spin: SL, p: { ...BENT, bend: 29, faceUp: -26, faceTilt: 2 }, l: at([-11, 2, 35]), r: [13, -5, 44] },
  { t: T.COVER, spin: SL, p: OVER_HIM, l: at([-30, 2, 35.5]), r: [14, -7, 40] },
  { t: T.COVER + 0.3, spin: SL, p: { ...OVER_HIM, faceUp: -26 }, l: at([-17, 3, 35]), r: [30, -10, 42] },
  // THE CANE, from the table's head
  { t: T.TAKE, spin: SL, p: { ...OVER_HIM, px: 7, bend: 30, twist: 14, faceUp: -14, faceTilt: 0 }, l: at([-14, -4, 38]), r: GRIP, az: caneWay.az, el: caneWay.el },
  // and up, and up
  { t: T.TALL, spin: SL, p: { px: 0, pz: Z + 1.2, pitch: -2, bend: -5, twist: 4, faceUp: -4, faceTurn: 0, faceTilt: 0, lfx: 5, lfy: 4, rfx: -9, rfy: -4 }, l: [3, 10, 33], r: [22, -8, 48], az: -14, el: -46, wl: [-0.5, 0.8, -0.3] },
  // THE CHAIN, caught high, his feet set
  { t: T.HOOK, spin: SL, p: { px: 9, pz: Z - 2, pitch: 9, bend: 3, twist: 20, faceUp: 6, faceTurn: 2, lfx: -10, lfy: 5, rfx: 14, rfy: -5 }, l: [6, 16, 44], r: [43, -5, 74], az: 0, el: 50, wl: [-0.4, 0.8, -0.3], ease: 'out' },
  { t: T.HOOK + 0.1, spin: SL, p: { px: 7, pz: Z - 3, pitch: 5, bend: 1, twist: 18, faceUp: 4, lfx: -10, lfy: 5, rfx: 14, rfy: -5 }, l: [4, 16, 42], r: [41, -5, 73], az: 0, el: 52, wl: [-0.4, 0.8, -0.3] },
  // HIS WHOLE LENGTH LAID BACK on it, and it does not come
  { t: T.GO, spin: SL + 8, p: { px: -16, pz: Z - 10, pitch: -27, bend: -13, twist: 12, faceUp: 16, faceTurn: 0, lfx: -15, lfy: 6, rfx: 14, rfy: -5 }, l: [-15, 17, 40], r: [15, -6, 71], az: 0, el: 62, wl: [-0.5, 0.8, -0.2], ease: 'out' },
  // IT COMES: hips, back, shoulder, the cane last, over his head
  { t: T.GO + 0.32, spin: -78, p: { px: -5, pz: Z - 4, pitch: -13, bend: -11, twist: -20, faceUp: 14, faceTurn: 4, lfx: -9, lfy: 7, rfx: 8, rfy: -7, rfz: 4 }, l: [-4, 18, 45], r: [10, -15, 85], az: -40, el: 72, wl: [-0.4, 0.8, -0.2], wr: [0, -0.9, -0.3], ease: 'in' },
  { t: T.GO + 0.62, spin: 6, p: { px: 4, pz: Z - 4, pitch: 4, bend: -2, twist: -4, faceUp: 12, faceTurn: 0, lfx: -15, lfy: 5, lfz: 2, rfx: 15, rfy: -5 }, l: [-10, 17, 45], r: [30, -13, 79], az: -14, el: 68, wl: [-0.4, 0.7, -0.4], wr: [0, -0.8, -0.6], ease: 'lin' },
  { t: T.MID, spin: 45, p: { px: 9, pz: Z - 4.5, pitch: 13, bend: 9, twist: 22, faceUp: 10, faceTurn: -10, lfx: -17, lfy: 3, rfx: 19, rfy: -3 }, l: [-14, 14, 44], r: [45, -8, 64], az: 0, el: 61, wl: [-0.4, 0.7, -0.4], wr: [0, -0.6, -0.8], ease: 'out' },
  // (flung on, off the end of the cane)
  { t: T.FREE + 0.16, spin: 45, p: { px: 12, pz: Z - 6, pitch: 17, bend: 12, twist: 26, faceUp: 8, faceTurn: -8, lfx: -17, lfy: 3, rfx: 19, rfy: -3 }, l: [-15, 14, 42], r: [50, -8, 55], az: -4, el: 24, wl: [-0.4, 0.7, -0.4], wr: [0, -0.6, -0.8], ease: 'out' },
  // THE NEXT BED
  { t: T.POINT, spin: 45, p: { px: 1, pz: Z + 1, pitch: 0, bend: -3, twist: 14, faceUp: 0, faceTurn: -10, faceTilt: 0, lfx: -6, lfy: 3, rfx: 6, rfy: -3 }, l: [-3, 9, 34], r: [36, -7, 65], az: -4, el: -1, wl: [-0.6, 0.7, -0.3], wr: [0, -0.5, -0.85] },
  // (and his beak round to you, at last)
  { t: T.POINT + 0.4, spin: 45, p: { px: 1, pz: Z + 1, pitch: 0, bend: -3, twist: 14, faceUp: -10, faceTurn: -50, faceTilt: -9, lfx: -6, lfy: 3, rfx: 6, rfy: -3 }, l: [-3, 9, 34], r: [36, -7, 65], az: -4, el: -1, wl: [-0.6, 0.7, -0.3], wr: [0, -0.5, -0.85] },
  { t: T.STAND, spin: 45, p: { px: 1, pz: Z + 0.4, pitch: 0, bend: -2, twist: 14, faceUp: -10, faceTurn: -50, faceTilt: 4, lfx: -6, lfy: 3, rfx: 6, rfy: -3 }, l: [-3, 9, 34], r: [36, -7, 64.5], az: -4, el: -2, wl: [-0.6, 0.7, -0.3], wr: [0, -0.5, -0.85] },
  // (his left hand into his coat; the cane down before him; his fight's stand)
  { t: T.STAND + 0.3, spin: 24, p: { px: 0, pz: Z, pitch: 2, bend: 3, twist: 4, faceUp: -4, faceTurn: -22, faceTilt: 2, lfx: -2, lfy: 3, rfx: 3, rfy: -3, rfz: 2 }, l: [9, 1, 48], r: [22, -8, 48], az: -8, el: -44, wl: [-0.3, 0.9, -0.2], wr: [-0.2, -0.7, -0.6] },
  { t: T.OVER, spin: 0, p: Object.fromEntries(FIELDS.map((f) => [f, STAND[f]])) as Partial<Bones>, l: standS.handL, r: standS.handR, az: R.wAz, el: R.wEl, wl: [-0.2, 0.75, -0.6], wr: [-0.4, -0.75, -0.5] },
];

/** What there is of him at a moment. */
export interface Said {
  readonly spin: number;
  readonly pose: Partial<Bones>;
  /** The watch in his right hand: how far open its lid is (1 open; none: put away). */
  readonly watch: number | null;
  readonly cane: boolean;
  readonly syringe: boolean;
  /** How far his cuffs are drawn back off his gloves (0: as his fight has them). */
  readonly cuffs: number;
}
export function himAt(t: number): Said {
  let i = 0;
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++;
  const [a, b] = [KEYS[i], KEYS[i + 1]];
  const u = cl((t - a.t) / (b.t - a.t));
  const k = b.ease === 'lin' ? u : b.ease === 'in' ? u ** 1.7 : b.ease === 'out' ? 1 - (1 - u) ** 2 : sm(u);
  const mix = (x: number, y: number): number => x + (y - x) * k;
  const p: Record<string, number> = {};
  for (const f of FIELDS) p[f] = mix((a.p[f] ?? R[f] ?? 0) as number, (b.p[f] ?? R[f] ?? 0) as number);
  // (his head goes down with each count, and his shoulders a hair; then no more)
  const n = t / T.NOD;
  if (n < T.NODS) {
    const d = Math.max(0, Math.sin(n * Math.PI * 2 - 0.6)) ** 1.5;
    p.faceUp -= 9 * d;
    p.pz -= 0.7 * d;
  }
  if (t > T.HOOK + 0.1 && t < T.GO) p.px += Math.sin(t * 95) * 0.5;
  const l = lerp3(a.l, b.l, k);
  const r = lerp3(a.r, b.r, k);
  const pose: Partial<Bones> = { ...p, lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], wAz: mix(a.az ?? caneWay.az, b.az ?? caneWay.az), wEl: mix(a.el ?? caneWay.el, b.el ?? caneWay.el) };
  const all = { ...R, ...pose } as Posed;
  const le = elbowFor(B, all, true, norm(lerp3(a.wl ?? WL, b.wl ?? WL, k)));
  const re = elbowFor(B, { ...all, le } as Posed, false, norm(lerp3(a.wr ?? WR, b.wr ?? WR, k)));
  return {
    spin: mix(a.spin, b.spin), pose: { ...pose, le, re },
    watch: t < T.DROP + 0.16 ? 1 - cl((t - T.LID) / 0.07) : null,
    cane: t >= T.TAKE, syringe: t >= T.STAND + 0.32, cuffs: 1 - sm((t - T.STAND - 0.1) / 0.45),
  };
}
export const skeletonOf = (q: Said): Skeleton => solve(B, { ...R, ...q.pose } as Posed);

function watch(put: Put, s: Skeleton, st: Stage, open: number): void {
  // (flat to us on his fingers; its lid up over it)
  const n = norm(st.eye);
  const u = norm(cross([0, 0, 1], n));
  const v = norm(cross(n, u));
  const RR = 6.2;
  const c = add(s.handR, add(mul(v, RR + 0.6), mul(n, 2)));
  put('watch', 'case', { k: 'ball', c: add(c, mul(n, -1)), ax: [mul(u, RR + 1.1), mul(v, RR + 1.1), mul(n, 1)], skin: BRASS });
  put('watch', 'face', { k: 'panel', c: add(c, mul(n, 0.4)), u: mul(u, RR), v: mul(v, RR), skin: (a, b) => {
    const r = Math.hypot(a, b) / RR;
    if (r > 1) return null;
    const hand = (g: number, long: number, w: number): boolean => { const x = a * Math.cos(g) + b * Math.sin(g); return x > -0.6 && x < long && Math.abs(-a * Math.sin(g) + b * Math.cos(g)) < w; };
    if (hand(1.35, 4.4, 0.55) || hand(-0.35, 3, 0.75)) return '#1c1614';
    if (r > 0.74 && r < 0.9 && Math.abs(Math.sin(Math.atan2(b, a) * 2)) < 0.24) return '#4a3a28';
    return r > 0.9 ? '#a07a36' : a + b > 3.4 ? '#fffdf2' : '#ece4cc';
  } });
  // THE LID, on its hinge at the top: up behind the watch, or down over its face
  const g = open * 2.25;
  const hinge = add(c, mul(v, RR + 0.8));
  const way = add(mul(v, -Math.cos(g)), mul(n, Math.sin(g)));
  put('lid', 'lid', { k: 'ball', c: add(hinge, mul(way, RR + 0.6)), ax: [mul(u, RR + 0.9), mul(way, RR + 0.7), mul(norm(cross(u, way)), 0.9)], skin: BRASS });
  // (its chain, hung in a bow to his coat)
  let a = add(c, mul(u, RR + 0.8));
  const from = a;
  const to = add(s.ribs, mul(s.chest[0], 7.5));
  for (let i = 1; i <= 9; i++) {
    const k = i / 9;
    const b = add(lerp3(from, to, k), [0, 0, -9 * Math.sin(k * Math.PI)]);
    put('watch', 'chain', { k: 'rod', a, b, ra: 0.55, rb: 0.55, ramp: i % 2 ? BRASS : ['#1e1408', '#38280f', '#7a5a26', '#a07a36', '#c49a4a'] });
    a = b;
  }
}
const NAME = "The Physician's next bed";
const LEFT = new Set(['armL', 'foreL', 'handL']);
const RIGHT = new Set(['foreR', 'handR', 'cane']);
/** His picture's canvas: his place on the floor in its middle, whichever way he is turned. */
export const CANVAS = { w: 400, h: 320, ax: 200, ay: 240 } as const;
/** Him in a moment. `over`: only what of him lies over the table and the dead man (his arms; the rest of him is behind them). */
export function paintNext(q: Said, over = false): Painted {
  const G = physicianActionMob();
  const bits = (st: Stage, m: Moment): Bit[] => {
    if (m.move !== NAME) return G.bits(st, m);
    const own = G.bits(st, m).filter((b) => (q.syringe || b.part !== 'syringe') && (q.cane || b.part !== 'cane'));
    // (his cuffs are wide and round at their ends, and close over his gloves: drawn back up the arm here, and the gloves a little fuller, so that
    // each hand is seen on what it holds; as his fight's again by the end)
    const w = q.cuffs;
    for (let i = 0; i < own.length; i++) {
      const b = own[i];
      const sd = b.part.endsWith('L') ? 'L' : 'R';
      const [el, hand] = sd === 'L' ? [m.s.elbowL, m.s.handL] : [m.s.elbowR, m.s.handR];
      const back = norm(sub(el, hand));
      if (b.part === `fore${sd}` && b.shape.k === 'rod') own[i] = { ...b, shape: { ...b.shape, b: add(b.shape.b, mul(back, w * (b.piece.startsWith('cuff') ? 4.4 : 3))) } };
      else if (b.part === `hand${sd}` && b.shape.k === 'ball') own[i] = { ...b, shape: { ...b.shape, c: add(b.shape.c, mul(back, w)), ax: [mul(b.shape.ax[0], 1 + 0.9 * w), mul(b.shape.ax[1], 1 + 0.35 * w), mul(b.shape.ax[2], 1 + 0.6 * w)] } };
      else if (b.part === `hand${sd}` && b.shape.k === 'rod') own[i] = { ...b, shape: { ...b.shape, ra: b.shape.ra * (1 + 0.7 * w), rb: b.shape.rb * (1 + 0.7 * w) } };
    }
    const put: Put = (part, piece, shape) => own.push({ part, piece, shape });
    if (q.watch !== null) watch(put, m.s, st, q.watch);
    return over ? own.filter((b) => LEFT.has(b.part) || (q.watch === null && RIGHT.has(b.part))) : own;
  };
  const move = { name: NAME, motion: { keys: [{ at: 0, pose: q.pose }, { at: 1, pose: q.pose }] }, rest: PH_REST } as MobMove;
  const mob: Mob = { ...G, bits, grains: undefined, more: { ...G.more, next: move } };
  return paintMobOn(mob, 'next', 0.5, turnedStage(stage('front', CANVAS.ax, CANVAS.ay, CANVAS), q.spin));
}
/** His fight's own stand, its first picture, as his fight has it. */
export const paintStand = (): Painted => paintMobOn(physicianActionMob(), 'stand', 0, stage('front', CANVAS.ax, CANVAS.ay, CANVAS));
/** The end of his cane, dots from his place on the floor, for the chain. */
export const caneEnd = (q: Said): [number, number] => onPicture(q.spin, caneOf(skeletonOf(q)).tip);
/** The dead man then: his arm in his hand, let go and swinging; the sheet up over his face; the cane at his table's head till it is taken. */
export function deadAt(t: number): Dead {
  const u = t - T.DROP;
  const cane: Dead['cane'] = t < T.TAKE ? { knob: [...LEANS.knob], foot: [...LEANS.foot] } : undefined;
  if (u <= 0) return { held: [...WRIST], over: 0, cane };
  if (u < 0.24) return { held: [...WRIST], fall: u / 0.24, swing: 24, over: 0, cane };
  const swing = 24 * Math.exp(-(u - 0.24) * 1.9) * Math.cos((u - 0.24) * 7.5);
  return { swing: Math.abs(swing) < 0.8 ? 0 : Math.round(swing), over: sm((t - T.SHEET) / (T.COVER - T.SHEET)), cane };
}
