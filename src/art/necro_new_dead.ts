// HER DEAD (the necromancer designed new: art/necro_new_b.ts). WHO THEY ARE: she wears the skull and the backbone of a young dragon; THEY FIGHT WITH THE REST OF IT.
//   rib     one of its ribs, as long as he is, in both hands like a curved sword: the eager one, low in the knees, leaning at whoever comes.
//   wall    one of its shoulder blades before him as a shield, a claw of it tied upright to his fist: the stubborn one, crouched behind his bone.
//   lance   a long bone of its wing as a spear: the proud one, straight as a guard at a door, one arm behind his back.
//   giant   as many as went into him, three skulls on one neck, and for a right arm the dragon's whole foreleg: twice as broad, slow.
// All of them wear a torn piece of her cloak, black without and wine within, and have her cold fire in their sockets and in the basket of their ribs.
// HOW THEY ARE KEPT CALM: a skeleton is thin things, so each is made of the few large forms he has: a skull, ONE closed basket of ribs with a light in it, hips, hands, the great bone and the
// cloth. Old ivory in three or four tones, dark in the joints. No box of a skull, no rows of teeth, no bare white sticks.
// The dragon's bones are painted as hers are (BONE); their own are older and colder (OLD), so that the great bone in their hands is what one sees first.
// WHAT THEY MUST NOT BECOME, each seen once on the way: smooth pale limbs are a bald man's (a shaft is thin, its ends are knobs, the joint between is dark); a high dome over a small face is an ape's.
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { BONE, CLOAK, CYAN, D, HOLLOW, WINE, at3, by, calm, clamp, mixn, sq } from './necro_new_kit';
import { add, buildOf, cross, dot, heading, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { stage } from './skin';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';

export type DeadKind = 'rib' | 'wall' | 'lance' | 'giant';
export const DEAD_CANVAS = { w: 220, h: 180, ax: 110, ay: 140 };

/** Their own bones: ivory that has lain in the ground. */
const OLD = ramp7('#15122a', '#332f4a', '#625c6c', '#968e84', '#c2baa2', '#e6e0c8', '#fbf8ea');
/** The dragon's claws: black horn. */
const HORN = ramp7('#0a0a20', '#141430', '#24243e', '#403c58', '#6e667a', '#aca2a6', '#f0e8dc');

const BODY: Readonly<Record<DeadKind, Build>> = {
  rib: buildOf(59, 1.2, { shoulders: 1.12, trunk: 1.12, waist: 0.5, hips: 0.95, arms: 1.06 }),
  wall: buildOf(58, 1.2, { shoulders: 1.2, trunk: 1.08, waist: 0.5, hips: 1, arms: 1.06 }),
  lance: buildOf(63, 1.12, { shoulders: 1.05, trunk: 1.12, waist: 0.5, hips: 0.9, legs: 1.05, arms: 1.04 }),
  giant: buildOf(72, 1.0, { shoulders: 1.66, trunk: 1.3, chest: 1.5, depth: 1.4, waist: 0.9, hips: 1.75, legs: 0.86, arms: 1.12 }),
};

/** How he stands and where his weapon is: `at` where it is gripped, `az`, `el` the way it points from there, `roll` round that line. */
export interface DeadPose { q: Posed; w: { at: V3; az: number; el: number; roll: number } }
export function deadRest(kind: DeadKind, look = 0): DeadPose {
  const b = BODY[kind], q = standing(b), hang = -(b.upperArm + b.foreArm);
  if (kind === 'rib') {
    const w = { at: [9.5, -4, 38] as V3, az: 0, el: 15, roll: 0 }, h = ribAt(w);
    return { w, q: { ...q, px: -1, pz: -4.5, pitch: 8, bend: 8, twist: -10, faceTurn: look, faceUp: 0, lhIn: 2, lhx: h(0.03)[0], lhy: h(0.03)[1], lhz: h(0.03)[2], rhIn: 2, rhx: h(0.15)[0], rhy: h(0.15)[1], rhz: h(0.15)[2], le: 24, re: 24, lfx: 9, lfy: 1.5, rfx: -9, rfy: -2, lft: 6, rft: -30 } as Posed };
  }
  if (kind === 'lance') return { w: { at: [3.4, -13.6, 40], az: 0, el: 88, roll: 0 }, q: { ...q, pitch: -1, bend: -4, faceTurn: look, faceUp: 4, rhIn: 2, rhx: 4.4, rhy: -13.4, rhz: 40, re: 34, lhIn: 0, lhx: -5.5, lhy: -5, lhz: hang * 0.72, le: 30 } as Posed };
  if (kind === 'giant') return { w: { at: [0, 0, 0], az: 4, el: -66, roll: 0 }, q: { ...q, px: -1, pz: -2.5, pitch: 6, bend: 8, twist: 6, faceTurn: look, faceUp: 0, rhIn: 2, rhx: 6, rhy: -24.5, rhz: 36, re: 26, lhIn: 2, lhx: 7, lhy: 22.5, lhz: 34, le: 22, lfx: 5, lfy: 2, rfx: -4, rfy: -2, lft: 16, rft: -22 } as Posed };
  return { w: { at: [9, 5.5, 30], az: 0, el: 83, roll: 0 }, q: { ...q, px: -2, pz: -8, pitch: 12, bend: 12, twist: 8, faceTurn: look, faceUp: 2, lhIn: 2, lhx: 9, lhy: 5.5, lhz: 30, le: 40, rhIn: 2, rhx: 8, rhy: -12.8, rhz: 36, re: 26, lfx: 7, lfy: 3.5, rfx: -8, rfy: -3, lft: 14, rft: -28 } as Posed };
}

/** A weapon's own three ways: along it, the way it bows, and across. */
function frameOf(w: DeadPose['w']): [V3, V3, V3] {
  const T = heading(w.az, w.el), n0 = heading(w.az, w.el + 90), s0 = cross(n0, T), c = Math.cos(w.roll * D), s = Math.sin(w.roll * D);
  return [T, add(mul(n0, c), mul(s0, s)), add(mul(s0, c), mul(n0, -s))];
}
const RIB_R = 34, RIB_LONG = 106;
/** THE RIB: a place along it (0 its root, 1 its point), so far toward its back, so far to its side. */
function ribAt(w: DeadPose['w']): (k: number, out?: number, y?: number) => V3 {
  const [T, N, S] = frameOf(w);
  return (k, out = 0, y = 0) => { const a = (k - 0.08) * RIB_LONG * D, r = RIB_R + out; return at3(w.at, T, Math.sin(a) * r, N, RIB_R - Math.cos(a) * r, S, y); };
}

/** The tools he is made with. */
function hands(b: Solid7) {
  const st = {
    old: b.stuff({ ramp: OLD, gain: 1.45, lift: 0.0, steps: [1, 2, 2, 3, 4, 5, 5], whole: 4 }),
    skull: b.stuff({ ramp: OLD, gain: 1.3, lift: 0.06, least: 2, steps: [2, 2, 3, 3, 4, 5, 6], whole: 6 }),
    mask: b.stuff({ ramp: OLD, gain: 1.05, lift: 0.27, least: 3, steps: [3, 3, 3, 4, 5, 5, 5], whole: 4, takes: 0.2 }),
    joint: b.stuff({ ramp: OLD, gain: 1, lift: -0.2, least: 1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 3 }),
    great: b.stuff({ ramp: BONE, gain: 1.45, lift: 0.02, least: 2, steps: [2, 2, 2, 3, 4, 5, 6], whole: 8, edge: true, takes: 0.7 }),
    plate: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.12, least: 2, steps: [2, 2, 3, 3, 4, 5, 6], whole: 12, takes: 0.5 }),
    horn: b.stuff({ ramp: HORN, gain: 1.3, lift: -0.06, steps: [1, 1, 1, 2, 2, 2, 3], whole: 6, edge: true, glows: true, takes: 0.3 }),
    hollow: b.stuff({ ramp: HOLLOW, gain: 0.8, lift: -0.2, takes: 0 }),
    cloak: b.stuff({ ramp: CLOAK, gain: 1.45, lift: -0.18, steps: [0, 1, 2, 3, 4, 5, 5], whole: 9, takes: 0.5 }),
    lining: b.stuff({ ramp: WINE, gain: 1.35, lift: 0.05, steps: [0, 1, 2, 3, 4, 4, 4], whole: 8, takes: 0.4 }),
    wrap: b.stuff({ ramp: CLOAK, gain: 1.2, lift: -0.12, steps: [0, 1, 1, 2, 3, 3, 4], whole: 5, takes: 0.4 }),
    fire: b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.7, paint: (_u, _v, t) => 4 - t }),
  };
  const teeth = b.stuff({ ramp: OLD, takes: 0, paint: (_u, _v, t) => 5 - t });
  const inner = b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.25, paint: (u, v) => { const a = v * 360, front = Math.min(a, 360 - a); return [st.fire, u < 0.1 || u > 0.94 ? 1 : front < 66 ? 4 : front < 104 ? 3 : 2]; } });

  /** A long bone: a knob at each end, thin between. */
  const long = (name: string, m: number, a: V3, c: V3, r0: number, r1: number, shaft: number, ref: V3, dk = 0): void => {
    const d = norm(sub(c, a)), K = [0, 0.07, 0.17, 0.34, 0.66, 0.83, 0.93, 1], R = [0.6 * r0, r0, 0.8 * r0, shaft, shaft, 0.8 * r1, r1, 0.6 * r1];
    b.loft(name, m, along(K.map((k, i) => ({ p: lerp3(a, c, k), x: R[i], y: R[i] })), sq(ref, d), 6, 30), { cap: [true, true], dk: () => dk });
  };
  /** A fist closed round a shaft at `h0` that runs along `up`, come from `from`. */
  const fist = (name: string, h0: V3, up0: V3, from: V3, r: number, S: number, g = 1): void => {
    const up = norm(up0), to = sq(sub(h0, from), up), side = mul(cross(up, to), S), Q = (deg: number, q: number, h: number): V3 => at3(h0, to, -Math.cos(deg * D) * q, side, Math.sin(deg * D) * q, up, h * g);
    b.loft(`${name}back`, st.old, along([{ p: Q(-24, r + 2.6 * g, 0), x: 1.7 * g, y: 1.4 * g }, { p: Q(16, r + 1.5 * g, 0), x: 2.8 * g, y: 1.3 * g }, { p: Q(70, r + 1.4 * g, 0), x: 3.1 * g, y: 1.1 * g }], up, 6), { cap: [true, true], dk: () => 0.04 });
    for (let i = 0; i < 3; i++) b.loft(`${name}finger${i}`, st.old, along([70, 122, 176, 226].map((d, k) => ({ p: Q(d, r + (1.2 - k * 0.1) * g, 2.2 - i * 2.2), x: (1.15 - k * 0.05) * g, y: 1.1 * g })), up, 4, 45), { cap: [true, true], dk: () => [0.1, g > 1.4 ? -0.18 : -0.06, 0.06][i] });
    b.loft(`${name}thumb`, st.old, along([-10, -58, -100].map((d, k) => ({ p: Q(d, r + 1.2 * g, 2.4 + k * 0.5), x: (1.1 - k * 0.1) * g, y: 1.1 * g })), up, 4, 45), { cap: [true, true], dk: () => 0.06 });
  };
  /** A man's skull round `hc`: the brow over two deep sockets, the hole of the nose, the cheekbones, a narrow jaw; the teeth one pale row. */
  const skull = (n: string, hc: V3, f: V3, l: V3, u: V3, K: number): void => {
    const H = (x: number, y: number, z: number): V3 => at3(hc, f, x * K, l, y * K, u, z * K);
    const Z = [[-2.6, 0.6, -3.2, 2.7], [-1.0, 2.6, -4.6, 3.9], [1.0, 3.6, -5.0, 4.4], [2.8, 4.4, -4.7, 4.3], [4.1, 3.4, -3.6, 3.4], [5.0, 1.2, -1.8, 1.9]];
    b.loft(`skull${n}`, st.skull, Z.map(([z, xf, xb, w]) => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), cx = (xf + xb) / 2, rx = (xf - xb) / 2; return H(cx + Math.sign(c) * Math.abs(c) ** 0.8 * rx, Math.sign(sn) * Math.abs(sn) ** 0.8 * w, z); })), { cap: [true, true] });
    b.loft(`mask${n}`, st.mask, [
      [H(2.6, 4.5, 3.0), H(4.4, 2.6, 3.2), H(4.9, 0, 3.1), H(4.4, -2.6, 3.2), H(2.6, -4.5, 3.0)], [H(2.4, 4.5, 1.7), H(4.6, 2.6, 1.9), H(5.0, 0, 1.7), H(4.6, -2.6, 1.9), H(2.4, -4.5, 1.7)],
      [H(1.2, 4.7, -1.6), H(4.6, 2.9, -1.9), H(5.4, 0, -1.4), H(4.6, -2.9, -1.9), H(1.2, -4.7, -1.6)], [H(0.8, 4.0, -2.9), H(4.2, 2.8, -3.2), H(5.4, 0, -3.0), H(4.2, -2.8, -3.2), H(0.8, -4.0, -2.9)], [H(1.6, 2.2, -4.6), H(4.2, 1.7, -4.8), H(5.0, 0, -4.8), H(4.2, -1.7, -4.8), H(1.6, -2.2, -4.6)],
    ], { open: true, dk: (i) => [0.08, 0, 0, -0.06][i] });
    b.loft(`teeth${n}`, teeth, [[H(2.6, 2.3, -4.7), H(4.5, 1.8, -4.8), H(5.1, 0, -4.8), H(4.5, -1.8, -4.8), H(2.6, -2.3, -4.7)], [H(2.4, 2.2, -6.2), H(4.2, 1.7, -6.3), H(4.8, 0, -6.3), H(4.2, -1.7, -6.3), H(2.4, -2.2, -6.2)]], { open: true });
    b.loft(`jaw${n}`, st.mask, [[H(-0.8, 4.3, -2.2), H(1.0, 3.4, -6.6), H(3.5, 2.0, -7.2), H(4.6, 0, -7.3), H(3.5, -2.0, -7.2), H(1.0, -3.4, -6.6), H(-0.8, -4.3, -2.2)], [H(-1.6, 3.8, -3.8), H(0.0, 3.1, -8.6), H(2.9, 1.8, -9.5), H(4.1, 0, -9.7), H(2.9, -1.8, -9.5), H(0.0, -3.1, -8.6), H(-1.6, -3.8, -3.8)]], { open: true, dk: () => -0.1 });
    b.loft(`nose${n}`, st.hollow, [[H(5.4, 0.4, -0.5), H(5.4, -0.4, -0.5)], [H(5.75, 1.2, -2.8), H(5.75, -1.2, -2.8)]], { open: true });
    for (const S of [1, -1]) {
      const q = (y: number, z: number, o = 0.5): V3 => H((y < 2.6 ? 5.0 - y * 0.14 : 4.64 - (y - 2.6) * 1.2) + o, S * y, z);
      b.loft(`socket${n}`, st.hollow, [[q(0.75, -0.7), q(0.75, 1.1)], [q(1.5, -1.6), q(1.5, 2.1)], [q(3.0, -1.7), q(3.0, 2.2)], [q(4.2, -0.7), q(4.3, 1.5)]], { open: true });
      b.quad(`spark${n}`, st.fire, q(1.4, -0.8, 0.9), q(3.2, -0.8, 0.9), q(3.2, 1.0, 0.9), q(1.4, 1.0, 0.9));
    }
    b.glows.push({ a: H(6, 2, 0), b: H(6, -2, 0), r: 2.0 * K, k: 0.25 });
  };
  /** THE BASKET OF HIS RIBS from `lo` up to `hi`: one closed form: broad bands that fall toward the front, a breastbone they meet in, and behind them the cold light. */
  const basket = (lo: V3, hi: V3, cf: V3, cl: V3, W: number, Dp: number, bands: readonly number[], high: number): void => {
    const up = sub(hi, lo), n = 16;
    const prof = (k: number): [number, number] => [by(k, [[-0.1, 0.62], [0.12, 0.84], [0.42, 1], [0.68, 0.98], [0.86, 0.8], [1, 0.5]]), by(k, [[-0.1, 0.6], [0.12, 0.82], [0.42, 1], [0.68, 0.95], [0.86, 0.74], [1, 0.45]])];
    const at = (k: number, a: number, f: number): V3 => { const [w, d] = prof(k); return at3(add(lo, mul(up, k)), cf, (Math.cos(a) * Dp * d - (k > 0.5 ? (k - 0.5) * 0.24 * Dp : 0)) * f, cl, Math.sin(a) * W * w * f); };
    b.loft('light', inner, [0, 0.2, 0.4, 0.6, 0.8, 0.96].map((k) => Array.from({ length: n }, (_, j) => at(k, (j / n) * Math.PI * 2, 0.84))), { cap: [true, true] });
    bands.forEach((k0, i) => {
      const open = i === bands.length - 1, A = open ? Array.from({ length: 13 }, (_, j) => (46 + (j / 12) * 268) * D) : Array.from({ length: n }, (_, j) => (j / n) * Math.PI * 2);
      const row = (dk: number, f: number): V3[] => A.map((a) => at(clamp(k0 + 0.07 - 0.1 * Math.cos(a) + dk, -0.12, 1), a, f));
      b.loft(`band${i}`, st.old, [row(-high / 2, 0.94), row(-high / 4, 1.03), row(high / 4, 1.01), row(high / 2, 0.92)], { open, dk: (r) => (r === 0 ? -0.08 : r === 2 ? 0.06 : 0.02) });
    });
    const g = W / 8;
    b.loft('breast', st.old, [[0.92, 2.2], [0.7, 1.7], [0.44, 1.4], [0.26, 0.5]].map(([k, w]) => [at3(at(k, 0, 1.04), cl, w * g), at3(at(k, 0, 1.08), cf, 0.5), at3(at(k, 0, 1.04), cl, -w * g)]), { open: true, dk: () => 0.06 });
    b.loft('back', st.old, [[0.98, 2.0], [0.6, 2.0], [0.3, 2.0], [0, 1.6]].map(([k, w]) => [at3(at(k, Math.PI, 1.02), cl, -w * g), at3(at(k, Math.PI, 1.08), cf, -1.1), at3(at(k, Math.PI, 1.02), cl, w * g)]), { open: true, dk: () => 0.02 });
    const mid = add(lo, mul(up, 0.45));
    b.glows.push({ a: mid, b: at3(mid, cf, Dp), r: W * 0.85, k: 0.6 });
  };
  /** A foot of flat bones. */
  const foot = (name: string, he: V3, to: V3, g = 1): void => {
    const fw = norm(sub(to, he)), up: V3 = [0, 0, 1], sd = norm(cross(up, fw)), R: readonly (readonly [V3, number, number])[] = [[he, 1.2, 2.2], [lerp3(he, to, 0.3), 1.5, 2.6], [lerp3(he, to, 0.7), 2.1, 1.4], [at3(to, fw, 2.2 * g), 2.0, 0.5]];
    b.loft(name, st.old, R.map(([c, w, t]) => { const q: V3 = [c[0], c[1], c[2] - Math.min(he[2], to[2]) + 0.1 + Math.max(0, Math.min(he[2], to[2]) - 1)]; return [at3(q, sd, w * g), at3(q, sd, w * 0.6 * g, up, t * g), at3(q, sd, -w * 0.6 * g, up, t * g), at3(q, sd, -w * g)]; }), { cap: [true, true] });
  };
  /** A sheet of her cloak: rows from its upper edge to its torn hem; `flip`: which way its black side looks. */
  const cloth = (name: string, rows: V3[][], fold: readonly number[], flip = false): void => b.loft(name, st.cloak, rows.map((r) => (flip ? [...r].reverse() : r)), { open: true, back: st.lining, dk: (_i, j) => fold[flip ? rows[0].length - 2 - j : j] });
  return { ...st, long, fist, skullAt: skull, basket, foot, cloth };
}
/** Cloth lies over what is under it: a point nearer than `r` to a bone (`a` to `c`) goes out from the body's own middle line till it is clear of it. */
function over(q: V3, mid: V3, bones: readonly (readonly [V3, V3, number])[]): V3 {
  let p = q;
  for (const [a, c, r] of bones) {
    const ac = sub(c, a), k = clamp(dot(sub(p, a), ac) / (dot(ac, ac) || 1)), n = lerp3(a, c, k), out = norm([n[0] - mid[0], n[1] - mid[1], 0], [-1, 0, 0]), d = dot(sub(p, n), out);
    if (Math.hypot(...sub(p, n)) < r + 3 && d < r) p = at3(p, out, r - d);
  }
  return p;
}

