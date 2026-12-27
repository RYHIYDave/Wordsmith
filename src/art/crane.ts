// THE CRANE: one of floor 13's double boss (the other: art/lobster.ts). How she MOVES is art/pair_moves.ts; the bake, tools/pair_bake.ts. In the game behind PAIR_ANEW
// (godot/scripts/pair_anew.gd), off. HIS WORDS, 25 Dec 2026: “He grabs, she stabs. HER: three quick stabs with her beak, the third one gets stuck in the ground, and
// dives at you from the sky.”
// WHO SHE IS: a real crane, more than twice the hero's height. At a glance: THE NECK AND THE BEAK, and wings that are six tiles wide when they open. She walks like
// someone who does not want to get her feet wet, looks down on you, and turns her head to use one eye.
// WHAT SHE IS MADE OF: white feathers with blue in their shade; the low sun gold through her wings from under; black neck, black fingers at the wings' ends, black
// plumes hanging over her tail; a crown of red; a beak like a dagger; long slate legs.
// Lengths: 39.19 a tile, the knight 58 high; x the way she faces, y to her left, z up, from her middle.
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Painted7 } from './lobster';
import { BEAK, BLACK, BURN, CROWN, D, GOLD, HORN, LEG, PINKED, WHITE, at3, bones, clamp, cutFloor, mixn, ownOf, ownWay, sq, turn, worldOf } from './pair_kit';
import type { Place } from './pair_kit';

export const CR_CANVAS = { w: 600, h: 540, ax: 300, ay: 390 } as const;

export interface CrPose extends Place {
  /** Her head: the back of her skull (her own frame); which way her neck leaves her body and comes to her head; which way her beak points; how far her head is laid over (degrees). */
  head: V3;
  out: V3;
  in: V3;
  beak: V3;
  tilt: number;
  gape: number;
  /** Her wings: how far open (0 folded to 1), how high the arm is lifted, the hand beyond it, how far both are swept forward, how far their fore edge is turned down (degrees); how far
   * the ends of her great feathers are bent up by the air (degrees). */
  open: number;
  lift: number;
  bend: number;
  sweep: number;
  twist: number;
  flex: number;
  /** Her feet: over the floor, or (`loose`) in her own frame; how far each closes on something (0 to 1); how far each ankle stands back. */
  feet: [V3, V3];
  loose: boolean;
  grip: [number, number];
  /** Her tail and the plumes over it, up (degrees); her crown raised (0 to 1). */
  tail: number;
  crown: number;
  eye: number;
  glint: number;
  alive: boolean;
  /** Her right wing, where it is held otherwise than her left (as she lies dead). */
  other?: { open: number; lift: number; bend: number; sweep: number; twist: number; flex: number };
  /** (her entrance alone, art/pair_entrance.ts) HER LEFT WING HELD ACROSS HER BREAST LIKE A SHEET ON A LINE: how much (0 to 1); where its arm points: 0 across to her right, 90 up, 180 out to her
   * left; how far its hand is folded back behind it (1) or swung out (0); the wind in its hem (a round); where the end at her shoulder hangs, over the floor; how broad it is drawn out (times
   * her arm), how long it hangs. */
  cape?: { k: number; at: number; hand: number; wave: number; from: V3; wide: number; long: number };
}

// --- HOW SHE IS BUILT ------------------------------------------------------------------------------------------------------------------------------------
export const CR_Z = 73;
export const CR_FEET: [V3, V3] = [[7, 9, 0], [-3, -9, 0]];
const HIP: V3 = [-2, 6.5, -9];
const SHIN = [33, 37];
export const NECK_ROOT: V3 = [21, 0, 7];
export const NECK_LONG = 66;
/** From the back of her skull to the point of her beak. */
export const TO_TIP = 58;
const SHOULDER: V3 = [13, 10.5, 8];
const WING = { arm: 43, hand: 22, prim: 50, sec: 40 } as const;
/** The body leans: her breast higher than her tail. */
const LEAN = -16 * D, bx: V3 = [Math.cos(LEAN), 0, -Math.sin(LEAN)], by: V3 = [0, 1, 0], bz: V3 = [Math.sin(LEAN), 0, Math.cos(LEAN)];

