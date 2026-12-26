// THE NECROMANCER, DESIGNED NEW, B: SHE WHO WEARS THE DRAGON. Standing still; nothing of her is in the game yet (docs/audit/2026-12-25/necromancer-new/B).
// WHO SHE IS: a cold, tall queen who raises the dead, and SHE WEARS THE WHOLE DRAGON. Its long skull is her crown: beak, fangs and brow stand out over her
// own face, which is free under it, small, pale, half-lidded; two thick horns sweep out and back and hook up at their ends. Its neck goes down her nape into a
// mantle of pale fur, and its backbone runs on from there down the middle of her cloak and out along the train, to the last long bone of its tail. In its
// sockets burns the friend's cold fire, the same as in her eyes. The cloak is all but black, wine within; her right hand holds the edge she has turned over.
// In her left hand, its foot on the ground before her, THE SCYTHE, its point the way she looks.
// Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts), on the heroes' own bones (art/skeleton.ts), so that she can be posed.
// HOW SHE IS KEPT CALM, as the newest heroes beside her are: every stuff is held to a few tones a good step apart (`steps`), no scrap of a tone is smaller
// than `whole` dots; folds, tufts and planes are few and large; no specks, no stripes, nothing one dot wide.
// WHAT SHE MUST NOT BECOME, each seen once on the way: horns straight up are a hare's ears; horns that spread from the skull like a V are a crocodile's jaws from
// behind (they run side by side and hook up); two small holes in a white snout are some animal's eyes (one great socket, a slit of a nostril); white fur off the
// shoulders over a dark bodice is a barmaid's blouse (it closes in a V at the clasp).
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Solid7, along, paint7 } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { COLS, laid, netAt, waysOn } from './necro_new_cloth';
import type { Net, RestAt } from './necro_new_cloth';
import { BLADES, armIn, haftOf, ironOf, linkIn, lowered } from './necro_new_arms';
import type { Arm } from './necro_new_arms';
import { boneStuffs, drawBone } from './necro_new_wheel';
import type { BoneAt } from './necro_new_wheel';
import { BONE, CLOAK, CYAN, D, FUR, GOWN, HAIR, HOLLOW, INK, LIPS, SKIN, STEEL, WINE, WOOD, at3, by, calm, clamp, mixn, sm, sq } from './necro_new_kit';
import { about, add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { stage } from './skin';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';

/** HER BODY: a head and a half over the others; small in the head, long in the neck and the leg, narrow. */
const TALL = buildOf(63, 1.24, { shoulders: 0.9, chest: 0.82, depth: 0.86, waist: 0.56, hips: 0.82, legs: 1.07, arms: 1.06, trunk: 0.92, limbs: 0.62, pad: 1.4 });
export const NB_BODY: Build = { ...TALL, neck: TALL.neck * 2.5 };
/** Her bones with her arms as long as this pose has them. */
export const bodyOf = (p: { arms?: number }): Build => (p.arms && p.arms !== 1 ? { ...NB_BODY, upperArm: NB_BODY.upperArm * p.arms, foreArm: NB_BODY.foreArm * p.arms } : NB_BODY);
export const NB_CANVAS = { w: 240, h: 200, ax: 100, ay: 156 };
/** The room her moves need. */
export const NB_ROOM = { w: 336, h: 276, ax: 168, ay: 190 };

/** THE SCYTHE: where a place of its haft is (`at`: the share `k` of it from its foot), the way it runs from foot to head (`u`), and the way its blade stands off it (`b`). */
export interface Scythe { at: V3; k: number; u: V3; b: V3 }
/** An open hand: where it is, where its fingers point, where its palm looks. */
/** (`two`: only its first two fingers and the thumb are out, the others closed) */
export interface Hand { at: V3; dir: V3; palm: V3; two?: boolean }
/** What she holds, how she stands. */
export interface Pose {
  q: Posed;
  scythe: Scythe;
  /** Where on the haft her left and her right hand are (a share from its foot); null: not on it. */
  L: number | null;
  R: number | null;
  /** Her left or right hand when it is not on the haft; a right hand with none of either holds the turned edge of her cloak. */
  lFree?: Hand | null;
  rFree?: Hand | null;
  /** Her cloak: the net it is laid on (art/necro_new_cloth.ts); none: as she stands. `open`: its right half thrown back behind her arm (1), as she stands (0), drawn across her (-1). */
  net?: Net | null;
  open?: number;
  /** The skull knocked askew on her head (degrees; dots up). */
  skull?: { yaw: number; pitch: number; roll: number; up: number };
  /** The light in its right and its left socket (1 as ever, 0 out). */
  fire?: readonly [number, number];
  /** Her eyes: as ever half shut (0), shut (1). */
  lids?: number;
  /** Her fur blown up (dots). */
  fluff?: number;
  /** Her shoes seen, when the hem leaves the floor. */
  shoes?: boolean;
  /** THE LIGHT SHE COMES OUT OF (dots from her place on the floor): only what of her lies before `x` of the way she goes is seen; and round the mouth (its middle `y`, `z`, how wide `r`), where the wheel's
   * stones are, only what lies before their face, `face` further on. */
  cut?: { x: number; face: number; y: number; z: number; r: number };
  /** Her cloak is in the air, or coming down out of it: no white on its folds yet. */
  aloft?: boolean;
  /** HER GOWN WHERE SHE IS ANYTHING BUT UPRIGHT (her way home): `low`: she is down by the floor and it lies on it round her feet; `slim`: how close it is about her legs (0 as ever, 1); `knee`: it hangs over that knee. */
  skirt?: { low: boolean; slim: number; knee: number };
  /** The scythe has left her hands: it is not drawn. */
  gone?: boolean;
  /** Which scythe it is (art/necro_new_arms.ts); none: her own. `drag`: the way its neck has gone in the last picture (dots). */
  arm?: Arm;
  drag?: V3;
  /** The dragon's bones about her blade (art/necro_new_wheel.ts). */
  bones?: readonly BoneAt[];
  /** Her arms so much longer than as she stands: a shoulder goes up with an arm that is held up. */
  arms?: number;
  /** ONE BLACK BALL, the roll: its middle, how large, and where on it her nape is (degrees, from before her upward). Nothing else of her is seen but the skull, the backbone round it, and the hand on the haft. */
  ball?: { c: V3; r: number; a: number; skull: number } | null;
}
export const HAFT = 89;
/** Standing. `look`: how far her head is turned (degrees to her left): toward whoever sees her, as every hero's is a little; from behind she looks back over her shoulder, and then
 * her shoulders go some of the way with it. The scythe stands as far before her as her arm reaches: so its haft is free of her face from every side. */
export function restPose(look = 0): Pose {
  const b = NB_BODY, back = (Math.max(0, Math.abs(look) - 40) / 40) * Math.sign(look), far = Math.abs(back), x = 21 + 1.6 * far, y = 7 - far, z = 40.5;
  return {
    scythe: { at: [x, y, 0], k: 0, u: [0, 0, 1], b: [1, 0, 0] }, L: z / HAFT, R: null,
    q: { ...standing(b), yaw: 0, twist: -6 + back * 16, bend: -2, faceTurn: look, faceUp: 2, lhIn: 2, lhx: x + 0.2, lhy: y + 0.7, lhz: z, le: 26, rhIn: 0, rhx: 4, rhy: -1, rhz: -22, re: 8 } as Posed,
  };
}

/** THE SCYTHE'S LINES: its haft from its foot to its head, a little bent as real ones are; its blade's back and its edge. `eye`: who looks (for one found: how far its head sits down its haft). */
export function scytheOf(o: Scythe, arm: Arm = '', eye?: V3): { haft: (k: number) => V3; back: (k: number) => V3; edge: (k: number) => V3; flat: V3; ref: V3; plane: (x: number, z: number) => V3 } {
  const u = norm(o.u), e1 = sq(o.b, u), e2 = cross(u, e1), short = (arm && eye ? lowered(arm, u, e1, eye) : 0) / HAFT, h0 = (q: number): V3 => { const k = short ? q - short * sm((q - 0.55) / 0.35) : q; return add(add(mul(e1, -2.4 * Math.sin(k * Math.PI * 1.1) + 5.5 * k), mul(e2, 1.5 * k)), mul(u, k * HAFT)); }, O = o.k === 0 ? o.at : sub(o.at, h0(o.k));
  const haft = (k: number): V3 => add(O, h0(k)), top = haft(1), long = 53, ca = Math.cos(13 * D), sa = Math.sin(13 * D), X = add(mul(e1, ca), mul(e2, sa)), P = (x: number, z: number): V3 => add(top, add(mul(X, x), mul(u, z)));
  const bk = (k: number): [number, number] => [-3.6 + long * k, 1.1 + 7.2 * Math.sin(Math.min(1, k * 1.7) * Math.PI * 0.5) - 30 * (clamp(k - 0.12) / 0.88) ** 2.1];
  const wide = (k: number): number => 13 * (1 - k ** 1.55) * (1 - 0.14 * clamp(1 - k / 0.1)) + 0.2;
  const back = (k: number): V3 => P(...bk(k));
  const edge = (k: number): V3 => { const p = bk(k), q = bk(Math.min(1, k + 0.02)), r = bk(Math.max(0, k - 0.02)), d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, w = wide(k); return P(p[0] + ((q[1] - r[1]) / d) * w, p[1] - ((q[0] - r[0]) / d) * w); };
  const flat = add(mul(e1, -sa), mul(e2, ca));
  if (arm) { const B = BLADES[arm]; return { haft, back: (k) => P(...B.back(k)), edge: (k) => P(...B.edge(k)), flat, ref: e1, plane: P }; }
  return { haft, back, edge, flat, ref: e1, plane: P };
}

// --- THE CLOAK'S DRAWING: four great folds from the shoulders to the ground and beyond; its right half falls before her arm, its left is thrown back --------
// (each point of a ring: where round her at the hem, how far out, and what it is: 1 a fold's side, 2 its crest, which takes the hard light, 0 the black
// between two; -1 the cloak's own edge)
const HEM: readonly (readonly [number, number, number])[] = [
  [-58, 1.08, -1], [-72, 1.16, 1], [-84, 1.14, 1], [-95, 0.82, 0], [-100, 0.8, 0], [-110, 1.08, 1], [-122, 1.2, 2], [-122, 1.2, 1], [-144, 0.82, 0], [-150, 0.8, 0], [-163, 1.1, 1], [-180, 1.22, 2], [-180, 1.22, 1],
  [-203, 0.84, 0], [-209, 0.82, 0], [-222, 1.14, 1], [-238, 1.26, 2], [-238, 1.26, 1], [-260, 0.94, 0], [-266, 0.94, 0], [-280, 1.22, 1], [-292, 1.28, 1], [-318, 1.16, -1],
];
export const HEM_U = (a0: number): number => uOf(a0);
const HEMS = HEM.length, uOf = (a0: number): number => (a0 - HEM[0][0]) / (HEM[HEMS - 1][0] - HEM[0][0]);
/** The middle of her shoulders as she stands: the cloak was drawn from there. */
const SHOULDERS0: V3 = (() => { const s = solve(NB_BODY, restPose().q); return lerp3(s.shoulderL, s.shoulderR, 0.5); })();
/** A place of the drawing: how far down it (0 the shoulders, 1 the hem), where round her at the hem (degrees), how far out. */
function drawn(t: number, a0: number, f0: number, up: number, open: number, top = SHOULDERS0[2]): V3 {
  const aR0 = by(t, [[0, -24], [0.12, -48], [0.5, -70], [1, -58]]), aL = by(t, [[0, -326], [0.12, -276], [0.5, -270], [1, -318]]);
  const aR = open > 0 ? mixn(aR0, by(t, [[0, -34], [0.12, -96], [0.5, -112], [1, -104]]), open) : open < 0 ? mixn(aR0, by(t, [[0, -12], [0.12, -8], [0.5, 8], [1, 14]]), -open) : aR0;
  const a = (aR + uOf(a0) * (aL - aR)) * D, f = 1 + (f0 - 1) * by(t, [[0, 0], [0.12, 0.22], [0.36, 0.55], [1, 1]]);
  const X = by(t, [[0, 4.4], [0.12, 6.6], [0.36, 8.2], [0.68, 11], [1, 16]]), Y = by(t, [[0, 6.6], [0.12, 9.0], [0.36, 10.2], [0.68, 12.2], [1, 16.2]]);
  const back = Math.max(0, -Math.cos(a)) ** 1.5, train = 21 * back * clamp((t - 0.38) / 0.62) ** 2;
  const z = by(t, [[0, top - 3.4], [0.12, top - 7], [0.36, 34], [0.68, 15.6], [0.93, 1.8], [1, 0.4]]);
  return [-1 + Math.cos(a) * X * f - train, Math.sin(a) * Y * f, z + up];
}
/** The net at rest in the drawing (art/necro_new_cloth.ts). */
export const cloakRest = (open = 0): RestAt => (t, u) => drawn(t, HEM[0][0] + u * (HEM[HEMS - 1][0] - HEM[0][0]), 1, 0, open);
const RESTS = new Map<number, V3[][]>();
const restNet = (open: number): V3[][] => { let r = RESTS.get(open); if (!r) { if (RESTS.size > 400) RESTS.clear(); RESTS.set(open, (r = netAt(cloakRest(open)).p)); } return r; };

/** The broad side of the blade: steel that never goes white all over, however it is turned. */
const BROAD = { ramp: STEEL, gain: 1.5, lift: 0.04, whole: 6, steps: [0, 1, 2, 3, 4, 4, 5] };
/** The scythe, laid into a solid. */
export function scytheIn(b: Solid7, sc: ReturnType<typeof scytheOf>, m: { steel: number; broad: number; wood: number; edge: number }, arm: Arm = '', drag?: V3): void {
  const { haft, back, edge: ed } = sc, { steel, broad, wood, edge } = m, K = [0.004, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 0.95];
  b.loft('haft', wood, along(K.map((k) => ({ p: haft(k), x: 1.75, y: 1.75 })), sc.ref, 6, 30), { cap: [true, true] });
  // (iron at its foot and where the blade is let into its head)
  b.loft('shoe', steel, along([{ p: haft(0), x: 1.2, y: 1.2 }, { p: haft(0.02), x: 2.2, y: 2.2 }, { p: haft(0.075), x: 2.2, y: 2.2 }], sc.ref, 6, 30), { cap: [true, true], dk: () => -0.08 });
  b.loft('collar', steel, along([{ p: haft(0.9), x: 2.3, y: 2.3 }, { p: haft(0.92), x: 2.7, y: 2.7 }, { p: haft(0.955), x: 2.6, y: 2.6 }, { p: haft(0.975), x: 1.4, y: 1.4 }], sc.ref, 6, 30), { cap: [true, true] });
  if (arm) { armIn(b, sc, arm, drag); return; }
  const nB = 14, ks = Array.from({ length: nB + 1 }, (_, i) => i / nB), P = (k: number, f: number, y: number): V3 => at3(lerp3(back(k), ed(k), f), sc.flat, y * (1 - k * 0.7));
  for (const S of [1, -1]) {
    b.loft(`spine${S}`, steel, ks.map((k) => [P(k, 0, 0), P(k, 0.04, S * 1.5), P(k, 0.24, S * 1.3)]), { open: true, dk: () => 0.02 });
    b.loft(`blade${S}`, broad, ks.map((k) => [P(k, 0.24, S * 1.0), P(k, 0.66, S * 0.8)]), { open: true, dk: () => -0.1 });
    b.loft(`bevel${S}`, steel, ks.map((k) => [P(k, 0.66, S * 0.8), P(k, 0.93, S * 0.2)]), { open: true, dk: () => 0.16 });
    b.loft(`edge${S}`, edge, ks.map((k) => [P(k, 0.9, S * 0.3), P(k, 1.0, 0)]), { open: true });
  }
  b.glows.push({ a: ed(0.05), b: ed(0.5), r: 9, k: 0.8 }, { a: ed(0.5), b: ed(1), r: 9, k: 0.8 });
}
export const SCYTHE_STUFFS = (b: Solid7, arm: Arm = ''): { steel: number; broad: number; wood: number; edge: number } => ({
  steel: b.stuff({ ramp: ironOf(arm), gain: 1.5, lift: 0.04, whole: 6, steps: [0, 1, 2, 3, 4, 5, 6] }), broad: b.stuff(BROAD), wood: b.stuff({ ramp: haftOf(arm), gain: 1.3, lift: 0.05, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 8 }),
  edge: b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.7, paint: (_u, _v, t) => 4 - t }),
});
/** ROLLED UP: her head at the ball's rim, before her nape, her brow the way it rolls; her left shoulder at its left end. */
const ON_BALL = 46;
function balled(s: Skeleton, o: { c: V3; r: number; a: number; skull: number }): Skeleton {
  const a = (o.a - ON_BALL) * D, out: V3 = [Math.cos(a), 0, Math.sin(a)], f: V3 = [Math.sin(a), 0, -Math.cos(a)], l: V3 = [0, 1, 0];
  return { ...s, face: [f, l, out] as Skeleton['face'], head: at3(o.c, out, o.r - 9 - 7 * (1 - o.skull), f, -2), chest: [f, l, out] as Skeleton['chest'], shoulderL: at3(o.c, l, o.r * 0.55), neck: at3(o.c, out, o.r * 0.6) };
}

