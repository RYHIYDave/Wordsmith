// BONES CARVED AS FLAT PIECES (art/anew_solid.ts), for the Ossuary Amalgamation grown up to its entrance (art/amalgam_giant.ts): a long bone, a
// plate, a rib, a hand, a skull. The skull is art/fleshmancer_anew.ts's own (its `skullSolid`), taken over without its crack and its fire.
import { along, ring } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** A long bone, six-sided: thin in the shaft, a head of two knuckles at each end; `bow` bends it toward `ref`. */
export function longBone(b: Solid7, name: string, m: number, a: V3, c: V3, r: number, ref: V3 = [0.2, 0.5, 0.8], bow = 0, knob = 1.6, dk = 0): void {
  const t = norm(sub(c, a)), x = sq(ref, t), y = cross(t, x), L = len(sub(c, a));
  const at = (h: number, k: number, kx = k): V3[] => ring(at3(a, t, h, x, bow * Math.sin((Math.PI * clamp(h / L)))), mul(x, r * kx), mul(y, r * k), 6, undefined, 30);
  const e = Math.min(r * 1.5, L * 0.18);
  b.loft(name, m, [at(-r * 0.5, knob * 0.62, 0.55), at(r * 0.2, knob, 1.15), at(e, knob * 0.85, 1.05), at(e + r * 0.9, 1), at(L * 0.5, 0.86), at(L - e - r * 0.9, 1), at(L - e, knob * 0.85, 1.05), at(L - r * 0.2, knob, 1.15), at(L + r * 0.5, knob * 0.62, 0.55)], { cap: [true, true], dk: () => dk });
}
/** A curved bone through points, flat as a rib is: `w` broad, `th` thick, thinning to its end by `end`. */
export function rib(b: Solid7, name: string, m: number, ps: readonly V3[], out: V3, w: number, th: number, end = 0.5): void {
  const n = ps.length - 1;
  b.loft(name, m, along(ps.map((p, i) => { const k = mixn(1, end, i / n); return { p, x: th * k, y: w * k }; }), out, 6, 30), { cap: [true, true] });
}
/** A shoulder blade: a broad plate, thin at its edge, a ridge across it. `c` its middle, `x` its length, `y` its breadth, `n` out of it. */
export function blade(b: Solid7, name: string, m: number, c: V3, x: V3, y: V3, n: V3, th: number): void {
  const O = [[1.0, 0.1], [0.62, 0.62], [-0.1, 0.8], [-0.85, 0.42], [-1.0, -0.2], [-0.45, -0.6], [0.35, -0.42]] as const;
  const edge = O.map(([u, v]) => at3(c, x, u, y, v)), up = O.map(([u, v]) => at3(c, x, u * 0.72, y, v * 0.7, n, th));
  b.loft(name, m, [edge, up], { cap: [false, true] });
  b.loft(`${name}r`, m, [ring(at3(c, x, -0.75, y, -0.12, n, th), mul(n, th * 0.5), mul(y, 0.07), 4), ring(at3(c, x, 0.1, y, 0.16, n, th * 1.7), mul(n, th * 0.8), mul(y, 0.1), 4), ring(at3(c, x, 1.05, y, 0.12, n, th * 1.5), mul(n, th * 1.0), mul(y, 0.2), 4)], { cap: [true, true] });
}
/**
 * A HAND OF BONE at the end of a wrist: from `w` along `d`, the back of it toward `n`. Four bones of the palm side by side, four fingers and a thumb of
 * three bones each. `big`: its size (a palm of about 4.4 of it); `curl` 0 spread, 1 shut; `flat`: laid on the floor (its fingers arch to z `flat`).
 */
export function deadHand(b: Solid7, name: string, m: number, w: V3, d: V3, n0: V3, side: number, curl: number, big: number, spread = 1, floor: number | null = null): V3[] {
  const n = sq(n0, d), a = norm(cross(n, d)), tips: V3[] = [];
  const LONG = [6.2, 7.3, 7.0, 5.6];
  const down = (p: V3, r: number): V3 => (floor === null ? p : [p[0], p[1], Math.max(p[2], floor + r)]);
  b.ball(`${name}w`, m, at3(w, d, 0.5 * big), mul(d, 1.3 * big), mul(a, 1.75 * big), mul(n, 1.1 * big), 4, 6);
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number, r: number): void => {
    const nn = sq(n, dir), ax = norm(cross(nn, dir));
    let p = base, v = dir;
    [0.44, 0.33, 0.27].forEach((f, j) => {
      v = turn(v, ax, j === 0 ? bend * 0.45 : bend);
      const q = down(at3(p, v, L * f), r * 0.8);
      const e = norm(sub(q, p)), rr = r * (1 - 0.13 * j), ref = sq(n, e);
      const at = (h: number, k: number): V3[] => ring(at3(p, e, h * L * f), mul(ref, rr * k), mul(cross(e, ref), rr * k), 5, undefined, 36);
      b.loft(`${nm}${j}`, m, j < 2 ? [at(0, 1.2), at(0.22, 0.95), at(0.72, 0.85), at(0.97, 1.16)] : [at(0, 1.15), at(0.35, 0.85), at(1.05, 0.22)], { cap: [true, true] });
      p = q;
    });
    tips.push(p);
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5;
    const dir = norm(at3(d, a, k * Math.tan(30 * D) * spread * (1 - 0.75 * curl)));
    const p0 = at3(w, d, 0.9 * big, a, k * 1.25 * big), p1 = down(at3(w, d, 4.4 * big, a, k * 2.5 * big * mixn(0.75, 1, spread), n, 0.35 * big), 0.8 * big);
    longBone(b, `${name}m${i}`, m, p0, p1, 0.74 * big, n, 0.25 * big, 1.35);
    finger(`${name}f${i}`, p1, dir, LONG[i] * big, mixn(13, 80, curl), 0.82 * big);
  }
  const td = norm(at3(mul(d, 0.7), a, side * mixn(0.95, 0.3, curl)));
  finger(`${name}t`, at3(w, d, 1.2 * big, a, side * 1.7 * big), td, 7.0 * big, mixn(8, 48, curl), 0.92 * big);
  return tips;
}

