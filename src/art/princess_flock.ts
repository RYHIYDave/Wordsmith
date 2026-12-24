// THE PRINCESS'S FLOCK (floor 16, PRINCESS_FIGHT, off): a swan as big as a swan is beside a man, a boat of a body, a neck longer than it, every long feather
// its own; her train of swan's feathers and living vine; her crown. The drawn pages (tools/princess_fight_drawn.ts) and the bake (tools/princess_fight_bake.ts)
// both take them from here. How the birds and she move with them: art/princess_flock_moves.ts.
import { DEAD7, NETTLE7, PLUME7, STEM7, at3, leafSolid } from './princess_anew';
import { Solid7, along, ramp7 } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

const TAU = Math.PI * 2, D = Math.PI / 180;
const JET7 = ramp7('#06050e', '#0c0b1c', '#15142c', '#242644', '#3e4668', '#7084ac', '#c2d4ec');

/** HER CROWN: no more eight straight shoots (as an outline they were the fingers of a hand): a hoop half as wide again as her head, of thin bare dark stems, seven uneven points going up. No plaited thorns: that is another's crown. */
export function crown(b: Solid7, s: Skeleton, grey = false): void {
  const no = new Set(b.partNames().map((n, i) => (/^(shoot|crown)/.test(n) ? i : -1))), keep = b.tris.filter((q) => !no.has(q.g));
  b.tris.length = 0; for (const q of keep) b.tris.push(q);
  const m = b.stuff({ ramp: grey ? DEAD7 : ramp7('#120e2c', '#1a2440', '#24404a', '#34604c', '#5a8a4e', '#a4c86a', '#eafcc4'), gain: 1.1, lift: 0.08, takes: 0, least: 2, edge: true, bold: 1.4 }), [f, l, u] = s.face, c = at3(at3(s.head, u, 6), f, -1.4), up = norm(add(u, mul(f, -0.22))), ff = norm(sub(f, mul(up, dot(f, up)))), P = (a: number, R: number, z: number): V3 => at3(at3(at3(c, ff, Math.cos(a) * R), l, Math.sin(a) * R), up, z);
  for (let q = 0; q < 2; q++) b.loft('hoop' + q, m, along(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return { p: P(a, 9.4 + 0.5 * Math.sin(a * 2 + q), 1.6 * q + 0.8 * Math.sin(a + q * 2)), x: 0.75, y: 0.75 }; }), up, 5), {});
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.45, z = [8, 14, 10, 16, 15, 9, 13][k]; b.loft('point' + k, m, along([[9.6, 0, 1], [10.6, 0.4, 0.85], [11.2, 0.75, 0.6], [10.8, 1, 0.12]].map(([R, h, w], i) => ({ p: P(a + 0.05 * i * (k % 2 ? 1 : -1), R, h * z), x: w, y: w })), up, 4), {}); }
}
// --- HER TRAIN: swan's feathers laid like tiles, two living vines wound through them ---------------------------------------------------------------------------
export type Edge = { p: V3; l: V3; w: number; b: V3; n: V3 };   // a place along it: its middle, across it, half its width, the way it runs, up out of it
export function feathered(b: Solid7, at: (u: number) => Edge, long: number, grey = false, rows = 15, vines = true): void {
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
  if (vines) for (const [ph, a] of [[0, 0.62], [2.6, 0.7]] as const) vine(b, `tv${ph}`, Array.from({ length: 22 }, (_, i) => { const u = 0.03 + (i / 21) * 0.9, e = at(u); return at3(at3(e.p, e.l, e.w * a * Math.sin(u * 8 + ph)), e.n, 4.6); }), 1.5, 8.5, grey);
}
/** A vine, living: a stem and its leaves by twos. */
export function vine(b: Solid7, name: string, pts: V3[], r: number, leaf: number, grey = false, every = 2): void {
  const st = b.stuff({ ramp: grey ? DEAD7 : STEM7, gain: 1.3, lift: 0.06, edge: true }), L = [0.08, -0.04].map((v) => b.stuff({ ramp: grey ? DEAD7 : NETTLE7, gain: 1, lift: v, edge: true, whole: 3 })), n = pts.length - 1;
  b.loft(name, st, along(pts.map((p, i) => ({ p, x: r * (1.05 - (0.65 * i) / n), y: r * (1.05 - (0.65 * i) / n) })), [0, 0, 1], 5), { cap: [true, true] });
  for (let i = 1; i < n; i += every) { const t = norm(sub(pts[i + 1], pts[i - 1])), s = norm(cross([0, 0, 1], t), [0, 1, 0]); for (const e of [1, -1]) leafSolid(b, `${name}l${i}${e}`, L[(i >> 1) % 2], pts[i], norm(add(mul(s, e), add(mul(t, 0.5), [0, 0, 0.35]))), [0, 0, 1], leaf * (0.8 + 0.4 * hash(i, e + 2, 8)), 0.36, 0.25, 3); }
}
export const flatF = (s: Skeleton): readonly [V3, V3] => { const f = norm([s.hips[0][0], s.hips[0][1], 0]); return [f, [-f[1], f[0], 0]]; };
/** It lies behind her on the grass: from her shoulders down, `long` out, curved by `bend` degrees. */
export function train(b: Solid7, s: Skeleton, long: number, bend: number, lift = 0, grey = false): void {
  const [f, l] = flatF(s), top = add(s.neck, mul(s.chest[0], -4.5)), pel = s.pelvis, H = 0.3;
  const mid = (u: number): V3 => { if (u < H) { const q = u / H; return [top[0] + (pel[0] - top[0]) * q - f[0] * 25 * q ** 1.5, top[1] + (pel[1] - top[1]) * q - f[1] * 25 * q ** 1.5, top[2] + (3 - top[2]) * q ** 0.9]; } const k = (u - H) / (1 - H), a = bend * k * D, x = 25 + long * k * (1 - 0.2 * Math.abs(Math.sin(a))); return add([pel[0], pel[1], 1.6 + lift * 26 * Math.sin(k * Math.PI)], add(mul(f, -x), mul(l, Math.sin(a) * long * 0.6 * k))); };
  feathered(b, (u) => { const p = mid(u), w = norm(sub(mid(Math.min(1, u + 0.02)), mid(Math.max(0, u - 0.02)))), side = norm(cross([0, 0, 1], mul(w, -1)), l), ac = norm(add(side, mul(l, u < H ? 2 : 0))), n0 = norm(cross(w, ac)); return { p, l: ac, w: 6.5 + 9 * Math.min(1, u / H) + 13 * Math.max(0, (u - H) / (1 - H)), b: w, n: n0[2] < -0.2 || (u < H && dot(n0, f) > 0) ? mul(n0, -1) : n0 }; }, long + 70, grey);
}
// --- A SWAN: a boat of a body, a neck longer than it, wings as wide as two men are tall ------------------------------------------------------------------------
export type Neck = 'sleep' | 'up' | 'fly' | 'low' | 'haul' | 'lay';
export interface Sw { at: V3; yaw: number; neck: Neck | V3[]; look?: number; wings: 'fold' | readonly [number, number]; pitch?: number; roll?: number; k?: number; legs?: 0 | 1 | 2; step?: number; gape?: number; head?: boolean }
export const NECKS: Record<Neck, V3[]> = {
  sleep: [[13, 0, 10], [19, 0, 15], [16, 1, 22], [7, 3, 22], [-1, 4, 17.5], [-6, 4, 14]], up: [[13, 0, 10], [20, 0, 15], [19, 0, 25], [12, 0, 34], [11, 0, 45], [16, 0, 51]],
  fly: [[13, 0, 9], [22, 0, 10.4], [31, 0, 11.6], [40, 0, 12.4], [49, 0, 13], [55, 0, 13]], low: [[13, 0, 10], [21, 0, 16], [28, 0, 20], [36, 0, 18.5], [43, 0, 14.5], [48, 0, 12.5]],
  haul: [[13, 0, 8], [22, 0, 5], [28, 0, -4], [27, 0, -16], [22, 0, -26], [17, 0, -33]], lay: [[13, 0, 10], [20, 0, 18], [28, 0, 25], [37, 0, 27], [45, 0, 24], [51, 0, 19]],
};
export function swan(b: Solid7, q: Sw, id = ''): V3 {
  const k = q.k ?? 1, white = b.stuff({ ramp: PLUME7, gain: 1.5, lift: 0.2, edge: true, whole: 2 }), under = b.stuff({ ramp: PLUME7, gain: 0.5, lift: 0.36 }), bill = b.stuff({ ramp: ramp7('#5a1a2c', '#8a2c28', '#c04a24', '#e87428', '#ffa040', '#ffcc78', '#fff0c8'), lift: 0.12, least: 3 }), jet = b.stuff({ ramp: JET7 }), throat = b.stuff({ ramp: ramp7('#3a0a24', '#6a1434', '#a02848', '#cc4a64', '#e87a88', '#ffb0b0', '#ffe0d8') });
  const eye = b.stuff({ ramp: ramp7('#8a1450', '#c0206a', '#ff4f8a', '#ff8ca0', '#ffc8b0', '#fff4e0', '#ffffff'), takes: 0, lift: 0.5, least: 4, bold: 2 });
  const [cy, sy] = [Math.cos(q.yaw * D), Math.sin(q.yaw * D)], [cp, sp] = [Math.cos((q.pitch ?? 0) * D), Math.sin((q.pitch ?? 0) * D)], [cr, sr] = [Math.cos((q.roll ?? 0) * D), Math.sin((q.roll ?? 0) * D)], leg = q.legs ? 9 : 0;
  const T = (p: V3): V3 => { const y0 = p[1] * cr - (p[2] - 8) * sr, z0 = p[1] * sr + (p[2] - 8) * cr + 8, x = (p[0] * cp - z0 * sp) * k, z = (p[0] * sp + z0 * cp + leg + (q.pitch && q.legs ? 5 * sp : 0)) * k, y = y0 * k; return [q.at[0] + x * cy - y * sy, q.at[1] + x * sy + y * cy, q.at[2] + z]; };
  const B = (name: string, m: number, rows: readonly (readonly [number, number, number, number])[]): void => b.loft(id + name, m, rows.map(([x, z, h, w]) => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * TAU; return T([x, Math.cos(a) * w, z + Math.sin(a) * h * (Math.sin(a) < 0 ? 1.12 : 0.9)]); })), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.02 : -0.02) });
  // (a boat: deep and round before, drawn up to its tail behind)
  B('body', white, [[-22, 11, 0.8, 3.0], [-16, 9.6, 3.8, 5.6], [-8, 7.8, 6.4, 7.6], [1, 7.2, 7.2, 7.9], [8, 7.6, 6.8, 6.8], [13, 8.6, 4.8, 4.6], [16, 9.6, 3.2, 3.2]]);
  const lk = (q.look ?? 0) * D, R = (p: V3, u: number): V3 => { const a = lk * u, x = p[0] - 13; return [13 + x * Math.cos(a) - p[1] * Math.sin(a), x * Math.sin(a) + p[1] * Math.cos(a), p[2]]; };
  // (rearing up it holds its neck as before, not thrown over its back)
  const asleep = q.neck === 'sleep' || q.head === false, nk0 = (typeof q.neck === 'string' ? NECKS[q.neck] : q.neck).map((p, i): V3 => { if (!q.legs || !q.pitch) return p; const a = -(q.pitch ?? 0) * D * Math.min(1, i / 2.5) * 0.85, x = p[0] - 13, z = p[2] - 10; return [13 + x * Math.cos(a) - z * Math.sin(a), p[1], 10 + x * Math.sin(a) + z * Math.cos(a)]; }), smo: V3[] = [];
  for (let i = 0; i <= 14; i++) { const u = (i / 14) * 5, j = Math.min(4, Math.floor(u)), f = u - j, g = (a: number): V3 => nk0[Math.max(0, Math.min(5, a))], c3 = (c: number): number => { const [a, p, r, d] = [g(j - 1)[c], g(j)[c], g(j + 1)[c], g(j + 2)[c]]; return 0.5 * (2 * p + (r - a) * f + (2 * a - 5 * p + 4 * r - d) * f * f + (3 * p - a - 3 * r + d) * f ** 3); }; smo.push(T(R([c3(0), c3(1), c3(2)], asleep ? 0 : i / 14))); }
  b.loft(id + 'neck', white, along(smo.map((p, j) => ({ p, x: (3.3 - 0.2 * Math.min(j, 6)) * k, y: (3.3 - 0.2 * Math.min(j, 6)) * k })), [0, 0, 1], 8), {});
  const hd = smo[14], h0 = norm(sub(smo[14], smo[12])), fw0 = norm([cy * Math.cos(lk) - sy * Math.sin(lk), sy * Math.cos(lk) + cy * Math.sin(lk), 0]), own = asleep || q.neck === 'haul', hf = own ? h0 : norm(add(mul(h0, q.neck === 'up' ? 0.12 : 0.6), add(fw0, [0, 0, -0.24]))), sd = norm(cross([0, 0, 1], hf), [-sy, cy, 0]), U = cross(hf, sd);
  if (!asleep) {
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
    const ph = q.step === undefined ? null : q.step * TAU + (e > 0 ? 0 : Math.PI), run = ph !== null ? 10 * Math.cos(ph) : q.legs === 2 ? e * 9 : e * 2, hip = T([-1, e * 4, 2.5]), W = (x: number, y: number, z: number): V3 => [q.at[0] + (x * cy - y * sy) * k, q.at[1] + (x * sy + y * cy) * k, q.at[2] + z * k], up = ph !== null ? 6 * Math.max(0, -Math.sin(ph)) : q.legs === 2 && e < 0 ? 4 : 0, an = W(run - 1, e * 4.6, 1.6 + up);
    b.loft(`${id}leg${e}`, jet, along([{ p: hip, x: 1.7 * k, y: 1.7 * k }, { p: add(lerp3(hip, an, 0.5), mul(fw0, -1.5 * k)), x: 1.1 * k, y: 1.1 * k }, { p: an, x: 1 * k, y: 1 * k }], fw0, 5), {}); b.tri(`${id}web${e}`, jet, an, W(run + 7.5, e * 4.6 - 3.6, 0.7 + up * 0.6), W(run + 7.5, e * 4.6 + 3.6, 0.7 + up * 0.6), -0.45, jet);
  }
  return at3(hd, hf, 11 * k);
}
/** A great wing: `el` how high its arm is lifted, `sw` how far it is drawn back (0 thrown wide, 60 half open). A space of its own: x forward, y out to `e`, z up. */
export function wing(b: Solid7, name: string, white: number, under: number, T: (p: V3) => V3, e: number, el: number, sw: number): void {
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

