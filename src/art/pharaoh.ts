// THE MUMMY PHARAOH and the mummies of his walls, the desert's fourth floor (art/pyramid.ts is his house). A mock-up: stills only.
// Nothing of the game imports it; tools/godot_pyramid.ts bakes it.
//
// Sculpted (dev/sculpt.ts): the king is thin and twice a man's height, wound from the neck to the toes, a tall gold face with a
// crack across it and a smile that does not move; on his head the last mirror of the sun's one beam.
// HIS BANDS are ribbons in the same space as his body (`ribbon`): each a line of points and a width that turns along it, laid down
// dot by dot with its own nearness, so that they pass truly before and behind him and one another. Its inside is painted darker than
// its outside: that is what shows, UNWOUND, that there is nobody in it.
// Lengths: a picture pixel up; `f` toward where he faces, `l` to his left (the picture's right when he faces us), `u` up.

import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { toneOf } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { rnd } from './endless_splash';

export const LINEN: Ramp = ['#3b2c48', '#6f5668', '#ad8f7c', '#dfc9a0', '#fbf0d2'];
export const INSIDE: Ramp = ['#1c1430', '#2a1e3c', '#43304c', '#634a5c', '#80646a'];
export const GOLD: Ramp = ['#4e2030', '#8c4a20', '#d28a26', '#f8c846', '#fff4b4'];
export const LAPIS: Ramp = ['#12143c', '#1b2668', '#2a45a6', '#4468cc', '#86a4ec'];
export const OCHRE: Ramp = ['#3a101e', '#6c1e26', '#a6382c', '#cc5c3c', '#ea9064'];
export const MALACHITE: Ramp = ['#0e2a30', '#164c48', '#227a60', '#4aa276', '#92cc98'];

const D = Math.PI / 180;
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** A figure's own three ways, turned `yaw` degrees to its left from facing the eye. */
export function ways(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const c = Math.cos(yaw * D);
  const s = Math.sin(yaw * D);
  const F = add(mul(F0, c), mul(L0, s));
  const L = add(mul(F0, -s), mul(L0, c));
  return { F, L, P: (f, l, u) => [F[0] * f + L[0] * l, F[1] * f + L[1] * l, u] };
}
/** The joint between `a` and `b`, of limbs `la` and `lb` long, bent toward `hint`. */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  const dir = norm(ab);
  const d = Math.min(Math.hypot(...ab), la + lb - 0.5);
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  return add(add(a, mul(dir, x)), mul(norm(sub(hint, mul(dir, dot(hint, dir)))), h));
}

// ---------------------------------------------------------------------------------------------------------------------------
// A BAND OF LINEN

export interface Band {
  /** Its line, in the figure's drawn space; a smooth curve is run through them. */
  pts: readonly V3[];
  /** How wide it is (its whole width), and at its far end. */
  w: number;
  w1?: number;
  /** It begins this narrow (coming out from under a cuff). */
  w0?: number;
  /** Which way its width lies at a place along it (0..1): made square to its line. */
  across: (k: number, at: V3, along: V3) => V3;
  /** Its outside faces this way (else: whatever side is seen is its outside). */
  out?: (k: number, at: V3) => V3;
  seed?: number;
  /** Light on it beside its own. */
  lit?: number;
  /** Its end torn. */
  torn?: boolean;
}
const spline = (p: readonly V3[], t: number): V3 => {
  const n = p.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u)) as unknown as V3;
};
export function ribbon(st: Stage, b: Band): Sheet {
  const s = st.part(b.pts[0]);
  const seed = b.seed ?? 1;
  let long = 0;
  const N0 = 60 * b.pts.length;
  let was = st.at(b.pts[0]);
  for (let i = 1; i <= N0; i++) {
    const q = st.at(spline(b.pts, i / N0));
    long += Math.hypot(q[0] - was[0], q[1] - was[1]);
    was = q;
  }
  // (stepped by its length on the picture and not by its points, which lie nearer one another here than there)
  const run: number[] = [0];
  was = st.at(b.pts[0]);
  for (let i = 1; i <= N0; i++) {
    const q = st.at(spline(b.pts, i / N0));
    run.push(run[i - 1] + Math.hypot(q[0] - was[0], q[1] - was[1]) + 0.02);
    was = q;
  }
  const N = Math.max(8, Math.ceil(long * 1.8));
  let seg = 0;
  for (let i = 0; i <= N; i++) {
    const want = (i / N) * run[N0];
    while (seg < N0 - 1 && run[seg + 1] < want) seg++;
    const k = Math.min(1, (seg + (want - run[seg]) / (run[seg + 1] - run[seg])) / N0);
    const at = spline(b.pts, k);
    const along = norm(sub(spline(b.pts, Math.min(1, k + 0.004)), spline(b.pts, Math.max(0, k - 0.004))));
    let ac = b.across(k, at, along);
    ac = norm(sub(ac, mul(along, dot(ac, along))));
    let n = norm(cross(along, ac));
    const face = dot(n, st.eye);
    let inside = false;
    if (b.out) inside = dot(b.out(k, at), n) * face < 0;
    if (face < 0) n = mul(n, -1);
    const e = st.seen(n);
    const el = Math.hypot(e[0], e[1], e[2]) || 1;
    const nl = (-0.52 * e[0] - 0.62 * e[1] + 0.59 * e[2]) / el;
    let w = (b.w + ((b.w1 ?? b.w) - b.w) * k) * (b.torn && k > 0.96 ? 1 - (k - 0.96) * 12 : 1);
    if (b.w0 !== undefined && i / N < 0.16) w = b.w0 + (w - b.w0) * Math.sin(((i / N) / 0.16) * (Math.PI / 2));
    const wide = Math.max(2, Math.ceil(w * 1.9));
    const px = (i / N) * long;
    // (the folds that run across where it is pulled, and the shade of its next turn)
    const fold = rnd(Math.floor(px / 9), 3, seed) < 0.4 && px % 9 < 1.6;
    for (let j = 0; j <= wide; j++) {
      const v = (j / wide) * 2 - 1;
      if (b.torn && k > 0.97 && rnd(j >> 1, 7, seed) < (k - 0.97) * 30) continue;
      const p = add(at, mul(ac, (v * w) / 2));
      const [x, y] = st.at(p);
      let t: number = toneOf(nl + (b.lit ?? 0.12));
      if (Math.abs(v) > 0.78) t -= 1;
      else if (fold && Math.abs(v) < 0.6) t -= 1;
      else if (Math.abs(v + 0.25) < 0.14 && rnd(Math.floor(px / 23), 5, seed) < 0.6) t -= 1;
      s.put(Math.round(x), Math.round(y), (inside ? INSIDE : LINEN)[clamp(t, 0, 4)], st.near(p));
    }
  }
  return s;
}