/** ONE OF THEM, as a solid. */
export function deadSolid(kind: DeadKind, p: DeadPose, eye: V3): { b: Solid7; s: Skeleton } {
  if (kind === 'giant') return giantSolid(p, eye);
  const b = new Solid7(), B = BODY[kind], s = solve(B, p.q), h = hands(b);
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, toward = (a: V3, c: V3, d: number): V3 => at3(a, norm(sub(c, a)), d);

  // --- LEGS, HIPS, THE TWO STOUT BONES OF THE LOIN ---
  for (const [S, hp, k, a, he, to] of [['L', s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL], ['R', s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR]] as const) {
    h.long(`thigh${S}`, h.old, hp, toward(k, hp, 1.2), 2.4, 2.8, 1.35, hf);
    b.ball(`knee${S}`, h.joint, k, mul(hf, 1.7), mul(hl, 1.7), [0, 0, 1.7], 3, 6);
    h.long(`shin${S}`, h.old, toward(k, a, 1.4), at3(a, [0, 0, 1], 0.6), 2.6, 2.0, 1.3, hf);
    h.foot(`foot${S}`, he, to);
  }
  for (const S of [1, -1]) {
    const c = at3(s.pelvis, hu, 0.6), w = B.pelvisHalf + 1.4;
    b.loft(`hip${S}`, h.old, [[at3(c, hf, 2.2, hl, S * 0.6, hu, -1.8), at3(c, hf, -2.6, hl, S * 0.6, hu, -1.2)], [at3(c, hf, 3.0, hl, S * w * 0.55, hu, -0.6), at3(c, hf, -3.0, hl, S * w * 0.55, hu, 1.2)], [at3(c, hf, 2.6, hl, S * w, hu, 3.0), at3(c, hf, -3.0, hl, S * w * 0.92, hu, 4.2)]], { open: true, back: h.joint });
  }
  for (let i = 0; i < 2; i++) { const a = lerp3(s.pelvis, s.ribs, 0.24 + i * 0.32), c = lerp3(s.pelvis, s.ribs, 0.5 + i * 0.32); b.loft(`loin${i}`, h.old, along([{ p: a, x: 1.5, y: 1.9 }, { p: lerp3(a, c, 0.3), x: 2.3, y: 2.9 }, { p: lerp3(a, c, 0.7), x: 2.3, y: 2.9 }, { p: c, x: 1.5, y: 1.9 }], hf, 6, 30), { cap: [true, true], dk: () => -0.05 }); }
  h.basket(at3(s.ribs, cu, -4.8, cf, 0.6), at3(s.neck, cu, 0.2), cf, cl, B.ribHalf + 2.6, B.ribDeep + 2.4, [0.76, 0.42, 0.08], 0.17);
  for (const [S, sh] of [[1, s.shoulderL], [-1, s.shoulderR]] as const) b.loft(`collar${S}`, h.old, along([{ p: at3(s.neck, cf, 3.0, cu, -1.2, cl, S * 0.8), x: 1.3, y: 1.1 }, { p: at3(lerp3(s.neck, sh, 0.5), cf, 2.6, cu, 0.2), x: 1.4, y: 1.2 }, { p: at3(sh, cu, 0.9), x: 2.2, y: 2.4 }, { p: at3(sh, cl, S * 1.6, cu, 0.2), x: 1.5, y: 1.7 }], cu, 6), { cap: [true, true], dk: () => 0.04 });
  b.loft('neck', h.joint, along([{ p: at3(s.neck, cu, -1), x: 1.6, y: 1.6 }, { p: lerp3(s.neck, s.skull, 0.55), x: 1.8, y: 1.8 }, { p: at3(s.skull, s.face[2], 2), x: 1.6, y: 1.6 }], cf, 6), {});
  h.skullAt('', s.head, s.face[0], s.face[1], s.face[2], B.headR[2] / 4.6);
  for (const [S, sh, el, hd] of [['L', s.shoulderL, s.elbowL, s.handL], ['R', s.shoulderR, s.elbowR, s.handR]] as const) {
    h.long(`arm${S}`, h.old, sh, toward(el, sh, 1.2), 2.4, 2.5, 1.3, cf);
    b.ball(`elbow${S}`, h.joint, el, mul(cf, 1.6), mul(cl, 1.6), [0, 0, 1.6], 3, 6);
    h.long(`fore${S}`, h.old, toward(el, hd, 1.2), toward(hd, el, 3.2), 2.3, 2.2, 1.4, cf, 0.02);
  }

  if (kind === 'rib') {
    // THE RIB: a crescent, its bulge at the enemy, its point up; a double knob at its root, its grip wound with a strip of her cloth
    const P = ribAt(p.w), [, , S0] = frameOf(p.w), wide = (k: number): number => by(k, [[0, 2.2], [0.1, 1.9], [0.24, 2.7], [0.5, 4.1], [0.78, 3.5], [0.94, 1.7], [1, 0.2]]), ks = Array.from({ length: 13 }, (_, i) => i / 12);
    const row = (k: number, g = 0): V3[] => { const w = wide(k) + g, t = mixn(1.7, 0.8, k) + g; return [P(k, w, 0), P(k, w * 0.35, t), P(k, -w * 0.7, t), P(k, -w, 0), P(k, -w * 0.7, -t), P(k, w * 0.35, -t)]; };
    b.loft('rib', h.great, ks.map((k) => row(k)), { cap: [true, true], dk: (_i, j) => (j === 0 || j === 5 ? 0.12 : -0.03) });
    b.loft('grip', h.wrap, [-0.01, 0.06, 0.13, 0.2, 0.25].map((k) => row(k, 0.35)), { cap: [true, true] });
    b.ball('knob', h.great, P(-0.03, 0.3, 0), [3.3, 0, 0], [0, 2.9, 0], [0, 0, 3.3], 4, 6);
    const dir = (k: number): V3 => norm(sub(P(k + 0.03), P(k - 0.03)));
    void S0;
    h.fist('handL', s.handL, dir(0.03), s.elbowL, 2.1, 1);
    h.fist('handR', s.handR, dir(0.15), s.elbowR, 2.1, -1);
    // (her cloth round his hips: before him to the knee, behind him longer; torn)
    const T = [0, 0.25, 0.6, 1], A0 = [-150, -118, -100, -78, -44, -20, -2, 30, 52, 84, 112, 128, 160, 184, 206], L = [15, 21, 14, 19, 23, 17, 22, 16, 21, 18, 24, 19, 27, 21, 26];
    h.cloth('skirt', T.map((t) => A0.map((a, j) => { const e = a * D, r = mixn(1, 1.55 + (j % 2) * 0.22, t); return at3(at3(s.pelvis, hu, 3.6), hf, Math.cos(e) * (B.pelvisDeep + 1.8) * r + (Math.cos(e) < 0 ? -3.5 * t : 0), hl, Math.sin(e) * (B.pelvisHalf + 1.9) * r, [0, 0, 1], -L[j] * t); })), [0.1, -0.2, 0.12, -0.1, 0.16, -0.24, 0.1, -0.12, 0.14, -0.2, 0.1, -0.16, 0.14, -0.2]);
  }
  if (kind === 'wall') {
    // THE SHOULDER BLADE: a fan of bone standing on its knuckle; a high ridge runs up it aslant and parts it in two hollow fields
    const [U, , Sd] = frameOf(p.w), F = norm(cross(mul(Sd, 1), U)), o = p.w.at, face = dot(F, heading(p.w.az, 0)) < 0 ? mul(F, -1) : F, left = norm(cross(U, face)), G = (y: number, z: number, x: number): V3 => at3(o, U, z - 30, left, y - 1.5, face, x + 4.4);
    const Zs = [2, 9, 16, 25, 33, 39, 44], wl = [2.6, 4.2, 7, 11, 14.2, 15, 12.6], wr = [2.6, 3.8, 6, 9.6, 12.4, 13.4, 8.4], top = [0, 0, 0, 0, 0, 0.6, 3.2], rg = [0, 0.4, 1.2, 2.6, 4.2, 5.8, 7.2];
    b.loft('blade', h.plate, Zs.map((z, i) => [G(wl[i], z - top[i], -3.4), G(mixn(rg[i], wl[i], 0.5), z, -2.2), G(rg[i], z + top[i] * 0.4, 0), G(mixn(rg[i], -wr[i], 0.5), z, -1.2), G(-wr[i], z - top[i] * 1.6, -3.0)]), { open: true, back: h.joint, dk: (i, j) => [-0.02, -0.12, -0.1, 0.03][j] - (i === 0 ? 0.06 : 0) });
    b.loft('bladeBack', h.great, Zs.map((z, i) => [G(wl[i], z - top[i], -3.6), G(wl[i] * 0.5, z, -4.2), G(rg[i], z + top[i] * 0.6, -3.4), G(-wr[i] * 0.5, z, -4.2), G(-wr[i], z - top[i] * 1.6, -3.4)]), { open: true, dk: () => -0.16 });
    b.loft('ridge', h.plate, Zs.map((z, i) => { const q = [1.4, 2.4, 3.0, 3.4, 3.2, 2.4, 0.4][i], w = [2.0, 2.0, 2.0, 2.0, 1.9, 1.6, 0.6][i]; return [G(rg[i] + w, z + top[i] * 0.4, -0.6), G(rg[i] + w * 0.4, z, q), G(rg[i] - w * 0.6, z, q), G(rg[i] - w, z + top[i] * 0.4, -0.6)]; }), { open: true, dk: (_i, j) => (j === 0 ? -0.16 : j === 1 ? 0.04 : 0) });
    b.ball('knuckle', h.great, G(0, 2.6, -1), [3.4, 0, 0], [0, 4.4, 0], [0, 0, 3.0], 4, 8);
    h.fist('handL', s.handL, U, s.elbowL, 1.4, 1);
    // THE CLAW, tied to his other fist with a strip of her cloth
    // (held upright like a short blade, its hook forward: beside a black hood a claw that points ahead is a crow's beak)
    const hd = s.handR, C = (x: number, z: number): V3 => at3(hd, [1, 0, 0], x + 0.6, [0, 0, 1], z);
    b.loft('claw', h.horn, along([{ p: C(-0.4, -3), x: 2.0, y: 1.8 }, { p: C(0, 2.4), x: 3.2, y: 2.5 }, { p: C(0.8, 8), x: 3.0, y: 2.3 }, { p: C(2.4, 13.4), x: 2.3, y: 1.8 }, { p: C(5.4, 17.6), x: 1.3, y: 1.1 }, { p: C(8.8, 19.8), x: 0.2, y: 0.2 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    h.fist('handR', hd, [0.1, 0, 1], s.elbowR, 1.6, -1);
    b.loft('strip', h.wrap, along([{ p: C(0, 2.6), x: 3.9, y: 3.4 }, { p: C(0.4, 5.2), x: 3.8, y: 3.3 }], [1, 0, 0], 8), {});
    // (her cloth over his head and shoulders: it stands off the skull and falls heavy on the shoulders; down his back it is torn in two, and there one sees the light of his ribs)
    const f0 = s.face[0], l0 = s.face[1], c0 = at3(s.head, f0, -1.6), c1 = lerp3(s.shoulderL, s.shoulderR, 0.5), A0 = [-62, -80, -100, -122, -144, -166, -194, -216, -238, -260, -280, -298];
    const R = [[0.8, 0.8, 8.2], [4.6, 4.6, 7.2], [6.8, 6.4, 3.8], [7.2, 6.8, -1.0], [7.6, 7.2, -6.4]] as const, arms = [[s.shoulderL, s.elbowL, 4], [s.shoulderR, s.elbowR, 4], [s.elbowL, lerp3(s.elbowL, s.handL, 0.4), 3.6], [s.elbowR, lerp3(s.elbowR, s.handR, 0.4), 3.6]] as const;
    const sd = (e: number, cw: number, cd: number, z: number): V3 => over(at3(c1, cf, Math.cos(e) * cd - 1.4, cl, Math.sin(e) * cw, [0, 0, 1], z), c1, arms), low = (a: number): number => -180 + (a + 180) * 0.86;
    h.cloth('cowl', Array.from({ length: 6 }, (_, i) => A0.map((a, j) => {
      const e = a * D, g = 1 + (j % 2 ? 0.07 : -0.07);
      return i < 5 ? at3(c0, f0, Math.cos(e) * R[i][1] * (i > 2 ? g : 1), l0, Math.sin(e) * R[i][0] * (i > 2 ? g : 1), [0, 0, 1], R[i][2]) : sd(low(a) * D, 12.8 * g, 9.4 * g, -1.2);
    })), [0.06, -0.14, 0.12, -0.18, 0.1, -0.06, -0.2, 0.12, -0.16, 0.12, 0.0], true);
    for (const [n, Q, L] of [['tailR', [-78, -96, -116, -138, -158, -168], [14, 21, 13, 20, 26, 9]], ['tailL', [-190, -204, -224, -244, -264, -282], [7, 22, 27, 17, 21, 14]]] as const) h.cloth(n, [0, 0.4, 1].map((t) => Q.map((a, j) => { const g = (1 + (j % 2 ? 0.08 : -0.08)) * mixn(1.0, 1.14, t), away = n === 'tailR' ? 1 : -1; return sd((low(a) + away * t * (j === 5 && n === 'tailR' ? 10 : j === 0 && n === 'tailL' ? 12 : 3)) * D, 13.0 * g, 9.7 * g, -0.6 - L[j] * t); })), [0.1, -0.16, 0.14, -0.14, 0.12], true);
  }
  if (kind === 'lance') {
    // THE LONG BONE OF THE WING: two lengths with a knuckle between, and at its end the claw the wing had there
    const [T0, N0] = frameOf(p.w), P = (z: number, x = 0): V3 => at3(p.w.at, T0, z - 40, N0, -(2.2 * Math.sin((z / 92) * Math.PI) - 2.1 + x));
    b.loft('shaft', h.great, along([[0, 1.2], [1.6, 2.4], [5, 2.0], [16, 1.6], [38, 1.55], [50, 1.7], [54, 2.6], [57, 3.0], [60, 2.5], [64, 1.6], [74, 1.45], [80, 1.9], [83, 2.8], [86, 2.2]].map(([z, r]) => ({ p: P(z), x: r, y: r })), mul(N0, -1), 6, 30), { cap: [true, true] });
    b.loft('claw', h.horn, along([{ p: P(83), x: 2.2, y: 1.8 }, { p: P(88, 0.6), x: 3.0, y: 2.0 }, { p: P(94, 2.2), x: 2.4, y: 1.5 }, { p: P(100, 5.2), x: 1.3, y: 0.9 }, { p: P(104, 8.6), x: 0.2, y: 0.2 }], mul(N0, -1), 6, 30), { cap: [true, true] });
    h.fist('handR', s.handR, T0, s.elbowR, 1.6, -1);
    { const q = s.handL, d = norm(sub(q, s.elbowL)); b.loft('palm', h.old, along([{ p: at3(q, d, -3.4), x: 1.6, y: 1.2 }, { p: q, x: 2.4, y: 1.3 }, { p: at3(q, d, 3.2), x: 2.2, y: 1.1 }, { p: at3(q, d, 6), x: 1.2, y: 0.9 }], cf, 6), { cap: [true, true] }); }
    // (her cloth from his shoulders down his back)
    const T = [0, 0.14, 0.4, 0.7, 1], A0 = [-84, -100, -114, -132, -150, -170, -190, -210, -228, -246, -260, -276], L = [37, 44, 35, 45, 48, 40, 49, 43, 47, 36, 44, 38], c0 = lerp3(s.shoulderL, s.shoulderR, 0.5);
    h.cloth('cape', T.map((t, i) => A0.map((a, j) => { const e = a * D, f = 1 + (j % 2 ? 0.16 : -0.1) * clamp(t * 1.6), X = [4.6, 6.8, 8.6, 9.6, 11.5][i], Y = [6.6, 9.8, 9.8, 10.2, 11.8][i]; return at3(c0, cf, Math.cos(e) * X * f - 0.6, cl, Math.sin(e) * Y * f, [0, 0, 1], i === 0 ? 3.6 : i === 1 ? 0.8 : -L[j] * t); })), [0.08, -0.14, 0.16, -0.2, 0.1, -0.22, 0.14, -0.16, 0.14, -0.2, 0.08], true);
  }
  return { b, s };
}

/** THE GIANT. */
function giantSolid(p: DeadPose, eye: V3): { b: Solid7; s: Skeleton } {
  const b = new Solid7(), B = BODY.giant, s = solve(B, p.q), h = hands(b);
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, toward = (a: V3, c: V3, d: number): V3 => at3(a, norm(sub(c, a)), d);
  // --- LEGS: each of two men's bones, side by side ---
  for (const [S, sg, hp, k, a, he, to] of [['L', 1, s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL], ['R', -1, s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR]] as const) {
    for (const q of [1, -1]) {
      const o = mul(hl, q * 1.9);
      h.long(`thigh${S}${q}`, h.old, add(hp, o), add(toward(k, hp, 1.8), o), 3.0, 3.4, 1.7, hf, q === sg ? 0 : -0.05);
      h.long(`shin${S}${q}`, h.old, add(toward(k, a, 2.0), o), add(at3(a, [0, 0, 1], 0.6), mul(o, 0.8)), 3.2, 2.6, 1.7, hf, q === sg ? 0 : -0.05);
    }
    b.ball(`knee${S}`, h.joint, k, mul(hf, 2.6), mul(hl, 3.8), [0, 0, 2.2], 3, 8);
    h.foot(`foot${S}`, he, to, 1.7);
  }
  // --- HIPS AND LOIN ---
  for (const S of [1, -1]) {
    const c = at3(s.pelvis, hu, 1), w = B.pelvisHalf + 2;
    b.loft(`hip${S}`, h.great, [[at3(c, hf, 4, hl, S * 0.6, hu, -3), at3(c, hf, -4, hl, S * 0.6, hu, -2)], [at3(c, hf, 5.4, hl, S * w * 0.55, hu, -1), at3(c, hf, -5.4, hl, S * w * 0.55, hu, 2)], [at3(c, hf, 4.6, hl, S * w, hu, 4.6), at3(c, hf, -5.4, hl, S * w * 0.92, hu, 6.4)]], { open: true, back: h.joint });
  }
  for (let i = 0; i < 2; i++) { const a = lerp3(s.pelvis, s.ribs, 0.2 + i * 0.32), c = lerp3(s.pelvis, s.ribs, 0.48 + i * 0.32); b.loft(`loin${i}`, h.old, along([{ p: a, x: 2.6, y: 3.2 }, { p: lerp3(a, c, 0.3), x: 3.8, y: 5 }, { p: lerp3(a, c, 0.7), x: 3.8, y: 5 }, { p: c, x: 2.6, y: 3.2 }], hf, 6, 30), { cap: [true, true], dk: () => -0.05 }); }
  h.basket(at3(s.ribs, cu, -7.5, cf, 1), at3(s.neck, cu, 1), cf, cl, B.ribHalf + 4.6, B.ribDeep + 4.6, [0.8, 0.52, 0.24, -0.02], 0.15);
  // --- THREE SKULLS ON ONE NECK: one looks ahead, one to either side ---
  b.loft('neck', h.joint, along([{ p: at3(s.neck, cu, -2), x: 4, y: 6 }, { p: at3(s.neck, cu, 3, cf, 1), x: 3.4, y: 5.4 }, { p: at3(s.neck, cu, 7, cf, 1.4), x: 3, y: 4.6 }], cf, 8), {});
  {
    const [f, l, u] = s.face, c = at3(s.neck, cu, 9.5, cf, 3.4), T = (deg: number): [V3, V3] => [add(mul(f, Math.cos(deg * D)), mul(l, Math.sin(deg * D))), add(mul(l, Math.cos(deg * D)), mul(f, -Math.sin(deg * D)))];
    for (const [n, deg, x, y, z, K] of [['A', 62, -2.6, 6.8, -2.6, 0.98], ['B', -62, -2.6, -6.8, -2.6, 0.98], ['', 0, 1.6, 0, 1.6, 1.08]] as const) { const [f2, l2] = T(deg); h.skullAt(n, at3(c, f, x, l, y, u, z), f2, l2, u, K); }
  }
  // --- SHOULDERS: the knobs of the dragon's own ---
  for (const [S, sh] of [[1, s.shoulderL], [-1, s.shoulderR]] as const) b.loft(`collar${S}`, S < 0 ? h.great : h.old, along([{ p: at3(s.neck, cf, 6.4, cu, -2.6, cl, S * 1.6), x: 2.0, y: 1.6 }, { p: at3(lerp3(s.neck, sh, 0.5), cf, 5.4, cu, 0), x: 2.4, y: 2.0 }, { p: at3(sh, cu, 1.2), x: S < 0 ? 5.2 : 3.8, y: S < 0 ? 5.6 : 4.2 }, { p: at3(sh, cl, S * 3.4, cu, 0), x: 2.6, y: 3 }], cu, 7), { cap: [true, true], dk: () => 0.04 });
  // --- HIS LEFT ARM: two bones side by side again, a great fist ---
  {
    const sh = s.shoulderL, el = s.elbowL, hd = s.handL, ax = sq(cl, norm(sub(el, sh)));
    for (const q of [1, -1]) { h.long(`armL${q}`, h.old, at3(sh, ax, q * 1.7), at3(toward(el, sh, 1.6), ax, q * 1.7), 3.0, 3.0, 1.6, cf, q > 0 ? 0 : -0.05); h.long(`foreL${q}`, h.old, at3(toward(el, hd, 1.6), ax, q * 1.7), at3(toward(hd, el, 5), ax, q * 1.5), 2.9, 2.6, 1.6, cf, q > 0 ? 0 : -0.05); }
    b.ball('elbowL', h.joint, el, mul(cf, 2.4), mul(cl, 3.4), [0, 0, 2.2], 3, 8);
    { const d = norm(sub(hd, el)), sd = sq(cf, d), pm = cross(d, sd);
      b.loft('palmL', h.old, along([{ p: at3(hd, d, -5), x: 2.4, y: 1.8 }, { p: at3(hd, d, -2), x: 4.2, y: 2.0 }, { p: at3(hd, d, 2.6), x: 4.6, y: 1.9 }], sd, 6), { cap: [true, true] });
      for (const i of [0, 1, 2]) { const c = at3(hd, d, 2.4, sd, 3 - i * 3); b.loft(`digit${i}`, h.old, along([{ p: c, x: 1.7, y: 1.6 }, { p: at3(c, d, 3.6), x: 1.35, y: 1.3 }, { p: at3(c, d, 5.4, pm, -0.4), x: 1.7, y: 1.6 }, { p: at3(c, d, 8.6, pm, -2.2), x: 1.1, y: 1.1 }], sd, 5), { cap: [true, true], dk: () => [0.06, -0.14, 0.02][i] }); }
      b.loft('digit3', h.old, along([{ p: at3(hd, d, -1, sd, 3.8), x: 1.7, y: 1.6 }, { p: at3(hd, d, 2, sd, 6), x: 1.4, y: 1.3 }, { p: at3(hd, d, 5, sd, 6.6, pm, -1), x: 1.1, y: 1.1 }], pm, 5), { cap: [true, true], dk: () => 0.06 }); }
  }
  // --- HIS RIGHT ARM: the dragon's foreleg, its great foot with three black claws and one behind ---
  {
    const sh = s.shoulderR, el = s.elbowR, hd = s.handR, d = norm(sub(hd, el));
    h.long('armR', h.great, sh, toward(el, sh, 1.4), 4.6, 5.0, 2.7, cf);
    b.ball('elbowR', h.joint, el, mul(cf, 3.4), mul(cl, 3.4), [0, 0, 3.4], 4, 8);
    h.long('foreR', h.great, toward(el, hd, 1.2), hd, 4.8, 4.4, 2.8, cf);
    b.loft('spurR', h.great, along([{ p: at3(el, d, -1), x: 2.8, y: 2 }, { p: at3(el, d, -6, [0, 0, 1], 1.5), x: 1.6, y: 1.2 }, { p: at3(el, d, -10, [0, 0, 1], 4), x: 0.3, y: 0.3 }], [0, 0, 1], 5), { cap: [true, true] });
    // (the foot: the way it points is the pose's (`w`); its claws curl toward its palm)
    const A = heading(p.w.az, p.w.el), pm = heading(p.w.az, p.w.el - 90), sd = norm(cross(pm, A));
    b.loft('paw', h.plate, along([{ p: hd, x: 3.8, y: 4.4 }, { p: at3(hd, A, 4, pm, -0.8), x: 3.8, y: 6.2 }, { p: at3(hd, A, 8.4, pm, -0.4), x: 3.0, y: 6.6 }], pm, 8), { cap: [true, true], dk: () => 0.02 });
    for (const [i, y] of [[0, 6.0], [1, 0], [2, -6.0]] as const) {
      const w = norm(add(A, mul(sd, y * 0.05))), c = at3(hd, A, 7.8, pm, -0.6, sd, y * 0.84), Q = (x: number, z: number): V3 => at3(c, w, x, pm, z);
      b.loft(`toe${i}`, h.great, along([{ p: c, x: 2.8, y: 2.4 }, { p: Q(4, -0.8), x: 2.4, y: 2.1 }, { p: Q(7.4, 0), x: 3.0, y: 2.6 }, { p: Q(9.6, 1.6), x: 2.0, y: 1.9 }], pm, 6, 30), { cap: [true, true], dk: () => (i === 1 ? 0.08 : -0.04) });
      b.loft(`nail${i}`, h.horn, along([{ p: Q(8.6, 0.6), x: 2.6, y: 2.2 }, { p: Q(12.4, 1.4), x: 2.3, y: 1.9 }, { p: Q(16.6, 4.0), x: 1.5, y: 1.3 }, { p: Q(19.6, 8.0), x: 0.25, y: 0.25 }], pm, 6, 30), { cap: [true, true] });
    }
    b.loft('nail3', h.horn, along([{ p: at3(hd, pm, 2.6, A, 1), x: 2.2, y: 1.8 }, { p: at3(hd, pm, 6.4, A, 3), x: 1.7, y: 1.4 }, { p: at3(hd, pm, 9.4, A, 7), x: 0.25, y: 0.25 }], A, 6, 30), { cap: [true, true] });
  }
  // --- HER CLOTH: a great torn piece round his hips, and one that falls from his left shoulder ---
  {
    const T = [0, 0.25, 0.6, 1], A0 = [-168, -134, -112, -84, -52, -26, -4, 24, 50, 82, 110, 132, 160, 186, 200], L = [22, 30, 19, 27, 32, 22, 31, 23, 29, 25, 33, 25, 34, 27, 24];
    h.cloth('skirt', T.map((t) => A0.map((a, j) => { const e = a * D, r = mixn(1, 1.34 + (j % 2) * 0.2, t); return at3(at3(s.pelvis, hu, 6), hf, Math.cos(e) * (B.pelvisDeep + 3.4) * r, hl, Math.sin(e) * (B.pelvisHalf + 3) * r, [0, 0, 1], -L[j] * t); })), [0.1, -0.2, 0.12, -0.1, 0.16, -0.24, 0.1, -0.12, 0.14, -0.2, 0.1, -0.16, 0.14, -0.2]);
  }
  void eye;
  return { b, s };
}

/** One of them, seen from a side; `look`: his head turned to his left (degrees). */
export function paintDead(kind: DeadKind, side: WuSide, o: { pose?: DeadPose; look?: number; rim?: string | null; canvas?: typeof DEAD_CANVAS } = {}): Drawn7 {
  const C = o.canvas ?? DEAD_CANVAS, { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, C.ax, C.ay, C), spin);
  return calm(paint7(deadSolid(kind, o.pose ?? deadRest(kind, o.look ?? 0), st.eye).b, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim), /^(spark|socket|nose|teeth)/);
}
