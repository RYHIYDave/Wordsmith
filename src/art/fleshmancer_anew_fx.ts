// WHAT THE FLESHMANCER PAINTED ANEW SENDS OUT (art/fleshmancer_anew.ts): the same light, the same bone, the same fire as he is made of. Pictures
// only: where each thing is and what it strikes is his rules' (godot/scripts/fleshmancer.gd), as today. Baked by tools/fleshmancer_anew_fx_bake.ts,
// laid by godot/scripts/fleshmancer_anew_fx.gd.
//   shard   a splinter of long bone as long as a forearm, broken at both ends, from 32 ways and turning in the light
//   burst   it breaks
//   arm     an arm of his dead bursting up through the floor, bone to the elbow, clawing, dragged down again
//   stream  the fire out of the skull's jaws, from 32 ways: white at its root, torn, rolling over the floor
//   flame   what is left burning where it went: low tongues
//   swell   the floor bulging, its slabs riding up on what comes under them, and breaking: where he comes up; small, where one of his dead does
//   lane, ring, char   what lies on the floor, seen from straight above (the game lays them down in its own slant)
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { BONE, DEAD, FIRE7, Flames, RUBBLE, clamp, deadArm } from './fleshmancer_anew';
import { RINGS, ringHands } from './fleshmancer_action_fx';
import { Solid7, paint7, ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { TILE3 } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
export interface Pic { px: Px; ax: number; ay: number }
const TAU = Math.PI * 2;

function begun(): { b: Solid7; bone: number; old: number; stone: number; black: number } {
  const b = new Solid7();
  b.fire = WARM;
  return {
    b, bone: b.stuff({ ramp: BONE, gain: 1.5, lift: 0.08, edge: true, bold: 1.5, whole: 3 }), old: b.stuff({ ramp: DEAD, gain: 1.45, lift: 0.05, edge: true, bold: 1.6 }),
    stone: b.stuff({ ramp: RUBBLE, gain: 1.35, lift: -0.13, edge: true, whole: 3 }), black: b.stuff({ ramp: ramp7('#080414', '#120722', '#200b2c', '#2c0e34', '#3a123c', '#4a1846', '#5a1e4e'), takes: 1 }),
  };
}
/** The floor's own dark kept off: what of a solid is under it is not seen. */
function overFloor(st: Stage, px: Px, z: Float32Array, stuff: Int32Array, ax: number, ay: number, W: number, H: number, low = -0.3): void {
  const bk = st.back;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (stuff[k] < 0) continue;
    if (bk[2][0] * (x + 0.5 - ax) + bk[2][1] * (y + 0.5 - ay) + bk[2][2] * z[k] < low) { px.d[k * 4 + 3] = 0; stuff[k] = -1; }
  }
  for (let k = W * H - 1; k >= W; k--) if (stuff[k] < 0 && px.d[k * 4 + 3] && !st.under.d[k * 4 + 3] && stuff[k - 1] < 0 && stuff[k - W] < 0) px.d[k * 4 + 3] = 0;
}

