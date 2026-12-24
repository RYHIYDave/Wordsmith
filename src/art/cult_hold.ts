// THE CULT'S HOLD, made solid (behind THINGS_ANEW, off): THE HALL behind every stronghold's gate, one bake for all floors (its stone takes the tone of the
// floor one came from: godot/scripts/cult_hall.gd TONES), and THE GATE at the edge of an endless level with its altar, brazier and banner
// (tools/godot_last_things.ts). One hand, one light of its own: PINK FIRE in iron, violet and indigo between.
//   THE HALL (17 by 19 tiles, today's map to the tile): an old vault the cult has taken. Its far walls stand whole, 3.6 high, with the stumps of the
//     vault's ribs; the near ones are cut off low. Barred mouths in them, out of which they come; the cult's hangings, chains, stakes, stacked bones.
//     In the middle the slab where words are burned, four channels out of it to the four braziers, ash. The floor between is free and plain.
import * as A from './solid/world';
import { faceBox, onFace } from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
export type Put = Parameters<typeof A.add>[0];
const mx = Math.max, mn = Math.min, ab = Math.abs;
const ramp = (...c: string[]): RGB[] => c.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB);
export const STONE = 0, IRON = 1, WOOD = 2, CLOTH = 3, BONE = 4, ASH = 5, FIRE = 6, DARK = 7, PAVE = 8;
const STUFFS: Stuff[] = [
  { tones: ramp('#0c0a20', '#15122f', '#211c42', '#302a56', '#433b6a', '#5a507e', '#756a92', '#9488a6', '#b8aabc'), warm: true },
  { tones: ramp('#08081a', '#0f1026', '#191b36', '#272a48', '#3a3e5c', '#525674', '#72768e', '#9a9cac', '#cfccd0'), warm: true },
  { tones: ramp('#0e0818', '#1a1024', '#2a1a30', '#3e263a', '#563644', '#70484c', '#8c6054', '#a87e64', '#caa582'), warm: true },
  { tones: ramp('#0e0824', '#190e38', '#27164e', '#381f64', '#4b2c78', '#613c8a', '#7a529c', '#9a72b0', '#c0a0c8'), warm: true },
  { tones: ramp('#1a1434', '#2e2648', '#463c5c', '#62566e', '#827480', '#a29490', '#c2b4a0', '#ded0b2', '#f6ecd0'), warm: true },
  { tones: ramp('#120e26', '#201a36', '#302846', '#443a58', '#5c506a', '#786a7e', '#968894', '#b4a8ae', '#d6cccc'), warm: true },
  { tones: ramp('#2a0626', '#560a3c', '#8c1050', '#c41a62', '#ee3276', '#ff5c8c', '#ff92a4', '#ffc8c0', '#fff2e4') },
  { tones: ramp('#04030c', '#070514', '#0a081c', '#0e0b24', '#130f2c', '#181334', '#1e183c', '#251d44', '#2c234c') },
  { tones: ramp('#0c0a20', '#15122f', '#211c42', '#302a56', '#433b6a', '#5a507e', '#756a92', '#9488a6', '#b8aabc'), warm: true },
];
/** The pink fire on whatever it falls on. */
const PINK = ramp('#1e0830', '#3a0c42', '#5e1252', '#8a1c60', '#b82c6c', '#e04a7c', '#f87a90', '#ffaea8', '#ffe2d0');
/** WHAT THE FIRE DOES TO THE PAVING: violet, and dark. (A pink field on the ground means "get out" in this game: the fire is pink, the floor under it never.) */
const DUSK = ramp('#12092a', '#1c0f3c', '#29154c', '#381c5c', '#4a266c', '#5e327c', '#76428c', '#92589c', '#b47cb0');
const paved = (base: RGB[], w: number, i: number): RGB => { const t = mx(0, i - [0, 0.6, 1][w]), a = Math.floor(t), b = mn(8, a + 1), k = [0, 0.38, 0.66][w]; return [0, 1, 2].map((n) => Math.round((base[a][n] * (1 - t + a) + base[b][n] * (t - a)) * (1 - k) + DUSK[i][n] * k)) as RGB; };
export const colours = (): void => { A.colours(STUFFS, PINK, (c) => c); for (const w of [0, 1, 2]) for (let i = 0; i < 9; i++) A.NIGHT[A.rowOf(PAVE, w) + i] = paved(STUFFS[PAVE].tones, w, i); };

