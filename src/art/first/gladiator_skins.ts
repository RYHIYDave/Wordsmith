// THE GLADIATOR'S UNIQUE SWORDS, each a shape of its own in his hand (2 January 2027, the owner: “Remember we want all the unique weapons to have skins in the game so you can see them on your hero”).
// Each has ONE telling thing, large enough for a phone; the rest of it is plain. His fist, his blows and his reach are as they are (gladiator_bones.ts GF_SWORD: 27 from guard to point).
//   OLD FAVOURITE  the crowd throws tridents: an old green bronze trident cut down to a sword: a broad worn blade between two long barbed tines
//   HEAVY HAUL     he drags the net: a black iron blade that ends in a great boat hook, a bunched net with lead weights hanging at its guard
//   TO THE DEATH   the spiked chain ties them together: black iron, its edge dark red, two great iron thorns on its back, an open shackle for a pommel with a chain on it
//   UPROAR         the whole crowd throws spears: a gilt spearhead as long as a sword, the crowd's blue ribbons tied under it
import { at3, mul, norm, cross, ring, sq, tones, clamp } from './gladiator_paint';
import type { Form, Look, Stuff, V3 } from './gladiator_paint';
import type { GfPosed } from './gladiator_bones';
import { GF_SWORD } from './gladiator_bones';

export type GfSkin = 'oldfavourite' | 'heavyhaul' | 'tothedeath' | 'uproar';
export const GF_SKINS: readonly GfSkin[] = ['oldfavourite', 'heavyhaul', 'tothedeath', 'uproar'];
type Sword = GfPosed['swords'][number];
/** What hangs on it: the way it hangs (down, and after the hand), and where it is in its wave (0 to 1). */
export interface Hangs { down: V3; wave: number }

const plane = (lo: number, hi: number) => (d: Look): number => lo + (hi - lo) * d.nl + 0.5 * clamp(d.ny) - (d.sun > 0.4 ? 0 : 0.6) - 0.5 * d.occ;
const stuff = (t: readonly string[], lo: number, hi: number, more: Partial<Stuff> = {}): Stuff => ({ tones: tones(...t), shade: plane(lo, hi), rim: 0.6, under: 0.5, whole: 3, bold: 1.3, ...more });
const WORN = stuff(['#2a2a44', '#5e6a80', '#9cabb0', '#d8dcd0', '#fbf8e6'], 1.5, 4.0);
const GREEN = stuff(['#0e2c38', '#1c5552', '#3a8a70', '#86c692', '#e4f2c0'], 1.1, 4.1);
const IRON = stuff(['#14122e', '#28284c', '#474c70', '#78809c', '#c4cad4'], 0.9, 3.9);
const LEAD = stuff(['#1c1a38', '#3c3e5c', '#686c84', '#a2a6b0', '#e2e2dc'], 0.9, 3.9, { bold: 1 });
const BLACK = stuff(['#0e0b22', '#1d1834', '#332c4a', '#58506c', '#a098ac'], 1.2, 3.9);
const BLOOD = stuff(['#3a0a30', '#6e1030', '#b01c2c', '#e0402e', '#ff9a6a'], 1.5, 3.8);
const GILT = stuff(['#4a2440', '#a0602c', '#e0a42c', '#fcd44a', '#fff6b8'], 1.8, 3.9);
const ROPE = stuff(['#3a2240', '#6c4840', '#a47c50', '#d8b878', '#f8e8b4'], 1.0, 3.8, { bold: 1.5, whole: 2 });
const BLUE = stuff(['#1a1c5c', '#2a44a0', '#3e6cd8', '#76a4f4', '#c8e0ff'], 1.3, 3.9, { bold: 1.1 });
const HIDE = stuff(['#2e2150', '#402848', '#573444', '#84544a', '#b88a62'], 0.6, 2.4, { rim: 0.3, whole: 4, bold: 1 });
const RAG = stuff(['#4a1046', '#74103a', '#bd1a2a', '#f2402c', '#ff8c56'], 1.1, 3.7, { bold: 1 });

