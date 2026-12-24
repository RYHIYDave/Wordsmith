// WHAT THE HOLLOW STAG PAINTED ANEW MAKES OF THE CLEARING (tools/stag_anew_fx_bake.ts; godot/scripts/act1/stag_anew_marks.gd): THE WALL of roots and thorns, and THE
// SHOOTS that come up out of the ground where a blow of his will fall: his warnings are made of his own wood. Few pieces, large, under the figures' one light.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { hash } from './kit';
import { stage } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const THORN = ramp7('#150d28', '#261732', '#3c2338', '#5a3742', '#80564f', '#ad8364', '#dcb988');
const ROOT = ramp7('#150b2a', '#26133f', '#3c2058', '#573272', '#754c8c', '#9a72ac', '#dcc0e4');
const FRESH = ramp7('#3a2638', '#5e4044', '#8c6450', '#bc9064', '#e0be88', '#f6e2b4', '#fffae0');
const EARTH = ramp7('#120c1e', '#22162a', '#382330', '#543738', '#765242', '#9c7450', '#c89e6c');
const MOSS = ramp7('#10202a', '#18322f', '#264a34', '#3c6438', '#5a7f42', '#84a052', '#b8c878');
/** The enemy's pink at a shoot's point: cold, and as the blow is about to fall. */
const POINT = [ramp7('#6c1450', '#8e1c5c', '#a81e64', '#c02470', '#d8307c', '#ec4c8c', '#ff86a8'), ramp7('#d82a7a', '#f0408a', '#ff5a96', '#ff78a4', '#ff96b0', '#ffbcc4', '#ffe8dc')];
const sm = (v: number): number => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };

export const FX_CANVAS = { w: 170, h: 200, ax: 85, ay: 160 } as const;
/** A clump of the wall: six pictures as it bursts up, one standing, eight as it sinks, seven splintered and growing back. */
export const WALL_KINDS = 8, WALL_FRAMES = { rise: 6, stand: 6, sink: 7, sinkN: 8, broken: 15, brokenN: 7, all: 22 } as const;
/** The shoots: so many kinds, so many heights, cold and hot. */
export const SHOOT_KINDS = 6, SHOOT_STEPS = 5;

function stem(b: Solid7, name: string, m: number, ps: readonly V3[], r0: number, r1: number, grown: number, thorn: number, seed: number, cut?: number): void {
  const n = ps.length - 1, k = Math.min(1, grown) * n;
  if (k < 0.4) return;
  const at = (u: number): V3 => { const f = Math.min(n - 1, Math.floor(u)); return lerp3(ps[f], ps[f + 1], u - f); };
  const N = Math.ceil(k * 2), q = Array.from({ length: N + 1 }, (_, i) => { const u = (i / N) * k, w = u / n; return { p: at(u), x: Math.max(0.3, (r0 + (r1 - r0) * w) * Math.min(1, ((k - u) / n) * 3.2 + (cut === undefined ? 0.06 : 0.8))), y: Math.max(0.3, (r0 + (r1 - r0) * w) * 0.86 * Math.min(1, ((k - u) / n) * 3.2 + (cut === undefined ? 0.06 : 0.8))) }; });
  b.loft(name, m, along(q, [1, 0.3, 0], 6, 20), { cap: [true, true], dk: (i) => (hash(i, seed, 5) - 0.5) * 0.14 });
  if (cut !== undefined) { const e = q[N].p, d = norm(sub(q[N].p, q[N - 1].p)), s = norm(cross(d, [0.3, 1, 0])); for (let i = 0; i < 4; i++) { const o = (i - 1.5) * r0 * 0.4; b.tri(`${name}cut${i}`, cut, add(e, mul(s, o - 1.1)), add(e, mul(s, o + 1.1)), add(e, add(mul(d, 4 + 5 * hash(i, seed, 6)), mul(s, o))), 0.1); } }
  if (thorn > 0) for (let i = 2; i < N; i += 2) { const d = norm(sub(q[i + 1].p, q[i - 1].p)), a = hash(i, seed, 7) * 6.28, o = norm(cross(d, [Math.cos(a), Math.sin(a), 0.2])), L = thorn * (0.7 + 0.6 * hash(i, seed, 8)); b.tri(name, m, add(q[i].p, mul(d, -1.7)), add(q[i].p, mul(d, 1.5)), add(q[i].p, add(mul(o, L + q[i].x), mul(d, L * 0.35))), 0.12); }
}
const clod = (b: Solid7, name: string, m: number, c: V3, r: number, s: number): void => { const a = hash(s, 1, 9) * 3; b.block(name, m, c, [Math.cos(a) * r, Math.sin(a) * r, r * 0.25], [-Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0], [0, 0.3, r * 0.6]); };

