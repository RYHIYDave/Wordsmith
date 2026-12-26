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

/** QUICKER, the same picture: how far a part is from the middle of each small cube round it is worked out once, as it is first asked; from a cube that is clear of it no ray asks the part itself. */
const CUBE = 0.125, HALF = CUBE * 0.8661;
const quick = (q: Put): Put => {
  const [x0, y0, z0, x1, y1, z1] = q.box, nx = Math.ceil((x1 - x0) / CUBE) + 1, ny = Math.ceil((y1 - y0) / CUBE) + 1, nz = Math.ceil((z1 - z0) / CUBE) + 1, had = new Float32Array(nx * ny * nz).fill(NaN), f = q.f;
  return { ...q, f: (x, y, z) => {
    const i = ((x - x0) / CUBE) | 0, j = ((y - y0) / CUBE) | 0, k = ((z - z0) / CUBE) | 0;
    if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz || x < x0 || y < y0 || z < z0) return f(x, y, z);
    const n = (k * ny + j) * nx + i; let d = had[n];
    if (d !== d) had[n] = d = f(x0 + (i + 0.5) * CUBE, y0 + (j + 0.5) * CUBE, z0 + (k + 0.5) * CUBE) - HALF;
    return d > 0.05 ? d : f(x, y, z);
  } };
};

// --- THE HULKBACK ---
/** (`rests`: the stern alone, sunk in the sand, he drawn in under it: one more wreck, but for the lamp) */
/** How it holds itself: `high` its ship lifted, `tilt` tipped up at the back, `lean` over to a side, `slew` turned on its back, `ahead` slid forward on it; `legs` for each of the six (its right three from the front, its left three) how far
 *  out it is (0 drawn in under her, 1 stood on), how far lifted, how far swung forward, how far its knee has given way; `sit` its own body lower; `ham` and `slim` its two claws: elbow, wrist, the way they point, how wide; `eyes` how far out; `glow` of her
 *  lamp, `lamp` how far it has swung; `load` the sand on her; `mound` the sand she lies in; `back` he himself drawn back into her. */
