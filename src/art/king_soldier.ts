// THE PEOPLE OF THE KING OF THE OPEN DUNES: under every old helmet in that sand sits a small scorpion. Knee-high creatures, not soldiers:
// what they wear and carry is what they found, iron gone to rust, no two helmets alike (HELMS), each too large for the one under it, so that
// it sits askew, slips and is shoved up again. No army's cap, mark or colours. Built as the dunes' other monsters are (desert_kit.ts, `f`
// forward, `l` to its left, `u` up); baked by tools/kingarmy_bake.ts; godot/scripts/act4/king_people.gd moves them.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, clamp01, easeIn, easeOut, hash, keyed, lerp3, linear, mod, seg, shadeOf, smooth } from './desert_kit';
import type { Canvas, Clip, Seg } from './desert_kit';

export const KS_CANVAS: Canvas = { w: 200, h: 180, ax: 100, ay: 126 };
/** Black bronze going to violet, as his; cold old iron, its rust; shaft and plank; the shields' last red. */
const SHELL: Ramp = ['#0f0a1c', '#24183a', '#46305a', '#7a5058', '#c48a5e'];
const IRON: Ramp = ['#17162a', '#33334f', '#5c5e78', '#8f90a0', '#d2cec4'];
const RUST: Ramp = ['#2c1524', '#5a2a30', '#8e4a34', '#c4783e', '#f0b46a'];
const WOOD: Ramp = ['#2a1c22', '#4a3230', '#7a5644', '#a87e5c', '#d8b482'];
const RED: Ramp = ['#2c0616', '#5a1022', '#96242c', '#cc4a36', '#f08a5c'];
const BRASS: Ramp = ['#3a200e', '#6e4414', '#b07c24', '#e8bc4a', '#fff0a0'];

export const HELMS = 5;
/** (how much too large each helmet is) */
const BIG = 1.22;
export interface KsPose {
  /** Its body over the sand, pitched nose down, leant to its left, turned about up (degrees). */
  at: V3; pitch: number; roll: number; spin: number;
  /** The helmet: shoved up, tipped forward, tipped to its left (degrees). */
  lift: number; tip: number; lean: number;
  /** Its legs' round (turns), how far they swing, how high they step, how far folded under (0 to 1). */
  gait: number; step: number; high: number; fold: number;
  /** Its two claws; what the right one holds: a spear (its way) or nothing; the left a shield (which way its face looks) or nothing. */
  clawR: V3; clawL: V3; spear: V3 | null; shield: V3 | null;
  /** Its tail's curl (0 trailing, 1 up over its back), and swung to its left. */
  curl: number; sway: number;
  dead: number;
}
export const KS_STAND: KsPose = {
  at: [0, 0, 7], pitch: 0, roll: 0, spin: 0, lift: 0, tip: 6, lean: 4, gait: 0, step: 0, high: 0, fold: 0,
  clawR: [15, -9, 9], clawL: [15, 9, 9], spear: null, shield: null, curl: 0.75, sway: 0, dead: 0,
};

