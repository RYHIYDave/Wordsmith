// THE WARDEN PAINTED ANEW: HIS HANDS ON THE HAMMER (art/warden_anew.ts). His three holds, and the CHANGES OF GRIP between them, each one seen: the left hand
// takes the haft below the right; the right opens, turns over, closes again; only then the weight goes over.
//   ABOVE   (planted, leaned on) thumb toward the head      UNDER  (dragged) thumb forward, away from the head      BOTH  (swung) both thumbs toward the head
import { MAUL, wardenJoints } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import { D, E, STAND, SWING_BASE, TILE, WD_SPEED, clamp01, keyed, lowOf, mix, posed, smooth, walkRaw } from './warden2_moves';
import type { Key, Mv } from './warden2_moves';
import { turn } from './warden_anew';
import type { WnPose } from './warden_anew';

/** The most a man turns his forearm, either way, his hand closed on something; and with it open. */
export const MOST = 95;
export const MOST_OPEN = 110;

const haftOf = (th: number, az: number): V3 => [Math.cos(az * D) * Math.cos(th * D), Math.sin(az * D) * Math.cos(th * D), Math.sin(th * D)];
/** The hammer lying or standing on the floor, its head over (x, y): his fist where that has the haft, `g` from its butt. */
export function lay(x: number, y: number, th: number, az: number, g = 3, up = 0): Partial<Mv> {
  const h = haftOf(th, az), r = MAUL - g, z = -lowOf({ ...STAND, th, az, gripR: g, grip: [0, 0, 0] });
  return { grip: E(x - h[0] * r, y - h[1] * r, z + up), th, az, gripR: g };
}
const lies = (q: Mv): number => { let [best, d] = [200, 1e9]; for (let t = 180; t < 262; t += 0.5) { const e = Math.abs(lowOf({ ...q, th: t })); if (e < d) { d = e; best = t; } } return best; };

/** DRAGGED, he standing: the arm long and nearly straight behind him, the shoulder pulled down and back, the fist round the very end of the haft. */
export const HANG: Mv = (() => {
  const q: Mv = { ...SWING_BASE, hip: E(4, 2, -7), lean: 26, hipLean: 9, twist: -20, hipTwist: -5, roll: -9, hipRoll: -3, headUp: 0, headTurn: 0, footL: E(16, 18, 7), footR: E(-11, -17, 7), shR: E(-7, -2, -7), shL: E(4, 0, 2), elbowR: E(-0.7, -0.35, -0.8), handL: E(28, 34, 56), elbowL: E(-0.8, 1, -0.1), grip: E(-33, -42, 37), gripR: 3, th: 195, az: 3, heat: 0.34 };
  return { ...q, th: lies(q) };
})();

/** One picture's hands, as a list says them: his right on the haft (`side` 1 thumb toward the head, -1 away), or between the two (`k` 0 to 1), `g0` and
 *  `g1` from the butt, `out` the way it comes off the haft; `gl`: his left on it so far from the butt, `at` how far on its way there (0 to 1). */
export interface Hands { side: 1 | -1; k?: number; g0?: number; g1?: number; out?: V3; gl?: number; at?: number }

/** HIS ELBOWS through a list, each where his arm lets it be: round the line from shoulder to fist, the forearm turned no further than a man's, never up beside
 *  his ear while the fist is low, near where the pose has it, and going on smoothly from picture to picture. `turned`: the forearm's turn at each. */
