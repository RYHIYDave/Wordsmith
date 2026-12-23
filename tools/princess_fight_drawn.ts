// THE PRINCESS'S NEW FIGHT, DRAWN: the figures in it (tools/princess_fight_drawn.py lays them out over her lawn). Nothing of this is in the game.
//   npx tsx tools/princess_fight_drawn.ts <out dir> [names]     one picture an actor, and <name>.json: where its floor point is in it, and where its things are
import { mkdirSync, writeFileSync } from 'node:fs';
import { DEAD7, GOWN7, LEAF7, NETTLE7, PLUME7, STEM7, at3, leafSolid, paintPw } from '../src/art/princess_anew';
import { PW_MOVES, bonesAt, clothOf, extraAt, frameOf } from '../src/art/princess_anew_moves';
import type { P, PwFrame, PwMove } from '../src/art/princess_anew_moves';
import { snareAt, snareSpec, SNARE } from '../src/art/princess_anew_fx';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { paintMobOn } from '../src/art/new_mobs3';
import { PR_CANVAS } from '../src/art/princess';
import { PRINCESS } from '../src/art/princess_moves';
import { stage } from '../src/art/skin';
import { add, buildOf, cross, dot, lerp3, mul, norm, solve, standing, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2, D = Math.PI / 180, K = 1.5;
type Side = keyof typeof EIGHT_VIEW;
/** Her own size in the new fight: a little greater than she is painted now, legs and gown with her. */
export const BIG = 1.12;
const YARN7 = ramp7('#1c2438', '#3a4a3c', '#6e7c46', '#a8b058', '#d6d68a', '#f2efc0', '#fffdea');
const SKIN7 = ramp7('#43305e', '#76527c', '#a87c94', '#d8b0b4', '#f4dcd4', '#fff2ea', '#ffffff');
const JET7 = ramp7('#06050e', '#0c0b1c', '#15142c', '#242644', '#3e4668', '#7084ac', '#c2d4ec');
const STEEL7 = ramp7('#1c2038', '#39426a', '#6476a0', '#9cb2d0', '#ccdcec', '#f0f8ff', '#ffffff');
const RED7 = ramp7('#2a0a20', '#5a1024', '#961a24', '#cc2c28', '#ec4c34', '#ff8258', '#ffc8a0');
const CYAN7 = ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff');
/** Nettle yarn, knitted: rows of stitches, holes between them. */
const yarn = (b: Solid7, rows: number, cols: number, grey = false): number => b.stuff({ ramp: grey ? DEAD7 : YARN7, gain: 1.25, lift: 0.12, edge: true, paint: (u, v) => { const c = v * cols, h = c - Math.floor(c), r = u * rows + 0.9 * Math.abs(h - 0.5), f = r - Math.floor(r); return f < 0.24 ? -1 : h < 0.1 ? -1 : 0; } });

// --- HER TRAIN: all the nettle she has ever knitted, from her shoulders to twice her length behind her on the grass -------------------------------------
type Way = (u: number) => { p: V3; w: number };
function train(b: Solid7, s: Skeleton, long: number, bend: number, lift = 0, grey = false): void {
  const m = yarn(b, 62, 34, grey), N = 24, C = 12, f = norm([s.hips[0][0], s.hips[0][1], 0]), l: V3 = [-f[1], f[0], 0], top = add(s.neck, mul(s.chest[0], -4.5)), pel = s.pelvis;
  const rows: V3[][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, back = u < 0.34 ? 7 + 25 * (u / 0.34) ** 1.5 : 32 + long * ((u - 0.34) / 0.66), k = Math.max(0, (u - 0.3) / 0.7), a = bend * k * k * D, side = Math.sin(a) * long * 0.55 * k, bk = back * (1 - 0.18 * Math.abs(Math.sin(a)) * k);
    const z = u < 0.34 ? top[2] + (3 - top[2]) * (u / 0.34) ** 0.9 : 1.2 + lift * 26 * Math.sin(k * Math.PI) , w = 7 + 9 * Math.min(1, u / 0.34) + 24 * k ** 1.4;
    const mid: V3 = u < 0.34 ? [top[0] + (pel[0] - top[0]) * (u / 0.34) - f[0] * (back - 7), top[1] + (pel[1] - top[1]) * (u / 0.34) - f[1] * (back - 7), z] : add([pel[0], pel[1], z], add(mul(f, -(bk - 7)), mul(l, side)));
    rows.push(Array.from({ length: C + 1 }, (_, j) => { const q = (j / C) * 2 - 1, fold = (3 + 5.5 * k) * Math.max(0, Math.sin(j * 1.9 + u * 6 + Math.sin(u * 13))), rag = 46 * hash(j, 3, 7) ** 1.4 * k ** 5; return add(add(mid, mul(l, q * w * (1 + 0.1 * Math.sin(u * 9 + (q > 0 ? 1 : 3))))), add([0, 0, fold], mul(f, -rag + (u < 0.34 ? 5 * q * q * (1 - u) : 0)))); }));
  }
  b.loft('train', m, rows, { open: true, back: m, dk: (_i, j) => (j % 3 === 0 ? -0.13 : 0.03) });
  // (its end is not finished: loose threads)
  const th = b.stuff({ ramp: grey ? DEAD7 : YARN7, gain: 1, lift: 0.05, bold: 1.2 }), E = rows[N];
  for (let j = 2; j <= C; j += 4) { const q = E[j], n = 9, w: { p: V3; x: number; y: number }[] = []; for (let i = 0; i <= n; i++) w.push({ p: add(q, add(mul(f, -i * (2.2 + 2 * hash(j, 1, 9))), add(mul(l, 5 * Math.sin(i * 0.45 + j)), [0, 0, i ? -q[2] + 0.9 : 0]))), x: 0.5, y: 0.5 }); b.loft('threads', th, along(w, [0, 0, 1], 3), {}); }
  // (nettles still green along both its edges)
  const leaf = b.stuff({ ramp: grey ? DEAD7 : NETTLE7, gain: 1, lift: 0.06, edge: true, whole: 3 });
  for (const i of [2, 4, 6, 9]) for (const e of [0, C]) { const p = rows[i][e], o = mul(l, e ? 1 : -1); leafSolid(b, `tl${i}${e}`, leaf, add(p, [0, 0, 1]), norm(add(o, add(mul(f, -0.5), [0, 0, 0.35]))), [0, 0, 1], 9 + 5 * hash(i, e, 5), 0.34, 0.2, 3); }
}
/** HER CROWN: no more eight straight shoots (as an outline they were the fingers of a hand): a hoop half as wide again as her head, of thin bare dark stems, seven uneven points going up. No plaited thorns: that is another's crown. */
function crown(b: Solid7, s: Skeleton, grey = false): void {
  const no = new Set(b.partNames().map((n, i) => (/^(shoot|crown)/.test(n) ? i : -1))), keep = b.tris.filter((q) => !no.has(q.g));
  b.tris.length = 0; for (const q of keep) b.tris.push(q);
  const m = b.stuff({ ramp: grey ? DEAD7 : ramp7('#120e2c', '#1a2440', '#24404a', '#34604c', '#5a8a4e', '#a4c86a', '#eafcc4'), gain: 1.1, lift: 0.08, takes: 0, least: 2, edge: true, bold: 1.4 }), [f, l, u] = s.face, c = at3(at3(s.head, u, 6), f, -1.4), up = norm(add(u, mul(f, -0.22))), ff = norm(sub(f, mul(up, dot(f, up)))), P = (a: number, R: number, z: number): V3 => at3(at3(at3(c, ff, Math.cos(a) * R), l, Math.sin(a) * R), up, z);
  for (let q = 0; q < 2; q++) b.loft('hoop' + q, m, along(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return { p: P(a, 9.4 + 0.5 * Math.sin(a * 2 + q), 1.6 * q + 0.8 * Math.sin(a + q * 2)), x: 0.75, y: 0.75 }; }), up, 5), {});
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.45, z = [8, 14, 10, 16, 15, 9, 13][k]; b.loft('point' + k, m, along([[9.6, 0, 1], [10.6, 0.4, 0.85], [11.2, 0.75, 0.6], [10.8, 1, 0.12]].map(([R, h, w], i) => ({ p: P(a + 0.05 * i * (k % 2 ? 1 : -1), R, h * z), x: w, y: w })), up, 4), {}); }
}
/** The train flung out in a ring of its own, standing on its edge, `a0` to `a1` degrees round a middle: it takes root as it lies. */
function flung(b: Solid7, c: V3, r: number, a0: number, a1: number, from: V3 | null): void {
  const m = yarn(b, 60, 7), N = 34, rows: V3[][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = (a0 + (a1 - a0) * u) * D, k = from ? Math.min(1, u / 0.3) : 1, e = k * k * (3 - 2 * k), rr = r + 5 * Math.sin(u * 17), q: V3 = [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, 0], p = from ? lerp3(from, q, e) : q, h = 15 + 9 * Math.sin(u * 11) + 5 * Math.sin(u * 29), lean = 9 * Math.sin(u * 8);
    const o: V3 = [Math.cos(a), Math.sin(a), 0], z0 = from ? from[2] * (1 - e) * 0.9 + 3 * Math.sin(u * 14) * (1 - u) + 1 : 1;
    rows.push(Array.from({ length: 5 }, (_, j) => { const t = j / 4; return add(at3(p, o, lean * t), [0, 0, Math.max(0.6, z0) + h * t * (i === N ? 0.5 : 1)]); }));
  }
  b.loft('flung', m, rows, { open: true, back: m, dk: (i) => (i % 4 < 2 ? 0.05 : -0.08) });
  const leaf = b.stuff({ ramp: NETTLE7, gain: 1, lift: 0.08, edge: true, whole: 3 });
  for (let i = 1; i <= N; i++) { const p = rows[i][4]; leafSolid(b, `fl${i}`, leaf, p, norm([Math.cos(i * 1.7), Math.sin(i * 1.7), 0.9]), [0, 0, 1], 10 + 6 * hash(i, 1, 4), 0.34, 0.2, 3); }
}
/** A SHIRT of nettle yarn: `x` across it (to its left sleeve), `y` up it, `n` out of its front; `k` its size; `sway` how it flies; `half`: how much of it is knitted. */
function shirt(b: Solid7, c: V3, x: V3, y: V3, n: V3, k: number, sway: number, sleeves: readonly [number, number] = [1, 1], from = 0): void {
  const m = yarn(b, 15, 26), inner = b.stuff({ ramp: YARN7, gain: 1, lift: -0.3 }), sm = yarn(b, 9, 14), P = (a: number, e: number, q: number): V3 => at3(at3(c, x, a * k), y, e * k, n, (q + sway * 4 * Math.sin(e * 0.17 + a * 0.12)) * k);
  const rows: V3[][] = [], N = 8;
  for (let i = 0; i <= N; i++) { const e = 14 - (32 * i) / N; if (i / N < from) continue; const w = 9.5 + 2.6 * (i / N) + sway * 1.4 * Math.sin(i), d = 4.4; rows.push(ring(P(0, e + (i === N ? 1.5 : 0), 0), mul(x, w * k), mul(n, d * k), 12, (_g, j) => 1 + (i === N ? 0.12 * (hash(j, 2, 3) - 0.5) : 0))); }
  b.loft('shirt', m, rows, { dk: (i, j) => (j % 4 === 0 ? -0.09 : 0.02), back: m });
  // (its shoulders, drawn in to the neck)
  if (!from) b.loft('shirt', m, [ring(P(0, 16.5, 0), mul(x, 4 * k), mul(n, 3 * k), 12), rows[0]], { back: m });
  sleeves.forEach((L, i) => { if (L <= 0) return; const q = i ? -1 : 1, a = P(q * 8, 11, 0), e = P(q * (8 + 9 * L), 8 - 3 * L + 2 * sway, 1), h = P(q * (8 + 17 * L), 2 - 6 * L + 7 * sway, 2); b.loft(`sleeve${i}`, sm, along([{ p: a, x: 5 * k, y: 4 * k }, { p: e, x: 4.6 * k, y: 3.6 * k }, { p: h, x: 4.9 * k, y: 3.4 * k }], y, 8), { back: sm }); }); void inner;
}
// --- A SWAN, as big as a swan is beside a man: her own swans' body (art/princess_anew_fx.ts), its neck and wings where they are wanted -------------------------
interface Sw { at: V3; yaw: number; neck: 'sleep' | 'up' | 'fly' | 'low'; look?: number; wings: 'fold' | 'up' | number; pitch?: number; hero?: boolean; one?: boolean; k?: number }
function swan(b: Solid7, q: Sw, id = ''): void {
  const k = q.k ?? 1, white = b.stuff({ ramp: PLUME7, gain: 1.5, lift: 0.2, edge: true, whole: 2 }), under = b.stuff({ ramp: PLUME7, gain: 1.2, lift: -0.1 }), bill = b.stuff({ ramp: ramp7('#5a1a2c', '#8a2c28', '#c04a24', '#e87428', '#ffa040', '#ffcc78', '#fff0c8'), lift: 0.2, least: 3 }), jet = b.stuff({ ramp: JET7 });
  const eye = b.stuff({ ramp: q.hero ? CYAN7 : ramp7('#8a1450', '#c0206a', '#ff4f8a', '#ff8ca0', '#ffc8b0', '#fff4e0', '#ffffff'), takes: 0, lift: 0.5, least: 4, bold: 2 });
  const cy = Math.cos(q.yaw * D), sy = Math.sin(q.yaw * D), cp = Math.cos((q.pitch ?? 0) * D), sp = Math.sin((q.pitch ?? 0) * D), air = typeof q.wings === 'number';
  const T = (p: V3): V3 => { const x = (p[0] * cp - p[2] * sp) * k, z = (p[0] * sp + p[2] * cp) * k, y = p[1] * k; return [q.at[0] + x * cy - y * sy, q.at[1] + x * sy + y * cy, q.at[2] + z]; };
  const B = (name: string, m: number, rows: readonly (readonly [number, number, number, number])[]): void => b.loft(id + name, m, rows.map(([x, z, h, w]) => Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * TAU; return T([x, Math.cos(a) * w, z + Math.sin(a) * h]); })), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.02 : -0.02) });
  B('body', white, [[-20, 9.4, 0.8, 3.0], [-14, 8.4, 4.4, 5.6], [-5, 7, 6.6, 7.4], [4, 7, 6.8, 7.0], [11, 8, 5.2, 4.8], [15, 9, 3.4, 3.0]]);
  const lk = (q.look ?? 0) * D, R = (p: V3, u: number): V3 => { const a = lk * u, x = p[0] - 13; return [13 + x * Math.cos(a) - p[1] * Math.sin(a), x * Math.sin(a) + p[1] * Math.cos(a), p[2]]; };
  const N: Record<string, V3[]> = { sleep: [[13, 0, 10], [18, 0, 14], [15, 1, 20], [7, 3, 20], [0, 4, 16.5], [-4, 4, 14]], up: [[13, 0, 10], [19, 0, 15], [17.5, 0, 24], [12, 0, 32], [12, 0, 40], [16, 0, 44]], fly: [[13, 0, 9], [20, 0, 10.4], [27, 0, 11.6], [34, 0, 12.4], [41, 0, 13], [46, 0, 13]], low: [[13, 0, 10], [20, 0, 13], [25, 0, 17], [29, 0, 17], [34, 0, 14], [38, 0, 12]] };
  const nk0 = N[q.neck], smo: V3[] = [];
  for (let i = 0; i <= 12; i++) { const u = (i / 12) * 5, j = Math.min(4, Math.floor(u)), f = u - j, g = (a: number): V3 => nk0[Math.max(0, Math.min(5, a))], cr = (c: number): number => { const [a, p, r, d] = [g(j - 1)[c], g(j)[c], g(j + 1)[c], g(j + 2)[c]]; return 0.5 * (2 * p + (r - a) * f + (2 * a - 5 * p + 4 * r - d) * f * f + (3 * p - a - 3 * r + d) * f ** 3); }; smo.push(T(R([cr(0), cr(1), cr(2)], q.neck === 'sleep' ? 0 : i / 12))); }
  b.loft(id + 'neck', white, along(smo.map((p, j) => ({ p, x: (3.0 - 0.09 * j) * k, y: (3.0 - 0.09 * j) * k })), [0, 0, 1], 7), {});
  const hd = smo[12], h0 = norm(sub(smo[12], smo[10])), fw0 = norm(sub(T(R([40, 0, 0], 1)), T(R([13, 0, 0], 1)))), hf = q.neck === 'sleep' ? h0 : norm(add(mul(h0, q.neck === 'up' ? 0.12 : 0.6), add(fw0, [0, 0, -0.22]))), sd = norm(cross([0, 0, 1], hf)), U = cross(hf, sd);
  b.ball(id + 'head', white, at3(hd, hf, 1.5), mul(hf, 4.0 * k), mul(sd, 2.7 * k), mul(U, 2.8 * k), 4, 7);
  if (q.neck !== 'sleep') {
    b.loft(id + 'bill', bill, along([{ p: at3(hd, hf, 5 * k), x: 1.9 * k, y: 1.8 * k }, { p: at3(hd, hf, 8.6 * k), x: 1.3 * k, y: 1.5 * k }, { p: at3(hd, hf, 12 * k), x: 0.6 * k, y: 1 * k }], U, 5), { cap: [true, true] });
    b.ball(id + 'knob', jet, at3(at3(hd, hf, 5 * k), U, 1.7 * k), mul(hf, 1.7 * k), mul(sd, 1.7 * k), mul(U, 1.3 * k), 3, 5);
    for (const e of [1, -1]) b.ball(`${id}eye${e}`, eye, at3(at3(hd, hf, 3 * k), U, 0.7 * k, sd, e * 2.5 * k), mul(hf, 1.1 * k), mul(sd, 0.7 * k), mul(U, 1.1 * k), 2, 4);
  }
  for (const e of [1, -1]) {
    if (q.one && e < 0) continue;
    if (!air) {
      // (folded on its back, or lifted over it like two sails)
      const up = q.wings === 'up';
      const rows = Array.from({ length: 7 }, (_, j): V3[] => { const u = j / 6, x = 10 - 31 * u, h = up ? 9 + 15 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.1)) : 5.5 * Math.sin(Math.PI * Math.min(1, u + 0.12)); return [T([x, e * 7.6 * (1 - 0.55 * u), 5 + 3 * u]), T([x - 1, e * (8.4 - 3.5 * u + (up ? 2 : 0)), 10 + h * 0.5]), T([x - 3, e * (3.4 - 2.2 * u + (up ? 4 : 0)), 11.6 + h])]; });
      b.loft(`${id}wing${e}`, white, rows, { open: true, back: under, dk: (j, c) => (c ? 0.05 : -0.05) + (j % 2 ? -0.05 : 0.03) });
      for (let f = 0; f < 4; f++) b.quad(`${id}pf${e}${f}`, white, T([-13 + f * 3, e * (5 - f * 0.6), 9 + f * 1.4]), T([-11 + f * 3, e * (4.6 - f * 0.6), 11.5 + f * 1.4]), T([-27 + f * 4, e * 1.6, 13 + f * 2 + (up ? 6 : 0)]), T([-28 + f * 4, e * 2.4, 11 + f * 2 + (up ? 6 : 0)]), f % 2 ? -0.06 : 0.04, under);
      continue;
    }
    wing(b, `${id}w${e}`, white, under, (p) => T(add(p, [0, 0, 8])), e, q.wings as number, 1);
  }
  for (let f = 0; f < 3; f++) b.quad(`${id}tail${f}`, white, T([-17, (f - 1) * 2 - 1.5, 10]), T([-17, (f - 1) * 2 + 1.5, 10]), T([-27, (f - 1) * 5 + 1.7, 12]), T([-27, (f - 1) * 5 - 1.7, 12]), f === 1 ? 0.04 : -0.05, under);
  if (q.hero) { // (what is left of the hero: his red scarf, flying)
    const red = b.stuff({ ramp: RED7, gain: 1.3, lift: 0.16 }), c = smo[3], t = norm(sub(smo[4], smo[2]));
    b.loft('scarf', red, along([{ p: at3(c, t, -2.6 * k), x: 4.4 * k, y: 4.4 * k }, { p: at3(c, t, 2.6 * k), x: 4.1 * k, y: 4.1 * k }], [0, 0, 1], 8), { cap: [true, true] });
    for (const e of [0, 1]) b.loft(`scarf${e}`, red, Array.from({ length: 6 }, (_, j): V3[] => { const u = j / 5, p = add(c, T([-30 * u, (e ? 5 : -2) * u + 3 * Math.sin(u * 6 + e), 7 + 5 * Math.sin(u * 5 + e * 2)]).map((v, i) => v - q.at[i]) as unknown as V3); return [at3(p, [0, 0, 1], 3.2 * k), at3(p, [0, 0, 1], -2.4 * k * (1 - 0.4 * u))]; }), { open: true });
  }
}
/** A great wing thrown out: `el` how high its arm is lifted (degrees). In a space of its own: x forward, y out to `e`, z up. */
function wing(b: Solid7, name: string, white: number, under: number, T: (p: V3) => V3, e: number, el: number, k: number): void {
  const dir = (a: number, sw: number): V3 => [-Math.sin(sw * D) * Math.cos(a * D), e * Math.cos(sw * D) * Math.cos(a * D), Math.sin(a * D)], S0: V3 = [7, e * 4.4, 3], E = add(S0, mul(dir(el, -10), 19 * k)), W1 = add(E, mul(dir(el * 0.62, 8), 17 * k)), fw: V3 = [1, 0, 0], arm = (u: number): V3 => (u < 0.53 ? lerp3(S0, E, u / 0.53) : lerp3(E, W1, (u - 0.53) / 0.47));
  b.loft(name, white, Array.from({ length: 8 }, (_, j) => { const u = j / 7, p = arm(u), bk = (19 - 3 * u) * k; return [T(at3(p, fw, 2.6)), T(at3(p, fw, -4, [0, 0, 1], 1.8)), T(at3(p, fw, -bk * 0.62, [0, 0, 1], 0.4)), T(at3(p, fw, -bk, [0, 0, 1], -1.4))]; }), { open: true, back: under, dk: (_j, c) => (c === 0 ? 0.08 : c === 2 ? -0.09 : 0) });
  for (let f = 0; f < 6; f++) { const p = at3(arm(0.08 + 0.15 * f), fw, -11 * k), q = at3(p, fw, -13 * k, [0, 0, 1], -2.4, [0, e, 0], 1.6); b.quad(`${name}s${f}`, white, T(at3(p, [0, 1, 0], -3.6 * k)), T(at3(p, [0, 1, 0], 3.6 * k)), T(at3(q, [0, 1, 0], 2.6 * k)), T(at3(q, [0, 1, 0], -2.2 * k)), f % 2 ? -0.07 : 0.03, under); }
  for (let f = 0; f < 7; f++) { const an = 8 + f * 12, L = (28 - 1.7 * f) * k, d = dir(el * 0.5, an), p = at3(W1, fw, -1.6 * f), m = add(p, mul(d, L * 0.55)), z = add(p, mul(d, L)), w = norm(cross(d, [0, 0, 1])); b.loft(`${name}p${f}`, white, [[T(at3(p, w, -1.8)), T(at3(p, w, 1.8))], [T(at3(m, w, -2.4 * k)), T(at3(m, w, 2.4 * k))], [T(at3(z, w, -0.6)), T(at3(z, w, 0.6))]], { open: true, back: under, dk: () => (f % 2 ? -0.07 : 0.03) }); }
}
// --- A BROTHER, stood up out of his swan: a grown man, bare feet, black hair as hers, the nettle shirt, a sword -------------------------------------------------
const BB = { ...buildOf(68, 1.2, { shoulders: 1.12, chest: 1.05, depth: 1, waist: 0.9, hips: 0.92, legs: 1.05, arms: 1.03, trunk: 1, limbs: 0.95 }), neck: 7 };
const hands = (l: V3, r: V3, le = -30, re = 30): P => ({ lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re });
interface Man { p: P; sword?: V3; wing?: number; spread?: number; droop?: number; both?: boolean }
function brother(b: Solid7, q: Man): Skeleton {
  const s = solve(BB, { ...standing(BB), ...q.p } as never), wool = yarn(b, 16, 28), sl = yarn(b, 9, 14), skin = b.stuff({ ramp: SKIN7, gain: 1.1, lift: 0.1, least: 2, whole: 3 }), face = b.stuff({ ramp: SKIN7, gain: 0.8, lift: 0.3, least: 4, whole: 4 }), hose = b.stuff({ ramp: GOWN7, gain: 1.4, lift: 0.02, whole: 4 }), hair = b.stuff({ ramp: JET7, gain: 0.9, lift: 0.02, edge: true, whole: 5 }), boot = b.stuff({ ramp: ramp7('#120c22', '#241a34', '#3c2c44', '#5a4450', '#84685c', '#b89a7c', '#ecd8b0'), gain: 1.2, edge: true }), gold = b.stuff({ ramp: ramp7('#2a1232', '#5c2a30', '#985618', '#d08f22', '#f4c844', '#ffec96', '#fffce6'), lift: 0.2 });
  for (const [h, k, a, t, he, n] of [[s.hipL, s.kneeL, s.ankleL, s.toeL, s.heelL, 'L'], [s.hipR, s.kneeR, s.ankleR, s.toeR, s.heelR, 'R']] as const) {
    b.loft('leg' + n, hose, along([{ p: h, x: 6.4, y: 6 }, { p: lerp3(h, k, 0.5), x: 5.6, y: 5.2 }, { p: k, x: 4.2, y: 4.1 }], s.hips[0], 7), {});
    b.loft('boot' + n, boot, along([{ p: at3(k, norm(sub(h, k)), 1), x: 4.9, y: 4.8 }, { p: lerp3(k, a, 0.35), x: 4.6, y: 4.4 }, { p: a, x: 3, y: 3 }], s.hips[0], 7), { cap: [true, false] });
    b.loft('foot' + n, boot, along([{ p: he, x: 2.6, y: 2.6 }, { p: lerp3(he, t, 0.5), x: 3, y: 3 }, { p: t, x: 1.5, y: 2.4 }], [0, 0, 1], 6), { cap: [true, true] });
  }
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, rg = (c: V3, f: V3, l: V3, d: number, w: number, j0 = 0): V3[] => ring(c, mul(f, d), mul(l, w), 12, (_g, j) => 1 + j0 * (hash(j, 4, 2) - 0.5));
  b.loft('shirt', wool, [rg(at3(s.neck, cu, 0.5), cf, cl, 3.6, 4.6), rg(at3(s.neck, cu, -3.4), cf, cl, 6, 11.6), rg(s.ribs, cf, cl, 7.8, 11), rg(s.waist, lerp3(cf, hf, 0.5), lerp3(cl, hl, 0.5), 6.6, 8.8), rg(at3(s.pelvis, hu, 1), hf, hl, 7.8, 9.8), rg(at3(s.pelvis, hu, -13), hf, hl, 9.6, 12, 0.22)], { dk: (_i, j) => (j % 4 === 0 ? -0.08 : 0.02) });
  b.loft('belt', boot, [rg(at3(s.waist, hu, 1.5), hf, hl, 7.6, 9.8), rg(at3(s.waist, hu, -1.8), hf, hl, 7.8, 10)], {});
  const arm = (a: V3, e: V3, h: V3, n: string): void => { b.loft('sleeve' + n, sl, along([{ p: a, x: 5, y: 5 }, { p: lerp3(a, e, 0.6), x: 4.6, y: 4.6 }, { p: e, x: 4.2, y: 4.2 }, { p: lerp3(e, h, 0.4), x: 4.9, y: 4.9 }], [0, 0, 1], 8), {}); b.loft('fore' + n, skin, along([{ p: lerp3(e, h, 0.3), x: 2.7, y: 2.7 }, { p: h, x: 2, y: 2 }], [0, 0, 1], 6), {}); const w = norm(sub(h, e)); b.ball('hand' + n, skin, at3(h, w, 2), mul(w, 3), [0, 2.4, 0], [0, 0, 2.6], 3, 6); };
  if (!q.both) arm(s.shoulderR, s.elbowR, s.handR, 'R');
  if (q.wing === undefined) arm(s.shoulderL, s.elbowL, s.handL, 'L');
  else { // THE YOUNGEST: his shirt had no left sleeve, and he has kept one wing
    const w = b.stuff({ ramp: PLUME7, gain: 1.5, lift: 0.2, edge: true, whole: 2 }), u = b.stuff({ ramp: PLUME7, gain: 0.7, lift: 0.42, edge: true }), dr = q.droop ?? 0.75;
    for (const e of q.both ? [1, -1] : [1]) wing(b, 'wing' + e, w, u, (p) => at3(at3(at3(e > 0 ? s.shoulderL : s.shoulderR, cl, p[1] - 4 * e), hf, (p[0] - 7) * (dr > 1 ? 0.45 : 1)), [0, 0, 1], p[2] - 3 - (p[0] < 0 ? -p[0] * dr : 0)), e, q.wing, q.spread ?? 1.15);
  }
  const [ff, fl, fu] = s.face, H = s.head, r = BB.headR;
  b.loft('neck', skin, along([{ p: s.neck, x: 3, y: 3 }, { p: at3(H, fu, -4), x: 2.8, y: 2.8 }], ff, 7), {});
  b.ball('head', face, H, mul(ff, r[0]), mul(fl, r[1]), mul(fu, r[2]), 5, 9);
  b.loft('hair', hair, [ring(at3(H, fu, r[2] * 1.12, ff, -1), mul(ff, 1.5), mul(fl, 1.5), 10), ring(at3(H, fu, r[2] * 0.8, ff, -1.2), mul(ff, r[0] * 0.8), mul(fl, r[1] * 1.0), 10), ring(at3(H, fu, r[2] * 0.55, ff, -2.0), mul(ff, r[0] * 0.9), mul(fl, r[1] * 1.12), 10)], { cap: [true, false] });
  b.loft('hairb', hair, [0.6, 0.1, -0.6, -1.3, -2.0].map((e, i) => ring(at3(H, fu, r[2] * e, ff, -r[0] * 0.62 - i * 0.4), mul(ff, r[0] * 0.7), mul(fl, r[1] * (1.14 + 0.05 * i)), 9)), { cap: [false, true] });
  b.loft('circlet', gold, [ring(at3(H, fu, r[2] * 0.42, ff, -0.4), mul(ff, r[0] * 1.08), mul(fl, r[1] * 1.12), 12), ring(at3(H, fu, r[2] * 0.62, ff, -0.4), mul(ff, r[0] * 1.06), mul(fl, r[1] * 1.1), 12)], {});
  const ink = b.stuff({ ramp: JET7, takes: 0 }); for (const e of [1, -1]) { const p = at3(at3(H, ff, r[0] * 0.98), fl, e * 2.3, fu, 0.2); b.dot(p, ink, 0, 'head'); b.dot(at3(p, fu, 1.4), ink, 1, 'head'); }
  if (q.sword) { const st = b.stuff({ ramp: STEEL7, gain: 1.5, lift: 0.25, bold: 1.5 }), d = norm(q.sword), g = at3(s.handR, norm(sub(s.handR, s.elbowR)), 2), x = norm(cross(d, [0, 0, 1]), [1, 0, 0]), z = cross(d, x); b.loft('grip', boot, along([{ p: at3(g, d, -5), x: 1.2, y: 1.2 }, { p: at3(g, d, 4), x: 1.2, y: 1.2 }], z, 5), { cap: [true, true] }); b.block('guard', gold, at3(g, d, 4.6), mul(z, 6), mul(d, 1.1), mul(x, 1.3)); b.loft('sword', st, [[5, 1.9], [34, 1.7], [44, 1.1], [50, 0.2]].map(([a, w]) => ring(at3(g, d, a), mul(z, w), mul(x, w * 0.4), 4)), { cap: [false, true] }); }
  return s;
}
// --- NETTLES, standing where her lash has struck -------------------------------------------------------------------------------------------------------------
function nettles(b: Solid7, n: number, w: number, d: number, tall: number, seed: number, cut = 0): void {
  const stem = b.stuff({ ramp: STEM7, gain: 1.2, lift: 0.08, edge: true }), L = [0.1, -0.04].map((v) => b.stuff({ ramp: LEAF7, gain: 1.1, lift: v, edge: true, whole: 2 }));
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed, 1) * TAU, r = Math.sqrt((i + 0.5) / n), f: V3 = [Math.cos(a) * r * w, Math.sin(a) * r * d, 0], h = tall * 1.35 * (0.6 + 0.55 * hash(i, seed, 2)) * (cut ? 0.22 : 1), lean: V3 = [6 * (hash(i, seed, 3) - 0.5), 6 * (hash(i, seed, 4) - 0.5), 0];
    b.loft(`st${i}`, stem, along([0, 0.5, 1].map((u) => ({ p: add(add(f, mul(lean, u * u)), [0, 0, h * u]), x: 1.1 - 0.5 * u, y: 1.1 - 0.5 * u })), [1, 0, 0], 5), { cap: [false, true] });
    const N = cut ? 1 : 6;
    for (let j = 0; j < N; j++) { const u = (j + 1) / N, p = add(add(f, mul(lean, u * u)), [0, 0, h * u]), t = j * 1.57 + hash(i, seed, 5) * 6; for (const e of [0, Math.PI]) leafSolid(b, `lf${i}${j}${e ? 1 : 0}`, L[(i + j) % 2], p, [Math.cos(t + e), Math.sin(t + e), 0.35], [0, 0, 1], (cut ? 6 : 13) * (1.15 - 0.85 * u) * (tall / 30), 0.36, 0.5, 3); }
  }
}

