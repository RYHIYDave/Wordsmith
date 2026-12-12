// THE INKLING REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026: “Find
// the 10 dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot: act2/inkling2.gd), off until
// his yes.
//
// WHAT WAS WRONG WITH IT (art/inklings.ts): a stick figure on the heroes' bones painted near-black on the dark floor, so that all you
// saw was its pink edge; a body of rods and balls.
//
// THE INKLING (floor 15, the Great Library; its brief of 19 Oct 2026, art/inklings.ts, kept): the Order's ink, spilled across the
// library's floors, got up and walking. Small and hunched, to the knight's hips, reared to his chest. All of it one body of GLOSSY
// BLACK INK, sculpted as one: a heavy hunched back, a lump of a head with no face but two pink eyes, long thin arms hanging to the
// floor, each ending in three long claws, short legs that run down at the feet into a PUDDLE on the floor. Its sheen is what you see
// of it: a cold blue-violet light along every curve of it, wet and bright where the light catches, so that it reads on the library's
// dark floor. Ink forever running down it and dripping off (art/inkling2_art.ts). The enemy's one-pixel pink edge. Nothing cyan.

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];

export const IK_CANVAS = { w: 180, h: 170, ax: 90, ay: 130 } as const;
export const TILE3 = 39.191835884530846;

/** Its ink: black, its sheen a cold blue-violet, wet-bright where the light catches it. */
export const INKR: Ramp = ['#06060c', '#0e0e1a', '#1c1c34', '#3a3a6a', '#8a8ad0'];

/** ITS POSE (its own lengths about the floor point under it). */
export interface IkPose {
  /** Its hips moved; its body leant forward (+); its head raised (+). */
  hip: V3;
  lean: number;
  twist: number;
  headUp: number;
  /** Its claws' middles; how far each hand's claws are spread (0 closed to 1 wide). */
  handL: V3;
  handR: V3;
  spread: number;
  /** Run down into ink (0 standing to 1 a pool on the floor); its pool's size about it. */
  melt: number;
  pool: number;
  eyes: number;
  rimless?: boolean;
}
export const IK_STAND: IkPose = {
  hip: [0, 0, 0],
  lean: 28,
  twist: 0,
  headUp: 10,
  handL: [7, 9.5, 2.5],
  handR: [7, -9.5, 2.5],
  spread: 0.4,
  melt: 0,
  pool: 1,
  eyes: 1,
};
const PIV: V3 = [0, 0, 11];
const SHOULDER: V3 = [1, 6.2, 22.5];
export const ARM_UP = 11.5;
export const ARM_FORE = 12.5;

export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}
/** Its body's turn: a point of its body as it stands, where it is now (leant about its hips, twisted, moved). */
export function trunkOf(Q: IkPose): (q: V3) => V3 {
  const cl = Math.cos(Q.lean * D);
  const sl = Math.sin(Q.lean * D);
  const ct = Math.cos(Q.twist * D);
  const st = Math.sin(Q.twist * D);
  return (q: V3): V3 => {
    const v = sub(q, PIV);
    const f1 = v[0] * cl + v[2] * sl;
    const u1 = -v[0] * sl + v[2] * cl;
    return add(add([f1 * ct - v[1] * st, f1 * st + v[1] * ct, u1], PIV), Q.hip);
  };
}
export function shoulderOf(Q: IkPose, s: number): V3 {
  return trunkOf(Q)([SHOULDER[0], s * SHOULDER[1], SHOULDER[2]]);
}
export const REACH = ARM_UP + ARM_FORE - 0.6;
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len3(ab);
  const dir = mul(ab, 1 / (d || 1));
  d = Math.max(Math.abs(la - lb) + 0.5, Math.min(d, la + lb - 0.3));
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  const perp = norm(sub(hint, mul(dir, dot3(hint, dir))));
  return add(add(a, mul(dir, x)), mul(perp, h));
}
/** Each arm's shoulder, elbow and wrist (its claws' root): its elbows out and back, as a crouched thing's are. */
export function armsOf(Q: IkPose): Record<1 | -1, { top: V3; elbow: V3; hand: V3 }> {
  const out = {} as Record<1 | -1, { top: V3; elbow: V3; hand: V3 }>;
  for (const s of [1, -1] as const) {
    const top = shoulderOf(Q, s);
    const want = s > 0 ? Q.handL : Q.handR;
    const d = sub(want, top);
    const L = len3(d);
    const hand = L <= REACH ? want : add(top, mul(d, REACH / L));
    out[s] = { top, elbow: bend(top, hand, ARM_UP, ARM_FORE, [-0.5, s * 0.8, 0.35]), hand };
  }
  return out;
}

