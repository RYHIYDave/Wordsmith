// WHAT THE THREE NEW QUEENS ARE BUILT WITH (over heroes6/queen_solid.ts): hands of real fingers, blades, a skull's teeth. Shapes only: each queen brings her own measures and colours.
import { Clay, add, at3, clamp, cross, curve, dot, even, len, lerp3, mixn, mul, norm, read, sub, turn } from './queen_solid';
import type { Stamp, V3 } from './queen_solid';

/** Two bones of these lengths from `a` toward `b`, bent toward `pole`: where the joint is, and where it really ends. */
export function reach(a: V3, b: V3, la: number, lb: number, pole: V3): { mid: V3; end: V3 } {
  const d0 = sub(b, a), l = Math.min(la + lb - 0.05, Math.max(Math.abs(la - lb) + 0.05, len(d0))), d = norm(d0), k = (la * la - lb * lb + l * l) / (2 * l), h = Math.sqrt(Math.max(0, la * la - k * k));
  const p = norm(sub(pole, mul(d, dot(pole, d))), norm(cross(d, [0.3, 0.2, 0.9])));
  return { mid: at3(a, d, k, p, h), end: at3(a, d, l) };
}
/** Three ways square to each other: the first as told, the second as near `ref` as it can be. */
export function frame(z0: V3, ref: V3): { z: V3; x: V3; y: V3 } {
  const z = norm(z0), x = norm(sub(ref, mul(z, dot(ref, z))), norm(cross(z, [0.31, 0.9, 0.2])));
  return { z, x, y: cross(z, x) };
}
export interface HandLook { skin: number; nail?: number; /** Its length from the wrist to the middle finger's tip. */ long: number; /** Half as broad as its palm is. */ wide: number }
/** What a finger, a palm and a thumb do to the light on them, so that each is seen apart from the next even where it is one dot thick: fingers by turns (tags 1 to 4), palm 5, thumb 6. */
export const fingers = (tag: number): number => (tag === 2 || tag === 4 ? -2 : tag === 5 ? -1 : 0);
/**
 * AN OPEN HAND: from the wrist along `way`, its back toward `back`. `curl`: how far each finger bends (0 straight to 1 a claw), first finger to last; `fan`: how far they spread (degrees);
 * `thumb`: how far out it stands. `side`: 1 for her left hand, -1 for the right (where the thumb is).
 */
