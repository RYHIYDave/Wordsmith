// THE FLESHMANCER'S FIGHT, DRAWN (docs/audit/2026-12-23/flesh-fight/; tools/flesh_fight_drawn.ts paints it, tools/flesh_fight_drawn.py lays it out).
// NOTHING OF IT IS IN THE GAME. It stands on his live painter (art/fleshmancer_anew.ts) and adds what is new of him:
//   THE BORROWED FLESH: closed skin, pale and cold as candle wax, never red and never open (the owner's pick, art/fleshmancer.ts: "Nothing gory").
//     He kneads it as a potter kneads clay. First it is one great arm at his left shoulder; then two that carry him; then the hall has it.
//   what is made of it and of his bones: the hand that walks, the ribs of the hall, the cords in its floor, the heart.
// Lengths are his (art/fleshmancer_anew.ts): x the way he faces, y to his left, z up.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { BONE, DEAD, FIRE7, ROBE, RUBBLE, TRIM, WARM, at3, boneOf, clamp, mixn, sq, turn } from './fleshmancer_anew';

/** The borrowed flesh: wax by candlelight, its dark a cold violet. */
export const WAX = ramp7('#2c1a44', '#553058', '#87506e', '#b87a84', '#dba292', '#f1ccae', '#fdead0');
export const waxStuff = (b: Solid7, warm = 0): number => b.stuff({ ramp: WAX, gain: 1.3, lift: 0.02 + warm, edge: true, whole: 5 });

/** A line through points, smooth, `n` places. */
export function through(Q: readonly V3[], n: number): V3[] {
  const out: V3[] = [], m = Q.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * m, a = Math.min(m - 1, Math.floor(u)), v = u - a;
    const A = Q[Math.max(0, a - 1)], B = Q[a], C = Q[a + 1], E = Q[Math.min(m, a + 2)];
    out.push([0, 1, 2].map((d) => 0.5 * (2 * B[d] + (C[d] - A[d]) * v + (2 * A[d] - 5 * B[d] + 4 * C[d] - E[d]) * v * v + (3 * B[d] - A[d] - 3 * C[d] + E[d]) * v ** 3)) as unknown as V3);
  }
  return out;
}
const lerpR = (r: readonly number[], k: number): number => { const u = clamp(k) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(u)); return mixn(r[i], r[i + 1], u - i); };

/** A LIMB OF BORROWED FLESH along `Q`, `r` thick at even places of it; in great bellies wound once about it, no tube. */
export function limb(b: Solid7, name: string, m: number, Q: readonly V3[], r: readonly number[], ref: V3, seed = 1, n = 12, bel = 0.17): V3[] {
  const P = through(Q, n);
  b.loft(name, m, along(P.map((p, i) => ({ p, x: lerpR(r, i / n), y: lerpR(r, i / n) })), ref, 11, 0, (i, deg) => {
    const k = i / n, w = deg + 150 * k + seed * 70;
    return 1 + bel * Math.cos(w * (Math.PI / 180) * 3) * Math.sin(Math.PI * clamp(k * 1.05)) + 0.05 * (hash(i, seed, 3) - 0.5);
  }), { cap: [true, true], dk: (i, j) => ((i + j) % 5 === 0 ? -0.05 : 0.01) });
  return P;
}
/** A strip of his dead's robes wound round a limb. */
export function wrap(b: Solid7, name: string, m: number, P: readonly V3[], i0: number, r: number, ref: V3, wide = 1.8): void {
  const p = P[i0], t = norm(sub(P[Math.min(P.length - 1, i0 + 1)], P[Math.max(0, i0 - 1)]));
  b.loft(name, m, along([{ p: at3(p, t, -wide), x: r, y: r }, { p, x: r * 1.05, y: r * 1.05 }, { p: at3(p, t, wide), x: r, y: r }], ref, 10), {});
}

