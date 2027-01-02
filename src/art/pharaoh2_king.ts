// THE PHARAOH, a dead king four heroes tall: his body, what is wound round it, his gold, his two tools. Numbers in, flat pieces out
// (pharaoh2_solid.ts paints them; tools/godot_pharaoh2.ts bakes him). Nothing of the game reads this file.
//   A CARCASS FIRST: big bones, black-brown skin drawn tight over them. THE LINEN over it, strip by strip, each a flat piece with its own edge,
//   lapping the next, crossed on the breast, worn through at elbow, knee and knuckle. THE GOLD over that. A pose (`Pose`) is where his hands and
//   feet are and how his back bends: elbows and knees find their own places, so whatever moves him later moves the whole man.
// Measures: tiles, in his own ground: x to his left, y before him, z up; turned to the screen last (Solid.yaw).
import { rnd } from './endless_splash';
import { Mat, Solid, add, at, clamp, cross, dir, dot, len, mix, mul, norm, step, sub, turned, vn } from './pharaoh2_solid';
import type { Frame, V3 } from './pharaoh2_solid';

/** How big his head is: small on so great a body. */
const HEAD = 0.88;
type Surf = (s: number, th: number) => V3;
const TAU = Math.PI * 2;

export type Hand = { p: V3; /** the way of what it holds, or of its palm's side */ side: V3; /** 0 open .. 1 shut */ curl: number; pole: V3; spread?: number; d?: V3 };
export type Foot = { p: V3; turn: number; pole?: V3; heel?: number };
export type Pose = {
  hip: V3; pelvis: [number, number, number]; chest: [number, number, number]; head: [number, number, number];
  L: Hand; R: Hand; fl: Foot; fr: Foot;
  /** what he has on: his linen whole or torn off him; his mask; his collar */
  wound: boolean; masked: boolean; jaw?: number; open?: number; kilt?: number;
  shrug?: [number, number];
  /** how far down his thighs the kilt comes, of the way to the knee */
  hem?: number;
  /** torn: his legs and hips still wound though his breast is bare */
  legs?: boolean;
};
export type Built = { pelvis: Frame; chest: Frame; head: Frame; hands: Record<'L' | 'R', Frame>; heart: V3; skull: Frame; trunk: (s: number, th: number) => V3 };

const UPPER = 1.78, FORE = 1.76, THIGH = 1.9, SHIN = 1.9;
function joint(a: V3, t: V3, l1: number, l2: number, pole: V3): [V3, V3] {
  let d = sub(t, a), l = len(d);
  const most = (l1 + l2) * 0.996;
  if (l > most) (d = mul(d, most / l)), (l = most);
  const u = mul(d, 1 / l), x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const w = norm(add(pole, u, -dot(pole, u)));
  return [add(add(a, u, x), w, h), add(a, d)];
}
/** A limb's skin from `a` to `b`: how thick along it, and what lies under it (`shape`), 0 of its way round toward `front`. */
function limb(a: V3, b: V3, front: V3, r: (s: number) => number, shape: (s: number, th: number) => number = () => 1): Surf {
  const t = norm(sub(b, a)), y = norm(add(front, t, -dot(front, t))), x = cross(y, t);
  return (s, th) => { const c = mix(a, b, s), q = r(clamp(s)) * shape(s, th); return add(add(c, y, Math.cos(th) * q), x, Math.sin(th) * q); };
}
const curve = (...k: [number, number][]) => (s: number): number => {
  if (s <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (s <= k[i][0]) { const t = (s - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * t * t * (3 - 2 * t); }
  return k[k.length - 1][1];
};
const outOf = (f: Surf, s: number, th: number): V3 => {
  const e = 0.01, n = norm(cross(sub(f(s, th + e), f(s, th - e)), sub(f(s + e, th), f(s - e, th))));
  return dot(n, sub(f(s, th), f(s, th + Math.PI))) < 0 ? mul(n, -1) : n;
};
/** ONE STRIP OF LINEN over a skin: along `way` (t 0..1 to a place on the skin), `w` wide, lapping: its one edge stands off, the other is tucked. */
function strip(o: Solid, f: Surf, way: (t: number) => [number, number], w: number, seed: number, n = 26, high = 0.07, m = Mat.Linen, low = 0.012, keep?: (t: number) => boolean): void {
  const c = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, [s, th] = way(t);
    const p = f(s, th), N0 = outOf(f, s, th);
    const [s1, t1] = way(Math.min(1, t + 0.012)), [s0, t0] = way(Math.max(0, t - 0.012));
    const T = norm(sub(f(s1, t1), f(s0, t0)));
    return { p, n: N0, x: norm(cross(N0, T)) };
  });
  const pt = (u: number, v: number, deep: number): V3 => {
    const i = Math.round(u * n), e = c[i], a = v - 0.5;
    const fray = 0.09 * (rnd(seed * 7 + i, v < 0.5 ? 1 : 2, 71) - 0.5) * (Math.abs(a) > 0.4 ? 1 : 0);
    const lift = low + (high - low) * (1 - v) ** 0.8 + 0.018 * Math.sin(v * Math.PI);
    return add(add(e.p, e.x, (a + fray) * w), e.n, lift - deep);
  };
  o.thick(n, 4, (u, v) => pt(u, v, 0), (u, v) => pt(u, v, 0.06), m, Mat.Linen, seed, keep ? (u) => keep(u) : undefined);
}
/** Strips wound round a limb, each lapping the one below it, a few laid the other way; `bare`: where they are worn through. */
function wind(o: Solid, f: Surf, long: number, s0: number, s1: number, w: number, seed: number, bare: (s: number, th: number) => boolean = () => false, n = 26, wild = 1): void {
  const pitch = (w * 0.66) / long, N = Math.round((s1 - s0) / pitch);
  for (let i = N; i >= 0; i--) {
    const h = (k: number): number => rnd(seed + i, k, 72);
    const s = s0 + ((s1 - s0) * i) / N, tilt = (0.5 + 0.35 * h(0)) * (h(1) < 0.24 ? -1 : 1) * (w / long) * 0.8 * wild, turn = h(2) * TAU;
    const way = (t: number): [number, number] => [clamp(s + tilt * Math.sin(t * TAU + 0.6) * 0.5 + 0.012 * (h(3) - 0.5), 0, 1), turn + t * TAU];
    strip(o, f, way, w * (0.9 + 0.25 * h(4)), seed * 40 + i, n, 0.05 + 0.045 * h(5) * wild, Mat.Linen, 0.012, (t) => { const [a, b] = way(t); return !bare(a, b); });
  }
}
/** A loose end, hanging straight down, a little creased. */
function loose(o: Solid, p: V3, side: V3, l: number, w: number, seed: number, out: V3 = [0, 0, 0]): void {
  const h = (k: number): number => rnd(seed, k, 73), n = 8;
  const N = norm(cross(side, [0, 0, 1]));
  const f = (u: number, v: number, d: number): V3 => {
    const torn = v > 0.25 && v < 0.75 ? 0 : 0.18 * h(4 + Math.round(v * 4));
    const q = add(add([p[0], p[1], p[2] - l * u * (1 - torn)], side, (v - 0.5) * w * (1 - 0.25 * u)), N, 0.05 * Math.sin(u * 5 + h(1) * 6) * u + 0.03 * Math.sin(v * 5 + h(2) * 5) - d);
    return add(q, out, Math.min(1, u * 3));
  };
  o.thick(n, 4, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.035), Mat.Linen, Mat.Linen, seed);
}
/** A band of gold round a limb at `s`, `l` long on it, with a row of stones in it. */
function ring(o: Solid, f: Surf, long: number, s: number, l: number, high: number, seed: number, stones = true): void {
  const rows: [number, number, number, Mat][] = stones ? [[0, 0.24, 0.05, Mat.Gold], [0.24, 0.76, 0, Mat.Lapis], [0.76, 1, 0.05, Mat.Gold]] : [[0, 1, 0.03, Mat.Gold]];
  for (const [a, b, up, m] of rows) {
    const q = (u: number, v: number, d: number): V3 => { const S = s + ((a + (b - a) * u - 0.5) * l) / long, th = v * TAU; return add(f(S, th), outOf(f, S, th), high + up + 0.03 * Math.sin(u * Math.PI) - d); };
    if (m === Mat.Lapis) for (let i = 0; i < 12; i++) o.thick(1, 2, (u, v) => q(u, (i + 0.08 + v * 0.84) / 12, 0), (u, v) => q(u, (i + 0.08 + v * 0.84) / 12, 0.08), i % 3 === 1 ? Mat.Red : Mat.Lapis, Mat.Gold, seed + i);
    o.thick(3, 24, (u, v) => q(u, v, m === Mat.Lapis ? 0.05 : 0), (u, v) => q(u, v, 0.16), Mat.Gold, Mat.Gold, seed);
  }
}

