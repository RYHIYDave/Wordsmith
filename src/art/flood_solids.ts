// WHAT THE FLOOD TOOK: the solid things the flood spirit is made of and its wave carries (the desert, the slot canyon). Each is sculpted
// here as one solid and cut into a mesh (`sculpt`), baked by tools/godot_flood.ts and moved by godot/scripts/flood_spirit.gd.
// Measures: tiles. x to its right, y up, z toward whoever looks at its face.
//   Each dot of a mesh carries: which stuff (STUFF), how far along a root it is (what the grip bends), how open it lies to the light.

export type V3 = readonly [number, number, number];
export type Field = (x: number, y: number, z: number) => number;
export interface Solid { at: Field; lo: V3; hi: V3; cell: number; stuff?: (x: number, y: number, z: number) => number; bend?: (x: number, y: number, z: number) => number }
/** rows of the solids' colours (flood_spirit.gd) */
export const STUFF = { wood: 0, bone: 1, iron: 2, rock: 3, cloth: 4 } as const;

const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const smooth = (t: number): number => t * t * (3 - 2 * t);
function h3(x: number, y: number, z: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function n3(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const f = (c: number): number => {
    const a = h3(i, j, c), b = h3(i + 1, j, c), d = h3(i, j + 1, c), e = h3(i + 1, j + 1, c);
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  };
  const a = f(k);
  return a + (f(k + 1) - a) * w;
}
const smin = (a: number, b: number, k: number): number => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k);
  return b * (1 - h) + a * h - k * h * (1 - h);
};
function limb(x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number): number {
  const d0 = b[0] - a[0], d1 = b[1] - a[1], d2 = b[2] - a[2];
  const t = clamp(((x - a[0]) * d0 + (y - a[1]) * d1 + (z - a[2]) * d2) / (d0 * d0 + d1 * d1 + d2 * d2));
  return Math.hypot(x - a[0] - d0 * t, y - a[1] - d1 * t, z - a[2] - d2 * t) - ra - (rb - ra) * t;
}
const egg = (x: number, y: number, z: number, c: V3, r: V3): number => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * Math.min(r[0], r[1], r[2]);
const box = (x: number, y: number, z: number, c: V3, h: V3, r = 0.03): number => {
  const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
};
type Twig = readonly { a: V3; b: V3; ra: number; rb: number; t0: number; t1: number }[];

/** A drowned tree's own trunk: along y from y0 to y1, never straight, ridged with its bark's grain and knotted. */
const trunk = (x: number, y: number, z: number, y0: number, y1: number, r0: number, r1: number, seed: number): number => {
  const t = clamp((y - y0) / (y1 - y0));
  const cx = 0.13 * Math.sin(y * 1.3 + seed), cz = 0.1 * Math.cos(y * 1.05 + seed * 2);
  const a = Math.atan2(z - cz, x - cx);
  const r = r0 + (r1 - r0) * t + 0.035 * Math.sin(a * 5 + y * 1.6 + seed) + 0.03 * Math.sin(a * 11 - y * 0.9) + 0.09 * (n3(a * 1.2 + 9, y * 1.4, seed) - 0.5);
  const over = Math.max(y0 - y, y - y1);
  const d = Math.hypot(x - cx, z - cz) - r;
  // (snapped, not sawn: its ends torn into splinters)
  const torn = over + 0.38 * n3(x * 5 + seed, z * 5, seed);
  return Math.max(d, torn) * 0.8;
};