// --- A SPLINTER OF BONE ---------------------------------------------------------------------------------------------------------------------
/** One splinter from `c` along `d`, turned `roll` about it: three long planes, thick at the knuckle, drawn to a point, its marrow dark where it broke. */
function splinter(b: Solid7, nm: string, m: number, black: number, c: V3, d: V3, L: number, R: number, roll: number, seed: number): void {
  const x0 = norm(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), y0 = cross(d, x0);
  const x = add(mul(x0, Math.cos(roll)), mul(y0, Math.sin(roll))), y = cross(d, x);
  const row = (h: number, r: number, n: number, jag = 0): V3[] => Array.from({ length: 5 }, (_, j) => {
    const a = (j / 5) * TAU, k = 0.75 + 0.5 * hash(j, seed, 3);
    return at3(c, d, (h - 0.5) * L + jag * (hash(j, seed, 5) - 0.5) * 6, x, Math.cos(a) * r * k * 1.25, y, Math.sin(a) * r * k * 0.8 + n);
  });
  b.loft(nm, m, [row(0, R * 1.15, 0, 0.8), row(0.12, R * 1.45, 0), row(0.26, R * 0.95, 0.2), row(0.6, R * 1.0, 0.5), row(0.82, R * 0.6, 0.2), row(1, 0.2, -0.4)], { cap: [false, true] });
  b.loft(`${nm}m`, black, [row(0.01, R * 0.95, 0, 0.8), row(0.12, R * 0.5, 0)], { cap: [false, true] });
}
/** `way`: radians on the game's floor (0: +x, down and right); `up`: how far its point is still raised (radians); `roll`. */
export function paintShard(way: number, up: number, roll: number): Pic {
  const W = 64, H = 64, st = stage('front', 32, 32, { w: W, h: H });
  const { b, bone, black } = begun();
  const d: V3 = [Math.cos(way) * Math.cos(up), -Math.sin(way) * Math.cos(up), Math.sin(up)];
  splinter(b, 's', bone, black, [0, 0, 0], d, 34, 3.1, roll, 4);
  // (lit a little from behind, by what flung it)
  b.glows.push({ a: mul(d, -20), b: mul(d, -14), r: 12, k: 0.8 });
  const p = paint7(b, st, [], W, H, ENEMY_RIM);
  return { px: p.px, ax: 32, ay: 32 };
}
export const SHARD_WAYS = 32, SHARD_ROLLS = 4, SHARD_UPS = [1.45, 1.0, 0.5] as const;
export const BURST_N = 8;
export function paintBurst(k: number, kind: number): Pic {
  const W = 110, H = 90, st = stage('front', 55, 56, { w: W, h: H });
  const { b, bone, black } = begun();
  const t = k / 20;
  for (let i = 0; i < 9; i++) {
    const a = hash(i, kind, 1) * TAU, v = 50 + 90 * hash(i, kind, 2), u = 60 + 110 * hash(i, kind, 3), L = 5 + 9 * hash(i, kind, 4);
    const z = 8 + u * t - 330 * t * t;
    if (z < 0) { if (t > 0.3 && hash(i, kind, 8) > 0.4) continue; }
    const c: V3 = [Math.cos(a) * v * Math.min(t, 0.32), Math.sin(a) * v * Math.min(t, 0.32), Math.max(0.8, z)];
    const s = t * (8 + 9 * hash(i, kind, 5)) + i, d = norm([Math.cos(a + s), Math.sin(a + s), z > 0 ? Math.sin(s * 1.7) : 0.05]);
    splinter(b, `p${i}`, bone, black, c, d, L * (1 - 0.5 * clamp((t - 0.25) / 0.15)), 1.6 + hash(i, kind, 6), s, i);
  }
  const p = paint7(b, st, [], W, H, null);
  if (k < 3) {
    const fl = new Flames(W, H), [x, y] = st.at([0, 0, 8]);
    for (let j = 0; j < 7; j++) { const a = j * 0.9 + kind, r = 10 + 9 * hash(j, kind, 9) + k * 5; fl.tongue([[x, y], [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - 3]], 8 - k * 2, 1.05 - k * 0.22, j + k * 9); }
    fl.lay(p.px, (xx, yy) => p.stuff[yy * W + xx] >= 0);
  }
  edge(p.px, ENEMY_RIM);
  return { px: p.px, ax: 55, ay: 56 };
}

