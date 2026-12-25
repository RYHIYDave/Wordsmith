// FOUR NEW MOBS OF THE WRECKS' SHORE, sculpted (pictures first: nothing of the game shows them): in the solid engine the shore itself is made with (art/solid/world.ts), its light
// from the upper left, colours of their own out of the shore's. A place in each is told in its own frame: s forward, u to its left, h up; a tile is 1, the hero 1.48 high.
//   THE SAND EEL (small): swims under the wet sand, a ridge that comes; bursts out and snaps.        THE WRECK GULL (small): ragged, dives from the mast tops, a noose of old net on it.
//   THE FIGUREHEAD (medium): a carved oak ram torn off its bow; it charges, and sticks in what it hits.
//   THE HULKBACK (large): a hermit crab under the broken stern of a ship, the lamp in her window still lit: one more wreck, till it stands up.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { FALL, frame, grain } from './ship_shore';
import type { Put } from './ship_shore';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
export type V = [number, number, number];
const CHITIN = 0, PALE = 1, OAK = 2, TIMBER = 3, GILT = 4, SLIME = 5, BELLY = 6, PLUME = 7, ROPE = 8, LAMP = 9, EYE = 10, SAND = 11, WEED = 12, MOUTH = 13;
const T = (...h: string[]): RGB[] => h.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as RGB);
const TONES: RGB[][] = [
  /* chitin */ T('#160f24', '#261733', '#3d2040', '#5a2c48', '#7a3b4b', '#9c504e', '#bf6f58', '#dc9a74', '#f3cfa4'),
  /* pale   */ T('#2b2540', '#403752', '#5a4e66', '#786a7b', '#978890', '#b5a7a6', '#cfc3ba', '#e4dbcc', '#f6f0e0'),
  /* oak    */ T('#1a1526', '#2a2034', '#3f2f41', '#58434d', '#745a58', '#937565', '#b39478', '#d2b792', '#eedcb8'),
  /* timber */ T('#0f0d1c', '#191527', '#262034', '#372e42', '#4b3f50', '#64545f', '#83706f', '#a99384', '#d3bfa2'),
  /* gilt   */ T('#2a1829', '#47262f', '#6d3d34', '#96593a', '#bd7d43', '#daa254', '#eec472', '#fae09c', '#fff6d2'),
  /* slime  */ T('#0d1420', '#14212f', '#1d3240', '#294652', '#395d64', '#517876', '#76998a', '#a8bfa3', '#dbe4c4'),
  /* belly  */ T('#2a2a40', '#3f4056', '#59596c', '#757583', '#93929a', '#b0adad', '#cac5bd', '#e0dacb', '#f4efdd'),
  /* plume  */ T('#1d1e33', '#2d2f48', '#434660', '#5e6179', '#7e8092', '#a0a0aa', '#c0bebf', '#dbd8d0', '#f4f0e2'),
  /* rope   */ T('#221c2d', '#352c3e', '#4c4150', '#675a62', '#847573', '#a29284', '#bfaf98', '#d9cbb0', '#efe5cc'),
  /* lamp   */ T('#4a2030', '#7a3634', '#b05a3a', '#d98442', '#f2ab52', '#ffcb74', '#ffe09a', '#fff0c6', '#fffbe8'),
  /* eye    */ T('#7a1058', '#c0206a', '#ff4f8a', '#ff7a86', '#ff9a78', '#ffb070', '#ffd088', '#fff0a0', '#fffbe0'),
  /* sand   */ T('#2e2944', '#3a3450', '#48415d', '#564f69', '#645d75', '#736c80', '#837c8b', '#9b9498', '#c6bdac'),
  /* weed   */ T('#0e1422', '#14202c', '#1c2f37', '#283f3e', '#37523f', '#4b6644', '#66794f', '#8b9463', '#b9b582'),
  /* mouth  */ T('#14081a', '#260d26', '#40152f', '#5e2138', '#803243', '#a34a50', '#c46b63', '#de957f', '#f1c4a4'),
];
const STUFFS: Stuff[] = TONES.map((tones) => ({ tones }));
const SKIN: Skin = { water: SAND, mist: SAND, worked: [SAND, SAND], floor: () => { S.m = SAND; }, stone: () => { S.v = -0.2; }, other: () => {}, ripple: () => 0, sky: () => 4, fineRim: true, crisp: true, openGround: true, fine: true };
export function ready(L: Layout): void { A.setLight(FALL[0], FALL[1], 9.4, -1.2, 9.2); A.colours(STUFFS, TONES[LAMP], (c) => c); A.begin(L, SKIN); A.seal(); }
type Fr = (x: number, y: number, z: number) => V;
const box = (at: V, r: number, high: number): number[] => [at[0] - r, at[1] - r, at[2] - 0.05, at[0] + r, at[1] + r, at[2] + high];
const smin = (a: number, b: number, k: number): number => { const h = mx(0, mn(1, 0.5 + (0.5 * (b - a)) / k)); return b + (a - b) * h - k * h * (1 - h); };
/** A limb in pieces: from joint to joint, each with its two thicknesses, a knob at each joint; flat-sided. */
const limb = (p: V, J: V[], R: number[]): [number, number] => { let d = 9, at = 0; for (let i = 0; i + 1 < J.length; i++) { const e = capsule(p[0], p[1], p[2], J[i], J[i + 1], R[i * 2], R[i * 2 + 1]); if (e < d) (d = e), (at = i); } return [d, at]; };

