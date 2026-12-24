// THE CULT'S PEOPLE AS HE PICKED THEM, WHAT THEY SHARE (docs/audit/2026-12-24/briefs/monsters-as-picked.md; firepot_picked.ts, minifm_picked.ts): their stuffs
// and colours, a robe in folds, a sleeve, a hand, and the head of one of them: a deep violet cowl, its short heavy point hanging, a person's face in it.
import { Figure, add, cross, dot, hash, len, lerp3, mul, noise, norm, plus, step, sub } from './picked_solid';
import type { Look, V3 } from './picked_solid';
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { Px } from '../engine/px';

export const enum C { Violet, Hood, Cord, Clay, Wood, Skin, Rag, Linen, Bone, Void, Pink, Flame, Air, Ember, Plum, Lining, Iron }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
/** Seven tones each, the dark first, going to the night's indigo. */
export const CULT_RAMPS: Record<string, readonly string[]> = {
  violet: ['#170c34', '#2a174e', '#40246e', '#5a388c', '#7a54ac', '#a07cca', '#ccb0e8'],
  hood: ['#100926', '#1e1040', '#301a58', '#462874', '#623e92', '#8660b2', '#b392d4'],
  cord: ['#3a0a3a', '#6c104e', '#a41c60', '#dc3c78', '#ff6c90', '#ffa0aa', '#ffd6cc'],
  clay: ['#2a1228', '#4c2232', '#763a38', '#a25a46', '#c87e5a', '#e4a87c', '#fad8ae'],
  wood: ['#1a1024', '#33202e', '#553836', '#7c5644', '#a47a56', '#c8a272', '#ecd09e'],
  skin: ['#1c1236', '#38244c', '#64465e', '#967270', '#c09c8c', '#e0c6ae', '#f8ead2'],
  rag: ['#141026', '#28203e', '#433852', '#645670', '#8a7c8e', '#b4a6ae', '#dccfca'],
  linen: ['#2a1e36', '#4c3a4e', '#786060', '#a68a78', '#ccb294', '#e8d4b0', '#fdf2d6'],
  bone: ['#2a1e4c', '#4a3a6a', '#75628a', '#a894a2', '#d2bfac', '#eedfc0', '#fff6e2'],
  void: ['#0e0a22', '#0e0a22', '#120d2a', '#171132', '#1c1539', '#211a40', '#261e47'],
  pink: ['#7a1058', '#c0206a', '#ff4f8a', '#ff4f8a', '#ff86aa', '#ffc4d2', '#fff4ea'],
  flame: ['#7a1058', '#c0206a', '#ff4f8a', '#ff7a6c', '#ffb070', '#ffd98a', '#fff6d0'],
  air: ['#3a3560', '#565078', '#787090', '#9c92a6', '#c2b6ba', '#e2d8cc', '#fff8ea'],
  ember: ['#2c0f42', '#641a50', '#a43058', '#e0585c', '#ff966a', '#ffcc8e', '#fff2cc'],
  plum: ['#120818', '#22102e', '#351a42', '#4a2a58', '#603c6e', '#805a8c', '#aa86b4'],
  lining: ['#24081e', '#420f36', '#661c4c', '#8c2e60', '#b44a74', '#d8788e', '#f4b0ae'],
  iron: ['#16143a', '#262654', '#3a3c70', '#53588c', '#7178a6', '#9ba6c4', '#dfe8ee'],
};
const NAMES = Object.keys(CULT_RAMPS), RIM: readonly number[] = [255, 79, 138, 110], SEAM: readonly number[] = [19, 15, 48, 255];
/** A picture of theirs is one byte a dot: 0 nothing, 1 the enemy's edge of light, 2 the seam, then their stuffs by sevens. */
export const CULT_PALETTE: readonly (readonly number[])[] = [[0, 0, 0, 0], RIM, SEAM, ...NAMES.flatMap((n) => CULT_RAMPS[n].map((c) => [...rgb(c), 255]))];
export const CULT_LOOK: Look = {
  stuffs: [
    /* violet */ { base: 0.23, gain: 0.52 }, /* hood */ { base: 0.23, gain: 0.52 }, /* cord */ { base: 0.3, gain: 0.45 }, /* clay */ { base: 0.23, gain: 0.52, shine: 0.16 }, /* wood */ { base: 0.24, gain: 0.5, edge: 0.1 },
    /* skin */ { base: 0.3, gain: 0.5 }, /* rag */ { base: 0.2, gain: 0.42 }, /* linen */ { base: 0.28, gain: 0.5 }, /* bone */ { base: 0.36, gain: 0.6 }, /* void */ { base: 0.05, gain: 0.1 }, /* pink */ { base: 0.5, gain: 0 },
    /* flame */ { base: 0.5, gain: 0 }, /* air */ { base: 0.5, gain: 0 }, /* ember */ { base: 0.3, gain: 0.3 }, /* plum */ { base: 0.22, gain: 0.5 }, /* lining */ { base: 0.24, gain: 0.42 }, /* iron */ { base: 0.27, gain: 0.46, shine: 0.2, edge: 0.12 },
  ],
  ink: 2, rim: 1, voids: [C.Void], ember: C.Ember, unlit: [C.Void, C.Pink, C.Air, C.Flame],
  index: (m, t) => 3 + m * 7 + t,
};
/** A picture of theirs in its colours, on a canvas as the older bakes hold one. */
export function onCanvas(p: Picture, w: number, h: number, ax: number, ay: number): Px {
  const o = new Px(w, h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = CULT_PALETTE[p.d[y * p.w + x]], X = x + p.x + ax, Y = y + p.y + ay; if (c[3] && X >= 0 && Y >= 0 && X < w && Y < h) o.d.set(c, (Y * w + X) * 4); }
  return o;
}

