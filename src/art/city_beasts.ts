// THE CITY'S SMALL ONES ANEW, ITS TWO THAT ARE NO PEOPLE: the King's rat of the undercity and the inkling. Behind CITY_SMALL_ANEW, off
// (godot/scripts/city_small.gd). What they are is as it was (art/rats.ts, art/inklings.ts); how they are built and lit as art/city_folk.ts.
import { D, TAU, bend, clamp01, dot3, hash, len3, lerp, lerp3, mod, reach, seg } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin } from './cult_anew';
import type { Px } from '../engine/px';
import { hushOut } from './city_folk';

const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
export interface BeastDrawn { px: Px; lit: Lit; eyes: readonly (readonly [number, number])[] }

// ================================================================================================ THE KING'S RAT
export const B = {
  fur: ['#0a0820', '#151032', '#251b44', '#3a2c54', '#584864', '#86706e', '#d8b890'],
  furRed: ['#120820', '#240e2c', '#421836', '#682a38', '#90443c', '#c07448', '#f4bc7c'],
  furGrey: ['#0c0a26', '#1a183e', '#2e2c5a', '#4a4a78', '#6e7296', '#a0a8ba', '#e6eae6'],
  flesh: ['#2c0e30', '#561c40', '#8c3450', '#c05a62', '#e48a7c', '#f8b89c', '#ffe4cc'],
  tooth: ['#3a2a48', '#6c5868', '#a89488', '#dccca4', '#f6eac4', '#fffbe6', '#ffffff'],
  maw: ['#14040f', '#2a0818', '#4a1024', '#701a2e', '#94283a', '#b83c4a', '#dc6464'],
} as const;
export const RAT_COLOURS: readonly Partial<Record<'fur', 'furRed' | 'furGrey'>>[] = [{}, { fur: 'furRed' }, { fur: 'furGrey' }];
export const RAT_CANVAS: Canvas = { w: 170, h: 130, ax: 85, ay: 88 };
export interface RatPose {
  /** All of it: moved, pitched (its nose up: less than 0), rolled about its length, turned. */
  at: V3;
  lean: number;
  roll: number;
  yaw: number;
  /** Its back's arch (1 at rest; 0 stretched), its fore part pitched and turned on its own. */
  arch: number;
  fore: number;
  bendy: number;
  head: V3;
  gape: number;
  /** Its four feet: fore left, fore right, hind left, hind right. */
  feet: readonly [V3, V3, V3, V3];
  /** Its tail: where its end is off from its root, how it whips to the side, how high its middle is. */
  tail: V3;
  whip: number;
  up: number;
  eyes: number;
  bristle: number;
  hush: number;
  flick: number;
  dead: number;
}
export const RAT_FEET: RatPose['feet'] = [[10, 4.4, 1], [12.5, -4.2, 1], [-7, 5.6, 1], [-4.5, -5.6, 1]];
export const RAT_REST: RatPose = { at: [0, 0, 0], lean: 0, roll: 0, yaw: 0, arch: 1, fore: 0, bendy: 0, head: [0, 0, 0], gape: 0.15, feet: RAT_FEET, tail: [-25, 5, -7], whip: 5, up: 1, eyes: 1, bristle: 0.5, hush: 0, flick: 0, dead: 0 };

