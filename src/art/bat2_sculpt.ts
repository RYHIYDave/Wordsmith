// THE CAVE BAT REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”, the fourth of them; his
// words, 11 Dec 2026: “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot:
// act1/bat2.gd), off until his yes.
//
// WHAT WAS WRONG WITH IT (art/monster_bat.ts): a ball of a body with two flat pink fans stuck on it, each ringed in ink (his rule of
// 24 Oct, “make sure the characters don’t just look like circles and squares slapped together”), seen from two sides and flipped.
//
// THE CAVE BAT (the prison's first floors; the rulebook's Monsters 2: small ones are fun to smash): a real bat's body as a bat is
// built. A furry body, a short thick neck, a big head with a pug snout and a leaf of a nose, two tall pointed ears ribbed inside, its
// eyes the enemy's fire, a mouth that opens on four fangs. ITS WINGS ARE ITS HANDS: an upper arm and a long forearm, a hooked thumb at
// the wrist, three long fingers spread from it, and the skin stretched between them and back to its legs (scalloped between each
// fingertip), its bones darker through it. Its legs small, turned back, clawed. Dark plum fur, wing-skin of wine and plum (never a
// glow; nothing of it glows but its eyes). The enemy's one-pixel pink edge. Sculpted as the game's newest figures are (dev/sculpt.ts).

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Its canvas: room for its wings spread and raised. */
export const BT_CANVAS = { w: 170, h: 150, ax: 85, ay: 124 } as const;
export const TILE3 = 39.191835884530846;
/** Its size: its own lengths to the picture's. */
export const BT_K = 1.15;

// ITS COLOURS
const FUR: Ramp = ['#160e1e', '#2c1e38', '#463454', '#644c72', '#846890'];
const BELLY: Ramp = ['#1e1426', '#382844', '#544264', '#745c84', '#9478a2'];
/** Its wing-skin: wine and plum, darker where it is thick. */
const SKIN: Ramp = ['#2a0e26', '#4a1a40', '#6e2a5c', '#94407a', '#b85a96'];
/** Its bones and its bare skin (snout, ears, feet). */
const BARE: Ramp = ['#180c18', '#30182c', '#4c2a44', '#6a3c5e', '#8c547c'];
const FANG: Ramp = ['#4a3a3a', '#7a6458', '#b09c7e', '#d8c8a2', '#f2e6c4'];
const MAW = '#3a0a1c';

/** A WING'S POSE: raised `elev` degrees (its span lifted about its body's forward), swept `sweep` degrees forward, folded `fold` (0 out
 *  to 1 in), its outer half lagging `lag` degrees behind its inner (a wing flexing as it beats). */
export interface WingPose {
  elev: number;
  sweep: number;
  fold: number;
  lag: number;
}
/** ITS POSE: where its body is (its own lengths about the floor point under it), pitched (nose up +), rolled (over to its right +),
 *  turned; its head; its jaw open; its wings; its legs let down (0 tucked to 1 hanging). */
export interface BtPose {
  body: V3;
  pitch: number;
  roll: number;
  turn: number;
  headUp: number;
  jaw: number;
  wingL: WingPose;
  wingR: WingPose;
  legs: number;
  eyes: number;
  rimless?: boolean;
}
export const WING_MID: WingPose = { elev: 10, sweep: 0, fold: 0.15, lag: 0 };
export const BT_STAND: BtPose = {
  body: [0, 0, 30],
  pitch: 10,
  roll: 0,
  turn: 0,
  headUp: -10,
  jaw: 0.1,
  wingL: WING_MID,
  wingR: WING_MID,
  legs: 0.4,
  eyes: 1,
};

// ITS BONES (its own lengths)
const SHOULDER: V3 = [1.4, 2.4, 1.3];
export const HUMERUS = 6.2;
export const FOREARM = 10;
/** Its three long fingers (its third, fourth and fifth): each its length and its angle from straight out (forward +), spread. */
export const FINGERS: readonly (readonly [number, number])[] = [
  [14, 8],
  [13, -38],
  [12.4, -92],
];

/** A frame for the figure: forward, to its left, up, built facing the eye's lower right turned by `yaw` degrees. */
export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}

