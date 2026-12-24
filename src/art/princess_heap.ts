// THE LARGEST HEAP (the Princess's entrance, PRINCESS_INTRO, off): what lies in the middle of the eleven asleep: great white wings closed over one another, long feathers
// laid like roof tiles, the tips of the uppermost crossed over its back: a swan, but far too big. It opens (`o` 0 to 1), wing after wing, and she is in it.
import { PLUME7 } from './princess_anew';
import type { Solid7 } from './anew_solid';
import { hash } from './kit';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const cl = (v: number): number => Math.max(0, Math.min(1, v)), sm = (v: number): number => { const u = cl(v); return u * u * (3 - 2 * u); };
/** Which way it lies: its tail to the picture's left. */
const AX: V3 = [Math.cos(225 * D), Math.sin(225 * D), 0], AY: V3 = [-AX[1], AX[0], 0];
const at = (x: number, y: number, z: number): V3 => add(add(mul(AX, x), mul(AY, y)), [0, 0, z]);
/** One great wing along a line (three points of a bow): two rows of short feathers over the roots of the long ones, each laid over the next. */
function great(b: Solid7, id: string, P: readonly [V3, V3, V3], up: V3, wide: number, m: readonly number[], under: number, seed: number, k = 1): void {
  const p = (u: number): V3 => { const v = 1 - u; return add(add(mul(P[0], v * v), mul(P[1], 2 * u * v)), mul(P[2], u * u)); };
  const fr = (u: number): readonly [V3, V3, V3] => { const w = norm(sub(p(u + 0.03), p(u - 0.03))), s = norm(cross(up, w), AY), n = norm(cross(w, s)); return [w, s, n]; };
  const W = (u: number): number => wide * (0.62 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.62 * u))) * (1 - 0.55 * cl((u - 0.55) / 0.45) ** 1.5) * (0.3 + 0.7 * Math.sqrt(sm(u / 0.24)));
  // [from, how long, how many, how high it lies over the wing]
  for (const [r, [u0, len, n, h]] of ([[0.3, 0.66, 9, 0], [0.15, 0.42, 8, 1.5], [0.0, 0.27, 7, 2.8]] as const).entries()) for (let j = 0; j < n; j++) {
    const q0 = ((j + 0.5) / n) * 2 - 1, L = len * (r ? 0.94 + 0.12 * hash(j, seed, r) : 1 - 0.2 * Math.abs(q0) + 0.05 * hash(j, seed, 9)), lay = 0.32 * (j - n / 2);
    const G = (v: number, e: number): V3 => { const u = u0 + L * v, [, s, nn] = fr(u), w = (W(Math.min(1, u)) / n) * 1.32 * (v > 0.8 ? 1 - 0.85 * ((v - 0.8) / 0.2) ** 2 : 1); const g = add(add(p(u), mul(s, q0 * W(Math.min(1, u)) + e * w)), mul(nn, (h + lay + (e === 0 ? 0.9 : 0)) * k)); return [g[0], g[1], Math.max(0.6, g[2])]; };
    b.loft(`${id}${r}_${j}`, m[(j + r) % m.length], [0, 0.2, 0.45, 0.65, 0.82, 0.93, 1].map((v) => [G(v, -1), G(v, 0), G(v, 1)]), { open: true, back: under, dk: (_i, c) => (c ? -0.19 : 0.05) });
  }
}
/** [round it from its breast, degrees; wide; how far it hangs over the back; when it opens, 0 to 1; its tier] */
const WINGS = [[152, 15, 0.3, 0.42, 0], [-152, 15, 0.3, 0.46, 0], [112, 17, 0.5, 0.36, 0], [-112, 17, 0.5, 0.4, 0], [70, 18, 0.75, 0.28, 0], [-70, 18, 0.75, 0.32, 0], [28, 18, 0.95, 0.2, 0], [-28, 18, 0.95, 0.24, 0], [78, 17, 1.25, 0.08, 1], [-78, 17, 1.25, 0.12, 1], [40, 15, 1.45, 0, 2], [-44, 15, 1.5, 0.03, 2]] as const;
export function heap(b: Solid7, o: number, near: (v: V3) => boolean | null): void {
  const m = [0.2, 0.09].map((v) => b.stuff({ ramp: PLUME7, gain: 1.25, lift: v, edge: true, whole: 2 })), under = b.stuff({ ramp: PLUME7, gain: 0.9, lift: 0.06, whole: 2 });
  if (o < 0.25 && near([0, 0, 1]) !== false) b.ball('down', m[1], at(-2, 0, 11), mul(AX, 38), mul(AY, 24), [0, 0, 19], 9, 24);
  for (const [k, [a, wide, over, late, tier]] of WINGS.entries()) {
    const c = Math.cos(a * D), s = Math.sin(a * D), e = Math.sign(s), rx = 37 - 8 * tier, ry = 22 - 5 * tier, q = sm((o - late) / 0.5), root = at(-c * rx - 3 * (1 - q), s * ry, 5 * (1 - q) + 1 + 9 * tier * (1 - q)), out = norm(at(-c * 1.0, s * 1.15, 0));
    if (near(out) === (o >= 0 ? false : null)) continue;
    // (closed: back along its flank and over, the tips of the uppermost crossed; open: up, out and down on to the grass)
    const shutC = at(-c * rx * 0.45 + 4, s * (ry + 12 - 5 * tier), 21 + 11 * tier), shutE = at(38 + 13 * over + 3 * tier, e * (17 - 15.5 * over), 7 + 13 * over), L = 74 - 8 * tier;
    const openC = add(root, add(mul(out, L * (0.25 + 0.3 * q)), [0, 0, 34 * (1.15 - q)])), openE = add(root, add(mul(out, L * (0.55 + 0.42 * q)), [0, 0, 54 * Math.sin(Math.PI * Math.min(0.97, 0.35 + 0.62 * q)) * (1 - 0.8 * q) + 2]));
    const P = [root, lerp3(shutC, openC, q), lerp3(shutE, openE, sm(q * 1.15))] as const, up = norm(lerp3(norm(at(0, s * 0.9, 0.9)), norm(add(mul(out, -0.35 * (1 - q)), [0, 0, 1])), q));
    great(b, `w${k}_`, P, up, wide * (1 + 0.25 * q), m, under, k);
  }
}