/** THE SKULL, carved: its middle, its face's way, left and up; the jaw 0 to 1; `heat` its fire; `k` its size (a cranium of about 6.5 of it). */
export function skullSolid(b: Solid7, name: string, m: { bone: number; black: number; fire: number }, c: V3, f: V3, l: V3, u: V3, jaw: number, heat: number, k = 1): void {
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * k, l, y * k, u, z * k);
  // THE CRANIUM: rings from the brow's level up and over; broad at the temples, long behind
  const R = (z: number, fr: number, bk: number, w: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => {
    const a = ((j + 0.5) / n) * Math.PI * 2, cx = Math.cos(a), sy = Math.sin(a);
    return P(cx > 0 ? cx * fr : cx * bk, sy * w, z);
  });
  b.loft(`${name}cran`, m.bone, [R(-3.2, 4.0, 4.6, 4.4), R(-0.6, 5.4, 6.4, 5.9), R(2.6, 5.9, 7.2, 6.8), R(5.0, 5.0, 6.2, 5.9), R(6.8, 2.8, 3.6, 3.4), R(7.3, 0.5, 0.6, 0.5)], { cap: [true, true] });
  for (const s of [1, -1]) b.quad(`${name}eye`, m.black, P(-0.4, s * 6.5, -1.4), P(1.8, s * 6.3, -1.6), P(1.4, s * 7.05, 1.0), P(-0.8, s * 7.05, 1.0));
  // THE BACK OF IT: the seam from ear to ear over it; the hollow at its foot, where the staff goes in, a ridge of bone over that; the ends of the jaw
  const SEAM = [[-2.0, 6.6, 3.4], [-4.6, 5.4, 4.6], [-6.2, 3.6, 3.4], [-7.1, 1.9, 4.0], [-7.1, -1.6, 3.2], [-6.4, -3.4, 4.2], [-4.6, -5.4, 3.8], [-2.0, -6.6, 3.0]] as const;
  for (let i = 0; i + 1 < SEAM.length; i++) { const [x0, y0, z0] = SEAM[i], [x1, y1, z1] = SEAM[i + 1]; b.quad(`${name}seam`, m.black, P(x0 - 0.45, y0 * 1.05, z0 - 0.32), P(x0 - 0.45, y0 * 1.05, z0 + 0.32), P(x1 - 0.45, y1 * 1.05, z1 + 0.32), P(x1 - 0.45, y1 * 1.05, z1 - 0.32)); }
  b.loft(`${name}nape`, m.bone, [[4.6, -3.0], [2.4, -6.4], [0, -7.3], [-2.4, -6.4], [-4.6, -3.0]].map(([y, x]) => ring(P(x, y, -1.5), mul(f, 0.9 * k), mul(u, 0.75 * k), 4)), { cap: [true, true] });
  { const H: V3[] = [[2.5, -2.4], [1.7, -4.4], [-1.7, -4.4], [-2.5, -2.4]].map(([y, z]) => P(-5.9 - (z < -4 ? -1.2 : 0), y, z)); b.quad(`${name}hollow`, m.black, H[0], H[1], H[2], H[3]); }
  for (const s of [1, -1]) b.loft(`${name}hinge`, m.bone, [ring(P(-1.4, s * 5.6, -2.6), mul(f, 1.3 * k), mul(l, 0.8 * k), 5), ring(P(-1.0, s * 5.0, -5.6), mul(f, 1.5 * k), mul(l, 0.8 * k), 5), ring(P(0.6, s * 4.2, -7.2 - 1.6 * jaw), mul(f, 1.1 * k), mul(l, 0.7 * k), 5)], { cap: [true, true] });
  // THE BROW, a heavy ridge frowning over the sockets
  for (const s of [1, -1]) {
    b.loft(`${name}brow`, m.bone, [[0.3, 6.2, 1.6, 0.9], [3.2, 6.1, 3.3, 1.15], [6.3, 3.0, 2.8, 1.0]].map(([y, x, z, r]) => ring(P(x, s * y, z), mul(f, r * 0.9 * k), mul(u, r * k), 5)), { cap: [true, true] });
    // THE CHEEKBONE, out and back to the temple
    b.loft(`${name}cheek`, m.bone, [[1.9, 6.2, -4.6, 1.2], [4.6, 4.9, -4.3, 1.3], [6.4, 0.4, -2.6, 0.9]].map(([y, x, z, r]) => ring(P(x, s * y, z), mul(f, r * k), mul(u, r * k), 5)), { cap: [true, true] });
    // THE SOCKET: a great dark hole, slanting down and out; the fire deep in it
    const S: V3[] = [[5.8, 0.9, -0.6], [5.7, 1.9, 1.7], [5.0, 4.4, 2.4], [4.0, 5.9, 0.2], [4.7, 5.0, -3.0], [5.8, 2.0, -3.4]].map(([x, y, z]) => P(x + 0.7, s * y, z));
    for (let i = 1; i < 5; i++) b.tri(`${name}eye`, m.black, S[0], S[i], S[i + 1]);
    if (heat > 0.05) {
      const e = P(6.6, s * 3.2, -0.7), g = 0.9 + 0.35 * Math.min(1.5, heat);
      b.quad(`${name}ember`, m.fire, at3(e, l, -g * k, u, -0.5 * k), at3(e, l, 0, u, -g * k), at3(e, l, g * k, u, 0.2 * k), at3(e, l, 0, u, g * k), 0, -1, [heat > 1.3 ? 5 : heat > 0.5 ? 4 : 2, 0, heat > 1.3 ? 5 : heat > 0.5 ? 4 : 2, 0]);
    }
  }
  // THE MUZZLE and the upper teeth
  b.loft(`${name}face`, m.bone, [[-1.0, 5.9, 2.0], [-3.8, 6.9, 2.8], [-5.6, 6.7, 3.2]].map(([z, x, w]) => [P(x - 4, w, z), P(x - 0.7, w * 0.8, z), P(x, 0, z), P(x - 0.7, -w * 0.8, z), P(x - 4, -w, z)]), { cap: [true, true] });
  b.tri(`${name}eye`, m.black, P(7.3, 0, -1.2), P(7.8, 1.2, -4.0), P(7.8, -1.2, -4.0));
  for (let i = 0; i < 5; i++) {
    const y = (i - 2) * 1.25, h = i === 3 ? 1.0 : 1.9;
    b.block(`${name}tooth${i}`, m.bone, P(6.7 - Math.abs(i - 2) * 0.45, y, -6.2 - h * 0.25), mul(f, 0.55 * k), mul(l, 0.46 * k), mul(u, h * 0.5 * k), 0.1);
  }
  // THE JAW on its hinges
  const open = -jaw * 40 * D, hx = 0.2, hz = -3.6;
  const J = (x: number, y: number, z: number): V3 => P(hx + (x - hx) * Math.cos(open) - (z - hz) * Math.sin(open), y, hz + (x - hx) * Math.sin(open) + (z - hz) * Math.cos(open));
  // (the throat, black, and the fire in it)
  if (jaw > 0.12) {
    b.quad(`${name}throat`, m.black, P(3.6, 2.9, -5.2), P(3.6, -2.9, -5.2), J(3.2, -2.9, -7.4), J(3.2, 2.9, -7.4));
    if (heat > 0.6) b.quad(`${name}gorge`, m.fire, P(4.0, 2.0, -5.6), P(4.0, -2.0, -5.6), J(3.6, -1.7, -7.2), J(3.6, 1.7, -7.2), 0, -1, [heat > 1.3 ? 6 : 4, 0, heat > 1.3 ? 5 : 3, 0]);
  }
  const U = (z: number, w: number, x: number, th: number): V3[] => [J(0, w, z + 1.8), J(3.4, w * 0.95, z), J(x - 0.8, w * 0.6, z), J(x, 0, z), J(x - 0.8, -w * 0.6, z), J(3.4, -w * 0.95, z), J(0, -w, z + 1.8), J(0, -w + th, z + 1.8), J(3.2, -(w - th) * 0.9, z), J(x - th, 0, z), J(3.2, (w - th) * 0.9, z), J(0, w - th, z + 1.8)];
  b.loft(`${name}jaw`, m.bone, [U(-7.0, 3.9, 6.3, 0.9), U(-9.4, 3.3, 6.5, 0.9), U(-10.2, 2.4, 5.6, 0.9)], { cap: [true, true] });
  for (const i of [0, 1, 3, 4]) {
    const y = (i - 2) * 1.2;
    b.block(`${name}lt${i}`, m.bone, J(5.9 - Math.abs(i - 2) * 0.5, y, -6.6), mul(f, 0.5 * k), mul(l, 0.42 * k), mul(u, 0.75 * k), 0.06);
  }
}
