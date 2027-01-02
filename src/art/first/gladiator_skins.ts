// THE GLADIATOR'S UNIQUE SWORDS, each a shape of its own in his hand (2 January 2027, the owner: “Remember we want all the unique weapons to have skins in the game so you can see them on your hero”).
// Each has ONE telling thing, large enough for a phone; the rest of it is plain. His fist, his blows and his reach are as they are (gladiator_bones.ts GF_SWORD: 27 from guard to point).
// (drawn after the pieces' pictures for the bag: docs/audit/2027-01-02/uniques_built/sheet_gladiator_cannoneer.png on feat/uniques-last-three)
//   OLD FAVOURITE  the crowd throws tridents: a trident of bright steel on a sword's gold hilt, a red cloth at the guard
//   HEAVY HAUL     he drags the net: a plain sword, his whole net with its lead weights hanging from the guard
//   TO THE DEATH   the spiked chain ties them together: a sword with a red fuller, a spiked shackle on a chain at the pommel
//   UPROAR         the whole crowd roars: the blade comes out of a gilt lion's open mouth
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
const LEAD = stuff(['#1c1a38', '#3c3e5c', '#686c84', '#a2a6b0', '#e2e2dc'], 0.9, 3.9, { bold: 1 });
const MANE = stuff(['#3c1c38', '#74402c', '#a8742c', '#d8a03c', '#f8d878'], 1.1, 3.8);
const BLOOD = stuff(['#3a0a30', '#6e1030', '#b01c2c', '#e0402e', '#ff9a6a'], 1.5, 3.8);
const GILT = stuff(['#4a2440', '#a0602c', '#e0a42c', '#fcd44a', '#fff6b8'], 1.8, 3.9);
const ROPE = stuff(['#3a2240', '#6c4840', '#a47c50', '#d8b878', '#f8e8b4'], 1.0, 3.8, { bold: 1.5, whole: 2 });
const STEEL = stuff(['#26244e', '#565a98', '#a2aace', '#e2e6f4', '#ffffff'], 1.3, 4.2);
const DARK = stuff(['#0c0a1c', '#15122a', '#201c38'], 0, 1.4, { bold: 1, whole: 1, rim: 0 });
const LIGHT = { tones: tones('#1fb0c6', '#8af4f4', '#d8fffa'), shade: () => 2, glows: true, bold: 2, whole: 1 } as Stuff;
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
  /** Strips of cloth tied at the guard: [how long, which side, where in the wave]. */
  const strips = (m: Stuff, L0: readonly (readonly [number, number, number])[], d: number): void => { for (const [i, [long, s, ph]] of L0.entries()) { const L = hung(P(d, s * 2.6, 0), h, at3([0, 0, 0], e, s), long, 5, 0.4, ph); f.begin(`skribbon${i}${H}`, m, i ? -0.3 : 0.3); f.loft(L.map((q, k) => { const way = norm([L[Math.min(5, k + 1)][0] - L[Math.max(0, k - 1)][0], L[Math.min(5, k + 1)][1] - L[Math.max(0, k - 1)][1], L[Math.min(5, k + 1)][2] - L[Math.max(0, k - 1)][2]] as V3), x = sq(e, way, n), wd = k ? 2.0 : 1; return [at3(q, x, wd, way, k === 5 ? 1.5 : 0), at3(q, x, -wd, way, k === 5 ? -1.2 : 0)]; }), { open: true }); } };
  if (id === 'oldfavourite') {
    // (the middle tine, broad as a sword: its edge eaten by a life of blows)
    bar(f, `skblade${H}`, STEEL, P, [[1, 0, 3.0], [7, 0, 2.7], [13, 0, 3.0], [19, 0, 3.7], [23.5, 0, 3.1], [29, 0, 0.1]], 1.3);
    // (and the two others: out of the guard, a shoulder, straight on; barbed at the point)
    for (const s of [1, -1]) {
      bar(f, `sktine${s > 0 ? 'u' : 'd'}${H}`, STEEL, P, [[0.4, s * 2.0, 1.7], [1.6, s * 6.2, 1.9], [4.6, s * 8.4, 1.8], [9, s * 8.9, 1.5], [14, s * 8.8, 1.5], [22, s * 8.2, 0.1]], 1.2);
      bar(f, `skbarb${s > 0 ? 'u' : 'd'}${H}`, STEEL, P, [[17.5, s * 8.6, 1.3], [14.4, s * 11.0, 0.9], [12.6, s * 12.2, 0.1]], 0.9);
    }
    guard(GILT, [[2.0, 4.4, 2.0], [1.0, 5.4, 2.5], [-1.0, 5.0, 2.4], [-1.8, 2.6, 1.7]]);
    strips(RAG, [[11, 1, 0], [8, -1, 0.4]], 0);
    grip(HIDE); knob(GILT);
  } else if (id === 'heavyhaul') {
    bar(f, `skblade${H}`, STEEL, P, [[1, 0, 3.3], [10, 0, 3.1], [19, 0, 3.3], [24, 0, 2.5], [29, 0, 0.1]], 1.5);
    guard(GILT, [[1.0, 5.2, 1.8], [0.4, 6.0, 2.4], [-1.4, 5.6, 2.3], [-2.0, 3.0, 1.8]]);
    // (the net: bunched under the guard, its cords seen, three weights on its hem)
    const top = P(-0.2, 0, 0), a = sq(e, h.down, [1, 0, 0]), b = norm(cross(h.down, a)), L = 21, W = 9.2, rows = 5, cols = 7;
    const at = (i: number, j: number): V3 => { const k = i / rows, g0 = (j / cols) * Math.PI * 2, r = 1.4 + W * Math.sin(Math.PI * Math.min(0.62, 0.16 + k * 0.5)) * (k < 0.05 ? 0.3 : 1) * (1 - 0.16 * k), lag = h.down, sway = Math.sin(h.wave * Math.PI * 2 - k * 2) * 0.6 * k, q = at3(at3(top, lag, 1 + L * k), a, Math.cos(g0) * r + sway, b, Math.sin(g0) * r * 0.72); return q[2] < 0.8 ? [q[0], q[1], 0.8] : q; };
    f.begin(`sknet${H}`, ROPE);
    for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) for (const s of [1, -1]) f.tube([at(i, (j + (i % 2) * 0.5) % cols), at(i + 1, j + (i % 2) * 0.5 + s * 0.5)], [0.62, 0.62], e, 4);
    f.begin(`sklead${H}`, LEAD);
    for (let j = 0; j < cols; j++) { const q = at3(at(rows, j + 0.5), h.down, 1.3); f.ball(q[2] < 1.6 ? [q[0], q[1], 1.6] : q, mul(a, 1.35), mul(b, 1.35), mul(h.down, 1.9), 5, 8); }
    grip(HIDE); knob(GILT);
  } else if (id === 'tothedeath') {
    bar(f, `skblade${H}`, STEEL, P, [[0.8, 0, 3.4], [9, 0, 3.6], [17, 0.3, 4.0], [23, 0.8, 2.8], [29, 1.6, 0.1]], 1.3);
    f.begin(`skred${H}`, BLOOD, 0.3);
    for (const fc of [1, -1]) f.loft([[2.4, 1.1], [10, 1.4], [18, 1.2], [22.5, 0.2]].map(([d, w0]) => [P(d, 0.2 + w0, fc * 1.5), P(d, 0.2 - w0, fc * 1.9)]), { open: true, hard: true });
    guard(LEAD, [[1.2, 5.0, 1.8], [0.2, 5.8, 2.2], [-1.4, 5.2, 2.1], [-1.9, 3.0, 1.6]]);
    grip(RAG); knob(LEAD);
    // (two links, and the shackle that waits for the other wrist: a broad ring, three spikes on its outer side)
    const line = hung(at3(butt, t, -2), h, mul(t, -1), 7, 2, 0.1, 0), sd = sq(e, h.down, n), fl = norm(cross(h.down, sd));
    for (let i = 0; i < 2; i++) { const m = at3(line[i], h.down, 1.6), x = i % 2 ? sd : fl; f.begin(`skchain${i}${H}`, LEAD); f.tube(Array.from({ length: 9 }, (_, k) => { const u = (k / 8) * Math.PI * 2; return at3(m, h.down, Math.cos(u) * 2.6, x, Math.sin(u) * 1.7); }), Array.from({ length: 9 }, () => 0.85), norm(cross(h.down, x)), 5); }
    const R = 5.8, c0 = at3(line[2], h.down, R + 1), c: V3 = c0[2] < R + 4.5 ? [c0[0], c0[1], R + 4.5] : c0, on = (u: number, r: number): V3 => at3(c, h.down, Math.cos(u) * r, sd, Math.sin(u) * r);
    f.begin(`skball${H}`, LEAD); f.tube(Array.from({ length: 15 }, (_, k) => on((k / 14) * Math.PI * 2, R)), Array.from({ length: 15 }, () => 1.7), fl, 6);
    for (let i = 0; i < 3; i++) { const u = ((i - 1) * 44 * Math.PI) / 180, o = norm([on(u, 1)[0] - c[0], on(u, 1)[1] - c[1], on(u, 1)[2] - c[2]] as V3), y = norm(cross(o, fl)); f.loft([ring(on(u, R + 0.8), y, 1.5, fl, 1.3, 5), ring(on(u, R + 5), y, 0.1, fl, 0.1, 5)]); }
  } else {
    bar(f, `skblade${H}`, STEEL, P, [[6, 0, 3.0], [16, 0, 3.2], [23, 0, 2.5], [30, 0, 0.1]], 1.4);
    // (the head lies flat on both sides of the blade: a mane of points, a brow, two burning eyes, the jaws wide round the steel)
    f.begin(`sklug${H}`, MANE);
    for (let i = 0; i < 9; i++) { const u = ((72 + i * 27) * Math.PI) / 180, o = at3([0, 0, 0], t, Math.cos(u), e, Math.sin(u)), y = norm(cross(o, n)); f.loft([ring(at3(P(3.4, 0, 0), o, 2), y, 2.9, n, 3.2, 5), ring(at3(P(3.4, 0, 0), o, 6.4), y, 2.1, n, 2.2, 5), ring(at3(P(3.4, 0, 0), o, 9.6 + (i % 2) * 1.4), y, 0.1, n, 0.1, 5)]); }
    f.begin(`sklugx${H}`, GILT, 0.2); f.ball(P(3.6, 0, 0), mul(e, 5.6), mul(n, 4.6), mul(t, 5.0), 8, 12);
    for (const a of [1, -1]) { f.begin(`sklugx${H}`, GILT, 0.2); f.ball(P(8.0, a * 3.9, 0), mul(e, 1.7), mul(n, 3.0), mul(t, 2.9), 6, 8); }
    for (const b of [1, -1]) {
      f.begin(`sklugx${H}`, GILT, 0.2); f.ball(P(5.6, 0, b * 3.6), mul(e, 2.5), mul(n, 2.0), mul(t, 2.4), 6, 8);
      f.begin(`skdark${H}`, DARK); f.ball(P(8.2, 0, b * 2.5), mul(e, 2.7), mul(n, 1.4), mul(t, 1.9), 5, 8);
      for (const a of [1, -1]) { f.begin(`skeye${H}`, LIGHT); f.ball(P(3.4, a * 2.9, b * 4.0), mul(e, 1.0), mul(n, 0.9), mul(t, 0.7), 4, 6); f.begin(`skfang${H}`, WORN, 0.6); f.loft([ring(P(7.4, a * 2.2, b * 3.2), e, 0.9, n, 0.8, 5), ring(P(11.4, a * 2.0, b * 2.4), e, 0.1, n, 0.1, 5)]); }
    }
    grip(HIDE); knob(GILT);
  }
}