/** A HAND LIKE A SHOVEL: at the wrist `F.o`; F.z from wrist to knuckles, F.y out of its palm, F.x along what it holds. */
function hand(o: Solid, F: Frame, curl: number, thumb: 1 | -1, seed: number, wound: boolean, spread = 0): void {
  const palm = (u: number, v: number, d: number): V3 => { const w = 0.2 + 0.13 * step(0, 0.7, u); return at(F, (v - 0.5) * 2 * w, -0.11 - 0.05 * Math.sin(v * Math.PI) + d - 0.05 * curl * u, u * 0.6); };
  o.thick(5, 6, (u, v) => palm(u, v, 0), (u, v) => palm(u, v, 0.2), Mat.Skin, Mat.Skin, seed);
  o.quad(palm(0, 0, 0.2), palm(1, 0, 0.2), palm(1, 1, 0.2), palm(0, 1, 0.2), Mat.Skin, seed);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.165, L = [0.3, 0.35, 0.33, 0.26][i], fan = (i - 1.5) * spread * 0.22;
    let p = at(F, x, -0.06, 0.58), a = -0.12 + curl * 0.85;
    for (let j = 0; j < 3; j++) {
      const l = L * [1, 0.78, 0.6][j], d = norm(dir(F, fan, Math.sin(a), Math.cos(a))), q = add(p, d, l);
      o.rod(p, q, 0.088 - j * 0.013, 0.08 - j * 0.014, 5, Mat.Skin, seed + i * 7 + j, F.x);
      // (a knuckle, big and square)
      o.box(p, mul(F.x, 0.09), mul(norm(dir(F, 0, Math.cos(a), -Math.sin(a))), 0.09), mul(d, 0.055), Mat.Skin, seed + i * 9 + j);
      if (wound && j === 0 && i !== 2) o.rod(add(p, d, l * 0.35), add(p, d, l * 0.85), 0.105, 0.1, 6, Mat.Linen, seed + i * 11, F.x);
      p = q;
      a += 0.12 + curl * [0.95, 0.75, 0][j];
      if (j === 2) { const e = norm(dir(F, fan, Math.sin(a - 0.1), Math.cos(a - 0.1))); o.rod(p, add(p, e, 0.2 - 0.1 * curl), 0.062, 0.008, 4, Mat.Bone, seed + i, F.x, 0.6); }
    }
  }
  let p = at(F, thumb * 0.25, 0.02, 0.2);
  for (let j = 0; j < 3; j++) {
    const a = 0.25 + j * 0.45 * (0.3 + curl), d = norm(dir(F, thumb * (0.8 - j * 0.35 - curl * 0.55), Math.sin(a) * (0.4 + curl), 0.75)), q = add(p, d, [0.3, 0.26, 0.17][j]);
    o.rod(p, q, 0.105 - j * 0.02, j === 2 ? 0.01 : 0.09 - j * 0.02, 5, j === 2 ? Mat.Bone : Mat.Skin, seed + 50 + j, F.x);
    p = q;
  }
}

