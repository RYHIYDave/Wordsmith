// FLOOR 17 ANEW, THE MASQUE: ITS STUFFS AND ITS PIECES (made solid: solid/world.ts knows how; masque_anew.ts lays the floor with them).
//   FIRES BEHIND TINTED PANES: in the closed corridor behind each window burns a tripod of fire; its light comes through one colour of glass and lies
//     in tall pointed shapes over floor, people and up the other wall. No candle burns in the seven rooms: only in galleries and card rooms.
//   ONE COLOUR A ROOM, and that colour's own dark: everything in a room, its marble, its gilt, its wood, is of the room's two ramps (ROOM what is hard,
//     CLOTH what is soft). The rows of colours are all there is to change when the clock strikes (godot/scripts/masque_anew.gd).
//   SIZES are today's: slabs half a tile, windows 0.56 wide and 2 high, walls 3.3, furniture as it was.
import * as A from './solid/world';
import type { RGB, Skin, Stuff } from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
type Add = Parameters<typeof A.add>[0];
export const ROOM = 0, CLOTH = 7, FLOOR = 14, WALL = 15, GILT = 16, WOOD = 17, PALE = 18, FLAME = 19, STONE = 20, MIST = 21, RED = 22;
const T = (s: string): RGB[] => s.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB);
/** The seven in the tale's order; each goes down into its own dark: blue black, plum, bottle green, wine, slate, indigo, black violet. */
const SEVEN = [
  '10163c 1a265e 273c80 3651a6 4a6eca 6d95e4 9bbbf1 cadcf9 f3f8ff',
  '1e1036 311b52 4a2970 653a92 8353b4 a578ce c7a2e3 e4ccf2 fbf2ff',
  '0c1d2c 113140 194a4c 24685a 3f9c72 60b07a 98d09a caeabf f3fce6',
  '2c1232 4a1a3e 722a42 a03e38 c85e30 e88a3e f5b464 fbdb9e fff6dc',
  '292a44 414562 5e637e 828498 a6a4ac c8c4c0 e1dcce f2eedf fffdf5',
  '16133e 24205e 383282 5048a6 6e64c6 928adb b7b1ea dad7f6 f7f6ff',
  '181126 261838 362046 4a2446 8e3230 a83a22 d2561e ef8c3c ffd08a',
];
const cloth = (t: RGB[], k: number): RGB[] => t.map((c, i) => {
  if (k === 6) return T('130e20 1d142e 2a1b3c 372044 4a2342 6b2834 9c3a26 d06a30 f4b06a')[i];
  const g = (c[0] + c[1] + c[2]) / 3, d = i < 6 ? 0.88 : 0.97;
  return c.map((v, q) => Math.round(mn(255, mx(6, (g + (v - g) * (k === 4 ? 1 : 1.2)) * d + (q === 2 ? 5 : 0))))) as RGB;
});
/** (the shade's own two tones lie close, so that a floor's working stays quiet) */
const near = (t: RGB[], q = 0.42, q4 = 0.45): RGB[] => { const m = (a: RGB, b: RGB, k: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as RGB; return [t[0], t[1], t[2], m(t[2], t[3], q), m(t[3], t[4], q4), ...t.slice(5)]; };
export const STUFFS: Stuff[] = [
  ...SEVEN.map((s, k) => ({ tones: near(T(s), 0.42, k === 6 ? 0.9 : k === 2 ? 0.9 : 0.45) })),
  ...SEVEN.map((s, k) => ({ tones: near(cloth(T(s), k), 0.6) })),
  /* gallery floor */ { warm: true, tones: T('211c3a 322b50 483f67 61577f 7d7497 9c95b0 beb9c8 dcd9dd f7f5ef') },
  /* gallery wall  */ { warm: true, tones: T('1e1838 2d244c 413663 594b7a 746791 9389ab b5aec3 d5d1da f4f2f2') },
  /* gilt  */ { tones: T('2c1c34 4a2e3a 70483a 976a38 bd8f44 dab25c eed08a f8e8ba fffbea') },
  /* wood  */ { tones: T('1e1430 2e1d38 44293e 5e3a42 7c5048 9c6e58 bc9476 d8bc9e f2e4cf') },
  /* pale  */ { tones: T('2e2848 463f62 645c7e 857e98 a7a1b0 c7c2c6 dfdbd6 f0ede4 fffef8') },
  /* flame */ { steady: true, tones: T('5a1c22 8a2c20 b8481e dc6e22 f29a34 fbbf54 fddc84 fef0ba fffdec') },
  /* stone */ { tones: T('171636 20204a 2c2e5e 3b3e74 50558c 6d74a4 9198bc b9becf e2e4ea') },
  /* mist  */ { tones: T('1a1a3c 23244c 2e305e 3c4072 505688 6c739f 8f96b7 b7bbce e0e2ea') },
  /* wine  */ { tones: T('200f2c 331638 4e1e40 6c2842 8c3a48 ac5a5a c98a7e e2bdac f8ebdf') },
];
/** A torch's own ramp (galleries, card rooms): gold down into wine. */
export const TORCH = T('3a1a30 5e2c34 8a4a2e b46e30 d4964a e8b864 f4d48e fae8b8 fffbe6');

// --- whose ground a place is ---
export type Rect = { x0: number; y0: number; x1: number; y1: number; k: number };
let zone = new Int8Array(0), rects: Rect[] = [], throws: { face: 'x' | 'y'; p: number; c: number }[] = [], spills: { k: number; o: A.Opening }[] = [], taken = new Set<string>();
/** 0 to 6 the seven rooms, 7 a gallery, 8 a card room, 9 a passage; a wall asks the nearest floor. */
export const at = (x: number, y: number): number => {
  const i = Math.floor(x), j = Math.floor(y), k = i < 0 || j < 0 || i >= A.W || j >= A.H ? -1 : zone[j * A.W + i];
  if (k >= 0) return k;
  for (let r = 1; r < 3; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = i + a < 0 || j + b < 0 || i + a >= A.W || j + b >= A.H ? -1 : zone[(j + b) * A.W + i + a]; if (q >= 0) return q; }
  return 7;
};
export function fresh(R: Rect[]): void {
  zone = new Int8Array(A.W * A.H).fill(-1); rects = R; throws = []; spills = []; taken = new Set();
  for (const r of R) for (let j = r.y0; j < r.y1; j++) for (let i = r.x0; i < r.x1; i++) if (zone[j * A.W + i] < 0) zone[j * A.W + i] = r.k;
}
/** What hard, soft, wooden and pale things are made of where they stand. */
const hard = (k: number, v = 0.55, g = 1.0): number => { S.v = v; S.gloss = g; return k < 7 ? ROOM + k : GILT; };
const soft = (k: number, v = 0.3): number => { S.v = v; S.gloss = 0; return k < 7 ? CLOTH + k : RED; };
const wood = (k: number, v = -0.2): number => { S.v = k < 7 ? v - 0.4 : v; S.gloss = 0.5; return k < 7 ? CLOTH + k : WOOD; };
const pale = (k: number, v = 0.7): number => { S.v = v; S.gloss = 0.5; return k < 7 ? ROOM + k : PALE; };

// --- the windows ---
const HALF = 0.28, SILL = 0.62;
/** The three lights of a window: how far each is from its middle, how high. */
export const LANCETS: [number, number][] = [[-0.72, 1.72], [0, 2.14], [0.72, 1.72]];
/** A pointed light: below 0 inside; u across from its middle, b up from its sill. */
export function lancet(u: number, b: number, h: number, half = HALF, bow = 2.5): number {
  const R = half * bow, a = ab(u), up = b - (h - Math.sqrt(R * R - (R - half) ** 2));
  return up > 0 ? mx(hy(a + R - half, up) - R, a - half) : mx(a - half, -b);
}
/** Whether the fire's light comes through there: not where the bars are. */
const comes = (u: number, b: number, h: number, half = HALF): boolean => lancet(u, b, h, half) < -0.012 && ab(b / 0.62 - Math.round(b / 0.62)) * 0.62 > 0.022 * (half / HALF);
/** The light's way from a pointed pane on a wall down to the floor: it falls there in its own picture. */
export function throwFrom(face: 'x' | 'y', p: number, c: number, z: number, h: number, half = HALF): A.Opening {
  const way = (X: number, Y: number): [number, number] => { const k = face === 'y' ? (Y - p) / A.AY : (X - p) / A.AX; return [face === 'y' ? X - A.AX * k - c : Y - A.AY * k - c, k - z]; };
  const e = (k: number): [number, number] => (face === 'y' ? [c + A.AX * k, p + A.AY * k] : [p + A.AX * k, c + A.AY * k]), a = e(z), b = e(z + h);
  const q = face === 'y' ? { x0: a[0] - half, x1: b[0] + half, y0: a[1], y1: b[1] } : { x0: a[0], x1: b[0], y0: a[1] - half, y1: b[1] + half };
  return { ...q, from: [face, p], f: (X, Y) => { const [u, d] = way(X, Y); return comes(u, d, h, half); }, hull: () => false };
}
/** (`low`: the wall is cut away over 1.95 for the eye, and the window with it; its light falls whole) */
export type Window = { face: 'x' | 'y'; p: number; c: number; k: number; low: boolean };
const CUT = 1.93;
/** What is of a low wall's own piece. */
const partOf = (face: 'x' | 'y', p: number, u: number, low: boolean): Partial<Add> => { const i = face === 'y' ? Math.floor(u) : p - 1, j = face === 'y' ? p - 1 : Math.floor(u); return low ? { stand: true, id: j * A.W + i + 1, d: i + j + 1 } : {}; };
/** A WINDOW of one of the seven: three pointed lights, today's size each, in one frame; behind the middle one the tripod's own shape before its fire. */
export function window({ face, p, c, k, low }: Window, light = true): void {
  const F = A.onFace(face, p), M = ROOM + k;
  bay(face, p, c - 1.16, c + 1.16); reveals.push([face === 'y' ? 0 : 1, p, c, k]);
  for (const [o, h] of LANCETS) {
    const m = c + o, inn = (u: number, z: number): number => (low ? mx(lancet(u - m, z - SILL, h), z - CUT) : lancet(u - m, z - SILL, h)), own = partOf(face, p, m, low), B = (g: number, w0: number, w1: number): number[] => A.faceBox(face, p, m - HALF - g, w0, SILL - g, m + HALF + g, w1, SILL + h + g);
    A.carve(F((u, w, z) => mx(inn(u, z), -w - 0.24)), B(0, -0.28, 0.2));
    A.add({ ...own, m: M, v: () => 0.5, box: B(0.1, -0.06, 0.1), f: F((u, w, z) => { const e = inn(u, z); return mx(e - 0.075, -e, w - 0.075, -w - 0.06); }) });
    A.add({ ...own, clear: true, box: B(0, -0.2, -0.12), f: F((u, w, z) => mx(inn(u, z), ab(w + 0.16) - 0.03)), m: (x, y, z) => {
      const u = (face === 'y' ? x : y) - m, b = z - SILL, e = -lancet(u, b, h), q = hy((u + o * 0.5) * 1.3, mx(0, b - 0.75) * 0.7, mx(0, 0.75 - b) * 1.2);
      S.glow = 8.2 - q * 2.1 + 0.8 * (noise(u * 5, b * 3.2, Math.round(c * 9)) - 0.5);
      if (e < 0.03 || ab(b / 0.62 - Math.round(b / 0.62)) * 0.62 < 0.022) S.glow = 3;
      else { const g = ab(ab(((u / 0.28 + b / 0.31 + 40) % 1) - 0.5) - 0.5) * 0.2, g2 = ab(ab(((u / 0.28 - b / 0.31 + 40) % 1) - 0.5) - 0.5) * 0.2; if (mn(g, g2) < 0.012) S.glow -= 0.9; }
      // (the tripod: a bowl on three legs, dark before its own fire)
      if (o === 0 && b < 0.62 && (mx(ab(b - 0.5) - 0.08, ab(u) - 0.17 + (0.58 - b) * 0.4) < 0 || (b < 0.46 && ab(ab(u) - 0.05 - (0.46 - b) * 0.32) < 0.018))) S.glow = 2.2;
      return M;
    } });
    if (light) A.open(throwFrom(face, p, m, SILL, h));
  }
  // (a little of it stays in the air round the window)
  A.lamp(face === 'y' ? c : p + 1.4, face === 'y' ? p + 1.4 : c, 1.7, k === 6 ? 6.6 : 5.8, k === 6 ? 0.72 : 0.46, { dark: true, cold: true, fall: 8 });
  // (one sill under the three, a drip stone over them)
  A.add({ ...partOf(face, p, c, low), m: M, v: () => 0.5, box: A.faceBox(face, p, c - 1.14, -0.05, SILL - 0.17, c + 1.14, 0.17, SILL), f: F((u, w, z) => mx(ab(u - c) - 1.12, ab(z - SILL + 0.09) - 0.06, w - 0.15, -w - 0.05)) });
}
/** THE ONE TALL PANE OF A ROOM (the owner's list of lights, 27 December 2026: every level its own): a single pointed sheet of the room's colour from the dado to the cornice, in a deep frame; in
 *  the shut corridor behind it a fire that moves. What is seen in it, and all the light of the room, is godot/scripts/masque_anew.gd's (`GLASS`, `FIELD`): nothing of it lies here. [half as wide,
 *  how high, how its two bows run, its foot, how deep its glass lies] */
export const PANE = [0.92, 2.7, 1.6, 0.34, 0.17];
export const inPane = (u: number, z: number): number => lancet(u, z - PANE[3], PANE[1], PANE[0], PANE[2]);
export function pane(face: 'x' | 'y', p: number, c: number, k: number): void {
  const F = A.onFace(face, p), [w, h, , foot, deep] = PANE, B = (g: number, w0: number, w1: number): number[] => A.faceBox(face, p, c - w - g, w0, foot - g, c + w + g, w1, mn(TALL + 0.3, foot + h + g)), M = ROOM + k;
  bay(face, p, c - w - 0.5, c + w + 0.5); reveals.push([face === 'y' ? 0 : 1, p, c, k]);
  A.carve(F((u, o, z) => mx(inPane(u - c, z), -o - deep - 0.015)), B(0, -deep - 0.1, 0.2));
  A.add({ clear: true, m: () => { S.glow = 4; return M; }, box: B(0, -deep - 0.04, -deep + 0.04), f: F((u, o, z) => mx(inPane(u - c, z), ab(o + deep) - 0.03)) });
  // (its frame: two rolls and a hollow between them; a sill; a small boss where the bows meet)
  A.add({ m: M, v: () => 0.6, box: B(0.24, -0.08, 0.18), f: F((u, o, z) => { const e = inPane(u - c, z); return mn(mx(e - 0.075, -e - 0.004, o - 0.13, -o - 0.08), mx(e - 0.2, 0.12 - e, o - 0.09, -o - 0.06), mx(e - 0.2, -e, o - 0.045, -o - 0.06)); }) });
  A.add({ m: M, v: () => 0.7, box: A.faceBox(face, p, c - w - 0.34, -0.06, foot - 0.2, c + w + 0.34, 0.26, foot + 0.02), f: F((u, o, z) => mx(ab(u - c) - w - 0.3, ab(z - foot + 0.09) - 0.075, o - 0.22, -o - 0.05)) });
}
/** ONE GREAT POINTED WINDOW, its glass drawn on the wall itself (`throws`: stoneSkin), before whose fire they waltz in the corridor behind; it throws its own shape on the floor
 *  like every other. */
export const thrown = (face: 'x' | 'y', p: number, c: number): void => {
  throws.push({ face, p, c }); bay(face, p, c - 1.25, c + 1.25);
  const way = (X: number, Y: number): [number, number] => { const k = face === 'y' ? (Y - p) / A.AY : (X - p) / A.AX; return [face === 'y' ? X - A.AX * k - c : Y - A.AY * k - c, k]; };
  const e = (k: number): [number, number] => (face === 'y' ? [c + A.AX * k, p + A.AY * k] : [p + A.AX * k, c + A.AY * k]), a = e(BIG_FOOT), b = e(BIG_FOOT + BIG[1]), r = BIG[0];
  const q = face === 'y' ? { x0: a[0] - r, x1: b[0] + r, y0: a[1], y1: b[1] } : { x0: a[0], x1: b[0], y0: a[1] - r, y1: b[1] + r };
  A.open({ ...q, from: [face, p], hull: () => false, f: (X, Y) => { const [u, z] = way(X, Y), v = (z - BIG_FOOT) / 0.75; return onThrow(u, z) < -0.03 && ab(v - Math.round(v)) * 0.75 > 0.035 && ab(ab(u) - 0.4) > 0.035; } });
};
export const throwsNow = (): typeof throws => throws;
/** (half as wide as this, so high, how its two bows run; the foot of it) */
export const BIG = [1.18, 2.42, 1.3], BIG_FOOT = 0.42;
export const onThrow = (u: number, z: number): number => lancet(u, z - BIG_FOOT, BIG[1], BIG[0], BIG[2]);
/** Light out of a door: ground of another room's colour where it falls. */
export const spill = (k: number, o: A.Opening): void => { spills.push({ k, o }); A.open(o); };
/** Where a wall's stretch is taken. */
export const bay = (face: 'x' | 'y', p: number, a: number, b: number): void => { for (let q = Math.floor(a * 4); q <= b * 4; q++) taken.add(`${face}${Math.round(p)},${q}`); };
export const free = (face: 'x' | 'y', p: number, a: number, b: number): boolean => { for (let q = Math.floor(a * 4); q <= b * 4; q++) if (taken.has(`${face}${Math.round(p)},${q}`)) return false; return true; };

// --- floor and walls ---
export const TALL = 3.3;
/** One course of the palace's stone: the near walls of the Prince's hall. */
export const COURSE = 0.29;
function floorSkin(px: number, py: number, i: number, j: number): void {
  let k = at(i + 0.5, j + 0.5);
  for (const s of spills) if (px > s.o.x0 && px < s.o.x1 && py > s.o.y0 && py < s.o.y1 && s.o.f(px, py)) { S.m = ROOM + s.k; break; } else S.m = -1;
  if (!spills.length) S.m = -1;
  const own = S.m;
  const gx = Math.floor(px * 2), gy = Math.floor(py * 2), fx = px * 2 - gx, fy = py * 2 - gy, s = h2(gx, gy, 3), line = fx < 0.06 || fy < 0.06;
  let v = 0;
  if (k < 7) {
    // THE SEVEN'S MARBLE, half a tile a slab, as today: two marbles checkered (blue, green, white), or pale ones with a small dark square at their corners
    if (k === 6) { v = 0.42 + (s < 0.16 ? -0.6 : 0) - (line ? 0.6 : 0); S.mirror = 0.78; S.gloss = 0.5; for (const r of rects) if (r.k === 6 && (py - r.y0 < 1.3 || (px - r.x0 < 1.1 && ab(py - CLOCK.y) > 1.4))) S.mirror = 0; }
    else if (k & 1) { const c = ab(fx - Math.round(fx)) + ab(fy - Math.round(fy)); v = c < 0.25 ? -0.55 : s < 0.1 ? -0.2 : 0.45; if (c > 0.25 && line) v -= 0.75; S.mirror = 0.42; S.gloss = 0.25; }
    else { v = ((gx + gy) & 1 ? 0.45 : -0.3) - (line ? 0.3 : 0); S.mirror = 0.42; S.gloss = 0.25; }
    for (const r of rects) if (r.k === k && px > r.x0 && px < r.x1 && py > r.y0 && py < r.y1) { const e = mn(px - r.x0, r.x1 - px, py - r.y0, r.y1 - py); if (ab(e - 0.96) < 0.035) v -= 0.55; else if (e < 0.96) v -= 0.22; break; }
    S.m = ROOM + k;
  } else if (k === 9) { S.m = WALL; v = 0.4 - (s < 0.14 ? 0.5 : 0) - (line ? 0.7 : 0); }
  else if (k === 8) {
    // walnut, and on it a carpet as today's
    S.m = FLOOR; const b = Math.floor(px * 5), f = px * 5 - b; v = -0.55 + (h2(b, Math.floor(py / 1.5 + (b % 3) * 0.33), 8) - 0.5) * 0.4 - (f < 0.14 ? 0.4 : 0);
    for (const r of rects) if (r.k === 8 && px > r.x0 && px < r.x1 && py > r.y0 && py < r.y1) {
      const e = mn(px - r.x0, r.x1 - px, py - r.y0, r.y1 - py) - 1.5;
      if (e > 0) { S.m = RED; v = e < 0.07 || (e > 0.3 && e < 0.36) ? 0.7 : e < 0.3 ? -0.4 : 0.1 + (ab(((px + py) * 1.0 + 40) % 1 - 0.5) < 0.035 || ab(((px - py) * 1.0 + 200) % 1 - 0.5) < 0.035 ? 0.35 : 0); }
      break;
    }
  } else {
    // THE GALLERY'S PARQUET: chevrons of narrow boards, today's
    S.m = FLOOR; const c = Math.floor(px * 2), t = (py + (c & 1 ? fx : 1 - fx) * 0.5) * 6, b = Math.floor(t);
    v = 0.42 + (h2(c, b, 9) < 0.14 ? -0.5 : 0) - (t - b < 0.16 ? 0.5 : 0) - (fx < 0.05 ? 0.4 : 0); S.mirror = 0.2; S.gloss = 0.1;
  }
  if (own >= 0) S.m = own;
  for (const w of wet) { const q = hy(px - w[0], (py - w[1]) * 1.3) / w[2] + (noise(px * 3, py * 3, 7) - 0.5) * 0.7; if (q < 1) { v -= q > 0.86 ? 0.2 : 0.9; S.gloss = 1.2; S.mirror = 0.7; } }
  S.v = v;
}
let wet: number[][] = [], reveals: number[][] = [], alcove: number[] | null = null;
/** Wine spilled long ago. */
export const wine = (x: number, y: number): void => { wet.push([x, y, 0.42]); };
export const dry = (): void => { wet = []; reveals = []; alcove = null; };
function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 2 && ab(nz) < 0.5 && pz > 0) {
    const uu = Number.isNaN(u) ? px + py : u;
    // (what looks into no room is the palace's own outside)
    for (const [f, p, c, k] of reveals) if (pz > PANE[3] - 0.08 && pz < SILL + 2.45) { const o = f ? px - p : py - p, q = f ? py - c : px - c; if (o < -0.01 && o > -0.3 && ab(q) < 1.05) { S.m = ROOM + k; S.v = -0.4; return; } }
    if (alcove && px > alcove[0] - 0.05 && px < alcove[1] + 0.05 && py < alcove[2] - 0.01 && py > alcove[2] - 1.3) { S.m = CLOTH + 4; S.v = 0.2 + folds(uu, 0.36) * 0.4; return; }
    if (!A.isFloor(Math.floor(px + nx * 0.3), Math.floor(py + ny * 0.3))) { course(uu, pz); return; }
    const k = at(px + nx * 0.4, py + ny * 0.4), face = ab(ny) > 0.5 ? 'y' : 'x', p = Math.round(face === 'y' ? py : px);
    if (k > 6) {
      // galleries: pale ashlar as today; card rooms and passages: panelling, limewash
      if (pz < 0.5) { S.m = k === 8 ? WOOD : WALL; S.v = pz > 0.44 ? 0.6 : pz < 0.08 ? -0.5 : -0.15; return; }
      if (pz > 2.92) { S.m = WALL; S.v = pz > 3.18 ? 0.6 : pz < 2.98 ? -0.7 : 0.1; return; }
      const r = Math.floor(pz / 0.26), q = (uu + (r & 1) * 0.4) / 0.8, f = pz - r * 0.26;
      S.m = WALL; S.v = k === 9 ? (noise(uu * 0.8, pz * 0.8, 4) - 0.5) * 0.5 : (f < 0.03 ? -0.95 : 0) + (ab(q - Math.round(q)) < 0.02 ? -0.9 : 0) + (h2(Math.floor(q), r, 7) < 0.13 ? -0.4 : 0.05);
      return;
    }
    // THE SEVEN: a dado of marble, silk over it, a cornice; where light is thrown on it, its great shape
    for (const t of throws) if (t.face === face && t.p === p && ab(uu - t.c) < 1.3) {
      const d = onThrow(uu - t.c, pz), b = (pz - BIG_FOOT) / 0.75;
      if (d < 0 && ab(b - Math.round(b)) * 0.75 > 0.022 && ab(ab(uu - t.c) - 0.4) > 0.022) { S.m = CLOTH + k; S.glow = (d > -0.035 ? 4.4 : 6.2) + (pz < 1.0 ? 0.4 : 0) - (ab(pz - 0.5) < 0.03 ? 0.8 : 0) - (k === 6 ? 0.4 : 0); return; }
    }
    if (pz < 0.5) { S.m = ROOM + k; S.v = pz > 0.44 ? 0.7 : pz < 0.08 ? -0.5 : ab(((uu * 1.25 + 40) % 1) - 0.5) > 0.47 ? -0.6 : -0.2; return; }
    if (pz > 2.94) { S.m = ROOM + k; S.v = pz > 3.2 ? 0.7 : pz < 3.0 ? -0.8 : 0.1; return; }
    S.m = CLOTH + k; S.v = 0.1 + (pz - 1.6) * -0.14;
    if (k === 6) { S.v = folds(uu, 0.42) - 0.15; return; }
    const g = ab(((uu / 0.5 + 40) % 1) - 0.5) + ab(((pz / 0.62 + (Math.floor(uu / 0.5) & 1) * 0.5 + 9) % 1) - 0.5) * 0.8;
    S.v += g < 0.12 ? 0.35 : g < 0.19 ? -0.25 : 0;
    return;
  }
  if (what === 2) { S.m = STONE;
    // (their heads: leads, dark; a lit lip all round)
    const e = 0.1, lip = A.kindAt(Math.floor(px + e), Math.floor(py)) !== 2 || A.kindAt(Math.floor(px), Math.floor(py + e)) !== 2 || A.kindAt(Math.floor(px - e), Math.floor(py)) !== 2 || A.kindAt(Math.floor(px), Math.floor(py - e)) !== 2;
    S.v = lip ? 0.5 : -0.75;
    // (the Prince's low near walls: the windows' light passes over them, or it lies on their heads like panes of glass)
    if (pz < COURSE + 0.05 && pz > 0) S.lit = 2.28 + S.v * 0.8;
    return; }
  if (what === 1) { course(Number.isNaN(u) ? px + py : u, pz); return; }
}
/** The palace's own outside: courses 0.26 high. */
function course(u: number, z: number): void {
  const r = Math.floor(z / 0.26), f = z - r * 0.26, q = (u + (r & 1) * 0.4) / 0.8;
  S.m = STONE; S.v = -0.1 + (f < 0.035 ? -0.5 : f > 0.23 ? 0.15 : 0) + (ab(q - Math.round(q)) < 0.022 ? -0.45 : 0) + (h2(Math.floor(q), r, 7) < 0.13 ? -0.4 : 0);
}
/** Cloth that hangs: broad folds, a sharp shade beside each ridge. */
const folds = (u: number, wide: number): number => { const q = u / wide + 0.35 * noise(u * 0.9, 3, 5), f = q - Math.floor(q); return f < 0.18 ? -1.0 : f < 0.42 ? -0.25 : f < 0.72 ? 0.35 : f < 0.86 ? 0.8 : -0.4; };
export const SKIN: Skin = {
  water: MIST, mist: MIST, worked: [STONE, STONE], floor: floorSkin, stone: stoneSkin, crisp: true, kerb: true, fineRim: true,
  other: (m, _x, _y, _z, nz) => {
    if (m === GILT) S.gloss = mx(S.gloss, 1.1); else if (m === PALE) S.v += 0.2;
    if (nz > 0.75 && m !== FLAME) S.v += 0.1;
  },
  ripple: () => 0, mirrors: (x, y) => at(x, y) < 7,
  foot: (k, _x, _y, _z, nx) => (k < 0.36 ? 9 : k < 0.62 ? (nx > 0.5 ? 1 : 2) : k < 0.86 ? (nx > 0.5 ? 2 : 3) : -1),
};

