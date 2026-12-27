// HOW THE GLADIATOR DRAWN ANEW STANDS, RUNS AND STANDS IN TOWN (his blows: gladiator_moves.ts). Each is a loop of poses, 30 pictures a second; `gfLoop` steps what is loose on him
// through it until it goes round smoothly, and gives every picture its pose and its cloth.
import { GF_BODY, GF_REST, gfPosed } from './gladiator_bones';
import type { GfArms, GfBones, GfPosed } from './gladiator_bones';
import { GfLoose } from './gladiator';
import type { Loose } from './gladiator';
import type { Painted } from './gladiator_paint';
import { Px } from '../../engine/px';
import type { V3 } from '../skeleton';

const TAU = Math.PI * 2, D = Math.PI / 180;
export interface GfLoop { n: number; at: (picture: number) => GfBones; /** the air over him at a picture (lengths a second) */ wind: (picture: number) => V3 }

/** HE STANDS, 96 pictures: the chest fills, the weight goes from one leg to the other and back, the point of the sword draws a small round, the shield sinks with his breath. */
export const GF_STAND: GfLoop = {
  n: 96,
  at: (i) => {
    const a = (i / 96) * TAU, b = 0.5 - 0.5 * Math.cos(a * 2), w = Math.sin(a), R = GF_REST;
    return {
      ...R, py: R.py + 1.0 * w, px: R.px + 0.3 * w, pz: R.pz + 0.55 * b, roll: R.roll - 1.4 * w, side: R.side + 1.6 * w, bend: R.bend - 2.2 * b, twist: R.twist + 1.5 * w, faceUp: R.faceUp + 1.0 * b,
      lhz: R.lhz + 0.6 * b, lhx: R.lhx - 0.4 * w, sEl: R.sEl + 1.5 * b, rhz: R.rhz + 0.8 * b, rhx: R.rhx + 0.5 * w, wEl: R.wEl + 3 * Math.sin(a + 0.7), wAz: R.wAz + 3 * Math.cos(a + 0.7),
    };
  },
  // (a little air from before him, coming and going)
  wind: (i) => { const a = (i / 96) * TAU; return [-26 - 14 * Math.sin(a), 10 * Math.sin(a * 2 + 1), 0]; },
};

/** So far the floor goes under him in one picture (4.6 tiles a second, as ever), and so many pictures are his two steps. */
export const GF_PACE = 6.01, GF_STRIDE = 18;
const onToes = (p: number): number => GF_BODY.ball * Math.sin(p * D) - GF_BODY.ankle * (1 - Math.cos(p * D)), rolls = (p: number): number => (p > 0 ? GF_BODY.ball * (1 - Math.cos(p * D)) + GF_BODY.ankle * Math.sin(p * D) : 0);
/** A foot on its way: it comes down on the heel, stays on its place while the floor goes back, rolls off over the ball, is drawn up behind and thrown forward. */
function foot(phase: number): { x: number; z: number; p: number } {
  const u = ((phase % 1) + 1) % 1, S = 0.29, goes = GF_PACE * GF_STRIDE, front = 18.5, end = 46;
  const back = front - goes * S + rolls(end);
  if (u < S) { const k = u / S, p = k < 0.2 ? -16 * (1 - k / 0.2) : k < 0.5 ? 0 : end * ((k - 0.5) / 0.5) ** 1.4; return { x: front - goes * u + rolls(p), z: p > 0 ? onToes(p) : -GF_BODY.heel * Math.sin(p * D) * 0.5, p }; }
  const v = (u - S) / (1 - S), m = -goes * (1 - S) * 0.42, s = v * v * (3 - 2 * v);
  const x = (1 - s) * back + (v ** 3 - 2 * v ** 2 + v) * m + s * front + (v ** 3 - v ** 2) * m;
  const p = v < 0.3 ? end + 34 * Math.sin((v / 0.3) * Math.PI * 0.5) : 78 - 94 * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, (v - 0.3) / 0.62)));
  return { x, z: onToes(end) * (1 - v) ** 2 + 12 * Math.sin(Math.PI * v ** 0.72) ** 1.2, p };
}
/** HE RUNS: long strides from the hip, the chest carried before him, the shield at his left shoulder, the sword low at his side, its point always ahead; hips and shoulders work against each other. */
export const GF_RUN: GfLoop = {
  n: GF_STRIDE,
  at: (i) => {
    const u = i / GF_STRIDE, c = Math.cos(u * TAU), s = Math.sin(u * TAU), low = Math.cos((u - 0.14) * 2 * TAU), l = foot(u), r = foot(u + 0.5);
    return {
      ...GF_REST, px: 1.0, py: 0.8 * s, pz: -3.4 - 2.3 * low, yaw: -13 * c, pitch: 20, roll: 2.5 * s, twist: 27 * c, bend: 6, side: -2 * s, hunch: 0, faceTurn: 0, faceUp: 3, faceTilt: 0,
      lfx: l.x, lfy: -2.2, lfz: Math.max(0, l.z), lfp: l.p, lft: 3, lk: 4, rfx: r.x, rfy: 2.2, rfz: Math.max(0, r.z), rfp: r.p, rft: -3, rk: -4,
      lhx: 10 - 4 * c, lhy: 9.5, lhz: -8.5 + 1.2 * low, le: -22, sAz: 36 + 6 * c, sEl: 4,
      rhx: 1.0 + 11 * c, rhy: -10, rhz: -14 + 3.0 * Math.max(0, c) + 1.2 * Math.max(0, -c), re: -14, wAz: -6 + 6 * c, wEl: -10 + 12 * c, wRoll: 0,
    };
  },
  wind: () => [-GF_PACE * 30, 0, 0],
};

