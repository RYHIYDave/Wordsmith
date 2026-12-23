// THE ELEVEN OF THE PRINCESS'S ENTRANCE (floor 16), BIG: her swan brothers near by, asleep round her as white heaps, waking, and going up all
// at once. The garden's swans (art/garden_swans.ts) are knee-high and seen from afar; these are full-grown mute swans beside a man: a body as
// long as his leg and trunk, a neck of its own length, wings wider than he is tall, every long feather its own. The same bird: white, the bill
// orange, the knob and the face round it black; here with the eyes lit pink, as hers are. Nothing of the game imports this file; baked by
// tools/bake_princess_entrance.ts.
//
// A SWAN IS SAID BY A `SwanAt`: where its body is, how its neck runs (points from the breast to the head, in its own body's space), how its
// head looks, how its wings are (folded, or by their three joints: shoulder, wrist, fingers).

import { INK, hash } from './kit';
import type { Ramp } from './kit';
import { FLAME } from './mkit';
import type { Put, Frame3 } from './new_mobs3';
import type { Skin } from './skin';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Swan white by the moon: its shade a cool violet, its light nearly white. */
export const DOWN: Ramp = ['#4a4562', '#7b7592', '#aea8bd', '#dcd8df', '#f7f4f0'];
/** (the long feathers, a step cooler, so that they part from the down over them) */
export const QUILL: Ramp = ['#423d5a', '#6b6584', '#9a94ae', '#cbc6d2', '#ece8ea'];
const BILL: Ramp = ['#5a2616', '#8c3c1c', '#c45a24', '#df7a32', '#ee9a52'];
const BLACK: Ramp = ['#0d0b11', '#17151c', '#242129', '#35313c', '#4d4856'];

/** (old wool of nettles, bleached and rained on: each its own) */
const RAGS: readonly Ramp[] = [['#1c2a18', '#33472a', '#51683c', '#718a50', '#93a86c'], ['#23271a', '#3e4429', '#5e6440', '#7f8456', '#a0a274'], ['#1a2a20', '#2e4636', '#48664c', '#688664', '#8ca684']];

export interface WingAt {
  /** 0 folded on its back, 1 open. */
  open: number;
  /** Open: how far the arm, the forearm and the hand are lifted over level (degrees), each swept back (degrees). */
  up: readonly [number, number, number];
  back: readonly [number, number, number];
  /** How far the long feathers are spread (1 their widest). */
  fan: number;
  /** The wing's face tipped: its trailing feathers dropped below its front edge (degrees). */
  tip: number;
}
export interface SwanAt {
  at: V3;
  /** Its way (degrees about the upright), its nose down, its right side down. */
  yaw: number;
  pitch: number;
  roll: number;
  /** The neck from the breast to the back of the head, its own space (x forward, y left, z up from its keel). */
  neck: readonly V3[];
  /** The way its bill points, its own space, and up over its head. */
  look: V3;
  crown?: V3;
  gape: number;
  wings: readonly [WingAt, WingAt];
  /** Its eyes: 0 shut, 1 open and lit. */
  lit: number;
  /** Its feet trailed out behind it (flying), else tucked under it. */
  trail: number;
  seed: number;
  /** (asleep: its head laid under its wing, not to be seen) */
  hid?: boolean;
  /** Asleep, settling its wings: 0 not, 1 lifted. */
  stir?: number;
  /** The rag of its own shirt it still wears (rags differ by `seed`). */
  rag?: boolean;
}

/** A smooth line through points, `t` 0 to 1. */
export function alongPts(pts: readonly V3[], t: number): V3 {
  const n = pts.length - 1;
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const g = (k: number): V3 => pts[Math.max(0, Math.min(n, k))];
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  const e = (k: number): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return [e(0), e(1), e(2)];
}

