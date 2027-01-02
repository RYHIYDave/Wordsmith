// THE CLERIC'S OWN UNIQUE FLAILS IN HER HAND (godot/scripts/heroes/new_uniques.gd; as things in the bag: art/items_new_uniques.ts). Only the flail is another: its haft is as long, its chain as long, and the head
// goes the same way (cleric_bones.ts CF_FLAIL, cleric_chain.ts). Each has one thing large enough to be known by on a phone; the rest is plain.
//   RECKONING      a ball far too great for its chain, burst open, light in its cracks
//   COMET CHAIN    links of light, and a pale star of iron at their end
//   MANY HEADS     one cap, five chains, five balls
//   FORCED MARCH   for a ball an iron wheel with teeth, its hub of brass
import { CF_FLAIL, chainOf } from './cleric_bones';
import { Form, at3, bump, clamp, ring, sq, step, tones } from './cleric_paint';
import type { Look, Stuff } from './cleric_paint';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export type FlailName = 'reckoning' | 'cometchain' | 'manyheads' | 'forcedmarch';
export const FLAILS: readonly FlailName[] = ['reckoning', 'cometchain', 'manyheads', 'forcedmarch'];
const D = Math.PI / 180;

const steelShade = (d: Look): number => { const lit = 0.9 + 2.8 * d.nl, dark = 0.98 + 0.9 * (0.62 * d.nz + 0.6 * d.ny) - 0.9 * clamp(d.nx - 0.3); return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.7 * d.occ; };
const soft = (base: number, gain: number, dk: number) => (d: Look): number => { const a = base + gain * d.nl, b = dk + 0.6 * clamp(d.ny) + 0.5 * clamp(-d.nx) + 0.2 * d.nz; return b + (a - b) * step(0.3, 0.7, d.sun) - 0.8 * d.occ; };
const own = { shadeless: true, takes: 0 };
const iron: Stuff = { tones: tones('#14123a', '#2b3364', '#587090', '#a4bac6', '#f6faf4'), shade: steelShade, rim: 0.9, under: 0.8, whole: 3, ...own };
const rough: Stuff = { tones: tones('#1b1a44', '#3c4274', '#6c78a4', '#aab2d0', '#eef0fa'), shade: (d) => 0.1 + 0.9 * steelShade(d), rim: 0.5, under: 0.6, whole: 9, ...own };
const pale: Stuff = { tones: tones('#2a2658', '#5a5896', '#9a9cc8', '#d8dcf0', '#ffffff'), shade: (d) => 0.5 + 0.85 * steelShade(d), rim: 0.5, under: 0.5, whole: 5, ...own };
const spikePale: Stuff = { ...pale, shade: (d) => 1.2 + 3.0 * d.nl * (0.5 + 0.5 * d.sun), least: 1, whole: 3 };
const dusk: Stuff = { tones: tones('#1a1746', '#39497e', '#7593b4', '#cddfe8', '#fffdf4'), shade: (d) => 0.35 + 0.82 * steelShade(d), rim: 0.5, under: 0.5, whole: 4, ...own };
const spikeDusk: Stuff = { ...dusk, shade: (d) => 1.0 + 3.2 * d.nl * (0.5 + 0.5 * d.sun), least: 1, whole: 3 };
const spikeIron: Stuff = { ...iron, shade: (d) => 0.9 + 2.7 * d.nl * (0.5 + 0.5 * d.sun), least: 1, rim: 0.5, under: 0 };
const link: Stuff = { tones: iron.tones, shade: (d) => 1.6 + 1.7 * d.nl, rim: 0.5, under: 0.5, whole: 3, bold: 1.5, most: 3, ...own };
const brass: Stuff = { tones: tones('#54262c', '#8a501e', '#c88e28', '#f2cc58', '#fff0b0'), shade: soft(1.0, 2.7, 0.9), rim: 0.8, under: 0.6, whole: 3, bold: 1.2, ...own };
const wood: Stuff = { tones: tones('#1c0c22', '#3c1c2c', '#683834', '#9a6044', '#cc9464'), shade: soft(1.0, 2.6, 0.9), rim: 0.7, under: 0.5, whole: 3, bold: 1.4, ...own };
const blue: Stuff = { ...wood, tones: tones('#0e1a48', '#1c3c8c', '#3468cc', '#6ea4f0', '#c4e0ff') }, red: Stuff = { ...wood, tones: tones('#3a0618', '#6e1024', '#a82434', '#dc5048', '#ffac94') }, pit: Stuff = { tones: tones('#0a0820', '#14113a'), shade: () => 0.3, under: 0, whole: 2, ...own };
const CYAN = tones('#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');
const light: Stuff = { tones: CYAN, shade: (d) => 1.0 + 2.6 * d.nl, glows: true, bold: 1.5 };
const crack: Stuff = { tones: CYAN, shade: (d) => 1.2 + 1.8 * d.u, glows: true, bold: 2.2 };