// ---------------------------------------------------------------------------------------------------------------------------
// WOUND LINEN ON A BODY

/** A linen painter: turns of cloth, each a little up over the one below it, at a slant that differs from limb to limb. */
export const wound = (along: (h: Hit) => number, round: (h: Hit) => number, turn: number, seed: number) => (h: Hit): string | null => {
  const q = along(h) / turn + 0.42 * round(h);
  const i = Math.floor(q);
  const v = q - i;
  let t = h.tone;
  if (v < 0.2) t -= 2;
  else if (v > 0.8 && t < 4) t += 1;
  else if (rnd(i, 1, seed) < 0.3) t -= 1;
  return LINEN[clamp(t, 0, 4)];
};

export type KingPose = 'seated' | 'risen';
/** His size: all his lengths are grown by it. */
export const KING_K = 1.06;
export const KING_CANVAS = { w: 1180, h: 640, ax: 590, ay: 420 } as const;

/** HIS FACE, `at` its middle, `up` and `fwd` its ways: laid into `sc`. A mask 21 wide and 40 tall. */
export function face(sc: Sculpt, at: V3, fwd: V3, left: V3, up: V3, k: number, empty: boolean, mouth = 0, bearded = true, shut = false): void {
  const loc = (p: V3): V3 => {
    const v = sub(p, at);
    return [dot(v, fwd) / k, dot(v, left) / k, dot(v, up) / k];
  };
  const crack = (l: number, u: number): number => {
    // (from above his left brow, down across the nose, to the right side of the jaw)
    const along = [[8, 19], [4.5, 13], [6, 8.5], [1.5, 3], [2.5, -1], [-3, -6], [-2, -10], [-6.5, -16]];
    let best = 9;
    for (let i = 0; i + 1 < along.length; i++) {
      const [ax, ay] = along[i], [bx, by] = along[i + 1];
      const t = clamp(((l - ax) * (bx - ax) + (u - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
      best = Math.min(best, Math.hypot(l - ax - (bx - ax) * t, u - ay - (by - ay) * t));
    }
    return best;
  };
  const gold = sc.mat({
    ramp: GOLD,
    crease: 0.2,
    paint: (h) => {
      const [f, l, u] = loc(h.p);
      if (f < 1) return empty && f < -1 ? INSIDE[1] : null;
      const c = crack(l, u);
      if (c < 0.62) return u > 4 && u < 10 ? FLAME[4] : FLAME[3];
      if (c < 1.35) return FLAME[1];
      const a = Math.abs(l);
      // the eyes: long, painted round in lapis, burning in the dark
      const ey = 5.6 + (a - 4.6) * 0.16;
      // (closed: a lid, and its long lashes' line)
      if (shut && a > 1 && a < 10 && Math.abs(u - ey) < 3) return Math.abs(u - (ey - 1 + (a - 5) ** 2 * 0.06)) < 0.8 ? LAPIS[1] : null;
      if (a > 1.7 && a < 8 && Math.abs(u - ey) < 1.9 * Math.sqrt(Math.max(0, 1 - ((a - 4.8) / 3.3) ** 2))) return a > 3.2 && a < 6.6 && Math.abs(u - ey) < 1.05 ? (a > 4 && a < 5.7 ? FLAME[4] : FLAME[2]) : '#1c0a20';
      if (a > 1.3 && a < 10 && Math.abs(u - ey) < 2.9 * Math.sqrt(Math.max(0, 1 - ((a - 5.4) / 4.6) ** 2))) return LAPIS[1];
      if (a > 1.6 && a < 9 && Math.abs(u - (10.4 + a * 0.1 - (a - 5) ** 2 * 0.05)) < 0.75) return LAPIS[1];
      // the smile: far too wide, its corners turned up
      const sm = -9.6 + (a * a) * 0.075;
      // (the mask split open along it: he laughs)
      if (mouth > 0 && a < 7.6 && u < sm + 1 && u > sm - 7.5 * mouth * (1 - (a / 8) ** 2)) return u > sm - 0.9 && Math.floor(a / 1.5) % 2 === 0 ? GOLD[3] : u < sm - 3.4 * mouth && a < 4.5 ? FLAME[1] : '#1c0a20';
      if (a < 7.4 && Math.abs(u - sm) < (a < 5.6 ? 0.95 : 0.6)) return '#2c0c1c';
      if (a < 5.5 && u < sm && u > sm - 2.4) return GOLD[Math.max(1, h.tone - 1)];
      return null;
    },
  });
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(fwd, rf * k), mul(left, rl * k), mul(up, ru * k)];
  const P = (f: number, l: number, u: number): V3 => add(at, add(mul(fwd, f * k), add(mul(left, l * k), mul(up, u * k))));
  const cuts = [{ n: mul(fwd, -1), o: -dot(fwd, at) + (empty ? 1.5 : 6) * k }];
  sc.ell(gold, 'face', P(0, 0, 4), A(8.5, 10.4, 16), 0, { cuts });
  sc.ell(gold, 'face', P(0, 0, -7), A(8, 8.2, 13), 5 * k, { cuts });
  sc.cone(gold, 'face', P(8.4, 0, 9), P(10.2, 0, -2.4), 0.8 * k, 1.7 * k, 1.6 * k);
  for (const s of [1, -1]) sc.ell(gold, 'face', P(6.2, s * 5.4, -1.5), A(2.4, 3, 2.6), 3 * k);
  // (the plaited beard, gold and lapis)
  if (!bearded) return;
  const beard = sc.mat({ ramp: GOLD, paint: (h) => (Math.floor((loc(h.p)[2] + 60) / 2.6) % 2 ? LAPIS[clamp(h.tone, 0, 4)] : null) });
  sc.cone(beard, 'beard', P(6.6, 0, -19), P(9.5, 0, -36), 2.1 * k, 2.8 * k, 0);
}

/** A hand of gold, its long fingers `open` (0 a fist round a band, 1 spread); its wrist at `w`, pointing `to`, its palm facing `palm`. */
export function hand(sc: Sculpt, mat: number, name: string, w: V3, to: V3, palm: V3, open: number, thumb: 1 | -1, k: number): V3 {
  const d = norm(to);
  const n = norm(sub(palm, mul(d, dot(palm, d))));
  const side = cross(d, n);
  const at = (a: number, b: number, c: number): V3 => add(w, add(mul(d, a * k), add(mul(side, b * k), mul(n, c * k))));
  sc.ell(mat, name, at(4.2, 0, 0), [mul(d, 5.4 * k), mul(side, 3.7 * k), mul(n, 1.9 * k)], 0);
  const curl = (1 - open) * 1;
  for (let i = 0; i < 4; i++) {
    const b = (i - 1.5) * 1.9;
    const spread = (i - 1.5) * 1.5 * open;
    const k1 = at(8.4, b, 0.2);
    const k2 = at(8.4 + 5 * (1 - curl * 0.75), b + spread * 0.7, 0.6 + 4.4 * curl);
    const k3 = at(8.4 + 10 - 9 * curl - Math.abs(i - 1.3) * 0.8, b + spread * 1.7, 1.6 + 4.6 * curl);
    sc.cone(mat, `${name}${i}`, k1, k2, 1.15 * k, 1.0 * k, 0.8);
    sc.cone(mat, `${name}${i}`, k2, k3, 1.0 * k, 0.6 * k, 0.4);
  }
  sc.cone(mat, `${name}t`, at(2.4, thumb * 3, 0.4), at(6.4, thumb * (4.2 + 2.4 * open), 2.8), 1.35 * k, 1.0 * k, 0.8);
  sc.cone(mat, `${name}t`, at(6.4, thumb * (4.2 + 2.4 * open), 2.8), at(9.6, thumb * (3.4 + 3.4 * open), 4), 1.0 * k, 0.65 * k, 0.4);
  return at(6, 0, 2.4);
}

/** THE LAST MIRROR: the disc on his head, held in a gold cradle. */
export function sunDisc(sc: Sculpt, at: V3, fwd: V3, left: V3, up: V3, k: number): void {
  const bronze = sc.mat({
    ramp: ['#6a3018', '#b86a20', '#f6c04a', '#fff0b0', '#fffdf0'],
    paint: (h) => {
      const v = sub(h.p, at);
      const r = Math.hypot(dot(v, left), dot(v, up)) / k;
      return r > 10.6 ? GOLD[2] : r > 9.6 ? GOLD[1] : r < 6.5 ? '#fffdf0' : '#fff0b0';
    },
  });
  sc.ell(bronze, 'disc', at, [mul(fwd, 1.7 * k), mul(left, 12.4 * k), mul(up, 12.4 * k)], 0);
}

/** THE KING, wound. `yaw` 0 faces the eye. */
export function sculptKing(pose: KingPose, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = KING_CANVAS, rim: string | null = null, k = KING_K, shut = false): Drawn {
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(yaw);
  const P = (f: number, l: number, u: number): V3 => P0(f * k, l * k, u * k);
  const loc = (p: V3): V3 => [dot(p, F) / k, dot(p, L) / k, p[2] / k];
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf * k), mul(L, rl * k), [0, 0, ru * k]];
  const up = pose === 'risen';

  // where his joints are
  const hipU = up ? 66 : 40;
  const hipF = up ? 0 : -9;
  const chest: V3 = up ? [11, 2, 104] : [-7, 0, 82];
  const neck: V3 = [chest[0] + 1, 0, chest[2] + 15];
  const head: V3 = [neck[0] + (up ? 7 : 2), 0, neck[2] + 26];
  const sh = (s: number): V3 => P(chest[0], s * 19, chest[2] + 7 + (up ? (s > 0 ? -2 : 5) : 0));

  const linen = sc.mat({ ramp: LINEN, crease: 0.4, paint: wound((h) => loc(h.p)[2], (h) => Math.atan2(loc(h.p)[1], loc(h.p)[0] + 14) * 0.9, 5.6, 11) });
  const limb = (a: V3, b: V3, seed: number): number => {
    const d = norm(sub(b, a));
    const ref = norm(cross(d, Math.abs(d[2]) > 0.8 ? L : [0, 0, 1]));
    const o = cross(d, ref);
    return sc.mat({ ramp: LINEN, crease: 0.35, paint: wound((h) => dot(sub(h.p, a), d) / k, (h) => Math.atan2(dot(sub(h.p, a), ref), dot(sub(h.p, a), o)) / Math.PI, 4.8, seed) });
  };
  const gold = sc.mat({ ramp: GOLD, crease: 0.3 });

  // THE TRUNK: a cage of ribs and no belly
  sc.ell(linen, 'body', P(hipF, 0, hipU + 2), A(6.8, 10.6, 8), 4);
  sc.cone(linen, 'body', P(hipF, 0, hipU + 4), P(chest[0] - 1.5, 0, chest[2] - 13), 5.6 * k, 6.4 * k, 6 * k);
  sc.ell(linen, 'body', P(chest[0], 0, chest[2] - 3), A(8.6, 13, 14.5), 7 * k);
  sc.cone(linen, 'body', P(chest[0], -15.5, chest[2] + (up ? 11 : 7)), P(chest[0], 15.5, chest[2] + (up ? 6 : 7)), 4.6 * k, 4.6 * k, 7 * k);
  sc.cone(linen, 'neck', P(neck[0], 0, neck[2] - 6), P(head[0] - 1.5, 0, head[2] - 16), 4.1 * k, 3.6 * k, 4 * k);

  // THE COLLAR: rows of the four colours, lying on his shoulders
  const collar = sc.mat({
    ramp: GOLD,
    crease: 0.2,
    paint: (h) => {
      const [f, l, u] = loc(h.p);
      const r = Math.hypot(l * 0.9, (u - neck[2]) * 1.15, (f - neck[0]) * 0.8);
      const i = Math.floor(r / 3.1);
      const v = r / 3.1 - i;
      if (v < 0.26) return GOLD[clamp(h.tone, 1, 4)];
      const rr = [GOLD, LAPIS, OCHRE, LAPIS, MALACHITE, LAPIS, GOLD][i % 7];
      const a = Math.atan2(l, neck[2] - u + 3);
      if (i % 2 === 0 && Math.floor(a * r * 0.42 + 40) % 2) return GOLD[clamp(h.tone, 1, 4)];
      return rr[clamp(h.tone, 1, 4)];
    },
  });
  sc.ell(collar, 'collar', P(chest[0] + 2.6, 0, chest[2] + 6.5), A(9, 18.5, 10.5), 0);
  // THE BELT, and the long front piece of it
  const belt = sc.mat({ ramp: GOLD, paint: (h) => (Math.floor((loc(h.p)[1] + 60) / 3) % 3 === 0 ? LAPIS[clamp(h.tone, 1, 3)] : null) });
  sc.ell(belt, 'belt', P(hipF + 0.4, 0, hipU + 8), A(7.8, 9.6, 2.6), 0);

  // HIS LEGS
  const lt = up ? 38 : 36;
  const ls = up ? 38 : 36;
  for (const s of [1, -1] as const) {
    const hip = P(hipF, s * 6.4, hipU);
    const ank = up ? (s > 0 ? P(27, 17, 4.4) : P(-18, -19, 4.4)) : P(24, s * 11, 4.4);
    const knee = bend(hip, ank, lt * k, ls * k, add(mul(F, 1), mul(L, s * 0.22)));
    sc.cone(limb(hip, knee, 20 + s), `leg${s}`, hip, knee, 5.2 * k, 3.7 * k, 2);
    sc.cone(limb(knee, ank, 30 + s), `leg${s}`, knee, ank, 3.9 * k, 2.7 * k, 1);
    const toe = add(ank, add(mul(F, 11 * k), add(mul(L, s * 3 * k), [0, 0, -2 * k])));
    sc.cone(gold, `foot${s}`, add(ank, [0, 0, -1.6 * k]), toe, 2.9 * k, 2 * k, 1);
    const cuffA = lerp3(knee, ank, 0.8), cuffB = lerp3(knee, ank, 0.93);
    sc.cone(gold, `anklet${s}`, cuffA, cuffB, 3.7 * k, 3.7 * k, 0);
  }

  // HIS KILT: pleated, down to the knee, a gold hem
  const lowU = up ? hipU - 27 : hipU - 9;
  const kilt = sc.mat({
    ramp: LINEN,
    crease: 0.3,
    paint: (h) => {
      const [f, l, u] = loc(h.p);
      if (up ? u < lowU + 4 + Math.abs(l) * 0.12 : f > 24) return (Math.floor((l + 60) / 3.2) % 3 === 0 ? LAPIS : GOLD)[clamp(h.tone, 1, 4)];
      const q = (up ? l / (0.55 + (hipU + 6 - u) * 0.016) : l) / 3 + 40;
      return q - Math.floor(q) < 0.3 ? LINEN[clamp(h.tone - 2, 0, 4)] : null;
    },
  });
  if (up) {
    const cut = [{ n: [0, 0, -1] as V3, o: -lowU * k }];
    // (one broad skirt of cloth, drawn tight between his spread knees: nothing hangs before him)
    for (const q of [-1, -0.5, 0, 0.5, 1]) sc.cone(kilt, 'kilt', P(hipF, q * 3, hipU + 4), P(hipF + 5 + q * 11, q * 13, lowU - 8), 8.4 * k, 9 * k, 8 * k, { cuts: cut });
  } else sc.box(kilt, 'kilt', P(9, 0, hipU + 3), [mul(norm(add(F, [0, 0, 0.06])), 18.5 * k), mul(L, 16.5 * k), [0, 0, 6.4 * k]], 5 * k, 0);

  // HIS ARMS: far too long
  const hands: { at: V3; wrist: V3; elbow: V3 }[] = [];
  for (const s of [-1, 1] as const) {
    const a = sh(s);
    // (risen: his right hand flung up and back, the whip's end of it over his head; his left thrust out and down at the hero)
    const w = up ? (s < 0 ? P(2, -45, 158) : P(56, 40, 92)) : P(9, s * 27, 52);
    const la = 34 * k, lb = 35 * k;
    const hint: V3 = up ? (s < 0 ? add(mul(L, -1), [0, 0, -0.5]) : add(mul(L, 0.8), [0, 0, -0.9])) : add(mul(L, s * 0.9), add(mul(F, -0.7), [0, 0, 0]));
    const e = bend(a, w, la, lb, hint);
    const ww = add(e, mul(norm(sub(w, e)), Math.min(lb, Math.hypot(...sub(w, e)))));
    sc.ell(gold, `pad${s}`, add(a, [0, 0, 1.5 * k]), A(5.6, 6.2, 4.6), 0);
    sc.cone(limb(a, e, 40 + s), `arm${s}`, a, e, 3.9 * k, 3.1 * k, 1);
    sc.cone(limb(e, ww, 50 + s), `arm${s}`, e, ww, 3.2 * k, 2.4 * k, 1);
    sc.cone(gold, `cuff${s}`, lerp3(e, ww, 0.62), lerp3(e, ww, 0.9), 3.7 * k, 3.3 * k, 0);
    const to = up ? (s < 0 ? norm(add(add(sub(ww, e), mul(L, 6)), [0, 0, 8])) : norm(sub(ww, e))) : norm(add(mul(F, 1), [0, 0, -0.55]));
    const palm: V3 = up ? (s < 0 ? norm(add(F, mul(L, 0.6))) : norm(add([0, 0, -0.6], add(mul(F, 0.5), mul(L, -0.7))))) : [0, 0, -1];
    hands.push({ at: hand(sc, gold, `hand${s}`, ww, to, palm, up ? (s < 0 ? 0.12 : 0.85) : 0.75, s < 0 ? 1 : -1, k * (up ? 1.25 : 1.1)), wrist: ww, elbow: e });
  }

  // HIS HEAD: the striped cloth, the face, the disc
  const tip = up ? 7 : 0;
  const hu = norm(add([0, 0, 1], mul(F, Math.tan(-tip * D) * -1)));
  const hf = norm(sub(F, mul(hu, dot(F, hu))));
  const H = P(head[0], 0, head[2]);
  const h3 = (f: number, l: number, u: number): V3 => add(H, add(mul(hf, f * k), add(mul(L, l * k), mul(hu, u * k))));
  const hood = sc.mat({
    ramp: LAPIS,
    crease: 0.25,
    paint: (h) => {
      const v = sub(h.p, H);
      const u = dot(v, hu) / k;
      const l = Math.abs(dot(v, L) / k);
      const q = (u > 6 ? u * 0.55 + l * 0.9 : u + l * 0.35) / 3.5;
      return q - Math.floor(q) < 0.46 ? GOLD[clamp(h.tone, 1, 4)] : null;
    },
  });
  sc.ell(hood, 'hood', h3(-4, 0, 9), [mul(hf, 11 * k), mul(L, 13.5 * k), mul(hu, 16 * k)], 0);
  for (const s of [1, -1]) {
    sc.tri(hood, 'hood', h3(-3, s * 9, 18), h3(-4, s * 21, -17), h3(-2, s * 8, -17), 2.4 * k, 4);
    sc.box(hood, `lap${s}`, h3(5, s * 11, -26), [mul(hf, 1.7 * k), mul(L, 3.7 * k), mul(hu, 11 * k)], 1.2, 2);
  }
  sc.cone(gold, 'brow', h3(4.6, -11, 15.5), h3(4.6, 11, 15.5), 1.7 * k, 1.7 * k, 0);
  sc.cone(gold, 'brow', h3(6.4, 0, 16), h3(9.5, 0, 22), 1.5 * k, 1.0 * k, 1);
  face(sc, h3(4, 0, -1), hf, L, hu, k, false, 0, true, shut);
  for (const s of [1, -1]) {
    sc.cone(gold, 'horn', h3(-1, s * 4, 24), h3(-1, s * 12.5, 30), 1.8 * k, 1.6 * k, 1);
    sc.cone(gold, 'horn', h3(-1, s * 12.5, 30), h3(-1, s * 15.5, 41), 1.6 * k, 1.1 * k, 1.4);
    sc.cone(gold, 'horn', h3(-1, s * 15.5, 41), h3(-1, s * 13, 53), 1.1 * k, 0.5 * k, 1);
  }
  sunDisc(sc, h3(0, 0, 38), hf, L, hu, k);

  // THE BANDS
  const E = (st: Stage): void => {
    const B = (pts: V3[], w: number, seed: number, turnA = 0, turns = 0, w1 = w, w0?: number): void => {
      ribbon(st, { pts, w, w1, w0, seed, torn: true, across: (q, _at, al) => {
        const n0 = norm(cross(al, st.eye));
        const t = turnA + turns * Math.PI * 2 * q;
        return add(mul(n0, Math.cos(t)), mul(st.eye, Math.sin(t)));
      } });
    };
    if (!up) {
      // (from his elbows, his waist and his knees, down over the steps and out over the floor: they lie still)
      const G = -30; // the floor, below the top step he sits on
      for (const m of [1, -1]) {
        const s = m;
        B([P(2, s * 24, 60), P(6, s * 33, 52), P(10, s * 36, 30), P(16, s * 37, 10), P(30, s * 40, 0.5), P(44, s * 45, -9), P(60, s * 52, -14), P(74, s * 62, G + 9), P(94, s * 86, G + 1), P(104, s * 124, G + 1), P(82, s * 166, G + 1), P(40, s * (s > 0 ? 196 : 214), G + 1), P(s > 0 ? -10 : 20, s * (s > 0 ? 232 : 262), G + 1)], 13, 3 + s, 0.25 * s, 0.25 * s, 10);
      }
      for (const m of [1, -1]) B([P(-6, m * 26, 66), P(0, m * 44, 58), P(8, m * 54, 30), P(12, m * 60, 4), P(20, m * 70, -12), P(28, m * 86, G + 4), P(40, m * 120, G + 1), P(34, m * 164, G + 1), P(10, m * 206, G + 1), P(-8, m * 236, G + 1)], 11, 15 + m, 0.4 * m, 0.2 * m, 8);
      return;
    }
    // (risen: the great whip from his right hand, up over his head and down in one long breaking curve on the hero's other side)
    const R = hands[0], Lh = hands[1];
    const rel = (o: V3, f: number, l: number, u: number): V3 => add(o, P(f, l, u));
    B([rel(R.at, 2, 5, 0), rel(R.at, 3, -6, 5), rel(R.at, 4, -28, 26), rel(R.at, 8, -66, 36), rel(R.at, 30, -124, 20), rel(R.at, 62, -180, -34), rel(R.at, 100, -204, -98), P(150, -226, 14), P(200, -170, -8), P(214, -96, 2), P(196, -60, 34)], 21, 6, 0.2, 1.0, 12, 4);
    // (from his left hand, straight at the hero: thrown, its end curling to catch)
    B([rel(Lh.wrist, -1, 2, 2), rel(Lh.wrist, 1, 12, 8), rel(Lh.at, 6, 28, 20), rel(Lh.at, 24, 62, 32), rel(Lh.at, 50, 112, 22), rel(Lh.at, 84, 146, -34), rel(Lh.at, 112, 122, -78), rel(Lh.at, 136, 66, -84), rel(Lh.at, 148, 10, -66), rel(Lh.at, 144, -14, -36), rel(Lh.at, 128, 8, -24)], 20, 8, 0.1, 0.9, 12, 4);
    // (off his back, spread behind him, lifted by nothing: they climb the walls)
    B([P(-8, 6, 108), P(-20, 34, 122), P(-26, 74, 160), P(-20, 122, 176), P(-8, 172, 150), P(0, 220, 158), P(20, 268, 196), P(30, 320, 180)], 19, 7, 0.5, -0.9, 10);
    B([P(-8, -6, 100), P(-22, -36, 96), P(-24, -84, 118), P(-10, -134, 92), P(4, -186, 60), P(4, -240, 86), P(-10, -296, 130), P(-6, -344, 112)], 18, 11, 0.4, 0.8, 9);
    B([P(-7, 6, 90), P(-10, 34, 80), P(8, 70, 54), P(30, 112, 30), P(30, 162, 44), P(40, 214, 40), P(70, 262, 4), P(92, 316, 4)], 17, 9, 0.6, 0.7, 9);
    B([P(-7, -6, 82), P(-8, -32, 66), P(12, -66, 34), P(36, -108, 14), P(44, -156, 24), P(66, -208, 6), P(100, -262, -10), P(110, -320, 4)], 17, 10, 0.5, -0.8, 9);
  };
  return draw(sc, 'front', size.ax, size.ay, size, E, rim);
}