export type HulkPose = { high?: number; tilt?: number; lean?: number; slew?: number; ahead?: number; legs?: number[][]; sit?: number; ham?: [V, V, V, number]; slim?: [V, V, V, number]; eyes?: number; glow?: number; lamp?: number; load?: number; mound?: number; back?: number };
export function hulkback(at0: V, yaw: number, rests = false, slams = false, P: HulkPose = {}): Put[] {
  const HIGH = P.high ?? 0, TILT = P.tilt ?? 0.2, LEAN = P.lean ?? 0.13, SLEW = P.slew ?? 0, AHEAD = P.ahead ?? 0, SIT = P.sit ?? 0, GLOW = P.glow ?? 1, SWING = P.lamp ?? 0, LOAD = P.load ?? 0, EYES = P.eyes ?? 1, MOUND = P.mound ?? 0, BACK = P.back ?? 0;
  const at: V = [at0[0], at0[1], at0[2] - (rests ? 0.78 : 0)], c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 4.4, 5.4), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // HER STERN, on its back: from its torn front (h0) to the flat of it behind; tipped up at the back, leaning
  const sh: Fr = (x, y, z) => { const [s0, u0, h0] = c(x, y, z), S0 = s0 - AHEAD, s = SLEW ? S0 * cos(SLEW) + u0 * sin(SLEW) : S0, u = SLEW ? -S0 * sin(SLEW) + u0 * cos(SLEW) : u0, h = h0 - HIGH, a = TILT, b = LEAN, s1 = s * cos(a) - (h - 1.6) * sin(a) + 0.55, h1 = s * sin(a) + (h - 1.6) * cos(a), u1 = u * cos(b) + h1 * sin(b); return [s1, u1, -u * sin(b) + h1 * cos(b)]; };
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
    // (the sand that lies on her still: it runs off as she is lifted)
    if (LOAD > 0 && LOAD <= 0.3 && nz > 0.55) {
      // (drifts of dry sand, paler than the beach, with an edge that throws a shade; her planks between them: one never takes her deck for the ground seen through her)
      const n = noise(s * 1.5 + 3, u * 1.5, 974) + 0.25 * noise(s * 7, u * 7, 975) - LOAD * 0.68;
      if (n < 0) { S.m = SAND; S.v = 2.1 + (noise(x * 8, y * 8, 976) - 0.5) * 0.7 - (n > -0.05 ? 1.1 : 0); } else if (n < 0.05) S.v -= 1.3;
    }
  } });
  // (while she lies: sand a hand deep in sheets on her deck, its edges round and with a shade of their own, her planks between; as she is lifted the sheets go astern and over the side, two or three of them)
  if (LOAD > 0.3) {
    const slid = (1 - LOAD) * 1.5, deep = (s: number, u: number): number => { const n = noise((s + slid) * 1.15 + 3, u * 1.1 + 0.6 * slid, 974) + 0.12 * noise(s * 5, u * 5, 975) - 0.3 - LOAD * 0.34; return 0.3 * mx(0, mn(1, -n * 6)) ** 0.6 * (0.8 + 0.4 * noise(s * 2 + 9, u * 2, 976)); };
    out.push({ f: (x, y, z) => { const [s, u, h] = sh(x, y, z), d = deep(s, u); return d < 0.03 ? mx(0.12, hy(mx(0, ab(s + 0.9) - 1.4), mx(0, ab(u) - 1.4), mx(0, ab(h - top(s) + 0.2) - 0.3)) * 0.6) : mx(h - top(s) + 0.27 - d, top(s) - 0.32 - h, hull(s, u, h) + 0.03, s - 0.45, STERN + 0.05 - s) * 0.45; }, m: SAND, ...id, paint: (x, y, z, _nx, _ny, nz) => { const [s, u] = sh(x, y, z); S.v = nz > 0.8 ? 1.7 + (noise(s * 3, u * 3, 977) > 0.62 ? 0.7 : 0) : nz > 0.5 ? 0.9 : -0.6; } });
  }
  // (rail, quarter frame, window bars, a stump of her mast with a rag of rope, the lantern on her taffrail)
  out.push({ f: (x, y, z) => { const [s, u, h] = sh(x, y, z), e = hull(s, u, h), bars = mx(ab(s - STERN) - 0.05, mn(mx(ab(((u + 0.41 + 8.2) % 0.82) - 0.41) - 0.024, ab(h - 1.1) - 0.36, ab(u) - 1.12), mx(ab(h - 1.1) - 0.022, ab(u) - 1.1))), q = mx(ab(e) - 0.05, mn(mx(ab(s + 1.25) - 0.024, ab(h - 1.15) - 0.34), mx(ab(h - 1.15) - 0.022, ab(s + 1.25) - 0.33))); return mn(mx(ab(e - 0.03) - 0.09, mn(ab(h - top(s)), ab(h - 0.52)) - 0.075, s - 0.6, STERN - 0.05 - s), bars, q, capsule(s, u, h, [-0.75, 0.05, 1.7], [-1.2, 0.2, 3.15], 0.17, 0.14), mx(ab(s - STERN) - 0.1, ab(h - 2.45 + 0.16 * u * u) - 0.1, ab(u) - 1.45)) * 0.75; }, m: TIMBER, ...id, paint: (x, y, z) => { const [s, u, h] = sh(x, y, z); S.v = 0.5 + grain(s + u, h, 2) + (h > 2.75 ? 1.6 : 0); } });
  out.push({ f: (x, y, z) => { const [s, u, h] = sh(x, y, z), e = hull(s, u, h); return mn(mx(ab(s - STERN - 0.06) - 0.03, pane(u, h, 0.03)), mx(ab(e + 0.03) - 0.03, side(s, h, 0.03))) * 0.75; }, m: LAMP, ...id, paint: (x, y, z) => { const [s, u, h] = sh(x, y, z); if (s > STERN + 0.2) { const q = hy(s + 1.2 - SWING * 0.3, h - 1.08 - 0.12 * SWING * SWING); S.glow = (q < 0.12 ? 8 : q < 0.24 ? 7 : q < 0.36 ? 5 : 4) * GLOW; } else if (ab(u) < 0.4) S.glow = (5 + (h - 1.1) * 2 + SWING * (u < 0 ? -1.5 : 1.5)) * GLOW; else { S.m = TIMBER; S.glow = 0.5; }
    if (GLOW < 0.12) { S.m = TIMBER; S.glow = -1; S.v = -2.6; } } });
  if (rests) {
    out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s - 0.1) / 2.6, u / 2.1) + 0.2 * noise(x * 0.9, y * 0.9, 971); return (z - 0.4 * mx(0, 1 - r * r) * (0.9 + 0.2 * noise(x * 1.2, y * 1.2, 972)) + 0.006) * 0.6; }, m: SAND, ...id, box: [at[0] - 3, at[1] - 3, -0.02, at[0] + 3, at[1] + 3, 0.6], paint: (x, y) => { S.v = 0.2 + (noise(x * 1.1, y * 1.1, 973) > 0.58 ? 0.6 : 0); } });
    return out.map(quick);
  }
  if (MOUND > 0.05) out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s - 0.1) / 2.9, u / 2.4) + 0.2 * noise(x * 0.9, y * 0.9, 971), hole = hy((s - 0.1) / 1.9, u / 1.5); return (z - 0.4 * MOUND * mx(0, 1 - r * r) * mn(1, mx(0.15, (hole - 0.55) * 2.4)) * (0.9 + 0.2 * noise(x * 1.2, y * 1.2, 972)) + 0.006) * 0.6; }, m: SAND, ...id, box: [at[0] - 3.2, at[1] - 3.2, -0.02, at[0] + 3.2, at[1] + 3.2, 0.6], paint: (x, y) => { S.v = 0.2 + (noise(x * 1.1, y * 1.1, 973) > 0.58 ? 0.6 : 0); } });
  if (BACK > 2.25) return out.map(quick);
  const cc: Fr = BACK ? (x, y, z) => { const p = c(x, y, z); return [p[0] + BACK, p[1], p[2]]; } : c;
  // THE CRAB: a broad armoured breast out of the open end; six legs, bent high, their points in the sand
  const legs: { J: V[]; R: number[] }[] = [];
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) {
    const [out1, up, on, gave = 0] = P.legs ? P.legs[(q < 0 ? 0 : 3) + i] : [1, 0, 0]; if (out1 < 0.03) continue;
    const a = [0.62, 1.32, 2.02][i] - on * 0.36, r = [2.75, 2.95, 2.75][i] * (0.3 + 0.7 * out1), lift = [0.1, 0, 0.05][i], w = cos(a), v = sin(a) * q, k = out1, T1: V = [0.5 - i * 0.3 + w * r, q * 0.7 + v * r, up * 0.75 + (1 - k) * 0.2];
    legs.push({ J: [[0.65 - i * 0.35, q * 0.72, 0.78 - SIT], [0.55 - i * 0.3 + w * r * 0.52, q * 0.75 + v * r * 0.5, ((1.5 + lift) * (0.35 + 0.65 * k) + up * 0.7 - SIT * 0.6) * (1 - 0.62 * gave)], [0.5 - i * 0.3 + w * r * 0.86, q * 0.7 + v * r * 0.84, (0.72 * (0.4 + 0.6 * k) + up * 0.8) * (1 - 0.72 * gave)], T1], R: [0.26, 0.21, 0.23, 0.15, 0.16, 0.03] });
  }
  // (his right claw is the hammer, low before him, half shut; the left one slim, raised)
  const HAM: V = P.ham ? P.ham[1] : slams ? [1.75, -1.72, 2.75] : [2.0, -1.62, 1.42], HDIR: V = P.ham ? P.ham[2] : slams ? [0.8, 0.3, 0.52] : [0.72, 0.34, -0.66], HGAPE = P.ham ? P.ham[3] : slams ? 0.75 : 0.25;
  const SLIM: V = P.slim ? P.slim[1] : [1.93, 1.62, 1.56], SDIR: V = P.slim ? P.slim[2] : [0.8, -0.2, 0.62], SGAPE = P.slim ? P.slim[3] : 0.42;
  const arms: { J: V[]; R: number[] }[] = [{ J: [[1.0, -0.66, 0.95 - SIT], P.ham ? P.ham[0] : slams ? [1.25, -1.75, 1.7] : [1.5, -1.6, 1.62], HAM], R: [0.28, 0.3, 0.3, 0.24] }, { J: [[1.0, 0.64, 0.98 - SIT], P.slim ? P.slim[0] : [1.45, 1.5, 1.35], P.slim ? P.slim[1] : [1.95, 1.62, 1.55]], R: [0.22, 0.2, 0.2, 0.16] }];
  const claw = (p: V, o: V, dir: V, big: number, gape: number): number => {
    const l = hy(...dir), d: V = [dir[0] / l, dir[1] / l, dir[2] / l], q: V = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], sd: V = [-d[1], d[0], 0], sl = hy(sd[0], sd[1]) || 1, w: V = [sd[0] / sl, sd[1] / sl, 0], up: V = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]];
    const a = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / big, b = (q[0] * w[0] + q[1] * w[1] + q[2] * w[2]) / big, h = (q[0] * up[0] + q[1] * up[1] + q[2] * up[2]) / big;
    // (a deep palm; the lower finger grown to it, the upper one hinged, both bent toward each other; blunt teeth between them)
    const palm = hy((a - 0.36) / 1.18, h / 0.98, b / 0.66) * 0.66 - 0.36, tooth = 0.05 * (ab((((a * 5.5) % 1) + 1) % 1 - 0.5) * 2);
    const lower = mx(mn(capsule(a, b, h, [0.55, 0, -0.26], [1.05, 0, -0.3], 0.24, 0.19), capsule(a, b, h, [1.05, 0, -0.3], [1.52, 0, -0.06], 0.19, 0.05)), h + 0.1 - tooth);
    const g = gape, upper = mx(mn(capsule(a, b, h, [0.5, 0, 0.2], [1.0, 0, 0.32 + g * 0.55], 0.23, 0.19), capsule(a, b, h, [1.0, 0, 0.32 + g * 0.55], [1.46, 0, 0.12 + g * 0.6], 0.19, 0.045)), -(h - 0.06 + tooth - g * 0.55 * (a - 0.6)));
    return mn(palm, lower, upper) * big * 0.75;
  };
  const body = (p: V): number => { const [s, u, h1] = p, h = h1 + SIT; let d = hy((s - 0.75) / 1.05, u / 1.12, (h - 0.95) / 0.62) * 0.62 - 0.6; d = smin(d, hy((s - 1.35) / 0.6, u / 0.72, (h - 0.98) / 0.45) * 0.45 - 0.42, 0.12); return d; };
  out.push({ f: (x, y, z) => { const p = cc(x, y, z); let d = body(p); for (const l of legs) d = mn(d, limb(p, l.J, l.R)[0]); for (const l of arms) d = mn(d, limb(p, l.J, l.R)[0]); return mn(d * 0.9, claw(p, HAM, HDIR, 1.18, HGAPE), claw(p, SLIM, SDIR, 0.78, SGAPE)); }, m: CHITIN, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = cc(x, y, z), [s, u, h] = p, g = noise(s * 3.2, u * 3.2 + h * 2, 911), k = noise(s * 8, u * 8 + h * 7, 912);
    S.v = (g > 0.64 ? 0.7 : g < 0.34 ? -0.7 : 0) + (k > 0.8 ? 1.1 : 0);
    // (each joint a dark seam, the points of the legs black, the claws' fingers pale at their ends, his under side pale)
    for (const l of [...legs, ...arms]) for (let i = 1; i < l.J.length - 1; i++) { const j = l.J[i], e = hy(s - j[0], u - j[1], h - j[2]); if (e < 0.31 && e > 0.24) S.v = -2; else if (e <= 0.24) S.v = 1; }
    if (nz < -0.35) { S.m = PALE; S.v = -1; }
    if (h < 0.28 && hy(s, u) > 1.6) { S.m = TIMBER; S.v = -0.4; }
    if (P.ham ? claw(p, HAM, HDIR, 1.18, HGAPE) < 0.03 && hy(s - HAM[0], u - HAM[1], h - HAM[2]) > 1.42 || claw(p, SLIM, SDIR, 0.78, SGAPE) < 0.03 && hy(s - SLIM[0], u - SLIM[1], h - SLIM[2]) > 0.96 : hy(s - HAM[0], u - HAM[1], h - HAM[2]) > 1.42 && s > 2.0 && u < 0 || hy(s - 1.93, u - 1.62, h - 1.56) > 0.96 && s > 2.2 && u > 0.6) { S.m = PALE; S.v = 0.6; }
    if (s > 1.45 && ab(u) < 0.42 && h + SIT < 0.98 && h + SIT > 0.55) { const m = ab((((u * 7) % 1) + 1) % 1 - 0.5); S.m = m < 0.2 ? MOUTH : CHITIN; S.v = m < 0.2 ? -1.2 : 0.8; }
    if (k < 0.16 && nz > 0.4 && s < 1.4) { S.m = PALE; S.v = -0.8; }
  } });
  // (eyes on stalks, feelers that sweep out and back)
  const eX = 1.55 + 0.4 * EYES, eU = 0.24 + 0.18 * EYES, eH = 1.2 - SIT + 0.58 * EYES;
  const eye = (p: V, q: number): number => hy(p[0] - eX, p[1] - q * eU, p[2] - eH) - 0.135;
  out.push({ f: (x, y, z) => { const p = cc(x, y, z); let d = 9; for (const q of [-1, 1]) { d = mn(d, capsule(...p, [1.55, q * 0.24, 1.2 - SIT], [eX, q * eU, eH - 0.08], 0.085, 0.075)); if (EYES < 0.5) continue; const f: V[] = [[1.75, q * 0.14, 1.12 - SIT], [2.45, q * 0.55, 1.75 - SIT], [2.95, q * 1.35, 1.7 - SIT], [3.0, q * 2.15, 1.25 - SIT]]; for (let i = 0; i < 3; i++) d = mn(d, capsule(...p, f[i], f[i + 1], 0.045 - i * 0.01, 0.036 - i * 0.008)); } return d * 0.9; }, m: CHITIN, ...id, paint: () => { S.v = 1; } });
  out.push({ f: (x, y, z) => { const p = cc(x, y, z); return mn(eye(p, -1), eye(p, 1)) * 0.9; }, m: EYE, ...id, paint: (x, y, z) => { const p = cc(x, y, z); S.glow = p[2] > eH + 0.06 ? 7 : p[2] > eH - 0.04 ? 4 : 2; if (GLOW < 0.5 && P.eyes !== undefined && EYES < 0.4) { S.m = TIMBER; S.glow = -1; S.v = -2; } } });
  return out.map(quick);
}