// -----------------------------------------------------------------------------------------------------------------------------------
// THE FOREARM: a whole tree, roots first. Its elbow at the origin, its root ball at y = FORE, its broken crown out behind the elbow.
export const FORE = 3.7;
export const UPPER = 2.5;
const ROOTS: Twig = (() => {
  const out: { a: V3; b: V3; ra: number; rb: number; t0: number; t1: number }[] = [];
  // side: which way it leaves the ball across the hand; len; how it first bows out, then curls in toward the grip (+z)
  const ONE = [[-1.35, 1.25, -0.1, 0.19], [-0.85, 1.75, -0.35, 0.23], [-0.28, 2.05, -0.45, 0.24], [0.3, 1.95, -0.35, 0.22], [0.85, 1.7, -0.3, 0.21], [1.4, 1.1, 0.15, 0.2], [0.15, 1.1, 0.75, 0.17]];
  ONE.forEach(([s, len, bow, r], n) => {
    const at = (t: number, fork = 0): V3 => {
      const wig = 0.13 * t * Math.sin(t * 7 + n * 2.1);
      return [s * (0.28 + 1.0 * Math.sin(t * 1.75)) + wig + fork, FORE + 0.1 + len * Math.sin(t * 1.45) + wig * 0.5, bow * Math.sin(t * 2.6) * 0.9 + 0.75 * t * t + wig * 0.4];
    };
    const N = 7;
    for (let i = 0; i < N; i++) out.push({ a: at(i / N), b: at((i + 1) / N), ra: r * (1 - (i / N) * 0.82), rb: r * (1 - ((i + 1) / N) * 0.82), t0: i / N, t1: (i + 1) / N });
    for (const [t, w, l] of [[0.35, n % 2 ? 0.5 : -0.5, 0.45], [0.6, n % 2 ? -0.42 : 0.42, 0.38]]) {
      const M = 3;
      const f = (q: number): V3 => {
        const p = at(t + l * q, w * Math.sin(q * 1.5));
        return [p[0], p[1], p[2] + 0.12 * Math.sin(q * 5 + n)];
      };
      for (let i = 0; i < M; i++) out.push({ a: f(i / M), b: f((i + 1) / M), ra: 0.1 * (1 - (i / M) * 0.65), rb: 0.1 * (1 - ((i + 1) / M) * 0.65), t0: t + (l * i) / M, t1: t + (l * (i + 1)) / M });
    }
  });
  return out;
})();
const STUBS: Twig = ([
  [[0.1, -1.5, 0], [0.75, -2.25, 0.25], 0.17, 0.07], [[0, -1.2, 0], [-0.7, -1.95, -0.2], 0.16, 0.06], [[0, -0.8, 0], [0.62, -1.15, -0.45], 0.13, 0.05],
  [[0, 1.3, 0], [-0.62, 1.05, -0.35], 0.12, 0.06], [[0, 2.2, 0], [0.55, 1.95, -0.42], 0.11, 0.06],
] as const).map(([a, b, ra, rb]) => ({ a, b, ra, rb, t0: 0, t1: 0 }));
const treeAt: Field = (x, y, z) => {
  let d = trunk(x, y, z, -1.75, FORE + 0.15, 0.33, 0.44, 1.7);
  if (y < 2.6) for (const s of STUBS) d = smin(d, limb(x, y, z, s.a, s.b, s.ra, s.rb), 0.1);
  if (y > FORE - 1.4) {
    d = smin(d, egg(x, y, z, [0, FORE - 0.02, 0], [0.66, 0.6, 0.55]) + 0.1 * (n3(x * 4, y * 4, z * 4) - 0.5), 0.25);
    for (const s of ROOTS) d = smin(d, limb(x, y, z, s.a, s.b, s.ra, s.rb), 0.07);
  }
  return d;
};
const alongRoot = (x: number, y: number, z: number): number => {
  if (y < FORE - 0.2) return 0;
  let best = 9, w = 0;
  for (const s of ROOTS) {
    const d = limb(x, y, z, s.a, s.b, s.ra, s.rb);
    if (d < best) {
      best = d;
      const e: V3 = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]];
      const t = clamp(((x - s.a[0]) * e[0] + (y - s.a[1]) * e[1] + (z - s.a[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2));
      w = s.t0 + (s.t1 - s.t0) * t;
    }
  }
  return clamp(w) * clamp(1 - best * 2.5);
};