/** The cult's mark, a skull: below 0 inside, on a face (u across, z up, `s` half its height); its eyes and its mouth are out of it. */
export function mark(u: number, z: number, s: number): number {
  const a = ab(u) / s, t = z / s;
  const head = Math.hypot(a / 0.72, (t - 0.28) / 0.7) - 1, jaw = mx(a - 0.42 + mx(0, -t) * 0.12, -t - 0.95, t - 0.1);
  const eye = Math.hypot((a - 0.3) / 0.2, (t - 0.12 - (a - 0.3) * 0.5) / 0.24) - 1, nose = mx(a - 0.09 + (t + 0.2) * 0.3, ab(t + 0.2) - 0.12), mouth = mx(a - 0.24, ab(t + 0.62) - 0.14 - 0.03 * Math.cos(a * 40));
  return mx(mn(head * 0.7, jaw), -eye * 0.2, -nose, -mouth) * s;
}
/** Dressed stone in courses 0.29 high, blocks 0.55 to 0.95 long. */
function courses(u: number, z: number, seed: number): void {
  const r = Math.floor(z / 0.29 + 40), fz = z / 0.29 + 40 - r, off = h2(r, seed, 3) * 0.7, w = 0.75, c = Math.floor((u + off) / w + 90), j = (h2(c, r, 5) - 0.5) * 0.18, fu = (u + off) - (c - 90) * w - j;
  const q = h2(c, r, 7), e = mn(mn(ab(fu), ab(fu - w)) , mn(fz, 1 - fz) * 0.29);
  S.v += q < 0.12 ? -0.7 : q > 0.9 ? 0.6 : (q - 0.5) * 0.3;
  if (e < 0.02) S.v -= 1.1; else if (fz > 0.84) S.v += 0.5;
}
const ARMS = [[3.5, 3.5], [13.5, 3.5], [3.5, 10.5], [13.5, 10.5]], SX = 8.5, SY = 6.5;
/** How near the channels that run from the slab to the braziers a place is, and how far along. */
function channel(x: number, y: number): [number, number] {
  let d = ab(Math.hypot(x - SX, y - SY) - 1.45), t = 0.2;
  for (const [a, b] of ARMS) {
    const mid = b, k = a < SX ? -1 : 1, h = b < SY ? -1 : 1; // (out to the ring, then square to the brazier, as masons cut)
    const e1 = Math.hypot(x - SX, y - SY) < 1.45 ? 9 : mn(mx(ab(y - (SY + h)) , mx(0, (x - SX) * k < 1.0 ? 9 : 0, (x - a) * k)), mx(ab(x - a), mx(0, (y - SY - h) * h < 0 ? 9 : 0, (y - mid) * h)));
    if (e1 < d) { d = e1; t = mn(1, Math.hypot(x - SX, y - SY) / 6); }
  }
  return [d, t];
}
const SKIN: Skin = {
  water: DARK, mist: DARK, worked: [STONE, DARK, PAVE], crisp: true, fineRim: true, fine: true, kerb: true, clean: true,
  floor: (x, y) => {
    S.m = PAVE;
    // (paving: rows half a tile deep, slabs a half, one and one and a half long; joints end in a T)
    const r = Math.floor(y * 2), fy = y * 2 - r;
    let u = x + h2(r, 1, 21) * 0.5, c = 0, w = 0.5;
    u = u + 4;
    for (;; c++) { w = [0.5, 1, 1, 1.5][Math.floor(h2(c, r, 22) * 4)]; if (u < w) break; u -= w; }
    const q = h2(c, r, 23), e = mn(u, w - u, fy / 2, (1 - fy) / 2);
    S.v = 1.0 + (q < 0.1 ? -0.7 : q > 0.93 ? 0.5 : (q - 0.5) * 0.35);
    if (e < 0.018) S.v -= 1.0; else if (mn(u, fy / 2) < 0.045) S.v += 0.4;
    // (the light goes stone by stone, and from stone to stone unevenly, so that its edge is torn; close under a bowl one in eight is really bright)
    const cx = x - u + w / 2, cy = (r + 0.5) / 2, near = mn(...ARMS.map(([a, b]) => Math.hypot(cx - a, cy - b))), tear = 1 + 0.75 * (h2(c, r, 24) - 0.4);
    S.cx = cx; S.cy = cy;
    { let k = 0; for (const [a, b] of ARMS) if (Math.hypot(cx - a, cy - b) === near) k = b === undefined ? 0 : 1, (S.cx = a + (cx - a) * tear), (S.cy = b + (cy - b) * tear); void k; }
    if (near < 1.5 && h2(c, r, 25) < 0.16) S.v += 1.7;
    const [d, t] = channel(x, y);
    if (d < 0.055) { S.m = ASH; S.v = -2.1; if (Math.hypot(x - SX, y - SY) < 0.8 && noise(x * 7, y * 7, 3) > 0.42) { S.m = FIRE; S.glow = 1.6 + 1.6 * noise(x * 5, y * 5, 4); } }
    else if (d < 0.085) S.v += 0.6;
    // (ash blown out round the slab and in the corners, thin tongues of it)
    const far = Math.hypot(x - SX, y - SY), n = noise(x * 2.1, y * 2.1, 8);
    if (S.glow < 0 && far < 1.35 && n * 1.5 > far - 0.25) { S.m = ASH; S.v = 0.2 + (noise(x * 9, y * 9, 9) > 0.62 ? 0.6 : 0); }
  },
  stone: (_x, y, z, u, _nx, _ny, nz, what) => {
    S.m = STONE;
    if (what === 1 && z < -0.02) { S.v = -0.8; return; }
    if (nz > 0.75) { if (what === 2 && z < 1) S.m = PAVE; S.v = what === 2 ? (z < 1 ? -2.6 : z < 3 ? -1.3 : -2.4) : 0.2; return; }
    if (!Number.isNaN(u)) courses(u, z, what === 2 ? 1 : Math.floor(y));
    if (what === 2) S.v -= mx(0, z - 1.6) * 0.55; // (up into the dark)
  },
  other: (m, x, y, z, nz) => {
    if (m === WOOD) S.v = (noise(x * 3 + z * 0.7, y * 3, 2) > 0.62 ? -0.6 : 0) + (nz > 0.7 ? 0.5 : 0);
    if (m === IRON) { S.gloss = 0.7; S.v = 0.1; }
    if (m === ASH) S.v = noise(x * 6, y * 6, 3) > 0.6 ? 0.5 : 0;
    if (m === FIRE) S.glow = 3.6 + 3.2 * noise(x * 8, y * 8 + z * 5, 6);
    if (m === BONE) S.v = 0.3;
  },
  ripple: () => 0, within: () => false,
  foot: (k) => (k > 0.16 ? -1 : k > 0.08 ? 1 : 9),
};
const put = (f: F3, m: Put['m'], b: number[], stand = false, d?: number, more: Partial<Put> = {}): void => { A.add({ f, m, box: b, stand, d, ...more }); };

