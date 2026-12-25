// WHAT CHANGES IN THE CAMP AS HIS STORY GOES (godot/scripts/city_gate.gd, city_stair.gd, city_more.gd have the moments and their times): each piece drawn at a step of it.
//   On the houses and the gate (part of the grounds' picture, baked as patches over it: tools/grounds_bake.ts): THE PORTCULLIS and its bar, THE ORDER'S BANNER torn down
//   and the city's let down in its place, the shard on the gate's tower, THE CHAINS over the hill stair, nine windows' SHUTTERS (city_kit.ts SHUTTERS).
//   On the square (movers of the camp's own, camp_anew.ts): THE SPOUT and its trough, THE BREAD OVEN, THE TWO CARTS across the street.
import './town_anew'; // (first: it and town_things.ts look into one another)
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import * as A from './solid/world';
import { SHUTTERS, SLATE_ROOF } from './city_kit';
import { EARTH, IRON as YIRON, SNOW as PALE, WOOD as YWOOD, at as yat } from './yard_kit';
import { CANVAS, EMBER, FLAG, IRON, STONE, TEAL, WOOD, at, coals, flame, light } from './town_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The nine windows, in the order they are thrown open: the house (its seed), its side toward +x or not, its storey, its bay. */
export const WINDOWS: [number, boolean, number, number][] = [[3, false, 1, 0], [3, false, 1, 2], [3, false, 1, 4], [8, false, 1, 1], [33, true, 1, 0], [33, true, 1, 2], [33, true, 2, 1], [33, true, 2, 3], [41, true, 1, 1]];
/** How the banner goes: [the Order's: 0 hangs, to 1 a heap on the ground, 2 gone; the city's: -1 not there, 0 rolled up, 1 let down]. */
export const BANNER: [number, number][] = [[0, -1], [0.08, -1], [0.16, -1], [0.24, -1], [0.32, -1], [0.4, -1], [0.52, -1], [0.64, -1], [0.75, -1], [0.85, -1], [1, 0], [1, 0.2], [1, 0.45], [1, 0.7], [1, 0.9], [1, 1], [2, 1]];
/** As the grounds' own picture has it: all of it done. */
const DONE = { port: 0, bar: 1, banner: 16, shard: 2, stair: 8 };
export const CITY_NOW = { ...DONE };
/** (how much higher than a man's reach the banners' rod hangs, over the arch) */
const UP = 0.62;
export const PORT = [0, 0.08, 0.2, 0.36, 0.55, 0.77, 1], BAR = [0, 0.25, 0.5, 0.75, 1];
/** Each piece's steps, as patches over the grounds: its box in the town's own tiles [x0, y0, z0, x1, y1, z1], how many steps, how one is set. */
export const PATCHES: { key: string; n: number; box: number[]; set: (k: number) => void }[] = [
  // (0 down and barred; then its bar run out, step by step; then up, step by step, no bar)
  { key: 'port', n: BAR.length + PORT.length - 1, box: [9.9, 20.9, -0.2, 11.6, 24.2, 3.3], set: (k) => { CITY_NOW.bar = k < BAR.length ? BAR[BAR.length - 1 - k] : 0; CITY_NOW.port = k < BAR.length ? 0 : PORT[k - BAR.length + 1]; } },
  { key: 'banner', n: BANNER.length, box: [11, 21.3, -0.2, 12.6, 23.7, 4.3], set: (k) => { CITY_NOW.banner = k; } },
  { key: 'shard', n: 3, box: [11.2, 24.2, -0.2, 12.6, 26, 4.4], set: (k) => { CITY_NOW.shard = k; } },
  { key: 'stair', n: 9, box: [27.2, 13.8, -0.1, 29.6, 14.8, 2.9], set: (k) => { CITY_NOW.stair = k; } },
  ...WINDOWS.map((w, i) => ({ key: `window${i}`, n: 4, box: windowBox(w), set: (k: number) => { SHUTTERS.set(keyOf(w), k); } })),
];
export function cityDone(): void { Object.assign(CITY_NOW, DONE); SHUTTERS.clear(); for (const w of WINDOWS) SHUTTERS.set(keyOf(w), 3); }
function keyOf([seed, x, n, i]: [number, boolean, number, number]): number { return seed * 1000 + (x ? 500 : 0) + n * 50 + i; }
/** (the houses' fronts as camp_grounds.ts stands them: where a bay's middle is) */
function windowBox([seed, x, n, i]: [number, boolean, number, number]): number[] {
  const [a0, a1, f] = ({ 3: [16, 20.3, 14], 8: [20.3, 24.2, 14], 33: [14, 17.4, 16], 41: [17.4, 21, 16] } as Record<number, number[]>)[seed], k = n * 0.12, L = a1 - a0 + 2 * k, c = Math.round(L / 0.92), m = a0 - k + ((i + 0.5) * L) / c, z = 1.5 + 1.3 * (n - 1);
  return x ? [f + k - 0.02, m - 0.48, z + 0.3, f + k + 0.06, m + 0.48, z + 1.1] : [m - 0.48, f + k - 0.02, z + 0.3, m + 0.48, f + k + 0.06, z + 1.1];
}

