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
function drawn(b: Solid7): Px {
  const C = FX_CANVAS, st = stage('front', C.ax, C.ay, C), d = paint7(b, st, [], C.w, C.h, null), bk = st.back;
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const k = y * C.w + x; if (d.stuff[k] >= 0 && bk[2][0] * (x + 0.5 - C.ax) + bk[2][1] * (y + 0.5 - C.ay) + bk[2][2] * d.z[k] < -0.4) { d.px.d[k * 4 + 3] = 0; d.stuff[k] = -1; } }
  for (let k = C.w; k < C.w * C.h; k++) if (d.stuff[k] < 0 && d.px.d[k * 4 + 3] && d.stuff[k - 1] < 0 && d.stuff[k - C.w] < 0) d.px.d[k * 4 + 3] = 0;
  return d.px;
}