/** A long feather's face: its shaft, one vane in the light and one a step under, its end rounded, its edge a step darker. */
const vane = (ramp: Ramp, seed: number): Skin => (u, tone) => {
  const x = u[0];
  const y = u[1];
  if (Math.abs(y) < 0.09 && x < 0.75) return ramp[Math.min(4, tone + 1)];
  if (Math.abs(y) > 0.78 || x > 0.93) return ramp[Math.max(0, tone - 1)];
  // (a split in the vane here and there)
  if (y < 0 && Math.abs(x - (0.2 + 0.5 * hash(seed, 1, 881)) - y * 0.3) < 0.025) return ramp[Math.max(0, tone - 2)];
  return ramp[tone];
};
/** The small close feathers over a wing or a back: rows of scallops. */
const scales = (rows: number, across: number, seed: number): Skin => (u, tone) => {
  const r = (u[0] + 1) * rows;
  const i = Math.floor(r);
  const c = Math.abs((((u[1] * across + (i % 2) * 0.5 + seed) % 1) + 1) % 1 - 0.5) * 2;
  const f = r - i - 0.32 * c * c;
  return DOWN[f < 0.17 && f > -0.02 ? Math.max(0, tone - 1) : tone];
};
const plain: Skin = (_u, tone) => DOWN[tone];
/** Its body's own down: rows of soft scallops from the breast back, broken, so that seen near it is feathers and not a shell. */
const downy = (seed: number): Skin => (u, tone) => {
  const r = (u[0] + 1) * 6.5 + 0.35 * Math.sin(u[1] * 7 + seed);
  const i = Math.floor(r);
  const a = Math.atan2(u[2], u[1]) * 3.4 + (i % 2) * 0.5;
  const c = Math.abs(a - Math.floor(a) - 0.5) * 2;
  const f = r - i - 0.4 * (1 - c * c);
  if (f > 0 && f < 0.13 && hash(i, Math.floor(a), seed) < 0.62) return DOWN[Math.max(0, tone - 1)];
  return DOWN[tone];
};

const FOLDED: WingAt = { open: 0, up: [0, 0, 0], back: [0, 0, 0], fan: 0, tip: 0 };
export const folded = (): readonly [WingAt, WingAt] => [FOLDED, FOLDED];