/** HIS HEADPIECE, one thing: the mask and the striped headcloth of gold and blue. `F`: middle of the head, y out of its face. `broken`: its corner gone. */
export function headpiece(o: Solid, F: Frame, broken: boolean, chest: Frame | null, late?: readonly [Frame, Frame]): void {
  const wide = (v: number): number => 0.60 * (1 - 0.4 * Math.max(0, -v - 0.05) ** 1.5) * (1 - 0.12 * Math.max(0, v - 0.4));
  const g = (x: number, z: number, cx: number, cz: number, sx: number, sz: number): number => Math.exp(-(((x - cx) / sx) ** 2) - ((z - cz) / sz) ** 2);
  const face = (U: number, V: number, d: number): V3 => {
    const a = Math.abs(U);
    let y = 0.56 * Math.sqrt(Math.max(0, 1 - (U * 0.96) ** 2)) + 0.05;
    // (brow, hollows, the long lids, the nose, the full calm mouth, the chin)
    y += 0.05 * step(0.36, 0.5, V) * (1 - step(0.6, 0.95, V)) - 0.13 * g(a, V, 0.42, 0.26, 0.24, 0.14) + 0.075 * g(a, V, 0.45, 0.23, 0.17, 0.075);
    const nose = step(0.42, -0.02, V) * (V > -0.2 ? 1 : step(-0.27, -0.2, V));
    y += (0.05 + 0.17 * nose) * Math.max(0, 1 - a / (0.13 + 0.07 * nose)) * (V < 0.5 && V > -0.27 ? 1 : 0) + 0.05 * g(a, V, 0.15, -0.16, 0.07, 0.06);
    y += 0.05 * g(a, V, 0.6, -0.06, 0.22, 0.18) - 0.05 * g(a, V, 0.55, -0.5, 0.18, 0.2);
    y += 0.12 * g(a, V, 0, -0.45, 0.28, 0.055) + 0.11 * g(a, V, 0, -0.6, 0.22, 0.06) - 0.05 * g(a, V, 0, -0.52, 0.3, 0.02);
    y += 0.09 * g(a, V, 0, -0.88, 0.22, 0.12) - 0.09 * Math.max(0, -V - 0.75);
    return at(F, U * wide(V), y - d, V * 0.72);
  };
  // (the corner that is gone: his left eye, cheek and half his mouth, its edge in straight snaps)
  const edge: [number, number][] = [[1.1, 1.05], [0.5, 0.8], [0.2, 0.62], [0.12, 0.42], [0.26, 0.2], [0.18, 0.0], [0.24, -0.16], [0.05, -0.32], [-0.06, -0.5], [0.12, -0.68], [0.45, -0.78], [1.1, -0.72], [1.1, -1.1]];
  const cut = (V: number): number => { for (let i = 1; i < edge.length; i++) if (V >= edge[i][1]) { const [a, va] = edge[i - 1], [b, vb] = edge[i]; return a + ((b - a) * (V - va)) / (vb - va || 1); } return 1.1; };
  const n0 = o.tris.length;
  o.thick(64, 72, (u, v) => face(u * 2 - 1, v * 2 - 1, 0), (u, v) => face(u * 2 - 1, v * 2 - 1, 0.12), Mat.Mask, Mat.Edge, 1, broken ? (u, v) => u * 2 - 1 < cut(v * 2 - 1) : undefined);
  for (let i = n0; i < o.tris.length; i++) { const t = o.tris[i]; if (t.m === Mat.Mask) t.uv = t.uv.map(([u, v]) => [u * 2 - 1, v * 2 - 1]); }
  // THE HEADCLOTH: a band over the brow; the dome; two wings behind the ears down to the shoulders; two pleated falls on the breast
  const pleat = 13;
  const dome = (u: number, v: number, d: number): V3 => {
    // (u: 0 at the brow's band, 1 at the nape; v: from his right ear to his left)
    const a = (v - 0.5) * Math.PI, e = u * Math.PI * 0.78 + 0.12;
    const rx = 0.74, ry = 0.66, rz = 0.36;
    const puff = 1 + 0.05 * Math.sin(u * 9);
    return at(F, Math.sin(a) * rx * puff, Math.cos(a) * Math.cos(e) * ry * puff - 0.02 - d * 0.5, 0.6 + Math.cos(a) * Math.sin(e) * rz * puff - (1 - Math.cos(a)) * 0.08 - d * 0.6);
  };
  for (let i = 0; i < pleat; i++) {
    const f = (u: number, v: number, d: number): V3 => { const q = (i + u * 1.12) / pleat; const p = dome(q, v, d); return add(p, norm(sub(p, at(F, 0, -0.1, 0.4))), 0.055 * (1 - u)); };
    o.thick(2, 22, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.09), Mat.Stripe, Mat.Gold, i + 1);
  }
  o.thick(2, 26, (u, v) => { const a = (v - 0.5) * Math.PI * 1.02; return at(F, Math.sin(a) * 0.74, Math.cos(a) * 0.68 + 0.02, 0.66 + 0.13 * u - 0.1 * (1 - Math.cos(a))); }, (u, v) => { const a = (v - 0.5) * Math.PI * 1.02; return at(F, Math.sin(a) * 0.62, Math.cos(a) * 0.56, 0.66 + 0.13 * u - 0.1 * (1 - Math.cos(a))); }, Mat.Gold, Mat.Gold, 3);
  for (const k of [-1, 1] as const) {
    // (the wing: pleats side by side, falling outward from the temple to the shoulder)
    for (let i = 0; i < 11; i++) {
      const f = (u: number, v: number, d: number): V3 => {
        const z = 0.62 - (i + u * 1.15) * 0.142, t = clamp((0.62 - z) / 1.56);
        const out = 0.72 + 0.52 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) - 0.16 * step(0.8, 1, t);
        const inn = 0.55 - 0.08 * t;
        const x = inn + (out - inn) * v;
        const y = 0.16 + 0.18 * t - 0.42 * v * v - d;
        return at(F, k * x, y + 0.05 * (1 - u), z);
      };
      o.thick(2, 8, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.13), Mat.Stripe, Mat.Gold, i + 1);
    }
    // (the fall, on his breast)
    for (let i = 0; i < 9; i++) {
      const f = (u: number, v: number, d: number): V3 => {
        const t = (i + u * 1.15) / 9, w = 0.3 - 0.1 * t;
        const p = at(F, k * (0.62 - 0.06 * t) + (v - 0.5) * 2 * w, 0.33 + 0.3 * t + 0.05 * Math.cos((v - 0.5) * 3) + 0.045 * (1 - u) - d, -0.72 - 0.74 * t);
        return p;
      };
      o.thick(2, 5, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.1), Mat.Stripe, Mat.Gold, i + 2);
    }
  }
  // (his plaited beard, gold and blue; the beetle of gold on his brow)
  for (let i = 0; i < 7; i++) { const a = at(F, 0, 0.62 + 0.025 * i, -0.72 - i * 0.13), b = at(F, 0, 0.645 + 0.025 * i, -0.72 - (i + 1.05) * 0.13); o.rod(a, b, 0.15 - i * 0.004, 0.115, 6, i % 2 ? Mat.Lapis : Mat.Gold, 80 + i * 30, F.x); }
  o.rod(at(F, 0, 0.8, -1.62), at(F, 0, 0.9, -1.74), 0.15, 0.05, 6, Mat.Gold, 85, F.x);
  scarab(o, at(F, 0, 0.72, 0.82), dir(F, 0, -0.1, 1), dir(F, 0, 1, 0.1), 0.34, Mat.Gold, 5);
  // BEHIND: the cloth over his nape and shoulders, drawn together between them into a bound tail that comes after him
  const way = (v: number): number => (v - 0.5) * Math.PI;
  const back = (u0: number, v: number, d: number): V3 => {
    const u = 1 - (1 - u0) ** 1.25, a = way(v), c = Math.cos(a), q = Math.sin(a);
    const T = at(F, q * 0.7, -0.12 - c * 0.52, 0.84 - (1 - c) * 0.22), M = at(F, q * 0.98, -0.08 - c * 0.72, 0.02 - 0.3 * c * c);
    const B = chest ? at(chest, q * 1.36, -0.34 - c * 0.66, 0.88 - 1.5 * c ** 1.4) : at(F, q * 1.12, -0.3 - 0.16 * c, -0.95 - 0.4 * c * c);
    const p = add(add(mul(T, (1 - u) * (1 - 2 * u)), M, 4 * u * (1 - u)), B, u * (2 * u - 1));
    // (out over the back of his skull)
    const q0 = add(p, F.y, d - 0.3 * c * Math.exp(-(((u - 0.24) / 0.17) ** 2)));
    return chest ? add(add(q0, chest.y, -0.12 * c * Math.exp(-(((u - 0.74) / 0.2) ** 2))), chest.z, 0.06 * Math.sin(u * 3.1)) : q0;
  };
  for (let i = 0; i < 17; i++) {
    const f = (u: number, v: number, d: number): V3 => { const p = back((i + u * 1.15) / 17.15, v, d); return add(p, norm(sub(p, at(F, 0, 0.3, (0.8 - i * 0.107)))), 0.06 * (1 - u)); };
    o.thick(2, 22, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.1), Mat.Stripe, Mat.Gold, i + 1);
  }
  if (chest) {
    // (the tail: a gold clasp, then bound round and round, thinner downward, a gold end)
    const [l1, l2] = late ?? [chest, chest], off = (p: V3): V3 => { const y = dot(sub(p, chest.o), chest.y); return y > -0.82 ? add(p, chest.y, -0.82 - y) : p; };
    const pts: V3[] = [at(chest, 0, -1.0, -0.5), off(at(l1, 0, -1.0, -1.5)), off(at(l2, 0, -0.95, -2.55))];
    const line = (t: number): V3 => add(add(mul(pts[0], (1 - t) * (1 - 2 * t)), pts[1], 4 * t * (1 - t)), pts[2], t * (2 * t - 1));
    o.rod(line(-0.03), line(0.07), 0.44, 0.38, 9, Mat.Gold, 86, chest.x);
    for (let i = 0; i < 10; i++) { const a = 0.06 + i * 0.086, r = 0.34 - i * 0.012; o.rod(line(a), line(a + 0.09), r, r - 0.045, 8, i % 2 ? Mat.Gold : Mat.Lapis, 90 + i * 30, chest.x); }
    o.rod(line(0.91), line(1.0), 0.27, 0.12, 8, Mat.Gold, 87, chest.x);
  }
}
/** Where his breast is in a pose: its frame, alone. */
export function chestOf(P: Pose): Frame {
  const pel = turned({ o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, P.hip, ...P.pelvis), half = turned(pel, at(pel, 0, 0.02, 1.0), P.chest[0] * 0.55, P.chest[1] * 0.5, P.chest[2] * 0.5);
  return turned(pel, at(half, 0, 0.05, 0.98), ...P.chest);
}

/** A SCARAB at `p`, going `fwd`, its back toward `up`, `size` long. */
export function scarab(o: Solid, p: V3, fwd: V3, up: V3, size: number, m: Mat, seed: number, legs = true): void {
  const y = norm(fwd), z = norm(add(up, y, -dot(up, y))), x = cross(y, z), F: Frame = { o: p, x, y, z };
  const s = size;
  for (const k of [-1, 1]) o.skin(5, 5, (u, v) => { const a = v * Math.PI * 0.5, b = u * Math.PI; return at(F, k * (0.02 * s + Math.sin(a) * 0.36 * s * Math.sin(b) ** 0.7), (Math.cos(b) * 0.42 - 0.12) * s, Math.cos(a) * 0.3 * s * Math.sin(b) ** 0.7); }, m, seed + k);
  o.skin(4, 6, (u, v) => { const a = (v - 0.5) * Math.PI, b = u * Math.PI; return at(F, Math.sin(a) * 0.32 * s * Math.sin(b), (0.36 + Math.cos(b) * 0.15) * s, Math.cos(a) * 0.24 * s * Math.sin(b)); }, m, seed + 5);
  if (legs) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
    const a = at(F, k * 0.28 * s, (0.25 - i * 0.26) * s, 0.05 * s), b = at(F, k * 0.56 * s, (0.42 - i * 0.36) * s, 0.12 * s), c = at(F, k * 0.7 * s, (0.5 - i * 0.48) * s, -0.02);
    o.rod(a, b, 0.05 * s, 0.04 * s, 3, m, seed); o.rod(b, c, 0.04 * s, 0.01, 3, m, seed);
  }
}

