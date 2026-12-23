// WHAT IS ROUND THE PHARAOH: the coffins standing in his walls, the floor as his blows leave it, his scarabs in their lanes, what falls off him
// at his end. Flat pieces in the round, as he is (pharaoh2_solid.ts paints them, tools/godot_pharaoh2.ts bakes them).
import { rnd } from './endless_splash';
import { crook, flail, headpiece, scarab } from './pharaoh2_king';
import { Mat, Solid, add, at, clamp, cross, dir, mix, mul, norm, sub, vn } from './pharaoh2_solid';
import type { Frame, Glow, V3 } from './pharaoh2_solid';

const FLAT: Frame = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
export const COFFIN = { h: 2.72, w: 0.56 } as const;
/** Half as wide as it is at `z` (0 its foot, 1 its crown): narrow at the ankles, broad at the shoulders, round over the head. */
const girth = (z: number): number => COFFIN.w * (z < 0.68 ? 0.62 + 0.38 * Math.sin(clamp((z - 0.05) / 0.63) * Math.PI * 0.5) : z < 0.77 ? 1 - 0.42 * ((z - 0.68) / 0.09) ** 1.5 : 0.6 * Math.sqrt(Math.max(0, 1 - ((z - 0.845) / 0.155) ** 2)) * (z < 0.845 ? 1 : 1) + (z < 0.845 ? 0.02 : 0));
/** A COFFIN'S LID, the shape of a man, each a little different (`n`): its face of gold, its headcloth, its collar, its bands. */
/** One whole, as he throws it: its lid on its trough, its middle at `F.o`. */
export function whole(o: Solid, F: Frame, n: number): void {
  const H = COFFIN.h, B: Frame = { ...F, o: at(F, 0, 0, -H / 2) };
  lid(o, B, n);
  o.skin(26, 10, (u, v) => { const z = 0.005 + u * 0.99, a = v * Math.PI, w = girth(z); return at(B, Math.cos(a) * w, -0.3 * Math.sin(a) ** 0.7, z * H); }, Mat.Wood, 14);
}
export function lid(o: Solid, F: Frame, n: number): void {
  const h = (k: number): number => rnd(n, k, 301), H = COFFIN.h;
  const f = (u: number, v: number, d: number): V3 => {
    const z = 0.005 + v * 0.99, a = (u - 0.5) * Math.PI, w = girth(z);
    let y = 0.36 * Math.cos(a) ** 0.8;
    if (z > 0.77) y += 0.05;
    if (z < 0.07) y += 0.16 * (1 - z / 0.07);
    return at(F, Math.sin(a) * w, y - d, z * H);
  };
  // (row by row of it, each its own stuff: so the bands are pieces with edges)
  const rows = 34, main = [Mat.Linen, Mat.Lapis, Mat.Red, Mat.Linen, Mat.Gold][n % 5], alt = [Mat.Lapis, Mat.Gold, Mat.Gold, Mat.Red, Mat.Lapis][n % 5];
  for (let i = 0; i < rows; i++) {
    const z = (i + 0.5) / rows, body = z < 0.56, col = z >= 0.56 && z < 0.7;
    const m = body ? (i % (4 + (n % 3)) === 0 ? alt : main) : col ? (i % 2 ? Mat.Gold : alt) : Mat.Stripe;
    const up = body ? 0 : 0.035;
    o.thick(12, 1, (u, v) => add(f(u, (i + v * 1.05) / rows, 0), F.y, up), (u, v) => f(u, (i + v * 1.05) / rows, 0.1), m, Mat.Gold, body || col ? n * 40 + i : i);
  }
  // (down its middle a band of gold; its hands crossed; its face)
  o.thick(2, 10, (u, v) => add(f(0.44 + u * 0.12, 0.05 + v * 0.48, 0), F.y, 0.05), (u, v) => f(0.44 + u * 0.12, 0.05 + v * 0.48, 0), Mat.Gold, Mat.Gold, n);
  for (const k of [-1, 1]) o.tube([at(F, k * 0.42, 0.3, 0.6 * H), at(F, k * 0.1, 0.48, 0.545 * H), at(F, -k * 0.2, 0.46, 0.6 * H)], () => 0.075, Mat.Gold, n, F.z);
  const g = (x: number, z: number, cx: number, cz: number, sx: number, sz: number): number => Math.exp(-(((x - cx) / sx) ** 2) - ((z - cz) / sz) ** 2);
  const n0 = o.tris.length;
  if (h(0) > 0.14) o.skin(16, 18, (u, v) => { const U = u * 2 - 1, V = v * 2 - 1, a = Math.abs(U); return at(F, U * 0.2 * (1 - 0.25 * Math.max(0, -V)), 0.43 + 0.11 * Math.sqrt(1 - U * U) + 0.06 * g(a, V, 0, -0.02, 0.2, 0.2) - 0.03 * g(a, V, 0.42, 0.24, 0.24, 0.15), (0.84 + V * 0.082) * H); }, Mat.Mask, 1);
  for (let i = n0; i < o.tris.length; i++) o.tris[i].uv = o.tris[i].uv.map(([u, v]) => [u * 2 - 1, v * 2 - 1]);
}
/** THE COFFIN IN ITS NICHE, `state` shut, open (black, its linings hanging) or bare of its lid with somebody's wrappings left. */
export function coffin(o: Solid, n: number, open: boolean): void {
  const H = COFFIN.h, w = 0.74, F = FLAT;
  // (the niche: black at its back, its jambs and lintel of stone with a line of gold)
  o.quad([-w, 0.02, 0], [w, 0.02, 0], [w, 0.02, H + 0.22], [-w, 0.02, H + 0.22], Mat.Void, 0);
  for (const k of [-1, 1]) { o.box([k * (w + 0.06), 0.13, H / 2 + 0.1], [0.08, 0, 0], [0, 0.13, 0], [0, 0, H / 2 + 0.12], Mat.Stone, 5 + k); o.box([k * (w - 0.03), 0.1, H / 2 + 0.1], [0.025, 0, 0], [0, 0.1, 0], [0, 0, H / 2 + 0.1], Mat.Gold, 8 + k); }
  o.box([0, 0.16, H + 0.27], [w + 0.18, 0, 0], [0, 0.16, 0], [0, 0, 0.09], Mat.Stone, 11);
  o.box([0, 0.2, 0.03], [w + 0.14, 0, 0], [0, 0.2, 0], [0, 0, 0.05], Mat.Stone, 12);
  const B: Frame = { ...F, o: [0, 0.14, 0.09] };
  // (its trough: a rim of wood round the dark)
  const rim = (v: number, k: number, y: number): V3 => at(B, k * girth(0.005 + v * 0.99) * 1.03, y, (0.005 + v * 0.99) * H);
  if (open) {
    for (const k of [-1, 1]) o.thick(26, 1, (u, v) => { const p = rim(u, k, 0.3); return mix(p, at(B, 0, 0.3, (0.05 + u * 0.88) * H), v * 0.16); }, (u) => rim(u, k, 0.02), Mat.Gold, Mat.Wood, 14);
    o.skin(26, 6, (u, v) => { const g = girth(0.005 + u * 0.99) * 0.86; return at(B, (v * 2 - 1) * g, 0.06, (0.005 + u * 0.99) * H); }, Mat.Resin, 15);
    for (let i = 0; i < 3; i++) { const p = at(B, (rnd(n, i, 302) - 0.5) * 0.7, 0.34, (0.25 + 0.25 * i) * H), l = 0.35 + 0.5 * rnd(n, i, 303); o.thick(5, 2, (u, v) => [p[0] + (v - 0.5) * 0.17, p[1] + 0.03 * Math.sin(u * 6 + i), Math.max(0.05, p[2] - l * u)], (u, v) => [p[0] + (v - 0.5) * 0.17, p[1] - 0.03, Math.max(0.05, p[2] - l * u)], Mat.Linen, Mat.Linen, 330 + i); }
  } else lid(o, B, n);
}
/** A lid come down on the floor: flat on its back, broken across, or leaning. */
export function fallen(o: Solid, n: number): void {
  const c = Math.cos(0.12), s = Math.sin(0.12);
  lid(o, { o: [0, 1.3, 0.12], x: [1, 0, 0], y: [0, s, c], z: [0, -c, s] }, n);
}