export interface HandWay { w: V3; d: V3; n: V3; big: number; curl: number | readonly number[]; spread?: number; thumb?: number; side: 1 | -1; hot?: boolean }
/** A GREAT HAND of the same flesh, bone breaking through at its knuckles and its nails: `w` its wrist, `d` its way, `n` the way its back looks. */
export function greatHand(b: Solid7, name: string, m: { wax: number; bone: number }, h: HandWay): V3[] {
  const { w, big: B } = h, d = norm(h.d), n = sq(h.n, d), a = norm(cross(n, d)), tips: V3[] = [];
  const cu = (i: number): number => (typeof h.curl === 'number' ? h.curl : h.curl[i]);
  const sp = h.spread ?? 1;
  const pal = (u: number, wd: number, th: number, up = 0): V3[] => [[-1, -0.55], [-1.06, 0.3], [-0.6, 1], [0, 1.12], [0.6, 1], [1.06, 0.3], [1, -0.55], [0.35, -0.95], [-0.35, -0.95]].map(([p, q]) => at3(w, d, u * B, a, p * wd * B, n, (q * th + up) * B));
  b.loft(`${name}palm`, m.wax, [pal(-0.12, 0.3, 0.3), pal(0.1, 0.36, 0.33), pal(0.42, 0.52, 0.3, 0.03), pal(0.8, 0.58, 0.27, 0.03), pal(1.0, 0.5, 0.18, 0)], { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? -0.04 : 0.02) + (i === 3 ? 0.03 : 0) });
  const finger = (nm: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number): void => {
    const ax = norm(cross(nn, dir));
    let p = base, v = dir;
    const pts: V3[] = [at3(p, v, -0.12 * B), p];
    [0.44, 0.32, 0.24].forEach((f, j) => { v = turn(v, ax, j === 0 ? bend * 0.7 : bend); p = at3(p, v, L * f * B); pts.push(p); });
    const R = [r, r * 1.12, r * 1.02, r * 0.9, r * 0.55].map((q) => q * B);
    b.loft(nm, m.wax, along(pts.map((q, i) => ({ p: q, x: R[i], y: R[i] * 0.95 })), nn, 7, 20, (i, deg) => 1 + (i === 1 || i === 2 ? 0.1 * Math.max(0, Math.cos((deg * Math.PI) / 180)) : 0)), { cap: [true, true] });
    // (the knuckle's bone, bare; the nail: a claw of bone)
    const k = at3(pts[1], nn, R[1] * 0.92);
    b.ball(`${nm}k`, m.bone, k, mul(dir, 0.085 * B), mul(ax, 0.075 * B), mul(nn, 0.05 * B), 3, 6);
    const e = pts[4], v2 = turn(v, ax, 14);
    b.loft(`${nm}c`, m.bone, along([{ p: at3(e, v, -0.06 * B, nn, 0.02 * B), x: 0.055 * B, y: 0.06 * B }, { p: at3(e, v, 0.06 * B, nn, 0.01 * B), x: 0.045 * B, y: 0.05 * B }, { p: at3(e, v2, 0.19 * B), x: 0.008 * B, y: 0.008 * B }], nn, 5), { cap: [true, true] });
    tips.push(at3(e, v2, 0.19 * B));
  };
  const LONG = [0.82, 0.98, 0.94, 0.74];
  for (let i = 0; i < 4; i++) {
    const k = ((i - 1.5) / 1.5) * h.side, c = cu(i);
    const dir = norm(at3(d, a, k * 0.42 * sp * (1 - 0.7 * c), n, 0.12 * (1 - c)));
    finger(`${name}f${i}`, at3(w, d, 0.95 * B, a, k * 0.42 * B, n, 0.03 * B), dir, sq(n, dir), LONG[i], mixn(8, 78, c), 0.135);
  }
  const tc = h.thumb ?? cu(0) * 0.7;
  const td = norm(at3(mul(d, 0.7), a, -h.side * mixn(0.95, 0.25, tc), n, -0.55 * tc));
  finger(`${name}th`, at3(w, d, 0.3 * B, a, -h.side * 0.42 * B, n, -0.02 * B), td, sq(at3(n, a, -h.side * 0.5), td), 0.86, mixn(6, 40, tc), 0.155);
  return tips;
}

