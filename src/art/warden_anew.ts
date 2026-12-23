// THE WARDEN PAINTED ANEW: floor 1's boss, the same man in the same outline (art/warden2_sculpt.ts: his joints, his lengths, how his cloak hangs), as a
// solid of flat pieces under one light (art/anew_solid.ts). In the game behind WARDEN_ANEW, off.
// WHO HE IS stays: a dead knight who keeps the prison: a skull deep in a great horned helm, great round pauldrons with a spike each, a ring of keys as big
// as a plate, a maul's head as big as his chest.
// WHAT HE IS MADE OF: black iron worn bright at its edges; a skull that is lit bone; horns like old trees; a heavy torn red cloak in few deep folds; the
// keys the only gold; the hammer a block of black stone bound in iron, its marks dull at rest, burning pink only when a blow is coming.
// HOW HE HOLDS IT (his right hand; `thumbs`): three holds, and which way the thumb points in each:
//   PLANTED, leaned on    the fist from above, elbow out: THUMB TOWARD THE HEAD
//   DRAGGED               the arm long behind him, the palm turned in to his thigh, the fist round the very end: THUMB FORWARD, AWAY FROM THE HEAD
//   SWUNG                 both hands, BOTH THUMBS TOWARD THE HEAD
// and between them the hand opens (`openR`) and turns over (`thumbR`), which one sees, the left holding the haft meanwhile.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, Lay } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { GREAT, HANGS_ONLY, MAUL, MAUL_HEAD, SHIN, THIGH, WD_CANVAS, WD_STAND, sculptWarden, wardenJoints } from './warden2_sculpt';
import type { WdJoints, WdPose } from './warden2_sculpt';

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** A pose of his, and what his hands do that the old figure's could not. */
export type WnPose = WdPose & {
  /** His right thumb: the way it points (none: toward the hammer's head). */
  thumbR?: V3;
  /** His right hand open (0 closed on the haft, 1 open, off it: then it is where `handR` says); his left. */
  openR?: number;
  openL?: number;
  thumbL?: V3;
};

// --- WHAT HE IS MADE OF: seven tones each, darkest first ------------------------------------------------------------------------------
/** Black iron: violet in the dark, a warm grey where it is worn and lit. */
const IRON = ramp7('#07051a', '#100c28', '#1c173a', '#2c264c', '#443e66', '#696386', '#d6ccc8');
/** Iron worn bright: the edges, the bands of the hammer. */
const WORN = ramp7('#120e2a', '#28234c', '#474270', '#726e96', '#a6a4b8', '#d8d5d6', '#fffaf0');
/** Mail in his joints. */
const MAIL = ramp7('#07051a', '#0e0b26', '#1a1638', '#2a2550', '#40396a', '#645c8a', '#9e98b4');
const BONE = ramp7('#24183c', '#4a3656', '#7e6474', '#b49c90', '#dfcfb0', '#f8efd2', '#fffef4');
/** ... his skull, in the shade of the helm too: the lightest thing of him. */
const SKULL = ramp7('#3a2848', '#7a6070', '#b09a8c', '#d6c4a8', '#f0e4c6', '#fcf6e0', '#ffffff');
/** His horns: old wood, bark and all. */
const HORN = ramp7('#120a20', '#261a30', '#42303e', '#68504c', '#96785c', '#c8ac80', '#f6e6bc');
/** The cloak: red to wine to plum. */
const CLOAK = ramp7('#1a0624', '#340a30', '#5c0f34', '#8e1834', '#c02c36', '#e65a42', '#ffab78');
const LINING = ramp7('#0c0418', '#160722', '#260c30', '#3c123c', '#561a46', '#742a50', '#96405c');
const GOLD = ramp7('#2a0c26', '#54201e', '#8c4a12', '#c87e12', '#f4b428', '#ffe070', '#fffbd8');
/** The hammer's stone. */
const STONE = ramp7('#06061a', '#0f1028', '#1c1e3a', '#2e3350', '#4a526e', '#7c879c', '#ccd6da');
const WOOD = ramp7('#10081c', '#22132a', '#3c2434', '#5e3c3e', '#845c4c', '#b08a66', '#e2c898');
/** What burns in him. */
export const FIRE = ramp7('#3c0a3c', '#6c1050', '#b01c64', '#ff3f86', '#ff7ab0', '#ffc4d4', '#fff6f2');
const PINK = ramp7('#2c0838', '#5a0e4c', '#98205e', '#e23c78', '#ff6ca0', '#ffb0c8', '#fff0f0');
/** His marks at rest: cut in, dull. */
const DULL = ramp7('#1a0a28', '#2a1034', '#421a42', '#5a2450', '#74305c', '#8c4068', '#a85478');
const COLD_METAL = [186, 184, 222] as const, COLD_CLOTH = [150, 92, 140] as const;

interface Mats { [k: string]: number }
/** (from the picture's own ways back to his: set as he is painted, asked by what is drawn on a piece by its place) */
const way = { home: (p: V3): V3 => p, eye: norm([1, -1, 0.8]) as V3 };
type PlateOf = { u: number; v: number; rough: number };