// THE UPPER ARM: another, shorter: its shoulder at the origin, its elbow at y = UPPER, a great knot there
const boughAt: Field = (x, y, z) => {
  let d = trunk(x, y, z, -0.7, UPPER + 0.25, 0.4, 0.36, 4.1);
  d = smin(d, egg(x, y, z, [0, UPPER, 0], [0.52, 0.5, 0.5]) + 0.12 * (n3(x * 4 + 7, y * 4, z * 4) - 0.5), 0.2);
  return smin(d, limb(x, y, z, [0, 1.3, 0], [0.62, 1.85, -0.35], 0.13, 0.05), 0.1);
};

// THE SKULL, a cow's, long gone: its brow at the origin, its nose down and out, its horns wide and swept up
const S = 1.42;
const skullAt: Field = (X, Y, Z) => {
  const x = Math.abs(X) / S, y = Y / S, z = Z / S;
  let d = egg(x, y, z, [0, 0.1, 0], [0.56, 0.44, 0.46]);
  // the long face, narrowing, then flaring again at the muzzle
  d = smin(d, limb(x, y, z, [0, -0.05, 0.25], [0, -0.85, 0.62], 0.4, 0.23), 0.14);
  d = smin(d, egg(x, y, z, [0, -1.12, 0.74], [0.27, 0.24, 0.2]), 0.12);
  // brows over the sockets, cheekbones running down from them
  d = smin(d, limb(x, y, z, [0.22, 0.22, 0.32], [0.6, 0.12, 0.2], 0.13, 0.1), 0.08);
  d = smin(d, limb(x, y, z, [0.56, -0.05, 0.12], [0.24, -0.62, 0.42], 0.11, 0.07), 0.07);
  // the sockets, deep; the nose, open, two slits running up; a crack down the brow
  d = Math.max(d, -egg(x, y, z, [0.42, -0.06, 0.42], [0.21, 0.19, 0.42]));
  d = Math.max(d, -egg(x, y, z, [0.09, -0.92, 0.94], [0.075, 0.25, 0.2]));
  const crack = Math.abs(X / S - 0.12 - 0.08 * Math.sin(y * 9) - 0.05 * Math.sin(y * 23));
  if (y > -0.35 && y < 0.5) d = Math.max(d, 0.022 - crack - Math.max(0, 0.42 - z) * 0.2);
  // teeth along its jaw
  if (y < -0.7) d = smin(d, limb(x, y, z, [0.16, -0.7, 0.42], [0.18, -1.12, 0.62], 0.075, 0.06) + 0.02 * Math.sin(y * 42), 0.03);
  const H: V3[] = [[0.4, 0.24, -0.02], [0.82, 0.24, 0.0], [1.22, 0.32, 0.08], [1.5, 0.6, 0.18], [1.6, 0.98, 0.22]];
  const R = [0.2, 0.17, 0.135, 0.085, 0.02];
  // (one horn's tip long broken)
  for (let i = 0; i < 4; i++) if (!(X < 0 && i === 3)) d = smin(d, limb(x, y, z, H[i], H[i + 1], R[i], R[i + 1]) + (i < 2 ? 0.012 * Math.sin(x * 38) : 0), 0.04);
  return d * S * 0.8;
};

/** A cart's wheel in the plane of x and y, its hub at the origin, one spoke gone and one snapped. */
export const WHEEL_R = 1.12;
const wheelAt = (x: number, y: number, z: number, R = WHEEL_R, broken = true): number => {
  const l = Math.hypot(x, y);
  const rim = Math.hypot(Math.max(Math.abs(l - R) - 0.075, 0), Math.max(Math.abs(z) - 0.075, 0)) - 0.035;
  const hub = Math.hypot(Math.max(l - 0.17, 0), Math.max(Math.abs(z) - 0.2, 0)) - 0.05;
  const k = Math.PI / 5, t = Math.atan2(y, x) + 0.2, w = Math.round(t / k);
  const m = t - w * k;
  const end = broken && w === -2 ? 0.55 : R;
  const spoke = broken && w === 2 ? 9 : Math.max(Math.hypot(l * Math.sin(m), z) - 0.062 - 0.02 * Math.cos(l * 6), l - end);
  return Math.min(rim, hub, spoke);
};