/** HER, as a solid. */
export function solidOf(p: Pose = restPose(), eye: V3 = [1, 0, 0.5]): { b: Solid7; s: Skeleton } {
  const b = new Solid7(), B = bodyOf(p), s0 = solve(B, p.q), ball = p.ball ?? null, s = ball ? balled(s0, ball) : s0;
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  // --- the stuffs ---
  // (flying, its broad sides turn to the light: they stay black and plum; only the back of a fold is white. `flown`: how far it is from the way it hangs)
  const flown = p.net ? clamp((p.net.p.reduce((q, r, i) => (i < 2 ? q : q + r.reduce((w, v, c) => w + len(sub(v, restNet(p.open ?? 0)[i][c])), 0)), 0) / 72 - 4 - 0.6 * len([p.q.px, p.q.py, 0])) / 10) : 0;
  const cloak = b.stuff({ ramp: CLOAK, gain: 1.45, lift: -0.3 - 0.06 * flown, steps: [0, 1, 2, 3, 4, 5, 6], whole: 9, ...(flown > 0.25 || p.aloft ? { paint: (_u: number, v: number, t: number) => (HEM[HEMS - 2 - Math.min(HEMS - 2, Math.floor(v * (HEMS - 1)))][2] === 2 ? Math.min(0, 5 - t) : Math.min(0, 4 - t)) } : {}) });
  const lining = b.stuff({ ramp: WINE, gain: 1.35, lift: 0.12, steps: [0, 1, 2, 3, 3, 4, 4], whole: 8 });
  const lapel = b.stuff({ ramp: WINE, gain: 1.4, lift: -0.07, steps: [0, 1, 2, 3, 4, 4, 4], whole: 9 });
  const gown = b.stuff({ ramp: GOWN, gain: 1.35, lift: -0.06, steps: [0, 1, 2, 3, 3, 4, 4], whole: 14 });
  const sleeve = b.stuff({ ramp: GOWN, gain: 1.2, lift: -0.17, steps: [0, 1, 1, 2, 3, 4, 4], whole: 6 });
  const fur = b.stuff({ ramp: FUR, gain: 1.55, lift: -0.16, steps: [1, 1, 2, 3, 4, 5, 5], whole: 7 });
  const fur2 = b.stuff({ ramp: FUR, gain: 1.6, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], whole: 7 });
  const bone = b.stuff({ ramp: BONE, gain: 1.45, lift: -0.1, steps: [1, 1, 2, 3, 4, 5, 6], whole: 5, edge: true });
  const horn = b.stuff({ ramp: BONE, gain: 1.5, lift: -0.15, steps: [1, 1, 2, 3, 4, 5, 6], whole: 6, edge: true });
  const joint = b.stuff({ ramp: BONE, gain: 1.2, lift: -0.2, least: 1, steps: [1, 1, 1, 2, 2, 2, 2] });
  const claw = b.stuff({ ramp: BONE, gain: 1.3, lift: 0.02, least: 3, steps: [3, 3, 3, 4, 5, 5, 6], whole: 4 });
  const spine = b.stuff({ ramp: BONE, gain: 1.5, lift: -0.08, least: 1, steps: [1, 1, 2, 3, 4, 5, 5], whole: 4 });
  const hollow = b.stuff({ ramp: HOLLOW, gain: 0.8, lift: -0.2, takes: 0.4, whole: 4 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.06, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 3, takes: 0.6 });
  const face = b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.22, least: 2, whole: 3, takes: 0.35 });
  const throat = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.02, least: 1, whole: 5 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: -0.16, steps: [0, 0, 2, 2, 4, 4, 5], whole: 6 });
  const steel = b.stuff({ ramp: ironOf(p.arm ?? ''), gain: 1.5, lift: 0.04, whole: 6, steps: [0, 1, 2, 3, 4, 5, 6] });
  const broad = b.stuff(BROAD);
  const wood = b.stuff({ ramp: haftOf(p.arm ?? ''), gain: 1.3, lift: 0.05, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 8 });
  const edge = b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.7, paint: (_u, _v, t) => 4 - t });
  const flat = (r: typeof HAIR, tone: number, glows = false): number => b.stuff({ ramp: r, takes: 0, glows, bold: 1.7, paint: (_u, _v, t) => tone - t });
  const ink = flat(INK, 0), browInk = b.stuff({ ramp: INK, takes: 0, bold: 2.6, paint: (_u, _v, t) => -t }), lips = flat(LIPS, 2), lips2 = flat(LIPS, 3), iris = flat(CYAN, 4, true), shade = flat(SKIN, 2);

  // (her own upright: as good as straight up while she stands; where she is thrown or lies, her chest's)
  const tilt = Math.acos(clamp(cu[2], -1, 1)) / D, up: V3 = tilt < 14 ? [0, 0, 1] : norm(lerp3([0, 0, 1], cu, sm((tilt - 14) / 22))), level = (v: V3): V3 => norm(sub(v, mul(up, dot(v, up))));
  // --- THE GOWN: close to the waist, then straight down, a few long folds; it only touches the ground ----------------------------------------------
  if (ball) b.ball('gown', cloak, ball.c, [ball.r - 2.2, 0, 0], [0, ball.r - 2.2, 0], [0, 0, ball.r - 2.2], 6, 10, -0.2);
  else {
    // (one long edge down the front of it: a broad side in the light and a dark one, from the breast to the ground; the rest is under the cloak)
    const A = [-164, -122, -82, -16, 44, 88, 128, 164, 180], G = [0, 0.6, 0.4, 0.8, 0.4, 0.4, 0.6, 0, 0], g0 = lerp3(s.hipL, s.hipR, 0.5);
    const row = (c: V3, fx: V3, fy: V3, rx: number, ry: number, k: number, wide = 0): V3[] => A.map((a, i) => { const q = at3(c, fx, Math.cos(a * D) * rx * (1 + k * G[i]), fy, Math.sin(a * D) * ry * (1 + k * G[i])); if (!wide) return q; const o = sub(q, c), n = norm(o); return add(q, mul(feet, wide * (dot(n, feet) / (dot(feet, feet) || 1)))); });
    // (under her hips it hangs to her feet, wherever they are, and is as wide as they stand apart)
    const m = lerp3(s.ankleL, s.ankleR, 0.5), far = len(sub(g0, m)), dn = norm(sub(m, g0), [0, 0, -1]), K9 = p.skirt, upright = dn[2] < -0.72 || !!K9?.low, F = K9?.low ? norm([hf[0], hf[1], 0]) : upright ? level(hf) : sq(hf, dn), Lf = K9?.low ? norm(cross([0, 0, 1], F)) : upright ? level(hl) : sq(hl, dn), half = K9?.low ? ([(s.ankleL[0] - s.ankleR[0]) / 2, (s.ankleL[1] - s.ankleR[1]) / 2, 0] as V3) : mul(sub(s.ankleL, s.ankleR), 0.5), hw = len(half), feet = hw > 4.4 ? mul(half, (hw - 4.4) / hw) : ([0, 0, 0] as V3);
    const g = (z: number, x: number, y: number): V3 => (upright ? at3([mixn(m[0], g0[0], clamp((z - 2.4) / (g0[2] - m[2]))), mixn(m[1], g0[1], clamp((z - 2.4) / (g0[2] - m[2]))), z], F, x, Lf, y) : at3(lerp3(m, g0, clamp((z - 2.4) / Math.max(8, far), -0.1, 1)), F, x, Lf, y, dn, 0)), low = K9?.low ? Math.max(0.3, Math.min(s.ankleL[2], s.ankleR[2]) - 2.2) : upright ? 0.3 : Math.max(0.3, m[2] - 2.2);
    // (down by the floor her gown's folds are as low as her hips are; over a knee that is up it stands out; in the air it is close about her)
    const zk = K9?.low ? clamp((s.pelvis[2] - low - 1.2) / 34, 0.12, 1) : 1, z1 = K9?.low ? low + 25 * zk : 25, z2 = K9?.low ? low + 12 * zk : 12, sl = 1 - 0.75 * (K9?.slim ?? 0), kn = K9?.knee ? K9.knee : 0, kd: V3 = [s.kneeR[0] - g0[0], s.kneeR[1] - g0[1], 0], kl = len(kd), kw = norm(kd, F);
    const over = (r: V3[], c: V3, far2: number): V3[] => (kn ? r.map((q) => { const o = norm(sub(q, c)), t = Math.max(0, dot(o, kw)) ** 1.6; return add(q, mul(kw, Math.max(0, kl + 3 - 6) * far2 * kn * t)); }) : r);
    b.loft('gown', gown, [
      row(at3(s.neck, cu, -2.2, cf, 0.2), cf, cl, 3.4, 4.8, 0), row(at3(s.neck, cu, -4.8, cf, 0.8), cf, cl, 4.8, 6.2, 0), row(at3(s.ribs, cu, 0.2, cf, 0.4), cf, cl, 4.2, 5.0, 0),
      row(at3(s.waist, hu, 0.6), hf, hl, 3.2, 3.8, 0), row(at3(s.pelvis, hu, 0.6), hf, hl, 4.8, 6.0, 0.02),
      over(row(g(z1, 0.2, 0), F, Lf, 5.8 * sl, 7.0 * sl, 0.05, 0.36), g(z1, 0.2, 0), 1), over(row(g(z2, 1.0, 0.4), F, Lf, 8.6 * sl, 10.6 * sl, 0.1, 0.72), g(z2, 1.0, 0.4), 0.8), row(g(low, 1.5, 1.0), F, Lf, 11.2 * sl, 14.6 * sl, 0.12, 1),
    ], { dk: (_i, j) => (j === 2 ? 0.02 : j === 3 ? -0.06 : -0.1) });
    if (p.shoes) for (const [S, an, to] of [['L', s.ankleL, s.toeL], ['R', s.ankleR, s.toeR]] as const) b.loft(`shoe${S}`, sleeve, along([{ p: at3(an, norm(sub(an, to)), 1.6), x: 1.8, y: 1.6 }, { p: an, x: 2.4, y: 2.0 }, { p: lerp3(an, to, 0.6), x: 1.9, y: 1.6 }, { p: at3(to, norm(sub(to, an)), 2), x: 0.4, y: 0.4 }], up, 6), { cap: [true, true] });
  }

  const shade2 = dot(eye, hf) > 0.3 && dot(eye, hl) > 0.3, open = p.open ?? 0, NET = p.net ? p.net.p : null, REST = NET ? restNet(open) : null;
  {
    const T = [0, 0.05, 0.12, 0.2, 0.3, 0.42, 0.55, 0.68, 0.8, 0.92, 1], n = HEMS, top0 = lerp3(s.shoulderL, s.shoulderR, 0.5)[2];
    const at = (t: number, a0: number, f0: number, u0 = 0): V3 => (NET ? laid(drawn(t, a0, f0, u0, open), t, uOf(a0), REST as V3[][], NET) : drawn(t, a0, f0, u0, open, top0));
    // (the light on a fold's back is a long leaf: nothing at the shoulder, broad at the knee, narrower at the ground)
    const leaf = (t: number): number => by(t, [[0.12, 0.2], [0.42, 6], [0.68, 11], [0.92, 9], [1, 6]]);
    b.loft('cloak', cloak, T.map((t) => HEM.map(([a, f], j) => at(t, j && HEM[j - 1][2] === 2 ? a - leaf(t) : a, f)).reverse()), { open: true, back: lining, dk: (i, j0) => {
      const j = n - 2 - j0, a = HEM[j][2], c = HEM[j + 1][2];
      if (shade2 && j >= 16) return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0.2, -0.3, 0.02, 0.34, 0.1][j];
      return a === 0 && c === 0 ? -0.3 : a === 2 ? (T[i] < 0.28 ? 0.02 : j === 6 ? (T[i] > 0.9 ? 0.2 : 0.34) : j === 16 ? 0.02 : 0.21) : a === 1 && c === 2 ? 0.02 : -0.05;
    } });
    // THE DRAGON'S BACKBONE, sewn down the middle of it, from under the fur to the end of the train: broad bones, each with its own spur, and the long last one
    {
      const path = Array.from({ length: 81 }, (_, i) => at(mixn(0.1, 1, i / 80), -181, 1.24)), cum = [0], N0 = 9;
      for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + len(sub(path[i], path[i - 1])));
      const all = cum[80], P = (d: number): V3 => { let i = 1; while (i < 80 && cum[i] < d) i++; return lerp3(path[i - 1], path[i], clamp((d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), 0, 9)); };
      const LONG = Array.from({ length: N0 }, (_, k) => mixn(1.12, 0.88, k / (N0 - 1))), sum = LONG.reduce((a, c) => a + c, 0) + 1.5, one = all / sum;
      let d = 0;
      for (let k = 0; k <= N0; k++) {
        const last = k === N0, q = d / all, l = (last ? 1.6 : LONG[k]) * one, w = mixn(5.6, 3.2, q), h = mixn(3.6, 2.2, q), c = P(d), T0 = norm(sub(P(d + l * 0.9), P(d)), [0, 0, -1]);
        const W0 = NET ? waysOn(NET, clamp(mixn(0.1, 1, (d + l * 0.4) / all)), COLS[4]) : null, S0 = sq(W0 ? W0[1] : [0, 1, 0], T0), n0 = cross(T0, S0), nn = (W0 ? -dot(n0, W0[2]) : n0[2] + (n0[0] < 0 ? 0.6 : -0.6)) < 0 ? mul(n0, -1) : n0;
        const R = (a: number, ww: number, hh: number, down = 0): V3[] => [at3(c, T0, (a + down) * l, S0, -ww * w, nn, 0.2), at3(c, T0, a * l, S0, -ww * w * 0.4, nn, hh * h * 0.62 + 0.3), at3(c, T0, a * l, nn, hh * h + 0.4), at3(c, T0, a * l, S0, ww * w * 0.4, nn, hh * h * 0.62 + 0.3), at3(c, T0, (a + down) * l, S0, ww * w, nn, 0.2)];
        if (k) b.loft(`joint${k}`, joint, [R(-0.12, 0.5, 0.5), R(0.22, 0.5, 0.5)], { open: true });
        b.loft(`bone${k}`, spine, last ? [R(0, 0.5, 0.6), R(0.2, 1, 1), R(0.6, 0.6, 0.7), R(1, 0.05, 0.1)] : [R(0.2, 0.62, 0.7), R(0.4, 0.94, 0.95, 0.02), R(0.72, 1, 1.0, 0.08), R(0.78, 0.46, 1.1), R(0.98, 0.16, 1.15)], { open: true, dk: (_i, n) => (n === 0 ? -0.1 : n === 3 ? -0.16 : n === 1 ? 0.06 : -0.02) });
        d += l;
      }
    }
    // (its front edge turned over, a hand broad, so that its inside is seen from the throat to the ground)
    const L = [0.08, 0.2, 0.3, 0.42, 0.55, 0.68, 0.8, 0.92, 1], w = (t: number): number => by(t, [[0.08, 8], [0.42, 21], [0.8, 20], [1, 15]]);
    if (!ball) b.loft('lapel', lapel, L.map((t) => [at(t, HEM[0][0] + 1, 1.02), at(t, HEM[0][0] - w(t) * 0.4, 1.36), at(t, HEM[0][0] - w(t), 1.3)]).map((r) => [...r].reverse()), { open: true, back: cloak, dk: (_i, j) => (j ? 0.02 : -0.12) });
    // HER RIGHT HAND holds that edge at her breast: four fingers over it from within
    if (p.R === null && !p.rFree && !ball) {
      const E = (h: number): { p: V3; n: V3; w: V3 } => { const k = 0.4 + h * 0.032, p = at(k, HEM[0][0] + 1, 1.02), q = at(k, HEM[0][0] - w(k), 1.3), u2 = norm(sub(at(k - 0.02, HEM[0][0], 1.02), at(k + 0.02, HEM[0][0], 1.02))), way = sq(sub(q, p), u2), n = cross(u2, way); return { p, n: dot(n, sub(p, s.pelvis)) < 0 ? mul(n, -1) : n, w: way }; };
      for (let i = 0; i < 4; i++) {
        const { p, n, w: way } = E(i - 1.5), L2 = [4.8, 6.0, 5.8, 4.4][i];
        b.loft(`over${i}`, skin, along([{ p: at3(p, n, -1.4, way, 1.0), x: 0.9, y: 0.9 }, { p: at3(p, n, 0.8, way, -1.4), x: 1.0, y: 1.0 }, { p: at3(p, n, 2.9, way, 0.6), x: 1.0, y: 1.05 }, { p: at3(p, n, 3.4, way, L2 * 0.6), x: 0.95, y: 0.95 }, { p: at3(p, n, 2.8, way, L2), x: 0.6, y: 0.6 }], norm(cross(n, way)), 4, 45), { cap: [true, true], dk: (_q, m) => (m === 0 || m === 3 ? 0.12 : -0.2) });
      }
    }
  }

  // --- THE FUR: a mane of broad tufts, two rows of them over a roll, open before her throat ------------------------------------------------------------
  if (!ball) {
    const c = at3(s.neck, cu, -4.8, cf, -0.8), fore = (deg: number): number => Math.max(0, Math.cos(deg * D)) ** 1.6;
    const P = (deg: number, r: number, z: number): V3 => at3(c, cf, Math.cos(deg * D) * r * (0.84 - 0.1 * fore(deg)), cl, Math.sin(deg * D) * r, up, z + 1.8 * Math.max(0, -Math.cos(deg * D)) - 5.6 * fore(deg));
    const A = Array.from({ length: 23 }, (_, j) => -12 - (j / 22) * 336);
    b.loft('roll', fur, [A.map((a) => P(a, 5.2 - 2.4 * (1 - fore(a)), 1.4 + 3.8 * (1 - fore(a)))), A.map((a) => P(a, 6.6, 3.8 - 0.8 * fore(a))), A.map((a) => P(a, 9.2, 0.8)), A.map((a) => P(a, 10, -3.4))], { open: true, dk: () => -0.1 });
    const tuft = (name: string, deg: number, r: number, z: number, long: number, w: number, thick: number, out: number, dk = 0, m = fur): void => {
      const o = level(add(mul(cf, Math.cos(deg * D) * 0.9), mul(cl, Math.sin(deg * D)))), a: V3 = norm(cross(up, o)), d = norm(add(mul(o, out + 0.1 * (p.fluff ?? 0)), mul(up, -1))), nn = cross(a, d), p0 = P(deg, r + 0.35 * (p.fluff ?? 0), z);
      const n0 = dot(nn, o) < 0 ? mul(nn, -1) : nn, R = (k: number, ww: number, t: number, sway = 0): V3[] => [at3(p0, d, long * k, a, -ww * w + sway, n0, 0), at3(p0, d, long * k, a, sway * 0.6, n0, t * thick), at3(p0, d, long * k, a, ww * w + sway, n0, 0)];
      b.loft(name, m, [R(-0.1, 0.6, 0.6), R(0.32, 1, 1), R(0.74, 0.62, 0.7, w * 0.16), R(1, 0.06, 0.1, w * 0.36)], { open: true, dk: () => dk });
    };
    for (let i = 0; i < 11; i++) tuft(`low${i}`, -16 - i * 32.8, i > 7 ? 11 : 10, -1.4, [7.6, 9.6, 11.4, 9.4, 11.6, 9.4, 11.4, 9.4, 11, 9.6, 7.6][i], 4.3, 3.0, i > 7 ? 0.5 : i === 2 || i === 4 ? 0.48 : 0.36, i % 2 ? -0.08 : 0.03, i > 7 ? fur2 : fur);
    for (let i = 0; i < 9; i++) tuft(`up${i}`, -28 - i * 38, 7.2, 2.6, 7.6 + ((i + 1) % 2) * 1.6, 4.2, 2.9, 0.9, i % 2 ? 0.03 : -0.07, i > 6 ? fur2 : fur);
  }

  // --- HER ARMS, out from under the fur to the scythe, or free; her right one is under the cloak while that hand holds its edge -------------------------------
  const which = p.arm ?? '', sc = scytheOf(p.scythe, which, eye);
  const arm = (S: 'L' | 'R'): void => {
    const L1 = S === 'L', on = L1 ? p.L : p.R, free = L1 ? p.lFree : p.rFree;
    if (on === null && !free) return;
    const sh = L1 ? s.shoulderL : s.shoulderR, el = L1 ? s.elbowL : s.elbowR, hd = L1 ? s.handL : s.handR, ud = norm(sub(el, sh)), fd = norm(sub(hd, el)), ref: V3 = sq([0, 0, 1], fd), n = L1 ? '' : 'R', turn = L1 ? 1 : -1;
    b.loft(`sleeve${n}`, sleeve, along([{ p: at3(sh, ud, 1.5), x: 2.6, y: 2.6 }, { p: lerp3(sh, el, 0.6), x: 2.4, y: 2.4 }, { p: el, x: 2.3, y: 2.3 }, { p: lerp3(el, hd, 0.5), x: 2.0, y: 2.0 }, { p: at3(hd, fd, -2.4), x: 1.8, y: 1.8 }], ref, 6), { cap: [true, true] });
    if (on !== null) {
      // (her fist closed round the haft: the back of the hand outward, the fingers round before it with their ends on the inner side, the thumb over them)
      const h0 = sc.haft(on), upw = norm(sub(sc.haft(on + 0.05), h0)), to = sq(sub(h0, el), upw), side = mul(cross(upw, to), turn);
      const Q = (deg: number, r: number, h: number): V3 => at3(h0, to, -Math.cos(deg * D) * r, side, Math.sin(deg * D) * r, upw, h);
      b.loft(`hand${n}`, skin, along([{ p: at3(hd, fd, -3), x: 1.5, y: 1.3 }, { p: Q(16, 3.4, 0.2), x: 2.7, y: 1.3 }, { p: Q(62, 3.3, 0), x: 3.2, y: 1.1 }, { p: Q(96, 3.0, 0), x: 3.3, y: 0.9 }], upw, 6), { cap: [true, true] });
      for (let i = 0; i < 4; i++) {
        const h = 2.65 - i * 1.78;
        b.loft(`finger${n}${i}`, skin, along([84, 128, 172, 214, 252].map((d, k) => ({ p: Q(d, 3.0 - k * 0.12 + (i === 1 || i === 2 ? 0.15 : 0), h - k * 0.1), x: 1.0 - k * 0.06, y: 1.0 })), upw, 4, 45), { cap: [true, true], dk: () => [0.1, -0.02, 0.06, -0.06][i] });
      }
      b.loft(`thumb${n}`, skin, along([-6, -48, -88].map((d, k) => ({ p: Q(d, 3.0, 3.0 + k * 0.5), x: 1.1 - k * 0.12, y: 1.1 })), upw, 4, 45), { cap: [true, true], dk: () => 0.04 });
    } else if (free) {
      // (an open hand: long fingers together, the thumb off)
      const two = !!free.two, d = norm(free.dir, fd), pm = sq(free.palm, d), sd = mul(cross(pm, d), turn), Q = (x: number, y: number, z = 0): V3 => at3(hd, d, x, sd, y, pm, z);
      b.loft(`hand${n}`, skin, along([{ p: at3(hd, fd, -3), x: 1.4, y: 1.4 }, { p: Q(-0.4, 0), x: 1.2, y: 2.0 }, { p: Q(3.0, 0.1), x: 1.1, y: 2.7 }], pm, 6), { cap: [true, true] });
      for (let i = 0; i < 4; i++) { const y = 2.0 - i * 1.35, l = [4.6, 5.8, 5.6, 4.4][i] * (two ? 1.15 : 1); if (two && i > 1) { b.loft(`finger${n}${i}`, skin, along([{ p: Q(2.4, y), x: 1.0, y: 0.95 }, { p: Q(3.6, y, 1.2), x: 1.0, y: 0.95 }, { p: Q(2.2, y, 2.4), x: 0.8, y: 0.8 }], pm, 4, 45), { cap: [true, true], dk: () => -0.1 }); continue; } b.loft(`finger${n}${i}`, skin, along([{ p: Q(2.6, y), x: 0.95, y: 0.85 }, { p: Q(2.6 + l * 0.55, y * 1.12, 0.1), x: 0.9, y: 0.8 }, { p: Q(2.6 + l, y * 1.2, 0.9), x: 0.5, y: 0.5 }], pm, 4, 45), { cap: [true, true], dk: () => [0.06, -0.06, 0.02, -0.08][i] }); }
      b.loft(`thumb${n}`, skin, along([{ p: Q(0.6, 2.2), x: 1.0, y: 0.95 }, { p: Q(2.4, 3.9, 0.5), x: 0.9, y: 0.85 }, { p: Q(4.2, 4.6, 1.1), x: 0.5, y: 0.5 }], pm, 4, 45), { cap: [true, true], dk: () => 0.04 });
    }
  };
  arm('L');
  if (!ball) arm('R');

  // --- THE SCYTHE, and her dead on it ------------------------------------------------------------------------------------------------------------------
  if (!p.gone) scytheIn(b, sc, { steel, broad, wood, edge }, which, p.drag);
  if (p.bones?.length) { const st = boneStuffs(b); for (const q of p.bones) drawBone(b, q, st); if (which && !p.gone) linkIn(b, sc, which, p.bones, st); }

  // --- HER HEAD ----------------------------------------------------------------------------------------------------------------------------------------
  const [f, l, u] = s.face, hc = s.head, K = 0.93;
  const H = (x: number, y: number, z: number): V3 => at3(hc, f, x * K, l, y * K, u, z * K);
  if (!ball) {
    b.loft('neck', throat, along([{ p: at3(s.neck, cu, -2.6, cf, 0.4), x: 2.5, y: 2.7 }, { p: lerp3(s.neck, s.skull, 0.5), x: 2.0, y: 2.1 }, { p: at3(s.skull, u, 1.4, f, 0.2), x: 2.2, y: 2.2 }], cf, 8, 22.5), {});
    b.loft('breast', skin, [[at3(s.neck, cl, 2.4, cf, 1.8, cu, 1), at3(s.neck, cf, 2.7, cu, 1), at3(s.neck, cl, -2.4, cf, 1.8, cu, 1)], [at3(s.neck, cl, 3.2, cf, 3.4, cu, -2.4), at3(s.neck, cf, 4.5, cu, -2.4), at3(s.neck, cl, -3.2, cf, 3.4, cu, -2.4)], [at3(s.neck, cl, 1.8, cf, 5.2, cu, -5.2), at3(s.neck, cf, 5.8, cu, -6.2), at3(s.neck, cl, -1.8, cf, 5.2, cu, -5.2)]], { open: true });
    if (dot(cf, eye) > -0.2) b.loft('clasp', claw, along([-1, -0.62, 0, 0.62, 1].map((k) => ({ p: at3(s.neck, cl, k * (k < 0 ? 3.4 : 4.3), cf, 11.4 - (k < 0 ? 0.6 : 1.6) * k * k, cu, -9.4 + 3.2 * k * k), x: Math.abs(k) === 1 ? 0.5 : 1.9 - 0.5 * Math.abs(k), y: Math.abs(k) === 1 ? 0.5 : 1.3 })), cu, 5), { cap: [true, true], dk: () => 0.1 });
    // (chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its ear)
    const Z = [[-8.6, 5.3, 1.1, 4.0, 1.7, 1.5, 2.0], [-6.6, 6.0, 1.8, 3.8, 3.3, 0.2, 4.2], [-3.6, 6.3, 2.3, 3.6, 4.6, -0.6, 5.2], [-0.6, 6.0, 2.7, 3.6, 5.6, -0.8, 5.7], [2.4, 5.9, 3.0, 3.6, 5.4, -0.8, 5.7], [5.6, 5.5, 2.8, 3.2, 4.8, -0.8, 5.4], [7.2, 4.6, 2.2, 2.6, 3.8, -0.8, 4.6]];
    b.loft('face', face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [H(xe, we, z), H(xc, wc, z), H(xf, wf, z), H(xf, -wf, z), H(xc, -wc, z), H(xe, -we, z)]), { open: true, dk: (i, j) => (i < 2 && (j === 1 || j === 3) ? -0.1 : 0) - (i < 1 ? 0.1 : 0) });
    b.tri('face', face, H(1.5, 2.0, -8.6), H(5.3, 0, -8.7), H(1.5, -2.0, -8.6), -0.3);
    b.tri('nose', face, H(6.3, 0.5, 2.6), H(8.0, 0, -2.0), H(6.3, 1.3, -2.5), 0.05);
    b.tri('nose', shade, H(6.3, -0.5, 2.6), H(8.0, 0, -2.0), H(6.3, -1.3, -2.5));
    b.tri('nose', shade, H(6.3, 1.3, -2.5), H(8.0, 0, -2.0), H(6.3, -1.3, -2.5));
    for (const S of [1, -1]) {
      const seen = dot(mul(l, S), eye), far = seen < -0.3, q = (y: number, z: number, o = 0.35): V3 => H((y < 3 ? 6.0 : 6.0 - (y - 3) * 0.95) + o, S * y, z);
      if (seen < -0.62) continue;
      if ((p.lids ?? 0) > 0.5) { b.loft('eye', ink, [[q(0.9, -0.5), q(0.9, 0.4)], [q(2.6, -1.1), q(2.6, -0.1)], far ? [q(3.6, -0.6), q(3.6, 0.3)] : [q(5.0, -0.2), q(5.0, 0.6)]], { open: true }); b.quad('brow', browInk, q(1.2, 3.4), q(far ? 3.2 : 5.0, far ? 4.3 : 5.0), q(far ? 3.2 : 5.1, far ? 5.3 : 5.9), q(1.2, 4.4)); continue; }
      b.loft('eye', ink, [[q(0.9, -0.1), q(0.9, 1.1)], [q(2.6, -0.8), q(2.6, 2.2)], far ? [q(3.6, 0.2), q(3.6, 2.5)] : [q(4.9, 0.8), q(5.4, 2.8)]], { open: true });
      b.quad('iris', iris, q(far ? 1.6 : 2.0, 0.1, 0.8), q(far ? 2.5 : 4.0, 0.1, 0.8), q(far ? 2.5 : 4.0, 1.05, 0.8), q(far ? 1.6 : 2.0, 1.05, 0.8));
      b.quad('brow', browInk, q(1.2, 3.4), q(far ? 3.2 : 5.0, far ? 4.3 : 5.0), q(far ? 3.2 : 5.1, far ? 5.3 : 5.9), q(1.2, 4.4));
    }
    b.quad('lips', lips, H(6.6, 2.3, -5.0), H(7.0, 0, -4.4), H(7.0, 0, -5.4), H(6.6, 2.2, -5.4));
    b.quad('lips', lips, H(6.6, -2.3, -5.0), H(6.6, -2.2, -5.4), H(7.0, 0, -5.4), H(7.0, 0, -4.4));
    b.quad('lips', lips2, H(6.6, 1.5, -5.4), H(6.6, -1.5, -5.4), H(6.6, -0.9, -6.4), H(6.6, 0.9, -6.4));
  }

  // THE HAIR: black, smooth, beside her face and down behind her neck into the fur
  if (!ball) {
    const Hr = (z: number, fr: number, bk: number, w: number, o2 = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, cx = Math.cos(a); return H(o2 + (cx > 0 ? cx * fr : cx * bk), Math.sin(a) * w, z); });
    b.loft('hair', hair, [Hr(-21, 0.6, 4.2, 5.6, -3.6), Hr(-8, 0.4, 5.2, 5.4, -2.6), Hr(-2.6, 0.5, 6.2, 6.2, -1.2), Hr(1.5, 0.9, 7.0, 6.6, -0.6), Hr(5.0, 3.2, 7.0, 6.2), Hr(6.9, 5.6, 6.2, 5.6), Hr(8.8, 3.6, 4.6, 4.0)], { cap: [true, true] });
    const over = at3(s.neck, cu, -4.8, cf, -0.8);
    for (const S of [1, -1]) {
      const Q = (deg: number, r: number, z: number): V3 => at3(over, cf, Math.cos(deg * D) * r, cl, S * Math.sin(deg * D) * r, up, z);
      b.loft(`lock${S}`, hair, along([{ p: H(1.6, S * 6.0, 4.6), x: 1.2, y: 1.4 }, { p: H(0.4, S * 6.6, -2), x: 1.5, y: 2.0 }, { p: H(-0.8, S * 6.0, -9), x: 2.2, y: 3.0 }, { p: Q(42, 7.2, 3.6), x: 2.0, y: 3.0 }, { p: Q(33, 11.8, -1.6), x: 1.4, y: 2.2 }, { p: Q(30, 13.2, -7.4), x: 1.1, y: 1.6 }, { p: Q(26, 13.0, -12), x: 0.4, y: 0.4 }], cf, 6, 30), { cap: [true, true] });
    }
  }

  // THE FIRST BONES OF ITS NECK, over her hair into the fur
  if (!ball) for (let k = 0; k < 3; k++) {
    const c = [H(-7.0, 0, 1.0), H(-7.3, 0, -4.6), H(-7.6, 0, -10.2)][k], T0 = norm(sub(mul(sub(f, mul(up, dot(f, up))), -0.22), up)), nn = sq(mul(f, -1), T0), w = 3.4 + k * 0.4;
    const R = (a: number, ww: number, hh: number): V3[] => [at3(c, T0, a * 5, l, -ww * w, nn, 0.1), at3(c, T0, a * 5, nn, hh * 2.2 + 0.2), at3(c, T0, a * 5, l, ww * w, nn, 0.1)];
    b.loft(`nape${k}`, spine, [R(0.04, 0.42, 0.45), R(0.36, 1, 0.8), R(0.66, 0.66, 1.05), R(0.98, 0.1, 1.15)], { open: true });
  }

  // --- THE DRAGON'S SKULL, her crown: snout, fangs, the dark holes of its eyes; two horns out and back from its brows ---------------------------------
  if (!ball || ball.skull > 0) {
    // (knocked askew it turns on her head: `skull`)
    const ask = p.skull, w3 = (v: V3): V3 => (ask ? about(about(about(v, l, -ask.pitch), f, ask.roll), u, ask.yaw) : v), pitch = 12 * D, l3 = w3(l), F = w3(norm(add(mul(f, Math.cos(pitch)), mul(u, Math.sin(pitch))))), U = norm(cross(F, l3)), O = add(at3(hc, u, 5 + (ask?.up ?? 0)), w3(at3([0, 0, 0], f, -0.6, u, 3.4)));
    const P = (x: number, y: number, z: number): V3 => at3(O, F, x, l3, y, U, z);
    // (from its nape to its beak: half as wide as it is at its lower edge and how high that lies, at the cheek, and along the roof; the ridge down its middle)
    const ST: readonly (readonly number[])[] = [
      [-9.4, 3.4, -1.6, 4.6, 0.6, 2.2, 4.8, 5.2], [-5, 6.0, -2.4, 7.4, 0.6, 3.2, 7.4, 8.0], [-0.6, 6.4, -1.6, 7.8, 0.9, 3.0, 8.4, 8.8], [4.2, 5.0, -0.4, 6.2, 1.4, 2.2, 7.0, 7.4],
      [8.4, 3.8, 0.2, 4.6, 1.6, 1.7, 5.4, 5.8], [12.4, 3.3, 0.2, 4.0, 1.6, 1.5, 4.8, 5.2], [15.4, 3.2, 0, 3.9, 1.7, 1.5, 5.4, 5.8], [17.8, 2.2, -1.2, 2.7, 0.6, 1.0, 4.0, 4.2], [19.2, 0.8, -3.4, 1.1, -1.8, 0.5, 1.4, 1.4],
    ];
    b.loft('skull', bone, ST.map(([x, wb, zb, ws, zs, wt, zt, zr]) => [P(x, wb, zb), P(x, ws, zs), P(x, wt, zt), P(x, 0, zr), P(x, -wt, zt), P(x, -ws, zs), P(x, -wb, zb)]), { cap: [true, true], dk: (_i, j) => (j === 6 ? -0.25 : j === 0 || j === 5 ? -0.06 : 0) });
    /** A point on its side: how far along, how high up the roof of it (0 the cheek, 1 the edge of the crown), a little off it. */
    const on = (S: number, x: number, v: number, o = 0.4): V3 => {
      let i = 0;
      while (i < ST.length - 2 && ST[i + 1][0] < x) i++;
      const a = ST[i], c = ST[i + 1], k = clamp((x - a[0]) / (c[0] - a[0])), g = (n: number): number => mixn(a[n], c[n], k);
      const w = mixn(g(3), g(5), v), z = mixn(g(4), g(6), v), n = norm([0, g(6) - g(4), g(3) - g(5)]);
      return P(x, S * (w + o * n[1]), z + o * n[2]);
    };
    /** A hole in it: what lies inside this outline (how far along, how high up its side), laid on the bone's own planes. */
    const pit = (name: string, S: number, pts: readonly (readonly [number, number])[]): void => {
      const inside = (x: number, v: number): boolean => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, d] = pts[i], [e, g] = pts[j]; if (d > v !== g > v && x < ((e - a) * (v - d)) / (g - d) + a) c = !c; } return c; };
      const x0 = Math.min(...pts.map((q) => q[0])), x1 = Math.max(...pts.map((q) => q[0])), v0 = Math.min(...pts.map((q) => q[1])), v1 = Math.max(...pts.map((q) => q[1])), nx = Math.ceil((x1 - x0) / 0.4), nv = Math.ceil((v1 - v0) / 0.05);
      for (let a = 0; a < nx; a++) for (let c = 0; c < nv; c++) {
        const xa = mixn(x0, x1, a / nx), xb = mixn(x0, x1, (a + 1) / nx), va = mixn(v0, v1, c / nv), vb = mixn(v0, v1, (c + 1) / nv);
        if (inside((xa + xb) / 2, (va + vb) / 2)) b.quad(name, hollow, on(S, xa, va), on(S, xb, va), on(S, xb, vb), on(S, xa, vb));
      }
    };
    for (const S of [1, -1]) {
      // the hole of its eye, long and aslant under the brow; the one behind it, that is seen from her back; the slit of its nostril
      pit(`socket${S}`, S, [[7.2, 0.18], [6.2, 0.56], [2.6, 0.92], [-1.2, 0.96], [-2.4, 0.5], [-0.8, 0.02], [3.2, -0.06]]);
      pit(`temple${S}`, S, [[-4.2, 0.2], [-4.4, 0.86], [-8.0, 0.86], [-8.6, 0.3], [-6.6, 0.06]]);
      pit(`nostril${S}`, S, [[14.8, 0.5], [15.4, 0.86], [17.2, 0.8], [17.4, 0.42]]);
      // (the cold fire she has put there: it lights the bone round it)
      {
        const c = on(S, 2.6, 0.42, 1.1), away = norm([0, S * 0.8, 0.55]), n = norm(add(mul(l3, away[1]), mul(U, away[2]))), lit = p.fire ? p.fire[S > 0 ? 1 : 0] : 1, r = (x: number, z: number): V3 => add(c, add(mul(F, x * Math.min(1, 0.4 + 0.6 * lit)), mul(U, z * lit)));
        if (lit > 0.12 && dot(n, eye) > 0.05) { b.loft(`flame${S}`, edge, along([{ p: r(1.8, -0.4), x: 0.4 * lit, y: 0.4 * lit }, { p: r(0.8, -0.1), x: 1.1 * lit, y: 0.95 * lit }, { p: r(-0.6, 0.3), x: 1.15 * lit, y: 1.0 * lit }, { p: r(-2.0, 0.9), x: 0.8 * lit, y: 0.75 * lit }, { p: r(-3.8, 2.0), x: 0.25, y: 0.25 }], U, 6), { cap: [true, true] }); b.glows.push({ a: c, b: c, r: 6 * lit, k: Math.min(1.2, lit) }); }
      }
      // the heavy brow over it
      b.loft(`ridge${S}`, bone, [[P(8.4, S * 1.0, 5.9), P(8.4, S * 2.3, 5.2)], [P(4.8, S * 1.5, 8.2), P(4.8, S * 3.7, 6.6)], [P(0.6, S * 1.9, 9.8), P(0.6, S * 5.0, 7.6)], [P(-3.8, S * 2.0, 9.6), P(-3.8, S * 5.4, 7.6)]], { open: true });
      // the horn: out of its sheath, back in one line with the snout, its end turned up
      const HN: readonly (readonly [number, number, number, number])[] = [[-2.8, 4.0, 6.0, 3.2], [-6.0, 7.8, 7.0, 3.8], [-10.6, 11.0, 5.8, 3.5], [-15.4, 13.2, 4.2, 3.0], [-19.8, 14.0, 4.6, 2.5], [-23.0, 13.6, 8.0, 1.8], [-24.4, 12.6, 13.4, 0.3]];
      b.loft(`horn${S}`, horn, along(HN.map(([x, y, z, r]) => ({ p: P(x, S * y, z), x: r, y: r * 0.94 })), U, 6, 30), { cap: [true, true], dk: (i) => [-0.2, -0.13, -0.05, 0.01, 0.05, 0.08][i] });
      // the spur of its cheek, swept back under the horn
      b.loft(`spur${S}`, bone, along([{ p: P(-1.6, S * 5.8, -0.2), x: 2.2, y: 1.2 }, { p: P(-5.6, S * 6.6, -1.2), x: 2.1, y: 1.3 }, { p: P(-8.8, S * 6.8, -3.0), x: 1.3, y: 1.0 }, { p: P(-10.8, S * 6.6, -5.0), x: 0.3, y: 0.3 }], U, 5), { cap: [true, true] });
      // two teeth a side, a great one under the beak and a lesser one behind it
      const fang = (nm: string, x: number, y: number, z: number, long: number, r: number, fw: number): void => b.loft(`${nm}${S}`, bone, along([{ p: P(x, S * y, z + 1), x: r, y: r * 0.9 }, { p: P(x + fw, S * (y + 0.4), z - long * 0.45), x: r * 0.86, y: r * 0.8 }, { p: P(x + fw * 0.2 - 0.6, S * (y + 0.2), z - long), x: 0.35, y: 0.35 }], F, 5), { cap: [true, true], dk: () => 0.08 });
      fang('fang', 15.6, 2.8, 0.2, 5.0, 1.7, 0.4);
      fang('tusk', 10.6, 3.1, 0.2, 2.8, 1.4, 0.2);
    }
    // (a blunt spur on its nose)
    b.loft('spike', bone, along([{ p: P(12.4, 0, 4.4), x: 2.2, y: 1.3 }, { p: P(14.2, 0, 6.8), x: 1.4, y: 1.0 }, { p: P(15.0, 0, 8.6), x: 0.35, y: 0.35 }], F, 5), { cap: [true, true] });
  }
  return { b, s };
}