// --- AN ARM OF HIS DEAD THROUGH THE FLOOR ------------------------------------------------------------------------------------------------------------
export const ARM_N = 24, ARM_KINDS = 4;
function chunk(b: Solid7, nm: string, m: number, c: V3, r: number, seed: number, tilt: V3): void {
  const u = norm(tilt), x = norm(cross(u, [0.3, 0.9, 0.1])), y = cross(u, x);
  const P = (z: number, k: number): V3[] => Array.from({ length: 5 }, (_, j) => { const a = (j / 5) * TAU + seed; const w = r * k * (0.7 + 0.55 * hash(j, seed, 2)); return at3(c, x, Math.cos(a) * w, y, Math.sin(a) * w, u, z); });
  b.loft(nm, m, [P(-r * 0.3, 0.85), P(r * 0.25, 1), P(r * 0.36, 0.86)], { cap: [true, true] });
}
export function paintArm(k: number, kind: number): Pic {
  const W = 150, H = 130, ax = 75, ay = 96, st = stage('front', ax, ay, { w: W, h: H });
  const { b, old, stone } = begun();
  const t = k / 20;
  // up in two pictures; clawing at the air; and from 0.72 s dragged down again
  const up = k === 0 ? 0.45 : k === 1 ? 0.98 : 1 + 0.05 * Math.sin(t * 9 + kind), down = smooth((t - 0.7) / 0.4), h = up * (1 - down);
  const lean = kind * (Math.PI / 2) + 0.6, sw = Math.sin(t * 11 + kind * 2) * (k > 2 ? 1 : 0.2);
  const o: V3 = [Math.cos(lean), Math.sin(lean), 0], s: V3 = [-o[1], o[0], 0];
  const root: V3 = [0, 0, -20];
  const elbow = at3([0, 0, 0], o, 1.5, s, sw * 1.2, [0, 0, 1], -16 + 27 * h);
  const hand = at3([0, 0, 0], o, 5 + 6 * (1 - Math.abs(sw)) * h, s, sw * 6.5, [0, 0, 1], -22 + 60 * h);
  if (hand[2] > -6) deadArm(b, 'arm', old, { root, bend: elbow, hand, about: norm(at3(s, o, 0.35 * sw)), shut: k < 2 ? 0.05 : 0.18 + 0.4 * (0.5 + 0.5 * Math.sin(t * 13 + kind)) + 0.4 * down, big: 1.36 });
  // the floor: broken up round it, and pieces of it thrown
  const open = Math.min(1, 0.6 + k * 0.4) * (1 - 0.35 * smooth((t - 0.95) / 0.2));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + hash(i, kind, 1) * 0.6, r = (8.5 + 3.5 * hash(i, kind, 2)) * open, q = 2.6 + 2.6 * hash(i, kind, 3);
    chunk(b, `rim${i}`, stone, [Math.cos(a) * r, Math.sin(a) * r, 0.7], q, i + kind * 7, [-Math.cos(a) * 0.65, -Math.sin(a) * 0.65, 1]);
  }
  for (let i = 0; i < 7; i++) {
    const a = hash(i, kind, 5) * TAU, v = 40 + 60 * hash(i, kind, 6), u = 90 + 110 * hash(i, kind, 7), z = 3 + u * t - 330 * t * t;
    if (z < 0) continue;
    chunk(b, `fly${i}`, stone, [Math.cos(a) * (6 + v * t), Math.sin(a) * (6 + v * t), z], 1.5 + 2.2 * hash(i, kind, 8), i * 3 + kind, [Math.sin(t * 20 + i), Math.cos(t * 17 + i), 0.6]);
  }
  const lit = clamp(1.25 - t * 1.6, 0.25, 1) * (1 - down);
  b.glows.push({ a: [0, 0, -3], b: [0, 0, 5], r: 15, k: 1.15 * lit });
  // the hole
  const u = st.under.d, [cx, cy] = st.at([0, 0, 0]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / (9.6 * open), dy = (y + 0.5 - cy) / (5.0 * open), d = Math.hypot(dx, dy) * (0.85 + 0.3 * hash(Math.floor(((Math.atan2(dy, dx) + 3.2) / TAU) * 9), kind, 9));
    if (d > 1) continue;
    const c = d < 0.8 && lit > 0.3 ? FIRE7[d < 0.42 && lit > 0.7 ? 3 : d < 0.62 ? 2 : 1] : FIRE7[0], i = (y * W + x) * 4;
    u[i] = c[0]; u[i + 1] = c[1]; u[i + 2] = c[2]; u[i + 3] = 255;
  }
  const p = paint7(b, st, [], W, H, null);
  overFloor(st, p.px, p.z, p.stuff, ax, ay, W, H);
  for (let i = 0; i < W * H; i++) if (!p.px.d[i * 4 + 3] && u[i * 4 + 3]) for (let c = 0; c < 4; c++) p.px.d[i * 4 + c] = u[i * 4 + c];
  if (k < 2) {
    // (his light bursts up out of the hole with it)
    const fl = new Flames(W, H);
    for (let j = 0; j < 5; j++) { const q = (j - 2) / 2; fl.tongue([[cx + q * 5, cy], [cx + q * 9, cy - 10 - 6 * k], [cx + q * 13 + 2, cy - 20 - 14 * hash(j, kind, 4) - 6 * k]], 6, 0.95 - 0.2 * k, j + k * 5 + kind * 20); }
    fl.lay(p.px, (xx, yy) => p.stuff[yy * W + xx] >= 0);
  }
  edge(p.px, ENEMY_RIM);
  return { px: p.px, ax, ay };
}