const bez = (a: V3, b: V3, c: V3, d: V3, t: number): V3 => { const s = 1 - t; return add(add(mul(a, s * s * s), mul(b, 3 * s * s * t)), add(mul(c, 3 * s * t * t), mul(d, t * t * t))); };
/** Her neck (her own frame), `n` places of it, always as long as it is; and where her head then is (no farther than it reaches). */
export function neckOf(P: CrPose, n = 14): { ps: V3[]; head: V3 } {
  const a = NECK_ROOT, way = sub(P.head, a), far = len(way), o = norm(P.out), i = norm(P.in);
  if (far > NECK_LONG * 0.985) { const d = mul(way, 1 / far), h = at3(a, d, Math.min(far, NECK_LONG)); return { ps: Array.from({ length: n + 1 }, (_, k) => lerp3(a, h, k / n)), head: h }; }
  let lo = 0.1, hi = NECK_LONG * 3;
  const at = (h: number): V3[] => Array.from({ length: n + 1 }, (_, k) => bez(a, at3(a, o, h), at3(P.head, i, -h), P.head, k / n));
  for (let q = 0; q < 26; q++) { const h = (lo + hi) / 2, ps = at(h); let L = 0; for (let k = 1; k <= n; k++) L += len(sub(ps[k], ps[k - 1])); if (L < NECK_LONG) lo = h; else hi = h; }
  return { ps: at((lo + hi) / 2), head: P.head };
}
export interface Head { c: V3; f: V3; l: V3; u: V3 }
export function headOf(P: CrPose): Head {
  const f = norm(P.beak), l0 = norm(cross([0, 0, 1], f), [0, 1, 0]), l = turn(l0, f, P.tilt);
  return { c: neckOf(P, 8).head, f, l, u: norm(cross(f, l)) };
}
/** The point of her beak, over the floor. */
export function pointOf(P: CrPose): V3 { const h = headOf(P); return worldOf(P, at3(h.c, h.f, TO_TIP)); }