/**
 * UNWOUND: the gold face, two hands, and the bands in the air holding the shape of a king. Each limb of it is two or three bands
 * going round nothing, with gaps between their turns; through the gaps their dark insides show, and what is behind him.
 */
export function sculptUnwound(yaw = 0, size: { w: number; h: number; ax: number; ay: number } = KING_CANVAS, rim: string | null = null, k = KING_K * 1.06): Drawn {
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(yaw);
  const P = (f: number, l: number, u: number): V3 => P0(f * k, l * k, u * k);
  const gold = sc.mat({ ramp: GOLD, crease: 0.15, shade: -0.35 });
  const rise = 12;
  const head: V3 = [8, 0, 156 + rise];
  face(sc, P(...head), norm(add(F, [0, 0, -0.14])), L, norm(add([0, 0, 1], mul(F, 0.14))), k * 1.12, true);
  // (both hands up before him, open, a wrist's end cut clean and dark)
  const sh = (s: number): V3 => P(2, s * 21, 124 + rise);
  const wr = [P(30, -50, 138 + rise), P(42, 47, 92 + rise)];
  hand(sc, gold, 'handR', wr[0], norm(add([0, 0, 1], add(mul(L, -0.35), mul(F, 0.25)))), norm(add(F, mul(L, 0.4))), 1, 1, k * 1.4);
  hand(sc, gold, 'handL', wr[1], norm(add(mul(F, 0.9), add(mul(L, 0.4), [0, 0, 0.35]))), norm(add([0, 0, 0.8], add(mul(L, -0.6), mul(F, 0.2)))), 1, -1, k * 1.4);
  const E = (st: Stage): void => {
    // a band going round and round a line of rings: each ring a middle and two half-widths
    type Round = { c: V3; rf: number; rl: number };
    const at = (rs: Round[], q: number): Round => {
      const n = rs.length - 1;
      const i = Math.min(n - 1, Math.floor(q * n));
      const u = q * n - i;
      const t = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
      return { c: lerp3(rs[i].c, rs[i + 1].c, t), rf: rs[i].rf + (rs[i + 1].rf - rs[i].rf) * t, rl: rs[i].rl + (rs[i + 1].rl - rs[i].rl) * t };
    };
    const coil = (rs: Round[], turns: number, start: number, w: number, seed: number, axF: V3, axL: V3, tail: V3[] = [], w1 = w): void => {
      const n = Math.ceil(turns * 14);
      const pts: V3[] = [];
      for (let i = 0; i <= n; i++) {
        const q = i / n;
        const r = at(rs, q);
        const a = start + q * turns * Math.PI * 2;
        const wob = 1 + 0.05 * Math.sin(a * 0.7 + seed);
        pts.push(add(r.c, add(mul(axF, Math.cos(a) * r.rf * wob * k), mul(axL, Math.sin(a) * r.rl * wob * k))));
      }
      const inN = pts.length;
      const all = pts.concat(tail);
      ribbon(st, {
        pts: all, w: w * k, w1: w1 * k, seed, torn: true,
        across: (q, p, al) => {
          const j = q * (all.length - 1);
          const r = at(rs, Math.min(1, j / (inN - 1)));
          const outw = norm(sub(p, r.c));
          const flat = clamp((j - inN + 1) / 1.6);
          return flat > 0 ? add(mul(norm(cross(outw, al)), 1 - flat), mul(norm(cross(st.eye, al)), flat)) : cross(outw, al);
        },
        lit: 0.26,
        out: (q, p) => (q * (all.length - 1) > inN - 1 ? st.eye : sub(p, at(rs, Math.min(1, (q * (all.length - 1)) / (inN - 1))).c)),
      });
    };
    const R = (f: number, l: number, u: number, rf: number, rl: number): Round => ({ c: P(f, l, u + rise), rf, rl });
    // the chest and the waist, and the great whirl they run down into
    const trunk = [R(1, 0, 131, 8, 20), R(2, 0, 119, 11, 19.5), R(1, 0, 104, 10, 14.5), R(-1, 0, 90, 7.6, 10), R(-1, 0, 78, 9, 12)];
    coil(trunk, 2.6, 0.4, 5, 21, F, L);
    coil([trunk[0], R(2, 0, 124, 10, 20)], 1.1, 0.4 + Math.PI, 4.6, 22, F, L);
    coil([R(0, 0, 97, 9, 12), trunk[3], trunk[4]], 1.3, 0.4, 4.4, 29, F, L);
    const skirt = [R(-1, 0, 80, 9, 12), R(0, 0, 61, 12, 16), R(2, 0, 41, 20, 26), R(4, 0, 24, 34, 44), R(6, 0, 10, 54, 74), R(10, 0, -2, 76, 112)];
    coil(skirt, 2.1, 1.0, 9, 23, F, L, [P(74, 150, 8), P(30, 214, 30), P(-10, 280, 60), P(-6, 340, 40)], 13);
    coil(skirt, 2.1, 1.0 + 2.1, 8, 24, F, L, [P(-34, -160, 30), P(0, -226, 14), P(60, -270, -16), P(100, -330, 2)], 13);
    coil(skirt, 2.1, 1.0 + 4.2, 8, 25, F, L, [P(128, 20, -20), P(156, -70, -16), P(150, -160, -24), P(176, -230, -22)], 13);
    // the neck, and the striped cloth of his head: the shape of it only
    coil([R(3, 0, 141, 5, 5.6), R(2, 0, 131, 6, 7)], 1.8, 0, 4, 26, F, L);
    const hood = [R(1, 0, 184, 9, 11), R(0, 0, 177, 12, 15.5), R(-1, 0, 166, 12, 17), R(-1, 0, 153, 11, 20), R(0, 0, 141, 9, 23)];
    coil(hood, 2.4, 2.4, 5, 27, F, L, [P(4, 44, 146 + rise), P(-6, 84, 172 + rise), P(-10, 132, 160 + rise), P(-10, 180, 178 + rise)]);
    coil(hood, 2.4, 2.4 + Math.PI, 4.4, 28, F, L, [P(-8, -44, 160 + rise), P(-14, -84, 184 + rise), P(-10, -134, 170 + rise), P(-10, -186, 186 + rise)]);
    // the arms: from nothing to nothing
    [-1, 1].forEach((s, i) => {
      const a = sh(s);
      const w = wr[i];
      const e = bend(a, w, 34 * k, 34 * k, add(mul(L, s), [0, 0, -1.1]));
      for (const [p, q, r0, r1, sd] of [[a, e, 6.4, 5, 30], [e, w, 5, 4.4, 34]] as [V3, V3, number, number, number][]) {
        const d = norm(sub(q, p));
        const x = norm(cross(d, [0.3, 0.2, 0.9]));
        const y = cross(d, x);
        const far = lerp3(p, q, sd === 34 ? 0.9 : 1);
        const rs = [{ c: p, rf: r0, rl: r0 }, { c: lerp3(p, far, 0.5), rf: (r0 + r1) / 2, rl: (r0 + r1) / 2 }, { c: far, rf: r1, rl: r1 }];
        const off = (f: number, l: number, u: number): V3 => add(far, P(f, l, u));
        const tail: V3[] = sd !== 34 ? [] : s < 0 ? [off(-4, -16, 8), off(-6, -44, 30), off(0, -98, 40), off(16, -156, 6), off(50, -196, -50), off(90, -240, -70)] : [off(4, 16, -10), off(8, 50, 4), off(4, 98, 40), off(6, 156, 36), off(24, 210, -10), off(50, 264, -20)];
        coil(rs, 2, s, 5, sd + s, x, y, tail, tail.length ? 12 : 5);
        if (sd === 34) coil(rs, 1.6, s + Math.PI, 4, sd + s + 9, x, y);
      }
    });
  };
  return draw(sc, 'front', size.ax, size.ay, size, E, rim);
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE MUMMIES OF THE WALLS

export const MUMMY_CANVAS = { w: 190, h: 170, ax: 95, ay: 128 } as const;
/**
 * ONE OF THEM, a man's height, stepping out of the plaster: `out` how far his middle has come from the wall's face (lengths; what is
 * still behind it is cut off, `null`: he is out). The paint he was still clings to him in flakes.
 */
export function sculptMummy(out: number | null, yaw: number, seed = 0, rim: string | null = null): Drawn {
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(yaw);
  const k = 1.08;
  const P = (f: number, l: number, u: number): V3 => P0(f * k, l * k, u * k);
  const loc = (p: V3): V3 => [dot(p, F) / k, dot(p, L) / k, p[2] / k];
  // (the wall's own face looks down and to the left)
  const cuts = out === null ? undefined : [{ n: [0, 1, 0] as V3, o: out }];
  const more = cuts ? { cuts } : {};
  const PLASTER: Ramp = ['#4a3850', '#86707a', '#c4b09e', '#ece0c6', '#fffaea'];
  const skin = (along: (h: Hit) => number, sd: number, dress: boolean) => (h: Hit): string | null => {
    const [f, l, u] = loc(h.p);
    const flake = rnd(Math.floor(f / 3.4 + l / 2.6), Math.floor(u / 3.1), 77 + seed);
    if (dress && u > 20 && u < 36 && flake < 0.62) return (Math.floor((u + l * 0.4) / 4) % 2 ? LAPIS : OCHRE)[clamp(h.tone, 1, 4)];
    if (flake < 0.1) return OCHRE[clamp(h.tone, 1, 4)];
    const q = along(h) / 3.7 + 0.12 * l;
    const v = q - Math.floor(q);
    let t = h.tone;
    if (v < 0.27) t -= 2;
    else if (rnd(Math.floor(q), 2, sd) < 0.25) t -= 1;
    return PLASTER[clamp(t, 0, 4)];
  };
  const body = sc.mat({ ramp: PLASTER, crease: 0.4, paint: skin((h) => loc(h.p)[2], 1, true) });
  const lim = (a: V3, b: V3, sd: number): number => {
    const d = norm(sub(b, a));
    return sc.mat({ ramp: PLASTER, crease: 0.35, paint: skin((h) => dot(sub(h.p, a), d) / k, sd, sd < 6) });
  };
  const dark = sc.mat({ ramp: ['#120a1c', '#1c0f28', '#2a1836', '#2a1836', '#3a2444'] });
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf * k), mul(L, rl * k), [0, 0, ru * k]];
  const lean = out === null ? 5 : 7;
  sc.ell(body, 'b', P(0, 0, 31), A(5, 7, 5.5), 3, more);
  sc.cone(body, 'b', P(0, 0, 32), P(lean * 0.7, 0, 45), 4.8 * k, 5.6 * k, 4, more);
  sc.ell(body, 'b', P(lean, 0, 47), A(6, 9.4, 7), 4, more);
  sc.cone(body, 'h', P(lean + 1, 0, 53), P(lean + 4, 1, 58), 2.9 * k, 2.9 * k, 2, more);
  sc.ell(body, 'h', P(lean + 5, 1, 63), A(6.4, 6, 7.4), 2, more);
  // (the jaw hung open, the holes of the eyes)
  sc.ell(dark, 'm', P(lean + 10.2, 1, 58.8), A(2, 2.6, 3), 0, more);
  for (const s of [1, -1]) sc.mark(P(lean + 11, 1 + s * 2.6, 64), FLAME[3], 2, 2, 0, 0, 4);
  for (const s of [1, -1] as const) {
    const hip = P(0, s * 4, 30);
    // (coming out of the wall he steps down from the painted ground to the floor, a hand's height under it)
    const down = out !== null && s > 0;
    const ank = s > 0 ? P(15, 5, down ? -9 : 3.4) : P(-11, -5, 3.4);
    const knee = bend(hip, ank, (down ? 20 : 16) * k, (down ? 20 : 15.6) * k, F);
    sc.cone(lim(hip, knee, 3 + s), `l${s}`, hip, knee, 4 * k, 3.2 * k, 2, more);
    sc.cone(lim(knee, ank, 13 + s), `l${s}`, knee, ank, 3.3 * k, 2.4 * k, 1, more);
    sc.cone(body, `l${s}`, ank, add(ank, add(mul(F, 7 * k), [0, 0, -1.4 * k])), 2.4 * k, 1.8 * k, 1, more);
    const a = P(lean, s * 9.6, 51);
    // (one arm reaching out of the wall, the hand clawed; the other pushing off it)
    const w = s > 0 ? P(lean + 15, 17, 62) : P(lean + 9, -19, 43);
    const e = bend(a, w, 13 * k, 13 * k, add(mul(L, s * 0.7), [0, 0, -1]));
    sc.cone(lim(a, e, 23 + s), `a${s}`, a, e, 2.9 * k, 2.4 * k, 1.5, more);
    sc.cone(lim(e, w, 33 + s), `a${s}`, e, w, 2.5 * k, 1.9 * k, 1, more);
    hand(sc, body, `f${s}`, w, norm(sub(w, e)), F, 0.8, s < 0 ? 1 : -1, 0.72);
  }
  const E = (st: Stage): void => {
    const B = (pts: V3[], w: number, sd: number): void => void ribbon(st, { pts, w, seed: sd, torn: true, across: (q, _p, al) => add(cross(al, st.eye), mul(st.eye, 0.5 * Math.sin(q * 6 + sd))) });
    B([P(lean + 15, 9, 53), P(lean + 17, 11, 44), P(lean + 14, 13, 34), P(lean + 17, 14, 26)], 3.4, 51);
    B([P(2, 5, 33), P(8, 9, 24), P(8, 13, 14), P(15, 17, 6)], 3.4, 52);
  };
  return draw(sc, 'front', MUMMY_CANVAS.ax, MUMMY_CANVAS.ay, MUMMY_CANVAS, E, rim);
}

/** THE SAME KING AS PAINT: every stuff of him one flat colour, its light and shade gone, the ink a painter's red-brown line. */
export function asPaint(d: Drawn): (x: number, y: number) => string | null {
  const flatOf = new Map<string, string>();
  for (const R of [LINEN, GOLD, LAPIS, OCHRE, MALACHITE]) R.forEach((c, i) => flatOf.set(c.toLowerCase(), i === 0 ? '#5a2c22' : R === LINEN && i === 1 ? '#c9ac84' : R[3]));
  for (const c of INSIDE) flatOf.set(c, '#c9ac84');
  for (const c of FLAME) flatOf.set(c.toLowerCase(), '#5a2c22');
  for (const c of ['#fffdf0', '#fff0b0']) flatOf.set(c, '#c8482c');
  return (x, y) => {
    const c = d.px.get(x, y);
    return c ? (flatOf.get(c.toLowerCase()) ?? '#5a2c22') : null;
  };
}
