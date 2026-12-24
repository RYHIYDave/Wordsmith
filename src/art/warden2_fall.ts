// THE WARDEN COMES APART (art/warden2_sculpt.ts, his death): there was nobody in the armour. Each piece of it lets go in its turn, falls,
// strikes the floor, bounces and lies, round the great key he had leant on. A piece is a solid thing: its own solids turned and moved as
// one, never through the floor; where each comes to rest is said here, clear of the others.

import { primLow } from '../dev/sculpt';
import type { Prim } from '../dev/sculpt';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const G = 520;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const turner = (axis: V3, deg: number): ((v: V3) => V3) => {
  const L = Math.hypot(...axis) || 1;
  const k: V3 = [axis[0] / L, axis[1] / L, axis[2] / L];
  const [c, s] = [Math.cos(deg * D), Math.sin(deg * D)];
  return (v) => { const d = dot(k, v) * (1 - c); return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d]; };
};

/** A piece: which of his solids are it; when it lets go (seconds after the first), where its middle comes to lie, and how it is turned by then. */
interface Piece { is: RegExp; at: number; to: readonly [number, number]; axis: V3; deg: number }
const PIECES: readonly Piece[] = [
  { is: /^(maul|haft|butt)/, at: 0.0, to: [6, -74], axis: [1, 0.15, 0], deg: 84 },
  { is: /^(foreR|cuffR|wristR|handR|knuckR|fingerR|thumbR)/, at: 0.06, to: [34, -44], axis: [0.3, 1, 0], deg: 70 },
  { is: /^(pl\dR|spikeR)/, at: 0.16, to: [-22, -56], axis: [1, 0.3, 0], deg: 66 },
  { is: /^(armR|elbowR)/, at: 0.24, to: [-46, -34], axis: [0.2, 1, 0], deg: 80 },
  { is: /^(ring|key\d|link)/, at: 0.3, to: [74, 26], axis: [0, 1, 0], deg: 88 },
  { is: /^(pl\dL|spikeL)/, at: 0.34, to: [-8, 58], axis: [1, -0.3, 0], deg: -62 },
  { is: /^(armL|elbowL)/, at: 0.4, to: [-40, 44], axis: [0.2, 1, 0], deg: -80 },
  { is: /^(helm|brow|helmrim|keel|horn|void)/, at: 0.52, to: [30, -36], axis: [0.4, 1, 0.3], deg: 24 },
  { is: /^(breast|back|gorget|plack)/, at: 0.5, to: [-14, -6], axis: [0, 1, 0.1], deg: -58 },
  { is: /^(fauld|belt|buckle|legLt|legRt)/, at: 0.58, to: [-46, 4], axis: [0, 1, 0], deg: 16 },
  { is: /^legL$/, at: 0.62, to: [10, 34], axis: [0, 1, 0.4], deg: 70 },
  { is: /^legR$/, at: 0.6, to: [-60, -16], axis: [0, 1, -0.4], deg: 40 },
  { is: /^(foreL|cuffL|wristL|handL|knuckL|fingerL|thumbL)/, at: 0.66, to: [44, 40], axis: [0.2, 1, 0], deg: 30 },
  { is: /^legL(k|c|w|g|f)/, at: 0.98, to: [40, 14], axis: [1, 0.2, 0], deg: -84 },
  { is: /^legR(k|c|w|g|f)/, at: 0.8, to: [-70, -34], axis: [1, 0, 0], deg: 50 },
];
/** What was only ever in the armour: gone as soon as it opens. */
const NOBODY = /^(skull|jaw|socket|eye|neck|mail|legLm|legRm)/;

