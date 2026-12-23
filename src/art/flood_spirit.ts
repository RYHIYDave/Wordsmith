// THE FLOOD SPIRIT, the slot canyon's boss: a towering body of brown flood water, the canyon's own bands running through it, pouring
// UPWARD into itself, and carrying whatever the flood has ever taken: whole drowned trees for the bones of its arms, their roots its
// hands; a cart's wheel in its shoulder; a cow's skull where a face would be; somebody's lamp still burning deep in its chest.
//
// THIS FIRST STEP: one still, its great moment (tools/godot_canyon.ts --spirit bakes it): risen, one tree thrown up to come down, the
// other reaching for the hero. Painted as the canyon is, a line of sight to a dot, at the same size. Its own measures, tiles: right (as
// the screen has it), toward the eye, up.

import { ZPX } from './dunes';

type V3 = readonly [number, number, number];
type RGB = readonly [number, number, number];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const smooth = (t: number): number => t * t * (3 - 2 * t);
const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
const across = (f: number): number => f - Math.floor(f);
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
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
/** A limb from a to b, ra thick to rb: [how far, how far along (0..1)]. */
function limb(p: V3, a: V3, b: V3, ra: number, rb: number): [number, number] {
  const d0 = b[0] - a[0], d1 = b[1] - a[1], d2 = b[2] - a[2];
  const t = clamp(((p[0] - a[0]) * d0 + (p[1] - a[1]) * d1 + (p[2] - a[2]) * d2) / (d0 * d0 + d1 * d1 + d2 * d2));
  return [Math.hypot(p[0] - a[0] - d0 * t, p[1] - a[1] - d1 * t, p[2] - a[2] - d2 * t) - ra - (rb - ra) * t, t];
}
const egg = (p: V3, c: V3, r: V3): number => {
  const q = Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]);
  return (q - 1) * Math.min(r[0], r[1], r[2]);
};

// ---------------------------------------------------------------------------------------------------------------------------
// WHERE EVERYTHING IS

interface Arm { shoulder: V3; elbow: V3; wrist: V3; hand: V3; roots: readonly (readonly V3[])[] }
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** The roots of an arm's tree, spread and curled as fingers: `way` where the arm points, `grip` where they curl to. */
function roots(hand: V3, way: V3, grip: V3, side: V3, size: number): V3[][] {
  const out: V3[][] = [];
  const ONE = [[-1.5, 0.8, 0.5], [-1.0, 1.35, 0.7], [-0.5, 1.6, 0.85], [0.0, 1.75, 0.8], [0.5, 1.5, 0.9], [1.05, 1.35, 0.65], [1.55, 0.75, 0.55]];
  ONE.forEach(([s, len, curl], n) => {
    const at = (t: number, fork: number): V3 => {
      const wig = (0.1 + 0.16 * t) * Math.sin(t * 6.5 + n * 2.3), k = (c: number): number => hand[c] + size * (side[c] * (s * (0.3 + 0.8 * Math.sin(t * 1.9)) + wig + fork) + way[c] * (len * Math.sin(t * 1.65) + wig * 0.6) + grip[c] * curl * t * t * 1.1);
      return [k(0), k(1), k(2)];
    };
    out.push([at(0, 0), at(0.25, 0), at(0.5, 0), at(0.76, 0), at(1, 0)]);
    // (and a lesser one, forking off it)
    const w = n % 2 ? 0.34 : -0.34;
    out.push([at(0.42, 0), at(0.55, w * 0.5), at(0.66, w), at(0.78, w * 1.5), at(0.92, w * 1.8)]);
    out.push([at(0.62, 0), at(0.7, -w * 0.4), at(0.78, -w * 0.8), at(0.88, -w * 1.1), at(1.0, -w * 1.3)]);
  });
  return out;
}
const RAISED: Arm = {
  shoulder: [2.0, 0.0, 5.75], elbow: [4.0, 0.0, 6.35], wrist: [5.0, 0.3, 8.3], hand: [5.12, 0.35, 8.6],
  roots: roots([5.12, 0.35, 8.6], [0.1, 0.1, 1.05], [-0.85, 0.7, -0.15], [0.95, 0.0, -0.2], 1.2),
};
const REACHING: Arm = {
  shoulder: [-2.0, 0.3, 5.5], elbow: [-4.0, 0.6, 5.0], wrist: [-5.3, 2.3, 3.7], hand: [-5.5, 2.6, 3.45],
  roots: roots([-5.5, 2.6, 3.45], [-0.6, 0.55, -0.35], [0.15, 0.35, -0.95], [-0.45, 0.2, 0.75], 1.35),
};
export const LAMP: V3 = [0.3, 0.9, 4.05];
const SKULL: V3 = [-0.12, 1.2, 7.65];
const WHEEL: { at: V3; r: number; n: V3; a: V3; b: V3 } = (() => {
  const l = Math.hypot(-0.5, 0.8, 0.33);
  const n: V3 = [-0.5 / l, 0.8 / l, 0.33 / l];
  const m = Math.hypot(n[1], n[0]);
  const a: V3 = [n[1] / m, -n[0] / m, 0];
  const b: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  return { at: [-1.95, 1.45, 5.55] as V3, r: 1.12, n, a, b };
})();