// --- THE FIGUREHEAD ---
/** Its mane's locks, two rows about the head: from, by, to, how thick, which row, which of it. `bristle`: how far they stand off (1: as it drags itself). */
const LOCKED = new Map<number, [V, V, V, number, number, number][]>();
const locks = (bristle: number): [V, V, V, number, number, number][] => {
  let L = LOCKED.get(bristle); if (L) return L; L = [];
  for (const [k, r0, r1, s0, s1, w] of [[0, 0.24, 0.62, 0.06, -0.12, 0.13], [1, 0.3, 0.7, -0.16, -0.46, 0.15]]) for (let i = 0; i < 13; i++) { const a = ((i + k * 0.5) / 13) * 6.2832, l = (0.88 + 0.24 * h2(i, k, 921)) * bristle, cx = cos(a), sx = sin(a), t1 = s1 + (bristle - 1) * 0.9; L.push([[s0, sx * r0, cx * r0], [(s0 + t1) / 2 + 0.02, sx * (r0 + r1) * 0.54 * l, cx * (r0 + r1) * 0.54 * l], [t1, sx * r1 * l, cx * r1 * l + (cx < -0.3 ? -0.08 : 0)], w, k, i]); }
  LOCKED.set(bristle, L); return L;
};
/** A CARVED LION torn off a ship's bow: old oak, gold leaf flaking off mane and brow, jaws wide open, two forelegs on whose claws it drags itself; behind it no hind legs, but the broken
 *  beam it was bolted to, with its iron and a length of chain. `act` 0 it drags itself; 1 it lunges; 2 it sweeps with the beam. */