/** A ball with spikes round it, all of one line. `turn`: its two ways across, as it has turned on its chain. */
function ball(f: Form, name: string, c: V3, up: V3, hx: V3, r: number, far: number, n: number, body: Stuff, steel: Stuff, thick: number): void {
  const hy = cross(up, hx), way = (az: number, el: number): V3 => at3([0, 0, 0], hx, Math.cos(az * D) * Math.cos(el * D), hy, Math.sin(az * D) * Math.cos(el * D), up, Math.sin(el * D));
  f.begin(`${name}_ball`, body); f.ball(c, mul(hx, r), mul(hy, r), mul(up, r), 9, 16);
  for (let i = 0; i < n * 2 + 1; i++) {
    const q = way(i < n ? (i * 360) / n + 8 : ((i + 0.5) * 360) / n + 8, i < n ? 18 : i < n * 2 ? -38 : -90), e = sq(Math.abs(dot(up, q)) < 0.95 ? up : hx, q), g = cross(q, e), R = (d: number, k: number): V3[] => ring(at3(c, q, d), e, k, g, k, 4, { turn: 45 });
    f.begin(`${name}_spike${i}`, steel); f.loft([R(r * 0.8, thick), R(r * 0.8 + (far - r * 0.8) * 0.28, thick * 0.86), R(far, 0.15)], { hard: true });
  }
}
function links(f: Form, name: string, pts: readonly V3[], up: V3, wd: number, thick: number, stuff: Stuff): void {
  let side = sq([0.4, 1, 0], up);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], t = norm(sub(b, a), up); side = sq(side, t);
    const y = i % 2 ? cross(t, side) : side, c = lerp3(a, b, 0.5), L = len(sub(b, a)) * 0.5 + 1.0;
    f.begin(`${name}_link${i}`, stuff, i % 2 ? -0.5 : 0.4);
    f.loft(Array.from({ length: 11 }, (_, j) => { const an = (j / 10) * Math.PI * 2, co = Math.cos(an), si = Math.sin(an), o = norm(at3([0, 0, 0], t, co / L, y, si / wd)); return ring(at3(c, t, co * L, y, si * wd), o, thick, cross(t, y), thick, 5); }), {});
  }
}

/** One of them as she holds it: the haft from `butt` to `tip`, the middle of the head, how far it has turned on its chain, where the links lie (to the ring on the head).
 *  `before`: where the head was from the haft's cap a few pictures ago, newest first (the other heads of Many Heads come after the first). */
