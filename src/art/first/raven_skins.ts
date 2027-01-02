// THE NECROMANCER'S UNIQUE SCYTHES, each a shape of its own in her hands (2 January 2027, the owner: “Remember we want all the unique weapons to have skins in the game so you can see them on your hero”).
// Each has ONE telling thing, large enough for a phone; the rest of it is plain. The ground edge of each lies where her own scythe's lies and its point is the same point (raven_bones.ts scytheOf), so her hands, her
// blows, their light and their reach are as they are; what is more of it stands out behind the edge, or on the shaft above her upper hand (nowhere nearer than 30 to the blade).
//   ROOKERY       her kills raise ravens: a dead branch for a shaft, a nest in its fork, black iron ravens sitting on it
//   BLACK FLOCK   she goes as a flock: the blade is a raven's whole wing, its quills spread behind the edge
//   OLD GUARD     three that never fall: three skulls, an iron band round each brow, in a row on the blade's back
//   ONE BY ONE    they go off one at a time: five shards of bone on a thread of her light, each by itself
//   BONEGROWN     it grows with every kill: shaft and blade are one bone, and it has gone on growing: knots, spurs
//   CARRION CALL  a raven is sent: a great raven's skull sits at the top, the blade is its beak, a red rag hangs from it
import { add, at3, clamp, cross, dot, even, lerp3, mixn, mul, norm, ramp, sub } from '../heroes6/queen_solid';
import type { Clay, V3 } from '../heroes6/queen_solid';
import type { Scythe } from './raven_bones';

export type RvSkin = 'rookery' | 'blackflock' | 'oldguard' | 'onebyone' | 'bonegrown' | 'carrioncall';
export const RV_SKINS: readonly RvSkin[] = ['rookery', 'blackflock', 'oldguard', 'onebyone', 'bonegrown', 'carrioncall'];
type Ramp = ReturnType<typeof ramp>;
const IVORY = ramp('#2e2038', '#5a4454', '#927c78', '#c4ae94', '#e6d6b4', '#faf2d8', '#fffffa');
const SHARD = ramp('#1c2040', '#3a4662', '#68788c', '#9cacb0', '#cad6cc', '#eef4e4', '#ffffff');
const BARK = ramp('#120c1e', '#221a30', '#3a2e42', '#584852', '#7c6a66', '#a89482', '#d8c8ac');
const TWIG = ramp('#1e1228', '#382632', '#5a4240', '#7e6450', '#a48a68', '#ccb48c', '#f0e0bc');
const STEEL = ramp('#0d1225', '#1a2441', '#324463', '#587491', '#8fabc3', '#cfe2ef', '#fffffe');
const DARKS = ramp('#0b0d1b', '#161a2f', '#262c47', '#3c4665', '#5e6c8d', '#92a2bd', '#d4e0ed');
const QUILL = ramp('#06060e', '#0c1020', '#16203c', '#22385c', '#346084', '#5c9cb8', '#b4e4ec');
const OLDIRON = ramp('#1a1424', '#302634', '#52443e', '#7e6a54', '#aa9474', '#d6c6a0', '#fbf4da');
const HELMS = ramp('#141428', '#24283e', '#3a4254', '#586470', '#828e92', '#b4beb8', '#eef2e4');
const REDS = ramp('#300a26', '#560e2c', '#8a1830', '#bc2a30', '#e24a36', '#fa8458', '#ffc49a');
const BEAK = ramp('#07070f', '#10101e', '#1e1e32', '#34344c', '#565a74', '#9298ac', '#eef2f6');

