// THE RAT KING'S ENTRANCE, MOVING (docs/audit/2026-12-23/ratking): every moment of it by the clock, seconds from its start. Nothing of the
// game imports this file: tools/bake_ratking_entrance.ts paints it, godot/scripts/boss_cines/ratking.gd plays it.
//   He squeezes out between the bars, chest out, and marches; shakes out his strip of cloth: "Hear ye! Hear ye!"; one grand step more, and the tail
//   snaps taut and he is down on his face exactly on "...Squeak!". Silence. Up, his crown over one eye; he looks at the tail; at you; takes
//   it over his shoulder and hauls; the eyes open; the iron goes; the knot comes out over him and he goes up with it; it rears into the
//   King; he sets his crown straight; the King comes down on all fours, and the rats too many run off.
// WHERE: the grating's middle at the floor is 0, 0, 0; x out into the cistern, y along the wall to the screen's right, z up (39.19 to a tile).
import { along1 } from './along_keys';
import { Comp, about, add, lerp, lerpV, mul, placedBits, sub } from './ratking_parts';
import * as H from './ratking_herald';
import * as B from './ratking_giant';
import type { GiantPose } from './ratking_giant';
import type { HeraldPose } from './ratking_herald';
import type { V3 } from './skeleton';

export const S = H.HERALD_S;
/** Where the King stands and his fight begins; and the way he is turned (degrees, toward the screen's right). */
export const STAND: V3 = [150, 6, 0];
export const YAW = 38;
/** The times. LINE: his voice begins; SQUEAK: 2.47 s into it (measured in ratking_m0_1.ogg), the yank laid on it. */
export const T = { OUT: 0.42, STOP: 1.6, LINE: 1.3, STEP: 3.25, SQUEAK: 3.77, FACE: 3.93, UP: 4.4, LOOK: 4.9, YOU: 5.2, TAKE: 5.45, HAUL: 5.75, BURST: 6.75, REAR: 7.0, REARED: 7.95, DROP: 8.5, SLAM: 8.72, GONE: 9.1 } as const;

const e01 = (a: number, b: number, t: number): number => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return v * v * (3 - 2 * v); };
const quick = (a: number, b: number, t: number): number => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return 1 - (1 - v) ** 3; };
/** Two poses mixed, number by number. */
export function mix<A>(a: A, b: A, k: number): A {
  if (k <= 0) return a;
  if (k >= 1) return b;
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k) as unknown as A;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mix(v, b[i], k)) as unknown as A;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o: Record<string, unknown> = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = (a as Record<string, unknown>)[key], y = (b as Record<string, unknown>)[key];
      o[key] = x === undefined || y === undefined ? (k < 0.5 ? x : y) : mix(x, y, k);
    }
    return o as A;
  }
  return k < 0.5 ? a : b;
}
/** Poses along keys: held from each to the next by a smooth step. */
const keyed = <A>(keys: readonly (readonly [number, A])[], t: number): A => {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  return mix(keys[i][1], keys[i + 1][1], e01(keys[i][0], keys[i + 1][0], t));
};

/** How loud his voice is, each twentieth of a second of it (measured in ratking_m0_1.ogg): his mouth goes by it. */
const LOUD = [0, 36, 53, 55, 61, 56, 44, 18, 19, 45, 33, 27, 23, 21, 16, 9, 3, 0, 0, 0, 0, 10, 48, 84, 70, 83, 80, 69, 47, 15, 24, 54, 45, 31, 29, 25, 24, 22, 10, 2, 0];
const said = (t: number): number => { const i = (t - T.LINE) * 20; const a = Math.floor(i); return a < 0 || a >= LOUD.length - 1 ? 0 : Math.min(1, lerp(LOUD[a], LOUD[a + 1], i - a) / 58); };

