// THE THREE SCYTHES THE NEW NECROMANCER FINDS (art/necro_new_b.ts paints her; her own first blade is there). The haft, where her hands are on it and how long it reaches are the same for all
// four, so every list of hers serves them all; what differs is what stands on its head, and what haft and iron are coloured with.
// EACH IS KNOWN BY THE SHAPE OF ITS BLADE ALONE, also small and grey:
//   her own     broad at the root and falling in one long curve to its point
//   field       long, narrow, all but straight, three chips out of its edge: a farmer's, worn; iron on pale ash wood; nothing on it glows
//   bone        a half moon: one great rib of the dragon, broadest in its middle, its point coming back under itself; its knuckle stands out behind the haft
//   grave       a beak: out, a hard corner, straight down; behind the haft a second short hook, back and a little up; round the neck a strip of grave cloth, its two ends hanging
// What glows is her cold fire along the edge, cyan, as on her own.
import { along } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { ramp7 } from './anew_solid';
import { BONE, CYAN, D, STEEL, WOOD, at3, clamp, mixn } from './necro_new_kit';
import { RIM } from './necro_new_wheel';
import type { BoneAt } from './necro_new_wheel';
import { add, cross, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type Arm = '' | 'field' | 'bone' | 'grave';
export const ARMS: readonly Arm[] = ['field', 'bone', 'grave'];
/** Worn iron, a little brown; dark iron; ash wood; black wood; linen that has lain in the ground. */
export const IRON = ramp7('#14121f', '#2b2834', '#4b4650', '#746e74', '#a39c98', '#d2ccc0', '#f6f2e6');
export const DARK_IRON = ramp7('#06050d', '#110f1e', '#1f1d31', '#353349', '#55546c', '#9092a8', '#dfe4ee');
export const ASH = ramp7('#1c1420', '#3a2a34', '#66504c', '#96785e', '#c2a67c', '#e6d0a2', '#fff4d6');
export const BLACK_WOOD = ramp7('#07050e', '#120d1a', '#221a2a', '#372c3c', '#544758', '#85788a', '#c4b8c4');
export const LINEN = ramp7('#1d1a30', '#3c3850', '#676174', '#96909a', '#c2bcba', '#e4dfd4', '#fbf8ee');

/** What haft and iron are made of: her own's, or one found; tone for tone the same light on them. */
export const haftOf = (a: Arm): typeof WOOD => (a === 'field' ? ASH : a === 'grave' ? BLACK_WOOD : WOOD);
export const ironOf = (a: Arm): typeof STEEL => (a === 'field' ? IRON : a === 'grave' ? DARK_IRON : STEEL);

type P2 = readonly [number, number];
/** A smooth line through its points; `hard`: straight from one to the next. */
const line = (ps: readonly P2[], hard = false) => (k: number): P2 => {
  const n = ps.length - 1, i = Math.min(n - 1, Math.floor(clamp(k) * n)), t = clamp(k) * n - i, a = ps[Math.max(0, i - 1)], b = ps[i], c = ps[i + 1], d = ps[Math.min(n, i + 2)];
  if (hard) return [mixn(b[0], c[0], t), mixn(b[1], c[1], t)];
  const f = (q: 0 | 1): number => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
  return [f(0), f(1)];
};
/** A blade in its own plane, from the haft's head: along it away from the haft, up along the haft. `at`: the places it is laid out at. */
interface Blade { back: (k: number) => P2; edge: (k: number) => P2; at: readonly number[]; thick: number }
const even = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i / n);
const MOON = { c: [19, -6] as P2, r: 26, from: 169, over: 210, wide: 16.5 };
const moonAt = (k: number, inn: number): P2 => { const a = (MOON.from - k * MOON.over) * D, r = MOON.r - inn; return [MOON.c[0] + Math.cos(a) * r, MOON.c[1] + Math.sin(a) * r]; };
const CHIPS: readonly (readonly [number, number, number])[] = [[0.26, 0.045, 0.6], [0.5, 0.032, 0.42], [0.71, 0.05, 0.72]];
const FIELD_BACK = line([[-3.8, 2.4], [10, 5.2], [24, 6.2], [38, 5.2], [52, 1.8], [65, -5.4]]), FIELD_EDGE = line([[-2.4, -6.6], [10.4, -4.0], [24.4, -2.8], [37.8, -3.6], [51, -5.4], [65, -5.8]]);
const chip = (k: number): number => { let d = 0; for (const [c, w, deep] of CHIPS) d = Math.max(d, deep * (1 - Math.abs(k - c) / w)); return Math.max(0, d); };
export const BLADES: Record<Exclude<Arm, ''>, Blade> = {
  field: {
    back: FIELD_BACK, thick: 0.9,
    edge: (k) => { const a = FIELD_EDGE(k), b = FIELD_BACK(k), d = chip(k); return [mixn(a[0], b[0], d), mixn(a[1], b[1], d)]; },
    at: [...even(10), ...CHIPS.flatMap(([c, w]) => [c - w, c - w * 0.25, c, c + w])].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 0.004),
  },
  bone: { back: (k) => moonAt(k, 0), edge: (k) => moonAt(k, MOON.wide * Math.sin(Math.PI * (0.17 + 0.83 * k)) ** 0.85), at: even(18), thick: 1.7 },
  grave: {
    back: line([[-4.4, 1.6], [13, 8.2], [30, 11.6], [41.5, 4.2], [44.6, -10], [41, -26]], true), edge: line([[-2.6, -8.4], [11, -4.6], [23, -1.8], [30, -5.6], [35.4, -14], [41, -26.3]], true), at: even(15), thick: 1.2,
  },
};
/** HOW FAR DOWN ITS HAFT THE HEAD OF ONE SITS (dots) WHERE ITS BLADE POINTS AT WHO LOOKS. Foreshortened so, what stands up on the haft's head stands before her skull: a bone blade between bone horns
 * is a tusk, a hook a third horn. So much lower they hang under her horns, as her own does; half as much where it points past him to his left, for her skull is close behind it there too. From
 * everywhere else, and in every blow, they are where they are. */
