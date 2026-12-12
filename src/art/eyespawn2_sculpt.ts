// THE EYESPAWN REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026:
// “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot: act1/spawn2.gd), off
// until his yes.
//
// WHAT WAS WRONG WITH IT (art/eyespawn.ts): a grey mottled ball on long thin stilts, a spider more than his child; its one eye, what you
// know it by, a small spot off on the ball's side; its arms grey rods.
//
// THE EYESPAWN (floor 10, the Sunken Fen; his brief of 16 Oct 2026, art/eyespawn.ts, kept): the Drowned Eye's child. “An eye on
// tentacles (Recommended)”: A PALE VEINED EYEBALL AS BIG AS A BARREL, the most of it, its iris the enemy's fire (pink at its rim
// burning to gold) about a black slit, staring out of a cup of his drowned flesh: thick wet lids that narrow and blink, a heavy knotted
// brow scowling down over it; under it a squat mantle and A CLUSTER OF SHORT PALE TENTACLES, thick at the root, curling at their tips,
// suckers under them: five it hauls itself on, two longer ones coiled at its sides that it lashes with. “The knight's height”. Weed of
// the fen hanging off it. “Not a cartoon googly eye”: its eye set deep in its flesh, veined, wet. The enemy's one-pixel pink edge.
// Nothing cyan.

import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const toneOf = (r: Ramp, k: number): string => r[clamp(Math.round(k), 0, 4)];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

export const EY_CANVAS = { w: 240, h: 220, ax: 120, ay: 160 } as const;
export const TILE3 = 39.191835884530846;

/** His colours (art/drowned_eye.ts): its white, his veins of the swamp's violet; its flesh drowned and bruised; its arms pale. */
export const SCLERA: Ramp = ['#4c4642', '#7c7266', '#a89c8a', '#cdc1a9', '#ebe2ca'];
export const VEIN: Ramp = ['#2e1830', '#4a2448', '#6e3466', '#8c4a7a', '#a8649a'];
export const FLESH: Ramp = ['#120e14', '#231c26', '#382e3a', '#514352', '#6c5a68'];
export const MOTTLE: Ramp = ['#161a16', '#252b24', '#384034', '#4c5646', '#626e58'];
export const ARM: Ramp = ['#33283a', '#5c4a5a', '#8a737c', '#b49c98', '#d8c4b4'];
export const SUCKER: Ramp = ['#4a3442', '#7a5868', '#a8808a', '#d0aaa8', '#ecd2c4'];
export const WEED: Ramp = ['#121c12', '#1c2a18', '#2a3c22', '#3c522c', '#506838'];
export const LIDWET = '#b06a86';
export const PUPIL = '#0c060c';
export const IRIS = FLAME;

/** One of its two lashing arms: which way round it grows out (degrees from its forward toward its left), how steeply it rises (+) or
 *  hangs (−), how it coils (half-turns of it curled, more toward its tip), which way it coils (degrees round its length from up toward
 *  its own left, the right arm's mirrored), how long it is let out (its lengths). */
export interface ArmPose {
  yaw: number;
  rise: number;
  coil: number;
  lean: number;
  long: number;
}
/** One of its five legs: where its tip is (its own lengths about the floor point under it: forward, left, up), how its tip curls. */
export interface LegPose {
  tip: V3;
  curl: number;
}
/** ITS POSE. */
export interface EyPose {
  /** Its eye and mantle moved (forward, left, up); leant back (−) or forward (+) about its mantle's foot; tipped to its left (+). */
  body: V3;
  pitch: number;
  roll: number;
  /** How big it is (1 grown; less as it hatches); its eye swollen (1 as it is; more as it swells to burst). */
  size: number;
  swell: number;
  /** Its iris's turn from where its flesh faces (degrees: to its left +, up +). */
  look: [number, number];
  /** Its lids (0 wide open, 1 shut); its slit's width (0.18 as it is); how hot its iris burns (1 as it is). */
  lid: number;
  slit: number;
  flare: number;
  /** Its brow drawn down (0 to 1). */
  scowl: number;
  legs: LegPose[];
  arms: [ArmPose, ArmPose];
  /** Its eye torn open (0 whole to 1 emptied); slumped (0 up to 1 a slack heap on the floor); its mantle's breath (−1 to 1). */
  burst: number;
  slack: number;
  breath: number;
  /** Its fire gone out (0 burning to 1 out). */
  dark: number;
}