// --- THE HULKBACK ---
/** (`rests`: the stern alone, sunk in the sand, he drawn in under it: one more wreck, but for the lamp) */
export function hulkback(at0: V, yaw: number, rests = false): Put[] {
  const at: V = [at0[0], at0[1], at0[2] - (rests ? 0.78 : 0)], c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 4.4, 5.4), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // HER STERN, on its back: from its torn front (h0) to the flat of it behind; tipped up at the back, leaning
  const sh: Fr = (x, y, z) => { const [s, u, h] = c(x, y, z), a = 0.2, b = 0.13, s1 = s * cos(a) - (h - 1.6) * sin(a) + 0.55, h1 = s * sin(a) + (h - 1.6) * cos(a), u1 = u * cos(b) + h1 * sin(b); return [s1, u1, -u * sin(b) + h1 * cos(b)]; };
  const B = (s: number, h: number): number => 1.5 * (1 - 0.05 * mx(0, -s)) * (h < 0.5 ? (0.38 + 0.62 * mn(1, mx(0, (h + 0.75) / 1.25)) ** 0.5) : 1 - 0.13 * ((h - 0.5) / 1.6) ** 2), STERN = -2.1, top = (s: number): number => 1.75 + (s < -0.6 ? 0.55 : 0);
  const hull = (s: number, u: number, h: number): number => (ab(u) - B(s, h)) * 0.85;
  const PW = [-0.82, 0, 0.82], pane = (u: number, h: number, g = 0): number => { let d = 9; for (const p of PW) d = mn(d, mx(ab(u - p) - 0.27 - g, ab(h - 1.1) - 0.36 - g)); return d; }, side = (s: number, h: number, g = 0): number => mx(ab(s + 1.25) - 0.33 - g, ab(h - 1.15) - 0.34 - g);
  out.push({ f: (x, y, z) => {
    const [s, u, h] = sh(x, y, z), e = hull(s, u, h), n = Math.floor((h + 0.8) / 0.27), end = 0.75 + 0.75 * (h2(n, u < 0 ? 1 : 0, 901) - 0.4);
    const wall = mx(ab(e) - 0.07, h - top(s), -0.74 - h, s - end, STERN - s, -side(s, h)), keel = mx(ab(h + 0.72) - 0.1, e, s - 0.8, STERN - s), deck = mx(ab(h - top(s) + 0.3) - 0.05, e, s - 0.4 - 0.5 * h2(Math.floor(u * 4 + 20), 3, 902), STERN - s), flat = mx(ab(s - STERN) - 0.07, e, h - 2.45 + 0.16 * u * u, -0.74 - h, -pane(u, h));
    return mn(wall, keel, deck, flat) * 0.7;
  }, m: OAK, ...id, paint: (x, y, z, nx, ny, nz) => {
    const [s, u, h] = sh(x, y, z), n = Math.floor((h + 0.8) / 0.27), f = (h + 0.8) / 0.27 - n; void nx; void ny;
    S.v = (h2(n, Math.floor(s / 1.1 + n * 0.4), 903) - 0.5) * 1.1 + (f < 0.13 ? -1.3 : 0.1) + grain(s + u, h, n & 7);
    if (nz > 0.8) S.v = 0.3 + (ab((((u * 4) % 1) + 1) % 1 - 0.5) > 0.42 ? -1.2 : 0);
    if ((h > 0.42 && h < 0.62) || pane(u, h, 0.1) < 0 && s < STERN + 0.1 || side(s, h, 0.09) < 0 && s > STERN + 0.1) { S.m = GILT; S.v = noise(s * 3 + u * 3, h * 5, 904) > 0.55 ? -1.6 : -0.2; }
    if (h < 0.2 && noise(s * 2 + u * 2, h * 2.6, 905) > 0.52) { S.m = WEED; S.v = (noise(s * 9 + u * 9, h * 5, 906) - 0.5) * 2; } else if (h < 0.35 && h2(Math.floor((s + u) * 12), Math.floor(h * 12), 907) > 0.86) { S.m = PALE; S.v = -0.2; }
  } });
  // (rail, quarter frame, window bars, a stump of her mast with a rag of rope, the lantern on her taffrail)
  out.push({ f: (x, y, z) => { const [s, u, h] = sh(x, y, z), e = hull(s, u, h), bars = mx(ab(s - STERN) - 0.05, mn(mx(ab(((u + 0.41 + 8.2) % 0.82) - 0.41) - 0.024, ab(h - 1.1) - 0.36, ab(u) - 1.12), mx(ab(h - 1.1) - 0.022, ab(u) - 1.1))), q = mx(ab(e) - 0.05, mn(mx(ab(s + 1.25) - 0.024, ab(h - 1.15) - 0.34), mx(ab(h - 1.15) - 0.022, ab(s + 1.25) - 0.33))); return mn(mx(ab(e - 0.03) - 0.09, mn(ab(h - top(s)), ab(h - 0.52)) - 0.075, s - 0.6, STERN - 0.05 - s), bars, q, capsule(s, u, h, [-0.75, 0.05, 1.7], [-1.2, 0.2, 3.15], 0.17, 0.14), mx(ab(s - STERN) - 0.1, ab(h - 2.45 + 0.16 * u * u) - 0.1, ab(u) - 1.45)) * 0.75; }, m: TIMBER, ...id, paint: (x, y, z) => { const [s, u, h] = sh(x, y, z); S.v = 0.5 + grain(s + u, h, 2) + (h > 2.75 ? 1.6 : 0); } });
  out.push({ f: (x, y, z) => { const [s, u, h] = sh(x, y, z), e = hull(s, u, h); return mn(mx(ab(s - STERN - 0.06) - 0.03, pane(u, h, 0.03)), mx(ab(e + 0.03) - 0.03, side(s, h, 0.03))) * 0.75; }, m: LAMP, ...id, paint: (x, y, z) => { const [s, u, h] = sh(x, y, z); if (s > STERN + 0.2) { const q = hy(s + 1.2, h - 1.08); S.glow = q < 0.12 ? 8 : q < 0.24 ? 7 : q < 0.36 ? 5 : 4; } else if (ab(u) < 0.4) S.glow = 5 + (h - 1.1) * 2; else { S.m = TIMBER; S.glow = 0.5; } } });
  if (rests) {
    out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s - 0.1) / 2.6, u / 2.1) + 0.16 * noise(x * 1.6, y * 1.6, 971); return (z - 0.4 * mx(0, 1 - r * r) * (0.75 + 0.5 * noise(x * 3, y * 3, 972)) + 0.006) * 0.6; }, m: SAND, ...id, box: [at[0] - 3, at[1] - 3, -0.02, at[0] + 3, at[1] + 3, 0.6], paint: (x, y) => { S.v = 0.3 + (noise(x * 5, y * 5, 973) - 0.5); } });
    return out;
  }
  // THE CRAB: a broad armoured breast out of the open end; six legs, bent high, their points in the sand
  const legs: { J: V[]; R: number[] }[] = [];
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = [0.62, 1.32, 2.02][i], r = [2.75, 2.95, 2.75][i], lift = [0.1, 0, 0.05][i], w = cos(a), v = sin(a) * q; legs.push({ J: [[0.65 - i * 0.35, q * 0.72, 0.78], [0.55 - i * 0.3 + w * r * 0.52, q * 0.75 + v * r * 0.5, 1.5 + lift], [0.5 - i * 0.3 + w * r * 0.86, q * 0.7 + v * r * 0.84, 0.72], [0.5 - i * 0.3 + w * r, q * 0.7 + v * r, 0]], R: [0.26, 0.21, 0.23, 0.15, 0.16, 0.03] }); }
  // (his right claw is the hammer, low before him, half shut; the left one slim, raised)
  const arms: { J: V[]; R: number[] }[] = [{ J: [[1.0, -0.66, 0.95], [1.55, -1.55, 1.35], [2.15, -1.6, 1.15]], R: [0.28, 0.3, 0.3, 0.24] }, { J: [[1.0, 0.64, 0.98], [1.45, 1.5, 1.35], [1.95, 1.62, 1.55]], R: [0.22, 0.2, 0.2, 0.16] }];
  const claw = (p: V, o: V, dir: V, big: number, gape: number): number => {
    const l = hy(...dir), d: V = [dir[0] / l, dir[1] / l, dir[2] / l], q: V = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], sd: V = [-d[1], d[0], 0], sl = hy(sd[0], sd[1]) || 1, w: V = [sd[0] / sl, sd[1] / sl, 0], up: V = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]];
    const a = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / big, b = (q[0] * w[0] + q[1] * w[1] + q[2] * w[2]) / big, h = (q[0] * up[0] + q[1] * up[1] + q[2] * up[2]) / big;
    // (a deep palm; the lower finger grown to it, the upper one hinged, both bent toward each other; blunt teeth between them)
    const palm = hy((a - 0.36) / 1.18, h / 0.98, b / 0.66) * 0.66 - 0.36, tooth = 0.05 * (ab((((a * 5.5) % 1) + 1) % 1 - 0.5) * 2);
    const lower = mx(mn(capsule(a, b, h, [0.55, 0, -0.26], [1.05, 0, -0.3], 0.24, 0.19), capsule(a, b, h, [1.05, 0, -0.3], [1.52, 0, -0.06], 0.19, 0.05)), h + 0.1 - tooth);
    const g = gape, upper = mx(mn(capsule(a, b, h, [0.5, 0, 0.2], [1.0, 0, 0.32 + g * 0.55], 0.23, 0.19), capsule(a, b, h, [1.0, 0, 0.32 + g * 0.55], [1.46, 0, 0.12 + g * 0.6], 0.19, 0.045)), -(h - 0.06 + tooth - g * 0.55 * (a - 0.6)));
    return mn(palm, lower, upper) * big * 0.75;
  };
  const body = (p: V): number => { const [s, u, h] = p; let d = hy((s - 0.75) / 1.05, u / 1.12, (h - 0.95) / 0.62) * 0.62 - 0.6; d = smin(d, hy((s - 1.35) / 0.6, u / 0.72, (h - 0.98) / 0.45) * 0.45 - 0.42, 0.12); return d; };
  out.push({ f: (x, y, z) => { const p = c(x, y, z); let d = body(p); for (const l of legs) d = mn(d, limb(p, l.J, l.R)[0]); for (const l of arms) d = mn(d, limb(p, l.J, l.R)[0]); return mn(d * 0.9, claw(p, [2.1, -1.58, 1.16], [0.86, 0.42, 0.12], 1.18, 0.4), claw(p, [1.93, 1.62, 1.56], [0.8, -0.2, 0.62], 0.78, 0.42)); }, m: CHITIN, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), [s, u, h] = p, g = noise(s * 3.2, u * 3.2 + h * 2, 911), k = noise(s * 8, u * 8 + h * 7, 912);
    S.v = (g > 0.64 ? 0.7 : g < 0.34 ? -0.7 : 0) + (k > 0.8 ? 1.1 : 0);
    // (each joint a dark seam, the points of the legs black, the claws' fingers pale at their ends, his under side pale)
    for (const l of [...legs, ...arms]) for (let i = 1; i < l.J.length - 1; i++) { const j = l.J[i], e = hy(s - j[0], u - j[1], h - j[2]); if (e < 0.31 && e > 0.24) S.v = -2; else if (e <= 0.24) S.v = 1; }
    if (nz < -0.35) { S.m = PALE; S.v = -1; }
    if (h < 0.28 && hy(s, u) > 1.6) { S.m = TIMBER; S.v = -0.4; }
    if (hy(s - 2.1, u + 1.58, h - 1.16) > 1.42 && s > 2.3 && u < 0 || hy(s - 1.93, u - 1.62, h - 1.56) > 0.96 && s > 2.2 && u > 0.6) { S.m = PALE; S.v = 0.6; }
    if (s > 1.45 && ab(u) < 0.42 && h < 0.98 && h > 0.55) { const m = ab((((u * 7) % 1) + 1) % 1 - 0.5); S.m = m < 0.2 ? MOUTH : CHITIN; S.v = m < 0.2 ? -1.2 : 0.8; }
    if (k < 0.16 && nz > 0.4 && s < 1.4) { S.m = PALE; S.v = -0.8; }
  } });
  // (eyes on stalks, feelers that sweep out and back)
  const eye = (p: V, q: number): number => hy(p[0] - 1.95, p[1] - q * 0.42, p[2] - 1.78) - 0.135;
  out.push({ f: (x, y, z) => { const p = c(x, y, z); let d = 9; for (const q of [-1, 1]) { d = mn(d, capsule(...p, [1.55, q * 0.24, 1.2], [1.95, q * 0.42, 1.7], 0.085, 0.075)); const f: V[] = [[1.75, q * 0.14, 1.12], [2.45, q * 0.55, 1.75], [2.95, q * 1.35, 1.7], [3.0, q * 2.15, 1.25]]; for (let i = 0; i < 3; i++) d = mn(d, capsule(...p, f[i], f[i + 1], 0.045 - i * 0.01, 0.036 - i * 0.008)); } return d * 0.9; }, m: CHITIN, ...id, paint: () => { S.v = 1; } });
  out.push({ f: (x, y, z) => { const p = c(x, y, z); return mn(eye(p, -1), eye(p, 1)) * 0.9; }, m: EYE, ...id, paint: (x, y, z) => { const p = c(x, y, z); S.glow = p[2] > 1.84 ? 7 : p[2] > 1.74 ? 4 : 2; } });
  return out;
}

