// THE FOG WOLF REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026: “Find
// the 10 dumbest looking enemies and upgrade them using our new art ruleset”, and of this one, 16:34: “The wolf is a fog wolf so work
// with that in your rework”). Behind its switch (Godot: act1/wolf2.gd), off until his yes.
//
// HIS BRIEF FOR IT, 15 Oct 2026 (docs/mockups/act1_pinewood/README.md, “The Fog Wolves”), kept whole: WOLVES MADE OF FOG (bodies of
// drifting mist, only their eyes and teeth solid); lean, hip-high to the knight; A GHOSTLY GLIDE (their legs lost in the fog, never
// touching the ground); EYES BURNING IN THE FOG (pink-gold, bigger and brighter); its bite a LUNGE OUT OF THE FOG (its head and jaws
// coming solid for the snap); it BLOWS APART INTO FOG (its eyes the last to go out); NEVER A FRIENDLY GHOST DOG (gaunt, hungry, all
// teeth and eyes); more fog, less solid wolf: gaps through it, fog pouring off it.
//
// WHAT WAS WRONG WITH IT (art/action_f9_pinewood.ts): a speckle of grey dots in a dog's outline, its head a lump, seen from two
// sides and flipped. HERE: a wolf's body as a wolf is built, sculpted as one body (dev/sculpt.ts: solids melted into each other), a
// long muzzle, a heavy brow, ears laid back, a deep chest under a thick ruff, a narrow waist, a lean haunch, a low tail; its legs
// fog to the knee and lost below; then (art/wolf2_art.ts) thinned and torn into fog where it should be, its fog pouring off it.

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
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Its canvas: wide, for the smear of its lunge behind it. */
export const WF_CANVAS = { w: 460, h: 280, ax: 230, ay: 190 } as const;
export const TILE3 = 39.191835884530846;

// ITS COLOURS: pale grey fog with a cold violet in it (his look of 15 Oct), its fangs bone-white
export const FOG: Ramp = ['#34323f', '#545162', '#7a7688', '#a4a0b0', '#ccc8d4'];
export const FANG: Ramp = ['#4a4440', '#7a7068', '#a89c90', '#d0c6b8', '#ece4d8'];
export const WISP = ['#dcd8e2', '#cac6d0', '#b4b0bc', '#a6a2b0', '#8e8a9a'] as const;
const MAW = '#2a0a18';

/** ITS POSE (its own lengths about the floor point under its middle; angles in degrees). */
export interface WfPose {
  /** Its body lifted (hovering) and moved along its forward. */
  lift: number;
  ahead: number;
  /** Its body pitched (nose up +), its back arched (+) or sagging, crouched (0 to 1: drawn down and back, gathered). */
  pitch: number;
  arch: number;
  crouch: number;
  /** Stretched out (0 to 1: its body long, its legs flung fore and aft, as it flies). */
  stretch: number;
  /** Its neck raised (+) or lowered, its head turned. */
  neck: number;
  headTurn: number;
  /** Its jaws open (0 to 1); its lips drawn back off its fangs (0 to 1); its ears laid back (0 up to 1 flat). */
  gape: number;
  snarl: number;
  ears: number;
  /** Its tail raised (+) or lowered (degrees). */
  tail: number;
  /** Its legs' swing (degrees, fore-left, fore-right, hind-left, hind-right; forward +). */
  legs: readonly [number, number, number, number];
  /** Its eyes' fire (0 out to 1.4 flaring). */
  eyes: number;
  rimless?: boolean;
}
export const WF_STAND: WfPose = {
  lift: 0,
  ahead: 0,
  pitch: 0,
  arch: 0,
  crouch: 0,
  stretch: 0,
  neck: -6,
  headTurn: 0,
  gape: 0.08,
  snarl: 0.3,
  ears: 0.55,
  tail: -18,
  legs: [6, -6, -4, 6],
  eyes: 1,
};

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

/** ITS SPINE AT A POSE (its own lengths): its hips, waist, chest, neck's root, its head's middle and its tail's root; and its body's
 *  turn (a point of its body, as it stands, where it is now). */
