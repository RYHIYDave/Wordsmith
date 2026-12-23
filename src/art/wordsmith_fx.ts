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
/** DUST driven out low from under the stamp, `k` (0 to 1) through its going: torn jets of it, lying along the way they are thrown, no higher than the boar's knee,
 *  thick at first by the hooves, then drawn out in rags with the floor seen between them. `near`: what is before them, else behind. */
export function dust(near: boolean, k: number): Held {
  const W = 470, H = 230;
  const px = new Px(W, H);
  const cx = W / 2, cy = 120;
  const front = 70 + 150 * Math.sqrt(k), back = 24 + 105 * k;
  const depth = new Float32Array(W * H).fill(-1e9);
  // (thrown up by layers: each a little further on and thinner than the one under it)
  for (let layer = 0; layer < 15; layer++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const lift = layer * 1.7 * (0.55 + 0.9 * k);
    const gx = x - cx, gy = (y + lift - cy) * 2;
    if ((gy > 0) !== near) continue;
    const r = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
    if (r < back * 0.6 || r > front * 1.15) continue;
    // (which way the jets go: many, of every breadth, some missing)
    const jet = fbm(a * 3.1 + 20, 3.3, 81) * 0.6 + fbm(a * 11 + 60, r / 40, 83) * 0.4;
    const reach = back + (front - back) * (0.15 + 1.5 * Math.max(0, jet - 0.25));
    if (r > reach) continue;
    const u = (r - back * 0.6) / (reach - back * 0.6);
    const grain = 0.6 * fbm(gx / 23 + 40 - Math.cos(a) * k * 3, gy / 19 + 40 - Math.sin(a) * k * 3, 87) + 0.4 * fbm(a * 9 + layer * 0.2 + 40, r / 15 - k * 4, 88);
    // (highest just behind its head, low where it came from)
    const high = 15 * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.7) * (0.5 + jet) * (1 - 0.35 * k);
    if (layer > high * (0.45 + 1.1 * grain) || grain < 0.3 + 0.27 * k + 0.1 * (layer / 15)) continue;
    const at = y * W + x, d = gy + layer * 0.01;
    if (d < depth[at]) continue;
    depth[at] = d;
    const lit = 0.5 + 2.6 * (layer / 15) + 4.2 * (grain - 0.45) + 0.9 * (1 - u) * (1 - k) - 0.5 * k;
    px.set(x, y, DUST[Math.max(0, Math.min(4, Math.floor(lit)))]);
  }
  return { px, ax: cx, ay: cy };
}