export type F3 = readonly [V3, V3, V3];
export const TAU = Math.PI * 2, D = Math.PI / 180;
/** Ways of its own, `f` as near forward as `u` allows. */
export const waysOf = (f: V3, u: V3): F3 => { const U = norm(u), F = norm(sub(f, mul(U, dot(f, U))), [1, 0, 0]); return [F, cross(U, F), U]; };
export const turned = (F: F3, yaw: number, pitch = 0, roll = 0): F3 => {
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const at = (v: V3): V3 => { const a: V3 = [v[0], v[1] * cr - v[2] * sr, v[1] * sr + v[2] * cr], b: V3 = [a[0] * cp - a[2] * sp, a[1], a[0] * sp + a[2] * cp]; return plus([0, 0, 0], F, b[0] * cy - b[1] * sy, b[0] * sy + b[1] * cy, b[2]); };
  return [at([1, 0, 0]), at([0, 1, 0]), at([0, 0, 1])];
};

/** One ring of a robe: its middle, how far it goes forward and to his left, how deep its folds are there (dots), what is let hang back of it. */
export interface Hoop { c: V3; u: V3; v: V3; fold: number; at: number }
/** A ROBE: hoops from his shoulders down, cloth between them in folds that begin where it is held and open to its hem; the hem worn through and torn to threads. */
export function robe(o: Figure, group: string, hoops: readonly Hoop[], how: { m: number; folds: number; seed: number; torn: number; ph: number; inside?: number; dk?: number; lag?: V3; skirt?: number; burn?: number; parts?: boolean }): void {
  const N = 72, rows: V3[][] = [], ks: number[] = [], long = hoops[hoops.length - 1].at, skirt = how.skirt ?? 0;
  const fold = (a: number, z: number): number => {
    // (no two alike: broad ones, narrow ones between, each leaning a little as it falls)
    const w = a + 0.12 * Math.sin(z * 0.16 + how.seed), k = how.folds;
    return 0.62 * Math.sin(w * k + how.seed) + 0.38 * Math.sin(w * (k + 3) + how.seed * 2.3 + 0.8 * Math.sin(how.ph * TAU + a));
  };
  for (let i = 0; i + 1 < hoops.length; i++) {
    const A = hoops[i], B = hoops[i + 1], n = Math.max(2, Math.ceil((B.at - A.at) / 1.6));
    for (let q = i ? 1 : 0; q <= n; q++) {
      const k = q / n, e = k * k * (3 - 2 * k), c = lerp3(A.c, B.c, k), u = lerp3(A.u, B.u, e), v = lerp3(A.v, B.v, e), f = A.fold + (B.fold - A.fold) * k, z = A.at + (B.at - A.at) * k, back = step(skirt, long, z);
      rows.push(Array.from({ length: N + 1 }, (_, j) => {
        const a = (j / N) * TAU, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), r = len(d), p = add(c, mul(d, 1 + (f * fold(a, z)) / Math.max(1, r)));
        return how.lag ? add(p, mul(how.lag, back * (0.55 + 0.45 * Math.max(0, -Math.cos(a))))) : p;
      }));
      ks.push(z);
    }
  }
  const s = o.piece(how.m, group, { dk: how.dk ?? 0, inside: how.inside ?? how.m, insideDk: -0.26, paint: (a, z) => {
    // (it parts before him from the waist down: its two edges, the lining between them, wider as it falls)
    const mid = Math.abs(a > 0.5 ? a - 1 : a), gap = how.parts ? 0.012 + 0.05 * step(skirt * 0.75, long, z) : 0;
    if (how.parts && z > skirt * 0.75 && mid < gap && long - z > how.torn * 0.7) return mid > gap - 0.014 ? { m: C.Cord, dk: -0.06 } : { m: C.Lining, dk: -0.2 };
    const left = long - z, w = a * 36, tear = how.torn * (0.12 + 0.88 * hash(Math.floor(w), how.seed, 3) ** 1.7), slit = Math.abs(w - Math.floor(w) - 0.5) > 0.36;
    if (left < tear * (slit ? 1.35 : 0.8)) return { gone: true };
    // (alight along its torn edge: the cult's fire eating up into the cloth)
    if (how.burn) {
      const e = noise(a * 26 + how.seed, z * 0.5 + how.ph * 9, 8), q = left - tear * (slit ? 1.35 : 0.8);
      if (q < 0.7 + 2.4 * e * how.burn) return { m: C.Flame, tone: q < 0.35 && e > 0.55 ? 4 : e > 0.5 ? 2 : 1 };
      if (q < 1.6 + 4 * e * how.burn) return { dk: -0.24 };
    }
    if (left < 1.1 + tear * 0.6) return { dk: -0.14 };
    return noise(a * 22 + how.seed, z * 0.22, 5) > 0.74 ? { dk: -0.07 } : null;
  } });
  // (from the hem up: so its outside is its outside)
  rows.reverse(); ks.reverse();
  o.net(s, rows, (i, j) => [j / N, ks[i]], { closed: true });
}

