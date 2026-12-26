// THE RANGER'S SIX ANIMALS PAINTED ANEW: what all six are sculpted with (art/companions_anew.ts). On top of the tool the new heroes are
// painted with (art/anew_solid.ts: flat pieces, one light, the figure's own shadow on it): skins over cross sections, limbs, locks of fur,
// and each stuff held to a few clear tones. Numbers and pieces only; which animal is which is not known here.
import { Solid7, along, ramp7 } from './anew_solid';
import type { Lay, RGB, Stuff } from './anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const RAD = Math.PI / 180;
export const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
export const squareTo = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const smooth = (v: number): number => { const c = clamp(v); return c * c * (3 - 2 * c); };
export const mix1 = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Five clear tones a stuff at most, a good step apart: what each of the seven is painted in. */
export const FIVE = [1, 1, 2, 3, 4, 5, 5] as const;
export const FOUR = [1, 1, 2, 2, 4, 5, 5] as const;
/** For what is seen small and must stay one plane. */
export const THREE = [1, 1, 2, 2, 4, 4, 5] as const;

/** A stuff of an animal: its colours, held to few tones, no scrap of one smaller than five dots. */
export function pelt(b: Solid7, ramp: readonly RGB[], o: Partial<Stuff> = {}): number {
  return b.stuff({ ramp, steps: FIVE, whole: 5, lift: 0.04, ...o });
}
/** One of its cross sections: its middle, how wide to a side, how far up and down; `sq`: squarer (above 1) or more pointed at the sides. */
export interface Cut { c: V3; w: number; up: number; dn: number; sq?: number }
/** The points of a cross section in a frame of its own (`L`: its left, `U`: up): from its top round by its left. `jag`: each point's own place moved along `F`. */
export function cutRing(q: Cut, L: V3, U: V3, n: number, F?: V3, jag?: (j: number) => number, turn = 0): V3[] {
  return Array.from({ length: n }, (_, j) => {
    const a = ((j + turn) / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), e = 1 / (q.sq ?? 1);
    const x = Math.sign(sa) * Math.abs(sa) ** e, y = Math.sign(ca) * Math.abs(ca) ** e;
    const p = sum(q.c, mul(L, x * q.w), mul(U, y * (y > 0 ? q.up : q.dn)));
    return F && jag ? add(p, mul(F, jag(j))) : p;
  });
}
/** A limb: rings along its joints, `x` toward `ref`, `y` across. */
export function limb(b: Solid7, name: string, m: number, ps: readonly { p: V3; x: number; y: number; o?: number }[], ref: V3, o: Lay & { n?: number; turn?: number } = {}): void {
  b.loft(name, m, along(ps, ref, o.n ?? 6, o.turn ?? 30), { cap: [true, true], ...o });
}
/** A LOCK OF FUR, a leaf folded along its middle: from its root (`at`, `w` wide along `side`) to its tip (`go`: way and length), its middle standing `up` off. */
export function lock(b: Solid7, name: string, m: number, at: V3, side: V3, w: number, go: V3, up: V3, dk = 0, bend: V3 = [0, 0, 0]): void {
  const l = add(at, mul(side, w)), r = add(at, mul(side, -w)), t = sum(at, go, bend), mR = add(at, up), h = lerp3(at, t, 0.5);
  const hl = sum(h, mul(side, w * 0.8), mul(bend, -0.2)), hr = sum(h, mul(side, -w * 0.8), mul(bend, -0.2)), hm = sum(h, up, mul(bend, -0.2));
  b.quad(name, m, l, hl, hm, mR, dk + 0.02, m);
  b.quad(name, m, mR, hm, hr, r, dk - 0.03, m);
  b.tri(name, m, hl, t, hm, dk + 0.02, m);
  b.tri(name, m, hm, t, hr, dk - 0.03, m);
}
/** A flat piece with a thickness of one edge: a triangle seen from both sides (`back`: the other side's stuff). */
export function flap(b: Solid7, name: string, m: number, p: V3, q: V3, r: V3, back = m, dk = 0): void {
  b.tri(name, m, p, q, r, dk, back);
}
export { Solid7, add, along, cross, dot, len, lerp3, mul, norm, ramp7, sub };
export type { V3, RGB, Stuff };