/** IN TOWN, 120 pictures: the shield on his back, the sword behind it; one fist on his hip, the weight on one leg, the chin up: he waits to be looked at. */
export const GF_TOWN: GfLoop = {
  n: 120,
  at: (i) => {
    const a = (i / 120) * TAU, b = 0.5 - 0.5 * Math.cos(a * 2), w = Math.sin(a);
    return {
      ...GF_REST, stow: 1, px: 0, py: -2.6 + 0.6 * w, pz: -1.7 + 0.35 * b, yaw: 10, pitch: -2, roll: 5 - 0.8 * w, twist: -14 + w, bend: -6 - 1.6 * b, side: -7 + 0.8 * w, faceTurn: 4 + 12 * Math.sin(a), faceUp: 8 + b, faceTilt: 0,
      lfx: 2.5, lfy: 6, lft: 34, lk: 24, rfx: 0.5, rfy: -2.5, rft: -16, rk: -8,
      rhIn: 0, rhx: 1.5, rhy: -5.5, rhz: -21, re: -52, lhIn: 0, lhx: 2.5 + 0.4 * w, lhy: 5.5, lhz: -25.5 + 0.4 * b, le: -10,
    };
  },
  wind: (i) => [-18 - 10 * Math.sin((i / 120) * TAU), 6, 0],
};

/** Every picture of a loop: his pose, and what is loose on him, which has gone round once or twice before the first of them is taken. */
export function gfLoop(l: GfLoop, arms: GfArms = 'shield'): { p: GfPosed; loose: Loose }[] {
  const ps = Array.from({ length: l.n }, (_, i) => gfPosed(l.at(i), arms)), air = new GfLoose(ps[0]).settle(l.wind(0), 0.8);
  for (let r = 0; r < Math.max(1, Math.ceil(50 / l.n)); r++) for (let i = 1; i <= l.n; i++) air.to(ps[i % l.n], 1 / 30, l.wind(i % l.n));
  return ps.map((p, i) => { if (i) air.to(p, 1 / 30, l.wind(i)); return { p, loose: air.now() }; });
}

/** NO DOT BLINKS: one that is of the same part in three pictures running, and has another colour only in the middle one, keeps the colour it had. `round`: the last picture is followed by the first. */
export function gfCalm(all: readonly Painted[], round = true): Painted[] {
  const n = all.length, at = (i: number): Painted => all[round ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  return all.map((me, i) => {
    const a = at(i - 1), z = at(i + 1), px = new Px(me.px.w, me.px.h), d = px.d;
    d.set(me.px.d);
    if (a !== me && z !== me) for (let k = 0; k < me.part.length; k++) {
      if (me.part[k] < 0 || a.part[k] !== me.part[k] || z.part[k] !== me.part[k]) continue;
      const q = k * 4, p = a.px.d, r = z.px.d;
      if (p[q] === r[q] && p[q + 1] === r[q + 1] && p[q + 2] === r[q + 2]) { d[q] = p[q]; d[q + 1] = p[q + 1]; d[q + 2] = p[q + 2]; }
    }
    return { ...me, px };
  });
}
