// WHAT THE CLERIC'S IRON LEAVES IN THE AIR AND ON THE FLOOR, of one hand with her (cleric_anew.ts): flat torn pieces, a few tones, no soft edges.
//   SMOKE   the line the iron has drawn: it begins at the iron, runs exactly the way the iron ran (from its places, sixty and more a second), is hot where it
//           is newest, and goes to rags from its tail inward
//   WARD    a tall pane of pale light standing before her open hand; every blow it takes stays in it as a crack full of light; at last it goes to splinters
//   JUDGEMENT  where the iron comes down: the floor breaks up, and a wall of fire walks on from it along the aim
// Everything is painted in her light's own colours (cyan); `COALS` of cleric_anew.ts has the other elements'. Points are the figure's own (x the way she
// faces, y to her left, z up), seen through her side's stage.
import { Px } from '../../engine/px';
import type { Stage } from '../skin';
import { add, len, lerp3, mul, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import type { RGB } from '../anew_solid';
import { ramp7 } from '../anew_solid';
import { COALS } from './cleric_anew';
import type { Element } from './cleric_anew';
import { FR, poseOf } from './cleric_moves';
import type { Move } from './cleric_moves';

export const SMOKE = ramp7('#1c1a3a', '#2f2d56', '#4a4a78', '#6f7298', '#9a9fba', '#c4cad8', '#eef2f4');
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const h2 = (x: number, y: number, s = 0): number => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Flat patches of a number, in cells of `w` by `h` dots, their edges broken. */
const patch = (x: number, y: number, w: number, h: number, s: number): number => {
  const X = x / w, Y = y / h, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
};
const put = (p: Px, x: number, y: number, c: RGB, a = 1): void => {
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
  const i = (y * p.w + x) * 4, d = p.d, was = d[i + 3] / 255;
  if (a >= 1 || !was) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(255 * a); return; }
  for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * (1 - a) + c[k] * a);
  d[i + 3] = Math.max(d[i + 3], Math.round(255 * a));
};
const inside = (P: readonly (readonly [number, number])[], x: number, y: number): boolean => {
  let on = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on;
  return on;
};
export const poly = (p: Px, P: readonly (readonly [number, number])[], c: RGB, a = 1): void => {
  const x0 = Math.floor(Math.min(...P.map((q) => q[0]))), x1 = Math.ceil(Math.max(...P.map((q) => q[0]))), y0 = Math.floor(Math.min(...P.map((q) => q[1]))), y1 = Math.ceil(Math.max(...P.map((q) => q[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(P, x + 0.5, y + 0.5)) put(p, x, y, c, a);
};
export const line = (p: Px, a: readonly [number, number], b: readonly [number, number], c: RGB, w = 1, al = 1): void => {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  let was = '';
  for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n), y = Math.round(a[1] + ((b[1] - a[1]) * i) / n), k = `${x},${y}`; if (k === was) continue; was = k; for (let q = 0; q < w; q++) put(p, x + (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : q), y + (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? q : 0), c, al); }
};

/**
 * HER SMOKE at a moment of a move: `back` and `front`, what lies behind her and what before (by where the iron was). `life`: how long it stays (s).
 * `before`: the move that led here, if the line comes over from it, and the moment of it that this one's beginning is.
 */
export function smoke(m: Move, t: number, st: Stage, W: number, H: number, o: { life?: number; element?: Element; before?: { m: Move; at: number }; wide?: number; /** (the bake) A path of its own in place of the iron's, and nothing left out of it. */ path?: (t: number) => V3 } = {}): { back: Px; front: Px } {
  const life = o.life ?? 0.42, el = COALS[o.element ?? 'light'], back = new Px(W, H), front = new Px(W, H), step = 1 / 150;
  const where = (u: number): V3 | null => { if (o.path) return o.path(u); if (u >= 0 || m.loop) return poseOf(m, u).iron; if (o.before) { const v = o.before.at + u; return v >= 0 || o.before.m.loop ? poseOf(o.before.m, v).iron : null; } return null; };
  // (the youngest smoke at a dot is the one seen: how old it is there, how far from the middle of the line, and whether it lies behind her)
  const N = W * H, age = new Float32Array(N).fill(9), off = new Float32Array(N), deep = new Uint8Array(N);
  const pts: { p: V3; a: number }[] = [];
  for (let a = 0; a <= life; a += step) { const p = where(t - a); if (!p) break; pts.push({ p, a }); }
  const seen = pts.map(({ p, a }, i) => {
    const n = pts[Math.min(pts.length - 1, i + 3)], b = pts[Math.max(0, i - 3)], v = len(sub(b.p, n.p)) / Math.max(step, n.a - b.a);
    // (a line only where the iron flew: at rest it smokes a thread, straight up)
    const fast = clamp((v - 70) / 520), k = a / life, rise = o.path ? 0 : 30 * a * (1 - fast * 0.5) + 10 * k * k, q = st.at([p[0], p[1], p[2] + rise]);
    return { x: q[0], y: q[1], a, r: (fast < 0.04 ? 1.4 + 1.2 * k : (3.2 + 4.6 * fast) * (0.9 + 0.7 * k)) * (o.wide ?? 1), z: st.near([p[0], p[1], 20]) < st.near([0, 0, 20]) ? 1 : 0 };
  });
  const stamp = (x: number, y: number, r: number, a: number, z: number): void => {
    const X = Math.round(x), Y = Math.round(y), R = Math.ceil(r * 1.35 + 1);
    for (let q = -R; q <= R; q++) for (let w = -R; w <= R; w++) {
      const gx = X + w, gy = Y + q;
      if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
      const e = Math.hypot(w, q) / (r * (0.62 + 0.76 * patch(gx, gy, 7, 4, 3)));
      if (e > 1) continue;
      const j = gy * W + gx;
      if (a <= age[j] + 0.004) { if (a < age[j] - 0.004 || e < off[j]) off[j] = e; age[j] = Math.min(a, age[j]); deep[j] = z; }
    }
  };
  for (let i = seen.length - 2; i >= 0; i--) {
    const A = seen[i + 1], B = seen[i], n = Math.max(1, Math.ceil(Math.hypot(A.x - B.x, A.y - B.y) / 1.6));
    if (n === 1 && i % 2) continue;
    for (let k = 1; k <= n; k++) { const u = k / n; stamp(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.r + (B.r - A.r) * u, A.a + (B.a - A.a) * u, B.z); }
  }
  // (never over the iron itself, nor over her face)
  const now = poseOf(m, t), [ix, iy] = st.at(now.iron), [fx, fy] = st.at(now.s.head);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const j = y * W + x, a = age[j];
    if (!o.path && !deep[j] && (Math.hypot(x - ix, y - iy) < 9.5 || Math.hypot((x - fx) * 0.9, y - fy) < 9 + 3 * patch(x, y, 5, 5, 4))) continue;
    if (a > 8) continue;
    const k = a / life;
    // (rags: holes that open from the tail inward, long the way it drifts)
    if (patch(x, y, 11, 5, 7) * 0.75 + patch(x, y, 4, 2.5, 9) * 0.4 < (k - 0.22) * 1.1 + 0.18 * off[j]) continue;
    const out = deep[j] ? back : front;
    const up4 = Math.max(0, j - 3 * W - 2), lit = age[up4] > 8 || age[up4] > a + 0.09, low = age[Math.min(N - 1, j + 2 * W + 1)] > 8, dim = patch(x, y, 9, 5, 21);
    const ragged = a + 0.05 * (dim - 0.5) + 0.03 * off[j];
    if (ragged < 0.016) put(out, x, y, el[off[j] < 0.5 ? 6 : 5]);
    else if (ragged < 0.036) put(out, x, y, el[off[j] < 0.4 ? 5 : 4]);
    else if (ragged < 0.066) put(out, x, y, el[off[j] < 0.6 ? 3 : 2]);
    else { const s = k < 0.4 ? 3 : 2; put(out, x, y, SMOKE[clamp(s + (lit ? 1 : low ? -1 : 0) + (dim > 0.62 ? 1 : 0), 1, 5)], k < 0.6 ? 0.94 : 0.8); }
  }
  return { back, front };
}