// --- what hangs ---
export type Things = Add[];
const put = (o: Add): void => { A.add(o); };
const B = (x: number, y: number, r: number, h: number): number[] => [x - r, y - r, 0, x + r, y + r, h];
/** A CURTAIN of the room's velvet from a gilt rod to the floor; `gap`: drawn a little from the wall, dark behind it (something can come out). */
export function curtain(face: 'x' | 'y', p: number, c: number, w: number, k: number): void {
  const F = A.onFace(face, p), s = Math.round(c * 5);
  bay(face, p, c - w / 2, c + w / 2);
  put({ m: (x, y, z) => { const u = face === 'y' ? x : y; return z > 2.72 ? hard(k) : ab(z - 0.16) < 0.04 ? hard(k, 0.2) : soft(k, 0.5 + folds(u + s, 0.24) * 0.95 + (z < 0.5 ? -0.2 : 0)); }, box: A.faceBox(face, p, c - w / 2 - 0.1, -0.02, 0, c + w / 2 + 0.1, 0.34, 2.9),
    f: F((u, o, z) => mn(mx(ab(u - c) - w / 2 + 0.05 * Math.sin(z * 2 + s), o - 0.17 - 0.06 * Math.sin((u + s) * 26) - 0.07 * mx(0, 1 - z), -o, z - 2.76, 0.03 - z) * 0.7, mx(ab(u - c) - w / 2 - 0.08, hy(o - 0.14, z - 2.8) - 0.04))) });
}
/** THE BLACK ROOM'S HANGINGS: velvet from the cornice to the floor over all of a wall, broad slow folds, no rod to be seen. */
export function hangings(face: 'x' | 'y', p: number, a: number, b: number): void {
  const F = A.onFace(face, p), w = 0.52;
  bay(face, p, a, b);
  const fold = (u: number, z: number): number => { const q = u / w + 0.12 * Math.sin(z * 0.9 + u * 0.7); return ab(q - Math.floor(q) - 0.5) * 2; };
  put({ m: (x, y, z) => { const u = face === 'y' ? x : y, f = fold(u, z); S.v = (f > 0.84 ? -1.2 : f > 0.6 ? -0.4 : f < 0.25 ? 0.7 : 0.15) + (z < 0.35 ? -0.25 : 0) + (z > 2.86 ? -0.6 : 0); S.gloss = 0.15; return CLOTH + 6; }, box: A.faceBox(face, p, a, -0.02, 0, b, 0.3, 2.96),
    f: F((u, o, z) => mx(a - u, u - b, o - 0.07 - 0.13 * mx(Math.sqrt(mx(0, 1 - fold(u, z) ** 2)), mn(1, mx(0, 0.3 - z) * 5)), -o, z - 2.95, 0.02 - z) * 0.6) });
}
/** An empty frame of gilt: a pier glass, its glass gone (`tall`), or a portrait whose face has been painted out. */
export function frame(face: 'x' | 'y', p: number, c: number, tall: boolean): void {
  const F = A.onFace(face, p), z0 = tall ? 0.6 : 1.1, h = tall ? 1.7 : 1.05, r = tall ? 0.38 : 0.4;
  bay(face, p, c - r - 0.2, c + r + 0.2);
  put({ box: A.faceBox(face, p, c - r - 0.1, -0.05, z0 - 0.1, c + r + 0.1, 0.12, z0 + h + 0.2), m: (x, y, z) => {
    const u = (face === 'y' ? x : y) - c, b = z - z0, k = at(face === 'y' ? c : p + 0.5, face === 'y' ? p + 0.5 : c);
    if (ab(u) < r - 0.05 && b > 0.05 && b < h - 0.05) {
      if (tall) { S.v = -0.9; return k < 7 ? CLOTH + k : WOOD; }
      // (shoulders, a collar; and where the face was, a flat stroke)
      const head = hy(u / 0.12, (b - 0.66) / 0.16), sh = b < 0.46 - ab(u) * 0.55 && ab(u) < 0.32;
      if (head < 1.25 && ab(b - 0.66 + u * 0.25) < 0.13) { S.v = -1.3; return WOOD; }
      if (sh) return soft(k, ab(u) < 0.06 && b > 0.3 ? 1.2 : 0.2);
      S.v = -0.7 + b * 0.4; return WOOD;
    }
    return hard(k, 0.5);
  }, f: F((u, w, z) => { const q = mx(ab(u - c) - r, ab(z - z0 - h / 2) - h / 2), e = mx(q - 0.06, w - 0.09, -w - 0.05), top = mx(ab(u - c) - 0.2 + mx(0, z - z0 - h) * 0.9, ab(z - z0 - h - 0.06) - 0.09, w - 0.08, -w); return mn(mx(e, -mx(q + 0.05, 0.03 - w)), top); }) });
}
/** A cloth on the wall with the house's swan on it (`swan`), or a tapestry of dancers. */
export function hanging(face: 'x' | 'y', p: number, c: number, swan: boolean): void {
  const F = A.onFace(face, p), w = swan ? 0.36 : 0.8, z0 = swan ? 1.0 : 0.7, z1 = 2.6;
  bay(face, p, c - w - 0.15, c + w + 0.15);
  put({ box: A.faceBox(face, p, c - w - 0.1, -0.02, z0 - 0.4, c + w + 0.1, 0.12, z1 + 0.12), m: (x, y, z) => {
    const u = (face === 'y' ? x : y) - c, k = at(face === 'y' ? c : p + 0.5, face === 'y' ? p + 0.5 : c), b = z - z0;
    if (z > z1 || ab(ab(u) - w + 0.06) < 0.025) return hard(k, 0.3);
    if (swan) { const q = mn((hy((u + 0.02) / 0.23, (b - 0.62) / 0.12) - 1) * 0.12, capsule(u, b, 0, [0.15, 0.66, 0], [0.05, 0.86, 0], 0.045, 0.035), capsule(u, b, 0, [0.05, 0.86, 0], [0.1, 1.04, 0], 0.035, 0.035), capsule(u, b, 0, [0.1, 1.04, 0], [0.21, 0.99, 0], 0.045, 0.012), mx(ab(u + 0.13 + (b - 0.75) * 0.3) - 0.09 + (b - 0.7) * 0.2, ab(b - 0.8) - 0.18)); if (q < 0) return pale(k, 1.0); }
    else for (const [a, h] of [[-0.45, 1.25], [-0.2, 1.15], [0.28, 1.3], [0.52, 1.1]]) { const q = u - a; if (b > 0.18 && b < h && (b > h - 0.18 ? hy(q, b - h + 0.09) < 0.085 : ab(q) < 0.05 + mx(0, h - 0.5 - b) * 0.2)) return pale(k, (a * 10) & 1 ? 0.5 : -0.1); }
    return soft(k, 0.25 + folds(u + c, 0.3) * 0.35);
  }, f: F((u, o, z) => mn(mx(ab(u - c) - w, o - 0.07 - 0.02 * Math.sin(u * 20), -o, z0 - z - (swan ? 0.28 - ab(u - c) * 0.8 : 0), z - z1) * 0.8, mx(ab(u - c) - w - 0.08, hy(o - 0.06, z - z1 - 0.03) - 0.035))) });
}
/** A candle: wax, and its own flame. */
const wick = (x: number, y: number, z: number, X: number, Y: number, z0: number, h: number): number => mn(mx(hy(x - X, y - Y) - 0.035, z0 - z, z - z0 - h), mx(hy(x - X, y - Y) - 0.045 * mn(1, mx(0, (z0 + h + 0.2 - z) / 0.12)), z0 + h + 0.02 - z, z - z0 - h - 0.2));
/** A sconce: two candles on a gilt back. */
export function sconce(face: 'x' | 'y', p: number, c: number): void {
  const F = A.onFace(face, p), z = 1.55;
  put({ lampSafe: true, box: A.faceBox(face, p, c - 0.3, -0.02, z - 0.3, c + 0.3, 0.36, z + 0.6), m: (_x, _y, q) => { if (q > z + 0.24) { S.glow = q > z + 0.36 ? 6 : 8; return FLAME; } return q > z + 0.05 ? pale(7) : hard(7); }, f: F((u, w, q) => {
    const a = ab(u - c);
    return mn(mx(hy(a / 0.8, (q - z) * 0.6) - 0.15, w - 0.05, -w), capsule(a, w, q, [0, 0.04, z - 0.08], [0.18, 0.22, z], 0.025, 0.02), mx(hy(a - 0.18, w - 0.22) - 0.06, ab(q - z - 0.03) - 0.02), wick(a, w, q, 0.18, 0.22, z + 0.05, 0.18));
  }) });
  const q = face === 'y' ? [c, p + 0.5] : [p + 0.5, c];
  A.lamp(q[0], q[1], z + 0.35, 3.4, 0.62, { dark: true, fall: 2.2 });
}
// --- what stands ---
/** A GILT CANDELABRUM, a man's height, five candles lit. */
export function candelabrum(x: number, y: number): void {
  const H = 1.32;
  put({ stand: true, lampSafe: true, d: x + y, box: B(x, y, 0.42, H + 0.62), m: (_a, _b, z) => { if (z > H + 0.27) { S.glow = z > H + 0.44 ? 6 : 8; return FLAME; } return z > H + 0.05 ? pale(7) : hard(7); }, f: (a, b, z) => {
    const X = a - x, Y = b - y;
    let d = mn(mx(oct(X, Y, 0.22 - z * 0.8), z - 0.17), mx(oct(X, Y, 0.035 + (ab(((z * 2.1) % 1) - 0.5) < 0.1 ? 0.03 : 0)), z - H)), q = 9;
    for (const [p, r, u] of [[0.3, 0, 0], [-0.3, 0, 0], [0, 0.3, 0], [0, -0.3, 0], [0, 0, 0.12]]) {
      if (p || r) d = mn(d, capsule(X, Y, z, [0, 0, H - 0.26], [p, r, H - 0.03], 0.028, 0.022));
      d = mn(d, mx(hy(X - p, Y - r) - 0.06, ab(z - H - u) - 0.022)); q = mn(q, wick(X, Y, z, p, r, H + u + 0.02, 0.22));
    }
    return mn(d, q) * 0.85;
  } });
  A.lamp(x, y, H + 0.42, 4.6, 1.15, { dark: true, fall: 2.6 });
}
/** A CHANDELIER of gilt and glass, today's height over the floor, eight candles. */
export function chandelier(x: number, y: number): void {
  const z0 = 1.95;
  put({ stand: true, lampSafe: true, d: x + y + 0.4, box: [x - 0.56, y - 0.56, z0 - 0.3, x + 0.56, y + 0.56, 3.6], m: (a, b, z) => { const r = hy(a - x, b - y); if (r > 0.38 && z > z0 + 0.2) { S.glow = z > z0 + 0.34 ? 6 : 8; return FLAME; } if (r > 0.38 && z > z0 + 0.05) return pale(7); return z < z0 - 0.02 ? pale(7, 1.4) : hard(7, 0.5); }, f: (a, b, z) => {
    const X = a - x, Y = b - y, r = hy(X, Y), t = ((Math.atan2(Y, X) / 6.2832 + 1) * 8) % 1, th = (t - 0.5) / 8 * 6.2832, u = r * Math.cos(th), w = r * Math.sin(th);
    return mn(mx(r - 0.022, z - 3.58, z0 - z), hy(r, (z - z0 - 0.32) * 0.8) - 0.08, mx(ab(r - 0.47 + mx(0, z - z0) * 0.2) - 0.025, ab(z - z0) - 0.035), capsule(u, w, z, [0.05, 0, z0 + 0.3], [0.47, 0, z0], 0.022, 0.02), wick(u, w, z, 0.47, 0, z0 + 0.03, 0.15),
      mx(ab(u - 0.47) - 0.022, ab(w) - 0.022, ab(z - z0 + 0.1) - 0.07), mx(r - 0.05 - mx(0, z - z0 + 0.2) * 0.3, ab(z - z0 + 0.08) - 0.16)) * 0.8;
  } });
  A.lamp(x, y, z0 + 0.45, 5.6, 1.5, { dark: true, fall: 3.4 });
}
/** A TRIPOD OF FIRE in the closed corridor. */
export function brazier(x: number, y: number): void {
  put({ stand: true, lampSafe: true, d: x + y, box: B(x, y, 0.42, 1.0), m: (_a, _b, z) => { if (z > 0.86) { S.glow = 6; return FLAME; } S.v = -0.4; S.gloss = 0.8; return STONE; }, f: (a, b, z) => {
    const X = a - x, Y = b - y, r = hy(X, Y);
    let d = mn(mx(r - 0.18 - (z - 0.62) * 0.6, 0.62 - z, z - 0.84), mx(r - 0.27, ab(z - 0.86) - 0.05 + r * 0.1));
    for (let i = 0; i < 3; i++) { const t = i * 2.094 + 0.4; d = mn(d, capsule(X, Y, z, [Math.cos(t) * 0.12, Math.sin(t) * 0.12, 0.66], [Math.cos(t) * 0.32, Math.sin(t) * 0.32, 0.02], 0.03, 0.025)); }
    return d * 0.85;
  } });
  A.lamp(x, y, 1.15, 5.2, 1.6, { fall: 3 });
}
/** A fainting couch: one end high, a roll at it. */
export function couch(x: number, y: number, alongX: boolean): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.58, 0.9), m: (a, b, z) => { const u = alongX ? a - x : b - y; return z < 0.2 || (z > 0.68 && u < -0.25) ? hard(k, 0.3) : soft(k, ab(((u * 4 + 20) % 1) - 0.5) < 0.07 ? -0.4 : 0.6); }, f: (a, b, z) => {
    const u = alongX ? a - x : b - y, w = alongX ? b - y : a - x, back = 0.42 + mx(0, -u) * 0.62;
    return mn(mx(ab(u) - 0.5, ab(w) - 0.26, ab(z - 0.31) - 0.1), mx(ab(u) - 0.5, ab(w + 0.23) - 0.055, z - back, 0.2 - z), mx(hy(u + 0.42, z - 0.5) - 0.1, ab(w) - 0.26), mx(ab(ab(u) - 0.42) - 0.035, ab(ab(w) - 0.2) - 0.035, z - 0.24));
  } });
}
/** A folding screen of three leaves. */
export function screen(x: number, y: number): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.72, 1.5), m: (a, b, z) => { const u = ((a - x) - (b - y)) * 0.7071, f = (((u + 0.75) % 0.5) + 0.5) % 0.5; if (mn(f, 0.5 - f) < 0.035 || z > 1.4 || z < 0.12) return hard(k, 0.4); const g = ab(hy(f - 0.25, (z % 0.44) - 0.22) - 0.12); return g < 0.02 ? hard(k, 0) : soft(k, 0.45); }, f: (a, b, z) => {
    const u = ((a - x) - (b - y)) * 0.7071, w = ((a - x) + (b - y)) * 0.7071, f = ab((((u + 0.75) / 0.5 + 20) % 2) - 1);
    return mx(ab(u) - 0.75, ab(w - (f - 0.5) * 0.3) - 0.03, z - 1.46, 0.03 - z) * 0.7;
  } });
}
/** A vase on its foot; `bust`: over it a mask in place of flowers. */
export function vase(x: number, y: number, s: number): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.4, 1.35), m: (_a, _b, z) => (z > 0.8 ? soft(k, 0.4 + (h2(Math.floor(_a * 9), Math.floor(z * 9), s) - 0.5) * 1.4) : ab(z - 0.52) < 0.03 || z > 0.74 ? hard(k) : pale(k, 0.5)), f: (a, b, z) => {
    const X = a - x, Y = b - y, r = z < 0.2 ? 0.1 + ab(z - 0.1) * 0.6 : z < 0.55 ? 0.13 + 0.14 * Math.sin(((z - 0.2) / 0.35) * 1.9) : 0.26 - (z - 0.55) * 0.7;
    let d = mx(oct(X, Y, mx(0.05, r)), z - 0.8) * 0.8;
    for (let i = 0; i < 5; i++) { const t = i * 1.257 + s; d = mn(d, capsule(X, Y, z, [Math.cos(t) * 0.04, Math.sin(t) * 0.04, 0.75], [Math.cos(t) * 0.24, Math.sin(t) * 0.24, 1.1 + 0.18 * h2(i, s)], 0.05, 0.075)); }
    return d;
  } });
}
/** Cloaks nobody came back for, on their stand. */
export function cloaks(x: number, y: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.42, 1.6), m: (a, b, z) => (z > 1.32 || hy(a - x, b - y) < 0.06 ? hard(7, 0) : (a - x) > (b - y) ? soft(7, folds((a + b) * 0.8, 0.17) * 0.8) : (S.v = -0.2 + folds((a - b) * 0.8, 0.17) * 0.7, WALL)), f: (a, b, z) => {
    const X = a - x, Y = b - y, q = ((X - Y) > 0 ? 1 : -1);
    return mn(mx(hy(X, Y) - 0.04, z - 1.55), mx(hy(X - 0.13 * q, Y + 0.13 * q) - 0.12 - (1.34 - z) * 0.1 - 0.025 * Math.sin(Math.atan2(Y, X) * 7), z - 1.36, 0.22 - z) * 0.7, mx(ab(X) - 0.3, ab(Y) - 0.03, ab(z - 1.42) - 0.03));
  } });
}
/** A CARD TABLE: green cloth gone dull, stakes of gilt lying on it, two stools pushed back. */
export function cardTable(x: number, y: number, s: number): void {
  put({ stand: true, d: x + y, box: B(x, y, 0.5, 0.9), m: (a, b, z) => (z > 0.74 ? hard(7, 0.6) : z > 0.69 && mx(ab(a - x), ab(b - y)) < 0.36 ? soft(7, 0.2) : wood(8, z > 0.62 ? 0.4 : -0.3)), f: (a, b, z) => {
    const X = a - x, Y = b - y;
    let d = mn(mx(oct(X, Y, 0.44), ab(z - 0.68) - 0.045), mx(oct(X, Y, 0.09 + mx(0, 0.18 - z) * 1.2), z - 0.66));
    for (let i = 0; i < 6; i++) d = mn(d, mx(hy(X - 0.5 * (h2(i, s) - 0.5), Y - 0.5 * (h2(i, s, 2) - 0.5)) - 0.045, z - 0.76 - 0.1 * h2(i, s, 3), 0.7 - z));
    return d;
  } });
}
export function harpsichord(x: number, y: number): void {
  const k = at(x, y);
  // (its long body lies back into the wall's own bay)
  put({ stand: true, d: x + y, box: [x - 0.5, y - 0.52, 0, x + 0.5, y + 0.5, 1.5], m: (a, b, z) => { const Y = b - y; if (Y > 0.2 && z > 0.6 && z < 0.7) return ab((((a - x) * 14 + 20) % 1) - 0.5) < 0.12 ? soft(k, -1.4) : pale(k, 1.2); if (z > 0.84) return ab((a - x) + (z - 1.1) * 0.6) < 0.05 ? hard(k) : pale(k, 0.2); return z < 0.5 ? hard(k, 0.2) : wood(k, 0.3); }, f: (a, b, z) => {
    const X = a - x, Y = b - y;
    return mn(mx(ab(X) - 0.46, ab(Y) - 0.46, ab(z - 0.66) - 0.13, -mx(ab(X) - 0.4, 0.2 - Y, 0.68 - z)), mx(ab(ab(X) - 0.38) - 0.045, ab(ab(Y) - 0.36) - 0.045, z - 0.56), mx(ab(X) - 0.44, ab(Y + 0.4 + (z - 0.8) * 0.12) - 0.025, z - 1.42 + mx(0, X) * 0.5, 0.78 - z));
  } });
}
export function viol(x: number, y: number): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.42, 1.5), m: (_a, _b, z) => (z > 1.0 ? hard(k, 0) : wood(k, 0.9)), f: (a, b, z) => {
    const u = ((a - x) - (b - y)) * 0.7071, w = ((a - x) + (b - y)) * 0.7071 + (z - 0.6) * 0.16, waist = 0.24 - 0.09 * Math.exp(-(((z - 0.66) / 0.09) ** 2)) - mx(0, z - 0.7) * 0.25;
    return mn(mx(ab(u) - waist, ab(w) - 0.07, ab(z - 0.64) - 0.36) * 0.8, mx(ab(u) - 0.03, ab(w + 0.02) - 0.03, z - 1.44, 0.95 - z), capsule(u, w, z, [0.1, 0.05, 0.35], [0.24, 0.3, 0], 0.025, 0.02), capsule(u, w, z, [-0.1, 0.05, 0.35], [-0.24, 0.3, 0], 0.025, 0.02));
  } });
}
// --- what lies ---
/** A mask dropped on the floor: a small pale face, two dark eyes, a ribbon. */
export function mask(x: number, y: number, s: number): void {
  const t = h2(s, 1) * 6.28, c = Math.cos(t), n = Math.sin(t), k = at(x, y);
  put({ d: 0, box: B(x, y, 0.46, 0.1), m: (a, b, z) => { const u = (a - x) * c + (b - y) * n, v = (b - y) * c - (a - x) * n; if (z < 0.03 && hy(u / 0.18, v / 0.23) > 1) return soft(k, 1.2); return ab(hy(ab(u) - 0.075, v + 0.04) - 0.0) < 0.042 ? soft(k, -2) : hard(k, 1.5); }, f: (a, b, z) => {
    const u = (a - x) * c + (b - y) * n, v = (b - y) * c - (a - x) * n;
    return mn(mx((hy(u / 0.18, v / 0.23) - 1) * 0.18, z - 0.075 + (u * u + v * v) * 0.9) * 0.7, mx(ab(u - 0.05 * Math.sin(v * 12)) - 0.018, ab(v - 0.02) - 0.42, z - 0.015));
  } });
}
/** Gilt things scattered: rings, a cup on its side, a chain. */
export function trinkets(x: number, y: number, s: number): void {
  const k = at(x, y);
  put({ d: 0, box: B(x, y, 0.42, 0.14), m: () => hard(k, 1.2, 1.4), f: (a, b, z) => {
    let d = 9;
    for (let i = 0; i < 6; i++) { const X = a - x - 0.66 * (h2(i, s) - 0.5), Y = b - y - 0.66 * (h2(i, s, 2) - 0.5); d = mn(d, i < 3 ? mx(ab(hy(X, Y) - 0.055) - 0.018, z - 0.03) : i === 3 ? mx(hy(Y, z - 0.055) - 0.055, ab(X) - 0.075) : mx(oct(X, Y, 0.035), z - 0.045)); }
    return d;
  } });
}