export function swanSolids(P: SwanAt, put0: Put, name = 'sw'): void {
  // (asleep: one soft white heap, its parts not told apart by a line, its long feathers as white as the rest: it could be snow)
  const put: Put = P.hid ? (_part, piece, shape) => put0(name, piece, shape) : put0;
  const quill = P.hid ? DOWN : QUILL;
  const cy = Math.cos(P.yaw * D), sy = Math.sin(P.yaw * D), cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), cr = Math.cos(P.roll * D), sr = Math.sin(P.roll * D);
  const T = (v: V3): V3 => {
    const y1 = v[1] * cr - v[2] * sr;
    const z1 = v[1] * sr + v[2] * cr;
    const x2 = v[0] * cp + z1 * sp;
    const z2 = -v[0] * sp + z1 * cp;
    return [x2 * cy - y1 * sy, x2 * sy + y1 * cy, z2];
  };
  const PIV: V3 = [0, 0, 9];
  const W = (p: V3): V3 => add(P.at, add(PIV, T(sub(p, PIV))));
  const F = (a: V3, b: V3, c: V3): Frame3 => [T(a), T(b), T(c)];
  const ball = (part: string, piece: string, c: V3, ax: Frame3, skin: Skin): void => put(name + part, piece, { k: 'ball', c: W(c), ax: F(ax[0], ax[1], ax[2]), skin });
  /** A blade from `a` along `way` (long), `wide` across along `flat`. */
  const blade = (part: string, piece: string, a: V3, way: V3, long: number, flat: V3, wide: number, ramp: Ramp, seed: number): void => {
    const w = norm(way);
    const f = norm(sub(flat, mul(w, dot(flat, w))), [0, 1, 0]);
    ball(part, piece, add(a, mul(w, long * 0.5)), [mul(w, long * 0.52), mul(f, wide), mul(norm(cross(w, f)), 0.45)], P.hid ? plain : vane(ramp, seed));
  };
  const s0 = P.seed;

  // ITS BODY: a boat: deep breast, broad back, drawn up and in to the tail
  ball('body', 'body', [-1, 0, 8.6], [[15.5, 0, 0.8], [0, 8.8, 0], [-0.4, 0, 8.0]], downy(s0));
  ball('body', 'breast', [9.5, 0, 8.6], [[8.6, 0, 1.6], [0, 7.2, 0], [-1.2, 0, 7.4]], downy(s0 + 1));
  ball('body', 'rump', [-13.5, 0, 10.6], [[7.2, 0, 1.8], [0, 5.8, 0], [-0.8, 0, 4.6]], plain);
  for (let i = -3; i <= 3; i++) blade('body', 'tail', [-15.5, i * 0.9, 11.6 - Math.abs(i) * 0.3], [-1, i * 0.13, 0.24], 10.5 - Math.abs(i) * 0.9, [0, 1, 0.12 * i], 1.7, quill, s0 + i + 9);

  // ITS NECK: thick at the breast, long, round, growing out of the body and into the head
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const r = 1.95 + 3.6 * Math.pow(1 - k, 2.6) + 0.22 * Math.pow(k, 6);
    const c = alongPts(P.neck, k);
    // (its root one with the breast, no line between; flying, all of it)
    ball(P.trail > 0 || k < 0.3 ? 'body' : 'neck', 'neck', c, [[r, 0, 0], [0, r, 0], [0, 0, r]], plain);
  }
  // THE RAG OF ITS SHIRT: a knitted collar round the root of its neck, a torn sleeve at the root of a wing; no two the same
  if (P.rag) {
    const h1 = (n: number): number => hash(s0, n, 8801);
    const k0 = 0.24 + 0.1 * h1(1);
    const k1 = k0 + 0.09 + 0.1 * h1(2);
    const old = RAGS[Math.floor(h1(3) * RAGS.length)];
    const wool: Skin = (u, tone, x, y) => old[Math.max(0, Math.min(4, tone - (hash(x >> 1, y >> 1, 8802) < 0.3 ? 1 : 0)))];
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const k = k0 + ((k1 - k0) * i) / n;
      const r = 1.95 + 3.6 * Math.pow(1 - k, 2.6) + 0.5 + 0.2 * Math.sin(i * 1.9);
      ball('body', 'collar', alongPts(P.neck, k), [[r, 0, 0], [0, r, 0], [0, 0, r]], wool);
    }
    // (its lower edge in tatters, hanging)
    const c = alongPts(P.neck, k0);
    const ahead = norm(sub(alongPts(P.neck, k0 + 0.05), c));
    const e1 = norm(cross(ahead, [0, 0, 1]), [0, 1, 0]);
    const e2 = norm(cross(ahead, e1));
    const rr = 1.95 + 3.6 * Math.pow(1 - k0, 2.6) + 0.6;
    for (let i = 0; i < 12; i++) {
      if (hash(s0, i, 8803) < 0.3) continue;
      const a = (i / 12) * Math.PI * 2;
      const o = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a)));
      const from = add(c, mul(o, rr));
      put(name + 'body', 'tatter', { k: 'rod', a: W(from), b: W(add(from, add(mul(ahead, -2 - 3 * hash(s0, i, 8804)), mul(o, 0.7)))), ra: 0.85, rb: 0.3, ramp: old });
    }
    // (the sleeve: a torn tube round the wing's root, one ragged tongue of it hanging off behind)
    if (h1(4) < 0.8) {
      const q = h1(5) < 0.5 ? 1 : -1;
      const w = P.wings[q > 0 ? 0 : 1];
      const part = q > 0 ? 'wingL' : 'wingR';
      const long = 7 + 6 * h1(6);
      const at: V3 = w.open < 0.02 ? [7.0, q * 7.6, 13.0] : [6.4, q * 8.4, 13.4];
      const u0 = w.up[0] * D * (w.open < 0.02 ? 0 : 1);
      const along2: V3 = w.open < 0.02 ? [-0.86, q * 0.25, 0.1] : norm([-0.1, q * Math.cos(u0), Math.sin(u0)]);
      const tongue: V3 = w.open < 0.02 ? norm([-0.8, q * 0.5, -0.45]) : norm([-0.9, q * 0.3, -0.35]);
      for (let i = 0; i <= 8; i++) ball(part, 'sleeve', add(at, mul(along2, (i / 8) * 5.5)), [[2.9, 0, 0], [0, 2.9, 0], [0, 0, 2.7 + 0.3 * Math.sin(i * 2)]], wool);
      for (let i = 0; i < 5; i++) {
        const from = add(add(at, mul(along2, 1 + i * 1.1)), mul(tongue, 1.6));
        const l = long * (0.45 + 0.55 * hash(s0, i, 8805));
        put(name + part, 'tongue', { k: 'rod', a: W(from), b: W(add(from, mul(tongue, l))), ra: 1.0, rb: 0.35, ramp: old });
      }
    }
  }
  // ITS HEAD
  if (!P.hid) {
    const f = norm(P.look);
    const l = norm(cross(P.crown ?? [0, 0, 1], f), [0, 1, 0]);
    const u = norm(cross(f, l));
    const H = add(P.neck[P.neck.length - 1], mul(f, 1.6));
    const h = (a: number, b: number, c: number): V3 => add(H, add(mul(f, a), add(mul(l, b), mul(u, c))));
    ball('neck', 'head', H, [mul(f, 4.5), mul(l, 2.6), mul(u, 2.95)], plain);
    // (the black: a mask from the eye to the bill, the knob over it)
    ball('neck', 'mask', h(2.6, 0, -0.1), [add(mul(f, 2.7), mul(u, 0.1)), mul(l, 2.25), mul(u, 2.15)], BLACK);
    ball('neck', 'knob', h(4.1, 0, 1.6), [mul(f, 1.6), mul(l, 1.25), mul(u, 1.45)], BLACK);
    const g = P.gape * 22 * D;
    const up = norm(add(mul(f, Math.cos(g * 0.35 - 0.12)), mul(u, Math.sin(g * 0.35 - 0.12))));
    const lo = norm(add(mul(f, Math.cos(g + 0.12)), mul(u, -Math.sin(g + 0.12))));
    put(name + 'bill', 'bill', { k: 'ball', c: W(add(h(3.6, 0, 0), mul(up, 3.4))), ax: F(mul(up, 4.0), mul(l, 1.45), mul(cross(up, l), 1.05)), skin: (v, tone) => (v[0] > 0.84 ? BLACK[Math.min(4, tone + 1)] : v[2] < -0.3 ? BILL[Math.max(0, tone - 1)] : BILL[tone]) });
    if (P.gape > 0.05) {
      put(name + 'bill', 'under', { k: 'ball', c: W(add(h(3.2, 0, -0.9), mul(lo, 2.7))), ax: F(mul(lo, 3.2), mul(l, 1.1), mul(cross(lo, l), 0.55)), skin: BILL });
    }
    for (const q of [1, -1]) {
      // (its eye: in the black, lit: a rim of deep pink, a bright heart)
      const e = h(3.15, q * 1.95, 0.8);
      if (P.lit > 0.05) {
        put(name + 'neck', 'eye', { k: 'ball', c: W(e), ax: F(mul(f, 0.6), mul(l, 0.42), mul(u, 0.5)), skin: () => FLAME[P.lit > 0.5 ? 2 : 1] });
        put(name + 'neck', 'dot', { k: 'dot', p: W(h(3.2, q * 2.4, 0.9)), c: P.lit > 0.5 ? FLAME[4] : FLAME[2], facing: T(add(mul(l, q), mul(f, 0.4))) });
      } else put(name + 'neck', 'lid', { k: 'ball', c: W(e), ax: F(mul(f, 0.8), mul(l, 0.4), mul(u, 0.3)), skin: BLACK });
    }
  }

  // ITS WINGS
  for (const [j, q] of [[0, 1], [1, -1]] as const) {
    const w = P.wings[j];
    const part = q > 0 ? 'wingL' : 'wingR';
    if (w.open < 0.02) {
      const L = 3.2 * (P.stir ?? 0);
      // (folded: the long feathers laid back along its side and crossed over the rump, the small ones in rows over them, a little lifted)
      for (let i = 0; i < 6; i++) blade(part, 'prim', [-5 - i * 0.7, q * (6.9 - i * 0.75 + L * 0.5), 13.2 + i * 0.5 + L], [-1, -q * (0.13 + 0.02 * i), 0.1 + 0.03 * i], 16.5 - i * 1.3, [0, q * 0.55, 0.8], 1.9, quill, s0 + i + 20 * j);
      for (let i = 0; i < 6; i++) blade(part, 'sec', [1 - i * 1.4, q * (8.3 - i * 0.55 + L * 0.5), 9.2 + i * 1.25 + L * 0.8], [-1, -q * 0.1, 0.12], 13.5 - i * 0.7, [0, q * 0.35, 0.9], 2.0, quill, s0 + 6 + i + 20 * j);
      ball(part, 'cover', [0.5, q * (5.8 + L * 0.3), 11.4 + L * 0.8], [[11.0, -q * 0.8, 0.5], [0, q * 4.1, -2.0], [0, q * 1.8, 5.0]], P.hid ? plain : scales(3.4, 2.2, s0 % 7));
      continue;
    }
    // (open: shoulder, elbow, wrist, the ends of the fingers)
    const way = (up: number, back: number): V3 => [-Math.sin(back * D) * Math.cos(up * D), q * Math.cos(back * D) * Math.cos(up * D), Math.sin(up * D)];
    const k = w.open;
    const S: V3 = [5.5, q * 6.6, 13.2];
    const a = way(w.up[0], w.back[0]);
    const f = way(w.up[1], w.back[1]);
    const g = way(w.up[2], w.back[2]);
    const E = add(S, mul(a, 12.5 * k));
    const Wr = add(E, mul(f, 15.5 * k));
    const X = add(Wr, mul(g, 9 * k));
    /** The way back off the wing at a bone: square to it, dropped by `tip`. */
    const trail = (bone: V3): V3 => {
      const b0 = norm(sub([-1, 0, 0], mul(bone, -bone[0])), [-1, 0, 0]);
      const n = norm(cross(bone, b0));
      const down = n[2] > 0 ? -1 : 1;
      return norm(add(mul(b0, Math.cos(w.tip * D)), mul(n, down * Math.sin(w.tip * D))));
    };
    const ta = trail(a), tf = trail(f), tg = trail(g);
    // (the ten long ones off the hand, fanned from straight back round to on past the finger's end)
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const from = lerp3(Wr, X, Math.min(1, u * 1.15));
      const ang = mix(8, 78, Math.pow(u, 0.9) * (0.35 + 0.65 * w.fan)) * D;
      const wy = norm(add(mul(tg, Math.cos(ang)), mul(g, Math.sin(ang))));
      blade(part, 'prim', from, wy, mix(20, 25.5, Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12))), norm(cross(wy, cross(g, tg))), 2.15 - 0.55 * u, QUILL, s0 + i + 40 * j);
    }
    // (the shorter ones off the forearm, and off the arm in to the body)
    for (let i = 0; i < 11; i++) {
      const u = i / 11;
      const from = lerp3(E, Wr, u);
      const wy = norm(add(lerp3(norm(add(ta, tf)), norm(add(tf, tg)), u), mul(f, 0.12 * u)));
      blade(part, 'sec', from, wy, 17.5 + 2 * u, f, 2.1, QUILL, s0 + 10 + i + 40 * j);
    }
    for (let i = 0; i < 6; i++) {
      const u = i / 6;
      blade(part, 'ter', lerp3(S, E, u), norm(add(ta, mul(tf, 0.5 * u))), 15.5 + 2 * u, a, 2.3, QUILL, s0 + 22 + i + 40 * j);
    }
    // (the coverts: a second row over the roots, then the small ones along the bone, then the bone's own thick white edge)
    const n0 = norm(cross(f, tf));
    const lift = mul(n0, n0[2] > 0 ? 0.8 : -0.8);
    const row = (from: V3, to: V3, m: number, t0: V3, t1: V3, long: number, wide: number, up: number, sd: number): void => {
      for (let i = 0; i < m; i++) {
        const u = (i + 0.5) / m;
        blade(part, 'covert', add(lerp3(from, to, u), mul(lift, up)), lerp3(t0, t1, u), long, sub(to, from), wide, DOWN, s0 + sd + i);
      }
    };
    for (const sgn of [1, -1]) {
      row(S, E, 5, ta, norm(add(ta, tf)), 9.5, 1.9, sgn, 60);
      row(E, Wr, 8, norm(add(ta, tf)), norm(add(tf, tg)), 10, 1.8, sgn, 70);
      row(Wr, X, 5, norm(add(tf, tg)), norm(add(tg, mul(g, 0.9))), 10.5, 1.7, sgn, 80);
    }
    const bone = (p0: V3, p1: V3, r0: number, r1: number): void => put(name + part, 'bone', { k: 'rod', a: W(p0), b: W(p1), ra: r0, rb: r1, ramp: DOWN });
    bone(add(S, [-1, -q * 4.5, -2.6]), E, 2.3, 1.9);
    bone(E, Wr, 1.9, 1.5);
    bone(Wr, X, 1.5, 0.8);
  }
  // ITS FEET, black, trailed out under its tail
  if (P.trail > 0) for (const q of [1, -1]) {
    const an: V3 = [-13, q * 2.4, 4.6];
    put(name + 'legs', 'shank', { k: 'rod', a: W([-6, q * 3, 3.4]), b: W(an), ra: 1.0, rb: 0.8, ramp: BLACK });
    ball('legs', 'web', add(an, [-3.4, 0, -0.4]), [[4.0, 0, 0.6], [0, 2.3, 0], [0.1, 0, 0.5]], BLACK);
  }
}
void INK;