const READ: HeraldPose = { ...H.READING, tail: [] };
/** Marching, chest out: his arms at his sides swinging, no strip yet. */
const MARCH: HeraldPose = { ...READ, strip: undefined, lean: -10, hunch: -8, hp: 18, hr: 0, hy: -4, gape: 0, lids: 0.55, brow: -0.6, hands: [[1.6, 5.2, 6.2], [1.6, -5.2, 6.2]], elbows: [[-0.8, 1, -0.4], [-0.8, -1, -0.4]], fists: [true, true], feet: [[0, 2.5, 0], [0, -2.5, 0]] };
/** The great step: a leg flung up before him, thrown back over his heels. */
const STRIDE: HeraldPose = { ...READ, hips: [-1.4, 0, 4.1], lean: -22, hunch: -6, hp: 24, gape: 0, lids: 0.75, brow: -1, feet: [[5.6, 2.6, 4.4], [-1.4, -2.7, 0]], heels: [-38, 0], hands: [[6.2, 4.6, 14.4], [-3.4, -9.4, 13.6]] };
const PLANT: HeraldPose = { ...STRIDE, hips: [2.2, 0, 3.9], lean: 8, hp: 14, feet: [[6.6, 2.6, 0], [-3.4, -2.7, 0]], heels: [-8, 24] };
/** Jerked: his seat goes back, the rest of him goes on. */
const JERK: HeraldPose = { ...READ, strip: undefined, hips: [-3.6, 0, 7.4], lean: 66, hunch: 8, hy: 0, hp: 18, hr: 0, gape: 1, lids: 0, brow: -1, feet: [[-7.2, 2.6, 5.2], [-8.0, -2.4, 3.4]], heels: [70, 76], hands: [[12.5, 5.4, 12.4], [11.5, -5.4, 12.0]], elbows: [[0, 1, 0.3], [0, -1, 0.3]], fists: [false, false], crown: { tilt: 14, up: 2.2 } };
/** Flat on his face. */
const FLAT: HeraldPose = { ...JERK, hips: [-3.0, 0, 3.6], lean: 88, hunch: 2, hp: -26, gape: 0.1, lids: 1, brow: 0, feet: [[-9.6, 3.2, 0.2], [-9.6, -3.2, 0.2]], heels: [88, 88], hands: [[8.6, 8.0, 0.9], [8.8, -8.0, 0.9]], elbows: [[0.4, 1, 0.3], [0.4, -1, 0.3]], crown: { tilt: 30, up: -0.2 } };
const PUSH: HeraldPose = { ...FLAT, hips: [-1.6, 0, 5.4], lean: 60, hunch: 6, hp: -6, lids: 0.6, feet: [[-4.6, 2.6, 0], [-1.0, -2.7, 0]], heels: [50, 10], hands: [[6.4, 5.4, 1.0], [6.8, -5.2, 1.0]], crown: { tilt: 34, up: -0.5 } };
/** Up, his crown down over one eye. */
const CROSS: HeraldPose = { ...READ, strip: undefined, lean: 4, hunch: 6, hy: 0, hp: 2, hr: -4, gape: 0, lids: 0.5, brow: 0.9, hands: [[2.2, 4.8, 5.6], [2.2, -4.8, 5.6]], elbows: [[-0.6, 1, -0.2], [-0.6, -1, -0.2]], fists: [true, true], feet: [[0.2, 2.6, 0], [-0.4, -2.8, 0]], crown: { tilt: -34, up: -0.5 } };
const AT_TAIL: HeraldPose = { ...CROSS, hy: -58, hp: -12, hunch: 10, look: [-0.35, -0.2], lids: 0.35 };
const AT_YOU: HeraldPose = { ...CROSS, hy: 30, hp: 6, hunch: 2, look: [0.1, 0.05], lids: 0.62, brow: 0.35, hr: 5 };

/** Where he is, and how turned, at `t`. */
function place(t: number): { at: V3; yaw: number } {
  const x = t < T.STOP ? lerp(-16, 104, along1([0, T.OUT, 0.55, T.STOP - 0.1, T.STOP], [0.03, 0.2, 0.3, 0.985, 1], t)) : t < T.SQUEAK ? lerp(104, 117, e01(T.STEP + 0.12, T.SQUEAK - 0.04, t)) : lerp(117, 100, quick(T.SQUEAK, T.FACE + 0.1, t));
  if (t < T.UP) return { at: [x, 6, 0], yaw: 0 };
  // (his heaves: three, each a hand's breadth on, and what they gain lost again but for a little)
  const h = t - T.HAUL;
  const heave = h < 0 ? 0 : 4 * Math.floor(h / 0.34) + 9 * e01(0, 0.18, h % 0.34) - 5 * e01(0.2, 0.34, h % 0.34);
  const k = e01(T.TAKE, T.HAUL + 0.1, t);
  const yaw = -46 * e01(T.LOOK - 0.12, T.LOOK + 0.08, t) + 46 * e01(T.YOU - 0.04, T.YOU + 0.12, t) + 26 * k;
  return { at: [lerp(100, 116, k) + heave * 0.9, lerp(6, 34, k) + heave * 0.44, 0], yaw };
}
const toWorld = (p: V3, w: { at: V3; yaw: number }): V3 => add(w.at, about(mul(p, S), [0, 0, 1], w.yaw));
const toOwn = (p: V3, w: { at: V3; yaw: number }): V3 => mul(about(sub(p, w.at), [0, 0, 1], -w.yaw), 1 / S);

