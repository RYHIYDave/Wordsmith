// THE RAVEN QUEEN'S ARMS AND HANDS (1 January 2027; the figure: art/heroes6/queen_raven.ts). Her older ones were laid by hand for each side, a white ball at the end of a strong arm with the shaft
// coming out of it. These are bones in space: a slim arm, a bracer, a real hand, seen from wherever one looks.
//   THE FIST: the shaft lies across the palm at the root of the fingers; the back of the hand beside it, four fingers round its front, each a tube of its own with its own shade on the side of the next, the
//   thumb over the first two from the other side. The wrist bends to the forearm as far as a wrist goes: the shaft lies aslant in the palm, as one holds a thing that points away from one.
//   THE OPEN HAND: palm, four fingers of three bones, a thumb; `bend` says how far each finger is bent (0 straight, 1 closed): never a flat one.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up; one up is one dot.
import { Clay, ramp, add, at3, clamp, cross, dot, even, len, lerp3, mixn, mul, norm, sub } from '../heroes6/queen_solid';
import type { Dot, V3 } from '../heroes6/queen_solid';

/** Her arm: upper arm, forearm to the wrist; from the wrist to the middle of a shaft in her fist. */
export const ARM = { upper: 16.5, fore: 15, hand: 5.6, shaft: 1.35 } as const;
const perp = (v: V3, n: V3, or: V3): V3 => norm(sub(v, mul(n, dot(v, n))), or);
/** Two bones from `a` to `b`, the joint toward `pole`. */
export function bent(a: V3, b: V3, la: number, lb: number, pole: V3): V3 {
  const d0 = sub(b, a), l = clamp(len(d0), Math.abs(la - lb) + 0.1, la + lb - 0.02), d = norm(d0), k = (la * la - lb * lb + l * l) / (2 * l), h = Math.sqrt(Math.max(0, la * la - k * k));
  return at3(a, d, k, perp(pole, d, norm(cross(d, [0.3, 0.2, 0.9]))), h);
}
/** A HAND ON A SHAFT. `s` the shaft toward the thumb's side, `f` the way the fingers go over it, `b` the back of the hand, `w` the wrist. */
export interface Grip { at: V3; s: V3; f: V3; b: V3; w: V3 }
/** The hand at `at` on a shaft that runs `s` (toward its thumb), the forearm coming from `from`; `side` 1 her left hand, -1 her right. `lean` bends the hand about the shaft toward that way. */
export function gripOn(at: V3, s0: V3, from: V3, side: 1 | -1, lean: V3 = [1, 0, -0.4]): Grip {
  const s = norm(s0), a = norm(sub(at, from)), k = dot(a, s), f = norm(add(sub(a, mul(s, k)), mul(sub(lean, mul(s, dot(lean, s))), 0.3)), perp([0, 0, -1], s, [1, 0, 0])), b = mul(cross(f, s), -side);
  // (the wrist: behind the shaft, drawn to where the forearm comes from, as far as a wrist bends)
  const w = at3(at, norm(at3(f, s, clamp(k, -0.75, 0.75) * 0.95)), -ARM.hand, b, 1.0);
  return { at, s, f, b, w };
}

/** What a finger does to its own light: its side toward the next one is in shade (`w` round it, 0 toward the thumb); palm and wrist a tone under the fingers. Tags: 1 to 4 fingers, 5 the palm, 6 the thumb. */
export const fingered = (d: Dot): number => (d.tag >= 1 && d.tag <= 4 ? (Math.abs(d.w - 0.5) < 0.21 ? -2 : 0) : d.tag === 5 ? -1 : d.tag === 6 ? (Math.abs(d.w - 0.5) < 0.18 ? -2 : 0) : 0);

