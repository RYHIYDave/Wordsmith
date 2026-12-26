// HER DEAD (the necromancer designed new: art/necro_new_b.ts). WHO THEY ARE: she wears the skull and the backbone of a young dragon; THEY FIGHT WITH THE REST OF IT.
//   rib     one of its ribs, as long as he is, swung back over his shoulder like a curved sword, the other hand already reaching for whoever comes: the eager one, low in the knees.
//   wall    one of its shoulder blades before him as a shield, a claw of it tied upright to his fist, drawn back at his side: the stubborn one, crouched behind his bone.
//   lance   a long bone of its wing as a spear: the proud one, straight as a guard at a door, one arm behind his back.
//   giant   men built into one: two cages of ribs one on the other, a dragon's backbone behind them, three skulls at three heights, legs of thigh bones bound together, and for a right arm the
//           dragon's whole foreleg, its claws spread: twice as broad, slow.
// WHAT MAKES A SKELETON IS WHAT IS NOT THERE: the ribs are bars with the night between them, and through them one sees the backbone; the waist is a few vertebrae and air; there is air between the
// two bones of a forearm and of a shin; the hips are a bone with holes in it; the skull is two great black holes, a third one, and one row of teeth over a dark one. The joints are thick, the
// shafts between them thin. Every gap is two dots wide or more: at the size of the phone it must say "skeleton" before anything else.
// Her cold fire is small: a point in each socket, and one glow INSIDE the cage behind the breastbone, seen only between the bars. Each has one torn rag of her cloak, black without and wine within.
// The dragon's bones are painted as hers are (BONE); their own are older and colder (OLD), so that the great bone in their hands is another's.
// WHAT THEY MUST NOT BECOME, each seen once on the way: a closed basket of ribs with light in its bands is a striped shirt; a skirt and smooth limbs are a bald man's; a smooth head with a mask is
// an egg; a fat bright crescent is a banana; three equal heads in a row are eggs again; a claw that points ahead beside a black hood is a crow's beak.
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { BONE, CLOAK, CYAN, D, WINE, at3, by, calm, clamp, mixn, sq } from './necro_new_kit';
import { add, buildOf, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { stage } from './skin';
import type { Stage } from './skin';

import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';

export type DeadKind = 'rib' | 'wall' | 'lance' | 'giant';
export const DEAD_CANVAS = { w: 240, h: 200, ax: 120, ay: 156 };
/** Room for what flies off them. */
export const DEAD_ROOM = { w: 340, h: 280, ax: 170, ay: 200 };

/** Their own bones: ivory that has lain in the ground. */
const OLD = ramp7('#15122a', '#332f4a', '#625c6c', '#968e84', '#cbc4ae', '#ece7d2', '#fdfbf0');
/** The dragon's: as hers, greyer where they have lain longer. */
const GREAT = ramp7('#1b1838', '#403850', '#74686e', '#a49a90', '#cec4aa', '#ece4ca', '#fdfaee');
/** The dragon's claws: black horn. */
const HORN = ramp7('#0a0a20', '#141430', '#24243e', '#403c58', '#6e667a', '#aca2a6', '#f0e8dc');
/** Broken floor: violet brown, as the shade between any stones. */
const STONE = ramp7('#120e22', '#241d36', '#3b3350', '#584e66', '#7c7080', '#a89a9c', '#d8ccc0');
const NIGHT = ramp7(...Array.from({ length: 7 }, () => '#0b0720'));

export const BODY: Readonly<Record<DeadKind, Build>> = {
  rib: long_(buildOf(60, 1.2, { shoulders: 1.16, trunk: 1.5, waist: 0.5, hips: 1, arms: 1.16, legs: 1.02 })),
  wall: long_(buildOf(59, 1.2, { shoulders: 1.2, trunk: 1.42, waist: 0.5, hips: 1.05, arms: 1.16, legs: 1.02 })),
  lance: long_(buildOf(64, 1.12, { shoulders: 1.12, trunk: 1.46, waist: 0.5, hips: 0.95, legs: 1.06, arms: 1.14 })),
  giant: long_(buildOf(78, 1.0, { shoulders: 1.78, trunk: 1.92, waist: 0.9, hips: 1.8, legs: 0.8, arms: 1.24 })),
};
/** (his arms longer, for what goes on under the ground) */
function longer(b: Build, k?: number): Build { return k && k !== 1 ? { ...b, upperArm: b.upperArm * k, foreArm: b.foreArm * k } : b; }
/** (a neck one sees) */
function long_(b: Build): Build { return { ...b, neck: b.neck * 1.5 }; }

/** The parts he comes apart into; `held`: what his right hand holds, `heldL`: the shoulder blade; of the giant `A` the skull on his shoulder, `B` the one in his belly, `low` the lower cage. */
export type Part = 'head' | 'cage' | 'hip' | 'thighL' | 'thighR' | 'shinL' | 'shinR' | 'armL' | 'armR' | 'foreL' | 'foreR' | 'held' | 'heldL' | 'low' | 'A' | 'B';
/** Where a part is once he is no longer one: its middle lies `d` from where it was, and it is turned `deg` degrees round `a`; `no`: it is not there any more. */
export interface Loose { d: V3; a: V3; deg: number; no?: boolean }
/** How he stands and where his weapon is: `at` where it is gripped, `az`, `el` the way it points from there, `roll` round that line. */
export interface DeadPose {
  q: Posed; w: { at: V3; az: number; el: number; roll: number; /** the spear: how far from its foot his right hand is (41) */ gz?: number };
  /** The shield bearer's claw: the way it points from his other fist (up, if not told); the giant's great hand: how far it is closed (0 to 1). */
  c?: { az: number; el: number }; grip?: number;
  /** The spear's claw: how far it is turned into the way he strikes (0: as one sees it best, 1: ahead of the shaft). */
  into?: number;
  /** The spear in both hands: how far along it from its foot the left one is. */
  both?: number;
  /** The way his free hand reaches (ahead, if not told). */
  reach?: V3;
  /** The cold fire in him (1 as he stands). His cloth: how far it trails behind him (0 it hangs, 1 it flies). */
  fire?: number; blow?: number;
  /** So deep he is in the ground; the ground broken open: how wide (0 to 1), how far its stones are lifted, and how far the clods have flown (0 to 1; none: no clods). */
  sink?: number; earth?: { open: number; lift: number; fly?: number };
  loose?: Partial<Record<Part, Loose>>;
  /** Cold fire that breaks out of his middle (0 to 1: how far; its tongues so long), at this height. */
  blast?: { k: number; long: number; z: number };
  /** Great bones of the dragon that fly out of him: the middle of each, the way it points, the way it bows, how long it is; a pointed rib or a long bone; the cold fire behind it, so long. */
  bones?: readonly { c: V3; u: V3; b: V3; long: number; rib: boolean; tail: number }[];
  /** His arms so much longer than they are (what nobody sees under the ground). */
  arms?: number;
}
export function deadRest(kind: DeadKind, look = 0): DeadPose {
  const b = BODY[kind], q = standing(b), hang = -(b.upperArm + b.foreArm);
  if (kind === 'rib') return { w: { at: [-4, -15.5, 52], az: 0, el: 74, roll: -48 }, q: { ...q, px: -1, pz: -5.5, pitch: 10, bend: 8, twist: -16, faceTurn: look, faceUp: 12, rhIn: 2, rhx: -4, rhy: -15.5, rhz: 52, re: 70, lhIn: 2, lhx: 17, lhy: 18, lhz: 37, le: 60, lfx: 10, lfy: 1.5, rfx: -9.5, rfy: -2, lft: 6, rft: -30 } as Posed };
  if (kind === 'lance') return { w: { at: [1.8, -18.4, 41], az: 0, el: 88, roll: 0 }, q: { ...q, pitch: -1, bend: -4, faceTurn: look, faceUp: 13, rhIn: 2, rhx: 2.6, rhy: -18.0, rhz: 41, re: 34, lhIn: 0, lhx: -6, lhy: -4.4, lhz: hang * 0.7, le: 34 } as Posed };
  if (kind === 'giant') return { w: { at: [0, 0, 0], az: -8, el: -56, roll: 0 }, q: { ...q, px: -1, pz: -3, pitch: 7, bend: 9, twist: 6, faceTurn: look, faceUp: 10, rhIn: 2, rhx: -1, rhy: -36, rhz: 39, re: 14, lhIn: 2, lhx: -7, lhy: 30, lhz: 41, le: 40, lfx: 5, lfy: 2, rfx: -4, rfy: -2, lft: 16, rft: -22 } as Posed };
  return { w: { at: [16, 16.5, 47.5], az: 2, el: 80, roll: 0 }, q: { ...q, px: -1, pz: -3.5, pitch: 5, bend: 5, twist: 10, faceTurn: look, faceUp: 13, lhIn: 2, lhx: 16, lhy: 16.5, lhz: 47.5, le: 0, rhIn: 2, rhx: -5, rhy: -20.5, rhz: 39, re: 24, lfx: 6, lfy: 4, rfx: -8, rfy: -4.5, lft: 16, rft: -30 } as Posed };
}

/** A weapon's own three ways: along it, the way it bows, and across. */
type Held = DeadPose['w'] & { spin?: (v: V3) => V3 };
function frameOf(w: Held): [V3, V3, V3] {
  const T = heading(w.az, w.el), n0 = heading(w.az, w.el + 90), s0 = cross(n0, T), c = Math.cos(w.roll * D), s = Math.sin(w.roll * D), R = w.spin ?? ((v: V3): V3 => v);
  return [R(T), R(add(mul(n0, c), mul(s0, s))), R(add(mul(s0, c), mul(n0, -s)))];
}
const RIB_R = 47, RIB_LONG = 92;
/** THE RIB: a place along it (0 its root, 1 its point), so far toward its back, so far to its side. */
function ribAt(w: Held): (k: number, out?: number, y?: number) => V3 {
  const [T, N, S] = frameOf(w);
  return (k, out = 0, y = 0) => { const a = (k - 0.08) * RIB_LONG * D, r = RIB_R + out; return at3(w.at, T, Math.sin(a) * r, N, RIB_R - Math.cos(a) * r, S, y); };
}

/** (the hand is a little way up its grip) */
const ribGrip = (w: Held): V3 => sub(w.at, sub(ribAt(w)(0.08), w.at));

type Cage = (k: number, a: number, f: number) => V3;
/** Where a face has its lights and its teeth: for `faces`. */
export interface FaceMark { n: string; K: number; eyes: { p: V3; to: V3 }[]; mouth: V3; to: V3 }
/** The tools he is made with. `eye`: whence he is seen: what has air in it turns that air to whoever looks. */
function hands(b: Solid7, eye: V3) {
  const marks: FaceMark[] = [];
  const st = {
    // (thin things throw no shadow on each other: it would tear them to specks)
    old: b.stuff({ ramp: OLD, gain: 1.75, lift: -0.02, least: 1, steps: [1, 2, 2, 3, 5, 5, 5], whole: 3, glows: true, takes: 0.25 }),
    knob: b.stuff({ ramp: OLD, gain: 1.6, lift: 0.04, least: 2, steps: [2, 2, 3, 4, 5, 5, 5], whole: 3, glows: true, takes: 0.25 }),
    dim: b.stuff({ ramp: OLD, gain: 1.3, lift: -0.06, least: 1, steps: [1, 2, 2, 3, 3, 4, 4], whole: 3, glows: true, takes: 0.4 }),
    dome: b.stuff({ ramp: OLD, gain: 1.5, lift: -0.06, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 8, glows: true, takes: 0.1 }),
    face: b.stuff({ ramp: OLD, gain: 1.3, lift: 0.1, least: 3, steps: [3, 3, 3, 4, 5, 6, 6], whole: 3, glows: true, takes: 0.1 }),
    joint: b.stuff({ ramp: OLD, gain: 1, lift: -0.2, least: 1, steps: [1, 1, 1, 2, 2, 2, 2], whole: 3, glows: true, takes: 0.3 }),
    great: b.stuff({ ramp: GREAT, gain: 1.6, lift: -0.04, least: 2, steps: [2, 2, 2, 3, 4, 4, 5], whole: 6, edge: true, takes: 0.4 }),
    plate: b.stuff({ ramp: GREAT, gain: 1.5, lift: 0.04, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 12, takes: 0.4 }),
    // (a broad bone: its field calm and grey, what stands out of it light)
    field: b.stuff({ ramp: GREAT, gain: 1.4, lift: 0.0, least: 2, steps: [2, 2, 2, 3, 3, 4, 4], whole: 14, takes: 0.4 }),
    crestS: b.stuff({ ramp: GREAT, gain: 1.4, lift: 0.02, least: 2, steps: [2, 3, 4, 4, 5, 5, 5], whole: 8, takes: 0.3, glows: true }),
    horn: b.stuff({ ramp: HORN, gain: 1.3, lift: -0.06, steps: [1, 1, 1, 2, 2, 2, 3], whole: 6, edge: true, glows: true, takes: 0.3 }),
    night: b.stuff({ ramp: NIGHT, takes: 0, glows: true, paint: (_u, _v, t) => -t }),
    cloak: b.stuff({ ramp: CLOAK, gain: 1.45, lift: -0.2, steps: [0, 1, 2, 3, 3, 4, 5], whole: 9, takes: 0.3, glows: true }),
    lining: b.stuff({ ramp: WINE, gain: 1.35, lift: 0.1, steps: [0, 1, 2, 3, 4, 4, 4], whole: 7, takes: 0.3, glows: true }),
    wrap: b.stuff({ ramp: CLOAK, gain: 1.2, lift: -0.1, steps: [0, 1, 2, 2, 3, 4, 4], whole: 4, takes: 0.3, glows: true }),
    // (a skull behind bars: a step darker than they are)
    hid: b.stuff({ ramp: OLD, gain: 1.2, lift: -0.02, least: 2, steps: [2, 2, 3, 3, 4, 4, 4], whole: 4, glows: true, takes: 0.1 }),
    hidB: b.stuff({ ramp: OLD, gain: 1.2, lift: -0.06, least: 1, steps: [1, 1, 1, 2, 2, 2, 3], whole: 6, glows: true, takes: 0.1 }),
    hidF: b.stuff({ ramp: OLD, gain: 1.2, lift: 0.1, least: 3, steps: [3, 3, 3, 4, 4, 5, 5], whole: 4, glows: true, takes: 0.1 }),
    // (horn broken long ago: hers)
    stub: b.stuff({ ramp: BONE, gain: 1.4, lift: -0.08, least: 1, steps: [1, 1, 2, 2, 3, 4, 4], whole: 5, glows: true, takes: 0.2 }),
  };
  // (the floor's own stones, broken: dark, so that they lie in any floor)
  const stone = b.stuff({ ramp: STONE, gain: 1.4, lift: -0.04, least: 1, steps: [1, 1, 2, 2, 3, 4, 4], whole: 5, edge: true, takes: 0.4 });
  const glow = [1, 3, 5].map((tone) => b.stuff({ ramp: CYAN, takes: 0, glows: true, paint: (_u, _v, t) => tone - t }));
  const toward = (a: V3, c: V3, d: number): V3 => at3(a, norm(sub(c, a)), d);

  /** A long bone: a thick knob at each end, a thin shaft between. */
  const long = (name: string, m: number, a: V3, c: V3, r0: number, r1: number, shaft: number, ref: V3, dk = 0, short = false): void => {
    const d = norm(sub(c, a)), K = short ? [0, 0.05, 0.11, 0.18, 0.82, 0.89, 0.95, 1] : [0, 0.07, 0.16, 0.27, 0.73, 0.84, 0.93, 1], R = [0.55 * r0, r0, 0.8 * r0, shaft, shaft, 0.8 * r1, r1, 0.55 * r1];
    b.loft(name, m, along(K.map((k, i) => ({ p: lerp3(a, c, k), x: R[i], y: R[i] })), sq(ref, d), 6, 30), { cap: [true, true], dk: () => dk });
  };
  /** A forearm or a shin: two bones side by side, and between them the night, whoever looks. */
  const two = (name: string, a: V3, c: V3, sp: number, r: number, r2 = r, dk = 0): void => {
    const d = norm(sub(c, a)), ax = norm(cross(eye, d), [0, 1, 0]), bk = mul(eye, -0.8), P = (k: number, q: number): V3 => at3(lerp3(a, c, k), ax, q);
    b.loft(`${name}night`, st.night, [0.12, 0.5, 0.88].map((k) => [add(P(k, sp), bk), add(P(k, -sp), bk)]), { open: true });
    for (const S of [1, -1]) { const q = S > 0 ? r : r2; b.loft(`${name}${S}`, S > 0 ? st.old : st.knob, along([[0, 0.5, 1.5], [0.09, 0.62, 1.75], [0.2, 0.95, 1.1], [0.5, 1.08, 1], [0.8, 0.95, 1.1], [0.91, 0.62, 1.7], [1, 0.5, 1.4]].map(([k, o, w]) => ({ p: P(k, S * sp * o), x: q * w, y: q * w })), eye, 6, 30), { cap: [true, true], dk: () => dk + (S > 0 ? 0.03 : -0.05) }); }
  };
  /** A fist closed round a shaft at `h0` that runs along `up`, come from `from`. */
  const fist = (name: string, h0: V3, up0: V3, from: V3, r: number, S: number, g = 1): void => {
    const up = norm(up0), to = sq(sub(h0, from), up), side = mul(cross(up, to), S), Q = (deg: number, q: number, h: number): V3 => at3(h0, to, -Math.cos(deg * D) * q, side, Math.sin(deg * D) * q, up, h * g);
    b.loft(`${name}back`, st.old, along([{ p: Q(-24, r + 2.6 * g, 0), x: 1.5 * g, y: 1.3 * g }, { p: Q(16, r + 1.5 * g, 0), x: 2.6 * g, y: 1.2 * g }, { p: Q(62, r + 1.4 * g, 0), x: 3.0 * g, y: 1.0 * g }], up, 6), { cap: [true, true], dk: () => 0.0 });
    for (let i = 0; i < 3; i++) b.loft(`${name}finger${i}`, i === 1 ? st.dim : st.knob, along([66, 122, 176, 226].map((d, k) => ({ p: Q(d, r + (1.2 - k * 0.1) * g, 2.3 - i * 2.3), x: (1.15 - k * 0.05) * g, y: 1.1 * g })), up, 4, 45), { cap: [true, true], dk: () => (i === 1 ? 0.12 : 0.08) });
    b.loft(`${name}thumb`, st.knob, along([-10, -58, -100].map((d, k) => ({ p: Q(d, r + 1.2 * g, 2.4 + k * 0.5), x: (1.1 - k * 0.1) * g, y: 1.1 * g })), up, 4, 45), { cap: [true, true], dk: () => 0.06 });
  };
  /** A SKULL round `hc`: a low long dome, darker than what stands out from it; two brow ridges that come down toward the nose; under them the two great black holes, wide outside, narrow at the nose;
   * cheekbones that reach out and hollow cheeks under them; a row of teeth over the dark line of the mouth; a heavy square jaw. The light in the holes and the gaps of the teeth are set dot by dot
   * when the picture is made (`faces`). `open`: how far the jaw hangs. `side`: whether his far holes are seen at all. */
  const skull = (n: string, hc: V3, f: V3, l: V3, u: V3, K: number, open = 0, m: { dome?: number; face?: number } = {}): void => {
    const H = (x: number, y: number, z: number): V3 => at3(hc, f, x * K, l, y * K, u, z * K), dome = m.dome ?? st.dome, face = m.face ?? st.face, q = clamp((dot(f, eye) + 0.1) / 0.7);
    // (z, before, behind, half its width: narrow before the temples, broad behind the ears)
    const Z = [[-3.6, 1.0, -4.6, 3.6], [-1.8, 3.2, -6.4, 5.0], [0.6, 4.5, -7.2, 5.7], [2.8, 4.7, -7.4, 5.9], [4.6, 3.8, -6.6, 5.2], [5.9, 1.8, -4.8, 3.5], [6.4, -0.6, -2.6, 1.3]];
    b.loft(`skull${n}`, dome, Z.map(([z, xf, xb, w]) => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), cx = (xf + xb) / 2, rx = (xf - xb) / 2; return H(cx + Math.sign(c) * Math.abs(c) ** 0.8 * rx, Math.sign(sn) * Math.abs(sn) ** 0.8 * w * (1 - 0.16 * Math.max(0, c)), z); })), { cap: [true, true] });
    for (const S of [1, -1]) {
      // (the hole, black to its bottom: set back under the ridge, open to the side)
      b.loft(`socket${n}`, st.night, [[H(5.5, S * 0.75, 1.6), H(5.7, S * 0.75, -1.6)], [H(5.4, S * 2.4, 2.8), H(5.4, S * 2.2, -3.0)], [H(4.7, S * 4.3, 3.6), H(4.7, S * 4.1, -3.0)], [H(3.0, S * 5.7, 3.4), H(3.2, S * 5.6, -1.8)]], { open: true });
      // (the ridge over it: low at the nose, high outside, then down the rim to the cheekbone; the far one lies close to the dome: it would stand up behind it like the peak of a cap)
      const qs = q * clamp(1 + 1.7 * dot(l, eye) * S), zo = mixn(1.7, 3.5, qs), zm = mixn(1.7, 3.3, qs), rr = K * mixn(0.8, 1, qs);
      if (dot(f, eye) > -0.75) b.loft(`brow${n}${S}`, face, along([{ p: H(6.0, S * 0.2, 0.7), x: 1.0 * rr, y: 1.1 * rr }, { p: H(mixn(5.6, 6.3, qs), S * 1.7, 1.9), x: 1.35 * rr, y: 1.25 * rr }, { p: H(mixn(4.9, 5.7, qs), S * 3.7, zm), x: 1.4 * rr, y: 1.2 * rr }, { p: H(mixn(3.4, 4.0, qs), S * 5.4, zo), x: 1.1 * rr, y: 1.05 * rr }, { p: H(2.8, S * 6.1, 1.0), x: 0.85 * rr, y: 0.9 * rr }, { p: H(2.9, S * 6.1, -1.4), x: 0.85 * rr, y: 0.9 * rr }], f, 6, 30), { cap: [true, true], dk: () => 0.1 });
      // (the cheekbone, and the arch of it back to the ear)
      b.loft(`cheek${n}${S}`, face, along([{ p: H(5.3, S * 1.9, -2.9), x: 0.9 * K, y: 0.9 * K }, { p: H(4.7, S * 4.0, -3.2), x: 1.25 * K, y: 1.25 * K }, { p: H(3.0, S * 5.9, -2.5), x: 1.2 * K, y: 1.15 * K }, { p: H(0.2, S * 6.2, -2.0), x: 0.75 * K, y: 0.75 * K }, { p: H(-2.0, S * 5.4, -1.6), x: 0.6 * K, y: 0.6 * K }], u, 6, 30), { cap: [true, true], dk: () => 0.06 });
      // (the hollow of the cheek)
      b.loft(`hole${n}${S}`, st.night, [[H(4.6, S * 2.7, -3.4), H(4.4, S * 2.7, -8.4 - open)], [H(3.0, S * 4.2, -3.2), H(2.6, S * 3.9, -8.4 - open)], [H(-0.6, S * 4.8, -2.4), H(-0.6, S * 4.4, -8.0 - open)], [H(-2.6, S * 4.4, -1.8), H(-2.4, S * 4.0, -7.6 - open)]], { open: true });
    }
    b.loft(`bridge${n}`, face, [[H(5.9, 0.85, 1.4), H(6.3, 0, 1.4), H(5.9, -0.85, 1.4)], [H(6.0, 0.8, -1.4), H(6.6, 0, -1.0), H(6.0, -0.8, -1.4)]], { open: true });
    b.loft(`maxil${n}`, face, [[H(5.0, 2.7, -1.9), H(6.0, 1.5, -1.6), H(6.1, 0, -1.6), H(6.0, -1.5, -1.6), H(5.0, -2.7, -1.9)], [H(4.6, 3.0, -5.2), H(5.8, 1.7, -5.3), H(6.2, 0, -5.3), H(5.8, -1.7, -5.3), H(4.6, -3.0, -5.2)]], { open: true, dk: () => -0.02 });
    b.loft(`nose${n}`, st.night, [[H(6.6, 0.45, -1.2), H(6.6, -0.45, -1.2)], [H(6.6, 1.45, -3.9), H(6.6, -1.45, -3.9)]], { open: true });
    // (the teeth, the dark line of the mouth, the jaw)
    b.loft(`teeth${n}`, face, [[H(4.5, 3.1, -5.1), H(5.8, 1.8, -5.2), H(6.2, 0, -5.2), H(5.8, -1.8, -5.2), H(4.5, -3.1, -5.1)], [H(4.3, 3.0, -7.5), H(5.6, 1.7, -7.7), H(6.0, 0, -7.7), H(5.6, -1.7, -7.7), H(4.3, -3.0, -7.5)]], { open: true, dk: () => 0.24 });
    b.loft(`gape${n}`, st.night, [[H(4.0, 3.2, -5.0), H(5.4, 1.7, -5.0), H(5.4, -1.7, -5.0), H(4.0, -3.2, -5.0)], [H(3.8, 3.2, -9.6 - open), H(5.2, 1.7, -9.8 - open), H(5.2, -1.7, -9.8 - open), H(3.8, -3.2, -9.6 - open)]], { open: true });
    const jaw = (z0: number, z1: number, zc0: number, zc1: number, zf0: number, zf1: number, o: number): V3[][] => [[[-1.4, 5.7, -2.6], [0.4, 5.5, z0], [3.2, 4.7, zc0], [5.3, 3.1, zf0], [6.0, 0, zf0]], [[-3.6, 5.3, -3.4], [-1.0, 5.1, z1], [2.6, 4.4, zc1], [5.1, 2.9, zf1], [5.7, 0, zf1]]].map((r, i) => { const q = r.map(([x, y, z]) => H(x, y, z - (z < -5 ? o : 0))), m2 = r.slice(0, -1).reverse().map(([x, y, z]) => H(x, -y, z - (z < -5 ? o : 0))); void i; return [...q, ...m2].reverse(); });
    b.loft(`jaw${n}`, face, jaw(-7.2, -9.8, -8.2, -11.4, -8.5, -12.0, open), { open: true, back: st.joint, dk: () => 0.04 });
    marks.push({ n, K, eyes: [1, -1].map((S) => ({ p: H(5.6, S * 2.3, 0.5), to: norm(add(mul(f, 1), mul(l, S * 0.42))) })), mouth: H(6.1, 0, -6.4), to: f });
  };
  /** A CAGE OF RIBS from `lo` up to `hi`: `n` ribs a side, each a bar of its own that falls toward the front, the breastbone, the backbone behind, and within only the night. `glowAt`: where the
   * cold fire hangs in it (0 its foot, 1 its top); none: no light. */
  const cage = (nm: string, lo: V3, hi: V3, cf: V3, cl: V3, W: number, Dp: number, n: number, thick: number, o: { light?: number; fire?: number; knobs?: number; free?: number; bones?: number; bars?: readonly number[]; open?: boolean } = {}): Cage => {
    const up = sub(hi, lo), U = norm(up), tall = len(up), from = dot(eye, cf), ez = Math.atan2(dot(eye, cl), dot(eye, cf)), m = o.bones ?? st.old;
    const pw = (k: number): number => by(k, [[0, 0.84], [0.25, 0.98], [0.5, 1], [0.75, 0.9], [0.9, 0.7], [1, 0.46]]), pd = (k: number): number => by(k, [[0, 0.78], [0.3, 1], [0.6, 0.98], [0.85, 0.76], [1, 0.5]]);
    const at: Cage = (k, a, f) => at3(add(lo, mul(up, k)), cf, Math.cos(a) * Dp * pd(k) * f - (k > 0.5 ? (k - 0.5) * 0.2 * Dp : 0), cl, Math.sin(a) * W * pw(k) * f);
    // (the night in it: the wall of it that looks away from whoever sees it)
    b.loft(`${nm}night`, st.night, [-0.02, 0.16, 0.36, 0.56, 0.76, 0.93].map((k) => Array.from({ length: 11 }, (_, j) => at(k, ez + (88 + (j / 10) * 184) * D, 0.84))), { open: true });
    // (the fire: strongest in the middle, gone toward the bars)
    if (o.light !== undefined) {
      const c = at(o.light, 0, 0.12), X = norm(cross([0, 0, 1], eye)), Y = cross(eye, X);
      [[3.2, 0], [2.1, 1], [1.1, 2]].forEach(([r, i]) => { const R = Math.min(r * (o.fire ?? 1), Dp * [0.84, 0.66, 0.46][i]), p = at3(c, eye, 0.3 * i); b.loft(`${nm}light${i}`, glow[i], [[p, p, p, p, p, p, p, p], Array.from({ length: 8 }, (_, j) => at3(p, X, Math.cos((j / 8) * Math.PI * 2 + 0.4) * R, Y, Math.sin((j / 8) * Math.PI * 2 + 0.4) * R))]); });
    }
    const first = 0.12, last = 0.9, drop = 0.2, bars = o.bars ?? Array.from({ length: n }, (_, i) => first + ((last - first) * i) / (n - 1) + 0.07);
    for (const S of [1, -1]) for (let i = 0; i < n; i++) {
      const kb = bars[i], end = o.open ? (o.free ?? 11) : i === 0 ? (o.free ?? 58) : i === 1 && n > 3 ? 24 : 11, J = 9;
      const row = (j: number): V3[] => { const a = mixn(170, end, j / (J - 1)), k = kb - drop * (0.5 + 0.5 * Math.cos(a * D)) * (i === 0 ? 0.7 : 1), t = thick * (j === 0 || j === J - 1 ? 0.7 : 1); return [[-0.5, 0.95], [-0.2, 1.05], [0.2, 1.06], [0.5, 0.96]].map(([h, f]) => at3(at(clamp(k, 0, 1), S * a * D, f), U, h * t + Math.min(0, k) * tall)); };
      b.loft(`${nm}bar${S}${i}`, m, Array.from({ length: J }, (_, j) => row(j)), { open: true, back: st.joint, dk: (_j, r) => [-0.1, 0.03, 0.08][r] });
    }
    // (the breastbone)
    if (!o.open) b.loft(`${nm}breast`, m, [[0.95, 1.7], [0.8, 1.2], [0.5, 1.05], [0.3, 0.95], [0.2, 0.3]].map(([k, w]) => { const g = (w * W) / 9; return [at3(at(k, 0, 1.07), cl, g), at3(at(k, 0, 1.12), cf, 0.4), at3(at(k, 0, 1.07), cl, -g)]; }), { open: true, dk: () => 0.1 });
    // (the backbone: from before, deep in the night of the cage; from behind, a row of knobs between the bars)
    const N = o.knobs ?? Math.max(4, Math.round(tall / 3.5)), g = W / 9, back = from < 0.1;
    for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; b.ball(`${nm}knob${i}`, back ? st.knob : st.dim, at(k, Math.PI, back ? 1.02 : 0.6), mul(cf, 1.7 * g), mul(cl, (back ? 1.9 : 1.7) * g), mul(U, (tall / N) * 0.36), 3, 6, back ? 0.04 : 0.02); }
    return at;
  };
  /** The backbone where it is bare: vertebrae with their spurs, and the dark between them. */
  const spine = (nm: string, a: V3, c: V3, cf: V3, cl: V3, g: number, m = st.old, step = 3.6): void => {
    const d = norm(sub(c, a)), L = len(sub(c, a)), n = Math.max(2, Math.round(L / (step * g)));
    b.loft(`${nm}core`, st.joint, along([{ p: a, x: 0.9 * g, y: 0.9 * g }, { p: c, x: 0.9 * g, y: 0.9 * g }], cf, 5), {});
    for (let i = 0; i < n; i++) { const p = at3(a, d, (L * (i + 0.5)) / n), h = ((L / n) * 0.66) / 2, R = (w: number, dd: number): V3[] => [at3(p, cl, w, cf, -0.2 * g), at3(p, cl, w * 0.45, cf, dd), at3(p, cl, -w * 0.45, cf, dd), at3(p, cl, -w, cf, -0.2 * g), at3(p, cl, -w * 0.4, cf, -dd * 1.2), at3(p, cl, w * 0.4, cf, -dd * 1.2)];
      b.loft(`${nm}${i}`, m, [R(1.7 * g, 1.4 * g).map((q) => at3(q, d, -h)), R(3.2 * g, 1.9 * g), R(1.7 * g, 1.4 * g).map((q) => at3(q, d, h))], { cap: [true, true], dk: (r) => (r ? 0.05 : -0.08) }); }
  };
  /** THE HIP BONE: two wings, and under each a ring with a hole one sees through. */
  const pelvis = (c: V3, f: V3, l: V3, u: V3, g: number, m = st.old): void => {
    const P = (x: number, y: number, z: number): V3 => at3(c, f, x * g, l, y * g, u, z * g);
    for (const S of [1, -1]) {
      const wing = (o: number): V3[][] => [[P(-2.2 + o, S * 0.9, 2.2), P(-1.8 + o, S * 0.9, -0.6)], [P(-1.6 + o, S * 4.6, 4.0), P(-0.6 + o, S * 4.2, 0.2)], [P(1.8 + o, S * 8.2, 3.6), P(0.8 + o, S * 6.6, -0.6)]];
      b.loft(`wing${S}`, st.dim, wing(0.7).map((r) => (S > 0 ? r : [...r].reverse())), { open: true, back: st.dim, dk: (i) => (i ? 0.0 : -0.12) });
      b.loft(`wingBack${S}`, st.dim, wing(-0.7).map((r) => (S > 0 ? [...r].reverse() : r)), { open: true, back: m, dk: () => -0.04 });
      b.loft(`crest${S}`, m, along([{ p: P(-2.2, S * 0.9, 2.2), x: 0.8 * g, y: 0.8 * g }, { p: P(-1.6, S * 4.6, 4.2), x: 0.95 * g, y: 0.95 * g }, { p: P(1.8, S * 8.4, 3.8), x: 1.05 * g, y: 1.05 * g }], u, 5), { cap: [true, true], dk: () => 0.1 });
      b.loft(`ring${S}`, m, along([{ p: P(0.8, S * 6.2, -0.6), x: 1.7 * g, y: 1.6 * g }, { p: P(0.2, S * 5.0, -4.2), x: 1.25 * g, y: 1.2 * g }, { p: P(0.4, S * 2.8, -6.0), x: 1.35 * g, y: 1.3 * g }, { p: P(1.6, S * 0.7, -3.4), x: 1.1 * g, y: 1.1 * g }, { p: P(1.2, S * 0.9, -0.6), x: 1.0 * g, y: 1.0 * g }], f, 5), { cap: [true, true], dk: () => 0.02 });
    }
    b.loft('sacrum', st.dim, [[2.4, 3.6], [1.9, 0.4], [0.4, -4.2]].map(([w, z]) => [P(-2.6, w, z), P(-3.6, 0, z), P(-2.6, -w, z)]), { open: true, back: st.dim, dk: () => -0.14 });
    for (const [i, z] of [[0, 1.8], [1, -1.4]] as const) b.ball(`sacral${i}`, m, P(-4.0, 0, z), mul(f, 1.1 * g), mul(l, 1.3 * g), mul(u, 0.95 * g), 3, 6, 0.04);
  };
  /** Two long bones side by side for one limb, the night between them whoever looks, bound together once with a strip of her cloth. */
  const bundle = (nm: string, a: V3, c: V3, sp: number, r: number, shaft: number, bands: readonly number[], dk: number, ref: V3, wine = false): void => {
    const d = norm(sub(c, a)), ax = norm(cross(eye, d), ref), bk = mul(eye, -1.6), P = (k: number, q: number): V3 => add(at3(lerp3(a, c, k), ax, q), bk);
    b.loft(`${nm}night`, st.night, [0.08, 0.5, 0.92].map((k) => [P(k, sp), P(k, -sp)]), { open: true });
    for (const i of [-1, 1]) long(`${nm}${i}`, i > 0 ? st.old : st.knob, at3(a, ax, i * sp, d, i > 0 ? 0 : 0.8), at3(c, ax, i * sp, d, i > 0 ? -0.8 : 0), r, r, shaft, ref, dk + (i > 0 ? 0.02 : -0.04), true);
    for (const [i, k] of bands.entries()) { const e = 1.6 / Math.max(6, len(sub(c, a))); for (const j of [-1, 1]) b.loft(`${nm}band${i}${j}`, j > 0 || !wine ? st.wrap : st.lining, along([{ p: at3(lerp3(a, c, k + (j - 1) * e), ax, 0.5 * j), x: shaft + 1.0, y: sp + shaft + 0.7 }, { p: at3(lerp3(a, c, k + (j + 1) * e), ax, -0.5 * j), x: shaft + 1.1, y: sp + shaft + 0.8 }], cross(ax, d), 8), { cap: [true, true], dk: () => (j > 0 ? 0.08 : -0.04) }); }
  };
  /** A PLAIN HIP: two broad wings, the dark hole between them, a thick bar of bone under it. */
  const basin = (c: V3, f: V3, l: V3, u: V3, g: number, m = st.old): void => {
    const P = (x: number, y: number, z: number): V3 => at3(c, f, x * g, l, y * g, u, z * g);
    b.loft('basin', st.night, [[P(-3.4, 3.4, 3.4), P(-3.4, -3.4, 3.4)], [P(-2.4, 4.6, 0), P(-2.4, -4.6, 0)], [P(1.4, 3.4, -3.4), P(1.4, -3.4, -3.4)]], { open: true });
    for (const S of [1, -1]) {
      const rows = (o: number): V3[][] => [[P(-3.2 + o, S * 2.4, 3.6), P(-2.4 + o, S * 2.8, -0.4)], [P(-2.0 + o, S * 6.0, 5.0), P(0.2 + o, S * 4.4, -2.4)], [P(1.8 + o, S * 9.0, 4.0), P(1.6 + o, S * 6.8, -2.6)]];
      b.loft(`wing${S}`, st.dim, rows(0.6).map((r) => (S > 0 ? r : [...r].reverse())), { open: true, back: st.dim, dk: (i) => (i ? 0.02 : -0.1) });
      b.loft(`wingBack${S}`, m, rows(-0.6).map((r) => (S > 0 ? [...r].reverse() : r)), { open: true, back: m, dk: () => -0.06 });
      b.loft(`crest${S}`, m, along([{ p: P(-3.2, S * 2.2, 3.6), x: 1.0 * g, y: 1.0 * g }, { p: P(-2.0, S * 6.0, 5.2), x: 1.1 * g, y: 1.1 * g }, { p: P(2.0, S * 9.2, 4.0), x: 1.25 * g, y: 1.25 * g }], u, 5), { cap: [true, true], dk: () => 0.1 });
    }
    b.loft('arch', m, along([{ p: P(1.6, 6.6, -2.2), x: 1.5 * g, y: 1.5 * g }, { p: P(2.4, 3.2, -4.0), x: 1.25 * g, y: 1.25 * g }, { p: P(2.7, 0, -4.5), x: 1.4 * g, y: 1.4 * g }, { p: P(2.4, -3.2, -4.0), x: 1.25 * g, y: 1.25 * g }, { p: P(1.6, -6.6, -2.2), x: 1.5 * g, y: 1.5 * g }], f, 6), { cap: [true, true], dk: () => 0.04 });
  };
  /** The stump of a horn: broken off, its core dark, two splinters on its rim. */
  const stump = (nm: string, Q: readonly V3[], R: readonly number[]): void => {
    const n = Q.length, d = norm(sub(Q[n - 1], Q[n - 2])), sd = sq([0, 1, 0], d), e = Q[n - 1], r = R[n - 1];
    b.loft(nm, st.stub, along(Q.map((p, i) => ({ p, x: R[i], y: R[i] })), [1, 0, 0], 7, 20), { cap: [true, false], dk: (i) => (i % 2 ? 0.08 : -0.04) });
    b.loft(`${nm}core`, st.night, [Array.from({ length: 7 }, () => at3(e, d, -0.6)), Array.from({ length: 7 }, (_, j) => at3(e, sd, Math.cos((j / 7) * Math.PI * 2) * r * 0.7, cross(d, sd), Math.sin((j / 7) * Math.PI * 2) * r * 0.7, d, 0.15))]);
    for (const [i, s] of [[0, 1], [1, -1]] as const) b.loft(`${nm}split${i}`, st.stub, along([{ p: at3(e, sd, s * r * 0.55, d, -0.8), x: 0.9, y: 0.9 }, { p: at3(e, sd, s * r * 0.85, d, 2.6 - i), x: 0.2, y: 0.2 }], d, 4), { cap: [true, true], dk: () => 0.1 });
  };
  /** A foot: the heel, and three long toes apart, the night between them. */
  const foot = (name: string, he: V3, to: V3, an: V3, g = 1): void => {
    const fw = norm([to[0] - he[0], to[1] - he[1], 0], [1, 0, 0]), sd: V3 = [-fw[1], fw[0], 0], lift = Math.max(0, Math.min(he[2], to[2]) - 1), up: V3 = [0, 0, 1], up1 = Math.max(0, to[2] - he[2]);
    b.ball(`${name}heel`, st.old, [he[0], he[1], he[2] + 0.9 * g], mul(fw, 1.5 * g), mul(sd, 1.3 * g), [0, 0, 1.4 * g], 3, 6);
    const ray = (i: number): [V3, V3] => [at3([an[0], an[1], Math.min(an[2], 3.2 * g + Math.max(lift, he[2] - 1))], fw, 0.6 * g, sd, i * 1.1 * g), at3([to[0], to[1], lift + up1 + 0.7 * g], fw, 2.6 * g, sd, i * 3.3 * g)];
    { const [b1, t1] = ray(1), [b2, t2] = ray(-1), dn: V3 = [0, 0, -0.5]; b.loft(`${name}night`, st.night, [[add(b1, dn), add(b2, dn)], [add(lerp3(b1, t1, 0.8), dn), add(lerp3(b2, t2, 0.8), dn)]], { open: true }); }
    for (const i of [-1, 0, 1]) { const [base, tip] = ray(i); b.loft(`${name}toe${i}`, i ? st.old : st.knob, along([{ p: base, x: 0.95 * g, y: 0.95 * g }, { p: at3(lerp3(base, tip, 0.45), up, 0.5 * g), x: 0.7 * g, y: 0.75 * g }, { p: lerp3(base, tip, 0.72), x: 0.95 * g, y: 0.95 * g }, { p: tip, x: 0.5 * g, y: 0.5 * g }], up, 5), { cap: [true, true], dk: () => (i ? 0 : 0.08) }); }
  };
  /** An open hand of long bones, its fingers spread. */
  const claw5 = (name: string, hd: V3, from: V3, dir: V3, palm: V3, g = 1, grip = 0): void => {
    const d = norm(dir), sd = norm(cross(palm, d), [0, 1, 0]), pm = cross(d, sd);
    b.ball(`${name}wrist`, st.dim, lerp3(hd, from, 0.12), mul(sd, 1.4 * g), mul(pm, 1.1 * g), mul(d, 1.1 * g), 3, 6);
    for (const i of [-1, 0, 1, 2]) { const th = i === 2, w = norm(add(d, mul(sd, (th ? 1.1 : i * 0.42) * (1 - 0.6 * grip)))), L = [6.4, 7.4, 6.2, 4.6][i + 1] * g, o = at3(hd, sd, (th ? 0.6 : i * 1.0) * g), Q = (k: number, z: number): V3 => at3(o, w, L * k, pm, z * g); b.loft(`${name}f${i}`, i ? st.old : st.knob, along([{ p: Q(-0.12, 0), x: 0.9 * g, y: 0.9 * g }, { p: Q(0.42, 0.7), x: 0.7 * g, y: 0.7 * g }, { p: Q(0.56, 0.7), x: 0.95 * g, y: 0.95 * g }, { p: Q(1 - 0.25 * grip, -0.9 - 4 * grip), x: 0.4 * g, y: 0.4 * g }], pm, 5), { cap: [true, true], dk: () => (i ? 0 : 0.08) }); }
  };
  /** A sheet of her cloak: rows from its upper edge to its torn hem; `flip`: which way its black side looks. */
  const cloth = (name: string, rows: V3[][], fold: readonly number[], flip = false): void => b.loft(name, st.cloak, rows.map((r) => (flip ? [...r].reverse() : r)), { open: true, back: st.lining, dk: (_i, j) => fold[flip ? rows[0].length - 2 - j : j] });
  /** ONE TORN STRIP of it at a hip: from `a0` to `a1` degrees round him (0 before him, 90 at his left), so long at each of its shreds. */
  const rag = (name: string, c: V3, f: V3, l: V3, rx: number, ry: number, a0: number, a1: number, L: readonly number[], out = 1.25, blow = 0): void => {
    const n = L.length, T = [0, 0.22, 0.6, 1];
    cloth(name, T.map((t) => L.map((q, j) => { const e = mixn(a0, a1, j / (n - 1)) * D, r = mixn(1, out, t) * (1 + (j % 2 ? 0.1 : -0.06) * Math.min(1, t * 3)); return at3(c, f, Math.cos(e) * rx * r - blow * q * 0.72 * t ** 1.2, l, Math.sin(e) * ry * r + blow * 1.6 * Math.sin(j * 2.1 + t * 5) * t, [0, 0, 1], -q * t * (1 - 0.4 * blow)); })), L.map((_, j) => (j % 2 ? -0.16 : 0.12)).slice(0, n - 1));
  };
  /** The collarbones and the knobs of the shoulders; from behind the shoulder blades. */
  const girdle = (at: Cage, sL: V3, sR: V3, cf: V3, cl: V3, cu: V3, g: number, blades = true): void => {
    for (const [S, sh] of [[1, sL], [-1, sR]] as const) {
      b.loft(`collar${S}`, st.knob, along([{ p: at3(at(0.95, 0, 1.1), cl, S * 0.8 * g, cu, 1.0 * g), x: 1.2 * g, y: 1.1 * g }, { p: at3(lerp3(at(0.95, 0, 1), sh, 0.55), cf, 0.6 * g, cu, 1.6 * g), x: 0.95 * g, y: 0.95 * g }, { p: at3(sh, cu, 1.6 * g), x: 1.3 * g, y: 1.3 * g }], cu, 5), { cap: [true, true], dk: () => 0.06 });
      b.ball(`knob${S}`, st.knob, sh, mul(cf, 2.4 * g), mul(cl, 2.5 * g), mul(cu, 2.4 * g), 4, 7, 0.04);
      if (blades && dot(eye, cf) < 0.25) b.loft(`blade${S}`, st.old, [[at3(at(0.98, S * 118 * D, 1.12), cu, 0.6 * g), at3(at(0.98, S * 158 * D, 1.14), cu, 0.2 * g)], [at(0.72, S * 122 * D, 1.16), at(0.72, S * 156 * D, 1.16)], [at(0.42, S * 140 * D, 1.14), at(0.42, S * 146 * D, 1.14)]], { open: true, back: st.old, dk: (i) => (i ? 0.0 : 0.1) });
    }
  };
  return { ...st, glow, stone, marks, toward, long, two, bundle, basin, stump, fist, claw5, skullAt: skull, cage, spine, pelvis, foot, cloth, rag, girdle };
}
/** WHICH WAY A CLAW BENDS from the line `T` it is tied along: ahead (`fw`) or outward to his right, whichever shows its curve to who looks (`like`: the way it would rather, degrees to his right).
 * Along the line of sight a black claw would be a cap on a rod. */