/** THE SMALL ONE at `t` (till the iron goes): his pose, his place, and his tail as points in the cistern. */
export function small(t: number): { P: HeraldPose; at: V3; yaw: number; tail: V3[] } {
  const w = place(t);
  let P: HeraldPose;
  if (t < T.STOP + 0.1) {
    // (short proud steps, his knees up; each foot stands where it was set down)
    const step = 0.5;
    const u = t / step;
    const foot = (side: number, ph: number): V3 => { const q = (((u + ph) % 1) + 1) % 1; return q < 0.5 ? [lerp(3.9, -3.9, q * 2), side * 2.5, 0] : [lerp(-3.9, 4.2, (q - 0.5) * 2), side * 2.5, 3.6 * Math.sin((q - 0.5) * 2 * Math.PI)]; };
    const go = 1 - e01(T.STOP - 0.12, T.STOP + 0.04, t);
    const sw = Math.sin(u * 2 * Math.PI) * go;
    // (between the bars he is as thin as he can make himself, and then he is not)
    const belly = t < T.OUT ? 0.58 : 1.05 + 0.2 * Math.exp(-(t - T.OUT) * 9) * Math.cos((t - T.OUT) * 34);
    const M: HeraldPose = { ...MARCH, belly, hips: [0, 0, 3.7 + 0.35 * Math.abs(sw)], side: 5 * sw, hr: -4 * sw, feet: [mix([0.2, 2.6, 0] as V3, foot(1, 0), go), mix([-0.6, -2.8, 0] as V3, foot(-1, 0.5), go)], hands: [[1.6 - 2.6 * sw, 5.4, 6.4], [1.6 + 2.6 * sw, -5.4, 6.4]] };
    P = t < T.LINE - 0.1 ? M : { ...mix(M, READ, e01(T.LINE - 0.1, T.LINE + 0.16, t)) };
    if (t < T.OUT) P = { ...P, hands: [[2.6, 1.9, 8.4], [2.6, -1.9, 8.4]], lids: 0.9, gape: 0 };
    // (the scrap whipped out from behind him and shaken open)
    const open = e01(T.LINE - 0.06, T.LINE + 0.16, t);
    if (t >= T.LINE - 0.06 && READ.strip) P = { ...P, fists: READ.fists, strip: { ...READ.strip, c: add(READ.strip.c, [-3 * (1 - open), 1.4 * (1 - open), 2.4 * (1 - open)]), v: mul(READ.strip.v, 0.15 + 0.85 * open), curl: 0.8 * open } };
    else P = { ...P, strip: undefined };
    P = { ...P, gape: Math.max(P.gape * 0, said(t)) };
  } else if (t < T.STEP + 0.05) {
    // READING: his free arm goes up and out on each "Hear ye", and he turns to the other half of an empty room for the second
    const a = said(t);
    const second = e01(T.LINE + 0.92, T.LINE + 1.1, t);
    const beat = Math.exp(-(((t - T.LINE - 0.2) / 0.22) ** 2)) + 1.25 * Math.exp(-(((t - T.LINE - 1.25) / 0.25) ** 2));
    P = { ...READ, gape: 0.05 + 0.95 * a, hp: 13 + 9 * beat, hy: lerp(-14, 20, second), hunch: -6 - 5 * beat, hips: [0, 0, 3.6 + 0.5 * beat], lids: 0.38 + 0.25 * (1 - Math.min(1, beat)), hands: [READ.hands[0], [1.4 - 0.6 * beat, -9.6 - beat, 13.8 + 3.4 * beat]] };
  } else if (t < T.SQUEAK) {
    P = keyed([[T.STEP, { ...READ, gape: 0.05, hp: 13, hy: 20 } as HeraldPose], [T.STEP + 0.22, STRIDE], [T.SQUEAK - 0.02, PLANT]], t);
  } else if (t < T.FACE) P = mix(mix(PLANT, JERK, quick(T.SQUEAK - 0.02, T.SQUEAK + 0.06, t)), FLAT, e01(T.SQUEAK + 0.06, T.FACE, t));
  else if (t < T.LOOK - 0.1) {
    // (flat; one twitch of a foot; then up)
    const tw = Math.exp(-(((t - 4.22) / 0.04) ** 2));
    P = keyed([[T.FACE, FLAT], [T.UP, FLAT], [T.UP + 0.2, PUSH], [T.LOOK - 0.12, CROSS]], t);
    if (t < T.UP) P = { ...P, feet: [P.feet[0], add(P.feet[1], [0, 0, 2.2 * tw])] };
  } else if (t < T.HAUL) {
    P = keyed([[T.LOOK - 0.12, CROSS], [T.LOOK + 0.08, AT_TAIL], [T.YOU - 0.04, AT_TAIL], [T.YOU + 0.12, AT_YOU], [T.TAKE, AT_YOU], [T.HAUL, haulPose(t, w)]], t);
  } else P = haulPose(t, w);
  P = { ...P, tail: [] };
  return { P, ...w, tail: tailAt(t, w, P) };
}
/** Leaning out on his own tail: further at each heave, his feet dug in, one before the other by turns. */
function haulPose(t: number, w: { at: V3; yaw: number }): HeraldPose {
  const Q = H.pulling(toOwn(HOLE, w));
  const h = Math.max(0, t - T.HAUL);
  const k = e01(0, 0.18, h % 0.34) - e01(0.2, 0.34, h % 0.34);
  const sh = 0.16 * Math.sin(h * 90) * k;
  const swap = Math.floor(h / 0.34) % 2;
  return { ...Q, lean: 46 + 14 * k, hips: [1.2 + 0.8 * k, sh, 4.4 - 0.3 * k], gape: 0.2 + 0.5 * k, lids: 0.35 + 0.35 * k, hy: -26, hp: 2 + 6 * k, crown: { tilt: lerp(-34, 12, e01(T.TAKE, T.HAUL, t)), up: 0 }, feet: swap ? [[0.6, 2.4, 0], [-5.6, -3.2, 0]] : Q.feet.map((f, i) => (i ? f : [f[0], f[1] + 0.9, f[2]])) as unknown as [V3, V3], heels: swap ? [10, 42] : Q.heels };
}
const HOLE: V3 = [10, 8, 28];
/** (as many points, evenly along) */
const even = (pts: V3[], n: number): V3[] => {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1])));
  return Array.from({ length: n }, (_, j) => { const d = (j / (n - 1)) * L[L.length - 1]; let i = 0; while (i < pts.length - 2 && d > L[i + 1]) i++; return lerpV(pts[i], pts[i + 1], (d - L[i]) / (L[i + 1] - L[i] || 1)); });
};
function tailAt(t: number, w: { at: V3; yaw: number }, P: HeraldPose): V3[] {
  const N = 15;
  const l = (P.lean * Math.PI) / 180;
  const rump = toWorld([P.hips[0] - 3.6 * Math.cos(l), 0, P.hips[2] + 3.4 * Math.sin(l) * 0.6 + 0.2], w);
  const back = about([-1, 0, 0], [0, 0, 1], w.yaw);
  const lying = (): V3[] => {
    const a = add(rump, mul(back, 9));
    const f: V3 = [a[0], a[1], 3];
    const pts: V3[] = [rump, f];
    for (let i = 1; i < 6; i++) { const q = i / 6; const p = lerpV(f, [16, 7.5, 3], q); pts.push([p[0], p[1] + 9 * Math.sin(q * Math.PI * 2.4 + 0.5) * Math.min(1, (f[0] - 16) / 60) * Math.sin(q * Math.PI), 3]); }
    pts.push([15, 7.5, 4], [-12, 8, 16]);
    return even(pts, N);
  };
  if (t < T.OUT + 0.1) return even([rump, add(rump, [-10, 0, -4]), [Math.min(-14, rump[0] - 24), 8, 6]], N);
  const taut = (): V3[] => even([rump, lerpV(rump, HOLE, 0.5), HOLE, [-12, 8, 30]], N);
  if (t < T.SQUEAK - 0.12) return lying();
  if (t < T.FACE) return lying().map((p, i) => lerpV(p, taut()[i], quick(T.SQUEAK - 0.12, T.SQUEAK + 0.01, t)));
  if (t < T.TAKE) return taut().map((p, i) => lerpV(p, lying()[i], e01(T.FACE + 0.02, T.FACE + 0.3, t)));
  const over = even(H.pulling(toOwn(HOLE, w)).tail.map((p) => toWorld(p, w)), 40);
  if (t < T.HAUL) { const a = even(lying(), 40); return over.map((p, i) => lerpV(a[i], p, e01(T.TAKE, T.HAUL - 0.05, t))); }
  return over;
}
/** How far the iron is bent, and how many of the eyes are open. */
export const bulgeAt = (t: number): number => (t < T.HAUL ? 0 : 30 * Math.min(1, ((t - T.HAUL) / (T.BURST - T.HAUL)) ** 1.3) + 3 * (e01(0, 0.18, (t - T.HAUL) % 0.34) - e01(0.2, 0.34, (t - T.HAUL) % 0.34)));
export const eyesAt = (t: number): number => (t < T.TAKE + 0.1 ? 0 : t < T.HAUL + 0.1 ? 0.07 : Math.min(1, 0.16 + (t - T.HAUL - 0.1) / 0.6));

