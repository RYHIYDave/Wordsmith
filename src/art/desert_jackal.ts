// THE JACKALS OF THE OPEN DUNES (small, in big packs): creatures of this desert and of no kennel. A starved thing on stilts: hide bare
// and tight over its ribs and hips, the colour of dry clay and cracked like old mud; its shoulders a hump well above its rump, its head
// slung low before them; a fox's thin muzzle that never closes over its teeth; ears as long as its head, torn; a stiff dark crest of
// bristles down its spine and nowhere else; a bare rat's tail. (NO SADDLE, NO DARK LEGS, NO BRUSH: drawn so first, it was a sheepdog.)
// Its paws are set by the pose and each leg bent to reach its own, so that they grip the floor.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw, onCone } from '../dev/sculpt';
import type { Cone, Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, clamp01, crack, easeIn, easeOut, hash, keyed, lerp, linear, mod, planted, reach, seg, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Seg } from './desert_kit';

export const JK_CANVAS: Canvas = { w: 240, h: 210, ax: 120, ay: 140 };
const CLAY: Ramp = ['#38223a', '#744c56', '#b08674', '#e2bc9e', '#fae6cc'];
const BRISTLE: Ramp = ['#0c0814', '#181020', '#281c30', '#42324a', '#6a5870'];
const FANG: Ramp = ['#8a7a6a', '#c4b8a0', '#f0e8d0', '#ffffff', '#ffffff'];
const MAW: Ramp = ['#2a0614', '#3e0a1c', '#5e142a', '#8a2438', '#b83a4a'];

export interface JkPose {
  /** Its body moved, pitched nose down (+), leant, twisted (degrees); its back's middle arched up; drawn out (1 as it stands). */
  at: V3;
  pitch: number;
  roll: number;
  twist: number;
  arch: number;
  long: number;
  /** Its neck and head: bowed (+ down), turned; its jaws open 0 to 1; its ears laid back 0 to 1; its tail's lift (degrees). */
  neck: number;
  turn: number;
  gape: number;
  ears: number;
  tail: number;
  /** Its paws: fore left, fore right, hind left, hind right. */
  paws: readonly [V3, V3, V3, V3];
  /** All of it turned about up (a turn in the air) and fallen over onto its right side (degrees); its eyes out (0 to 1). */
  spin: number;
  fall: number;
  /** Its bristles stood on end (0 to 1). */
  mane: number;
  dead: number;
}
export const JK_STAND: JkPose = {
  at: [0, 0, 0], pitch: 0, roll: 0, twist: 0, arch: 0, long: 1, neck: 26, turn: 0, gape: 0.22, ears: 0.1, tail: -58,
  paws: [[13, 3, 1.1], [7, -3, 1.1], [-14, 3, 1.1], [-19, -3, 1.1]], spin: 0, fall: 0, mane: 0, dead: 0,
};
const PIV: V3 = [0, 0, 26];
const L_FORE = [12.6, 14] as const;
const L_HIND = [11, 14.4] as const;
function parts(Q: JkPose): { whole: Seg; T: Seg; H: Seg; J: Seg; h0: number } {
  const whole = seg([0, -4, 0], 0, -Q.fall, Q.spin);
  const T = seg(PIV, Q.pitch, Q.roll, Q.twist, Q.at);
  const H = seg([11 * Q.long, 0, 31.5], Q.neck, 0, Q.turn, [0, 0, 0], T);
  const h0 = 22 * Q.long;
  return { whole, T, H, J: seg([h0 + 0.4, 0, 29.4], Q.gape * 44 + 3, 0, 0, [0, 0, 0], H), h0 };
}
/** Where its legs are at a pose: root, joint, paw. */
export function jkLegs(Q: JkPose): { root: V3; mid: V3; to: V3 }[] {
  const { T } = parts(Q);
  return Q.paws.map((paw, i) => {
    const s = i % 2 ? -1 : 1;
    const fore = i < 2;
    const root = T.to(fore ? [9 * Q.long, s * 2.5, 25.6] : [-12.4 * Q.long, s * 2.6, 22]);
    const [a, b] = fore ? L_FORE : L_HIND;
    const to = reach(root, paw, a + b - 0.3);
    return { root, to, mid: bend(root, to, a, b, fore ? [-1, 0, 0.1] : [1, 0, 0.25]) };
  });
}
/** Its paws as they are drawn, turned and thrown over with all of it. */
export const jkPaws = (Q: JkPose): V3[] => { const { whole } = parts(Q); return jkLegs(Q).map((l) => whole.to(l.to)); };
/** The middle of its jaws and of its chest. */
export const jkJaws = (Q: JkPose): V3 => { const p = parts(Q); return p.whole.to(p.H.to([p.h0 + 11, 0, 28.6])); };
export const jkChest = (Q: JkPose): V3 => { const p = parts(Q); return p.whole.to(p.T.to([6, 0, 27])); };

