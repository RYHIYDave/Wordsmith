// WHAT IS LEFT OF A MUMMY, and what one leaves on whoever it hangs on. The fallen: linen settled flat on the floor, dust, a skull or a hand, low and in
// the floor's own browns; it sinks into its own dust till there is a drift and a rag. The bound: pale linen round the hero's body, before him; torn.
import { Px } from '../engine/px';
import { dot } from './desert_show';
import type { Ramp } from './kit';
import { add, mul, norm, project } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import { Fig, TAU, hash, lerp, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { openHand, trail } from './tomb_kit';

/** (the floor's light on them: brown, dim, none of it as pale as what still walks) */
const RAG: Ramp = ['#3a2a34', '#5c4440', '#80624e', '#a08062', '#bd9c78'];
const OLD: Ramp = ['#3a2c38', '#66524e', '#94806a', '#b8a284', '#d2bd9c'];
const DRIFT: Ramp = ['#4a383e', '#5e4844', '#74594c', '#8a6c56', '#a28264'];
export const FA_CANVAS: Canvas = { w: 160, h: 110, ax: 80, ay: 60 };
export const FA_KINDS = 8;
/** (whole, four of its sinking, a drift) */
export const FA_STEPS = 6;
/** The fallen, frame `f`: which of the eight, and how far gone. */
export function fallen(f: number, C: Canvas = FA_CANVAS): Px {
  const n = Math.floor(f / FA_STEPS);
  const s = f % FA_STEPS;
  const px = new Px(C.w, C.h);
  const g = new Fig(hash(n, 1, 81) * 360);
  // THE DUST: torn at its edge, thin, never a round
  const R = 20 + hash(n, 2, 81) * 6;
  const thin = s === FA_STEPS - 1 ? 0.55 : 0.85;
  for (let a = -30; a <= 30; a += 0.55) for (let l = -30; l <= 30; l += 0.55) {
    const w = Math.atan2(l, a);
    const r = Math.hypot(a, l * 1.35) / (R * (0.72 + 0.3 * Math.sin(w * 2 + n) + 0.2 * Math.sin(w * 5 + n * 2)));
    if (r > 1 || hash(Math.round(a * 1.4), Math.round(l * 1.4), 82 + n) > thin * (1.25 - r)) continue;
    const p = project(g.W([a, l, 0]), 'front');
    dot(px, C.ax + p[0], C.ay + p[1], shadeOf(DRIFT, 1 + hash(Math.round(a / 2), Math.round(l / 2), 83) * 2.4 - r));
  }
  const down = [0, 1.2, 2.6, 4.2, 6, 0][s];
  const rag = g.sc.mat({ ramp: RAG, crease: 0.1, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 9) < 0.2 ? shadeOf(RAG, h.tone - 1) : null) });
  const bone = g.sc.mat({ ramp: OLD, crease: 0.4 });
  const dark = g.sc.mat({ ramp: ['#1c1220', '#241828', '#2c1e2e', '#342434', '#3c2a3a'] });
  // THE LINEN, settled in loops
  const many = s === FA_STEPS - 1 ? 1 : 5 - Math.floor(s / 2);
  for (let i = 0; i < many; i++) {
    const a0 = hash(n, i, 84) * TAU;
    const c: V3 = [(hash(n, i, 85) - 0.5) * 16, (hash(n, i, 86) - 0.5) * 14, 0];
    const long = s === FA_STEPS - 1 ? 9 : 16 + hash(n, i, 87) * 16;
    const pts: V3[] = [];
    for (let j = 0; j <= 10; j++) { const k = j / 10 - 0.5; const w = a0 + Math.sin(k * 5 + i) * 0.9; pts.push([c[0] + Math.cos(w) * long * k, c[1] + Math.sin(w) * long * k, 0.7 + Math.max(0, Math.sin(k * 9 + i * 2)) * 1.6 - down * 0.35]); }
    g.strip(rag, 'rag' + i, pts, pts.map((_, j) => 3 + (j % 3) * 0.5), norm([Math.sin(a0), -Math.cos(a0), 0.35]), 0.45, 3, 'band');
  }
  if (s < FA_STEPS - 1) {
    const at = (k: number, r: number): V3 => { const a = hash(n, k, 88) * TAU; return [Math.cos(a) * r, Math.sin(a) * r, 0]; };
    if (n % 3 !== 2) {
      // (a skull on its side, or looking up out of the rags)
      const c = add(at(1, 6), [0, 0, 3.6 - down]);
      const w: V3 = norm([Math.cos(n * 2.1), Math.sin(n * 2.1), 0.5]);
      g.ellOn(bone, 'skull', c, [4.9, 0, 0], [0, 4.4, 0], [0, 0, 4.2], 0.6);
      g.ellOn(bone, 'skull', add(c, mul(w, 3.4)), [2.4, 0, 0], [0, 2.4, 0], [0, 0, 2], 1);
      const l = norm([-w[1], w[0], 0]);
      for (const q of [1, -1]) g.ellOn(dark, 'soc' + q, add(c, add(mul(w, 4.2), add(mul(l, q * 1.9), [0, 0, 1.4]))), [1.2, 0, 0], [0, 1.2, 0], [0, 0, 1.2], 0.1);
    }
    if (n % 3 !== 0) {
      const c = add(at(2, 9), [0, 0, 1.8 - down]);
      const w: V3 = norm([Math.cos(n), Math.sin(n), -0.05]);
      g.cone(bone, 'arm', add(c, mul(w, -9)), c, 1.1, 1, 0.2);
      openHand(g, bone, 'hand', c, w, [0, 0, -1], 0.85, 0.35, 1.3, 5.4, n % 2 ? 1 : -1);
    }
    for (let i = 0; i < 2; i++) { const c = add(at(5 + i, 8), [0, 0, 0.8 - down]); const a = hash(n, i, 89) * TAU; g.cone(bone, 'rib' + i, c, add(c, [Math.cos(a) * 7, Math.sin(a) * 7, 0.4]), 0.8, 0.6, 0.1); }
  }
  for (const p of g.sc.prims) (p as { cuts?: { n: V3; o: number }[] }).cuts = [{ n: [0, 0, -1], o: 0 }];
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
  // (no black line round what lies: its edge is the floor's own dark)
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) {
    const o = (y * C.w + x) * 4;
    if (!d.px.d[o + 3]) continue;
    if (d.px.d[o] + d.px.d[o + 1] + d.px.d[o + 2] < 112) dot(px, x, y, hash(x, y, 90) < 0.3 ? '#4a383e' : '#3c2c34'); else px.d.set(d.px.d.subarray(o, o + 4), o);
  }
  return px;
}