// --- the actors ------------------------------------------------------------------------------------------------------------------------------------------
interface Made { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number; keys: Record<string, readonly [number, number]> }
const crop = (d: Uint8ClampedArray, W: number, H: number, ax: number, ay: number, keys: Record<string, readonly [number, number]>): Made => {
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) o.set(d.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x1 + 1) * 4), y * w * 4);
  return { d: o, w, h, ax: ax - x0, ay: ay - y0, keys };
};
/** A thing of its own, at the pictures' size. */
function thing(side: Side, make: (b: Solid7) => Record<string, V3> | void, rim: string | null = ENEMY_RIM, k = 1): Made {
  const b = new Solid7(), key = make(b) ?? {}, KK = K * k; for (const s of b.stuffs) if (s.whole) s.whole *= KK * KK * 0.7;
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, KK)); b.dots.forEach((d) => { d.p = mul(d.p, KK); });
  const o = stage(EIGHT_VIEW[side], 0, 0, { w: 4, h: 4 }); let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const q of b.tris) for (const p of q.p) { const [x, y] = o.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ax = Math.ceil(-x0) + 8, ay = Math.ceil(-y0) + 8, W = ax + Math.ceil(x1) + 8, H = ay + Math.ceil(y1) + 8, st = stage(EIGHT_VIEW[side], ax, ay, { w: W, h: H }), px = paint7(b, st, [], W, H, null).px;
  if (rim) edge(px, rim);
  const keys: Record<string, readonly [number, number]> = {}; for (const [n, v] of Object.entries(key)) { const q = o.at(mul(v, KK)); keys[n] = [q[0], q[1]]; }
  return crop(px.d as Uint8ClampedArray, W, H, ax, ay, keys);
}
interface Her { more?: (b: Solid7, s: Skeleton) => void; bare?: boolean; grip?: boolean; train?: readonly [number, number, number?] | null; pose?: P; deg?: number; grey?: boolean; old?: boolean }
/** Her, at a moment of a move she has; `pose`: some of it otherwise. */
function her(mv: string, i: number, side: Side, o: Her = {}): Made {
  let fr = frameOf(PW_MOVES[mv], i);
  if (o.pose) { const m: PwMove = { name: 'drawn', fps: 10, n: 1, long: 1, pose: () => ({ ...PW_MOVES[mv].pose(i / PW_MOVES[mv].fps), ...o.pose }), x: () => PW_MOVES[mv].x?.(i / PW_MOVES[mv].fps) ?? {} }; fr = { m, i: 0, t: 0, s: bonesAt(m, 0), x: extraAt(m, 0), cloth: clothOf(m)[0] } as PwFrame; }
  const more = (b: Solid7, s: Skeleton): void => { if (!o.old && fr.x.drop < 0.3) crown(b, s, o.grey); if (o.train !== null && !fr.x.steed) { const [l, a, z] = o.train ?? [86, 24, 0]; train(b, s, l, a, z ?? 0, o.grey); } o.more?.(b, s); };
  const p = paintPw(fr, EIGHT_VIEW[side], { bare: o.bare, grip: o.grip, more }, null, ENEMY_RIM, K * (o.old ? 1 : BIG), o.deg ?? 0), st = stage(EIGHT_VIEW[side], 0, 0, { w: 4, h: 4 }), kk = K * BIG, at = (v: V3): readonly [number, number] => { const q = st.at(mul(v, kk)); return [q[0], q[1]]; };
  { // (the burning hairs of the shoots she no longer has: loose dots in the air)
    const W = p.px.w, d = p.px.d, seen = new Uint8Array(W * p.px.h);
    for (let k = 0; k < seen.length; k++) { if (seen[k] || !d[k * 4 + 3]) continue; const q = [k]; seen[k] = 1; for (let i = 0; i < q.length; i++) for (const e of [-1, 1, -W, W, W + 1, W - 1, 1 - W, -W - 1]) { const n = q[i] + e; if (n >= 0 && n < seen.length && !seen[n] && d[n * 4 + 3]) { seen[n] = 1; q.push(n); } } if (q.length < 7) for (const n of q) d[n * 4 + 3] = 0; }
  }
  return crop(p.px.d as Uint8ClampedArray, p.px.w, p.px.h, p.ax, p.ay, { handL: at(fr.s.handL), handR: at(fr.s.handR), head: at(fr.s.head), vine: at(p.vine[p.vine.length - 1] ?? [0, 0, 0]) });
}
const needles = (b: Solid7, s: Skeleton): void => { const bone = b.stuff({ ramp: ramp7('#3a2a3c', '#6a5260', '#a08a88', '#d0c0b0', '#efe6d4', '#fffaf0', '#ffffff'), gain: 1, lift: 0.25, bold: 1.6, least: 3 }), up = s.chest[2], f = s.chest[0], l = s.chest[1]; for (const [h, e] of [[s.handL, -1], [s.handR, 1]] as const) { const d = norm(add(mul(l, e * 0.75), add(mul(f, 0.35), mul(up, 0.75)))); b.loft('ndl' + e, bone, along([{ p: at3(h, d, -14), x: 0.9, y: 0.9 }, { p: at3(h, d, 24), x: 0.8, y: 0.8 }, { p: at3(h, d, 30), x: 0.2, y: 0.2 }], up, 5), { cap: [true, true] }); } };
const flat3 = (a: V3, n: V3): V3 => norm(sub(a, mul(n, dot(a, n))));
const inHands = (from: number, k: number) => (b: Solid7, s: Skeleton): void => { const f = s.chest[0], l = s.chest[1], c = add(lerp3(s.handL, s.handR, 0.5), add(mul(f, 5), [0, 0, -17 * k])); shirt(b, c, l, [0, 0, 1], flat3(f, [0, 0, 1]), k, 0.3, [1, from > 0.3 ? 0 : 1], from); };
const armful = (b: Solid7, s: Skeleton): void => { const stem = b.stuff({ ramp: STEM7, gain: 1.2, lift: 0.08 }), L = b.stuff({ ramp: LEAF7, gain: 1.1, lift: 0.1, edge: true }), c = add(lerp3(s.handL, s.handR, 0.5), mul(s.chest[0], 3)); for (let i = 0; i < 9; i++) { const d = norm([0.35 * Math.cos(i * 2.4) + s.chest[0][0] * 0.4, 0.35 * Math.sin(i * 2.4) + s.chest[0][1] * 0.4, 1]), a = at3(c, d, -10 - 3 * (i % 3)), z = at3(c, d, 24 + 6 * hash(i, 1, 1)); b.loft('af' + i, stem, along([{ p: a, x: 1, y: 1 }, { p: z, x: 0.7, y: 0.7 }], [1, 0, 0], 4), {}); for (let j = 0; j < 4; j++) for (const e of [1, -1]) leafSolid(b, `al${i}${j}${e}`, L, lerp3(c, z, 0.25 + 0.25 * j), norm([e * Math.cos(i + j * 1.6), e * Math.sin(i + j * 1.6), 0.4]), [0, 0, 1], 11, 0.36, 0.4, 3); } };
const STAND: P = { yaw: 0, lk: 16, rk: -12, pitch: 0 };
const MEN: Record<string, Man> = {
  guard: { p: { ...STAND, px: 2, pz: -2, yaw: -14, twist: 8, lfx: 9, lfy: 1, rfx: -8, rfy: -2, ...hands([16, 9, -8], [14, -9, 2], -30, 40) } as P, sword: [0.75, 0.25, 0.75] },
  cut: { p: { ...STAND, px: 9, pz: -7, yaw: 16, twist: 30, pitch: 10, bend: 14, lfx: -13, lfy: 2, rfx: 19, rfy: -2, ...hands([-6, 15, -12], [24, 4, -4], -50, 10) } as P, sword: [0.94, 0.3, -0.16] },
  young: { p: { ...STAND, px: 1, pz: -2, yaw: -8, twist: 4, lfx: 8, lfy: 1, rfx: -8, rfy: -2, ...hands([0, 20, -4], [17, -7, 0], -40, 34) } as P, sword: [0.7, 0.1, 0.8], wing: 38 },
  half: { p: { ...STAND, pz: -20, px: 0, pitch: 4, bend: -8, faceUp: 14, lfx: 12, lfy: 3, rfx: -18, rfy: -3, rfp: 40 } as P, wing: 42, both: true, spread: 1.25, droop: 1.2 },
  lay: { p: { ...STAND, pz: -22, px: 0, pitch: 12, bend: 16, faceUp: -18, lfx: 14, lfy: 2, rfx: -20, rfy: -2, rfp: 40, lk: 10, rk: -8, ...hands([2, 20, -6], [12, -6, -14], -40, 30) } as P, wing: 16, spread: 1.7, droop: 1.5 },
};
const ALL: Record<string, () => Made> = {
  // her look
  old: () => { const p = paintMobOn(PRINCESS, 'stand', 0, stage(EIGHT_VIEW.frontL, PR_CANVAS.ax, PR_CANVAS.ay, PR_CANVAS)); return crop(p.px.d as Uint8ClampedArray, PR_CANVAS.w, PR_CANVAS.h, PR_CANVAS.ax, PR_CANVAS.ay, {}); },
  anew: () => her('idle', 4, 'frontL', { train: null, old: true }),
  new: () => her('idle', 4, 'frontL', { train: [96, 34] }), newR: () => her('idle', 4, 'front', { train: [96, -30] }), newB: () => her('idle', 4, 'back', { train: [96, 34] }), newG: () => her('walk', 3, 'frontL', { train: [104, 14, 0.25] }),
  // the lash
  lash1: () => her('attack', 20, 'side', { train: [86, 30] }), lash2: () => her('attack', 24, 'side', { train: [84, 62, 0.4] }), lash3: () => her('attack', 26, 'side', { train: [84, 62] }),
  // the shirts
  pluck: () => her('snare', 6, 'side', { bare: true, grip: true, more: armful, train: [90, 24] }), knit: () => her('vow', 12, 'toward', { bare: true, grip: true, more: (b, s) => { needles(b, s); inHands(0.25, 1)(b, s); }, train: [90, -60], pose: { yaw: 14, twist: 0, ...hands([14, -5, -6], [14, 5, -6], -34, 34), faceUp: -10 } }),
  fling: () => her('eleven', 30, 'side', { bare: true, train: [96, 10, 0.5] }),
  shirtA: () => thing('toward', (b) => shirt(b, [0, 0, 0], norm([0.2, 1, 0.28]), norm([0, -0.28, 1]), norm([1, -0.25, 0.1]), 1.2, 0.8)), shirtB: () => thing('toward', (b) => shirt(b, [0, 0, 0], norm([-0.3, 1, -0.3]), norm([0.1, 0.3, 1]), norm([1, 0.3, 0]), 1.45, 1, [1, 0])),
  ...Object.fromEntries(Object.entries(MEN).flatMap(([n, m]) => (['side', 'front', 'sideL', 'frontL', 'toward'] as const).map((v) => [`${n}_${v}`, () => thing(v, (b) => { const s = brother(b, m); return { head: s.head, handR: s.handR }; })]))),
  // the swans
  ...Object.fromEntries((['front', 'side', 'sideL', 'frontL', 'back', 'away', 'backL', 'toward'] as const).flatMap((v) => [[`asleep_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'sleep', wings: 'fold' }))], [`awake_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'up', wings: 'fold' }))], [`busk_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'low', wings: 'up' }))], [`fly1_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'fly', wings: 44, pitch: 14 }))], [`fly2_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'fly', wings: -16, pitch: 10 }))]] as [string, () => Made][])),
  ...Object.fromEntries((['side', 'sideL', 'front', 'back'] as const).map((v) => [`you_${v}`, () => thing(v, (b) => swan(b, { at: [0, 0, 0], yaw: 0, neck: 'fly', wings: 46, pitch: 12, hero: true, k: 1.15 }), '#28dcf0')])),
  // the hush
  hush: () => her('vow', 24, 'frontL', { train: [80, 40] }), gone: () => her('vow', 27, 'frontL', { train: [60, 60], pose: { pz: -26, bend: 34, pitch: 16, faceUp: -30, ...hands([13, -7, -8], [13, 7, -8], -30, 30) } }), rise: () => her('eleven', 25, 'side', { bare: true, train: [86, 20] }), reel: () => her('reel', 3, 'sideL', { bare: true, train: [90, -50, 0.4] }),
  // the hedge and the twelfth
  cast: () => her('eleven', 29, 'side', { bare: true, train: null }), ringA: () => thing('front', (b) => flung(b, [0, 0, 0], 98, 60, 360, null)),
  hedgeB: () => { const q = snareAt(snareSpec(8), false); return crop(q.d as Uint8ClampedArray, SNARE.w, SNARE.h, SNARE.ax, SNARE.ay, {}); }, hedgeF: () => { const q = snareAt(snareSpec(8), true); return crop(q.d as Uint8ClampedArray, SNARE.w, SNARE.h, SNARE.ax, SNARE.ay, {}); },
  gape: () => her('idle', 8, 'side', { bare: true, train: null }), gapeL: () => her('idle', 8, 'sideL', { bare: true, train: null }),
  // the ride
  form: () => her('rideForm', 26, 'side'), leap: () => her('rideLeap', 19, 'side'), land: () => her('rideLeap', 27, 'side'), leapF: () => her('rideLeap', 20, 'frontL'), stand: () => her('rideLeap', 3, 'side'),
  // her end
  end1: () => her('die', 24, 'frontL', { bare: true, grey: true, train: [84, 34] }), end2: () => her('die', 60, 'frontL', { bare: true, train: null }), end3: () => her('die', 48, 'frontL', { bare: true, train: null }),
  // the nettles
  net1: () => thing('front', (b) => nettles(b, 9, 28, 28, 27, 3)), net2: () => thing('front', (b) => nettles(b, 5, 18, 18, 25, 8)), net3: () => thing('front', (b) => nettles(b, 12, 38, 30, 30, 5)), cutn: () => thing('front', (b) => nettles(b, 11, 26, 26, 27, 3, 1), null),
};
if (only?.[0] === 'list') { console.log(Object.keys(ALL).join(' ')); process.exit(0); }
for (const [n, f] of Object.entries(ALL)) {
  if (only && !only.includes(n)) continue;
  const m = f(); writeFileSync(`${out}/${n}.png`, encodePng(m.w, m.h, Buffer.from(m.d))); writeFileSync(`${out}/${n}.json`, JSON.stringify({ ax: m.ax, ay: m.ay, w: m.w, h: m.h, keys: m.keys }));
}