/** How it holds itself (every number of `act` 0, 1 and 2 stands as a pose of its own): `rear` its fore part up about the beam's end, `hx` how far its neck is thrust out, `gape`, `tip` its head down or up, `look` its head
 *  turned to its left; `L`, `R` its left and right leg: elbow, then paw (places of its own); `beam` the beam's turn, `high` how high it is held at its root, `droop` how it falls away; `bristle` its mane; `clods` sand under its claws;
 *  `roll` over on its side; `off` its head come off its neck: how far forward, left, up, and rolled. */
export type LionPose = { rear?: number; hx?: number; hz?: number; gape?: number; tip?: number; look?: number; L?: [V, V]; R?: [V, V]; beam?: number; high?: number; droop?: number; bristle?: number; clods?: number; roll?: number; off?: [number, number, number, number]; low?: number };
export function figurehead(at: V, yaw: number, act = 0, Q: LionPose = {}): Put[] {
  const BRISTLE = Math.round((Q.bristle ?? 1) * 10) / 10, LOOK = Q.look ?? 0, OFF = Q.off, LOW = Q.low ?? 0;
  const c0: Fr = frame(at[0], at[1], at[2] - LOW, yaw, Q.roll ?? 0), id = { box: box(at, 3.3, 2.9), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (as it lunges all its fore part comes up about the beam's end)
  const P = Q.rear ?? (act === 1 ? 0.36 : act === 2 ? 0.1 : 0.04), c: Fr = (x, y, z) => { const [s, u, h] = c0(x, y, z), X = s + 1.5, Z = h - 0.2; return [X * cos(P) + Z * sin(P) - 1.5, u, -X * sin(P) + Z * cos(P) + 0.2]; };
  const HX = Q.hx ?? (act === 1 ? 1.0 : 0.82), HZ = Q.hz ?? 1.24, gape = Q.gape ?? (act === 1 ? 1.25 : 0.85), tip = Q.tip ?? (act === 1 ? -0.12 : 0.02);
  const q: Fr = (x, y, z) => {
    if (OFF) { const [s, u, h] = c0(x, y, z), X = s - HX - OFF[0], U = u - OFF[1], Z = h - OFF[2], r = OFF[3], U1 = U * cos(r) + Z * sin(r), Z1 = -U * sin(r) + Z * cos(r); return [X * cos(tip) + Z1 * sin(tip), U1, -X * sin(tip) + Z1 * cos(tip)]; }
    const [s, u, h] = c(x, y, z); let X = s - HX, U = u; const Z = h - HZ; if (LOOK) { const X0 = X; X = X0 * cos(LOOK) + U * sin(LOOK); U = -X0 * sin(LOOK) + U * cos(LOOK); } return [X * cos(tip) + Z * sin(tip), U, -X * sin(tip) + Z * cos(tip)];
  };
  // --- the legs: thrown forward, paws broad as plates
  const legs = [-1, 1].map((k) => ({ k, J: ((k < 0 ? Q.R : Q.L) ? [[0.24, k * 0.4, 0.8], ...(k < 0 ? Q.R : Q.L) as [V, V]] : act === 1 ? [[0.3, k * 0.4, 0.78], [0.72, k * 0.72, 0.5], [1.42, k * 0.62, 0.66]] : [[0.22, k * 0.4, 0.8], [0.28 + (k > 0 ? 0.2 : 0), k * 0.72, 0.5], [k > 0 ? 1.2 : 0.86, k * 0.66, 0.14]]) as V[] }));
  const paw = (p: V, J: V[]): number => { const w = J[2]; let d = 9; for (let i = -1; i <= 1; i++) d = mn(d, capsule(...p, [w[0], w[1] + i * 0.09, w[2]], [w[0] + 0.2, w[1] + i * 0.13, w[2] - 0.03], 0.11, 0.1)); return d; };
  // --- the mane: two rows of carved locks about the head, each curled at its end
  const LOCKS = 13, mane = (p: V): [number, number, number] => { let d = 9, row = 0, n = 0; const g = hy(p[0] + 0.12, p[1], p[2]) - 1.1; if (g > 0.2) return [g, 0, 0]; for (const [a, b, e1, w, k, i] of locks(BRISTLE)) { const e = mn(capsule(p[0], p[1], p[2], a, b, w, w * 0.9), capsule(p[0], p[1], p[2], b, e1, w * 0.9, 0.035)); if (e < d) (d = e), (row = k), (n = i); } return [d, row, n]; };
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
  const sw = Q.beam ?? (act === 2 ? -1.15 : act === 1 ? 0.1 : -0.12), beam: Fr = (x, y, z) => { const [s, u, h] = c0(x, y, z), X = -(s + 0.15), Z = h - (Q.high ?? (act === 1 ? 0.62 : 0.6)), dn = Q.droop ?? (act === 2 ? 0.02 : 0.2), a = X * cos(sw) + u * sin(sw), b = -X * sin(sw) + u * cos(sw); return [a * cos(dn) - Z * sin(dn), b, a * sin(dn) + Z * cos(dn)]; };
  const LONG = 2.75;
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z), r = 0.215 - 0.02 * a; let d = mx(ab(b) - r, ab(k) - r, (ab(b) + ab(k)) * 0.7071 - r * 1.12, -a - 0.2, a - LONG + 0.5 * h2(Math.floor(b * 15 + 30), Math.floor(k * 15 + 30), 931)); for (const [b0, l0, l1, k0] of [[-0.25, 0.1, 0.95, 0.06], [0.25, 0.25, 1.3, -0.04]]) d = mn(d, mx(ab(b - b0) - 0.04, ab(k - k0) - 0.12, l0 - a, a - l1 + 0.2 * h2(Math.floor(k * 22 + 30), 1, 932))); return mx(d, -c0(x, y, z)[2] - 0.02) * 0.8; }, m: TIMBER, ...id, paint: (x, y, z) => { const [a, b, k] = beam(x, y, z); S.v = 0.5 + grain(a, b * 1.2 + k, 2); if (a > LONG - 0.62 - 0.3 * h2(Math.floor(b * 15 + 30), 4, 933)) { S.m = OAK; S.v = 1.7; } if (ab(ab(a - 1.05) - 0.42) < 0.075) { S.m = CHITIN; S.v = ab(ab(a - 1.05) - 0.42) < 0.045 ? 0.6 : -1; } if (z - at[2] < 0.2 && noise(a * 4, b * 5, 934) > 0.55) S.m = WEED; } });
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z); let d = 9; for (const t of [0.35, 1.05]) d = mn(d, mx(hy(a - t, b) - 0.06, ab(k) - 0.27), mx(hy(a - t - 0.2, k) - 0.055, ab(b) - 0.28)); return d * 0.9; }, m: CHITIN, ...id, paint: () => { S.v = 1.2; } });
  out.push({ f: (x, y, z) => { const [a, b, k] = beam(x, y, z); let d = 9; const zz = c0(x, y, z)[2]; for (let i = 0; i < 8; i++) { const t = LONG - 0.9 + i * 0.17, bb = 0.2 + 0.1 * i + 0.07 * sin(i * 1.4), hz = LOW + mx(0.05, 0.3 - i * 0.12), e = hy(hy((a - t) * 0.72, i & 1 ? (zz - hz) * 1.2 : b - bb) - 0.075, i & 1 ? b - bb : zz - hz) - 0.032; d = mn(d, e); } void k; return d * 0.8; }, m: TIMBER, ...id, paint: () => { S.v = 1.4; } });
  // (the sand its claws and the beam's end have torn up)
  const CLOD = Q.clods ?? (act === 1 ? 0 : 1);
  if (CLOD > 0.4) out.push({ f: (x, y, z) => { const [s, u] = c0(x, y, 0); let h = 0; for (const l of legs) { const X = s - l.J[2][0] - 0.3, Y = u - l.J[2][1], a = Math.atan2(Y, X), r = hy(X / 0.36, Y / 0.36) * (1 + 0.22 * sin(a * 3 + l.k) + 0.14 * sin(a * 7)); h = mx(h, 0.11 * CLOD * (1 - r * r) * mx(0, 1 - mx(0, l.J[2][2] - 0.2) * 4)); } return (z - h * (0.7 + 0.6 * noise(x * 6, y * 6, 935)) + 0.006) * 0.6; }, m: SAND, ...id, paint: () => { S.v = 0; } });
  return out.map(quick);
}