/** What of her is not out of the light yet, taken away; what comes through it is cut along it. */
function cutBehind(b: Solid7, c: NonNullable<Pose['cut']>): Solid7 {
  interface P3 { p: V3; u: number; v: number }
  const T = b.tris.splice(0), mid = (a: P3, q: P3, k: number): P3 => ({ p: lerp3(a.p, q.p, k), u: mixn(a.u, q.u, k), v: mixn(a.v, q.v, k) });
  /** (the part of `P` on this side of the plane, or on the other) */
  const side = (P: readonly P3[], x: number, before: boolean): P3[] => P.flatMap((a, i) => { const q = P[(i + 1) % P.length], ia = a.p[0] >= x === before, iq = q.p[0] >= x === before, r = ia ? [a] : []; return ia !== iq ? [...r, mid(a, q, (x - a.p[0]) / (q.p[0] - a.p[0] || 1e-9))] : r; });
  for (const t of T) {
    const put = (P: readonly P3[]): void => { for (let i = 1; i + 1 < P.length; i++) b.tris.push({ ...t, p: [P[0].p, P[i].p, P[i + 1].p], uv: [P[0].u, P[0].v, P[i].u, P[i].v, P[i + 1].u, P[i + 1].v] }); };
    const all: P3[] = [0, 1, 2].map((i) => ({ p: t.p[i], u: t.uv[i * 2], v: t.uv[i * 2 + 1] }));
    put(side(all, c.x + c.face, true));
    // (between the light and the face of the stones: only what is within the mouth, by a dot or two)
    const deep = side(side(all, c.x + c.face, false), c.x, true), split = (a: P3, q: P3, r: P3, n: number): void => {
      if (n) { const x = mid(a, q, 0.5), y = mid(q, r, 0.5), z = mid(r, a, 0.5); split(a, x, z, n - 1); split(x, q, y, n - 1); split(z, y, r, n - 1); split(x, y, z, n - 1); } else if (Math.hypot((a.p[1] + q.p[1] + r.p[1]) / 3 - c.y, (a.p[2] + q.p[2] + r.p[2]) / 3 - c.z) < c.r) put([a, q, r]);
    };
    for (let i = 1; i + 1 < deep.length; i++) split(deep[0], deep[i], deep[i + 1], 2);
  }
  return b;
}