export function jackal(yaw: number, pose: Partial<JkPose> = {}, C: Canvas = JK_CANVAS): Drawn {
  const Q = { ...JK_STAND, ...pose };
  const g = new Fig(yaw);
  const { whole, T, H, J, h0 } = parts(Q);
  g.whole = whole;
  const k = Q.long;
  const clay = g.sc.mat({
    ramp: CLAY,
    crease: 0.34,
    paint: (h: Hit) => {
      const tag = h.prim.tag ?? '';
      if (tag === 'leg') {
        const c = h.prim as Cone;
        const { t } = onCone(c, h.p, [0, 0, 1]);
        return mod(t * 3 + c.ra, 1.5) < 0.16 ? shadeOf(CLAY, h.tone - 1.6) : null;
      }
      const q = (tag === 'head' ? H : T).back(g.own(h));
      // (its ribs, standing out under the hide)
      if (tag === 'chest' && q[0] < 9 && q[0] > -5 && q[2] < 31 && mod(q[0] + (q[2] - 24) * 0.4, 2.8) < 1.05) return shadeOf(CLAY, h.tone - 1.7);
      if (crack(q, tag === 'head' ? 3.6 : 5.2) < 0.55) return shadeOf(CLAY, h.tone - 1.9);
      return null;
    },
  });
  const bristle = g.sc.mat({ ramp: BRISTLE });
  const inner = g.sc.mat({ ramp: ['#2c1428', '#4a2034', '#6e3040', '#94484c', '#b46458'] });
  const maw = g.sc.mat({ ramp: MAW });
  const fang = g.sc.mat({ ramp: FANG, crease: 0 });
  const eye = g.sc.mat({ ramp: FLAME, paint: () => (Q.dead > 0.5 ? BRISTLE[1] : FLAME[3]) });

  // ITS BODY: a thin deep keel of a chest slung from a hump of shoulder, next to no waist, the bones of its hips standing out
  g.ell(clay, 'body', [6.5 * k, 0, 26.4], [7.4 * k, 3.3, 6.4], 1.8, 'chest', T);
  g.cone(clay, 'body', [9 * k, 0, 32], [-1.5 * k, 0, 28.2 + Q.arch], 3.0, 2.3, 1.8, 'back', T);
  g.cone(clay, 'body', [-1.5 * k, 0, 28.2 + Q.arch], [-12 * k, 0, 24], 2.3, 2.5, 1.8, 'back', T);
  g.ell(clay, 'body', [-12.6 * k, 0, 23], [3.6, 2.6, 3.4], 1.4, 'rump', T);
  for (const s of [1, -1]) {
    g.cone(clay, 'body', [8 * k, s * 1.8, 34], [9.4 * k, s * 2.9, 25], 1.9, 1.7, 1.2, 'shoulder', T);
    g.cone(clay, 'body', [-10 * k, s * 1.9, 26.6], [-13.4 * k, s * 2.6, 23], 1.2, 1.7, 0.8, 'hip', T);
  }
  // THE CREST: stiff, dark, tallest over the shoulders, down the spine alone
  for (let i = 0; i < 12; i++) {
    const f = (13 - i * 2.35) * k;
    const u = i < 3 ? 32.6 + i * 0.6 : lerp(34, 25.4, (i - 2) / 9) + (Q.arch * Math.max(0, 1 - Math.abs(f + 1.5) / 11));
    const tall = 9.6 - Math.abs(i - 2.5) * 0.75 + (hash(i, 1, 4) - 0.5) * 2;
    g.cone(bristle, 'crest', [f, 0, u - 0.6], [f - 2.6 - Q.ears * 2.5 * (1 - Q.mane), (hash(i, 2, 4) - 0.5) * 1.6, u + tall * (1 - Q.ears * 0.25 * (1 - Q.mane) + Q.mane * 0.55)], 1.05, 0.22, 0.3, undefined, T);
  }
  // ITS NECK, ITS HEAD: thin, slung low; a needle of a muzzle, its lips drawn back off its teeth
  g.cone(clay, 'body', [9 * k, 0, 31], [18.5 * k, 0, 31], 3.0, 2.0, 1.4, 'head', H);
  g.ell(clay, 'head', [h0, 0, 31.2], [3.8, 2.8, 2.8], 1, 'head', H);
  g.cone(clay, 'head', [h0 + 2, 0, 31], [h0 + 12.6, 0, 29.6], 1.75, 0.75, 0.9, 'head', H);
  g.ell(bristle, 'nose', [h0 + 13.2, 0, 29.9], [0.8, 0.8, 0.7], 0.1, undefined, H);
  g.cone(clay, 'jaw', [h0 + 0.6, 0, 28.6], [h0 + 11, 0, 28.4], 1.15, 0.5, 0.4, 'head', J);
  if (Q.gape > 0.3) g.cone(maw, 'maw', [h0 + 1, 0, 29.6 - Q.gape], [h0 + 7, 0, 29 - Q.gape * 2.4], 1.2 + Q.gape * 0.6, 0.7, 0.2, undefined, H);
  for (const s of [1, -1]) {
    for (const [f, l] of [[12, 2.9], [9.6, 1.7], [7.4, 1.9], [5.2, 1.5]] as const) g.cone(fang, 'fang', [h0 + f, s * (1.5 - f * 0.06), 29.4], [h0 + f + 0.2, s * (1.5 - f * 0.06), 29 - l], 0.6, 0.15, 0.05, undefined, H);
    for (const [f, l] of [[10.6, 2.6], [8, 1.6], [6, 1.5]] as const) g.cone(fang, 'fangj', [h0 + f, s * (1.4 - f * 0.06), 28.6], [h0 + f, s * (1.4 - f * 0.06), 29 + l], 0.55, 0.15, 0.05, undefined, J);
    // ITS EARS: as long as its head, narrow, torn along the back edge
    const E = seg([h0 - 1.6, s * 1.6, 32.6], -20 - Q.ears * 62, s * 20, 0, [0, 0, 0], H);
    const p = (f: number, u: number): V3 => [h0 - 1.6 + f, s * (1.8 + u * 0.06), 32 + u];
    for (const [a, b, c] of [[p(1.9, 0), p(-1.9, 0), p(-3.0, 5.4)], [p(1.9, 0), p(-3.0, 5.4), p(0.9, 7)], [p(1.6, 4.6), p(-2.6, 8.8), p(-0.6, 9.4)], [p(1.5, 5), p(-0.9, 8.4), p(-1.4, 15.4)]] as const) g.tri(clay, 'ear' + s, a, b, c, 0.6, 0.3, 'head', E);
    g.tri(inner, 'in' + s, [p(1.0, 1)[0], p(0, 1)[1] + s * 0.5, 33], [p(-1.4, 1)[0], p(0, 1)[1] + s * 0.5, 33.4], [p(-0.6, 9)[0], p(0, 9)[1] + s * 0.4, 41], 0.55, 0.1, undefined, E);
    g.ell(eye, 'eye' + s, [h0 + 2.7, s * 1.95, 32], [0.95, 0.6, 0.6], 0.02, undefined, H);
  }
  // ITS TAIL: a rat's, bare and thin, a few bristles at its end
  const ta = Q.tail * D;
  const tr: V3 = [-15.4 * k, 0, 24];
  const tp = (n: number): V3 => T.to(add(tr, [-n * Math.cos(ta), Math.sin(n * 0.35) * 1.2, n * Math.sin(ta) + (n * n) / 46]));
  g.rod(clay, 'tail', [tp(0), tp(5), tp(10), tp(14)], [1.3, 0.95, 0.75, 0.6], 0.6, 'tail');
  for (const s of [1, 0, -1]) g.cone(bristle, 'tuft', tp(13), add(tp(18.5 - Math.abs(s) * 1.5), [0, s * 1.4, s * 1.2]), 0.8, 0.2, 0.2);
  // ITS LEGS: stilts
  jkLegs(Q).forEach(({ root, mid, to }, i) => {
    const fore = i < 2;
    const piece = 'leg' + i;
    g.cone(clay, piece, root, mid, fore ? 1.7 : 2.4, 1.15, 1, 'leg');
    if (fore) g.cone(clay, piece, mid, to, 1.15, 0.8, 0.6, 'leg');
    else {
      const hock = add(add(mid, mul(sub(to, mid), 0.52)), [-2.6, 0, 0.4]);
      g.cone(clay, piece, mid, hock, 1.2, 0.95, 0.6, 'leg');
      g.cone(clay, piece, hock, to, 0.95, 0.8, 0.6, 'leg');
    }
    const d = to[2] > 4 ? norm(sub(to, mid)) : ([1, 0, 0] as V3);
    g.cone(clay, piece, to, add(to, mul(d, 1.8)), 1.1, 0.9, 0.4, 'leg');
    for (const s of [1, -1]) g.cone(bristle, 'claw' + i, add(to, add(mul(d, 1.8), [0, s * 0.7, 0])), add(to, add(mul(d, 3.6), [0, s * 0.9, -0.6])), 0.5, 0.2, 0.05);
  });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
/** STANDING, 60 frames: never easy: panting, its head swinging low from side to side, one ear flicking. */
const STAND: Clip<JkPose> = {
  frames: 60, loop: true,
  pose: (f) => {
    const a = (f / 60) * TAU;
    return { ...JK_STAND, at: [0, 0, Math.sin(a * 2) * 0.5], neck: 26 + Math.sin(a) * 4, turn: Math.sin(a) * 20, gape: 0.22 + 0.1 * Math.sin(a * 6), ears: 0.1 + 0.35 * Math.max(0, Math.sin(a * 2 + 1)) ** 8, tail: -58 + Math.sin(a * 2) * 6 };
  },
};
/** ITS RUN, flat out, 12 frames a bound, its belly to the sand: gathered under itself, then flung out its whole length. */
export const JK_PACE = 5.6 * 39.19 / 30;
const RUN: Clip<JkPose> = {
  frames: 12, loop: true,
  carry: (f) => [f * JK_PACE, 0],
  pose: (f) => {
    const p = f / 12;
    const go = JK_PACE * 12;
    const paw = (i: number, ph: number, x: number, l: number): V3 => {
      const [d, u] = stride(p + ph, 0.2, go, 9, 11);
      return [x + d, l, 1.1 + u];
    };
    const out = Math.sin((p - 0.12) * TAU);
    return {
      ...JK_STAND, at: [0, 0, -4.5 + 2 * Math.sin((p + 0.1) * TAU * 2) * 0.7], pitch: 3 - out * 6, arch: 1.4 - out * 2.6, long: 1.06 + out * 0.12, neck: 30 + out * 6, gape: 0.4, ears: 0.75, tail: -14 + out * 12,
      paws: [paw(0, 0.45, 9, 2.6), paw(1, 0.33, 9, -2.6), paw(2, 0.98, -12, 2.6), paw(3, 0.88, -12, -2.6)],
    };
  },
};
/** THE LEAP, 72 frames: THE WARNING: its chest dropped to the sand between its forepaws, its haunches up, every bristle on end, its jaws
 *  wide, held trembling from frame 9 to 26; the bite two frames after its hind feet leave the sand (frame 28); on through
 *  the air over him, down past him on its forefeet, its hind feet under it, and round to face him in one spring. */
export const JK_HIT = 28;
/** (how many frames of its warning were put in before the leap as it was) */
const W = 8;
const FLY = keyed({ x: 0 }, [[0, { x: 0 }], [18 + W, { x: 0 }, linear], [19 + W, { x: 28 }, linear], [20 + W, { x: 62 }, linear], [31 + W, { x: 160 }, linear], [36 + W, { x: 172 }, easeOut], [64 + W, { x: 172 }]]);
const LEAP: Clip<JkPose> = {
  frames: 64 + W, hit: JK_HIT,
  carry: (f) => [FLY(f).x, 0],
  pose: (() => {
    const S = JK_STAND.paws;
    // (its forepaws out along the sand, its hind ones set wide under it: each in a step of its own)
    const G0 = [planted(S[0], [[1 - W, 6 - W, [23, 4.4, 1.1], 3]]), planted(S[1], [[3 - W, 8 - W, [18, -4.4, 1.1], 3]]), planted(S[2], [[5 - W, 9 - W, [-13, 4, 1.1], 2]]), planted(S[3], [[2 - W, 6 - W, [-17, -4, 1.1], 2]])];
    const LOW = G0.map((p) => p(9)) as unknown as JkPose['paws'];
    const body = keyed<JkPose>(JK_STAND, [
      [-W, {}],
      [9 - W, { at: [-5, 0, -9.5], pitch: 31, arch: 1.5, long: 0.95, neck: -34, gape: 0.95, ears: 0.9, tail: 40, mane: 1 }],
      [17, { at: [-7, 0, -10.5], pitch: 33, neck: -36, gape: 1 }],
      [18, { at: [-10, 0, -13.5], pitch: 27, neck: -30, mane: 1 }, linear],
      [19, { at: [2, 0, 5], pitch: -25, arch: -0.6, long: 1.16, neck: 4, gape: 1, ears: 1, tail: 10, mane: 0.3 }, linear],
      [20, { at: [10, 0, 18], pitch: -17, long: 1.27, neck: 4, gape: 0.72, tail: 8 }, linear],
      [21, { gape: 0.12, at: [4, 0, 21], pitch: -6 }],
      [25, { at: [2, 0, 23], pitch: 8, long: 1.1, arch: 1.5, neck: 14, turn: 24, tail: 12 }],
      [30, { at: [0, 0, 5], pitch: 24, neck: -4, turn: 0, arch: 2.5, long: 1 }, easeIn],
      [33, { at: [0, 0, -9], pitch: 17, arch: 4, long: 0.92, gape: 0.4, neck: -4, tail: 16 }],
      [36, { at: [-2, 0, -10], pitch: 3, arch: 4.4, tail: 0 }],
      [42, { at: [0, 0, 9], pitch: -4, arch: 2, spin: 88, neck: 34, gape: 0.3 }, linear],
      [48, { at: [0, 0, -7], pitch: 6, arch: 3, spin: 180, neck: 24, ears: 0.7 }, linear],
      [64, { ...JK_STAND, spin: 180, paws: JK_STAND.paws }],
    ]);
    // (its paws: on the sand where they stood till it leaves; flung out in the air; down fore first, hind after)
    const air = (f: number): JkPose['paws'] => keyed<{ p: JkPose['paws'] }>({ p: LOW }, [
      [18, { p: LOW }],
      [19, { p: [[24, 3, 26], [19, -3, 20], [-26, 3, 1.4], [-31, -3, 1.4]] }, linear],
      [20, { p: [[36, 4, 44], [31, -4, 38], [-36, 3, 20], [-39, -3, 14]] }, linear],
      [24, { p: [[27, 3.5, 38], [22, -3.5, 33], [-34, 3, 36], [-37, -3, 31]] }],
      [30, { p: [[17, 3, 4], [11, -3, 6], [-20, 3, 24], [-25, -3, 20]] }],
    ])(f).p;
    // (down: places on the sand, told from where its body will have stopped)
    const down = (at: V3, land: number, from: V3): ((f: number) => V3) => (f) => {
      const x = FLY(f + W).x - 172;
      if (f < land) return [lerp(from[0], at[0] - (FLY(land + W).x - 172), smooth((f - 30) / (land - 30))), at[1], lerp(from[2], 1.1, easeIn((f - 30) / (land - 30)))];
      return [at[0] - x, at[1], 1.1];
    };
    const G = [down([13, 3, 1.1], 31, [17, 3, 4]), down([7, -3, 1.1], 32, [11, -3, 6]), down([-9, 3, 1.1], 35, [-20, 3, 24]), down([-14, -3, 1.1], 35, [-25, -3, 20])];
    const hop = (f: number): JkPose['paws'] => {
      const k = clamp01((f - 36) / 12);
      const up = Math.sin(k * Math.PI) * 11;
      return S.map((s, i): V3 => { const a = G[i](36); return [lerp(a[0], s[0], k), lerp(a[1], s[1], k), 1.1 + up]; }) as unknown as JkPose['paws'];
    };
    return (g: number): JkPose => {
      const f = g - W;
      const q = body(f);
      const shake = f > 1 && f < 18 ? Math.sin(f * 2.6) * 0.55 : 0;
      const paws = f <= 18 ? (G0.map((p) => p(f)) as unknown as JkPose['paws']) : f <= 30 ? air(f) : f <= 36 ? (G.map((p) => p(f)) as unknown as JkPose['paws']) : hop(f);
      return { ...q, at: [q.at[0], q.at[1] + shake, q.at[2]], paws };
    };
  })(),
};
/** STRUCK, 14 frames: its whole thin body knocked round, all four feet off the sand, down again splayed. */
const HURT: Clip<JkPose> = {
  frames: 14,
  pose: (() => {
    const b = keyed<JkPose>(JK_STAND, [[0, {}], [2, { at: [-8, 3, 6], pitch: -20, twist: 26, neck: -24, turn: -46, gape: 0.9, ears: 1, tail: 30, arch: -2 }, easeOut], [6, { at: [-5, 1, -8], pitch: 6, twist: 10, turn: 10, arch: 3, gape: 0.5 }], [14, { ...JK_STAND }]]);
    const P = JK_STAND.paws.map((p, i) => planted(p, [[0, 5, [p[0] - 7, p[1] * 2.1, 1.1], 7], [7 + (i % 2) * 2, 11 + (i % 2) * 2, p, 3]]));
    return (f) => ({ ...b(f), paws: P.map((p) => p(f)) as unknown as JkPose['paws'] });
  })(),
};
/** ITS DEATH, 34 frames: flung over onto its side, its legs run on a moment in the air, then draw up stiff as sticks. */
const DIE: Clip<JkPose> = {
  frames: 34,
  pose: (() => {
    const b = keyed<JkPose>(JK_STAND, [[0, {}], [3, { at: [-7, 0, 12], pitch: -16, turn: -50, neck: -30, gape: 1, ears: 1, fall: 24, tail: 40 }, easeOut], [10, { at: [-9, 0, -14], pitch: 0, fall: 88, neck: 6, turn: -10, arch: -2 }, easeIn], [12, { at: [-9, 0, -11], neck: 14 }], [15, { at: [-9, 0, -14], neck: -4, gape: 0.6 }], [34, { neck: -10, gape: 0.45, dead: 1, arch: -3 }]]);
    const legs = (f: number): JkPose => {
      const run = clamp01((f - 5) / 4) * (1 - clamp01((f - 18) / 9));
      const k = smooth((f - 1) / 7);
      const stiff = smooth((f - 17) / 10);
      const q = b(f);
      return { ...q, paws: JK_STAND.paws.map((p, i): V3 => {
        const s = Math.sin(f * 1.35 + i * 1.7) * 8 * run;
        const at: V3 = [p[0] * 1.15 + q.at[0] + s - stiff * p[0] * 0.35, p[1], lerp(1.1, 4 + stiff * 5, k) + q.at[2] * 0.35 + Math.abs(s) * 0.3];
        return [lerp(p[0], at[0], k), p[1], lerp(p[2] + q.at[2] * 0.6, at[2], k)];
      }) as unknown as JkPose['paws'] };
    };
    // (down on its side: the two legs under it lie where they fell, the two above run on in the air and draw up; those are lifted off them)
    const lies = jkLegs(legs(10)).map((l) => l.to);
    const high = jkPaws(legs(10)).map((p) => p[2]);
    const under = high.map((h, i) => h < high[i ^ 1]);
    return (f) => { const q = legs(f); const up = smooth((f - 9) / 3); return { ...q, paws: q.paws.map((p, i): V3 => (under[i] ? (f >= 10 ? lies[i] : p) : [p[0], p[1] + Math.sign(p[1]) * 3 * up, p[2]])) as unknown as JkPose['paws'] }; };
  })(),
};
/** LYING, its belly in the sand, its muzzle on its forepaws, one ear always up; and up from there, its forelegs first, a stretch in it. */
const JK_LIE: JkPose = { ...JK_STAND, at: [0, 0, -15.5], pitch: -2, arch: -1, neck: 26, turn: 12, gape: 0.05, ears: 0.55, tail: -76, paws: [[24, 4, 1.1], [21, -4, 1.1], [-7, 6, 1.1], [-9, -6, 1.1]] };
const LIE: Clip<JkPose> = { frames: 60, loop: true, pose: (f) => { const b = Math.sin((f / 60) * TAU); return { ...JK_LIE, at: [0, 0, -15.5 + b * 0.5], ears: 0.35 + 0.3 * Math.max(0, Math.sin((f / 60) * TAU * 2 + 1)) ** 6 }; } };
const LIEUP: Clip<JkPose> = {
  frames: 18,
  pose: keyed<JkPose>(JK_LIE, [
    [0, {}], [3, { neck: -14, turn: 0, ears: 0 }], [9, { at: [-3, 0, -7], pitch: 14, neck: -10, gape: 0.5, mane: 0.6, paws: [[20, 3.6, 1.1], [15, -3.6, 1.1], [-13, 3.4, 1.1], [-17, -3.4, 1.1]] }], [18, { ...JK_STAND, mane: 0.4 }],
  ]),
};
export const JK_MORE = { lie: LIE, lieup: LIEUP };
export const JK_CLIPS = { stand: STAND, walk: RUN, attack: LEAP, hurt: HURT, die: DIE };