/** A SLEEVE from the shoulder to its wide mouth, which hangs under the forearm; and the bare forearm out of it. Its frame: along the forearm, up off it, across. */
export function sleeve(o: Figure, n: 'L' | 'R', sh: V3, el: V3, hand: V3, how: { m: number; up: number; mouth: number; reach: number; hang: number; lag: V3; arm: number; bare?: number; inside?: number }): F3 {
  const fore = norm(sub(hand, el), [0, 0, -1]), uparm = norm(sub(el, sh)), e1 = norm(sub([0, 0, 1], mul(fore, fore[2])), norm(cross(fore, [0, 1, 0]))), e2 = norm(cross(fore, e1)), N = 20;
  o.part = `sleeve${n}`;
  const mouth = add(el, mul(fore, how.reach)), line = [add(sh, mul(uparm, -0.8)), lerp3(sh, el, 0.35), lerp3(sh, el, 0.72), add(el, mul(uparm, 0.2)), lerp3(el, mouth, 0.5), mouth], r = [how.up * 1.02, how.up * 1.05, how.up, how.up * 1.05, (how.up + how.mouth) / 2, how.mouth];
  const rows = line.map((c, i) => {
    const t = norm(sub(line[Math.min(5, i + 1)], line[Math.max(0, i - 1)])), y = norm(cross(t, e1), e2), x = norm(cross(y, t), e1);
    return Array.from({ length: N + 1 }, (_, j) => {
      const a = (j / N) * TAU, under = Math.max(0, -Math.cos(a)) * step(2, 5, i), f = 1 + 0.07 * Math.sin(a * 5 + i * 0.9);
      return add(add(c, add(mul(x, Math.cos(a) * r[i] * f), mul(y, Math.sin(a) * r[i] * f))), add([0, 0, -under * how.hang], mul(how.lag, under * 0.4)));
    });
  });
  const s = o.piece(how.m, o.part, { inside: how.inside ?? how.m, insideDk: -0.22, paint: (a, i) => (i > 4.75 ? { dk: -0.12 } : Math.abs(i - 3) < 0.16 && Math.sin(a * TAU * 3) > 0.2 ? { dk: -0.12 } : null) });
  o.net(s, rows, (i, j) => [j / N, i], { closed: true });
  o.part = `arm${n}`;
  const a = o.piece(how.bare ?? C.Skin, o.part, { paint: (u, v) => (Math.abs(v - 0.3) < 0.07 && u > 1 ? { dk: -0.1 } : null) });
  o.tube(a, [add(el, mul(fore, 0.6)), lerp3(el, hand, 0.55), add(hand, mul(fore, -1.2))], [how.arm * 1.3, how.arm * 1.12, how.arm * 0.86], { n: 9 });
  return [fore, e1, e2];
}
/** A HAND: the palm, four fingers of two joints, a thumb. `shut` 0 open to 1 a fist; `pal`: the way its palm looks. */
export function hand(o: Figure, n: 'L' | 'R', at: V3, fore: V3, pal0: V3, shut: number, size = 1, m: number = C.Skin): void {
  o.part = `hand${n}`;
  const pal = norm(sub(pal0, mul(fore, dot(pal0, fore))), [0, 0, 1]), wide = cross(pal, fore), P = o.piece(m, o.part, {});
  o.lump(P, add(at, mul(fore, 0.5 * size)), [fore, wide, pal], [1.5 * size, 1.35 * size, 0.75 * size], { nu: 12, nv: 7 });
  for (let i = 0; i < 4; i++) {
    const w = (i - 1.5) * 0.68 * size, a = add(add(at, mul(wide, w)), mul(fore, 1.55 * size)), b1 = norm(add(mul(fore, 1 - shut * 0.75), mul(pal, shut * 1.1 + 0.12))), j = add(a, mul(b1, 1.35 * size)), b2 = norm(add(mul(fore, 0.8 - shut * 1.5), mul(pal, 0.35 + shut * 0.75))), f = o.piece(m, o.part, { dk: i % 2 ? -0.1 : 0.04 });
    o.tube(f, [a, j, add(j, mul(b2, 1.25 * size))], [0.5 * size, 0.46 * size, 0.34 * size], { n: 7 });
  }
  const t = add(at, mul(wide, 1.15 * size)), th = o.piece(m, o.part, { dk: 0.05 }), out = norm(add(mul(wide, 0.8 - shut), add(mul(fore, 0.7), mul(pal, 0.4 + shut * 0.5))));
  o.tube(th, [t, add(t, mul(out, 1.2 * size)), add(add(t, mul(out, 1.2 * size)), mul(norm(add(fore, mul(pal, shut))), 0.9 * size))], [0.55 * size, 0.5 * size, 0.36 * size], { n: 7 });
}