export function openHand(c: Clay, name: string, look: HandLook, wrist: V3, way: V3, back: V3, o: { curl: readonly number[]; fan?: number; thumb?: number; side: 1 | -1 }): void {
  const { z, x, y } = frame(way, back), L = look.long, W = look.wide, palm = L * 0.42, s = o.side;
  // (across: from the little finger to the first; the thumb's side)
  const a = mul(y, s), P = (f: number, u: number, k: number): V3 => at3(wrist, z, f, a, u, x, k);
  c.skin(name, look.skin, [[0, 0.5, 0.6], [0.35, 0.92, 0.72], [0.8, 1.04, 0.66], [1, 0.96, 0.52]].map(([t, w, d]) => Array.from({ length: 8 }, (_, j) => { const g = (j / 8) * Math.PI * 2, q = Math.pow(Math.abs(Math.cos(g)) ** 2.6 + Math.abs(Math.sin(g)) ** 2.6, -1 / 2.6); return P(t * palm, Math.cos(g) * q * w * W, Math.sin(g) * q * d * W * 0.62); })), { closed: true, tag: 5 });
  const lens = [0.54, 0.62, 0.56, 0.44], fan = o.fan ?? 14;
  for (let i = 0; i < 4; i++) {
    const u = (0.76 - i * 0.5) * W, ang = ((0.5 - i / 3) * fan * Math.PI) / 180 * 1.6, l = lens[i] * L, k = o.curl[i] ?? o.curl[o.curl.length - 1], d = norm(add(mul(z, Math.cos(ang)), mul(a, Math.sin(ang)))), b1 = k * 0.62, b2 = k * 1.5, b3 = k * 2.1;
    const bend = (g: number): V3 => norm(add(mul(d, Math.cos(g)), mul(x, -Math.sin(g))));
    const p0 = P(palm * 0.96, u, 0.08 * W), p1 = add(p0, mul(bend(b1), l * 0.44)), p2 = add(p1, mul(bend(b2), l * 0.32)), p3 = add(p2, mul(bend(b3), l * 0.3));
    c.tube(`${name}f${i}`, look.skin, [p0, p1, p2, p3], [0.3 * W, 0.27 * W, 0.24 * W, 0.12 * W], { n: 6, steps: 9, ref: x, tag: i + 1 });
    if (look.nail !== undefined) c.tube(`${name}n${i}`, look.nail, [lerp3(p2, p3, 0.45), add(p3, mul(bend(b3 + 0.12), l * 0.24))], [0.22 * W, 0.05], { n: 5, steps: 3, ref: x });
  }
  const t = o.thumb ?? 0.7, tw = norm(add(mul(z, 1 - 0.45 * t), add(mul(a, 0.95 * t), mul(x, -0.35)))), q0 = P(palm * 0.2, 0.8 * W, -0.1 * W), q1 = add(q0, mul(tw, L * 0.22)), q2 = add(q1, mul(norm(add(tw, mul(z, 0.5))), L * 0.2));
  c.tube(`${name}t`, look.skin, [q0, q1, q2], [0.36 * W, 0.3 * W, 0.13 * W], { n: 6, steps: 7, ref: x, tag: 6 });
}
/** A FIST ROUND A SHAFT: `at` a point of the shaft, `along` its way (toward the thumb's end of the fist), `back` where the back of the hand looks, `from` the wrist. */
export function fist(c: Clay, name: string, look: HandLook, at: V3, along: V3, back: V3, wrist: V3, r: number, o: { side?: 1 | -1 } = {}): void {
  const { z, x, y } = frame(along, back), W = look.wide, s = o.side ?? 1, big = r + 0.42 * W;
  // (the back of the hand: beside the shaft, from the wrist to the knuckles)
  const pc = at3(at, x, r + 0.42 * W);
  c.skin(name, look.skin, [[-1.35, 0.7], [-0.95, 1], [0, 1.08], [0.9, 1], [1.35, 0.66]].map(([t, k]) => Array.from({ length: 8 }, (_, j) => { const g = (j / 8) * Math.PI * 2; return at3(pc, z, t * W, x, Math.cos(g) * 0.5 * W * k, y, Math.sin(g) * 1.0 * W * k); })), { closed: true, tag: 5 });
  c.tube(name, look.skin, [wrist, lerp3(wrist, pc, 0.55), pc], [0.6 * W, 0.68 * W, 0.8 * W], { n: 8, steps: 6, ref: x, tag: 5 });
  // (four fingers, each a ring round the shaft, from the knuckles over the front to the palm)
  for (let i = 0; i < 4; i++) {
    const h = (1.05 - i * 0.7) * W, pts: V3[] = [];
    for (let k = 0; k <= 7; k++) { const g = (-0.2 + (k / 7) * 1.42) * Math.PI * s; pts.push(at3(at, z, h - k * 0.03, x, Math.cos(g) * big, y, Math.sin(g) * big)); }
    c.tube(`${name}f${i}`, look.skin, pts, [0.38 * W, 0.37 * W, 0.34 * W, 0.24 * W], { n: 6, steps: 9, ref: z, tag: i + 1 });
  }
  // (the thumb, across the front of the first finger)
  const g0 = -0.35 * Math.PI * s, T = (g: number, h: number, k: number): V3 => at3(at, z, h * W, x, Math.cos(g) * big * k, y, Math.sin(g) * big * k);
  c.tube(`${name}t`, look.skin, [T(g0, 1.2, 1.05), T(g0 - 0.35 * Math.PI * s, 1.5, 1.18), T(g0 - 0.72 * Math.PI * s, 1.3, 1.16)], [0.4 * W, 0.36 * W, 0.2 * W], { n: 6, steps: 7, ref: z, tag: 6 });
}
/**
 * A CRESCENT OF STEEL OR BONE in one plane (`n` square to it): its middle line `arc`, half as broad as `w` says along it. `inner` is where its edge is: to that side it is ground thin; the back is
 * thick (`thick`). Told as: tag 1 the back, 2 the flat, 3 the ground edge, 4 the last sharp line.
 */
export function crescent(c: Clay, name: string, m: number, arc: readonly V3[], w: readonly number[], n: V3, inner: V3, o: { thick: number; steps?: number; edge?: number } ): void {
  const S = o.steps ?? 34, q = even(arc, S), rows: { p: V3; a: V3; w: number; k: number }[] = q.map((p, i) => {
    const t = norm(sub(q[Math.min(S, i + 1)], q[Math.max(0, i - 1)])); let a = norm(cross(n, t));
    if (dot(a, sub(inner, p)) < 0) a = mul(a, -1);
    return { p, a, w: read(w, i / S), k: i / S };
  });
  const ed = o.edge ?? 0.3, cut = [[-1, 0.55], [-0.72, 1], [ed, 0.62], [0.86, 0.16], [1, 0]] as const;
  for (const side of [1, -1]) for (let b = 0; b < cut.length - 1; b++) {
    const [u0, h0] = cut[b], [u1, h1] = cut[b + 1], line = (u: number, h: number): V3[] => rows.map((r) => at3(r.p, r.a, u * r.w, n, side * h * o.thick * clamp(r.w / 3, 0.12, 1)));
    c.folds(name, m, side > 0 ? [line(u0, h0), line(u1, h1)] : [line(u1, h1), line(u0, h0)], { steps: S, tag: b + 1 });
  }
  // (its back, closed)
  const back = (s: number): V3[] => rows.map((r) => at3(r.p, r.a, -r.w, n, s * 0.55 * o.thick * clamp(r.w / 3, 0.12, 1)));
  c.folds(name, m, [back(-1), back(1)], { steps: S, tag: 1 });
}
/**
 * REAL FISTS, dot by dot: four fingers closed round a shaft, the thumb over it, the back of the hand toward the wrist. `up`: a shaft that stands, the arm from the picture's right; `slant`: one that
 * leans to the right, `slope`: one that leans farther; `flat`: one that lies, the fingers over it; `lying`: one that falls to the picture's right, the arm along it. Letters: w a b c, light to dark; the letter that lies on the shaft's middle: `at`.
 */