export function spineOf(Q: WfPose): { hips: V3; chest: V3; neck: V3; head: V3; tailRoot: V3; turn: (q: V3) => V3; headTurn: (q: V3) => V3 } {
  const st = 1 + Q.stretch * 0.22 - Q.crouch * 0.12;
  const base = 24 + Q.lift - Q.crouch * 6;
  const cp = Math.cos(Q.pitch * D);
  const sp = Math.sin(Q.pitch * D);
  const turn = (q: V3): V3 => {
    // (its back arched: its middle lifted; then pitched about its middle; then where it is)
    const f = q[0] * (q[0] > 0 ? st : st * 1.02);
    const u = q[2] + Q.arch * Math.max(0, 1 - Math.abs(q[0]) / 22) * 0.12 * 22;
    return [f * cp - (u - 24) * sp + Q.ahead, q[1], f * sp + (u - 24) * cp + base];
  };
  // (its head about the root of its neck: lowered or raised, then turned aside)
  const nr: V3 = [15, 0, 28];
  const ca = Math.cos(Q.neck * D);
  const sa = Math.sin(Q.neck * D);
  const ct = Math.cos(Q.headTurn * D);
  const stt = Math.sin(Q.headTurn * D);
  const headTurn = (q: V3): V3 => {
    const v = sub(q, nr);
    const f1 = v[0] * ca - v[2] * sa;
    const u1 = v[0] * sa + v[2] * ca;
    return turn(add(nr, [f1 * ct - v[1] * stt, f1 * stt + v[1] * ct, u1]));
  };
  return { hips: turn([-16, 0, 24]), chest: turn([7, 0, 24]), neck: turn(nr), head: headTurn([24, 0, 27]), tailRoot: turn([-21, 0, 26.5]), turn, headTurn };
}

/** THE FOG WOLF at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. Also where a point of it
 *  falls on the picture (`at`), its eyes' and its jaws' middles, and which of its materials are its eyes and its fangs (never thinned). */