export function paintRat(yaw: number, Q: RatPose, C: Canvas = RAT_CANVAS): BeastDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const body = seg([-8, 0, 6], Q.lean, Q.roll, Q.yaw, Q.at);
  const fore = seg([0, 0, 8], Q.fore, 0, Q.bendy, [0, 0, 0], body);
  const head = seg([11, 0, 8.4], Q.head[0], Q.head[1], Q.head[2], [0, 0, 0], fore);
  // (its fur wet: in strands, and lit along the back; the belly pale)
  const fur = of({ tones: B.fur, shine: 0.34, hollow: 0.2, at: (p, n) => { const s = hash(Math.floor(p[0] * 0.55 + p[2] * 0.4), Math.floor(p[1] * 0.9), 5); return { d: (s < 0.2 ? -0.9 : s > 0.84 ? 0.8 : 0) + (n[2] > 0.8 ? 0.3 : -0.5) }; } } as Stuff);
  const flesh = of({ tones: B.flesh, shine: 0.3, least: 0.36 });
  const tooth = of({ tones: B.tooth, least: 0.7 });
  const maw = of({ tones: B.maw });
  const a = Q.arch;
  g.ell(fur, 'body', [-6.5, 0, 7.6 + a], [7.2, 5.3, 6.0 + a * 0.5], 2, undefined, body);
  g.ell(fur, 'body', [0.6, 0, 8.2 + a * 1.4], [7, 4.5, 5], 2, undefined, body);
  g.ell(fur, 'body', [6.8, 0, 7.6], [5.6, 4.1, 4.7], 2, undefined, fore);
  g.cone(fur, 'body', [8, 0, 8.4], [12.6, 0, 9], 4, 3.3, 1.6, undefined, fore);
  // (wet points of fur along its spine and off its haunches: its outline is not smooth)
  for (let i = 0; i < 8; i++) {
    const x = 8 - i * 2.7, s = i > 2 ? body : fore;
    const z = 11.6 + a * (i > 1 && i < 6 ? 1.7 : 0.7) - (i > 6 ? 2.2 : i > 5 ? 0.8 : 0);
    g.cone(fur, 'body', s.to([x, (i % 2 ? 0.9 : -0.9), z - 0.6]), s.to([x - 2.6, (i % 2 ? 1.4 : -1.4), z + 1.1 + 1.5 * Q.bristle * (0.6 + 0.8 * hash(i, 1, 4))]), 1.3, 0.3, 0.8);
  }
  // ITS HEAD: a long wet snout, two great ears in the light, whiskers, two yellow teeth
  g.ell(fur, 'head', [13.4, 0, 9.4], [4.3, 3.4, 3.5], 1.4, undefined, head);
  g.cone(fur, 'head', [15.4, 0, 9], [21.4, 0, 7.4], 2.7, 1.35, 1.2, undefined, head);
  for (const s of [1, -1]) {
    g.ell(fur, 'head', [16.2, s * 1.9, 8.2], [2.2, 1.3, 1.4], 0.8, undefined, head);
    const n: V3 = norm([0.72, s * 0.5, 0.28]);
    const u: V3 = norm([-0.42, s * 0.42, 0.9]);
    const w = cross(n, u);
    const c = head.to([11, s * 3.7, 14]);
    g.ellOn(fur, 'ear' + s, c, mul(head.way(n), 0.75), mul(head.way(w), 2.7), mul(head.way(u), 3.4), 0.3);
    g.ellOn(flesh, 'inear' + s, add(c, mul(head.way(n), 0.55)), mul(head.way(n), 0.6), mul(head.way(w), 2.0), mul(head.way(u), 2.7), 0);
    for (let i = 0; i < 3; i++) g.cone(tooth, 'whisker' + s + i, head.to([19.4, s * 1.3, 7.8]), head.to([20.4 - i * 1.7, s * (6.6 - i * 0.4), 9.8 - i * 1.7]), 0.34, 0.26, 0);
  }
  g.ell(flesh, 'nose', [22, 0, 7.8], [1.1, 1.3, 1.1], 0.2, undefined, head);
  const jaw = seg([15, 0, 7], Q.gape * 38, 0, 0, [0, 0, 0], head);
  g.cone(fur, 'jaw', [14.6, 0, 6.6], [19.2, 0, 5.8], 1.8, 0.9, 0.8, undefined, jaw);
  if (Q.gape > 0.25) g.cone(maw, 'maw', head.to([15.4, 0, 7]), lerp3(head.to([19.6, 0, 6.8]), jaw.to([18.8, 0, 6.6]), 0.5), 1.5, 0.9, 0);
  for (const s of [0.55, -0.55]) { g.cone(tooth, 'tooth', head.to([20.6, s, 6.8]), head.to([20.6, s, 4.6 - Q.gape * 0.6]), 0.62, 0.4, 0); if (Q.gape > 0.3) g.cone(tooth, 'tooth2', jaw.to([18.9, s, 6.2]), jaw.to([19.2, s, 8]), 0.5, 0.35, 0); }
  // ITS LEGS: the hind ones a haunch, a hock and a long pink foot; the fore ones thin, with hands
  Q.feet.forEach((f0, i) => {
    const s = i % 2 === 0 ? 1 : -1;
    if (i < 2) {
      const top = fore.to([7.4, s * 3.2, 6]);
      const f = reach(top, f0, 9.6);
      const k = bend(top, f, 5, 5, [-0.8, s * 0.4, 0.1]);
      g.cone(fur, 'fl' + i, top, k, 2.1, 1.3, 0.8); g.cone(flesh, 'fh' + i, k, f, 1.05, 0.8, 0.4);
      const w = norm(sub(f, k), [0, 0, -1]);
      const go = norm(add([fore.way([1, 0, 0])[0], fore.way([1, 0, 0])[1], 0], mul(w, Math.max(0, f[2] - 2) * 0.12)));
      for (const o of [-0.45, 0, 0.45]) g.cone(flesh, 'fh' + i, f, add(f, [go[0] * 2.5 - go[1] * o * 2, go[1] * 2.5 + go[0] * o * 2, go[2] * 2.4 - 0.4]), 0.65, 0.35, 0.1);
    } else {
      const top = body.to([-6.6, s * 3.4, 7.4]);
      const f = reach(top, f0, 13.4);
      const kn = bend(top, add(f, [-1.4, 0, 2.6]), 6.2, 6.2, [1, s * 0.35, 0.2]);
      g.cone(fur, 'hl' + i, top, kn, 4.0, 2.4, 1); g.cone(fur, 'hl' + i, kn, add(f, [-2.2, 0, 2.8]), 2.0, 1.0, 0.8);
      const go = Q.dead > 0.5 || f[2] > 4 ? norm(sub(f, kn)) : body.way([1, 0, 0]);
      const q = norm([go[0], go[1], f[2] > 4 ? go[2] * 0.6 : 0]);
      g.cone(flesh, 'hf' + i, add(f, mul(q, -2.4)), add(f, mul(q, 2.4)), 1.05, 1.1, 0.4);
      for (const o of [-0.5, 0, 0.5]) g.cone(flesh, 'hf' + i, add(f, mul(q, 2)), add(add(f, mul(q, 4.6)), [-q[1] * o * 2, q[0] * o * 2, -0.2]), 0.62, 0.34, 0.1);
    }
  });
  // ITS TAIL, a whip: thick at the root, bare, lashing after it
  const root = body.to([-13, 0, 7.4]);
  const bk = body.way([-1, 0, 0]);
  const N = 9;
  const pts: V3[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const flat = lerp3(mul(bk, 9 * k), Q.tail, k * k);
    const sd: V3 = [-bk[1], bk[0], 0];
    const w = Math.sin(k * Math.PI * 1.7) * Q.whip;
    const p = add(add(root, flat), mul(sd, w));
    pts.push([p[0], p[1], Math.max(0.9, p[2] + Math.sin(k * Math.PI) * 3 * Q.up)]);
  }
  g.rod(flesh, 'tail', pts, pts.map((_, i) => lerp(1.75, 0.45, i / N)), 0.5);
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5 });
  const eyes: [number, number][] = [];
  for (const s of [1, -1]) {
    const nn = head.way(norm([0.6, s * 0.75, 0.4]));
    if (dot3(own, add(add(mul(g.F, nn[0]), mul(g.L, nn[1])), [0, 0, nn[2]])) < 0.02) continue;
    const p = g.W(head.to([16.2, s * 2.7, 10.4]));
    const q = lit.at(p);
    if (Q.eyes > 0.3) { lay(lit, p, Q.eyes > 1.4 ? ['kkkk', 'kppk', 'kwpk', '.kk.'] : ['kkk', 'kpk', 'kwk'], { k: '#150a20', p: '#ff4f8a', w: '#ffe2ea' }, 3); eyes.push([q[0], q[1]]); } else lay(lit, p, ['kk'], { k: '#150a20' }, 3);
  }
  if (Q.hush > 0.05) { const m = lit.at(g.W(head.to([21, 0, 6]))); hushOut(lit, m[0], m[1], m[2] + 5, Q.hush, [-0.1, -1], Q.flick, 3); }
  void len3; void clamp01;
  return { px: lit.px, lit, eyes };
}