/** Somebody's lamp: its foot at the origin; its glass is left open: the flame is drawn alive. */
const lampAt: Field = (x, y, z) => {
  const l = Math.hypot(x, z), a = Math.atan2(z, x);
  let d = Math.max(l - 0.33 + 0.5 * Math.max(0, y - 0.06), Math.abs(y - 0.08) - 0.09);
  d = Math.min(d, Math.max(l - 0.3 + 0.75 * Math.max(0, y - 0.86), Math.abs(y - 0.96) - 0.13));
  d = Math.min(d, Math.max(l - 0.13, Math.abs(y - 1.12) - 0.07));
  const m = (Math.PI / 2) * Math.round((a - 0.4) / (Math.PI / 2)) + 0.4;
  if (y > 0.05 && y < 0.95) d = Math.min(d, Math.hypot(x - 0.27 * Math.cos(m), z - 0.27 * Math.sin(m)) - 0.04);
  // (its handle, a bow, fallen half over)
  const by = y - 1.1, bz = z - by * 0.35;
  d = Math.min(d, Math.max(Math.hypot(Math.hypot(x, by) - 0.27, bz) - 0.036, -by));
  return d;
};

/** THE WAGON: a settler's, wrecked: its bed of planks, its hoops bare but for a rag of canvas, three wheels of its four. Its length is x. */
const wagonAt: Field = (x, y, z) => {
  const inside = Math.max(Math.abs(x) - 1.45, Math.abs(z) - 0.62, 0.86 - y);
  let d = box(x, y, z, [0, 1.12, 0], [1.6, 0.4, 0.78], 0.05);
  d = Math.max(d, -Math.max(inside, 0.9 - y));
  // the gaps between its planks; a bite out of one side
  const gap = Math.abs(((y - 0.72) / 0.27) - Math.round((y - 0.72) / 0.27)) * 0.27;
  d = Math.max(d, 0.03 - gap - (Math.abs(z) > 0.73 || Math.abs(x) > 1.55 ? 0 : 1));
  d = Math.max(d, 0.42 - Math.hypot(x - 0.95, y - 1.5, (z - 0.78) * 0.6) - 0.1 * n3(x * 6, y * 6, z * 6));
  for (const c of [-1.35, -0.5, 0.4, 1.3]) {
    if (c === 1.3 && y > 1.9) continue;
    const l = Math.hypot(z * 1.18, y - 1.5);
    d = Math.min(d, y > 1.45 ? Math.max(Math.hypot(l - 0.9, x - c - 0.1 * (y - 1.5)) - 0.065, -1) : 9);
  }
  // the rag: torn, sagging between two hoops
  if (y > 1.45 && x > -1.42 && x < -0.05) {
    const l = Math.hypot(z * 1.18, y - 1.5), sag = 0.1 * Math.sin((x + 1.35) * 3.4);
    const torn = 0.42 + 0.9 * n3(x * 2.6, Math.atan2(z, y - 1.5) * 2.2, 3) - (y - 1.5) * 0.55;
    if (torn < 0.62) d = Math.min(d, Math.abs(l - 0.92 + sag) - 0.05);
  }
  d = Math.min(d, box(x, y, z, [-1.0, 0.62, 0], [0.09, 0.09, 1.0]), box(x, y, z, [1.0, 0.62, 0], [0.09, 0.09, 1.0]));
  d = Math.min(d, limb(x, y, z, [1.5, 0.7, 0], [2.7, 0.35, 0.15], 0.09, 0.07));
  for (const [cx, cz, r] of [[-1.0, 1.02, 0.72], [1.0, 1.02, 0.62], [-1.0, -1.02, 0.72]]) d = Math.min(d, wheelAt(x - cx, y - 0.66, z - cz, r, cx > 0));
  return d * 0.85;
};
/** A drowned log, along y about its middle; a boulder; a fence's rail; a long bone; a barrel. */
const logAt: Field = (x, y, z) => {
  let d = trunk(x, y, z, -2.3, 2.3, 0.5, 0.36, 2.6);
  for (const [a, b, r] of [[[0, 0.7, 0], [0.95, 1.5, 0.2], 0.15], [[0, -0.6, 0], [-0.8, 0.05, 0.4], 0.14], [[0, 1.5, 0], [-0.55, 2.15, -0.3], 0.11]] as [V3, V3, number][]) d = smin(d, limb(x, y, z, a, b, r, r * 0.45), 0.12);
  return d;
};
const rockAt: Field = (x, y, z) => {
  let d = egg(x, y, z, [0, 0, 0], [1.05, 0.92, 0.98]);
  // (cleft and flat-faced, as the canyon lets it fall)
  for (const [a, b, c, e] of [[0.7, 0.5, 0.5, 0.82], [-0.8, 0.35, 0.48, 0.78], [0.1, 0.95, 0.3, 0.76], [0.2, -0.6, 0.77, 0.8], [-0.4, -0.5, -0.77, 0.8], [0.85, -0.45, -0.3, 0.84], [-0.35, 0.2, 0.91, 0.84]]) d = Math.max(d, x * a + y * b + z * c - e);
  return (d + 0.12 * (n3(x * 2.4, y * 6, z * 2.4) - 0.5) + 0.05 * (n3(x * 7, y * 9, z * 7) - 0.5)) * 0.8;
};
/** THE STANDING STONES of the hall: worn stumps of its own rock, waisted by every flood that ever ran round them, banded, their feet
 *  undercut on the side the water comes from (-x). `tall` tiles high, `r` thick, its foot at the origin. */