// ---- the pieces both the hall and the gate are made of: told in (u along, w out, z up) ----
/** Cloth that hangs from a pole: folds down it, a torn hem, the cult's mark in bone on it. */
export const hanging = (c: number, half: number, z0: number, z1: number, s: number): F3 => (u, w, z) => {
  const g = u - c, fold = 0.045 * Math.sin((g / half) * 9 + s) + 0.02 * Math.sin(z * 3 + s), n = Math.floor((g / half + 1) * 3.5), tear = z0 + 0.42 * h2(n, s, 4) * (1 - ab(g) / half * 0.3) + 0.25 * ab(((g / half + 1) * 3.5) % 1 - 0.5);
  return mn(mx(ab(g) - half + 0.03 * Math.sin(z * 4 + s), ab(w - 0.12 - fold) - 0.03, tear - z, z - z1) * 0.7, mx(oct(w - 0.12, z - z1, 0.055), ab(g) - half - 0.14));
};
export const hangingStuff = (c: number, half: number, z0: number, z1: number, s: number): F3 => (u, _w, z) => {
  if (z > z1 - 0.06) return WOOD;
  return mark(u - c, z - (z0 + z1) / 2 - 0.12 * (z1 - z0), mn(half * 0.8, s)) < 0 ? BONE : CLOTH;
};
const foldsV = (c: number, half: number, s: number): F3 => (u) => (S.m === BONE ? 0.25 : 0.9) * Math.cos(((u - c) / half) * 9 + s) - 0.1;
/** Bars in a mouth: posts of iron and two rails. */
const bars = (c: number, half: number, top: number, w0: number): F3 => (u, w, z) => mn(mx(oct(((u - c) / 0.24 + 40.5) % 1 * 0.24 - 0.12, w - w0, 0.034), ab(u - c) - half, z - top), mx(ab(u - c) - half, ab(w - w0) - 0.05, mn(ab(z - 0.5), ab(z - 1.25)) - 0.045));
/** A skull, chin to the front (w). */
const skull = (u: number, w: number, z: number, r: number): number => { const e = Math.hypot(u, w * 0.92, z) - r; return mx(mn(e, box(u, w, z, 0, r * 0.55, -r * 0.85, r * 0.5, r * 0.4, r * 0.42)), -(Math.hypot(ab(u) - r * 0.42, w - r * 0.95, z + r * 0.05) - r * 0.33)) * 0.8; };
/** A stake: hewn round, sharpened, leaning. */
const stake = (x: number, y: number, z: number, a: number[], b: number[], r: number): number => { const t = mn(1, mx(0, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) + (z - a[2]) * (b[2] - a[2])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2))); return capsule(x, y, z, a, b, r, r) + mx(0, t - 0.78) * r * 4.6; };
/** THE BRAZIER: a bowl of plates on three bowed legs, a ring of spikes, coals; (0, 0) its middle, 1.05 high. */
export const brazier: F3 = (x, y, z) => {
  const r = Math.hypot(x, y), o = oct(x, y, 0);
  let d = mx(o - 0.2 - mx(0, z - 0.66) * 0.62, 0.66 - z, z - 0.98, -mx(o - 0.15 - mx(0, z - 0.66) * 0.62, 0.8 - z)) * 0.75;
  d = mn(d, mx(ab(o - 0.4) - 0.035, ab(z - 0.96) - 0.04));
  for (let i = 0; i < 3; i++) { const a = 0.5 + (i * 6.2832) / 3, c = Math.cos(a), s = Math.sin(a); d = mn(d, capsule(x, y, z, [c * 0.2, s * 0.2, 0.7], [c * 0.13, s * 0.13, 0.4], 0.045, 0.04), capsule(x, y, z, [c * 0.13, s * 0.13, 0.4], [c * 0.36, s * 0.36, 0.02], 0.04, 0.05)); }
  d = mn(d, mx(ab(r - 0.15) - 0.03, ab(z - 0.4) - 0.03));
  for (let i = 0; i < 8; i++) { const a = (i * 6.2832) / 8, c = Math.cos(a) * 0.42, s = Math.sin(a) * 0.42; d = mn(d, capsule(x, y, z, [c, s, 0.95], [c * 1.16, s * 1.16, 1.14], 0.035, 0.006)); }
  return mn(d, mx(r - 0.33, ab(z - 0.86) - 0.07 - 0.05 * noise(x * 14, y * 14, 5)) * 0.7);
};
export const brazierStuff: F3 = (x, y, z) => (Math.hypot(x, y) < 0.335 && z > 0.78 && z < 1 ? FIRE : IRON);