function bendOf(eye: V3, T: V3, fw0: V3, like: number): V3 {
  const fw = sq(fw0, T), rt = cross(fw, T), wide = norm(cross(T, eye), rt);
  let best = fw, most = -9;
  for (let a = -20; a <= 110; a += 5) { const v = add(mul(fw, Math.cos(a * D)), mul(rt, Math.sin(a * D))), m = Math.abs(dot(v, wide)) - 0.0022 * Math.abs(a - like); if (m > most) { most = m; best = v; } }
  return best;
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

/** `v` turned `deg` degrees round `k` (one long). */
export function round_(v: V3, k: V3, deg: number): V3 { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); }
/** A part of him moved: `P` a place on it, `R` a way. */
interface Moved { P: (v: V3) => V3; R: (v: V3) => V3; on: boolean; no: boolean }
const STAYS: Moved = { P: (v) => v, R: (v) => v, on: false, no: false };
function movedOf(p: DeadPose, part: Part, c: V3): Moved {
  const L = p.loose?.[part];
  if (!L) return p.loose ? { ...STAYS, on: true } : STAYS;
  const a = norm(L.a);
  return { P: (v) => add(add(c, L.d), round_(sub(v, c), a, L.deg)), R: (v) => round_(v, a, L.deg), on: true, no: !!L.no };
}
/** What was drawn since `from`, moved. */
function moveTris(b: Solid7, from: number, M: Moved): void { const T = b.tris.splice(from) as { p: readonly [V3, V3, V3]; n: V3 }[]; for (const q of T) b.tris.push({ ...(q as object), p: [M.P(q.p[0]), M.P(q.p[1]), M.P(q.p[2])], n: M.R(q.n) } as never); }
/** He stands so deep in the ground: all of him lower, and what is under the floor is not there. */
function sunk(b: Solid7, by_: number): void {
  const T = b.tris.splice(0) as { p: readonly [V3, V3, V3]; uv: readonly [number, number, number, number, number, number] }[];
  for (const t of T) {
    const q = t.p.map((v): V3 => [v[0], v[1], v[2] - by_]), uv = [[t.uv[0], t.uv[1]], [t.uv[2], t.uv[3]], [t.uv[4], t.uv[5]]], P: V3[] = [], W: number[][] = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, u = q[i], v = q[j];
      if (u[2] >= 0) { P.push(u); W.push(uv[i]); }
      if ((u[2] >= 0) !== (v[2] >= 0)) { const k = u[2] / (u[2] - v[2]); P.push(lerp3(u, v, k)); W.push([mixn(uv[i][0], uv[j][0], k), mixn(uv[i][1], uv[j][1], k)]); }
    }
    for (let i = 1; i + 1 < P.length; i++) b.tris.push({ ...(t as object), p: [P[0], P[i], P[i + 1]], uv: [...W[0], ...W[i], ...W[i + 1]] } as never);
  }
}
/** THE GROUND BROKEN OPEN where one of them comes up: a black hole with a torn rim, six slabs of the floor stood up round it, clods thrown off. `r`: how wide (dots). */
function ground(b: Solid7, h: ReturnType<typeof hands>, r: number, e: NonNullable<DeadPose['earth']>): void {
  const N = 14, rag = (j: number): number => 1 + [0.1, -0.12, 0.05, -0.04, 0.14, -0.1, 0.02, 0.12, -0.08, 0.06, -0.14, 0.08, -0.02, 0.1][j % 14], R = r * e.open;
  if (R > 0.8) b.loft('pit', h.night, [Array.from({ length: N }, (): V3 => [0, 0, 0.06]), Array.from({ length: N }, (_, j): V3 => { const a = (j / N) * Math.PI * 2; return [Math.cos(a) * R * rag(j), Math.sin(a) * R * rag(j), 0.06]; })]);
  // (slabs, of two sizes, their inner edge up)
  if (e.lift > 0.02) for (const [i, a, w, l, up] of [[0, 8, 0.62, 0.62, 46], [1, 62, 0.46, 0.5, 34], [2, 118, 0.66, 0.66, 52], [3, 176, 0.5, 0.52, 38], [4, 232, 0.62, 0.6, 48], [5, 300, 0.56, 0.56, 40]] as const) {
    const o = heading(a, 0), sd: V3 = [-o[1], o[0], 0], el = up * e.lift, u = heading(a + 180, el), n = norm(cross(sd, u)), nn = n[2] < 0 ? mul(n, -1) : n, c = at3([0, 0, 0], o, R * 1.02 + r * l * Math.cos(el * D)), th = 2.6, W = r * w * 0.62, Lg = r * l;
    const P = (q: number, k: number, z: number): V3 => add(at3(c, u, k * Lg, sd, q * W), mul(nn, z));
    b.loft(`slab${i}`, h.stone, [[P(-1, 0, 0), P(1, 0, 0), P(1, 0, th), P(-1, 0, th)], [P(-0.9, 0.62, 0), P(1.04, 0.6, 0), P(1.04, 0.6, th), P(-0.9, 0.62, th)], [P(-0.5, 1.06, 0), P(0.62, 0.9, 0), P(0.62, 0.9, th), P(-0.5, 1.06, th)]].map((q) => q.map((v): V3 => [v[0], v[1], Math.max(0.02, v[2] - (1 - Math.min(1, e.lift * 3)) * th)])), { cap: [true, true], dk: (_k, j) => (j === 2 ? 0.12 : -0.08) });
  }
  if (e.fly !== undefined) for (const [i, a, v, z, q] of [[0, 24, 1.9, 30, 2.6], [1, 96, 1.6, 38, 2.0], [2, 150, 2.1, 24, 2.8], [3, 214, 1.7, 34, 2.2], [4, 262, 2.0, 27, 2.6], [5, 330, 1.8, 36, 2.0]] as const) {
    const k = e.fly, o = heading(a, 0), p: V3 = add(mul(o, r * (0.5 + v * k)), [0, 0, 4 * z * k * (1 - k) + 1]), s = q * (1 - 0.5 * k);
    if (k < 1) b.ball(`clod${i}`, h.stone, p, round_([s, 0, 0], norm([o[1], -o[0], 0.4]), k * 300 + i * 40), round_([0, s * 0.8, 0], norm([o[1], -o[0], 0.4]), k * 300 + i * 40), round_([0, 0, s * 0.75], norm([o[1], -o[0], 0.4]), k * 300 + i * 40), 2, 5);
  }
}
/** COLD FIRE THAT BREAKS OUT, behind his bones: one short ragged flash, smaller than what flies out of it; then a few scraps of it. */
function blast(b: Solid7, h: ReturnType<typeof hands>, eye: V3, q: NonNullable<DeadPose['blast']>): void {
  const X = norm(cross([0, 0, 1], eye)), Y = cross(eye, X), c: V3 = [0, 0, q.z], n = 13, out = clamp(q.k / 0.34) ** 0.6, gone = clamp((q.k - 0.42) / 0.4), at = (a: number, r: number, l: number): V3 => at3(c, X, Math.cos(a) * r, Y, Math.sin(a) * r * 0.86, eye, 0.4 * l - 16);
  if (gone < 0.5) for (const [l, m, k] of [[0, h.glow[1], 1], [1, h.glow[2], 0.62]] as const) {
    const R = q.long * k * out * (1 - gone), ring = Array.from({ length: n * 2 }, (_, j) => at(((j + 0.3 * Math.sin(j * 5.1)) / (n * 2)) * Math.PI * 2, R * (j % 2 ? 0.62 : [1, 0.76, 0.94, 0.7, 1.05, 0.8, 0.9, 0.72, 1, 0.84, 0.7, 0.98, 0.78][j >> 1]), l));
    b.loft(`blast${l}`, m, [ring.map(() => at3(c, eye, 0.4 * l - 16)), ring], { back: m });
  }
  else if (q.k < 0.95) for (const [i, a, r, s] of [[0, 0.5, 0.8, 5], [1, 1.9, 0.92, 4], [2, 3.1, 0.75, 5.5], [3, 4.3, 0.95, 4], [4, 5.4, 0.85, 5]] as const) { const R = q.long * (0.55 + 0.6 * q.k) * r, w = s * (1.1 - q.k) * 1.8; b.loft(`blast${i}`, h.glow[i % 2], [[at(a, R - w, 0)], [at(a, R + w, 0)]].map((_, j) => (j ? [at(a + 0.12, R + w * 0.2, 0), at(a, R + w, 0)] : [at(a, R - w, 0), at(a - 0.12, R - w * 0.1, 0)])), { open: true, back: h.glow[i % 2] }); }
}
/** The dragon's bones that fly out of him, each with its cold fire behind it. */
function flown(b: Solid7, h: ReturnType<typeof hands>, eye: V3, B: NonNullable<DeadPose['bones']>): void {
  B.forEach((q, i) => {
    const u = norm(q.u), bw = sq(q.b, u), L = q.long, P = (k: number, x = 0): V3 => at3(q.c, u, (k - 0.5) * L, bw, x + (q.rib ? 0.24 * L * (1 - (2 * k - 1) ** 2) - 0.12 * L : 0));
    if (q.rib) b.loft(`flown${i}`, h.great, along([[0, 0.5], [0.05, 0.95], [0.14, 0.8], [0.34, 1.0], [0.58, 0.92], [0.8, 0.6], [0.94, 0.26], [1, 0.04]].map(([k, w]) => ({ p: P(k), x: w * L * 0.1, y: w * L * 0.06 })), bw, 6, 30), { cap: [true, true], dk: () => 0.06 });
    else h.long(`flown${i}`, h.great, P(0), P(1), L * 0.115, L * 0.105, L * 0.056, bw, 0.04);
    if (q.tail > 1) { const v = norm(cross(u, eye)), e = P(0.04), t0 = (d: number, w: number, l: number): V3[] => { const p = at3(e, u, -d * q.tail, eye, -2 + l); return [at3(p, v, w), at3(p, v, -w)]; }; for (const [l, m, k] of [[0, h.glow[1], 1], [1, h.glow[2], 0.55]] as const) b.loft(`trail${l}`, m, [t0(-0.1, 0.5 * k, l), t0(0.25 * k, L * 0.1 * k, l), t0(k, 0.1, l)], { open: true, back: m }); }
  });
}