/** Its legs: where each grows from round under it (degrees from its forward toward its left), how far out each tip rests. */
export const LEG_AT = [36, 104, 180, -104, -36] as const;
export const LEG_OUT = 25;
export const ARM_AT = 78;
/** Its eye: how big (its lengths: the knight is 58 tall), how high its middle stands. */
export const EYE_R = 14;
export const EYE_UP = 38;
/** How far its eye's cup is turned up from level (so that it stares up at the knight). */
export const EYE_TILT = 14;
/** What it turns its upper body about: the foot of its mantle. */
const PIV: V3 = [0, 0, 16];

export const restLegs = (): LegPose[] => LEG_AT.map((a, i) => ({ tip: [Math.cos(a * D) * LEG_OUT, Math.sin(a * D) * LEG_OUT, 0] as V3, curl: 0.6 + 0.15 * (i % 2) }));
export const EY_STAND: EyPose = {
  body: [0, 0, 0],
  pitch: 0,
  roll: 0,
  size: 1,
  swell: 1,
  look: [0, -6],
  lid: 0.08,
  slit: 0.18,
  flare: 1,
  scowl: 0.25,
  legs: restLegs(),
  arms: [
    { yaw: ARM_AT, rise: 62, coil: 1.2, lean: 215, long: 30 },
    { yaw: -ARM_AT, rise: 62, coil: 1.2, lean: 215, long: 30 },
  ],
  burst: 0,
  slack: 0,
  breath: 0,
  dark: 0,
};

export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), [0, 0, u]);
  return { F, L, P };
}

/** Its upper body's turn: a point of it as it stands (its own lengths), where it is now: leant, tipped, grown, slumped, moved. */
export function bodyOf(Q: EyPose): (q: V3) => V3 {
  const cp = Math.cos(Q.pitch * D);
  const sp = Math.sin(Q.pitch * D);
  const cr = Math.cos(Q.roll * D);
  const sr = Math.sin(Q.roll * D);
  const sink = Q.slack * 19;
  return (q: V3): V3 => {
    const v = sub(q, PIV);
    // (leant forward about its left; then tipped about its forward)
    const f1 = v[0] * cp + v[2] * sp;
    const u1 = -v[0] * sp + v[2] * cp;
    const l2 = v[1] * cr - u1 * sr;
    const u2 = v[1] * sr + u1 * cr;
    const p: V3 = add(add([f1, l2, u2], PIV), Q.body);
    // (slumped: sunk down onto the floor, spread out over it)
    const s: V3 = [p[0] * (1 + Q.slack * 0.35), p[1] * (1 + Q.slack * 0.35), p[2] - sink * clamp(p[2] / 30, 0.25, 1.2)];
    return mul(s, Q.size);
  };
}
/** Its eye's middle, and the ways its eye's cup faces (forward, left, up), and where its iris looks. */
export function eyeOf(Q: EyPose): { E: V3; f: V3; l: V3; u: V3; look: V3; R: number } {
  const B = bodyOf(Q);
  const E = B([0, 0, EYE_UP]);
  const f = norm(sub(B([10, 0, EYE_UP + 10 * Math.tan(EYE_TILT * D)]), E));
  const l = norm(sub(B([0, 10, EYE_UP]), E));
  const u = norm(cross3(f, l));
  const ly = Q.look[0] * D;
  const lp = Q.look[1] * D;
  const look = norm(add(add(mul(f, Math.cos(ly) * Math.cos(lp)), mul(l, Math.sin(ly) * Math.cos(lp))), mul(u, Math.sin(lp))));
  return { E, f, l, u, look, R: EYE_R * Q.size * Q.swell * (1 - Q.burst * 0.18) };
}
/** Where an arm grows from, a leg grows from (`deg` round from its forward), on its mantle. */
export function rootOf(Q: EyPose, deg: number, up: number, out: number): V3 {
  return bodyOf(Q)([Math.cos(deg * D) * out, Math.sin(deg * D) * out, up]);
}