const stoneAt = (tall: number, r: number, seed: number): Field => (x, y, z) => {
  const t = clamp(y / tall), a = Math.atan2(z, x);
  const cx = 0.22 * r * Math.sin(y * 1.1 + seed) + 0.1 * y, cz = 0.14 * r * Math.cos(y * 0.9 + seed);
  const waist = 1 - 0.24 * Math.exp(-((y - tall * 0.3) ** 2) / (0.09 * tall * tall)) + 0.2 * smooth(clamp(1 - y / 0.4)) - 0.3 * t * t;
  const lobes = 0.13 * Math.sin(a * 2 + seed + y * 0.4) + 0.07 * Math.sin(a * 5 - seed * 2);
  const band = 0.07 * Math.sin(y * 9 + 1.5 * n3(x * 1.4 + seed, y * 0.8, z * 1.4)) + 0.05 * Math.sin(y * 21);
  const R = r * (waist + lobes) + band * r;
  const top = tall * (0.93 + 0.12 * n3(x * 1.8 + seed, 3, z * 1.8)) + 0.18 * Math.cos(a - 0.6) * (Math.hypot(x, z) / r);
  return Math.max(Math.hypot(x - cx, z - cz) - R, y - top, -0.4 - y) * 0.62 + 0.03 * (n3(x * 7, y * 9, z * 7) - 0.5);
};
const railAt: Field = (x, y, z) => Math.max(box(x, y, z, [0.05 * Math.sin(y * 2), 0, 0], [0.12, 1.3, 0.09], 0.05), Math.abs(y) - 1.2 + 0.3 * n3(x * 9, z * 9, 2));
const boneAt: Field = (x, y, z) => {
  const q = Math.abs(x);
  let d = limb(x, y, z, [0, -0.55, 0], [0, 0.55, 0], 0.09, 0.09);
  d = smin(d, egg(q, y, z, [0.09, 0.66, 0], [0.12, 0.13, 0.11]), 0.07);
  return smin(d, egg(q, y, z, [0.1, -0.66, 0], [0.12, 0.13, 0.12]), 0.07);
};
const barrelAt: Field = (x, y, z) => {
  const l = Math.hypot(x, z), r = 0.46 - 0.2 * y * y, a = Math.atan2(z, x);
  const st = Math.abs(a * 2.55 - Math.round(a * 2.55));
  let d = Math.max(l - r - (Math.abs(Math.abs(y) - 0.34) < 0.05 ? 0.035 : 0) + (st < 0.08 ? 0.025 : 0), Math.abs(y) - 0.62);
  d = Math.max(d, -Math.max(l - r + 0.09, 0.5 - y));
  return d * 0.8;
};
const iron = (x: number, y: number): number => (Math.hypot(x, y) > 0 ? STUFF.iron : STUFF.iron);

