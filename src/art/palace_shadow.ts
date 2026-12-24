// THE PALACE'S SMALL ONES ANEW: WHAT IS MADE OF SHADOW AND OF FOG. Behind PALACE_SMALL_ANEW, off.
// THE ROYAL SHADOWS (floor 20): a shadow WITHOUT ITS OWNER. The royal's body is built whole (art/palace_folk.ts) and only its outline kept: flat
// black, a pale rim where the light catches its edge, its lee side smoking away; two pink slits. Asleep it lies on the floor like any shadow;
// woken it stands up from it; struck, it is turned on its edge and is as thin as it is; dying, it blows apart, and its royal's sign is left standing
// a moment. Which royal, the outline alone tells: crown and mantle; tall splinters and a train; feather and cane; a swan's wings.
// THE ORDER'S LAST MASKS (floor 20): the mask whole, the cloak under it already half gone.
import { clamp01, hash, lerp, mod } from './desert_kit';
import type { Canvas } from './desert_kit';
import { vnoise } from './city_folk';
import { rgb } from './cult_light';
import type { PalDrawn, PalPose, Palace } from './palace_folk';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { Px } from '../engine/px';

export const SHADE = { flat: '#0b0917', lee: '#191430', seam: '#352f52', rim: '#dcd9ec', rim2: '#7f799f', smoke: '#241e3c', smoke2: '#433c62', smoke3: '#6d6690', pink: '#ff4f8a', deep: '#b81c62', bone: '#e9e4f0' } as const;
const C3 = Object.fromEntries(Object.entries(SHADE).map(([k, v]) => [k, rgb(v)])) as unknown as Record<keyof typeof SHADE, readonly [number, number, number]>;
const ASH = ['#4c4c58', '#7a7a86'].map(rgb);
/** Noise that goes round: `t` 0 to 1 upward by a whole number of its own lengths. */
const drift = (x: number, y: number, t: number, s: number): number => { const per = 8, w = mod(y + t * per, per); return lerp(vnoise(x + 90, w + 20, s), vnoise(x + 90, w + 20 - per, s), w / per); };

const SIGNS: Partial<Record<Palace, readonly string[]>> = {
  king: ['#..#..#..#', '#..#..#..#', '##.##.##.#', '##########', '##########', '..........', '##########'],
  queen: ['....#.....', '.#..#..#..', '.#..#..#.#', '.#.##.##.#', '.########.', '.########.', '..######..'],
  prince: ['.......##.', '.....####.', '...#####..', '..####.#..', '.####.#...', '.##.##....', '.#.#......', '#.........'],
  princess: ['.##.......', '#..#......', '...#...##.', '..#..####.', '.#.######.', '.########.', '..######..'],
};