// --- THE FLOOR AS HE LEAVES IT ---------------------------------------------------------------------------------------------------

/** A tile's piece torn up: `c` its middle, `up` the way it is tipped. */
function slab(o: Solid, c: V3, up: V3, r: number, th: number, seed: number): void {
  const t = norm(up), x = norm(cross(t, [0.3, 1, 0.1])), y = cross(t, x), n = 4 + Math.floor(rnd(seed, 0, 311) * 2.5), turn = rnd(seed, 1, 311) * 6;
  const P = (i: number, h: number, k = 1): V3 => { const j = i % n, a = turn + ((j + 0.55 * (rnd(seed, j, 312) - 0.5)) / n) * Math.PI * 2, w = r * k * (0.7 + 0.5 * rnd(seed, j, 313)); return add(add(add(c, x, Math.cos(a) * w), y, Math.sin(a) * w), t, h); };
  const gold = rnd(seed, 2, 311) < 0.3;
  for (let i = 0; i < n; i++) {
    o.tri(P(i, th / 2, 0.93), P(i + 1, th / 2, 0.93), add(c, t, th / 2), Mat.Tile, seed);
    o.quad(P(i, th / 2, 0.93), P(i + 1, th / 2, 0.93), P(i + 1, th / 2 - 0.03), P(i, th / 2 - 0.03), gold && i === 0 ? Mat.Gold : Mat.Tile, seed + 3);
    o.quad(P(i, th / 2 - 0.03), P(i + 1, th / 2 - 0.03), P(i + 1, -th / 2), P(i, -th / 2), Mat.Rubble, seed + i);
    o.tri(P(i, -th / 2), P(i + 1, -th / 2), add(c, t, -th / 2), Mat.Rubble, seed);
  }
}
/** A CRACK from `a` along `d`, `l` long, `w` wide at its beginning: black deep down, its lip on the far side lit, forking; where it has heaved the
 * floor up the pieces lie in heaps, great ones and crumbs, with long bare stretches between. */