/** THE INKLING at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. */
export function sculptInkling(view: PaintView, pose: Partial<IkPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = IK_CANVAS): Drawn & { at: (p: V3) => [number, number]; eyes: V3[]; claws: V3[]; drips: V3[] } {
  const Q: IkPose = { ...IK_STAND, ...pose };
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const T = trunkOf(Q);
  const m = Q.melt;
  // (run down into ink: everything of it pressed down toward the floor and spread out over it)
  // (pressed down by at most two thirds, and sunk into the floor the rest of the way, so that the floor takes what has run down)
  const melt = (q: V3): V3 => [q[0] * (1 + m * 0.5), q[1] * (1 + m * 0.6), q[2] * (1 - m * 0.66) - m * m * 14];
  const W = (q: V3): V3 => {
    const p = melt(q);
    return P(p[0], p[1], p[2]);
  };
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const more = (x: Record<string, unknown> = {}): Record<string, unknown> => ({ ...x, ...floor });
  const AX = (seg: (q: V3) => V3, at: V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const o = W(seg(at));
    const w = (v: V3): V3 => sub(W(seg(add(at, v))), o);
    return [w([rf, 0, 0]), w([0, rl, 0]), w([0, 0, ru])];
  };
  const ink = sc.mat({
    ramp: INKR,
    crease: 0.5,
    paint: (h: Hit) => {
      // (its sheen: a cold light along its curves, wet-bright where the light catches; ink running down it in streaks)
      const n = h.n;
      const lit = -0.52 * n[0] - 0.62 * n[1] + 0.59 * n[2];
      // (its pool: black, its surface's sheen only a glint at its rim)
      if (h.prim.tag === 'pool') return n[2] > 0.97 ? INKR[1] : lit > 0.5 ? INKR[3] : INKR[2];
      const v = [dot3(h.p, F), dot3(h.p, L), h.p[2]];
      const streak = ((v[0] * 0.9 + v[1] * 1.3) % 3.1 + 3.1) % 3.1 < 0.5;
      if (lit > 0.72) return INKR[4];
      if (lit > 0.5) return streak ? INKR[2] : INKR[3];
      if (h.tone >= 2 && streak) return INKR[1];
      return null;
    },
  });
  const eye = sc.mat({ ramp: FLAME, paint: (h: Hit) => (Q.eyes < 0.05 ? INKR[1] : shadeOf(FLAME, (h.tone >= 2 ? 3.6 : 2.4) + (Q.eyes - 1) * 1.5 - Math.max(0, 1 - Q.eyes) * 3)) });
  void INK;

  // ITS PUDDLE: the ink its feet run down into, on the floor round it
  const pr = 8 * Q.pool * (1 + m * 0.9);
  sc.ell(ink, 'pool', P(1, 0, 0), [mul(F, pr * 1.1), mul(L, pr), [0, 0, 1.4 + m * 1.2]], 1.6, more({ tag: 'pool' }));
  // ITS LEGS: short, running down into the puddle
  for (const s of [1, -1]) {
    const hip = T([-0.5, s * 3.8, 11]);
    const knee: V3 = add(Q.hip, [4.5, s * 4.8, 6.5]);
    const foot: V3 = add([Q.hip[0] * 0.5, 0, 0], [2.5, s * 4.5, 0.8]);
    sc.cone(ink, 'body', W(hip), W(knee), 3.4, 2.6, 2.2, more({ tag: 'leg' }));
    sc.cone(ink, 'body', W(knee), W(foot), 2.6, 3.0, 2.0, more({ tag: 'leg' }));
  }
  // ITS BODY: a heavy hunched back over a narrow belly; a lump of a head thrust forward
  sc.ell(ink, 'body', W(T([0, 0, 12.5])), AX(T, [0, 0, 12.5], 5.2, 5.4, 4.6), 2.4, more({ tag: 'hips' }));
  sc.cone(ink, 'body', W(T([0.5, 0, 14])), W(T([0.5, 0, 21])), 4.6, 5.6, 2.6, more({ tag: 'belly' }));
  sc.ell(ink, 'body', W(T([-0.8, 0, 22.5])), AX(T, [-0.8, 0, 22.5], 6.2, 8.2, 6.0), 2.6, more({ tag: 'back' }));
  // (the head: a lump on a short thick neck, no face but its eyes)
  const hu = Q.headUp * D;
  const neck: V3 = [3, 0, 26];
  const H = (q: V3): V3 => {
    const v = sub(q, neck);
    return T(add(neck, [v[0] * Math.cos(hu) - v[2] * Math.sin(hu), v[1], v[0] * Math.sin(hu) + v[2] * Math.cos(hu)]));
  };
  sc.cone(ink, 'body', W(T([1, 0, 24])), W(H([5, 0, 27.5])), 3.6, 3.2, 2.2, more({ tag: 'neck' }));
  sc.ell(ink, 'head', W(H([6, 0, 28.5])), AX(H, [6, 0, 28.5], 4.4, 3.8, 3.6), 1.6, more({ tag: 'head' }));
  // (ink running down off its brow, its chin: dribbles hanging)
  sc.cone(ink, 'head', W(H([9.4, 0.6, 27])), W(H([10.2, 0.8, 24.6])), 0.9, 0.5, 0.6, more({ tag: 'drip' }));
  const eyes: V3[] = [];
  for (const s of [1, -1]) {
    const e = H([9.6, s * 1.6, 29.4]);
    sc.ell(eye, 'eye', W(e), AX(H, [9.6, s * 1.6, 29.4], 0.6, 1.0, 0.75), 0.1, more());
    eyes.push(melt(e));
  }
  // ITS ARMS: long and thin, its elbows high and out; its hands each three long claws, spread as the pose says
  const claws: V3[] = [];
  const arms = armsOf(Q);
  for (const s of [1, -1] as const) {
    const { top, elbow, hand } = arms[s];
    sc.cone(ink, 'arm' + s, W(top), W(elbow), 2.4, 1.6, 1.6, more({ tag: 'arm' }));
    sc.cone(ink, 'arm' + s, W(elbow), W(hand), 1.6, 1.2, 1.2, more({ tag: 'arm' }));
    sc.ell(ink, 'arm' + s, W(hand), AX((q) => q, hand, 1.9, 1.6, 1.4), 1.0, more({ tag: 'hand' }));
    const fore = norm(sub(hand, elbow));
    const across = norm([-fore[1], fore[0], 0], [0, 1, 0]);
    for (const k of [-1, 0, 1]) {
      const ang = k * (14 + Q.spread * 26) * D;
      const dir = norm(add(mul(fore, Math.cos(ang)), mul(across, Math.sin(ang) * s)));
      const mid = add(hand, mul(dir, 3.4));
      const tip = add(add(mid, mul(dir, 3.2)), [0, 0, -1.6]);
      sc.cone(ink, 'claw' + s, W(add(hand, mul(dir, 0.8))), W(mid), 0.75, 0.55, 0.5, more({ tag: 'claw' }));
      sc.cone(ink, 'claw' + s, W(mid), W(tip), 0.55, 0.12, 0.3, more({ tag: 'claw' }));
      claws.push(melt(tip));
    }
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  return { ...d, at, eyes, claws, drips: [melt(H([10.2, 0.8, 24.4])), ...claws] };
}