/** THE HALL. */
export const HALL: Layout = (() => {
  const w = 17, h = 19, tiles: number[] = [], walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = (x > 1 && x < 15 && y > 1 && y < 13) || (x > 6 && x < 10 && y > 12 && y < 17); tiles.push(f ? 1 : 2); walk.push(f ? 1 : 0); }
  const none = tiles.map(() => 0);
  return { w, h, tiles, walk, cut: none, height: none, stair: none, doors: [], rooms: [], props: [], stairs: [], ways: {} };
})();
const FULL = 3.6;
export function layHall(): { movers: never[]; more: Record<string, unknown> } {
  A.roof(5.3);
  colours();
  A.begin(HALL, SKIN, 0.6, undefined, (k, i, j) => (k > 6 && (j < 2 || i < 2) ? [FULL + 0.29 * Math.floor(noise(i * 0.7, j * 0.7, 5) * 3), true] : j > 12 && i < 7 && k > 4 ? [0.87, true] : [0.29, true]));
  // the far walls: pilasters with the vault's broken ribs, barred mouths, hangings
  const rib = (face: 'x' | 'y', c: number, s: number): void => {
    const V = onFace(face, 2), out = 0.55 + 0.7 * h2(s, 7);
    put(V((u, w, z) => {
      const a = ab(u - c);
      let q = mx(a - 0.17, w - 0.2, -w - 0.1, z - 2.05);
      q = mn(q, mx(a - 0.24, w - 0.3 + mx(0, z - 0.2) * 0.5, -w - 0.1, z - 0.29), mx(a - 0.24 + mx(0, 2.2 - z) * 0.5, w - 0.3 + mx(0, 2.2 - z) * 0.6, -w - 0.1, ab(z - 2.1) - 0.1));
      const t = mx(0, z - 2.15), bow = 0.14 + t * t * 0.55;
      return mn(q, mx(a - 0.12, ab(w - bow) - 0.12, 2.1 - z, z - 3.7 + (w - 0.3) * (h2(s, 8) - 0.3), w - out) * 0.72);
    }), STONE, faceBox(face, 2, c - 0.26, 0, 0, c + 0.26, 1.35, 3.9));
  };
  const mouth = (face: 'x' | 'y', c: number, half: number, sp: number): void => {
    const V = onFace(face, 2), arch = (u: number, z: number): number => (z > sp ? Math.hypot(u - c, z - sp) : ab(u - c)) - half;
    A.carve(V((u, w, z) => mx(arch(u, z), -w - 1.7)), faceBox(face, 2, c - half, -1.7, 0, c + half, 0.2, sp + half));
    put(V((u, w, z) => mx(ab(arch(u, z) - 0.13) - 0.13, w - 0.1, -w - 0.12)), STONE, faceBox(face, 2, c - half - 0.27, 0, 0, c + half + 0.27, 0.11, sp + half + 0.27), false, undefined, { v: V((u, _w, z) => (z > sp ? (ab(((Math.atan2(z - sp, u - c) / 0.39 + 20) % 1) - 0.5) > 0.44 ? -1.2 : 0.4) : 0.3)) });
    put(V((u, w, z) => mx(bars(c, half, sp + half, 0)(u, w, z), arch(u, z))), IRON, faceBox(face, 2, c - half, -0.06, 0, c + half, 0.06, sp + half));
    put(V((u, w, z) => mx(arch(u, z), ab(w + 0.9) - 0.05)), DARK, faceBox(face, 2, c - half, -0.95, 0, c + half, -0.85, sp + half), false, undefined, { v: () => -3 });
  };
  const cloth = (face: 'x' | 'y', c: number, half: number, z0: number, z1: number, s: number, size = 9): void => {
    const V = onFace(face, 2);
    put(V(hanging(c, half, z0, z1, s)), V(hangingStuff(c, half, z0, z1, size)), faceBox(face, 2, c - half - 0.15, 0, z0 - 0.05, c + half + 0.15, 0.24, z1 + 0.06), false, undefined, { v: V(foldsV(c, half, s)) });
  };
  for (const [i, c] of [2.4, 5.95, 11.05, 14.6].entries()) rib('y', c, i);
  for (const [i, c] of [2.4, 5.6, 9.4, 12.6].entries()) rib('x', c, i + 9);
  mouth('y', 4.2, 0.95, 1.05); mouth('y', 12.8, 0.95, 1.05); mouth('x', 7.5, 1.1, 1.0);
  cloth('y', 8.5, 1.55, 0.5, 3.3, 1);
  cloth('y', 4.2, 0.42, 2.25, 3.35, 5); cloth('y', 12.8, 0.42, 2.25, 3.35, 7);
  cloth('x', 4.0, 0.95, 0.75, 3.1, 2); cloth('x', 11.0, 0.95, 0.75, 3.1, 3);
  // chains down from the dark, a hook, a cage's ring; stakes stacked, bones stacked, heads on the stakes
  for (const [face, c, z] of [['y', 6.55, 1.25], ['y', 10.4, 1.7], ['x', 6.1, 1.3], ['x', 8.95, 1.0]] as const) { const V = onFace(face, 2); put(V((u, w, z1) => mn(chain(u, w, z1, [c, 0.26, 3.5], [c, 0.26, z], 0.055), mx(ab(Math.hypot(u - c, z1 - z + 0.12) - 0.11) - 0.03, ab(w - 0.26) - 0.03, z1 - z - 0.02))), IRON, faceBox(face, 2, c - 0.16, 0.12, z - 0.28, c + 0.16, 0.4, 3.5)); }
  const bones = (face: 'x' | 'y', c: number, half: number, top: number, s: number): void => {
    const V = onFace(face, 2);
    put(V((u, w, z) => {
      if (z > top * (1 - 0.35 * ((u - c) / half) ** 2)) return 0.05;
      const r = Math.floor(z / 0.17), k = r % 3 === 2;
      if (k) { const n = Math.round((u - c) / 0.21), h = h2(n, r, s); return mx(skull(u - c - n * 0.21, w - 0.2 - 0.05 * h, z - r * 0.17 - 0.09, 0.1), ab(u - c) - half); }
      const n = Math.floor((u - c) / 0.115), h = h2(n, r, s), q = Math.hypot(u - c - (n + 0.5) * 0.115, z - (r + 0.5) * 0.17 + (n & 1 ? 0.03 : -0.03));
      return mx(q - 0.052 - (w > 0.26 + 0.06 * h ? 0.018 : 0), w - 0.33 - 0.07 * h, -w, ab(u - c) - half) * 0.8;
    }), BONE, faceBox(face, 2, c - half - 0.1, 0, 0, c + half + 0.1, 0.45, top + 0.12), false, undefined, { v: V((u, _w, z) => (h2(Math.floor(u / 0.115), Math.floor(z / 0.17), s) - 0.6) * 1.1) });
  };
  bones('x', 3.55, 0.75, 0.62, 3); bones('x', 11.5, 0.75, 0.82, 4); bones('y', 6.75, 0.5, 0.6, 5);
  const stakes = (face: 'x' | 'y', c: number, n: number, s: number): void => {
    const V = onFace(face, 2);
    for (let i = 0; i < n; i++) { const u0 = c + (i - n / 2) * 0.2, h = 1.35 + 0.5 * h2(i, s); put(V((u, w, z) => stake(u, w, z, [u0, 0.4, 0], [u0 + (h2(i, s, 2) - 0.5) * 0.4, 0.1, h], 0.06)), WOOD, faceBox(face, 2, u0 - 0.35, 0, 0, u0 + 0.35, 0.5, h + 0.08)); }
  };
  stakes('y', 10.35, 4, 1); stakes('x', 9.0 + 3.95, 0, 2);
  // the slab, its hollow of embers, the ash raked out of it
  put((x, y, z) => { const a = x - SX, b = y - SY, o = oct(a, b, 0); return mx(o - 0.48 + (z > 0.13 ? 0.07 : 0), z - 0.42, -mx(o - 0.3, 0.3 - z)); }, (x, y, z) => (oct(x - SX, y - SY, 0) < 0.302 && z < 0.4 ? FIRE : STONE), [SX - 0.5, SY - 0.5, 0, SX + 0.5, SY + 0.5, 0.42], true, SX + SY);
  for (const [X, Y, r] of [[7.6, 7.35, 0.42], [9.55, 5.6, 0.36], [14.4, 12.35, 0.5], [2.6, 12.4, 0.55], [14.5, 2.6, 0.45]]) put((x, y, z) => (Math.hypot(x - X, y - Y, z * 2.1) - r + 0.1 * noise(x * 5, y * 5, 3)) * 0.6, ASH, [X - r, Y - r, 0, X + r, Y + r, r * 0.5]);
  // the braziers, their light
  for (const [X, Y] of ARMS) {
    put((x, y, z) => brazier(x - X, y - Y, z), (x, y, z) => brazierStuff(x - X, y - Y, z), [X - 0.52, Y - 0.52, 0, X + 0.52, Y + 0.52, 1.16], true, X + Y, { lampSafe: true });
    A.lamp(X, Y, 1.7, 7.5, 0.92, { fall: 4.2 });
  }
  A.lamp(SX, SY, 0.62, 3.2, 0.5, { fall: 1.0, dark: true });
  // (a pair of small fires at the way in, on the hallway's far wall)
  { const X = 7.2, Y = 15; put((x, y, z) => mn(mx(oct(x - X, y - Y, 0.09 + mx(0, z - 0.95) * 0.5), ab(z - 1.05) - 0.12), capsule(x, y, z, [7.0, Y, 0.8], [X, Y, 0.95], 0.03, 0.03)), IRON, [7, Y - 0.16, 0.76, X + 0.17, Y + 0.16, 1.18], false, undefined, { lampSafe: true }); A.lamp(X, Y, 1.25, 4.2, 0.8, { fall: 1.8 }); }
  A.seal();
  return { movers: [], more: {} };
}

