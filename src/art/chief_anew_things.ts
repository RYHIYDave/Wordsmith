// WHAT THE TROLL CHIEFTAIN'S FIGHT IS MADE OF BESIDES HIM (art/chief_anew.ts): THE HILL he makes of himself, arms, legs and head drawn in under his mantle, and
// rolls; and A TREE of the wood's edge as he tears it out, its roots and a ball of earth on it. In his own lengths, like him; made CK times as big at the end.
import { Solid7, along, ramp7 } from './anew_solid';
import { CA_CANVAS, CLUB, clubSolid, clumpAt, clumpLight, leafTuft, mats, paintCa, paintSolid, row, sm, turned } from './chief_anew';
import type { CaFrame, Mats, Shown } from './chief_anew';
import type { PaintView } from './skin';
import { CK } from './f9_bosses_sculpt';
import { hash } from './kit';
import { add, cross, dot, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const D = Math.PI / 180;
/** How far the middle of the hill is over the floor, his own lengths. */
export const HILL_R = 41;

/** THE HILL. `roll`: how far it has rolled forward, degrees; `squash`: pressed down as he drops into it, 0 to 1; `out`: his head and hands coming out again. */
export function hillSolid(roll: number, squash = 0): Solid7 {
  const b = new Solid7(), M = mats(b), R = HILL_R;
  const lump = (d: V3): number => 6.6 * clumpAt(d).high - 3;
  const on = (d: V3, off: number): V3 => mul(d, R + lump(d) + off);
  const dir = (lat: number, lon: number): V3 => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
  b.loft('sod', M.sod, Array.from({ length: 13 }, (_, i) => Array.from({ length: 24 }, (_, j) => on(dir(-Math.PI / 2 + (Math.PI * (i + 0.02)) / 12.04, (j / 24) * Math.PI * 2), -2.2))), { cap: [true, true] });
  // (leaves laid all round him the way he rolls, in the clumps his mantle has: nothing else of him is to be seen but the tips of his antlers)
  const N = 860;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N, a = i * 137.508 * D, s = Math.sqrt(1 - y * y), d: V3 = [s * Math.cos(a), y, s * Math.sin(a)], h1 = hash(i, 2, 187), h2 = hash(i, 3, 187), c = clumpAt(d);
    const back = norm(cross([0, 1, 0], d), [1, 0, 0]), side = mul(sub(d, mul(c.mid, dot(d, c.mid))), R), way = norm(at3(at3(mul(back, -0.8), norm(side, back), 0.8), d, 0.2 + 0.2 * h1));
    leafTuft(b, `gr${i % 7}`, M[c.leaf(h1)], on(d, 0.4 + 0.6 * h1), way, d, clumpLight(d, side, c), 9 + 4 * h2, 2.6 + 1.0 * h1, c.dark + (hash(i, 4, 187) - 0.5) * 0.14, i, -1e9);
  }
  for (const S of [1, -1]) for (let k = 0; k < 3; k++) {
    const d = dir(S * (1.05 - 0.12 * k), 0.7 + k * 0.42), o = on(d, -3), e = at3(at3(on(d, 0), [0, S, 0], 11 - 2 * k), dir(0, 0.7 + k * 0.42), 7 + 3 * k);
    b.loft(`tip${S}${k}`, M.horn, along([row(o, 2.2), row(at3(mul(add(o, e), 0.5), d, 1.5), 1.6), row(e, 0.3)], [0.3, 0.2, 1], 5), { cap: [true, true] });
  }
  const G = (q0: V3): V3 => { const q = turned(q0, [0, 1, 0], roll); return mul([q[0] * (1 + 0.18 * squash), q[1] * (1 + 0.14 * squash), (q[2] + R) * (1 - 0.3 * squash) + 1.5], CK); };
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(G); t.n = turned(t.n, [0, 1, 0], roll); }
  return b;
}