/** HIS OWN HEAD: bone, the skin gone black on it in sheets, no nose, no lips; `jaw` 0 shut .. 1 screaming. */
function skull(o: Solid, F: Frame, jaw: number, bare: boolean): void {
  const g = (x: number, z: number, cx: number, cz: number, sx: number, sz: number): number => Math.exp(-(((x - cx) / sx) ** 2) - ((z - cz) / sz) ** 2);
  const wide = (V: number): number => 0.5 * (V > 0.1 ? 1 : 1 - 0.3 * step(0.05, -0.4, V));
  // (the round of it behind and over)
  o.skin(18, 24, (u, v) => { const a = u * Math.PI, b = v * TAU; return at(F, Math.sin(a) * Math.cos(b) * 0.52, -0.12 + Math.sin(a) * Math.sin(b) * 0.6, 0.26 + Math.cos(a) * 0.5); }, Mat.Skull, 8, false, (u, v) => !(v > 0.04 && v < 0.46 && u > 0.31));
  const face = (U: number, V: number): V3 => {
    const a = Math.abs(U);
    let y = 0.46 * Math.sqrt(Math.max(0, 1 - (U * 0.98) ** 2)) - 0.16 * Math.max(0, V - 0.4);
    y += 0.1 * g(a, V, 0.42, 0.45, 0.32, 0.07) - 0.42 * g(a, V, 0.45, 0.2, 0.21, 0.15) + 0.16 * g(a, V, 0.66, -0.03, 0.2, 0.07) - 0.26 * g(a, V, 0.72, -0.3, 0.22, 0.17);
    y += 0.07 * g(a, V, 0, 0.16, 0.08, 0.08) - 0.3 * g(a, V, 0.05, -0.1, 0.1, 0.1) + 0.06 * g(a, V, 0, -0.34, 0.45, 0.08);
    return at(F, U * wide(V), y, V * 0.72);
  };
  o.skin(48, 40, (u, v) => face(u * 2 - 1, -0.46 + v * 1.22), Mat.Skull, 7);
  // THE JAW, hung from below the ears
  const J = turned(F, at(F, 0, -0.06 + 0.05 * jaw, -0.16 - 0.17 * jaw), 0.06 + jaw * 0.4);
  o.skin(24, 8, (u, v) => { const a = (u - 0.5) * Math.PI * 1.04, w = 0.36 + 0.05 * v - 0.05 * Math.cos(a), chin = 0.09 * Math.max(0, Math.cos(a) * 1.4 - 0.6) * (1 - v); return at(J, Math.sin(a) * w, Math.cos(a) * 0.48 - 0.02 + chin, -0.52 + 0.26 * v * (1 + 0.7 * Math.abs(Math.sin(a)) ** 3)); }, Mat.Skull, 9);
  o.skin(8, 6, (u, v) => at(F, (u - 0.5) * 0.6, 0.16 - 0.1 * v, -0.28 - v * (0.24 + 0.4 * jaw)), Mat.Void, 0);
  // (his teeth: long, for the gums are gone, gaps between; one lost)
  for (let i = 0; i < 7; i++) for (const up of [1, 0]) {
    if (i === 2 && !up) continue;
    const a = ((i - 3) / 3) * 0.8, w = 0.043, G = up ? F : J, l = (up ? 0.2 : 0.17) + 0.04 * rnd(i, up, 75);
    const c = up ? at(G, Math.sin(a) * 0.41, Math.cos(a) * 0.43 + 0.03, -0.33 - l / 2) : at(G, Math.sin(a) * 0.38, Math.cos(a) * 0.44 + 0.03, -0.27 + l / 2);
    const x = norm(dir(G, Math.cos(a), -Math.sin(a), 0)), y = norm(dir(G, Math.sin(a), Math.cos(a), 0));
    o.rod(add(c, G.z, up ? l / 2 : -l / 2), add(c, G.z, up ? -l / 2 : l / 2), w * 1.35, w * 0.7, 5, Mat.Bone, i * 3 + up, y, 0.8);
    void x;
  }
  for (const k of [-1, 1]) {
    // (deep in each hollow, a coal)
    const c = at(F, k * 0.225, 0.2, 0.14);
    o.skin(6, 8, (u, v) => { const a = u * Math.PI, b = v * TAU; return add(c, dir(F, Math.sin(a) * Math.cos(b) * 0.075, Math.cos(a) * 0.07, Math.sin(a) * Math.sin(b) * 0.06)); }, Mat.Hot, 5);
    o.skin(4, 8, (u, v) => { const b = v * TAU; return add(c, dir(F, Math.cos(b) * (0.06 + u * 0.075), -0.01 - 0.03 * u, Math.sin(b) * (0.05 + u * 0.06))); }, Mat.Hot, 2);
  }
  // (what linen still sticks to it, and hangs from it)
  if (bare) {
    for (let i = 0; i < 3; i++) strip(o, (s, th) => { const a = s * 1.5; return at(F, Math.sin(th) * Math.sin(a) * 0.54, -0.12 + Math.cos(th) * Math.sin(a) * 0.62, 0.26 + Math.cos(a) * 0.52); }, (t) => [0.62 + i * 0.13 + 0.12 * t, 1.5 + t * 3.2], 0.22, 600 + i, 16, 0.06);
    for (const [x, y, l] of [[0.5, -0.15, 0.9], [-0.46, -0.3, 1.1], [0.2, -0.62, 1.3]] as const) loose(o, at(F, x, y, 0.1), [0.7, 0.7, 0], l, 0.2, 610 + Math.round(x * 10));
  }
}
/** A limb with nothing left on it but bone, cords and torn skin: `two`: the forearm's and the shin's pair of bones. */
function gaunt(o: Solid, a: V3, b: V3, front: V3, fat: number, two: boolean, seed: number): void {
  const t = norm(sub(b, a)), y = norm(add(front, t, -dot(front, t))), x = cross(y, t), P = (s: number, u: number, v: number): V3 => add(add(mix(a, b, s), x, u * fat), y, v * fat);
  const shaft = curve([0, 0.86], [0.12, 0.62], [0.3, 0.42], [0.72, 0.4], [0.88, 0.6], [1, 0.78]);
  if (two) {
    o.tube([P(0, 0.34, 0), P(0.3, 0.62, 0.1), P(0.7, 0.5, 0.05), P(1, 0.3, 0)], (q) => fat * shaft(q) * 0.62, Mat.Skull, seed, y);
    o.tube([P(0, -0.34, 0), P(0.3, -0.56, -0.12), P(0.7, -0.46, 0.05), P(1, -0.3, 0)], (q) => fat * shaft(1 - q) * 0.56, Mat.Skull, seed + 1, y);
  } else o.tube([P(0, 0, 0), P(0.35, 0, 0.1), P(0.7, 0, 0.06), P(1, 0, 0)], (q) => fat * shaft(q) * 0.8, Mat.Skull, seed, y);
  // (its cords, black, drawn tight from knob to knob, thick where the flesh was)
  const cords = two ? [[0, 0.8, 1.05], [0.75, -0.5, 0.75], [-0.85, -0.35, 0.8], [0, -0.9, 0.9]] : [[0.25, 0.85, 1.3], [-0.55, 0.6, 1.1], [0.7, -0.45, 1.1], [-0.35, -0.85, 1.35]];
  cords.forEach(([u, v, k], i) => o.tube([P(-0.02, u * 0.75, v * 0.75), P(0.3, u * 1.05, v * 1.1), P(0.62, u * 0.85, v * 0.9), P(1.02, u * 0.6, v * 0.6)], (q) => fat * k * (0.16 + 0.27 * Math.exp(-(((q - 0.36) / 0.22) ** 2))), Mat.Skin, seed + 3 + i, y));
  // (skin left on it, torn: a sheath down from its upper end)
  const sheath: Surf = (s, th) => add(add(mix(a, b, s), y, Math.cos(th) * fat * (1.12 - 0.5 * s)), x, Math.sin(th) * fat * (1.12 - 0.5 * s));
  o.thick(12, 22, (u, v) => sheath(-0.02 + u * 0.62, v * TAU), (u, v) => { const p = sheath(-0.02 + u * 0.62, v * TAU); return mix(p, mix(a, b, -0.02 + u * 0.62), 0.12); }, Mat.Skin, Mat.Skin, seed + 9, (u, v) => u < 0.3 + 0.65 * vn(v * 7, seed, 89) - 0.25 * vn(v * 17, seed + 3, 90) && vn(u * 6 + seed, v * 9, 93) < 0.78);
}