/** THE FIGURE at `pose`, in his own lengths (x the way he faces, y to his left, z up). `hangs`: where his cloak and his keys hang (the old sculpture asked). */
export function wardenSolid(pose: Partial<WnPose>): { b: Solid7; J: WdJoints; Q: WnPose; great: V3; rune: V3; eyes: V3[]; keys: V3 } {
  const Q: WnPose = { ...WD_STAND, ...pose };
  const J = wardenJoints(Q);
  HANGS_ONLY.on = true;
  const hung = sculptWarden(pose, 0) as unknown as { cape: V3[][]; ring: { c: V3; nrm: V3; down: V3; side: V3 }; spikeAt: V3 };
  HANGS_ONLY.on = false;
  const b = new Solid7();
  b.fire = PINK;
  const heat = Q.heat, plates: PlateOf[] = [], M: Mats = {};
  const hot = heat > 0.5;

  // ---- the stuffs ----
  // IRON: `u` down a plate, `v` round it, in dots, a plate's own number in the thousands. Its edges are worn to a bright line, bitten here and there; a few long
  // scratches; between them the black is left alone.
  const worn = (u: number, v: number, t: number): number | readonly [number, number] => {
    const k = Math.floor(u / 1000), q = plates[k];
    if (!q) return 0;
    const U = u - k * 1000, e = Math.min(U, q.u - U);
    const c = hash(Math.floor(U / 2.4), Math.floor(v / 3.3), 60 + k), c2 = hash(Math.floor(U / 4.6), Math.floor(v / 5.2), 90 + k);
    if (e < 1.15 && c > 0.12) return [M.worn, clamp(t + (t >= 5 ? 0 : 0), 1, 5)];
    if (e < 2.6 && c < 0.2 * q.rough) return [M.worn, clamp(t, 1, 5)];
    if (c2 < 0.05 * q.rough) return -1;
    const s = Math.abs((((U * 1.3 + v * 0.62 + k * 5) % 17) + 17) % 17 - 8.5);
    if (s < 0.32 && t >= 3 && hash(Math.floor(v / 7), Math.floor(U / 7), 33 + k) < 0.3 * q.rough) return 1;
    // (black iron: what lies between the worn edges never goes white, however the light stands on it)
    return t >= 6 ? -1 : 0;
  };
  M.iron = b.stuff({ ramp: IRON, gain: 1.55, lift: -0.06, gloss: 0.94, shine: 1, paint: worn });
  M.dome = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.07, gloss: 0.95, shine: 1, paint: worn });
  M.worn = b.stuff({ ramp: WORN, gain: 1.5, lift: -0.08, gloss: 0.86, shine: 1, bold: 1.25 });
  M.mail = b.stuff({ ramp: MAIL, gain: 1.4, lift: -0.06, paint: (u, v) => ((Math.floor(u * 9) + Math.floor(v * 22)) % 2 ? 0 : -1) });
  M.bone = b.stuff({ ramp: BONE, gain: 1.35, lift: 0.17, least: 1, bold: 1.5, takes: 0.5 });
  M.fing = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.14, least: 1, bold: 1.4, takes: 0.5, seam: 0.3 });
  // HIS FACE, drawn on the skull by its place: two great black sockets with a coal in each, a nose's hole, all his teeth
  const jawOpen = Q.jaw * 6, live = (Q.cold ?? 0) < 104;
  // (his fingers while the hand is open: bone that is seen in any shade)
  M.fingo = b.stuff({ ramp: SKULL, gain: 1.4, lift: 0.22, least: 3, bold: 1.7, takes: 0.4, seam: 0.4 });
  M.skull = b.stuff({ ramp: SKULL, gain: 1.35, lift: 0.2, least: 2, bold: 1.6, takes: 0.4, paint: (_u, _v, t, p) => {
    const [f, l, z] = J.head.back(way.home(p)), y = Math.abs(l), low = z < 90.6 - jawOpen * 0.5;
    if (f < 12) return 0;
    if (!low) {
      const ex = (y - 4.3) / 3.35, ez = (z - 98.9 - 0.14 * (y - 4.3)) / 3.3, d = Math.max(Math.abs(ex) * 0.86 + Math.abs(ez) * 0.5, Math.hypot(ex, ez));
      if (d < 1) return live && Math.hypot((y - 4.0) / (1.5 + 0.3 * heat), (z - 98.6) / (1.25 + 0.25 * heat)) < 1 ? [M.fire, Math.hypot(y - 4.0, z - 98.9) < 0.75 ? 6 : hot ? 4 : 3] : [M.black, 1];
      if (z < 96.6 && z > 93 && y < 0.5 + (96.6 - z) * 0.42) return [M.black, 1];
      if (z < 92.6) return z < 91.1 || ((y + 0.42) % 2.5) < 0.85 ? [M.black, 2] : clamp(t + 1, 3, 6) - t;
      // (the hollow under the cheekbone)
      if (z < 95.2 && y > 5.2) return -2;
      return 0;
    }
    const w = z + jawOpen;
    return w > 87.2 && w < 90.8 ? (((y + 0.42) % 2.5) < 0.85 ? [M.black, 2] : 1) : w < 85.6 ? -1 : 0;
  } });
  M.black = b.stuff({ ramp: ramp7('#07041a', '#07041a', '#0a061e', '#0e0824', '#120b2a', '#170e30', '#1c1238'), takes: 0.3, bold: 1.35 });
  // (bark: long ridges that run up it, broken across)
  M.horn = b.stuff({ ramp: HORN, gain: 1.5, lift: 0.05, edge: true, paint: (u, v, t) => {
    const r = (v * 7 + 0.5 * Math.sin(u * 9)) % 1, x = hash(Math.floor(u * 9), Math.floor(v * 7), 71);
    return r < 0.26 && t > 0 ? -1 : x > 0.88 ? 1 : x < 0.07 ? -2 : 0;
  } });
  M.cloak = b.stuff({ ramp: CLOAK, gain: 1.7, lift: -0.17, whole: 4, paint: (u, _v, t) => (u > 0.82 && t > 1 ? -1 : 0) });
  M.lining = b.stuff({ ramp: LINING, gain: 1.4, lift: -0.08, whole: 4 });
  M.gold = b.stuff({ ramp: GOLD, gain: 1.3, lift: 0.18, least: 2, takes: 0.6, gloss: 0.84, shine: 1, bold: 1.25 });
  M.great = b.stuff({ ramp: GOLD, gain: 1.6, lift: 0.08 + 0.22 * (Q.greatHot ?? 0), least: 1, gloss: 0.82, shine: 1, bold: 1.3 });
  // (stone: big chipped planes; along its edges it is broken, and paler there)
  M.stone = b.stuff({ ramp: STONE, gain: 1.55, lift: -0.14, paint: (u, v, t) => { const c = hash(Math.floor(u * 11), Math.floor(v * 29), 41), c2 = hash(Math.floor(u * 5), Math.floor(v * 13), 42); return c > 0.93 ? 1 : c < 0.06 ? -1 : c2 < 0.12 && t > 1 ? -1 : 0; } });
  M.wood = b.stuff({ ramp: WOOD, gain: 1.5, lift: 0.02, bold: 1.2 });
  M.wrap = b.stuff({ ramp: WOOD, gain: 1.5, lift: -0.06, bold: 1.2, paint: (u) => ((u * 11) % 1 < 0.28 ? -2 : 0) });
  M.fire = b.stuff({ ramp: FIRE, takes: 0, glows: true, bold: 1.9, paint: (u, _v, t) => Math.round(u) - t });
  M.dull = b.stuff({ ramp: DULL, gain: 1.3, bold: 1.3 });

  /** A plate of iron: its rings from its upper edge down. */
  const plate = (name: string, rings: readonly (readonly V3[])[], o: Lay & { rough?: number; dome?: boolean } = {}): void => {
    const k = plates.length, from = b.tris.length, mid = rings[0].length >> 2, R = rings[rings.length >> 1];
    let [Lu, Lv] = [0, 0];
    for (let i = 1; i < rings.length; i++) Lu += len(sub(rings[i][mid], rings[i - 1][mid]));
    for (let j = 0; j < R.length - (o.open ? 1 : 0); j++) Lv += len(sub(R[(j + 1) % R.length], R[j]));
    plates.push({ u: Lu, v: Lv, rough: o.rough ?? 1 });
    b.loft(name, o.dome ? M.dome : M.iron, rings, o);
    for (let i = from; i < b.tris.length; i++) { const t = b.tris[i] as unknown as { uv: number[] }; t.uv = t.uv.map((q, n) => (n % 2 ? q * Lv : k * 1000 + q * Lu * 0.999)); }
  };
  type Fr = WdJoints['chest'];
  /** A ring in a part's own frame: oval `rx` before, `ry` beside, `n` corners; `f` a corner's own share. */
  const oval = (fr: Fr, c: V3, rx: number, ry: number, n: number, f?: (deg: number) => number, turned = 180 / n): V3[] => Array.from({ length: n }, (_, j) => { const g = (j / n) * 360 + turned, k = f ? f(g) : 1; return fr.at([c[0] + Math.cos(g * D) * rx * k, c[1] + Math.sin(g * D) * ry * k, c[2]]); });
  const stud = (name: string, p: V3, n: V3, r = 1.25): void => { const x = sq([0, 0, 1], n), y = cross(n, x); b.loft(name, M.worn, [ring(p, mul(x, r), mul(y, r), 5), ring(at3(p, n, r * 0.7), mul(x, r * 0.5), mul(y, r * 0.5), 5)], { cap: [false, true] }); };
  const { hips, waist, chest, head } = J;
  const br = Q.breath;

  // =============================================================================================
  // HIS LEGS: thick, in plate from hip to toe
  for (const s of [1, -1] as const) {
    const N = s > 0 ? 'L' : 'R', { hip, knee, ankle } = J.leg[s];
    const og = (s > 0 ? Q.outL : Q.outR) * D, toe = (s > 0 ? Q.toeL : Q.toeR) * D;
    const fwd: V3 = [Math.cos(og), Math.sin(og), 0];
    const th = norm(sub(knee, hip)), sh = norm(sub(ankle, knee));
    const kf = norm(add(norm(sub(knee, lerp3(hip, ankle, 0.5)), fwd), fwd)), out = mul(sq(hips.way([0, 1, 0]), kf), s);
    b.loft(`legm${N}`, M.mail, along([{ p: at3(hip, th, -2), x: 8.4, y: 8.4 }, { p: knee, x: 6.6, y: 6.4 }, { p: at3(knee, sh, 8), x: 5.6, y: 5.6 }], kf, 7));
    plate(`thigh${N}`, along([{ p: at3(hip, th, 3), x: 9.8, y: 9.2 }, { p: at3(hip, th, THIGH * 0.5), x: 9.4, y: 8.8 }, { p: at3(knee, th, -4), x: 7.8, y: 7.2 }], kf, 8, 22), { cap: [true, true] });
    // (the tassets: two lames hung over it from his fauld)
    const tf = sq(hips.way([1, 0, 0]), th), to = mul(sq(hips.way([0, 1, 0]), th), s);
    const P = (d: number, a: number, r: number): V3 => at3(at3(hip, th, d), tf, Math.cos(a * D) * r, to, Math.sin(a * D) * r);
    for (let i = 0; i < 2; i++) {
      const [d0, d1, r0, r1] = [[-4, 7.5, 11.2, 12.4], [5.5, 16, 11.2, 11.9]][i], A = [-34, 0, 32, 62, 96];
      plate(`tass${N}${i}`, [A.map((a) => P(d0, a, r0)), A.map((a) => P((d0 + d1) / 2, a, r1 + 0.4)), A.map((a, j) => P(d1 + (j === 1 || j === 2 ? 1.6 : 0), a, r1))].map((r) => (s > 0 ? r : [...r].reverse())), { open: true });
    }
    // the knee: a cop with a keel, a wing to the outside
    const KP = (u: number, v: number, o: number): V3 => at3(knee, kf, o, sq(out, kf), u, norm(sub(sh, mul(kf, dot(sh, kf)))), v);
    plate(`cop${N}`, [[KP(-5.8, -6.2, 3.2), KP(0, -7.8, 6.0), KP(5.8, -6.2, 3.2)], [KP(-7.4, 0, 3.4), KP(0, 0, 10.6), KP(7.4, 0, 3.4)], [KP(-5.6, 6.0, 3.0), KP(0, 8.0, 6.4), KP(5.6, 6.0, 3.0)]], { open: true, dk: (i, j) => (i ? -0.06 : 0.06) + (j ? -0.03 : 0.03) });
    plate(`wing${N}`, [[KP(6.0, -3.4, 4.0), KP(6.2, 3.4, 4.0)], [KP(9.6, -6.2, -0.4), KP(9.6, 6.4, -0.6)], [KP(8.4, -4.6, -6.4), KP(8.4, 4.8, -6.0)]], { open: true });
    plate(`greave${N}`, along([{ p: at3(knee, sh, 5), x: 7.6, y: 7.2 }, { p: at3(knee, sh, SHIN * 0.45), x: 8.0, y: 7.4, o: -1 }, { p: at3(knee, sh, SHIN - 3), x: 6.2, y: 6.0 }, { p: at3(ankle, sh, 0), x: 7.0, y: 6.8 }], kf, 8, 0, (_i, d) => (d === 0 ? 1.18 : 1)), { cap: [true, true] });
    // his foot: blunt lames, rocked onto its toes about the ball of it
    const fF: V3 = [fwd[0] * Math.cos(toe), fwd[1] * Math.cos(toe), -Math.sin(toe)], fU: V3 = [fwd[0] * Math.sin(toe), fwd[1] * Math.sin(toe), Math.cos(toe)], fL = cross([0, 0, 1], fwd);
    const heel = sub(ankle, mul(fU, 7)), ball = at3(heel, fF, 7);
    const F = (d: number, w: number, hh: number): V3[] => {
      const on = d <= 7, o = on ? at3(heel, fF, d) : at3(ball, fwd, d - 7), up: V3 = on ? fU : [0, 0, 1];
      return [at3(o, fL, -w, up, 0.3), at3(o, fL, -w * 0.94, up, hh * 0.55), at3(o, fL, -w * 0.5, up, hh), at3(o, fL, w * 0.5, up, hh), at3(o, fL, w * 0.94, up, hh * 0.55), at3(o, fL, w, up, 0.3)];
    };
    const at = [-6, 0.5, 6, 11, 15.4, 19.4], w = [4.6, 6.0, 6.6, 6.6, 5.6, 3.6], h = [7.4, 9.4, 8.2, 6.6, 5.2, 3.2];
    for (let i = 0; i < 5; i++) plate(`foot${N}${i}`, [F(at[i], w[i] + 0.5, h[i] + 0.5), F(at[i + 1] + 0.9, w[i + 1], h[i + 1])], { cap: [true, true], rough: 0.5 });
  }

  // =============================================================================================
  // HIS TRUNK
  {
    const keel = (k: number) => (d: number): number => { const a = Math.abs(((d + 540) % 360) - 180); return a < 14 ? 1 + k : a < 42 ? 1 + k * 0.4 : 1; };
    b.loft('mail', M.mail, [oval(hips, [0, 0, 38], 11.5, 15, 10), oval(hips, [0, 0, 52], 12, 15, 10), oval(waist, [0, 0, 62], 12, 15.5, 10)], { cap: [true, true] });
    // (his fauld: three lames, each out over the next)
    for (let i = 2; i >= 0; i--) { const z = 57 - i * 5.2; plate(`fauld${i}`, [oval(hips, [0.4, 0, z], 13.4 + i * 0.5, 17.2 + i * 1.0, 16), oval(hips, [0.4, 0, z - 6.4], 15.4 + i * 0.5, 19.4 + i * 1.0, 16)], { rough: 0.8 }); }
    b.loft('belt', M.wrap, [oval(waist, [0.4, 0, 60], 14.4, 18, 14), oval(waist, [0.4, 0, 56.2], 14.8, 18.4, 14)]);
    plate('plack', [oval(waist, [0.6, 0, 70 + br * 0.5], 14.6, 18.6, 14, keel(0.05)), oval(waist, [0.6, 0, 64], 15, 18.8, 14, keel(0.07)), oval(waist, [0.6, 0, 58.6], 13.8, 17.6, 14, keel(0.03))]);
    // THE BREAST: a deep plate with a keel, broad planes, its lower edge standing out over his belly
    plate('breast', [oval(chest, [3.6, 0, 91 + br], 12, 14.5, 14, keel(0.04)), oval(chest, [2.6, 0, 86 + br], 15.4, 20, 14, keel(0.1)), oval(chest, [1.8, 0, 77 + br], 18.2 + br * 0.3, 22.6, 14, keel(0.13)), oval(chest, [1.2, 0, 69 + br], 16.6, 20.8, 14, keel(0.13)), oval(chest, [1.2, 0, 64.4 + br], 16.6, 20.4, 14, keel(0.08))], { cap: [true, true], rough: 1.3 });
    plate('gorget', [oval(chest, [4.4, 0, 95 + br], 11.6, 12.4, 12), oval(chest, [3.6, 0, 88.4 + br], 14.6, 16, 12)], { cap: [true, false] });
    for (const l of [-14, -7, 7, 14]) stud(`rv${l}`, chest.at([16.4 - Math.abs(l) * 0.22, l, 67 + br]), chest.way([1, l * 0.03, 0]));
    // (THE CRACKS in it: a dark split at rest; the fire in him shows through as a blow comes)
    const crack = (name: string, pts: readonly (readonly [number, number])[], w: number): void => {
      const S = (l: number, u: number): V3 => { const a = Math.min(1, Math.abs(l) / 22), z = (u - 77) / 14; return chest.at([1.8 + (18.8 + br * 0.3) * Math.sqrt(Math.max(0.05, 1 - a * a)) * (1 - 0.14 * z * z) + 0.9, l, u + br]); };
      for (let i = 0; i + 1 < pts.length; i++) { const [a, c] = [pts[i], pts[i + 1]], v = hot ? (heat > 0.8 ? 5 : 4) : heat > 0.02 ? 1 : 0, d = w * (1 - i / pts.length * 0.6); b.quad(name, hot ? M.fire : M.black, S(a[0] - d, a[1]), S(a[0] + d, a[1]), S(c[0] + d * 0.8, c[1]), S(c[0] - d * 0.8, c[1]), 0, -1, [v, 0, v, 0]); }
    };
    crack('crack', [[13, 88], [9.4, 83], [11, 79], [5, 75], [6.4, 70.5]], 0.95);
    crack('crack2', [[5, 75], [-2, 77.4], [-6, 74]], 0.7);
    if (hot) b.glows.push({ a: chest.at([22, 9, 84]), b: chest.at([22, 5, 74]), r: 9, k: 0.7 * heat });
  }

  // =============================================================================================
  // HIS HEAD: a skull that takes the light, whole and large, deep in a great horned helm
  const eyes: V3[] = [];
  {
    const H = (f: number, l: number, u: number): V3 => head.at([f, l, u]);
    b.loft('neck', M.mail, [oval(head, [6, 0, 80], 7, 7.4, 7), oval(head, [9, 0, 92], 6.6, 7, 7)]);
    // the bowl: four broad planes and a keel, open before his face
    const R = (g0: number, g1: number, n: number, rx: number, ry: number, z: number, c = 10.4): V3[] => Array.from({ length: n + 1 }, (_, i) => { const g = (g0 + ((g1 - g0) * i) / n) * D; return H(c + Math.cos(g) * rx, Math.sin(g) * ry, z); });
    plate('helmtop', [[...oval(head, [9.6, 0, 115.4], 2.6, 2.2, 10)], oval(head, [10, 0, 112.6], 8.8, 7.8, 10), oval(head, [10.4, 0, 106.6], 13.2, 11.8, 10)], { cap: [true, false], dome: true });
    plate('helmback', [R(52, 308, 9, 13.4, 12.0, 107), R(52, 308, 9, 13.6, 12.4, 98), R(58, 302, 9, 13.0, 12.0, 87.4)], { open: true, dome: true });
    // (its brow: a heavy band, up over the eyes, down between them)
    const BR: readonly (readonly [number, number, number])[] = [[-74, 103.6, 107.2], [-48, 104.6, 108.8], [-24, 105.0, 109.6], [0, 103.4, 110], [24, 105.0, 109.6], [48, 104.6, 108.8], [74, 103.6, 107.2]];
    const bw = (g: number, z: number, r: number): V3 => H(10.4 + Math.cos(g * D) * (13.4 + r), Math.sin(g * D) * (12 + r), z);
    b.loft('brow', M.worn, [BR.map(([g, , z1]) => bw(g, z1, -0.6)), BR.map(([g, , z1]) => bw(g, z1 - 0.6, 1.5)), BR.map(([g, z0]) => bw(g, z0, 1.9)), BR.map(([g, z0]) => bw(g, z0 - 0.5, -0.6))], { open: true });
    // (the cheeks of it: a long plate each side, forward past his jaw)
    for (const s of [1, -1]) plate(`cheek${s}`, [[H(18.6, s * 11.2, 104.4), H(12, s * 12.8, 104.4)], [H(19.2, s * 10.8, 95), H(12, s * 13.0, 95)], [H(17.0, s * 9.4, 86.4), H(11, s * 11.8, 86.4)]].map((r) => (s > 0 ? r : [...r].reverse())), { open: true });
    { const K = (g: number, r: number): V3 => H(10.2 + Math.cos(g * D) * (13.2 + r), 0, 102 + Math.sin(g * D) * (13.4 + r)); const G = [28, 52, 78, 104, 130, 156, 178]; b.loft('keel', M.worn, G.map((g) => { const p = K(g, 2.6), q = K(g, -1), y = head.way([0, 1, 0]); return [at3(q, y, 1.7), p, at3(q, y, -1.7)]; })); }
    b.loft('void', M.black, [oval(head, [11, 0, 105], 9.4, 9.4, 8), oval(head, [11, 0, 86], 8.6, 8.8, 8)], { cap: [true, true] });
    // THE SKULL, in flat planes: brow, temples, cheekbones that stand out, a jaw with all its teeth (what is drawn on it: its stuff)
    const jaw = jawOpen;
    const row = (z: number, xs: readonly (readonly [number, number])[]): V3[] => [...xs.map(([f, l]) => H(f, -l, z)).reverse(), ...xs.slice(1).map(([f, l]) => H(f, l, z))].reverse();
    b.loft('skull', M.skull, [
      row(106, [[20.6, 0], [19.8, 5], [14.6, 8.4]]), row(102.6, [[23.6, 0], [22.8, 5.2], [15.6, 9.2]]), row(98.6, [[23.2, 0], [22.2, 5.6], [15.6, 9.4]]),
      row(95.4, [[24.2, 0], [22.6, 5.8], [15.4, 8.8]]), row(92.8, [[24.0, 0], [21.4, 5.0], [14.8, 7.2]]), row(90.8, [[23.6, 0], [21.0, 4.8], [14.6, 6.8]]),
    ], { open: true, dk: (i, j) => (i === 0 ? 0.05 : i === 2 ? 0.04 : 0) + (j === 0 ? -0.05 : 0) });
    b.loft('jaw', M.skull, [row(90.4 - jaw, [[23.0 - jaw * 0.2, 0], [20.6 - jaw * 0.2, 4.8], [13.6, 7.4]]), row(87 - jaw, [[23.0 - jaw * 0.3, 0], [20.6 - jaw * 0.3, 5.0], [13.6, 7.4]]), row(83.6 - jaw, [[21.6 - jaw * 0.4, 0], [19.4 - jaw * 0.4, 3.8], [13.6, 6.0]])], { open: true });
    if (jaw > 1) b.loft('maw', M.black, [row(91 , [[20.6, 0], [18.4, 4.4], [13, 6.8]]), row(89 - jaw, [[20.0 - jaw * 0.2, 0], [18.0 - jaw * 0.2, 4.4], [13, 6.8]])], { open: true });
    if (live) for (const s of [1, -1]) eyes.push(H(22.6, s * 4.0, 98.8));
    // HIS HORNS, like old trees: out, forward a little, and up; a stub where a branch was broken off, a knot
    for (const s of [1, -1]) {
      const P: V3[] = ([[10, 9, 104.6], [11.4, 16.5, 105.6], [13.2, 23.4, 108.6], [14.2, 27.6, 115], [13.6, 28.4, 122], [12.6, 26.6, 128], [11.2, 25.2, 133.6]] as const).map(([f, l, u]) => H(f, s * l, u));
      const r = [5.4, 5.1, 4.3, 3.7, 2.7, 1.7, 0.3];
      b.loft(`horn${s}`, M.horn, along(P.map((p, i) => ({ p, x: r[i] * (1 + 0.1 * (hash(i, s + 2, 72) - 0.5)), y: r[i] })), head.way([1, 0, 0]), 7, 13, (i) => 1 + 0.12 * (hash(i, 3, 73) - 0.5)), { cap: [true, true], dk: (i, j) => (hash(i, j, 74) - 0.5) * 0.12 });
      b.loft(`stub${s}`, M.horn, along([{ p: H(13.6, s * 25.4, 111), x: 2.4, y: 2.4 }, { p: H(17.4, s * 29.4, 113.4), x: 1.7, y: 1.7 }, { p: H(18.6, s * 31, 115.6), x: 1.2, y: 1.0 }], head.way([0, 0, 1]), 5), { cap: [true, true] });
      b.loft(`collar${s}`, M.worn, along([{ p: H(10.2, s * 11.2, 104.8), x: 6.4, y: 6.4 }, { p: H(10.8, s * 14.2, 105.2), x: 6.2, y: 6.2 }], head.way([1, 0, 0]), 8), { cap: [true, true] });
    }
  }

  // =============================================================================================
  // HIS ARMS, his pauldrons, his hands
  for (const s of [1, -1] as const) {
    const N = s > 0 ? 'L' : 'R', { top, elbow, wrist, fist } = J.arm[s];
    const ua = norm(sub(elbow, top)), fa = norm(sub(wrist, elbow));
    const eb = norm(sub(elbow, lerp3(top, wrist, 0.5)), chest.way([-1, 0, 0]));
    b.loft(`armm${N}`, M.mail, along([{ p: top, x: 7, y: 7 }, { p: elbow, x: 5.8, y: 5.8 }, { p: at3(elbow, fa, 6), x: 5.4, y: 5.4 }], eb, 7), { cap: [true, true] });
    plate(`arm${N}`, along([{ p: at3(top, ua, 8), x: 8.0, y: 7.8 }, { p: at3(elbow, ua, -5), x: 7.2, y: 6.8 }], eb, 8, 22), { cap: [true, true] });
    // (the elbow: a pointed cop)
    { const y = cross(fa, eb), C = at3(elbow, eb, 0.6); const O = (r: number, o: number): V3[] => ring(at3(C, eb, o), mul(fa, r), mul(y, r * 0.94), 7); plate(`elb${N}`, [[...O(0.8, 10.4)], O(5.2, 5.4), O(7.8, 0.4), O(7.2, -3.2)], { cap: [true, false], dome: true }); }
    const fl = len(sub(wrist, elbow));
    plate(`fore${N}`, along([{ p: at3(elbow, fa, 5), x: 7.4, y: 7.2 }, { p: at3(elbow, fa, fl * 0.55), x: 7.2, y: 7.0 }, { p: at3(wrist, fa, -6), x: 6.0, y: 5.8 }], eb, 8, 0), { cap: [true, true] });
    plate(`cuff${N}`, along([{ p: at3(wrist, fa, -7.4), x: 6.4, y: 6.4 }, { p: at3(wrist, fa, -0.8), x: 8.2, y: 8.0 }], eb, 9), { cap: [true, true], rough: 0.7 });
    b.loft(`wrist${N}`, M.mail, along([{ p: at3(wrist, fa, -3), x: 4.6, y: 4.6 }, { p: at3(wrist, fa, 2.4), x: 4.2, y: 4.2 }], eb, 6));

    // THE PAULDRON: one great dome of a few broad planes, two lames under it; a stone thorn on a boss
    const rest = chest.way(norm([0.05, s * 0.32, -0.95] as V3)), k = 0.3, c = cross(rest, ua), cs = len(c), g = Math.atan2(cs, dot(rest, ua)) * k / D;
    const T = (v: V3): V3 => (cs < 1e-6 ? v : turn(v, mul(c, 1 / cs), g));
    const [pf, pl, pu] = [T(chest.way([1, 0, 0])), T(chest.way([0, 1, 0])), T(chest.way([0, 0, 1]))], tl = s * 16 * D;
    const Y = add(mul(pl, Math.cos(tl)), mul(pu, -Math.sin(tl))), Z = add(mul(pu, Math.cos(tl)), mul(pl, Math.sin(tl))), O = at3(top, chest.way([0, s, 0]), 1.5);
    const G = (f: number, l: number, u: number): V3 => at3(O, pf, f, Y, l, Z, u);
    const PR = (rx: number, ry: number, z: number, l = 2.4, n = 11): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * 2 * Math.PI; return G(Math.cos(a) * rx, s * l + Math.sin(a) * ry, z); });
    plate(`pl3${N}`, [PR(12.0, 11.2, -3, 3.4), PR(12.6, 11.8, -10.6, 3.6)], { cap: [true, true] });
    plate(`pl2${N}`, [PR(13.2, 12.6, 1, 3), PR(14.4, 13.6, -5.6, 3.2)], { cap: [true, true] });
    plate(`pl1${N}`, [PR(3.4, 3.4, 14.2, 3.4), PR(9.6, 9.4, 11.4, 3), PR(14.0, 13.6, 5, 2.6), PR(15.8, 15.4, -1.8)], { cap: [true, true], dome: true, rough: 1.4, dk: (_i, j) => (hash(j, s + 2, 81) - 0.5) * 0.08 });
    for (let i = 0; i < 11; i += 1) { const a = ((i + 1) / 11) * 2 * Math.PI, n = norm(add(mul(pf, Math.cos(a)), mul(Y, Math.sin(a)))); stud(`ps${N}${i}`, G(Math.cos(a) * 15.0, s * 2.4 + Math.sin(a) * 14.6, 1.2), n, 1.3); }
    b.loft(`boss${N}`, M.worn, [ring(G(-0.5, s * 6, 11.2), mul(pf, 6.4), mul(Y, 6.4), 8), ring(G(-0.6, s * 6.3, 13.6), mul(pf, 5), mul(Y, 5), 8)], { cap: [false, true] });
    b.loft(`spike${N}`, M.stone, [ring(G(-0.6, s * 6.2, 13), mul(pf, 4.6), mul(Y, 4.6), 5, undefined, 20), ring(G(-1.5, s * 9.2, 22), mul(pf, 2.7), mul(Y, 2.7), 5, undefined, 20), ring(G(-2.2, s * 11.8, 31), mul(pf, 0.4), mul(Y, 0.4), 5, undefined, 20)], { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.05 : -0.04) });

    // HIS HANDS: plate over the back, bone fingers, each its own; closed round what they hold, or open
    const open = s > 0 ? Q.openL ?? 0 : Q.openR ?? 0;
    const holds = s > 0 && Q.two <= 0.5 ? ((Q.great ?? 0) > 0.5 && !Q.keyAt ? norm(Q.greatWay ?? [1, 0, 0]) : (Q.irons ?? 0) > 0.5 ? norm(Q.ironsWay ?? [0, 0, 1]) : null) : null;
    const rod = s > 0 ? Q.handLWay ?? holds ?? (Q.two > 0.5 ? Q.haft : null) : Q.handR ? Q.handRWay ?? null : Q.haft;
    const tw = (s > 0 ? Q.thumbL : Q.thumbR) ?? rod ?? sq(add([0, 0, 1], mul(fa, 0.2)), fa);
    hand(b, M, N, s, fist, norm(sub(fist, elbow)), norm(tw), rod ? 2.9 : 1.6, open);
  }

  // =============================================================================================
  // THE HAMMER: a block of black stone as big as his chest, chipped along its edges, bound in iron; the haft through it, wound where he holds it
  const mw = norm(Q.haft), ms = sq(Q.strike, mw), ma = cross(mw, ms), butt = sub(Q.grip, mul(mw, Q.gripR));
  const W = (u: number, x = 0, y = 0): V3 => at3(butt, mw, u, ms, x, ma, y);
  const rune = W(MAUL);
  {
    const hr = (u: number, r: number): V3[] => ring(W(u), mul(ms, r), mul(ma, r), 6);
    b.loft('haft', M.wrap, [hr(-1, 2.8), hr(44, 2.9)], { cap: [true, true] });
    b.loft('haft2', M.wood, [hr(44, 2.7), hr(MAUL - 10, 3.1)]);
    b.loft('butt', M.worn, [hr(-4.6, 2.4), hr(-3.2, 4.2), hr(-0.4, 4.2), hr(0.6, 3)], { cap: [true, true] });
    b.loft('band0', M.worn, [hr(42, 3.6), hr(45.6, 3.6)], { cap: [true, true] });
    const [S0, A0, U0] = MAUL_HEAD;
    const face = (x: number, a: number, u: number, c = 2.6): V3[] => [[-1, -1, 1, 0], [-1, -1, 0, 1], [-1, 1, 0, -1], [-1, 1, 1, 0], [1, 1, -1, 0], [1, 1, 0, -1], [1, -1, 0, 1], [1, -1, -1, 0]].map(([y, z, dy, dz]) => W(MAUL + z * u + dz * c, x, y * a + dy * c));
    b.loft('mmid', M.stone, [face(-S0 + 7.4, A0 - 1.8, U0 - 1.4, 1.4), face(0, A0 - 1.8, U0 - 1.4, 1.4), face(S0 - 7.4, A0 - 1.8, U0 - 1.4, 1.4)], { dk: (i, j) => (hash(i, j, 44) - 0.5) * 0.08 });
    for (const e of [1, -1]) {
      const c = (i: number): number => 2.2 + 1.8 * hash(i, e + 2, 45);
      b.loft(`mend${e}`, M.stone, [face(e * (S0 - 8.4), A0, U0, c(0)), face(e * (S0 - 2.2), A0 + 0.2, U0 + 0.2, c(1)), face(e * S0, A0 - 2, U0 - 2, c(2))].map((r) => (e > 0 ? r : [...r].reverse())), { cap: [true, true], dk: (i, j) => (i ? 0.1 : 0) + (hash(i, j, 46 + e) - 0.5) * 0.12 });
      b.loft(`mband${e}`, M.worn, [face(e * (S0 - 10.4), A0 + 1.1, U0 + 1.1, 2.2), face(e * (S0 - 6.8), A0 + 1.1, U0 + 1.1, 2.2)].map((r) => (e > 0 ? r : [...r].reverse())), { cap: [true, true] });
    }
    for (const z of [1, -1]) b.loft(`mcap${z}`, M.worn, [ring(W(MAUL + z * (U0 - 1)), mul(ms, 6.4), mul(ma, 6.4), 8, undefined, 22), ring(W(MAUL + z * (U0 + 1.8)), mul(ms, 5), mul(ma, 5), 8, undefined, 22)], { cap: [true, true] });
    // ITS MARKS, cut into the stone: a square on its corner, a point in it; dull at rest, burning as a blow comes
    const v = heat > 0.9 ? 4 : 3, mk = hot ? M.fire : M.dull;
    const mark = (n: string, o: V3, X: V3, Yw: V3, nrm: V3, K: number): void => {
      const P = (r: number, a: number): V3 => at3(at3(o, nrm, 0.35), X, Math.cos(a) * r * K, Yw, Math.sin(a) * r * K);
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, c = a + Math.PI / 2, g = 0.09; b.quad(`${n}o`, mk, P(8.4, a + g), P(8.4, c - g), P(6.0, c - g), P(6.0, a + g), 0, -1, [v, 0, v, 0]); }
      b.quad(`${n}i`, mk, P(3.0, 0), P(3.0, Math.PI / 2), P(3.0, Math.PI), P(3.0, Math.PI * 1.5), 0, -1, [v + 1, 0, v + 1, 0]);
    };
    for (const e of [1, -1]) { mark(`mk${e}`, W(MAUL, 0, e * (A0 - 1.8)), ms, mw, mul(ma, e), 1.1); mark(`mf${e}`, W(MAUL, e * S0, 0), ma, mw, mul(ms, e), 1.05); }
    if (hot) b.glows.push({ a: W(MAUL, -12), b: W(MAUL, 12), r: 24 + 12 * heat, k: 1.15 * heat });
  }

  // =============================================================================================
  // HIS CLOAK: heavy, torn, in few deep folds, a thick roll of it across his shoulders
  {
    const R = hung.cape, C = R.length, L = R[0].length;
    const back = hips.way([-1, 0, 0]), bk = norm([back[0], back[1], 0], [-1, 0, 0]);
    // (the ropes laid smooth, then four great folds, each deeper as it falls, none like the next)
    const smooth = R.map((r, i) => r.map((p, j) => { const a = R[Math.max(0, i - 1)][j], c = R[Math.min(C - 1, i + 1)][j]; return i === 0 || i === C - 1 ? p : lerp3(p, lerp3(a, c, 0.5), 0.55); }));
    const K = 25;
    const P = (j: number, k: number): V3 => {
      const x = (k / (K - 1)) * (C - 1), i = Math.min(C - 2, Math.floor(x)), p = lerp3(smooth[i][j], smooth[i + 1][j], x - i), u = (k / (K - 1)) * 2 - 1, d = j / (L - 1);
      const w = Math.sin(u * 8.6 + 0.7 + d * 0.5 + (Q.wave ?? 0) * 0.6) + 0.45 * Math.sin(u * 14.3 + 2.1 - d * 0.7);
      const q = at3(p, bk, 0.4 + (1.0 + 3.6 * d) * (w + 0.9));
      return [q[0], q[1], Math.max(0.8, q[2])];
    };
    const rows = Array.from({ length: L }, (_, j) => Array.from({ length: K }, (_q, k) => P(j, k)));
    // (its hem in rags: long tongues, deep notches)
    rows.push(rows[L - 1].map((p, k) => { const d = norm(sub(p, rows[L - 2][k])), h1 = hash(k >> 1, 9, 55), q = at3(p, d, (k % 2 ? 1 : 4 + 9 * h1) - 5 * hash(k, 8, 56)); return [q[0], q[1], Math.max(0.7, q[2])] as V3; }));
    b.loft('cloak', M.cloak, rows.map((r) => [...r].reverse()), { open: true, back: M.lining, dk: (_j, k) => (hash(k >> 1, 3, 57) - 0.5) * 0.05 });
    b.loft('roll', M.cloak, along(R.map((r, i) => ({ p: at3(r[0], bk, 0.4), x: 3.8 + 1.3 * (hash(i, 1, 58) - 0.3), y: 3.6 + 1.1 * (hash(i, 2, 58) - 0.3) })), [0, 0, 1], 7, 10), { cap: [true, true], dk: (i, j) => (hash(i, j, 59) - 0.5) * 0.14 });
  }

  // =============================================================================================
  // THE RING OF KEYS, hung from his left pauldron: the only gold he has
  let keysAt = hung.ring.c;
  {
    const { c, nrm, down, side } = hung.ring, big = Q.keysBig ?? 1, RR = 11 * big;
    const circ = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return at3(c, side, Math.cos(a) * RR, down, Math.sin(a) * RR); });
    b.loft('kring', M.worn, along(circ.map((p) => ({ p, x: 1.6, y: 1.6 })), nrm, 5));
    if (Q.keys !== 'hand') { const topAt = at3(c, down, -RR); for (let i = 0; i < 3; i++) { const L3 = (t: number): V3 => add(lerp3(topAt, hung.spikeAt, t), mul(nrm, Math.sin(Math.PI * t) * 3.4)); b.loft(`klink${i}`, M.worn, along([{ p: L3(i / 3), x: 1.7, y: i % 2 ? 0.8 : 1.7 }, { p: L3((i + 0.9) / 3), x: 1.7, y: i % 2 ? 0.8 : 1.7 }], nrm, 5), { cap: [true, true] }); } }
    const KEYS: readonly (readonly [number, number, number])[] = [[-54, 16, 1.15], [-26, 21, 1.15], [2, 27, 1.7], [30, 19, 1.15], [56, 15, 1.15]];
    KEYS.forEach(([g, long, kb], i) => {
      if (i === 2 && (Q.great ?? 0) > 0.5) return;
      const o = at3(at3(c, side, Math.sin(g * D) * RR, down, Math.cos(g * D) * RR), nrm, i % 2 ? 1.6 : -0.2), dw = norm(at3(down, side, Math.sin(g * D) * (Q.keys === 'hand' ? 0.62 : 0.2)));
      keyOf(b, M.gold, `key${i}`, o, dw, sq(side, dw), nrm, long * big, kb * big, i % 2 ? 1 : -1);
    });
    keysAt = at3(c, down, 16 * big);
  }
  // THE GREAT KEY, by itself
  let great: V3 = [0, 0, 0];
  if ((Q.great ?? 0) > 0.5) {
    const w = norm(Q.greatWay ?? [1, 0, 0]), B = Q.greatBig ?? 1, x0 = sq(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w), y0 = cross(w, x0), g = (Q.greatTurn ?? 0) * D;
    const y = Q.greatY ? sq(Q.greatY, w) : cross(w, add(mul(x0, Math.cos(g)), mul(y0, Math.sin(g)))), x = cross(y, w);
    const at = Q.keyAt ?? sub(J.arm[1].fist, mul(w, 13 * B)), from = b.tris.length;
    const circ = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return at3(at, y, Math.cos(a) * 8.5 * B, w, Math.sin(a) * 8.5 * B); });
    b.loft('gbow', M.great, along(circ.map((p) => ({ p, x: 2.3 * B, y: 2.3 * B })), x, 5));
    for (const a of [45, 135, 225, 315]) b.loft(`gsp${a}`, M.great, along([{ p: at, x: 1.5 * B, y: 1.5 * B }, { p: at3(at, y, Math.cos(a * D) * 8 * B, w, Math.sin(a * D) * 8 * B), x: 1.4 * B, y: 1.4 * B }], x, 4));
    b.loft('gshank', M.great, along([{ p: at3(at, w, 8 * B), x: 2.9 * B, y: 2.9 * B }, { p: at3(at, w, GREAT * B), x: 2.6 * B, y: 2.6 * B }], x, 6), { cap: [true, true] });
    for (const u of [20.5, GREAT - 17]) b.loft(`gring${u}`, M.great, along([{ p: at3(at, w, (u - 1.5) * B), x: 4 * B, y: 4 * B }, { p: at3(at, w, (u + 1.5) * B), x: 4 * B, y: 4 * B }], x, 7), { cap: [true, true] });
    for (const [u, long] of [[GREAT - 1.8, 13], [GREAT - 6.4, 9], [GREAT - 11, 13]] as const) b.block(`gbit${u}`, M.great, at3(at, w, u * B, y, (long / 2) * B), mul(y, (long / 2) * B), mul(w, 1.9 * B), mul(x, 1.8 * B));
    b.block('gbitb', M.great, at3(at, w, (GREAT - 6.4) * B, y, 4 * B), mul(y, 3.4 * B), mul(w, 6 * B), mul(x, 1.5 * B));
    if (Q.keyAt && Q.greatBig) for (const t of b.tris.slice(from)) (t as unknown as { p: V3[] }).p = t.p.map((p) => [p[0], p[1], Math.max(0.2, p[2])] as V3);
    great = at3(at, w, (GREAT - 5) * B, y, 5 * B);
    if ((Q.greatHot ?? 0) > 0.5) b.glows.push({ a: at, b: great, r: 13 * B, k: 0.6 * (Q.greatHot ?? 0) });
  }
  // SEVEN SPIKES OF TORN IRON in his fist
  if ((Q.irons ?? 0) > 0.5) {
    const w = norm(Q.ironsWay ?? [0, 0, 1]), y = sq(cross(w, way.eye), w), x = cross(y, w), f = J.arm[1].fist;
    for (let i = -3; i <= 3; i++) {
      const d = norm(at3(w, y, i * 0.17)), o = at3(f, y, i * 0.9), tip = 28 - Math.abs(i) * 1.2;
      const S = (u: number, r: number): V3[] => ring(at3(o, d, u), mul(sq(y, d), r), mul(x, r * 0.8), 4);
      b.loft(`iron${i}`, M.stone, [S(-9, 1.6), S(8, 2.3), S(tip - 6, 1.7)], { cap: [true, true] });
      b.loft(`ipoint${i}`, M.fire, [S(tip - 6, 1.7), S(tip, 0.3)], { cap: [false, true] });
      for (const t of b.tris) if (t.m === M.fire && t.g === b.named(`ipoint${i}`)) (t as unknown as { uv: number[] }).uv = [4, 0, 5, 0, 5, 0];
    }
  }
  return { b, J, Q, great, rune, eyes, keys: keysAt };
}