export function sculptWolf(view: PaintView, pose: Partial<WfPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = WF_CANVAS, seen?: (h: Hit) => void): Drawn & { at: (p: V3) => [number, number]; eyes: V3[]; jaws: V3; solid: number[] } {
  const Q: WfPose = { ...WF_STAND, ...pose };
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const S = spineOf(Q);
  const T = S.turn;
  const HT = S.headTurn;
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const more = (m: Record<string, unknown> = {}): Record<string, unknown> => ({ ...m, ...floor });
  const AX = (seg: (q: V3) => V3, at: V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const o = seg(at);
    const w = (v: V3): V3 => {
      const p = sub(seg(add(at, v)), o);
      return P(p[0], p[1], p[2]);
    };
    return [w([rf, 0, 0]), w([0, rl, 0]), w([0, 0, ru])];
  };
  // (a point of it back in its own body's lengths, for its painters: near enough by its frame alone)
  const own = (h: Hit): V3 => [dot3(h.p, F), dot3(h.p, L), h.p[2]];
  const fog = sc.mat({
    ramp: FOG,
    crease: 0.2,
    paint: (h: Hit) => {
      const [f, l, u] = own(h);
      // (broad bands of paler fog curling back along it; a darker hollow under its belly)
      const band = ((f * 0.42 + u * 0.75 + Math.abs(l) * 0.3) % 6.5 + 6.5) % 6.5;
      if (band < 1.3 && h.tone >= 2) return shadeOf(FOG, h.tone + 1);
      if (band > 5.6 && h.tone >= 1) return shadeOf(FOG, h.tone - 1);
      return null;
    },
  });
  const ruff = sc.mat({
    ramp: FOG,
    meld: true,
    paint: (h: Hit) => {
      const [f, , u] = own(h);
      // (its ruff's tufts: streaks back along it)
      return ((u * 1.3 - f * 0.4) % 2.2 + 2.2) % 2.2 < 0.6 ? shadeOf(FOG, h.tone - 1) : null;
    },
  });
  const fang = sc.mat({ ramp: FANG });
  const maw = sc.mat({ ramp: [MAW, MAW, '#4a1028', '#4a1028', '#6a1838'] });
  const eye = sc.mat({
    ramp: FLAME,
    paint: (h: Hit) => {
      if (Q.eyes <= 0.02) return shadeOf(FOG, 0);
      // (gold to white at its heart, ringed in pink)
      const k = (h.tone >= 2 ? 3.6 : 2.2) + (Q.eyes - 1) * 2 - Math.max(0, 1 - Q.eyes) * 3;
      return k < 0.6 ? INK : shadeOf(FLAME, k);
    },
  });

  // ITS BODY: a deep chest under a thick ruff, a narrow waist, a lean haunch; its back's line
  sc.ell(fog, 'body', W(T([7, 0, 24])), AX(T, [7, 0, 24], 10, 6.6, 9.4), 2.6, more({ tag: 'chest' }));
  sc.cone(fog, 'body', W(T([4, 0, 25.5])), W(T([-13, 0, 25.5])), 7.2, 5.0, 3.2, more({ tag: 'waist' }));
  sc.ell(fog, 'body', W(T([-16, 0, 25])), AX(T, [-16, 0, 25], 7.6, 5.4, 7.2), 2.6, more({ tag: 'haunch' }));
  // (its belly tucked up under its loins: a wolf's lean line)
  sc.cone(fog, 'body', W(T([2, 0, 18.5])), W(T([-10, 0, 21.5])), 4.2, 3.0, 2.4, more({ tag: 'belly' }));
  // (the ruff: thick about its neck and shoulders, tufts standing up along its neck and back)
  sc.ell(ruff, 'body', W(T([13, 0, 28.5])), AX(T, [13, 0, 28.5], 8, 7.6, 8), 2.2, more({ tag: 'ruff' }));
  for (const [f, l, u, dl, du] of [[10, 0, 34, 0, 4], [5, 0, 32.5, 0, 3.6], [0, 0, 31.5, 0, 3], [-6, 0, 31, 0, 2.4], [15, 5, 30, 2.2, 1.6], [15, -5, 30, -2.2, 1.6], [12, 6, 24, 2.6, -1], [12, -6, 24, -2.6, -1]] as const) {
    sc.cone(ruff, 'body', W(T([f, l, u])), W(T([f - 4.5, l + dl, u + du])), 2.2, 0.5, 1.2, more({ tag: 'ruff' }));
  }
  // ITS NECK AND HEAD: carried low and forward; a long muzzle, a heavy brow, its jaw dropping as it gapes
  sc.cone(fog, 'body', W(T([13, 0, 28])), W(HT([21, 0, 27.5])), 6.2, 4.6, 2.6, more({ tag: 'neck' }));
  sc.ell(fog, 'head', W(HT([23.5, 0, 28])), AX(HT, [23.5, 0, 28], 5.2, 4.4, 4.2), 1.6, more({ tag: 'head' }));
  sc.cone(fog, 'head', W(HT([26.5, 0, 28])), W(HT([34.5, 0, 26.2])), 2.9, 1.6, 1.4, more({ tag: 'muzzle' }));
  sc.ell(fog, 'head', W(HT([35, 0, 26.6])), AX(HT, [35, 0, 26.6], 1.3, 1.25, 1.0), 0.6, more({ tag: 'nose' }));
  for (const s of [1, -1]) sc.cone(fog, 'head', W(HT([25.6, s * 1.6, 31.2])), W(HT([28.4, s * 2.6, 30.4])), 1.5, 1.0, 0.8, more({ tag: 'brow' }));
  // (its jaw, about its hinge below its ear)
  const hinge: V3 = [24.5, 0, 25.5];
  const ja = (Q.gape * 34 + 3) * D;
  const JR = (q: V3): V3 => {
    const v = sub(q, hinge);
    return HT(add(hinge, [v[0] * Math.cos(ja) + v[2] * Math.sin(ja), v[1], -v[0] * Math.sin(ja) + v[2] * Math.cos(ja)]));
  };
  sc.cone(fog, 'jaw', W(JR([25.5, 0, 25.2])), W(JR([33.2, 0, 24.6])), 2.0, 1.15, 0.8, more({ tag: 'jaw' }));
  if (Q.gape > 0.12) sc.ell(maw, 'maw', W(HT([29.5, 0, 25.6 - Q.gape * 1.5])), AX(HT, [29.5, 0, 25.6], 4, 1.4, 0.6 + Q.gape * 1.6), 0.3, more());
  // (its fangs: bone-white, bared as its lips draw back; its teeth along its jaws)
  const bare = Math.max(Q.snarl, Q.gape);
  for (const s of [1, -1]) {
    sc.cone(fang, 'fang', W(HT([33.2, s * 1.1, 25.9])), W(HT([33.3, s * 1.0, 25.9 - 1.6 - bare * 0.8])), 0.55, 0.12, 0.1, more());
    sc.cone(fang, 'fang', W(JR([32.4, s * 0.95, 24.8])), W(JR([32.5, s * 0.9, 24.8 + 1.4 + bare * 0.6])), 0.48, 0.1, 0.1, more());
    if (bare > 0.3) for (const f of [27.5, 29.5, 31]) sc.cone(fang, 'fang', W(HT([f, s * 1.5, 25.8])), W(HT([f, s * 1.45, 25.1])), 0.4, 0.15, 0.1, more());
  }
  // (its ears: pointed, laid back as `ears` says)
  for (const s of [1, -1]) {
    const lay = Q.ears * 62 * D;
    const b0: V3 = [23.5, s * 2.0, 31.8];
    const b1: V3 = [21.8, s * 3.3, 31.0];
    const up: V3 = [0, s * 0.8, 6.0];
    const tip: V3 = add(b0, [-2 - up[2] * Math.sin(lay), up[1] + s * 0.4, up[2] * Math.cos(lay)]);
    sc.tri(fog, 'ear' + s, W(HT(b0)), W(HT(b1)), W(HT(tip)), 0.7, 0.4, more({ tag: 'ear' }));
  }
  // ITS EYES: big, burning, set deep in a hollow under its brow (the one thing to know it by)
  const eyes: V3[] = [];
  for (const s of [1, -1]) {
    const e = HT([27.4, s * 2.35, 29.4]);
    sc.ell(eye, 'eye', W(e), AX(HT, [27.4, s * 2.35, 29.4], 1.25, 1.85, 1.6), 0.1, more());
    // (its heart white-hot)
    if (Q.eyes > 0.5) sc.mark(W(HT([28.2, s * 2.35, 29.5])), Q.eyes > 1.1 ? '#ffffff' : FLAME[4], 1, 1, 0, 0, 2.5);
    eyes.push(e);
  }
  // (its tail: low, streaming)
  const ta = Q.tail * D;
  const tr: V3 = [-21, 0, 26.5];
  const tailAt = (k: number): V3 => T(add(tr, [-14 * k * Math.cos(ta), Math.sin(k * 3) * 0.8, -14 * k * Math.sin(-ta) - 3 * k * k]));
  sc.cone(fog, 'tail', W(tailAt(0)), W(tailAt(0.5)), 3.2, 3.6, 1.6, more({ tag: 'tail' }));
  sc.cone(fog, 'tail', W(tailAt(0.5)), W(tailAt(1)), 3.6, 1.6, 1.4, more({ tag: 'tail' }));
  // ITS LEGS: fog to the knee and hock, lost below (never touching the ground: its glide); each swung as the pose says
  const legsAt: readonly [V3, number, number][] = [
    [[11, 3.8, 20], Q.legs[0], 1],
    [[11, -3.8, 20], Q.legs[1], 1],
    [[-15, 3.6, 21], Q.legs[2], -1],
    [[-15, -3.6, 21], Q.legs[3], -1],
  ];
  legsAt.forEach(([root, swing, fore], i) => {
    const a = (swing + Q.stretch * (fore > 0 ? 55 : -60)) * D;
    const r = T(root);
    const L1 = fore > 0 ? 9 : 9.5;
    const k1: V3 = add(r, [Math.sin(a) * L1, 0, -Math.cos(a) * L1]);
    // (the lower leg: bent back at the knee, forward at the hock, short, fading)
    const bendA = a + (fore > 0 ? -0.35 : 0.55) - Q.crouch * (fore > 0 ? 0.6 : -0.6);
    const k2: V3 = add(k1, [Math.sin(bendA) * 6.5, 0, -Math.cos(bendA) * 6.5]);
    sc.cone(fog, 'leg' + i, W(r), W(k1), fore > 0 ? 3.4 : 4.0, 2.2, 1.6, more({ tag: 'leg' }));
    if (k2[2] > 3) sc.cone(fog, 'leg' + i, W(k1), W(k2), 2.2, 1.2, 1.0, more({ tag: 'shin' }));
  });
  // (another painter told where every dot of it lies: art/wolf_picked.ts)
  if (seen) for (const m of sc.mats) { const own0 = m.paint; m.paint = (h) => (seen(h), own0 ? own0(h) : null); }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  void lerp;
  return { ...d, at, eyes, jaws: HT([32.5, 0, 25.4]), solid: [eye, fang] };
}