/** A TREE of the wood's edge (pinewood_anew.ts pine: skirts of boughs one over another, each cut in points that hang lower at their tips), in the
 *  colours that wood has round his camp (pinewood_anew.ts DARKPINE), lighter by a tone, or it is lost against it: its root ball about `base`, its crown along `d`; `L` long; `shed` how much of its needles is gone. In whatever solid it is put. */
export function pineInto(b: Solid7, M: Mats, base: V3, d0: V3, L = 118, shed = 0, snapped = false): void {
  const d = norm(d0), x = norm(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), y = cross(d, x), P = (a: number, r: number, k: number): V3 => at3(at3(at3(base, d, k), x, Math.cos(a) * r), y, Math.sin(a) * r);
  const bough = b.stuff({ ramp: ramp7('#12283a', '#1a3c40', '#285a44', '#40804a', '#62a252', '#90be60', '#c8dc86'), gain: 1.5, lift: -0.02 });
  const bark = b.stuff({ ramp: ramp7('#1c1428', '#302234', '#4a3038', '#6a4440', '#86583e', '#a87a56', '#d0a67c'), gain: 1.5, lift: 0.02, paint: (u, v) => (hash(Math.floor(v * 9), Math.floor(u * 14), 16) < 0.3 ? -1 : 0) });
  const soil = b.stuff({ ramp: ramp7('#1e1426', '#33232f', '#4a3236', '#664a40', '#80604a', '#9c7c56', '#c2a274'), gain: 1.5, paint: (u, v) => (hash(Math.floor(u * 9), Math.floor(v * 30), 81) > 0.76 ? 1 : 0) });
  b.loft('ptrunk', bark, along([row(at3(base, d, -4), 6.8), row(at3(base, d, 6), 5), row(at3(base, d, L * 0.5), 3.2), row(at3(base, d, L * 0.96), 0.5)], x, 7), { cap: [true, true] });
  if (snapped) {
    // (broken off over the ground: its flesh in long splinters)
    const flesh = b.stuff({ ramp: ramp7('#5a2a3a', '#8a4a3c', '#b87848', '#dca860', '#f2cc84', '#fce4ac', '#fff6d8'), gain: 1.4, lift: 0.08 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * Math.PI, r = i % 3 ? 4.2 : 1.6, o = P(a, r, 1); b.loft(`psp${i}`, flesh, along([row(o, 1.9), row(P(a, r * 1.05, -4 - 9 * hash(i, 1, 197)), 0.25)], x, 4), { cap: [true, true] }); }
  } else {
    // (its root ball: earth, torn; roots out of it every way)
    b.ball('pball', soil, at3(base, d, -5), mul(x, 13), mul(y, 12), mul(d, 9), 5, 9);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 360 * D + hash(i, 1, 192), r = 15 + 12 * hash(i, 2, 192), o = P(a, 7, -6), m = P(a + 0.15, r * 0.72, -8 - 5 * hash(i, 3, 192)), e = P(a + 0.4 * (hash(i, 4, 192) - 0.5), r, -11 - 12 * hash(i, 5, 192));
      b.loft(`proot${i}`, bark, along([row(o, 2.4), row(m, 1.5), row(e, 0.3)], d, 5), { cap: [true, true] });
      if (i % 3 === 0) b.ball(`pclod${i}`, soil, m, mul(x, 3.6), mul(y, 3.2), mul(d, 3), 3, 6);
    }
  }
  const N = 6, z0 = L * 0.27, c = L - z0, R = 25, col = (n0: V3): V3 => norm(at3(n0, d, 0.5));
  for (let t = 0; t < N; t++) {
    const lo = z0 + (c * 0.9 * t) / N, hi = Math.min(L, lo + (c / N) * 2.1), r = R * (1 - Math.pow(t / N, 1.25) * 0.86) * (0.88 + 0.26 * hash(t, 4, 193)), n = 7 + Math.floor(hash(t, 5, 193) * 3), a0 = hash(t, 6, 193) * 6;
    for (let i = 0; i < n; i++) {
      if (hash(i, t, 194) < shed) continue;
      const a = a0 + (i / n) * Math.PI * 2, w = Math.PI / n, q = r * (0.86 + 0.28 * hash(i, t, 195)), dk = (hash(i, t, 196) - 0.55) * 0.24, top = P(a, 0.6, hi), l1 = P(a - w, r * 0.62, lo + 3), l2 = P(a + w, r * 0.62, lo + 3), rib = P(a, r * 0.74, lo + 4), e = P(a, q * 1.04, lo - c * 0.075), nn = P(a, 1, 0), n0 = sub(nn, at3(base, d, 0));
      const nl = col(at3(n0, sub(l1, l2), 0.02)), nr = col(at3(n0, sub(l2, l1), 0.02)), at = `b${t}${i % 4}`;
      // (a bough: two faces from the trunk to its tip, one lit, one not; under them the skirt's own dark)
      b.tri(at, bough, top, l1, rib, dk, -1, [0, 0, 1, 0, 0, 1], nl); b.tri(at, bough, top, rib, l2, dk, -1, [0, 0, 1, 0, 0, 1], nr);
      b.tri(at, bough, l1, e, rib, dk + 0.05, -1, [0, 0, 1, 0, 0, 1], nl); b.tri(at, bough, rib, e, l2, dk + 0.05, -1, [0, 0, 1, 0, 0, 1], nr);
      b.tri(at, bough, l1, l2, P(a, 1.5, lo + 5), -0.5, -1, [0, 0, 1, 0, 0, 1], mul(d, -1));
    }
  }
}
const big = (b: Solid7): Solid7 => { for (const t of b.tris as unknown as { p: V3[] }[]) t.p = t.p.map((q) => mul(q, CK)); return b; };
/** A pine broken off a little over the ground, `d` the way its crown is (his end); and the stump it leaves. */
export function snappedPine(base: V3, d: V3, shed = 0): Solid7 { const b = new Solid7(); pineInto(b, mats(b), base, d, 118, shed, true); return big(b); }
export function pineStump(): Solid7 {
  const b = new Solid7(), bark = b.stuff({ ramp: ramp7('#1c1428', '#302234', '#4a3038', '#6a4440', '#86583e', '#a87a56', '#d0a67c'), gain: 1.5, lift: 0.02 }), flesh = b.stuff({ ramp: ramp7('#5a2a3a', '#8a4a3c', '#b87848', '#dca860', '#f2cc84', '#fce4ac', '#fff6d8'), gain: 1.4, lift: 0.08 });
  b.loft('stump', bark, along([row([0, 0, 0], 8.5), row([0, 0, 3], 6.4), row([0, 0, 13], 5.4)], [1, 0, 0], 8), { cap: [true, true] });
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; b.loft(`toe${i}`, bark, along([row([Math.cos(a) * 4, Math.sin(a) * 4, 3], 2.6), row([Math.cos(a) * 12, Math.sin(a) * 12, 0.4], 0.8)], [0, 0, 1], 5), { cap: [true, true] }); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i % 3 ? 4 : 1.5; b.loft(`sp${i}`, flesh, along([row([Math.cos(a) * r, Math.sin(a) * r, 11], 2), row([Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 15 + 11 * hash(i, 1, 198)], 0.25)], [1, 0, 0], 4), { cap: [true, true] }); }
  return big(b);
}
/** The tree by itself in the air. */
export function pineSolid(base: V3, d: V3, shed = 0): Solid7 { const b = new Solid7(); pineInto(b, mats(b), base, d, 118, shed); return big(b); }
/** His own tree by itself, standing where he drove it in: roots up. */
export function plantedClub(lean: V3 = [0.12, 0.1, 1]): Solid7 { const b = new Solid7(), d = norm(lean); clubSolid(b, mats(b), mul(d, -CLUB.butt - 7), d); return big(b); }
export { sm, dot };
/** One picture of his, himself or the hill he has made of himself. */
export const shotOf = (fr: CaFrame, view: PaintView, C = CA_CANVAS): Shown => (fr.ball ? paintSolid(hillSolid(fr.ball.roll, fr.ball.squash), view, C) : paintCa(fr, view, C));