// --- the great things ---
/** THE IRON GATES, welded shut from within: a pointed arch in the wall, bars, the seam run full of molten iron, two bent in from without; night beyond them. */
export function gates(p: number, c: number): void {
  const F = A.onFace('y', p), r = 1.35, h = 2.62, arch = (u: number, z: number): number => lancet(u - c, z, h, r, 1.3);
  bay('y', p, c - r - 0.3, c + r + 0.3);
  A.carve(F((u, w, z) => mx(arch(u, z), -w - 0.6)), A.faceBox('y', p, c - r, -0.65, 0, c + r, 0.2, h));
  put({ m: MIST, box: A.faceBox('y', p, c - r, -0.6, 0, c + r, -0.5, h), v: () => 0, f: F((u, w, z) => mx(arch(u, z) - 0.02, ab(w + 0.55) - 0.04)) });
  const night = A.objsNow()[A.objsNow().length - 1];
  night.m = (x, _y, z) => { const u = x - c, roof = 0.75 + 0.42 * Math.floor(noise(u * 2.3 + 9, 1, 3) * 3) / 3 + mx(0, 0.2 - ab(((u * 1.7 + 9) % 1) - 0.5) * 0.7); S.glow = z < roof ? (h2(Math.floor(u * 9), Math.floor(z * 9), 4) < 0.05 ? 7 : 2.2) : 4.4 + mn(1.6, (z - roof) * 0.9); return MIST; };
  put({ m: STONE, v: (x, _y, z) => (ab(x - c) > r - 0.02 || z > h ? 0.6 : 0.1), box: A.faceBox('y', p, c - r - 0.2, -0.1, 0, c + r + 0.2, 0.16, h + 0.22), f: F((u, w, z) => { const e = arch(u, z); return mx(e - 0.16, -e, w - 0.12, -w - 0.1); }) });
  put({ box: A.faceBox('y', p, c - r, -0.22, 0, c + r, 0.1, h), m: (x, _y, z) => { const u = x - c; if (ab(u) < 0.085) { S.v = 0.5 + 1.3 * h2(Math.floor(z * 11), 3); S.gloss = 1.2; return PALE; } S.v = -0.7; S.gloss = 0.9; return STONE; }, f: F((u, w, z) => {
    const U = u - c, q = U / 0.2, i = Math.round(q), bent = (i === 3 || i === -4 ? 0.2 : i === 4 ? 0.12 : 0) * Math.exp(-(((z - 1.2) / 0.35) ** 2));
    const bar = mx(ab(q - i) * 0.2 - 0.028, ab(w + 0.12 - bent) - 0.028), rail = mx(mn(ab(z - 0.35), ab(z - 1.35), ab(z - 2.0)) - 0.045, ab(w + 0.12) - 0.035);
    const seam = mx(ab(U + 0.02 * Math.sin(z * 23)) - 0.07 - 0.02 * Math.sin(z * 31), ab(w + 0.1) - 0.07);
    return mx(mn(bar, rail, seam), arch(u, z)) * 0.8;
  }) });
}
/** THE FEAST: a bay in the wall as long as its table; perfect silver, and under every cover a grey green fur. */
export function feast(p: number, a: number, b: number): void {
  const F = A.onFace('y', p), c = (a + b) / 2, L = (b - a) / 2, dp = 1.15, h = 2.5, k = 4;
  bay('y', p, a - 0.3, b + 0.3); alcove = [a, b, p];
  A.carve(F((u, w, z) => mx(ab(u - c) - L, -w - dp, z - h + mx(0, ab(u - c) - L + 0.5) ** 2 * 1.4)), A.faceBox('y', p, a, -dp - 0.05, 0, b, 0.2, h));
  put({ m: ROOM + k, v: () => 0.5, box: A.faceBox('y', p, a - 0.18, -0.05, 0, b + 0.18, 0.12, h + 0.2), f: F((u, w, z) => { const e = mx(ab(u - c) - L, z - h + mx(0, ab(u - c) - L + 0.5) ** 2 * 1.4); return mx(e - 0.14, -e, w - 0.09, -w - 0.05); }) });
  put({ box: A.faceBox('y', p, a + 0.2, -dp + 0.1, 0, b - 0.2, -0.12, 0.72), m: (x, _y, z) => (z > 0.68 ? pale(k, 1.1) : soft(k, 0.7 + folds(x, 0.21) * 0.75)), f: F((u, w, z) => mx(ab(u - c) - L + 0.26 - (0.7 - z) * 0.05, ab(w + 0.62) - 0.4 - 0.025 * Math.sin(u * 27) * (0.75 - z) - (0.7 - z) * 0.05, z - 0.7) * 0.8) });
  // (what is on it, from end to end: covers, stands, a swan of silver, candlesticks with no candle)
  const n = Math.floor((L - 0.4) / 0.24);
  put({ box: A.faceBox('y', p, a + 0.25, -dp + 0.2, 0.68, b - 0.25, -0.2, 1.6), m: (x, y, z) => {
    const i = Math.round((x - c) / 0.48), s = h2(i, 5), u = x - c - i * 0.48, w = y - p + 0.62, fur = noise(x * 9, y * 9 + z * 6, 3);
    if (fur > 0.62 && z < 1.05 && (s < 0.72 || ab(w) > 0.18)) { S.v = 0.5 + fur; return ROOM + 2; }
    void u; return hard(k, 1.1, 1.5);
  }, f: F((u, w, z) => {
    let d = 9;
    for (let i = -n; i <= n; i++) {
      const X = u - c - i * 0.48 * (L - 0.45) / (n * 0.48 + 1e-6) * 1.0, s = h2(i, 5), Y = w + 0.62 + (i & 1 ? 0.1 : -0.1), r = hy(X, Y);
      if (ab(X) > 0.4) continue;
      if (i === 0) { d = mn(d, mx((hy(X / 0.24, Y / 0.14, (z - 0.9) / 0.13) - 1) * 0.13), capsule(X, Y, z, [0.18, 0, 0.94], [0.26, 0, 1.2], 0.04, 0.03), capsule(X, Y, z, [0.26, 0, 1.2], [0.14, 0, 1.34], 0.03, 0.025), capsule(X, Y, z, [0.14, 0, 1.34], [0.2, 0, 1.28], 0.035, 0.015)); continue; }
      if (s < 0.4) d = mn(d, mx(r - 0.22, ab(z - 0.72) - 0.015), mx(hy(r, (z - 0.72) * 1.05) - 0.17, 0.72 - z), mx(r - 0.025, z - 0.95, 0.85 - z));
      else if (s < 0.72) d = mn(d, mx(r - 0.03, z - 1.02, 0.7 - z), mx(r - 0.2, ab(z - 0.86) - 0.012), mx(r - 0.13, ab(z - 1.02) - 0.012), (hy(X, Y, (z - 0.93) * 1.2) - 0.1), (hy(X, Y, z - 1.08) - 0.07));
      else d = mn(d, mx(r - 0.025, z - 1.3, 0.7 - z), mx(r - 0.1, z - 0.73, 0.68 - z), mx(ab(X) - 0.15, ab(Y) - 0.02, ab(z - 1.26) - 0.02), mx(hy(ab(X) - 0.14, Y) - 0.035, ab(z - 1.31) - 0.03));
    }
    return d * 0.8;
  }) });
  A.lamp(c, p - 0.35, 1.9, 3.6, 0.9, { dark: true, cold: true, fall: 6 });
}
/** Its end that stands out into the room (the tile that is shut today). */
export function buffet(x: number, y: number): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.52, 1.3), m: (a, b, z) => { if (z < 0.69) return soft(k, 0.7 + folds(a + b, 0.21) * 0.7); if (z < 0.72) return pale(k, 1.1); const fur = noise(a * 9, b * 9 + z * 6, 3); if (fur > 0.6 && z < 0.95) { S.v = 0.6 + fur; return ROOM + 2; } return hard(k, 1.1, 1.5); }, f: (a, b, z) => {
    const X = a - x, Y = b - y, r = hy(X + 0.16, Y - 0.05), q = hy(X - 0.22, Y + 0.12);
    return mn(mx(ab(X) - 0.44 - (0.7 - z) * 0.05 - 0.02 * Math.sin((a + b) * 27) * (0.75 - z), ab(Y) - 0.44 - (0.7 - z) * 0.05, z - 0.7) * 0.8, mx(hy(r, (z - 0.72)) - 0.2, 0.7 - z), mx(r - 0.025, z - 0.98, 0.85 - z), mx(q - 0.03, z - 1.12, 0.7 - z), mx(q - 0.14, ab(z - 0.9) - 0.012), hy(q, z - 1.0) - 0.09);
  } });
}
/** THE BARGAIN: on a small table a salver, and on it a signet and an iron key. Nothing written. */
export function bargain(x: number, y: number): void {
  const k = at(x, y);
  put({ stand: true, d: x + y, box: B(x, y, 0.42, 1.0), m: (_a, _b, z) => (z > 0.79 ? (S.v = 2.6, S.gloss = 1.4, ROOM + k) : z > 0.72 ? hard(k, 1.3, 1.4) : z > 0.3 ? soft(k, 0.4 + folds((_a - _b) * 0.8, 0.16) * 0.7) : wood(k)), f: (a, b, z) => {
    const X = a - x, Y = b - y, u = (X - Y) * 0.7071, w = (X + Y) * 0.7071;
    return mn(mx(oct(X, Y, 0.3 + (0.7 - z) * 0.08 + 0.02 * Math.sin(Math.atan2(Y, X) * 11)), z - 0.71, 0.18 - z) * 0.8, mx(oct(X, Y, 0.12), z - 0.2), mx(hy(X, Y) - 0.31, ab(z - 0.75) - 0.025),
      mx(ab(hy(u + 0.16, w) - 0.055) - 0.02, ab(z - 0.82) - 0.03), mx(ab(u - 0.09) - 0.13, ab(w) - 0.018, ab(z - 0.81) - 0.02), mx(ab(hy(u - 0.24, w) - 0.045) - 0.016, ab(z - 0.81) - 0.02), mx(ab(u + 0.01) - 0.02, ab(w - 0.05) - 0.05, ab(z - 0.81) - 0.02), mx(ab(u + 0.16) - 0.04, ab(w + 0.06) - 0.035, ab(z - 0.84) - 0.035));
  } });
}
/** THE EBONY CLOCK, as high as a house: its case is let into the wall, and only its foot stands out where it is shut today. */
export const CLOCK = { x: 114, y: 33.5, top: 4.95, dial: 3.3, hang: 2.35, long: 1.45 };
export function clock(): void {
  const { x, y, dial } = CLOCK, E = CLOTH + 6, G = ROOM + 6, F = A.onFace('x', x);
  bay('x', x, y - 1.6, y + 1.6);
  const eb = (v: number): number => { S.v = v; S.gloss = 1.3; return E; }, gl = (v: number): number => { S.v = v; S.gloss = 1.4; return G; };
  put({ stand: true, d: x + y + 0.5, box: [x - 0.8, y - 1.35, 0, x + 0.95, y + 1.35, CLOCK.top + 0.1], m: (a, b, z) => {
    const u = b - y, w = a - x, r = hy(u, z - dial);
    if (w > 0.2 && r < 0.66) {
      // THE DIAL: ivory lit from the windows, twelve strokes, the hands close on the hour
      if (r > 0.6) return gl(2);
      const t = Math.atan2(u, z - dial), q = (t / 6.2832) * 12, e = ab(q - Math.round(q)) * r * 0.52;
      const hand = (g: number, l: number, th: number): boolean => { const s = u * Math.sin(g) + (z - dial) * Math.cos(g), o = ab(u * Math.cos(g) - (z - dial) * Math.sin(g)); return s > -0.1 && s < l && o < th * (1.15 - s / l); };
      if ((r > 0.42 && r < 0.56 && e < (Math.round(q) % 3 === 0 ? 0.036 : 0.02)) || hand(-0.1, 0.52, 0.035) || hand(-0.32, 0.33, 0.05) || r < 0.045) { S.glow = 1.2; return E; }
      S.glow = r > 0.57 ? 5 : r > 0.4 ? 7.4 : 6.6; return G;
    }
    if (w > 0.1 && ab(u) < 0.36 && z > 0.72 && z < 2.36) { S.glow = ab(u) > 0.31 || z < 0.78 || z > 2.3 ? 5 : 1.1 + mx(0, 1.7 - z) * 0.7 + (((u * 0.8 + z + 9) % 0.9) < 0.1 ? 0.9 : 0); return ab(u) > 0.31 || z < 0.78 || z > 2.3 ? G : E; }
    if (ab(r - 0.74) < 0.04 || ab(z - 0.52) < 0.035 || ab(z - 2.52) < 0.03 || ab(z - 4.06) < 0.035 || ab(z - 0.1) < 0.02) return gl(0.8);
    return eb(0.5 + (ab(u) > 0.52 && z > 0.6 && z < 2.4 ? 0.5 * folds(z * 0.0 + u * 3, 0.5) * 0.4 : 0));
  }, f: (a, b, z) => {
    const u = ab(b - y), w = a - x;
    // plinth; trunk and its door; the hood with two columns; the arch; the open cupola with its bell
    let d = mn(mx(u - 0.98, w - 0.34, -w - 0.7, z - 0.5), mx(u - 0.5, w - 0.9, -w, z - 0.46), mx(u - 0.42, w - 0.84, -w, z - 0.54));
    d = mn(d, mx(u - 0.8, w - 0.24, -w - 0.7, z - 2.5, 0.4 - z, -mx(u - 0.36, 0.17 - w, 0.72 - z, z - 2.36)));
    d = mn(d, mx(u - 1.02, w - 0.36, -w - 0.7, ab(z - 2.53) - 0.07), mx(u - 0.88, w - 0.24, -w - 0.7, z - 4.0, 2.5 - z), mx(hy(u - 0.92, w - 0.26) - 0.075, z - 4.0, 2.5 - z));
    d = mn(d, mx(u - 1.06, w - 0.4, -w - 0.7, ab(z - 4.07) - 0.07), mx(hy(u, (z - 4.1) * 1.5) - 0.86, w - 0.24, -w - 0.6, 4.1 - z));
    d = mn(d, mx(hy(u - 0.3, w + 0.15) - 0.05, z - 5.0, 4.4 - z), mx(u - 0.42, ab(w + 0.15) - 0.24, ab(z - 5.0) - 0.05), mx(ab(hy(b - y, z - dial) - 0.68) - 0.06, w - 0.3, -w));
    return d * 0.85;
  } });
  void F;
}
/** Its bell and hammer, at rest or struck. */
export function bell(struck: boolean): Things {
  const { x, y } = CLOCK;
  return [{ stand: true, d: x + y + 0.55, box: [x - 0.4, y - 0.42, 4.5, x + 0.2, y + 0.42, 5.0], m: () => { S.v = struck ? 3.4 : 1.4; S.gloss = 1; return ROOM + 6; }, f: (a, b, z) => {
    const u = b - y - (struck ? (4.92 - z) * 0.35 : 0), w = a - x + 0.15, r = hy(u, w);
    return mn(mx(ab(r - 0.1 - mx(0, 4.72 - z) ** 2 * 3) - 0.035, z - 4.92, 4.56 - z), mx(r - 0.12, ab(z - 4.92) - 0.03)) * 0.7;
  } }];
}
/** The pendulum behind its glass, at `a` from upright. */
export function pendulum(g: number): Things {
  const { x, y, hang, long } = CLOCK, by = y + Math.sin(g) * long, bz = hang - Math.cos(g) * long;
  return [{ stand: true, d: x + y + 0.55, box: [x + 0.17, y - 0.33, 0.75, x + 0.25, y + 0.33, 2.33], m: (_a, b, z) => { const r = hy(b - by, z - bz); S.glow = r < 0.16 ? (r < 0.05 ? 5.4 : b - by + z - bz > 0 ? 7.6 : 6.2) : 4.6; return ROOM + 6; }, f: (a, b, z) => mx(mn(hy(b - by, z - bz) - 0.16, capsule(0, b, z, [0, y, hang], [0, by, bz], 0.018, 0.018)), ab(a - x - 0.2) - 0.02, ab(b - y) - 0.31, 0.78 - z) }];
}