/** A key: its bow's top at `o`, hanging along `w`, its bit out along `y`. */
function keyOf(b: Solid7, m: number, n: string, o: V3, w: V3, y: V3, x: V3, long: number, k: number, e: number): void {
  const R = 2.7 * k, c = at3(o, w, R * 0.7), Y = mul(y, e);
  const circ = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 2 * Math.PI; return at3(c, Y, Math.cos(a) * R, w, Math.sin(a) * R); });
  b.loft(n, m, along(circ.map((p) => ({ p, x: 1.0 * k, y: 1.0 * k })), x, 4, 45));
  b.loft(n, m, along([{ p: at3(c, w, R * 0.9), x: 1.15 * k, y: 1.15 * k }, { p: at3(o, w, long), x: 1.1 * k, y: 1.1 * k }], x, 4, 45), { cap: [true, true] });
  for (const [u, l] of [[long - 1.0 * k, 4.0], [long - 4.0 * k, 3.0]] as const) b.block(n, m, at3(o, w, u, Y, (l * k) / 2), mul(Y, (l * k) / 2), mul(w, 1.05 * k), mul(x, 0.95 * k));
}

/** HIS HAND, right (`s` -1) or left: at `g`, the forearm come to it along `fa`, its thumb the way `tw` says; closed (`open` 0) round a rod as thick as `r`
 *  that runs along the thumb, or open: its fingers spread, one by one. */
