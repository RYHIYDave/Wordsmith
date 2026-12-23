// THE PRINCESS'S NEW FIGHT, DRAWN: the figures in it (tools/princess_fight_drawn.py lays them out over her lawn). Nothing of this is in the game.
//   npx tsx tools/princess_fight_drawn.ts <out dir> [names]     one picture an actor, and <name>.json: where its floor point is in it, and where its things are
import { mkdirSync, writeFileSync } from 'node:fs';
import { DEAD7, NETTLE7, PLUME7, STEM7, at3, leafSolid, paintPw } from '../src/art/princess_anew';
import { PW_MOVES, bonesAt, clothOf, extraAt, frameOf } from '../src/art/princess_anew_moves';
import type { P, PwFrame, PwMove } from '../src/art/princess_anew_moves';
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
const TAU = Math.PI * 2, D = Math.PI / 180;
/** How large it is drawn: 1.5 the lawn seen near, 1 as the phone shows it (an actor whose name ends in `_s`). */
let K = 1.5;
type Side = keyof typeof EIGHT_VIEW;
/** Her own size in the new fight: a little greater than she is painted now, legs and gown with her. */
export const BIG = 1.12;
const JET7 = ramp7('#06050e', '#0c0b1c', '#15142c', '#242644', '#3e4668', '#7084ac', '#c2d4ec');