export const SOLIDS: Record<string, Solid> = {
  tree: { at: treeAt, lo: [-2.4, -2.6, -1.3], hi: [2.4, FORE + 2.6, 2.1], cell: 0.062, bend: alongRoot },
  bough: { at: boughAt, lo: [-0.8, -1.0, -0.8], hi: [0.9, UPPER + 0.9, 0.8], cell: 0.07 },
  skull: { at: skullAt, lo: [-2.5, -2.1, -0.9], hi: [2.5, 1.6, 1.6], cell: 0.05, stuff: (x, y, z) => (Math.abs(x) > 0.86 * S && y > 0 ? STUFF.iron : STUFF.bone) },
  wheel: { at: (x, y, z) => wheelAt(x, y, z), lo: [-1.35, -1.35, -0.35], hi: [1.35, 1.35, 0.35], cell: 0.05, stuff: (x, y) => (Math.hypot(x, y) > WHEEL_R + 0.06 || Math.hypot(x, y) < 0.13 ? STUFF.iron : STUFF.wood) },
  lamp: { at: lampAt, lo: [-0.5, -0.1, -0.6], hi: [0.5, 1.5, 0.6], cell: 0.032, stuff: iron },
  wagon: { at: wagonAt, lo: [-1.9, -0.35, -1.4], hi: [2.9, 2.6, 1.4], cell: 0.055, stuff: (x, y, z) => (y > 1.5 && x > -1.4 && x < -0.1 && Math.hypot(z * 1.18, y - 1.5) < 0.985 && Math.abs(x + 1.35) > 0.08 && Math.abs(x + 0.5) > 0.08 ? STUFF.cloth : STUFF.wood) },
  log: { at: logAt, lo: [-1.1, -2.6, -0.9], hi: [1.2, 2.7, 0.9], cell: 0.07 },
  rock: { at: rockAt, lo: [-1.25, -1.1, -1.2], hi: [1.25, 1.1, 1.2], cell: 0.075, stuff: () => STUFF.rock },
  stone1: { at: stoneAt(2.5, 0.95, 1.3), lo: [-1.7, -0.6, -1.7], hi: [1.8, 3.2, 1.7], cell: 0.075, stuff: () => STUFF.rock },
  stone2: { at: stoneAt(1.35, 1.05, 4.1), lo: [-1.8, -0.6, -1.8], hi: [1.9, 2.0, 1.8], cell: 0.075, stuff: () => STUFF.rock },
  rail: { at: railAt, lo: [-0.3, -1.4, -0.2], hi: [0.3, 1.4, 0.2], cell: 0.05 },
  bone: { at: boneAt, lo: [-0.35, -0.9, -0.25], hi: [0.35, 0.9, 0.25], cell: 0.045, stuff: () => STUFF.bone },
  barrel: { at: barrelAt, lo: [-0.62, -0.75, -0.62], hi: [0.62, 0.75, 0.62], cell: 0.055, stuff: (_x, y) => (Math.abs(Math.abs(y) - 0.34) < 0.06 ? STUFF.iron : STUFF.wood) },
};

