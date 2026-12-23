// THE DEEP FOREST ROUND THE FIRST BACKS (the walking herd's floor, beasts_floor.ts): giant trunks standing out of the mist, going by between
// the beasts. Nothing of the game imports this file (tools/godot_herd.ts bakes from it).
import { clamp, fbm, mix, rng, step, vn } from './beasts_ink';
import type { Picture } from './beasts_ink';
import { MIST } from './beasts_herd';

export const TRUNKS = 4;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
/** ONE TRUNK, its middle at ox, gone into the mist at its foot dot by dot: flutes of bark, a lit side, vines, shelves of fungus. */
export function trunk(i: number): { p: Picture; v: { ox: number; oy: number } } {
  const near = i % 2 === 0, W = near ? 118 : 62, w = W * 2 + 120, h = 900, ox = w / 2, d = new Uint8ClampedArray(w * h * 4), r = rng(i * 31 + 7);
  const vines = Array.from({ length: near ? 11 : 5 }, () => ({ x: (r() - 0.5) * W * 2.1, y: r() * 260 - 60, n: 240 + r() * 420, s: r() * 9, w: 1 + Math.floor(r() * 3) }));
  for (let y = 0; y < h; y++) {
    const v = y / h, half = W * (0.82 + 0.1 * Math.sin(v * 3 + i) + 0.5 * Math.pow(v, 5)) , mid = ox + 14 * Math.sin(v * 2.4 + i * 2);
    for (let x = 0; x < w; x++) {
      const e = 5 * (vn(y * 0.045, i, x < mid ? 1 : 2) - 0.5) * (near ? 2.4 : 1.4), u = (x + 0.5 - mid) / (half + e); let k = -1;
      if (Math.abs(u) < 1) {
        const a = Math.asin(u), flute = vn(a * (near ? 7 : 4.5) + 3 * fbm(a * 2, y * 0.004, i), y * 0.0035, i + 5), plate = vn(a * 16, y * 0.024, i + 8);
        k = 0.2 + 0.26 * Math.max(0, Math.cos(a + 0.95)) + (flute - 0.5) * 0.36 + (plate - 0.5) * 0.1 - (Math.abs(flute - 0.5) < 0.05 ? 0.1 : 0);
        if (fbm(a * 3, y * 0.012, i + 2) > 0.58) k += 0.07;
      }
      for (const q of vines) { const X = mid + q.x + 9 * Math.sin(y * 0.012 + q.s); if (y > q.y && y < q.y + q.n && Math.abs(x - X) < q.w + 2.6 * step(0.6, 0.9, vn(y * 0.16, q.s))) k = 0.1 + 0.18 * vn(x * 0.5, y * 0.3, q.s) + (x < X ? 0.12 : 0); }
      if (k < 0) continue;
      const m = clamp((near ? 0.2 : 0.46) + 0.75 * step(0.45, 0.98, v + 0.12 * (vn(x * 0.02, y * 0.02, 3) - 0.5))), b = BAY[(y & 3) * 4 + (x & 3)];
      if (step(0.72, 0.99, v + 0.05 * vn(x * 0.03, y * 0.03, 6)) > b + 0.5) continue;
      const c = MIST[Math.max(0, Math.min(MIST.length - 1, Math.floor(clamp(mix(k, 0.5, m)) * (MIST.length - 0.01) + b * 0.8)))];
      d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
  }
  return { p: { w, h, d, z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) }, v: { ox, oy: 620 } };
}
