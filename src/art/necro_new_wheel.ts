// THE WHEEL OF DRAGON BONE, the new Necromancer's great move (art/necro_new_b.ts, her painter; art/necro_new_moves.ts, her lists). Her dead climb the blade and lock on it rib to rib. The blade is
// a piece of a circle round the place of the haft she holds: so what they build is the rest of that circle, first a hook, then a half moon, at last a whole wheel, wider than she is tall.
// A rib is one large curved bone: a thick head, a broad back, and an end that stands out of the wheel as a claw. A spoke is a long bone of the wing.
import { Solid7, along } from './anew_solid';
import { BONE, D, at3, by, clamp, mixn, sm } from './necro_new_kit';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

/** The wheel's own frame: its middle, the way of the haft, the way its blade stands off it, and out of it. */
export interface Ring { c: V3; u: V3; e: V3; n: V3 }
export const HUB = 0.38, RIM = 60;
export function ringOf(sc: { haft: (k: number) => V3; flat: V3 }): Ring { const u = norm(sub(sc.haft(0.9), sc.haft(0.1))), e = norm(cross(sc.flat, u)); return { c: sc.haft(HUB), u, e, n: cross(u, e) }; }
/** Its pieces: where each has its middle (degrees round the wheel, from the haft's head the way of the blade), and at which of the three steps it is there. */
export const PIECES: readonly { kind: 'rib' | 'spoke'; a: number; step: 1 | 2 | 3 }[] = [
  { kind: 'rib', a: 78, step: 1 }, { kind: 'rib', a: 121, step: 1 },
  { kind: 'rib', a: 164, step: 2 }, { kind: 'rib', a: 207, step: 2 }, { kind: 'spoke', a: 181, step: 2 },
  { kind: 'rib', a: 250, step: 3 }, { kind: 'rib', a: 293, step: 3 }, { kind: 'rib', a: 336, step: 3 }, { kind: 'spoke', a: 241, step: 3 }, { kind: 'spoke', a: 301, step: 3 },
];
/** A bone somewhere: which piece, its middle, the way it runs, and which way is out of the wheel; `s`: how large (1). */
export interface BoneAt { i: number; c: V3; x: V3; y: V3; s?: number }
export function locked(r: Ring, i: number): BoneAt {
  const p = PIECES[i], a = p.a * D, o = add(mul(r.u, Math.cos(a)), mul(r.e, Math.sin(a))), t = add(mul(r.u, -Math.sin(a)), mul(r.e, Math.cos(a)));
  return p.kind === 'rib' ? { i, c: at3(r.c, o, RIM), x: t, y: o } : { i, c: at3(r.c, o, 32), x: o, y: t };
}
/** From one place to another by way of a third, turning as it goes. */
export function between(a: BoneAt, b: BoneAt, k: number, by3?: V3): BoneAt {
  const q = by3 ? add(add(mul(a.c, (1 - k) ** 2), mul(by3, 2 * k * (1 - k))), mul(b.c, k * k)) : lerp3(a.c, b.c, k), x = norm(lerp3(a.x, b.x, k), b.x), y0 = lerp3(a.y, b.y, k), y = norm(sub(y0, mul(x, y0[0] * x[0] + y0[1] * x[1] + y0[2] * x[2])), b.y);
  return { i: b.i, c: q, x, y, s: mixn(a.s ?? 1, b.s ?? 1, k) };
}
/** A bone turned round an axis through its middle, and moved. */
export function flung(b: BoneAt, d: V3, axis: V3, deg: number): BoneAt {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), a = norm(axis), t = (v: V3): V3 => add(add(mul(v, c), mul(cross(a, v), s)), mul(a, (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) * (1 - c)));
  return { i: b.i, c: add(b.c, d), x: t(b.x), y: t(b.y), s: b.s };
}

/** The stuffs of her bones. (They throw no shadow on her: under the wheel she stays who she is.) */
export function boneStuffs(b: Solid7): { bone: number; joint: number } {
  return { bone: b.stuff({ ramp: BONE, gain: 1.45, lift: -0.1, steps: [1, 1, 2, 3, 4, 5, 5], whole: 7, edge: true, glows: true }), joint: b.stuff({ ramp: BONE, gain: 1.2, lift: -0.2, least: 1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 4, glows: true }) };
}
export function drawBone(b: Solid7, at: BoneAt, st: { bone: number; joint: number }): void {
  const S = at.s ?? 1, z = cross(at.x, at.y), p = PIECES[at.i], name = `ring${at.i}`;
  if (p.kind === 'rib') {
    // (it follows the circle; its last third leaves it outward: a claw)
    const half = 24, P = (k: number, out: number): V3 => { const a = (k - 0.5) * 2 * half * D, claw = 14 * clamp((k - 0.58) / 0.42) ** 1.7; return at3(at.c, at.x, (RIM + out + claw) * Math.sin(a) * S, at.y, ((RIM + out + claw) * Math.cos(a) - RIM) * S); };
    const wide = (k: number): number => by(k, [[0, 4.2], [0.08, 5.0], [0.2, 3.9], [0.48, 5.2], [0.8, 3.4], [1, 0.4]]), thick = (k: number): number => by(k, [[0, 3.6], [0.08, 4.0], [0.2, 3.0], [0.48, 3.6], [0.8, 2.5], [1, 0.4]]);
    const rings = [0, 0.08, 0.18, 0.32, 0.5, 0.66, 0.8, 0.92, 1].map((k) => { const w = wide(k) * S, t = thick(k) * S, o = (f: number): V3 => P(k, f * wide(k)); return [o(1), add(o(0.45), mul(z, t)), add(o(-0.6), mul(z, t)), o(-1), add(o(-0.6), mul(z, -t)), add(o(0.45), mul(z, -t))].map((q) => (w ? q : q)); });
    b.loft(name, st.bone, rings, { cap: [true, true], dk: (_i, j) => [0.04, 0.06, -0.16, -0.2, -0.16, 0.0][j] });
    b.loft(`${name}k`, st.joint, along([{ p: P(-0.035, 0), x: 3.2 * S, y: 3.6 * S }, { p: P(0.02, 0), x: 4.2 * S, y: 4.7 * S }], at.y, 6), { cap: [true, true] });
    return;
  }
  const long = 50, P = (k: number): V3 => at3(at.c, at.x, (k - 0.5) * long * S, at.y, 2.2 * Math.sin(k * Math.PI) * S);
  b.loft(name, st.bone, along([[0, 1.8], [0.03, 3.4], [0.09, 3.3], [0.17, 2.0], [0.5, 1.8], [0.83, 2.1], [0.92, 3.5], [0.97, 3.6], [1, 1.9]].map(([k, r]) => ({ p: P(k), x: r * S, y: r * S })), at.y, 6, 30), { cap: [true, true] });
}
void sm;