/** A person's face in it. */
function person(o: Figure, c: V3, F: F3, R: V3, glare: number): void {
  // --- the face, set back in the hood: a narrow old face from the brow down ---
  o.part = 'face';
  const fc = plus(c, F, R[0] * 0.1, 0, -R[2] * 0.2), w = R[1] * 0.8, h = R[2] * 0.77, front = R[0] * 0.72;
  const sk = o.piece(C.Skin, 'cowl', { dk: -0.02, paint: (a, v) => {
    const b = Math.abs(a > 0.5 ? a - 1 : a);
    // (in the hood's shade from the brow up; the hollows of his eyes; his cheeks drawn in)
    if (v > 0.42) return { dk: -0.42 };
    if (v > 0.08 && b > 0.035) return { dk: -0.36 };
    if (v < 0 && v > -0.3 && b > 0.12) return { dk: -0.1 };
    return null;
  } });
  o.lump(sk, fc, F, [front, w, h], { nu: 28, nv: 18 });
  const jaw = o.piece(C.Skin, 'cowl', { dk: 0.04 });
  o.lump(jaw, plus(fc, F, front * 0.36, 0, -h * 0.74), F, [front * 0.58, w * 0.62, h * 0.34], { nu: 16, nv: 8 });
  const nose = o.piece(C.Skin, 'cowl', { dk: 0.05 });
  o.tube(nose, [plus(fc, F, front * 0.96, 0, h * 0.26), plus(fc, F, front * 1.12, 0, -h * 0.06), plus(fc, F, front * 1.04, 0, -h * 0.2)], [0.45, 0.66, 0.72], { n: 8 });
  // (a shut mouth: one short dark line, straight; the enemy's sparks deep under the brow, slanting in)
  o.mark(jaw, plus(fc, F, front * 0.96, 0, -h * 0.56), C.Skin, 2, { n: F[0], through: 1.5, w: 2 });
  for (const y of [-1, 1]) {
    const n = norm(plus([0, 0, 0], F, 1, y * 0.75, 0)), at = plus(fc, F, front * 0.86, y * w * 0.5, h * 0.2);
    o.mark(sk, plus(at, F, -0.15, y * 0.95, 0.75), glare > 0.05 ? C.Pink : C.Void, glare > 0.5 ? 1 : 0, { n, through: 1.6 });
    o.mark(sk, at, glare > 0.05 ? C.Pink : C.Void, glare > 1.4 ? 4 : glare > 0.5 ? 3 : 1, { n, through: 1.6, eye: glare > 0.05 ? (glare > 1.4 ? 2.6 : 1.7) : undefined });
  }
}
/** A MASK OF BONE, carved as a skull's face and worn before his own: the low forehead, a brow ridge, two deep holes with his fire far back in them, the notch of the nose, the
 *  cheekbones, a row of teeth; old ivory, cracked, stained at its edge. `c` its middle, `r` its half-lengths. */
