// THE LOBSTER: one of floor 13's double boss (the other: art/crane.ts). How he MOVES is art/pair_moves.ts; the bake, tools/pair_bake.ts. In the game behind PAIR_ANEW
// (godot/scripts/pair_anew.gd), off. HIS WORDS, 25 Dec 2026: “a giant lobster and a giant crane. He grabs, she stabs. HIM: snaps and smashes with two huge claws, and
// shoots backwards across the yard with his tail, through everything in the way.”
// WHO HE IS: a real lobster, as large as a hay cart and as heavy. At a glance: THE CLAWS, a lobster's own two and no two alike. On his right the CRUSHER, blunt,
// knobbed, as broad as his whole front; on his left the CUTTER, longer, saw-edged. He is never turned over as in a mirror: the crusher stays on his right.
// WHAT HE IS MADE OF: blue-black plates under one hard light; rust red at the joints, at the roots of his limbs and under his tail; a pale belly (one sees it when he
// rears, and when he lies on his side); teeth, thorns and worn edges of horn; barnacles, for he is old. His feelers are red whips and say how he is.
// Lengths: 39.19 a tile, the knight 58 high; x the way he faces, y to his left, z up, from his middle.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { BURN, D, HORN, LIME, PALE, PINKED, RUST, SHELL, WHITE, at3, bones, clamp, cutFloor, mixn, spike, sq, through, turn, worldOf } from './pair_kit';
import type { Place } from './pair_kit';

export const LB_CANVAS = { w: 640, h: 500, ax: 320, ay: 330 } as const;

/** A claw: where the middle of its palm is, which way it points, which way its flat looks (his own frame); how far it is open (0 shut, 1 as wide as the knight is tall). */
export interface Arm { hand: V3; fwd: V3; up: V3; open: number; elbow?: V3 }
export interface LbPose extends Place {
  /** Where each foot is: over the floor, or (`loose`) in his own frame, off it. 0 1 the first pair (left, right), and so on back. */
  feet: V3[];
  loose: boolean;
  /** His tail: how far each of its six rings points down from straight back; how far to his left; how far its fan is spread (0 to 1). */
  tail: number[];
  wag: number[];
  fan: number;
  /** 0 his left: the cutter; 1 his right: the crusher. */
  arms: [Arm, Arm];
  /** His feelers: of each its four lengths, [out to its side, up] in degrees. */
  ants: [[number, number][], [number, number][]];
  /** His eyes' burn (0 out), their stalks' lean forward; the light on the cutter's edge; his small mouth limbs' round. */
  eyes: number;
  stalk: number;
  glint: number;
  chew: number;
  alive: boolean;
}

// --- HOW HE IS BUILT -----------------------------------------------------------------------------------------------------------------------------------
/** His middle over the floor as he stands. */
export const LB_Z = 26;
export const LB_HIP: V3[] = [[24, 14, -8], [24, -14, -8], [10, 16, -9], [10, -16, -9], [-5, 16, -9], [-5, -16, -9], [-19, 14, -8], [-19, -14, -8]];
export const LB_FEET: V3[] = [[47, 38, 0], [47, -38, 0], [20, 49, 0], [20, -49, 0], [-9, 49, 0], [-9, -49, 0], [-38, 42, 0], [-38, -42, 0]];
const LEG = [27, 36];
const SHOULDER: V3 = [33, 15, -5];
/** From his shoulder to his elbow, and on to the claw's heel. */
const ARM = [31, 24];
export const TAIL_ROOT: V3 = [-37, 0, 0];
export const TAIL_LEN = [13.5, 13.5, 13, 12.5, 12, 11];
/** From the middle of the palm: back to the wrist, on to where the fingers begin, their length: the cutter, the crusher. */
export const CLAW = [{ back: 20, root: 18, long: 62 }, { back: 24, root: 18, long: 38 }] as const;

export interface Claw { hand: V3; wrist: V3; elbow: V3; shoulder: V3; fwd: V3; into: V3; up: V3 }
/** Claw `k` as it lies (his own frame): `into`: across it, toward its loose finger, which is on his inner side. */
export function clawOf(P: LbPose, k: number): Claw {
  const s = k ? -1 : 1, A = P.arms[k], fwd = norm(A.fwd), up = sq(A.up, fwd), shoulder: V3 = [SHOULDER[0], s * SHOULDER[1], SHOULDER[2]];
  const wrist = at3(A.hand, fwd, -CLAW[k].back), into = mul(cross(up, fwd), -s);
  const got = bones(shoulder, wrist, ARM[0], ARM[1], A.elbow ?? [-0.35, s * 0.9, 0.7]);
  return { hand: A.hand, wrist, elbow: got.mid, shoulder, fwd, into, up };
}
/** The two points of claw `k` (his own frame): of its loose finger, of its fast one. */
export function tipsOf(P: LbPose, k: number): [V3, V3] {
  const c = clawOf(P, k), C = CLAW[k], o = clamp(P.arms[k].open, 0, 1.2), s = k ? -1 : 1;
  const root = at3(c.hand, c.fwd, C.root);
  return [at3(at3(root, c.into, C.long * 0.16), turn(c.fwd, c.up, -s * -1 * (4 + 66 * o)), C.long), at3(at3(root, c.into, -C.long * 0.16), turn(c.fwd, c.up, -s * (4 + 14 * o)), C.long)];
}
/** His tail's joints and the way each ring points (his own frame). */
export function tailOf(P: Pick<LbPose, 'tail' | 'wag'>): { pts: V3[]; dirs: V3[]; ups: V3[] } {
  const pts: V3[] = [TAIL_ROOT], dirs: V3[] = [], ups: V3[] = [];
  let p = TAIL_ROOT;
  P.tail.forEach((d, i) => {
    const a = d * D, w = P.wag[i] * D, dir: V3 = [-Math.cos(a) * Math.cos(w), Math.cos(a) * Math.sin(w), -Math.sin(a)];
    dirs.push(dir); ups.push(norm([-Math.sin(a) * Math.cos(w), Math.sin(a) * Math.sin(w), Math.cos(a)]));
    p = at3(p, dir, TAIL_LEN[i]); pts.push(p);
  });
  return { pts, dirs, ups };
}