/** Where she looks as she stands, by where she is seen from (degrees to her left): a little toward whoever sees her; from behind back over her shoulder at who follows her. */
export function lookOf(seen: number): number {
  const a = Math.abs(seen);
  return a < 20 ? -13 : a < 100 ? seen * (seen > 0 && a < 60 ? 0.4 : 0.3) : a < 170 ? Math.sign(seen) * 74 : -74;
}

/** HER, seen from a side. `still`: her pose a moment ago, from which her light is taken, so that no plane's tone jumps while she stands. */
export function paintB(side: WuSide, o: { pose?: Pose; still?: Pose; rim?: string | null; canvas?: typeof NB_CANVAS } = {}): Drawn7 {
  const C = o.canvas ?? NB_CANVAS, { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, C.ax, C.ay, C), spin), turn = lookOf(Math.atan2(st.eye[1], st.eye[0]) / D);
  const solid = solidOf(o.pose ?? restPose(turn), st.eye).b;
  return calm(paint7(o.pose?.cut !== undefined ? cutBehind(solid, o.pose.cut) : solid, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim, o.still ? solidOf(o.still, st.eye).b : null), KEEP);
}

/** HER SCYTHE WITH NO HAND ON IT, and the bones about it (art/necro_new_moves.ts WHEEL). */
export function paintFlying(side: WuSide, sc: Scythe | null, bones: readonly BoneAt[], canvas = NB_ROOM, arm: Arm = '', drag?: V3): Drawn7 {
  const { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, canvas.ax, canvas.ay, canvas), spin), b = new Solid7(), m = SCYTHE_STUFFS(b, arm), q = boneStuffs(b);
  b.sun = 0.56;
  if (sc) scytheIn(b, scytheOf(sc, arm), m, arm, drag);
  for (const x of bones) drawBone(b, x, q);
  if (sc && arm) linkIn(b, scytheOf(sc, arm), arm, bones, q);
  return calm(paint7(b, st, [], canvas.w, canvas.h, WU_RIM, null), KEEP);
}

/** Her eyes, her mouth and what glows keep their single dots. */
const KEEP = /^(eye|iris|brow|lips|nose|flame|edge)/;