/** One of them, under helmet `k`. */
export function soldier(yaw: number, k: number, pose: Partial<KsPose> = {}, C: Canvas = KS_CANVAS): Drawn {
  const Q = { ...KS_STAND, ...pose };
  const g = new Fig(yaw);
  const B = seg([0, 0, 0], Q.pitch, Q.roll, Q.spin, Q.at);
  const shell = g.sc.mat({ ramp: SHELL, paint: (h) => (h.prim.tag === 'lame' && mod(B.back(g.own(h))[0], 3.4) < 0.8 ? shadeOf(FLAME, Q.dead > 0.4 ? 0 : 2) : null) });
  const iron = g.sc.mat({
    ramp: IRON,
    paint: (h: Hit) => {
      const q = H.back(g.own(h));
      const a = Math.atan2(q[1], q[0]);
      // (rust in patches from the rim up, a dent's dark, the band's bright edge)
      const n = hash(Math.floor(a * 2.2 + 9), Math.floor(q[2] / 4.5), k + 3) + 0.35 * hash(Math.floor(q[0] * 1.3), Math.floor(q[1] * 1.3 + q[2]), k);
      if (h.prim.tag === 'band') return shadeOf(IRON, h.tone + 0.45);
      return n > 1.02 - 0.04 * k ? shadeOf(RUST, h.tone) : null;
    },
  });
  const dark = g.sc.mat({ ramp: ['#07060f', '#0b0914', '#100c1c', '#181226', '#221a34'] });
  const wood = g.sc.mat({ ramp: WOOD, paint: (h) => (h.prim.tag === 'plank' && mod(g.own(h)[1] * 0.7 + g.own(h)[0] * 0.7, 3.6) < 0.6 ? WOOD[0] : null) });
  const red = g.sc.mat({ ramp: RED });
  const steel = g.sc.mat({ ramp: ['#24223c', '#5a6080', '#9aa4be', '#dfe6ee', '#ffffff'], crease: 0 });
  const brass = g.sc.mat({ ramp: BRASS });
  const hot = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.4 ? SHELL[1] : (h.prim.tag === 'eye' ? FLAME[4] : shadeOf(FLAME, h.tone >= 3 ? 3 : 2))) });

  // ITS EIGHT LEGS: a sharp knee up, a sharp foot down; four and four by turns
  // (folded under it in the sand, nothing of them is seen)
  const buried = Q.at[2] < -6;
  if (!buried) for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const u = mod(Q.gait + (i % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5), 1), air = u > 0.55 ? Math.sin(((u - 0.55) / 0.45) * Math.PI) : 0;
    const swing = (u < 0.55 ? 0.5 - u / 0.55 : -0.5 + (u - 0.55) / 0.45) * Q.step;
    const root = B.to([5 - i * 3.6, s * 4, 0]);
    const flat = B.way([1, 0, 0]);
    const out = mul(B.way([0.42 - i * 0.3, s, 0]), 15.5 * (1 - 0.55 * Q.fold));
    let foot: V3 = [root[0] + out[0] + flat[0] * swing, root[1] + out[1] + flat[1] * swing, 0.6 + air * Q.high];
    if (Q.dead > 0 || Q.roll > 60 || Q.at[2] > 13) foot = B.to([(5 - i * 3.6) * 1.3, s * (10 - 6 * Q.dead), -9 + 5 * Q.dead + 3 * Math.sin(Q.gait * TAU + i * 2)]);
    const knee = bend(root, foot, 9.5, 12, add(B.way([0, s * 0.35, 1]), [0, 0, 0.3]));
    g.cone(shell, `leg${s}${i}`, root, knee, 1.9, 1.5, 0.4);
    g.cone(shell, `leg${s}${i}`, knee, foot, 1.5, 0.55, 0.3);
  }
  // ITS BODY, low and flat, lames lit between; its tail and the sting
  g.ell(shell, 'body', [0, 0, 1], [10.5, 6.6, 4.4], 1, 'lame', B);
  g.ell(shell, 'body', [8.4, 0, 1.2], [4.6, 5, 3.4], 0.8, undefined, B);
  const T: V3[] = [[-9, 0, 2]];
  for (let i = 0; i < 5; i++) { const a = (168 - (i * 34 + 10) * Q.curl) * D, w = Q.sway * (i + 1) * 0.12; const p = T[i]; T.push([p[0] + Math.cos(a) * 6.4 * Math.cos(w), p[1] + Math.sin(w) * 6.4, p[2] + Math.sin(a) * 6.4 + (1 - Q.curl) * 0.6]); }
  if (!buried) g.rod(shell, 'tail', T.map(B.to), [3.1, 2.7, 2.4, 2.1, 1.9, 2.2], 0.5);
  const e = T[5], ea = (168 - 190 * Q.curl) * D;
  if (!buried) g.ell(hot, 'sac', add(e, [Math.cos(ea) * 1.6, 0, Math.sin(ea) * 1.6]), [2.8, 2.5, 2.8], 0.3, undefined, B);
  if (!buried) g.cone(shell, 'barb', B.to(add(e, [Math.cos(ea) * 3, 0, Math.sin(ea) * 3])), B.to(add(e, [Math.cos(ea - 0.7) * 7.4, 0, Math.sin(ea - 0.7) * 7.4])), 1.5, 0.3, 0.2);
  // ITS CLAWS
  if (!buried) for (const s of [1, -1]) {
    const at = B.to(s > 0 ? Q.clawL : Q.clawR), root = B.to([9, s * 4.6, 1.4]);
    const el = bend(root, at, 8, 8.5, B.way([0.2, s, 0.7]));
    const n = s > 0 ? 'cl' : 'cr';
    g.cone(shell, n, root, el, 2.0, 1.9, 0.5);
    g.cone(shell, n, el, at, 1.9, 2.3, 0.5);
    const way = norm(add(at, mul(el, -1))), hold = s > 0 ? Q.shield : Q.spear;
    const up: V3 = hold ? norm(add(way, [0, 0, 0.2])) : way, sd = B.way([0, 1, 0]);
    g.ellOn(shell, n, add(at, mul(up, 1.6)), mul(up, 4), mul(sd, 2.7), [0, 0, 2.7], 0.5);
    for (const q of [1, -1]) g.cone(shell, n + q, add(at, add(mul(up, 4), mul(sd, q * 1.9))), add(at, add(mul(up, 9.5), mul(sd, q * (hold ? 0.7 : 2.4)))), 1.7, 0.45, 0.2);
  }
  // THE HELMET, and under its rim two eyes in the dark
  const H0: Seg = seg([-7, 0, 3], Q.tip - Q.lift * 1.4, Q.lean, 0, [0, 0, 1.2 + Q.lift * 0.5], B);
  const H: Seg = { to: (q) => H0.to([q[0] * BIG, q[1] * BIG, 3 + (q[2] - 3) * BIG]), way: (v) => H0.way(mul(v, BIG)), back: (p) => { const q = H0.back(p); return [q[0] / BIG, q[1] / BIG, 3 + (q[2] - 3) / BIG]; } };
  /** A dome of iron, open below `z` as a helmet is. */
  const dome = (c: V3, r: V3, z: number, m = iron): void => {
    const o = g.W(H.to([0, 0, z])), n = norm(add(g.W(H.to([0, 0, z - 1])), mul(o, -1)));
    const ax = (v: V3): V3 => add(g.W(H.to(add(c, v))), mul(g.W(H.to(c)), -1));
    g.sc.ell(m, 'helm', g.W(H.to(c)), [ax([r[0], 0, 0]), ax([0, r[1], 0]), ax([0, 0, r[2]])], 0.4, { cuts: [{ n, o: n[0] * o[0] + n[1] * o[1] + n[2] * o[2] }, { n: [0, 0, -1], o: 0 }] } as never);
  };
  /** A drum of iron from `z0` up to `z1`, cut flat at both. */
  const drum = (z0: number, z1: number, r0: number, r1: number): void => {
    const cut = (z: number, up: number): { n: V3; o: number } => { const o = g.W(H.to([0.5, 0, z])), n = norm(add(g.W(H.to([0.5, 0, z + up])), mul(o, -1))); return { n, o: n[0] * o[0] + n[1] * o[1] + n[2] * o[2] }; };
    g.sc.cone(iron, 'helm', g.W(H.to([0.5, 0, z0])), g.W(H.to([0.5, 0, z1])), r0 * BIG, r1 * BIG, 0.2, { cuts: [cut(z0, -1), cut(z1, 1), { n: [0, 0, -1], o: 0 }] } as never);
  };
  g.ell(dark, 'under', [1, 0, 6], [9.4, 8, 4.4], 0.3, undefined, H);
  if (k !== 1) for (const s of [1, -1]) g.ell(hot, 'eye' + s, k === 2 || k === 4 ? [11.4, s * 4.2, 6.2] : [12, s * 3.6, 3.6], [1.5, 1.8, 1.6], 0.05, 'eye', H);
  if (k === 0) {
    // a broad-brimmed iron hat, its brim bitten through at one side
    dome([0.5, 0, 8], [10.2, 9.4, 10.4], 8);
    for (let i = 0; i < 14; i++) { if (i === 4) continue; const a = (i / 14) * TAU, b = ((i + 1.06) / 14) * TAU, p = (t: number, r: number, z: number): V3 => H.to([0.5 + Math.cos(t) * r * 1.06, Math.sin(t) * r, z]); g.tri(iron, 'brim', p(a, 9, 9), p(b, 9, 9), p(b, 16.4, 6.4 + (i % 3) * 0.5), 0.9, 0.2); g.tri(iron, 'brim', p(a, 9, 9), p(b, 16.4, 6.4 + (i % 3) * 0.5), p(a, 16.4, 6.4 + ((i + 2) % 3) * 0.5), 0.9, 0.2); }
    g.ell(iron, 'knob', [0.5, 0, 18.4], [1.8, 1.8, 1.4], 0.2, 'band', H);
  } else if (k === 1) {
    // a bucket of a helm: flat on top, a slit, a row of holes, one side stove in
    drum(5, 20.5, 11, 10);
    g.box(iron, 'slit0', [10.6, 0, 13.4], [1.6, 7.6, 0.8], 0.3, 0.2, 'band', H);
    g.box(dark, 'slit', [10.9, 0, 11.4], [1.3, 6.8, 1.5], 0.2, 0.1, undefined, H);
    for (const s of [1, -1]) g.ell(hot, 'eye' + s, [12.2, s * 3.6, 11.4], [0.8, 1.9, 1.1], 0.05, 'eye', H);
    g.box(iron, 'ridge', [11.6, 0, 8.4], [1.2, 1.2, 3.4], 0.3, 0.2, 'band', H);
  } else if (k === 2) {
    // a round cap with a bar down the nose and a cheek-plate on one side only
    dome([0, 0, 7], [11.6, 10.4, 12.4], 6.4);
    g.box(iron, 'nose', [11.8, 0, 6.8], [0.9, 1.3, 5.6], 0.4, 0.2, 'band', H);
    g.box(iron, 'cheek', [6.5, 9.2, 3.6], [4, 0.9, 4.2], 0.6, 0.2, 'band', H);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.ell(iron, 'rim', [Math.cos(a) * 11.4, Math.sin(a) * 10.3, 7], [3.2, 3.0, 1.1], 0.3, 'band', H); }
  } else if (k === 3) {
    // somebody's cooking pot, upside down, its two ears, soot up the side
    drum(5, 17, 12.6, 10.6);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU; g.cone(iron, 'lip', H.to([0.5 + Math.cos(a) * 12.8, Math.sin(a) * 12.8, 5.6]), H.to([0.5 + Math.cos(b) * 12.8, Math.sin(b) * 12.8, 5.6]), 1.3, 1.3, 0.2, 'band'); }
    for (const s of [1, -1]) g.rod(iron, 'ear' + s, [[-2, s * 12.4, 12.5], [-1, s * 16, 12.5], [3, s * 16, 12.5], [4, s * 12.4, 12.5]].map((q) => H.to(q as unknown as V3)), [1.1, 1.1, 1.1, 1.1], 0.2, 'band');
  } else {
    // a dome split to the crown by some old blow, an iron comb along it, a scrap of red still in the comb
    dome([-0.5, 0, 7], [12, 10.2, 11.6], 6);
    g.tri(dark, 'split', H.to([12.2, -4.6, 7]), H.to([11.4, -7.4, 7]), H.to([2, -5.6, 18]), 1.6, 0.1);
    for (let i = 0; i < 5; i++) g.box(iron, 'comb', [8 - i * 4.2, 0, 18.6 - (i - 1.8) ** 2 * 0.75], [2.3, 0.9, 2.6], 0.3, 0.2, 'band', H);
    g.strip(red, 'scrap', [H.to([-8, 0, 17]), H.to([-13, 1, 16.5]), H.to([-17, 2.5, 13])], [3.4, 4.2, 3.2], H.way([0, 0.8, 0.6]), 0.5, 3);
    for (const s of [1, -1]) g.box(iron, 'cheek' + s, [5, s * 9.2, 4], [4.4, 0.9, 3.4], 0.5, 0.2, 'band', H);
  }
  // WHAT IT CARRIES
  if (Q.spear) {
    const w = norm(B.way(Q.spear)), at = add(B.to(Q.clawR), mul(norm(add(B.to(Q.clawR), mul(B.to([9, -4.6, 1.4]), -1))), 5));
    const a = add(at, mul(w, -17)), b = add(at, mul(w, 33)), sd = norm([-w[1], w[0], 0.01]);
    g.cone(wood, 'shaft', a, b, 0.95, 0.95, 0.1);
    g.tri(steel, 'head', add(b, mul(sd, -2.9)), add(b, mul(sd, 2.9)), add(b, mul(w, 11)), 0.8, 0.1);
    g.tri(steel, 'head', add(b, mul(sd, -2.9)), add(b, mul(sd, 2.9)), add(b, mul(w, -3.5)), 0.8, 0.1);
    g.cone(k % 2 ? red : brass, 'bind', add(b, mul(w, -6)), add(b, mul(w, -3)), 1.6, 1.6, 0.1);
  }
  if (Q.shield) {
    const n = norm(B.way(Q.shield)), c = add(B.to(Q.clawL), mul(n, 5.5)), sd = norm([-n[1], n[0], 0.001]), up = norm([-n[2] * n[0], -n[2] * n[1], 1 - n[2] * n[2] + 0.001]);
    const at = (u: number, v: number, o = 0): V3 => add(c, add(mul(sd, u), add(mul(up, v), mul(n, o))));
    if (k % 3 === 0) {
      // round, an iron rim, a boss, a wedge of it gone
      for (let i = 0; i < 12; i++) { if (i === k + 1) continue; const a = (i / 12) * TAU, b = ((i + 1.04) / 12) * TAU, r = 12.4; g.tri(k ? red : wood, 'face', at(0, 1, 1.4), at(Math.cos(a) * r, 1 + Math.sin(a) * r), at(Math.cos(b) * r, 1 + Math.sin(b) * r), 1.1, 0.2, 'plank'); g.cone(iron, 'srim', at(Math.cos(a) * r, 1 + Math.sin(a) * r), at(Math.cos(b) * r, 1 + Math.sin(b) * r), 1.3, 1.3, 0.2, 'band'); }
      g.ellOn(iron, 'boss', at(0, 1, 2.6), mul(sd, 4), mul(up, 4), mul(n, 2.6), 0.3);
    } else if (k % 3 === 1) {
      // planks of a door, two iron straps
      for (let i = 0; i < 4; i++) g.boxOn(wood, 'pl' + i, at(-8.2 + i * 5.4, 1.5 + (i % 2) * 1.4 - (i === 3 ? 3 : 0)), mul(sd, 2.55), mul(up, 12.5 - (i === 3 ? 3 : 0)), mul(n, 0.9), 0.3, 0.1);
      for (const v of [-5, 7]) g.boxOn(iron, 'strap' + v, at(0, v, 1.2), mul(sd, 10.6), mul(up, 1.3), mul(n, 0.6), 0.2, 0.1, 'band');
    } else {
      // a breastplate held up by its strap, a hole through it
      g.ellOn(iron, 'plate', at(0, 1, -2), mul(sd, 10.4), mul(up, 13), mul(n, 5), 0.6);
      g.ellOn(dark, 'hole', at(3.4, 4, 2.4), mul(sd, 2.2), mul(up, 2.6), mul(n, 1.2), 0.1);
      g.boxOn(iron, 'keel', at(0, 1, 3), mul(sd, 0.8), mul(up, 11), mul(n, 0.8), 0.3, 0.2, 'band');
    }
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.4 ? null : ENEMY_RIM);
}