// --- THE SAND EEL ---
/** How it lies: `neck` four points its fore part bends along (none: as it bites); `aim` which way its head looks from there, up (radians), `turn` to its left; `gape` how wide (1: as it bites); `hump` how much
 *  of its second loop is out, `from` how far back; `crown` the sand it has thrown up; `sink` the sand gone in to a hole over it, `eyes` in it; `ridge` the heap it runs under, `run` how far it has run (tiles). */
export type EelPose = { neck?: [V, V, V, V]; aim?: number; turn?: number; gape?: number; hump?: number; from?: number; crown?: number; sink?: number; eyes?: number; ridge?: number; run?: number; fin?: number; thick?: number };
export function eel(at: V, yaw: number, P: EelPose = {}): Put[] {
  if (P.ridge !== undefined) return ridge(at, yaw, P);
  const G = P.gape ?? 1, HUMP = P.hump ?? 1, BACK = P.from ?? 0, TH = P.thick ?? 1;
  const c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 1.7, 1.6), stand: true, d: at[0] + at[1] }, out: Put[] = [];
  // (up out of the sand in one bend, over, the head thrown forward, jaws wide; behind it a second loop and the tail's end)
  const N = 26, neck: V[] = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = 3.3 - t * 2.75; if (P.neck) { const n = 1 - t, w = [n * n * n, 3 * n * n * t, 3 * n * t * t, t * t * t]; return [0, 1, 2].map((k) => w.reduce((q, v, m) => q + v * P.neck![m][k], 0)) as V; } return [-0.32 + 0.44 * cos(a) + 0.16 * t, 0.1 * sin(t * 5), -0.05 + 0.82 * sin(mx(0, a - 0.12)) * (0.5 + 0.62 * t) + 0.32 * t]; });
  const loop: V[] = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - i / 14); return [-1.12 - BACK + 0.36 * cos(a), 0.14, -0.06 - 0.6 * (1 - HUMP) + 0.36 * sin(a)]; });
  const run = (p: V, L: V[], r: (t: number) => number): [number, number] => { let d = 9, at1 = 0; for (let i = 0; i + 1 < L.length; i++) { const t = i / (L.length - 1), e = capsule(...p, L[i], L[i + 1], r(t), r(t + 1 / (L.length - 1))); if (e < d) (d = e), (at1 = t); } return [d, at1]; };
  const H0 = neck[N], AIM = P.aim ?? -0.1, TURN = P.turn ?? 0, hd: Fr = (x, y, z) => { const [s, u, h] = c(x, y, z), a = AIM, X0 = s - H0[0], U0 = u - H0[1], X = X0 * cos(TURN) + U0 * sin(TURN), Z = h - H0[2]; return [X * cos(a) + Z * sin(a), -X0 * sin(TURN) + U0 * cos(TURN), -X * sin(a) + Z * cos(a)]; };
  const upper = (p: V): number => mx(capsule(...p, [-0.05, 0, 0.05], [0.56, 0, 0.05 + 0.19 * G], 0.19, 0.075), ab(p[1]) - 0.17 + 0.1 * mx(0, p[0]), -(p[2] - 0.02 - 0.3 * G * mx(0, p[0]))), lower = (p: V): number => mx(capsule(...p, [-0.05, 0, -0.06], [0.44, 0, -0.06 - 0.26 * G], 0.16, 0.06), ab(p[1]) - 0.15 + 0.1 * mx(0, p[0]), p[2] + 0.03 + 0.42 * G * mx(0, p[0]));
  out.push({ f: (x, y, z) => {
    const p = c(x, y, z), k = hd(x, y, z), n = run(p, neck, (t) => (0.2 + 0.03 * sin(t * 3)) * TH), l = run(p, loop, (t) => 0.17 - 0.03 * t);
    // (a fin all down its back)
    const fin = mx(ab(p[1] - 0.04) - 0.025, n[0] - 0.13 - 0.03 * sin(n[1] * 60), n[1] > 0.86 ? 1 : -1), fin2 = mx(ab(p[1] - 0.14) - 0.025, l[0] - 0.12 - 0.03 * sin(l[1] * 34));
    return mn(n[0], l[0], fin, fin2, upper(k), lower(k)) * 0.85;
  }, m: SLIME, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), k = hd(x, y, z), n = run(p, neck, () => 0.2), inner = neck.reduce((b, q, i) => (hy(p[0] - q[0], p[2] - q[2]) < hy(p[0] - neck[b][0], p[2] - neck[b][2]) ? i : b), 0), mid = neck[inner];
    const front = n[1] > 0 && n[1] < 0.95 && (p[0] - mid[0]) * 0.9 - (p[2] - mid[2]) * 0.5 > 0.05;
    S.v = noise(p[0] * 8 + p[2] * 5, p[1] * 8 + p[2] * 8, 941) > 0.63 ? -1 : 0.4;
    if ((front && p[0] > -0.95) || nz < -0.45) { S.m = BELLY; S.v = ab(((((p[2] * 9 + p[0] * 3) % 1) + 1) % 1) - 0.5) < 0.12 ? -0.9 : 0; }
    if (upper(k) < 0.03 && k[2] < 0.06 + 0.3 * G * mx(0, k[0]) && k[0] > 0.02) { S.m = MOUTH; S.v = -0.6; }
    if (lower(k) < 0.03 && k[2] > -0.08 - 0.42 * G * mx(0, k[0]) && k[0] > 0.02) { S.m = MOUTH; S.v = 0.5; }
  } });
  out.push({ f: (x, y, z) => { const k = hd(x, y, z); let d = 9; for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const t = 0.13 + i * 0.095, w = 0.13 - 0.09 * t; d = mn(d, capsule(...k, [t, sd * w, 0.05 + 0.3 * G * t], [t + 0.03, sd * w, -0.09 + 0.3 * G * t - (i === 3 ? 0.06 : 0)], 0.024, 0.006), capsule(...k, [t * 0.85, sd * w * 0.9, -0.06 - 0.42 * G * t * 0.85], [t * 0.85 + 0.03, sd * w * 0.9, 0.06 - 0.42 * G * t * 0.85 + (i === 3 ? 0.05 : 0)], 0.022, 0.006)); } return d; }, m: PALE, ...id, paint: () => { S.v = 1.8; } });
  out.push({ f: (x, y, z) => { const k = hd(x, y, z); return hy(k[0] - 0.12, ab(k[1]) - 0.135, k[2] - 0.16) - 0.062; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (the sand it has thrown up, and the ridge it came by)
  const CROWN = P.crown ?? 1;
  out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hy((s + 0.68) / 0.4, u / 0.36), r2 = hy((s + 0.68) / 0.25, u / 0.2), w = hy((s + 1.5 + BACK) / 0.45, (u - 0.14) / 0.24), a = Math.atan2(u, s + 0.68); return (z - 0.17 * CROWN * mx(0, 1 - (r - 0.9) ** 2 * 2.6) * (0.7 + 0.5 * noise(a * 3 + 5, 2, 951)) * (r2 < 1 ? 0.7 : 1) - 0.13 * mx(0, HUMP) * mx(0, 1 - w * w) + 0.006) * 0.6; }, m: SAND, ...id, box: [at[0] - 2.2, at[1] - 2.2, -0.02, at[0] + 2.2, at[1] + 2.2, 0.3], paint: (x, y) => { S.v = 0.4 + (noise(x * 7, y * 7, 952) - 0.5); } });
  return out.map(quick);
}