// ---- the gate ----
/** Whether what is asked is told in a wall along y (its x and y changed about). */
export const across = (p: Put): Put => { const [a, b, c, d, e, f] = p.box, s = (q: F3): F3 => (x, y, z) => q(y, x, z); return { ...p, f: s(p.f), m: typeof p.m === 'number' ? p.m : s(p.m), v: p.v && s(p.v), paint: p.paint && ((x, y, z) => p.paint!(y, x, z, 0, 0, 0)), box: [b, a, c, e, d, f] }; };
/**
 * THE CULT'S GATE, one for every floor: it is no house. The place's own wall broken open, and what they drove into the breach to hold it: two great posts, two
 * baulks across, struts rammed slantwise into the ground, iron over the joints, chains that hold the torn stone together, sharpened stakes about its feet;
 * their hangings; and between the posts a door of plates with their mark burning in it. (0, 0): the middle of the doorway's back edge, u along the wall, w out of it.
 * `flick` 0 to 3: how the mark burns; `open`: the door's leaves are gone in, the dark behind.
 */
export function gate(open: boolean, flick: number, at: number): Put[] {
  const O: Put[] = [], T = at;
  const p = (f: F3, m: Put['m'], b: number[], more: Partial<Put> = {}): void => { O.push({ f: (x, y, z) => f(x - T, y - T, z), m: typeof m === 'number' ? m : (x, y, z) => m(x - T, y - T, z), box: [b[0] + T, b[1] + T, b[2], b[3] + T, b[4] + T, b[5]], stand: true, d: 2 * T, ...more, v: more.v && ((x, y, z) => more.v!(x - T, y - T, z)) }); };
  // the torn wall: courses gone in steps toward its ends, loose blocks at its foot
  // (column by column, each a box of its own, so that a step is a clean step; its ends are toothed as courses are)
  const top = (k: number): number => 0.29 * Math.round((3.4 - mx(0, ab(k + 0.5) - 3) * 0.36 - 0.75 * h2(k, 5, 11)) / 0.29);
  const wide = (u: number, z: number): number => { const r = Math.floor(z / 0.29); let e = 9; for (let q = r - 1; q <= r + 1; q++) e = mn(e, mx(ab(u) - 2.6 - (h2(q, u < 0 ? 1 : 2, 12) > 0.5 ? 0.27 : 0), ab(z - (q + 0.5) * 0.29) - 0.145)); return e; };
  p((u, w, z) => { let d = 9; const k = Math.floor(u / 0.45); for (let q = k - 1; q <= k + 1; q++) d = mn(d, mx(ab(u - (q + 0.5) * 0.45) - 0.226, z - top(q))); return mx(d, wide(u, z), w - 0.62, -w - 0.75, -mx(ab(u) - 1, z - 2.15)); }, STONE, [-2.9, -0.75, 0, 2.9, 0.62, 3.5], { v: (u, w, z) => { const f = ab(w - 0.62) < 0.02 ? u : w; return ab((((f + h2(Math.floor(z / 0.29), 3, 4)) / 0.7 + 60) % 1) - 0.5) > 0.472 || (z / 0.29) % 1 < 0.07 ? -1.2 : (h2(Math.floor((f + h2(Math.floor(z / 0.29), 3, 4)) / 0.7 + 60), Math.floor(z / 0.29), 5) - 0.5) * 1.1; } });
  for (const [x, y, r, s] of [[-2.5, 1.0, 0.2, 1], [2.45, 1.05, 0.22, 2], [-2.95, 0.7, 0.15, 3], [2.9, 0.75, 0.13, 4]]) { const c = Math.cos(s), q = Math.sin(s); p((u, w, z) => { const a = (u - x) * c + (w - y) * q, b = -(u - x) * q + (w - y) * c; return mx(ab(a) - r * 1.3, ab(b) - r * 0.8, z - r * 1.2 + a * 0.2); }, STONE, [x - r * 1.6, y - r * 1.6, 0, x + r * 1.6, y + r * 1.6, r * 1.5]); }
  // the posts and the baulks
  for (const s of [-1, 1]) {
    p((u, w, z) => mx(taper(u - s * 1.2, w - 0.78, z, 0, 3.9, 0.21, 0.21, 0.86), z - 3.9 + ab(u - s * 1.2) * 3 + ab(w - 0.78) * 2) * 0.8, WOOD, [s * 1.2 - 0.22, 0.56, 0, s * 1.2 + 0.22, 1, 3.9]);
    for (const z0 of [0.45, 1.5, 2.95]) p((u, w, z) => mx(ab(u - s * 1.2) - 0.235, ab(w - 0.78) - 0.235, ab(z - z0) - 0.085), IRON, [s * 1.2 - 0.24, 0.54, z0 - 0.09, s * 1.2 + 0.24, 1.02, z0 + 0.09], { v: (u, _w, z) => (ab((((u - s * 1.2) / 0.16 + 10.5) % 1) - 0.5) < 0.17 && ab(z - z0) < 0.03 ? 1.4 : 0) });
    // a strut rammed slantwise against it from outside
    p((u, w, z) => mx(stake(u, w, z, [s * 2.35, 1.75, -0.05], [s * 1.3, 0.85, 2.5], 0.125)), WOOD, [mn(s * 2.6, s * 1.1), 0.6, 0, mx(s * 2.6, s * 1.1), 1.95, 2.7]);
    // chains from the post into the torn stone, taut
    p((u, w, z) => mn(chain(u, w, z, [s * 1.3, 0.8, 3.0], [s * 2.35, 0.64, 1.9], 0.06), mx(ab(Math.hypot(u - s * 2.38, z - 1.86) - 0.11) - 0.035, ab(w - 0.66) - 0.05)), IRON, [mn(s * 1.2, s * 2.55), 0.5, 1.7, mx(s * 1.2, s * 2.55), 0.95, 3.1]);
    // stakes about its feet, one with a head on it
    for (const [i, [a, b, c, d, h]] of [[1.75, 1.35, 1.95, 1.75, 1.0], [2.75, 1.3, 3.1, 1.65, 0.95], [2.15, 1.0, 2.2, 1.3, 1.5]].entries()) {
      p((u, w, z) => stake(u, w, z, [s * a, b, -0.05], [s * c, d, h], 0.07), WOOD, [mn(s * a, s * c) - 0.12, b - 0.12, 0, mx(s * a, s * c) + 0.12, d + 0.12, h + 0.1]);
      if (i === 2) p((u, w, z) => skull(u - s * c, w - d, z - h - 0.02, 0.15), BONE, [s * c - 0.2, d - 0.2, h - 0.25, s * c + 0.2, d + 0.24, h + 0.18]);
    }
  }
  p((u, w, z) => mn(mx(ab(z - 2.42 - u * 0.012) - 0.2, ab(w - 0.8) - 0.19, ab(u) - 1.75), mx(ab(z - 3.18 + u * 0.05) - 0.15, ab(w - 0.8) - 0.16, ab(u) - 1.6)), WOOD, [-1.76, 0.6, 2.15, 1.76, 1, 3.45]);
  p((u, w, z) => { const n = Math.round(u / 0.42); return ab(n) > 3 ? 0.3 : capsule(u, w, z, [n * 0.42, 0.98, 2.42], [n * 0.42, 1.2, 2.36], 0.05, 0.008); }, IRON, [-1.4, 0.9, 2.28, 1.4, 1.24, 2.5]);
  // their hangings, on the wall either side of the posts and one over the door
  for (const [c, h, a, b, s] of [[0, 0.62, 2.62, 3.75, 2]] as const) p((u, w, z) => hanging(c, h, a, b, s)(u, w - 0.9, z), (u, w, z) => hangingStuff(c, h, a, b, 0.46)(u, w - 0.9, z), [c - h - 0.15, 0.88, a - 0.05, c + h + 0.15, 1.14, b + 0.06], { v: foldsV(c, h, s) });
  for (const s of [-1, 1]) { const c = s * 1.98, h = 0.42, V = hanging(c, h, 0.75, 2.75, s + 3); p((u, w, z) => V(u, w - 0.6, z), (u, w, z) => hangingStuff(c, h, 0.75, 2.75, 0.4)(u, w - 0.6, z), [c - h - 0.15, 0.6, 0.7, c + h + 0.15, 0.84, 2.82], { v: foldsV(c, h, s + 3) }); }
  // the door
  if (!open) {
    p((u, w, z) => mx(ab(u) - 1, ab(w - 0.45) - 0.08 - (ab(ab(u) - 0.5) < 0.05 || ab(z - 1.1) < 0.06 ? 0.035 : 0), z - 2.2), (u, _w, z) => (mark(u, z - 1.12, 0.82) < 0.0 ? FIRE : IRON), [-1, 0.3, 0, 1, 0.57, 2.2], { v: (u, _w, z) => (ab(((u / 0.25 + 40) % 1) - 0.5) > 0.4 && ab(((z / 0.25 + 40) % 1) - 0.5) > 0.4 ? 1.2 : ab(u) < 0.025 ? -2 : -0.4),
      paint: (x, y, z) => { const u = x - T, m = mark(u, z - 1.12, 0.82); if (S.m === FIRE) S.glow = mx(2, mn(8, 4.2 + 6 * mn(0.5, -m * 5) + 2.6 * (noise(u * 6 + flick * 3.1, z * 4 - flick * 1.7, 7) - 0.5))); else if (m < 0.09) { S.m = FIRE; S.glow = 1.2; } void y; } });
  } else p((u, w, z) => mx(ab(u) - 1, ab(w + 0.3) - 0.05, z - 2.2), DARK, [-1, -0.36, 0, 1, -0.24, 2.2], { v: () => -4 });
  return O;
}
/** THE ALTAR OF THE WORDS: a block of the place's stone laid on two others, bound in iron, three hollows burnt into it, their mark on its face. Along u, 1.7 long. */
export const HOLLOWS = [-0.52, 0, 0.52];
export function altar(at: number): Put[] {
  const f: F3 = (x, y, z) => {
    const u = x - at, w = y - at;
    let d = mx(ab(u) - 0.86, ab(w) - 0.34, ab(z - 0.62) - 0.17);
    for (const h of HOLLOWS) d = mx(d, -(mx(oct(u - h, w, 0.17), 0.66 - z)));
    d = mn(d, mx(ab(ab(u) - 0.55) - 0.2, ab(w) - 0.27, z - 0.46), mx(ab(u) - 0.94, ab(w) - 0.42, z - 0.1));
    return mn(d, mx(ab(ab(u) - 0.3) - 0.045, ab(w) - 0.37, ab(z - 0.62) - 0.2, -mx(ab(w) - 0.33, z - 0.785)));
  };
  return [{ f, m: (x, y, z) => { const u = x - at, w = y - at; return HOLLOWS.some((h) => oct(u - h, w, 0) < 0.172) && z > 0.6 && ab(w) < 0.3 && z < 0.785 ? ASH : ab(ab(u) - 0.3) < 0.046 && z > 0.41 ? IRON : w > 0.3 && mark(u, z - 0.6, 0.17) < 0 ? BONE : STONE; }, box: [at - 0.95, at - 0.43, 0, at + 0.95, at + 0.43, 0.83], stand: true, d: 2 * at }];
}
/** THEIR BANNER in the ground: a pole that leans, a cross-piece, a long rag with the mark. */
export function banner(at: number, blow: number): Put[] {
  const pole: F3 = (x, y, z) => { const u = x - at, w = y - at; return mn(stake(u, w, z, [0, 0, -0.05], [0.05, 0, 3.05], 0.06), capsule(u, w, z, [-0.42, 0.07, 2.66], [0.5, 0.07, 2.72], 0.045, 0.045)); };
  const rag: F3 = (x, y, z) => { const u = x - at - 0.04, w = y - at - 0.1, k = mx(0, 2.6 - z); return hanging(0, 0.4, 0.95, 2.66, 2)(u + 0.05 * k * Math.sin(blow * 1.571), w + 0.12 - 0.05 * k * Math.sin(k * 2.6 - blow * 1.571), z); };
  return [{ f: pole, m: WOOD, box: [at - 0.5, at - 0.1, 0, at + 0.6, at + 0.2, 3.1], stand: true, d: 2 * at },
    { f: rag, m: (x, _y, z) => hangingStuff(0, 0.4, 0.95, 2.66, 0.36)(x - at - 0.04 + 0.05 * mx(0, 2.6 - z) * Math.sin(blow * 1.571), 0, z), v: (x) => foldsV(0, 0.4, 2)(x - at, 0, 0), box: [at - 0.62, at - 0.2, 0.9, at + 0.68, at + 0.4, 2.7], stand: true, d: 2 * at + 0.01 }];
}
/** The brazier as a thing by itself. */
export const fireBowl = (at: number): Put[] => [{ f: (x, y, z) => brazier(x - at, y - at, z), m: (x, y, z) => brazierStuff(x - at, y - at, z), box: [at - 0.52, at - 0.52, 0, at + 0.52, at + 0.52, 1.16], stand: true, d: 2 * at }];
/** An empty place under the sky's own light, for things by themselves (`SKIN.sky`: the light falls wherever nothing stands in its way). */
export function studio(): void {
  A.roof(5.3); colours();
  const w = 40, h = 40, tiles = Array(w * h).fill(1), none = Array(w * h).fill(0);
  A.begin({ w, h, tiles, walk: tiles, cut: none, height: none, stair: none, doors: [], rooms: [], props: [], stairs: [], ways: {} }, { ...SKIN, within: undefined, sky: () => 4 } as Skin, 0.6);
  A.seal();
}