/** HIM. */
export function king(o: Solid, P: Pose, late?: readonly [Frame, Frame]): Built {
  const G: Frame = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  const pel = turned(G, P.hip, ...P.pelvis);
  const mid = at(pel, 0, 0.02, 1.0);
  const half = turned(pel, mid, P.chest[0] * 0.55, P.chest[1] * 0.5, P.chest[2] * 0.5);
  const ch = turned(pel, at(half, 0, 0.05, 0.98), ...P.chest);
  const neck = at(ch, 0, 0.12, 0.98);
  const hd = turned(ch, neck, ...P.head);
  const HF: Frame = { x: mul(hd.x, HEAD), y: mul(hd.y, HEAD), z: mul(hd.z, HEAD), o: at(hd, 0, 0.32, 0.8) };
  const wound = P.wound, bare = !wound;

  // --- HIS TRUNK: a skin along his bent back ---
  const line = (s: number): V3 => { const a = add(pel.o, pel.z, -0.35), b = at(pel, 0, 0, 0.95), c = at(ch, 0, 0, -0.55), d = at(ch, 0, 0, 1.02); const t = 1 - s; return add(add(add(mul(a, t * t * t), b, 3 * t * t * s), c, 3 * t * s * s), d, s * s * s); };
  const RX = curve([0, 0.55], [0.14, 0.8], [0.36, 0.55], [0.5, 0.76], [0.72, 1.2], [0.86, 1.3], [0.95, 0.9], [1, 0.42]);
  const RY = curve([0, 0.4], [0.14, 0.58], [0.36, 0.37], [0.52, 0.62], [0.72, 0.76], [0.88, 0.62], [1, 0.34]);
  const BX = curve([0, 0.5], [0.14, 0.72], [0.24, 0.42], [0.4, 0.34], [0.5, 0.74], [0.7, 1.12], [0.86, 1.2], [0.95, 0.8], [1, 0.36]);
  const BY = curve([0, 0.36], [0.14, 0.46], [0.26, 0.26], [0.4, 0.24], [0.52, 0.6], [0.72, 0.8], [0.88, 0.6], [1, 0.3]);
  const trunk: Surf = (s, th) => {
    const k = clamp(s), c = line(s), e = step(0.1, 0.85, k);
    const x = norm(mix(pel.x, ch.x, e)), y = norm(mix(pel.y, ch.y, e));
    let r = 1;
    const sx = Math.sin(th), cy = Math.cos(th);
    // (the ribs under the skin; the belly fallen in; the breast's two plates; the backbone's knobs)
    const f = Math.max(0, cy);
    r += 0.028 * Math.cos((k + 0.05 * Math.abs(sx)) * 78) * step(0.44, 0.52, k) * (1 - step(0.76, 0.82, k)) * (bare ? 1.5 : 0.5);
    r += 0.05 * Math.exp(-(((k - 0.8) / 0.07) ** 2)) * f * (1 - Math.exp(-((sx / 0.18) ** 2)));
    r -= 0.12 * Math.exp(-(((k - 0.37) / 0.09) ** 2)) * f;
    if (cy < 0) r += 0.05 * Math.cos(k * 60) * Math.exp(-((sx / 0.16) ** 2)) * (bare ? 1.6 : 0.4);
    const q = (Math.abs(sx) ** 2.5 + Math.abs(cy) ** 2.5) ** (-1 / 2.5);
    return add(add(c, x, sx * (bare ? BX(k) : RX(k)) * r * q), y, cy * (bare ? BY(k) : RY(k)) * r * q - (bare ? 0.12 * Math.exp(-(((k - 0.36) / 0.12) ** 2)) : 0));
  };
  const opening = (s: number): number => (P.open ? P.open * 0.82 * Math.sqrt(Math.max(0, 1 - (((s - 0.655) / 0.2) ** 2))) : 0);
  o.skin(70, 72, (u, v) => trunk(u, (v - 0.5) * TAU), bare ? Mat.Hide : Mat.Resin, 11, false, P.open ? (u, v) => Math.abs((v - 0.5) * TAU) > opening(u) : undefined);
  const heart = add(line(0.66), ch.y, 0.15);
  if (P.open) ribs(o, trunk, ch, P.open, heart);
  if (wound) {
    // (rings round belly and hips; then the breast, crossed from each shoulder to the other hip, strip over strip)
    wind(o, trunk, 3.1, 0.2, 0.9, 0.4, 100, () => false, 44, 0.16);
    for (let i = 3; i >= 0; i--) for (const k of i % 2 ? [1, -1] : [-1, 1]) {
      const lap = 0.07 + 0.045 * (3 - i) + (k > 0 ? 0.02 : 0);
      strip(o, trunk, (t) => [0.99 - i * 0.085 - 0.44 * t - 0.03 * Math.sin(t * Math.PI), k * (-1.35 + 2.7 * t)], 0.4, 200 + i * 2 + (k > 0 ? 1 : 0), 26, lap + 0.05, Mat.Linen, lap);
    }
  } else if (P.legs) wind(o, trunk, 3.1, 0.18, 0.42, 0.32, 100, (s, th) => s > 0.34 + 0.1 * vn(th * 2 + 3, 1, 84), 40);
  else for (const [s, th, w, l] of [[0.3, 0.8, 0.26, 1.1], [0.27, 2.6, 0.3, 1.2], [0.4, 1.6, 0.24, 0.9], [0.9, 2.4, 0.3, 1.6], [0.86, 3.4, 0.26, 1.7]] as const) strip(o, trunk, (t) => [s + 0.05 * t, th + t * l * 1.3], w, Math.round(300 + s * 100), 16, 0.08);

  // --- HIS NECK AND HEAD ---
  const nk = limb(at(ch, 0, 0.02, 0.8), at(HF, 0, -0.16, -0.45), ch.y, () => 0.29, (s, th) => 1 + 0.12 * Math.cos(th * 6));
  o.skin(8, 20, (u, v) => nk(u, v * TAU), Mat.Skin, 12);
  if (wound) wind(o, nk, 0.9, 0.05, 0.95, 0.22, 330);
  skull(o, HF, P.jaw ?? 0, bare);
  if (P.masked) headpiece(o, HF, true, ch, late);

  // --- HIS ARMS ---
  const hands = {} as Record<'L' | 'R', Frame>;
  for (const S of ['L', 'R'] as const) {
    const k = S === 'L' ? 1 : -1, H = P[S], up = P.shrug?.[k > 0 ? 0 : 1] ?? 0;
    const sh = at(ch, k * (1.32 - 0.1 * Math.abs(up)), 0.02 + 0.1 * up, 0.52 + 0.28 * up);
    const [el, wr] = joint(sh, H.p, UPPER, FORE, H.pole);
    const bend = norm(sub(mix(sh, wr, 0.5), el));
    const upper = limb(sh, el, bend, curve([0, 0.48], [0.12, 0.54], [0.4, 0.42], [0.75, 0.31], [1, 0.29]), (s, th) => 1 + 0.14 * Math.max(0, Math.cos(th)) * Math.exp(-(((s - 0.48) / 0.2) ** 2)) + 0.1 * Math.max(0, -Math.cos(th)) * Math.exp(-(((s - 0.4) / 0.25) ** 2)) - 0.08 * Math.cos(th * 2 + 1.57) ** 2);
    const lower = limb(el, wr, bend, curve([0, 0.29], [0.12, 0.37], [0.35, 0.37], [0.8, 0.24], [1, 0.21]), (_s, th) => 1 + 0.12 * Math.cos(th * 2) - 0.09 * Math.exp(-((Math.sin(th) / 0.25) ** 2)));
    if (bare) gaunt(o, sh, el, bend, 0.33, false, 13 + k * 40), gaunt(o, el, wr, bend, 0.28, true, 113 + k * 40);
    else {
      o.skin(16, 24, (u, v) => upper(u, v * TAU), Mat.Skin, 13 + k);
      o.skin(16, 24, (u, v) => lower(u, v * TAU), Mat.Skin, 16 + k);
    }
    // (the ball of the shoulder; the elbow, three square knobs of bone under the skin)
    o.skin(9, 14, (u, v) => { const a = u * Math.PI, b = v * TAU; return add(sh, dir(ch, Math.sin(a) * Math.cos(b) * (bare ? 0.34 : 0.47), Math.sin(a) * Math.sin(b) * (bare ? 0.34 : 0.47), Math.cos(a) * (bare ? 0.33 : 0.43))); }, bare ? Mat.Hide : Mat.Resin, 19, bare);
    if (bare) {
      // (collarbone; the blade of the shoulder standing off his back; cords from the neck)
      o.tube([at(ch, k * 0.12, 0.42, 0.72), at(ch, k * 0.62, 0.5, 0.86), add(sh, ch.z, 0.32)], (t) => 0.1 + 0.03 * t, Mat.Skull, 30 + k, ch.z);
      o.thick(5, 5, (u, v) => at(ch, k * (0.35 + 0.7 * u), -0.6 - 0.06 * Math.sin(v * 3) + 0.1 * u, 0.55 - v * 1.05 * (1 - 0.65 * u)), (u, v) => at(ch, k * (0.35 + 0.7 * u), -0.5 + 0.1 * u, 0.55 - v * 1.05 * (1 - 0.65 * u)), Mat.Hide, Mat.Skin, 35 + k);
      for (let c = 0; c < 2; c++) o.tube([at(HF, k * 0.2, -0.1 + 0.2 * c, -0.35), at(ch, k * (0.35 + 0.2 * c), 0.15, 1.0), at(ch, k * (0.8 + 0.25 * c), 0.1, 0.8)], (t) => 0.09 + 0.03 * Math.sin(t * 3), Mat.Skin, 37 + c, ch.y);
    }
    const ax = norm(cross(bend, sub(wr, el)));
    for (const [a, b, r] of [[0, -0.16, 0.26], [0.2, 0.02, 0.2], [-0.2, 0.02, 0.2]] as const) o.skin(6, 8, (u, v) => { const p = u * Math.PI, q = v * TAU; return add(add(add(el, bend, b), ax, a), add(add(mul(bend, Math.cos(p)), ax, Math.sin(p) * Math.cos(q)), norm(sub(wr, el)), Math.sin(p) * Math.sin(q)), r); }, Mat.Skin, 20 + a * 10, false);
    if (wound) {
      const worn = (seed: number, side: number) => (s: number, th: number): boolean => { const d = side ? 1 - s : s; return d < 0.16 + 0.1 * vn(th * 2 + 5, seed, 76); };
      wind(o, upper, UPPER, 0.02, 0.97, 0.3, 400 + k * 30, worn(3 + k, 1));
      wind(o, lower, FORE, 0.06, 0.99, 0.27, 480 + k * 30, worn(6 + k, 0));
      loose(o, add(add(el, bend, -0.24), ax, 0.1), norm([bend[1], -bend[0], 0.001]), 0.75, 0.2, 700 + k, mul(bend, -0.08));
      loose(o, add(mix(el, wr, 0.72), [0, 0, -0.2]), norm([bend[1] + 0.1, -bend[0], 0.001]), 0.5, 0.17, 703 + k);
    } else {
      wind(o, lower, FORE, 0.6, 0.92, 0.26, 520 + k * 30, (s, th) => vn(s * 9, th * 1.2, 77) < 0.36);
      for (let i = 0; i < 3; i++) loose(o, add(mix(el, wr, 0.5 + 0.2 * i), [0, 0, -0.18]), norm([bend[1] + 0.1, -bend[0], 0.001]), 0.7 + 0.45 * rnd(i, k + 3, 94), 0.2, 720 + k * 4 + i);
      loose(o, add(sh, [0, 0, -0.3]), norm([ch.y[1], -ch.y[0], 0.001]), 1.5, 0.24, 735 + k, mul(ch.y, -0.42));
    }
    if (bare) ring(o, limb(sh, el, bend, () => 0.36), UPPER, 0.55, 0.42, 0.02, 40 + k), ring(o, limb(el, wr, bend, () => 0.29), FORE, 0.88, 0.44, 0.02, 60 + k);
    else ring(o, upper, UPPER, 0.52, 0.42, 0.12, 40 + k), ring(o, lower, FORE, 0.86, 0.5, 0.11, 60 + k);
    // (the hand: from the wrist on, as near the forearm's own way as what it holds lets it be)
    const x = norm(H.side), f = norm(sub(wr, el));
    let z = H.d ? norm(H.d) : f;
    z = norm(add(z, x, -dot(z, x)));
    const y = cross(z, x);
    const HFm: Frame = { o: add(wr, f, 0.02), x, y, z };
    hands[S] = HFm;
    hand(o, HFm, H.curl, S === 'R' ? 1 : -1, 800 + k * 100, wound, H.spread ?? 0);
  }

  // --- HIS LEGS ---
  const knees: V3[] = [];
  const legs: { th: Surf; k: number }[] = [];
  for (const [F, k] of [[P.fl, 1], [P.fr, -1]] as const) {
    const h = at(pel, k * 0.46, 0, 0.02), fy: V3 = [Math.sin(F.turn), Math.cos(F.turn), 0];
    const flat: Frame = { o: F.p, y: fy, x: [fy[1], -fy[0], 0], z: [0, 0, 1] };
    // (its heel up: turned about the ball of it)
    const T0 = turned(flat, at(flat, 0, 0.68, 0), F.heel ?? 0), A: Frame = { ...T0, o: at(T0, 0, -0.68, 0) };
    const [kn, an] = joint(h, at(A, 0, 0, 0.34), THIGH, SHIN, F.pole ?? add(fy, [k * 0.25, 0, 0]));
    knees.push(kn);
    const bend = norm(sub(kn, mix(h, an, 0.5)));
    const thigh = limb(h, kn, bend, curve([0, 0.5], [0.3, 0.47], [0.85, 0.31], [1, 0.3]), (s, th) => 1 + 0.08 * Math.cos(th * 2 + 0.6) * (1 - s));
    const shin = limb(kn, an, bend, curve([0, 0.29], [0.2, 0.33], [0.4, 0.3], [0.85, 0.18], [1, 0.2]), (s, th) => 1 + 0.16 * Math.max(0, -Math.cos(th)) * Math.exp(-(((s - 0.28) / 0.2) ** 2)) + 0.1 * Math.exp(-((Math.sin(th / 2) / 0.12) ** 2)));
    legs.push({ th: thigh, k });
    if (bare && !P.legs) gaunt(o, h, kn, bend, 0.42, false, 213 + k * 40), gaunt(o, kn, an, bend, 0.28, true, 313 + k * 40);
    else {
      o.skin(14, 22, (u, v) => thigh(u, v * TAU), Mat.Skin, 23 + k);
      o.skin(14, 22, (u, v) => shin(u, v * TAU), Mat.Skin, 26 + k);
    }
    o.skin(8, 12, (u, v) => { const a = u * Math.PI, b = v * TAU, x = norm(cross(bend, sub(an, kn))), y = norm(sub(an, kn)); return add(add(kn, bend, 0.06), add(add(mul(bend, Math.cos(a)), x, Math.sin(a) * Math.cos(b)), y, Math.sin(a) * Math.sin(b)), 0.29 + 0.02 * Math.cos(b * 4)); }, Mat.Skin, 29);
    if (wound || P.legs) {
      wind(o, thigh, THIGH, 0.3, 0.98, 0.33, 560 + k * 30, (s, th) => 1 - s < 0.1 + 0.08 * vn(th * 2 + 5, k, 78));
      wind(o, shin, SHIN, 0.05, 1, 0.3, 620 + k * 30, (s, th) => s < 0.13 + 0.12 * vn(th * 2 + 5, k + 4, 78));
      loose(o, add(add(kn, bend, 0.05), [k * 0.28, 0, -0.1]), [0.3 * k, 0.95, 0], 0.7, 0.2, 760 + k);
    } else wind(o, shin, SHIN, 0.45, 0.96, 0.27, 640 + k * 30, (s, th) => vn(s * 8, th * 1.3, 79) < 0.45);
    ring(o, shin, SHIN, 0.84, 0.3, 0.1, 90 + k, false);
    // (the foot: heel, instep, five long toes with their nails)
    const foot: Surf = (s, th) => {
      const w = 0.24 + 0.13 * step(0.25, 0.8, s), h0 = 0.5 - 0.34 * step(0.1, 0.85, s), y = -0.34 + 1.12 * s, c = Math.cos(th), q = Math.sin(th);
      const e = s < 0.16 ? Math.sqrt(Math.max(0, 1 - (1 - s / 0.16) ** 2)) : 1;
      return at(A, q * w * e, y, 0.01 + h0 * (0.5 + 0.5 * c) * (0.35 + 0.65 * e));
    };
    o.skin(14, 18, (u, v) => foot(u, v * TAU), Mat.Skin, 32);
    if (wound || P.legs) for (let i = 0; i < 5; i++) strip(o, foot, (t) => [0.2 + i * 0.13 + 0.03 * Math.sin(i * 4), (t - 0.5) * Math.PI * 1.1], 0.22, 660 + i + k * 10, 10, 0.07);
    for (let i = 0; i < 5; i++) {
      const x = k * (0.27 - i * 0.135) * -1, l = [0.36, 0.33, 0.3, 0.26, 0.22][i], r = i === 0 ? 0.1 : 0.075;
      const a = at(A, x, 0.68 - 0.03 * i, 0.12), b = at(A, x * 1.12, 0.68 + l * 0.6, 0.13), c = at(A, x * 1.15, 0.68 + l, 0.065);
      o.rod(a, b, r, r * 0.95, 5, Mat.Skin, 860 + i, A.x); o.rod(b, c, r * 0.95, r * 0.7, 5, Mat.Skin, 865 + i, A.x);
      o.rod(add(c, [0, 0, 0.03]), at(A, x * 1.17, 0.68 + l + 0.16, 0.03), r * 0.6, 0.01, 4, Mat.Bone, 870, A.x, 0.6);
    }
  }

  // --- HIS KILT OF GOLD SCALES, hung from a heavy belt, lying over his thighs ---
  if (P.kilt !== 0) {
    if (bare) o.dark = 0.12;
    const [kl, kr] = knees;
    const hem = (th: number): V3 => {
      // (its hem goes round both his thighs, held off the ground)
      const tl = mix(at(pel, 0.46, 0, 0), kl, P.hem ?? 0.62), tr = mix(at(pel, -0.46, 0, 0), kr, P.hem ?? 0.62), sx = Math.sin(th), cy = Math.cos(th);
      const side = (sx + 1) / 2, c = mix(tr, tl, step(0, 1, side)), w = 0.59 + 0.09 * Math.cos(th * 7);
      const px = norm(add(pel.x, [0, 0, 1], -pel.x[2])), py = norm(add(pel.y, [0, 0, 1], -pel.y[2]));
      return add(add(c, px, sx * w), py, cy * (w + 0.06));
    };
    const waist = (th: number): V3 => { const p = trunk(0.24, th); return add(p, norm(sub(p, line(0.24))), 0.1); };
    const skirt = (t: number, th: number, off: number): V3 => {
      const a = waist(th), b = hem(th), p = mix(a, b, t), out = norm(sub(p, mix(line(0.24), mix(kl, kr, 0.5), t * 0.8)));
      return add(p, [out[0], out[1], out[2] * 0.3], off + 0.12 * Math.sin(t * Math.PI) + 0.07 * t * Math.cos(th * 7));
    };
    const rows = 6, N = 24;
    o.skin(8, 40, (u, v) => skirt(u * 0.97, v * TAU, -0.05), bare ? Mat.Void : Mat.Resin, 33);
    for (let i = rows - 1; i >= 0; i--) for (let j = 0; j < N; j++) {
      const id = i * 50 + j, h = (q: number): number => rnd(id, q, 80);
      if (h(0) < (P.kilt ?? 0.04)) continue;
      const c = ((j + (i & 1) * 0.5) / N) * TAU, half0 = (TAU / N) * 0.53;
      const f = (u: number, v: number, d: number): V3 => {
        const tip = 0.3 * (Math.abs(v - 0.5) * 2) ** 2;
        const t = (i + 0.12 + u * (1.5 - tip)) / rows;
        return skirt(t * 1.02, c + (v - 0.5) * 2 * half0, 0.02 + 0.1 * u + 0.05 * Math.cos((v - 0.5) * 2.6) + 0.035 * h(1) - d);
      };
      o.thick(3, 4, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.05), i === 2 || i === 4 ? (h(2) < 0.9 ? Mat.Lapis : Mat.Gold) : Mat.Gold, Mat.Gold, id);
    }
    // (the belt; the long tongue of gold and stones before)
    const bf: Surf = (s, th) => { const p = trunk(0.2 + 0.1 * s, th); return add(p, norm(sub(p, line(0.2 + 0.1 * s))), 0.1); };
    o.thick(3, 48, (u, v) => add(bf(u, v * TAU), outOf(bf, u, v * TAU), 0.12 + 0.05 * Math.sin(u * Math.PI)), (u, v) => bf(u, v * TAU), Mat.Gold, Mat.Gold, 34, bare && P.pelvis[0] > 0.45 ? (_u, v) => v > 0.2 && v < 0.8 : undefined);
    for (let j = 0; j < 24; j++) if (!(bare && P.pelvis[0] > 0.45 && (j < 5 || j > 18))) o.thick(1, 2, (u, v) => { const a = ((j + 0.1 + 0.8 * v) / 24) * TAU; return add(bf(0.3 + 0.4 * u, a), outOf(bf, 0.5, a), 0.215); }, (u, v) => { const a = ((j + 0.1 + 0.8 * v) / 24) * TAU; return add(bf(0.3 + 0.4 * u, a), outOf(bf, 0.5, a), 0.12); }, j % 2 ? Mat.Lapis : Mat.Red, Mat.Gold, 900 + j);
    if ((P.kilt ?? 0.04) < 0.3) for (let i = 0; i < 9; i++) {
      const tongue = (u: number, v: number, d: number): V3 => { const t = (i + u * 0.96) / 9, w = 0.17 + 0.1 * t; const a = skirt(t * 1.12, 0, 0.2 + 0.04 * t); return add(add(a, pel.x, (v - 0.5) * 2 * w), pel.y, 0.03 * (1 - u) - d); };
      o.thick(2, 4, (u, v) => tongue(u, v, 0), (u, v) => tongue(u, v, 0.12), i % 3 === 1 ? Mat.Lapis : i % 3 === 2 ? Mat.Red : Mat.Gold, Mat.Gold, 930 + i);
    }
    // (its clasp: a beetle with its wings out)
    if ((P.kilt ?? 0.04) < 0.3) scarab(o, add(bf(0.6, 0), pel.y, 0.24), pel.z, pel.y, 0.42, Mat.Gold, 940);
  }

  o.dark = 0;

  // --- THE BROAD COLLAR, six rows, over breast and shoulders ---
  if (P.masked) {
    const col = (r: number, th: number, off: number): V3 => {
      const sx = Math.sin(th), cy = Math.cos(th), q = (Math.abs(sx) ** 2.2 + Math.abs(cy) ** 2.2) ** (-1 / 2.2);
      const wx = 0.42 + 1.02 * r, wy = (cy > 0 ? 0.42 + 0.6 * Math.sqrt(r) : 0.4 + 0.6 * Math.sqrt(r));
      const down = cy > 0 ? 0.12 + 0.7 * r ** 1.35 * (0.35 + 0.65 * cy * cy) : 0.1 + 0.62 * r ** 1.4;
      return at(ch, sx * wx * q, 0.06 + cy * wy * q + (cy > 0 ? off * 0.8 : -off * 0.8), 0.98 - down + 0.12 * r * Math.abs(sx) + off * 0.6);
    };
    const rows = 5;
    for (let i = rows - 1; i >= 0; i--) o.thick(3, 64, (u, v) => col((i + u * 1.12) / rows, v * TAU, 0.12 + 0.07 * u), (u, v) => col((i + u * 1.12) / rows, v * TAU, 0.04), Mat.Collar, Mat.Gold, i, P.masked ? (_u, v) => Math.cos(v * TAU) > -0.3 : undefined);
    for (let j = 0; j < 44; j++) {
      if (P.masked && Math.cos(((j + 0.5) / 44) * TAU) < -0.3) continue;
      const a = ((j + 0.5) / 44) * TAU, p = col(1.02, a, 0.16), q = add(p, ch.z, -0.24), out = norm(sub(q, at(ch, 0, 0, -0.1)));
      o.rod(p, add(q, out, 0.03), 0.05, 0.085, 5, j % 2 ? Mat.Gold : Mat.Lapis, 960 + j);
    }
  }
  return { pelvis: pel, chest: ch, head: HF, hands, heart, skull: HF, trunk: (s, th) => trunk(s, th) };
}