/** THE GATE'S OWN: its portcullis, the bar across it, what hangs over it, the shard on its tower. */
export function gateThings(): void {
  const up = CITY_NOW.port * 2.45, bar = CITY_NOW.bar;
  yat(10.5, 22.5, 0)((a, b, z0) => { const z = z0 - up; return mx(mn(ab(((b / 0.28 + 20.5) % 1) - 0.5) * 0.28 - 0.035, ab((((z + 4.2) / 0.42 + 20.5) % 1) - 0.5) * 0.42 - 0.03), ab(a) - 0.04, -z + 0.12 * ab((((b / 0.28 + 20.5) % 1) - 0.5) * 2), Math.hypot(b, mx(0, z0 - 1.6)) - 1.4); }, YIRON, 0.1, 3.1, { ry: 1.45, clear: true });
  // (two hooks of iron, and a beam run out from the one to the other)
  yat(11.18, 22.5, 0)((a, b, z) => mx(ab(ab(b) - 1.43) - 0.05, ab(a) - 0.12, ab(z - 0.86) - 0.13, -mx(ab(z - 0.94) - 0.09, a - 0.06)), YIRON, 0.14, 1.05, { ry: 1.55, clear: true });
  if (bar > 0) { const z1 = bar < 1 ? 1.12 : 0.95; yat(11.18, 22.5, 0)((a, b, z) => mx(ab(a) - 0.055, ab(z - z1) - 0.085, b - 1.6, 1.6 - 3.2 * bar - b), YWOOD, 0.1, 1.3, { ry: 1.65, clear: true, v: (_a, b, z) => (ab(ab(b) - 0.7) < 0.05 ? ((S.m = YIRON), 0.6) : z > z1 + 0.06 ? 1 : 0.2) }); }
  const [o, c] = BANNER[CITY_NOW.banner];
  // THE ORDER'S: black, a shut mouth on it in pale thread; its right tie goes, it swings down from the left, then falls and lies
  if (o < 0.9) {
    const t = mn(1, o / 0.4), w = t * 1.2, f = mx(0, (o - 0.4) / 0.45), dz = f * f * 3.1, cw = Math.cos(w), sw = Math.sin(w), W = 0.44 * (1 - 0.35 * t), T = (q: F3): F3 => (a, b, z) => { const u = b + 0.44, v = z + dz - 3.3; return q(a, u * cw + v * sw - 0.44, v * cw - u * sw + 3.3); };
    yat(11.2, 22.5, UP)(T((a, b, z) => mx(ab(a - 0.02 - (0.03 + 0.05 * t) * Math.sin(b * 9 + z * 4 + o * 9)) - 0.03, ab(b) - W, ab(z - 2.5) - 0.8 + 0.07 * ab(Math.sin(b * 13))) * 0.75), EARTH, 0.16, 3.5, { ry: 1.6, z0: -0.7, v: T((_a, b, z) => { const q = Math.hypot(b, (z - 2.62) * 1.5); return ab(ab(b) - W + 0.05) < 0.02 ? ((S.m = PALE), -1.2) : ab(q - 0.24) < 0.035 || (ab(z - 2.62) < 0.022 && ab(b) < 0.27) || (ab(z - 2.62) < 0.09 && ab((((b + 0.5) / 0.11) % 1) - 0.5) < 0.16 && ab(b) < 0.2) ? ((S.m = PALE), 0.6) : z < 1.9 && noise(b * 6, z * 5, 160) > 0.55 ? -2.6 : -3.4; }) });
  } else if (o < 2) yat(11.75, 22.5, 0)((a, b, z) => (z - 0.17 * mx(0, 1 - Math.hypot(a / 0.42, b / 0.62)) - 0.07 * noise(a * 7, b * 5, 161) * (Math.hypot(a / 0.45, b / 0.68) < 1 ? 1 : 0) + (Math.hypot(a / 0.45, b / 0.68) < 1 ? 0 : 0.2)) * 0.5, EARTH, 0.5, 0.3, { ry: 0.72, z0: 0, v: (a, b) => (ab(((a * 4 + b * 2.2 + 9) % 1) - 0.5) < 0.1 ? -1.2 : ab(((a * 1.7 - b * 2.6 + 9) % 1) - 0.5) < 0.06 && Math.hypot(a, b) < 0.4 ? ((S.m = PALE), 0) : -3) });
  // THE CITY'S: slate blue, its open book, from a rod
  // (the rod is always there, on two hooks in the wall: the one hangs from it, then the other)
  yat(11.16, 22.5, UP)((a, b, z) => mn(mx(Math.hypot(a, z - 3.3) - 0.03, ab(b) - 0.56), mx(ab(ab(b) - 0.5) - 0.025, ab(a + 0.05) - 0.09, ab(z - 3.3) - 0.05)), (_a, b) => (ab(ab(b) - 0.5) < 0.03 ? YIRON : YWOOD), 0.16, 3.45, { ry: 0.6, z0: 3.1, v: () => 0.8 });
  if (c >= 0) {
    yat(11.16, 22.5, UP)((a, b, z) => mx(Math.hypot(a, z - 3.3) - 0.035 - 0.06 * (1 - c), ab(b) - 0.5), YWOOD, 0.14, 3.45, { ry: 0.55, z0: 3.1, v: () => 0.8 });
    if (c > 0) { const L = 1.5 * c, m = 3.3 - L / 2; yat(11.14, 22.5, UP)((a, b, z) => mx(ab(a - 0.02 - 0.03 * Math.sin(b * 9 + z * 4)) - 0.025, ab(b) - 0.42, ab(z - m) - L / 2 + (z < m ? mx(0, 0.42 - ab(b)) * 0.4 * c : 0)) * 0.8, SLATE_ROOF, 0.12, 3.5, { ry: 0.5, z0: 1.7, v: (_a, b, z) => (ab(ab(b) - 0.34) < 0.03 ? ((S.m = PALE), 1) : mx(ab(b) - 0.2, ab(z - 2.62) - 0.15) < 0 ? ((S.m = PALE), ab(b) < 0.02 ? -1.6 : ab(z - 2.62) > 0.12 ? 0 : 1.4) : 0.8) }); }
  }
  // THE SHARD of the broken dome, bound to the tower; or its pieces at the tower's foot
  if (!CITY_NOW.shard) for (const z0 of [3.08, 3.62]) yat(11.46, 25, 0)((a, b, z) => mx(mx(ab(a) - 0.17, ab(b) - 0.21), -mx(ab(a + 0.02) - 0.13, ab(b) - 0.15), ab(z - z0) - 0.03), YIRON, 0.2, z0 + 0.06, { ry: 0.24, z0: z0 - 0.06, v: () => 1 });
  if (!CITY_NOW.shard) yat(11.52, 25.0, 0)((a, b, z) => mx(ab(a) + ab(b * 0.8 + (z - 3.3) * 0.12) - 0.17 * (1 - ab(z - 3.35) / 0.62), ab(z - 3.35) - 0.6) * 0.7, SLATE_ROOF, 0.2, 4.1, { ry: 0.3, z0: 2.6, v: (a, b) => (b > a ? 1.8 : 0.4) });
  else if (CITY_NOW.shard === 1) for (let i = 0; i < 6; i++) { const u = 11.6 + 0.7 * h2(i, 1, 162), w = 24.9 + 0.8 * h2(i, 2, 162), k = 0.05 + 0.05 * h2(i, 3, 162), r = h2(i, 4, 162) * 3; yat(u, w, 0)((a, b, z) => mx(ab(a * Math.cos(r) + b * Math.sin(r)) - k * 1.7, ab(b * Math.cos(r) - a * Math.sin(r)) - k * 0.7, z - k), SLATE_ROOF, 0.18, 0.12, { z0: 0, v: () => 0.6 }); }
}
/** THE CHAINS over the hill stair's arch, the seal where they cross: 0 whole, 1 the seal cracked, 2 to 7 gone and falling, 8 heaped at the jambs. */
export function stairChains(X: number): void {
  const k = CITY_NOW.stair, put = yat(X, 14.1, 0), u = k < 2 ? 0 : mn(1, (k - 1) / 6), link = (a: number, b: number, z: number, p: number[], q: number[]): number => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, s = ((a - p[0]) * (q[0] - p[0]) + (z - p[2]) * (q[2] - p[2])) / L; return capsule(a, b, z, p, q, 0.052 + 0.024 * Math.sin(s * 34), 0.052 + 0.024 * Math.sin(s * 34)) * 0.8; };
  if (k < 8) for (const [x, z] of [[-0.92, 1.95], [0.92, 1.95], [-0.92, 0.3], [0.92, 0.3]]) {
    // (each half hangs on by its own end; let go, its middle swings to the jamb, then the end itself drops)
    const g = mx(0, (u - 0.45) / 0.55), zz = lerp(z, 0.1, g * g), h = mn(1, u / 0.5), mid = [lerp(0, x * 0.88, h), lerp(0.02, 0.08, h), mx(0.08, lerp(1.12, zz - mn(1.2, zz) * (z > 1 ? 1 : 0.6), h * h))];
    put((a, b, c) => mn(link(a, b, c, [x, 0, zz], mid), mx(ab(a - x) - 0.05, ab(b + 0.02) - 0.05, ab(c - z) - 0.07)), YIRON, 1.05, 2.1, { ry: 0.3, z0: 0, clear: true, v: () => -1.4 });
  }
  if (k > 4) for (const s of [-1, 1]) put((a, b, z) => { const x = a - s * 0.86, y = b - 0.2, q = Math.hypot(x / 0.34, y / 0.26), l = mn(1, (k - 4) / 4); return (z - 0.2 * l * mx(0, 1 - q) - 0.035 * Math.sin(x * 34 + y * 11) * (q < 1 ? 1 : 0) + (q < 1 ? 0 : 0.1)) * 0.5; }, YIRON, 1.3, 0.3, { ry: 0.5, z0: 0, clear: true, v: (a, b) => (Math.sin(a * 34 + b * 11) > 0.3 ? 0.6 : -1.6) });
  if (k < 2) put((a, b, z) => { const q = oct(a, z - 1.12, 0.3); return mx(q, ab(b - 0.1) - 0.05, k ? 0.022 - ab(a * 0.8 + (z - 1.12) * 0.5 + 0.03 * Math.sin(z * 40)) : -1); }, PALE, 0.34, 1.5, { ry: 0.2, z0: 0.7, clear: true, v: (a, _b, z) => { const w = z - 1.12, q = Math.hypot(a, w); return ab(q - 0.21) < 0.025 || (ab(w) < 0.022 && ab(a) < 0.18) || (ab(w) < 0.08 && ab((((a + 0.5) / 0.1) % 1) - 0.5) < 0.17 && ab(a) < 0.15) ? -2.4 : k ? 1.4 : 0.6; } });
}

