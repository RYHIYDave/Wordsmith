// THE KING'S BED, PAINTED FOR HIS HALL BY THE SEA (floor 19; keep_anew.ts): what his entrance shows (godot/scripts/boss_cines/gking.gd), with the same clock and in the same place, dot for
// dot as large as before (king_entrance.ts BED: its measures are kept, so that he still lies in it), but made as everything in this hall is: solid, in the hall's own light, no line round
// it. Oak posts, a canopy pleated to a crown; heavy blue curtains woven with small swans, and on them, each on its gold cord, THE MASKS of everybody he ever sat in judgement on: they
// hang there and look. His quilt, his pillows; the clockwork nightingale on its little table. Baked by tools/keep_bed.ts.
import { GOLD, GREEN, HONEY, IRON, LINEN, OAK, PALE, PLATE, ROYAL, swan } from './keep_things';
import type { Step } from './keep_things';
import { h2, noise } from './solid/shapes';
import * as A from './solid/world';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
/** (its measures, in dots: king_entrance.ts BED; u along the wall, v away from the hall, z up) */
const B = { x0: -57, x1: 57, y0: -15, y1: 50, floor: 19, mat: 42, top: 171, mid: 10 };
const U = 39.2;
type F = (u: number, v: number, z: number) => number;
type Pt = (u: number, v: number, z: number) => void;
const frac = (v: number): number => v - Math.floor(v), cell = (v: number, w: number): number => ab(frac(v / w) - 0.5) * w;
const sm = (a: number, b: number, v: number): number => { const k = mx(0, mn(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const box = (u: number, v: number, z: number, a: number[]): number => mx(a[0] - u, u - a[3], a[1] - v, v - a[4], a[2] - z, z - a[5]);
const rod = (u: number, v: number, z: number, a: number[], b: number[], ra: number, rb: number): number => { const x = b[0] - a[0], y = b[1] - a[1], w = b[2] - a[2], t = mx(0, mn(1, ((u - a[0]) * x + (v - a[1]) * y + (z - a[2]) * w) / (x * x + y * y + w * w))); return hy(u - a[0] - x * t, v - a[1] - y * t, z - a[2] - w * t) - ra - (rb - ra) * t; };

let X0 = 0, Y0 = 0;
/** Where it stands (the throne's place, tiles). */
export const stand = (x: number, y: number): void => { X0 = x; Y0 = y; };
/** One thing of it: how far outside it a place is (dots), of what it is made, its box (dots), how it is worked. */
function thing(f: F, m: number | F, b: number[], paint?: Pt, soft = 0.8): Step {
  const on = <R>(g: (u: number, v: number, z: number) => R) => (x: number, y: number, z: number): R => g((x - X0) * U, (Y0 - y) * U, z * U);
  return { f: on((u, v, z) => (f(u, v, z) / U) * soft), m: typeof m === 'number' ? m : on(m), stand: true, d: X0 + Y0, box: [X0 + b[0] / U, Y0 - b[4] / U, b[2] / U, X0 + b[3] / U, Y0 - b[1] / U, b[5] / U], paint: paint ? on(paint) : undefined };
}

/** The cloth's own weave: small swans strewn over it, each in its own place, hardly lighter than the blue; `a` along the cloth, `z` up. */
function weave(a: number, z: number, v: number): void {
  const j = Math.floor(z / 19), q = a / 17 + 0.5 * (j & 1), i = Math.floor(q), p = (q - i - 0.5) * 17, h = z - j * 19 - 5;
  S.m = ROYAL; S.v = v + (swan(p / 9.5, h / 9.5) < 0.01 ? 0.85 : 0) + (noise(a * 0.35, z * 0.06, 170) - 0.5) * 0.5;
}

// --- the masks ---
type Mask = { a: number; z: number; w: number; kind: number };
/** A mask as one sees it, `a` across, `b` up from its middle, `n` out from the cloth: how far outside it; `kind` 0 it weeps, 1 it cries out, 2 it has shut its mouth for good. `side`: how far it is turned away (1 not at all). */
function mask(a0: number, b: number, n: number, q: Mask, side: number): number {
  const a = a0 / side, w = q.w, h = w * 1.36, low = mx(0, -b / h), W = w * (1 - 0.34 * low * low), e = hy(a / W, (b - 0.04 * h) / h, n / (0.62 * w)), x = ab(a) / w, y = b / h;
  let d = (e - 1) * w * 0.55;
  if (e > 1.6) return d * side;
  // (brow, nose, cheekbones stand out; the eyes and the mouth are holes)
  d -= 0.9 * mx(0, 1 - hy((x - 0.36) / 0.34, (y - 0.42 + (q.kind === 0 ? 0.35 : q.kind === 1 ? -0.1 : 0.12) * (x - 0.36)) / 0.13)) + 1.8 * mx(0, 1 - hy(x / 0.17, (y - 0.02) / 0.32)) + 0.8 * mx(0, 1 - hy((x - 0.5) / 0.26, (y + 0.14) / 0.2));
  const eye = hy((x - 0.4) / 0.25, (y - 0.17 + (q.kind === 0 ? 0.35 : -0.12) * (x - 0.4)) / (q.kind === 2 ? 0.085 : 0.15)) - 1;
  const mouth = q.kind === 1 ? hy(x / 0.25, (y + 0.52) / 0.24) - 1 : q.kind === 2 ? hy(x / 0.4, (y + 0.5) / 0.07) - 1 : hy(x / 0.36, (y + 0.56 + 0.7 * x * x) / 0.085) - 1;
  return mx(d, -mx(mn(eye * 0.2, mouth * 0.2) * w * 0.7, n < 0.05 * w ? 1 : -9)) * side;
}
const maskM = (a0: number, b: number, n: number, q: Mask, side: number): number => {
  const a = a0 / side, w = q.w, h = w * 1.36, low = mx(0, -b / h), W = w * (1 - 0.34 * low * low), r = hy(a / W, (b - 0.04 * h) / h), x = ab(a) / w, y = b / h;
  const eye = hy((x - 0.4) / 0.25, (y - 0.17 + (q.kind === 0 ? 0.35 : -0.12) * (x - 0.4)) / (q.kind === 2 ? 0.085 : 0.15)), mouth = q.kind === 1 ? hy(x / 0.25, (y + 0.52) / 0.24) : q.kind === 2 ? hy(x / 0.4, (y + 0.5) / 0.07) : hy(x / 0.36, (y + 0.56 + 0.7 * x * x) / 0.085);
  return (eye < 1.06 || mouth < 1.06) && n < 0.6 * w ? IRON : r > 0.9 ? GOLD : q.kind === 0 && x > 0.3 && x < 0.46 && y < 0.02 && y > -0.42 ? GOLD : LINEN;
};
/** (what a mask's stuff is like: old ivory, gold leaf at its rim and in its tears, nothing behind its eyes) */
const maskPaint = (dim: number): void => { if (S.m === IRON) { S.v = -2.4; } else if (S.m === GOLD) S.v = 0.5 - dim; else S.v = 1.25 - dim; };

// --- the bed ---
const POSTS = [[B.x0, B.y1], [B.x1, B.y1], [B.x0, B.y0], [B.x1, B.y0]];
/** The four posts, turned oak, ringed in gold; on each a gilt acorn. */
export function posts(): Step[] {
  return POSTS.map(([x, y]) => thing((u, v, z) => {
    const r = hy(u - x, v - y), t = (z - B.floor) / (B.top - B.floor), R = z < B.floor + 26 ? 3.9 : 2.7 + 0.8 * Math.sin(t * 3.14) + 0.35 * Math.cos(Math.atan2(v - y, u - x) * 5 + z * 0.12);
    let d = mx(r - R, B.floor - z, z - B.top);
    for (const q of [B.floor + 2, B.floor + 27, 80, 124]) d = mn(d, mx(r - 4.4 + ab(z - q) * 0.5, ab(z - q) - 2.4));
    return mn(d, mx(r - 3.4, B.top + 5 - z, z - B.top - 9), hy(r, (z - B.top - 13) * 0.72) - 3.6, rod(u, v, z, [x, y, B.top + 15], [x, y, B.top + 21], 1.6, 0.4));
  }, (u, v, z) => (z > B.top || [B.floor + 2, B.floor + 27, 80, 124].some((q) => ab(z - q) < 2.4) ? GOLD : OAK), [x - 5, y - 5, B.floor, x + 5, y + 5, B.top + 22], () => { S.v = S.m === GOLD ? 1.1 : 0.7; }));
}
/** The bed itself; `made`: his quilt over him and his pillows behind him, or as he left it. */
export function bed(made: boolean): Step[] {
  const out: Step[] = [], { x0, x1, y0, y1, floor, mat, top, mid } = B;
  // its side: oak, panel by panel, a swan let into every one, a gold bead along it
  out.push(thing((u, v, z) => { const near = v < 0 ? cell(u + 1, 22) : cell(v, 21), d = box(u, v, z, [x0 + 2, y0, floor, x1 - 1, y1, floor + 13]); const face = v < y0 + 2 ? v - y0 : x1 - 1 - u; return mx(d, -mx(near - 11 + 3.2 - 0 < 0 ? face - 1.4 : 9, ab(z - floor - 6) - 3.6)); }, (u, v, z) => (z > floor + 11 || (v < 0 && z > floor && swan((frac((u + 1) / 22) - 0.5) * 22 / 7, (z - floor - 2.8) / 7) < 0 && cell(u + 1, 22) < 5) ? GOLD : OAK), [x0 + 2, y0 - 0.2, floor, x1 - 1, y1, floor + 13], (u) => { S.v = S.m === GOLD ? 1 : 0.4 + (cell(u + 1, 22) > 10 ? -0.8 : 0); }));
  out.push(thing((u, v, z) => box(u, v, z, [x0 + 6, y0 + 3.5, floor + 12, x1 - 6, y1, mat - 1]) - 2.5, LINEN, [x0 + 3, y0 + 0.5, floor + 9, x1 - 3, y1, mat + 2], (_u, _v, z) => { S.v = z < mat - 4 ? -0.2 : 0.7; }));
  // the headboard, its head a wave, his swan on it
  out.push(thing((u, v, z) => { const q = v - 17.5; return mx(ab(u - x0 - 2.5) - 1.7, ab(q) - 29.5, mat - 2 - z, z - mat - 38 - 9 * Math.cos(q * 0.106)); }, (_u, v, z) => { const q = v - 17.5; return z > mat + 34.5 + 9 * Math.cos(q * 0.106) || ab(q) > 26.5 || swan(-q / 24, (z - mat - 14) / 24) < 0 ? GOLD : OAK; }, [x0 + 0.5, y0 + 2, mat - 2, x0 + 4.5, y1 - 2, mat + 48], (_u, v) => { S.v = S.m === GOLD ? 0.6 : 0.1 - (cell(v, 9) > 4.1 ? 0.8 : 0); }));
  // the pillows
  const P: number[][] = [[-45, mid - 12, 51, 8, 0.36, 15.5], [-45, mid + 14, 51, 8, 0.36, 15.5]]; if (made) P.push([-45, mid, 61, 6.8, 0.52, 17]);
  for (const [cu, cv, cz, thick, tilt, w] of P) out.push(thing((u, v, z) => { const c = Math.cos(tilt), s = Math.sin(tilt), a = ((u - cu) * c - (z - cz) * s) / 11.5, n = (u - cu) * s + (z - cz) * c, b = (v - cv) / w, ear = 1 + 0.1 * (ab(a) * ab(b)); const p = mx(0, (1 - (a / ear) ** 4) * (1 - (b / ear) ** 4)); return mx((ab(n) - thick * Math.sqrt(p) + 0.45 * Math.sin(Math.atan2(b, a) * 7) * (a * a + b * b)) * 0.55, (ab(a) - 1.1) * 8, (ab(b) - 1.1) * 10); }, LINEN, [cu - 15, cv - w - 2, cz - 13, cu + 15, cv + w + 2, cz + 13], () => { S.v = 0.95; }, 0.7));
  // HIS QUILT over him from the waist down, the linen turned back; it hangs over the near side in great folds, a gold hem to it
  if (made) {
    const legs = (u: number, v: number): number => { const up = 12 + 11 * Math.exp(-(((u - 21) / 13) ** 2)) - 5 * sm(30, 52, u) + 5 * Math.exp(-(((u - 48) / 5) ** 2)); return up * mx(Math.exp(-(((v - mid - 9) / 7.5) ** 2)), Math.exp(-(((v - mid + 9) / 7.5) ** 2)), 0.72 * Math.exp(-(((v - mid) / 9) ** 2))); };
    out.push(thing((u, v, z) => {
      const vv = mx(v, y0), hang = y0 - 2.4 - 1.3 * Math.sin(u * 0.52 + 0.8 * Math.sin(z * 0.1)) * sm(48, 30, z), fold = 0.9 * Math.sin(u * 0.33 + 1.6 * Math.sin(vv * 0.09)) + 0.5 * Math.sin(u * 0.7 + vv * 0.17);
      return mx((z - mat - 3.4 - legs(u, vv) - fold) * 0.6, -2 - u, u - 59 - 0.4 * Math.sin(v * 0.5), hang - v, v - y1 + 1, (v < y0 ? 24.5 + 1.2 * Math.sin(u * 0.26) : u > 56.5 ? 27 : 38) - z);
    }, (u, v, z) => (u < 9.5 ? LINEN : v < y0 + 1 && z < 29.4 + 1.2 * Math.sin(u * 0.26) ? GOLD : ROYAL), [-2.2, y0 - 5, 22, 60, y1, mat + 34], (u, v, z) => {
      if (S.m === LINEN) { S.v = u > 8.4 ? -0.6 : 0.8; return; } if (S.m === GOLD) { S.v = 0.9 + (cell(u, 2.4) < 0.5 ? -0.9 : 0); return; }
      // (quilted: a net of stitches, a knot of gold where they meet)
      const a = u > 56.5 ? 57 + mat - z : u, b = v < y0 ? y0 - (mat - z) : v, p = cell(a + b, 13), q = cell(a - b, 13); S.v = 0.35 + (mn(p, q) < 0.55 ? -1 : 0); if (mx(p, q) < 1.7) (S.m = GOLD), (S.v = 1); }, 0.75));
  }
  // the curtain behind him and the one at his head, closed: in the bed's own dark the masks hang and look down at him
  const back: Mask[] = [{ a: 0.2, z: 124, w: 9, kind: 1 }, { a: 0.47, z: 141, w: 7.6, kind: 0 }, { a: 0.63, z: 101, w: 8.4, kind: 2 }, { a: 0.86, z: 118, w: 9, kind: 1 }], head: Mask[] = [{ a: 0.3, z: 117, w: 7.6, kind: 0 }, { a: 0.74, z: 129, w: 7.6, kind: 1 }];
  const wave = (a: number): number => 1.9 * Math.sin((a * 6.2832) / 12.7) + 0.5 * Math.sin(a * 1.1);
  out.push(thing((u, v, z) => mx(ab(v - y1 + 2 - wave(u - x0)) - 1.1, x0 - u, u - x1, mat - 2 - z, z - top + 2) * 0.6, ROYAL, [x0, y1 - 6, mat - 2, x1, y1 + 1.5, top - 2], (u, _v, z) => weave(u - x0, z, -0.15)));
  out.push(thing((u, v, z) => mx(ab(u - x0 - 1 - wave(y1 - v)) - 1.1, y0 - v, v - y1, mat - 2 - z, z - top + 2) * 0.6, ROYAL, [x0 - 2, y0, mat - 2, x0 + 5, y1, top - 2], (_u, v, z) => weave(y1 - v, z, 0.25)));
  for (const [L, q] of [...back.map((q) => [0, q]), ...head.map((q) => [1, q])] as [number, Mask][]) {
    const c = L ? y1 - q.a * (y1 - y0) : x0 + q.a * (x1 - x0), of = (u: number, v: number): [number, number] => (L ? [-(v - c), u - x0 - 3.5] : [u - c, y1 - 5 - v]), r = q.w * 1.4;
    out.push(thing((u, v, z) => { const [a, n] = of(u, v); return mn(mask(a, z - q.z, n, q, 1), rod(a, n, z, [0, 0.6, q.z + r * 0.94], [0, -1, mn(top - 3, q.z + r + 17)], 0.75, 0.75)); }, (u, v, z) => { const [a, n] = of(u, v); return z > q.z + r ? GOLD : maskM(a, z - q.z, n, q, 1); }, L ? [x0 + 0.5, c - q.w - 1, q.z - r - 1, x0 + 11, c + q.w + 1, top - 2] : [c - q.w - 1, y1 - 12, q.z - r - 1, c + q.w + 1, y1 - 3, top - 2], () => maskPaint(L ? 0 : 0.1)));
  }
  // (the curtain at its foot, drawn back to the far post and tied; a tassel on it)
  out.push(thing((u, v, z) => { const t = z > 87 ? (z - 87) / 81 : (87 - z) / 66, R = 3.4 + 4.4 * Math.sqrt(t), cv = y1 - 6 + 2 * (1 - t), a = Math.atan2(v - cv, u - x1 + 1); return mx((hy(u - x1 + 1, v - cv) - R - 0.7 * Math.cos(a * 6) * mn(1, t * 3)) * 0.8, floor + 3 - z, z - top + 2); }, (_u, _v, z) => (z < floor + 7 ? GOLD : ROYAL), [x1 - 11, y1 - 15, floor + 3, x1 + 9, y1 + 5, top - 2], (_u, _v, z) => { S.v = S.m === GOLD ? 0.8 : 0.3 + (z > 80 && z < 94 ? -0.4 : 0); }));
  out.push(thing((u, v, z) => mn(mx(hy(u - x1 + 1, v - y1 + 4) - 5, ab(z - 87) - 2), rod(u, v, z, [x1 + 3.5, y1 - 7, 86], [x1 + 4, y1 - 7, 80], 0.9, 1.6), rod(u, v, z, [x1 + 4, y1 - 7, 79], [x1 + 4, y1 - 7, 71], 2, 2.7)), GOLD, [x1 - 7, y1 - 11, 67, x1 + 8, y1 + 2, 90], (_u, _v, z) => { S.v = 0.9 + (z < 78 && cell(z + _u * 3, 1.6) < 0.3 ? -0.6 : 0); }));
  out.push(thing((u, v, z) => rod(u, v, z, [x0, y0 - 5.5, top - 0.5], [x1, y0 - 5.5, top - 0.5], 1.3, 1.3), GOLD, [x0 - 2, y0 - 7, top - 2, x1 + 2, y0 - 4, top + 1], () => { S.v = 0.9; }));
  // THE CANOPY: its frame carved and gilt, its cloth pleated up to a crown
  out.push(thing((u, v, z) => { const d = box(u, v, z, [x0 - 4, y0 - 4, top, x1 + 4, y1 + 3, top + 7]); return mn(d + (ab(z - top - 3.4) < 2 ? 0.7 : 0), box(u, v, z, [x0 - 5, y0 - 5, top + 5.6, x1 + 5, y1 + 4, top + 7.6])); }, (_u, _v, z) => (z > top + 5.5 || z < top + 1.4 ? GOLD : OAK), [x0 - 5, y0 - 5, top, x1 + 5, y1 + 4, top + 7.7], (u, v, z) => { S.v = S.m === GOLD ? 0.9 : 0.6; if (z > top + 1.8 && z < top + 5) { const a = v < y0 - 3 ? u : v; if (hy(cell(a, 9), z - top - 3.4) < 1.5) (S.m = GOLD), (S.v = 1.2); } }));
  out.push(thing((u, v, z) => { const a = ab(u) / (x1 + 2.5), b = ab(v - 17.5) / 34.5, q = mx(a, b), th = a > b ? (v - 17.5) / (a * 4.6 + 0.01) : u / (b * 4.6 + 0.01), h = top + 7 + 12 * (1 - q) ** 0.8 - (a > 1 || b > 1 ? 9 : 0) + 0.9 * q * Math.cos(th * 1.9); return mx((z - h) * 0.72, top + 4 - z, (q - 1) * 30); }, (u, v) => { const a = ab(u) / (x1 + 2.5), b = ab(v - 17.5) / 34.5; return ab(a - b) < 0.022 && mx(a, b) > 0.12 ? GOLD : ROYAL; }, [x0 - 2, y0 - 2, top + 4, x1 + 2, y1 + 2.5, top + 21], (u, v) => { if (S.m === GOLD) { S.v = 0.7; return; } const a = ab(u) / (x1 + 2.5), b = ab(v - 17.5) / 34.5; S.v = 0.3 + (mx(a, b) > 0.9 ? -0.5 : 0); }, 0.75));
  out.push(thing((u, v, z) => { const r = hy(u, v - 17.5), a = Math.atan2(v - 17.5, u); return mn(mx(ab(r - 6) - 0.9, top + 17 - z, z - top - 23 - 3.4 * mx(0, Math.cos(a * 6))), mx(ab(r - 6) - 1.4, ab(z - top - 18.4) - 1.2), hy(u, v - 17.5, z - top - 20) - 4.4); }, (u, v) => (hy(u, v - 17.5) < 4.6 ? ROYAL : GOLD), [-8, 9.5, top + 15, 8, 25.5, top + 28], () => { S.v = 1.2; }));
  // (its valance, cut in bows, a gold fringe to each)
  for (const near of [true, false]) {
    const L = near ? x1 - x0 + 8 : y1 - y0 + 7, a0 = near ? x0 - 4 : y0 - 4, p = near ? y0 - 4.6 : x1 + 4.6, n = near ? 5.9 : 3.4, of = (u: number, v: number): [number, number] => (near ? [u - a0, p - v] : [v - a0, u - p]);
    const low = (a: number): number => top - 7 - 8 * ab(Math.sin((a / L) * Math.PI * Math.round(n))) ** 0.7;
    out.push(thing((u, v, z) => { const [a, w] = of(u, v); return mx(ab(w - 0.4 - 0.7 * Math.sin(a * 0.78)) - 0.8, -a, a - L, low(a) - z, z - top - 0.6) * 0.7; }, (u, v, z) => { const [a] = of(u, v), h = z - low(a); return h < 3.2 || (h > 4.4 && h < 5.4) ? GOLD : ROYAL; }, near ? [a0, p - 3, top - 16, a0 + L, p + 2, top + 0.6] : [p - 2, a0, top - 16, p + 3, a0 + L, top + 0.6], (u, v, z) => { const [a] = of(u, v), h = z - low(a); S.v = S.m === GOLD ? (h < 3.2 ? 0.8 - (cell(a, 1.7) < 0.35 ? 1.3 : 0) : 1) : 0.5; }));
  }
  return [...out, ...posts()];
}

// --- the curtains before it ---
const LEFT: Mask[] = [{ a: 0.24, z: 130, w: 9.6, kind: 1 }, { a: 0.55, z: 80, w: 10.4, kind: 0 }, { a: 0.7, z: 141, w: 8, kind: 2 }], RIGHT: Mask[] = [{ a: 0.3, z: 90, w: 10.4, kind: 2 }, { a: 0.64, z: 135, w: 9.4, kind: 1 }, { a: 0.74, z: 62, w: 8, kind: 0 }];
/** One half of them (king_entrance.ts `curtain`: its fixed edge at its post, its leading edge at `edge`, `drag` how hard it is hauled where unseen fingers have it). */
function half(side: -1 | 1, edge: number, drag: number, masks: Mask[]): Step[] {
  const post = side < 0 ? B.x0 : B.x1, long = (B.x1 - B.x0) / 2 + 4, span = edge - post, room = mx(7, ab(span)), n = 7, deep = mn(6.6, 3 + (Math.sqrt(mx(0, long * long - room * room)) / (n * 4)) * 1.9), z0 = B.floor + 3.5, z1 = B.top - 2, HAND = 92, tight = mx(0, mn(1, (room - 9) / 16));
  const lead = (z: number): number => { const dz = z - HAND; return side * drag * mn(1, room / 36) * (dz > 0 ? 15 * Math.exp(-((dz / 30) ** 2)) : 15 * Math.exp(-((dz / 24) ** 2)) - 9 * sm(0, -60, dz)); };
  const uOf = (u: number, z: number): number => { const l = lead(z); let k = (u - post) / (span || 1); for (let i = 0; i < 5; i++) k = (u - post - l * mx(0, k) ** 1.6) / (span || 1); return k; };
  const outOf = (k: number, z: number): number => { const v = (z - z0) / (z1 - z0), near = drag * Math.exp(-(((1 - k) * room / 13) ** 2) - ((z - HAND) / 15) ** 2), w = deep * (0.5 + 0.5 * tight * Math.sin((k * n + 0.05 * Math.sin(v * 5 + k * 9)) * 6.2832) + (1 - tight) * 0.7 * Math.sqrt(mx(0, 1 - (2 * k - 1) ** 2))) * (1 - 0.55 * v ** 6); return w * (1 - 0.7 * near) + 5.5 * near; };
  const x = (k: number, z: number): number => post + span * k + lead(z) * k ** 1.6, lo = mn(post, edge) - 18, hi = mx(post, edge) + 18, steep = mn(0.62, 0.16 + room / 90);
  const out = [thing((u, v, z) => { const zz = mx(z0, mn(z1, z)), k = uOf(u, zz), c = mx(0, mn(1, k)); return mx(ab(v - B.y0 + 5 + outOf(c, zz)) - 1 - 0.6 * (1 - tight), -k * room, (k - 1) * room, z0 + 0.8 * Math.sin(u * 0.6) - z, z - z1) * steep; }, (u, v, z) => { const k = uOf(u, z); return z < z0 + 5.5 || ((1 - k) * room < mn(2.6, room * 0.045) && v < B.y0) ? GOLD : ROYAL; }, [lo, B.y0 - 14, z0 - 1, hi, B.y0 - 3, z1], (u, _v, z) => {
    const k = uOf(u, z); if (S.m === GOLD) { S.v = 0.75 + (z < z0 + 3 && cell(k * long, 1.7) < 0.35 ? -1.2 : 0); return; }
    // (deep in the folds it is darker)
    const w = Math.sin((k * n + 0.05 * Math.sin(((z - z0) / (z1 - z0)) * 5 + k * 9)) * 6.2832); weave(k * long, z, 0.35 + 0.95 * w * tight - (z > z1 - 14 ? 0.5 : 0)); })];
  for (let i = 0; i <= n; i++) { const k = i / n, a = x(k, z1); out.push(thing((u, v, z) => mx(ab(hy(v - B.y0 + 5.5, z - B.top + 0.5) - 2.3) - 0.8, ab(u - a) - 0.9), GOLD, [a - 1, B.y0 - 9, B.top - 4, a + 1, B.y0 - 2, B.top + 3], () => { S.v = 1; })); }
  for (const q of masks) {
    // (turned away as the cloth closes up)
    const side1 = mx(0.34, mn(1, room / 40)), c = x(q.a, q.z), y = B.y0 - 6.2 - mx(deep * 0.75, outOf(q.a, q.z)), r = q.w * 1.4, top = x(q.a, mn(z1, q.z + r + 15));
    out.push(thing((u, v, z) => mn(mask(u - c, z - q.z, y - v + 1.5, q, side1), rod(u, v, z, [c, y, q.z + r * 0.94], [top, B.y0 - 5.5 - deep * 0.6, mn(z1, q.z + r + 15)], 0.8, 0.8)), (u, v, z) => (z > q.z + r ? GOLD : maskM(u - c, z - q.z, y - v + 1.5, q, side1)), [mn(c, top) - q.w - 1, y - q.w * 0.75 - 1, q.z - r - 1, mx(c, top) + q.w + 1, B.y0 - 3, mn(z1, q.z + r + 16)], () => maskPaint(0)));
  }
  return out;
}
/** The two halves, `k` of the way drawn (0 closed), `drag` how hard they are hauled, at `t` seconds (the masks turn a little on their cords). */
export const curtains = (k: number, drag: number, t: number): Step[] => { const sway = (L: Mask[]): Mask[] => L.map((q) => ({ ...q, a: q.a + 0.012 * Math.sin(t * 2.3 + q.z) })); return [...half(-1, -50 * k, drag, sway(LEFT)), ...half(1, 51.5 * k, drag, k > 0.9 ? sway(RIGHT).slice(0, 1) : sway(RIGHT))]; };

/** The quilt where it has come down over the steps. */
export const heap = (): Step[] => [thing((u, v, z) => { const Y = (v + 32) / 15.5, X = (u - 37 - 6 * Y) / 16.5, g = 21 * mx(0, mn(1, (v + 44) / 28)) + 4.4 + 2.2 * Math.sin(u * 0.24 + v * 0.1 + 1) + 0.8 * Math.sin(u * 0.5 - v * 0.23); return mx(ab(z - g) - 1.1, (ab(X) - 1) * 15, (ab(Y) - 1) * 14) * 0.6; }, (u, v) => { const Y = (v + 32) / 15.5, X = (u - 37 - 6 * Y) / 16.5; return X < -0.74 ? LINEN : ab(Y) > 0.88 || X > 0.92 ? GOLD : ROYAL; }, [13, -48, 0, 62, -15, 32], (u, v) => { if (S.m !== ROYAL) { S.v = 0.8; return; } const p = cell(u + v, 13), q = cell(u - v, 13); S.v = 0.35 + (mn(p, q) < 0.55 ? -1 : 0); if (mx(p, q) < 1.7) (S.m = GOLD), (S.v = 1); })];

// --- the clockwork nightingale on its little table ---
type P3 = [number, number, number];
type Bit = { m: number; v: number; a: P3; b?: P3; ra?: number; rb?: number; ax?: P3[]; q?: (x: number, y: number, z: number) => [number, number] | null };
const add3 = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k], norm3 = (a: P3): P3 => mul3(a, 1 / hy(...a)), cross3 = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** (king_entrance.ts birdPainted, its measures and its moves) `lift`: its head 0 hung, 1 lifted; `open` its beak; `spring` how far its spring has jumped out of its breast; `key` how far its key has turned. */
export function bird(lift: number, open: number, spring: number, key: number): Step[] {
  const L: Bit[] = [], rodB = (a: P3, b: P3, ra: number, rb: number, m: number, v = 0.7): void => { L.push({ a, b, ra, rb, m, v }); }, ball = (c: P3, ax: P3[], m: number, v = 0.7, q?: Bit['q']): void => { L.push({ a: c, ax, m, v, q }); };
  for (let i = 0; i < 3; i++) { const t = ((i * 120 + 20) * Math.PI) / 180; rodB([0, 0, 7], [Math.cos(t) * 11, Math.sin(t) * 11, 1.4], 1.6, 1.3, GOLD); }
  rodB([0, 0, 6], [0, 0, 27], 2, 1.6, GOLD); ball([0, 0, 16], [[3.4, 0, 0], [0, 3.4, 0], [0, 0, 2.6]], GOLD);
  ball([0, 0, 28], [[15, 0, 0], [0, 15, 0], [0, 0, 1.9]], GOLD, 0.5); ball([0, 0, 32], [[13.4, 0, 0], [0, 13.4, 0], [0, 0, 4.6]], ROYAL, 0.6);
  for (const [x, y] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) rodB([x, y, 32], [x * 1.1, y * 1.1, 25], 1.1, 1.9, GOLD, 0.9);
  const O = 36, at = (x: number, y: number, z: number): P3 => [x, y, O + z];
  for (const k of [-1, 1]) { rodB(at(0, k * 3, 6), at(2, k * 3.2, 0.6), 0.9, 0.8, GOLD); for (const d of [-0.5, 0, 0.5]) rodB(at(2, k * 3.2, 0.6), at(6, k * 3.2 + d * 5, 0.4), 0.7, 0.5, GOLD); }
  const bu = norm3([-0.3, 0, 1]), bf = cross3([0, 1, 0], bu);
  ball(at(0, 0, 13), [mul3(bf, 10), [0, 8.4, 0], mul3(bu, 9.6)], GOLD, 0.8, (x, y, z) => { if (spring > 0 && x > 0.5 && hy(y, z + 0.05) < 0.36) return [IRON, -2.4]; const row = Math.floor((z + 1) * 5), c = (y + 1 + (row % 2) * 0.13) * 3.8; if (x > 0.2 && h2(row, Math.floor(c), 171) < 0.17) return [h2(row, Math.floor(c), 172) < 0.5 ? ROYAL : GREEN, 1.4]; return [GOLD, frac((z + 1) * 5) < 0.2 ? -0.5 : 0.9]; });
  for (const k of [-1, 1]) ball(at(-4.5, k * 8.1, 13.5), [mul3(norm3([-0.88, 0, -0.42]), 11.5), [0, k * 2.2, 0], mul3(norm3([-0.42, 0, 0.88]), 5.4)], PLATE, 0.9, (x, _y, z) => [PLATE, frac((x + 1) * 3.2 + ab(z) * 0.8) < 0.24 ? -0.9 : 0.9]);
  for (let i = -2; i <= 2; i++) rodB(at(-8, i * 0.9, 9), at(-26, i * 4.4, 7 - ab(i)), 1.2, 1.9, i % 2 ? GOLD : PLATE, 0.8);
  const g = ((-46 + 74 * lift) * Math.PI) / 180, hf: P3 = [Math.cos(g), 0, Math.sin(g)], hu: P3 = [-Math.sin(g), 0, Math.cos(g)], hd = at(7.5 - 2 * lift, 0, 21 + 7.5 * lift);
  rodB(at(3, 0, 17), hd, 6, 4.8, GOLD, 0.8);
  ball(hd, [mul3(hf, 6.2), [0, 5.6, 0], mul3(hu, 5.8)], PLATE, 1.1, (x, y, z) => { const e = hy(x - 0.42, z - 0.2); return ab(y) > 0.4 && e < 0.34 ? (e < 0.13 ? [PALE, 3] : [e < 0.25 ? IRON : ROYAL, e < 0.25 ? -2.4 : 1.2]) : [PLATE, 1.1]; });
  for (const [k, w] of [[1, 1], [-1, 0.86]]) { const bd = norm3(add3(hf, mul3(hu, k * 0.42 * open))), root = add3(hd, mul3(hf, 5)); rodB(add3(root, mul3(hu, k * 0.7)), add3(root, mul3(bd, 9 * w)), 1.6, 0.4, GOLD, 1.2); }
  rodB(at(-7, 0, 17), at(-13, 0, 22), 1.1, 1.1, PLATE, 1);
  for (const k of [-1, 1]) ball(at(-14 - k * 2 * Math.sin(key), k * 4.4 * Math.cos(key), 23.5 + k * 3.6 * Math.sin(key)), [[1.3, 0, 0], [0, 4 * Math.cos(key), 4 * Math.sin(key)], [0, -3 * Math.sin(key), 3 * Math.cos(key)]], PLATE, 1.2, (_x, y, z) => (hy(y, z) < 0.42 ? [IRON, -1.6] : [PLATE, 1.3]));
  if (spring > 0) { let was: P3 | null = null; for (let i = 0; i <= 72; i++) { const k = i / 72, w = k * 37.7, p = at(8.5 + 17 * k * spring, Math.cos(w) * (2.2 + 1.8 * k) - 5 * k, 12.5 + Math.sin(w) * (2.2 + 1.8 * k) + spring * (9 * k - 17 * k * k)); if (was) rodB(was, p, 0.62, 0.62, PLATE, 2); was = p; } }
  // (it is seen from the side: turned on its foot, king_entrance.ts 'turn-82')
  const of = (u: number, v: number): [number, number] => [0.139 * u - 0.99 * v, 0.99 * u + 0.139 * v];
  let best: Bit = L[0], bx = 0, by = 0, bz = 0;
  const near = (u: number, v: number, z: number): number => {
    const [x, y] = of(u, v); let d = 99;
    for (const b of L) {
      let e: number, qx = 0, qy = 0, qz = 0;
      if (b.ax) { const p: P3 = [x - b.a[0], y - b.a[1], z - b.a[2]], c = b.ax.map((q) => (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (q[0] ** 2 + q[1] ** 2 + q[2] ** 2)), r = hy(c[0], c[1], c[2]); [qx, qy, qz] = c; e = (r - 1) * mn(...b.ax.map((q) => hy(...q))) * (r > 1 ? 1 : 1); }
      else e = rod(x, y, z, b.a, b.b!, b.ra!, b.rb!);
      if (e < d) { d = e; best = b; bx = qx; by = qy; bz = qz; }
    }
    return d;
  };
  return [thing(near, (u, v, z) => { near(u, v, z); const q = best.q?.(bx, by, bz); return q ? q[0] : best.m; }, [-34, -34, 0, 34, 34, 76], (u, v, z) => { near(u, v, z); const q = best.q?.(bx, by, bz); S.v = q ? q[1] : best.v; if (S.m === HONEY) S.v = 1; }, 0.8)];
}