// --- THE FIRE ------------------------------------------------------------------------------------------------------------------------------------------
export const STREAM_WAYS = 32, STREAM_N = 4;
/** Where its root is, as he holds the staff while it pours: tiles before him, dots up. */
export const STREAM_ROOT = { r: 0, z: 0 };
/** (his apprentice's: from his hand, half as far, thinner) */
export const AP_ROOT = { r: 0, z: 0, far: 3.75, w: 0.54, n: 24 };
export function paintStream(way: number, k: number, o = { ...STREAM_ROOT, far: 7.0, w: 1, n: 40 }): Pic {
  const W = 720, H = 440, ax = 360, ay = 230, st = stage('front', ax, ay, { w: W, h: H });
  const fl = new Flames(W, H);
  const d: V3 = [Math.cos(way), -Math.sin(way), 0], s: V3 = [-d[1], d[0], 0];
  const r0 = o.r * TILE3, r1 = o.far * TILE3, z0 = o.z, S0 = o.w, long0 = (r1 - r0) / ((7.0 - 1.62) * TILE3);
  // down from the jaws to the floor within two tiles, then along it, rolling up at its end
  const at = (u: number, side: number, lift: number): [number, number] => {
    const r = r0 + (r1 - r0) * u, land = clamp(u / 0.3), z = z0 * (1 - land) ** 1.4 + 3 + lift;
    const w = side * S0 * (3 + 17 * Math.min(1, u * 1.9));
    // (behind as it is thrown round: its far end hangs back a little)
    return st.at(at3([0, 0, 0], d, r, s, w - 13 * S0 * u * u, [0, 0, 1], z)) as [number, number];
  };
  const [ex, ey] = at(0.9, 0, 0), [sx, sy] = at(0.35, 0, 0), flat = clamp(Math.hypot(ex - sx, ey - sy) / (150 * long0), 0.3, 1), down = clamp((ey - sy) / (82 * long0));
  // (seen end on, its tongues stand up instead of lying along it: narrower, taller)
  const N = o.n, ph = k / STREAM_N;
  for (let j = 0; j < N; j++) {
    const lane = [0, -0.45, 0.5, -0.95, 1.0, 0.2, -0.2][j % 7], u0 = ((j / N) * 1.0 + ph / N * 7) % 1, long = (0.16 + 0.17 * hash(j % 7, j, 3)) * (1 + 0.7 * down);
    const curl = S0 * (6 + 26 * hash(j, 7, 4) * (0.35 + 0.65 * u0)) * (1.9 - 0.9 * flat) * (1 - 1.05 * down), pts: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const q = i / 6, u = Math.min(1.03, u0 * 0.92 + long * q);
      pts.push(at(u, lane * (1 + 0.25 * q) + 0.14 * Math.sin(q * 5 + j + ph * TAU), curl * q ** 2.2 * (Math.abs(lane) > 0.4 ? 1.25 : 0.8)));
    }
    fl.tongue(pts, S0 ** 0.75 * (12 + 10 * Math.min(1, u0 * 2)) * (0.7 + 0.5 * hash(j, 5, 6)) * (0.55 + 0.45 * flat), 1.26 - 0.5 * u0 - 0.16 * Math.abs(lane), j * 3 + k * 41, 0.2);
  }
  // its white root out of the jaws, and tongues torn off its end
  for (const q of [-0.3, 0, 0.3]) fl.tongue([at(0, 0, 0), at(0.12, q * 0.4, 0), at(0.3, q, 2), at(0.46, q * 1.4, 6 * S0)], 17 * S0 ** 0.6, 1.5, 90 + k * 7 + q * 10, 0.4);
  for (let j = 0; j < 6; j++) { const l = -0.9 + j * 0.36, up = S0 * (16 + 22 * hash(j, k, 2)) * (1 - 1.2 * down); fl.tongue([at(0.86 + 0.05 * hash(j, k, 1), l, 0), at(0.95, l, up * 0.4), at(1.0, l * 1.05, up)], 13 * S0 ** 0.75, 0.86, 200 + j + k * 9, 0.25); }
  const px = new Px(W, H);
  fl.lay(px);
  edge(px, ENEMY_RIM);
  return { px, ax, ay };
}
export const FLAME_KINDS = 4, FLAME_N = 8;
export function paintFlame(k: number, kind: number): Pic {
  const W = 70, H = 60, fl = new Flames(W, H), ph = (k / FLAME_N) * TAU;
  // (no two tufts alike: one tall and leaning, one low and broad, one torn in two, one a mere lick of it)
  const n = [5, 6, 4, 3][kind], big = [1.45, 0.85, 1.15, 0.65][kind], apart = [4.2, 6, 7, 5][kind];
  for (let j = 0; j < n; j++) {
    const x = 35 + (j - (n - 1) / 2) * apart + (hash(j, kind, 1) - 0.5) * 6, y = 46 + (hash(j, kind, 2) - 0.5) * 7, tall = big * (13 + 14 * hash(j, kind, 3)) * (0.82 + 0.22 * Math.sin(ph + j * 2.1 + kind));
    const pts: [number, number][] = [];
    for (let i = 0; i <= 5; i++) { const q = i / 5; pts.push([x + Math.sin(q * 5 - ph + j * 1.7) * 4.6 * q + ((hash(j, kind, 5) - 0.5) * 10 + [5, 0, -4, 3][kind]) * q * q, y - tall * q]); }
    fl.tongue(pts, (0.6 + 0.4 * big) * (5.2 + 4.4 * hash(j, kind, 4)), 0.9 - 0.14 * hash(j, kind, 12), j * 5 + kind * 17 + Math.floor(k / 2) * 61, 0.22);
  }
  // (the bed it stands in: embers in the cracks)
  const px = new Px(W, H);
  for (let i = 0; i < 26; i++) {
    const x = Math.round(35 + (hash(i, kind, 6) - 0.5) * 38), y = Math.round(47 + (hash(i, kind, 7) - 0.5) * 13), c = FIRE7[1 + Math.floor(2.4 * hash(i, kind + ((k >> 1) % 4) * 5, 8))];
    for (let q = 0; q < 2 + (i % 3); q++) { const o = (y * W + x + q) * 4; px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = 255; }
  }
  fl.lay(px);
  return { px, ax: 35, ay: 47 };
}