// ---------------------------------------------------------------------------------------------
// ITS NECKS

/** ONE LOOSE FEATHER, its middle at `at`, lying along `way` with its face to `flat`: bowed, its vane whole to the tip and torn to down at the quill. */
export function featherSolids(at: V3, way: V3, flat: V3, put: Put): void {
  const w = norm(way);
  const f = norm(sub(flat, mul(w, dot(flat, w))));
  const n = norm(cross(w, f));
  const N = 22;
  const p = (k: number): V3 => add(at, add(mul(w, (k - 0.5) * 15), mul(f, 1.9 * (1 - 4 * (k - 0.5) * (k - 0.5)))));
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1);
    const a = p(k);
    const wide = k < 0.2 ? 1.3 : 3.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.8)), 0.7) * (k > 0.93 ? 0.6 : 1);
    for (const q of [1, -1]) {
      const torn = k < 0.24 || hash(i, q + 2, 91) < 0.1 ? 0.55 : 1;
      put('feather', 'barb', { k: 'rod', a, b: add(a, add(mul(f, q * wide * torn), mul(w, 1.9 + 0.5 * k))), ra: 0.5, rb: 0.34, ramp: q > 0 ? DOWN : QUILL });
    }
  }
  for (let i = 0; i < 12; i++) put('feather', 'shaft', { k: 'rod', a: add(p(-0.12 + i * 0.09), mul(n, 0.3)), b: add(p(-0.03 + i * 0.09), mul(n, 0.3)), ra: 0.3, rb: 0.26, ramp: DOWN });
}