/** ITS OUTLINE KEPT, and all that is done with it. `base`: where it stands, on the picture. */
export function shadowOf(who: Palace, d: PalDrawn, Q: PalPose, C: Canvas, base: readonly [number, number], see: boolean, seed: number): { px: Px; eyes: [number, number][] } {
  const { w, h } = C, N = w * h;
  const on = new Uint8Array(N);
  // (only the part of the picture there is something in, and as far round it as anything of it is thrown)
  let X0 = w, X1 = 0, Y0 = h, Y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (d.px.d[k * 4 + 3] !== 255) continue; on[k] = 1; if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; }
  const wide = Q.rise < 1 ? Y1 - Y0 + 20 : 40;
  X0 = Math.max(1, X0 - 40); X1 = Math.min(w - 2, X1 + wide); Y0 = Math.max(1, Y0 - 60); Y1 = Math.min(h - 2, Y1 + 50);
  const z = d.lit.z;
  // (0 none; 1 flat, 2 the lee's edge, 3 a seam, 4 rim, 5 rim under it, 6 pink, 7 deep pink, 8 bone)
  const src = new Uint8Array(N);
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const k = y * w + x;
    if (!on[k]) continue;
    const up = on[k - w], le = on[k - 1], dn = on[k + w], ri = on[k + 1];
    let v = 1;
    if (!up || !le) v = !le || hash(x, y >> 1, 3) < 0.82 ? 4 : 5;
    else if (!on[k - w - 1] || (!on[k - 2] && hash(x, y, 4) < 0.55)) v = 5;
    else if (!dn || !ri) v = 2;
    else if (z[k] - Math.min(z[k - w], z[k - 1]) > 3.2) v = 3;
    src[k] = v;
  }
  const eyes: [number, number][] = [];
  if (d.mask && see && Q.eyes > 0.3 && Q.dead < 0.5) {
    const [mx, my] = d.mask;
    const big = Q.eyes > 1.4;
    for (const s of [-1, 1]) {
      const X = Math.round(mx + s * 2.6), Y = Math.round(my);
      const rows = s < 0 ? (big ? ['p..', 'ppp', '.pp'] : ['pp.', '.pp']) : (big ? ['..p', 'ppp', 'pp.'] : ['.pp', 'pp.']);
      rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { const k = (Y + j) * w + X + i - 1; if (on[k]) src[k] = j === rows.length - 1 && !big ? 7 : 6; } }));
      eyes.push([X, Y]);
    }
  }
  // WHERE EACH DOT IS TAKEN FROM: on its edge, drawn into its glass, lying down
  const b = Math.max(0.06, Q.broad), into = clamp01(Q.into), r = Q.rise;
  const g = d.glass ?? base;
  const cy = r - 0.34 * (1 - r), sy = Math.abs(cy) < 0.07 ? (cy < 0 ? -0.07 : 0.07) : cy;
  const lieX = (1 - r) * 0.86;
  const from = (X: number, Y: number): number => {
    let x = X, y = Y;
    // (the glass itself stays as it is while she goes into it)
    if (d.glass && Q.left && Math.hypot((X - g[0]) / 9.5, (Y - g[1]) / 11.5) < 1) { const v = src[Y * w + X]; return v && Math.hypot((X - g[0]) / 6, (Y - g[1]) / 7.6) < 1 ? (Math.abs(X - g[0] + (Y - g[1]) * 0.7 + 1) < 1.6 ? 8 : 10) : v; }
    if (into > 0) { const k = Math.max(0.03, 1 - into); x = g[0] + (x - g[0]) / (k * k); y = g[1] + (y - g[1]) / k; }
    if (r < 1) { const u = -(y - base[1]) / sy; if (u < -7) return 0; x = base[0] + (x - base[0] - lieX * u); y = base[1] - u; }
    if (b < 1) x = base[0] + (x - base[0]) / b;
    const i = Math.round(x), j = Math.round(y);
    return i < 0 || j < 0 || i >= w || j >= h ? 0 : src[j * w + i];
  };
  const body = new Uint8Array(N);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  const torn = clamp01(Q.torn);
  if (torn < 1) for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    // (torn: it goes up in rags, the top of it first, and further the more of it is gone)
    const n = torn > 0 ? drift(x / 2.6 + y * 0.16, y / 8, torn * 0.8, seed) * 0.72 + 0.28 * vnoise(x / 6, y / 6, seed + 5) : 0;
    const rise = torn * torn * 34 * (0.3 + n), side = torn * 16 * (vnoise(x / 9, y / 7, seed + 2) - 0.42);
    const v = from(x - side, y + rise);
    if (!v) continue;
    if (torn > 0 && n < torn * 1.25 - 0.12 + 0.2 * (hash(x, y, 6) - 0.5)) continue;
    const k = y * w + x;
    body[k] = r < 0.45 && v > 3 && v < 6 ? 2 : b < 0.3 && v === 1 ? 3 : torn > 0.4 && v === 1 && n < torn * 1.25 + 0.04 ? 9 : v;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const px = new Px(w, h);
  const put = (k: number, c: readonly [number, number, number]): void => { px.d.set([c[0], c[1], c[2], 255], k * 4); };
  const COL = [C3.flat, C3.flat, C3.lee, C3.seam, C3.rim, C3.rim2, C3.pink, C3.deep, C3.bone, C3.smoke, C3.smoke3];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * w + x; if (body[k]) put(k, COL[body[k]]); }
  if (Q.dead < 0.5 && r > 0.6 && into < 0.5) edge(px, ENEMY_RIM);
  // ITS POOL: it stands up out of a shadow that is still on the floor
  if (torn < 0.6 && into < 0.6 && r > 0.35) {
    const R = (who === 'king' ? 21 : 16) * (1 - torn) * Math.min(1, r * 1.2) * (0.4 + 0.6 * b);
    for (let y = -9; y <= 11; y++) for (let x = -26; x <= 40; x++) {
      const u = x - Math.max(0, y) * 0.6;
      const e = Math.hypot(u / R, y / (R * 0.36)) + (vnoise(x / 4, y / 2.4, seed) - 0.5) * 0.6;
      const k = (Math.round(base[1]) + y) * w + Math.round(base[0]) + x;
      if (e < 1 && !px.d[k * 4 + 3] && (e < 0.82 || (x + y) % 2)) put(k, e < 0.6 ? C3.flat : C3.lee);
    }
  }
  // THE SMOKE off its lee side and its top: rags, not balls, darker at the root, gone upward
  const amt = Q.smoke * (0.4 + 0.6 * r) + torn * 0.9;
  if (amt > 0.02 && torn < 0.98 && x1 > x0) for (let y = Math.max(1, y0 - 16); y <= Math.min(h - 2, y1); y++) for (let x = Math.max(1, x0 - 4); x <= Math.min(w - 2, x1 + 14); x++) {
    const k = y * w + x;
    if (px.d[k * 4 + 3] && !(px.d[k * 4 + 3] === 255 && !body[k] && false)) continue;
    let j = 1;
    const most = 6 + 9 * Math.min(1, amt);
    for (; j < most; j++) { const X = Math.round(x - j * 0.62), Y = y + j; if (Y >= h) { j = 99; break; } if (body[Y * w + X] && body[Y * w + X] !== 4) break; }
    if (j >= most) continue;
    const n = drift(x / 3.2 + y * 0.12, y / 5, Q.flick, seed + 1);
    const f = n - (j / most) * 0.6 - (0.55 - 0.34 * Math.min(1, amt));
    if (f > 0 && (f > 0.05 || (x + y) % 2)) put(k, j < most * 0.35 ? C3.smoke : f > 0.12 ? C3.smoke2 : C3.smoke3);
  }
  // ITS SIGN, left standing: a black slab as high as his knee, the royal's crest pale on it
  if (Q.sign > 0) {
    const X = Math.round(base[0]) - 11, Y = Math.round(base[1]) - 32;
    const rows = SIGNS[who] as readonly string[];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 23; x++) {
      if (Q.sign < 1 && drift(x / 3, y / 3, 0, seed) < (1 - Q.sign) * 1.1) continue;
      const corner = (x === 0 || x === 22) && (y === 0 || y === 31);
      if (corner) continue;
      const bd = x === 0 || y === 0, in1 = x === 2 || y === 2 || x === 20 || y === 29;
      const c = rows[Math.floor((y - 16 + rows.length) / 2)]?.[Math.floor((x - 1.5) / 2)] === '#' && y >= 16 - rows.length;
      put((Y + y) * w + X + x, c ? C3.bone : bd ? C3.rim : in1 && x > 1 && y > 1 && x < 21 && y < 30 ? C3.smoke3 : C3.flat);
    }
  }
  return { px, eyes: r > 0.6 && b > 0.5 && into < 0.2 ? eyes : [] };
}