export function elbows(ps: WnPose[], s: 1 | -1, thumb: (f: number) => V3 | null): number[] {
  const G = Array.from({ length: 72 }, (_, i) => i * 5);
  const F = ps.map((p, f) => {
    const J = wardenJoints(p), { top, elbow, fist } = J.arm[s], ax = norm(sub(fist, top)), c = add(top, mul(ax, dot(sub(elbow, top), ax))), h = len(sub(elbow, c)), o = J.chest.at([0, 0, 0]), e0 = norm(sub(elbow, c), [0, 0, -1]), tw = thumb(f);
    return G.map((g) => {
      const e = turn(e0, ax, g), el = add(c, mul(e, h)), back = J.chest.back(add(o, e)), t = tw ? turnOf(top, el, fist, tw, s) : 0;
      const up = fist[2] < top[2] + 6 ? Math.max(0, e[2] - 0.15) * 110 : 0, inward = Math.max(0, -s * back[1] - 0.15) * 70, off = Math.min(g, 360 - g);
      return { el: sub(el, top), back, t, cost: Math.max(0, Math.abs(t) - (MOST - 5)) * 7 + Math.abs(t) * 0.12 + off * 0.3 + up + inward };
    });
  });
  const best = [F[0].map((q) => q.cost)], from: number[][] = [];
  for (let f = 1; f < F.length; f++) {
    const at: number[] = [], tw = thumb(f);
    best.push(F[f].map((q, i) => { let m = 1e9; F[f - 1].forEach((w, j) => { const d = len(sub(q.el, w.el)), dt = tw && thumb(f - 1) ? Math.abs(q.t - w.t) : 0, v = best[f - 1][j] + (d > 3 ? (d - 3) ** 2 * 1.6 : 0) + Math.max(0, Math.min(dt, 360 - dt) - 25) * 0.8; if (v < m) { m = v; at[i] = j; } }); return m + q.cost; }));
    from.push(at);
  }
  let i = best[F.length - 1].indexOf(Math.min(...best[F.length - 1]));
  const out: number[] = [];
  for (let f = F.length - 1; f >= 0; f--) { const q = F[f][i]; ps[f] = { ...ps[f], [s > 0 ? 'elbowL' : 'elbowR']: q.back }; out[f] = q.t; if (f) i = from[f - 1][i]; }
  return out;
}
/** How far a forearm is turned (warden_anew.ts turnedOf), by its points. */
function turnOf(top: V3, el: V3, fist: V3, tw: V3, s: number): number {
  const a = norm(sub(fist, el)), e = norm(sub(el, lerp3(top, fist, 0.5))), square = (v: V3): V3 => norm(sub(v, mul(a, dot(v, a)))), t0 = square(mul(e, -1)), t = square(tw);
  return (Math.atan2(dot(cross(t0, t), a), dot(t0, t)) / D) * (s < 0 ? -1 : 1);
}
/** His thumb, the forearm turned `t` degrees. */
export function thumbAt(p: WnPose, s: 1 | -1, t: number): V3 {
  const { top, elbow, fist } = wardenJoints(p).arm[s], a = norm(sub(fist, elbow)), w = mul(norm(sub(elbow, lerp3(top, fist, 0.5))), -1);
  return turn(norm(sub(w, mul(a, dot(a, w)))), a, t * (s < 0 ? -1 : 1));
}
/** A LIST of `n` pictures, whole: where his body and the hammer are (`body`) and what his hands do (`hands`). */
export function listed(n: number, body: (f: number) => Mv, hands: (f: number) => Hands): WnPose[] {
  const H = Array.from({ length: n }, (_, f) => hands(f));
  const ps = H.map((h, f): WnPose => {
    let p: WnPose = posed(body(f));
    const butt = sub(p.grip, mul(p.haft, p.gripR)), on = (g: number): V3 => add(butt, mul(p.haft, g)), k = h.k ?? 0;
    if (h.gl !== undefined) {
      // (as near where it is told as his arm comes to it, up toward the right)
      const top = wardenJoints(p).arm[1].top, a = clamp01(h.at ?? 1);
      let g = h.gl;
      while (g > 10 && len(sub(on(g), top)) > 53) g -= 0.5;
      p = { ...p, two: 0, handL: lerp3(p.handL, on(g), a), openL: a < 1 ? 1 : 0, ...(a >= 1 ? { handLWay: p.haft } : { thumbL: p.haft }) };
    }
    if (k > 0 && k < 1) { const u = smooth(k), off = Math.sin(Math.PI * k) ** 0.7; p = { ...p, handR: add(lerp3(on(h.g0 ?? p.gripR), on(h.g1 ?? p.gripR), u), mul(norm(h.out ?? E(0, -1, 0)), 19 * off)), openR: Math.min(1, off * 1.5) }; }
    else p = { ...p, thumbR: mul(p.haft, h.side) };
    // (a hand's breadth short of it, the shoulder gives)
    for (let i = 0; i < 4; i++) for (const sd of [1, -1] as const) {
      const A = wardenJoints(p).arm[sd], miss = sub(A.want, A.fist), key = sd > 0 ? 'shL' : 'shR';
      if (len(miss) > 0.3 && len(miss) < 6) p = { ...p, [key]: add(p[key], miss) };
    }
    return p;
  });
  const open = (f: number): boolean => (H[f].k ?? 0) > 0 && (H[f].k ?? 0) < 1;
  const t = elbows(ps, -1, (f) => (open(f) ? null : ps[f].thumbR as V3));
  elbows(ps, 1, (f) => (ps[f].handLWay ? (ps[f].haft as V3) : null));
  // (open, it turns over evenly from what it was to what it will be)
  for (let f = 0; f < n; f++) if (open(f)) {
    let [a, c] = [f, f];
    while (a > 0 && open(a)) a--;
    while (c < n - 1 && open(c)) c++;
    ps[f] = { ...ps[f], thumbR: thumbAt(ps[f], -1, t[a] + (t[c] - t[a]) * smooth(H[f].k as number)) };
  }
  return ps;
}