/** A great bow of bone along `Q`: a rib, flat, thick at its root, its tip a point. */
export function greatRib(b: Solid7, name: string, m: number, Q: readonly V3[], r: number, ref: V3, n = 14, tip = 0.12): V3[] {
  const P = through(Q, n);
  b.loft(name, m, along(P.map((p, i) => { const k = i / n, w = r * (k < 0.12 ? 1.25 - k * 2 : 1) * mixn(1, tip, clamp((k - 0.35) / 0.65) ** 1.5); return { p, x: w, y: w * 0.72 }; }), ref, 7, 10), { cap: [true, true], dk: (i) => (i % 4 === 0 ? -0.04 : 0.01) });
  return P;
}

export interface PropStuffs { wax: number; waxHot: number; bone: number; old: number; robe: number; trim: number; stone: number; fire: number; black: number }
/** Any solid of these stuffs as a picture. */
export function paintProp(canvas: { w: number; h: number; ax: number; ay: number }, view: PaintView, make: (b: Solid7, m: PropStuffs) => void, rim = true, k = 1): { px: Px; at: (p: V3) => [number, number] } {
  const st0 = stage(view, canvas.ax, canvas.ay, canvas), st = k === 1 ? st0 : { ...st0, at: (p: V3) => st0.at(mul(p, k)), near: (p: V3) => st0.near(mul(p, k)) };
  const b = new Solid7();
  b.fire = WARM;
  const m: PropStuffs = {
    wax: waxStuff(b), waxHot: b.stuff({ ramp: ramp7('#5a1048', '#96205a', '#d23a68', '#f4687a', '#ff9a80', '#ffc89a', '#fff0c8'), gain: 1.25, lift: 0.04, whole: 5, takes: 0.8 }), bone: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.06, edge: true, whole: 4 }), old: b.stuff({ ramp: DEAD, gain: 1.35, lift: 0, whole: 3 }),
    robe: b.stuff({ ramp: ROBE, gain: 1.35, lift: 0.04, edge: true, whole: 5 }), trim: b.stuff({ ramp: TRIM, gain: 1.2, lift: -0.02 }), stone: b.stuff({ ramp: RUBBLE, gain: 1.3 }),
    fire: b.stuff({ ramp: FIRE7, takes: 0, glows: true, paint: (u, _v, tn) => Math.round(u) - tn }), black: b.stuff({ ramp: ramp7('#080414', '#080414', '#0a0518', '#0c061c', '#0c061c', '#0c061c', '#0c061c'), takes: 0 }),
  };
  make(b, m);
  const d = paint7(b, st, [], canvas.w, canvas.h, null);
  if (rim) edge(d.px, ENEMY_RIM);
  const at = st.at;
  return { px: d.px, at: (p) => at(p) as [number, number] };
}