function hand(b: Solid7, M: Mats, N: string, s: 1 | -1, g: V3, fa: V3, tw: V3, r: number, open: number): void {
  const big = 1.55;
  // (the thumb square to the way the fist lies: the rod's own line while it is closed)
  const ax = tw, o = sq(mul(fa, -1), ax), t = mul(cross(ax, o), s < 0 ? 1 : -1);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  // (opened, the whole of it comes back off the rod toward his arm)
  const off = open * 3.4;
  const Q = (deg: number, k: number, h: number): V3 => at3(P(deg, k, h), o, off);
  const slim = 1 - 0.3 * open;
  const pal = (deg: number, wd0: number): V3[] => { const wd = wd0 * slim; return [Q(deg, r + 0.1, -wd), Q(deg, r + 0.1, wd), Q(deg, r + 2.6 * big, wd * 0.92), Q(deg, r + 2.6 * big, -wd * 0.92)]; };
  b.loft(`palm${N}`, M.iron, [pal(-50, 2.4 * big), pal(0, 3.3 * big), pal(54, 3.3 * big)], { cap: [true, true], dk: () => 0.02 });
  for (let i = 0; i < 4; i++) {
    // (index next to the thumb)
    const h = (1.5 - i) * 1.72 * big, L = [208, 224, 218, 200][i];
    const shut = [46, 100, 152, L].map((deg, j) => Q(deg, r + [2.1, 1.9, 1.5, 1.1][j] * big ** 0.6, h));
    // (open: straight on out past the rod, spread)
    const base = shut[0], way = norm(at3(mul(o, -0.55), t, 0.85, ax, (1.5 - i) * 0.17)), curl = norm(at3(mul(o, -1), t, 0.1, ax, (1.5 - i) * 0.12));
    const wide = [base, at3(base, way, 5.8), at3(base, way, 9.8, curl, 1.7), at3(base, way, 12.4, curl, 4.6 - (i === 3 ? 1.4 : 0))];
    const pts = shut.map((p, j) => lerp3(p, wide[j], open));
    b.loft(`fing${N}${i}`, open > 0.25 ? M.fingo : M.fing, along(pts.map((p, j) => ({ p, x: (1.24 - j * 0.12) * big ** 0.8, y: (1.24 - j * 0.12) * big ** 0.8 })), ax, 4, 45), { cap: [true, true], dk: (k) => (k % 2 ? -0.04 : 0.04) + (i % 2 ? -0.09 : 0.06) });
    stud(b, M, `knk${N}${i}`, at3(shut[0], t, 1.0), t);
  }
  const th = [Q(-46, r + 2.0 * big, 1.9 * big), Q(-104, r + 1.8, 3.4 * big), Q(-158, r + 1.3, 3.9 * big)];
  const tb = th[0], tway = norm(at3(mul(ax, 1), o, -0.35, t, -0.45)), tw2 = [tb, at3(tb, tway, 5.2), at3(tb, tway, 9.6, o, -0.8)];
  b.loft(`thumb${N}`, open > 0.25 ? M.fingo : M.fing, along(th.map((p, j) => ({ p: lerp3(p, tw2[j], open), x: 2.1 - j * 0.35, y: 2.1 - j * 0.35 })), ax, 4, 45), { cap: [true, true] });
  function stud(bb: Solid7, MM: Mats, n: string, p: V3, nn: V3): void { const x = sq(ax, nn), y = cross(nn, x); bb.loft(n, MM.worn, [ring(p, mul(x, 1.9), mul(y, 1.7), 5), ring(at3(p, nn, 1.2), mul(x, 0.9), mul(y, 0.8), 5)], { cap: [false, true] }); }
}