/** What leaps up off its shoulders and out of its crown: plumes, all bent one way as it turns, each thinning to nothing. */
const STREAMS: readonly { pts: readonly V3[]; r0: number; r1: number }[] = ([
  [-2.1, 6.0, -2.9, 8.0, 0.42], [-1.35, 6.9, -1.85, 9.2, 0.44], [-0.75, 7.6, -0.75, 9.9, 0.46], [0.0, 7.8, 0.45, 10.3, 0.5], [0.75, 7.5, 1.45, 9.7, 0.46], [1.45, 6.7, 2.45, 8.75, 0.42], [2.2, 6.1, 3.2, 7.95, 0.34],
] as const).map(([r0, h0, r1, h1, wide], n) => {
  const at = (t: number): V3 => [r0 + (r1 - r0) * t + 0.34 * Math.sin(t * 4.2 + n * 0.4) * t, -0.45 + 0.35 * Math.sin(t * 3 + n), h0 + (h1 - h0) * Math.sin(t * 1.5)];
  return { pts: [at(0), at(0.25), at(0.5), at(0.75), at(1)], r0: wide, r1: 0.03 };
});

/** Its water: [how far, round (tiles across the way it runs), along (tiles the way it runs)]. */
function water(p: V3): [number, number, number] {
  const [r, f, h] = p;
  // the trunk of it, twisting as it climbs: wide where it draws the flood in, a waist, a great chest
  const cx = 0.28 * Math.sin(h * 0.75), cf = 0.15 * Math.cos(h * 0.6);
  const wide = h < 2.5 ? 1.12 + 2.7 * Math.pow(clamp(1 - h / 2.5), 2.9) : h < 5.2 ? 1.12 + 1.23 * step(2.5, 5.0, h) : 2.35 - 1.5 * step(5.2, 7.2, h);
  const deep = wide * (0.92 - 0.2 * step(2.0, 4.0, h));
  const rr = r - cx, ff = f - cf;
  const ang = Math.atan2(rr, ff);
  let d = (Math.hypot(rr / wide, ff / deep) - 1) * Math.min(wide, deep);
  d = Math.max(d, h - 7.3);
  let u = ang * 1.9 + h * 1.05 - 1.5 * Math.pow(Math.max(0, 2.9 - h), 1.75), v = h, thick = 1;
  const more = (e: number, k: number, a: number, b: number, th = 1): void => {
    if (e < d) (u = a), (v = b), (thick = th);
    d = smin(d, e, k);
  };
  more(egg(p, [0, -0.2, 7.5], [1.1, 0.9, 1.25]), 0.6, Math.atan2(r, f) * 1.4 + 3, h);
  for (const A of [RAISED, REACHING]) {
    const [e, t] = limb(p, A.shoulder, A.elbow, 1.05, 0.74);
    const turn = Math.atan2(p[2] - A.shoulder[2], p[1] - A.shoulder[1]);
    more(e, 0.75, turn * 0.8 + t * 1.5 + 7, t * 2.4);
    const half: V3 = [0, 1, 2].map((i) => A.elbow[i] + (A.wrist[i] - A.elbow[i]) * 0.62) as unknown as V3;
    const [e2, t2] = limb(p, A.elbow, half, 0.76, 0.3);
    more(t2 > 0.98 ? e2 + 0.12 : e2, 0.4, Math.atan2(p[0] - A.elbow[0], p[1] - A.elbow[1]) * 0.7 + t2 * 2 + 7, 2.4 + t2 * 2.4);
  }
  STREAMS.forEach((S, n) => {
    for (let i = 0; i < S.pts.length - 1; i++) {
      const m = S.pts.length - 1;
      const [e, t] = limb(p, S.pts[i], S.pts[i + 1], S.r0 + ((S.r1 - S.r0) * i) / m, S.r0 + ((S.r1 - S.r0) * (i + 1)) / m);
      more(e, 0.34, (r - f) * 1.6 + n * 4, (i + t) * 0.8 + n * 3, 0.75 * (1 - (i + t) / m) ** 1.2);
    }
  });
  if (d < 0.6) {
    // (it runs in ropes, never smooth)
    const a = n3(u * 3.1, v * 0.55, 3), b = n3(u * 7.5, v * 1.1, 9);
    d -= thick * ((h < 2.6 ? 0.5 : 0.36) * (a - 0.45) + 0.15 * (b - 0.5));
    // (chopped by its own wavelets; and where it leaves the floor no hem: it boils up out of the pool in heaps)
    d -= 0.17 * thick * (n3(u * 4.2, v * 3.4 + 0.8 * a, 21) - 0.5);
    if (h < 1.5) d -= (1 - h / 1.5) * (0.85 * Math.max(0, n3(r * 1.7, f * 1.7, h * 1.4 + 31) - 0.5) + 0.3 * (n3(r * 4.5, f * 4.5, h * 4) - 0.5));
  }
  return [d, u, v];
}
function bones(p: V3): number {
  let d = 9;
  for (const A of [RAISED, REACHING]) {
    const near = Math.hypot(p[0] - A.hand[0], p[1] - A.hand[1], p[2] - A.hand[2]);
    const past: V3 = [0, 1, 2].map((i) => A.elbow[i] - (A.hand[i] - A.elbow[i]) * 0.62) as unknown as V3;
    const [e, t] = limb(p, past, A.hand, 0.3, 0.42);
    const [e0] = limb(p, A.shoulder, A.elbow, 0.45, 0.5);
    d = Math.min(d, e - 0.05 * Math.sin(t * 20 + 9 * n3(p[0] * 2, p[1] * 2, p[2] * 2)), e0);
    // (its broken crown, out behind the elbow; stubs of boughs along it)
    const on = (k: number, r: number, f: number, h: number): V3 => [past[0] + (A.hand[0] - past[0]) * k + r, past[1] + (A.hand[1] - past[1]) * k + f, past[2] + (A.hand[2] - past[2]) * k + h];
    const way = A === RAISED ? 1 : -1;
    for (const [k, r, f, h, w] of [[0.02, 0.55 * way, -0.1, -0.75, 0.15], [0.05, -0.5 * way, 0.3, -0.7, 0.12], [0.12, 0.75 * way, 0.1, -0.2, 0.12], [0.7, 0.62 * way, 0.2, 0.2, 0.13], [0.8, -0.5 * way, 0.35, 0.35, 0.1]]) d = smin(d, limb(p, on(k, 0, 0, 0), on(k, r, f, h), w, w * 0.45)[0], 0.08);
    if (near < 3.4) {
      d = smin(d, near - 0.6, 0.2);
      A.roots.forEach((R, n) => {
        for (let i = 0; i < 4; i++) d = smin(d, limb(p, R[i], R[i + 1], (n % 3 ? 0.085 : 0.23) * (1 - i * 0.22), (n % 3 ? 0.085 : 0.23) * (0.78 - i * 0.22))[0], 0.08);
      });
    }
  }
  // (a snapped branch, and a fence rail, gone in with the rest)
  d = Math.min(d, limb(p, [1.3, 1.0, 5.6], [2.5, 1.9, 7.0], 0.15, 0.07)[0], limb(p, [2.0, 1.5, 6.45], [2.75, 1.5, 6.6], 0.07, 0.04)[0], limb(p, [-0.6, 1.0, 2.0], [-2.1, 1.9, 3.1], 0.13, 0.13)[0]);
  return d + 0.03 * n3(p[0] * 5, p[1] * 5, p[2] * 5);
}
function wheel(p: V3): number {
  const q: V3 = [p[0] - WHEEL.at[0], p[1] - WHEEL.at[1], p[2] - WHEEL.at[2]];
  const dt = (a: V3): number => q[0] * a[0] + q[1] * a[1] + q[2] * a[2];
  const a = dt(WHEEL.a), b = dt(WHEEL.b), c = dt(WHEEL.n);
  const l = Math.hypot(a, b);
  const rim = Math.hypot(Math.max(Math.abs(l - WHEEL.r) - 0.09, 0), Math.max(Math.abs(c) - 0.1, 0)) - 0.035;
  const hub = Math.hypot(Math.max(l - 0.2, 0), Math.max(Math.abs(c) - 0.2, 0)) - 0.04;
  const k = Math.PI / 5;
  const t = Math.atan2(b, a) + 0.2;
  const m = t - Math.round(t / k) * k;
  const gone = Math.round(t / k) === 2;
  const spoke = gone ? 9 : Math.max(Math.hypot(l * Math.sin(m), c) - 0.065, l - WHEEL.r);
  return Math.min(rim, hub, spoke);
}
/** The skull, bowed toward him: [how far, 1 where a socket's fire is]. */
function skull(p: V3): number {
  const K = 1.28;
  let r = (p[0] - SKULL[0]) / K, f = (p[1] - SKULL[1]) / K, h = (p[2] - SKULL[2]) / K;
  // (turned a little to his side, and cocked)
  const ca = Math.cos(0.3), sa = Math.sin(0.3);
  [r, f] = [r * ca + f * sa, -r * sa + f * ca];
  const cb = Math.cos(-0.1), sb = Math.sin(-0.1);
  [r, h] = [r * cb - h * sb, r * sb + h * cb];
  const q: V3 = [Math.abs(r), f, h];
  let d = egg(q, [0, 0, 0.12], [0.6, 0.5, 0.45]);
  d = smin(d, limb(q, [0, 0.28, -0.1], [0, 0.72, -1.15], 0.4, 0.25)[0], 0.12);
  d = smin(d, egg(q, [0.4, 0.3, 0.12], [0.26, 0.26, 0.2]), 0.08);
  d = Math.max(d, 0.215 - Math.hypot(q[0] - 0.4, (q[1] - 0.62) * 0.7, q[2] + 0.1));
  d = Math.max(d, 0.13 - Math.hypot((q[0] - 0.1) * 1.3, (q[1] - 0.95) * 0.8, (q[2] + 0.98) * 0.6));
  const H: V3[] = [[0.42, 0.0, 0.3], [0.95, 0.02, 0.3], [1.42, 0.12, 0.55], [1.66, 0.25, 1.05]];
  for (let i = 0; i < 3; i++) d = smin(d, limb(q, H[i], H[i + 1], 0.2 - 0.055 * i, 0.145 - 0.055 * i)[0], 0.05);
  return d * K;
}