/** ONE OF THEM, as a solid. */
export function deadSolid(kind: DeadKind, p: DeadPose, eye: V3): { b: Solid7; s: Skeleton; marks: FaceMark[] } {
  if (kind === 'giant') return giantSolid(p, eye);
  const b = new Solid7(), B = longer(BODY[kind], p.arms), s = solve(B, p.q), h = hands(b, eye), g = B.tall / 60, whole = !p.loose, blow = p.blow ?? 0, fire = p.fire ?? 1;
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;

  /** (what is on his far side is darker) */
  const far = (q: V3): number => (dot(sub(q, s.pelvis), [eye[0], eye[1], 0]) < -1 ? -0.16 : 0.02);
  // --- LEGS AND HIPS ---
  for (const [S, hp, k, a, he, to] of [['L', s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL], ['R', s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR]] as const) {
    const hip = at3(hp, hl, S === 'L' ? 2.6 : -2.6), T = movedOf(p, `thigh${S}`, lerp3(hip, k, 0.5)), N = movedOf(p, `shin${S}`, lerp3(k, a, 0.5));
    if (!T.no) {
      h.long(`thigh${S}`, h.old, T.P(hip), T.P(h.toward(k, hip, 1.0)), 2.1, 2.35, 1.0, T.R(hf), far(hip));
      b.ball(`knee${S}`, h.knob, T.P(at3(k, norm(sub(k, lerp3(hip, a, 0.5)), hf), 0.9)), mul(hf, 1.35), mul(hl, 1.35), [0, 0, 1.35], 3, 6, 0.06);
    }
    if (N.no) continue;
    h.two(`shin${S}`, N.P(h.toward(k, a, 1.6)), N.P(at3(a, [0, 0, 1], 0.9)), 1.95 * g, 1.0, 0.85, far(hip));
    h.foot(`foot${S}`, N.P(he), N.P(to), N.P(a));
  }
  const HP = movedOf(p, 'hip', s.pelvis), CG = movedOf(p, 'cage', at3(s.neck, cu, -8.5 * g)), HD = movedOf(p, 'head', s.head);
  if (!HP.no) h.pelvis(HP.P(at3(s.pelvis, hu, -0.4)), HP.R(hf), HP.R(hl), HP.R(hu), 0.86 * g);
  // --- THE CAGE, the bare waist, the neck, the skull ---
  if (!CG.no) {
    const lo = at3(s.neck, cu, -17.4 * g, cf, 0.8), at = h.cage('', CG.P(lo), CG.P(at3(s.neck, cu, 0.4)), CG.R(cf), CG.R(cl), 9.2 * g, 7.2 * g, 4, 1.85 * g, fire > 0.02 ? { light: 0.46, fire: (kind === 'lance' ? 1 : 0.8) * fire } : {});
    if (whole) h.spine('loin', at3(s.pelvis, hu, 1.8, hf, -1.8), at(0.06, Math.PI, 0.42), hf, hl, 0.86 * g);
    if (whole) h.spine('neck', at3(s.neck, cu, 0.6), at3(s.skull, s.face[2], 0.6), cf, cl, 0.72 * g);
    h.girdle(at, CG.P(s.shoulderL), CG.P(s.shoulderR), CG.R(cf), CG.R(cl), CG.R(cu), 0.88 * g, kind === 'rib');
  }
  if (!HD.no) h.skullAt('', HD.P(at3(s.head, s.face[2], 1.6)), HD.R(s.face[0]), HD.R(s.face[1]), HD.R(s.face[2]), 0.98 * g);
  const arms: Record<'L' | 'R', Moved> = { L: STAYS, R: STAYS };
  for (const [S, sh, el, hd] of [['L', s.shoulderL, s.elbowL, s.handL], ['R', s.shoulderR, s.elbowR, s.handR]] as const) {
    const A = movedOf(p, `arm${S}`, lerp3(sh, el, 0.5)), F = (arms[S] = movedOf(p, `fore${S}`, lerp3(el, hd, 0.5)));
    if (!A.no) h.long(`arm${S}`, h.old, A.P(h.toward(sh, el, 1.6)), A.P(h.toward(el, sh, 0.9)), 1.6, 2.0, 0.95, A.R(cf), far(sh));
    if (!F.no) h.two(`fore${S}`, F.P(h.toward(el, hd, 1.4)), F.P(h.toward(hd, el, 2.8)), 1.8 * g, 0.9, 0.85, far(sh));
  }
  const FL = arms.L, FR = arms.R, HR = movedOf(p, 'held', p.w.at), HL = movedOf(p, 'heldL', p.w.at), hangs = norm([-0.2 - 1.1 * blow, -0.3, -1 + 0.6 * blow]);

  if (kind === 'rib') {
    // THE RIB: long, thin, flat, bone grey; its root broken off jagged, a rag wound round it for a grip, three notches in its edge
    const held: Held = { ...p.w, at: HR.P(ribGrip(p.w)), spin: HR.R }, P = ribAt(held), cut = (k: number): number => [0.42, 0.58, 0.72].reduce((q, c, i) => Math.max(q, (1 - Math.abs(k - c) / 0.026) * [2.4, 2.8, 2.0][i]), 0), wide = (k: number): number => by(k, [[0, 2.0], [0.12, 2.0], [0.3, 2.7], [0.55, 3.3], [0.8, 2.5], [0.93, 1.3], [1, 0.15]]);
    const ks = [0.0, 0.1, 0.2, 0.3, 0.39, 0.42, 0.45, 0.5, 0.55, 0.58, 0.61, 0.66, 0.695, 0.72, 0.745, 0.8, 0.87, 0.94, 1];
    const row = (k: number, q = 0): V3[] => { const w = wide(k) + q, e = w - cut(k), t = mixn(1.05, 0.5, k) + q; return [P(k, e, 0), P(k, w * 0.2, t), P(k, -w * 0.75, t), P(k, -w, 0), P(k, -w * 0.75, -t), P(k, w * 0.2, -t)]; };
    const dir = (k: number): V3 => norm(sub(P(k + 0.03), P(k - 0.03)));
    if (!HR.no) {
    b.loft('rib', h.great, ks.map((k) => row(k)), { cap: [true, true], dk: (_i, j) => (j === 0 || j === 5 ? 0.14 : -0.04) });
    for (const [i, o, l] of [[0, 1.5, 0.062], [1, -0.2, 0.034], [2, -1.6, 0.074]] as const) b.loft(`root${i}`, h.great, along([{ p: P(0.01, o), x: 1.1, y: 1.0 }, { p: P(-l, o * 1.15), x: 0.25, y: 0.25 }], cl, 5), { cap: [true, true], dk: () => (i === 1 ? -0.16 : 0.06) });
    for (const [i, k] of [[0, 0.015], [1, 0.065], [2, 0.115], [3, 0.165], [4, 0.215]] as const) b.loft(`wound${i}`, h.wrap, along([{ p: P(k - 0.02, 0.4), x: 2.5, y: 1.7 }, { p: P(k + 0.024, -0.3), x: 2.7, y: 1.8 }], cl, 7), { cap: [true, true], dk: () => (i % 2 ? -0.14 : 0.08) });
    }
    if (!HR.no) { const e = P(0.235, -1.2), d: V3 = blow || !whole ? hangs : [-0.2, -0.3, -1]; b.loft('end', h.cloak, [[e, at3(e, dir(0.2), 3.2)], [at3(e, d, 5), at3(e, d, 5.6, dir(0.2), 3.8)], [at3(e, d, 11, dir(0.2), 0.8), at3(e, d, 9, dir(0.2), 4.4)]], { open: true, back: h.lining }); }
    if (!FR.no) h.fist('handR', FR.P(s.handR), whole ? dir(0.08) : FR.R(frameOf(p.w)[0]), FR.P(s.elbowR), 2.2, -1);
    if (!FL.no) h.claw5('handL', FL.P(s.handL), FL.P(s.elbowL), FL.R(p.q.lhIn === 2 && p.reach ? p.reach : heading(28, -38)), FL.R(cross(p.reach ?? heading(28, -38), [0, 1, 0])), 1, p.grip ?? 0);
    if (whole) h.rag('rag', at3(s.pelvis, hu, 4.2), hf, hl, 5.4, 9.0, 62, 122, [21, 28, 17, 25], 1.25, blow);
  }
  if (kind === 'wall') {
    // THE SHOULDER BLADE, broad and flat, before his chest and belly, a little aslant: a hard ridge across its upper third that runs out over the rim in a knob; its rim thin, light, chipped; one hole
    // through it. His hand holds it by its edge (`w.at`).
    // (it turns a little to whoever looks, round his fist: edge on, a broad bone is a stick)
    const ea = Math.atan2(eye[1], eye[0]), [U0, , Sd] = frameOf({ ...p.w, az: p.w.az + Math.sin(ea) * (Math.cos(ea) > -0.2 ? 17 : -10) }), F0 = norm(cross(Sd, U0)), face0 = dot(F0, heading(p.w.az, 0)) < 0 ? mul(F0, -1) : F0, U = HL.R(U0), face = HL.R(face0), left = norm(cross(U, face)), sl = -13 * D, cs = Math.cos(sl), sn = Math.sin(sl);
    const HOLD: readonly [number, number] = [12.6, 0.6], turn = (y: number, z: number): [number, number] => [y * cs + z * sn, z * cs - y * sn], h0 = turn(HOLD[0], HOLD[1]);
    const G = (y: number, z: number, x: number): V3 => { const [a, c] = turn(y, z); return at3(HL.P(p.w.at), left, a - h0[0], U, c - h0[1], face, x + 4.0); };
    // (its outline, from the knob's corner over the top and down his right side; the chips are in it)
    const OUT: readonly (readonly [number, number])[] = [[15.8, 10.6], [10.4, 12.0], [5.0, 13.6], [3.6, 10.4], [0.6, 10.2], [-1.0, 14.6], [-8.4, 15.2], [-14.6, 14.4], [-17.4, 10.6], [-17.8, 5.4], [-13.4, 3.6], [-13.0, 0.4], [-16.6, -1.4], [-14.6, -6.6], [-11.6, -11.6], [-8.0, -15.4], [-5.8, -12.6], [-3.4, -13.0], [-2.4, -17.2], [1.8, -15.6], [5.8, -10.2], [9.6, -4.4], [12.8, 0.8], [15.0, 5.6]];
    const HOLE: readonly [number, number] = [0.6, -5.4], ho = (j: number): [number, number] => { const d: [number, number] = [OUT[j][0] - HOLE[0], OUT[j][1] - HOLE[1]], q = Math.hypot(...d), r = 3.2 + (j % 3 === 0 ? 0.7 : 0); return [HOLE[0] + (d[0] / q) * r, HOLE[1] + (d[1] / q) * r * 0.86]; };
    // (two planes that meet in a low keel through the hole; above the ridge a third one that leans back)
    const over_ = (y: number): number => -5.4 + ((y + 16) / 31) * 14.4, deep = (y: number, z: number): number => -0.2 * Math.abs(y - HOLE[0]) - Math.max(0, z - over_(y)) * 0.16;
    const loop = (k: number, back = 0): V3[] => OUT.map((o, j) => { const q = ho(j), y = mixn(q[0], o[0], k), z = mixn(q[1], o[1], k); return G(y, z, deep(y, z) - back); });
    const outward = (r: V3[][]): V3[][] => (dot(cross(sub(r[0][2], r[0][1]), sub(r[1][1], r[0][1])), face) > 0 ? r : [...r].reverse());
    if (!HL.no) {
    b.loft('plate', h.field, outward([loop(0), loop(0.45), loop(0.84)]), { dk: (_i, j) => (OUT[j][1] > over_(OUT[j][0]) + 2 ? 0.09 : OUT[j][0] > HOLE[0] ? -0.07 : 0.0) });
    b.loft('rim', h.plate, outward([loop(0.84), loop(1)]), { dk: () => 0.12 });
    b.loft('plateBack', h.great, outward([loop(0, 1.7), loop(0.5, 1.9), loop(1, 1.1)]).reverse(), { dk: () => -0.14 });
    b.loft('rimEdge', h.great, [loop(1), loop(1, 1.1)], { dk: () => 0.06, back: h.great });
    b.loft('holeEdge', h.joint, [loop(0), loop(0, 1.7)], { back: h.joint });
    { const c = G(HOLE[0], HOLE[1], -1.0), q = loop(0, 1.0); b.loft('hole', h.night, [q.map(() => c), q], { back: h.night }); }
    // (the ridge: thin and hard, aslant from the lower inner corner to the upper outer one, where it runs out in a small knob; the flat blade stands above it too; its foot in its own dark)
    const RG: readonly (readonly [number, number])[] = [[-16.0, 0.6], [-9, 1.5], [-1, 2.2], [7, 2.8], [15.6, 3.2]];
    b.loft('ridge', h.crestS, RG.map(([y, x]) => { const z = over_(y), q = deep(y, z); return [G(y, z + 1.0, q - 0.2), G(y, z + 0.6, q + x), G(y, z - 0.3, q + x), G(y, z - 0.8, q - 0.2)]; }), { open: true, back: h.crestS, cap: [true, true], dk: (_i, j) => [0.12, 0.2, -0.2][j] });
    b.loft('ridgeFoot', h.night, RG.map(([y, x]) => { const z = over_(y), q = deep(y, z); return [G(y, z - 0.5, q + 0.8), G(y, z - 1.6 - x * 0.56, q + 0.6)]; }), { open: true, back: h.night });
    b.ball('knuckle', h.crestS, G(15.6, over_(15.6) + 0.2, 1.4), mul(face, 2.2), mul(left, 2.1), mul(U, 2.1), 4, 8, 0.02);
    }
    // (his hand round its edge: the fingers before, the palm behind)
    if (!FL.no) h.fist('handL', FL.P(s.handL), whole ? norm(sub(G(HOLD[0] + 0.8, HOLD[1] + 3, 0), G(HOLD[0] - 1.0, HOLD[1] - 3, 0))) : FL.R([0, 0, 1]), FL.P(s.elbowL), 1.7, 1, 1.15);
    // THE CLAW, tied to his other fist with a strip of her cloth
    // (held upright like a short sickle, its hook where one sees it)
    const hd = s.handR, ct = heading(p.c?.az ?? 0, p.c?.el ?? 90), cw = p.c ? heading(p.c.az, p.c.el - 90) : ([1, 0, 0] as V3), hk0 = bendOf(eye, ct, cw, 62), hk = HR.R(p.into ? norm(lerp3(hk0, cw, p.into)) : hk0), C = (x: number, z: number): V3 => at3(HR.P(hd), hk, x, HR.R(cw), 0.6, HR.R(ct), z);
    if (!HR.no) b.loft('claw', h.horn, along([{ p: C(-0.8, -3), x: 1.8, y: 1.6 }, { p: C(-0.8, 2.4), x: 2.9, y: 2.2 }, { p: C(-0.4, 8), x: 3.1, y: 2.2 }, { p: C(1.8, 13.6), x: 2.6, y: 1.8 }, { p: C(6.0, 17.8), x: 1.7, y: 1.2 }, { p: C(11.0, 19.4), x: 0.9, y: 0.7 }, { p: C(14.2, 18.8), x: 0.15, y: 0.15 }], hk, 6, 30), { cap: [true, true] });
    if (!FR.no) h.fist('handR', FR.P(hd), p.c ? FR.R(ct) : FR.R([0.1, 0, 1]), FR.P(s.elbowR), 1.6, -1);
    if (!HR.no) b.loft('strip', h.lining, along([{ p: C(-0.7, 2.8), x: 3.5, y: 3.0 }, { p: C(-0.5, 5.4), x: 3.6, y: 3.0 }], hk, 8), { cap: [true, true] });
    // (her cloth over his head: it stands off the skull, falls on the edge of the shoulders and no further; down his back one long torn strip beside the bare ribs)
    const f0 = HD.R(s.face[0]), l0 = HD.R(s.face[1]), u0: V3 = whole ? [0, 0, 1] : HD.R([0, 0, 1]), c0 = HD.P(at3(s.head, s.face[0], -1.6, s.face[2], 1.6)), c1 = lerp3(s.shoulderL, s.shoulderR, 0.5), A0 = [-58, -80, -100, -122, -144, -166, -194, -216, -238, -260, -280, -302];
    const R = [[0.5, 0.5, 12.4, -7.4], [3.4, 3.6, 11.0, -3.6], [6.6, 6.6, 7.8, -0.8], [8.4, 7.8, 3.4, 0], [8.8, 8.2, -2.0, 0], [8.8, 8.4, -7.4, -0.4]] as const, arms = [[s.shoulderL, s.elbowL, 3.4], [s.shoulderR, s.elbowR, 3.4]] as const;
    const sd = (e: number, cw: number, cd: number, z: number): V3 => over(at3(c1, cf, Math.cos(e) * cd - 1.4, cl, Math.sin(e) * cw, [0, 0, 1], z), c1, arms), low = (a: number): number => -180 + (a + 180) * 0.8;
    if (!HD.no) h.cloth('cowl', Array.from({ length: whole ? 7 : 6 }, (_, i) => A0.map((a, j) => {
      const e = a * D, q = 1 + (j % 2 ? 0.07 : -0.07) * (i > 4 ? 1 : 0.2);
      return i < 6 ? at3(c0, f0, Math.cos(e) * R[i][1] * q + R[i][3], l0, Math.sin(e) * R[i][0] * q, u0, R[i][2]) : sd(low(a) * D, 13.0 * q, 10.4 * q, -0.4 - [2, 4, 1, 4, 2, 5, 3, 5, 1, 4, 2, 1][j]);
    })), [0.04, 0.0, 0.04, -0.04, 0.02, -0.02, -0.12, 0.0, -0.06, 0.02, 0.0], true);
    if (whole) { const Q = [-186, -200, -216, -232, -246], L = [10, 19, 12, 17, 8]; h.cloth('tail', [0, 0.35, 0.7, 1].map((t) => Q.map((a, j) => { const q = (1 + (j % 2 ? 0.08 : -0.08)) * mixn(1.0, 1.2, t), v = sd(low(a) * D, 11.6 * q, 9.6 * q, -1.6 - L[j] * t * (1 - 0.3 * blow)); return blow ? add(v, [-blow * L[j] * 0.8 * t ** 1.2, 0, 0]) : v; })), [0.1, -0.16, 0.14, -0.14], true); }
  }
  if (kind === 'lance') {
    // THE LONG BONE OF THE WING: two lengths with a knuckle between; to its head a claw tied on from the side, so that it bends away from the shaft; a strip of her cloth wound round both
    // (which way it bends: outward or ahead, whichever shows its curve to who looks; along the line of sight it would be a black cap on a white rod)
    const [T0, N0] = frameOf({ ...p.w, spin: HR.R }), P = (z: number, x = 0): V3 => at3(HR.P(p.w.at), T0, z - (p.w.gz ?? 41), N0, -(2.2 * Math.sin((z / 92) * Math.PI) - 2.1 + x));
    const seen = bendOf(eye, T0, mul(N0, -1), 62), bend = p.into ? norm(lerp3(seen, mul(N0, -1), p.into)) : seen;
    const C = (z: number, x: number): V3 => at3(P(z), bend, x);
    if (!HR.no) {
    b.loft('shaft', h.great, along([[0, 1.2], [1.6, 2.4], [5, 2.0], [16, 1.5], [38, 1.45], [50, 1.6], [54, 2.6], [57, 3.0], [60, 2.5], [64, 1.5], [74, 1.5], [82, 1.9], [85, 1.4]].map(([z, r]) => ({ p: P(z), x: r, y: r })), mul(N0, -1), 6, 30), { cap: [true, true] });
    b.loft('claw', h.horn, along([[77, -3.0, 1.5], [81, -3.4, 2.6], [87, -2.8, 3.4], [93, -0.4, 3.3], [98.5, 4.0, 2.6], [102, 9.2, 1.7], [103, 14.6, 0.8], [102.4, 18.0, 0.15]].map(([z, x, r]) => ({ p: C(z, x), x: r, y: r * 0.74 })), bend, 6, 30), { cap: [true, true] });
    for (const [i, z] of [[0, 78.2], [1, 81.2], [2, 84.2]] as const) b.loft(`wound${i}`, i === 1 ? h.lining : h.wrap, along([{ p: C(z - 1.4, -1.7), x: 4.1 + 0.2 * (i % 2), y: 3.0 }, { p: C(z + 1.5, -1.3), x: 4.3 + 0.2 * (i % 2), y: 3.1 }], bend, 8), { cap: [true, true], dk: () => (i === 1 ? 0.0 : i ? 0.12 : -0.02) });
    { const e = C(78, -4.6), d = blow || !whole ? hangs : norm(add(mul(bend, -0.55), [0, 0, -1])), q = norm(cross(eye, d)); b.loft('loose', h.cloak, [[at3(e, q, 1.7), at3(e, q, -1.7)], [at3(e, d, 6, q, 2.4), at3(e, d, 5, q, -1.6)], [at3(e, d, 12.5, q, 1.0), at3(e, d, 9.5, q, -2.0)]], { open: true, back: h.lining, dk: (i) => (i ? 0.1 : -0.06) }); }
    }
    if (!FR.no) h.fist('handR', FR.P(s.handR), whole ? T0 : FR.R(frameOf(p.w)[0]), FR.P(s.elbowR), 1.6, -1);
    if (!FL.no && p.both !== undefined && whole) h.fist('handL', s.handL, T0, s.elbowL, 1.6, 1);
    else if (!FL.no) { const q = FL.P(s.handL), d = norm(sub(q, FL.P(s.elbowL))); for (const i of [-1, 0, 1]) b.loft(`palm${i}`, i ? h.old : h.knob, along([{ p: at3(q, d, -2.6, cl, i * 0.6), x: 1.0, y: 1.0 }, { p: at3(q, d, 1.2, cl, i * 1.5), x: 1.1, y: 1.1 }, { p: at3(q, d, 5.4, cl, i * 2.1), x: 0.7, y: 0.7 }], cf, 5), { cap: [true, true] }); }
    // (her cloth from his left shoulder down that side of his back; the other side of it bare bones)
    const T = [0, 0.14, 0.4, 0.7, 1], A0 = [-168, -180, -192, -206, -220, -234, -248, -262], L = [17, 30, 22, 38, 29, 41, 30, 24], c0 = lerp3(s.shoulderL, s.shoulderR, 0.5);
    if (whole) h.cloth('cape', T.map((t, i) => A0.map((a, j) => { const e = a * D, f = 1 + (j % 2 ? 0.16 : -0.1) * clamp(t * 1.6), X = [5.0, 7.6, 9.4, 10.4, 12][i], Y = [7.4, 10.4, 9.6, 9.6, 10.6][i], v = at3(c0, cf, Math.cos(e) * X * f - 0.6, cl, Math.sin(e) * Y * f, [0, 0, 1], i === 0 ? 3.4 : i === 1 ? 1.2 : -L[j] * t * (1 - 0.42 * blow)); return blow ? add(v, [-blow * L[j] * 0.72 * t ** 1.15, blow * 2 * Math.sin(j * 1.7 + t * 4) * t, blow * 1.6 * Math.sin(t * 7 + j)]) : v; })), [0.08, -0.14, 0.16, -0.2, 0.1, -0.18, 0.14], true);
  }
  return ended(b, s, h, p, eye, 13);
}
/** What comes after his body: the ground he stands in, the fire that breaks out of him. */
function ended(b: Solid7, s: Skeleton, h: ReturnType<typeof hands>, p: DeadPose, eye: V3, r: number): { b: Solid7; s: Skeleton; marks: FaceMark[] } {
  if (p.sink) { sunk(b, p.sink); for (const m of h.marks) { m.mouth = add(m.mouth, [0, 0, -p.sink]); for (const e of m.eyes) e.p = add(e.p, [0, 0, -p.sink]); } }
  if (p.earth) ground(b, h, r, p.earth);
  if (p.blast) blast(b, h, eye, p.blast);
  if (p.bones) flown(b, h, eye, p.bones);
  return { b, s, marks: h.marks };
}