/** THE HAND THAT WALKS: on its fingertips, its wrist a stump in the air with the rags of his dead trailing from it. `ph`: its step; `up`: reared. */
export function walkingHand(b: Solid7, m: PropStuffs, B: number, ph: number, up = 0): void {
  const c: V3 = [0, 0, B * (0.78 + 0.25 * up)], d = norm([1, 0, -0.12 + 0.7 * up]), n = sq([0, 0, 1], d), a = cross(n, d);
  const pal = (u: number, wd: number, th: number): V3[] => [[-1, -0.4], [-1, 0.35], [-0.55, 1], [0, 1.15], [0.55, 1], [1, 0.35], [1, -0.4], [0.35, -0.9], [-0.35, -0.9]].map(([p, q]) => at3(c, d, u * B, a, p * wd * B, n, q * th * B));
  // (the wrist rears up behind like a neck cut short, bound shut with cloth)
  const wr = through([at3(c, d, -0.35 * B), at3(c, d, -0.85 * B, n, 0.2 * B), at3(c, d, -1.15 * B, n, 0.62 * B)], 5);
  b.loft('wrist', m.wax, along(wr.map((p, i) => ({ p, x: B * (0.36 - 0.01 * i), y: B * (0.38 - 0.01 * i) })), a, 10, 0, (i, g) => 1 + 0.07 * Math.cos(((g + i * 30) * Math.PI) / 60)), { cap: [true, true] });
  wrap(b, 'w1', m.robe, wr, 3, B * 0.42, a, B * 0.08);
  wrap(b, 'w2', m.robe, wr, 5, B * 0.4, a, B * 0.1);
  for (let i = 0; i < 4; i++) { const e = wr[5], s = (i - 1.5) * 0.24 * B; b.loft(`rag${i}`, m.robe, [[at3(e, a, s - 0.09 * B, n, 0.05 * B), at3(e, a, s + 0.09 * B, n, 0.05 * B)], [at3(e, a, s * 1.2 - 0.08 * B, d, -0.4 * B, n, (0.12 - 0.1 * i) * B), at3(e, a, s * 1.2 + 0.08 * B, d, -0.4 * B, n, (0.05 - 0.1 * i) * B)], [at3(e, a, s * 1.5, d, -(0.75 + 0.14 * (i % 3)) * B, n, (-0.2 - 0.12 * i) * B), at3(e, a, s * 1.5 + 0.03 * B, d, -(0.75 + 0.14 * (i % 3)) * B, n, (-0.22 - 0.12 * i) * B)]], { open: true }); }
  b.loft('palm', m.wax, [pal(-0.5, 0.34, 0.32), pal(-0.15, 0.5, 0.34), pal(0.25, 0.58, 0.32), pal(0.5, 0.5, 0.24)], { cap: [true, true], dk: (_i, j) => (j % 3 === 0 ? -0.04 : 0.02) });
  const leg = (nm: string, root: V3, foot: V3, r: number, high: number): void => {
    const o = norm([foot[0] - root[0], foot[1] - root[1], 0]), mid = at3(lerp3(root, foot, 0.42), [0, 0, 1], high * B, o, 0.1 * B), low = at3(lerp3(root, foot, 0.85), [0, 0, 1], 0.24 * B, o, 0.08 * B);
    const P = [root, mid, low, at3(foot, [0, 0, 1], 0.12 * B)];
    b.loft(nm, m.wax, along(P.map((p, i) => ({ p, x: r * B * [1, 1.14, 0.94, 0.55][i], y: r * B * [1, 1.14, 0.94, 0.55][i] })), a, 7, 20), { cap: [true, true] });
    b.ball(`${nm}k`, m.bone, at3(mid, [0, 0, 1], r * B * 1.0), mul(o, 0.09 * B), mul(cross([0, 0, 1], o), 0.08 * B), [0, 0, 0.05 * B], 3, 6);
    b.loft(`${nm}c`, m.bone, along([{ p: at3(foot, [0, 0, 1], 0.2 * B, o, -0.03 * B), x: 0.07 * B, y: 0.07 * B }, { p: at3(foot, [0, 0, 1], 0.1 * B, o, 0.05 * B), x: 0.055 * B, y: 0.055 * B }, { p: at3(foot, o, 0.1 * B), x: 0.01 * B, y: 0.01 * B }], a, 5), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, st = Math.sin(ph + i * 1.9), lift = Math.max(0, Math.cos(ph + i * 1.9)) * 0.22 + up * (i < 2 ? 0.9 : 0.1);
    leg(`f${i}`, at3(c, d, 0.42 * B, a, s * 0.42 * B), [c[0] + (1.25 - 0.18 * Math.abs(s) + 0.28 * st) * B, -s * -0.0 + a[1] * s * 0.95 * B, lift * B], 0.15, 0.42);
  }
  leg('th', at3(c, d, -0.1 * B, a, -0.45 * B), [c[0] + (0.25 + 0.2 * Math.sin(ph + 2)) * B, -1.15 * B * Math.sign(a[1] || 1), 0], 0.17, 0.3);
}

/** THE HEART: a cage of ribs closed round a lump of the same flesh, his fire inside it; `beat` 0 slack to 1 clenched. No ring and no dot in it, or it is an eye. */
export function heartOf(b: Solid7, m: PropStuffs, c: V3, R: number, beat: number, hot: number): void {
  const s = 1 - 0.1 * beat;
  // (the lump: broad and lopsided above, a blunt point below, a deep furrow slantwise across it)
  const row = (z: number, rx: number, ry: number, ox: number, oy: number): V3[] => ring([c[0] + ox * R, c[1] + oy * R, c[2] + z * R], [rx * R * s, 0, 0], [0, ry * R * s, 0], 14, (deg) => 1 + 0.08 * Math.cos((deg * 3 * Math.PI) / 180 + z * 2) - 0.2 * Math.exp(-(((((deg - 20 - z * 60) % 360) + 540) % 360 - 180) ** 2) / 260));
  b.loft('lump', hot > 0.5 ? m.waxHot : m.wax, [row(-1.25, 0.1, 0.1, 0.12, -0.22), row(-0.95, 0.4, 0.4, 0.1, -0.16), row(-0.45, 0.72, 0.76, 0.03, -0.06), row(0.05, 0.86, 0.95, 0, 0.02), row(0.5, 0.8, 0.92, 0, 0.06), row(0.82, 0.5, 0.6, 0, 0.12), row(0.95, 0.12, 0.2, 0, 0.12)], { cap: [true, true] });
  // (what goes in and out of it: three stumps of flesh, that run on as the cords it hangs by)
  const up: [V3, V3, V3, number][] = [[[0, 0.3, 0.6], [0.05, 0.75, 1.3], [0.1, 1.5, 1.7], 0.3], [[0, -0.25, 0.7], [0, -0.55, 1.3], [-0.05, -1.4, 1.55], 0.24], [[-0.1, 0.05, 0.8], [-0.2, 0.12, 1.5], [-0.2, -0.05, 2.3], 0.34]];
  up.forEach(([p, q, e, r], i) => limb(b, `tube${i}`, m.wax, [p, q, e].map((v) => add(c, mul(v, R))), [r * R, r * R * 0.85, r * R * 0.6], [1, 0, 0], i + 3, 8));
  // (the cage: five pairs of ribs from a spine behind it, their tips not quite meeting before it)
  for (let i = 0; i < 4; i++) for (const S of [1, -1]) {
    const z = 0.72 - i * 0.46, w = [0.98, 1.14, 1.02, 0.72][i] * (1 + 0.05 * (1 - beat));
    greatRib(b, `cage${i}${S}`, m.bone, [[-0.95, 0.05 * S, z + 0.12], [-0.6, w * 0.82 * S, z + 0.1], [0.15, w * S, z - 0.06], [0.82, w * 0.62 * S, z - 0.24], [1.02, 0.17 * S, z - 0.3]].map((v) => add(c, mul(v as unknown as V3, R))), 0.085 * R, [0, 0, 1], 10, 0.45);
  }
  // (his fire, seen between the ribs, in slanting rents of the lump)
  if (hot > 0.2) {
    b.glows.push({ a: at3(c, [0, 0, 1], -R * 0.7), b: at3(c, [0, 0, 1], R * 0.7), r: R * 1.5, k: 1.3 * hot });
    const T = hot > 0.8 ? 5 : 4;
    for (const [y, z, l, w, sl] of [[0.28, 0.28, 0.5, 0.1, 0.5], [-0.34, 0.12, 0.42, 0.09, -0.5], [0.02, -0.42, 0.46, 0.09, 0.35]] as const) {
      const p: V3 = [c[0] + R * 0.95 * s * Math.sqrt(Math.max(0.1, 1 - y * y - z * z * 0.6)), c[1] + y * R, c[2] + z * R];
      b.quad('rent', m.fire, at3(p, [0, 1, 0], -w * R, [0, 0, 1], 0), at3(p, [0, 1, 0], -sl * l * R * 0.7, [0, 0, 1], -l * R * 0.6), at3(p, [0, 1, 0], w * R), at3(p, [0, 1, 0], sl * l * R * 0.7, [0, 0, 1], l * R * 0.6), 0, -1, [T, 0, T, 0]);
    }
  }
}
export { boneOf, len, dot };