// ---------------------------------------------------------------------------------------------------------------------------
// ITS COLOURS

const R = (s: string): RGB[] => s.split(' ').map((c) => hex('#' + c));
const SILT = R('140a18 241120 3b1c28 572a2f 763d34 97553b b87545 d59b64 efcb98 fff0d2');
const ROSE = R('140a1e 27122e 431c3c 652a48 88404e aa5a56 c87a68 e0a088 f2cab0 fff0e0');
const OCHRE = R('180b18 30161f 552526 813c2a ad5930 d07a3a e89c4e f6be72 ffdca0 fff4d4');
const VIOLET = R('100a1e 1e1330 332046 4c305c 684570 86607f a5808e c4a2a2 e0c8bc f8ece0');
const WOOD = R('100a16 20131c 382022 53312a 704835 8f6444 ad8458 c9a674 e2c89a f6e8c4');
const BONE = R('1a1226 352944 5a4a60 85747c ab9c94 cbbfae e2d9c4 f2ecda fcf8ec ffffff');
const PINKS: readonly RGB[] = ['#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0'].map(hex);
const EDGE = hex('#ff4f8a');
const INK = hex('#0e0c24');

/** The still: `w` by `h` picture pixels, its foot (the middle of it, on the floor) at (`ax`, `ay`). */
export const VIEW = { w: 760, h: 640, ax: 380, ay: 500 } as const;
/** A tile toward the eye is this far down the screen; a tile up is ZPX up. */
const RIGHT = 32 * Math.SQRT2;
const DOWN = 16 * Math.SQRT2;