/** THE GIANT. */
function giantSolid(p: DeadPose, eye: V3): { b: Solid7; s: Skeleton; marks: FaceMark[] } {
  const b = new Solid7(), B = longer(BODY.giant, p.arms), s = solve(B, p.q), h = hands(b, eye), whole = !p.loose, blow = p.blow ?? 0, fire = p.fire ?? 1, grip = p.grip ?? 0;
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  // --- LEGS: two men's bones to each, side by side, bound together with strips of her cloth ---
  const far = (q: V3): number => (dot(sub(q, s.pelvis), [eye[0], eye[1], 0]) < -1 ? -0.14 : 0.02);
  for (const [S, sg, hp, k, a, he, to] of [['L', 1, s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL], ['R', -1, s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR]] as const) {
    const hip = at3(hp, hl, sg * 2.6), T = movedOf(p, `thigh${S}`, lerp3(hip, k, 0.5)), N = movedOf(p, `shin${S}`, lerp3(k, a, 0.5));
    if (!T.no) h.bundle(`thigh${S}`, T.P(hip), T.P(h.toward(k, hip, 1.0)), 2.9, 2.6, 1.35, [0.5], far(hip), T.R(hf));
    if (N.no) continue;
    h.bundle(`shin${S}`, N.P(h.toward(k, a, 1.4)), N.P(at3(a, [0, 0, 1], 0.8)), 2.7, 2.3, 1.25, [0.55], far(hip), N.R(hf));
    h.foot(`foot${S}`, N.P(he), N.P(to), N.P(a), 1.55);
  }
  const HP = movedOf(p, 'hip', s.pelvis), CG = movedOf(p, 'cage', at3(s.neck, cu, -8)), LW = movedOf(p, 'low', at3(s.pelvis, hu, 14)), HD = movedOf(p, 'head', s.head);
  if (!HP.no) h.basin(HP.P(at3(s.pelvis, hu, 0.6)), HP.R(hf), HP.R(hl), HP.R(hu), 1.42);
  // --- THE DRAGON'S BACKBONE behind everything, and on it two cages, a great one and a lesser one under it, turned a little against it ---
  const top = at3(s.neck, cu, 0.6), mid = at3(s.neck, cu, -17), low = at3(s.pelvis, hu, 5.4, hf, 0.6), lowTop = at3(lerp3(low, mid, 0.96), cf, 0.2), tw = 0, lf = add(mul(cf, Math.cos(tw)), mul(cl, Math.sin(tw))), ll = add(mul(cl, Math.cos(tw)), mul(cf, -Math.sin(tw)));
  if (!LW.no) h.cage('low', LW.P(low), LW.P(lowTop), LW.R(lf), LW.R(ll), 11.6, 10.4, 2, 1.8, { knobs: 0, open: true, free: 6, bars: [0.3, 1.04] });
  if (!CG.no) {
    const at = h.cage('', CG.P(at3(mid, cf, 1.4)), CG.P(top), CG.R(cf), CG.R(cl), 14.6, 10.8, 4, 2.5, { ...(fire > 0.02 ? { light: 0.44, fire } : {}), knobs: 0 }), from = b.tris.length, back = dot(eye, cf) < 0.1, A = at3(s.pelvis, hu, 1, hf, -6.6), M = at3(mid, cf, -9.6), Z = at3(s.neck, cu, 3, cf, -5.2), P = (k: number): V3 => (k < 0.5 ? lerp3(A, M, k * 2) : lerp3(M, Z, k * 2 - 1)), n = 9;
    for (let i = 0; i < n; i++) { const c = at3(P((i + 0.5) / n), cf, back ? 0 : 1.8), d = norm(sub(P((i + 0.9) / n), P((i + 0.1) / n))), hh = 1.85, R = (w: number, o: number, x: number): V3[] => [at3(c, cl, w, d, o), at3(c, cf, 2.6 * x, d, o), at3(c, cl, -w, d, o), at3(c, cf, -4.4 * x, d, o - 0.8)];
      b.loft(`great${i}`, h.great, [R(2.4, -hh, 0.7), R(4.8, 0, 1), R(2.4, hh, 0.7)], { cap: [true, true], dk: (r) => (r ? 0.05 : -0.1) }); }
    if (CG.on) moveTris(b, from, CG);
    h.girdle(at, CG.P(s.shoulderL), CG.P(s.shoulderR), CG.R(cf), CG.R(cl), CG.R(cu), 1.7, false);
  }
  // --- THREE SKULLS AT THREE HEIGHTS: the great one on his neck, cracked, with the stumps of some beast's horns; one on his left shoulder that looks aside; one IN the lower cage, behind its bars ---
  {
    const [f, l, u] = s.face.map(HD.R) as unknown as Skeleton['face'], hc = HD.P(at3(s.skull, s.face[2], 11.2, s.face[0], 3.2)), K = 1.28, H = (x: number, y: number, z: number): V3 => at3(hc, f, x * K, l, y * K, u, z * K);
    if (whole) h.spine('neck', at3(s.neck, cu, 0.4), at3(s.skull, u, 2.4, f, 1), cf, cl, 1.15);
    if (!HD.no) {
    h.skullAt('', hc, f, l, u, K, 1.2);
    h.stump('hornR', [H(0.4, -4.4, 3.4), H(0.6, -7.0, 5.0), H(0.6, -9.0, 7.6), H(0.2, -10.0, 10.6)], [3.0, 2.9, 2.5, 2.1]);
    h.stump('hornL', [H(0.4, 4.4, 3.4), H(0.6, 7.0, 5.0), H(0.6, 8.6, 7.0)], [3.0, 2.9, 2.6]);
    { // (the crack: from the ridge over one eye up across the dome, broad where the blow fell, a splinter gone at its top)
      const on = (a: number, e: number): V3 => { const v: V3 = [Math.cos(e * D) * Math.cos(a * D), Math.cos(e * D) * Math.sin(a * D), Math.sin(e * D)]; return H(-1.3 + v[0] * 6.7, v[1] * 6.5, 1.1 + v[2] * 6.0); };
      const line = (nm: string, C: readonly (readonly [number, number, number])[]): void => b.loft(nm, h.night, C.map(([a, e, w], i) => { const p = on(a, e), j = Math.min(i + 1, C.length - 1), k = Math.max(0, i - 1), d = norm(sub(on(C[j][0], C[j][1]), on(C[k][0], C[k][1])), l), sd = norm(cross(norm(sub(p, hc)), d)); return [at3(p, sd, w), at3(p, sd, -w)]; }), { open: true, back: h.night });
      line('crack', [[-34, 28, 0.6], [-10, 40, 0.7], [-36, 52, 0.8], [-4, 62, 1.1], [-70, 74, 1.2], [-160, 76, 0.7], [-176, 60, 0.3]]); line('crack2', [[-6, 60, 0.8], [30, 58, 0.6], [44, 46, 0.3]]);
    }
    }
    const SA = movedOf(p, 'A', at3(s.shoulderL, cu, 9.6)), SB = movedOf(p, 'B', at3(s.pelvis, hu, 16)), f0 = s.face[0], l0 = s.face[1], c48 = Math.cos(48 * D), s48 = Math.sin(48 * D);
    if (!SA.no) h.skullAt('A', SA.P(at3(s.shoulderL, cu, 9.6, cl, 1.0, cf, 1.4)), SA.R(add(mul(f0, c48), mul(l0, s48))), SA.R(add(mul(l0, c48), mul(f0, -s48))), SA.R(s.face[2]), 0.86);
    // (the prisoner: belly high, a little to his left, his brow under the upper bar, his chin on the lower one)
    const a3 = 24 * D, lk0 = norm([Math.cos(a3), Math.sin(a3), 0]), le = norm(cross([0, 0, 1], lk0)), lk = norm(add(lk0, [0, 0, 0.24])), lu = norm(cross(lk, le)), bc = at3(lerp3(low, lowTop, 0.52), lk0, 2.6, lf, 1.6, ll, 1.4);
    if (!SB.no) h.skullAt('B', SB.P(bc), SB.R(lk), SB.R(le), SB.R(lu), 0.84, 0, whole ? { dome: dot(lk0, eye) < -0.2 ? h.hidB : h.hid, face: h.hidF } : {});
  }
  // --- HIS LEFT ARM: a man's, too long, two bones and the night between them, and a hand of long fingers ---
  {
    const AL = movedOf(p, 'armL', lerp3(s.shoulderL, s.elbowL, 0.5)), FL = movedOf(p, 'foreL', lerp3(s.elbowL, s.handL, 0.5)), sh = AL.P(s.shoulderL), e0 = AL.P(s.elbowL), el = FL.P(s.elbowL), hd = FL.P(s.handL);
    if (!AL.no) h.long('armL', h.old, h.toward(sh, e0, 2.4), h.toward(e0, sh, 1.2), 2.8, 3.3, 1.55, AL.R(cf), far(s.shoulderL));
    if (!FL.no) h.two('foreL', h.toward(el, hd, 2.2), h.toward(hd, el, 3.6), 2.7, 1.35, 1.25, far(s.shoulderL));
    const d = norm(sub(hd, el)), sd = sq(FL.R(cf), d), pm = cross(d, sd);
    if (!FL.no) {
    b.ball('wrist', h.knob, at3(hd, d, -1.4), mul(sd, 3.2), mul(pm, 2.2), mul(d, 2.2), 3, 7);
    for (const i of [-1, 0, 1]) b.loft(`digit${i}`, i ? h.old : h.knob, along([{ p: at3(hd, d, 0.4, sd, i * 2.4), x: 1.5, y: 1.5 }, { p: at3(hd, d, 4.6, sd, i * 3.7), x: 1.15, y: 1.15 }, { p: at3(hd, d, 6.0, sd, i * 4.0, pm, -0.3), x: 1.6, y: 1.5 }, { p: at3(hd, d, 10.4, sd, i * 4.6, pm, -2.4), x: 0.6, y: 0.6 }], sd, 5), { cap: [true, true], dk: () => (i ? 0 : 0.08) });
    b.loft('digit3', h.old, along([{ p: at3(hd, d, -1.4, sd, 2.6), x: 1.5, y: 1.4 }, { p: at3(hd, d, 1.4, sd, 6.6), x: 1.2, y: 1.2 }, { p: at3(hd, d, 4.6, sd, 8.8, pm, -1), x: 0.6, y: 0.6 }], pm, 5), { cap: [true, true], dk: () => 0.06 });
    }
  }
  // --- HIS RIGHT ARM: the dead's own, made great: long bones side by side with the night between them, a real elbow, a wrist of small bones, four fingers of two joints each, and on them the
  // dragon's claws ---
  {
    const AR = movedOf(p, 'armR', lerp3(s.shoulderR, s.elbowR, 0.5)), FR = movedOf(p, 'foreR', lerp3(s.elbowR, s.handR, 0.5)), sh = AR.P(s.shoulderR), e0 = AR.P(s.elbowR), el = FR.P(s.elbowR), hd = FR.P(s.handR), d0 = FR.R(norm(sub(s.elbowR, s.shoulderR))), d = norm(sub(hd, el)), hinge = norm(cross(eye, d), FR.R(cl)), out = norm(sub(d0, d), [0, 0, 1]);
    if (!AR.no) h.bundle('armR', h.toward(sh, e0, 1.0), h.toward(e0, sh, 2.8), 3.5, 2.7, 1.45, [], 0.03, AR.R(cf));
    if (!FR.no) {
    // (the elbow: a hinge of two knobs and the hook of the forearm's bone behind it)
    for (const i of [1, -1]) b.ball(`elbow${i}`, h.knob, at3(el, hinge, i * 2.7), mul(hinge, 2.6), mul(sq(out, hinge), 3.1), mul(cross(hinge, sq(out, hinge)), 3.1), 4, 7, i > 0 ? 0.08 : 0);
    b.loft('hook', h.old, along([{ p: at3(el, d, 2.6, out, 0.6), x: 2.2, y: 2.4 }, { p: at3(el, d, -2.0, out, 2.4), x: 2.1, y: 2.5 }, { p: at3(el, d, -5.6, out, 3.4), x: 1.3, y: 1.6 }, { p: at3(el, d, -7.4, out, 3.2), x: 0.4, y: 0.5 }], hinge, 6), { cap: [true, true], dk: () => 0.06 });
    h.bundle('foreR', h.toward(el, hd, 2.8), h.toward(hd, el, 1.8), 4.1, 2.7, 1.45, [0.62], 0.03, FR.R(cf), true);
    // (the hand: the way it points is the pose's (`w`); its fingers bend toward its palm)
    const A = FR.R(heading(p.w.az, p.w.el)), pm = FR.R(heading(p.w.az, p.w.el - 90)), sd = norm(cross(pm, A));
    b.loft('wristDark', h.joint, along([{ p: at3(hd, A, -1.5), x: 2.0, y: 4.6 }, { p: at3(hd, A, 4.2), x: 1.8, y: 5.4 }], pm, 8), { cap: [true, true] });
    for (const [i, x, y, r] of [[0, 0, -3.6, 2.1], [1, -0.6, 0, 2.2], [2, 0, 3.6, 2.1], [3, 3.6, -5.0, 1.9], [4, 3.2, -1.7, 2.0], [5, 3.2, 1.7, 2.0], [6, 3.6, 5.0, 1.9]] as const) b.ball(`wrist${i}`, i % 2 ? h.old : h.knob, at3(hd, A, x, sd, y, pm, -0.6), mul(A, r), mul(sd, r * 0.92), mul(pm, r), 3, 7, i % 2 ? -0.02 : 0.06);
    for (const [i, y, a, L1, L2, N] of [[0, -5.4, -0.74, 8.6, 6.4, 11.5], [1, -1.9, -0.24, 11, 8.2, 13], [2, 1.9, 0.22, 11, 8.0, 13], [3, 5.4, 0.72, 9, 6.6, 12]] as const) {
      const af = a * (1 - 0.5 * grip), w = norm(add(mul(A, Math.cos(af)), mul(sd, Math.sin(af)))), c = at3(hd, A, 5.6, sd, y, pm, -0.4), up1 = norm(add(w, mul(pm, -0.16 + 0.4 * grip))), k1 = at3(c, up1, L1), w2 = norm(add(w, mul(pm, 0.34 + 1.0 * grip))), k2 = at3(k1, w2, L2), w3 = norm(add(mul(w, 1 - 0.5 * grip), mul(pm, 0.62 + 1.2 * grip))), w4 = norm(add(mul(w, 1 - 1.2 * grip), mul(pm, 1.5)));
      h.long(`digit${i}`, h.old, c, k1, 2.0, 2.4, 1.2, pm, i % 2 ? 0.03 : 0);
      h.long(`joint${i}`, h.knob, k1, k2, 2.3, 2.2, 1.15, pm, i % 2 ? 0 : 0.04);
      b.loft(`nail${i}`, h.horn, along([{ p: at3(k2, w3, -0.8), x: 2.5, y: 2.1 }, { p: at3(k2, w3, N * 0.34), x: 2.4, y: 1.9 }, { p: at3(at3(k2, w3, N * 0.5), w4, N * 0.2), x: 1.6, y: 1.3 }, { p: at3(at3(k2, w3, N * 0.58), w4, N * 0.52), x: 0.2, y: 0.2 }], pm, 6, 30), { cap: [true, true] });
    }
    }
  }
  // --- HER CLOTH: one long torn strip at his left hip, one from his left shoulder down his back ---
  if (whole) { // (wound once round his hips under the wings of the bone, knotted on his left; its end hangs there)
    const c = at3(s.pelvis, hu, -2.2), N = 14, ring = (z: number, r: number): V3[] => Array.from({ length: N }, (_, j) => { const e = (j / N) * Math.PI * 2; return at3(c, hf, Math.cos(e) * 6.8 * r, hl, Math.sin(e) * 12.0 * r, hu, z + 1.6 * Math.sin(e) + (j % 2 ? 0.5 : -0.4)); });
    b.loft('sash', h.cloak, [ring(3.0, 0.97), ring(0.4, 1.06), ring(-2.6, 0.98)], { back: h.lining, dk: (i, j) => (i ? -0.12 : 0.1) + (j % 3 === 0 ? -0.14 : 0.04) });
    b.ball('knot', h.lining, at3(c, hl, 12.6, hf, 1.4, hu, 1.8), mul(hf, 2.2), mul(hl, 1.8), mul(hu, 2.2), 3, 6, 0.06);
  }
  if (whole) h.rag('rag', at3(s.pelvis, hu, 0.6), hf, hl, 8.0, 13.6, 62, 118, [20, 27, 17, 24], 1.25, blow);
  return ended(b, s, h, p, eye, 21);
}