/** HIS RIBS OPEN LIKE A GATE, the breastbone split between them; behind them the curse, crawling. */
function ribs(o: Solid, trunk: Surf, ch: Frame, open: number, heart: V3): void {
  // (the burning hollow, dark at its walls)
  o.skin(24, 28, (u, v) => { const a = (v - 0.5) * 2.4, s = 0.45 + u * 0.42, p = trunk(s, a), c = trunk(s, Math.PI), k = 0.3 + 0.3 * Math.sin(u * Math.PI) * Math.cos(a * 1.2); return mix(p, c, k); }, Mat.Fire, 1);
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
    const s = 0.51 + i * 0.056, big = 1 - 0.1 * Math.abs(i - 2.4) ** 1.3;
    // (from the backbone round his side, under the skin; then loose: swung out, forward, hooked in again at its broken end)
    const pts: V3[] = [];
    for (let j = 0; j < 4; j++) { const a = k * (2.5 - j * 0.42); pts.push(add(trunk(s + 0.02 * (3 - j), a), norm(sub(trunk(s, a), trunk(s, a + Math.PI))), 0.03)); }
    const root = pts[3], away = mul(ch.x, k), lift = (i - 2.2) * 0.16 * open;
    const P = (x: number, y: number, z: number): V3 => add(add(add(root, away, x * big), ch.y, y * big), ch.z, z);
    pts.push(P(0.34 * open + 0.02, 0.5, lift * 0.5 - 0.03), P(0.5 * open - 0.05, 1.0, lift - 0.1), P(0.28 * open - 0.25, 1.42, lift * 1.1 - 0.22));
    o.tube(pts, (t) => (0.1 + 0.05 * Math.sin(t * Math.PI)) * (t > 0.92 ? 0.5 : 1), Mat.Skull, 400 + i * 10 + k, ch.z, 0.72, 8, 5);
    if (rnd(i, k + 3, 81) < 0.5) loose(o, add(pts[5], [0, 0, -0.03]), ch.x, 0.5 + 0.7 * rnd(i, k, 82), 0.15, 980 + i + k * 9);
  }
  // (scarabs: few and clear against the fire; more over the edge and down his belly)
  for (let i = 0; i < 26; i++) {
    const h = (q: number): number => rnd(i, q, 83), inn = i < 8, s = inn ? 0.5 + 0.33 * ((i * 0.382) % 1) : 0.2 + 0.36 * h(0), t = (h(1) - 0.5) * (inn ? 1.5 : 2);
    const e = trunk(s, t), out = norm(sub(e, trunk(s, t + Math.PI))), p = inn ? mix(e, trunk(s, Math.PI), 0.16 + 0.1 * h(2)) : add(e, out, 0.1);
    const a = h(3) * TAU, side = norm(cross(out, [0, 0, 1]));
    scarab(o, p, add(mul(side, Math.cos(a)), [0, 0, 1], Math.sin(a)), out, (inn ? 0.27 : 0.24) + 0.1 * h(4), Mat.Beetle, 990 + i, true);
  }
  void heart;
}

