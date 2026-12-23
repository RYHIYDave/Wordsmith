// THE REST OF HIM, for the Rat King's entrance only (docs/audit/2026-12-23/ratking): rats upon rats, his own (art/rat_king.ts ratBits:
// their size, their fur, their burning eyes), tied by the tails to one great plait. THE BURST: squeezed out of the arch like a cork.
// THE KING: reared up over it, the plait his neck, every face of him turned to you, the small one on the very top.
import type { Ramp } from './kit';
import { hash } from './kit';
import { FLAME } from './mkit';
import { CORD, CORK, SKIN, headOf, ratBits } from './rat_king';
import type { RatPose } from './rat_king';
import type { Bit, Put } from './new_mobs3';
import type { V3 } from './skeleton';
import { Comp, RAD, VIEW, about, add, cross, dot, len, lerp, lerpV, mul, norm, sub } from './ratking_parts';

export const EYE: V3 = norm([0.6124, -0.6124, 0.5]);
/** A rat at `c`, its way `f`, its back toward `u`, looking `look` (a way in the world), its forefeet clawing out if `claw`. */
export function ratAt(c: V3, f0: V3, u0: V3, o: { s: number; look?: V3; gape?: number; tailTo: V3; seed: number; claw?: boolean; feet?: V3[]; bow?: V3 }): RatPose {
  const f = norm(f0);
  const u = norm(sub(u0, mul(f, dot(u0, f))));
  const l = cross(u, f);
  const s = o.s;
  let hy = 0, hp = 0;
  if (o.look) {
    const w = norm(o.look);
    hy = Math.max(-62, Math.min(62, Math.atan2(dot(w, l), dot(w, f)) / RAD));
    hp = Math.max(-40, Math.min(55, Math.asin(Math.max(-1, Math.min(1, dot(w, u)))) / RAD));
  }
  const foot = (x: number, y: number, z: number): V3 => add(add(add(c, mul(f, x * s)), mul(l, y * s)), mul(u, z * s));
  const feet = o.feet ?? (o.claw ? [foot(6.6, 3.0, -1.6), foot(6.2, -3.0, -0.6), foot(-3.2, 3.4, -3.2), foot(-3.2, -3.4, -3.2)] : [foot(4.2, 2.8, -3.6), foot(4.2, -2.8, -3.6), foot(-3.2, 3.2, -3.6), foot(-3.2, -3.2, -3.6)]);
  return { c, f, l, u, s, belly: 1, hy, hp, gape: o.gape ?? 0.3, eyes: 0, feet, tailTo: o.tailTo, tailBow: o.bow ?? [0, 0, -2], gone: 0, king: false, seed: o.seed };
}
/** Its solids, and its eyes burning (each a ball of its own, so that they are seen whatever the picture's fineness). */
export function ratSolids(P: RatPose, id: string, burn = 1, o: { body?: boolean; eyes?: boolean } = {}): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  if (o.body !== false) ratBits(P, put, id, VIEW);
  if (o.eyes === false) return bits;
  const H = headOf(P);
  for (const sd of [1, -1]) {
    const r = 0.78 * P.s;
    put(`e${id}${sd}`, 'eye', { k: 'ball', c: H.p([2.1, sd * 1.35, 0.95]), ax: [mul(H.f, r), mul(H.l, r), mul(H.u, r)], skin: (_u, t) => (burn < 0.6 ? FLAME[1] : t > 2 ? FLAME[3] : FLAME[2]) });
  }
  return bits;
}