// --- THE FLOOR SWELLS, AND BREAKS ----------------------------------------------------------------------------------------------------------------------------
/** The great one, where he comes up: 20 pictures of it swelling (a second), then 16 of it breaking. The small: 12 and 14. */
export const SWELL = { warn: 20, all: 38, r: 2 * TILE3 }, SMALL = { warn: 18, all: 34, r: 0.62 * TILE3 };
export function paintSwell(k: number, big: boolean): Pic {
  const S = big ? SWELL : SMALL, W = big ? 330 : 130, H = big ? 260 : 120, ax = W / 2, ay = big ? 160 : 78, st = stage('front', ax, ay, { w: W, h: H });
  const { b, stone } = begun();
  const t = (k - S.warn) / 20, k0 = clamp(k / S.warn), after = t >= 0;
  const swell = after ? 0 : smooth(k0) * (1 + 0.1 * Math.sin(k * 2.4));
  const rows = big ? [[0, 1], [0.24, 6], [0.5, 11], [0.77, 17]] : [[0, 1], [0.52, 6]];
  const peak = big ? 17 : 8.5, gone = after ? smooth((t - (big ? 0.5 : 0.45)) / 0.3) : 0;
  rows.forEach(([r, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * (ri % 2)) / n) * TAU + (hash(i, ri, 1) - 0.5) * 0.25, R = r * S.r * (0.95 + 0.12 * hash(i, ri, 2));
      const q = (big ? 10.8 : 6.0) * (0.85 + 0.3 * hash(i, ri, 3)) * (r === 0 ? 1.1 : 1);
      const dome = (1 - r * r) * peak * swell;
      const o: V3 = [Math.cos(a), Math.sin(a), 0];
      const slope = swell * peak * 2 * r / S.r * 1.6 + swell * 0.16 * (hash(i, ri, 4) - 0.5) * 4 * k0;
      let c: V3 = [o[0] * R, o[1] * R, dome - 1.1 + (r > 0.7 ? -0.7 : 0) * (1 - swell)], tilt: V3 = [o[0] * slope, o[1] * slope, 1];
      if (after) {
        // thrown out and over, the inner ones furthest; they come down, lie, and sink back
        const v = (1.15 - r) * (big ? 190 : 60) * (0.6 + 0.7 * hash(i, ri, 5)), u = (1.1 - r) * (big ? 215 : 130) * (0.6 + 0.6 * hash(i, ri, 6)), fl = (2 * u) / 640;
        const T = Math.min(t, fl);
        const z = u * T - 320 * T * T;
        c = [o[0] * (R + v * T), o[1] * (R + v * T), Math.max(0, z) + 0.6 - 4 * gone];
        const turn = T * (5 + 6 * hash(i, ri, 7)), rest = T < fl ? 1 : 0.22;
        tilt = [o[0] * Math.sin(turn) * rest + 0.12 * (hash(i, ri, 8) - 0.5), o[1] * Math.sin(turn) * rest, T < fl ? Math.cos(turn * 0.8) : 1];
      }
      chunk(b, `s${ri}_${i}`, stone, c, q * (after ? 0.86 : 1), i + ri * 9, tilt);
    }
  });
  const lit = after ? clamp(1.1 - t * 1.7) : 0.12 + 0.95 * k0 ** 1.4;
  b.glows.push({ a: [0, 0, -6], b: [0, 0, 2], r: S.r * (0.35 + 0.35 * k0), k: 1.0 * lit });
  const u = st.under.d, [cx, cy] = st.at([0, 0, 0]);
  const wide = S.r * 0.82 * (after ? 1 - 0.6 * gone : 0.25 + 0.75 * smooth(k0 * 1.3));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / (wide * 1.155), dy = (y + 0.5 - cy) / (wide * 0.578), a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) * (0.84 + 0.32 * hash(Math.floor(((a + 3.2) / TAU) * (big ? 23 : 11)), 3, big ? 1 : 2));
    if (d > 1) continue;
    const e = lit * (1.12 - d) + 0.05 * (hash(x >> 2, y >> 1, k >> 1) - 0.5);
    const c = e > 0.86 ? FIRE7[5] : e > 0.62 ? FIRE7[4] : e > 0.4 ? FIRE7[3] : e > 0.22 ? FIRE7[2] : e > 0.1 ? FIRE7[1] : e > 0.02 ? FIRE7[0] : ([14, 8, 28] as unknown as RGB), i = (y * W + x) * 4;
    u[i] = c[0]; u[i + 1] = c[1]; u[i + 2] = c[2]; u[i + 3] = 255;
  }
  const p = paint7(b, st, [], W, H, null);
  overFloor(st, p.px, p.z, p.stuff, ax, ay, W, H, -0.8);
  for (let i = 0; i < W * H; i++) if (!p.px.d[i * 4 + 3] && u[i * 4 + 3]) for (let c = 0; c < 4; c++) p.px.d[i * 4 + c] = u[i * 4 + c];
  // the light out of it: through the cracks as it swells, all at once as it breaks
  const fl = new Flames(W, H), n = big ? 15 : 5;
  if (after ? t < 0.24 : k0 > 0.45) for (let j = 0; j < n; j++) {
    const a = (j / n) * TAU + 0.4, r = (after ? 0.3 + t * 2.6 : 0.2 + 0.45 * hash(j, 2, 2)) * S.r, foot = st.at([Math.cos(a) * r, Math.sin(a) * r, after ? 1 : peak * swell * 0.7]);
    const tall = after ? (big ? 62 : 30) * (1 - t * 3.4) * (0.6 + 0.6 * hash(j, k, 3)) : (big ? 17 : 9) * (k0 - 0.4) * 1.6 * (0.5 + hash(j, k >> 1, 3)), ox = Math.cos(a) - 0 + Math.sin(a) * 0.2;
    fl.tongue([[foot[0], foot[1]], [foot[0] + ox * tall * 0.22, foot[1] - tall * 0.55], [foot[0] + ox * tall * 0.55, foot[1] - tall]], (after ? 15 : 6) * (big ? 1 : 0.6), after ? 1.15 - t * 2 : 0.8, j * 3 + k * 7, 0.2);
  }
  fl.lay(p.px);
  edge(p.px, ENEMY_RIM);
  return { px: p.px, ax, ay };
}