export function mask(o: Figure, c: V3, F: F3, r: V3, glare: number, group = 'cowl'): void {
  const [x, y, z] = r, m = o.piece(C.Bone, group, { dk: -0.05, inside: C.Void, paint: (a, v) => {
    const b = Math.abs(a > 0.5 ? a - 1 : a);
    if (b > 0.25) return { gone: true };
    if (v > 0.27 && v < 0.36 && b < 0.16) return { dk: 0.12 };
    if (Math.abs((a > 0.5 ? a - 1 : a) - 0.06 - 0.03 * Math.sin(v * 9)) < 0.007 && v > 0.42) return { dk: -0.32 };
    return b > 0.19 ? { dk: -0.16 } : noise(a * 20, v * 4, 6) > 0.74 ? { dk: -0.08 } : null;
  } });
  o.lump(m, c, F, [x, y, z], { nu: 34, nv: 20 });
  for (const s of [-1, 1]) {
    const k = o.piece(C.Bone, group, { dk: 0.08 });
    o.tube(k, [plus(c, F, x * 0.95, s * y * 0.24, -z * 0.18), plus(c, F, x * 0.78, s * y * 0.66, -z * 0.12), plus(c, F, x * 0.35, s * y * 0.95, 0)], [0.55, 0.7, 0.4], { n: 7 });
  }
  // (its holes, set dot by dot, so that they are whole at every turn of his head: two for the eyes, his own fire deep in them; the nose; the gaps of its teeth)
  const at = (a: number, v: number): V3 => { const r = Math.sqrt(1 - v * v); return plus(c, F, x * r * Math.cos(a), y * r * Math.sin(a), z * v); }, way = (a: number, v: number): V3 => norm(sub(at(a, v), c));
  const hole = (a: number, v: number, w: number, h: number): void => o.mark(m, at(a, v), C.Void, 0, { n: way(a, v), through: 2.4, w, h, on: C.Bone });
  for (const s of [-1, 1]) { hole(s * 0.56, 0.0, 3, 3); hole(s * 0.24, -0.74, 1, 2); }
  hole(0, -0.4, 2, 2);
  if (glare > 0.05) for (const s of [-1, 1]) o.mark(m, at(s * 0.56, 0.0), C.Flame, glare > 1.4 ? 4 : 3, { n: way(s * 0.56, 0), through: 2.4, on: C.Bone, eye: glare > 1.4 ? 2.8 : 1.9 });
}

/** THE HEAD OF ONE OF THEM: the cowl deep and heavy, its edge a thick roll of cloth, its short point hanging behind; in it, in its shade, a person: brow, nose, a shut
 *  mouth, a chin, pale skin; the enemy's two sparks where the eyes are. F: the way it looks, its left, its crown. `glare` 0: the light gone out of them. */