// ---- each floor's own stone (its walls' nine tones, read out of its own baked file) ----
export const FLOOR_STONE: Record<number, string> = {
  1: '#16122e #221d44 #312c5e #444178 #5e6096 #8288b6 #aeb4d0 #d8dae2 #f8f5ec',
  2: '#17132c #211e40 #2f2c54 #424066 #585778 #747288 #969296 #c0b9a8 #f4ecd0',
  3: '#180e28 #231536 #301f45 #402b55 #543c68 #705682 #967aa0 #c6aec4 #f0e0e6',
  4: '#15132b #1f1f3a #2b2f47 #3a4352 #4e5a5d #707162 #9c8b66 #caae7a #f0d8a4',
  5: '#101524 #161f31 #1b2637 #2b3b4c #3d4f5b #58666a #7c847e #acac9a #e2dcc4',
  6: '#202646 #2a3658 #3b4b6d #506080 #7a768a #ae988a #d0b796 #ecd6b0 #fcf0d4',
  7: '#1c1932 #2b2643 #3f3650 #57495a #716066 #8f7c77 #b09d90 #d3c4b4 #f0e8dc',
  8: '#22162e #34223a #4a3040 #624044 #7e544a #9c6c54 #bc8a64 #d8aa7c #f0cc9e',
  9: '#1a182e #24223e #322e4e #443e5e #58516a #6a6376 #7c7582 #928c92 #b4b0ac',
  10: '#1b1929 #282534 #38333e #4b4548 #595455 #68625d #797368 #928b7f #b1aba2',
  11: '#12162a #1a203a #242c4c #303a5e #3e4a70 #5c5c74 #7e7076 #a48a7e #ceb092',
  12: '#1b0f20 #2a162a #3e2034 #562d3c #723d42 #94544e #ba7662 #dea484 #f6d8ba',
  13: '#1c1630 #2a203e #3c2c48 #523a4c #6c4c4e #8c6452 #b28662 #d4ae80 #f0d6ae',
  14: '#151430 #1f1f42 #2c2e56 #3d416b #535982 #6f769a #9299b4 #bac0ce #e2e6ea',
  15: '#1b1422 #2b212f #3f323c #57474d #726263 #90827e #b2a69c #d2c8ba #f2ebdc',
  16: '#303056 #42426c #5a5a82 #767292 #968d9e #b6a9a8 #d6c7b6 #eee0c6 #fff7e2',
  17: '#171636 #20204a #2c2e5e #3b3e74 #50558c #6d74a4 #9198bc #b9becf #e2e4ea',
  18: '#20224a #2c305a #3a4069 #4f5682 #717aa2 #9ba4c1 #bcc4d6 #dae0e8 #f3f6f7',
  19: '#12103c #1a1954 #24266c #323786 #444d9e #606cb8 #8896d0 #b8c4e6 #e4eaf6',
  20: '#26263a #36384e #4a4d62 #626577 #7d808c #9a9ba1 #b7b7b9 #d2d2d1 #e8e8e5',
};
/** The paving of the four floors whose spikes are made here. */
export const FLOOR_PAVING: Record<number, string> = {
  2: '#11142c #161f3c #1d2c4c #283e60 #385272 #4e6882 #708694 #a4b0a8 #eceacc',
  6: '#1c2242 #262f50 #2c3a5e #3a4c6d #4c5c7a #9e8e86 #c8b291 #dac59e #e5d2ac',
  10: '#1a1428 #271e36 #372b43 #4a3b50 #584961 #685769 #796975 #918289 #b3a6a9',
  19: '#11133a #171d50 #1f2a68 #2a3a80 #3a4e98 #526ab2 #7690cc #a6bce2 #d8e4f4',
};
const hexes = (s: string): RGB[] => ramp(...s.split(' '));
const lum = (c: RGB): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] + 1;
/** All the hold's colours with the stone of floor `f` in them. `hall`: darker, half of it the hold's own violet; else the gate's: that floor's wall as it is, and what they
 * brought (wood, iron, cloth) in a little of its light. The fire's own colours stay. */