const V = WD_SPEED * TILE;
// =================================================================================================
// STANDING TO DRAGGED, he walking all the while: 28 pictures, 30 a second (art/warden2_holds.ts `take`: the hammer's own way is as it was)
export const TAKE_N = 28;
const takeBody = keyed([
  [0, {}, 'lin'],
  // (he bows and turns over it as he goes, the haft drawn in to him, his left hand down to it)
  [3, { hip: E(2, -4, -6), lean: 28, hipLean: 11, twist: -34, hipTwist: -14, roll: -6, headUp: -4, shL: E(10, -7, -4), shR: E(1, 0, 2), elbowL: E(-0.4, 0.8, -0.8), heat: 0.33 }, 'out'],
  [10, { hip: E(-2, -5, -10), lean: 34, hipLean: 13, twist: -52, hipTwist: -20, roll: -10, shR: E(-3, -2, -2) }, 'io'],
  [15, { hip: E(4, 0, -9), lean: 34, hipLean: 13, twist: -34, hipTwist: -10, roll: -9, shR: E(-7, -2, -6), handL: E(26, 20, 52) }, 'io'],
  // (it goes over: his arm is pulled long, and his back down with it)
  [22, { hip: E(2, -1, -13), lean: 27, hipLean: 8, twist: -30, roll: -15, headUp: 4, shR: E(-8, -2, -9), handL: E(14, 42, 62), elbowL: E(-0.7, 1, 0), heat: 0.5 }, 'in'],
  [28, { ...HANG }, 'io'],
], SWING_BASE);
/** One picture of it, and his hands. */
function takeRaw(f: number): Mv {
  const w = walkRaw(9 + f / 2), s = smooth(clamp01(f / 7)), b = mix(takeBody(f), { ...HANG, hip: E(HANG.hip[0], w.hip[1], w.hip[2]), handL: w.handL }, smooth(clamp01((f - 23) / 5)));
  const q: Mv = { ...b, footL: lerp3(STAND.footL, w.footL, s), footR: lerp3(STAND.footR, w.footR, s), toeL: w.toeL * s, toeR: w.toeR * s, outL: STAND.outL + (w.outL - STAND.outL) * s, outR: STAND.outR + (w.outR - STAND.outR) * s, wave: w.wave };
  // (the head stays where it stood, till it lies as far behind him as he drags it)
  const h = haftOf(HANG.th, HANG.az), bx = HANG.grip[0] + h[0] * (MAUL - 3), x = Math.max(bx, 15 - V * (f / 30));
  const th = f < 6 ? 270 - 25 * smooth(f / 6) : f < 17 ? 245 - 7 * ((f - 6) / 11) : 238 - (238 - HANG.th) * clamp01((f - 17) / 5) ** 1.7;
  const az = f < 6 ? 34 * smooth(f / 6) : f < 11 ? 34 : 34 + (HANG.az - 34) * smooth(clamp01((f - 11) / 9));
  return { ...q, ...lay(x, -47 + 2 * clamp01(f / 24), f >= 22 ? HANG.th : th, az, 5 - 2 * clamp01((f - 3) / 7), f === 23 ? 1.4 : 0) };
}
// (left to the haft by the 3rd; the right off it, over, and on again from the 4th to the 11th; the left away from the 13th)
export const TAKE = listed(TAKE_N, takeRaw, (f) => ({ side: f < 11 ? 1 : -1, k: f > 3 && f < 11 ? (f - 3) / 8 : 0, g0: 5, g1: 3, out: E(0.85, -0.9, -0.15), gl: f >= 1 && f < 17 ? 22 : undefined, at: f < 3 ? smooth(f / 3) : f > 12 ? 1 - smooth((f - 12) / 5) : 1 }));