/** ONE CLUMP of the wall, a picture of its life. */
export function wallAnew(kind: number, frame: number): Px {
  const W = WALL_FRAMES, h = (i: number): number => hash(kind, i, 21), b = new Solid7();
  const m = { thorn: b.stuff({ ramp: THORN, gain: 1.3, lift: 0.02, edge: true, whole: 3 }), root: b.stuff({ ramp: ROOT, gain: 1.2, lift: -0.02, gloss: 0.92, shine: 1 }), fresh: b.stuff({ ramp: FRESH, gain: 1.1, lift: 0.1 }), earth: b.stuff({ ramp: EARTH, gain: 1.15, edge: true }), moss: b.stuff({ ramp: MOSS, gain: 1.1 }) };
  const rise = frame < W.rise ? [0.34, 0.74, 1.06, 1.08, 1.03, 1.0][frame] : 1, sunk = frame >= W.sink && frame < W.broken ? 92 * sm((frame - W.sink + 0.6) / W.sinkN) : 0, broke = frame >= W.broken ? (frame - W.broken) / (W.brokenN - 1) : -1;
  const lean = frame < W.rise ? [0, 0, 3, 2, -1, 0][frame] : 0;
  // (two or three great trunks, each twisting its own way to a point; a violet root arched over from foot to foot)
  const trunk = (i: number, x: number, y: number, tall: number, r: number, tx: number, ty: number): void => {
    const ps: V3[] = Array.from({ length: 6 }, (_, k) => { const u = k / 5, tw = Math.sin(u * 4.2 + h(i + 1) * 6) * 4.6 * u; return [x + tx * u * u + tw + lean * u, y + ty * u * u + Math.cos(u * 3.6 + h(i + 2) * 6) * 3.4 * u, -5 + (tall + 5) * u - sunk]; });
    if (broke >= 0) { stem(b, `t${i}`, m.thorn, ps, r, r * 0.4, 0.34 + 0.05 * h(i + 3), 4, i + kind * 9, m.fresh); if (broke > 0.15) stem(b, `n${i}`, m.root, ps.map((p, k) => add(p, [3 - k * 0.4, 2, 0]) as V3), r * 0.55, 0.6, broke * 0.98, 3, i + 40); } else stem(b, `t${i}`, m.thorn, ps, r, r * 0.4, rise, 6.4, i + kind * 9);
  };
  trunk(0, -13 + 4 * h(4), -6, 70 + 16 * h(5), 6.0 + 1.2 * h(6), -10 + 14 * h(7), 5 - 10 * h(8));
  trunk(3, 13 - 3 * h(9), 7, 54 + 18 * h(10), 4.8 + h(11), 8 - 8 * h(12), 6 - 12 * h(13));
  trunk(9, 3, -13 + 5 * h(24), 62 + 20 * h(25), 5.2 + h(26), 10 * (h(27) - 0.5), -8 * h(28));
  trunk(6, -2, 11 + 4 * h(14), 40 + 18 * h(15), 4.4, 12 * (h(16) - 0.5), 10 * (h(17) - 0.5));
  const g = broke >= 0 ? 0.55 + 0.45 * broke : frame < W.rise ? sm((frame + 1) / 3) : 1, s = h(18) > 0.5 ? 1 : -1;
  stem(b, 'arch', m.root, [[-21, 13 * s, -4 - sunk], [-17, 12 * s, 14 - sunk], [-5, 13 * s, 26 + 12 * h(19) - sunk], [9, 14 * s, 22 - sunk], [18, 11 * s, 8 - sunk], [21, 11 * s, -4 - sunk]], 2.7, 1.8, g, 2.6, kind + 70);
  // (the ground it came up through)
  const up = Math.min(1, rise) * (1 - Math.min(1, sunk / 90));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + h(20), r = 18 + 6 * h(21 + i); clod(b, `e${i}`, i % 3 === 1 ? m.moss : m.earth, [Math.cos(a) * r, Math.sin(a) * r * 0.9, 0.8 * up], (2.6 + 2.6 * h(30 + i)) * (0.4 + 0.6 * up), i + kind * 11); }
  if (frame < 4) for (let i = 0; i < 6; i++) { const a = h(40 + i) * 6.283, q = (frame + 1) / 30, v = 60 + 60 * h(46 + i); clod(b, `f${i}`, m.earth, [Math.cos(a) * (12 + v * q), Math.sin(a) * (12 + v * q), 6 + (150 + 80 * h(52 + i)) * q - 400 * q * q], 2.4 + 1.4 * h(58 + i), i); }
  return drawn(b);
}
/** ONE SHOOT: a thorned root's end pushing up through the ground, `step` how far, its point lit with the enemy's pink. */
export function shootAnew(kind: number, step: number, hot: 0 | 1): Px {
  const h = (i: number): number => hash(kind, i, 31), b = new Solid7(), k = (step + 1) / SHOOT_STEPS;
  const m = { root: b.stuff({ ramp: ROOT, gain: 1.25, lift: 0.03, gloss: 0.9, shine: 1, bold: 1.2 }), tip: b.stuff({ ramp: POINT[hot], lift: 0.2, glows: true, bold: 1.8 }), earth: b.stuff({ ramp: EARTH, gain: 1.2, lift: 0.03, edge: true, bold: 1.2 }) };
  const L = (25 + 10 * h(1)) * k, a = h(2) * 6.283, bend = 15 * k, ps: V3[] = [0, 0.33, 0.66, 1].map((u) => [Math.cos(a) * bend * u * u, Math.sin(a) * bend * u * u, -3 + (L + 3) * u]);
  stem(b, 'r', m.root, ps, 4.4, 1.5, 1, 3.4 * k, kind);
  b.loft('tip', m.tip, along([{ p: lerp3(ps[1], ps[2], 0.75), x: 3.0, y: 2.7 }, { p: ps[2], x: 2.9, y: 2.6 }, { p: add(lerp3(ps[2], ps[3], 1.2), [Math.cos(a) * 1.4 * k, Math.sin(a) * 1.4 * k, 0]), x: 0.3, y: 0.3 }], [1, 0, 0], 5), { cap: [true, true] });
  if (kind % 2) { const c = lerp3(ps[1], ps[2], 0.4); b.loft('side', m.root, along([{ p: c, x: 1.5, y: 1.4 }, { p: add(c, [Math.cos(a + 2) * 6 * k, Math.sin(a + 2) * 6 * k, 5 * k]), x: 0.4, y: 0.4 }], [1, 0, 0], 4), {}); }
  for (let i = 0; i < 5; i++) { const q = (i / 5) * 6.283 + h(3), r = 5 + 3 * k; clod(b, `e${i}`, m.earth, [Math.cos(q) * r, Math.sin(q) * r, 0.7], (1.8 + 1.9 * h(5 + i)) * (0.5 + 0.5 * k), i + kind * 7); }
  return drawn(b);
}
// --- THE PINE HE RUNS INTO: the wood sends it up at the end of his lane as he paws, long dead; his crown cracks it through and it goes over, away from him ---
export const PINE_CANVAS = { w: 560, h: 540, ax: 280, ay: 330 } as const;
/** Pictures: seven as it comes up, the last its stand; then, for each of eight ways it falls: twelve as it cracks, leans and comes down, four as the ground takes it. */
export const PINE = { rise: 7, fall: 12, sink: 4, ways: 8, fps: 20 } as const;
// (long dead: its bark ash, its needles rust: no other tree of this wood is so)
const BLACK = ramp7('#1a1826', '#2b2a3a', '#434454', '#626673', '#868d92', '#adb5ae', '#d9ddca');
const NEEDLES = ramp7('#1c1018', '#341a1e', '#542a24', '#7a402a', '#a05c34', '#c08044', '#e2b06c');
const LEAN = [5, 9, 15, 23, 34, 48, 64, 80, 90, 85, 90, 88];
/** `up` 0 to 6: it comes; `way` (0 to 7, an eighth turn each, his own x first) and `i`: it falls. */
export function pineAnew(up: number, way = -1, i = 0): Px {
  const b = new Solid7(), h = (k: number): number => hash(k, 5, 41), m = { bark: b.stuff({ ramp: BLACK, gain: 1.35, lift: -0.02, edge: true, whole: 3 }), green: b.stuff({ ramp: NEEDLES, gain: 1.3, lift: 0.02, edge: true }), fresh: b.stuff({ ramp: FRESH, gain: 1.1, lift: 0.1 }), root: b.stuff({ ramp: ROOT, gain: 1.2, gloss: 0.92, shine: 1 }), earth: b.stuff({ ramp: EARTH, gain: 1.15, edge: true }), dry: b.stuff({ ramp: ramp7('#1e1428', '#382430', '#5a3a30', '#805636', '#a87c40', '#ccaa58', '#ecd68c'), gain: 1.2, lift: 0.1, bold: 1.5 }) };
  const falls = way >= 0, a = (way * Math.PI) / 4, D: V3 = [Math.cos(a), Math.sin(a), 0], S: V3 = [-D[1], D[0], 0], th = falls ? (LEAN[Math.min(i, PINE.fall - 1)] * Math.PI) / 180 : 0, sunk = falls && i >= PINE.fall ? 60 * sm((i - PINE.fall + 1) / PINE.sink) : 0, high = 224, CUT = 46, tall = falls ? 1 : [0.2, 0.52, 0.86, 1.04, 0.98, 1.01, 1][up];
  // (above the break it goes over about it, and off it: its foot kicks back and drops)
  const off = falls ? sm((th - 0.4) / 1.0) : 0, piv: V3 = add(mul(D, 7 * Math.sin(th) - 14 * off), [0, 0, CUT - (CUT - 8) * off]);
  const at = (p: V3): V3 => { if (!falls) return [p[0], p[1], p[2] * tall - (1 - tall) * 12]; const q: V3 = [p[0], p[1], p[2] - CUT], f = q[0] * D[0] + q[1] * D[1], s = q[0] * S[0] + q[1] * S[1], c = Math.cos(th), n = Math.sin(th); return add(piv, add(add(mul(D, f * c + q[2] * n), mul(S, s)), [0, 0, q[2] * c - f * n - sunk])); };
  const line = (z: number): V3 => [3.4 * Math.sin(z * 0.031 + 1), 2.6 * Math.sin(z * 0.043), z], r = (z: number): number => 8.6 * 1.12 * (1 - z / (high + 26)) + 0.7;
  const loft = (name: string, z0: number, z1: number, f: (p: V3) => V3): void => b.loft(name, m.bark, along(Array.from({ length: 13 }, (_, k) => { const z = z0 + ((z1 - z0) * k) / 12; return { p: f(line(z)), x: r(z) * (1 + 0.1 * Math.sin(k * 2.3)), y: r(z) * 0.94 }; }), [1, 0.2, 0], 8, 10), { cap: [true, true], dk: (k, j) => (hash(k, j, 42) - 0.5) * 0.16 });
  const down = (p: V3): V3 => [p[0], p[1], p[2] - sunk];
  if (falls) {
    loft('foot', -4, CUT, down); loft('trunk', CUT + 2, high, at);
    // (torn, not cut: pale splinters standing on what is left, and on what goes)
    for (let k = 0; k < 11; k++) { const q = (k / 11) * 6.283, o: V3 = [Math.cos(q) * 5.2, Math.sin(q) * 5.2, 0], w: V3 = [-Math.sin(q) * 2.2, Math.cos(q) * 2.2, 0], c = line(CUT), L = 7 + 15 * h(k) ** 1.5; b.tri(`up${k}`, m.fresh, down(add(add(c, o), w)), down(sub(add(c, o), w)), down(add(add(c, mul(o, 0.8)), [0, 0, L]))); b.tri(`dn${k}`, m.fresh, at(add(add(c, o), add(w, [0, 0, 3]))), at(add(sub(add(c, o), w), [0, 0, 3])), at(add(add(c, mul(o, 0.8)), [0, 0, -L * 0.7]))); }
  } else loft('trunk', -4, high, at);
  // (its boughs: dead stubs below; above, few, each its own length, drooping, heavy with black needles)
  for (let k = 0; k < 19; k++) {
    const z = 54 + 8.8 * k + 5 * h(k + 20), q = k * 2.4 + h(k + 40), L = (k < 5 ? 11 + 9 * h(k + 60) : (54 - 2.2 * k) * (0.65 + 0.6 * h(k + 60))), o: V3 = [Math.cos(q), Math.sin(q), 0], c = line(z), whip = falls ? -9 * Math.sin(th) * (i < 9 ? 1 : 0.2) : 0, tip = add(c, add(mul(o, L), [0, 0, (k < 5 ? 4 : -9 - 0.12 * L)])), mid = add(c, add(mul(o, L * 0.5), [0, 0, k < 5 ? 1 : 1.5])), P = [c, mid, tip].map((p, j) => add(at(p), mul(D, whip * j * 0.5)) as V3).map((p): V3 => (falls ? [p[0], p[1], Math.max(0.8 - sunk, p[2])] : p));
    b.loft(`bough${k}`, m.bark, along([{ p: P[0], x: 2.1, y: 2 }, { p: P[1], x: 1.6, y: 1.5 }, { p: P[2], x: 0.6, y: 0.6 }], [0, 0, 1], 5), { cap: [true, true] });
    if (k >= 5) for (let j = 0; j < 6; j++) { const u = 0.25 + 0.14 * j, p = u < 0.5 ? lerp3(P[0], P[1], u * 2) : lerp3(P[1], P[2], (u - 0.5) * 2), d = norm(sub(P[2], P[0])), sd = norm(cross(d, [0, 0, 1]), S), w = (9 + 5 * h(j + k * 7)) * (1.1 - 0.5 * u); for (const e of [1, -1]) b.tri(`n${k}_${j}${e}`, m.green, p, add(p, add(mul(d, 7), mul(sd, e * w * 0.35))), add(p, add(add(mul(d, 3.5), mul(sd, e * w)), [0, 0, -4 - 5 * h(j * 3 + k)])), (h(j + k * 11) - 0.5) * 0.2); }
  }
  // (what holds it: roots, and the ground they tore)
  const g = falls ? 1 : Math.min(1, 0.4 + 0.12 * up);
  for (let k = 0; k < 5; k++) { const q = k * 1.26 + 0.4, o = (R: number, z: number): V3 => down([Math.cos(q + R * 0.012) * R * g, Math.sin(q + R * 0.012) * R * g, z * g]); b.loft(`r${k}`, k % 2 ? m.root : m.bark, along([{ p: o(4, 15), x: 3.6, y: 3.2 }, { p: o(12, 6), x: 3, y: 2.6 }, { p: o(21, 1), x: 1.8, y: 1.5 }, { p: o(28, -2), x: 0.6, y: 0.5 }], [0, 0, 1], 5), { cap: [true, true] }); }
  for (let k = 0; k < 8; k++) { const q = k * 0.785 + h(k + 80), R = (17 + 7 * h(k + 90)) * g; clod(b, `e${k}`, m.earth, down([Math.cos(q) * R, Math.sin(q) * R, 0.8]), 3 + 2.4 * h(k + 100), k + 3); }
  if (!falls && up < 5) for (let k = 0; k < 8; k++) { const q = h(k + 110) * 6.283, t = (up + 1) / 30, v = 70 + 60 * h(k + 120); clod(b, `f${k}`, m.earth, [Math.cos(q) * (12 + v * t), Math.sin(q) * (12 + v * t), 6 + (170 + 80 * h(k + 130)) * t - 420 * t * t], 2.6 + 1.6 * h(k + 140), k); }
  // (needles, dry and brown, shaken out of all of it; splinters at the break)
  if (falls && i < PINE.fall) { const t = (i + 0.6) / PINE.fps; for (let k = 0; k < 46; k++) { const t0 = 0.36 * h(k + 200), s = t - t0; if (s < 0) continue; const from = at(add(line(70 + 110 * h(k + 250)), [30 * (h(k + 300) - 0.5), 30 * (h(k + 350) - 0.5), 0])), p: V3 = [from[0] * 0.8 + 16 * Math.sin(s * 6 + k), from[1] * 0.8 + 12 * Math.cos(s * 5 + k), (CUT + 130 * h(k + 400)) - 70 * s - 190 * s * s]; if (p[2] < 1) continue; const q = k + s * 9, x: V3 = [Math.cos(q) * 3.4, Math.sin(q) * 3.4, 1.4 * Math.sin(q * 1.7)]; b.quad(`d${k}`, m.dry, add(p, mul(x, -1)), add(p, [0, 0.4, 0.9]), add(p, x), add(p, [0, -0.4, -0.9])); }
    for (let k = 0; k < 12; k++) { const q = h(k + 450) * 6.283, v = 50 + 70 * h(k + 470), z = CUT + (60 + 90 * h(k + 490)) * t - 260 * t * t; if (z < 1 || t > 0.42) continue; const w = k + t * 14, x: V3 = [Math.cos(w) * 5, Math.sin(w) * 5, 2 * Math.sin(w * 1.3)]; const p: V3 = [Math.cos(q) * v * t + D[0] * 30 * t, Math.sin(q) * v * t + D[1] * 30 * t, z]; b.block(`s${k}`, m.fresh, p, x, [-x[1] * 0.18, x[0] * 0.18, 0], [0, 0.2, 0.8]); } }
  return drawn(b, PINE_CANVAS);
}
function drawn(b: Solid7, C: { w: number; h: number; ax: number; ay: number } = FX_CANVAS): Px {
  const st = stage('front', C.ax, C.ay, C), d = paint7(b, st, [], C.w, C.h, null), bk = st.back;
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const k = y * C.w + x; if (d.stuff[k] >= 0 && bk[2][0] * (x + 0.5 - C.ax) + bk[2][1] * (y + 0.5 - C.ay) + bk[2][2] * d.z[k] < -0.4) { d.px.d[k * 4 + 3] = 0; d.stuff[k] = -1; } }
  for (let k = C.w; k < C.w * C.h; k++) if (d.stuff[k] < 0 && d.px.d[k * 4 + 3] && d.stuff[k - 1] < 0 && d.stuff[k - C.w] < 0) d.px.d[k * 4 + 3] = 0;
  return d.px;
}