export function comeApart(prims: Prim[], t: number): void {
  for (let i = prims.length - 1; i >= 0; i--) if (NOBODY.test(prims[i].piece)) prims.splice(i, 1);
  for (const P of PIECES) {
    const tau = t - P.at;
    if (tau <= 0) continue;
    const mine = prims.filter((p) => P.is.test(p.piece));
    if (!mine.length) continue;
    const mids = mine.map((p): V3 => (p.k === 'cone' ? [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2] : p.k === 'tri' ? p.a : p.c));
    const c: V3 = [0, 1, 2].map((j) => mids.reduce((n, m) => n + m[j], 0) / mids.length) as unknown as V3;
    const bare = (p: Prim): Prim => ({ ...p, cuts: undefined }) as Prim;
    const low0 = Math.max(0, Math.min(...mine.filter((p) => !p.carve).map((p) => primLow(bare(p)))));
    const tc = Math.sqrt((2 * low0) / G) + 0.05;
    // (it turns as it falls and is done turning a little after it has struck; it slides on a little after that)
    const k = Math.min(1, tau / (tc + 0.2));
    const e = k * k * (3 - 2 * k);
    const go = 1 - (1 - Math.min(1, tau / (tc + 0.32))) ** 2;
    const R = turner(P.axis, P.deg * e);
    const to: V3 = [(P.to[0] - c[0]) * go, (P.to[1] - c[1]) * go, 0];
    const at = (q: V3): V3 => add(add(R(sub(q, c)), c), to);
    for (const p of mine) {
      const m = p as unknown as Record<string, unknown>;
      for (const f of ['a', 'b', 'c']) if (m[f]) m[f] = at(m[f] as V3);
      if (m.axes) m.axes = (m.axes as V3[]).map(R);
      // (its own cuts go with it; the floor's stays the floor's)
      if (p.cuts) m.cuts = p.cuts.map((q, i) => { if (i === 0) return q; const n = R(q.n); return { n, o: q.o + dot(n, add(sub(c, R(c)), to)) }; });
      const fr = m.fr as { at: (q: V3) => V3; way: (q: V3) => V3; back: (q: V3) => V3 } | undefined;
      if (fr) {
        const inv = turner(P.axis, -P.deg * e);
        m.fr = { at: (q: V3) => at(fr.at(q)), way: (q: V3) => R(fr.way(q)), back: (q: V3) => fr.back(add(inv(sub(sub(q, to), c)), c)) };
      }
    }
    const low = Math.min(...mine.filter((p) => !p.carve).map((p) => primLow(bare(p))));
    const hop = tau > tc ? 7 * Math.abs(Math.sin((Math.PI * (tau - tc)) / 0.19)) * Math.exp(-(tau - tc) * 9) : 0;
    const dz = Math.max(-0.5 * G * tau * tau, -low + hop - 0.6);
    for (const p of mine) {
      const m = p as unknown as Record<string, unknown>;
      const up = (q: V3): V3 => [q[0], q[1], q[2] + dz];
      for (const f of ['a', 'b', 'c']) if (m[f]) m[f] = up(m[f] as V3);
      if (p.cuts) m.cuts = p.cuts.map((q, i) => (i === 0 ? q : { n: q.n, o: q.o + q.n[2] * dz }));
      const fr = m.fr as { at: (q: V3) => V3; way: (q: V3) => V3; back: (q: V3) => V3 } | undefined;
      if (fr) m.fr = { at: (q: V3) => up(fr.at(q)), way: fr.way, back: (q: V3) => fr.back([q[0], q[1], q[2] - dz]) };
    }
  }
}
/** The cape, nobody under it: each fold sinks where it hung and lies in a heap behind the rest. */
export function capeDown(rope: V3[][], t: number): V3[][] {
  const tau = Math.max(0, t - 0.5);
  if (tau <= 0) return rope;
  const n = rope[0].length;
  return rope.map((path, i) => path.map((q, r): V3 => {
    const k = Math.min(1, tau / 0.55);
    const e = k * k * (3 - 2 * k);
    const bed = 2.4 + 2.2 * Math.abs(Math.sin(i * 1.7 + r * 1.1));
    const z = Math.max(bed, q[2] - 0.5 * 330 * tau * tau);
    // (its hem stays where it lay; what was above settles back over the floor behind)
    const lie = 1 - r / (n - 1);
    return [q[0] + (-84 + 34 * lie + 5 * Math.sin(i * 2.1 + r) - q[0]) * e, q[1] * (1 + 0.25 * e) + 3 * Math.sin(r * 1.9 + i) * e, z];
  }));
}