export interface Mesh { pos: Float32Array; nor: Float32Array; col: Float32Array; idx: Uint32Array }
/** A solid cut into a mesh: one dot to every cell its skin runs through (surface nets), each dot's way out read from the solid itself. */
export function sculpt(s: Solid): Mesh {
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((s.hi[i] - s.lo[i]) / s.cell) + 1);
  const g = new Float32Array(nx * ny * nz);
  const at = (i: number, j: number, k: number): number => (k * ny + j) * nx + i;
  const P = (a: number, i: number): number => s.lo[a] + i * s.cell;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[at(i, j, k)] = i && j && k && i < nx - 1 && j < ny - 1 && k < nz - 1 ? s.at(P(0, i), P(1, j), P(2, k)) : 1;
  const id = new Int32Array(g.length).fill(-1);
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const e = s.cell * 0.4;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let n = 0, x = 0, y = 0, z = 0;
        for (let q = 0; q < 12; q++) {
          // (its twelve edges: along x, y, z in turn)
          const ax = q >> 2, u = q & 1, v = (q >> 1) & 1;
          const o = [0, 0, 0];
          o[(ax + 1) % 3] = u; o[(ax + 2) % 3] = v;
          const a = g[at(i + o[0], j + o[1], k + o[2])];
          const p = [o[0], o[1], o[2]];
          p[ax] = 1;
          const b = g[at(i + p[0], j + p[1], k + p[2])];
          if (a < 0 === b < 0) continue;
          const t = a / (a - b);
          x += o[0] + (p[0] - o[0]) * t; y += o[1] + (p[1] - o[1]) * t; z += o[2] + (p[2] - o[2]) * t;
          n++;
        }
        if (!n) continue;
        const X = P(0, i + x / n), Y = P(1, j + y / n), Z = P(2, k + z / n);
        id[at(i, j, k)] = pos.length / 3;
        pos.push(X, Y, Z);
        const a = s.at(X + e, Y, Z) - s.at(X - e, Y, Z), b = s.at(X, Y + e, Z) - s.at(X, Y - e, Z), c = s.at(X, Y, Z + e) - s.at(X, Y, Z - e), l = Math.hypot(a, b, c) || 1;
        nor.push(a / l, b / l, c / l);
        let open = 0;
        for (const r of [0.12, 0.3]) open += 0.5 * clamp(s.at(X + (a / l) * r, Y + (b / l) * r, Z + (c / l) * r) / r);
        col.push((s.stuff?.(X, Y, Z) ?? 0) / 8, s.bend?.(X, Y, Z) ?? 0, open, 1);
      }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean): void => void (a >= 0 && b >= 0 && c >= 0 && d >= 0 && idx.push(...(flip ? [a, b, c, b, d, c] : [a, c, b, b, c, d])));
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = g[at(i, j, k)] < 0;
        if (o !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j - 1, k)], id[at(i, j, k)], !o);
        if (o !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k - 1)], id[at(i, j, k)], !o);
        if (o !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i - 1, j, k)], id[at(i, j, k)], !o);
      }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint32Array(idx) };
}

/** THE WATER'S GRAIN, 256 x 256, each edge meeting its other: red its ropes (long the way it runs, up the picture), green its chop, blue
 *  its lace (thin where the water tears), alpha slow patches. */
export function grain(N = 256): Uint8Array {
  const out = new Uint8Array(N * N * 4);
  const wrap = (x: number, y: number, a: number, b: number, s: number): number => {
    // (value noise of a by b cells, meeting itself)
    const u = (x / N) * a, v = (y / N) * b, i = Math.floor(u), j = Math.floor(v), p = smooth(u - i), q = smooth(v - j);
    const h = (m: number, n: number): number => h3(((m % a) + a) % a, ((n % b) + b) % b, s);
    return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q;
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const bx = x + 14 * (wrap(x, y, 5, 5, 60) - 0.5), by = y + 26 * (wrap(x, y, 6, 6, 61) - 0.5);
      const rope = 0.55 * wrap(bx, y, 12, 3, 1) + 0.3 * wrap(bx, y, 28, 5, 2) + 0.15 * wrap(bx, y, 60, 9, 3);
      const chop = 0.5 * wrap(bx, by, 11, 13, 4) + 0.32 * wrap(bx, by, 23, 27, 5) + 0.18 * wrap(x, y, 49, 55, 6);
      const lace = Math.min(1, 3.2 * Math.abs(wrap(bx, by, 13, 9, 7) - 0.5) + 1.1 * Math.abs(wrap(bx, by, 31, 23, 8) - 0.5));
      const slow = 0.65 * wrap(x, y, 4, 4, 9) + 0.35 * wrap(x, y, 9, 9, 10);
      out.set([rope, chop, lace, slow].map((v) => Math.round(clamp(v) * 255)), (y * N + x) * 4);
    }
  return out;
}