/** A flat bar along a line in the blade's plane: [along, across, half its width], `t` half as thick in the middle. */
function bar(f: Form, name: string, s: Stuff, P: (d: number, a: number, b: number) => V3, line: readonly (readonly [number, number, number])[], t: number): void {
  const n = line.length, side = line.map((_, i): readonly [number, number] => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
  for (const sg of [1, -1] as const) for (const fc of [1, -1] as const) {
    f.begin(`${name}${sg > 0 ? 'A' : 'B'}`, s, sg > 0 ? 0.75 : -0.35);
    f.loft(line.map(([d, a, w], i) => [P(d + side[i][0] * w * sg, a + side[i][1] * w * sg, 0), P(d, a, fc * t * Math.min(1, w / 1.5))]), { open: true, hard: true });
  }
}
/** A line that hangs from `p`: its points, `n` of them, `long` in all. */
function hung(p: V3, h: Hangs, out: V3, long: number, n: number, sway: number, phase: number): V3[] {
  const o: V3[] = [p]; let q = p;
  for (let i = 1; i <= n; i++) { const k = i / n, w = Math.sin((h.wave + phase) * Math.PI * 2 - k * 3) * sway * k; q = at3(q, norm([h.down[0] + out[0] * (0.7 - 0.6 * k) + w * 0.5, h.down[1] + out[1] * (0.7 - 0.6 * k) + w, h.down[2]] as V3), long / n); o.push(q[2] < 0.6 ? [q[0], q[1], 0.6] : q); }
  return o;
}

export function skinSword(f: Form, w: Sword, id: GfSkin, h: Hangs = { down: [0, 0, -1], wave: 0 }): void {
  const t = w.way, e = w.hand === 'L' ? mul(w.edge, -1) : w.edge, n = norm(cross(t, e)), g = w.guard, H = w.hand, P = (d: number, a: number, b: number): V3 => at3(g, t, d, e, a, n, b), butt = at3(w.fist, t, -GF_SWORD.grip - 1.8);
  const grip = (s: Stuff = HIDE): void => { f.begin(`grip${H}`, s); f.tube([P(-1.5, 0, 0), at3(w.fist, t, -GF_SWORD.grip)], [1.6, 1.5], e, 8); };
  const guard = (s: Stuff, rows: readonly (readonly [number, number, number])[], sq0 = 2.6): void => { f.begin(`guard${H}`, s, 0.2); f.loft(rows.map(([d, a, b]) => ring(P(d, 0, 0), e, a, n, b, 12, { square: sq0 })), { cap: [true, true] }); };
  const knob = (s: Stuff, k = 1): void => { f.begin(`pommel${H}`, s, 0.3); f.ball(butt, mul(e, 2.9 * k), mul(n, 2.6 * k), mul(t, 2.3 * k), 8, 12); };
  if (id === 'oldfavourite') {
    // (the middle tine, broad as a sword: its edge eaten by a life of blows)
    bar(f, `skblade${H}`, WORN, P, [[1, 0, 3.0], [7, 0, 2.7], [13, 0, 3.0], [19, 0, 3.7], [23.5, 0, 3.1], [29, 0, 0.1]], 1.3);
    // (and the two others: out of the guard, a shoulder, straight on; barbed at the point)
    for (const s of [1, -1]) {
      bar(f, `sktine${s > 0 ? 'u' : 'd'}${H}`, GREEN, P, [[0.4, s * 2.0, 1.7], [1.6, s * 6.2, 1.9], [4.6, s * 8.4, 1.8], [9, s * 8.9, 1.5], [14, s * 8.8, 1.5], [22, s * 8.2, 0.1]], 1.2);
      bar(f, `skbarb${s > 0 ? 'u' : 'd'}${H}`, GREEN, P, [[17.5, s * 8.6, 1.3], [14.4, s * 11.0, 0.9], [12.6, s * 12.2, 0.1]], 0.9);
    }
    guard(GREEN, [[2.4, 3.0, 2.0], [1.0, 3.6, 2.5], [-1.6, 3.2, 2.4], [-2.0, 2.0, 1.7]], 2);
    grip(RAG); knob(GREEN);
  } else if (id === 'heavyhaul') {
    // (one bar, as broad as his hand, bent over at the end to a hook whose point looks back)
    bar(f, `skblade${H}`, IRON, P, [[0.6, 0.8, 3.2], [7, 1.2, 4.0], [14, 1.8, 4.4], [20, 1.6, 4.3], [25.4, -1.6, 3.7], [27, -6.8, 3.0], [24.8, -11.2, 2.0], [19.6, -13.6, 0.1]], 1.7);
    guard(ROPE, [[2.6, 2.6, 2.2], [1.8, 3.9, 3.2], [0.6, 4.2, 3.5], [-1.4, 3.9, 3.2], [-2.2, 2.4, 2.0]], 2);
    // (the net: bunched under the guard, its cords seen, three weights on its hem)
    const top = P(-0.2, 0, 0), a = sq(e, h.down, [1, 0, 0]), b = norm(cross(h.down, a)), L = 17, W = 7.6, rows = 4, cols = 6;
    const at = (i: number, j: number): V3 => { const k = i / rows, g0 = (j / cols) * Math.PI * 2, r = 1.4 + W * Math.sin(Math.PI * Math.min(0.62, 0.16 + k * 0.5)) * (k < 0.05 ? 0.3 : 1) * (1 - 0.16 * k), lag = h.down, sway = Math.sin(h.wave * Math.PI * 2 - k * 2) * 0.6 * k, q = at3(at3(top, lag, 1 + L * k), a, Math.cos(g0) * r + sway, b, Math.sin(g0) * r * 0.72); return q[2] < 0.8 ? [q[0], q[1], 0.8] : q; };
    f.begin(`sknet${H}`, ROPE);
    for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) for (const s of [1, -1]) f.tube([at(i, (j + (i % 2) * 0.5) % cols), at(i + 1, j + (i % 2) * 0.5 + s * 0.5)], [0.62, 0.62], e, 4);
    f.begin(`sklead${H}`, LEAD);
    for (let j = 0; j < cols; j++) { const q = at3(at(rows, j + 0.5), h.down, 1.3); f.ball(q[2] < 1.6 ? [q[0], q[1], 1.6] : q, mul(a, 1.35), mul(b, 1.35), mul(h.down, 1.9), 5, 8); }
    grip(ROPE); knob(IRON);
  } else if (id === 'tothedeath') {
    bar(f, `skblade${H}`, BLACK, P, [[0.6, -0.2, 3.5], [10, -0.2, 3.3], [20, 0.1, 2.9], [25, 0.8, 1.8], [28.8, 1.9, 0.1]], 1.5);
    // (its ground edge: dark red from the guard to the point)
    f.begin(`skred${H}`, BLOOD, 0.3);
    for (const fc of [1, -1]) f.loft(([[1.4, 3.2, 4.9], [10, 3.1, 4.7], [19, 2.9, 4.5], [24.6, 2.3, 3.5], [28.8, 1.9, 2.0]] as const).map(([d, a0, a1]) => [P(d, a1, 0), P(d, a0, fc * 1.0)]), { open: true, hard: true });
    // (iron thorns down its back, each looking back at him)
    for (const [i, d] of [6.6, 17.0].entries()) bar(f, `skthorn${i}${H}`, LEAD, P, [[d + 2.4, -1.8, 3.0], [d + 1.2, -6.4 + i * 0.9, 2.2], [d - 1.8, -9.8 + i * 1.4, 1.4], [d - 5.6, -11.2 + i * 1.8, 0.1]], 1.7);
    guard(LEAD, [[1.0, 4.8, 1.7], [0.2, 5.2, 2.1], [-1.4, 4.9, 2.0], [-1.9, 3.0, 1.6]]);
    grip(HIDE);
    // (the shackle: an open ring of iron at the pommel; five links of chain, a spiked ball at the end)
    const c = at3(butt, t, -1.4), R = 3.5; f.begin(`pommel${H}`, LEAD, 0.3);
    f.tube(Array.from({ length: 11 }, (_, i) => { const u = (-150 + 30 * i) * (Math.PI / 180); return at3(c, t, Math.cos(u) * R, e, Math.sin(u) * R); }), Array.from({ length: 11 }, () => 1.15), n, 6);
    const line = hung(at3(c, t, -R), h, mul(t, -1), 20, 6, 0.25, 0);
    for (let i = 0; i < 5; i++) { const a = line[i], b = line[i + 1], way = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V3), x = sq(i % 2 ? e : n, way, [1, 0, 0]), m = at3(a, way, 1.7); f.begin(`skchain${i % 2}${H}`, LEAD); f.tube(Array.from({ length: 9 }, (_, k) => { const u = (k / 8) * Math.PI * 2; return at3(m, way, Math.cos(u) * 2.7, x, Math.sin(u) * 1.7); }), Array.from({ length: 9 }, () => 0.8), norm(cross(way, x)), 5); }
    const ball = line[6]; f.begin(`skball${H}`, LEAD); f.ball(ball, [2.7, 0, 0], [0, 2.7, 0], [0, 0, 2.7], 6, 10);
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1], [0.6, 0.6, 0.6], [-0.6, 0.6, 0.6], [0.6, -0.6, 0.6], [-0.6, -0.6, 0.6]] as V3[]) { const u = norm(d), x = sq([0, 0, 1], u, [1, 0, 0]); f.loft([ring(at3(ball, u, 2.0), x, 1.1, norm(cross(u, x)), 1.1, 5), ring(at3(ball, u, 5.4), x, 0.08, norm(cross(u, x)), 0.08, 5)]); }
  } else {
    // (a spear's head: a neck, a broad belly low down, a long run to the point; a tall ridge, so that one cheek burns and one is dark)
    bar(f, `skblade${H}`, GILT, P, [[0.4, 0, 1.8], [9.0, 0, 1.7], [10.6, 0, 4.2], [12.4, 0, 7.0], [16, 0, 5.8], [22, 0, 4.0], [28, 0, 2.1], [34, 0, 0.1]], 1.6);
    // (two lugs under it, as a boar spear has)
    for (const s of [1, -1]) bar(f, `sklug${s > 0 ? 'u' : 'd'}${H}`, GILT, P, [[5.0, s * 1.2, 1.5], [5.2, s * 5.0, 1.4], [8.4, s * 9.0, 0.1]], 1.2);
    guard(GILT, [[1.2, 3.0, 2.3], [0.4, 3.4, 2.7], [-1.4, 3.2, 2.5], [-2.0, 2.0, 1.8]], 2);
    // (three ribbons out of the knot under the head)
    for (const [i, [long, s, ph]] of ([[23, 1, 0], [18, -1, 0.3], [21, 0.2, 0.62]] as const).entries()) {
      const p = P(0.6, s * 2.6, i === 2 ? 1.6 : 0), L = hung(p, h, at3([0, 0, 0], e, s * 1.1, n, i === 2 ? 0.9 : 0.2), long, 7, 0.5, ph);
      f.begin(`skribbon${i}${H}`, BLUE, i === 1 ? -0.4 : 0.2);
      f.loft(L.map((q, k) => { const way = norm([L[Math.min(7, k + 1)][0] - L[Math.max(0, k - 1)][0], L[Math.min(7, k + 1)][1] - L[Math.max(0, k - 1)][1], L[Math.min(7, k + 1)][2] - L[Math.max(0, k - 1)][2]] as V3), x = sq(e, way, n), y = norm(cross(way, x)), tw = Math.sin(k * 1.1 + i * 2 + h.wave * Math.PI * 2) * 0.9, a = at3([0, 0, 0], x, Math.cos(tw), y, Math.sin(tw)), wd = k === 0 ? 1.0 : 2.6; return [at3(q, a, wd, way, k === 7 ? 1.6 : 0), at3(q, a, -wd, way, k === 7 ? -1.4 : 0)]; }), { open: true });
    }
    f.begin(`skknot${H}`, BLUE, 0.4); f.ball(P(0.2, 0, 0), mul(e, 3.6), mul(n, 3.1), mul(t, 1.6), 6, 10);
    grip(HIDE); knob(GILT);
  }
}