const hands = (l: V3, r: V3, le = -30, re = 30): P => ({ lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re });
/** HER CROWN: no more eight straight shoots (as an outline they were the fingers of a hand): a hoop half as wide again as her head, of thin bare dark stems, seven uneven points going up. No plaited thorns: that is another's crown. */
function crown(b: Solid7, s: Skeleton, grey = false): void {
  const no = new Set(b.partNames().map((n, i) => (/^(shoot|crown)/.test(n) ? i : -1))), keep = b.tris.filter((q) => !no.has(q.g));
  b.tris.length = 0; for (const q of keep) b.tris.push(q);
  const m = b.stuff({ ramp: grey ? DEAD7 : ramp7('#120e2c', '#1a2440', '#24404a', '#34604c', '#5a8a4e', '#a4c86a', '#eafcc4'), gain: 1.1, lift: 0.08, takes: 0, least: 2, edge: true, bold: 1.4 }), [f, l, u] = s.face, c = at3(at3(s.head, u, 6), f, -1.4), up = norm(add(u, mul(f, -0.22))), ff = norm(sub(f, mul(up, dot(f, up)))), P = (a: number, R: number, z: number): V3 => at3(at3(at3(c, ff, Math.cos(a) * R), l, Math.sin(a) * R), up, z);
  for (let q = 0; q < 2; q++) b.loft('hoop' + q, m, along(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return { p: P(a, 9.4 + 0.5 * Math.sin(a * 2 + q), 1.6 * q + 0.8 * Math.sin(a + q * 2)), x: 0.75, y: 0.75 }; }), up, 5), {});
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.45, z = [8, 14, 10, 16, 15, 9, 13][k]; b.loft('point' + k, m, along([[9.6, 0, 1], [10.6, 0.4, 0.85], [11.2, 0.75, 0.6], [10.8, 1, 0.12]].map(([R, h, w], i) => ({ p: P(a + 0.05 * i * (k % 2 ? 1 : -1), R, h * z), x: w, y: w })), up, 4), {}); }
}
// --- HER TRAIN: swan's feathers laid like tiles, two living vines wound through them ---------------------------------------------------------------------------
type Edge = { p: V3; l: V3; w: number; b: V3; n: V3 };   // a place along it: its middle, across it, half its width, the way it runs, up out of it
function feathered(b: Solid7, at: (u: number) => Edge, long: number, grey = false, rows = 15): void {
  const G = grey ? DEAD7 : PLUME7, m = [0.2, 0.06].map((v) => b.stuff({ ramp: G, gain: 1.4, lift: v, edge: true, whole: 2 })), under = b.stuff({ ramp: G, gain: 1.1, lift: 0.0 });
  b.loft('trainlay', under, Array.from({ length: rows + 1 }, (_, i) => { const e = at((i / rows) * 0.97); return Array.from({ length: 7 }, (_, j) => at3(e.p, e.l, ((j / 6) * 2 - 1) * e.w * 0.94, e.n, -0.6 + 2.2 * Math.max(0, Math.sin(j * 1.9 + i * 0.5)))); }), { open: true, back: under });
  for (let i = rows; i >= 1; i--) {
    const u = i / rows, e = at(u * 0.97), n = Math.max(4, Math.round(e.w / 3.1)), L = (long / rows) * (i === rows ? 3.4 : 2.1);
    for (let j = 0; j < n; j++) {
      const q = ((j + (i % 2 ? 0.5 : 0) + 0.25) / n) * 2 - 1; if (q > 1.02) continue;
      const z = L * (0.8 + 0.45 * hash(i, j, 3)), d = norm(add(e.b, add(mul(e.l, 0.34 * q + 0.24 * (hash(i, j, 5) - 0.5)), mul(e.n, 0.03)))), c = at3(e.p, e.l, q * e.w, e.n, 1.4 + 2.4 * Math.max(0, Math.sin(q * 5.7 + u * 6))), s = norm(cross(e.n, d)), w = (e.w / n) * 1.45;
      const P = (k: number, o: number, h: number): V3 => { const v = at3(at3(c, d, z * k), s, o * w, e.n, h); return [v[0], v[1], Math.max(0.6, v[2])]; };
      b.loft(`tf${i}_${j}`, m[(i + j) % 2], [[P(0, -0.6, 0), P(0, 0, 0.9), P(0, 0.6, 0)], [P(0.6, -1, 0.5), P(0.6, 0, 1.5), P(0.6, 1, 0.5)], [P(0.9, -0.6, 0.3), P(0.9, 0, 1), P(0.9, 0.6, 0.3)], [P(1.06, -0.05, 0), P(1.06, 0, 0.1), P(1.06, 0.05, 0)]], { open: true, back: under, dk: (_a, c2) => (c2 ? -0.06 : 0.06) });
    }
  }
  for (const [ph, a] of [[0, 0.62], [2.6, 0.7]] as const) vine(b, `tv${ph}`, Array.from({ length: 22 }, (_, i) => { const u = 0.03 + (i / 21) * 0.9, e = at(u); return at3(at3(e.p, e.l, e.w * a * Math.sin(u * 8 + ph)), e.n, 4.6); }), 1.5, 8.5, grey);
}
/** A vine, living: a stem and its leaves by twos. */
function vine(b: Solid7, name: string, pts: V3[], r: number, leaf: number, grey = false, every = 2): void {
  const st = b.stuff({ ramp: grey ? DEAD7 : STEM7, gain: 1.3, lift: 0.06, edge: true }), L = [0.08, -0.04].map((v) => b.stuff({ ramp: grey ? DEAD7 : NETTLE7, gain: 1, lift: v, edge: true, whole: 3 })), n = pts.length - 1;
  b.loft(name, st, along(pts.map((p, i) => ({ p, x: r * (1.05 - (0.65 * i) / n), y: r * (1.05 - (0.65 * i) / n) })), [0, 0, 1], 5), { cap: [true, true] });
  for (let i = 1; i < n; i += every) { const t = norm(sub(pts[i + 1], pts[i - 1])), s = norm(cross([0, 0, 1], t), [0, 1, 0]); for (const e of [1, -1]) leafSolid(b, `${name}l${i}${e}`, L[(i >> 1) % 2], pts[i], norm(add(mul(s, e), add(mul(t, 0.5), [0, 0, 0.35]))), [0, 0, 1], leaf * (0.8 + 0.4 * hash(i, e + 2, 8)), 0.36, 0.25, 3); }
}
const flatF = (s: Skeleton): readonly [V3, V3] => { const f = norm([s.hips[0][0], s.hips[0][1], 0]); return [f, [-f[1], f[0], 0]]; };
/** It lies behind her on the grass: from her shoulders down, `long` out, curved by `bend` degrees. */
function train(b: Solid7, s: Skeleton, long: number, bend: number, lift = 0, grey = false): void {
  const [f, l] = flatF(s), top = add(s.neck, mul(s.chest[0], -4.5)), pel = s.pelvis, H = 0.3;
  const mid = (u: number): V3 => { if (u < H) { const q = u / H; return [top[0] + (pel[0] - top[0]) * q - f[0] * 25 * q ** 1.5, top[1] + (pel[1] - top[1]) * q - f[1] * 25 * q ** 1.5, top[2] + (3 - top[2]) * q ** 0.9]; } const k = (u - H) / (1 - H), a = bend * k * D, x = 25 + long * k * (1 - 0.2 * Math.abs(Math.sin(a))); return add([pel[0], pel[1], 1.6 + lift * 26 * Math.sin(k * Math.PI)], add(mul(f, -x), mul(l, Math.sin(a) * long * 0.6 * k))); };
  feathered(b, (u) => { const p = mid(u), w = norm(sub(mid(Math.min(1, u + 0.02)), mid(Math.max(0, u - 0.02)))), side = norm(cross([0, 0, 1], mul(w, -1)), l), ac = norm(add(side, mul(l, u < H ? 2 : 0))), n0 = norm(cross(w, ac)); return { p, l: ac, w: 6.5 + 9 * Math.min(1, u / H) + 13 * Math.max(0, (u - H) / (1 - H)), b: w, n: n0[2] < -0.2 || (u < H && dot(n0, f) > 0) ? mul(n0, -1) : n0 }; }, long + 70, grey);
}
// --- A SWAN: a boat of a body, a neck longer than it, wings as wide as two men are tall ------------------------------------------------------------------------
type Neck = 'sleep' | 'up' | 'fly' | 'low' | 'haul' | 'lay';
interface Sw { at: V3; yaw: number; neck: Neck; look?: number; wings: 'fold' | readonly [number, number]; pitch?: number; roll?: number; k?: number; legs?: 0 | 1 | 2; gape?: number }
const NECKS: Record<Neck, V3[]> = {
  sleep: [[13, 0, 10], [19, 0, 15], [16, 1, 22], [7, 3, 22], [-1, 4, 17.5], [-6, 4, 14]], up: [[13, 0, 10], [20, 0, 15], [19, 0, 25], [12, 0, 34], [11, 0, 45], [16, 0, 51]],
  fly: [[13, 0, 9], [22, 0, 10.4], [31, 0, 11.6], [40, 0, 12.4], [49, 0, 13], [55, 0, 13]], low: [[13, 0, 10], [21, 0, 16], [28, 0, 20], [36, 0, 18.5], [43, 0, 14.5], [48, 0, 12.5]],
  haul: [[13, 0, 8], [22, 0, 5], [28, 0, -4], [27, 0, -16], [22, 0, -26], [17, 0, -33]], lay: [[13, 0, 10], [20, 0, 18], [28, 0, 25], [37, 0, 27], [45, 0, 24], [51, 0, 19]],
};
function swan(b: Solid7, q: Sw, id = ''): V3 {
  const k = q.k ?? 1, white = b.stuff({ ramp: PLUME7, gain: 1.5, lift: 0.2, edge: true, whole: 2 }), under = b.stuff({ ramp: PLUME7, gain: 0.5, lift: 0.36 }), bill = b.stuff({ ramp: ramp7('#5a1a2c', '#8a2c28', '#c04a24', '#e87428', '#ffa040', '#ffcc78', '#fff0c8'), lift: 0.12, least: 3 }), jet = b.stuff({ ramp: JET7 }), throat = b.stuff({ ramp: ramp7('#3a0a24', '#6a1434', '#a02848', '#cc4a64', '#e87a88', '#ffb0b0', '#ffe0d8') });
  const eye = b.stuff({ ramp: ramp7('#8a1450', '#c0206a', '#ff4f8a', '#ff8ca0', '#ffc8b0', '#fff4e0', '#ffffff'), takes: 0, lift: 0.5, least: 4, bold: 2 });
  const [cy, sy] = [Math.cos(q.yaw * D), Math.sin(q.yaw * D)], [cp, sp] = [Math.cos((q.pitch ?? 0) * D), Math.sin((q.pitch ?? 0) * D)], [cr, sr] = [Math.cos((q.roll ?? 0) * D), Math.sin((q.roll ?? 0) * D)], leg = q.legs ? 9 : 0;
  const T = (p: V3): V3 => { const y0 = p[1] * cr - (p[2] - 8) * sr, z0 = p[1] * sr + (p[2] - 8) * cr + 8, x = (p[0] * cp - z0 * sp) * k, z = (p[0] * sp + z0 * cp + leg + (q.pitch && q.legs ? 5 * sp : 0)) * k, y = y0 * k; return [q.at[0] + x * cy - y * sy, q.at[1] + x * sy + y * cy, q.at[2] + z]; };
  const B = (name: string, m: number, rows: readonly (readonly [number, number, number, number])[]): void => b.loft(id + name, m, rows.map(([x, z, h, w]) => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * TAU; return T([x, Math.cos(a) * w, z + Math.sin(a) * h * (Math.sin(a) < 0 ? 1.12 : 0.9)]); })), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.02 : -0.02) });
  // (a boat: deep and round before, drawn up to its tail behind)
  B('body', white, [[-22, 11, 0.8, 3.0], [-16, 9.6, 3.8, 5.6], [-8, 7.8, 6.4, 7.6], [1, 7.2, 7.2, 7.9], [8, 7.6, 6.8, 6.8], [13, 8.6, 4.8, 4.6], [16, 9.6, 3.2, 3.2]]);
  const lk = (q.look ?? 0) * D, R = (p: V3, u: number): V3 => { const a = lk * u, x = p[0] - 13; return [13 + x * Math.cos(a) - p[1] * Math.sin(a), x * Math.sin(a) + p[1] * Math.cos(a), p[2]]; };
  // (rearing up it holds its neck as before, not thrown over its back)
  const nk0 = NECKS[q.neck].map((p, i): V3 => { if (!q.legs || !q.pitch) return p; const a = -(q.pitch ?? 0) * D * Math.min(1, i / 2.5) * 0.85, x = p[0] - 13, z = p[2] - 10; return [13 + x * Math.cos(a) - z * Math.sin(a), p[1], 10 + x * Math.sin(a) + z * Math.cos(a)]; }), smo: V3[] = [];
  for (let i = 0; i <= 14; i++) { const u = (i / 14) * 5, j = Math.min(4, Math.floor(u)), f = u - j, g = (a: number): V3 => nk0[Math.max(0, Math.min(5, a))], c3 = (c: number): number => { const [a, p, r, d] = [g(j - 1)[c], g(j)[c], g(j + 1)[c], g(j + 2)[c]]; return 0.5 * (2 * p + (r - a) * f + (2 * a - 5 * p + 4 * r - d) * f * f + (3 * p - a - 3 * r + d) * f ** 3); }; smo.push(T(R([c3(0), c3(1), c3(2)], q.neck === 'sleep' ? 0 : i / 14))); }
  b.loft(id + 'neck', white, along(smo.map((p, j) => ({ p, x: (3.3 - 0.2 * Math.min(j, 6)) * k, y: (3.3 - 0.2 * Math.min(j, 6)) * k })), [0, 0, 1], 8), {});
  const hd = smo[14], h0 = norm(sub(smo[14], smo[12])), fw0 = norm([cy * Math.cos(lk) - sy * Math.sin(lk), sy * Math.cos(lk) + cy * Math.sin(lk), 0]), own = q.neck === 'sleep' || q.neck === 'haul', hf = own ? h0 : norm(add(mul(h0, q.neck === 'up' ? 0.12 : 0.6), add(fw0, [0, 0, -0.24]))), sd = norm(cross([0, 0, 1], hf), [-sy, cy, 0]), U = cross(hf, sd);
  if (q.neck !== 'sleep') {
    b.ball(id + 'head', white, at3(hd, hf, 1.5 * k), mul(hf, 4.3 * k), mul(sd, 2.8 * k), mul(U, 2.9 * k), 4, 7);
    // (black from the eye to the bill, the knob on its brow)
    b.loft(id + 'mask', jet, along([{ p: at3(hd, hf, 3.4 * k), x: 2.6 * k, y: 2.5 * k }, { p: at3(hd, hf, 5.9 * k), x: 2.0 * k, y: 2.0 * k }], U, 6), { cap: [true, true] });
    b.ball(id + 'knob', jet, at3(at3(hd, hf, 5.4 * k), U, 1.9 * k), mul(hf, 1.8 * k), mul(sd, 1.6 * k), mul(U, 1.5 * k), 3, 5);
    const g = (q.gape ?? 0) * 0.34, jaw = (e: number): V3 => norm(add(hf, mul(U, e * g)));
    for (const e of g ? [1, -1] : [0]) b.loft(`${id}bill${e}`, bill, along([{ p: at3(at3(hd, hf, 5.4 * k), U, e * 0.7 * k), x: (e ? 1.2 : 1.9) * k, y: 1.8 * k }, { p: at3(at3(hd, hf, 5.4 * k), jaw(e), 4.2 * k), x: (e ? 0.9 : 1.4) * k, y: 1.6 * k }, { p: at3(at3(hd, hf, 5.4 * k), jaw(e), 8 * k), x: 0.5 * k, y: 1 * k }], U, 6), { cap: [true, true] });
    if (g) b.ball(id + 'throat', throat, at3(hd, hf, 6.6 * k), mul(hf, 2 * k), mul(sd, 1.1 * k), mul(U, 0.8 * k), 2, 5);
    for (const e of [1, -1]) b.ball(`${id}eye${e}`, eye, at3(at3(hd, hf, 3 * k), U, 0.8 * k, sd, e * 2.6 * k), mul(hf, 0.9 * k), mul(sd, 0.6 * k), mul(U, 0.9 * k), 2, 4);
  }
  for (const e of [1, -1]) {
    if (q.wings === 'fold') { // (folded: three rows of feathers down its flank, the long ones crossed over its tail)
      b.loft(`${id}fw${e}`, white, Array.from({ length: 8 }, (_, j): V3[] => { const u = j / 7, x = 9 - 29 * u, h = 5.2 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.14)); return [T([x, e * 8 * (1 - 0.5 * u), 6 + 3.6 * u]), T([x - 1, e * (8.9 - 4 * u), 9.6 + h * 0.5]), T([x - 2.5, e * (4.2 - 2.4 * u), 12.6 + h])]; }), { open: true, back: under, dk: (j, c) => (c ? 0.05 : -0.04) + (j % 2 ? -0.03 : 0.03) });
      for (let r = 0; r < 2; r++) for (let f = 0; f < 6; f++) { const u = f / 6, x = 4 - 20 * u - r * 5, y = e * (8.8 - 4.6 * u - r * 1.6), z = 8.4 + 2.6 * u + r * 2.8; b.quad(`${id}ff${e}${r}${f}`, white, T([x, y, z - 1.7]), T([x, y - e * 0.3, z + 1.7]), T([x - 11 - r * 3, y - e * 2.6, z + 2.8]), T([x - 11 - r * 3, y - e * 2, z + 0.4]), (f + r) % 2 ? -0.08 : 0.05, under); }
      continue;
    }
    wing(b, `${id}w${e}`, white, under, (p) => T(add(p, [0, 0, 8.5])), e, q.wings[0], q.wings[1]);
  }
  for (let f = 0; f < 5; f++) b.quad(`${id}tail${f}`, white, T([-18, (f - 2) * 1.4 - 1.3, 11.4]), T([-18, (f - 2) * 1.4 + 1.3, 11.4]), T([-29 + Math.abs(f - 2) * 1.6, (f - 2) * 3 + 1.3, 13]), T([-29 + Math.abs(f - 2) * 1.6, (f - 2) * 3 - 1.3, 13]), f % 2 ? -0.05 : 0.05, under);
  if (q.legs) for (const e of [1, -1]) { // (black legs, webbed feet; running: one far before the other)
    const run = q.legs === 2 ? e * 9 : e * 2, hip = T([-1, e * 4, 2.5]), W = (x: number, y: number, z: number): V3 => [q.at[0] + (x * cy - y * sy) * k, q.at[1] + (x * sy + y * cy) * k, q.at[2] + z * k], up = q.legs === 2 && e < 0 ? 4 : 0, an = W(run - 1, e * 4.6, 1.6 + up);
    b.loft(`${id}leg${e}`, jet, along([{ p: hip, x: 1.7 * k, y: 1.7 * k }, { p: add(lerp3(hip, an, 0.5), mul(fw0, -1.5 * k)), x: 1.1 * k, y: 1.1 * k }, { p: an, x: 1 * k, y: 1 * k }], fw0, 5), {}); b.tri(`${id}web${e}`, jet, an, W(run + 7.5, e * 4.6 - 3.6, 0.7 + up * 0.6), W(run + 7.5, e * 4.6 + 3.6, 0.7 + up * 0.6), 0.2, jet);
  }
  return at3(hd, hf, 11 * k);
}
/** A great wing: `el` how high its arm is lifted, `sw` how far it is drawn back (0 thrown wide, 60 half open). A space of its own: x forward, y out to `e`, z up. */
function wing(b: Solid7, name: string, white: number, under: number, T: (p: V3) => V3, e: number, el: number, sw: number): void {
  const dir = (a: number, s: number): V3 => [-Math.sin(s * D) * Math.cos(a * D), e * Math.cos(s * D) * Math.cos(a * D), Math.sin(a * D)], S0: V3 = [8, e * 4.8, 2.6], E = add(S0, mul(dir(el, -12 + sw * 0.5), 20)), W1 = add(E, mul(dir(el * 0.66, 6 + sw * 0.3), 19)), arm = (u: number): V3 => (u < 0.52 ? lerp3(S0, E, u / 0.52) : lerp3(E, W1, (u - 0.52) / 0.48)), tn = (u: number): V3 => norm(sub(arm(Math.min(1, u + 0.12)), arm(Math.max(0, u - 0.12))));
  // (the way its feathers hang: backward, square to its arm)
  const back = (u: number): V3 => { const t = tn(u); return norm(sub([-1, 0, -0.12], mul(t, dot([-1, 0, -0.12], t)))); }, up = (u: number): V3 => { const n = cross(tn(u), back(u)); return n[2] < 0 || (Math.abs(n[2]) < 0.2 && n[1] * e > 0) ? mul(n, -1) : n; };
  const blade = (nm: string, p: V3, d: V3, s: V3, L: number, w: number, dk: number, lift: V3): void => b.loft(nm, white, [[T(at3(p, s, -w * 0.7)), T(at3(p, s, w * 0.7))], [T(at3(at3(p, d, L * 0.55), s, -w, lift, 0.4)), T(at3(at3(p, d, L * 0.55), s, w, lift, 0.4))], [T(at3(at3(p, d, L * 0.88), s, -w * 0.75)), T(at3(at3(p, d, L * 0.88), s, w * 0.75))], [T(at3(at3(p, d, L), s, -w * 0.12)), T(at3(at3(p, d, L), s, w * 0.12))]], { open: true, back: under, dk: () => dk });
  // the long feathers of the arm, edge over edge; of the hand, spread like fingers
  for (let f = 0; f < 9; f++) { const u = 0.04 + (f / 8) * 0.92; blade(`${name}s${f}`, at3(arm(u), back(u), 7), back(u), tn(u), 17 - 2.4 * u + (f % 2), 2.9, f % 2 ? -0.08 : 0.03, up(u)); }
  const tE = tn(1), bE = back(1); for (let f = 0; f < 8; f++) { const a = (8 + f * 11 + sw * 0.55) * D, d = norm(add(mul(tE, Math.cos(a)), mul(bE, Math.sin(a)))); blade(`${name}p${f}`, at3(W1, bE, 0.6 * f), d, norm(cross(d, up(1))), 31 - 1.5 * f, 2.3, f % 2 ? -0.09 : 0.03, up(1)); }
  // two rows of small ones over their roots, and the arm itself, thick before
  for (let r = 0; r < 2; r++) for (let f = 0; f < 8 + r; f++) { const u = (f + 0.5) / (8 + r); blade(`${name}c${r}${f}`, at3(at3(arm(u), back(u), r ? 0.5 : 4.5), up(u), r ? 2.0 : 1.2), back(u), tn(u), r ? 7.5 : 9, 2.9, f % 2 ? -0.04 : 0.04, up(u)); }
  b.loft(`${name}arm`, white, along([0, 0.26, 0.52, 0.78, 1].map((u) => ({ p: arm(u), x: 3.4 - 1.6 * u, y: 3.0 - 1.4 * u })), [1, 0, 0], 6).map((g) => g.map(T)), { cap: [true, true] });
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
  const more = (b: Solid7, s: Skeleton): void => { if (!o.old && fr.x.drop < 0.3) crown(b, s, o.grey); if (o.train !== null && !fr.x.steed) { const [l, a, z] = o.train ?? [96, 24, 0]; train(b, s, l, a, z ?? 0, o.grey); } o.more?.(b, s); };
  const p = paintPw(fr, EIGHT_VIEW[side], { bare: o.bare, grip: o.grip, more }, null, ENEMY_RIM, K * (o.old ? 1 : BIG), o.deg ?? 0), st = stage(EIGHT_VIEW[side], 0, 0, { w: 4, h: 4 }), kk = K * BIG, at = (v: V3): readonly [number, number] => { const q = st.at(mul(v, kk)); return [q[0], q[1]]; };
  { // (the burning hairs of the shoots she no longer has: loose dots in the air)
    const W = p.px.w, d = p.px.d, seen = new Uint8Array(W * p.px.h);
    for (let k = 0; k < seen.length; k++) { if (seen[k] || !d[k * 4 + 3]) continue; const q = [k]; seen[k] = 1; for (let i = 0; i < q.length; i++) for (const e of [-1, 1, -W, W, W + 1, W - 1, 1 - W, -W - 1]) { const n = q[i] + e; if (n >= 0 && n < seen.length && !seen[n] && d[n * 4 + 3]) { seen[n] = 1; q.push(n); } } if (q.length < 7) for (const n of q) d[n * 4 + 3] = 0; }
  }
  return crop(p.px.d as Uint8ClampedArray, p.px.w, p.px.h, p.ax, p.ay, { handL: at(fr.s.handL), handR: at(fr.s.handR), head: at(fr.s.head), vine: at(p.vine[p.vine.length - 1] ?? [0, 0, 0]) });
}
const ring11 = (r: number, gap: readonly number[] = [], turn = 0): { a: number; at: V3; i: number }[] => Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + turn; return { a, i, at: [Math.cos(a * D) * r, Math.sin(a * D) * r, 0] as V3 }; }).filter((q) => !gap.includes(q.i));
/** Of what goes round her: what stands behind her (`near` false) or before her. */
const NEAR = stage('front', 0, 0, { w: 4, h: 4 });
const half = <T extends { at: V3 }>(l: T[], near: boolean): T[] => l.filter((q) => NEAR.near(q.at) > 0 === near);
/** A flock, painted as one: the places of its birds go with it, for their shadows. */
const flock = (l: Sw[]): Made => thing('front', (b) => { const keys: Record<string, V3> = {}; l.forEach((q, i) => { swan(b, q, `s${i}`); keys['b' + i] = [q.at[0], q.at[1], 0]; }); return keys; });
/** They go round her: necks low, hissing, wings half open. */
const circling = (gap: number[], near: boolean, r = 122, turn = 0): Made => flock(half(ring11(r, gap, turn), near).map(({ a, at, i }) => ({ at, yaw: a + 98, neck: 'low' as const, look: -14 + 8 * Math.sin(i * 2), wings: [30 + 14 * Math.sin(i * 1.7), 62] as const, legs: 2 as const, gape: i % 3 ? 1 : 0.4 })));
const burst = (near: boolean): Made => flock(half(ring11(116, [], 8), near).map(({ a, at, i }) => ({ at, yaw: a, neck: 'up' as const, wings: [52 + 7 * Math.sin(i * 2.3), 6] as const, pitch: 48, legs: 1 as const, gape: 1, k: 1.08 })));
const runout = (near: boolean): Made => flock(half(ring11(190, [], 8), near).map(({ a, at, i }) => ({ at, yaw: a, neck: 'low' as const, wings: [i % 2 ? 48 : 22, 14] as const, pitch: 6, legs: 2 as const, gape: 1, k: 1.08 })));
const vee = (z: number, dx: number, dy: number, yaw: number, neck: Neck = 'fly', legs = false): Sw[] => Array.from({ length: 11 }, (_, i) => { const n = Math.ceil(i / 2), e = i % 2 ? 1 : -1, x = -n * dx, y = n * e * dy, c = Math.cos(yaw * D), s = Math.sin(yaw * D); return { at: [x * c - y * s, x * s + y * c, z + 3 * Math.sin(i * 2.1)] as V3, yaw, neck, wings: [[34, 4], [-8, 8], [14, 2]][n % 3] as unknown as readonly [number, number], gape: 0.8, legs: legs ? 2 : 0 } as Sw; });
/** They carry her: `n` birds in two lines have hold of her train and beat over her, `lift` high; she hangs under them, her lash trailing through the grass. */
function carried(n: number, side: Side, lift: number, lash = true, mv = 'walk', fr = 3): Made {
  return her(mv, fr, side, { train: null, bare: true, more: (b, s) => {
    for (const q of b.tris) (q as { p: unknown }).p = q.p.map((v) => [v[0], v[1], v[2] + lift]);
    const up = (v: V3): V3 => add(v, [0, 0, lift]), [f, l] = flatF(s), nk = up(add(s.neck, mul(s.chest[0], -4))), wide = 16 + 9.2 * n, top = add(nk, add(mul(f, -34), [0, 0, 52]));
    feathered(b, (u) => { const v = 0.02 + u, p = lerp3(nk, top, v); return { p: add(p, mul(l, 4 * Math.sin(v * 3.1))), l: f, w: 5 + 33 * v ** 1.2, b: norm(sub(top, nk)), n: mul(l, dot(l, [0.7, 0.7, 0]) > 0 ? 1 : -1) }; }, 74, false, 11);
    for (let i = 0; i < n; i++) { const q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, e = i % 2 ? 1 : -1, at = add(top, add(mul(f, q * wide - 14), add(mul(l, e * 17), [0, 0, 36 + 8 * (1 - q * q) + (e > 0 ? 14 : 0)]))), tip = swan(b, { at, yaw: Math.atan2(f[1], f[0]) / D, neck: 'haul', wings: [[48, 2], [20, 6], [-24, 10], [34, 2]][i % 4] as unknown as readonly [number, number], k: 0.8, pitch: 8 }, `c${i}`), hold = add(top, mul(f, q * 34)); if (Math.abs(q) > 0.3) vine(b, `hold${i}`, Array.from({ length: 7 }, (_, j) => add(lerp3(tip, hold, j / 6), [0, 0, -7 * Math.sin((j / 6) * 3.14)])), 1.3, 7); }
    if (lash) { const h = up(s.handR); vine(b, 'lash', Array.from({ length: 26 }, (_, i): V3 => { const u = i / 25; return [h[0] - f[0] * 190 * u + l[0] * 14 * Math.sin(u * 6), h[1] - f[1] * 190 * u + l[1] * 14 * Math.sin(u * 6), Math.max(2, h[2] * (1 - Math.min(1, u * 1.9)) ** 1.5 + 3)]; }), 3, 15, false, 1); }
  } });
}
/** Round her, their necks laid over her. */
const mourn = (n: number, near: boolean, r = 40): Made => flock(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + 10, rr = r + (i % 2) * 9; return { a, i, at: [Math.cos(a * D) * rr, Math.sin(a * D) * rr, 0] as V3 }; }).filter((q) => q.i < n && NEAR.near(q.at) > 0 === near).map(({ a, at, i }) => ({ at, yaw: a + 180 + 8 * Math.sin(i * 3), neck: 'lay' as const, look: 10 * Math.sin(i * 2), wings: i % 3 === 1 ? ([-6, 66] as const) : 'fold' as const })));
const one = (o: Partial<Sw>, side: Side): Made => thing(side, (b) => { swan(b, { at: [0, 0, 0], yaw: 0, neck: 'up', wings: 'fold', ...o }); });
const V8 = ['front', 'side', 'sideL', 'frontL', 'back', 'away', 'backL', 'toward'] as const;
const ALL: Record<string, () => Made> = {
  old: () => { const p = paintMobOn(PRINCESS, 'stand', 0, stage(EIGHT_VIEW.frontL, PR_CANVAS.ax, PR_CANVAS.ay, PR_CANVAS)); return crop(p.px.d as Uint8ClampedArray, PR_CANVAS.w, PR_CANVAS.h, PR_CANVAS.ax, PR_CANVAS.ay, {}); },
  anew: () => her('idle', 4, 'frontL', { train: null, old: true }), new: () => her('idle', 4, 'frontL', { train: [104, 34] }), newR: () => her('idle', 4, 'front', { train: [104, -30] }), newB: () => her('idle', 4, 'back', { train: [104, 34] }), glide: () => her('walk', 3, 'frontL', { train: [104, 14, 0.25] }), glideT_s: () => her('walk', 3, 'toward', { train: [100, 30, 0.3] }), openR_s: () => her('eleven', 24, 'frontL', { bare: true, train: [54, 60] }), flungB_s: () => her('eleven', 30, 'back', { bare: true, train: [80, 10, 0.5] }), glideT: () => her('walk', 3, 'toward', { train: [100, 30, 0.3] }),
  still: () => her('idle', 4, 'frontL', { train: [54, 60] }), point: () => her('idle', 4, 'side', { bare: true, train: [60, 40], pose: { yaw: 0, twist: 14, pitch: 8, bend: 8, faceTurn: 0, faceUp: 2, ...hands([-8, 18, -10], [31, -9, 9], -40, 10) } }), alone: () => her('idle', 14, 'sideL', { bare: true, train: [84, -40] }),
  cocked: () => her('vow', 24, 'frontL', { bare: true, train: [54, 60] }), open: () => her('eleven', 24, 'frontL', { bare: true, train: [54, 60] }), fling: () => her('eleven', 30, 'side', { bare: true, train: [96, 10, 0.5] }),
  lash1: () => her('attack', 20, 'side', { train: [92, 30] }), lash2: () => her('attack', 24, 'side', { train: [84, 62, 0.4] }), lash3: () => her('attack', 26, 'side', { train: [84, 62] }),
  circB: () => circling([], false), circF: () => circling([], true), gapB: () => circling([1], false), gapF: () => circling([1], true), holeB: () => circling([9, 10], false, 122, 6), holeF: () => circling([9, 10], true, 122, 6),
  burstB: () => burst(false), burstF: () => burst(true), runB_s: () => runout(false), runF_s: () => runout(true),
  offB_s: () => flock(vee(16, 44, 40, 135, 'low', true).map((q, i) => ({ ...q, at: [q.at[0], q.at[1], i < 7 ? 10 + 26 * (1 - Math.ceil(i / 2) / 4) : 0] as V3, wings: [i % 2 ? 44 : -4, 6] as const, legs: i < 7 ? 0 : 2 }))),
  vee_s: () => flock(vee(20, 58, 62, -45)), veeB_s: () => flock(vee(20, 58, 62, -45).slice(3)), veeF_s: () => flock(vee(20, 58, 62, -45).slice(0, 3)),
  carry_s: () => carried(11, 'sideL', 62, false), swing: () => carried(11, 'sideL', 20), lowL: () => carried(8, 'sideL', 4), swing_s: () => carried(11, 'sideL', 20), low_s: () => carried(8, 'side', 6), lowL_s: () => carried(8, 'sideL', 4),
  down: () => her('snare', 27, 'frontL', { bare: true, train: [70, 70] }),
  spear: () => one({ neck: 'fly', wings: [40, 6], roll: -14, gape: 1, k: 1.1 }, 'side'), spear2: () => one({ neck: 'fly', wings: [-14, 10], roll: -10, gape: 1, k: 1.1 }, 'side'), spearUp: () => one({ neck: 'fly', wings: [30, 4], roll: 34, gape: 0, k: 1.05 }, 'back'), goes: () => one({ neck: 'low', wings: [50, 10], legs: 2, pitch: 10, gape: 1, k: 1.05 }, 'side'),
  ...Object.fromEntries(V8.flatMap((v) => [[`awake_${v}`, () => one({}, v)], [`dazed_${v}`, () => one({ neck: 'sleep' }, v)], [`fly1_${v}`, () => one({ neck: 'fly', wings: [40, 4], pitch: 10 }, v)], [`fly2_${v}`, () => one({ neck: 'fly', wings: [-12, 8], pitch: 6 }, v)], [`fly1_${v}_s`, () => one({ neck: 'fly', wings: [40, 4], pitch: 10 }, v)], [`fly2_${v}_s`, () => one({ neck: 'fly', wings: [-12, 8], pitch: 6 }, v)], [`hiss_${v}`, () => one({ neck: 'low', wings: [34, 60], legs: 2, gape: 1 }, v)], [`rear_${v}`, () => one({ neck: 'up', wings: [50, 6], pitch: 48, legs: 1, gape: 1, k: 1.08 }, v)]] as [string, () => Made][])),
  hush: () => her('vow', 24, 'frontL', { bare: true, train: [84, 40] }), gone: () => her('vow', 27, 'frontL', { bare: true, train: [60, 60], pose: { pz: -26, bend: 34, pitch: 16, faceUp: -30, ...hands([13, -7, -8], [13, 7, -8], -30, 30) } }), reel: () => her('reel', 3, 'sideL', { bare: true, train: [84, -50, 0.4] }),
  form: () => her('rideForm', 26, 'side'), leap: () => her('rideLeap', 19, 'side'), land: () => her('rideLeap', 27, 'side'),
  end1: () => her('die', 24, 'frontL', { bare: true, grey: true, train: [88, 34] }), end3: () => her('die', 48, 'frontL', { bare: true, train: null }), end2: () => her('die', 60, 'frontL', { bare: true, train: null }),
  mournB: () => mourn(11, false), mournF: () => mourn(11, true), heapB: () => mourn(11, false, 30), heapF: () => mourn(11, true, 30),
};
if (only?.[0] === 'list') { console.log(Object.keys(ALL).join(' ')); process.exit(0); }
for (const [n, f] of Object.entries(ALL)) {
  if (only && !only.includes(n)) continue;
  K = n.endsWith('_s') ? 1 : 1.5;
  const m = f(); writeFileSync(`${out}/${n}.png`, encodePng(m.w, m.h, Buffer.from(m.d))); writeFileSync(`${out}/${n}.json`, JSON.stringify({ ax: m.ax, ay: m.ay, w: m.w, h: m.h, keys: m.keys }));
}