/** A thick line through points, and how far round it, at each `q` from 0 to 1. */
interface Core { at: (q: number) => V3 }
const core = (pts: readonly (readonly [number, V3, number])[]): Core => {
  const find = (q: number): [number, number] => { let i = 0; while (i < pts.length - 2 && q > pts[i + 1][0]) i++; const k = (q - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return [i, Math.max(0, Math.min(1, k))]; };
  return {
    at: (q) => { const [i, k] = find(q); const e = k * k * (3 - 2 * k); return lerpV(pts[i][1], pts[i + 1][1], lerp(k, e, 0.4)); },
  };
};
const ringOf = (C: Core, q: number): [V3, V3, V3] => {
  const w = norm(sub(C.at(Math.min(1, q + 0.03)), C.at(Math.max(0, q - 0.03))));
  const a = norm(cross(w, Math.abs(w[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]));
  return [w, a, cross(w, a)];
};
/** THE PLAIT: three ropes of tails wound round one another, each rope of many tails, bound with the Order's black cord. */
export function plait(C: Core, q0: number, q1: number, r: number, turns: number): Bit[] {
  const bits: Bit[] = [];
  const TAILS: Ramp[] = [SKIN, ['#3a2a30', '#5a4248', '#7c5e60', '#9c7a74', '#bb978c'], ['#33262c', '#503a42', '#6e5254', '#8c6c68', '#a88880']];
  const N = 40;
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) {
    const p = (i: number): V3 => {
      const q = lerp(q0, q1, i / N);
      const [, a, b] = ringOf(C, q);
      const w = (i / N) * turns * Math.PI * 2 + (k * Math.PI * 2) / 3;
      const w2 = w * 2.2 + (j * Math.PI) / 2;
      const o = add(mul(a, Math.cos(w) * r * 0.55 + Math.cos(w2) * r * 0.27), mul(b, Math.sin(w) * r * 0.55 + Math.sin(w2) * r * 0.27));
      return add(C.at(q), o);
    };
    for (let i = 0; i < N; i++) bits.push({ part: `pl${k}${j}`, piece: 'tail', shape: { k: 'rod', a: p(i), b: p(i + 1), ra: r * 0.27, rb: r * 0.27, ramp: TAILS[(k + j) % 3].map((_, t, R) => R[Math.max(0, t - (i % 3 === 0 ? 1 : 0))]) as unknown as Ramp } });
  }
  return bits;
}
const bandAt = (C: Core, q: number, r: number, id: string): Bit[] => {
  const [w, a, b] = ringOf(C, q);
  const bits: Bit[] = [];
  for (let m = -1; m <= 1; m++) for (let i = 0; i < 16; i++) {
    const p = (j: number): V3 => add(add(C.at(q), mul(w, m * 2.6)), add(mul(a, Math.cos((j / 16) * Math.PI * 2) * r), mul(b, Math.sin((j / 16) * Math.PI * 2) * r)));
    bits.push({ part: `${id}${m}`, piece: 'cord', shape: { k: 'rod', a: p(i), b: p(i + 1), ra: 1.7, rb: 1.7, ramp: CORD } });
  }
  bits.push({ part: `${id}c`, piece: 'cork', shape: { k: 'ball', c: add(C.at(q), mul(EYE, r)), ax: [[2.6, 0, 0], [0, 2.2, 0], [0, 0, 2.2]], skin: CORK } });
  return bits;
};

const LIGHT: V3 = norm([0.12, -0.6, 0.78]);
interface Lump { c: V3; r: V3 }
const outside = (L: Lump, p: V3): number => Math.hypot((p[0] - L.c[0]) / L.r[0], (p[1] - L.c[1]) / L.r[1], (p[2] - L.c[2]) / L.r[2]);
/** RATS ALL OVER A LUMP OF HIM, tails in, faces out and turned to the hero; none where another lump of him is (`not`). */
function swarmOn(c: Comp, L: Lump, o: { gap: number; s: number; seed: number; hero: V3; tie: V3; not?: Lump[]; low?: number; under?: number; wild: number; out: number; lift?: V3 }): number {
  const R = (L.r[0] + L.r[1] + L.r[2]) / 3;
  const N = Math.round((4 * Math.PI * R * R) / (o.gap * o.gap * 0.86));
  let n = 0;
  for (let i = 0; i < N; i++) {
    const id = o.seed + i;
    const z = 1 - (2 * (i + 0.5)) / N;
    const a = i * 2.39996 + 0.25 * (hash(id, 8, 60) - 0.5);
    const k = Math.sqrt(1 - z * z);
    const w: V3 = [Math.cos(a) * k, Math.sin(a) * k, z];
    const on: V3 = [L.c[0] + w[0] * L.r[0], L.c[1] + w[1] * L.r[1], L.c[2] + w[2] * L.r[2]];
    const nrm = norm([w[0] / L.r[0], w[1] / L.r[1], w[2] / L.r[2]]);
    const facing = dot(nrm, EYE);
    if (facing < -0.3 || (o.not ?? []).some((M) => outside(M, on) < 0.92)) continue;
    const big = hash(id, 12, 60) < 0.14;
    const s = o.s * (big ? 1.4 : 0.82 + 0.36 * hash(id, 2, 60));
    if ((o.low !== undefined && on[2] < o.low) || (o.under !== undefined && nrm[2] < o.under)) continue;
    // (its middle sunk in, its head and its forefeet out of him)
    let p = add(on, mul(nrm, -4.6 * s + (hash(id, 3, 60) - 0.4 + (big ? 0.6 : 0)) * o.out));
    if (p[2] < 4.2 * s) p = [p[0], p[1], 4.2 * s];
    const f = norm(add(add(nrm, mul(o.lift ?? [0, 0, 0.25], 1)), [0.7 * (hash(id, 4, 60) - 0.5), 0.7 * (hash(id, 5, 60) - 0.5), 0.6 * (hash(id, 9, 60) - 0.5)]));
    const up = norm(add([0, 0, 1], mul(nrm, nrm[2] > 0.8 ? -0.9 : 0.1)));
    const wild = big || hash(id, 6, 60) < o.wild;
    const P = ratAt(p, f, up, { s, look: sub(o.hero, p), gape: wild ? 0.7 + 0.3 * hash(id, 7, 60) : 0.15, tailTo: o.tie, seed: id % 17, claw: wild });
    // (the lump's own light and shade, from the upper left as all of him is lit: its underside deep in the dark)
    const lit = 0.42 + 0.78 * Math.max(0, Math.min(1, 0.36 + 0.62 * dot(nrm, LIGHT))) + 0.12 * (hash(id, 11, 60) - 0.5);
    c.add(ratSolids(P, String(id)), { shade: lit });
    n++;
  }
  return n;
}
const dark = (L: Lump, k: number): Bit[] => [{ part: 'in', piece: 'in', shape: { k: 'ball', c: L.c, ax: [[L.r[0] * k, 0, 0], [0, L.r[1] * k, 0], [0, 0, L.r[2] * k]], skin: ['#08060a', '#0c090e', '#110d13', '#171219', '#1c161e'] } }];

/** THE KING, REARED: a heap of rats on the floor, the great plait standing up out of it, and the head of him, rats all over it, bent forward over you. Where the small one stands: `TOP`. */
export const TOP: V3 = [44, 0, 141];
export function kingInto(c: Comp, hero: V3 = [330, -60, 60]): number {
  const base: Lump = { c: [-4, 0, 6], r: [74, 78, 27] };
  const head: Lump = { c: [42, 0, 114], r: [52, 56, 27] };
  const N = core([[0, [4, 0, 20], 15], [0.35, [-4, 0, 52], 15], [0.7, [2, 0, 80], 18], [1, [30, 0, 104], 18]]);
  c.add(dark(base, 0.62)); c.add(dark(head, 0.68));
  c.add(plait(N, 0, 1, 25, 1.7));
  c.add([...bandAt(N, 0.3, 21, 'ba'), ...bandAt(N, 0.58, 21, 'bb')]);
  let n = swarmOn(c, base, { gap: 19, s: 1.95, seed: 1000, hero, tie: N.at(0.05), low: 4, wild: 0.4, out: 8 });
  n += swarmOn(c, head, { gap: 18.5, s: 2.05, seed: 3000, hero, tie: N.at(1), under: -0.4, wild: 0.65, out: 13, lift: [0.4, 0, 0.1] });
  // (some climbing the plait, up to the rest of them)
  for (let i = 0; i < 3; i++) {
    const q = 0.16 + i * 0.17;
    const [w, a, b2] = ringOf(N, q);
    const an = i * 2.4 + 0.6;
    const nr = norm(add(mul(a, Math.cos(an)), mul(b2, Math.sin(an))));
    if (dot(nr, EYE) < 0.1) continue;
    const s = 1.8;
    c.add(ratSolids(ratAt(add(N.at(q), mul(nr, 25 + 3.4 * s)), w, nr, { s, look: sub(hero, N.at(q)), gape: 0.3, tailTo: N.at(Math.max(0, q - 0.2)), seed: i }), `C${i}`), { shade: 0.85 });
  }
  return n;
}
/** THE BURST: the great plug of him out of the arch, wider than it and higher than the wall, jaws first. */
export function burstInto(c: Comp, hero: V3 = [420, -60, 60]): number {
  const neck: Lump = { c: [14, 0, 37], r: [66, 52, 36] };
  const plug: Lump = { c: [98, 0, 74], r: [78, 78, 66] };
  c.add(dark(neck, 0.75)); c.add(dark(plug, 0.76));
  let n = swarmOn(c, neck, { gap: 18, s: 1.95, seed: 5000, hero, tie: [-20, 0, 40], not: [plug], wild: 0.6, out: 6, lift: [0.9, 0, 0.1] });
  n += swarmOn(c, plug, { gap: 19, s: 2.1, seed: 6000, hero, tie: [40, 0, 70], not: [neck], wild: 0.75, out: 13, lift: [0.45, 0, 0.1] });
  return n;
}
/** Rats flung out ahead of him, on the ends of their tails. */
export function leapers(c: Comp): void {
  const L: [V3, V3, number][] = [[[206, -46, 74], [1, -0.5, 0.1], 1], [[180, 64, 100], [0.9, 0.7, 0.35], 2], [[124, -106, 66], [0.4, -1, 0.3], 3], [[202, 20, 24], [1, 0.1, -0.35], 4]];
  for (const [p, w, k] of L) c.add(ratSolids(ratAt(p, w, [0, 0, 1], { s: 2.3, look: [1, -0.4, 0], gape: 1, claw: true, tailTo: [122, 0, 80], bow: [0, 0, 6], seed: k }), `L${k}`));
}
/** WHAT IS BEHIND THE BARS: faces pressed to the iron, eyes over eyes to the crown of the arch. */
export function behindBars(c: Comp, bulge: (y: number, z: number) => number, open = 1): void {
  // (`open`: how many of the eyes are open, 0 none; the first two near the middle)
  const seen = (i: number, y: number, z: number): boolean => open >= 1 || (hash(i, 7, 63) * 0.5 + 0.5 * Math.min(1, Math.hypot(y - 8, z - 27) / 60)) < open;
  const at: [number, number][] = [[-37, 9], [-22, 12], [-7, 10], [8, 12], [23, 9], [38, 12], [-30, 27], [-15, 29], [0, 27], [15, 30], [31, 27], [-23, 46], [-7, 47], [8, 45], [23, 47], [-1, 61]];
  at.forEach(([y, z], i) => {
    const s = 2.15 + 0.4 * hash(i, 1, 61);
    // (its nose through between two bars)
    const p: V3 = [bulge(y, z) - 9.5 * s + 4, y, z];
    const P = ratAt(p, [1, 0.12 * (hash(i, 2, 61) - 0.5), 0.05], [0, 0, 1], { s, look: [1, -0.45 + 0.3 * hash(i, 4, 61), 0.25], gape: i % 3 === 0 ? 0.8 : 0.2, claw: i % 2 === 0, tailTo: [-60, 0, 20], seed: i });
    // (their bodies in the dark, their eyes burning in it)
    c.add(ratSolids(P, `B${i}`, 1, { eyes: false }), { shade: 0.1 + 0.2 * Math.min(1, open * 1.5) });
    if (seen(i, y, z)) c.add(ratSolids(P, `B${i}`, 1, { body: false }));
  });
  for (let i = 0; i < 46; i++) {
    const y = (hash(i, 1, 62) - 0.5) * 108;
    const z = 6 + hash(i, 2, 62) * 62;
    if (z > 34 && Math.hypot(y / 54, (z - 34) / 36) > 0.96) continue;
    if (!seen(i + 100, y, z)) continue;
    const x = bulge(y, z) - 8 - 5 * hash(i, 3, 62);
    const r = 1.0 + 0.7 * hash(i, 4, 62);
    const eye = (sd: number): Bit => ({ part: `x${i}${sd}`, piece: 'eye', shape: { k: 'ball', c: [x, y + sd * 2.6, z], ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: [FLAME[1], FLAME[1], FLAME[2], FLAME[2], FLAME[3]] } });
    c.add([eye(1), eye(-1)]);
  }
}
void about;