function crack(o: Solid, a: V3, d: V3, l: number, w: number, seed: number, heave = 1, forks = 3): void {
  const t = norm(d), s: V3 = norm(cross([0, 0, 1], t)), n = Math.round(l / 0.34);
  const off = (i: number): number => (i <= 0 ? 0 : 0.95 * (vn(i * 0.42, seed, 314) - 0.5) + 0.34 * (rnd(i, seed, 315) - 0.5));
  const wide = (i: number): number => w * (1 - i / n) ** 0.8 * (0.5 + 0.7 * rnd(i, seed, 316));
  const P = (i: number, k: number, h = 0): V3 => { const p = add(add(a, t, (i / n) * l), s, off(i) + k * wide(i) * 0.5); return [p[0], p[1], h]; };
  for (let i = 0; i < n; i++) {
    o.quad(P(i, -1, 0.004), P(i + 1, -1, 0.004), P(i + 1, 1, 0.004), P(i, 1, 0.004), Mat.Void, 0);
    // (its lips: broken stone, a finger high)
    for (const k of [-1, 1]) o.quad(P(i, k), P(i + 1, k), add(P(i + 1, k * 1.12), [0, 0, 1], 0.07), add(P(i, k * 1.12), [0, 0, 1], 0.07), Mat.Rubble, seed + i);
  }
  // (three or four heaps along it)
  const heaps = heave > 0.6 ? 3 : heave > 0 ? 1 : 0;
  for (let q = 0; q < heaps; q++) {
    const c = (heaps === 1 ? 0.42 : (q + 0.15 + 0.5 * rnd(q, seed, 322)) / heaps) * n * 0.92, big = heave * (1 - (0.75 * c) / n), side = rnd(q, seed, 323) < 0.5 ? -1 : 1;
    for (let j = 0; j < 8; j++) {
      const h = (k: number): number => rnd(j + q * 20, seed + k, 324), k = j < 5 ? side : -side, i = clamp(Math.round(c + (h(0) - 0.5) * 4), 0, n - 1), r = (j === 0 ? 0.78 : j < 3 ? 0.46 : 0.14 + 0.2 * h(1)) * (0.45 + 0.6 * big);
      const lean = j < 3 ? 0.35 + 0.75 * h(2) : 0.2 + h(2), m = P(i, k * 1.05), out = j < 3 ? r * 0.72 : 0.25 + 0.75 * h(3);
      slab(o, add(add(m, s, k * out), [0, 0, 1], j < 3 ? r * 0.6 * Math.sin(lean) : 0.06), add(add([0, 0, 1], s, k * Math.tan(Math.min(1.15, lean))), t, h(4) - 0.5), r, 0.08 + 0.12 * big, seed * 90 + q * 10 + j);
    }
  }
  for (let q = 0; q < forks; q++) { const i = Math.round(n * (0.22 + 0.24 * q)), k = q % 2 ? -1 : 1; crack(o, P(i, k * 0.5), add(t, s, k * (0.9 + 0.5 * rnd(q, seed, 325))), l * (0.24 - 0.04 * q), w * 0.36, seed + 60 + q, 0, 0); }
}
/** Bits of the floor thrown up out of `c`. */
function thrown(o: Solid, c: V3, n: number, far: number, high: number, seed: number, d: V3 = [0, 0, 0]): void {
  for (let i = 0; i < n; i++) {
    const h = (k: number): number => rnd(i, k, seed), a = h(0) * 6.28, r = far * h(1) ** 0.7, z = high * (0.15 + 0.85 * h(2)) * (1 - 0.6 * h(1));
    slab(o, add(add(c, [Math.cos(a) * r, Math.sin(a) * r, z]), d, h(5) * r), [h(3) - 0.5, h(4) - 0.5, 0.5], 0.08 + 0.22 * h(6) ** 2, 0.1, seed + i);
  }
}
/** A star of cracks where a weight went in: clean, black, its spikes uneven; the floor's edge heaved up round it and leaning away. */
function star(o: Solid, x: number, y: number, seed: number): void {
  for (let i = 0; i < 7; i++) { const h = rnd(i, seed, 340), a = (i / 7) * 6.283 + 0.5 * h + seed, l = 1.0 + 0.8 * rnd(i, seed, 341); const d: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-d[1], d[0], 0], c: V3 = [x, y, 0.006]; o.quad(add(c, s, 0.42), add(add(c, d, l * 0.5), s, 0.17), add(c, d, l), add(c, s, -0.42), Mat.Void, 0); }
  for (let j = 0; j < 5; j++) { const h = (k: number): number => rnd(j, seed + k, 342), q = j * 1.26 + seed, k = 1.15 + 0.3 * h(0); slab(o, [x + Math.cos(q) * k, y + Math.sin(q) * k, 0.12 + 0.1 * h(1)], [-Math.cos(q) * 0.8, -Math.sin(q) * 0.8, 0.8], 0.2 + 0.26 * h(2), 0.13, 700 + seed * 20 + j); }
}
export const FLOORS: Record<string, (o: Solid) => Glow[]> = {
  // (the flail: a star where each weight went in, and from each one crack running on, fanwise)
  down: (o) => {
    ([[-2.1, 8.1, -0.55], [0.05, 8.9, 0.0], [2.15, 8.0, 0.55]] as const).forEach(([x, y, a], i) => { star(o, x, y, i + 1); crack(o, [x, y, 0], [Math.sin(a), Math.cos(a), 0], 6.2, 1.8, 5 + i, 0.45, 2); });
    return [];
  },
  // (the furrow the crook has ploughed on its way home, deep, and the floor it has pushed before it)
  haul: (o) => {
    crack(o, [1.6, 3.9, 0], [0.01, 1, 0], 4.9, 2.6, 21, 0.9, 1);
    for (let i = 0; i < 9; i++) o.quad([1.0, 3.9 + i * 0.5, 0.005], [2.2, 3.9 + i * 0.5, 0.005], [2.15 - 0.03 * i, 4.4 + i * 0.5, 0.005], [1.05 + 0.03 * i, 4.4 + i * 0.5, 0.005], Mat.Void, 0);
    for (let j = 0; j < 12; j++) { const h = (k: number): number => rnd(j, k, 321); slab(o, [1.6 + (h(0) - 0.5) * 2.2, 3.7 - h(1) * 0.8, 0.12 + 0.35 * h(2)], [(h(0) - 0.5) * 1.6, -0.9, 0.7], 0.26 + 0.24 * h(3), 0.13, 760 + j); }
    return [];
  },
  // (what is under both his hands when he comes down on them)
  slam: (o) => { star(o, 1.35, 4.4, 5); star(o, -1.35, 4.4, 8); return []; },
};
/** THE CURSE'S SCARABS in lanes over the floor, a carpet of them, thin and torn at its edges. */
export function carpet(o: Solid, lanes: readonly (readonly V3[])[], n: number, seed: number): Glow[] {
  const G: Glow[] = [];
  lanes.forEach((L, c) => {
    const by = (u: number): [V3, V3] => { const q = clamp(u, 0, 0.9999) * (L.length - 1), i = Math.floor(q); return [mix(L[i], L[i + 1], q - i), norm(sub(L[i + 1], L[i]))]; };
    for (let i = 0; i < n; i++) {
      const h = (k: number): number => rnd(i, k + c * 20, seed), u = h(0) ** 0.8, [p, t] = by(u), s: V3 = [-t[1], t[0], 0], w = (0.55 + 0.35 * Math.sin(u * 9 + c)) * (1 - 0.55 * u ** 3);
      const a = (h(3) - 0.5) * 1.3;
      scarab(o, add(add(p, s, ((h(1) + h(2)) - 1) * w * 1.5), [0, 0, 1], 0.03), add(mul(t, Math.cos(a)), s, Math.sin(a)), [0, 0, 1], 0.32 + 0.2 * h(4), Mat.Beetle, i);
    }
    for (let i = 0; i < 6; i++) G.push({ p: add(by((i + 0.5) / 6)[0], [0, 0, 0.7]), r: 0.6, k: 0.3 });
  });
  return G;
}
/** HIS TWO TOOLS where he let them fall. */
export function tools(o: Solid): void {
  crook(o, [-3.6, -0.3, 0.14], [1.6, 1.5, 0.14], [-0.3, 1, 0]);
  flail(o, [2.6, -1.2, 0.14], [5.4, 0.6, 0.14], [[7.2, 0.2, 0.2], [6.9, 1.6, 0.2], [5.7, 2.4, 0.2]], [[6.4, 0.2, 0.1], [6.3, 1.4, 0.1], [5.9, 1.4, 0.1]]);
}
/** AT HIS END: the mask on its back, looking up, tipped as it rocks; the rings of gold, one still falling. */
export function maskDown(o: Solid): void {
  const y = norm([0.16, 0.42, 1]), x = norm(sub([1, 0.15, 0], mul(y, 0.2))), z = cross(x, y), F: Frame = { o: [0, 0, 0.42], x: mul(x, 0.88), y: mul(y, 0.88), z: mul(z, 0.88) };
  headpiece(o, F, true, null);
}
export function rings(o: Solid): void {
  ([[-0.2, 0.2, 0.1, 0.05, 0.42], [1.5, 0.7, 0.11, 0.12, 0.38], [0.7, 1.5, 0.42, 1.35, 0.42], [2.5, -0.2, 0.1, 0.08, 0.36]] as const).forEach(([a, b, z, tip, r], i) => {
    const up = norm([Math.sin(tip) * 0.8, Math.sin(tip) * 0.6, Math.cos(tip)]), x = norm(cross(up, [0.2, 1, 0.1])), y = cross(up, x), P = (q: number, k: number, h: number): V3 => add(add(add([a, b, z], x, Math.cos(q) * k), y, Math.sin(q) * k), up, h);
    o.thick(28, 1, (u, v) => P(u * 6.2832, r, (v - 0.5) * 0.3), (u, v) => P(u * 6.2832, r - 0.08, (v - 0.5) * 0.3), Mat.Gold, Mat.Gold, i);
    for (let j = 0; j < 12; j++) o.quad(P((j + 0.1) * 0.5236, r + 0.012, -0.08), P((j + 0.9) * 0.5236, r + 0.012, -0.08), P((j + 0.9) * 0.5236, r + 0.012, 0.08), P((j + 0.1) * 0.5236, r + 0.012, 0.08), j % 3 ? Mat.Lapis : Mat.Red, j);
  });
}
void dir;