// --- WHAT LIES ON THE FLOOR, SEEN FROM STRAIGHT ABOVE: 32 dots a tile --------------------------------------------------------------------------------------
export const FLAT = 32;
type Pts = [number, number][];
const lerp2 = (a: readonly [number, number], b: readonly [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const DEEP: RGB = [10, 6, 24], LIP: RGB = [74, 66, 92], SHADE: RGB = [30, 24, 50];
/** A crack along `pts`, `wide` dots at each: its dark and the lit lip of the stone on its far side into `dark`, the fire deep in it into `glow`. */
function crack(dark: Px, glow: Px, pts: Pts, wide: (k: number) => number): void {
  const set = (p: Px, x: number, y: number, c: RGB): void => { if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = 255; };
  const has = (p: Px, x: number, y: number): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h && p.d[(y * p.w + x) * 4 + 3] > 0;
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5));
    for (let q = 0; q <= L; q++) {
      const k = (i + q / L) / n, w = wide(k), x = ax + ((bx - ax) * q) / L, y = ay + ((by - ay) * q) / L, r = Math.ceil(w / 2 + 1);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const X = Math.round(x + dx), Y = Math.round(y + dy), d = Math.hypot(X - x, Y - y);
        if (d <= w / 2 || (dx === 0 && dy === 0)) {
          set(dark, X, Y, DEEP);
          const c = d < w * 0.16 && w > 3 ? 5 : d < w * 0.28 ? 4 : d < w * 0.4 ? 3 : 2;
          const o = (Y * glow.w + X) * 4;
          if (X >= 0 && Y >= 0 && X < glow.w && Y < glow.h) { const col = FIRE7[c]; if (glow.d[o] < col[0] || glow.d[o + 1] < col[1]) { glow.d[o] = col[0]; glow.d[o + 1] = col[1]; glow.d[o + 2] = col[2]; glow.d[o + 3] = 255; } }
        } else if (d <= w / 2 + 1 && !has(dark, X, Y)) set(dark, X, Y, dx + dy > 0 ? LIP : SHADE);
      }
    }
  }
}
/** A broken line from `a` to `b`: straight runs, sudden turns. */
function broken(a: readonly [number, number], b: readonly [number, number], step: number, jag: number, seed: number): Pts {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / step)), nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1), out: Pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, o = i === 0 || i === n ? 0 : (hash(i, seed, 1) - 0.5) * 2 * jag; out.push([a[0] + (b[0] - a[0]) * k + nx * o, a[1] + (b[1] - a[1]) * k + ny * o]); }
  return out;
}
/** THE LANE of a splinter: a crack running out along it from where it hangs to 6.5 tiles, thinner as it goes, with barbs. */
export function flatLane(kind: number): { dark: Px; glow: Px; ax: number; ay: number } {
  const W = Math.round(5.1 * FLAT), H = 26, dark = new Px(W, H), glow = new Px(W, H), m = 13;
  const pts = broken([2, m], [W - 2, m], 13, 3.2, kind + 3);
  crack(dark, glow, pts, (k) => 3.6 * (1 - 0.72 * k));
  pts.forEach(([x, y], i) => { if (i % 2 && i < pts.length - 1) { const s = hash(i, kind, 4) > 0.5 ? 1 : -1; crack(dark, glow, broken([x, y], [x + 9 + 5 * hash(i, kind, 5), y + s * (5 + 4 * hash(i, kind, 6))], 6, 1, i + kind), (k) => 1.9 * (1 - k)); } });
  return { dark, glow, ax: 0, ay: m };
}
/** RING `i` OF HIS HANDS: the floor broken where each arm is to come up, a crack from one to the next; whole in its two gaps. */
export function flatRing(i: number): { dark: Px; glow: Px; ax: number; ay: number } {
  const r = RINGS.radii[i] * FLAT, half = Math.ceil(r + 0.5 * FLAT), W = half * 2, dark = new Px(W, W), glow = new Px(W, W);
  const { n, hands } = ringHands(i), on = (a: number, q: number): [number, number] => [half + Math.cos(a) * q, half + Math.sin(a) * q];
  const js = new Set(hands.map((h) => h.j));
  // (one break wandering from arm to arm, wide here and thin there; long cracks running off it, no two alike; loose plates between)
  const beside = (j: number): boolean => !js.has((j + 1) % n) || !js.has((j + n - 1) % n);
  const wob = (j: number): number => r + (beside(j) ? 0 : (hash(j, i, 11) - 0.5) * 12);
  for (const { j, a } of hands) {
    const c = on(a + (hash(j, i, 12) - 0.5) * 0.05, wob(j));
    if (js.has((j + 1) % n)) crack(dark, glow, broken(c, on(a + TAU / n + (hash((j + 1) % n, i, 12) - 0.5) * 0.05, wob((j + 1) % n)), 7, 3.4, j + i * 60), (k) => 2.2 + 2.6 * hash(j, i, 13) * Math.sin(k * Math.PI) + 1.2 * hash(Math.floor(k * 4), j, 14));
    // (beside a way out the floor is whole: no crack runs off toward it)
    if (hash(j, i, 15) > 0.42 && js.has((j + 1) % n) && js.has((j + n - 1) % n)) {
      const out = hash(j, i, 16) > 0.45 ? 1 : -1, l = 9 + 17 * hash(j, i, 17) ** 1.5, w = a + (hash(j, i, 18) - 0.5) * 1.6 + (out > 0 ? 0 : Math.PI), e: [number, number] = [c[0] + Math.cos(w) * l, c[1] + Math.sin(w) * l];
      crack(dark, glow, broken(c, e, 6, 2.6, j * 5 + i), (k) => 3.4 * (1 - k) + 0.6);
      if (l > 17) { const w2 = w + (hash(j, i, 19) > 0.5 ? 0.9 : -0.9), m = lerp2(c, e, 0.55); crack(dark, glow, broken(m, [m[0] + Math.cos(w2) * l * 0.4, m[1] + Math.sin(w2) * l * 0.4], 5, 1.6, j * 7), (k) => 2 * (1 - k)); }
    }
  }
  return { dark, glow, ax: half, ay: half };
}
/** WHAT THE FIRE LEAVES: stone burnt black along its lane, its edge torn, embers dying in it. */
export function flatChar(kind: number, far = 6.3, H = 30): { dark: Px; glow: Px; ax: number; ay: number } {
  const W = Math.round(far * FLAT), dark = new Px(W, H), glow = new Px(W, H);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const e = Math.min(1, x / 18, (W - x) / 26), hw = (H / 30) * 9.5 * e * (0.72 + 0.5 * hash(x >> 3, y > H / 2 ? 1 : 0, kind)) + 1.5 * hash(x >> 1, y >> 1, kind + 4), d = Math.abs(y - H / 2 + 0.5), i = (y * W + x) * 4;
    if (d > hw) continue;
    const c: RGB = d > hw - 2 ? [34, 24, 44] : hash(x >> 1, y >> 1, kind + 9) > 0.8 ? [28, 18, 38] : [15, 9, 26];
    dark.d[i] = c[0]; dark.d[i + 1] = c[1]; dark.d[i + 2] = c[2]; dark.d[i + 3] = d > hw - 1 ? 150 : 225;
  }
  crack(dark, glow, broken([8, H / 2 - 1], [W - 16, H / 2], Math.max(5, Math.round(9 * far / 6.3)), 4.5 * H / 30, kind + 31), (k) => 2.6 * (1 - 0.5 * k));
  return { dark, glow, ax: 0, ay: H / 2 - 0.5 };
}
/** WHAT THE MINI FLESHMANCER'S FIRE LEAVES ON STONE: ash, grey, in patches of all sizes with the bare floor between them, thin at their edges, paler where it lies thick; a few embers
 *  in it, each alone. Nothing of it runs along the lane. */