const FISTS = {
  up: { at: [2, 4], rows: [
    '..www...',
    'wwwwwab.',
    'cbbwwaab',
    'wwwwwaab',
    'cbbwwaab',
    'wwwwwaab',
    'cbbwwab.',
    '.wwwwab.',
    '..bbb...'] },
  slant: { at: [4, 5], rows: [
    '...www...',
    '..wwwwww.',
    '.wcwwwwwa',
    'wwwccwwwa',
    'wcwwwwwaa',
    'wwccwwwab',
    'cwwwwwaab',
    'wccwwwab.',
    '.wwbwabb.',
    '..bbbb...'] },
  slope: { at: [4, 4], rows: [
    '....wwww..',
    '..wwcwwww.',
    '.wcwwcwwwa',
    'wwwcwcwwwa',
    'wcwcwwwwaa',
    'wwcwwwwaab',
    '.wcwwwaab.',
    '..wwaabb..',
    '...bbb....'] },
  flat: { at: [4, 3], rows: [
    '..wwwwa..',
    '.wwwwwwab',
    'wwwwwwwab',
    'wcwcwcwab',
    'wbwbwbwb.',
    '.b.b.b...'] },
  // (the back of the hand above, the four fingers over the shaft, parted by three short strokes across it)
  lying: { at: [4, 4], rows: [
    '...wwww...',
    '.wwwwwwww.',
    'wwwwwwwwwa',
    'wwwcwwcwwa',
    'wwcawcawca',
    '.wcwacwaca',
    '..bawbabb.',
    '....bbb...'] },
} as const;
/** A fist of these laid on `on` in the colours of `ink` (w, a, b, c); turned over about an upright line if the arm comes from the picture's left. */
export function gripOf(on: V3, kind: keyof typeof FISTS, ink: Readonly<Record<string, string>>, o: { over?: boolean; dx?: number; dy?: number; /** whose hand it is (`Clay.kin`) */ kin?: string } = {}): Stamp {
  const f = FISTS[kind], wide = f.rows[0].length, rows = o.over ? f.rows.map((r) => [...r].reverse().join('')) : [...f.rows];
  return { on, x: (o.over ? wide - 1 - f.at[0] : f.at[0]) - (o.dx ?? 0), y: f.at[1] - (o.dy ?? 0), rows, ink, kin: o.kin };
}
/** HER OWN COLD LIGHT: out of the floor before her and to the picture's right, so that it finds the sides the light from above leaves dark. */
export const coldLight = (k = 1, tall = 96): { cold: { from: V3; k: number; tall: number } } => ({ cold: { from: norm([0.5, 0.58, -0.64]), k, tall } });
/** THE COLOURS OF THE LIGHT A BLADE LEAVES, the friend's: thin end to the blade; and how it is laid on the streaks of `sweepOf`. */
export const SWEEP_TONES = ['#1d6d8a', '#3cbcd2', '#a4eef0', '#f6ffff'] as const;
export const sweepTone = (u: number, tag: number): number => (u < 0.1 ? 3 : tag === 2 ? (u < 0.5 ? 2 : u < 0.8 ? 1 : 0) : u < 0.26 ? 2 : u < 0.62 ? 1 : 0);
/**
 * THE WAY A BLADE HAS COME: the sheet it swept itself, whole and bright at the blade, torn into long points behind. `blade` its middle line, turned back about `o` (square to `n`) by `deg`; `teeth`:
 * which part of the blade each point comes off, from where to where, how far back it reaches (1: all of `deg`), and where in that part its end lies.
 */
export function sweepOf(c: Clay, m: number, blade: readonly V3[], o: V3, n: V3, deg: number, away: number, teeth: readonly (readonly [number, number, number, number])[]): void {
  const B = even(blade, 24), R = 18, at = (p: V3, a: number): V3 => add(add(o, turn(sub(p, o), n, a)), mul(n, away)), on = (u: number): V3 => { const x = clamp(u) * 24, i = Math.min(23, Math.floor(x)); return lerp3(B[i], B[i + 1], x - i); };
  teeth.forEach(([u0, u1, far, end], i) => {
    const a: V3[] = [], b: V3[] = [], mid: V3[] = [], tip = mixn(u0, u1, end);
    for (let k = 0; k <= R; k++) { const t = k / R, d = deg * far * t, w = Math.pow(t, 2.3); a.push(at(on(mixn(u0, tip, w)), d)); b.push(at(on(mixn(u1, tip, w)), d)); mid.push(at(on(mixn(mixn(u0, u1, 0.66), tip, w)), d)); }
    c.folds(`sweep${i}`, m, [a, mid], { steps: R, tag: 1 });
    c.folds(`sweep${i}b`, m, [mid, b], { steps: R, tag: 2 });
  });
}
export { add, at3, clamp, cross, curve, dot, even, len, lerp3, mixn, mul, norm, read, sub };
