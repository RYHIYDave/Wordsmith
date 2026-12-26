// FOUR NEW MOBS OF THE WRECKS' SHORE, sculpted (pictures first: nothing of the game shows them): in the solid engine the shore itself is made with (art/solid/world.ts), its light
// from the upper left, colours of their own out of the shore's. A place in each is told in its own frame: s forward, u to its left, h up; a tile is 1, the hero 1.48 high.
//   THE SAND EEL (small): swims under the wet sand, a ridge that comes; bursts out and snaps.        THE WRECK GULL (small): ragged, dives from the mast tops, a noose of old net on it.
//   THE FIGUREHEAD (medium): a carved oak lion torn off its bow, gold leaf flaking off its mane; it drags itself on two forelegs, the broken bowsprit its tail.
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
  /* sand   */ T('#2c2546', '#372f52', '#42395d', '#473e60', '#504668', '#5b5171', '#6b607c', '#8f848f', '#d2c5ab'),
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
export function hulkback(at0: V, yaw: number, rests = false, slams = false): Put[] {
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
  const HAM: V = slams ? [1.75, -1.72, 2.75] : [2.0, -1.62, 1.42], HDIR: V = slams ? [0.8, 0.3, 0.52] : [0.72, 0.34, -0.66];
  const arms: { J: V[]; R: number[] }[] = [{ J: [[1.0, -0.66, 0.95], slams ? [1.25, -1.75, 1.7] : [1.5, -1.6, 1.62], HAM], R: [0.28, 0.3, 0.3, 0.24] }, { J: [[1.0, 0.64, 0.98], [1.45, 1.5, 1.35], [1.95, 1.62, 1.55]], R: [0.22, 0.2, 0.2, 0.16] }];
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
  out.push({ f: (x, y, z) => { const p = c(x, y, z); let d = body(p); for (const l of legs) d = mn(d, limb(p, l.J, l.R)[0]); for (const l of arms) d = mn(d, limb(p, l.J, l.R)[0]); return mn(d * 0.9, claw(p, HAM, HDIR, 1.18, slams ? 0.75 : 0.25), claw(p, [1.93, 1.62, 1.56], [0.8, -0.2, 0.62], 0.78, 0.42)); }, m: CHITIN, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), [s, u, h] = p, g = noise(s * 3.2, u * 3.2 + h * 2, 911), k = noise(s * 8, u * 8 + h * 7, 912);
    S.v = (g > 0.64 ? 0.7 : g < 0.34 ? -0.7 : 0) + (k > 0.8 ? 1.1 : 0);
    // (each joint a dark seam, the points of the legs black, the claws' fingers pale at their ends, his under side pale)
    for (const l of [...legs, ...arms]) for (let i = 1; i < l.J.length - 1; i++) { const j = l.J[i], e = hy(s - j[0], u - j[1], h - j[2]); if (e < 0.31 && e > 0.24) S.v = -2; else if (e <= 0.24) S.v = 1; }
    if (nz < -0.35) { S.m = PALE; S.v = -1; }
    if (h < 0.28 && hy(s, u) > 1.6) { S.m = TIMBER; S.v = -0.4; }
    if (hy(s - HAM[0], u - HAM[1], h - HAM[2]) > 1.42 && s > 2.0 && u < 0 || hy(s - 1.93, u - 1.62, h - 1.56) > 0.96 && s > 2.2 && u > 0.6) { S.m = PALE; S.v = 0.6; }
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
/** A CARVED LION torn off a ship's bow: old oak, gold leaf flaking off mane and brow, jaws wide open, two forelegs on whose claws it drags itself; behind it no hind legs, but the broken
 *  beam it was bolted to, with its iron and a length of chain. `act` 0 it drags itself; 1 it lunges; 2 it sweeps with the beam. */
export function figurehead(at: V, yaw: number, act = 0): Put[] {
  const c0: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 3.3, 2.9), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (as it lunges all its fore part comes up about the beam's end)
  const P = act === 1 ? 0.36 : act === 2 ? 0.1 : 0.04, c: Fr = (x, y, z) => { const [s, u, h] = c0(x, y, z), X = s + 1.5, Z = h - 0.2; return [X * cos(P) + Z * sin(P) - 1.5, u, -X * sin(P) + Z * cos(P) + 0.2]; };
  const HX = act === 1 ? 1.0 : 0.82, HZ = 1.24, gape = act === 1 ? 1.25 : 0.85, tip = act === 1 ? -0.12 : 0.02;
  const q: Fr = (x, y, z) => { const [s, u, h] = c(x, y, z), X = s - HX, Z = h - HZ; return [X * cos(tip) + Z * sin(tip), u, -X * sin(tip) + Z * cos(tip)]; };
  // --- the legs: thrown forward, paws broad as plates
  const legs = [-1, 1].map((k) => ({ k, J: (act === 1 ? [[0.3, k * 0.4, 0.78], [0.72, k * 0.72, 0.5], [1.42, k * 0.62, 0.66]] : [[0.22, k * 0.4, 0.8], [0.28 + (k > 0 ? 0.2 : 0), k * 0.72, 0.5], [k > 0 ? 1.2 : 0.86, k * 0.66, 0.14]]) as V[] }));
  const paw = (p: V, J: V[]): number => { const w = J[2]; let d = 9; for (let i = -1; i <= 1; i++) d = mn(d, capsule(...p, [w[0], w[1] + i * 0.09, w[2]], [w[0] + 0.2, w[1] + i * 0.13, w[2] - 0.03], 0.11, 0.1)); return d; };
  // --- the mane: two rows of carved locks about the head, each curled at its end
  const LOCKS = 13, mane = (p: V): [number, number, number] => { let d = 9, row = 0, n = 0; for (const [k, r0, r1, s0, s1, w] of [[0, 0.24, 0.62, 0.06, -0.12, 0.13], [1, 0.3, 0.7, -0.16, -0.46, 0.15]]) for (let i = 0; i < LOCKS; i++) { const a = ((i + k * 0.5) / LOCKS) * 6.2832, l = 0.88 + 0.24 * h2(i, k, 921), cx = cos(a), sx = sin(a), mid: V = [(s0 + s1) / 2 + 0.02, sx * (r0 + r1) * 0.54 * l, cx * (r0 + r1) * 0.54 * l], end: V = [s1, sx * r1 * l, cx * r1 * l + (cx < -0.3 ? -0.08 : 0)], e = mn(capsule(...p, [s0, sx * r0, cx * r0], mid, w, w * 0.9), capsule(...p, mid, end, w * 0.9, 0.035)); if (e < d) (d = e), (row = k), (n = i); } return [d, row, n]; };
  const upper = (p: V): number => { const [a, b, k] = p; return smin(hy((a - 0.02) / 0.36, b / 0.3, (k - 0.06) / 0.3) * 0.3 - 0.29, mx(capsule(a, b * 0.8, k, [0.16, 0, 0.02], [0.52, 0, 0.0], 0.185, 0.155), -(k + 0.08)), 0.07); };
  const lower = (p: V): number => { const [a, b, k] = p, X = a - 0.06, Z = k + 0.16, g = gape * 0.62, A1 = X * cos(g) - Z * sin(g), K = X * sin(g) + Z * cos(g); return mx(capsule(A1, b * 0.85, K, [0, 0, 0], [0.42, 0, 0.02], 0.15, 0.115), K - 0.05); };
  const brow = (p: V): number => mn(capsule(p[0], ab(p[1]), p[2], [0.27, 0.06, 0.24], [0.2, 0.24, 0.27], 0.075, 0.055), capsule(p[0], p[1], p[2], [0.3, 0, 0.2], [0.55, 0, 0.13], 0.075, 0.09), hy(p[0] - 0.62, p[1] * 0.75, p[2] - 0.1) - 0.09, hy(p[0] + 0.02, ab(p[1]) - 0.25, p[2] - 0.35) - 0.1);
  out.push({ f: (x, y, z) => {
    const p = c(x, y, z), [s, u, h] = p, k = q(x, y, z);
    let d = capsule(s, u, h, [-0.35, 0, 0.62], [0.4, 0, 0.98], 0.36, 0.42);
    d = smin(d, capsule(s, u, h, [0.4, 0, 1.0], [HX - 0.05, 0, HZ], 0.38, 0.28), 0.08);
    for (const l of legs) d = mn(d, smin(limb(p, l.J, [0.24, 0.15, 0.15, 0.115])[0], hy(p[0] - 0.24, p[1] - l.k * 0.38, p[2] - 0.8) - 0.26, 0.06), paw(p, l.J));
    return mn(d, upper(k), lower(k), brow(k)) * 0.85;
  }, m: OAK, ...id, paint: (x, y, z) => {
    const p = c(x, y, z), [s, u, h] = p, k = q(x, y, z), up1 = upper(k), lo = lower(k);
    S.v = 0.35 + grain(s * 1.1 + h * 0.5, h * 1.1 + u * 0.7, 3) * 0.8;
    if (brow(k) < 0.02) { S.m = noise(k[0] * 7, k[1] * 7 + k[2] * 6, 922) > 0.36 ? GILT : OAK; S.v = 0.5; if (k[0] > 0.6 && k[2] > 0.08) { S.m = TIMBER; S.v = 0.2; } }
    else if (up1 < 0.02) { if (k[2] < -0.06 && k[0] > 0.04) { S.m = MOUTH; S.v = -0.8; } else if (k[0] > 0.2 && ab(k[2] - 0.0) < 0.05 && ab((((k[0] * 11) % 1) + 1) % 1 - 0.5) < 0.16) S.v = -1.7; else if (k[0] > 0.3) S.v = 0.9; }
    else if (lo < 0.02) { const X = k[0] - 0.06, Z = k[2] + 0.16, g = gape * 0.62; if (X * sin(g) + Z * cos(g) > 0.025) { S.m = MOUTH; S.v = ab(k[1]) < 0.06 ? 2.2 : 0; } }
    // (the carver's cuts: the muscle of breast and shoulder; the cracks)
    else if (s < 0.75 && h > 0.35) { const w = s * 2.4 + h * 3 + 0.8 * sin(u * 5); if (((w % 1) + 1) % 1 < 0.13 && ab(u) > 0.12) S.v = -1.5; }
    if (ab(h - 0.74 - 0.14 * sin(s * 5)) < 0.018 && s < 0.45 && ab(u) > 0.2) S.v = -3;
    for (const l of legs) if (paw(p, l.J) < 0.02) { const t = (((p[1] - l.J[2][1]) / 0.11 + 10.5) % 1 + 1) % 1; S.v = t < 0.16 ? -2 : 0.8; }
  } });
  out.push({ f: (x, y, z) => mane(q(x, y, z))[0] * 0.8, m: GILT, ...id, paint: (x, y, z) => {
    const k = q(x, y, z), [, row, n] = mane(k), a = Math.atan2(k[1], k[2]), rr = hy(k[1], k[2]), f = ((((a / 6.2832) * LOCKS * 4 + rr * 2.2) % 1) + 1) % 1, gone = noise(k[1] * 4.5 + n, k[2] * 4.5 + k[0] * 3, 923) + (row ? 0.1 : 0);
    if (gone > 0.56) { S.m = OAK; S.v = -0.2; } else S.v = -0.5 + (gone < 0.3 ? 0.9 : 0);
    if (f < 0.24) S.v -= 1.5;
  } });
  out.push({ f: (x, y, z) => { const k = q(x, y, z); return (hy(k[0] - 0.27, ab(k[1]) - 0.15, k[2] - 0.155) - 0.068) * 0.9; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (fangs, claws: bone set into the oak)
  out.push({ f: (x, y, z) => {
    const p = c(x, y, z), k = q(x, y, z), g = gape * 0.62, X = k[0] - 0.06, Z = k[2] + 0.16, A1 = X * cos(g) - Z * sin(g), K = X * sin(g) + Z * cos(g); let d = 9;
    d = mn(d, capsule(k[0], ab(k[1]), k[2], [0.53, 0.11, -0.05], [0.55, 0.1, -0.27], 0.045, 0.01), capsule(k[0], ab(k[1]), k[2], [0.36, 0.15, -0.06], [0.37, 0.145, -0.16], 0.03, 0.008), capsule(A1, ab(k[1]), K, [0.42, 0.1, 0.03], [0.44, 0.09, 0.2], 0.04, 0.01), capsule(A1, ab(k[1]), K, [0.27, 0.12, 0.03], [0.28, 0.12, 0.12], 0.028, 0.008));
    for (const l of legs) for (let i = -1; i <= 1; i++) { const w = l.J[2]; d = mn(d, capsule(...p, [w[0] + 0.24, w[1] + i * 0.14, w[2] + 0.03], [w[0] + 0.42, w[1] + i * 0.16, w[2] - 0.13], 0.045, 0.01)); }
    return d * 0.9;
  }, m: PALE, ...id, paint: () => { S.v = 1.5; } });
  // --- THE BEAM it was bolted to, for a tail: hooped, broken off at its end; bolts; planks still nailed on; the chain
  const sw = act === 2 ? -1.15 : act === 1 ? 0.1 : -0.12, beam: Fr = (x, y, z) => { const [s, u, h] = c0(x, y, z), X = -(s + 0.15), Z = h - (act === 1 ? 0.62 : 0.6), dn = act === 2 ? 0.02 : 0.2, a = X * cos(sw) + u * sin(sw), b = -X * sin(sw) + u * cos(sw); return [a * cos(dn) - Z * sin(dn), b, a * sin(dn) + Z * cos(dn)]; };
  const LONG = 2.75;
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z), r = 0.215 - 0.02 * a; let d = mx(ab(b) - r, ab(k) - r, (ab(b) + ab(k)) * 0.7071 - r * 1.12, -a - 0.2, a - LONG + 0.5 * h2(Math.floor(b * 15 + 30), Math.floor(k * 15 + 30), 931)); for (const [b0, l0, l1, k0] of [[-0.25, 0.1, 0.95, 0.06], [0.25, 0.25, 1.3, -0.04]]) d = mn(d, mx(ab(b - b0) - 0.04, ab(k - k0) - 0.12, l0 - a, a - l1 + 0.2 * h2(Math.floor(k * 22 + 30), 1, 932))); return mx(d, -c0(x, y, z)[2] - 0.02) * 0.8; }, m: TIMBER, ...id, paint: (x, y, z) => { const [a, b, k] = beam(x, y, z); S.v = 0.5 + grain(a, b * 1.2 + k, 2); if (a > LONG - 0.62 - 0.3 * h2(Math.floor(b * 15 + 30), 4, 933)) { S.m = OAK; S.v = 1.7; } if (ab(ab(a - 1.05) - 0.42) < 0.075) { S.m = CHITIN; S.v = ab(ab(a - 1.05) - 0.42) < 0.045 ? 0.6 : -1; } if (z - at[2] < 0.2 && noise(a * 4, b * 5, 934) > 0.55) S.m = WEED; } });
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z); let d = 9; for (const t of [0.35, 1.05]) d = mn(d, mx(hy(a - t, b) - 0.06, ab(k) - 0.27), mx(hy(a - t - 0.2, k) - 0.055, ab(b) - 0.28)); return d * 0.9; }, m: CHITIN, ...id, paint: () => { S.v = 1.2; } });
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z); let d = 9; const zz = c0(x, y, z)[2]; for (let i = 0; i < 8; i++) { const t = LONG - 0.9 + i * 0.17, bb = 0.2 + 0.1 * i + 0.07 * sin(i * 1.4), hz = mx(0.05, 0.3 - i * 0.12), e = hy(hy((a - t) * 0.72, i & 1 ? (zz - hz) * 1.2 : b - bb) - 0.075, i & 1 ? b - bb : zz - hz) - 0.032; d = mn(d, e); } void k; return d * 0.8; }, m: TIMBER, ...id, paint: () => { S.v = 1.4; } });
  // (the sand its claws and the beam's end have torn up)
  if (act !== 1) out.push({ f: (x, y, z) => { const [s, u] = c0(x, y, 0); let h = 0; for (const l of legs) { const X = s - l.J[2][0] - 0.3, Y = u - l.J[2][1], a = Math.atan2(Y, X), r = hy(X / 0.36, Y / 0.36) * (1 + 0.22 * sin(a * 3 + l.k) + 0.14 * sin(a * 7)); h = mx(h, 0.11 * (1 - r * r)); } return (z - h * (0.7 + 0.6 * noise(x * 6, y * 6, 935)) + 0.006) * 0.6; }, m: SAND, ...id, paint: () => { S.v = 0; } });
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
export function gull(at: V, yaw: number, up: number, stoops = false): Put[] {
  const o: V = [at[0], at[1], at[2] + up], c: Fr = frame(o[0], o[1], o[2], yaw, 0.12, stoops ? -0.72 : -0.22), id = { box: [o[0] - 1.9, o[1] - 1.9, o[2] - 1.1, o[0] + 1.9, o[1] + 1.9, o[2] + 1.3], stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (wings high at the wrist, drooping to their tips: just before it drops)
  const wing = (p: V): [number, number, number] => { const [s, u0, h] = p, u = ab(u0), t = mn(1, u / 1.5), arch = t < 0.45 ? 0.52 * sin((t / 0.45) * 1.5708) : 0.52 - 0.34 * ((t - 0.45) / 0.55) ** 1.5, lead = 0.2 + (t < 0.45 ? 0.34 * t : 0.153 - 0.72 * (t - 0.45)), chord = 0.5 * (1 - 0.35 * t), n = Math.floor(u / 0.125), tear = 0.13 * h2(n, u0 < 0 ? 1 : 0, 961) + (n % 5 === 3 ? 0.14 : 0), trail = lead - chord - (t > 0.5 ? 0.18 * (1 - (t - 0.75) ** 2 * 6) : 0) + tear * 0.6; return [mx(ab(h - arch - 0.1 * (s - lead) * -0.6) - 0.032 - 0.03 * mx(0, 1 - ab(s - lead + 0.06) / 0.09), s - lead, trail - s + 0.25 * ab((((u / 0.125) % 1) + 1) % 1 - 0.5) * 0.3, u - 0.98, 0.05 - u), t, lead - s]; };
  // (its hand: long single feathers fanned out from the wrist, each by itself; two are gone)
  const quill = (p: V): [number, number] => { const [s, u0, h] = p, u = ab(u0), sd = u0 < 0 ? 1 : 0; let d = 9, along = 0; for (let i = 0; i < 7; i++) { if (sd ? i === 3 : i === 4) continue; const a = 0.18 + i * 0.235, l = 0.86 - 0.055 * i - (i === 0 ? 0.08 : 0), x0 = 0.24 - i * 0.075, y0 = 0.86 - i * 0.012, X = s - x0, Y = u - y0, f = Y * cos(a) - X * sin(a), g = Y * sin(a) + X * cos(a), k = h - (0.49 - 0.3 * (f / 0.9) ** 2 * (1 - i * 0.05)), e = mx(ab(g + 0.05 * (f / l) ** 2) - 0.062 * (1 - mx(0, f / l - 0.55) * 1.7), ab(k) - 0.02, -f - 0.04, f - l); if (e < d) (d = e), (along = f / l); } return [d, along]; };
  const body = (p: V): number => { const [s, u, h] = p; let d = hy((s + 0.02) / 0.5, u / 0.2, h / 0.21) * 0.2 - 0.195; d = smin(d, capsule(s, u, h, [0.3, 0, 0.08], [0.52, 0, 0.16], 0.13, 0.12), 0.06); return mn(d, mx(capsule(s, u, h, [-0.38, 0, 0], [-0.8, 0, -0.03], 0.1, 0.09), ab(h) - 0.035 + 0 * u, -0.78 - s + 0.12 * h2(Math.floor(u * 16 + 20), 2, 962)), mx(ab(h + 0.01) - 0.03, ab(u) - 0.1 - 0.25 * mx(0, -s - 0.35), s + 0.35, -0.76 - s)); };
  out.push({ f: (x, y, z) => { const p = c(x, y, z); return mn(body(p), wing(p)[0] * 0.7, quill(p)[0] * 0.8) * 0.8; }, m: PLUME, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), [s, u] = p, w = wing(p), f = (((ab(u) / 0.125) % 1) + 1) % 1;
    const f1 = quill(p);
    if (f1[0] < 0.012 && f1[0] < w[0]) S.v = f1[1] > 0.62 ? -3.6 : f1[1] > 0.5 ? -2.2 : nz > 0 ? 0.1 : -0.8; else if (w[0] < body(p)) { S.v = nz > 0 ? (w[2] < 0.14 ? 0.2 : -1.2) : -0.6; if (w[2] > 0.16 && f < 0.17) S.v -= 1.3; } else { S.v = 0.9; if (s > 0.18 && s < 0.34 && noise(u * 9, p[2] * 9 + s * 9, 963) > 0.5) S.v = -1; if (s < -0.62) S.v = -2.4; }
  } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mn(mx(capsule(s, u, h, [0.6, 0, 0.17], [0.88, 0, 0.13], 0.062, 0.045), ab(u) - 0.05), capsule(s, u, h, [0.88, 0, 0.13], [0.92, 0, 0.03], 0.045, 0.012), capsule(s, u, h, [0.6, 0, 0.09], [0.82, 0, 0.0], 0.035, 0.02), ...[-1, 1].map((q) => mn(capsule(s, u, h, [-0.12, q * 0.08, -0.15], [0.02, q * 0.1, -0.42], 0.028, 0.024), capsule(s, u, h, [0.02, q * 0.1, -0.42], [0.15, q * 0.14, -0.45], 0.026, 0.012), capsule(s, u, h, [0.02, q * 0.1, -0.42], [0.13, q * 0.05, -0.47], 0.026, 0.012)))); }, m: GILT, ...id, paint: () => { S.v = 0; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return hy(s - 0.57, ab(u) - 0.1, h - 0.2) - 0.042; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (A NOOSE OF OLD NET about its neck, a cork and an end of rope blown back from it)
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); let d = hy(hy(u, (h - 0.1) * 0.95) - 0.155, s - 0.33 + 0.25 * h) - 0.032; const L: V[] = [[0.28, 0.05, -0.08], [0.1, 0.14, -0.42], [-0.18, 0.18, -0.66], [-0.5, 0.2, -0.7]]; for (let i = 0; i < 3; i++) d = mn(d, capsule(s, u, h, L[i], L[i + 1], 0.026, 0.024)); return d; }, m: ROPE, ...id, paint: () => { S.v = 0.6; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s + 0.55) - 0.1, hy(u - 0.2, h + 0.7) - 0.09); }, m: CHITIN, ...id, paint: () => { S.v = 0.9; } });
  return out;
}