export function tonesOn(f: number, hall: boolean): RGB[] {
  const own = hexes(FLOOR_STONE[f]), out = A.NIGHT.map((c) => [...c] as RGB);
  STUFFS.forEach((s, m) => {
    if (m === FIRE || m === DARK) return;
    for (const w of [0, 1, 2]) {
      const k = [0, 0.3, 0.76][w], stone = m === STONE || m === PAVE || (m === ASH && hall), base = s.tones.map((c, i): RGB => {
        const q = own[i], l = (hall ? lum(c) : (lum(c) + (stone ? 2 : 0) * lum(q)) / (stone ? 3 : 1)) / lum(q), share = stone ? (hall ? 0.62 : 1) : hall ? 0.12 : 0.24;
        return [0, 1, 2].map((n) => Math.min(255, c[n] * (1 - share) + q[n] * l * share)) as RGB;
      }), g = (base[4][0] + base[4][1] + base[4][2]) / 330;
      if (m === PAVE) { base.forEach((_, i) => { out[A.rowOf(m, w) + i] = paved(base, w, i); }); continue; }
      base.forEach((c, i) => { out[A.rowOf(m, w) + i] = [0, 1, 2].map((n) => Math.round(Math.min(255, c[n] * (1 - k) + PINK[i][n] * (0.75 + 0.25 * g) * k))) as RGB; });
    }
  });
  return out;
}