/** THE FIST CLOSED ROUND THE SHAFT. `n` its name (`handR`), `m` the skin. */
export function fist(c: Clay, n: string, m: number, g: Grip, k = 1): void {
  const r = ARM.shaft, P = (f: number, b: number, s: number): V3 => at3(g.at, g.f, f * k, g.b, b * k, g.s, s * k);
  // (the heel of the hand and its back, from the wrist to the knuckles, beside the shaft)
  const mid = P(-0.5, r + 1.05, 0.1), kn = P(1.5, r + 0.75, 0.1);
  c.skin(`${n}p`, m, ([[g.w, 1.5, 1.35], [lerp3(g.w, mid, 0.5), 2.5, 1.35], [mid, 3.5, 1.2], [kn, 3.5, 0.95], [P(2.3, r + 0.3, 0.1), 3.1, 0.5]] as const).map(([p, a, b], i, all) => {
    const t = norm(sub(all[Math.min(4, i + 1)][0], all[Math.max(0, i - 1)][0])), y = perp(g.s, t, g.s), x = cross(y, t);
    return Array.from({ length: 10 }, (_, j) => { const q = (j / 10) * Math.PI * 2; return at3(p, y, Math.cos(q) * a * k, x, Math.sin(q) * b * k); });
  }), { closed: true, tag: 5 });
  // (the ball of the thumb on the palm's side)
  c.tube(`${n}p`, m, [lerp3(g.w, P(-2.6, 0, 1), 0.3), P(-2.2, -0.9, 1.6), P(-1.2, -r - 0.9, 2.8)], [1.1 * k, 1.25 * k, 1.0 * k], { n: 8, steps: 5, ref: g.s, tag: 5 });
  // (four fingers: knuckle, round the front, and the ends back on the palm)
  const thick = [0.98, 1.02, 0.98, 0.86], out = [1.5, 1.75, 1.55, 1.1];
  for (let i = 0; i < 4; i++) {
    const s = 3.1 - i * 2.08, o = out[i] - 1.5, a = -0.12 * i;
    c.tube(`${n}f${i}`, m, [P(-0.9, r + 1.45, s), P(1.3, r + 1.55, s), P(r + 1.55 + o, r + 0.35, s + a), P(r + 1.5 + o, -r * 0.55, s + a), P(r * 0.35, -r - 1.0, s + a), P(-r * 0.75, -r - 0.75, s + a)], [thick[i] * 0.75 * k, thick[i] * 1.1 * k, thick[i] * k, thick[i] * 0.95 * k, thick[i] * 0.9 * k, thick[i] * 0.7 * k], { n: 8, steps: 14, ref: g.s, tag: i + 1 });
  }
  // (the thumb, from the heel over the shaft's other side, its end on the first two fingers)
  c.tube(`${n}t`, m, [P(-1.9, -0.9, 3.0), P(-0.4, -r - 1.5, 4.3), P(1.6, -r - 1.9, 3.9), P(3.2, -r - 1.0, 2.9)], [1.15 * k, 1.1 * k, 1.0 * k, 0.72 * k], { n: 8, steps: 9, ref: g.s, tag: 6 });
}

/** AN OPEN HAND at the wrist `w`: `z` toward the fingers, `up` the way the palm looks, `bend` of each finger from the first to the last, `fan` how far they part. */
export function palm(c: Clay, n: string, m: number, w: V3, z0: V3, up0: V3, side: 1 | -1, bend: readonly number[], fan = 9, k = 1, thumb = 0.5): void {
  // (`a`: across, toward the thumb)
  const z = norm(z0), up = perp(up0, z, [0, 0, 1]), a = mul(cross(z, up), side), rim = cross(z, up), P = (f: number, s: number, u: number): V3 => at3(w, z, f * k, a, s * k, up, u * k);
  c.skin(`${n}p`, m, ([[0, 1.5, 1.3, 0], [2.2, 2.4, 1.25, 0.2], [4.6, 3.2, 1.15, 0], [6.3, 3.3, 0.95, -0.1], [7.1, 2.9, 0.5, -0.1]] as const).map(([f, s, h, u]) => Array.from({ length: 10 }, (_, j) => { const q = (j / 10) * Math.PI * 2; return at3(P(f, 0, u), rim, -Math.cos(q) * s * k, up, Math.sin(q) * h * k); })), { closed: true, tag: 5 });
  const long = [6.6, 7.3, 6.8, 5.4], thick = [0.95, 1.0, 0.95, 0.82];
  for (let i = 0; i < 4; i++) {
    const s = 2.5 - i * 1.7, g = ((1.5 - i) * fan * Math.PI) / 180, d = at3([0, 0, 0], z, Math.cos(g), a, Math.sin(g)), q = clamp(bend[i] ?? bend[bend.length - 1]), L = long[i];
    const way = (b: number): V3 => at3([0, 0, 0], d, Math.cos(b), up, Math.sin(b)), p0 = P(6.2, s, 0), p1 = at3(p0, way(q * 1.35), L * 0.42), p2 = at3(p1, way(q * 2.9), L * 0.33), p3 = at3(p2, way(q * 3.9), L * 0.27);
    c.tube(`${n}f${i}`, m, [p0, p1, p2, p3], [thick[i] * k, thick[i] * k, thick[i] * 0.9 * k, thick[i] * 0.6 * k], { n: 8, steps: 10, ref: a, tag: i + 1 });
  }
  c.tube(`${n}t`, m, [P(1.2, 1.3, 0.4), P(3.2, 3.6, 1.1 + thumb), P(5.3, 4.6, 1.8 + 2 * thumb), P(7, 4.5, 2.4 + 2.6 * thumb)], [1.2 * k, 1.1 * k, 0.95 * k, 0.65 * k], { n: 8, steps: 8, ref: up, tag: 6 });
}