/** A curve from `a` to `d` by way of `b` and `c`, as `n` + 1 points. */
function bez(a: V3, b: V3, c: V3, d: V3, n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const m = 1 - s;
    out.push(add(add(mul(a, m * m * m), mul(b, 3 * m * m * s)), add(mul(c, 3 * m * s * s), mul(d, s * s * s))));
  }
  return out;
}
/** A leg's spine (root first): out and over in a low arch from under it, down to its tip, its end curled along the floor. */
export function legSpine(Q: EyPose, i: number): V3[] {
  const a = LEG_AT[i];
  const root = rootOf(Q, a, 19, 6.5);
  const L = Q.legs[i];
  const z = Q.size;
  const tip = mul(L.tip, 1);
  const out = norm([tip[0] - root[0], tip[1] - root[1], 0], [Math.cos(a * D), Math.sin(a * D), 0]);
  const side = norm(cross3([0, 0, 1], out), [0, 1, 0]);
  const hump = (5 + 3 * (1 - Q.slack)) * z;
  const arch = bez(root, add(root, add(mul(out, 7 * z), [0, 0, hump * 0.45])), add(tip, add(mul(out, -6 * z), [0, 0, hump])), add(tip, [0, 0, 1.6 * z]), 9).map((q, k) => {
    // (a tentacle, not a leg: it winds as it goes)
    const s = k / 9;
    return add(q, mul(side, 1.6 * z * Math.sin(Math.PI * s) * Math.sin(Math.PI * s * 2 + i * 1.9)));
  });
  // (its tip curled along the floor, up and round)
  const c = L.curl;
  const dir = i % 2 ? 1 : -1;
  let p = arch[arch.length - 1];
  for (let k = 0; k < 5; k++) {
    const ang = (k + 1) * c * 0.6 * dir;
    const h = norm(add(mul(out, Math.cos(ang)), add(mul(side, Math.sin(ang)), [0, 0, 0.5 * c * (k / 4)])));
    p = add(p, mul(h, 2.0 * z));
    if (p[2] < 0.5 * z) p = [p[0], p[1], 0.5 * z];
    arch.push(p);
  }
  return arch;
}
/** An arm's spine (root first): grown out round its side, rising, its length coiling up over and in toward its tip. */
export function armSpine(Q: EyPose, s: 0 | 1): V3[] {
  const A = Q.arms[s];
  const root = rootOf(Q, s ? -ARM_AT : ARM_AT, 25, 11.5);
  const z = Q.size;
  const out: V3 = [Math.cos(A.yaw * D), Math.sin(A.yaw * D), 0];
  const a0 = norm(add(mul(out, Math.cos(A.rise * D)), [0, 0, Math.sin(A.rise * D)]));
  // (the way it coils: `lean` degrees round its length from up toward its own left (the right arm's mirrored): 0 curling up over,
  // 180 curling over and down away from its body)
  const vUp = norm(sub([0, 0, 1], mul(a0, a0[2])), [-out[0], -out[1], 0]);
  const hSide: V3 = [Math.cos((A.yaw + 90) * D), Math.sin((A.yaw + 90) * D), 0];
  const hS = norm(sub(hSide, mul(a0, dot3(hSide, a0))), hSide);
  const ln = (s ? -A.lean : A.lean) * D;
  const bendTo = norm(add(mul(vUp, Math.cos(ln)), mul(hS, Math.sin(ln))));
  const n = 14;
  const seg = (A.long * z) / n;
  const pts: V3[] = [root];
  let p = root;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const th = A.coil * Math.PI * t ** 1.6;
    const d = norm(add(mul(a0, Math.cos(th)), mul(bendTo, Math.sin(th))));
    p = add(p, mul(d, seg));
    if (p[2] < 0.7 * z) p = [p[0], p[1], 0.7 * z];
    pts.push(p);
  }
  return pts;
}