const LOWERED: Partial<Record<Arm, number>> = { bone: 10.5, grave: 9.5 };
export const lowered = (arm: Arm, u: V3, b: V3, eye: V3): number => {
  const e = norm([eye[0], eye[1], 0]), w = norm([b[0], b[1], 0]), s = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const to = e[0] * w[0] + e[1] * w[1], past = e[1] * w[0] - e[0] * w[1];
  return (LOWERED[arm] ?? 0) * Math.max(s((to - 0.74) / 0.2), past > 0 ? 0.6 * s((to - 0.4) / 0.25) : 0) * s((u[2] - 0.72) / 0.2);
};
/** The places of a blade in space. */
export interface Lines { haft: (k: number) => V3; back: (k: number) => V3; edge: (k: number) => V3; flat: V3; ref: V3; plane: (x: number, z: number) => V3 }

/** What stands on the haft of a scythe found, laid into a solid. `drag`: the way its neck has gone a moment before, for the ends of the cloth. */
export function armIn(b: Solid7, sc: Lines, arm: Exclude<Arm, ''>, drag: V3 = [0, 0, 0]): void {
  const B = BLADES[arm], K = B.at, thick = B.thick, P = (k: number, f: number, y: number): V3 => at3(lerp3(sc.back(k), sc.edge(k), f), sc.flat, y * (1 - k * 0.6));
  const steps = [0, 1, 2, 3, 4, 5, 6], glow = b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.7, paint: (_u, _v, t) => 4 - t });
  if (arm === 'field') {
    const back = b.stuff({ ramp: IRON, gain: 1.45, lift: 0.06, whole: 10, steps: [1, 1, 2, 3, 4, 5, 5] }), broad = b.stuff({ ramp: IRON, gain: 1.3, lift: -0.02, whole: 12, steps: [1, 1, 2, 2, 3, 3, 3] });
    for (const S of [1, -1]) {
      b.loft(`blade${S}`, back, K.map((k) => [P(k, 0, 0), P(k, 0.05, S * thick * 1.7), P(k, 0.36, S * thick * 1.5)]), { open: true, dk: () => 0.1 });
      b.loft(`blade${S}`, broad, K.map((k) => [P(k, 0.36, S * thick * 1.5), P(k, 1, 0)]), { open: true, dk: () => -0.04 });
    }
    // (the peg a mower holds it by, that she has no use for; so high up that from behind it is clear of the snout of her skull, and from the side of her mouth)
    const wood = b.stuff({ ramp: ASH, gain: 1.3, lift: 0.05, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 4 }), up = norm(sub(sc.haft(0.84), sc.haft(0.8)));
    b.loft('peg', wood, along([[0, 1.5], [6.5, 1.5], [7.4, 2.0], [9.4, 1.9]].map(([d, r]) => ({ p: at3(sc.haft(0.8), sc.ref, d, up, d * 0.22), x: r, y: r })), up, 6, 30), { cap: [true, true] });
  } else if (arm === 'bone') {
    const bone = b.stuff({ ramp: BONE, gain: 1.35, lift: 0.08, steps: [1, 2, 3, 4, 4, 5, 5], whole: 9, edge: true }), dark = b.stuff({ ramp: BONE, gain: 1.15, lift: 0.02, least: 2, steps: [2, 2, 2, 3, 3, 4, 4], whole: 9 }), cord = b.stuff({ ramp: DARK_IRON, gain: 1.3, lift: 0.02, steps, whole: 5 });
    for (const S of [1, -1]) {
      b.loft(`rib${S}`, bone, K.map((k) => [P(k, 0, 0), P(k, 0.14, S * thick * 1.5), P(k, 0.54, S * thick * 1.7)]), { open: true, dk: () => 0.05 });
      b.loft(`blade${S}`, dark, K.map((k) => [P(k, 0.54, S * thick * 1.7), P(k, 0.88, S * thick * 0.5)]), { open: true, dk: () => 0 });
      b.loft(`edge${S}`, glow, K.map((k) => [P(k, 0.88, S * thick * 0.45), P(k, 1, 0)]), { open: true });
    }
    // (its knuckle, that sat in the backbone, stands out behind the haft; both are bound to it with cord)
    const Q = sc.plane, e = norm(sub(Q(1, 0), Q(0, 0))), up = norm(sub(Q(0, 1), Q(0, 0)));
    b.ball('knuckle', bone, Q(-8.4, 0.4), mul(e, 3.6), mul(sc.flat, 2.8), mul(up, 3.4), 4, 6);
    b.loft('root', bone, along([{ p: Q(-7, 0.4), x: 2.2, y: 2.0 }, { p: Q(-1, -0.6), x: 3.0, y: 2.6 }, { p: Q(3, -1), x: 3.6, y: 2.4 }], up, 6, 30), {});
    b.loft('cord', cord, along([{ p: sc.haft(0.9), x: 2.7, y: 2.7 }, { p: sc.haft(0.94), x: 3.2, y: 3.2 }, { p: sc.haft(1.0), x: 3.3, y: 3.3 }, { p: Q(0.2, 3.4), x: 2.6, y: 2.6 }], sc.ref, 6, 30), { cap: [true, true] });
    b.glows.push({ a: sc.edge(0.15), b: sc.edge(0.5), r: 9, k: 0.8 }, { a: sc.edge(0.5), b: sc.edge(1), r: 9, k: 0.8 });
  } else {
    const iron = b.stuff({ ramp: DARK_IRON, gain: 1.4, lift: 0.02, whole: 8, steps: [1, 1, 2, 3, 4, 5, 5] }), broad = b.stuff({ ramp: DARK_IRON, gain: 1.35, lift: -0.06, whole: 10, steps: [1, 1, 2, 2, 3, 3, 3] }), cloth = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.14, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 5 });
    for (const S of [1, -1]) {
      b.loft(`blade${S}`, iron, K.map((k) => [P(k, 0, 0), P(k, 0.05, S * thick * 1.6), P(k, 0.3, S * thick * 1.4)]), { open: true, dk: () => 0.16 });
      b.loft(`blade${S}`, broad, K.map((k) => [P(k, 0.3, S * thick * 1.4), P(k, 0.84, S * thick * 0.7)]), { open: true, dk: () => -0.02 });
      b.loft(`edge${S}`, glow, K.map((k) => [P(k, 0.84, S * thick * 0.6), P(k, 1, 0)]), { open: true });
    }
    // (the hook behind: a thorn, back and only a little up: upright it was a third horn on her head)
    const Q = sc.plane, HK: readonly (readonly [number, number, number])[] = [[1, 2.2, 3.8], [-6, 4.0, 3.6], [-11.4, 5.4, 2.6], [-17, 8.6, 0.2]];
    const way = (i: number): V3 => norm(sub(Q(HK[Math.min(3, i + 1)][0], HK[Math.min(3, i + 1)][1]), Q(HK[Math.max(0, i - 1)][0], HK[Math.max(0, i - 1)][1])));
    b.loft('hook', iron, HK.map(([x, z, w], i) => { const c = Q(x, z), t = way(i), n = cross(sc.flat, t); return [at3(c, n, w), at3(c, sc.flat, Math.min(1.5, w)), at3(c, n, -w), at3(c, sc.flat, -Math.min(1.5, w))]; }), { cap: [true, true], dk: () => 0.1 });
    // (the cloth: twice round the neck, a knot, two ends that hang and lag behind)
    const neck = sc.haft(0.84), u = norm(sub(sc.haft(0.88), sc.haft(0.8))), out = norm(sc.ref), side = norm(cross(u, out)), hang = norm(add([0, 0, -1], add(mul(out, 0.42), mul(drag, -0.12)))), pull = norm(add([0, 0, -1], mul(drag, -0.2)));
    b.loft('wrap', cloth, along([{ p: sc.haft(0.8), x: 2.3, y: 2.3 }, { p: sc.haft(0.815), x: 3.0, y: 3.0 }, { p: sc.haft(0.865), x: 3.1, y: 3.1 }, { p: sc.haft(0.88), x: 2.3, y: 2.3 }], sc.ref, 6, 30), { cap: [true, true] });
    const end = (name: string, long: number, w: number, o: number): void => {
      const p0 = at3(neck, out, 2.4, side, o * 1.6), w0 = norm(add(mul(side, 0.85), mul(out, 0.5 * o)));
      const c = (k: number): V3 => add(p0, add(mul(hang, long * k), mul(pull, long * 0.35 * k * k))), r = (k: number, wd: number, skew = 0): V3[] => [at3(c(k), w0, wd, u, skew), at3(c(k), w0, -wd, u, -skew)];
      b.loft(name, cloth, [r(0, w * 0.5), r(0.3, w), r(0.65, w * 1.05), r(1, w * 0.7, 2.2)], { open: true, dk: (i) => [0.06, -0.06, 0.04][i] });
    };
    end('end1', 15, 2.5, 1); end('end2', 10, 2.2, -1);
    b.glows.push({ a: sc.edge(0.1), b: sc.edge(0.55), r: 9, k: 0.8 }, { a: sc.edge(0.6), b: sc.edge(1), r: 9, k: 0.8 });
  }
}
/** THE WHEEL ON A FARMER'S SCYTHE: its blade runs straight out where the others' go round to the first rib: a short bone goes between them, as soon as that rib is on (art/necro_new_wheel.ts). */
export function linkIn(b: Solid7, sc: Lines, arm: Arm, bones: readonly BoneAt[], st: { bone: number }): void {
  const q = arm === 'field' ? bones.find((x) => x.i === 0) : undefined;
  if (!q) return;
  const a = -24 * D, S = q.s ?? 1, head = at3(q.c, q.x, RIM * Math.sin(a) * S, q.y, RIM * (Math.cos(a) - 1) * S), from = sc.plane(45, -1.5), to = lerp3(from, head, 1.06), far = len(sub(head, from));
  if (far > 26) return;
  b.loft('link', st.bone, along([[0, 2.4], [0.14, 3.6], [0.3, 2.4], [0.66, 2.1], [0.86, 3.2], [1, 2.6]].map(([k, r]) => ({ p: lerp3(from, to, k), x: r, y: r })), sc.flat, 6), { cap: [true, true] });
}