/** Coals flung from the iron where it is checked or lands: `from` the moment, flying on the way it flew. */
export function coalsFlung(p: Px, m: Move, from: number, t: number, st: Stage, el: Element = 'light', n = 12, hard = 1): void {
  const a = t - from;
  if (a < 0 || a > 0.42) return;
  const at = poseOf(m, from).iron, was = poseOf(m, from - 0.02).iron, v = mul(sub(at, was), 50), sp = Math.min(260, len(v)), dir = len(v) > 1 ? mul(v, 1 / len(v)) : ([1, 0, 0] as V3);
  for (let i = 0; i < n; i++) {
    const r = (k: number): number => h2(i, k, 77) * 2 - 1, u: V3 = [dir[0] * sp * (0.35 + 0.4 * h2(i, 9)) + r(1) * 60 * hard, dir[1] * sp * (0.35 + 0.4 * h2(i, 9)) + r(2) * 60 * hard, dir[2] * sp * 0.3 + 40 * hard + r(3) * 60 * hard];
    const life = 0.18 + 0.24 * h2(i, 5);
    if (a > life) continue;
    const q = (b: number): V3 => { const z = at[2] + u[2] * b - 210 * b * b; return [at[0] + u[0] * b, at[1] + u[1] * b, Math.max(0.5, z)]; };
    const k = a / life, c = COALS[el][k < 0.3 ? 6 : k < 0.6 ? 5 : k < 0.85 ? 4 : 3], A = st.at(q(a)), B = st.at(q(Math.max(0, a - 0.018)));
    line(p, [B[0], B[1]], [A[0], A[1]], c, i % 3 === 0 && k < 0.6 ? 2 : 1);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
/** THE WARD: `s` how much of it stands (0 to 1), `hits` how many blows it holds (each its own place on it). Square to the way she faces. */
export const PANE = { x: 27, half: 17, foot: 2, waist: 40, top: 64 } as const;
const OUT = [[-0.72, 0], [0.72, 0], [1, 0.2], [1, 0.66], [0, 1], [-1, 0.66], [-1, 0.2]] as const;
export function ward(p: Px, st: Stage, s: number, hits: number, x0: number = PANE.x, el: Element = 'light', t = 0): void {
  if (s <= 0) return;
  const C = COALS[el], hi = PANE.foot + (PANE.top - PANE.foot) * s, P3 = (u: number, v: number, x = x0): V3 => [x - 2.5 * u * u, u * PANE.half, PANE.foot + (hi - PANE.foot) * v];
  const at = (u: number, v: number, x = x0): [number, number] => { const q = st.at(P3(u, v, x)); return [q[0], q[1]]; };
  const shape = OUT.map(([u, v]) => at(u, v));
  const lit = new Px(p.w, p.h);
  poly(lit, shape, C[3], 0.3);
  // (blades of light in it, slanting, with dark between)
  for (const [a, b, c, al] of [[-0.86, -0.5, 4, 0.5], [-0.36, -0.22, 5, 0.6], [0.1, 0.5, 4, 0.42], [0.62, 0.72, 5, 0.5]] as const) {
    const clip = (u: number, v: number): [number, number] => at(clamp(u, -1, 1), v);
    const tall = (u: number): number => 1 - 0.34 * Math.abs(clamp(u, -1, 1));
    poly(lit, [clip(a - 0.12, 0.08), clip(b - 0.12, 0.08), clip(b + 0.18, tall(b + 0.18) - 0.05), clip(a + 0.18, tall(a + 0.18) - 0.05)], C[c], al);
  }
  // (every blow it has taken: a star of cracks, full of light)
  for (let h = 0; h < hits; h++) {
    const [u, v] = [[0.15, 0.55], [-0.5, 0.36], [0.55, 0.3], [-0.25, 0.75], [0.35, 0.8]][h % 5], a = at(u, v), n = 6;
    for (let i = 0; i < n; i++) {
      const g = (i / n) * 6.283 + h * 1.3 + 0.4 * h2(i, h), r = 0.2 + 0.26 * h2(i, h, 3), b = at(clamp(u + Math.cos(g) * r * 1.5, -0.97, 0.97), clamp(v + Math.sin(g) * r, 0.03, 0.97 - 0.34 * Math.abs(u + Math.cos(g) * r * 1.5))), e: [number, number] = [(a[0] + b[0]) / 2 + (h2(i, h, 4) - 0.5) * 5, (a[1] + b[1]) / 2 + (h2(i, h, 5) - 0.5) * 5];
      line(lit, a, e, C[6], 2); line(lit, e, b, C[5], 1);
    }
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 6) put(lit, Math.round(a[0]) + x, Math.round(a[1]) + y, C[6]);
  }
  shape.forEach((a, i) => { const b = shape[(i + 1) % shape.length]; line(lit, a, b, C[i > 2 && i < 5 ? 5 : 4], 2); });
  for (let i = 0; i < p.w * p.h; i++) if (lit.d[i * 4 + 3]) put(p, i % p.w, Math.floor(i / p.w), [lit.d[i * 4], lit.d[i * 4 + 1], lit.d[i * 4 + 2]], lit.d[i * 4 + 3] / 255);
  void t;
}
/** ... and gone to splinters: `a` seconds since she shoved it out. They fly on before her in a widening fan, the more of them the more it held. */
export function splinters(p: Px, st: Stage, a: number, hits: number, el: Element = 'light'): void {
  if (a < 0 || a > 0.5) return;
  const C = COALS[el], n = 26 + hits * 7;
  for (let i = 0; i < n; i++) {
    const r = (k: number): number => h2(i, k, 31), life = 0.26 + 0.24 * r(1);
    if (a > life) continue;
    const u = r(2) * 2 - 1, v = r(3), sp = 190 + 230 * r(4), go = sp * a * (1 - a * 0.8), wide = u * (PANE.half + go * 0.42);
    const c: V3 = [PANE.x + go, wide, Math.max(1, 6 + v * 46 + (30 * (r(5) - 0.3)) * a - 110 * a * a)], L = (3 + 6 * r(6)) * (1 - 0.4 * (a / life)), g = r(7) * 6.28 + a * 14 * (r(8) - 0.5);
    const [x, y] = st.at(c), d = (k: number, l: number): [number, number] => [x + Math.cos(g + k) * l, y + Math.sin(g + k) * l * 0.8];
    const k = a / life, tone = k < 0.35 ? 6 : k < 0.7 ? 5 : 4;
    poly(p, [d(0, L), d(2.3, L * 0.45), d(3.6, L * 0.6)], C[tone]);
    poly(p, [d(0, L), d(3.6, L * 0.6), d(4.4, L * 0.3)], C[tone - 2]);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
/** FIRE standing along a line on the floor (`foot`: its foot, u from -1 to 1), `hi` high in its middle: torn sheets that lick upward and lean the way the
 * fire goes, white low down, rags let go at the top. `f`: which picture of it (it climbs from one to the next). Laid in slices from the far end to the
 * near one, so that it stands whichever way the line runs. */
function sheet(p: Px, foot: (u: number) => readonly [number, number], hi: number, C: readonly RGB[], f: number, dim = 0, w = 9): void {
  if (hi < 2) return;
  const A = foot(-1), B = foot(1), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3));
  const x0 = Math.floor(Math.min(A[0], B[0], foot(0)[0])) - w - 4, x1 = Math.ceil(Math.max(A[0], B[0], foot(0)[0])) + w + 26, y1 = Math.ceil(Math.max(A[1], B[1], foot(0)[1])) + 3, y0 = Math.floor(Math.min(A[1], B[1], foot(0)[1]) - hi * 1.35), W = x1 - x0 + 1;
  const F = new Float32Array(W * (y1 - y0 + 1)).fill(-9);
  const soft = (x: number, s: number): number => { const k = Math.floor(x), u = x - k, e = u * u * (3 - 2 * u); return h2(k, 5, s) * (1 - e) + h2(k + 1, 5, s) * e; };
  // (how hot it is at a dot: the most of what any foot under it sends up there)
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1, q = foot(u), ends = clamp((1.1 - Math.abs(u)) * 3), tall = Math.max(3, hi * (0.4 + 0.75 * soft(i / 6 + 0.13 * f, 60 + (f >> 2))) * (0.3 + 0.7 * ends));
    for (let y = -2; y < tall * 1.2; y++) for (let x = -w; x <= w; x++) {
      const k = Math.max(0, y) / tall, X = Math.round(q[0] + x + Math.min(12, hi * 0.13) * k * k) - x0, Y = Math.round(q[1] - y) - y0;
      if (X < 0 || Y < 0 || X >= W || Y > y1 - y0) continue;
      const v = 1.12 - k - (Math.abs(x) / w) ** 2 * (0.25 + 0.5 * k) - (y < 5 ? 0.95 * soft((q[0] + x) / 5, 66) * (1 - (y + 2) / 7) : 0), j = Y * W + X;
      if (v > F[j]) F[j] = v;
    }
  }
  for (let j = 0; j < F.length; j++) {
    if (F[j] < -1) continue;
    const X = (j % W) + x0, Y = Math.floor(j / W) + y0, s = X + 4 * Math.sin(Y * 0.11 + f * 0.8);
    const g = patch(s, Y + f * 11, 8, 15, 41) * 0.6 + patch(s + 40, Y + f * 17, 4, 8, 43) * 0.4, v = F[j] + (g - 0.5) * 1.25;
    if (v < 0.26) continue;
    put(p, X, Y, C[clamp(Math.round((v > 1.12 ? 6 : v > 0.92 ? 5 : v > 0.68 ? 4 : v > 0.42 ? 3 : 2) - dim), 1, 6)]);
  }
}
/** THE WALL OF FIRE by itself, its middle at `at`, `wide` to each side across the way she faces, at a share `hi` of its height; `f`: which picture of it. */
export function wall(p: Px, st: Stage, at: V3, wide: number, hi: number, f: number, el: Element = 'light'): void {
  const two = [[4, 112, 1, 1], [-7, 78, 0, 0.94]] as const, order = st.near([1, 0, 0]) > st.near([0, 0, 0]) ? [1, 0] : [0, 1];
  for (const i of order) { const [back, h, dim, w] = two[i]; sheet(p, (u) => { const r = st.at([at[0] + back - 13 * u * u, at[1] + u * wide * w, 0]); return [r[0], r[1]]; }, h * hi, COALS[el], f * 3 + back, dim); }
}
/** What it leaves burning: one small fire. */
export function ember(p: Px, x: number, y: number, size: number, f: number, dim: number, el: Element = 'light'): void {
  sheet(p, (u) => [x + u * (2 + 5 * size), y], 10 + 22 * size, COALS[el], f, dim, 4);
}
/** JUDGEMENT on the floor, `a` seconds after the iron has come down at `at`: cracks and slabs, the burst, and the wall of fire going on along her aim.
 * `under`: what lies on the floor; `over`: what stands up from it. Lengths are hers; the wall goes 190 of them in 0.8 s. */