// --- THE FIGUREHEAD ---
export function figurehead(at: V, yaw: number): Put[] {
  const c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 2.3, 2.7), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (head low, before the shoulders: it is about to go)
  const q: Fr = (x, y, z) => { const [s, u, h] = c(x, y, z), a = 0.12, X = s - 0.74, Z = h - 1.42; return [X * cos(a) + Z * sin(a), u, -X * sin(a) + Z * cos(a)]; };
  const horn = (p: V, sd: number): [number, number] => { let d = 9, k = 0; for (let i = 0; i < 22; i++) { const a = 1.5 + i * 0.27, r = 0.39 - i * 0.007, e = hy(p[0] + 0.02 - cos(a) * r, p[1] - sd * (0.2 + i * 0.012), p[2] - 0.08 - sin(a) * r) - (0.145 - i * 0.0052); if (e < d) (d = e), (k = i); } return [d, k]; };
  const fore = [{ J: [[0.32, -0.3, 0.95], [0.56, -0.34, 0.5], [0.46, -0.34, 0.07]] as V[], R: [0.21, 0.115, 0.095, 0.115] }, { J: [[0.3, 0.3, 0.95], [0.88, 0.34, 0.86], [0.92, 0.34, 0.4]] as V[], R: [0.21, 0.115, 0.095, 0.115] }];
  out.push({ f: (x, y, z) => {
    const p = c(x, y, z), [s, u, h] = p, [a, b, k] = q(x, y, z);
    let d = capsule(s, u * 0.95, h, [-0.15, 0, 0.88], [0.42, 0, 1.2], 0.44, 0.36); // breast
    d = smin(d, capsule(s, u, h, [0.35, 0, 1.2], [0.72, 0, 1.38], 0.31, 0.26), 0.08);
    d = mn(d, capsule(a, b, k, [0, 0, 0.12], [0.34, 0, 0.1], 0.25, 0.21), mx(capsule(a, b, k, [0.3, 0, 0.1], [0.66, 0, -0.16], 0.2, 0.135), ab(b) - 0.16), mx(capsule(a, b, k, [0.26, 0, -0.08], [0.58, 0, -0.27], 0.12, 0.085), ab(b) - 0.12));
    for (const l of fore) d = mn(d, limb(p, l.J, l.R)[0]);
    return d * 0.88;
  }, m: OAK, ...id, paint: (x, y, z) => {
    const p = c(x, y, z), [s, u, h] = p, [a, b, k] = q(x, y, z);
    S.v = 0.3 + grain(s * 1.3 + h * 0.4, h * 1.2 + u * 0.6, 3) * 0.8;
    // (fleece cut in rows of locks on neck and breast, gilt still in the hollows of it; the carver's face; hooves)
    if (a < 0.12 && h > 0.55 && s > -0.5 && hy(u) < 0.6 && !(h < 0.8 && s > 0.5)) { const row = Math.floor((h - s * 0.5) * 6.2), w = ((((ab(u) * 5 + s * 3 + (row & 1) * 0.5) % 1) + 1) % 1), f = (h - s * 0.5) * 6.2 - row; if (f < 0.24 || w < 0.18) S.v = -1.6; else if (noise(s * 2.6 + 4, h * 2.6 + u, 921) > 0.5) { S.m = GILT; S.v = -0.3; } else S.v = 0.8; }
    if (hy(a - 0.74, k + 0.14) < 0.045 && ab(b) > 0.04) S.v = -3; else if (a > 0.4 && ab(k + 0.235 - (0.7 - a) * 0.62) < 0.022) S.v = -2.6;
    if (hy(a - 0.4, k - 0.2) < 0.1 && k > 0.2) S.v = 1.9;
    if (h < 0.14) { S.m = TIMBER; S.v = 0.2; }
    // (it has split: one long crack from breast to flank)
    if (ab(h - 0.86 - 0.18 * sin(s * 4)) < 0.022 && s < 0.35 && ab(u) > 0.25) S.v = -3;
  } });
  for (const sd of [-1, 1]) out.push({ f: (x, y, z) => { const p = q(x, y, z), d = horn(p, sd)[0]; return (sd > 0 ? d : d) * 0.85; }, m: PALE, ...id, paint: (x, y, z) => { const p = q(x, y, z), i = horn(p, sd)[1], a = Math.atan2(p[2] - 0.08, p[0] + 0.02), k = (((a * 3.6) % 1) + 1) % 1; S.v = 0.2 - i * 0.05 + (k < 0.18 ? -1.5 : 0); } });
  out.push({ f: (x, y, z) => { const p = q(x, y, z); return mn(hy(p[0] - 0.42, ab(p[1]) - 0.185, p[2] - 0.1) - 0.062) * 0.9; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // WHAT IT TORE OFF WITH IT: a scroll of carved wood behind the breast, and the stump of the stem it sat on, dragged: planks still nailed to it, a bolt, a rope's end
  out.push({ f: (x, y, z) => {
    const [s, u, h] = c(x, y, z);
    let d = mx(capsule(s, u, h, [-0.1, 0, 0.72], [-1.75, 0.08, 0.2], 0.3, 0.2), ab(u - 0.03) - 0.19, -(s + 1.35 + 0.42 * h2(Math.floor(u * 14 + 30), Math.floor(h * 14), 931)));
    const r = hy(s + 0.42, h - 1.1); d = mn(d, mx(ab(r - 0.24) - 0.09, ab(u) - 0.17), mx(r - 0.1, ab(u) - 0.2)); // (the scroll)
    for (const [b0, l, hh, tip] of [[-0.24, 1.25, 0.5, 0.2], [0.26, 0.95, 0.62, -0.1], [0.27, 1.4, 0.36, 0.12]]) d = mn(d, mx(ab(u - b0 - tip * (s + 0.5) * 0.3) - 0.045, ab(h - hh - (s + 0.5) * 0.24) - 0.1, ab(s + 0.62 + l * 0.35) - l * 0.5 - 0.12 * h2(Math.floor(h * 20), 1, 932)));
    return mx(d, -h) * 0.8;
  }, m: TIMBER, ...id, paint: (x, y, z) => { const [s, u, h] = c(x, y, z); S.v = 0.4 + grain(s, h * 1.3 + u, 2) + (s < -1.35 ? 1.9 : 0); if (s < -1.35) S.m = OAK; if (hy(s + 0.9, h - 0.46) < 0.06) { S.m = CHITIN; S.v = 0.8; } if (h < 0.24 && noise(s * 4, u * 5, 933) > 0.45) S.m = WEED; if (hy(s + 0.42, h - 1.1) < 0.36 && s > -0.8) { S.m = GILT; S.v = noise(s * 5, h * 5, 934) > 0.55 ? -1.8 : -0.2; } } });
  return out;
}

// --- THE SAND EEL ---
export function eel(at: V, yaw: number): Put[] {
  const c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 1.7, 1.6), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (up out of the sand in one bend, over, the head thrown forward, jaws wide; behind it a second loop and the tail's end)
  const N = 26, neck: V[] = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = 3.3 - t * 2.75; return [-0.32 + 0.44 * cos(a) + 0.16 * t, 0.1 * sin(t * 5), -0.05 + 0.82 * sin(mx(0, a - 0.12)) * (0.5 + 0.62 * t) + 0.32 * t]; });
  const loop: V[] = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - i / 14); return [-1.12 + 0.36 * cos(a), 0.14, -0.06 + 0.36 * sin(a)]; });
  const run = (p: V, L: V[], r: (t: number) => number): [number, number] => { let d = 9, at1 = 0; for (let i = 0; i + 1 < L.length; i++) { const t = i / (L.length - 1), e = capsule(...p, L[i], L[i + 1], r(t), r(t + 1 / (L.length - 1))); if (e < d) (d = e), (at1 = t); } return [d, at1]; };
  const H0 = neck[N], hd: Fr = (x, y, z) => { const [s, u, h] = c(x, y, z), a = -0.1, X = s - H0[0], Z = h - H0[2]; return [X * cos(a) + Z * sin(a), u - H0[1], -X * sin(a) + Z * cos(a)]; };
  const upper = (p: V): number => mx(capsule(...p, [-0.05, 0, 0.05], [0.56, 0, 0.24], 0.19, 0.075), ab(p[1]) - 0.17 + 0.1 * mx(0, p[0]), -(p[2] - 0.02 - 0.3 * mx(0, p[0]))), lower = (p: V): number => mx(capsule(...p, [-0.05, 0, -0.06], [0.44, 0, -0.32], 0.16, 0.06), ab(p[1]) - 0.15 + 0.1 * mx(0, p[0]), p[2] + 0.03 + 0.42 * mx(0, p[0]));
  out.push({ f: (x, y, z) => {
    const p = c(x, y, z), k = hd(x, y, z), n = run(p, neck, (t) => 0.2 + 0.03 * sin(t * 3)), l = run(p, loop, (t) => 0.17 - 0.03 * t);
    // (a fin all down its back)
    const fin = mx(ab(p[1] - 0.04) - 0.025, n[0] - 0.13 - 0.03 * sin(n[1] * 60), n[1] > 0.86 ? 1 : -1), fin2 = mx(ab(p[1] - 0.14) - 0.025, l[0] - 0.12 - 0.03 * sin(l[1] * 34));
    return mn(n[0], l[0], fin, fin2, upper(k), lower(k)) * 0.85;
  }, m: SLIME, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), k = hd(x, y, z), n = run(p, neck, () => 0.2), inner = neck.reduce((b, q, i) => (hy(p[0] - q[0], p[2] - q[2]) < hy(p[0] - neck[b][0], p[2] - neck[b][2]) ? i : b), 0), mid = neck[inner];
    const front = n[1] > 0 && n[1] < 0.95 && (p[0] - mid[0]) * 0.9 - (p[2] - mid[2]) * 0.5 > 0.05;
    S.v = noise(p[0] * 8 + p[2] * 5, p[1] * 8 + p[2] * 8, 941) > 0.63 ? -1 : 0.4;
    if ((front && p[0] > -0.95) || nz < -0.45) { S.m = BELLY; S.v = ab(((((p[2] * 9 + p[0] * 3) % 1) + 1) % 1) - 0.5) < 0.12 ? -0.9 : 0; }
    if (upper(k) < 0.03 && k[2] < 0.06 + 0.3 * mx(0, k[0]) && k[0] > 0.02) { S.m = MOUTH; S.v = -0.6; }
    if (lower(k) < 0.03 && k[2] > -0.08 - 0.42 * mx(0, k[0]) && k[0] > 0.02) { S.m = MOUTH; S.v = 0.5; }
  } });
  out.push({ f: (x, y, z) => { const k = hd(x, y, z); let d = 9; for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const t = 0.13 + i * 0.095, w = 0.13 - 0.09 * t; d = mn(d, capsule(...k, [t, sd * w, 0.05 + 0.3 * t], [t + 0.03, sd * w, -0.09 + 0.3 * t - (i === 3 ? 0.06 : 0)], 0.024, 0.006), capsule(...k, [t * 0.85, sd * w * 0.9, -0.06 - 0.42 * t * 0.85], [t * 0.85 + 0.03, sd * w * 0.9, 0.06 - 0.42 * t * 0.85 + (i === 3 ? 0.05 : 0)], 0.022, 0.006)); } return d; }, m: PALE, ...id, paint: () => { S.v = 1.8; } });
  out.push({ f: (x, y, z) => { const k = hd(x, y, z); return hy(k[0] - 0.12, ab(k[1]) - 0.135, k[2] - 0.16) - 0.062; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (the sand it has thrown up, and the ridge it came by)
  out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s + 0.68) / 0.4, u / 0.36), r2 = hy((s + 0.68) / 0.25, u / 0.2), w = hy((s + 1.5) / 0.45, (u - 0.14) / 0.24), a = Math.atan2(u, s + 0.68); return (z - 0.17 * mx(0, 1 - (r - 0.9) ** 2 * 2.6) * (0.7 + 0.5 * noise(a * 3 + 5, 2, 951)) * (r2 < 1 ? 0.7 : 1) - 0.13 * mx(0, 1 - w * w) + 0.006) * 0.6; }, m: SAND, ...id, box: [at[0] - 2.2, at[1] - 2.2, -0.02, at[0] + 2.2, at[1] + 2.2, 0.3], paint: (x, y) => { S.v = 0.4 + (noise(x * 7, y * 7, 952) - 0.5); } });
  return out;
}