/** THE EEL UNDER THE SAND: a heap that runs, its fin cutting through its crest, the sand before it broken up in cakes; the cakes lie still, it goes through them. `sink`: it has stopped, and the sand goes in over it. */
export const RAN = 5 / 3.4; // (tiles it runs till its heap looks as it did)
function ridge(at: V, yaw: number, P: EelPose): Put[] {
  const c: Fr = frame(at[0], at[1], at[2], yaw), id = { box: box(at, 1.9, 0.9), stand: true, d: at[0] + at[1] }, H = P.ridge ?? 1, RUN = P.run ?? 0, SINK = P.sink ?? 0, FIN = P.fin ?? 1, EY = P.eyes ?? 0, out: Put[] = [];
  // (cakes of crust, each tipped its own way, that stay where they are as it goes by)
  const cake = (s: number, u: number): [number, number] => { const X = (s + RUN) * 3.4, Y = u * 3.4 + 20; let d = 9, d2 = 9, n = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = Math.floor(X) + i, b = Math.floor(Y) + j, m = ((a % 5) + 5) % 5, q = hy(X - a - 0.2 - 0.6 * h2(m, b, 981), Y - b - 0.2 - 0.6 * h2(m, b, 982)); if (q < d) (d2 = d), (d = q), (n = m * 31 + b); else if (q < d2) d2 = q; } return [d2 - d, n]; };
  const heap = (s: number, u: number): number => {
    const bend = 0.07 * sin(((s + RUN) / RAN) * 6.2832), w = 0.36 * (s > 0.25 ? 1 - 0.5 * ((s - 0.25) / 0.6) : 1 - 0.32 * mn(1, (0.25 - s) / 1.3)), v = (u - bend) / mx(0.08, w), l = s > 0.2 ? (s - 0.2) / 0.62 : (0.2 - s) / 1.45, k = 1 - v * v - l * l * l, up = mx(0, k);
    const [gap, n] = cake(s, u), tip = (h2(n, 1, 983) - 0.5) * 0.16 * mn(1, up * 3);
    return H * (0.36 * up ** 0.7 + (up > 0.04 ? tip - (gap < 0.13 ? 0.07 : 0) : 0));
  };
  const hole = (s: number, u: number): number => hy(s - 0.1, u) / 0.62 + 0.05 * sin(Math.atan2(u, s - 0.1) * 5);
  out.push({ f: (x, y, z) => { const [s, u] = c(x, y, 0), r = hole(s, u), rim = SINK > 0 ? SINK * 0.2 * mx(0, 1 - ((r - 1) / 0.42) ** 2) * (0.75 + 0.5 * noise(s * 5, u * 5, 984)) : 0, in_ = SINK > 0 && r < 1 ? 0.022 * SINK : 0; return (z - mx(heap(s, u) * (1 - SINK * mx(0, 1 - mx(0, r - 1))), rim, in_) + 0.006) * 0.5; }, m: SAND, ...id, paint: (x, y, z) => {
    const [s, u] = c(x, y, 0), r = hole(s, u), [gap] = cake(s, u); S.v = 0.55 + (noise(x * 7, y * 7, 985) - 0.5) - (gap < 0.13 && z > 0.05 ? 1.3 : 0);
    // (its back takes the light all along: by that a player sees it come)
    if (z > 0.09) S.v += 1.25 * H * mn(1, 1.6 * mx(0, 1 - ab(u - 0.02 - 0.07 * sin(((s + RUN) / RAN) * 6.2832)) / 0.2));
    // (the hole: its far wall takes the light, its near one none, its middle is black; the sand runs down it in streaks)
    if (SINK > 0 && r < 0.97) { const a = Math.atan2(u, s - 0.1) + yaw, w = cos(a - Math.atan2(-FALL[1], -FALL[0])), run = noise(a * 9, r * 5 + SINK * 6, 986); S.v = (r < 0.42 ? -5.4 : -0.9 - 2.6 * (1 - r)) - w * 1.9 * (r < 0.42 ? 0.2 : 1) + (run > 0.62 ? 0.9 : run < 0.3 ? -0.8 : 0); if (EY > 0 && hy(s - 0.24, ab(u) - 0.13) < 0.085 * EY) { S.m = EYE; S.glow = 6; } }
  } });
  if (FIN > 0.02) out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z), bend = 0.07 * sin(((s + RUN) / RAN) * 6.2832), t = (s + 0.95) / 1.25, saw = 0.075 * ab((((s * 4.6) % 1) + 1) % 1 - 0.5) * 2; return mx(ab(u - bend) - 0.028, h - (0.3 * H + (0.34 * sin(mx(0, mn(1, t)) * 3.14) - saw) * FIN), -t, t - 1, -h) * 0.7; }, m: SLIME, ...id, paint: (x, y, z) => { const [s, , h] = c(x, y, z); S.v = 0.8 + (h > 0.38 ? 1.6 : 0) + (ab((((s * 9.2) % 1) + 1) % 1 - 0.5) < 0.13 ? -1.2 : 0); } });
  return out.map(quick);
}