/** Asleep: the neck laid back along its own back, the head pushed under the wing. */
const N_SLEEP: V3[] = [[11, 0, 11.5], [14.2, 0.6, 15.6], [11.4, 2.2, 18.6], [5.5, 3.4, 18.2], [0.5, 4.3, 16.4], [-3.4, 5.0, 14.2]];
/** Half way: drawn up out of the feathers in a loop, the head still low. */
const N_RISE: V3[] = [[11.5, 0, 11], [16.2, 0, 17], [14.5, 0.8, 24.5], [8.8, 1.6, 27.5], [6.6, 1.8, 24.6], [8.6, 1.6, 22.0]];
/** Up: the long S. */
const N_UP: V3[] = [[12.0, 0, 10.5], [18.2, 0, 16.5], [16.2, 0, 25.0], [10.6, 0, 33.0], [10.4, 0, 41.0], [14.8, 0, 46.0]];
/** Flying: thrown out before it. */
export const N_FLY: V3[] = [[13, 0, 10], [19, 0, 10.6], [25.5, 0, 11.4], [32, 0, 12.4], [38, 0, 13.2], [43, 0, 13.4]];
const blend = (a: V3[], b: V3[], k: number): V3[] => a.map((p, i) => lerp3(p, b[i], k));

/** A swan on the ground, `k` 0 asleep to 1 its neck up; its head turned to look along `to` (a way on the floor, degrees from its own). */
export function onGround(at: V3, yaw: number, k: number, to: number, seed: number, breath = 0): SwanAt {
  const u = cl01(k);
  let neck = u < 0.5 ? blend(N_SLEEP, N_RISE, u * 2) : blend(N_RISE, N_UP, u * 2 - 1);
  // (the whole neck leans round the way it looks, the more the higher up it)
  const lean = to * 0.45 * u;
  neck = neck.map((p, i) => {
    const a = lean * (i / 5) * D;
    const x = p[0] - 11;
    return [11 + x * Math.cos(a) - p[1] * Math.sin(a), p[1] + x * Math.sin(a) * 0.9, p[2]] as V3;
  });
  const a = to * u * D;
  const look: V3 = lerp3([-0.9, 0.25, -0.35], [Math.cos(a) * 0.93, Math.sin(a) * 0.93, -0.3], Math.pow(u, 0.7));
  return { at: [at[0], at[1], at[2] - 1.6 + breath * 0.4], yaw, pitch: -1 * u, roll: 0, neck, look: norm(look, [1, 0, 0]), gape: 0, wings: folded(), lit: cl01((u - 0.55) * 4), trail: 0, seed, hid: u < 0.22, rag: true };
}