// =================================================================================================
// DRAGGED TO LEANED ON: 40 pictures, 30 a second
export const SET_N = 40;
const BX = HANG.grip[0] + haftOf(HANG.th, HANG.az)[0] * (MAUL - 3), BY = HANG.grip[1] + haftOf(HANG.th, HANG.az)[1] * (MAUL - 3);
const setKeys: Key[] = [
  [0, { ...HANG }, 'lin'],
  // (he stops; it slides on a hand's width by itself)
  [5, { hip: E(-3, 0, -8), lean: 17, hipLean: 4, twist: -24, roll: -8, headUp: 2, ...lay(BX + 10, BY, HANG.th + 2, 3) }, 'out'],
  // (he bends to it and hauls, one hand still, his legs and his back in it)
  [9, { hip: E(-4, -3, -15), lean: 30, hipLean: 11, twist: -36, hipTwist: -13, roll: -8, headUp: -4, handL: E(24, 8, 58), elbowL: E(-0.3, 1, 0), ...lay(BX + 17, BY - 2, HANG.th + 6, 3) }, 'io'],
  [15, { hip: E(5, 0, -10), lean: 27, hipLean: 10, twist: -30, hipTwist: -9, roll: -4, handL: E(38, -10, 58), shR: E(-2, 0, -2), shL: E(9, -4, 0), ...lay(-18, -54, 217, 22, 4) }, 'io'],
  // (his left takes the haft below; between them it comes upright)
  [20, { hip: E(5, 1, -6), lean: 20, hipLean: 7, twist: -26, roll: -1, shL: E(10, -4, -2), shR: E(3, 0, 1), elbowL: E(-0.5, 0.9, -0.6), ...lay(18, -54, 238, 40, 4) }, 'io'],
  [26, { hip: E(6, -1, -2), lean: 12, hipLean: 4, twist: -22, roll: -1, headUp: 0, shR: E(6, 0, 4), ...lay(46, -35, 263, 24, 5) }, 'io'],
  [30, { ...lay(48, -31, 270, 0, 5) }, 'io'],
  // (and his weight down onto it, last)
  [34, { hip: E(11, -1, -15), lean: 19, hipLean: 8, headUp: 4, headTurn: -8, shR: E(7, -1, 5), shL: E(9, -3, 3), breath: 1 }, 'io'],
  [37, { hip: E(5, 0, -5), lean: 16, hipLean: 5, twist: -8, hipTwist: 0, headTurn: 0, handL: E(44, 6, 66), shL: E(3, 0, 1), shR: E(3, 0, 3), elbowL: E(-0.6, 1, -0.2), footL: E(8, 18, 8.5), ...lay(30, -47, 270, 0, 5) }, 'io'],
  [SET_N - 1, { ...SWING_BASE }, 'io'],
];
const setRaw = keyed(setKeys, HANG);
// (the left on it from the 16th; the right off, over, and on again from above, from the 19th to the 28th)
export const SET = listed(SET_N, (f) => { const q = setRaw(f); return { ...q, grip: E(q.grip[0], q.grip[1], q.grip[2] - lowOf(q)) }; }, (f) => ({ side: f < 28 ? -1 : 1, k: f > 18 && f < 28 ? (f - 18) / 10 : 0, g0: 4, g1: 5, out: E(0.6, -1, 0.15), gl: f >= 12 && f < 37 ? (f < 29 ? 26 : 26 - 14 * smooth((f - 29) / 4)) : undefined, at: f < 17 ? smooth((f - 12) / 5) : f > 34 ? 1 - smooth((f - 34) / 3) : 1 }));

// =================================================================================================
// OUT OF THE DRAG INTO THE SWING: 13 pictures, then the swing's own fourteenth
export const HEAVE_N = 13;
const heaveRaw = keyed([
  [0, {}, 'lin'],
  // (he sinks, turns back to it and draws the haft up along his side, the head still on the floor behind him; his left comes across to it)
  [4, { hip: E(-8, -5, -17), lean: 28, hipLean: 11, twist: -66, hipTwist: -30, roll: -9, headUp: 4, headTurn: 14, shL: E(12, -11, -4), shR: E(-4, 0, -2), elbowL: E(-0.3, 0.8, -0.8), heat: 0.5, ...lay(BX + 42, BY - 4, 231, 26, 3) }, 'io'],
  // (and tears it off the floor, legs and back first; the right turning over on the way up)
  [9, { hip: E(-7, -2, -9), lean: 12, hipLean: 4, twist: -52, hipTwist: -26, roll: -2, headUp: 0, headTurn: 12, grip: E(-12, -26, 88), th: 208, az: 14, gripR: 4, shR: E(-1, 0, 4), shL: E(8, -5, 3), footR: E(-20, -18, 11), toeR: 8, outR: -38, heat: 0.65 }, 'in'],
  [13, { hip: E(-9, -2, -6), lean: -8, hipLean: -5, twist: -34, hipTwist: -20, headTurn: 8, grip: E(-18, -18, 109), th: 202, az: 10, gripR: 5, shL: E(6, -4, 6), shR: E(0, 1, 6), footR: E(-26, -19, 7), toeR: 0, heat: 0.8 }, 'lin'],
], HANG);
export const HEAVE = listed(HEAVE_N, heaveRaw, (f) => ({ side: f < 11 ? -1 : 1, k: f > 4 && f < 11 ? (f - 4) / 7 : 0, g0: 3, g1: 5, out: E(0.35, -1, -0.35), gl: f >= 1 ? 22 : undefined, at: smooth(clamp01(f / 4)) }));
/** One picture by itself: his hands as `h` says, his elbows where a man's would be. */
export const one = (q: Mv, h: Hands): WnPose => listed(1, () => q, () => h)[0];