/** Its body's turn: a point of it (its own body's lengths) where it is now, its own lengths about the floor point. */
export function bodyOf(Q: BtPose): (q: V3) => V3 {
  const cp = Math.cos(Q.pitch * D);
  const sp = Math.sin(Q.pitch * D);
  const cr = Math.cos(Q.roll * D);
  const sr = Math.sin(Q.roll * D);
  const ct = Math.cos(Q.turn * D);
  const st = Math.sin(Q.turn * D);
  return (q: V3): V3 => {
    // (pitched about its left: its nose up; then rolled about its forward; then turned about up)
    const f1 = q[0] * cp - q[2] * sp;
    const u1 = q[0] * sp + q[2] * cp;
    const l2 = q[1] * cr - u1 * sr;
    const u2 = q[1] * sr + u1 * cr;
    return [f1 * ct - l2 * st + Q.body[0], f1 * st + l2 * ct + Q.body[1], u2 + Q.body[2]];
  };
}

/** A WING'S JOINTS (its own body's lengths): shoulder, elbow, wrist, thumb's tip and its fingers' knuckles and tips. */
export interface WingJoints {
  shoulder: V3;
  elbow: V3;
  wrist: V3;
  thumb: V3;
  knuckles: V3[];
  tips: V3[];
}
export function wingOf(w: WingPose, s: 1 | -1): WingJoints {
  const k = w.fold;
  // (in the wing's own flat: `a` forward, `b` out from the body)
  const dir = (deg: number): [number, number] => [Math.sin(deg * D), Math.cos(deg * D)];
  const hum = dir(-26 - 44 * k);
  const elbow2: [number, number] = [hum[0] * HUMERUS, hum[1] * HUMERUS];
  const fa = dir(8 + 95 * k);
  const wrist2: [number, number] = [elbow2[0] + fa[0] * FOREARM, elbow2[1] + fa[1] * FOREARM];
  const thumb2: [number, number] = [wrist2[0] + dir(8 + 95 * k + 38)[0] * 2.4, wrist2[1] + dir(8 + 95 * k + 38)[1] * 2.4];
  const knuck2: [number, number][] = [];
  const tips2: [number, number][] = [];
  for (const [len, ang] of FINGERS) {
    // (folding: each finger swung back along its forearm, and bent at its middle knuckle)
    const a0 = lerp(ang, ang * 0.25 - 160, k * 0.85);
    const L0 = len * (1 - 0.28 * k);
    const d0 = dir(a0);
    const kn: [number, number] = [wrist2[0] + d0[0] * L0 * 0.55, wrist2[1] + d0[1] * L0 * 0.55];
    const d1 = dir(a0 - 22 * k);
    knuck2.push(kn);
    tips2.push([kn[0] + d1[0] * L0 * 0.45, kn[1] + d1[1] * L0 * 0.45]);
  }
  const cs = Math.cos(w.sweep * D);
  const sn = Math.sin(w.sweep * D);
  const swept = (p: [number, number]): [number, number] => [p[0] * cs + p[1] * sn, -p[0] * sn + p[1] * cs];
  // (each bone raised about the joint it hangs from, its outer bones lagging its inner as it beats: every bone its own length)
  const seg = (from3: V3, from2: [number, number], to2: [number, number], lagK: number): V3 => {
    const a2 = swept(from2);
    const b2 = swept(to2);
    const da = b2[0] - a2[0];
    const db = b2[1] - a2[1];
    const th = (w.elev + w.lag * lagK) * D;
    return [from3[0] + da, from3[1] + s * db * Math.cos(th), from3[2] + db * Math.sin(th)];
  };
  const sh3: V3 = [SHOULDER[0], s * SHOULDER[1], SHOULDER[2]];
  const el3 = seg(sh3, [0, 0], elbow2, 0);
  const wr3 = seg(el3, elbow2, wrist2, 0.45);
  const th3 = seg(wr3, wrist2, thumb2, 0.6);
  const kn3 = knuck2.map((k) => seg(wr3, wrist2, k, 0.85));
  const tp3 = tips2.map((t, i) => seg(kn3[i], knuck2[i], t, 1));
  return { shoulder: sh3, elbow: el3, wrist: wr3, thumb: th3, knuckles: kn3, tips: tp3 };
}

/** THE CAVE BAT at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. Also where a point of it
 *  falls on the picture (`at`, its own lengths about the floor point), and its eyes' middles. */