/** The point of what he strikes with, as he is posed (for the force cards). */
export function deadPoint(kind: DeadKind, p: DeadPose): V3 {
  if (kind === 'rib') return ribAt({ ...p.w, at: ribGrip(p.w) })(1);
  if (kind === 'lance') { const [T, N] = frameOf(p.w), seen = mul(N, -1); return at3(p.w.at, T, 102.4 - (p.w.gz ?? 41), seen, 18); }
  const s = solve(BODY[kind], p.q);
  if (kind === 'wall') { const T = heading(p.c?.az ?? 0, p.c?.el ?? 90), f = heading(p.c?.az ?? 0, (p.c?.el ?? 90) - 90); return at3(s.handR, T, 18.8, f, 14.2); }
  const A = heading(p.w.az, p.w.el), m = heading(p.w.az, p.w.el - 90), g = p.grip ?? 0;
  return at3(s.handR, A, 35 - 12 * g, m, 9 + 6 * g);
}

/** THE LAST DOTS OF A FACE, set by hand as it were: in each hole whose bottom one sees, one light of one or two dots, deep under the ridge; in the row of teeth a dark gap at every second dot (at every
 * third of a large skull). */
function faces(d: Drawn7, st: Stage, marks: readonly FaceMark[]): Drawn7 {
  const { w: W, h: H, d: o } = d.px, is = (x: number, y: number, name: string): boolean => { const g = x < 0 || y < 0 || x >= W || y >= H ? -1 : d.piece[y * W + x]; return g >= 0 && g < 100000 && d.names[g] === name; };
  const put = (x: number, y: number, c: RGB): void => { const k = (y * W + x) * 4; o[k] = c[0]; o[k + 1] = c[1]; o[k + 2] = c[2]; };
  for (const m of marks) {
    for (const e of m.eyes) {
      if (dot(e.to, st.eye) < 0.12) continue;
      const [ex, ey] = st.at(e.p), y = Math.floor(ey), n = `socket${m.n}`;
      // (the two dots beside each other nearest to where it burns that are both hole, with hole round them)
      let best: [number, number] | null = null, least = 9;
      for (let q = y - 2; q <= y + 2; q++) for (let x = Math.floor(ex) - 3; x <= Math.floor(ex) + 2; x++) if (is(x, q, n) && is(x + 1, q, n) && is(x, q + 1, n) && is(x + 1, q + 1, n)) { const away = Math.abs(x + 1 - ex) + Math.abs(q + 0.5 - ey) * 1.2; if (away < least) { least = away; best = [x, q]; } }
      if (!best) continue;
      const S = (st.at(e.p)[0] - st.at(m.mouth)[0]) >= 0;
      put(best[0], best[1], CYAN[S ? 5 : 3]); put(best[0] + 1, best[1], CYAN[S ? 3 : 5]);
    }
    if (dot(m.to, st.eye) < -0.2) continue;
    const xm = Math.floor(st.at(m.mouth)[0]), n = `teeth${m.n}`, big = m.K > 1.15 ? 3 : 2, R = Math.ceil(9 * m.K), ym = Math.floor(st.at(m.mouth)[1]);
    for (let y = ym - R; y <= ym + R; y++) for (let x = xm - R; x <= xm + R; x++) if (is(x, y, n) && (((x - xm + (big === 3 ? 1 : 1)) % big) + big) % big === 0) put(x, y, OLD[1]);
  }
  return d;
}

/** One of them, seen from a side; `look`: his head turned to his left (degrees). */
export function paintDead(kind: DeadKind, side: WuSide, o: { pose?: DeadPose; still?: DeadPose; look?: number; rim?: string | null; canvas?: typeof DEAD_CANVAS } = {}): Drawn7 {
  const C = o.canvas ?? DEAD_CANVAS, { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, C.ax, C.ay, C), spin), { b, marks } = deadSolid(kind, o.pose ?? deadRest(kind, o.look ?? 0), st.eye);
  return faces(calm(paint7(b, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim, o.still ? deadSolid(kind, o.still, st.eye).b : undefined), /^(socket|nose|teeth|light|crack|blast|trail)/), st, marks);
}