/** HOW FAR HIS FOREARM IS TURNED (degrees): 0 the thumb up along his upper arm, + turned in (palm down, thumb across him), - turned out. A man turns his
 *  own some 90 either way, a little more with the hand open. The elbow is where the arm's bend has it, so his shoulder's own turn is in it already. */
export function turnedOf(pose: Partial<WnPose>, s: 1 | -1): number {
  const Q: WnPose = { ...WD_STAND, ...pose }, J = wardenJoints(Q), { top, elbow, fist } = J.arm[s], a = norm(sub(fist, elbow));
  const e = norm(sub(elbow, lerp3(top, fist, 0.5))), t0 = sq(mul(e, -1), a);
  const rod = s > 0 ? Q.handLWay ?? (Q.two > 0.5 ? Q.haft : null) : Q.handR ? Q.handRWay ?? null : Q.haft;
  const tw = (s > 0 ? Q.thumbL : Q.thumbR) ?? rod;
  if (!tw) return 0;
  const t = sq(norm(tw), a);
  return (Math.atan2(dot(cross(t0, t), a), dot(t0, t)) / D) * (s < 0 ? -1 : 1);
}

/** The cold edge of light along whatever of him stands against the dark, on the light's side. */
function coldEdge(b: Solid7, dr: Drawn7): void {
  const { w: W, h: H, d } = dr.px, { stuff, z } = dr;
  const kind = b.stuffs.map((s) => (s.glows || s.ramp === BONE || s.ramp === GOLD ? 0 : s.ramp === CLOAK || s.ramp === LINING || s.ramp === HORN ? 1 : 2));
  const on = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, s = stuff[k];
    if (s < 0 || !kind[s]) continue;
    for (const j of [k - 1, k - W]) if (stuff[j] < 0 || (kind[s] === 2 && z[k] - z[j] > 14)) on[k] = kind[s];
  }
  const seen = new Uint8Array(W * H);
  for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
    if (own.length >= 5) for (const k of own) d.set(on[k] === 2 ? COLD_METAL : COLD_CLOTH, k * 4);
  }
}