// --- on the square ---
/** THE SPOUT: a panel of stone on the front, the city's open book over a bronze spout; the trough under it, cracked. */
export const SPOUT = { x: 16, y: 17.5 }, OVEN = { x: 20.28, y: 14.45 };
export function spout(): void {
  const put = at(SPOUT.x, SPOUT.y);
  put((a, b, z) => mn(mx(ab(a - 0.06) - 0.07, ab(b) - 0.46, z - 1.3 - 0.16 * mx(0, 1 - (b / 0.46) ** 2)), mx(ab(a - 0.1) - 0.1, ab(b) - 0.52, ab(z - 1.24) - 0.035 - (ab(b) > 0.46 ? 0 : -9))), STONE, 0.24, 1.6, { ry: 0.56, v: (a, b, z) => { const u = ab(b); return a > 0.11 && z > 0.92 && z < 1.3 && u < 0.27 ? (u < 0.018 ? -2 : z < 0.95 + u * 0.12 || z > 1.27 - (0.27 - u) * 0.15 || u > 0.245 ? 1.6 : ab((((z - 0.92) / 0.075) % 1) - 0.5) < 0.18 && u > 0.05 ? -0.9 : 0.8) : u > 0.4 ? 0.7 : -0.2; } });
  put((a, b, z) => mn(capsule(a, b, z, [0.1, 0, 0.74], [0.3, 0, 0.72], 0.055, 0.05), mx(ab(a - 0.13) - 0.025, Math.hypot(b, z - 0.74) - 0.11)), WOOD, 0.36, 0.9, { ry: 0.14, z0: 0.6, v: (a) => (a > 0.28 ? 2.4 : 1) });
  put((a, b, z) => mx(ab(a - 0.36) - 0.27, ab(b) - 0.47, z - 0.38, -mx(ab(a - 0.36) - 0.18, ab(b) - 0.38, 0.12 - z)), STONE, 0.66, 0.4, { ry: 0.5, v: (a, b, z) => (z > 0.36 ? 0.8 : ab(b - 0.12 - 0.05 * Math.sin(z * 22)) < 0.014 && a > 0.5 ? -2.2 : 0) });
}
/** What runs from it: 1 a brown thread, 2 to 4 brown, the trough filling, 5 to 8 clear and full, four pictures round. */
export function water(k: number): void {
  const put = at(SPOUT.x, SPOUT.y), clear = k > 4, r = k === 1 ? 0.018 : 0.042, full = clear ? 0.33 : [0, 0.13, 0.16, 0.22, 0.27][k], n = (k - 1) % 4;
  put((a, b, z) => mx(Math.hypot(a - 0.33 - mx(0, 0.72 - z) * 0.09, b + 0.008 * Math.sin(z * 26 + n * 1.57)) - r, z - 0.72, full - z), clear ? TEAL : WOOD, 0.5, 0.74, { ry: 0.1, d: 0.04, z0: full, clear: true, safe: true, v: (_a, b, z) => (clear ? (((z * 7 + n * 0.25) % 1) < 0.4 ? 3.4 : b < 0 ? 2.2 : 0.9) : ((z * 7 + n * 0.25) % 1) < 0.35 ? 0.8 : -0.8) });
  put((a, b, z) => mx(ab(a - 0.36) - 0.185, ab(b) - 0.385, ab(z - full + 0.02) - 0.02), clear ? TEAL : WOOD, 0.6, full + 0.01, { ry: 0.4, d: 0.03, z0: full - 0.04, clear: true, safe: true, v: (a, b) => { const q = Math.hypot(a - 0.36, b) * 9 - n * 0.25; return clear ? (q - Math.floor(q) < 0.24 ? 3 : 0.4) : q - Math.floor(q) < 0.2 ? -0.3 : -1.6; } });
}
/** THE CAMP'S BELL, once its clapper is found: a pier of stone under a little roof of tiles, an arm of iron through it, the bell from the arm; `swing`: how far it hangs aside (its clapper late). */
export const BELL = { x: 31.5, y: 19.5 };
export function bell(swing: number): void {
  // (told from the arm's end: u the way it swings, w along the arm, v under the ring)
  const put = at(BELL.x, BELL.y), c = Math.cos(swing), s = Math.sin(swing), E = 0.42, TOP = 1.62, T = (f: F3): F3 => (a, b, z) => { const v = z - TOP; return f(a * c - v * s, b - E, a * s + v * c); };
  put((a, b, z) => mn(mx(ab(a) - 0.17, ab(b + 0.14) - 0.17, z - 1.86), mx(ab(a) - 0.24, ab(b + 0.14) - 0.24, z - 0.2), mx(ab(a) - 0.21, ab(b + 0.14) - 0.21, ab(z - 1.82) - 0.04)), STONE, 0.3, 1.9, { ry: 0.42 });
  put((a, b, z) => mx(ab(a) - 0.29, ab(b + 0.14) - 0.31, ab(z - 2.14 + ab(a) * 0.85) - 0.045), EMBER, 0.34, 2.22, { ry: 0.5, z0: 1.84, d: 0.01, v: (a, b) => (((ab(a) / 0.1) % 1) < 0.2 ? -3.4 : -2.4 + (h2(Math.floor(b * 9), Math.floor(a * 10), 236) - 0.5)) });
  put((a, b, z) => mx(ab(b + 0.14) - 0.15, ab(a) - 0.24 + (z - 1.86) * 0.85, 1.84 - z, z - 2.12), WOOD, 0.3, 2.14, { ry: 0.32, z0: 1.84 });
  // (the arm, a stay under it, the ring the bell hangs by)
  put((a, b, z) => mn(mx(ab(b - 0.24) - 0.26, ab(a) - 0.035, ab(z - TOP - 0.02) - 0.035), capsule(a, b, z, [0, 0.03, 1.24], [0, 0.36, 1.6], 0.025, 0.025)), IRON, 0.08, 1.7, { ry: 0.55, z0: 1.2, d: 0.2, clear: true, v: () => 0.8 });
  put(T((a, b, v) => { const q = Math.hypot(a, b), z = v + 0.68; return mn(mx(q - 0.14 - (z < 0.15 ? (0.15 - z) * 0.6 : 0) - 0.03 * mx(0, 0.4 - z), z - 0.52 + q * q * 2.4, -z, -(mx(q - 0.11 - (z < 0.15 ? (0.15 - z) * 0.55 : 0), z - 0.4))), mx(Math.hypot(b, z - 0.57) - 0.06, ab(a) - 0.03)); }), WOOD, 0.62, 1.68, { ry: 0.75, z0: 0.8, d: 0.4, clear: true, v: T((a, b, v) => { const z = v + 0.68, l = a * 0.7 - b * 0.7; return ab(z - 0.13) < 0.018 || ab(z - 0.4) < 0.016 ? -2.4 : z < 0.035 ? 2.6 : l > 0.075 ? 2.2 : l > 0.02 ? -0.6 : -2; }) });
  const late = Math.sin(swing * 0.4) * 0.6; put((a, b, z) => mn(capsule(a, b - E, z, [0, 0, 1.3], [-late, 0, 0.9], 0.016, 0.016), Math.hypot(a + late, b - E, z - 0.89) - 0.055), IRON, 0.4, 1.35, { ry: 0.6, z0: 0.82, d: 0.39, clear: true, v: () => -0.6 });
}
/** THE BREAD OVEN: a dome of clay on a plinth, its flue up the front, a board beside it for the loaves. */
export function oven(): void {
  const put = at(OVEN.x, OVEN.y);
  put((a, b, z) => mx(ab(a) - 0.76, ab(b) - 0.44, z - 0.5), STONE, 0.8, 0.52, { ry: 0.46, v: (_a, _b, z) => (z > 0.47 ? 0.6 : 0) });
  // (the mouth looks out over the square; soot over it)
  put((a, b, z) => mx(mx(Math.hypot((a + 0.3) * 0.95, (b + 0.04) * 1.05, (z - 0.5) * 0.92) - 0.44, 0.48 - z), -mx(mx(ab(a + 0.3) - 0.17, z - 0.68), Math.hypot(a + 0.3, mx(0, z - 0.66)) - 0.17, 0.06 - b, 0.5 - z)), CANVAS, 0.8, 1.02, { ry: 0.46, z0: 0.48, d: 0.01, v: (a, b, z) => { const u = ab(a + 0.3), q = Math.hypot(a + 0.3, mx(0, z - 0.66)); return b > 0.1 && q < 0.25 && u < 0.24 && z > 0.5 ? ((S.m = STONE), 0.8) : (noise(a * 7, z * 7 + b * 3, 163) - 0.5) * 1.2 - (b > 0.05 && u < 0.2 && z > 0.8 ? 2.4 : 0.9); } });
  put((a, b, z) => mx(ab(a + 0.3) - 0.1, ab(b + 0.34) - 0.1, z - 2.3, 0.8 - z), STONE, 0.44, 2.32, { ry: 0.46, z0: 0.8, d: -0.02, v: (_a, _b, z) => (z > 2.2 ? -1.6 : 0) });
  put((a, b, z) => mn(mx(ab(a - 0.42) - 0.3, ab(b - 0.06) - 0.36, ab(z - 0.56) - 0.03), capsule(a, b, z, [0.72, 0.42, 0.02], [0.58, -0.36, 1.35], 0.022, 0.022), mx(ab(a - 0.575) - 0.07, ab(b + 0.38) - 0.02, ab(z - 1.42) - 0.12)), WOOD, 0.8, 1.6, { ry: 0.5, z0: 0, d: 0.02, v: (a) => (((a * 5 + 9) % 1) < 0.1 ? -1 : 0.8) });
}
/** What burns in its mouth: 0 coals, 1 to 4 the fire. */
export function ovenFire(n: number): void {
  at(OVEN.x, OVEN.y)((a, b, z) => mx(ab(a + 0.3) - 0.17, ab(b - 0.16) - 0.13, z - 0.56, 0.49 - z), EMBER, 0.5, 0.58, { ry: 0.36, z0: 0.48, d: 0.03, safe: true, clear: true, v: (a, b, z) => coals(a, b, z) });
  if (n) { at(OVEN.x, OVEN.y)((a, b, z) => mx(ab(a + 0.3) - 0.165, ab(b - 0.02) - 0.02, z - 0.8, 0.5 - z, Math.hypot(a + 0.3, mx(0, z - 0.66)) - 0.165), EMBER, 0.5, 0.86, { ry: 0.36, z0: 0.48, d: 0.025, safe: true, clear: true, v: (a, _b, z) => light(EMBER, z > 0.7 ? 3 : ab(a + 0.3) > 0.12 ? 4 : 5) }); flame({ x: OVEN.x - 0.3, y: OVEN.y + 0.24, z: 0.53, r: 0.11, h: 0.22, d: 0.05 - 0.24, lies: false }, n * 2 - 2); }
}
export function loaf(i: number): void {
  const [x, y] = [[0.3, -0.12], [0.55, 0.02], [0.28, 0.14], [0.52, 0.28]][i];
  at(OVEN.x + x, OVEN.y + y)((a, b, z) => mx(Math.hypot(a * 0.9, b * 1.2, (z - 0.6) * 1.3) - 0.125, 0.59 - z), WOOD, 0.16, 0.73, { z0: 0.58, d: 0.06 + 0.25 - x - y, safe: true, clear: true, v: (a, _b, z) => (z > 0.66 && ab(((a * 13 + 9) % 1) - 0.5) < 0.16 ? 3.2 : z > 0.63 ? 1.9 : 0.6) });
}
void box; void FLAG; void IRON;
cityDone();