// --- THE WRECK GULL ---
export function gull(at: V, yaw: number, up: number): Put[] {
  const o: V = [at[0], at[1], at[2] + up], c: Fr = frame(o[0], o[1], o[2], yaw, 0.12, -0.22), id = { box: [o[0] - 1.9, o[1] - 1.9, o[2] - 1.1, o[0] + 1.9, o[1] + 1.9, o[2] + 1.3], stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (wings high at the wrist, drooping to their tips: just before it drops)
  const wing = (p: V): [number, number, number] => { const [s, u0, h] = p, u = ab(u0), t = mn(1, u / 1.5), arch = t < 0.45 ? 0.52 * sin((t / 0.45) * 1.5708) : 0.52 - 0.34 * ((t - 0.45) / 0.55) ** 1.5, lead = 0.2 + (t < 0.45 ? 0.34 * t : 0.153 - 0.72 * (t - 0.45)), chord = 0.5 * (1 - 0.35 * t), n = Math.floor(u / 0.125), tear = 0.13 * h2(n, u0 < 0 ? 1 : 0, 961) + (n % 5 === 3 ? 0.14 : 0), trail = lead - chord - (t > 0.5 ? 0.18 * (1 - (t - 0.75) ** 2 * 6) : 0) + tear * 0.6; return [mx(ab(h - arch - 0.1 * (s - lead) * -0.6) - 0.032 - 0.03 * mx(0, 1 - ab(s - lead + 0.06) / 0.09), s - lead, trail - s + 0.25 * ab((((u / 0.125) % 1) + 1) % 1 - 0.5) * 0.3, u - 1.5, 0.05 - u), t, lead - s]; };
  const body = (p: V): number => { const [s, u, h] = p; let d = hy((s + 0.02) / 0.5, u / 0.2, h / 0.21) * 0.2 - 0.195; d = smin(d, capsule(s, u, h, [0.3, 0, 0.08], [0.52, 0, 0.16], 0.13, 0.12), 0.06); return mn(d, mx(capsule(s, u, h, [-0.38, 0, 0], [-0.8, 0, -0.03], 0.1, 0.09), ab(h) - 0.035 + 0 * u, -0.78 - s + 0.12 * h2(Math.floor(u * 16 + 20), 2, 962)), mx(ab(h + 0.01) - 0.03, ab(u) - 0.1 - 0.25 * mx(0, -s - 0.35), s + 0.35, -0.76 - s)); };
  out.push({ f: (x, y, z) => { const p = c(x, y, z); return mn(body(p), wing(p)[0] * 0.7) * 0.8; }, m: PLUME, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), [s, u] = p, w = wing(p), f = (((ab(u) / 0.125) % 1) + 1) % 1;
    if (w[0] < body(p)) { S.v = nz > 0 ? (w[1] > 0.72 ? -3.4 : w[2] < 0.14 ? 0.2 : -1.2) : -0.6; if (w[2] > 0.16 && f < 0.17) S.v -= 1.3; } else { S.v = 0.9; if (s > 0.18 && s < 0.34 && noise(u * 9, p[2] * 9 + s * 9, 963) > 0.5) S.v = -1; if (s < -0.62) S.v = -2.4; }
  } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mn(mx(capsule(s, u, h, [0.6, 0, 0.17], [0.88, 0, 0.13], 0.062, 0.045), ab(u) - 0.05), capsule(s, u, h, [0.88, 0, 0.13], [0.92, 0, 0.03], 0.045, 0.012), capsule(s, u, h, [0.6, 0, 0.09], [0.82, 0, 0.0], 0.035, 0.02), ...[-1, 1].map((q) => mn(capsule(s, u, h, [-0.12, q * 0.08, -0.15], [0.02, q * 0.1, -0.42], 0.028, 0.024), capsule(s, u, h, [0.02, q * 0.1, -0.42], [0.15, q * 0.14, -0.45], 0.026, 0.012), capsule(s, u, h, [0.02, q * 0.1, -0.42], [0.13, q * 0.05, -0.47], 0.026, 0.012)))); }, m: GILT, ...id, paint: () => { S.v = 0; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return hy(s - 0.57, ab(u) - 0.1, h - 0.2) - 0.042; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (A NOOSE OF OLD NET about its neck, a cork and an end of rope blown back from it)
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); let d = hy(hy(u, (h - 0.1) * 0.95) - 0.155, s - 0.33 + 0.25 * h) - 0.032; const L: V[] = [[0.28, 0.05, -0.08], [0.1, 0.14, -0.42], [-0.18, 0.18, -0.66], [-0.5, 0.2, -0.7]]; for (let i = 0; i < 3; i++) d = mn(d, capsule(s, u, h, L[i], L[i + 1], 0.026, 0.024)); return d; }, m: ROPE, ...id, paint: () => { S.v = 0.6; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s + 0.55) - 0.1, hy(u - 0.2, h + 0.7) - 0.09); }, m: CHITIN, ...id, paint: () => { S.v = 0.9; } });
  return out;
}