export interface WnDrawn { px: Px; dr: Drawn7; at: (p: V3) => readonly [number, number]; J: WdJoints; rune: V3; eyes: V3[]; great: V3; keys: V3 }
/** HIM painted, turned `yaw` degrees to his left of facing the eye's lower right (art/warden2_sculpt.ts WD_TURN). */
export function paintWarden(pose: Partial<WnPose>, yaw = 0, C: { w: number; h: number; ax: number; ay: number } = WD_CANVAS): WnDrawn {
  const a = yaw * D;
  const [F0, L0]: [V3, V3] = [norm([1, -1, 0]), norm([1, 1, 0])], F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a))), L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  way.home = (p) => [dot(p, F), dot(p, L), p[2]];
  // (the fan of iron in his fist turned its broad side to whoever looks)
  way.eye = way.home(norm([1, -1, 0.8]));
  const r = wardenSolid(pose), b = r.b;
  const out = (q: V3): V3 => [F[0] * q[0] + L[0] * q[1], F[1] * q[0] + L[1] * q[1], q[2]];
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map((p) => out([p[0], p[1], Math.max(0.1, p[2])])); t.n = out(t.n); }
  for (const g of b.glows as unknown as { a: V3; b: V3 }[]) { g.a = out(g.a); g.b = out(g.b); }
  const st = stage('front', C.ax, C.ay, C), dr = paint7(b, st, [], C.w, C.h, null);
  coldEdge(b, dr);
  if (!r.Q.rimless) edge(dr.px, ENEMY_RIM);
  return { px: dr.px, dr, at: (p) => st.at(out(p)) as [number, number], J: r.J, rune: r.rune, eyes: r.eyes, great: r.great, keys: r.keys };
}