/** THE BOUND, frames 0 to 17: for one, two, three that hang on him, six frames each of its bands straining; 18 to 27: it tears, and is gone. Only what of it
 *  is before him; its floor point is his. */
export const BO_CANVAS: Canvas = { w: 180, h: 150, ax: 90, ay: 110 };
export const BO_FRAMES = 28;
export function bound(f: number, C: Canvas = BO_CANVAS): Px {
  const g = new Fig(45);
  const PALE: Ramp = ['#4a3440', '#8a6a58', '#caa87e', '#f0d8a8', '#fff6da'];
  const band = g.sc.mat({ ramp: PALE, crease: 0.15, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 3), 9) < 0.14 ? shadeOf(PALE, h.tone - 1) : null) });
  const torn = f >= 18 ? f - 17 : 0;
  const n = torn ? 3 : 1 + Math.floor(f / 6);
  const j = torn ? 0 : Math.sin(((f % 6) / 6) * TAU);
  const eye = Math.atan2(-Math.sin(Math.PI / 4), Math.cos(Math.PI / 4));
  const RINGS: readonly (readonly [number, number, number])[] = [[23, 0.34, 1], [31, -0.42, 1], [38, 0.2, 2], [15, -0.25, 2], [27, 0.7, 3], [43, -0.15, 3]];
  RINGS.forEach(([u, lean, from], i) => {
    if (n < from) return;
    const r = 10.4 - Math.abs(u - 30) * 0.06 + j * 0.25 * (i % 2 ? 1 : -1);
    const at = (a: number): V3 => [Math.cos(eye + a) * r * 0.92, Math.sin(eye + a) * r * 1.08, u + Math.sin(a) * lean * 9 + j * 0.4];
    if (!torn) {
      const pts: V3[] = [];
      for (let k = 0; k <= 12; k++) pts.push(at(-1.62 + (3.24 * k) / 12));
      g.strip(band, 'ring' + i, pts, pts.map((_, k) => 3.1 + (k % 3) * 0.25), [0, 0, 1], 0.5, 0, 'band');
      // (its end drawn out tight toward whoever holds it)
      const s = i % 2 ? 1 : -1;
      trail(g, band, 'end' + i, at(s * 1.5), norm([Math.cos(eye + s * 2), Math.sin(eye + s * 2), -0.25 + j * 0.12]), 13 + (i % 3) * 3, 2.8, 2, 0.8, i + f * 0.6, 3);
      return;
    }
    // TORN: each ring in two pieces, straightened by their own speed, out and down
    const t = torn / 30;
    for (const s of [1, -1]) {
      const a = eye + s * (0.55 + hash(i, s, 91) * 0.9);
      const v = 95 + hash(i, s, 92) * 90;
      const up = u + (60 + hash(i, s, 93) * 60) * t - 330 * t * t;
      const w: V3 = norm([Math.cos(a), Math.sin(a), 0.35 - t * 2.4]);
      trail(g, band, 'fly' + i + s, [Math.cos(a) * (9 + v * t), Math.sin(a) * (9 + v * t), Math.max(1, up)], mul(w, -1), lerp(17, 8, torn / 10), 3 - torn * 0.12, 3, 2.4, i + torn * 0.7, 2);
    }
  });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null).px;
}