// --- the rest ---
export function chest(X: number, Y: number, open: boolean): Things {
  return [{ stand: true, d: X + Y, box: [X - 0.5, Y - 0.62, 0, X + 0.5, Y + 0.4, 0.95], m: (x, y, z) => { const a = x - X, b = y - Y; return open && ab(a) < 0.34 && ab(b) < 0.2 && z < 0.4 ? wood(8, -1.2) : ab(ab(a) - 0.28) < 0.045 || ab(z - 0.42) < 0.03 || (ab(a) < 0.08 && ab(z - 0.38) < 0.09) || ab(a) > 0.38 ? hard(7) : soft(7, 0.4); }, f: (x, y, z) => {
    const a = x - X, b = y - Y, body = mx(ab(a) - 0.4, ab(b) - 0.26, z - 0.44, -z, open ? -mx(ab(a) - 0.33, ab(b) - 0.19, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.41, ab((b + 0.33) * 0.94 + (z - 0.58) * 0.34) - 0.055, ab((z - 0.58) * 0.94 - (b + 0.33) * 0.34) - 0.24) : mx(ab(a) - 0.41, ab(b) - 0.27, 0.44 - z, z - 0.64 + ab(b) * 0.5));
  } }];
}
/** What he may break, as today: a small gilt chair (`cask`), or a tall jar. */
export function breakable(X: number, Y: number, cask: boolean, gone: boolean): Things {
  const s = Math.round(X * 31 + Y * 17), k = at(X, Y);
  if (gone) return [{ stand: false, d: 0, box: B(X, Y, 0.5, 0.1), m: (x, y) => (h2(Math.floor(x * 5), Math.floor(y * 5), s) < 0.5 ? wood(k, 0.6) : pale(k, 0.6)), f: (x, y, z) => { let d = 9; for (let i = 0; i < 9; i++) { const t = h2(i, s) * 3.1, u = x - X - 0.8 * (h2(i, s, 2) - 0.5), w = y - Y - 0.8 * (h2(i, s, 3) - 0.5); d = mn(d, mx(ab(u * Math.cos(t) + w * Math.sin(t)) - 0.12, ab(w * Math.cos(t) - u * Math.sin(t)) - 0.035, z - 0.05)); } return d; } }];
  if (cask) return [{ stand: true, d: X + Y, box: B(X, Y, 0.34, 1.2), m: (a, b, z) => (z > 0.42 && z < 0.54 ? soft(k, 0.8) : z > 0.62 && b - Y < -0.13 && ab(a - X) < 0.13 && z < 0.96 ? soft(k, 0.5) : hard(k, 0.5)), f: (a, b, z) => {
    const u = a - X, w = b - Y, lean = w + 0.2 + mx(0, z - 0.5) * 0.12, back = mx(hy(u / 0.8, z - 0.82) - 0.26, ab(lean) - 0.03);
    return mn(mx(ab(u) - 0.21, ab(w) - 0.21, ab(z - 0.44) - 0.06), mx(ab(ab(u) - 0.18) - 0.028, ab(ab(w) - 0.18) - 0.028, z - 0.4), back, mx(ab(ab(u) - 0.17) - 0.026, ab(lean) - 0.028, ab(z - 0.6) - 0.18), mx(ab(u) - 0.05, ab(lean) - 0.03, ab(z - 1.1) - 0.05)) * 0.9;
  } }];
  return [{ stand: true, d: X + Y, box: B(X, Y, 0.34, 0.95), m: (_a, _b, z) => (ab(z - 0.62) < 0.03 || z > 0.82 ? hard(k) : pale(k, 0.5)), f: (a, b, z) => mx(oct(a - X, b - Y, z < 0.55 ? 0.13 + 0.16 * Math.sin((z / 0.55) * 2.2) : 0.26 - (z - 0.55) * 0.6 + mx(0, z - 0.8) * 1.4), z - 0.88) * 0.8 }];
}
/** The way's own stone: eight sided, two steps, as today's. */
export function dais(x: number, y: number): void {
  put({ m: (_a, _b, z) => (S.v = z > 0.16 ? 0.4 : 0, PALE), box: B(x, y, 1.05, 0.21), f: (a, b, z) => { const q = oct(a - x, b - y, 0); return mn(mx(q - 1.02, z - 0.1), mx(q - 0.88, z - 0.2)); } });
}