/** HER ARM, slim: shoulder, upper arm, elbow, forearm. `skin`, `steel` and `down` are stuffs; the bracer from the wrist to under the elbow, three short feathers at the elbow. */
export function arm(c: Clay, S: 'L' | 'R', m: { skin: number; steel: number; down: number }, sh: V3, el: V3, w: V3, plume: (name: string, root: V3, way: V3, up: V3, long: number, wide: number) => void): void {
  const u = norm(sub(el, sh)), f = norm(sub(w, el)), out = norm(sub(sub(el, lerp3(sh, w, 0.5)), [0, 0, 0]), cross(u, [0, 0, 1])), n = `arm${S}`;
  const ring = (p: V3, z: V3, x0: V3, fr: number, bk: number, sd: number): V3[] => { const x = perp(x0, z, [0, 0, 1]), y = cross(x, z); return Array.from({ length: 12 }, (_, j) => { const q = (j / 12) * Math.PI * 2, co = Math.cos(q); return at3(p, x, co * (co > 0 ? fr : bk), y, Math.sin(q) * sd); }); };
  const at = (k: number): V3 => lerp3(sh, el, k), on = (k: number): V3 => lerp3(el, w, k), mid = norm(add(u, f));
  // (the round of the shoulder, the long muscle before and behind, the elbow's corner, the forearm fullest a hand under it)
  c.skin(n, m.skin, [ring(at(-0.1), u, out, 2.4, 2.6, 2.6), ring(at(0.02), u, out, 3.5, 3.3, 3.4), ring(at(0.16), u, out, 3.7, 3.4, 3.5), ring(at(0.34), u, out, 3.2, 3.2, 3.0), ring(at(0.55), u, out, 3.0, 3.3, 2.9), ring(at(0.8), u, out, 2.6, 2.6, 2.6), ring(el, mid, out, 2.8, 2.2, 2.6), ring(on(0.16), f, out, 2.9, 2.7, 2.8), ring(on(0.36), f, out, 2.7, 2.7, 2.7), ring(on(0.72), f, out, 1.8, 1.8, 1.8), ring(on(1.03), f, out, 1.5, 1.5, 1.6)], { closed: true });
  // (the bracer: grey steel, wider where it opens under the elbow)
  c.skin(`cuff${S}`, m.steel, [ring(on(0.3), f, out, 2.3, 2.3, 2.3), ring(on(0.3), f, out, 3.9, 3.8, 3.8), ring(on(0.44), f, out, 3.5, 3.5, 3.5), ring(on(0.66), f, out, 3.0, 3.0, 3.0), ring(on(0.92), f, out, 2.6, 2.6, 2.6), ring(on(0.92), f, out, 1.5, 1.5, 1.5)], { closed: true });
  const y = mul(norm(cross(f, out)), S === 'L' ? 1 : -1), fan = norm(at3(y, out, 0.75));
  [-1.25, -0.42, 0.34].forEach((k, i) => { plume(`tuft${S}${i}`, at3(on(0.3), fan, 1.9, f, i * 1.5 - 1.4), norm(at3(fan, f, k)), norm(at3(out, y, -0.75)), [8.4, 9.4, 7][i], 1.25); });
}
/** Her skin as a stuff: cold white, violet in the shade. */
export const SKIN = ramp('#2a2048', '#4c4070', '#7d74a4', '#b0aaca', '#d8d4e4', '#f2f0f6', '#ffffff');
export const skinOf = (c: Clay, gleam: V3 = [0, 0, 1]): number => c.stuff({ cold: 0, ramp: SKIN, whole: 4, part: 0, bold: 1.15, paint: (d) => { const g = dot(d.n, gleam); return [(g > 0.34 ? 6 : g > 0 ? 5 : g > -0.3 ? 4 : g > -0.62 ? 3 : 2) - (d.lit < 0.2 && g > 0 ? 1 : 0) - (d.u > 0.27 && d.u < 0.33 && g < 0.25 ? 1 : 0)]; } });
/** Her hands: pale, a fine violet line between one finger and the next, the back of the hand and what is turned from the light a tone down, never dark. */
export const handOf = (c: Clay, gleam: V3 = [0, 0, 1]): number => c.stuff({ cold: 0, ramp: SKIN, whole: 1, part: 0, bold: 1.2, paint: (d) => { const g = dot(d.n, gleam), t = g > 0.1 ? 6 : g > -0.4 ? 5 : 4; return [d.tag >= 1 && d.tag <= 3 && Math.abs(d.w - 0.5) < 0.23 ? 2 : d.tag === 6 && Math.abs(d.w - 0.5) < 0.16 ? 3 : d.tag === 5 ? t - 1 : t]; } });
/** The bracer's grey steel. */
export const cuffOf = (c: Clay): number => c.stuff({ cold: 0, ramp: ramp('#1a2440', '#324462', '#4a6280', '#6c88a4', '#8fabc2', '#cfe2ee'), gain: 0.95, lift: 0.05, whole: 3, least: 2 });
void even; void mixn;