// --- HIS TWO TOOLS -----------------------------------------------------------------------------------------------------------

/** THE CROOK: from `a` (its foot) to `b` (where it begins to bend); the hook turns toward `way`. */
export function crook(o: Solid, a: V3, b: V3, way: V3, R = 1.02): V3 {
  const t = norm(sub(b, a)), w = norm(add(way, t, -dot(way, t))), l = len(sub(b, a)), side = cross(t, w);
  const n = Math.round(l / 0.26);
  for (let i = 0; i < n; i++) {
    const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n), blue = i % 3 === 1;
    o.rod(p, q, blue ? 0.115 : 0.14, blue ? 0.115 : 0.14, 7, blue ? Mat.Lapis : Mat.Gold, i * 23, side);
  }
  let p = b, end = b;
  const N = 20;
  for (let i = 0; i < N; i++) {
    const c = (i + 1) / N, a1 = c * Math.PI * 1.32, r = R * (1 - 0.12 * c);
    const q = add(add(b, w, R - Math.cos(a1) * r), t, Math.sin(a1) * r * 1.15);
    const th = 0.17 + 0.13 * Math.sin(c * Math.PI * 0.9);
    o.rod(p, q, th, th, 7, i % 3 === 1 ? Mat.Lapis : Mat.Gold, 500 + i * 23, side);
    p = q; end = q;
  }
  // (its point: a chisel of gold)
  const d = norm(add(mul(t, -1), w, -0.3));
  o.rod(end, add(end, d, 0.6), 0.26, 0.03, 5, Mat.Gold, 77, side, 0.55);
  o.rod(add(a, t, -0.12), add(a, t, 0.18), 0.1, 0.2, 7, Mat.Gold, 78, side);
  return add(end, d, 0.6);
}
/** A place on a soft line through `pts`. */
function along(pts: readonly V3[], u: number): V3 {
  const q = clamp(u, 0, 0.99999) * (pts.length - 1), i = Math.floor(q), k = q - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
  return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)) as unknown as V3;
}
/** THE FLAIL: its staff from `a` to `b`; its three chains each a way from the staff's head to where its weight hangs (`ends`, bent toward `sag`). */
export function flail(o: Solid, a: V3, b: V3, ends: readonly V3[], sag: readonly V3[], ropes?: readonly (readonly V3[])[]): void {
  const t = norm(sub(b, a)), side: V3 = Math.abs(t[2]) > 0.9 ? [1, 0, 0] : norm(cross(t, [0, 0, 1]));
  const l = len(sub(b, a)), n = Math.round(l / 0.26);
  for (let i = 0; i < n; i++) { const blue = i % 3 === 1; o.rod(mix(a, b, i / n), mix(a, b, (i + 1) / n), blue ? 0.115 : 0.14, blue ? 0.115 : 0.14, 7, blue ? Mat.Lapis : Mat.Gold, i * 23, side); }
  o.rod(add(b, t, -0.1), add(b, t, 0.24), 0.17, 0.26, 7, Mat.Gold, 79, side);
  o.rod(add(b, t, 0.24), add(b, t, 0.34), 0.26, 0.1, 7, Mat.Gold, 81, side);
  ends.forEach((e, c) => {
    const s = sag[c], ro = ropes?.[c], bez = (u: number): V3 => ro ? along(ro, u) : add(add(mul(b, (1 - u) ** 2), s, 2 * u * (1 - u)), e, u * u);
    // (its links by even lengths: long beads of gold and stone, small gaps between)
    const D = Array.from({ length: 121 }, (_, i) => bez(i / 120)), L = [0];
    for (let i = 1; i < D.length; i++) L.push(L[i - 1] + len(sub(D[i], D[i - 1])));
    const total = L[L.length - 1], N = Math.max(3, Math.round(total / 0.3));
    const by = (x: number): V3 => { let i = 1; while (i < L.length - 1 && L[i] < x) i++; const k = (x - L[i - 1]) / (L[i] - L[i - 1] || 1); return mix(D[i - 1], D[i], clamp(k)); };
    for (let i = 0; i < N; i++) {
      const p = by(((i + 0.06) / N) * total), m = by(((i + 0.5) / N) * total), q = by(((i + 0.9) / N) * total), M = [Mat.Gold, Mat.Lapis, Mat.Gold, Mat.Red][i % 4], r = 0.075 + 0.04 * (i / N);
      o.rod(p, m, r * 0.6, r * 1.25, 6, M, i * 30, side); o.rod(m, q, r * 1.25, r * 0.6, 6, M, i * 30 + 9, side);
    }
    // (the weight: a heavy drop of gold, ribbed, a ring of blue round it, its foot faceted)
    const d = norm(sub(e, by(total * 0.9)));
    o.rod(e, add(e, d, 0.16), 0.12, 0.27, 8, Mat.Gold, 82, side);
    o.rod(add(e, d, 0.16), add(e, d, 0.3), 0.3, 0.32, 8, Mat.Lapis, 83, side);
    o.rod(add(e, d, 0.3), add(e, d, 0.62), 0.35, 0.33, 8, Mat.Gold, 84, side);
    o.rod(add(e, d, 0.62), add(e, d, 0.86), 0.33, 0.1, 8, Mat.Gold, 85, side);
  });
}
/** A STRIP PULLED TIGHT from his breast (`a`, `wa` wide there along `sa`) to his fist (`b`), and what of it is loose past the fist (`tail`). */
export function pulled(o: Solid, a: V3, sa: V3, wa: number, b: V3, sb: V3, wb: number, seed: number, tail: readonly V3[] = []): void {
  const h = (k: number): number => rnd(seed, k, 85), n = 14, d = sub(b, a);
  const at2 = (u: number, v: number, dp: number): V3 => {
    const sd = norm(mix(sa, sb, step(0.2, 1, u))), w = (wa + (wb - wa) * u) * (1 + 0.12 * (rnd(seed + Math.round(u * n), v < 0.5 ? 1 : 2, 86) - 0.5)), N = norm(cross(sd, d));
    // (its folds run along it, from the fist)
    return add(add(add(a, d, u), sd, (v - 0.5) * w), N, 0.06 * Math.cos(v * 9 + h(1) * 6) * step(0, 0.5, u) - dp);
  };
  o.thick(n, 6, (u, v) => at2(u, v, 0), (u, v) => at2(u, v, 0.04), Mat.Linen, Mat.Linen, seed);
  if (tail.length) ribbon(o, [b, ...tail], sb, wb * 1.15, seed + 500);
}
/** A strip flying: along the places `pts`, flat, its end torn. */
export function ribbon(o: Solid, pts: readonly V3[], side: V3, w: number, seed: number): void {
  const n = 7 * (pts.length - 1);
  const P = (u: number): V3 => { const q = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), k = q - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)) as unknown as V3; };
  const f = (u: number, v: number, dp: number): V3 => {
    const U = u * (1 - (u > 0.9 ? 0.09 * rnd(seed, Math.round(v * 5), 87) : 0)), T = norm(sub(P(Math.min(1, U + 0.02)), P(Math.max(0, U - 0.02)))), s0 = norm(add(side, T, -dot(side, T))), N = cross(T, s0);
    const tw = 0.4 * Math.sin(U * 4 + seed), sd = add(mul(s0, Math.cos(tw)), N, Math.sin(tw));
    return add(add(P(U), sd, (v - 0.5) * w * (1 + 0.15 * (rnd(seed + Math.round(u * n), v < 0.5 ? 3 : 4, 88) - 0.5))), cross(T, sd), 0.03 * Math.cos(v * 7) - dp);
  };
  o.thick(n, 5, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.035), Mat.Linen, Mat.Linen, seed);
}