export function sculptBat(view: PaintView, pose: Partial<BtPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = BT_CANVAS, parted = false): Drawn & { at: (p: V3) => [number, number]; eyes: V3[]; head: V3 } {
  const Q: BtPose = { ...BT_STAND, ...pose };
  const sc = new Sculpt();
  sc.parted = parted;
  const { F, L, P } = frameOf(yaw);
  const B = bodyOf(Q);
  const AX = (seg: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] =>
    axesOf(seg, rf, rl, ru).map((v) => P(v[0], v[1], v[2])) as unknown as readonly [V3, V3, V3];
  const W = (q: V3): V3 => {
    const p = B(q);
    return P(p[0], p[1], p[2]);
  };
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const more = (m: Record<string, unknown> = {}): Record<string, unknown> => ({ ...m, ...floor });
  // (a point of it back on its own body, for its painters)
  const Bw = (w: V3): V3 => {
    // (the inverse of W: undo the frame, the body's place, its turn, roll and pitch)
    const v = sub(w, P(Q.body[0], Q.body[1], Q.body[2]));
    let f = dot3(v, F);
    let l = dot3(v, L);
    let u = v[2];
    const ct = Math.cos(-Q.turn * D);
    const st = Math.sin(-Q.turn * D);
    [f, l] = [f * ct - l * st, f * st + l * ct];
    const cr = Math.cos(-Q.roll * D);
    const sr = Math.sin(-Q.roll * D);
    [l, u] = [l * cr - u * sr, l * sr + u * cr];
    const cp = Math.cos(-Q.pitch * D);
    const sp = Math.sin(-Q.pitch * D);
    [f, u] = [f * cp - u * sp, f * sp + u * cp];
    return [f, l, u];
  };
  const fur = sc.mat({
    ramp: FUR,
    paint: (h: Hit) => {
      const [f, l, u] = Bw(h.p);
      // (its chest and belly paler; tufts of fur all over it)
      if (h.prim.tag === 'chest' && u < 0.6 && Math.abs(l) < 2.6) return shadeOf(BELLY, h.tone + (hash(Math.floor(f * 1.4), Math.floor(l * 1.4), 3) < 0.25 ? -1 : 0));
      const n = hash(Math.floor(f * 1.3), Math.floor(l * 1.3) + Math.floor(u * 1.3) * 7, 5);
      if (n < 0.22) return shadeOf(FUR, h.tone - 1);
      if (n > 0.9 && h.tone >= 2) return shadeOf(FUR, h.tone + 1);
      return null;
    },
  });
  const bare = sc.mat({
    ramp: BARE,
    paint: (h: Hit) => {
      // (inside its ears: ribs across them)
      if (h.prim.tag === 'earIn') {
        const [, , u] = Bw(h.p);
        return ((u * 1.6) % 1 + 1) % 1 < 0.3 ? shadeOf(BARE, h.tone - 1) : shadeOf(SKIN, h.tone);
      }
      return null;
    },
  });
  const skin = sc.mat({
    ramp: SKIN,
    crease: 0.25,
    paint: (h: Hit) => {
      // (its wing-skin: fine veins across it, darker near its edge)
      const [f, l] = Bw(h.p);
      const v = Math.abs(((f * 0.9 + Math.abs(l) * 0.35) % 2.6 + 2.6) % 2.6 - 1.3);
      if (v < 0.18 && h.tone >= 1) return shadeOf(SKIN, h.tone - 1);
      return null;
    },
  });
  const fang = sc.mat({ ramp: FANG });
  const maw = sc.mat({ ramp: [MAW, MAW, '#5a1430', '#5a1430', '#7a2040'] });
  const eye = sc.mat({
    ramp: FLAME,
    paint: (h: Hit) => {
      if (Q.eyes <= 0.02) return shadeOf(BARE, 0);
      const k = (h.tone >= 2 ? 3.4 : 2.2) - (1 - Q.eyes) * 3;
      return k < 0.6 ? INK : shadeOf(FLAME, k);
    },
  });

  // ITS BODY: a furry body, thick at its chest; a short neck; its rump
  sc.ell(fur, 'body', W([0, 0, 0]), AX(B, 5.6, 3.6, 3.9), 1.8, more({ tag: 'chest' }));
  sc.ell(fur, 'body', W([2.6, 0, 0.7]), AX(B, 3.4, 4.0, 3.6), 1.6, more({ tag: 'chest' }));
  sc.ell(fur, 'body', W([-3.8, 0, -0.4]), AX(B, 3.4, 3.0, 3.0), 1.4, more({ tag: 'back' }));
  // ITS HEAD: big, round at the back of its skull, a pug snout, a leaf of a nose, its mouth open as `jaw` says
  const hu = Q.headUp * D;
  const HR = (q: V3): V3 => {
    // (its head turned up about its neck)
    const n: V3 = [4.6, 0, 1.6];
    const v = sub(q, n);
    return add(n, [v[0] * Math.cos(hu) - v[2] * Math.sin(hu), v[1], v[0] * Math.sin(hu) + v[2] * Math.cos(hu)]);
  };
  const HW = (q: V3): V3 => W(HR(q));
  sc.ell(fur, 'head', HW([6.4, 0, 2.4]), AX((q) => B(HR(q)), 3.6, 3.5, 3.3), 1.4, more({ tag: 'head' }));
  sc.cone(bare, 'head', HW([8.4, 0, 1.9]), HW([10.1, 0, 1.4]), 1.75, 1.25, 1.0, more({ tag: 'snout' }));
  sc.tri(bare, 'head', HW([10.3, 0, 1.9]), HW([10.6, 0.9, 3.4]), HW([10.6, -0.9, 3.4]), 0.35, 0.4, more({ tag: 'snout' }));
  // (its jaw, dropped about its hinge as it opens; the inside of its mouth; four fangs)
  const ja = Q.jaw * 38 * D;
  const hinge: V3 = [7.4, 0, 1.0];
  const JR = (q: V3): V3 => {
    const v = sub(q, hinge);
    return add(hinge, [v[0] * Math.cos(ja) + v[2] * Math.sin(ja), v[1], -v[0] * Math.sin(ja) + v[2] * Math.cos(ja)]);
  };
  const JW = (q: V3): V3 => HW(JR(q));
  sc.cone(bare, 'jaw', JW([7.6, 0, 0.6]), JW([9.9, 0, 0.5]), 1.3, 0.85, 0.6, more({ tag: 'snout' }));
  if (Q.jaw > 0.15) sc.ell(maw, 'maw', HW([9.0, 0, 1.0 - Q.jaw * 0.6]), AX((q) => B(HR(q)), 1.4, 1.0, 0.6 + Q.jaw * 0.6), 0.2, more());
  for (const s of [1, -1]) {
    sc.cone(fang, 'fang', HW([9.7, s * 0.7, 1.2]), HW([9.9, s * 0.65, 1.2 - 1.1 - Q.jaw * 0.3]), 0.38, 0.12, 0.1, more());
    sc.cone(fang, 'fang', JW([9.5, s * 0.6, 0.6]), JW([9.6, s * 0.55, 1.5]), 0.32, 0.1, 0.1, more());
  }
  // (its eyes, small, the enemy's fire, under its brow)
  const eyes: V3[] = [];
  for (const s of [1, -1]) {
    const e = HR([8.4, s * 1.55, 2.9]);
    sc.ell(eye, 'eye', W(e), AX((q) => B(HR(q)), 0.75, 0.75, 0.75), 0.1, more());
    eyes.push(B(e));
  }
  // (its ears: tall, pointed, leant back and out; ribbed inside)
  for (const s of [1, -1]) {
    const base0 = HR([6.8, s * 1.4, 4.6]);
    const base1 = HR([5.0, s * 2.6, 4.2]);
    const tip = HR([4.4, s * 4.0, 11.6]);
    sc.tri(bare, 'ear' + s, W(base0), W(base1), W(tip), 0.55, 0.3, more({ tag: 'earIn' }));
    sc.cone(bare, 'ear' + s, W(base0), W(tip), 0.75, 0.3, 0.4, more({ tag: 'ear' }));
    sc.cone(bare, 'ear' + s, W(base1), W(tip), 0.75, 0.3, 0.4, more({ tag: 'ear' }));
    sc.ell(fur, 'head', W(HR([5.9, s * 1.9, 4.3])), AX(B, 1.4, 1.2, 1.0), 0.8, more({ tag: 'head' }));
  }
  // ITS LEGS: small, turned back, clawed; the skin between them and its tail
  const feet: V3[] = [];
  for (const s of [1, -1] as const) {
    const hip: V3 = [-4.2, s * 1.7, -1.0];
    const knee: V3 = [lerp(-6.4, -4.8, Q.legs), s * 2.8, lerp(-1.4, -4.4, Q.legs)];
    const foot: V3 = [lerp(-8.8, -5.6, Q.legs), s * 2.4, lerp(-1.6, -7.2, Q.legs)];
    sc.cone(bare, 'leg' + s, W(hip), W(knee), 0.85, 0.6, 0.6, more());
    sc.cone(bare, 'leg' + s, W(knee), W(foot), 0.6, 0.5, 0.4, more());
    for (const k of [-1, 0, 1]) sc.cone(fang, 'claw' + s, W(foot), W(add(foot, [-0.6, s * 0.4 + k * 0.45, -1.2])), 0.3, 0.1, 0.1, more());
    feet.push(foot);
  }
  const tail: V3 = [lerp(-9.6, -7.6, Q.legs), 0, lerp(-1.8, -5, Q.legs)];
  sc.cone(bare, 'tail', W([-6, 0, -0.8]), W(tail), 0.5, 0.3, 0.4, more());
  sc.tri(skin, 'tailskin', W(feet[0]), W(feet[1]), W(tail), 0.3, 0.3, more());
  sc.tri(skin, 'tailskin', W([-5, 1.4, -0.8]), W([-5, -1.4, -0.8]), W(tail), 0.3, 0.3, more());

  // ITS WINGS: its arm and its fingers, the skin stretched between them and back to its legs
  for (const s of [1, -1] as const) {
    const w = wingOf(s > 0 ? Q.wingL : Q.wingR, s);
    const piece = 'wing' + s;
    const bonePiece = 'bone' + s;
    sc.cone(bare, bonePiece, W(w.shoulder), W(w.elbow), 1.05, 0.8, 0.6, more({ tag: 'bone' }));
    sc.cone(bare, bonePiece, W(w.elbow), W(w.wrist), 0.8, 0.6, 0.5, more({ tag: 'bone' }));
    sc.cone(bare, bonePiece, W(w.wrist), W(w.thumb), 0.55, 0.25, 0.3, more({ tag: 'bone' }));
    w.tips.forEach((t, i) => {
      sc.cone(bare, bonePiece, W(w.wrist), W(w.knuckles[i]), 0.6, 0.45, 0.3, more({ tag: 'bone' }));
      sc.cone(bare, bonePiece, W(w.knuckles[i]), W(t), 0.45, 0.25, 0.25, more({ tag: 'bone' }));
    });
    // (the skin: before its arm, from its shoulder to its wrist; between its fingers, scalloped; from its last finger back to its foot)
    const side: V3 = [1.2, s * 2.0, 0.1];
    const hipSide: V3 = [-4.6, s * 1.6, -0.6];
    const T = 0.28;
    const between = (a: V3, b: V3): V3 => add(w.wrist, mul(sub(mul(add(a, b), 0.5), w.wrist), 0.74));
    const tri = (a: V3, b: V3, c: V3): void => {
      sc.tri(skin, piece, W(a), W(b), W(c), T, 0.35, more({ tag: 'skin' }));
    };
    tri(w.shoulder, add(w.elbow, [0.6, 0, 0.2]), w.wrist);
    tri(side, w.elbow, w.wrist);
    tri(side, w.wrist, hipSide);
    const [t3, t4, t5] = w.tips;
    const m34 = between(t3, t4);
    const m45 = between(t4, t5);
    tri(w.wrist, t3, m34);
    tri(w.wrist, m34, t4);
    tri(w.wrist, t4, m45);
    tri(w.wrist, m45, t5);
    const m5f = add(mul(add(t5, feet[s > 0 ? 0 : 1]), 0.5), mul(sub(w.wrist, mul(add(t5, feet[s > 0 ? 0 : 1]), 0.5)), 0.22));
    tri(hipSide, w.wrist, t5);
    tri(hipSide, t5, m5f);
    tri(hipSide, m5f, feet[s > 0 ? 0 : 1]);
  }
  // (all of it a size up about its body's middle: a bat the size the old one was drawn, and a little more, to be read at a glance)
  const c0 = W([0, 0, 0]);
  const up = (v: V3): V3 => add(c0, mul(sub(v, c0), BT_K));
  for (const pr of sc.prims as unknown as Record<string, unknown>[]) {
    for (const k of ['a', 'b', 'c']) if (pr[k]) pr[k] = up(pr[k] as V3);
    for (const k of ['ra', 'rb', 'blend', 'round', 'thick']) if (typeof pr[k] === 'number') pr[k] = (pr[k] as number) * BT_K;
    if (pr.axes) pr.axes = (pr.axes as V3[]).map((v) => mul(v, BT_K));
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const bc = B([0, 0, 0]);
  const own = (p: V3): V3 => add(bc, mul(sub(p, bc), BT_K));
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  return { ...d, at, eyes: eyes.map(own), head: own(B(HR([9.6, 0, 1.6]))) };
}

/** Three ways of a solid set on its body, `rf` along its forward, `rl` its left and `ru` its up, turned with it. */
function axesOf(seg: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] {
  const o = seg([0, 0, 0]);
  const way = (v: V3): V3 => sub(seg(v), o);
  // (the frame's turn is laid on by the caller's W: here only the body's)
  return [mul(way([1, 0, 0]), rf), mul(way([0, 1, 0]), rl), mul(way([0, 0, 1]), ru)];
}
void cross;
