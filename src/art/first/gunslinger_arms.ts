// THE GUNSLINGER'S ARMS (1 January 2027; the owner: “Remember to keep the wands outstretched at arms length. And keep the arms in line with the body straight out.”). An arm of his is never
// placed by its hand: a pose says WHERE THE ARM LOOKS, straight out from the shoulder, and the hand, the elbow and the wand follow: shoulder, elbow, fist and barrel are one line.
//   rAz rEl  the right arm: degrees to his left of the way he faces, degrees over level;  rR how far it is stretched (1: altogether);  rK how far the barrel is kicked up over the arm
//   lAz lEl lR lK  the left one's.     `aimed(pose)` is the pose as art/skeleton.ts has it.
import { GF_BODY as B, GF_REST } from './gunslinger_bones';
import { heading, mul } from '../skeleton';
import type { Bones } from '../skeleton';

export const ARM = B.upperArm + B.foreArm;
/** An arm at the instant of a shot: stretched out, and still a living one: its elbow bent by 12 degrees, never locked. */
export const STRAIGHT = 0.9945;
/** An arm that waits: out before him, its elbow easy, bent by 27 degrees. */
export const EASY = 0.972;
export interface Arms { rAz: number; rEl: number; rR: number; rK: number; lAz: number; lEl: number; lR: number; lK: number }
export type Pose = Omit<Bones, 'rhIn' | 'rhx' | 'rhy' | 'rhz' | 'lhIn' | 'lhx' | 'lhy' | 'lhz' | 'wAz' | 'wEl' | 'pAz' | 'pEl'> & Arms;

export function aimed(p: Pose): Bones {
  const r = mul(heading(p.rAz, p.rEl), ARM * p.rR), l = mul(heading(p.lAz, p.lEl), ARM * p.lR);
  // (a barrel past the upright is the same pistol turned on, not one held upside down)
  const over = (el: number): number => (Math.cos((el * Math.PI) / 180) < 0 ? 180 : 0);
  return { ...p, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], wAz: p.rAz, wEl: p.rEl + p.rK, wRoll: over(p.rEl + p.rK), pAz: p.lAz, pEl: p.lEl + p.lK, draw: over(p.lEl + p.lK) };
}
const { rhIn: _a, rhx: _b, rhy: _c, rhz: _d, lhIn: _e, lhx: _f, lhy: _g, lhz: _h, wAz: _i, wEl: _j, pAz: _k, pEl: _l, ...REST } = GF_REST;
/** HOW HE STANDS: the long line as approved, the weight behind, and both arms straight out ahead of him, aimed a little at the floor, so that from
 * behind his wands are seen beside his hat and never stand over it like two ears; a shot is level. */
export const STANCE: Pose = { ...REST, re: 0, le: 0, rfx: 19, rfy: 1, lfx: -21, lfy: 0.5, lk: 30, lft: 44, px: -3.2, yaw: 22, twist: 10, pitch: -7, bend: -4, rAz: -10, rEl: -18, rR: EASY, rK: 0, lAz: 10, lEl: -19, lR: EASY, lK: 0 };

/** How far apart two ways are, degrees. */
const apart = (a: readonly [number, number], b: readonly [number, number]): number => { const p = heading(a[0], a[1]), q = heading(b[0], b[1]); return (Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))) * 180) / Math.PI; };
/**
 * THE ARMS AS THEY LIVE (the owner, 1 January 2027: “his arms are a little too rigid”): `at(f)` says where they look at picture f; this says how they get there.
 *   an arm that is on its way is bent at the elbow, the more the faster it goes: it flows through a curve, it is no rod turned about the shoulder
 *   the wand comes after the arm by a picture, as a wrist lets it
 *   a hand that waits is never still: it breathes, each in its own time. `still(f)`: 1 at the instant of a shot, when nothing but the line counts, 0 a few pictures off
 */
export function living(at: (f: number) => Pose, f: number, still: (f: number) => number): Bones {
  const p = at(f), a = at(f - 0.8), z = at(f + 0.8), w = at(f - 1.1), loose = 1 - still(f), out = { ...p } as Pose & Record<string, number>, say: Record<string, number> = {};
  (['r', 'l'] as const).forEach((s, n) => {
    const P = p as unknown as Record<string, number>, of = (q: Pose): [number, number] => { const Q = q as unknown as Record<string, number>; return [Q[`${s}Az`], Q[`${s}El`]]; }, went = apart(of(a), of(z)), lag = of(w), on = of(p), far = apart(lag, on), hold = far > 42 ? 42 / far : 1, t = f * 0.21 + n * 2.3;
    out[`${s}R`] = Math.min(P[`${s}R`], P[`${s}R`] - 0.27 * Math.min(1, went / 80) * loose - loose * (0.006 + 0.009 * Math.sin(t)));
    out[`${s}El`] = on[1] + loose * 1.3 * Math.sin(t * 0.8 + 1);
    // (where the wand looks: the arm's way a picture ago, and the wrist's own kick and ease)
    say[`${s}Az`] = on[0] + (lag[0] - on[0]) * hold * loose; say[`${s}El`] = on[1] + (lag[1] - on[1]) * hold * loose + P[`${s}K`] + loose * 2.4 * Math.sin(t * 1.3 + 0.4);
  });
  const q = aimed(out), over = (el: number): number => (Math.cos((el * Math.PI) / 180) < 0 ? 180 : 0);
  return { ...q, wAz: say.rAz, wEl: say.rEl, wRoll: over(say.rEl), pAz: say.lAz, pEl: say.lEl, draw: over(say.lEl) };
}