/** THE LAST OF THE ORDER: the mask and the hood's edge whole, the cloak going to rags of fog the further it is from it. */
export function ghostOf(d: PalDrawn, Q: PalPose, C: Canvas, seed: number): Px {
  const { w, h } = C;
  const px = d.px;
  const [mx, my] = d.mask ?? [C.ax, C.ay - 55];
  const gone = clamp01(Q.torn);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = (y * w + x) * 4;
    if (px.d[k + 3] === 0) continue;
    const far = Math.hypot((x - mx) * 1.1, y - my);
    if (far < 11 && gone < 0.5) continue;
    const q = clamp01((far - 11) / 52);
    const n = drift(x / 3.4, y / 9, Q.flick, seed);
    if (n < 0.18 + q * 0.62 + gone * 0.9) { px.d[k + 3] = 0; continue; }
    if (n < 0.3 + q * 0.62) { px.d.set(q > 0.5 ? ASH[1] : ASH[0], k); }
  }
  if (Q.dead < 0.5) {
    // (only the mask's own hood has the enemy's edge)
    const copy = px.d.slice();
    edge(px, ENEMY_RIM);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!copy[k + 3] && px.d[k + 3] && Math.hypot(x - mx, y - my) > 15) px.d[k + 3] = 0; }
  }
  return px;
}