export function craneSolid(P: CrPose): Solid7 {
  const b = new Solid7();
  b.parted = true;
  b.fire = PINKED;
  const W = (p: V3): V3 => worldOf(P, p), O = W([0, 0, 0]), T = (v: V3): V3 => sub(W(v), O);
  // --- her stuffs ---
  const tucked = !!P.cape && P.cape.k > 0.9 && P.cape.hand > 0.5, thin = tucked ? 0.2 : 0;
  const white = b.stuff({ ramp: WHITE, gain: 1.35, lift: 0.12, least: 1, whole: 5 });
  const down = b.stuff({ ramp: WHITE, gain: 1.35, lift: 0.1, least: 1, whole: 4, paint: (u, v, t) => (hash(Math.floor(u * 7), Math.floor(v * 14 + (Math.floor(u * 7) & 1) * 0.5), 3) > 0.84 && t > 1 ? -1 : 0) });
  const black = b.stuff({ ramp: BLACK, gain: 1.5, lift: -0.1, gloss: 0.93, shine: 1, whole: 3 });
  const gold = b.stuff({ ramp: GOLD, gain: 0.75, lift: 0.24, least: 2, whole: 4 });
  const ink = (seed: number, from: number) => (u: number, v: number, t: number): number | readonly [number, number] => {
    if (u > from + 0.12 * (hash(Math.floor(v * 5), seed, 2) - 0.5)) return [black, clamp(t - 2, 0, 5)];
    return Math.abs(v - 0.5) < 0.1 && u > 0.12 ? -1 : 0;
  };
  const plumeM = [0, 1, 2].map((i) => b.stuff({ ramp: WHITE, gain: 1.35 - 2.2 * thin, lift: 0.12 + thin, least: tucked ? 2 : 1, whole: 5, bold: 1.1, paint: ink(i, 9) }));
  const fingerM = [0, 1, 2].map((i) => b.stuff({ ramp: WHITE, gain: 1.35, lift: 0.12, least: 1, whole: 4, bold: 1.15, paint: ink(i + 4, 0.36) }));
  const under = b.stuff({ ramp: GOLD, gain: 0.75, lift: 0.22, least: 2, whole: 4, paint: (u, v, t) => (Math.abs(v - 0.5) < 0.12 && u > 0.1 ? -2 : 0) });
  const underF = b.stuff({ ramp: GOLD, gain: 0.75, lift: 0.22, least: 2, whole: 4, paint: (u, v, t) => (u > 0.42 + 0.1 * hash(Math.floor(v * 4), 3, 2) ? [black, clamp(t - 2, 0, 4)] : Math.abs(v - 0.5) < 0.12 ? -2 : 0) });
  const blackF = b.stuff({ ramp: BLACK, gain: 1.5, lift: -0.08, gloss: 0.94, shine: 1, whole: 4, bold: 1.15, paint: (_u, v) => (Math.abs(v - 0.5) < 0.1 ? 1 : 0) });
  const burn = b.stuff({ ramp: BURN, takes: 0, glows: true, lift: 0.2 });
  const eyeM = b.stuff({ ramp: BURN, takes: 0, glows: true, gain: 1.3, lift: P.eye > 0.25 ? 0.1 + 0.1 * (P.eye - 1) : -0.4, bold: 2 });
  const beakM = b.stuff({ ramp: BEAK, gain: 1.7, lift: 0.0, gloss: 0.95, shine: 1, whole: 2, bold: 1.35, paint: (u, _v, t) => (P.glint > 0.5 && u > 0.35 ? [burn, clamp(t, 2, 6)] : u < 0.12 ? -1 : u > 0.9 ? 1 : 0) });
  const horn = b.stuff({ ramp: HORN, gain: 1.4, lift: 0.1, bold: 1.4 });
  const red = b.stuff({ ramp: CROWN, gain: 1.4, lift: -0.12, least: 1, whole: 3, bold: 1.5 });
  const legM = b.stuff({ ramp: LEG, gain: 1.7, lift: -0.02, gloss: 0.94, shine: 1, bold: 1.5, paint: (u) => ((u * 7) % 1 < 0.14 ? -1 : 0) });

  // --- a feather: from `r` along `f`, its upper side toward `n0`; `L` long, `w` broad; `droop`: its end moved by; `set`: its stuff, and what it is from under ---
  let count = 0;
  const feather = (name: string, r: V3, f: V3, n0: V3, L: number, w: number, m: number, back: number, droop: V3 = [0, 0, 0], fold = 0.3, round = 0.42): void => {
    const i = count++, n = sq(n0, f), s = cross(n, f), one = hash(i, 9, 6) - 0.5;
    const rows = [0, 0.28, 0.6, 0.86, 1].map((k, q): V3[] => {
      const c = at3(at3(r, f, L * k), droop, k * k), h = w * [0.3, 0.46, 0.52, round, round * 0.5][q], tip = q === 4 ? w * 0.22 : 0;
      return [W(at3(c, s, -h, n, -h * fold, f, -tip * 0.4)), W(at3(c, n, h * fold * 0.6, f, tip * 0.7)), W(at3(c, s, h, n, -h * fold, f, -tip))];
    });
    b.loft(name + i, m, rows, { open: true, back, dk: (_r, j) => (j ? -0.06 : 0.05) + one * 0.08 });
  };

  // --- HER BODY: an egg, breast high, drawn in at the thigh; long flat feathers lie over it like slates -----------------------------------------------------------
  const Bo = (x: number, w: number, up: number, low: number, lift = 0): V3[] => Array.from({ length: 14 }, (_, j) => { const a = ((j + 0.5) / 14) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return W(at3(at3(mul(bx, x), bz, lift + c * (c > 0 ? up : low)), by, s * w)); });
  b.loft('body', down, [Bo(-30, 3, 3, 2.4, 1), Bo(-20, 9, 8, 7.4), Bo(-6, 13.4, 12, 13), Bo(8, 13.6, 12.4, 14), Bo(18, 10.4, 11, 11.4), Bo(26, 7.4, 8.6, 7.4, 2)], { cap: [true, true], dk: (i, j) => (hash(i, j, 8) - 0.5) * 0.08 });
  const slate = (x: number, deg: number, L: number, w: number): void => { const c = Math.cos(deg * D), s = Math.sin(deg * D), k = Math.sqrt(Math.max(0.1, 1 - (x / 31) ** 2)); const n = norm(at3(mul(bz, c), by, s)), p = at3(at3(mul(bx, x), bz, c * 13.2 * k), by, s * 13.6 * k); feather('slate', at3(p, n, 0.4), norm(at3(mul(bx, -1), n, 0.12, [0, 0, 1], -0.35)), n, L, w, plumeM[count % 3], -1, [0, 0, 0], 0.3, 0.46); };
  for (const [x, L, w, degs] of [[6, 21, 13, [118, -118, 150, -150, 180]], [16, 20, 12, [30, -30, 90, -90, 128, -128, 165, -165]], [23, 16, 10, [0, 52, -52, 104, -104, 150, -150]]] as const) for (const d of degs) slate(x, d, L, w);
  // her tail: short, white; the black plumes that hang over it are the innermost of her folded wings
  // (drawn in behind her wing as it hangs across her: nothing of her shows under it but her legs)
  if (!tucked) for (const k of [-2, 2, -1, 1, 0]) feather('tail', at3(mul(bx, -25), by, k * 1.6, bz, 1.5), norm(turn(at3(mul(bx, -1), by, k * 0.14, bz, -0.2), [0, 1, 0], P.tail)), bz, 24 - Math.abs(k) * 2, 7, plumeM[count % 3], P.other && P.roll > 40 ? white : under);

  // --- HER WINGS ---------------------------------------------------------------------------------------------------------------------------------------------
  const shutM = b.stuff({ ramp: WHITE, gain: 1.35, lift: 0.02, least: 1, whole: 5 }), ck0 = P.cape ? clamp(P.cape.k) : 0;
  for (const side of [1, -1]) {
    const G = side < 0 && P.other ? P.other : P;
    const ck = side > 0 ? ck0 : 0, sp = Math.max(clamp(G.open), ck), op = clamp(sp * 1.35), lined = sp > 0.3 && !(ck > 0.5 && P.cape!.at < 40) && !(P.other && P.roll > 40), backS = lined ? under : shutM, backF = lined ? underF : shutM;
    if (tucked && side < 0) continue;
    const sh = lerp3(at3(at3(mul(bx, SHOULDER[0]), by, side * mixn(9.4, SHOULDER[1], sp)), bz, SHOULDER[2] - 2 * (1 - sp)), ck ? ownOf(P, P.cape!.from) : [0, 0, 0], ck), wide = ck ? mixn(1, P.cape!.wide, ck) : 1, drop = ck ? (P.cape!.long - WING.sec) * ck : 0;
    const dirAt = (up: number, fwd: number): V3 => norm([Math.sin(fwd * D), side * Math.cos(up * D) * Math.cos(fwd * D), Math.sin(up * D)]);
    const foldIn = norm([-0.94, side * 0.07, -0.2]), foldOut = norm([-0.9, side * -0.14, -0.34]);
    let inD = norm(lerp3(foldIn, dirAt(G.lift, 14 + G.sweep), op)), outD = norm(lerp3(foldOut, dirAt(G.lift + G.bend, -10 + G.sweep * 1.5), op));
    // (across her: the way its arm goes, the way its feathers hang, the side it shows)
    const ca = (P.cape?.at ?? 0) * D, chand = (P.cape?.hand ?? 0) * ck, cin = ownWay(P, norm([0.5 * Math.sin(ca), -Math.cos(ca), 0.87 * Math.sin(ca)])), chang = sq(ownWay(P, [-0.4 * (ca / Math.PI), -0.9 * Math.sin(ca), -1]), cin), cup = norm(cross(cin, chang)), cout = norm(at3(mul(cin, Math.cos(chand * 165 * D)), chang, Math.sin(chand * 165 * D)));
    if (ck) { inD = norm(lerp3(inD, cin, ck)); outD = norm(lerp3(outD, cout, ck)); }
    const wrist = at3(sh, inD, mixn(17, WING.arm, sp) * wide), tip = at3(wrist, outD, mixn(9, WING.hand, sp));
    // (the upper side of the wing; `back`: from its fore edge to its hind one)
    const plane = (d: V3): { up: V3; back: V3 } => {
      const b0 = sq([-1, 0, 0], d), u0 = norm(cross(d, b0)), u1 = dot(u0, [0, 0, 1]) + 0.35 * dot(u0, [0, side, 0]) * (Math.abs(d[2]) > 0.9 ? 1 : 0) < 0 ? mul(u0, -1) : u0, tw = turn(b0, d, -side * G.twist * op);
      return { up: norm(lerp3([0, side, 0.28], turn(u1, d, -side * G.twist * op), op)), back: norm(lerp3([-0.86, 0, -0.5], tw, op)) };
    };
    const own = (q: { up: V3; back: V3 }): { up: V3; back: V3 } => (ck ? { up: norm(lerp3(q.up, cup, ck)), back: norm(lerp3(q.back, chang, ck)) } : q), pI = own(plane(inD)), pO = own(plane(outD));
    const waves = (i: number): V3 => (ck ? mul(cup, ck * 5 * Math.sin((P.cape?.wave ?? 0) * Math.PI * 2 + i * 0.85)) : [0, 0, 0]);
    const lagO = mul(pO.up, Math.sin(G.flex * D) * WING.prim * 0.62 * sp), lagI = mul(pI.up, Math.sin(G.flex * D) * WING.sec * 0.3 * sp);
    // the black plumes nearest her body: folded they hang over her tail
    for (let i = 2; i >= 0; i--) {
      const k = i / 2, r = lerp3(sh, wrist, 0.1 + 0.16 * k), open = norm(at3(pI.back, inD, 0.02 + 0.1 * k)), shut = norm([-0.86, side * (0.0 + 0.07 * k), -0.38 - 0.12 * k]);
      feather('drape', at3(at3(at3(r, [-1, 0, 0], 19 * (1 - sp)), [0, 0, 1], (2.5 - 3 * k) * (1 - sp)), pI.up, 1.4 + 0.8 * k + 1.8 * (1 - sp) - (1 - sp) * (1 - k) * 3), norm(lerp3(shut, open, op)), pI.up, mixn(40 - 4 * k, 37, sp) + (drop + 3 - 3 * k) * ck, 10 + 5 * ck, ck > 0.4 ? plumeM[i % 3] : blackF, ck > 0.4 ? backS : blackF, at3(at3(mul(lagI, 0.8), [0, 0, 1], -17 * (1 - sp)), [1, 0, 0], 5 * (1 - sp)), 0.34, mixn(0.36, 0.6, ck));
    }
    // the great ones at her hand, spread like fingers, black to their ends
    const PR = 8, SE = 7;
    for (let i = PR - 1; i >= 0; i--) {
      const k = i / (PR - 1), r = at3(lerp3(tip, wrist, k), pO.up, -2.6 * chand), a = (8 + 66 * k ** 0.9) * D, open = norm(lerp3(norm(at3(mul(outD, Math.cos(a)), pO.back, Math.sin(a))), pO.back, chand));
      const shut = norm([-0.95 + 0.08 * k, side * (-0.02 + 0.06 * k), -0.24 - 0.22 * k]);
      feather('prim', at3(r, pO.up, -0.9 + 0.3 * k + (1 - sp) * (1.0 - 1.5 * k)), norm(lerp3(shut, open, op)), pO.up, mixn(30 - 6 * k, WING.prim - 9 * k, sp) * (1 - 0.5 * chand), mixn(6.6, 11, sp), fingerM[i % 3], backF, add(mul(lagO, 1 - 0.55 * k), waves(i + 1)), 0.26, 0.34);
    }
    // the ones along her arm
    for (let i = SE - 1; i >= 0; i--) {
      const k = i / (SE - 1), r = lerp3(wrist, sh, k * 0.86), open = norm(at3(pI.back, inD, 0.22 - 0.2 * k)), shut = norm([-0.86, side * 0.05, -0.42 - 0.12 * k]);
      feather('sec', at3(r, pI.up, -0.5 + (1 - sp) * (1.8 + 0.5 * k)), norm(lerp3(shut, open, op)), pI.up, mixn(26 - 5 * k, WING.sec - 2 * k, sp) + drop, mixn(9.8, 12.4, sp) * wide, plumeM[i % 3], backS, add(mul(lagI, 1 - 0.5 * k), waves(i)), 0.26, mixn(0.46, 0.64, ck));
    }
    // two rows of short ones over their roots
    for (const [row, L] of [[1, 21], [2, 13]] as const) for (let i = 6; i >= 0; i--) {
      const k = i / 6, on = k < 0.36, r = on ? lerp3(tip, wrist, k / 0.36) : lerp3(wrist, sh, (k - 0.36) / 0.66), q = on ? pO : pI;
      const open = norm(at3(q.back, on ? outD : inD, on ? 0.7 - k : 0.16)), shut = norm([-0.9, side * 0.06, -0.38]);
      feather('cov', at3(r, q.up, 0.8 * row + (1 - sp) * 2.2), norm(lerp3(shut, open, op)), q.up, mixn(L * 0.95, L * 1.15, sp), mixn(10.5, 12.5, sp) * wide, plumeM[(i + row) % 3], backS, [0, 0, 0], 0.26, 0.48);
    }
    // the arm in it, along its fore edge
    b.loft(`arm${side}`, white, along([{ p: W(at3(sh, pI.up, 0.6)), x: 5.6, y: 5 }, { p: W(at3(lerp3(sh, wrist, 0.5), pI.up, 0.8)), x: 5, y: 4.4 }, { p: W(at3(wrist, pI.up, 0.7)), x: 4, y: 3.6 }, { p: W(at3(tip, pO.up, 0.3)), x: 1.8, y: 1.6 }], T([0, 0, 1]), 7), { cap: [true, true] });
  }

  // --- HER NECK: white at its root, black from there up, a white line down its nape -------------------------------------------------------------------------------
  const { ps } = neckOf(P, 16), h = headOf(P), away = tucked && P.eye <= 0;
  if (!away) {
    const nm = b.stuff({ ramp: BLACK, gain: 1.5, lift: 0.02, gloss: 0.9, shine: 1, whole: 3, paint: (u, v, t) => {
      const e = 0.3 + 0.14 * (hash(Math.floor(v * 9), 4, 3) - 0.3);
      if (u < e) return [white, clamp(t + 2, 1, 6)];
      return (v < 0.09 || v > 0.91) && u < 0.93 ? [white, clamp(t + 2, 1, 6)] : 0;
    } });
    // (its rings from a frame carried along it, that it does not wring itself)
    let s: V3 = [0, 1, 0];
    const all = [...ps, at3(h.c, h.f, 3)];
    b.loft('neck', nm, all.map((p, i) => {
      const q = i / (all.length - 1), t = norm(sub(all[Math.min(all.length - 1, i + 1)], all[Math.max(0, i - 1)]));
      s = norm(at3(s, t, -dot(s, t)), [0, 1, 0]);
      const f = cross(t, s), r = mixn(9.6, 4.7, clamp(q * 1.7) ** 0.7) * (q > 0.9 ? 1.06 : 1);
      // (0 degrees: her nape)
      return ring(W(p), T(mul(f, r)), T(mul(s, r * 0.92)), 12);
    }), { cap: [true, true] });
  }

  // --- HER HEAD: a wedge, black in the cheek, the eye burning in it; the crown; the beak ---------------------------------------------------------------------------
  if (!away) {
    const H = (f: number, l: number, u: number): V3 => W(at3(at3(h.c, h.f, f), h.l, l, h.u, u));
    const R = (f: number, w: number, up: number, low: number, mid = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return H(f, s * w, mid + 0.6 + c * (c > 0 ? up : low)); });
    const hm = b.stuff({ ramp: BLACK, gain: 1.5, lift: 0.0, gloss: 0.92, shine: 1, whole: 3, paint: (u, v, t) => (u < 0.42 && Math.abs(v - 0.5) > 0.2 ? [white, clamp(t + 2, 1, 6)] : 0) });
    b.loft('head', hm, [R(-6, 3, 2.6, 3.2), R(-2, 5.4, 5.2, 5), R(4, 6, 5.6, 5), R(10, 4.8, 4.4, 4), R(15, 3.2, 3, 3)], { cap: [true, true] });
    // (her crown: red, from the root of her beak to her nape, its feathers standing up when she is roused)
    const up = 0.6 + 3.4 * clamp(P.crown);
    for (const [f, w, L] of [[2, 5.6, 8], [-2.5, 4.8, 8]] as const) for (const s of [-1, 1, 0]) {
      const r = (q: number, e: number, h2: number): V3 => H(f - q * L, s * w * 0.62 + e, 4.4 - Math.abs(s) * 1.2 + h2);
      b.loft('ruff', red, [[r(0, -w * 0.42, 0.6), r(0, 0, 2.2), r(0, w * 0.42, 0.6)], [r(0.6, -w * 0.4, 0.6 + up * 0.6), r(0.6, 0, 1.8 + up * 0.6), r(0.6, w * 0.4, 0.6 + up * 0.6)], [r(1.1, -0.4, up), r(1.1, 0, up + 0.3), r(1.1, 0.4, up)]], { open: true, back: red });
    }
    b.loft('cap', red, [R(12.6, 3.2, 5, -2.8), R(7, 4.5, 6.6, -3.6), R(1, 5.6, 6.9, -2.6), R(-4.6, 4.4, 5, -1.6)].map((r) => [r[9], r[10], r[11], r[0], r[1], r[2]]), { open: true });
    for (const s of [1, -1]) {
      b.ball(`socket${s}`, black, H(6.2, s * 4.2, 1.3), T(mul(h.f, 5.4)), T(mul(h.l, 2.3)), T(mul(h.u, 4.4)), 4, 9, -0.2);
      b.ball(`eye${s}`, P.alive || P.eye > 0.1 ? eyeM : black, H(6.6, s * 5.9, 1.4), T(mul(h.f, 3.5)), T(mul(h.l, 1.9)), T(mul(h.u, 3)), 4, 8, P.eye > 1.2 ? 0.1 : 0);
      if (P.eye > 0.25) { const q = H(6.6, s * 7.4, 1.5); b.glows.push({ a: q, b: q, r: 5.5, k: 0.7 * Math.min(1.5, P.eye) }); }
    }
    const lift = P.gape * 11 * D, uU = norm(at3(h.f, h.u, Math.sin(lift) * 0.5)), uL = norm(at3(h.f, h.u, -Math.sin(lift) * 1.6)), L = TO_TIP - 13;
    const Q = (d: V3, f: number, w: number, t: number, o: number): V3[] => [at3(at3(at3(h.c, h.f, 13), d, f), h.u, o + t), at3(at3(at3(at3(h.c, h.f, 13), d, f), h.l, w), h.u, o), at3(at3(at3(at3(h.c, h.f, 13), d, f), h.l, w * 0.7), h.u, o - t * 0.5), at3(at3(at3(at3(h.c, h.f, 13), d, f), h.l, -w * 0.7), h.u, o - t * 0.5), at3(at3(at3(at3(h.c, h.f, 13), d, f), h.l, -w), h.u, o)].map((p) => W(p));
    b.loft('bill', beakM, [Q(uU, -1, 3.4, 4.2, 1), Q(uU, 6, 3.2, 3.6, 0.9), Q(uU, L * 0.5, 2.4, 2.5, 0.5), Q(uU, L * 0.85, 1.3, 1.5, 0.1), Q(uU, L, 0.2, 0.2, 0)], { cap: [true, true], dk: (_i, j) => (j === 4 || j === 0 ? 0.05 : -0.05) });
    b.loft('jaw', beakM, [Q(uL, -1, 2.8, -3, -1.4), Q(uL, 8, 2.5, -2.4, -1.2), Q(uL, L * 0.5, 1.8, -1.7, -0.8), Q(uL, L * 0.94, 0.3, -0.3, -0.3)], { cap: [true, true], dk: () => -0.1 });
    if (P.glint > 0.4) b.glows.push({ a: H(24, 0, 0), b: H(TO_TIP, 0, 0), r: 9, k: 0.75 * P.glint });
  }

  // --- HER LEGS: feathered thighs, long bare shanks, an ankle that bends back; three long toes before and one behind ----------------------------------------------------
  for (const [k, side] of [[0, 1], [1, -1]] as const) {
    const hip = W(at3(at3(mul(bx, HIP[0]), by, side * HIP[1]), bz, HIP[2])), foot0 = P.loose ? W(P.feet[k]) : P.feet[k], fwd = T([1, 0, 0]), up0 = T([0, 0, 1]), n = `leg${k}`;
    const { mid: ankle, end: foot } = bones(hip, [foot0[0], foot0[1], foot0[2] + 1.6], SHIN[0], SHIN[1], mul(fwd, -1)), ref = T([0, 1, 0]);
    b.loft(`${n}t`, white, along([{ p: lerp3(hip, ankle, -0.22), x: 6.4, y: 7.6 }, { p: lerp3(hip, ankle, 0.1), x: 6, y: 7 }, { p: lerp3(hip, ankle, 0.4), x: 3.8, y: 4.2 }, { p: lerp3(hip, ankle, 0.54), x: 2.4, y: 2.5 }], ref, 8), { cap: [true, true] });
    b.loft(`${n}a`, legM, along([{ p: lerp3(hip, ankle, 0.46), x: 2.2, y: 2.4 }, { p: lerp3(hip, ankle, 0.9), x: 1.9, y: 2 }, { p: ankle, x: 2.6, y: 2.8 }], ref, 6), { cap: [true, true] });
    b.ball(`${n}k`, legM, ankle, [3.1, 0, 0], [0, 2.9, 0], [0, 0, 3.4], 4, 7);
    b.loft(`${n}b`, legM, along([{ p: ankle, x: 2.5, y: 2.7 }, { p: lerp3(ankle, foot, 0.4), x: 1.9, y: 2 }, { p: foot, x: 2.2, y: 2.4 }], ref, 6), { cap: [true, true] });
    // (on the floor her toes lie flat; in the air they hang closed; on something they close round it)
    const air = P.loose ? 1 : clamp(foot0[2] / 14), g = P.grip[k], down2 = P.loose ? norm(sub(foot, ankle)) : ([0, 0, -1] as V3);
    const fw0 = P.loose ? sq(fwd, down2) : norm([fwd[0], fwd[1], 0], [1, 0, 0]), lf = cross(mul(down2, -1), fw0);
    void up0;
    for (const [a, L] of [[-34, 15], [0, 18], [34, 15], [180, 9]] as const) {
      const a2 = a === 180 ? 180 : a * (1 - 0.55 * air) * (1 - 0.4 * g), d = norm(at3(at3(mul(fw0, Math.cos(a2 * D)), lf, Math.sin(a2 * D)), down2, 1.3 * air * (1 - g) + 0.35 * g)), o = foot;
      const mid = at3(at3(o, d, L * 0.55), down2, -1.4 * (1 - air) * (1 - g) + 1.5 * g), end = at3(at3(o, d, L * (1 - 0.35 * g)), down2, (1.3 * (1 - air)) * (1 - g) + 10 * g);
      b.loft(`${n}f${a}`, legM, along([{ p: o, x: 2, y: 2.2 }, { p: mid, x: 1.7, y: 1.8 }, { p: end, x: 0.9, y: 0.9 }], mul(down2, -1), 5), { cap: [true, true] });
      b.tri(`${n}n${a}`, horn, at3(end, lf, 0.8), at3(end, lf, -0.8), at3(at3(end, d, 2.6), down2, 1.2 * air + 2 * g));
    }
  }
  return b;
}
export function paintCr(P: CrPose, view: PaintView, still: CrPose | null = null): Painted7 {
  const st = stage(view, CR_CANVAS.ax, CR_CANVAS.ay, CR_CANVAS), b = craneSolid(P);
  cutFloor(b, 0, /^(bill|jaw|prim|sec|drape|tail)/);
  const d = paint7(b, st, [], CR_CANVAS.w, CR_CANVAS.h, P.alive ? ENEMY_RIM : null, still ? craneSolid(still) : null);
  return { px: d.px, at: st.at, ax: CR_CANVAS.ax, ay: CR_CANVAS.ay };
}