/** HIM as a solid. `near`: only the slim finger that lies round the waist of the hero he holds, on the side toward us (`near`: how near a point is, seen from there): it is drawn over him. */
export function lobsterSolid(P: LbPose, near?: (p: V3) => number): Solid7 {
  const b = new Solid7();
  b.parted = true;
  b.fire = PINKED;
  const W = (p: V3): V3 => worldOf(P, p), O = W([0, 0, 0]), T = (v: V3): V3 => sub(W(v), O);
  const Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
  // --- his stuffs ---
  const horn = b.stuff({ ramp: HORN, gain: 1.35, lift: 0.1, gloss: 0.93, shine: 1, bold: 1.4 });
  const rust = b.stuff({ ramp: RUST, gain: 1.55, lift: -0.02, gloss: 0.975, shine: 1, whole: 3, bold: 1.2 });
  const deep = b.stuff({ ramp: RUST, gain: 0.8, lift: -0.26, takes: 0.4 });
  const pale = b.stuff({ ramp: PALE, gain: 1.2, lift: 0.12, least: 2, whole: 4 });
  const plain = b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.27, gloss: 0.985, shine: 2, whole: 4 });
  /** A plate: worn to horn along its hind edge (`u` 0) in places; at its foot the rust comes up, uneven; a few pale flecks over it, as a lobster has them. */
  const plate = (seed: number, lip: number, foot: number, flecks = 0.5): number => b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.27, gloss: 0.986, shine: 2, whole: 4, paint: (u, v, t) => {
    const c = Math.floor(v * 26), s = 1 - Math.abs(v - 0.5) * 2;
    if (u < lip * (0.45 + 0.8 * hash(c >> 1, seed, 3)) && hash(c >> 1, seed, 9) > 0.18) return [horn, clamp(t + 1, 2, 5)];
    const e = foot * (0.6 + 0.8 * hash(c, seed, 7)) + 0.03 * Math.sin(v * 50 + seed);
    if (s < e) return [rust, t];
    if (s < e + 0.16 && hash(Math.floor(u * 6), Math.floor(v * 36) + seed * 7, 5) > 1 - 0.22 * flecks) return [horn, clamp(t, 1, 4)];
    return 0;
  } });
  const burn = b.stuff({ ramp: BURN, takes: 0, glows: true, gain: 1.3, lift: P.eyes > 0.2 ? 0.05 + 0.1 * (P.eyes - 1) : -0.4, bold: 1.5 });
  const lime = b.stuff({ ramp: LIME, gain: 1.4, lift: 0.04, bold: 1.2 });
  const dark = b.stuff({ ramp: SHELL, gain: 0.6, lift: -0.34, takes: 0.4 });
  const edgeM = b.stuff({ ramp: HORN, gain: 1.2, lift: 0.14, bold: 1.5, paint: (_u, _v, t) => (P.glint > 0.5 ? [flash, 6] : 0) });
  const flash = b.stuff({ ramp: WHITE, takes: 0, glows: true, lift: 0.4 });

  // --- HIS CLAWS -----------------------------------------------------------------------------------------------------------------------------------------
  /** A finger: along `d` from `r`, bowed toward `e` (its biting side) at its end; `u`: the claw's flat. Its foot `w` broad, `h` thick. */
  const finger = (name: string, m: number, r: V3, d: V3, e: V3, u: V3, L: number, w: number, h: number, bow: number, blunt: number, hump: number): ((f: number, side: number) => V3) => {
    const mid = (f: number): V3 => at3(at3(r, d, f * L), e, bow * f * f * L - hump * Math.sin(Math.PI * clamp(f)) * L);
    const wide = (f: number): number => w * mixn(1 + 0.12 * Math.sin(Math.PI * f), blunt, f ** 1.5);
    const rows = [-0.12, 0.1, 0.32, 0.56, 0.78, 0.93, 1.0].map((f, i) => {
      const c = mid(f), q = i === 6 ? 0.45 : i === 5 ? 0.86 : 1, hw = wide(clamp(f)) * q, hh = h * mixn(1, blunt * 0.9, clamp(f) ** 1.4) * q;
      // (its biting side flat, its back round: seven planes)
      return ([[0.96, 0.24], [0.96, -0.24], [0.3, -0.9], [-0.45, -0.86], [-1, -0.3], [-1, 0.3], [-0.45, 0.86], [0.3, 0.9]] as const).map(([a, c2]) => W(at3(c, e, a * hw, u, c2 * hh)));
    });
    b.loft(name, m, rows, { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.1 : 0) });
    return (f, side) => at3(mid(f), e, side * wide(f));
  };
  const claw = (k: number, part?: (p: V3) => number): void => {
    const c = clawOf(P, k), s = k ? -1 : 1, C = CLAW[k], o = clamp(P.arms[k].open, 0, 1.2), n = `claw${k}`, F = c.fwd, I = c.into, U = c.up;
    const back = b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.25, gloss: 0.984, shine: 2, whole: 4, paint: (u, v, t) => {
      // (`v` 0 and 1: its outer side; a quarter: its back; three quarters: its palm, rust running to pale)
      const c2 = Math.floor(v * 22), under = Math.abs(v - 0.75) < 0.19 + 0.05 * hash(c2, k, 4);
      if (under) return [Math.abs(v - 0.75) < 0.1 && u > 0.2 ? pale : rust, t];
      if (hash(Math.floor(u * 8), Math.floor(v * 24) + k * 5, 6) > 0.93) return [horn, clamp(t, 2, 5)];
      return 0;
    } });
    const [hw, hh] = k ? [26, 16.5] : [17.5, 12.5];
    // (its two fingers: the loose one on his inner side, swinging wide; the fast one grown out of the palm)
    const sw = (deg: number): V3 => turn(F, U, deg), side = -s;
    const looseD = sw(-side * (2 + 66 * o)), fastD = sw(side * (2 + 14 * o)), E = (d: V3, q: number): V3 => mul(norm(cross(U, d)), q);
    const rootL = at3(c.hand, F, C.root - 2, I, hw * 0.5), rootF = at3(c.hand, F, C.root - 4, I, -hw * 0.42);
    const inL = E(looseD, side), inF = E(fastD, -side);
    // (toward the other finger: whichever way that is)
    const eL = mul(inL, Math.sign(-(inL[0] * I[0] + inL[1] * I[1] + inL[2] * I[2])) || 1), eF = mul(inF, Math.sign(inF[0] * I[0] + inF[1] * I[1] + inF[2] * I[2]) || 1);
    const fingerM = b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.25, gloss: 0.984, shine: 2, whole: 3, paint: (u, v, t) => (u > (k ? 0.86 : 0.8) ? [horn, clamp(t + 1, 2, 6)] : u < 0.1 ? [rust, t] : v > 0.26 && v < 0.42 ? [rust, t] : 0) });
    if (part) {
      // (out of the palm, round him on our side, its point beyond him; were it as thick as the other, nothing of him would be seen. Seen from behind it comes from his side)
      const held = at3(c.hand, F, C.root + C.long * 0.42), n0 = part(W(held)), at = Math.atan2(part(W(at3(held, I, 10))) - n0, part(W(at3(held, F, 10))) - n0) / D;
      const way = at >= 0 ? -1 : 1, from = Math.abs(at) > 128 ? at - way * 92 : -way * 172, to = at + way * 58;
      const slim = b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.1, gloss: 0.984, shine: 2, whole: 3, paint: (u, _v, t) => (u > 0.84 ? [horn, clamp(t + 1, 2, 6)] : u < 0.07 ? [rust, t] : 0) });
      b.loft('claw_slim', slim, along([0, 0.14, 0.3, 0.46, 0.62, 0.78, 0.92, 1].map((q) => {
        const a = mixn(from, to, q), R = mixn(17, 12.5, clamp(q * 1.6)) + (q > 0.9 ? 1.5 : 0), g = [Math.cos(a * D) * R, Math.sin(a * D) * R];
        return { p: W(at3(at3(held, F, g[0]), I, g[1], U, mixn(3, -1, q))), x: mixn(5.4, 1.4, q ** 1.7), y: mixn(4.8, 1.2, q ** 1.7) };
      }), T(U), 8), { cap: [true, true] });
      return;
    }
    const loose = finger(`${n}l`, fingerM, rootL, looseD, eL, U, C.long, k ? 11 : 8, k ? 11.5 : 7.6, k ? 0.16 : 0.15, k ? 0.56 : 0.2, k ? 0.13 : 0.08);
    const teeth = (at: (f: number, q: number) => V3, d: V3, e: V3, tag: string): void => {
      if (k) {
        // (the crusher's: four lumps like molars, the first the largest)
        [[0.2, 7], [0.42, 6], [0.62, 5], [0.8, 4]].forEach(([f, r], i) => b.ball(`${n}${tag}${i}`, horn, W(at3(at(f, 0.92), e, 0.4)), T(mul(d, r * 0.95)), T(mul(U, r * 1.05)), T(mul(e, r * 0.8)), 4, 7));
      } else {
        // (the cutter's: a saw, long and short by turns, leaning in)
        for (let i = 0; i < 8; i++) {
          const f = 0.12 + i * 0.1, L = i % 2 ? 4.4 : 7, r = at(f, 0.86), a = W(at3(r, d, -3)), z = W(at3(r, d, 3)), p = W(at3(at3(r, e, L), d, -1.4)), h = 1.9;
          b.tri(`${n}${tag}`, edgeM, add(a, T(mul(U, h))), add(z, T(mul(U, h))), p, 0.04); b.tri(`${n}${tag}`, edgeM, add(z, T(mul(U, -h))), add(a, T(mul(U, -h))), p, -0.04);
        }
      }
    };
    teeth(loose, looseD, eL, 'tl');
    const fast = finger(`${n}f`, fingerM, rootF, fastD, eF, U, C.long * 0.98, k ? 13 : 8.4, k ? 12.5 : 7.8, k ? 0.13 : 0.12, k ? 0.52 : 0.2, k ? 0.1 : 0.06);
    teeth(fast, fastD, eF, 'tf');
    // the palm: swollen, broadest past its middle, its outer side the rounder
    const P0 = (f: number, w: number, h: number, sh = 0): V3[] => Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), q = 2.3, m = (Math.abs(cs) ** q + Math.abs(sn) ** q) ** (-1 / q); return W(at3(at3(c.hand, F, f, I, sh - cs * m * w), U, sn * m * h)); });
    const B = C.back;
    b.loft(`${n}p`, back, [P0(-B, hw * 0.42, hh * 0.56), P0(-B * 0.72, hw * 0.74, hh * 0.86, -hw * 0.06), P0(-B * 0.25, hw * 0.98, hh, -hw * 0.08), P0(C.root * 0.35, hw, hh * 0.98, -hw * 0.02), P0(C.root, hw * 0.86, hh * 0.76, 0)], { cap: [true, true] });
    // (knobs down its inner edge and over its back: big, few, no two alike)
    if (k) {
      for (const [f, i, u, r, L] of [[-15, 0.92, 0.35, 4.6, 7], [-3, 1.0, 0.3, 5.4, 8.4], [9.5, 0.96, 0.32, 4.6, 7], [-8, 0.5, 0.9, 4, 5.4], [5, 0.3, 0.98, 4.2, 5.6]] as const) spike(b, `${n}k`, horn, W(at3(at3(c.hand, F, f, I, i * hw * 0.93), U, u * hh * 0.92)), T(at3(mul(I, i), U, u * 1.2, F, 0.25)), r, L, 5);
    } else for (const [f, i, u, L] of [[-8, 0.95, 0.4, 7], [3, 0.98, 0.35, 8], [-3, 0.35, 0.95, 5]] as const) spike(b, `${n}k`, horn, W(at3(at3(c.hand, F, f, I, i * hw * 0.92), U, u * hh * 0.92)), T(at3(mul(I, i), U, u, F, 0.6)), 2.4, L, 5);
    // (barnacles on the crusher's back)
    if (k) for (const [f, i, r] of [[-7, -0.55, 3.4], [-1.5, -0.78, 2.7]] as const) barnacle(`${n}b`, W(at3(at3(c.hand, F, f, I, i * hw), U, hh * 0.8)), T(at3(U, I, i * 0.8)), r);
    // the arm: a joint of rust, a length of plate, thick toward the claw; the wrist a knob with thorns
    const S = W(c.shoulder), Eb = W(c.elbow), H = W(at3(c.wrist, F, 2)), up = T(Z), big = k ? 1.16 : 1;
    b.loft(`${n}a0`, rust, along([{ p: lerp3(S, Eb, -0.16), x: 6 * big, y: 6 * big }, { p: lerp3(S, Eb, 0.2), x: 7 * big, y: 6.4 * big }], up, 8), { cap: [true, true] });
    b.loft(`${n}a`, plate(50 + k, 0.1, 0.3), along([{ p: lerp3(S, Eb, 0.98), x: 7.4 * big, y: 7 * big }, { p: lerp3(S, Eb, 0.8), x: 10 * big, y: 8.8 * big }, { p: lerp3(S, Eb, 0.45), x: 9 * big, y: 8 * big }, { p: lerp3(S, Eb, 0.1), x: 6.6 * big, y: 6.2 * big }], up, 9), { cap: [true, true] });
    spike(b, `${n}as`, horn, at3(lerp3(S, Eb, 0.8), up, 8 * big), add(up, mul(norm(sub(Eb, S)), 0.5)), 2.6, 7.5, 5);
    b.ball(`${n}j`, rust, Eb, mul(norm(sub(Eb, S)), 7 * big), mul(sq(up, norm(sub(Eb, S))), 7 * big), mul(cross(norm(sub(Eb, S)), sq(up, norm(sub(Eb, S)))), 7 * big), 5, 9);
    b.loft(`${n}w`, plate(46 + k, 0.12, 0.26), along([{ p: lerp3(Eb, H, 1.0), x: 7.6 * big, y: 7.4 * big }, { p: lerp3(Eb, H, 0.72), x: 10.6 * big, y: 10 * big }, { p: lerp3(Eb, H, 0.36), x: 10 * big, y: 9.6 * big }, { p: lerp3(Eb, H, 0.08), x: 6.6 * big, y: 6.4 * big }], T(U), 9), { cap: [true, true] });
    for (const [q, i, u] of [[0.7, 0.8, 0.7], [0.45, 0.2, 1]] as const) spike(b, `${n}ws`, horn, at3(at3(lerp3(Eb, H, q), T(I), i * 8 * big), T(U), u * 8 * big), T(at3(mul(I, i), U, u, F, 0.5)), 2.6, 7, 5);
    b.ball(`${n}wj`, rust, W(at3(c.wrist, F, 0)), T(mul(F, 6 * big)), T(mul(I, 7.4 * big)), T(mul(U, 6.6 * big)), 4, 9);
  };
  /** A barnacle: a chipped cone of lime, its mouth dark. */
  const barnacle = (name: string, c: V3, way: V3, r: number): void => {
    const w = norm(way), x = sq([0.4, 0.3, 1], w), y = cross(w, x), R = (h: number, q: number): V3[] => ring(at3(c, w, h), mul(x, q), mul(y, q), 7, (_d, j) => 0.86 + 0.26 * hash(j, Math.round(r * 10), 3));
    b.loft(name, lime, [R(-0.8, r * 1.15), R(r * 0.9, r * 0.62)], { dk: (_i, j) => (j % 2 ? 0.06 : -0.08) });
    b.loft(name, dark, [R(r * 0.86, r * 0.6), R(r * 0.3, 0.2)], {});
  };
  if (near) { claw(1, near); return b; }
  claw(0); claw(1);

  // --- HIS SHELL -----------------------------------------------------------------------------------------------------------------------------------------
  // (a hoop at `x`: from one foot over his back to the other; open below. `lean`: how much farther forward its feet are than its top)
  const N = 14, OPEN = 112;
  const hoop = (x: number, w: number, top: number, low: number, lean = 0, ridge = 0, z0 = 0): V3[] => Array.from({ length: N + 1 }, (_, j) => {
    const a = mixn(-OPEN, OPEN, j / N) * D, c = Math.cos(a), s = Math.sin(a), q = 2.25, m = (Math.abs(c) ** q + Math.abs(s) ** q) ** (-1 / q);
    return W([x + lean * s * s, s * m * w, z0 + (c > 0 ? c * m * top : c * m * low) + (j === N / 2 ? ridge : 0)]);
  });
  const shine = (_i: number, j: number): number => (Math.floor(j) === N / 2 - 1 || Math.floor(j) === N / 2 ? 0.02 : 0);
  b.loft('back', plate(11, 0.07, 0.2), [hoop(-42, 20.5, 19.5, 9, 0, 1), hoop(-37, 23, 22, 10, 0, 1.6), hoop(-25, 26.5, 26, 12, 0, 2), hoop(-9, 28, 27.6, 13, 0, 1.6), hoop(6, 26.6, 26, 12.5, 0, 1), hoop(17, 21, 21, 11)], { open: true, back: deep, dk: shine });
  b.loft('head', plate(17, 0.09, 0.18), [hoop(0, 29.2, 28.6, 13.6, 15, 1.4), hoop(4, 28.8, 28.2, 13.6, 14, 2), hoop(16, 25, 24, 12.4, 9, 2.2), hoop(29, 19.4, 18, 10.4, 4, 1.8), hoop(40, 13, 11.6, 8.4, 1, 1), hoop(47, 7, 7, 5)], { open: true, back: deep, dk: shine });
  // (his beak: a blade of shell, a ridge along it, three teeth a side)
  {
    const R = (x: number, z: number, w: number, h: number): V3[] => [W([x, 0, z + h]), W([x, w, z]), W([x, 0, z - h * 0.6]), W([x, -w, z])];
    const m = b.stuff({ ramp: SHELL, gain: 1.62, lift: -0.22, gloss: 0.985, shine: 2, whole: 3, paint: (u, _v, t) => (u > 0.82 ? [horn, clamp(t + 1, 2, 6)] : 0) });
    b.loft('beak', m, [R(26, 16.5, 8.5, 5.6), R(40, 11.8, 7, 4.6), R(54, 11.6, 4, 3.4), R(70, 16.4, 0.5, 0.5)], { cap: [true, true] });
    for (const s of [1, -1]) for (const [x, y, z, L] of [[41, 6.6, 12, 8], [49, 5, 11.8, 7], [56.5, 3.2, 12.6, 5.6]] as const) spike(b, `tooth${s}`, horn, W([x, s * y, z]), T([1, s * 0.75, 0.35]), 2, L, 5);
  }
  // (thorns behind his eyes and on his cheeks: big, few; barnacles, one cluster of them, on his left flank)
  for (const s of [1, -1]) {
    for (const [x, a, L] of [[32, 48, 8], [22, 66, 9]] as const) { const r = x > 30 ? 17.5 : 23; spike(b, `thorn${s}`, horn, W([x + 4 * Math.sin(a * D) ** 2, s * Math.sin(a * D) * r, Math.cos(a * D) * r * 0.98]), T([0.9, s * Math.sin(a * D), Math.cos(a * D)]), 2.7, L, 5); }
  }
  for (const [x, a, r, i] of [[-20, 32, 5.4, 0], [-12.5, 44, 4.2, 1], [-25, 47, 3.6, 2], [-17, 54, 2.8, 3]] as const) { const R = x < -28 ? 24.5 : 27.6; barnacle(`lime${i}`, W([x, Math.sin(a * D) * R, Math.cos(a * D) * R * 0.985]), T([0, Math.sin(a * D), Math.cos(a * D)]), r); }

  // --- UNDER HIM: his breast, plate by plate, pale; where his legs come out, rust ------------------------------------------------------------------------------
  {
    const breast = b.stuff({ ramp: PALE, gain: 1.2, lift: 0.12, least: 2, whole: 3, paint: (u, v, t) => { const q = (u * 6) % 1; return q < 0.14 ? [deep, 3] : Math.abs(v - 0.5) < 0.04 ? -2 : q > 0.86 ? 1 : 0; } });
    const B = (x: number, w: number, z: number): V3[] => [W([x, w, z + 3]), W([x, w * 0.55, z]), W([x, 0, z - 1]), W([x, -w * 0.55, z]), W([x, -w, z + 3])];
    b.loft('breast', breast, [B(-40, 18, -7), B(-26, 20, -11), B(-6, 20, -13), B(14, 18.5, -12.4), B(30, 14, -9), B(43, 7, -4)], { open: true, back: deep });
  }

  // --- HIS TAIL: six rings, each one's hind edge over the next; between two of them, as it bends, rust ------------------------------------------------------------
  const { pts, dirs, ups } = tailOf(P);
  const RY = [23, 22.4, 21, 19, 16.8, 14.2], RZ = [20, 19, 17.4, 15.4, 13.2, 11];
  for (let i = 0; i < 6; i++) {
    const d = dirs[i], u = ups[i], y = norm(cross(u, d)), yl = y[1] < 0 ? mul(y, -1) : y, L = TAIL_LEN[i], M = 12;
    const h = (k: number, r: number, open = 104, rid = 0): V3[] => Array.from({ length: M + 1 }, (_, j) => { const a = mixn(-open, open, j / M) * D, c = Math.cos(a), s = Math.sin(a); return W(at3(at3(pts[i], d, L * k), yl, s * RY[i] * r, u, c * (c > 0 ? RZ[i] : RZ[i] * 0.7) * r + (j === M / 2 ? rid : 0))); });
    b.loft(`ring${i}`, plate(21 + i, 0.13, 0.1, 0.7), [h(1.42, 1.02, 104, 1.2), h(1.04, 1.05, 104, 1.4), h(0.42, 1.02, 104, 1)], { open: true, back: deep });
    b.loft(`root${i}`, rust, [h(0.46, 0.985), h(-0.2, 0.9)], { open: true, back: deep });
    // (under it: a pale band, and a pair of small paddles)
    const U0 = (k: number, w: number, z: number): V3[] => [W(at3(at3(pts[i], d, L * k), yl, RY[i] * w, u, -RZ[i] * z)), W(at3(at3(pts[i], d, L * k), yl, 0, u, -RZ[i] * (z + 0.14))), W(at3(at3(pts[i], d, L * k), yl, -RY[i] * w, u, -RZ[i] * z))];
    b.loft(`under${i}`, pale, [U0(1.12, 0.88, 0.42), U0(0.55, 0.92, 0.53), U0(0.16, 0.92, 0.42)], { open: true, back: deep, dk: (q) => (q ? -0.1 : 0) });
    b.loft(`under${i}b`, rust, [U0(0.18, 0.9, 0.39), U0(-0.12, 0.88, 0.38)], { open: true, back: deep });
    if (i < 5) for (const s of [1, -1]) {
      const a = at3(at3(pts[i], d, L * 0.8), yl, s * RY[i] * 0.42, u, -RZ[i] * 0.5), w = norm(at3(mul(d, 0.62 + 0.2 * Math.sin(P.chew * 6.28 + i)), u, -0.75, yl, s * 0.3)), c2 = cross(w, yl);
      b.loft(`pad${i}${s}`, rust, [0, 0.4, 0.8, 1].map((q, n) => { const g = [1.6, 3.4, 3.2, 1][n], o = at3(a, w, q * 11); return [W(at3(o, yl, -g)), W(at3(o, c2, 0.8)), W(at3(o, yl, g))]; }), { open: true, dk: (_q, j) => (j ? -0.08 : 0.05) });
    }
    // (the points of its sides: broad, hooked down and back, one behind another like tiles)
    for (const s of [1, -1]) {
      const p = (k: number, out: number, low: number): V3 => W(at3(at3(pts[i], d, L * k), yl, s * RY[i] * out, u, low * RZ[i]));
      const A = p(0.2, 1.0, 0.1), B = p(1.3, 1.03, 0.12), C = p(1.62, 1.0, -0.86), E = p(1.1, 1.12, -1.02), G = p(0.42, 1.1, -0.62);
      const hook = plain;
      b.tri(`hook${i}${s}`, hook, A, B, G, s > 0 ? 0.02 : 0); b.tri(`hook${i}${s}`, hook, G, B, E, 0); b.tri(`hook${i}${s}`, rust, E, B, C, 0.02);
      b.tri(`barb${i}${s}`, horn, lerp3(E, C, 0.0), lerp3(E, C, 1), at3(lerp3(E, C, 0.6), T(u), -3.4, T(d), 1.4), 0.04);
    }
  }
  // HIS FAN: a middle plate and two broad ones a side, like roof tiles, each over the next; ribbed; rust, their edges worn and torn
  {
    const end = at3(pts[6], dirs[5], -1), d = dirs[5], u = ups[5], y0 = norm(cross(u, d)), yl = y0[1] < 0 ? mul(y0, -1) : y0, f = clamp(P.fan, 0, 1.3);
    const tile = (n: number): number => b.stuff({ ramp: RUST, gain: 1.55, lift: 0.0, gloss: 0.98, shine: 1, whole: 3, paint: (q, v, t) => {
      const c = Math.floor(v * 11);
      if (q > 0.93 - 0.07 * hash(c, n, 3)) return [horn, clamp(t + 1, 2, 6)];
      if (q < 0.34 + 0.16 * hash(c, n + 3, 3)) return [plain, t];
      return Math.abs(((v * 5) % 1) - 0.5) > 0.42 ? -1 : 0;
    } });
    for (const k of [-2, 2, -1, 1, 0]) {
      const a = k * (11 + 20 * f) * D, w = norm(at3(mul(d, Math.cos(a)), yl, Math.sin(a))), c = norm(cross(u, w)), cl = c, L = k ? 39 - Math.abs(k) * 2 : 34, B = [11.5, 14, 13][Math.abs(k)];
      const rows = [0, 0.26, 0.55, 0.82, 0.95, 1].map((q, i) => {
        const h = B * [0.42, 0.72, 0.98, 1, 0.84, 0.6][i], sag = -5 * q * q * (1 - 0.35 * f) - Math.abs(k) * 1.5 * (1 - 0.5 * q) + (k === 0 ? 1.6 : 0), m = at3(end, w, L * q, u, sag);
        return [-1, -0.55, 0, 0.55, 1].map((e) => W(at3(at3(m, cl, e * h), u, (1 - Math.abs(e)) * 2.4 - 1.2, w, i === 5 ? -2.4 * Math.abs(e) : 0)));
      });
      b.loft(`fan${k}`, tile(k + 5), rows, { open: true, dk: (_i, j) => [0.05, 0.02, -0.03, -0.06][j] });
    }
  }

  // --- HIS LEGS: a short root, a thigh up to a high knee, a long shin down to a point of horn -------------------------------------------------------------------------
  const legM = b.stuff({ ramp: RUST, gain: 1.6, lift: -0.04, gloss: 0.97, shine: 1, bold: 1.35, whole: 2, paint: (u, _v, t) => (u > 0.22 && u < 0.72 ? [plain, t] : 0) });
  P.feet.forEach((foot0, i) => {
    const hip = W(LB_HIP[i]), s = i % 2 ? -1 : 1, foot = P.loose ? W(foot0) : foot0, out = norm(T([(i >> 1) < 2 ? 0.25 : -0.25, s * 0.6, 1])), n = `leg${i}`;
    const { mid: knee, end } = bones(hip, foot, LEG[0], LEG[1], out), low = lerp3(knee, end, 0.7), ref = norm(cross(sub(knee, hip), sub(end, knee)), [0, 0, 1]);
    b.loft(`${n}r`, rust, along([{ p: lerp3(hip, knee, -0.12), x: 5.4, y: 5 }, { p: lerp3(hip, knee, 0.2), x: 5, y: 4.4 }], ref, 7), { cap: [true, true] });
    b.loft(`${n}a`, legM, along([{ p: lerp3(hip, knee, 0.1), x: 4, y: 4.4 }, { p: lerp3(hip, knee, 0.6), x: 4, y: 5 }, { p: knee, x: 3.2, y: 3.6 }], ref, 6), { cap: [true, true] });
    b.ball(`${n}k`, rust, knee, [3.6, 0, 0], [0, 3.6, 0], [0, 0, 3.6], 4, 7);
    b.loft(`${n}b`, legM, along([{ p: knee, x: 3, y: 3.6 }, { p: lerp3(knee, low, 0.5), x: 2.9, y: 3.2 }, { p: low, x: 2.2, y: 2.4 }], ref, 6), { cap: [true, true] });
    b.loft(`${n}c`, horn, along([{ p: low, x: 2.3, y: 2.5 }, { p: lerp3(low, end, 0.6), x: 1.7, y: 1.7 }, { p: at3(end, [0, 0, 1], 0.4), x: 0.6, y: 0.6 }], ref, 5), { cap: [true, true] });
  });

  // --- HIS FACE: the dark under his beak, small limbs at work in it; his eyes, large, on stalks; his feelers' roots ---------------------------------------------------
  b.loft('mouth', dark, [ring(W([38, 0, 0]), T(mul(Y, 10)), T(mul(Z, 9)), 9), ring(W([45.5, 0, -1]), T(mul(Y, 6)), T(mul(Z, 6)), 9)], { cap: [true, true] });
  for (const s of [1, -1]) for (const [j, y, z] of [[0, 6.4, -6], [1, 3, -8.5]] as const) {
    const w = Math.sin(P.chew * Math.PI * 2 + j * 1.9 + (s > 0 ? 0 : 1.2)), q: V3[] = [[36, s * (y + 1), z], [47 - j, s * (y + 2 + w * 0.8), z - 1.5], [51 - j * 2 + w * 1.4, s * (y * 0.45), z - 9 + w]];
    b.loft(`jaw${s}${j}`, rust, along(q.map((p, i) => ({ p: W(p), x: 2.7 - i * 0.7, y: 2.4 - i * 0.65 })), T(Z), 6), { cap: [true, true] });
  }
  for (const s of [1, -1]) {
    const root: V3 = [36, s * 8.5, 11], tip: V3 = [43 + P.stalk * 0.2, s * 15, 21];
    b.loft(`stalk${s}`, rust, along([{ p: W(root), x: 3.8, y: 3.8 }, { p: W(lerp3(root, tip, 0.78)), x: 3, y: 3 }], T(Y), 7), { cap: [true, true] });
    b.ball(`cup${s}`, dark, W(tip), T([5.4, 0, 0]), T([0, 5.8, 0]), T([0, 0, 5.8]), 5, 9);
    b.ball(`eye${s}`, burn, W(at3(tip, [1, 0, 0], 2.2, Y, s * 0.9, Z, 0.2)), T([5.4, 0, 0]), T([0, 5.6, 0]), T([0, 0, 5.4]), 5, 9, P.eyes > 1.2 ? 0.1 : 0);
    // (a brow of shell over it, that it looks out from under)
    { const B = (q: number, w: number, h: number): V3[] => [-1, -0.4, 0.4, 1].map((e) => W([tip[0] + q, tip[1] + s * 0.8 + e * w, tip[2] + h - 1.6 * e * e])); b.loft(`brow${s}`, plain, [B(-7, 4.4, 3.2), B(-2.5, 6.4, 6.8), B(2.6, 5.6, 7), B(6.4, 3, 6)], { open: true }); }
    if (P.eyes > 0.25) b.glows.push({ a: W(at3(tip, [1, 0, 0], 3)), b: W(at3(tip, [1, 0, 0], 3.1)), r: 8, k: 0.8 * Math.min(1.4, P.eyes) });
    // (two short ones between them, forked, always tasting the air)
    for (const [j, a, e] of [[0, 14, 40], [1, 34, 22]] as const) { const f = a + 5 * Math.sin(P.chew * 6.28 + j * 2 + s), c = T([Math.cos(f * D) * Math.cos(e * D), s * Math.sin(f * D) * Math.cos(e * D), Math.sin(e * D)]), r = W([52, s * 3, 6]); b.loft(`fork${s}${j}`, rust, along([{ p: r, x: 1.5, y: 1.5 }, { p: at3(r, c, 13), x: 1.1, y: 1.1 }, { p: at3(at3(r, c, 25), [0, 0, 1], -2), x: 0.5, y: 0.5 }], T(Y), 4), { cap: [true, true] }); }
  }
  // HIS FEELERS: three thick joints, then a whip as long as he is, ringed, out to nothing
  const whip = b.stuff({ ramp: RUST, gain: 1.4, lift: 0.08, bold: 1.8, paint: (u, _v, t) => (u > 0.8 ? [horn, clamp(t, 2, 5)] : (u * 26) % 1 < 0.22 ? t - 6 > -3 ? -2 : -1 : 0) });
  for (const k of [0, 1]) {
    const s = k ? -1 : 1, ps: V3[] = [[44, s * 8, 4], [52, s * 11.5, 5.5], [59, s * 14, 8]], len = [26, 36, 42, 46];
    b.loft(`peg${k}`, rust, along(ps.map((p, i) => ({ p: W(p), x: 4 - i * 0.6, y: 4 - i * 0.6 })), T(Z), 7), { cap: [true, true] });
    let p = ps[2];
    const q: V3[] = [W(p)];
    P.ants[k].forEach(([round, up], i) => { p = at3(p, [Math.cos(round * D) * Math.cos(up * D), s * Math.sin(round * D) * Math.cos(up * D), Math.sin(up * D)], len[i]); q.push(W(p)); });
    const l = through(q, 5).map((v): V3 => [v[0], v[1], Math.max(1, v[2])]);
    b.loft(`whip${k}`, whip, along(l.map((v, i) => ({ p: v, x: mixn(2.5, 0.7, (i / (l.length - 1)) ** 0.8), y: mixn(2.5, 0.7, (i / (l.length - 1)) ** 0.8) })), T(Y), 5), { cap: [true, true] });
  }
  return b;
}

export interface Painted7 { px: Px; at: (p: V3) => readonly [number, number]; ax: number; ay: number }
export function paintLb(P: LbPose, view: PaintView, still: LbPose | null = null, only?: 'finger'): Painted7 {
  const st = stage(view, LB_CANVAS.ax, LB_CANVAS.ay, LB_CANVAS), near = only ? st.near : undefined, b = lobsterSolid(P, near);
  cutFloor(b, 0, /^(claw|leg|whip|fan|ring|hook|barb|under|root|pad)/);
  const d = paint7(b, st, [], LB_CANVAS.w, LB_CANVAS.h, P.alive && !only ? ENEMY_RIM : null, still ? lobsterSolid(still, near) : null);
  return { px: d.px, at: st.at, ax: LB_CANVAS.ax, ay: LB_CANVAS.ay };
}
