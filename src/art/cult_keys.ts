// THE KEYBEARERS' IRON (art/cult_anew.ts puts it on them): the great key of a cell, which the Knife carries on a chain, throws and jerks back;
// his blade, a key's bit ground to an edge; the collar of keys on his shoulders; the temple's own key, gold, on the breast of each.
import { TAU, dot3, hash, lerp3 } from './desert_kit';
import type { Fig, Seg } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const across = (d: V3, up: V3 = [0, 0, 1]): V3 => norm(cross(d, Math.abs(dot3(d, up)) > 0.94 ? [0, 1, 0] : up), [0, 1, 0]);
/** A ring of iron: its middle, two ways across it, how wide, how thick. */
function hoop(g: Fig, m: number, piece: string, c: V3, x: V3, y: V3, r: number, t: number, n = 8): void {
  const p = (i: number): V3 => add(c, add(mul(x, Math.cos((i / n) * TAU) * r), mul(y, Math.sin((i / n) * TAU) * r)));
  for (let i = 0; i < n; i++) g.cone(m, piece, p(i), p(i + 1), t, t, 0.3);
}
/** A chain from a to b, sagging. */
export function links(g: Fig, m: number, a: V3, b: V3, n: number, sag = 0): void {
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const p = lerp3(a, b, k);
    g.ellOn(m, 'link' + i, [p[0], p[1], p[2] - sag * 4 * k * (1 - k)], [0.95, 0, 0], [0, 0.95, 0], [0, 0, i % 2 ? 1.2 : 0.7], 0);
  }
}
/** THE GREAT KEY, its bow at `bow`, hanging (or flying) on the way from `hand` to there: as long as his forearm and hand. */
export function greatKey(g: Fig, m: number, hand: V3, bow: V3, chain = true, flat?: V3): void {
  const d = norm(sub(bow, hand), [0, 0, -1]);
  const s = flat ?? across(d, [0.4, -0.9, 0.2]);
  const c = add(bow, mul(d, 3));
  if (chain) links(g, m, hand, bow, 5);
  hoop(g, m, 'bow', c, d, s, 3.5, 1.05);
  const at = (k: number, o = 0): V3 => add(add(c, mul(d, k)), mul(s, o));
  g.cone(m, 'shaft', at(3.4), at(17), 1.25, 1.15, 0.3);
  g.ellOn(m, 'shaft', at(5), mul(d, 0.8), mul(s, 1.9), mul(cross(d, s), 1.9), 0.2);
  // (its bit: two great teeth of unlike length, a notch between)
  const n = cross(d, s);
  g.boxOn(m, 'bit', at(11.2, 3.2), mul(d, 1.4), mul(s, 2.8), mul(n, 0.8), 0.25, 0.2);
  g.boxOn(m, 'bit', at(15.2, 3.8), mul(d, 1.6), mul(s, 3.4), mul(n, 0.8), 0.25, 0.2);
  g.boxOn(m, 'bit', at(13.2, 2), mul(d, 1.4), mul(s, 1.2), mul(n, 0.8), 0.25, 0.2);
}
/** HIS BLADE: a key a yard long, its bow at the pommel, its bit beaten out broad and ground to an edge. */
export function keyBlade(g: Fig, m: { iron: number; bone: number; grip: number }, f: V3, way: V3): void {
  const d = norm(way);
  const s = norm(cross(across(d), d));
  const n = cross(d, s);
  const at = (k: number, o = 0): V3 => add(add(f, mul(d, k)), mul(s, o));
  g.cone(m.grip, 'grip', at(-3.4), at(2.4), 0.95, 0.95, 0);
  hoop(g, m.iron, 'pommel', at(-6), d, s, 2.3, 0.8, 7);
  g.cone(m.iron, 'shank', at(2.4), at(20), 1.25, 0.95, 0.3);
  g.ellOn(m.iron, 'shank', at(3), mul(d, 0.9), mul(s, 2.2), mul(n, 1.4), 0.2);
  // (the bit: three teeth of it, the last the longest; their outer edge ground pale)
  for (const [k, w, o] of [[9.4, 1.5, 3.6], [13.2, 1.5, 4.8], [17.6, 2.2, 6.4]] as const) {
    g.boxOn(m.iron, 'bit', at(k, o / 2), mul(d, w), mul(s, o / 2 + 0.5), mul(n, 0.75), 0.2, 0.1);
    g.boxOn(m.bone, 'edge', at(k + 0.2, o + 0.7), mul(d, w), mul(s, 0.75), mul(n, 0.5), 0.2, 0);
  }
  g.cone(m.bone, 'edge', at(19.6, 4.5), at(22.5, 7.6), 0.8, 0.3, 0.4);
}
/** THE COLLAR OF KEYS: an iron ring round his shoulders, keys of every door hanging from it, swinging after him; among them the temple's. */
export function keyCollar(g: Fig, m: { iron: number; gold: number }, yoke: Seg, W: number, De: number, trail: V3): void {
  const c = (a: number): V3 => yoke.to([Math.cos(a) * 7.4 * De - 0.4, Math.sin(a) * 8.6 * W, 42.4 - 1.6 * Math.max(0, Math.cos(a))]);
  const n = 12;
  for (let i = 0; i < n; i++) g.cone(m.iron, 'collar', c((i / n) * TAU), c(((i + 1) / n) * TAU), 1.05, 1.05, 0.4);
  for (let i = 0; i < 9; i++) {
    const a = ((i + (hash(i, 1, 23) - 0.5) * 0.4) / 9) * TAU;
    const own = i === 0;
    small(g, own ? m.gold : m.iron, 'k' + i, c(a), add([Math.cos(a) * 0.28 + trail[0] * 0.07, Math.sin(a) * 0.28 + trail[1] * 0.07 + (hash(i, 2, 23) - 0.5) * 0.3, -1], [0, 0, 0]), own ? 9.5 : 5.5 + 3 * hash(i, 3, 23), own ? 1.35 : 1, i % 2 ? 1 : -1);
  }
}
function small(g: Fig, m: number, piece: string, p: V3, way: V3, long: number, k: number, side: number): void {
  const d = norm(way);
  const s = mul(across(d, [1, 0.3, 0]), side);
  const at = (q: number, o = 0): V3 => add(add(p, mul(d, q)), mul(s, o));
  hoop(g, m, piece, at(1.7 * k), d, s, 1.35 * k, 0.55 * k, 6);
  g.cone(m, piece, at(3 * k), at(long), 0.6 * k, 0.6 * k, 0.2);
  g.cone(m, piece, at(long - 0.4), at(long - 0.4, 2.1 * k), 0.6 * k, 0.55 * k, 0.1);
  g.cone(m, piece, at(long - 2.3 * k), at(long - 2.3 * k, 1.6 * k), 0.55 * k, 0.5 * k, 0.1);
}
/** The temple's key on the Flame's breast, gold, on a chain round his neck. */
/** AT HIS BELT, off his left hip where one sees them (October's mark): a ring of iron, on it the great gold key and two lesser ones. */
export function beltKeys(g: Fig, gold: number, iron: number, hips: Seg, De: number, trail: V3): void {
  const p = hips.to([7.2 * De, 5.6, 27.4]);
  g.cone(iron, 'beltring', hips.to([5.2 * De, 4.8, 30.4]), p, 0.8, 0.95, 0.2);
  small(g, gold, 'belt0', p, [0.42 + trail[0] * 0.05, 0.3 + trail[1] * 0.05, -1], 12, 1.75, 1);
  small(g, iron, 'belt1', p, [0.2 + trail[0] * 0.06, 0.75 + trail[1] * 0.06, -1], 8.6, 1.3, -1);
  small(g, iron, 'belt2', p, [0.7 + trail[0] * 0.05, -0.15 + trail[1] * 0.05, -1], 7.6, 1.2, 1);
}
export function questKey(g: Fig, gold: number, iron: number, yoke: Seg, De: number, trail: V3): void {
  const p = yoke.to([6.9 * De, 0, 37.4]);
  for (const s of [1, -1]) links(g, iron, yoke.to([4.6 * De, s * 4.4, 43.4]), p, 5);
  small(g, gold, 'temple', p, [0.1 + trail[0] * 0.05, trail[1] * 0.05, -1], 10.5, 1.5, 1);
}