export function namedFlail(f: Form, which: FlailName, butt: V3, tip: V3, head: V3, turn: number, pts: readonly V3[], at: V3, up: V3, before: readonly V3[] = []): void {
  const w = norm(sub(tip, butt)), x = sq([0.2, 0.1, 1], w, [1, 0, 0]), trim = which === 'reckoning' ? iron : brass, wrap = which === 'cometchain' ? blue : which === 'manyheads' ? red : null;
  f.begin('haft', wood); f.tube([butt, lerp3(butt, tip, 0.3), lerp3(butt, tip, 0.94)], [1.7, 1.5, 1.8], x, 8);
  if (wrap) { f.begin('haft_wrap', wrap); f.tube([lerp3(butt, tip, 0.42), lerp3(butt, tip, 0.46), lerp3(butt, tip, 0.74), lerp3(butt, tip, 0.78)], [1.8, 2.15, 2.25, 1.9], x, 8); }
  f.begin('owncap_cap', trim, 0.2); f.tube([at3(tip, w, -5.4), at3(tip, w, -4.8), at3(tip, w, -0.6), at3(tip, w, 0.9)], which === 'manyheads' ? [2.1, 2.9, 3.3, 2.0] : [1.9, 2.6, 2.6, 1.4], x, 8);
  f.begin('ownbutt_cap', trim, 0.2); f.tube([at3(butt, w, -1.6), at3(butt, w, -0.8), at3(butt, w, 1.4), at3(butt, w, 2.0)], [1.4, 2.4, 2.4, 1.8], x, 8);
  const ref = sq([1, 0.2, 0.1], up), y0 = cross(up, ref), t = turn * D, hx = at3([0, 0, 0], ref, Math.cos(t), y0, Math.sin(t)), hy = cross(up, hx), neck = (r: number): void => { f.begin('ownneck', trim, 0.3); f.tube([at3(head, up, r - 0.6), at3(head, up, r + 1.0), at3(at, up, 0.6)], [2.6, 2.0, 1.2], hx, 8); };
  if (which === 'manyheads') {
    // FIVE CHAINS from one cap: the longest goes where the plain one goes; the others are shorter, stand off it to four sides (swung, further than hanging), and come after it as it is swung
    const line = sub(head, tip), long = len(line) || 1;
    ([[0, 0, 1, 0], [8.6, 2.0, 0.8, 1], [-8.2, -2.6, 0.74, 1], [2.6, 7.4, 0.5, 2], [-3.0, -7.0, 0.46, 2]] as const).forEach(([a, b, k, late], i) => {
      const d = norm(late && before.length ? before[Math.min(before.length, late) - 1] : line), e = sq(x, d, ref), g = cross(d, e), wide = 1 + 0.75 * clamp(1 + d[2]) ** 0.5, p0 = at3(tip, d, long * k, e, a * wide, g, b * wide), floor = 6.0, p: V3 = p0[2] < floor ? [p0[0], p0[1], floor] : p0;
      const u = norm(sub(tip, p)), r = i ? 4.4 : 5.0, top = at3(p, u, r + 1.2);
      links(f, `ownline${i}`, i ? chainOf(tip, at3(p, u, -(CF_FLAIL.neck - r - 1.2)), Math.max(3, Math.round(5 * k)), long * k).pts : pts.slice(0, -1).concat([top]), u, 1.5, 0.8, link);
      const q = sq(i % 2 ? e : g, u); ball(f, `ownhead${i}`, p, u, q, r, r + 2.5, 5, i === 1 ? rough : i % 2 ? dusk : pale, i === 1 ? brass : i % 2 ? spikeDusk : spikePale, 2.1);
    });
    return;
  }
  links(f, which === 'cometchain' ? 'ownchain' : 'ownlink', pts, up, which === 'cometchain' ? 2.4 : 2.0, which === 'cometchain' ? 1.15 : 0.95, which === 'cometchain' ? light : link);
  const way = (az: number, el: number): V3 => at3([0, 0, 0], hx, Math.cos(az * D) * Math.cos(el * D), hy, Math.sin(az * D) * Math.cos(el * D), up, Math.sin(el * D));
  if (which === 'cometchain') {
    neck(CF_FLAIL.iron - 1);
    ball(f, 'ownhead', head, up, hx, CF_FLAIL.iron - 0.6, CF_FLAIL.spikes, 5, pale, spikePale, 2.9);
    // (a girdle of light round it)
    f.begin('ownhead_light', light); f.loft(Array.from({ length: 21 }, (_, i) => { const o = way(i * 18, -9); return ring(at3(head, o, CF_FLAIL.iron - 0.5), o, 0.85, up, 1.25, 6); }));
    return;
  }
  if (which === 'reckoning') {
    // THE BALL: twice what hung there, hammered flat in places, short studs on it; split from the top down, each split another length, none of them straight
    const R = 11.6;
    f.begin('ownneck', iron, 0.3); f.tube([at3(head, up, CF_FLAIL.iron + 0.4), at3(at, up, 0.6)], [3.4, 1.4], hx, 8);
    const skin = (az: number, el: number): number => R * (1 - 0.07 * bump(az, 40, 50) * Math.cos(el * D) - 0.08 * bump(az, 170, 60) * Math.cos(el * D) - 0.06 * bump(az, 285, 50)) * (el > 60 ? 0.93 : 1);
    f.begin('ownhead_ball', rough);
    f.loft(Array.from({ length: 11 }, (_, i) => { const el = -90 + 18 * i; return Array.from({ length: 20 }, (_2, j) => at3(head, way(j * 18, el), i === 0 || i === 10 ? skin(0, el) * 0.999 : skin(j * 18, el))); }));
    for (let i = 0; i < 11; i++) { const az = i * 73 + 44, el = [22, -30, 8, -46, 36, -10, -62, 28, -24, 12, -40][i], q = way(az, el), e = sq(Math.abs(dot(up, q)) < 0.95 ? up : hx, q), g = cross(q, e), s0 = skin(az % 360, el); f.begin(`ownhead_stud${i}`, spikeDusk); f.loft([[s0 - 1.5, 3.3], [s0 + 0.5, 2.8], [s0 + 3.4, 0.3]].map(([d, k]) => ring(at3(head, q, d), e, k, g, k, 4, { turn: 45 })), { hard: true }); }
    const rents: readonly (readonly (readonly [number, number])[])[] = [[[8, 72], [-6, 50], [18, 32], [0, 8], [24, -14], [6, -40], [20, -70]], [[0, 8], [-26, -4], [-34, -26]], [[72, 50], [88, 26], [70, 8], [92, -16], [80, -40]], [[88, 26], [108, 20], [116, 2]], [[148, 66], [162, 38], [140, 14], [158, -10], [138, -34], [150, -64]], [[158, -10], [182, -18], [190, -38]], [[214, 48], [200, 22], [222, 2], [206, -22], [226, -48]],
      [[284, 64], [270, 38], [292, 16], [274, -6], [296, -30], [282, -60]], [[292, 16], [316, 8], [330, -14]]];
    rents.forEach((P, i) => {
      // (each a strip of light that begins thin, is broad in its middle and runs out)
      const fine: [number, number][] = []; for (let j = 0; j + 1 < P.length; j++) for (let k = 0; k < 4; k++) fine.push([P[j][0] + ((P[j + 1][0] - P[j][0]) * k) / 4, P[j][1] + ((P[j + 1][1] - P[j][1]) * k) / 4]); fine.push([P[P.length - 1][0], P[P.length - 1][1]]);
      f.begin(`ownhead_rent${i}`, crack);
      const on = fine.map(([a, e]) => { const q = way(a, e); return at3(head, q, skin(((a % 360) + 360) % 360, e) + 0.25); });
      f.loft(on.map((p, j) => { const k = j / (on.length - 1), d = norm(sub(on[Math.min(on.length - 1, j + 1)], on[Math.max(0, j - 1)])), o = norm(sub(p, head)), s = cross(d, o), wd = (i % 2 ? 0.55 : 0.85) * (0.3 + 1.1 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.1))); return [at3(p, s, -wd), at3(p, o, 0.2), at3(p, s, wd)]; }), { open: true, u: [0.25, 0.95] });
    });
    return;
  }
  // FORCED MARCH: the wheel hangs by a fork from its hub, its rim broad, its teeth straight and blunt-footed, so that it would bite the ground and roll
  const ax = norm(at3([0, 0, 0], hx, Math.cos(70 * D), hy, Math.sin(70 * D))), u = up, v = cross(ax, u), R = 10.0, W = 2.9, on = (deg: number, r: number, o: number): V3 => at3(at3(head, ax, o), u, Math.cos(deg * D) * r, v, Math.sin(deg * D) * r);
  const hoop = (r: number, o: number): V3[] => Array.from({ length: 24 }, (_, i) => on(i * 15, r, o));
  f.begin('ownhead_rim', iron, 0.1); f.loft([hoop(6.9, -1.7), hoop(7.5, -W), hoop(R - 0.5, -W), hoop(R, -W + 0.7), hoop(R, W - 0.7), hoop(R - 0.5, W), hoop(7.5, W), hoop(6.9, 1.7)], { ringed: true });
  f.begin('ownhead_plate', pit); for (const o of [1, -1]) f.flat(hoop(7.3, 1.4 * o));
  // (two rows of long spikes, set between one another, each row leaning out to its own side)
  for (let i = 0; i < 14; i++) { const k = i % 2 ? 1 : -1, q = norm(at3(norm(sub(on((i * 360) / 14 + 12, 1, 0), head)), ax, 0.3 * k)), g = norm(cross(ax, q)), e = cross(q, g); f.begin(`ownhead_tooth${i}`, spikeIron, k > 0 ? 0.2 : -0.2); f.loft([[R - 2.0, 2.1], [R + 0.4, 1.8], [R + 4.6, 0.15]].map(([d, a]) => ring(at3(head, q, d), g, a, e, a, 4, { turn: 45 })), { hard: true }); }
  f.begin('ownhead_hub', brass); f.loft([[-3.9, 1.8], [-3.2, 3.2], [-1.4, 3.8], [1.4, 3.8], [3.2, 3.2], [3.9, 1.8]].map(([o, r]) => ring(at3(head, ax, o), u, r, v, r, 14)), { cap: [true, true] });
  f.begin('ownhead_heart', light); for (const o of [1, -1]) f.ball(at3(head, ax, o * 5.5), mul(u, 2.0), mul(v, 2.0), mul(ax, 1.2), 5, 8);
  f.begin('ownfork', iron, 0.4);
  for (const o of [1, -1]) f.tube([at3(at, up, 1.2), at3(at3(head, u, R + 6.4), ax, o * 3.4), at3(at3(head, u, R - 1), ax, o * 4.8), at3(at3(head, u, 1.0), ax, o * 4.4)], [1.2, 1.3, 1.25, 1.3], u, 6);
}
void add;
