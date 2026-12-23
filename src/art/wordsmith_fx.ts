// THE WARPED WORDSMITH'S ENTRANCE: ITS FIRE, SMOKE AND DUST, painted ahead (a frame of any of them drawn dot by dot in the game would be too slow for a
// phone). One dot to a dot of his; the enemy's pink burning to gold, and this place's own stone.
import { Px } from '../engine/px';
import { hash } from './kit';

export interface Held { px: Px; ax: number; ay: number }
const FIRE = ['#a01a5c', '#ff4f8a', '#ff7a5c', '#ffc860', '#fff0b8'] as const;
const e = (v: number): number => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
/** Soft lumps, 0 to 1. */
function lumps(x: number, y: number, s: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), fx = e(x - ix), fy = e(y - iy);
  const h = (a: number, b: number): number => hash(a + 512, b + 512, s);
  const a = h(ix, iy) + (h(ix + 1, iy) - h(ix, iy)) * fx, b = h(ix, iy + 1) + (h(ix + 1, iy + 1) - h(ix, iy + 1)) * fx;
  return a + (b - a) * fy;
}
const fbm = (x: number, y: number, s: number): number => 0.55 * lumps(x, y, s) + 0.3 * lumps(x * 2.1, y * 2.1, s + 1) + 0.15 * lumps(x * 4.3, y * 4.3, s + 2);

/** THE BLOW'S FIRE: iron's own scale and flame burst out sideways from under the hammer: first (`f` 0) thick and white-hot at the iron, then (1) flung out in
 *  torn scraps, nothing of it round or straight. `s` how heavy the blow. */
export function burst(f: number, s: number, seed: number): Held {
  const W = Math.round(150 + 190 * s), H = Math.round(W * 0.8);
  const px = new Px(W, H);
  const cx = W / 2, cy = H * 0.62;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - cx) / (W / 2), dy = (y - cy) / (H * 0.6);
    const r = Math.hypot(dx, dy * (dy > 0 ? 2.1 : 1));
    const a = Math.atan2(dy, dx);
    // (its reach, ragged: a few great tongues, bent, and many small)
    const bend = a + 0.7 * r * (fbm(dx * 2 + 4, dy * 2 + 4, seed) - 0.5) * 3;
    const lobes = fbm(Math.cos(bend) * 2.3 + 5, Math.sin(bend) * 2.3 + 5, seed + 9);
    const reach = (f ? 0.42 : 0.3) + (f ? 1.05 : 0.62) * Math.max(0, lobes - 0.32);
    const torn = fbm(x / 13 + r * 3, y / 10, seed + 20);
    const v = 1 - r / reach + (torn - 0.5) * (f ? 1.5 : 0.7);
    if (v < (f ? 0.26 + 0.35 * (1 - Math.min(1, r * 4)) : 0.1)) continue;
    const heat = (f ? 0.1 : 0.42) + 0.95 * v - 0.35 * r;
    px.set(x, y, FIRE[Math.max(0, Math.min(4, Math.floor(heat * 4.6)))]);
  }
  return { px, ax: cx, ay: cy };
}

const SMOKE = ['#251d30', '#3d3248', '#5c4c62', '#8a5c70', '#d0607e'] as const;
/** SMOKE off burnt hide, `k` (0 to 1) through its going: gushing first, then a torn column leaning away. */
export function smoke(k: number): Held {
  const W = 130, H = 190;
  const px = new Px(W, H);
  const top = 30 + 160 * (1 - (1 - k) ** 2);
  const thin = 0.3 + 0.24 * k;
  for (let y = 0; y < top; y++) for (let x = 0; x < W; x++) {
    const u = y / 180;
    const mid = 42 + Math.sin(u * 6 + k * 3) * 13 * u + 34 * u;
    const half = 7 + 30 * u ** 0.6 + 8 * k * u;
    const q = Math.abs(x - mid) / half;
    if (q > 1) continue;
    const at = (xx: number, yy: number): number => fbm((xx + Math.sin(yy * 0.06) * 8) / 15, (yy - k * 90) / 21, 61);
    const g = at(x, y) * (1.25 - 0.55 * q * q) * (y > top - 26 ? (top - y) / 26 : 1);
    if (g < thin + 0.12 * u) continue;
    const g2 = at(x - 4, y + 5);
    const tone = 1 + (at(x, y) > g2 ? 1 : 0) + (at(x, y) > g2 + 0.12 ? 1 : 0) + (u < 0.14 && k < 0.7 ? 1 : 0) - (u > 0.6 ? 1 : 0);
    px.set(x, H - 1 - y, SMOKE[Math.max(0, Math.min(4, tone))]);
  }
  return { px, ax: 42, ay: H };
}

const DUST = ['#2c2434', '#46394e', '#66546a', '#8d7282', '#c0889a'] as const;
/** DUST driven out low from under the stamp, `k` (0 to 1): billows, thick at their heads, coming apart. `near`: what is before them, else behind. */
export function dust(near: boolean, k: number): Held {
  const W = 420, H = 190;
  const px = new Px(W, H);
  const cx = W / 2, cy = 120;
  const far = 60 + 115 * Math.sqrt(k);
  const puffs: { x: number; y: number; r: number; u: number; n: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const a = (near ? 0 : Math.PI) + (Math.PI * (i + hash(i, 1, 71))) / 22;
    if (near && Math.abs(a - Math.PI / 2) < 0.55) continue;
    const L = far * (0.6 + 0.55 * hash(i, 2, 71));
    for (let j = 0; j < 6; j++) {
      const u = 0.35 + (0.65 * j) / 5, n = i * 9 + j;
      if (hash(n, 3, 71) < 0.2 + 0.55 * k * k) continue;
      puffs.push({ x: cx + Math.cos(a) * L * u, y: cy + Math.sin(a) * 0.5 * L * u - 24 * u * u * (0.5 + hash(i, 4, 71)) * (0.6 + 0.5 * k), r: (5 + 14 * u * u) * (0.6 + 0.6 * hash(n, 5, 71)) * (0.75 + 0.45 * k), u, n });
    }
  }
  puffs.sort((p, q) => p.y + p.r - q.y - q.r);
  for (const p of puffs) for (let y = Math.floor(-p.r); y < p.r; y++) for (let x = Math.floor(-p.r * 1.4); x < p.r * 1.4; x++) {
    const nx = x / 1.4 / p.r, ny = y / p.r;
    if (Math.hypot(nx, ny) + 0.42 * (lumps((x + p.r) / 5, (y + p.r) / 4, p.n) - 0.4) + 0.5 * k * k * lumps(x / 3 + 40, y / 3 + 40, p.n + 5) > 0.92) continue;
    const lit = 2.1 - 2 * (nx * 0.5 + ny) + 0.9 * (lumps((x + p.r) / 4, (y + p.r) / 3, p.n + 9) - 0.5) + (1 - p.u) * 0.9 - 0.7 * k;
    px.set(Math.round(p.x + x), Math.round(p.y + y), DUST[Math.max(0, Math.min(4, Math.floor(lit)))]);
  }
  return { px, ax: cx, ay: cy };
}