// --- the King ---
const COMING: GiantPose = { hips: [-52, -4, 40], chest: [-8, 0, 54], head: [40, 0, 66], nod: -6, jaw: 48, arms: [[[26, 42, 30], [58, 40, 14]], [[22, -46, 28], [54, -52, 12]]], claws: 1.1, feet: [[-20, 34, 0], [-20, -36, 0]], tail: [[-82, 14, 28], [-98, 38, 26], [-110, 60, 24], [-118, 76, 24], [-124, 86, 24]] };
const ROARS: GiantPose = { ...B.REARED, chest: [-2, 0, 100], head: [54, 0, 136], nod: 20, jaw: 52, claws: 1.45, arms: [[[34, 46, 80], [80, 50, 86]], [[20, -56, 74], [62, -72, 88]]] };
const TALL: GiantPose = { ...B.REARED, hips: [-24, 0, 42], chest: [2, 0, 104], head: [48, 0, 138], nod: 4, arms: [[[36, 46, 104], [66, 44, 128]], [[24, -56, 100], [54, -66, 124]]] };
const DOWN: GiantPose = { hips: [-34, 0, 36], chest: [16, 0, 42], head: [64, 0, 48], nod: 12, jaw: 30, arms: [[[38, 38, 22], [66, 42, 7]], [[32, -42, 20], [58, -52, 7]]], claws: 1.5, feet: [[-4, 42, 0], [-2, -44, 0]], tail: B.REARED.tail };
const HEAP: GiantPose = { ...DOWN, hips: [-14, 0, 14], chest: [8, 0, 17], head: [22, 0, 15], nod: 0, jaw: 4, arms: [[[22, 24, 10], [30, 28, 5]], [[18, -26, 10], [26, -32, 5]]], feet: [[-10, 24, 0], [-8, -26, 0]], tail: [[-22, 0, 12], [-28, 4, 8], [-32, 6, 6], [-36, 6, 5], [-40, 4, 4]] };
export const giantAt = (t: number): GiantPose => keyed([[T.REAR - 0.1, COMING], [T.REARED - 0.12, B.REARED], [T.REARED + 0.14, ROARS], [T.DROP - 0.12, ROARS], [T.DROP + 0.06, TALL], [T.SLAM, DOWN], [T.SLAM + 0.08, DOWN], [T.GONE, HEAP]], t);
export const keepAt = (t: number): number => 1 - 0.72 * e01(T.SLAM + 0.02, T.GONE, t);
/** THE SMALL ONE from the burst on: flung up, down onto the brow, his crown set straight, and down with it all to where his fight has him. */
export function rider(t: number): { P: HeraldPose; at: V3; yaw: number; turn: number } {
  // (he has hold of it all the way: on the front of the knot as it comes, then on the King's brow, up and down)
  const brow = add(STAND, about(B.browOf(giantAt(Math.max(t, T.REAR))), [0, 0, 1], YAW));
  const C: HeraldPose = { ...H.CROWNED, tail: H.CROWNED.tail };
  const flat = [[-3, 0, 2.4], [-7, 0.6, 1.2], [-11, 2, -2], [-13, 2, -8]] as V3[];
  const cling: HeraldPose = { ...C, hips: [-2.4, 0, 3.5], lean: 58, hunch: 8, hy: -16, hp: 24, hr: -8, gape: 0.75, lids: 0, brow: -1, look: [0, -0.1], hands: [[6.6, 5.6, 1.2], [6.2, -5.8, 1.0]], elbows: [[-0.2, 1, 0.5], [-0.2, -1, 0.5]], fists: [true, true], feet: [[-6.4, 3.9, 0], [-5.6, -4.2, 0]], heels: [40, 34], crown: { tilt: 26, up: 0 }, tail: flat };
  if (t < T.REAR) {
    const crest = B.crestAt(0.25 + 0.75 * quick(T.BURST, T.REAR, t));
    const up = e01(T.BURST, T.BURST + 0.13, t);
    return { P: mix({ ...H.FLUNG, tail: flat, crown: { tilt: 20, up: 0.6 } } as HeraldPose, cling, up), at: lerpV(lerpV([118, 36, 6], crest, up), brow, e01(T.BURST + 0.1, T.REAR, t)), yaw: YAW - 20, turn: 0 };
  }
  const done: HeraldPose = { ...C, hands: [[2.4, 4.6, 6.6], [2.2, -4.8, 6.4]], hp: 12, lids: 0.55, brow: -0.5, crown: { tilt: 5, up: 0 } };
  const shake = t < T.REARED - 0.1 || (t > T.DROP && t < T.SLAM + 0.1) ? 1.2 * Math.sin(t * 70) : 0;
  const P = keyed([[T.REAR, cling], [T.REARED - 0.06, cling], [T.REARED + 0.12, { ...C, crown: { tilt: 26, up: 0 } }], [T.REARED + 0.32, C], [T.DROP - 0.1, C], [T.DROP + 0.02, cling], [T.SLAM + 0.12, cling], [T.GONE, done]], t);
  return { P: { ...P, hr: (P.hr ?? 0) + shake * 3 }, at: brow, yaw: YAW - 20, turn: 0 };
}
/** HIS LIGHT: the low red of his eyes and teeth on him, and the cold grey of the hole behind him along his back and his head. */
export function lit(c: Comp, t: number, own?: number): void {
  const on = t < T.REAR ? 0 : e01(T.REAR, T.REARED - 0.1, t) * (1 - e01(T.SLAM + 0.05, T.GONE, t));
  c.light({ points: on > 0.02 ? B.giantLights(giantAt(t), STAND, YAW, on) : [], edge: { c: [120, 130, 158], w: 4.2, k: 0.7 }, lift: 1.28, own });
}
/** The knot, then the King, painted at `t`. */
export function beastInto(c: Comp, t: number): void {
  if (t < T.REAR - 1e-6) { B.knotInto(c, 0.25 + 0.75 * quick(T.BURST, T.REAR, t)); B.leapers(c, quick(T.BURST, T.REAR, t)); }
  // (reared, he is one great still picture and another: the small one moves on him)
  else { const q = t > T.REARED + 0.14 && t < T.DROP - 0.12 ? T.REARED + 0.2 : t; B.giantInto(c, giantAt(q), STAND, YAW, keepAt(t)); }
}
/** The small one on him. */
export function riderInto(c: Comp, t: number): void {
  const r = rider(t);
  c.add(placedBits(H.heraldBits(r.P), r.at, r.yaw, S, (v) => about(v, [0, 1, 0], r.turn)));
}
export function kingInto(c: Comp, t: number): void { beastInto(c, t); riderInto(c, t); }