export function spirit(): Uint8Array {
  const { w, h, ax, ay } = VIEW;
  const out = new Uint8Array(w * h * 4);
  const kind = new Uint8Array(w * h);
  const far = new Float32Array(w * h).fill(-99);
  const put = (i: number, c: RGB, a = 255): void => void out.set([Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2]), a], i * 4);
  const all = (p: V3): [number, number] => {
    const a = water(p)[0], b = bones(p), c = wheel(p), d = skull(p);
    const m = Math.min(a, b, c, d);
    return [m, m === a ? 1 : m === b ? 2 : m === c ? 3 : 4];
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const r = (x + 0.5 - ax) / RIGHT, s = (y + 0.5 - ay) / DOWN;
      const i = y * w + x;
      const dith = ((x ^ y) & 1) - 0.5;
      // (along the line of sight: up a tile, ZPX / DOWN toward the eye)
      const S = ZPX / DOWN, L = Math.hypot(1, S);
      let z = Math.min(11.5, (7 - s) / S);
      let k = 0;
      let p: V3 = [r, 0, 0];
      for (let n = 0; n < 200 && z > 0; n++) {
        p = [r, s + z * S, z];
        const [d, q] = all(p);
        if (d < 0.012) {
          k = q;
          break;
        }
        z -= Math.max(0.005, (d * 0.62) / L);
      }
      if (!k) {
        // THE FLOOR ROUND IT: the flood drawn in, turning, to its foot
        const l = Math.hypot(r, s), a = Math.atan2(s, r);
        if (l > 6.2) continue;
        const arm = across((a / (2 * Math.PI)) * 6 + Math.log(l + 0.3) * 2.2 + 0.6 * n3(r * 1.6, s * 1.6, 2));
        const have = 1.15 - l / 6.2 - 0.35 * n3(r * 3, s * 3, 8);
        if (arm > 0.2 + have * 0.9) continue;
        const t = 3.0 + 2.6 * (arm < 0.12 ? 1.5 : arm < 0.3 ? 0.7 : 0) - 1.4 * step(2.4, 1.6, l) + 1.6 * (n3(a * 5 + l * 2, l * 1.2, 5) - 0.5);
        const lace = Math.abs(n3(r * 2.4, s * 2.4, 51) - 0.5) + 0.4 * Math.abs(n3(r * 6, s * 6, 52) - 0.5);
        put(i, SILT[clamp(Math.floor((lace < 0.07 ? 7.2 : t - 0.5) + 0.5 + dith * 0.4), 1, 8)], 255);
        kind[i] = 9;
        continue;
      }
      const e = 0.035;
      const F = k === 1 ? (q: V3): number => water(q)[0] : k === 2 ? bones : k === 3 ? wheel : skull;
      const g = [F([p[0] + e, p[1], p[2]]) - F([p[0] - e, p[1], p[2]]), F([p[0], p[1] + e, p[2]]) - F([p[0], p[1] - e, p[2]]), F([p[0], p[1], p[2] + e]) - F([p[0], p[1], p[2] - e])];
      const l = Math.hypot(g[0], g[1], g[2]) || 1;
      const N: V3 = [g[0] / l, g[1] / l, g[2] / l];
      // (the storm's light from the upper left; the lamp's, from within and before it)
      const lit = N[0] * -0.52 + N[1] * 0.42 + N[2] * 0.74;
      const to: V3 = [LAMP[0] - p[0], LAMP[1] + 1.6 - p[1], LAMP[2] - p[2]];
      const tl = Math.hypot(to[0], to[1], to[2]);
      const warm = clamp((N[0] * to[0] + N[1] * to[1] + N[2] * to[2]) / tl) / (1 + tl * tl * 0.12);
      let c: RGB;
      if (k === 1) {
        const [, u, v] = water(p);
        const b = u * 1.5 + v * 0.12 + 1.5 * n3(p[0] * 0.5, p[1] * 0.5, p[2] * 0.4);
        const n = Math.floor(b), t = across(b);
        const m = h3(n, 4, 4);
        const ramp = m < 0.56 || (p[2] < 1.8 && m > 0.76) ? SILT : m < 0.76 ? OCHRE : m < 0.93 ? ROSE : VIOLET;
        // (ropes and threads of it, all the way it runs: up)
        const rope = n3(u * 3.1, v * 0.55, 3), thread = n3(u * 11, v * 0.8, 6);
        let q = 2.35 + 3.7 * lit + 2.3 * warm + 2.6 * (rope - 0.5) + 1.2 * (thread - 0.5) + (t < 0.1 ? -1.1 : t < 0.2 ? 0.5 : 0);
        // (FOAM: torn lace, drawn out along the way it runs, thickest where it is lit)
        const lace = Math.abs(n3(u * 4.2, v * 1.9, 41) - 0.5) + 0.35 * Math.abs(n3(u * 10, v * 5, 42) - 0.5);
        if (lace < 0.052 + 0.03 * lit) q += 3.2;
        else if (lace < 0.1) q -= 0.7;
        if (ramp === VIOLET) q = Math.min(q - 1.1, 3.6);
        // (white where it breaks: at its foot, and at the head of every plume)
        const froth = Math.max(1 - p[2] / 0.9, (p[2] - 8.0) / 1.5);
        if (froth > 0) q += 5 * froth * (n3(p[0] * 5, p[1] * 5, p[2] * 5) - 0.3);
        c = ramp[clamp(Math.floor(q + 0.5 + dith * 0.5), 0, 9)];
      } else {
        const wet = n3(p[0] * 7, p[1] * 7, p[2] * 2.5);
        if (k === 4) {
          // the fire in its sockets
          const q = Math.min(...[-1, 1].map((sd) => {
            const K = 1.28, ca = Math.cos(0.3), sa = Math.sin(0.3), cb = Math.cos(-0.1), sb = Math.sin(-0.1);
            let rr = (p[0] - SKULL[0]) / K, ff = (p[1] - SKULL[1]) / K, hh = (p[2] - SKULL[2]) / K;
            [rr, ff] = [rr * ca + ff * sa, -rr * sa + ff * ca];
            [rr, hh] = [rr * cb - hh * sb, rr * sb + hh * cb];
            return Math.hypot(rr - sd * 0.4, (ff - 0.55) * 0.5, hh + 0.1);
          }));
          c = q < 0.215 ? PINKS[clamp(Math.floor((0.225 - q) * 34 + 0.4), 0, 4)] : BONE[clamp(Math.floor(3.7 + 3.7 * lit + 1.2 * (wet - 0.5) - (n3(p[0] * 4, p[1] * 4, p[2] * 4) > 0.68 ? 1.6 : 0) + 0.5 + dith * 0.4), 0, 8)];
        } else {
          const bark = n3(p[0] * 9, p[1] * 9, p[2] * 3) > 0.62 ? -1.5 : 0;
          c = WOOD[clamp(Math.floor((k === 3 ? 3.7 : 3.2) + 4.1 * lit + 2.2 * warm + bark + 0.6 * (wet - 0.5) + 0.5 + dith * 0.4), 0, 9)];
        }
      }
      put(i, c);
      kind[i] = k;
      far[i] = p[1] + p[2] * 0.58;
    }
  // THE LAMP, deep in its chest: the water about it lit through, ring within ring; its own small frame dark against its flame
  const lx = Math.round(ax + LAMP[0] * RIGHT), ly = Math.round(ay + LAMP[1] * DOWN - LAMP[2] * ZPX);
  const GOLD = R('8a3a1c b8561e e07c28 f8a63c ffd070 fff0b8');
  for (let y = -86; y <= 86; y++)
    for (let x = -86; x <= 86; x++) {
      const i = (ly + y) * w + lx + x;
      if (kind[i] !== 1) continue;
      const wob = 1 + 0.22 * (n3((lx + x) / 9, (ly + y) / 30, 3) - 0.5) + 0.12 * Math.sin(Math.atan2(y, x) * 5);
      const q = Math.hypot(x, y * 0.86) / (76 * wob) + (((x ^ y) & 1) - 0.5) * 0.05;
      if (q >= 1) continue;
      const o = out.subarray(i * 4, i * 4 + 3);
      const br = (o[0] + o[1] + o[2]) / 3;
      const t = (1 - q) * 5.4 + (br - 110) / 95;
      if (q > 0.72) put(i, [o[0] * 1.18 + 14, o[1] * 1.06 + 6, o[2] * 0.92]);
      else put(i, GOLD[clamp(Math.floor(t), 0, 5)]);
    }
  const FRAME = ['...###...', '..#...#..', '..#...#..', '.#######.', '#########', '.#.ooo.#.', '.#.oWo.#.', '.#oWWWo#.', '.#oWWWo#.', '.#oWWWo#.', '.#.oWo.#.', '.#######.', '#########'];
  FRAME.forEach((row, b) => [...row].forEach((ch, a) => {
    for (let q = 0; q < 9; q++) {
      const x = lx + Math.round(Math.sin(b * 0.9 + 0.6) * 1.2) + (a - 4) * 3 + (q % 3) - 1, y = ly + (b - 6) * 3 + Math.floor(q / 3) - 1;
      if (ch === '#') put(y * w + x, [46, 20, 30]);
      else if (ch === 'W') put(y * w + x, [255, 252, 226]);
      else if (ch === 'o') put(y * w + x, [255, 222, 128]);
    }
  }));
  // SEAMS where one part stands before another; THE ENEMY'S EDGE round the whole of it
  const src = out.slice();
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (kind[i] && kind[i] !== 9) {
        for (const j of [i - 1, i + 1, i - w, i + w]) if (kind[j] && kind[j] !== 9 && far[j] > far[i] + 0.75) {
          put(i, [(src[i * 4] + INK[0] * 3) / 4, (src[i * 4 + 1] + INK[1] * 3) / 4, (src[i * 4 + 2] + INK[2] * 3) / 4]);
          break;
        }
      } else if (y < ay + 20) for (const j of [i - 1, i + 1, i - w, i + w]) if (kind[j] && kind[j] !== 9) {
        put(i, EDGE, kind[i] === 9 ? 255 : 190);
        break;
      }
    }
  // DROPS thrown up off it, every one going up
  for (let n = 0; n < 2600; n++) {
    const x = Math.floor(h3(n, 1, 77) * w), y = Math.floor(h3(n, 2, 77) * (ay + 30));
    const i = y * w + x;
    if (kind[i]) continue;
    let near = false;
    for (const [a, b] of [[0, 14], [-10, 8], [10, 8], [0, 30], [-16, 0], [16, 0]]) near ||= x + a > 0 && x + a < w && kind[i + a + b * w] === 1;
    if (!near && h3(n, 3, 77) > 0.05) continue;
    const len = 2 + Math.floor(h3(n, 4, 77) * 7), wd = h3(n, 5, 77) > 0.7 ? 2 : 1;
    for (let b = 0; b < len; b++) for (let a = 0; a < wd; a++) if (y - b > 0 && x + a < w && !kind[i + a - b * w]) put(i + a - b * w, SILT[b > len - 3 ? 8 : 6]);
  }
  return out;
}