export function skinScythe(c: Clay, s: Scythe, id: RvSkin, R: readonly V3[]): void {
  const gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65))), eye = norm(R[2]), dim = { cold: 0, part: 0, airy: true } as const;
  /** Lit by which way it looks: dark, middle, light. */
  const solid = (r: Ramp, t: readonly [number, number, number, number], more: Record<string, unknown> = {}): number => c.stuff({ ...dim, ramp: r, whole: 3, bold: 1.3, paint: (d) => { const g = dot(d.n, gleam); return [g > 0.62 ? t[3] : g > 0.18 ? t[2] : g > -0.35 ? t[1] : t[0]]; }, ...more });
  const shine = c.stuff({ ...dim, ramp: ramp('#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa'), glows: true, bold: 2, whole: 1, paint: (d) => [d.tag % 5] });
  const S = 48, arc = even(s.blade, S), n = s.flat, inner = at3(at3(s.joint, s.way, mixn(14, -40, s.fold)), s.side, mixn(62, 26, s.fold)), HALF = [1.5, 3.4, 4.6, 4.9, 4.2, 3.0, 1.6, 0.05];
  const read = (a: readonly number[], t: number): number => { const x = clamp(t) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)); return mixn(a[i], a[i + 1], x - i); };
  const rows = arc.map((p, i) => { const g = norm(sub(arc[Math.min(S, i + 1)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, inner)) < 0) o = mul(o, -1); return { p, o, g, e: read(HALF, i / S) }; });
  const along = Math.abs(dot(n, eye)) < 0.25, at = (t: number): (typeof rows)[number] => rows[Math.round(clamp(t) * S)];
  /** A blade from its ground edge (her own) out to `back` behind it, from `t0` to `t1` of its length: back, flat, edge; tags 1, 2, 3 (21, 22, 23 the other face). */
  const blade = (name: string, m: number, back: (t: number) => number, t0 = 0, t1 = 1, thick = 1.4): void => {
    const i0 = Math.round(t0 * S), i1 = Math.round(t1 * S), q = rows.slice(i0, i1 + 1), line = (k: number, h: number): V3[] => q.map((r, i) => { const t = (i0 + i) / S, b = back(t), x = mixn(-r.e, b, k); return at3(at3(r.p, r.o, x), n, h * thick * (1 - t) ** 0.7 * (along ? 1.3 : 1)); });
    for (const e of [1, -1]) { const two = e > 0 ? 0 : 20; for (const [l, tag] of [[[line(1, 0), line(0.62, 0.95 * e)], 1], [[line(0.62, 0.95 * e), line(0.3, 0.9 * e)], 2], [[line(0.3, 0.9 * e), line(0, 0)], 3]] as const) c.folds(name, m, e > 0 ? l : [...l].reverse(), { steps: i1 - i0, tag: tag + two + (along ? 50 : 0) }); }
  };
  /** (a tone by its place: back, flat, edge; the face turned from the light a step down; seen edge on by the light alone) */
  const edged = (r: Ramp, t: readonly [number, number, number], more: Record<string, unknown> = {}): number => c.stuff({ ...dim, ramp: r, whole: 3, bold: 1.2, paint: (d) => { const k = d.tag % 10, lit = dot(d.n, gleam) > -0.1 ? 0 : 1; return [clamp((t[k - 1] ?? 3) - lit, 1, 6)]; }, ...more });
  const on = (t: number): V3 => at3(lerp3(s.butt, s.joint, t), s.side, -4.4 * t * (1 - t)), from = (d: number): V3 => at3(s.joint, s.way, -d);
  const shaft = (m: number, pts = [on(0), on(0.5), on(1)], r: readonly number[] = [1.1, 1.35, 1.5]): void => { c.tube('sks', m, pts, r, { n: 8, steps: 36 }); };
  const wrap = (r: Ramp): number => c.stuff({ ...dim, ramp: r, whole: 3, bold: 1.5, paint: (d) => { const w = d.u > 0.38 && d.u < 0.7, lit = dot(d.n, gleam) > 0.05; return [w ? (Math.floor((d.u * 75) / 2.6) % 2 ? (lit ? 3 : 2) : lit ? 4 : 2) : lit ? 5 : 3]; } });
  const foot = (m: number): void => { c.lump('sks', m, at3(s.butt, s.way, -0.4), s.way, 2.3, s.side, 1.7, n, 1.7, { n: 8, up: 5 }); };
  const neck = (m: number): void => { c.tube('skb', m, [from(3.6), from(-1.8)], [2.2, 2.9], { n: 8, steps: 4 }); c.lump('skb', m, from(-1.4), s.way, 2.6, norm(cross(n, s.way)), 2.8, n, 2.2, { n: 8, up: 5 }); };
  /** A raven, `l` long: sitting at `p`, its beak toward `f`, its back toward `u`. */
  const bird = (nm: string, p: V3, f: V3, u0: V3, l: number): void => {
    const f1 = norm(f), u = norm(sub(u0, mul(f1, dot(u0, f1)))), y = cross(u, f1), P = (a: number, h: number, e = 0): V3 => at3(at3(at3(p, f1, a * l), u, h * l), y, e * l), coat = solid(QUILL, [1, 1, 2, 4], { whole: 3 }), wing = solid(QUILL, [2, 3, 4, 5], { whole: 2 }), bill = solid(DARKS, [4, 5, 5, 6], { whole: 1, bold: 2 });
    // (from the side: a long low body, the tail out behind, the head up, a heavy beak)
    c.tube(nm, coat, [P(-0.72, 0.16), P(-0.4, 0.24), P(-0.05, 0.3), P(0.24, 0.42), P(0.36, 0.6), P(0.42, 0.72)], [0.05 * l, 0.14 * l, 0.23 * l, 0.22 * l, 0.15 * l, 0.14 * l], { n: 8, steps: 14 });
    c.lump(nm, coat, P(0.45, 0.76), f1, l * 0.2, y, l * 0.15, u, l * 0.16, { n: 8, up: 6 });
    c.tube(nm, bill, [P(0.58, 0.77), P(0.78, 0.74), P(0.95, 0.62)], [l * 0.1, l * 0.075, 0.1], { n: 6, steps: 4 });
    for (const e of [1, -1]) { c.folds(nm, wing, [[P(0.2, 0.5, e * 0.18), P(-0.2, 0.42, e * 0.25), P(-0.85, 0.16, e * 0.06)], [P(0.14, 0.28, e * 0.24), P(-0.2, 0.2, e * 0.27), P(-0.62, 0.1, e * 0.08)]], { steps: 8 }); c.tube(nm, bill, [P(0.02, 0.12, e * 0.1), P(0.06, -0.06, e * 0.1)], [0.5, 0.5], { n: 5, steps: 2 }); c.lump('skglow', shine, P(0.5, 0.79, e * 0.14), f1, 0.6, y, 0.4, u, 0.6, { n: 5, up: 3, tag: 3 }); }
  };
  if (id === 'bonegrown') {
    const bone = solid(IVORY, [2, 3, 4, 5]), big = edged(IVORY, [3, 4, 6], { whole: 4 });
    // (three long bones grown into one: a knuckle where each ends)
    c.tube('sks', bone, [0, 0.03, 0.08, 0.28, 0.33, 0.38, 0.62, 0.7, 0.78, 0.92, 1].map(on), [2.8, 2.5, 1.35, 1.4, 2.5, 1.4, 1.45, 2.6, 1.5, 2.0, 3.0], { n: 8, steps: 60 });
    blade('skb', big, (t) => read([3.0, 7.0, 9.2, 9.6, 8.2, 5.8, 3.0, 0.05], t) * (1 + 0.1 * Math.sin(t * 34)), 0, 1, 2.0);
    c.lump('skb', bone, from(-1), s.way, 4.4, norm(cross(n, s.way)), 4.6, n, 3.4, { n: 8, up: 6 });
    // (it goes on growing: spurs out of its back, each bent the way the blade goes)
    for (const [t, l] of [[0.1, 7], [0.25, 11], [0.41, 12.5], [0.57, 10], [0.72, 7]] as const) { const r = at(t), b = read([3.0, 7.0, 9.2, 9.6, 8.2, 5.8, 3.0, 0.05], t) - 1.6, p = at3(r.p, r.o, b); c.tube('skb', bone, [p, at3(at3(p, r.o, l * 0.55), r.g, l * 0.1), at3(at3(p, r.o, l * 0.86), r.g, l * 0.62)], [2.5, 1.7, 0.1], { n: 7, steps: 8 }); }
    for (const [d, a, l] of [[9, 1, 5.5], [15, -1, 5], [23, 1, 4]] as const) { const p = from(d), o = mul(s.side, -a); c.tube('sks', bone, [p, at3(at3(p, o, l * 0.6), s.way, l * 0.2), at3(at3(p, o, l * 0.85), s.way, l * 0.85)], [1.6, 1.1, 0.1], { n: 6, steps: 6 }); }
  } else if (id === 'onebyone') {
    const m = edged(SHARD, [4, 5, 6], { whole: 4 }), iron = solid(DARKS, [2, 3, 4, 5]);
    shaft(wrap(DARKS)); foot(iron); neck(iron);
    // (each shard with a hump and two points, a clear gap to the next, her light in it)
    const cuts = [[0.03, 0.2], [0.265, 0.43], [0.49, 0.64], [0.695, 0.83], [0.88, 1]] as const;
    for (const [i, [a, z]] of cuts.entries()) blade(`skb${i}`, m, (t) => { const k = (t - a) / (z - a), w = i === 4 ? 1 - k : k < 0.24 ? 0.25 + k * 3.1 : 1 - (k - 0.24) * 1.15; return -read(HALF, t) + (read(HALF, t) * 2 + 8.0) * Math.max(0.04, w); }, a, z, 2.0);
    c.tube('skglow', shine, arc.slice(1, 44), arc.slice(1, 44).map(() => 0.6), { n: 6, steps: 40, tag: 2 });
  } else if (id === 'oldguard') {
    const m = edged(OLDIRON, [2, 3, 5]), iron = solid(OLDIRON, [1, 2, 3, 4]), helm = solid(HELMS, [2, 3, 4, 5]), bone = solid(IVORY, [2, 3, 5, 5]), hole = c.stuff({ ...dim, ramp: ramp('#0a0714', '#140e20', '#1e1628'), whole: 1, bold: 2, paint: () => [0] });
    shaft(wrap(BARK)); foot(iron); neck(iron);
    // (an old blade: nicked along its back)
    blade('skb', m, (t) => read(HALF, t) * (1 - 0.28 * Math.max(0, Math.sin(t * 41)) ** 4), 0, 1, 1.5);
    for (const [i, t] of [0.07, 0.29, 0.51].entries()) {
      // (they stand on the blade's back and look where it points: a skull, an iron band round its brow)
      const r = at(t), u = norm(add(r.o, mul(s.way, 0.5))), f = norm(sub(s.side, mul(u, dot(s.side, u)))), y = cross(u, f), p = at3(r.p, r.o, r.e + 5.4), nm = `skt${i}`;
      c.tube('skb', iron, [at3(r.p, r.o, r.e - 1), at3(p, u, -2)], [1.9, 1.5], { n: 6, steps: 3 });
      c.lump(nm, bone, p, f, 5.8, y, 4.9, u, 5.0, { n: 10, up: 8 }); c.lump(nm, bone, at3(at3(p, u, -4.6), f, 2.6), f, 3.0, y, 2.8, u, 2.0, { n: 8, up: 5 });
      for (const e of [1, -1]) { c.lump(nm, hole, at3(at3(at3(p, f, 4.7), y, e * 2.3), u, -0.9), f, 1.7, y, 1.6, u, 1.7, { n: 7, up: 5 }); c.lump(nm, hole, at3(at3(at3(p, f, 2.9), y, e * 4.0), u, -0.9), f, 1.9, y, 1.3, u, 1.7, { n: 7, up: 5 }); }
      c.tube(`sku${i}`, helm, [at3(p, u, 0.9), at3(p, u, 1.2), at3(p, u, 2.7), at3(p, u, 3.0)], [5.6, 6.2, 5.6, 4.6], { n: 12, steps: 8, ry: [4.7, 5.3, 4.8, 3.9], ref: f });
    }
  } else if (id === 'carrioncall') {
    const beak = edged(BEAK, [3, 4, 6]), dark = solid(DARKS, [2, 3, 4, 5]), bone = solid(IVORY, [2, 3, 5, 6], { whole: 4 }), hole = c.stuff({ ...dim, ramp: ramp('#0a0714', '#140e20', '#1e1628'), whole: 1, bold: 2, paint: () => [0] }), rag = solid(REDS, [2, 3, 4, 5], { whole: 3 });
    shaft(wrap(DARKS)); foot(dark);
    // (the beak: deep at its root, a hook at its point)
    blade('skb', beak, (t) => read([6.4, 7.4, 6.6, 5.4, 4.2, 3.0, 1.6, 0.05], t), 0.1, 1, 2.2);
    const r = at(0.05), f = norm(sub(at(0.24).p, s.joint)), u = norm(sub(r.o, mul(f, dot(r.o, f)))), h = at3(s.joint, f, 0.4);
    c.lump('skt', bone, at3(h, u, 1.4), f, 8.6, u, 6.6, n, 5.4, { n: 12, up: 9 }); c.tube('skt', bone, [at3(at3(h, f, 5), u, 1.6), at3(at3(h, f, 11), u, 1.6), at3(at3(h, f, 17), u, 1.2)], [5.0, 3.6, 0.8], { n: 10, steps: 8, ry: [4.2, 2.7, 0.6], ref: u });
    for (const e of [1, -1]) { c.lump('sku', hole, at3(at3(at3(h, n, e * 4.3), f, 2.2), u, 2.0), f, 3.1, u, 2.7, n, 1.9, { n: 10, up: 7 }); c.lump('sku', hole, at3(at3(at3(h, n, e * 2.7), f, 10.5), u, 2.0), f, 1.9, u, 0.8, n, 0.9, { n: 8, up: 5 }); c.lump('skglow', shine, at3(at3(at3(h, n, e * 5.9), f, 2.4), u, 2.0), f, 0.9, u, 0.9, n, 0.4, { n: 6, up: 4, tag: 3 }); }
    // (and what it calls them to)
    for (const [i, l, w] of [[0, 17, 2.1], [1, 11, 1.7]] as const) { const p = at3(from(6.2), s.side, i ? 1.0 : -1.0), y = norm(sub(s.side, mul([0, 0, 1], s.side[2])), [1, 0, 0]), q = Array.from({ length: 6 }, (_, k): V3 => { const v: V3 = [p[0] + y[0] * (i ? 1 : -1) * 0.45 * k, p[1] + y[1] * (i ? 1 : -1) * 0.45 * k, Math.max(0.6, p[2] - (l * k) / 5)]; return v; }); c.folds(`skr${i}`, rag, [q.map((v, k) => at3(v, y, w * (k === 5 ? 0.1 : k % 2 ? 1 : 0.8))), q.map((v, k) => at3(v, n, k % 2 ? 0.8 : -0.5)), q.map((v, k) => at3(v, y, -w * (k === 5 ? 0.9 : k % 2 ? 0.8 : 1)))], { steps: 10 }); }
    c.tube('skr0', rag, [from(7.4), from(4.8)], [2.3, 2.3], { n: 8, steps: 3 });
  } else if (id === 'blackflock') {
    const steel = edged(STEEL, [3, 4, 6]), dark = solid(DARKS, [2, 3, 4, 5]);
    // (a quill: its half toward the light a broad lit plane, the other dark, a pale rim at the end)
    const vane = c.stuff({ ...dim, ramp: QUILL, whole: 3, bold: 1.2, paint: (d) => { const lit = d.tag % 10 === 1, end = d.u > 0.86; return [clamp((lit ? 4 : 2) + (end && lit ? 1 : 0) + (dot(d.n, gleam) > 0.5 ? 1 : 0), 1, 6)]; } });
    shaft(wrap(DARKS)); foot(dark); neck(dark);
    const N = 11;
    for (let i = N - 1; i >= 0; i--) {
      const k = i / (N - 1), r = at(0.03 + 0.8 * k), l = mixn(13, 25, Math.sin(Math.PI * (0.12 + 0.62 * k))), w = norm(add(mul(r.o, mixn(1, 0.72, k)), mul(r.g, mixn(0.25, 1.05, k)))), y = norm(sub(r.g, mul(w, dot(r.g, w)))), lift = (k - 0.5) * 2.4;
      const mid = [0, 0.4, 0.75, 1].map((q) => at3(at3(at3(r.p, w, l * q), y, 1.8 * q * q), n, lift)), wide = [3.0, 4.1, 3.3, 0.1];
      for (const e of [1, -1]) c.folds(`skq${i}`, vane, e > 0 ? [mid.map((p, j) => at3(p, y, wide[j])), mid.map((p) => at3(p, n, 0.5))] : [mid.map((p) => at3(p, n, 0.5)), mid.map((p, j) => at3(p, y, -wide[j]))], { steps: 10, tag: (dot(y, gleam) * e > 0 ? 1 : 2) });
    }
    blade('skb', steel, (t) => read([1.0, 1.6, 1.8, 1.6, 1.3, 1.0, 1.0, 0.05], t), 0, 1, 1.5);
  } else {
    const bark = solid(BARK, [1, 2, 3, 4]), steel = edged(STEEL, [2, 3, 5]), twig = solid(TWIG, [2, 3, 4, 5], { whole: 1, bold: 1.6 });
    // (a dead branch: it bends, it has knots, it forks above the blade)
    const bend = (t: number, k: number): V3 => at3(on(t), s.side, k), y = n;
    c.tube('sks', bark, [bend(0, 0.4), bend(0.16, 0), bend(0.3, -0.8), bend(0.5, 0), bend(0.7, 0.9), bend(0.86, -0.7), bend(1, 0)], [1.3, 1.5, 1.35, 1.5, 1.9, 1.6, 2.3], { n: 8, steps: 44 });
    const up = s.way, o = mul(s.side, -1), tip = (a: number, b: number, e: number): V3 => at3(at3(at3(s.joint, up, a), o, b), y, e);
    for (const [p, r] of [[[tip(0, 0, 0), tip(7, 4, 1), tip(12, 10.5, 2), tip(17, 12.5, 1)], [2.1, 1.7, 1.2, 0.1]], [[tip(0, 0, 0), tip(7, -2.5, -1), tip(12, -5.5, -2), tip(18, -5, -3)], [2.0, 1.5, 1.0, 0.1]], [[tip(12, 9.5, 2), tip(12, 16, 3), tip(14, 20, 2)], [1.3, 1.0, 0.1]], [[from(13), at3(at3(from(13), o, 5), up, 2), at3(at3(from(13), o, 8), up, 7)], [1.4, 1.0, 0.1]]] as [V3[], number[]][]) c.tube('sks', bark, p, r, { n: 7, steps: 10 });
    blade('skb', steel, (t) => read(HALF, t), 0.02, 1, 1.5);
    // (the nest, in the fork: sticks laid round, some sticking out)
    const c0 = tip(9.5, 3.2, 0), A = (g: number, r: number, z: number): V3 => at3(at3(at3(c0, o, Math.cos(g) * r), y, Math.sin(g) * r), up, z);
    for (const [z, r, w] of [[-2.0, 4.4, 1.5], [0, 6.0, 1.7], [1.9, 6.6, 1.5]] as const) c.tube('skt', twig, Array.from({ length: 13 }, (_, i) => A((i / 12) * Math.PI * 2, r + 0.5 * Math.sin(i * 2.7 + z), z + 0.4 * Math.cos(i * 3.1))), Array.from({ length: 13 }, () => w), { n: 6, steps: 26 });
    for (let i = 0; i < 9; i++) { const g = i * 2.4; c.tube('skt', twig, [A(g, 5.2, -1.5 + (i % 3)), A(g + 0.5, 10.4 + (i % 2), 0.5 + 2.2 * Math.sin(i * 1.7))], [0.75, 0.3], { n: 5, steps: 2 }); }
    // (one in the nest, one on the blade's back)
    bird('sku1', tip(11.2, 1.6, 0), s.side, up, 15);
    { const r = at(0.5); bird('sku3', at3(r.p, r.o, r.e - 0.2), r.g, r.o, 14); }
  }
}
