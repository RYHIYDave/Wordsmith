// HEADDRESSES ON THEIR OWN, in lit clay: which one is a crown of bone at a glance, and nothing else?   npx tsx tools/first/queen_heads.ts <dir> [front,side,rear]
import { mkdirSync } from 'node:fs';
import { png } from './queen_png';
import { Clay, D, add, at3, bent, block, both, curve, cutOut, egg, even, fatter, grow, lay, lerp3, limb, mixn, mul, norm, paint, ramp, read, rnd, sm, sub, turn } from '../../src/art/first/queen_solid';
import type { Form, V3 } from '../../src/art/first/queen_solid';
const [dir, sides = 'front', only = ''] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const SPIN: Record<string, number> = { front: -90, side: -135, rear: 90, away: 180 };
const BONE = ramp('#241a34', '#4a3a54', '#7d6a72', '#b4a08e', '#dccdae', '#f4ebd2', '#fffdf2'), SKIN = ramp('#2a2040', '#54467a', '#8f82ae', '#c4b8d2', '#e8e0ec', '#ffffff'), DARK = ramp('#0a0814', '#141022', '#221c36', '#342c50', '#544a78', '#8a80b0');
const U: V3 = [0, 0, 1];
type Make = (c: Clay, bone: number, dark: number) => void;
const S = (f: number, l: number, u: number): V3 => [f, l, u];
const mirror = (g: (s: 1 | -1) => Form[]): Form[] => [...g(1), ...g(-1)];
/** Blades of bone round the head: angle, how tall, how wide at the root, how far out, bent how. */
const blade = (a: number, tall: number, wide: number, out: number, curl: number, lean: number, z0 = 5): Form => {
  const o: V3 = [Math.cos(a), Math.sin(a), 0], side: V3 = [-Math.sin(a), Math.cos(a), 0], up = norm([-lean, 0, 1]), P = (v: number): V3 => at3(add(S(o[0] * 4.6, o[1] * 4.8, z0), mul(o, out * Math.sin(v * Math.PI * curl))), up, tall * v);
  const pts = Array.from({ length: 9 }, (_, i) => P(i / 8)), fs = pts.slice(1).map((p, i) => limb(pts[i], p, wide * (1 - Math.pow(i / 8, 1.8)) + 0.15, wide * (1 - Math.pow((i + 1) / 8, 1.8)) + 0.12, o, 0.42));
  void side;
  return grow(0.8, ...fs);
};
/** One plate of bone out of the brow: a root on the head, a way, a bow, how long, how broad, how thick; `cut`: broken off slantwise at its end. */
const plate = (r: V3, w: V3, bow: V3, L: number, wide: number, thick: number, o: V3, tip = 0.15): Form => {
  const at = (v: number): V3 => at3(at3(r, w, L * v), bow, L * 0.22 * Math.sin(v * Math.PI * 0.72)), n = 10, half = (v: number): number => wide * (v < 0.3 ? mixn(0.86, 1, v / 0.3) : Math.pow(1 - Math.pow((v - 0.3) / 0.7, 1.9), 0.8)) + tip;
  const fs = Array.from({ length: n }, (_, i) => limb(at(i / n), at((i + 1) / n), half(i / n), half((i + 1) / n), norm(o), thick));
  return grow(0.5, ...fs);
};
const AX: readonly [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** A half helm of bone that leaves the face free: a peak between the eyes, cheek pieces to the jaw. */
const helmet = (o: { cheek?: number; peak?: number } = {}): Form => {
  const shell = cutOut(0.5, egg([-1, 0, 2.6], [5.7, 5.3, 5.8]), egg([-0.9, 0, 2], [4.9, 4.5, 5.2]), block([5, 0, -3.6], [5, 3.7, 5.6], AX, 1.2), block([0, 0, -9], [9, 9, 6], AX, 1));
  const cheeks = o.cheek === 0 ? [] : mirror((s) => [bent([S(0.6, s * 4.7, 3), S(2, s * 4.7, -0.6), S(3, s * 4.1, -4), S(3.8, s * 3, -6.6)], [1.7, 1.5, 1.1, 0.25], 8, norm([0.2, s, 0]), 0.45)]);
  return grow(1.2, shell, ...cheeks, bent([S(4.4, 0, 6), S(4.9, 0, 3.8), S(4.9, 0, 1.6 - (o.peak ?? 0))], [1.7, 1.1, 0.2], 6, [1, 0, 0], 0.5));
};
const HEADS: Record<string, Make> = {
  // a crown-helm: five broad plates, the hindmost highest, flared
  five: (c, bone) => {
    const fs = mirror((s) => [plate(S(1.6, s * 4.4, 5), norm([-0.1, s * 0.62, 1]), [0.2, s, 0], 15, 3.0, 0.4, [0.5, s, 0]), plate(S(-3, s * 4, 5.6), norm([-0.55, s * 0.42, 1]), [-0.6, s * 0.8, 0], 21, 3.2, 0.4, [-0.6, s, 0])]);
    lay(c, 'crown', bone, grow(1.6, helmet(), plate(S(3.8, 0, 6), norm([-0.06, 0, 1]), [1, 0, 0], 11, 2.6, 0.4, [1, 0, 0]), ...fs), [-20, -18, -9], [10, 18, 32], 0.42);
  },
  // the same, seven, narrower
  seven: (c, bone) => {
    const fs = mirror((s) => [plate(S(2.6, s * 3.4, 5.4), norm([0, s * 0.45, 1]), [0.5, s * 0.8, 0], 12, 2.1, 0.45, [0.8, s, 0]), plate(S(-0.4, s * 4.6, 5.2), norm([-0.25, s * 0.62, 1]), [0, s, 0], 17, 2.5, 0.42, [0, s, 0]), plate(S(-4, s * 3, 5.8), norm([-0.65, s * 0.3, 1]), [-0.8, s * 0.5, 0], 23, 2.7, 0.42, [-0.8, s, 0])]);
    lay(c, 'crown', bone, grow(1.4, helmet(), plate(S(4, 0, 6), norm([-0.02, 0, 1]), [1, 0, 0], 9, 2.0, 0.45, [1, 0, 0]), ...fs), [-22, -18, -9], [10, 18, 34], 0.42);
  },
  // the brow bone risen into one high plate, broad as her head, its top broken: two lesser ones behind it
  high: (c, bone) => {
    const wall = both(0.6, cutOut(0.6, egg([-2, 0, 9], [7.4, 8.4, 20]), egg([-3.2, 0, 9], [6.8, 7.6, 20])), block([-1, 0, 13], [8, 9, 10], AX, 1)), notch = mirror((s) => [block([-1, s * 3.6, 25], [9, 1.2, 5 + s], [[1, 0, 0], norm([0, 1, s * 0.25]), norm([0, -s * 0.25, 1])], 0.4)]);
    lay(c, 'crown', bone, grow(1.2, helmet(), cutOut(0.8, wall, ...notch, block([-10, 0, 14], [6, 12, 14], AX, 1), block([-1, -8, 26], [8, 2, 6], AX, 1), block([-1, 8, 27], [8, 2, 9], AX, 1))), [-16, -14, -9], [10, 14, 30], 0.42);
  },
  // the rib again, but wound: out of the left temple, behind and over, its point before the right brow
  wound: (c, bone) => { lay(c, 'crown', bone, grow(1.8, helmet(), bent([S(1, 4.2, 4), S(-3, 10.5, 9), S(-7, 13.5, 17), S(-8, 11.5, 26), S(-5, 5, 33), S(0, -3, 35.5), S(4.5, -10, 33)], [2.8, 3.4, 3.4, 3, 2.3, 1.4, 0.15], 26, norm([0.4, 0.3, 0.5]), 0.7)), [-14, -14, -9], [10, 19, 41], 0.45); },
  // branches of bone in all ways, risen from a low band, as frost grows
  frost: (c, bone) => {
    const fs: Form[] = [];
    const put = (r: V3, w: V3, bow: V3, L: number, q: number, forks: readonly (readonly [number, V3, number])[]): void => { const at = (v: number): V3 => at3(at3(r, w, L * v), bow, L * 0.2 * Math.sin(v * Math.PI * 0.8)); fs.push(bent([0, 0.25, 0.5, 0.75, 1].map(at), [q, q * 0.88, q * 0.7, q * 0.5, 0.1], 10)); for (const [v, d, l] of forks) { const a = at(v), dn = norm(d); fs.push(bent([a, at3(at3(a, dn, l * 0.45), w, l * 0.1), at3(at3(a, dn, l * 0.75), w, l * 0.62)], [q * 0.72, q * 0.55, 0.1], 6)); } };
    put(S(4.2, 0, 5.4), norm([0, 0, 1]), [0.7, 0, 0], 13, 1.25, []);
    for (const s of [1, -1] as const) {
      put(S(3, s * 3, 5.2), norm([-0.15, s * 0.42, 1]), [0.6, s * 0.6, 0], 21, 1.4, [[0.45, [0.5, s * 1, 0.3], 8], [0.68, [-0.4, -s * 0.5, 0.6], 6]]);
      put(S(-0.4, s * 4.4, 4.8), norm([-0.5, s * 0.72, 1]), [0, s, 0.1], 26, 1.6, [[0.34, [0.5, s * 1, 0.5], 9], [0.6, [-1, s * 0.2, 0.3], 9]]);
      put(S(-3.8, s * 2.6, 5.6), norm([-1.0, s * 0.3, 1]), [-0.5, s * 0.4, 0.5], 25, 1.5, [[0.4, [-0.4, s * 1, 0.2], 9], [0.66, [-0.7, -s * 0.5, 0.2], 7]]);
    }
    const band = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return S(Math.cos(a) * 4.8 - 0.6, Math.sin(a) * 4.9, 4.8 - Math.max(0, Math.cos(a)) * 0.8); });
    lay(c, 'crown', bone, grow(0.9, bent(band, [1.35, 1.35]), ...fs, bent([S(4.4, 0, 4.6), S(4.7, 0, 2)], [1.2, 0.2], 4)), [-32, -26, 0], [12, 26, 34], 0.42);
  },
  // the same, blown back, fewer
  thorn: (c, bone) => {
    const fs: Form[] = [];
    const put = (r: V3, w: V3, bow: V3, L: number, q: number, forks: readonly (readonly [number, V3, number])[]): void => { const at = (v: number): V3 => at3(at3(r, w, L * v), bow, L * 0.24 * Math.sin(v * Math.PI * 0.8)); fs.push(bent([0, 0.25, 0.5, 0.75, 1].map(at), [q, q * 0.88, q * 0.7, q * 0.5, 0.1], 10)); for (const [v, d, l] of forks) { const a = at(v), dn = norm(d); fs.push(bent([a, at3(at3(a, dn, l * 0.45), w, l * 0.1), at3(at3(a, dn, l * 0.75), w, l * 0.62)], [q * 0.72, q * 0.55, 0.1], 6)); } };
    for (const s of [1, -1] as const) {
      put(S(3.4, s * 2.2, 5.4), norm([-0.55, s * 0.28, 1]), [0.7, s * 0.4, 0.4], 24, 1.6, [[0.5, [-0.6, s * 1, 0.1], 8]]);
      put(S(0.2, s * 4.4, 4.6), norm([-0.95, s * 0.62, 0.8]), [0.2, s * 0.8, 0.5], 28, 1.8, [[0.36, [0.1, s * 1, 0.7], 10], [0.62, [-0.6, s * 0.1, 1], 9]]);
      put(S(-3, s * 4, 2.6), norm([-1.2, s * 0.66, 0.35]), [0, s * 0.7, 0.6], 22, 1.5, [[0.5, [-0.2, s * 0.4, 1], 8]]);
    }
    const band = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return S(Math.cos(a) * 4.8 - 0.6, Math.sin(a) * 4.9, 4.8 - Math.max(0, Math.cos(a)) * 0.8); });
    lay(c, 'crown', bone, grow(1.1, bent(band, [1.4, 1.4]), ...fs, bent([S(4.4, 0, 4.8), S(4.8, 0, 1.6)], [1.4, 0.2], 4)), [-36, -26, 0], [12, 26, 34], 0.42);
  },
};
void blade; void curve; void even; void fatter; void both; void read; void rnd; void sm; void sub; void turn; void lerp3;
for (const [name, make] of Object.entries(HEADS)) {
  if (only && !only.split(',').includes(name)) continue;
  let c = new Clay(); const bone = c.stuff({ ramp: BONE, gain: 1.25, lift: 0.04, rim: 1, whole: 3 }), skin = c.stuff({ ramp: SKIN, gain: 1.25, lift: 0.06, whole: 3 }), dark = c.stuff({ ramp: DARK, gain: 1.1, whole: 4 });
  lay(c, 'face', skin, grow(1.2, egg([-0.8, 0, 2.4], [4.9, 4.5, 5.2]), egg([1.4, 0, -1.6], [3.4, 3.3, 4.6]), limb([-1.2, 0, -4], [-2.4, 0, -14], 2.2, 2.7)), [-8, -7, -15], [7, 7, 9], 0.45);
  lay(c, 'dress', dark, grow(3, egg([-2, 0, -20], [6, 10, 7]), limb([-2, 9.5, -18], [-4, 14, -30], 3, 2.4), limb([-2, -9.5, -18], [2, -14, -30], 3, 2.4)), [-12, -20, -30], [8, 20, -10], 0.6);
  make(c, bone, dark);
  // (chin up)
  { const up = 16 * D, q = new Clay(); q.stuffs.push(...c.stuffs); const f = (x: number, y: number, z: number): V3 => (z > -9 || c === null ? [x * Math.cos(up) - z * Math.sin(up), y, x * Math.sin(up) + z * Math.cos(up)] : [x, y, z]); for (let t = 0; t < c.count; t++) { const nm = c.names[c.of[t]], g = (a: readonly number[], i: number): V3 => (nm === 'dress' ? [a[i], a[i + 1], a[i + 2]] : f(a[i], a[i + 1], a[i + 2])); q.tri(nm, c.m[t], g(c.P, t * 9), g(c.P, t * 9 + 3), g(c.P, t * 9 + 6), {}, [g(c.N, t * 9), g(c.N, t * 9 + 3), g(c.N, t * 9 + 6)]); } c = q; }
  for (const s of sides.split(',')) { const t0 = Date.now(), p = paint(c, { spin: SPIN[s], w: 110, h: 100, ax: 55, ay: 62 }, [], {}, null); png(`${dir}/${name}_${s}.png`, 110, 100, p.px.d); console.log(name, s, c.count, Date.now() - t0); }
}
void U; void D;
