// WHAT HIS THIRD ACT IS MADE OF (floor 10, the Drowned Eye; the game: godot/scripts/act1/eye_belly_draw.gd): his belly without its bile, his gullet
// drawing open, the cart that stands before whoever is behind it, the drowned soldiers who wake in him, and his jaws shutting, seen from within.
import { h3, type Pic } from './eye_giant';
import { GULLET, ground, paintInside, vn, type Man } from './eye_inside';

type RGB = readonly [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sm = (a: number, b: number, v: number): number => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const C30 = Math.cos(Math.PI / 6);
/** His belly's picture: how large, and where its floor's middle is on it. */
export const ROOM = { w: 860, h: 500, ax: 430, ay: 262 };
/** How high his floor lies, a number every CELL dots from (-LEFT, -TOP) on. */
export const LAND = { cell: 4, w: 190, h: 134, left: 380, top: 268, low: -20, step: 0.25 };

const only = (p: Pic, keep: (o: number) => boolean): Pic => { const d = new Uint8ClampedArray(p.d); for (let o = 0; o < p.w * p.h; o++) if (!keep(o)) d[o * 4 + 3] = 0; return { ...p, d }; };

/** The five ways a soldier is painted turned: toward us, half, across, half away, away (the others are these turned over). */
export const TURNS = [0, 0.8, 1.57, 2.36, 3.14];
/** What he does, and in how many pictures: walks, wakes, strikes, falls. */
export const DOES: [string, number][] = [['walk', 8], ['wake', 6], ['strike', 6], ['fall', 5]];
const man = (does: string, k: number, face: number, seed: number): Man => {
  const m: Man = { c: [0, 0, 0], face, seed, k: 1.12, cut: true, tilt: 0.12, arms: [0.55, 0.62], stride: 0 };
  if (does === 'walk') return { ...m, stride: k / 8, tilt: 0.16 * Math.sin((k / 8) * Math.PI * 2), arms: [0.5 + 0.12 * Math.sin((k / 8) * Math.PI * 2), 0.6 - 0.12 * Math.sin((k / 8) * Math.PI * 2)] };
  if (does === 'wake') { const u = sm(-0.5, 5, k); return { ...m, c: [0, -42 * (1 - u), 0], tilt: 0.9 * (1 - u), arms: [1 - 0.5 * u, 0.9 - 0.3 * u] }; }
  // (his sword goes up and back; comes down across him; he hangs after it)
  if (does === 'strike') return { ...m, stride: [0, 0.05, 0.1, 0.25, 0.25, 0.12][k], tilt: [-0.1, -0.35, -0.45, 0.7, 0.8, 0.4][k], arms: [[0.5, 0.35, 0.3, 0.6, 0.6, 0.55][k], [0.8, 1.15, 1.3, 0.1, -0.1, 0.3][k]] };
  const u = k / 4;
  return { ...m, c: [0, -30 * u * u, 0], tilt: 0.4 + 2.2 * u, arms: [0.9, 0.2] };
};

let made: ReturnType<typeof paintInside> | null = null;
export const room = (): ReturnType<typeof paintInside> => (made ??= paintInside({ bare: true, bile: -99, gullet: 0, day: 1, men: [] }, ROOM.w, ROOM.h, ROOM.ax, ROOM.ay));

/** The jaws from within: `s` -1 the upper, 1 the lower; its gum's edge runs through the picture's middle line. */
function jaw(s: number): Pic {
  const W = 1040, H = 330, mid = s < 0 ? 210 : 120;
  const pic: Pic = { w: W, h: H, ax: W / 2, ay: mid, d: new Uint8ClampedArray(W * H * 4), z: new Float32Array(W * H) } as Pic;
  const px = (x: number, y: number, c: RGB): void => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) pic.d.set([c[0], c[1], c[2], 255], (y * W + x) * 4); };
  const line = (x: number): number => mid + s * (40 * ((x - W / 2) / 470) ** 2 * -1 + 6 * Math.sin(x * 0.012)) ;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const e = line(x), d = s * (y - e) - 4 * vn(x * 0.06, s, 81);
    if (d < 0) continue;
    const rib = Math.abs(vn(x * 0.03 + d * 0.004, d * 0.03, 82) - 0.5);
    px(x, y, d < 3 ? hex('#d86b52') : d < 9 ? hex('#8a2a2c') : d < 24 + 20 * vn(x * 0.03, 3, 83) ? hex('#4c1526') : d < 70 + 30 * vn(x * 0.02, 5, 84) ? hex(rib < 0.05 ? '#3a1024' : '#230a1a') : hex(rib < 0.04 ? '#170812' : '#0a040b'));
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 38; i++) {
    const x0 = 24 + i * 26.5 + (s > 0 ? 13 : 0) + (h3(i, s, 85) - 0.5) * 9 + row * 9;
    const u = Math.abs((x0 - W / 2) / 500);
    if (u > 1) continue;
    const L = (row ? 84 : 52) * (0.65 + 0.6 * h3(i, s, 86)) * (0.55 + 0.45 * (1 - u * u)), w = (row ? 11 : 7) * (0.8 + 0.4 * h3(i, s, 87));
    const y0 = line(x0) + s * (row ? 24 : 5);
    for (let v = -8; v < L; v++) {
      const r = w * (1 - Math.max(0, v) / L) ** 0.8, bend = (h3(i, s, 88) - 0.5) * 12 * (v / L) ** 2;
      for (let a = -r; a <= r; a++) px(x0 + a + bend, y0 - s * v, a > r - 1.2 || a < -r + 1 ? hex('#3b2933') : v < 2 + 5 * h3(Math.round(x0 + a), i, 90) ? hex('#4c1526') : v < 9 ? hex('#8a6a4c') : a < -r * 0.3 ? hex('#fdf6da') : a < r * 0.35 ? hex('#d8c892') : hex('#937a55'));
    }
  }
  return pic;
}

export function bellyBits(): Record<string, () => Pic[]> {
  return {
    room: () => [room()],
    gullet: () => {
      const cx = Math.round(ROOM.ax + GULLET[0]), cy = Math.round(ROOM.ay + GULLET[2] * 0.5 - GULLET[1] * C30), R = 96;
      return [0, 0.25, 0.5, 0.75, 1].map((g) => {
        const p = paintInside({ bare: true, bile: -99, gullet: g, day: 1, men: [] }, R * 2, R * 2, ROOM.ax - (cx - R), ROOM.ay - (cy - R));
        return only(p, (o) => (p.mat[o] === 10 || p.mat[o] === 9 || (p.mat[o] === 0 && p.data[o * 2 + 1] === 0)) && Math.hypot((o % (R * 2)) - R, Math.floor(o / (R * 2)) - R) < R - 2);
      });
    },
    cart: () => { const p = room(); return [only(p, (o) => p.mat[o] === 99)]; },
    drowned: () => [1, 3].flatMap((seed) => DOES.flatMap(([d, n]) => TURNS.flatMap((f) => Array.from({ length: n }, (_, k) => paintInside({ only: true, bile: -99, gullet: 0, day: 1, men: [man(d, k, f, seed)] }, 120, 96, 60, 74))))),
    teeth: () => [jaw(-1), jaw(1)],
  };
}
export const land = (): Uint8Array => { const g = new Uint8Array(LAND.w * LAND.h); for (let j = 0; j < LAND.h; j++) for (let i = 0; i < LAND.w; i++) g[j * LAND.w + i] = Math.max(0, Math.min(255, Math.round((ground(i * LAND.cell - LAND.left, j * LAND.cell - LAND.top) - LAND.low) / LAND.step))); return g; };