// --- THE WRECK GULL ---
/** How it flies or stands: `heel`, `pitch` of its body; for each wing (its right one, its left one) `beat` how far it is swung up from where the stoop's first picture has it, `sweep` how far back, `drop` (0 to 1) laid close to its side;
 *  `legs` for each: 0 drawn up, 1 stood on; `head` lifted (radians); `gape` its bill. */
export type GullPose = { heel?: number; pitch?: number; beat?: [number, number]; sweep?: [number, number]; close?: [number, number]; legs?: [number, number]; head?: number; gape?: number };
export function gull(at: V, yaw: number, up: number, stoops = false, P: GullPose = {}): Put[] {
  const BEAT = P.beat ?? [0, 0], SWEEP = P.sweep ?? [0, 0], CLOSE = P.close ?? [0, 0], LEGS = P.legs ?? [0, 0], HEAD = P.head ?? 0, GAPE = P.gape ?? 0, moved = !!(P.beat || P.sweep || P.close);
  /** A place as its wing has it: the shoulder's turns undone. */
  const inWing = (p: V): V => { if (!moved) return p; const q = p[1] < 0 ? 0 : 1, cl = CLOSE[q], b = BEAT[q], w = SWEEP[q]; let u = ab(p[1]) - 0.07, h = p[2] - 0.04, s = p[0] - 0.12; const U = u * cos(b) + h * sin(b), H = -u * sin(b) + h * cos(b), S1 = s * cos(w) + U * sin(w), U1 = -s * sin(w) + U * cos(w); s = S1; u = U1 * (1 + 0.42 * cl); h = H; return [s * (1 + 0.5 * cl) + 0.12, (q ? 1 : -1) * mx(0, u + 0.07), h + 0.04 + 0.42 * cl * mn(1, mx(0, u) * 2.2)]; };
  const headed = (p: V): V => { if (!HEAD) return p; const X = p[0] - 0.34, Z = p[2] - 0.08; if (X < -0.2) return p; const k = HEAD * mn(1, mx(0, (X + 0.2) / 0.25)); return [X * cos(k) + Z * sin(k) + 0.34, p[1], -X * sin(k) + Z * cos(k) + 0.08]; };
  const o: V = [at[0], at[1], at[2] + up], c: Fr = frame(o[0], o[1], o[2], yaw, P.heel ?? 0.12, P.pitch ?? (stoops ? -0.72 : -0.22)), id = { box: [o[0] - 1.9, o[1] - 1.9, o[2] - 1.1, o[0] + 1.9, o[1] + 1.9, o[2] + 1.3], stand: true, d: at[0] + at[1] }, out: Put[] = [];
  const c0 = P.pitch ?? (stoops ? -0.72 : -0.22);
  // (wings high at the wrist, drooping to their tips: just before it drops)
  const wing = (p: V): [number, number, number] => { const [s, u0, h] = inWing(p), u = ab(u0), t = mn(1, u / 1.5), arch = t < 0.45 ? 0.52 * sin((t / 0.45) * 1.5708) : 0.52 - 0.34 * ((t - 0.45) / 0.55) ** 1.5, lead = 0.2 + (t < 0.45 ? 0.34 * t : 0.153 - 0.72 * (t - 0.45)), chord = 0.5 * (1 - 0.35 * t), n = Math.floor(u / 0.125), tear = 0.13 * h2(n, u0 < 0 ? 1 : 0, 961) + (n % 5 === 3 ? 0.14 : 0), trail = lead - chord - (t > 0.5 ? 0.18 * (1 - (t - 0.75) ** 2 * 6) : 0) + tear * 0.6; return [mx(ab(h - arch - 0.1 * (s - lead) * -0.6) - 0.032 - 0.03 * mx(0, 1 - ab(s - lead + 0.06) / 0.09), s - lead, trail - s + 0.25 * ab((((u / 0.125) % 1) + 1) % 1 - 0.5) * 0.3, u - 0.98, 0.05 - u), t, lead - s]; };
  // (its hand: long single feathers fanned out from the wrist, each by itself; two are gone)
  const quill = (p: V): [number, number] => { const [s, u0, h] = inWing(p), u = ab(u0), sd = u0 < 0 ? 1 : 0; let d = 9, along = 0; for (let i = 0; i < 7; i++) { if (sd ? i === 3 : i === 4) continue; const a = 0.18 + i * 0.235, l = 0.86 - 0.055 * i - (i === 0 ? 0.08 : 0), x0 = 0.24 - i * 0.075, y0 = 0.86 - i * 0.012, X = s - x0, Y = u - y0, f = Y * cos(a) - X * sin(a), g = Y * sin(a) + X * cos(a), k = h - (0.49 - 0.3 * (f / 0.9) ** 2 * (1 - i * 0.05)), e = mx(ab(g + 0.05 * (f / l) ** 2) - 0.062 * (1 - mx(0, f / l - 0.55) * 1.7), ab(k) - 0.02, -f - 0.04, f - l); if (e < d) (d = e), (along = f / l); } return [d, along]; };
  const body = (p0: V): number => { const [s, u, h] = headed(p0); let d = hy((s + 0.02) / 0.5, u / 0.2, h / 0.21) * 0.2 - 0.195; d = smin(d, capsule(s, u, h, [0.3, 0, 0.08], [0.52, 0, 0.16], 0.13, 0.12), 0.06); return mn(d, mx(capsule(s, u, h, [-0.38, 0, 0], [-0.8, 0, -0.03], 0.1, 0.09), ab(h) - 0.035 + 0 * u, -0.78 - s + 0.12 * h2(Math.floor(u * 16 + 20), 2, 962)), mx(ab(h + 0.01) - 0.03, ab(u) - 0.1 - 0.25 * mx(0, -s - 0.35), s + 0.35, -0.76 - s)); };
  out.push({ f: (x, y, z) => { const p = c(x, y, z); return mn(body(p), wing(p)[0] * 0.7, quill(p)[0] * 0.8) * 0.8; }, m: PLUME, ...id, paint: (x, y, z, _nx, _ny, nz) => {
    const p = c(x, y, z), [s, u] = p, w = wing(p), f = (((ab(u) / 0.125) % 1) + 1) % 1;
    const f1 = quill(p);
    if (f1[0] < 0.012 && f1[0] < w[0]) S.v = f1[1] > 0.62 ? -3.6 : f1[1] > 0.5 ? -2.2 : nz > 0 ? 0.1 : -0.8; else if (w[0] < body(p)) { S.v = nz > 0 ? (w[2] < 0.14 ? 0.2 : -1.2) : -0.6; if (w[2] > 0.16 && f < 0.17) S.v -= 1.3; } else { S.v = 0.9; if (s > 0.18 && s < 0.34 && noise(u * 9, p[2] * 9 + s * 9, 963) > 0.5) S.v = -1; if (s < -0.62) S.v = -2.4; }
  } });
  const feet = [-1, 1].map((q, i) => { const k = LEGS[i], b = cos(c0), d = sin(c0), g = (x: number, z: number): V => [x * b + z * d, 0, -x * d + z * b], hip: V = [-0.12 + 0.06 * k, q * 0.08, -0.15], knee = g(-0.1, -0.36), foot = g(0.02, -0.62), f: V = [0.02 + (foot[0] - 0.02) * k, q * 0.1, -0.42 + (foot[2] + 0.42) * k], kn: V = [(hip[0] + f[0]) / 2 + (knee[0] - (hip[0] + f[0]) / 2) * k, q * 0.09, (hip[2] + f[2]) / 2 + (knee[2] - (hip[2] + f[2]) / 2) * k], t1 = g(0.17, -0.64), t2 = g(0.15, -0.64); return { hip, kn, f, a: [0.15 + (t1[0] - 0.15) * k, q * 0.14, -0.45 + (t1[2] + 0.45) * k] as V, b: [0.13 + (t2[0] - 0.13) * k, q * 0.05, -0.47 + (t2[2] + 0.47) * k] as V }; });
  out.push({ f: (x, y, z) => { const p = c(x, y, z), [s, u, h] = p, k = headed(p); return mn(mx(capsule(...k, [0.6, 0, 0.17], [0.88, 0, 0.13 + 0.05 * GAPE], 0.062, 0.045), ab(u) - 0.05), capsule(...k, [0.88, 0, 0.13 + 0.05 * GAPE], [0.92, 0, 0.03 + 0.05 * GAPE], 0.045, 0.012), capsule(...k, [0.6, 0, 0.09], [0.82 - 0.04 * GAPE, 0, 0.0 - 0.17 * GAPE], 0.035, 0.02), ...feet.map((q) => mn(capsule(s, u, h, q.hip, q.kn, 0.028, 0.026), capsule(s, u, h, q.kn, q.f, 0.026, 0.024), capsule(s, u, h, q.f, q.a, 0.026, 0.012), capsule(s, u, h, q.f, q.b, 0.026, 0.012)))); }, m: GILT, ...id, paint: () => { S.v = 0; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = headed(c(x, y, z)); return hy(s - 0.57, ab(u) - 0.1, h - 0.2) - 0.042; }, m: EYE, ...id, paint: () => { S.glow = 5; } });
  // (A NOOSE OF OLD NET about its neck, a cork and an end of rope blown back from it)
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); let d = hy(hy(u, (h - 0.1) * 0.95) - 0.155, s - 0.33 + 0.25 * h) - 0.032; const L: V[] = [[0.28, 0.05, -0.08], [0.1, 0.14, -0.42], [-0.18, 0.18, -0.66], [-0.5, 0.2, -0.7]]; for (let i = 0; i < 3; i++) d = mn(d, capsule(s, u, h, L[i], L[i + 1], 0.026, 0.024)); return d; }, m: ROPE, ...id, paint: () => { S.v = 0.6; } });
  out.push({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s + 0.55) - 0.1, hy(u - 0.2, h + 0.7) - 0.09); }, m: CHITIN, ...id, paint: () => { S.v = 0.9; } });
  return out.map(quick);
}

/** The enemy's edge round them, and how clear it is. */
export const RIMMED: RGB = [0xff, 0x4f, 0x8a], RIM_CLEAR = 110;
/** (which numbers are sand's: what lies about them has no enemy's edge, but for the eel's own heap) */
export const isSand = (n: number): boolean => n >= A.rowOf(SAND, 0) && n < A.rowOf(SAND, 0) + 9;