export type EyDrawn = Drawn & { at: (p: V3) => [number, number]; eye: ReturnType<typeof eyeOf>; iris: V3; drips: V3[]; arms: V3[][] };

/** THE EYESPAWN at `pose`, turned `yaw` degrees to its left of facing the eye's lower right; on its canvas. */
export function sculptEyespawn(view: PaintView, pose: Partial<EyPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = EY_CANVAS): EyDrawn {
  const Q: EyPose = { ...EY_STAND, ...pose };
  const sc = new Sculpt();
  const { P } = frameOf(yaw);
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const Wd = (q: V3): V3 => P(q[0], q[1], q[2]);
  const B = bodyOf(Q);
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const more = (x: Record<string, unknown> = {}): Record<string, unknown> => ({ ...x, ...floor });
  const z = Q.size;
  const eye = eyeOf(Q);
  const { E, f: ef, l: el, u: eu, look, R } = eye;
  const EW = W(E);
  const lookW = sub(W(add(E, look)), EW);
  const efW = sub(W(add(E, ef)), EW);
  const elW = sub(W(add(E, el)), EW);
  const euW = sub(W(add(E, eu)), EW);
  const AX = (at: V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const o = W(B(at));
    const w = (v: V3): V3 => sub(W(B(add(at, v))), o);
    return [w([rf, 0, 0]), w([0, rl, 0]), w([0, 0, ru])];
  };

  // ITS EYE: pale and veined, its iris the enemy's fire about a black slit, wet
  const fire = (k: number): string => {
    const lit = k + (Q.flare - 1) * 0.9 - Q.dark * 4;
    if (Q.dark > 0.55) return toneOf(SCLERA, 1 + lit * 0.2);
    return toneOf(IRIS, lit);
  };
  const lk = look;
  const lh = norm(cross3([0, 0, 1], lk), el);
  const lv = cross3(lk, lh);
  const lhW = sub(W(add(E, lh)), EW);
  const lvW = sub(W(add(E, lv)), EW);
  const eyeM = sc.mat({
    ramp: SCLERA,
    crease: 0.35,
    paint: (h: Hit) => {
      // (back in its own lengths: the way from its middle)
      const w = sub(h.p, EW);
      const r = Math.hypot(w[0], w[1], w[2]) || 1;
      const nW: V3 = [w[0] / r, w[1] / r, w[2] / r];
      // (W turns its own frame to the world's; its own lengths are the world's, so its frame's ways are found the same)
      const c = dot3(nW, lookW);
      const a = dot3(nW, lhW);
      const b = dot3(nW, lvW);
      // (torn: its front gone, its inside dark, its torn edge pale and ragged)
      if (Q.burst > 0) {
        const ang = Math.atan2(b, a);
        const rag = 0.1 * Math.sin(ang * 7 + 1.3) + 0.06 * Math.sin(ang * 17);
        if (c > 0.78 - 0.5 * Q.burst + rag) return c > 0.86 - 0.4 * Q.burst + rag ? (hash(h.x, h.y, 907) > 0.7 ? VEIN[1] : '#1a0c18') : hash(h.x, h.y, 909) > 0.5 ? SCLERA[Math.max(0, h.tone - 1)] : VEIN[2];
      }
      const IR = 0.5;
      const rr = Math.hypot(a, b);
      if (c > 0 && rr < IR) {
        const k = rr / IR;
        const half = Q.slit * IR * Math.sqrt(Math.max(0, 1 - (b / IR) ** 2));
        if (Math.abs(a) < half) return Q.dark > 0.55 ? SCLERA[0] : PUPIL;
        if (Math.abs(a) < half + 0.035) return fire(1);
        const ray = Math.abs(Math.sin(Math.atan2(b, a) * 11 + k * 6)) < 0.3;
        if (k > 0.92) return Q.dark > 0.55 ? SCLERA[1] : '#3a0a2c';
        if (k > 0.76) return fire(ray ? 0.6 : 1.4);
        if (k > 0.52) return fire(ray ? 1.6 : 2.4);
        if (k > 0.28) return fire(ray ? 2.6 : 3.3);
        return fire(4);
      }
      // (its wet shine, a fleck where the light catches it)
      if (h.nl > 0.993 && c > -0.2) return '#fffcee';
      // (his veins: winding in from its back, thinning toward its iris; branching)
      const ang = Math.atan2(b, a);
      const away = Math.acos(clamp(c, -1, 1));
      const meander = Math.sin(ang * 5 + 3.0 * Math.sin(away * 4 + ang * 2));
      const twig = Math.sin(ang * 12 + away * 9 + 1.7 * Math.sin(away * 11));
      // (each about a pixel and a half wide wherever it runs: wider in its angle where it runs in close to its back)
      const wide = Math.min(0.55, 0.23 / Math.max(0.25, Math.sin(away)));
      if ((Math.abs(meander) < wide * Math.min(1, (away - 0.62) * 2) && away > 0.62) || (Math.abs(twig) < wide * 0.45 && away > 1.15)) return VEIN[clamp(h.tone - (away > 2.2 ? 1 : 0), 1, 3)];
      // (bloodshot toward its back, where it sinks into its cup)
      if (away > 1.9 && hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 31) > 0.86) return VEIN[clamp(h.tone, 2, 4)];
      // (a dark ring round its iris, deep under its surface)
      if (c > 0 && rr < IR + 0.06) return SCLERA[Math.max(0, h.tone - 1)];
      return null;
    },
  });
  // (slumped: its emptied eye sagging flat)
  const sq = 1 - 0.5 * Q.slack;
  sc.ell(eyeM, 'eye', EW, [mul(efW, R), mul(elW, R), mul(euW, R * 0.96 * sq)], 0.4, more({ tag: 'eye' }));
  if (Q.burst > 0) {
    // (torn: its front caved in)
    const hole = add(EW, mul(lookW, R * (1.05 - 0.15 * Q.burst)));
    sc.ell(eyeM, 'eye', hole, [mul(lookW, R * 0.7 * Q.burst), mul(elW, R * (0.35 + 0.5 * Q.burst)), mul(euW, R * (0.3 + 0.45 * Q.burst))], 1.0, { carve: true });
  }

  // ITS FLESH: the cup its eye sits deep in, its lids (wet, pink inside), its mantle under it, knotted, mottled, veined
  const fleshPaint = (h: Hit): string | null => {
    const w = sub(h.p, EW);
    const r = Math.hypot(w[0], w[1], w[2]);
    // (its lids' wet edge, where they meet its eye)
    if (h.prim.tag === 'cup' && r < R + 0.85 * z && dot3(w, efW) > 0) return h.tone >= 2 ? LIDWET : '#6a3450';
    if (h.prim.tag === 'wart') return h.tone >= 3 ? MOTTLE[4] : toneOf(MOTTLE, h.tone);
    const q = h.p;
    if (Math.abs(Math.sin(q[0] * 0.55 + 2.2 * Math.sin(q[2] * 0.4 + q[1] * 0.3))) < 0.07) return VEIN[clamp(h.tone, 1, 3)];
    if (hash(Math.floor(h.x / 3), Math.floor(h.y / 3), 900) > 0.6) return toneOf(MOTTLE, h.tone);
    return null;
  };
  const flesh = sc.mat({ ramp: FLESH, crease: 0.55, paint: fleshPaint });
  const brow = sc.mat({ ramp: FLESH, crease: 0.55, meld: true, paint: fleshPaint });
  // (the cup: a bowl of its flesh under its eye, its eye's top and back bare above it, pale and veined)
  sc.ell(flesh, 'body', add(add(EW, mul(euW, -0.42 * R)), mul(efW, -1.2 * z)), [mul(efW, R + 1.6 * z), mul(elW, R + 1.3 * z), mul(euW, R * 0.78 * sq)], 2.2, { tag: 'cup', cuts: [...floor.cuts, { n: euW, o: dot3(EW, euW) - 0.02 * R }] });
  // (its lids: a thick band of flesh round the front of its eye, an opening cut in it before its iris, its edges arched, narrowing
  // as they close)
  const open = 1 - clamp(Q.lid, 0, 1);
  const lidR = R + 1.7 * z;
  sc.ell(flesh, 'body', EW, [mul(efW, lidR), mul(elW, lidR), mul(euW, lidR * sq)], 1.4, { tag: 'cup', cuts: [...floor.cuts, { n: mul(efW, -1), o: -dot3(EW, efW) - R * 0.5 }] });
  if (open > 0.02) sc.ell(flesh, 'body', add(EW, mul(efW, R * 1.02)), [mul(efW, R * 0.92), mul(elW, R * (0.78 + 0.08 * open)), mul(euW, R * 0.7 * open)], 1.1, { carve: true, tag: 'cup' });
  // (its mantle: squat under its eye, the foot of it on its legs)
  const br = 1 + Q.breath * 0.05;
  sc.ell(flesh, 'body', W(B([-2.5, 0, 25])), AX([-2.5, 0, 25], 11.5 * br, 11 * br, 9 * br), 3.0, more({ tag: 'mantle' }));
  sc.ell(flesh, 'body', W(B([-1, 0, 18])), AX([-1, 0, 18], 8.5, 8.5, 4.5), 2.4, more({ tag: 'mantle' }));
  // (knots of its flesh, warts on its mantle and round its cup)
  for (let k = 0; k < 9; k++) {
    const a = (k * 137 + 20) * D;
    const up = 21 + (k % 3) * 6;
    const rad = 10.5 - (k % 3) * 1.2;
    const c: V3 = [-2.5 + Math.cos(a) * rad, Math.sin(a) * rad, up];
    if (c[0] > 6) continue;
    const s = 1.2 + hash(k, 1, 41) * 1.0;
    sc.ell(flesh, 'body', W(B(c)), AX(c, s, s, s * 0.8), 0.8, more({ tag: 'wart' }));
  }
  // (its brow: heavy and knotted, scowling down over its eye)
  const bw = (q: V3): V3 => add(EW, add(add(mul(efW, q[0] * z), mul(elW, q[1] * z)), mul(euW, (q[2] - Q.scowl * 2.4) * z)));
  const browPts: V3[] = [[R * 0.42, R * 0.86, R * 0.66], [R * 0.66, R * 0.42, R * 0.84], [R * 0.72, 0, R * 0.86], [R * 0.66, -R * 0.42, R * 0.84], [R * 0.42, -R * 0.86, R * 0.66]];
  for (let k = 0; k + 1 < browPts.length; k++) {
    const a = browPts[k];
    const b = browPts[k + 1];
    const ra = k === 0 || k === 3 ? 2.2 : 3.0;
    const rb = k === 0 || k === 3 ? 3.0 : 2.2;
    sc.cone(brow, 'brow', bw(a), bw(b), ra * z, rb * z, 1.6, more({ tag: 'brow' }));
  }
  for (const [k, q] of browPts.slice(1, 4).entries()) sc.ell(brow, 'brow', bw([q[0] + 0.6, q[1] + (k - 1) * 1.2, q[2] + 1.3]), [mul(efW, 1.6 * z), mul(elW, 1.8 * z), mul(euW, 1.4 * z)], 0.8, more({ tag: 'wart' }));
  // (its lower lid's rim, a fold under its eye)
  for (const s of [1, -1]) sc.cone(brow, 'brow', bw([R * 0.62, s * R * 0.62, -R * 0.62]), bw([R * 0.8, 0, -R * 0.74]), 1.5 * z, 1.9 * z, 1.2, more({ tag: 'lid' }));

  // ITS LEGS: short, thick at the root, pale; suckers under them; their tips curled
  const arm = sc.mat({
    ramp: ARM,
    crease: 0.45,
    paint: (h: Hit) => {
      const n = h.n;
      const pr = h.prim as unknown as { a: V3; b: V3; k: string; seg?: number };
      if (n[2] < -0.25 && pr.k === 'cone') {
        // (its suckers: rings along its underside)
        const ab = sub(pr.b, pr.a);
        const along = dot3(sub(h.p, pr.a), ab) / (dot3(ab, ab) || 1);
        const ring = ((along + (pr.seg ?? 0)) * 1.0) % 1;
        if (ring > 0.2 && ring < 0.55) return ring > 0.3 && ring < 0.45 ? SUCKER[1] : SUCKER[clamp(h.tone + 1, 2, 4)];
        return toneOf(SUCKER, h.tone);
      }
      // (mottled and veined along its top)
      if (n[2] > 0.5 && hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 77) > 0.72) return toneOf(ARM, h.tone - 1);
      if (Math.abs(Math.sin(h.p[0] * 0.9 + h.p[1] * 0.7 + 1.5 * Math.sin(h.p[2] * 0.6))) < 0.06 && n[2] > 0.1) return VEIN[clamp(h.tone, 1, 3)];
      return null;
    },
  });
  const tube = (pts: V3[], r0: number, r1: number, piece: string, tag: string): void => {
    const n = pts.length - 1;
    const r = (k: number): number => (r1 + (r0 - r1) * (1 - k / n) ** 1.35) * z;
    for (let k = 0; k < n; k++) {
      const ra = r(k);
      const rb = r(k + 1);
      sc.cone(arm, piece, Wd(pts[k]), Wd(pts[k + 1]), ra, rb, 1.2, more({ tag, seg: k }));
    }
  };
  const drips: V3[] = [];
  Q.legs.forEach((_, i) => {
    const sp = legSpine(Q, i);
    tube(sp, 4.0, 0.4, 'leg' + i, 'leg');
    drips.push(sp[Math.floor(sp.length * 0.45)]);
  });
  // ITS TWO ARMS: longer, coiled up at its sides, let out to lash
  const arms: V3[][] = [];
  for (const s of [0, 1] as const) {
    const sp = armSpine(Q, s);
    tube(sp, 3.2, 0.4, 'arm' + s, 'arm');
    arms.push(sp);
  }
  // WEED OF THE FEN: strands hanging off its mantle and its cup
  const weed = sc.mat({ ramp: WEED, crease: 0.3 });
  for (let k = 0; k < 6; k++) {
    const a = (k * 61 + 150) * D;
    const top: V3 = [-3 + Math.cos(a) * 11, Math.sin(a) * 11, 30 - (k % 2) * 6];
    if (Q.slack > 0.6) break;
    const hang = 7 + hash(k, 2, 51) * 6;
    const mid: V3 = add(top, [Math.cos(a) * 1.5, Math.sin(a) * 1.5, -hang * 0.55]);
    const end: V3 = add(top, [Math.cos(a) * 2.2, Math.sin(a) * 2.2 + Math.sin(k + Q.breath) * 0.8, -hang]);
    sc.cone(weed, 'weed', W(B(top)), W(B(mid)), 0.8 * z, 0.55 * z, 0.4, more({ tag: 'weed' }));
    sc.cone(weed, 'weed', W(B(mid)), W(B(end)), 0.55 * z, 0.25 * z, 0.3, more({ tag: 'weed' }));
    drips.push(B(end));
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(P(p[0], p[1], p[2]));
    return [q[0], q[1]];
  };
  return { ...d, at, eye, iris: add(E, mul(look, R * 1.02)), drips, arms };
}