// ------------------------------------------------------------------------------------------------ WHAT THEY DO, 30 to the second
/** (the beat they march to: art/kingarmy_moves.ts DRUM, 18 frames) */
export const KS_BEAT = 18;
const UPRIGHT: V3 = [0.06, -0.05, 1];
const SPEAR: Partial<KsPose> = { clawR: [14, -11, 11], clawL: [14, 8, 7], spear: UPRIGHT };
const SHIELD: Partial<KsPose> = { clawL: [15, 2, 9], clawR: [13, -10, 7], shield: [1, 0, 0.12], tip: 2 };
/** One beat of the march: a hop forward in its first half, all of them together, and still in the second. */
const beat = (f: number): Partial<KsPose> => {
  const p = f / KS_BEAT, go = smooth(p / 0.55), up = Math.sin(Math.PI * clamp01(p / 0.55));
  return { at: [0, 0, 7 + 2.4 * up - 1.6 * Math.sin(Math.PI * clamp01((p - 0.55) / 0.25))], gait: go, step: 9, high: 4, tip: 6 - 9 * up, lift: 2.2 * up, sway: Math.sin(p * TAU) * 0.6 };
};
const clip = (frames: number, loop: boolean, pose: (f: number) => Partial<KsPose>): Clip<Partial<KsPose>> => ({ frames, loop, pose });
export const KS_CLIPS: Record<string, Clip<Partial<KsPose>>> = {
  /** Standing: the helmet slides down over its eyes, and is shoved up again. */
  idle: clip(48, true, (f) => { const s = smooth(f / 26) * (1 - smooth((f - 34) / 5)); return { tip: 4 + 13 * s, lift: 3 * Math.max(0, Math.sin(((f - 33) / 9) * Math.PI)) * (f > 33 && f < 42 ? 1 : 0), clawL: [15, 9, 9 + (f > 33 && f < 42 ? 5 : 0)], at: [0, 0, 7 + 0.5 * Math.sin((f / 24) * TAU)], sway: Math.sin((f / 48) * TAU) }; }),
  /** Running in, helter-skelter. */
  walk: clip(8, true, (f) => { const p = f / 8, b = Math.sin(p * TAU * 2); return { gait: p, step: 13, high: 5, at: [0, 0, 7.5 + b], tip: 7 - 6 * b, lean: 6 * Math.sin(p * TAU), lift: 1.4 + b, curl: 0.62, sway: Math.sin(p * TAU) * 0.8, clawR: [16, -11, 10 + 2 * b], clawL: [16, 11, 10 - 2 * b] }; }),
  /** A nip: reared back, and both claws and the sting in. */
  attack: clip(20, false, keyed<Partial<KsPose>>({ ...KS_STAND }, [[0, {}], [8, { at: [-6, 0, 10], pitch: -24, clawR: [12, -13, 15], clawL: [12, 13, 15], lift: 4 }], [10, { at: [7, 0, 7], pitch: 12, clawR: [21, -3, 5], clawL: [21, 3, 5], curl: 1.15, lift: 0 }, linear], [13, {}], [20, { ...KS_STAND }]])),
  reel: clip(8, false, keyed<Partial<KsPose>>({ ...KS_STAND }, [[0, {}], [2, { at: [-7, 0, 9], pitch: -18, lean: 26, lift: 5 }, easeOut], [8, { ...KS_STAND }]])),
  /** UP OUT OF THE SAND: a helmet lying there, half sunk and askew; it stirs; it stands up on eight legs, and shakes. */
  rise: clip(26, false, (f) => {
    const q = keyed<Partial<KsPose>>({ ...KS_STAND, at: [0, 0, -13], tip: 24, lean: 24, fold: 1, curl: -0.15 }, [[0, {}], [5, { lean: 12, tip: 14 }], [8, { lean: 24, tip: 22 }], [16, { at: [0, 0, 11], lean: -8, tip: -6, fold: 0, curl: 0.9, lift: 5 }, easeOut], [20, { at: [0, 0, 6.5], lift: 0, tip: 10 }], [26, { ...KS_STAND }]])(f);
    return f > 17 && f < 25 ? { ...q, lean: 12 * Math.sin(f * 2.2) } : q;
  }),
  /** THE RANK BROKEN: round and round under the helmet, claws out before it, seeing nothing. */
  daze: clip(24, true, (f) => { const p = f / 24; return { spin: 26 * Math.sin(p * TAU), tip: 21 + 5 * Math.sin(p * TAU * 2), lean: 15 * Math.sin(p * TAU + 1), gait: p * 3, step: 9, high: 4, curl: 0.25 + 0.15 * Math.sin(p * TAU * 2), sway: 2.2 * Math.sin(p * TAU * 2), clawR: [15, -9 + 4 * Math.sin(p * TAU * 3), 13 + 5 * Math.sin(p * TAU * 2)], clawL: [15, 9 + 4 * Math.sin(p * TAU * 3 + 1), 13 - 5 * Math.sin(p * TAU * 2)] }; }),
  /** ON HIS BACK: sat tight, jogged with every step, a claw shaken at whoever is below. */
  ride: clip(16, true, (f) => { const p = f / 16, b = Math.sin(p * TAU); return { at: [0, 0, 5 + 0.8 * b], fold: 0.7, tip: 5 + 3 * b, lift: 1 + b, clawR: [14, -9, 14 + 5 * Math.sin(p * TAU * 2)], clawL: [12, 10, 7], sway: b }; }),
  /** THROWN: head over tail, legs any way. */
  fly: clip(12, true, (f) => ({ at: [0, 0, 16], pitch: (f / 12) * 360, gait: f / 6, lift: 5, curl: 0.4, clawR: [15, -13, 6], clawL: [15, 13, 6] })),
  die: clip(16, false, keyed<Partial<KsPose>>({ ...KS_STAND }, [[0, {}], [4, { at: [-8, 0, 16], roll: 70, lift: 8, pitch: -20 }, easeOut], [9, { at: [-12, 0, 6], roll: 176, dead: 1, lift: 4, curl: 0.1 }, easeIn], [11, { at: [-12, 0, 7.5] }], [16, { at: [-12, 0, 6] }]])),
  /** SPEARS UP, to the beat; lowered, and on; thrown. */
  smarch: clip(KS_BEAT, true, (f) => ({ ...SPEAR, ...beat(f) })),
  slow: clip(8, true, (f) => { const p = f / 8, b = Math.sin(p * TAU * 2); return { ...SPEAR, gait: p, step: 13, high: 4, at: [2, 0, 7 + 0.7 * b], pitch: 7, tip: 9, clawR: [13, -8, 6], clawL: [17, -2, 7], spear: [1, 0.02, 0.06], curl: 0.5 }; }),
  sthrow: clip(22, false, (f) => {
    const q = keyed<Partial<KsPose>>({ ...KS_STAND, ...SPEAR }, [[0, {}], [9, { at: [-5, 0, 9], pitch: -26, clawR: [1, -13, 17], spear: [0.86, 0.05, 0.52], curl: 0.3 }], [12, {}], [13, { at: [6, 0, 8], pitch: 14, clawR: [18, -7, 12], spear: [0.95, 0, 0.2] }, linear], [16, { clawR: [18, -6, 4] }], [22, { ...KS_STAND, spear: null }]])(f);
    return f >= 13 ? { ...q, spear: null } : q;
  }),
  /** SHIELDS: to the beat; and set, edge to edge, low behind them. */
  wmarch: clip(KS_BEAT, true, (f) => ({ ...SHIELD, ...beat(f) })),
  wall: clip(24, true, (f) => { const b = Math.sin((f / 24) * TAU); return { ...SHIELD, at: [-1, 0, 5 + 0.4 * b], fold: 0.25, tip: 12 + b, clawL: [14, 2, 9 + 0.4 * b], shield: [1, 0, 0.2] }; }),
};
void lerp3;