export function flatAsh(kind: number, far: number, H: number): { dark: Px; glow: Px; ax: number; ay: number } {
  const W = Math.round(far * FLAT), dark = new Px(W, H), glow = new Px(W, H);
  const heaps: { x: number; y: number; rx: number; ry: number; n: number }[] = [];
  for (let x = 7, n = 0; x < W - 6; n++) { const rx = 2.5 + 5.5 * hash(n, kind, 61) ** 1.3; heaps.push({ x: x + rx, y: H / 2 + (hash(n, kind, 62) - 0.5) * H * 0.62, rx, ry: rx * (0.5 + 0.35 * hash(n, kind, 63)), n }); x += rx * 2 + 2 + 7 * hash(n, kind, 64); }
  const put = (p: Px, x: number, y: number, c: RGB, a: number): void => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = a; };
  for (const h of heaps) {
    for (let y = Math.floor(h.y - h.ry - 2); y <= h.y + h.ry + 2; y++) for (let x = Math.floor(h.x - h.rx - 2); x <= h.x + h.rx + 2; x++) {
      const a = Math.atan2(y - h.y, x - h.x), d = Math.hypot((x - h.x) / h.rx, (y - h.y) / h.ry) / (1 + 0.2 * Math.sin(a * 3 + h.n) + 0.13 * Math.sin(a * 5 + h.n * 2)), r = hash(x, y, kind + h.n);
      if (d > 1.15 || (d > 0.62 && r < (d - 0.62) * 1.7)) continue;
      put(dark, x, y, d < 0.42 && hash(x >> 1, y >> 1, h.n) > 0.35 ? [142, 136, 142] : d < 0.8 ? [108, 102, 114] : [78, 72, 90], 225);
    }
    if (hash(h.n, kind, 66) > 0.45) { const x = Math.round(h.x + (hash(h.n, kind, 67) - 0.5) * h.rx), y = Math.round(h.y + (hash(h.n, kind, 68) - 0.5) * h.ry); put(glow, x, y, [255, 176, 112], 255); if (hash(h.n, kind, 69) > 0.5) put(glow, x + 1, y, [224, 100, 80], 255); }
  }
  return { dark, glow, ax: 0, ay: H / 2 - 0.5 };
}
void dot; void lerp3; void sub;