export function cowled(o: Figure, c: V3, F0: F3, R: V3, how: { v: number; lag: V3; ph: number; glare: number; m?: number; dk?: number; mask?: boolean; point?: number }): void {
  // (what is open of his hood is turned part of the way toward whoever looks, as October laid it, so that both his eyes are seen: four parts in five, 40 degrees at most; seen
  // from behind, not at all)
  const S = SIDES[how.v], to: V3 = [S.f[1], S.l[1], 0], flat = norm([F0[0][0], F0[0][1], 0], to), off = Math.atan2(to[1] * flat[0] - to[0] * flat[1], dot(to, flat)) / D, by = Math.max(-40, Math.min(40, off * 0.8)) * Math.max(0, Math.min(1, (110 - Math.abs(off)) / 40)), cs = Math.cos(by * D), sn = Math.sin(by * D);
  const F = F0.map((q) => [q[0] * cs - q[1] * sn, q[0] * sn + q[1] * cs, q[2]]) as unknown as F3, M = how.m ?? C.Hood;
  // (the mask tied on tipped up a little, so that from above one sees the whole of it, brow to teeth)
  if (how.mask) { const a = 26 * D, G = [add(mul(F[0], Math.cos(a)), mul(F[2], Math.sin(a))), F[1], add(mul(F[2], Math.cos(a)), mul(F[0], -Math.sin(a)))] as unknown as F3; mask(o, plus(c, F, R[0] * 0.5, 0, -R[2] * 0.12), G, [R[0] * 0.74, R[1] * 0.79, R[2] * 0.84], Math.abs(off) > 100 ? 0 : how.glare); }
  else person(o, c, F, R, how.glare);
  // --- the cowl: one heavy dome over his head and down on his shoulders, open before from his brow to under his chin ---
  o.part = 'cowl';
  const dk = how.dk ?? 0, N = 36, TOP = how.mask ? 0.8 : 0.62, LOW = how.mask ? -1.5 : -1.12, half = (z: number): number => { const k = (TOP - z) / (TOP - LOW); return k <= 0 || k >= 1 ? 0 : (how.mask ? 70 : 60) * D * Math.min(1, (k / 0.42) ** (how.mask ? 0.4 : 0.62)) * (1 - 0.3 * step(0.6, 1, k)) * Math.min(1, (1 - k) / 0.1); };
  const skin = (a: number, z: number, out = 0): V3 => {
    // (z: 1 its crown, under -1 where it lies on his breast; wider there, in heavy folds; full at the back, where it falls to its point)
    const low = step(-0.45, -1.3, z), r = Math.sqrt(Math.max(0.0004, 1 - Math.min(1, Math.max(z, -0.15) ** 2))) + 0.2 * low, back = Math.max(0, -Math.cos(a)), k = 1 + out / R[1] + 0.05 * low * Math.sin(a * 7 + 1);
    return plus(c, F, Math.cos(a) * R[0] * r * (1 + 0.18 * back) * k + 0.5 * step(0.1, 0.6, z) * step(1, 0.7, z), Math.sin(a) * R[1] * r * k, z * R[2]);
  };
  const Z = [1, 0.985, 0.94, 0.86, 0.75, 0.65, 0.58, 0.7, TOP + 0.001, TOP - 0.001, 0.5, 0.38, 0.24, 0.08, -0.1, -0.3, -0.52, -0.72, -0.9, -1.04, LOW + 0.001, LOW - 0.001, -1.24].filter((z) => z >= -1.241).sort((a, b) => a - b), sh = o.piece(M, 'cowl', { dk, noShade: how.mask, inside: C.Void, insideDk: 0, paint: (_, z) => (z < -1.12 ? { dk: -0.12 } : null) });
  o.net(sh, Z.map((z) => { const g = half(z); return Array.from({ length: N + 1 }, (_, j) => skin(g + ((TAU - 2 * g) * j) / N, z)); }), (i, j) => [j / N, Z[i]]);
  // (its edge, a thick roll of cloth round his face, lit along the top, its shadow on his brow)
  const edge = o.piece(M, 'cowl', { dk: dk + 0.09, noShade: how.mask }), E: V3[] = [], K = 13;
  for (const y of [1, -1]) for (let i = 0; i <= K; i++) { const q = y > 0 ? i / K : 1 - i / K, z = TOP - (TOP - LOW) * (0.5 - 0.5 * Math.cos(q * Math.PI)); E.push(skin(y * half(z), z, 0.05)); }
  o.tube(edge, E, E.map(() => (how.mask ? 0.62 : 0.5)), { n: 8, caps: false });
  // (its point: short, heavy cloth, down behind)
  const pt = o.piece(M, 'cowl', { dk: dk - 0.03 }), P: V3[] = [plus(c, F0, -R[0] * 0.42, 0, R[2] * 0.62)];
  for (let i = 1; i <= 4; i++) { const k = i / 4, sway = Math.sin(how.ph * TAU * 2 + i * 0.9) * 0.35 * k, g = how.point ?? 1; P.push(add(P[i - 1], add(plus([0, 0, 0], F0, (-1.75 + 0.5 * k) * g, sway, (0.35 - 2.3 * k) * g), mul(how.lag, 0.3 * k)))); }
  o.tube(pt, P, [2.6, 2.3, 1.75, 1.15, 0.5], { n: 10 });
}
