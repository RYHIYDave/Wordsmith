// WHAT LIES ROUND AND FAR BELOW THE QUIET TOWER (solid/deep.ts lays it, tools/solid_places.ts names it): a sea of white fog, and the tops of the
// city's towers and roofs in it. Two pictures that slide at two speeds; the shader (tower_anew.gd) makes both whiter toward the top of the screen.
//   A roof is as grey as it is near; down its walls it goes into the white in torn steps. Each stuff has its own row (roof, wall, window), so that
//   at her fall colour can come back here first.
import { K, ZPX } from './solid/world';
import { h2, noise } from './solid/shapes';
import { PH, PW } from './solid/deep';
import type { Deep } from './solid/deep';

const mx = Math.max, mn = Math.min, ab = Math.abs;
/** [x, y, half wide, half deep, how high its walls, how high its roof, its sort: 0 hipped, 1 a square tower with a crown of battlements, 2 a long gable, 3 round] */
type Built = [number, number, number, number, number, number, number];
const CITY: Built[] = [
  [5, 6, 1.6, 1.6, 5.2, 0, 1], [8.6, 7.4, 1.5, 2.6, 2.6, 1.3, 2], [4.2, 10.4, 2.2, 1.3, 2.2, 1.1, 2],
  [17, 15, 2.0, 2.0, 4.0, 1.5, 0], [20.4, 17.4, 1.2, 2.2, 2.4, 1.1, 2], [15.2, 19, 1.1, 1.1, 5.8, 0.9, 3], [19, 21.2, 2.4, 1.2, 1.9, 1.0, 2],
  [12.6, 1.6, 1.2, 1.2, 3.4, 0.9, 0],
];
/** (the far one is a town of its own, twice as wide before it comes again) */
const FARTHER: Built[] = [
  [8, 8, 2.6, 2.6, 6, 0, 1], [13.5, 10, 2.2, 3.6, 3, 1.7, 2], [6, 15, 3.4, 2, 2.6, 1.5, 2], [30, 6, 1.6, 1.6, 6.2, 1.2, 3], [35, 9, 3, 2, 3, 1.6, 2], [40, 30, 3, 3, 4.6, 2, 0], [34, 34, 2, 3.4, 3, 1.5, 2], [45, 36, 1.8, 1.8, 6.3, 0, 1],
  [20, 28, 2.4, 2.4, 3.6, 1.8, 0], [15, 33, 3.6, 1.8, 2.4, 1.3, 2], [24, 41, 1.7, 1.7, 5.4, 1, 3], [10, 44, 2.2, 3, 2.8, 1.5, 2], [27, 19, 2, 2, 2.6, 1.4, 0],
];
let list = CITY, period = 24;
const wrapD = (i: number, x: number): number => { const v = x - i + period / 2; return v - Math.floor(v / period) * period - period / 2; };
function near(x: number, y: number, z: number): [number, number] {
  let d = 9, who = -1;
  list.forEach((c, n) => {
    const a = wrapD(c[0], x), b = wrapD(c[1], y), [, , rx, ry, h, r, s] = c;
    let e: number;
    if (s === 3) { const q = Math.hypot(a, b); e = mx(q - rx - (z > h - 0.4 && z < h ? 0.18 : 0), z - h - r * mx(0, 1 - q / (rx + 0.2))); }
    else if (s === 1) { const o = z > h - 0.8 ? 0.2 : 0, cren = z > h - 0.35 && (Math.floor((a + 20) / 0.55) + Math.floor((b + 20) / 0.55)) % 2 === 0; e = mx(ab(a) - rx - o, ab(b) - ry - o, z - h, cren ? 0.03 : -9, z > h - 0.55 ? mn(rx - 0.25 - ab(a), ry - 0.25 - ab(b)) : -9); }
    else { const k = s === 2 ? (rx < ry ? ab(a) / rx : ab(b) / ry) : mx(ab(a) / rx, ab(b) / ry), eav = z > h ? 0.22 : 0; e = mx(ab(a) - rx - eav, ab(b) - ry - eav, z - h - r * mx(0, 1 - k)); }
    if (e < d) (d = e), (who = n);
  });
  return [d, who];
}
const TOPZ = 6.6;
let rows = { mist: 0, roof: 9, house: 18, pane: 27 };
/** (1 + the dot's tone, counted from the mist's own row: the roof's row lies next to it, then the wall's, then the window's) */
function dot(sx: number, sy: number, far: boolean): number {
  list = far ? FARTHER : CITY; period = far ? 48 : 24;
  const X = far ? (sx + 0.5) * 2 + 420 : sx + 0.5, Y = far ? (sy + 0.5) * 2 + 260 : sy + 0.5;
  // THE FOG'S OWN SHAPES: broad banks, flat, their upper edge torn, laid over one another; they close on themselves
  const wv = (px: number, py: number, s: number): number => { const u = px / PW, v = py / PH, n = (a: number, b: number): number => noise(a * 9, b * 11, s); const m = (a: number, b: number): number => { const fa = a - Math.floor(a), fb = b - Math.floor(b); const p = (i: number, j: number): number => n(fa + i, fb + j); const wa = fa * fa * (3 - 2 * fa), wb = fb * fb * (3 - 2 * fb); return (p(1, 1) * (1 - wa) + p(0, 1) * wa) * (1 - wb) + (p(1, 0) * (1 - wa) + p(0, 0) * wa) * wb; }; return m(u, v); };
  const bank = wv(sx + 14 * (noise(sx * 0.05, sy * 0.09, 3) - 0.5), sy * 1, 4), torn = (noise(sx * 0.035, sy * 0.08, 5) - 0.5) * 0.18 * mn(1, sx / 40, (PW - sx) / 40, sy / 30, (PH - sy) / 30);
  const f = bank + torn, fog = f > 0.62 ? 8 : f > 0.5 ? 7 : f > 0.4 ? 6 : 5.4;
  const s = (Y + ZPX * TOPZ) / 16, q = X / 32, x = (s + q) / 2, y = (s - q) / 2, n = Math.sqrt(2 * K * K + 1), dx = -K / n, dz = -1 / n;
  let t = 0, got: [number, number] | null = null;
  for (let i = 0; i < 420; i++) { const z = TOPZ + dz * t; if (z < 0) break; const e = near(x + dx * t, y + dx * t, z); if (e[0] < 0.01) { got = e; break; } t += mx(0.01, mn(1.1, e[0] * 0.6)); }
  if (!got) return far ? 1 + Math.round(fog) : 0;
  const px = x + dx * t, py = y + dx * t, pz = TOPZ + dz * t, e = 0.03, N = (a: number, b: number, c: number): number => near(a, b, c)[0];
  const nx = N(px + e, py, pz) - N(px - e, py, pz), ny = N(px, py + e, pz) - N(px, py - e, pz), nz = N(px, py, pz + e) - N(px, py, pz - e), l = Math.hypot(nx, ny, nz) || 1, c = list[got[1]];
  const up = nz / l, roof = up > 0.3 || pz > c[4] + 0.02;
  // (its foot goes into the white, step by step; where the bank lies over it, sooner)
  const fall = (pz - 1.0 - (f - 0.45) * 5.5 - (noise(sx * 0.05, sy * 0.11, 6) - 0.5) * 1.1) / 2.6, k = mx(0, mn(4, Math.ceil((1 - fall) * 4)));
  if (k >= 4) return far ? 1 + Math.round(fog) : 0;
  let v = roof ? (up > 0.9 ? 2.6 : ny > nx ? 1.6 : 0.4) : ny > nx ? 2.6 : 1.0, row = roof ? rows.roof : rows.house;
  if (!roof && !far) { const u = ab(ny) > ab(nx) ? wrapD(c[0], px) : wrapD(c[1], py), w = Math.floor(u / 0.8), fu = ab(u / 0.8 - w - 0.5), fz = (pz + 9) / 1.05 - Math.floor((pz + 9) / 1.05); if (fu < 0.17 && fz > 0.3 && fz < 0.8 && ab(u) < (ab(ny) > ab(nx) ? c[2] : c[3]) - 0.2 && h2(w, Math.floor(pz / 1.05) + got[1] * 9, 7) < 0.62) (row = rows.pane), (v = 0.6); }
  if (roof && !far && ab(((pz * 3.2) % 1) - 0.1) < 0.1 && up < 0.95) v += 0.8;
  return 1 + row + mn(8, Math.round((far ? 3.4 : 0.9) + v + k * (far ? 1.2 : 1.5)));
}
export const QUIET_DEEP: Deep = { dot, near: () => 9, shafts: [], moon: null, top: TOPZ };
void rows;
