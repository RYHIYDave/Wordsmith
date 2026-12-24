// THE CITY'S OWN PIECES for a town's grounds (yard_kit.ts has the ground, the walls, the towers): timbered houses with their storeys standing out one over the other, steep
// roofs of red tile or of slate, dormers, chimneys; streets on arches; cobbles, a market, a fountain. No snow here: the kit's snow and ice are this place's pale
// worn stone and its slate (`CITY`, its stuffs).
import * as A from './solid/world';
import type { RGB, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { leanDark } from './lean';
import { CLOTH, EARTH, FIR, GLOW, ICE as SLATE, IRON, O, PAVE, SNOW as PALE, STONE, STUFFS as YARD, WOOD, alive, at, dim, glow, lamp } from './yard_kit';

export const PLASTER = 10, TILE = 11, SLATE_ROOF = 7;
const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const all = (t: RGB[], k = 0.84): RGB[] => t.map((c) => dim(c, k));
export const CITY: Stuff[] = YARD.slice();
CITY[PALE] = { warm: true, tones: all([[24, 20, 48], [35, 30, 66], [50, 45, 88], [68, 64, 112], [90, 88, 138], [116, 117, 164], [146, 150, 188], [178, 182, 208], [210, 212, 224]]) };
CITY[SLATE] = { tones: all([[13, 14, 40], [17, 21, 53], [23, 30, 68], [31, 41, 86], [41, 55, 104], [53, 71, 122], [70, 92, 143], [98, 122, 166], [142, 162, 194]]) };
CITY[PLASTER] = { warm: true, tones: all([[28, 22, 48], [42, 33, 66], [60, 49, 86], [82, 70, 108], [108, 96, 130], [138, 126, 152], [168, 158, 174], [198, 190, 196], [226, 220, 216]]) };
CITY[TILE] = { warm: true, tones: all([[28, 14, 42], [42, 20, 53], [59, 27, 61], [79, 36, 67], [101, 48, 72], [124, 63, 79], [148, 83, 90], [176, 112, 108], [206, 152, 138]]) };
CITY[EARTH] = { warm: true, tones: all([[18, 16, 42], [26, 24, 58], [37, 34, 76], [50, 46, 94], [66, 62, 112], [86, 82, 132], [110, 106, 154], [140, 136, 178], [172, 170, 200]]) };

export type House = { roof?: number; seed?: number; lit?: number; chimney?: number; dormers?: number; shut?: boolean };
/** Windows that a story opens and shuts, by house (its seed), side, storey and bay (`seed * 1000 + (toward +x ? 500 : 0) + storey * 50 + bay`): 0 shuttered, 1 the leaves half back, 2 open, dark, 3 a lamp behind it. */
export const SHUTTERS = new Map<number, number>();
/** Bays of a ground floor that have neither window nor door (the same keys, storey 0); and who leans on a front that looks toward +x: [the front's x, his y]. */
export const BARE = new Set<number>(), LEANS: [number, number][] = [];
const FIRST = 1.5, NEXT = 1.3, JETTY = 0.12, PITCH = 0.92;
/** A house of the city: from (x0, y0) to (x1, y1), its foot at `g`, so many storeys, its ridge along 'x' or 'y'. The eye sees its sides toward +x and +y. */
export function timber(x0: number, y0: number, x1: number, y1: number, g: number, storeys: number, ridge: 'x' | 'y', o: House = {}): void {
  const X = (x0 + x1) / 2, Y = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2, seed = o.seed ?? Math.round(x0 * 7 + y0 * 13), roof = o.roof ?? (h2(seed, 1, 120) < 0.62 ? TILE : SLATE), eaves = FIRST + NEXT * (storeys - 1), out = JETTY * (storeys - 1), half = (ridge === 'x' ? ry : rx) + out, peak = eaves + half * PITCH, long = (ridge === 'x' ? rx : ry) + out, put = at(X, Y, g), R = mx(rx, ry) + out;
  const level = (z: number): number => mn(storeys - 1, mx(0, Math.floor((z - FIRST) / NEXT) + 1)), foot = (n: number): number => (n ? FIRST + NEXT * (n - 1) : 0);
  // (what a place on a wall is: which side, which bay, how far from the bay's middle, how high in its storey)
  type On = { x: boolean; i: number; q: number; w: number; n: number; zz: number; H: number; e: number };
  const ON: On = { x: true, i: 0, q: 0, w: 1, n: 0, zz: 0, H: 1, e: 0 };
  const on = (a: number, b: number, z: number): On => {
    const n = level(z), k = n * JETTY, da = a - rx - k, db = b - ry - k; ON.x = da > db; ON.n = n;
    const u = ON.x ? b : a, L = (ON.x ? ry : rx) + k, c = mx(1, Math.round((2 * L) / 0.92)); ON.w = (2 * L) / c; ON.i = mn(c - 1, mx(0, Math.floor((u + L) / ON.w))); ON.q = u + L - (ON.i + 0.5) * ON.w; ON.zz = z - foot(n); ON.H = n ? NEXT : FIRST; ON.e = mn(u + L, L - u); return ON;
  };
  const kindOf = (p: On): number => { if (!p.n && BARE.has(seed * 1000 + (p.x ? 500 : 0) + p.i)) return 0; const r = h2(seed + p.i * 7 + (p.x ? 50 : 0), p.n * 13, 121); return p.n === 0 ? (r > 0.72 ? 2 : r > 0.25 ? 1 : 0) : r > 0.3 ? 1 : 0; }; // (0 bare, 1 a window, 2 a door)
  const isLit = (p: On): boolean => !o.shut && h2(seed + p.i * 11 + (p.x ? 70 : 0), p.n * 5 + 2, 122) < (o.lit ?? 0.42);
  const gable = (a: number, b: number): number => half - ab(ridge === 'x' ? b : a);
  put((a, b, z) => {
    let d = 9;
    for (let n = 0; n < storeys; n++) { const k = n * JETTY, top = n === storeys - 1 ? eaves + mx(0, gable(a, b)) * PITCH - 0.05 : foot(n + 1); d = mn(d, mx(ab(a) - rx - k, ab(b) - ry - k, (z - top) * (n === storeys - 1 && z > eaves ? 0.73 : 1), foot(n) - (n ? 0.02 : 0.8) - z)); }
    return d;
  }, (a, b, z) => (level(z) ? PLASTER : z < 0.32 ? PALE : STONE), R + 0.1, peak, { z0: -0.7, ry: R + 0.1, v: (a, b, z) => {
    let dark = 0; if (LEANS.length && z < 2 && a > rx - 0.05) for (const [lx, ly] of LEANS) if (ab(x1 - lx) < 0.1) { const u = b + Y - ly; dark += leanDark(u, z) - 1.3 * mn(1, mx(0, (1.75 - ab(u)) / 0.35)); }
    return front(a, b, z) + dark;
  } });
  function front(a: number, b: number, z: number): number {
    const p = on(a, b, z), T = z > eaves; let v = 0;
    if (T) {
      // (the gable: one post up its middle, two slanting, a little window that burns or not)
      const u = p.x ? b : a, zz = z - eaves;
      if (ab(u) < 0.17 && zz > 0.28 && zz < 0.72 && half > 1.2) { if (ab(u) > 0.135 || zz < 0.32 || zz > 0.68) return (S.m = WOOD), 0.4; return ab(u) < 0.02 ? ((S.m = WOOD), -1) : h2(seed, 9, 122) < (o.lit ?? 0.42) && !o.shut ? glow(5 + (zz < 0.5 ? 1 : 0)) : ((S.m = SLATE), -1.6); }
      return zz < 0.09 || ab(ab(u) - zz * 0.4 - half * 0.32) < 0.055 || ab(u) < 0.05 ? ((S.m = WOOD), -0.3) : (noise(a * 3 + b, z * 3, 5) - 0.5) * 0.6;
    }
    const st = SHUTTERS.size && p.n ? SHUTTERS.get(seed * 1000 + (p.x ? 500 : 0) + p.n * 50 + p.i) : undefined, k = st !== undefined ? 1 : kindOf(p), aq = ab(p.q);
    if (p.n === 0) {
      if (k === 2 && p.zz < 1.08) { if (aq < 0.24 && p.zz < 1.02) return (S.m = WOOD), ((p.q * 9 + 40) % 1) < 0.16 ? -1.4 : aq > 0.2 ? 0.7 : -0.5; if (aq < 0.33) return (S.m = PALE), 0.5; }
      if (k === 1 && aq < 0.24 && p.zz > 0.55 && p.zz < 1.08) return pane(p, 0.55, 1.08, 0.24, isLit(p));
      return 0;
    }
    if (k === 1) {
      if (st !== undefined && st < 2 && p.zz > 0.4 && p.zz < 1.0 && (st ? aq > 0.13 && aq < 0.3 : aq < 0.25)) { const e = st ? mn(aq - 0.13, 0.3 - aq) : mn(aq, 0.25 - aq), f = mn(e, p.zz - 0.4, 1.0 - p.zz); return (S.m = h2(seed, 3, 124) > 0.5 ? CLOTH : FIR), f < 0.018 ? -2.4 : ab(p.zz - 0.52) < 0.03 || ab(p.zz - 0.88) < 0.03 ? 1.1 : ((p.zz * 11) % 1) < 0.3 ? -0.9 : 0.4; }
      if (aq < 0.25 && p.zz > 0.4 && p.zz < 1.0) return pane(p, 0.4, 1.0, 0.25, st !== undefined ? st === 3 : isLit(p));
      // (its shutters, thrown open to both sides)
      if (aq < 0.39 && p.zz > 0.4 && p.zz < 1.0 && (st !== undefined ? st > 1 : h2(seed + p.i, p.n, 123) > 0.4)) return (S.m = h2(seed, 3, 124) > 0.5 ? CLOTH : FIR), ((p.zz * 11) % 1) < 0.3 ? -0.9 : 0.4;
    }
    // THE FRAME: sill, rail and head; a post at each bay's edge; where there is no window a brace or two
    const post = p.w / 2 - aq < 0.05, rail = p.zz < 0.1 || p.zz > p.H - 0.09 || ab(p.zz - 0.34) < 0.045, brace = k === 0 && p.zz > 0.34 && ab(p.q * (h2(p.i, seed, 125) > 0.5 ? 1 : -1) - (p.zz - 0.72) * 0.62) < 0.05;
    if (post || rail || brace) return (S.m = WOOD), p.zz > p.H - 0.09 ? -0.9 : 0.1;
    v = (noise(a * 2.6 + b * 2.6, z * 2.6, 6) - 0.5) * 1.0 - (p.zz > p.H - 0.24 ? 0.6 : 0);
    return v + (h2(p.i + p.n * 9, seed, 126) - 0.5) * 0.4;
  }
  function pane(p: On, z0: number, z1: number, w: number, lit: boolean): number {
    const aq = ab(p.q), e = mn(w - aq, p.zz - z0, z1 - p.zz);
    if (e < 0.04) return (S.m = WOOD), p.zz - z0 < 0.04 ? 1.2 : 0.2;
    if (aq < 0.018 || ab(p.zz - (z0 + z1) / 2 - 0.06) < 0.018) return (S.m = WOOD), -0.9;
    // (light behind it, brightest low down where the lamp stands; or the night in it)
    return lit ? glow(4 + Math.round(h2(seed + p.i, p.n, 127)) + (p.zz < (z0 + z1) / 2 ? 1 : 0)) : ((S.m = SLATE), p.q + p.zz < z0 + 0.24 ? 0.4 : -1.5);
  }
  // THE ROOF: courses of tile, each its own tone; it stands out over the walls, its edge a line of light
  put((a, b, z) => { const w = ridge === 'x' ? b : a, l = ridge === 'x' ? ab(a) : ab(b), s = z - eaves - (half - ab(w)) * PITCH; return mx(l - long - 0.14, ab(w) - half - 0.2, ab(s * 0.735 - 0.05) - 0.06); }, roof, R + 0.4, peak + 0.4, { z0: eaves - 0.5, v: (a, b, z) => {
    const w = ridge === 'x' ? b : a, l = ridge === 'x' ? a : b, s = z - eaves - (half - ab(w)) * PITCH;
    if (s * 0.735 - 0.05 < 0.03) return -1.2;
    const c = Math.floor(ab(w) / 0.17), f = ab(w) / 0.17 - c, t = l / 0.2 + (c & 1) * 0.5, i = Math.floor(t);
    if (ab(w) < 0.07) return 0.9;
    if (noise(a * 1.3 + X, b * 1.3 + Y, 128) > 0.87 && h2(i, c, 129) > 0.45) return -1.3 + (t - i) * 0.4;
    return (f > 0.84 ? -1.0 : 0) + (h2(i + 60, c + seed, 130) - 0.5) * 1.15 + (t - i < 0.12 ? -0.35 : 0) + (noise(a * 0.6 + X, b * 0.6 + Y, 131) - 0.5) * 0.8;
  } });
  for (let d = 0; d < (o.dormers ?? 0); d++) {
    const l0 = ((d + 0.5) / (o.dormers ?? 1) - 0.5) * 2 * long * 0.8, w0 = half * 0.52, zb = eaves + (half - w0) * PITCH, T = (f: F3): F3 => (ridge === 'x' ? (a, b, z) => f(b - w0, a - l0, z - zb) : (a, b, z) => f(a - w0, b - l0, z - zb));
    put(T((u, q, z) => mx(ab(q) - 0.28, u - 0.12, -0.9 - u, z - 0.5 + mx(0, ab(q)) * 0.7, -0.5 - z)), PLASTER, R + 0.4, peak + 0.5, { z0: eaves - 0.3, v: T((u, q, z) => (u > 0.1 && ab(q) < 0.17 && z > -0.02 && z < 0.3 ? (ab(q) < 0.02 ? ((S.m = WOOD), -1) : h2(seed + d, 4, 132) < (o.lit ?? 0.42) + 0.15 ? glow(5) : ((S.m = SLATE), -1.4)) : u > 0.1 ? ((S.m = WOOD), 0) : -0.4)) });
    put(T((u, q, z) => mx(ab(q) - 0.38, u - 0.22, -1 - u, ab((z - 0.55 + ab(q) * 0.7) * 0.82) - 0.045)), roof, R + 0.5, peak + 0.6, { z0: eaves - 0.3, v: () => 0.3 });
  }
  if (o.chimney !== undefined) { const l0 = o.chimney * long, cx = ridge === 'x' ? l0 : -half * 0.35, cy = ridge === 'x' ? -half * 0.35 : l0; put((a, b, z) => mn(mx(ab(a - cx) - 0.2, ab(b - cy) - 0.2, z - peak - 0.45), mx(ab(a - cx) - 0.25, ab(b - cy) - 0.25, ab(z - peak - 0.4) - 0.05)), (_a, _b, z) => (z > peak + 0.44 ? PALE : STONE), R + 0.2, peak + 0.6, { z0: eaves - 0.4 }); if (h2(seed, 6, 133) > 0.35) alive.smoke.push([X + cx, Y + cy, g + peak + 0.5]); }
  void box;
}
/** A mass of dressed stone the city stands on: its top paved; `arches`: a street carried on them, seen on the side toward +x or +y. */
export function mass(x0: number, y0: number, x1: number, y1: number, foot: number, top: number, arches?: 'x' | 'y'): void {
  at(0, 0, 0)((x, y, z) => {
    let d = mx(x0 - x, x - x1, y0 - y, y - y1, z - top, foot - z);
    if (arches) { const u = arches === 'x' ? y - y0 : x - x0, w = arches === 'x' ? x1 - x : y1 - y, p = (((u / 2.4) % 1) + 1) % 1 - 0.5, r = Math.hypot(p * 2.4, mx(0, z - foot - 1.0)); d = mx(d, -mx(r - 0.78, w - 1.3)); }
    return d;
  }, (x, y, z) => (z > top - 0.03 ? PAVE : STONE), 0, 0, { v: (x, y, z) => (arches && z < top - 0.03 ? (((arches === 'x' ? x1 - x : y1 - y) > 0.1 ? -1.4 : 0)) : 0) });
  const q = A.objsNow()[A.objsNow().length - 1]; q.x0 = x0 + O; q.x1 = x1 + O; q.y0 = y0 + O; q.y1 = y1 + O; q.z0 = foot; q.z1 = top;
}
/** Cobbles, worn along the middle, wet here and there. */
export function cobbles(x: number, y: number): number {
  const j = Math.floor(y * 4.2), o = (j & 1) * 0.5, i = Math.floor(x * 3.4 + o), u = x * 3.4 + o - i, v = y * 4.2 - j, wet = noise(x * 0.5, y * 0.5, 134);
  S.m = PAVE;
  if (mn(u, 1 - u, v, 1 - v) < 0.12) return -1.2;
  return (h2(i, j, 135) - 0.5) * 1.1 + (wet > 0.68 ? 1.1 : 0) - 0.3;
}
/** THE FEN outside the wall: black water, ribs of mud, rushes. */
export function fen(x: number, y: number): number {
  const m = noise(x * 0.3, y * 0.3, 136) + 0.3 * noise(x * 1.1, y * 1.1, 137);
  if (m > 0.8) {
    // (rushes in clumps, a few blades each, on mud hardly lighter than the water)
    const i = Math.floor(x * 1.7), j = Math.floor(y * 1.7), a = (x * 1.7 - i - 0.3 - 0.4 * h2(i, j, 141)) / 1.7, b = (y * 1.7 - j - 0.3 - 0.4 * h2(i, j, 142)) / 1.7, u = (a - b) * 32, w = -(a + b) * 16;
    if (h2(i, j, 138) > 0.35) for (let n = 0; n < 6; n++) { const l = (n - 2.5) * 0.34, t = 7 + 8 * h2(i + n, j, 143); if (w > -1 && w < t && ab(u - l * w * 0.5 - (n - 2.5) * 1.4) < 0.7) return (S.m = FIR), w > t * 0.7 ? 1.4 : -0.3; }
    S.m = SLATE; return -1.7 + (m - 0.8) * 1.2;
  }
  // (the water: black, long thin streaks where the moon finds it)
  S.m = SLATE; const q = (x + y) * 3.1 + noise((x - y) * 0.35, (x + y) * 2, 139) * 2.4, k = q - Math.floor(q);
  return m > 0.775 ? -0.7 : k < 0.12 && noise((x - y) * 0.28, (x + y) * 1.3, 140) > 0.64 ? 0.9 : -4;
}
/** A street lamp on its post. */
export function streetLamp(x: number, y: number, tall = 2, z?: number): void {
  at(x, y, z)((a, b, c) => mn(mx(oct(a, b, 0.045), c - tall), mx(oct(a, b, 0.12), c - 0.14), mx(oct(a, b, 0.13 - mx(0, c - tall - 0.3) * 0.8), ab(c - tall - 0.16) - 0.18)), (_a, _b, c) => (c > tall && c < tall + 0.28 ? GLOW : IRON), 0.2, tall + 0.5, { safe: true, v: (_a, _b, c) => (c > tall && c < tall + 0.28 ? glow(7) : 0) });
  const q = A.objsNow()[A.objsNow().length - 1]; lamp(x, y, q.z0 + 0.6 + tall + 0.15, 3.6, 1.05, 2.2); alive.lanterns.push([x, y, q.z0 + 0.6 + tall + 0.14]);
}
/** A string of paper lanterns from a to b (x, y, z), sagging, `n` of them. */
export function garland(a: number[], b: number[], n: number, sag = 0.4): void {
  const P = (t: number): number[] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)], K = 10;
  for (let k = 0; k < K; k++) { const p = P(k / K), q = P((k + 1) / K), m = [0, 1, 2].map((i) => (p[i] + q[i]) / 2); at(m[0], m[1], m[2])((x, y, z) => capsule(x, y, z, [p[0] - m[0], p[1] - m[1], p[2] - m[2]], [q[0] - m[0], q[1] - m[1], q[2] - m[2]], 0.014, 0.014), WOOD, ab(q[0] - p[0]) / 2 + 0.05, ab(q[2] - p[2]) / 2 + 0.05, { ry: ab(q[1] - p[1]) / 2 + 0.05, z0: -ab(q[2] - p[2]) / 2 - 0.05, clear: true }); }
  for (let k = 0; k < n; k++) { const p = P((k + 0.5) / n); at(p[0], p[1], p[2])((x, y, z) => (Math.hypot(x, y, (z + 0.16) * 1.15) - 0.115), GLOW, 0.13, 0.02, { z0: -0.3, safe: true, clear: true, v: (_x, _y, z) => glow(ab(z + 0.16) > 0.075 ? 4 : 6 + (k & 1)) }); if (k % 2 === 0) lamp(p[0], p[1], p[2] - 0.16, 1.9, 0.6); }
}
/** A market stall under a striped cloth. */
export function stall(X: number, Y: number, g: number, m = CLOTH): void {
  const put = at(X, Y, g);
  put((a, b, z) => mn(mx(ab(ab(a) - 0.8) - 0.04, ab(ab(b) - 0.5) - 0.04, z - 1.5), mx(ab(a) - 0.82, ab(b - 0.1) - 0.36, ab(z - 0.6) - 0.05), mx(ab(a) - 0.78, ab(b - 0.1) - 0.3, z - 0.56)), WOOD, 1, 1.6);
  put((a, b, z) => mx(ab(a) - 1.0, ab(b) - 0.75, ab((z - 1.62 + b * 0.36) * 0.94) - 0.035), PLASTER, 1.05, 2, { z0: 1.1, v: (a) => (Math.floor((a + 5) / 0.28) & 1 ? ((S.m = m), 0.4) : 0.3) });
}
/** A round basin, a shaft in it with a bowl: the water runs over. */
export function fountain(X: number, Y: number, g: number): void {
  const put = at(X, Y, g);
  put((a, b, z) => mn(mx(oct(a, b, 1.3), -oct(a, b, 1.08), z - 0.42), mx(oct(a, b, 0.2 + mx(0, 0.4 - z) * 0.3), z - 1.3), mx(oct(a, b, 0.2 + (z - 1.0) * 1.2), ab(z - 1.2) - 0.14)), PALE, 1.4, 1.5);
  put((a, b, z) => mx(oct(a, b, 1.1), z - 0.3), SLATE, 1.2, 0.32, { v: (a, b) => (((Math.hypot(a, b) * 5) % 1) < 0.2 ? 1.8 : 0) });
}