export function judgement(under: Px, over: Px, st: Stage, at: V3, a: number, el: Element = 'light', what: 'all' | 'down' = 'all'): void {
  if (a < 0) return;
  const C = COALS[el], s2 = (q: V3): [number, number] => { const r = st.at(q); return [r[0], r[1]]; };
  const DARK: RGB = [16, 14, 34], fade = clamp(1 - (a - 1.1) / 0.6), open = clamp(a / 0.09);
  // the floor: a bed of black, cracks that run out from it with light in them, slabs that stand up round it
  if (fade > 0) {
    const bed = Array.from({ length: 13 }, (_, i) => { const g = (i / 13) * 6.283, r = (25 + 12 * h2(i, 1, 8)) * open; return s2([at[0] + Math.cos(g) * r, at[1] + Math.sin(g) * r, 0]); });
    poly(under, bed, DARK, 0.62 * fade);
    for (let i = 0; i < 9; i++) {
      const g = (i / 9) * 6.283 + 0.3 * h2(i, 2, 8), L = (44 + 46 * h2(i, 3, 8)) * open * (Math.cos(g) > 0.3 && what === 'all' ? 1.5 : 1);
      let q: V3 = [at[0], at[1], 0];
      for (let k = 1; k <= 4; k++) { const w = g + (h2(i, k, 9) - 0.5) * 0.9, n: V3 = [q[0] + (Math.cos(w) * L) / 4, q[1] + (Math.sin(w) * L) / 4, 0], A = s2(q), B = s2(n); line(under, [A[0], A[1] + 1], [B[0], B[1] + 1], DARK, k < 3 ? 3 : 2, fade); if (a < 0.9 && k < 4) line(under, A, B, C[a < 0.2 ? 6 : a < 0.5 ? 4 : 3], k < 2 ? 2 : 1); q = n; }
    }
    // (slabs broken loose, tipped up toward the hole, each with its broken edge)
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a0, b0) => st.near([Math.cos(a0 * 0.698 + 0.2), Math.sin(a0 * 0.698 + 0.2), 0]) - st.near([Math.cos(b0 * 0.698 + 0.2), Math.sin(b0 * 0.698 + 0.2), 0]))) {
      if (i === 4 || i === 7) continue;
      const g = i * 0.698 + 0.55 * h2(i, 14, 8), r = 19 + 12 * h2(i, 4, 8), up = (4 + 13 * h2(i, 5, 8)) * clamp(a / 0.06) * (0.4 + 0.6 * fade), w = 0.14 + 0.24 * h2(i, 6, 8), deep = 6 + 13 * h2(i, 15, 8);
      const b = (k: number, l: number, z: number): [number, number] => s2([at[0] + Math.cos(g + k) * l, at[1] + Math.sin(g + k) * l, z]);
      const il = b(-w, r, up), ir = b(w * 0.7, r + 2, up * 0.8);
      poly(over, [il, ir, b(w * 0.8, r + deep * 0.8, 0), b(0.05, r + deep, 0), b(-w * 0.7, r + deep * 0.7, 0)], SMOKE[i % 3 ? 3 : 4], fade);
      poly(over, [il, ir, [ir[0], ir[1] + 4], [il[0], il[1] + 5]], SMOKE[1], fade);
    }
  }
  // the burst: two pictures of white fire torn upward, then stones and dust thrown out
  if (a < 0.14) for (const [r, h, dim] of [[16, 84, 0.8], [0, 64, -0.4]] as const) sheet(over, (u) => s2([at[0] + r - 7 * u * u, at[1] + u * 30, 0]), h * (a < 0.07 ? 1 : 0.7), C, 11 + Math.floor(a * 30), dim);
  for (let i = 0; i < 16; i++) {
    const life = 0.32 + 0.3 * h2(i, 7, 5);
    if (a > life) continue;
    const g = h2(i, 8, 5) * 6.283, sp = 50 + 90 * h2(i, 9, 5), z = (90 + 90 * h2(i, 10, 5)) * a - 330 * a * a, [x, y] = s2([at[0] + Math.cos(g) * sp * a, at[1] + Math.sin(g) * sp * a, Math.max(1, z)]), r = 1 + Math.floor(3 * h2(i, 11, 5));
    poly(over, [[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.8]], SMOKE[i % 2 ? 2 : 3]);
  }
  // THE WALL: it stands up at the crater, broad as three men, and walks away from her down the hall; behind it the floor burns on, low, and goes out
  const go = clamp((a - 0.05) / 0.8), far = at[0] + 14 + 190 * go;
  if (a > 0.1 && what === 'all') {
    const f = Math.floor(a * 30), die = go < 1 ? 1 : clamp(1 - (a - 0.85) / 0.22), up = clamp((a - 0.06) / 0.1), list: { z: number; draw: () => void }[] = [];
    const wide = 54 + 30 * go;
    list.push({ z: st.near([far, at[1], 0]), draw: () => wall(over, st, [far, at[1], 0], wide, die * up, f, el) });
    for (let i = 0; i < 34; i++) {
      const x = at[0] + 8 + 190 * h2(i, 1, 12), j = (h2(i, 2, 12) * 2 - 1) * wide * 0.9, since = a - 0.12 - (0.8 * (x - at[0] - 14)) / 190;
      if (since < 0 || since > 0.6) continue;
      const k = 1 - since / 0.6, q: V3 = [x, at[1] + j, 0];
      list.push({ z: st.near(q), draw: () => sheet(over, (u) => { const e = s2(q); return [e[0] + u * (2 + 5 * h2(i, 3, 12)) * (0.4 + 0.6 * k), e[1]]; }, (10 + 22 * h2(i, 4, 12)) * k, C, f + i * 5, 0.4 + 1.4 * (1 - k), 4) });
      // (what it has gone over lies black)
      const e = s2(q); poly(under, [[e[0] - 11, e[1]], [e[0] - 3, e[1] - 4], [e[0] + 10, e[1] - 2], [e[0] + 6, e[1] + 4], [e[0] - 5, e[1] + 3]], DARK, 0.5);
    }
    for (const l of list.sort((p, q) => p.z - q.z)) l.draw();
  }
}
void add; void lerp3; void D; void FR;