/** A swan in the air, `b` through its beat (0 the wings at their top, 0.5 at their lowest); the hand follows the arm. */
export function flying(at: V3, yaw: number, pitch: number, roll: number, b: number, seed: number, gape = 0): SwanAt {
  const c = (l: number): number => Math.cos((b - l) * Math.PI * 2);
  const down = Math.sin(b * Math.PI * 2);
  const wing: WingAt = {
    open: 1,
    up: [14 + 44 * c(0), 6 + 44 * c(0.06), 2 + 50 * c(0.13)],
    back: [mix(4, 14, cl01(-down)), mix(-8, 6, cl01(-down)), mix(10, 34, cl01(-down))],
    fan: mix(1, 0.6, cl01(-down)),
    tip: 12 + 10 * down,
  };
  return { at, yaw, pitch, roll, neck: N_FLY.map((p, i) => [p[0], p[1], p[2] + i * 0.5] as V3), look: [1, 0, -0.08], gape, wings: [wing, wing], lit: 1, trail: 1, seed, rag: true };
}

/** Hissing at him, `k` 0 to 1: the neck drawn down and forward, the bill open. */
export function hissing(yaw: number, to: number, k: number, seed: number): SwanAt {
  const u = onGround([0, 0, 0], yaw, 1, to, seed);
  const a = to * D;
  const f: V3 = [Math.cos(a), Math.sin(a), 0];
  const neck = u.neck.map((p, i) => add(p, add(mul(f, 1.9 * k * i), [0, 0, -2.6 * k * i * (i > 1 ? 1 : 0.3)])) as V3);
  return { ...u, neck, look: norm([f[0], f[1], -0.18]), gape: k, stir: 0.8 * k };
}
/** Going up, `k` 0 to 1: the wings thrown open and high, the breast lifted, the neck laid out to fly; at 1 it is `flying` at its first beat. */
export function goingUp(yaw: number, to: number, k: number, pitch: number, roll: number, seed: number): SwanAt {
  const g = onGround([0, 0, 0], yaw, 1, to * (1 - k), seed);
  const f = flying([0, 0, 0], yaw, pitch * k, roll * k, 0, seed);
  const w = f.wings[0];
  const wing: WingAt = { ...w, open: 0.35 + 0.65 * k, fan: k, up: [w.up[0] * (0.7 + 0.3 * k), mix(80, w.up[1], k), mix(40, w.up[2], k)], back: [mix(30, w.back[0], k), mix(-20, w.back[1], k), mix(60, w.back[2], k)] };
  return { ...f, neck: blend(g.neck as V3[], f.neck as V3[], k), look: norm(lerp3(g.look, f.look, k)), crown: undefined, wings: [wing, wing], trail: k > 0.5 ? 1 : 0, gape: 0.7 };
}