// ================================================================================================ THE INKLING
const INK = ['#05040f', '#080716', '#0d0c22', '#141534', '#1e234e', '#30407c', '#7088cc', '#f4f8ff'];
export const INK_CANVAS: Canvas = { w: 190, h: 170, ax: 95, ay: 122 };
export interface InkPose {
  /** Its hips moved; its back bent forward and turned; its head up (less than 0: down) and turned. */
  hip: V3;
  lean: number;
  turn: number;
  head: number;
  look: number;
  handL: V3;
  handR: V3;
  footL: V3;
  footR: V3;
  spread: number;
  /** Run down into its pool: 0 up, 1 only the pool. How wide that is; how much of it has dried. */
  melt: number;
  pool: number;
  dry: number;
  eyes: number;
  /** Where the one white gleam is that runs over it, 0 (its hips) to 1 (its head). */
  gleam: number;
  /** Ink thrown off it: 0 none, up to 1 (how far it has flown), its way (0: all round; 1: before it). */
  fling: number;
  ahead: number;
  /** Its wet prints behind it: how far each lies back (its own lengths) and to which side, and how much is left of it. */
  prints: readonly (readonly [number, number, number])[];
  drip: number;
  dead: number;
}
export const INK_REST: InkPose = {
  hip: [0, 0, 0], lean: 40, turn: 0, head: 6, look: 0, handL: [14, 11, 2], handR: [11, -12, 2], footL: [2, 5.4, 1.4], footR: [-3, -5.4, 1.4], spread: 0.6, melt: 0, pool: 1, dry: 0, eyes: 1, gleam: 0.4, fling: 0, ahead: 0, prints: [], drip: 0, dead: 0,
};
export function paintInkling(yaw: number, Q: InkPose, C: Canvas = INK_CANVAS): BeastDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const m = Q.melt;
  // (as it runs down all of it sinks and spreads: every point lower and further out, every part thinner)
  const sink = (p: V3): V3 => [p[0] * (1 + 0.35 * m), p[1] * (1 + 0.45 * m), Math.max(0.4, p[2] * (1 - m) ** 1.15)];
  const th = (r: number): number => Math.max(0.35, r * (1 - 0.72 * m));
  const S = seg([0, 0, 11], Q.lean, 0, Q.turn, Q.hip);
  const H = seg([1, 0, 28], -Q.lean * 0.55 - Q.head, 0, Q.look, [0, 0, 0], S);
  let mid: V3 = S.to([0, 0, 12]), top: V3 = H.to([4, 0, 32]);
  mid = sink(mid); top = sink(top);
  const ax = sub(top, mid), al = dot3(ax, ax) || 1;
  // THE ONE WHITE GLEAM, running over it from its hips to its head; all else of it is nearly black
  const wet = of({
    tones: INK, shine: 0.3, hollow: 0.06,
    at: (p, n) => {
      const q: V3 = [dot3(p, g.F), dot3(p, g.L), p[2]];
      const k = dot3(sub(q, mid), ax) / al;
      const on = Math.abs(k - Q.gleam * 1.5 + 0.25 + 0.05 * Math.sin(q[1] * 1.3)) < 0.075 && n[2] > 0.1 && m < 0.6;
      const run = hash(Math.floor(q[1] * 0.8 + 50), Math.floor((q[2] + Q.drip * 14) / 5), 6) < 0.13 ? 1.2 : 0;
      return { d: on ? 5.4 : run - 1.5 };
    },
  } as Stuff);
  const pool = of({ tones: ['#05040f', '#080716', '#0d0c22', '#151636', '#2a3164', '#7084c4', '#eef4ff'], shine: 0.5, at: (p) => ({ d: hash(Math.floor((p[0] + p[1]) / 5), Math.floor((p[1] - p[0]) / 1.6), 12) < 0.07 ? 1.6 : -3.4 }) });
  const cone = (piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1.6): void => g.cone(wet, piece, sink(a), sink(b), th(ra), th(rb), bl);
  const ell = (piece: string, c: V3, r: V3, s: typeof S, bl = 2): void => { const k = 1 - m * 0.8; g.ellOn(wet, piece, sink(s.to(c)), mul(s.way([r[0], 0, 0]), 1 + 0.2 * m), mul(s.way([0, r[1], 0]), 1 + 0.2 * m), mul(s.way([0, 0, r[2]]), Math.max(0.12, k)), bl); };
  if (m < 0.97) {
    // ITS BODY: hollow-bellied, its back a hump that is its highest point, a head that hangs before its breast
    ell('body', [0, 0, 11.5], [4.8, 5.4, 4.4], S);
    cone('body', S.to([-0.6, 0, 13]), S.to([-2.2, 0, 21]), 4.0, 5.2, 2);
    ell('body', [-1.8, 0, 24], [5.8, 7.0, 5.6], S);
    for (const s of [1, -1]) cone('body', S.to([-1, s * 4, 25]), S.to([0.4, s * 8, 24]), 3.8, 2.9, 2);
    cone('body', S.to([1, 0, 26.6]), H.to([2.6, 0, 31]), 3.0, 2.8, 1.6);
    ell('head', [4, 0, 33.4], [5.2, 4.6, 5.4], H, 1.2);
    cone('head', H.to([0, 0.6, 34]), H.to([-4.6, 1.8, 29.6]), 3.2, 1, 1.6); cone('head', H.to([0, -2, 33.6]), H.to([-3.4, -4.2, 29]), 2.6, 0.8, 1.4);
    for (const s of [1, -1]) cone('head', H.to([7.4, s * 0.8, 36.6]), H.to([6.8, s * 4, 35.6]), 1.3, 1, 0.8);
    cone('head', H.to([5.6, 0, 30.4]), H.to([6.6, 0, 27.6]), 3, 1.5, 1.6);
    // (ink hanging off its brow, its chin, its back, its elbows, drawn out into drops)
    const drop = (p: V3, l: number, r: number, i: number): void => {
      const k = mod(Q.drip + hash(i, 1, 44), 1);
      const q = sink(p);
      const e: V3 = [q[0], q[1], Math.max(0.6, q[2] - l * (0.45 + 0.75 * k) * (1 - m))];
      g.cone(wet, 'body', q, e, th(r), th(r * 0.34), 0.8);
      if (k > 0.7 && q[2] - l > 5) { const y = Math.max(0.8, e[2] - (k - 0.7) * 26); g.ellOn(wet, 'fall' + i, [e[0], e[1], y], [0.8, 0, 0], [0, 0.8, 0], [0, 0, 1.4], 0); }
    };
    drop(H.to([6.4, 0.6, 27.8]), 6, 1.3, 1); drop(H.to([1, 3.6, 31]), 7, 1.2, 2); drop(H.to([1, -3.8, 31]), 5, 1.2, 3);
    drop(S.to([3.6, 3, 17]), 8, 1.4, 4); drop(S.to([3.4, -3.4, 18]), 6, 1.3, 5); drop(S.to([-5.8, 1.6, 20]), 8, 1.4, 6); drop(S.to([-5.6, -2.6, 22]), 10, 1.3, 7);
    for (const s of [1, -1]) {
      const sh = S.to([0.4, s * 8, 24]);
      const f = reach(sh, s === 1 ? Q.handL : Q.handR, 28.4);
      const el = bend(sh, f, 14, 14.8, [-0.5, s * 1, 0.7]);
      cone('arm' + s, sh, el, 2.8, 1.7, 1); cone('arm' + s, el, f, 1.7, 1.5, 1);
      drop(el, 9, 1.2, 8 + s); drop(lerp3(el, f, 0.5), 6, 1, 11 + s);
      // (its fingers: four, as long as its forearm is, each a drawn-out drop)
      const w = norm(sub(f, el), [1, 0, 0]);
      const out = norm([lerp(w[0], 1, 0.3), w[1] * 0.6, 0], [1, 0, 0]);
      const sd: V3 = [-out[1], out[0], 0];
      ell('arm' + s, S.back(f), [2, 2, 1.7], S, 1);
      for (let i = 0; i < 4; i++) {
        const o = (i - 1.5) * (0.36 + 0.42 * Q.spread);
        const go = norm(add(mul(out, 1), mul(sd, o * 0.9)));
        const high = f[2] > 6;
        const a = add(f, mul(go, 1.6));
        const b = add(a, high ? add(mul(go, 5.2), mul(w, 3)) : add(mul(go, 4), [0, 0, 2.6 * (1 - m)]));
        const c = add(b, high ? add(mul(go, 2.6), [0, 0, -4.4]) : [go[0] * 4.2, go[1] * 4.2, -f[2] - 2.4]);
        cone('claw' + s + i, a, b, 1.15, 0.95, 0.5); cone('claw' + s + i, b, [c[0], c[1], Math.max(0.5, c[2])], 0.95, 0.35, 0.4);
      }
      const hp = S.to([0, s * 3.4, 10.4]);
      const ft = s === 1 ? Q.footL : Q.footR;
      const kn = bend(hp, ft, 7.4, 7.6, [0.9, s * 0.7, 0.3]);
      cone('leg' + s, hp, kn, 3.2, 2.2, 1.2); cone('leg' + s, kn, ft, 2.2, 1.9, 1.2);
      g.ellOn(wet, 'leg' + s, sink(add(ft, [1.4, 0, -0.4])), [3.8, 0, 0], [0, 2.6, 0], [0, 0, 1.1], 1);
    }
  }
  // ITS POOL: lobes of ink about its feet, one shape, flat, its edge caught by the light
  const pr = (4.4 + 7.4 * m) * Q.pool * (1 - 0.35 * Q.dry);
  if (pr > 1.2) for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + hash(i, 1, 21), far = pr * (0.45 + 0.75 * hash(i, 2, 21)), r = pr * (0.34 + 0.34 * hash(i, 3, 21)) * (Q.dry > 0 && hash(i, 4, 21) < Q.dry * 0.8 ? 0.4 : 1);
    g.ellOn(pool, 'pool', [Math.cos(a) * far * 1.1 + Q.hip[0] * 0.5, Math.sin(a) * far, 0.1], [r * 1.25, 0, 0], [0, r * 1.05, 0], [0, 0, 0.62], 1.2);
  }
  if (m > 0.3 || Q.pool > 1.2) g.ellOn(pool, 'pool', [Q.hip[0] * 0.5, 0, 0.1], [pr * 0.9, 0, 0], [0, pr * 0.85, 0], [0, 0, 0.7 + 0.5 * m * (1 - Q.dry)], 1.2);
  // (WHERE IT HAS TROD: a print of each foot and hand, drying behind it)
  Q.prints.forEach(([x, y, k], i) => { if (k > 0.1) { g.ellOn(pool, 'print' + i, [x, y, 0], [3.4 * k, 0, 0], [0, 2.4 * k, 0], [0, 0, 0.45], 0); if (k > 0.4) for (const o of [-1, 0, 1]) g.ellOn(pool, 'print' + i, [x + 3.6 * k, y + o * 1.6 * k, 0], [1.1 * k, 0, 0], [0, 0.6 * k, 0], [0, 0, 0.4], 0); } });
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5 });
  const eyes: [number, number][] = [];
  if (Q.eyes > 0.25 && m < 0.75) {
    const f0 = H.way([1, 0, 0.1]);
    if (dot3(own, add(add(mul(g.F, f0[0]), mul(g.L, f0[1])), [0, 0, f0[2]])) > 0.05) for (const s of [1, -1]) {
      const at0 = sink(H.to([8.4, s * 2.3, 34]));
      const p = g.W(at0);
      const q = lit.at(p);
      // (two holes, unlike: what is inside it is pale and burns pink at the rim)
      lay(lit, p, Q.eyes > 1.2 ? ['.pp.', 'pwwp', 'pwwp', 'pwwp', '.pp.'] : s === 1 ? ['.p.', 'pwp', 'pwp', '.p.'] : ['.p.', 'pwp', '.p.'], { p: '#d82a68', w: '#ffe6ec' }, 4.5);
      eyes.push([q[0], q[1]]);
    }
  }
  if (Q.fling > 0) {
    const o = lit.at(g.W([0, 0, 0])), f = lit.at(g.W([20, 0, 0]));
    const vx = (f[0] - o[0]) / 20, vy = (f[1] - o[1]) / 20;
    for (let i = 0; i < 26; i++) {
      const a = hash(i, 1, 90) * TAU, k = Q.fling, go = (8 + 30 * hash(i, 2, 90)) * k ** 0.7;
      const h0 = 10 + 14 * hash(i, 3, 90), z = h0 + 26 * hash(i, 4, 90) * k - 46 * k * k;
      const wx = Q.ahead ? vx * (14 + go) + Math.cos(a) * 6 * k : Math.cos(a) * go * 1.1, wy = Q.ahead ? vy * (14 + go) + Math.sin(a) * 4 * k : Math.sin(a) * go * 0.6;
      const x = Math.round(C.ax + wx), y = Math.round(C.ay + wy - Math.max(0, z));
      const r = (i % 5 === 0 ? 2 : i % 2 ? 1 : 0) * (k > 0.8 ? 0.5 : 1);
      for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) {
        if (Math.hypot(p, q * (z <= 0 ? 1.8 : 1)) > r + 0.4 || x + p < 0 || y + q < 0 || x + p >= C.w || y + q >= C.h) continue;
        const c = rgb(p < 0 && q < 0 && r > 0 ? INK[6] : INK[1]);
        lit.px.d.set([c[0], c[1], c[2], 255], ((y + q) * C.w + x + p) * 4);
      }
    }
  }
  return { px: lit.px, lit, eyes };
}
export const INK_TONES = INK;
