// THE GLADIATOR, painted with the tool all the heroes share (art/anew_solid.ts), as a solid of flat pieces under one light. New in the game: nothing of
// the game reads this file yet. His moves: gladiator_moves.ts. Baked by tools/heroes6_gladiator_bake.ts.
// WHO HE IS TO THE EYE: the crest, a great red mane from his brow down to between his shoulder blades; a round shield on one side of him, one arm in bands of
// bronze under a tall shoulder guard on the other; a deep bare chest, two long tongues of pale cloth, bronze shins, and sand on him to the knee.
// WHAT HE WEARS THAT COUNTS: `fire` 0 to 1: the crowd's favour, a cyan fire that climbs the hairs of the crest from the root to the tip.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring, steady } from '../anew_solid';
import type { Drawn7 } from '../anew_solid';
import { hash } from '../kit';
import { girdle, mid, stage } from '../skin';
import type { Sheet, Stage } from '../skin';
import { about, add, buildOf, cross, dot, len, lerp3, mul, norm, solve, sub, trunkOf } from '../skeleton';
import type { Bones, Build, Posed, Rot, Skeleton, V3 } from '../skeleton';
import { sweep } from '../warrior_anew';
import { turnedStage } from '../warrior_up';

/** A breath quieter: each colour `k` of the way to its own grey, so that he is no louder than the rest of them. */
const calm = (r: ReturnType<typeof ramp7>, k: number): ReturnType<typeof ramp7> => r.map((c) => { const g = 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]; return c.map((v) => Math.round(v + (g - v) * k)) as unknown as (typeof r)[number]; });
// --- HIS COLOURS: seven tones each, the light warm and pale, the dark going to violet and indigo
const BRONZE = calm(ramp7('#1c1038', '#3a1c42', '#633038', '#96562c', '#c98a38', '#efbf60', '#fff0b8'), 0.16);
const SKIN = calm(ramp7('#24103a', '#46203f', '#74383c', '#a25a42', '#c98252', '#e8ab76', '#fad8a8'), 0.14);
const RED = calm(ramp7('#22082e', '#460c38', '#7c1432', '#b41e2c', '#dc322a', '#f65c3c', '#ff9c6c'), 0.08);
const CLOTH = ramp7('#221a44', '#40335c', '#6c5a74', '#9c8a88', '#c8b8a0', '#e8dcc0', '#fff8e4');
const LEATHER = ramp7('#160a24', '#2a1430', '#482434', '#683a34', '#8c5638', '#b47c4c', '#dcae78');
const SAND = ramp7('#30223e', '#574052', '#846450', '#b08c5c', '#d2b078', '#ead0a0', '#fbecc8');
const STEEL = ramp7('#17123a', '#2f2c64', '#4a5490', '#7492c0', '#a8cade', '#def4f8', '#ffffff');
export const FIRE = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const HAIR = ramp7('#120820', '#1e0e28', '#2c162e', '#3e2032', '#543036', '#70443c', '#946048');
/** FOR THE BAKE (tools/heroes6_gladiator_bake.ts): while `on`, what changes its colours in the game (the crest band by band, the blade, the shield's face) is
 * painted in colours nothing else has, so that each of them gets a place of its own in the list of colours. 1: the crest (its band, the tone); 2 to 5: the
 * blade, its hollow, the shield's red, its rays. */
export const MARKS = { on: false };
const seven7 = (a: number, b: number): ReturnType<typeof ramp7> => Array.from({ length: 7 }, (_, i) => [a, b, i] as const);
export const OWN = { blade: 2, hollow: 3, field: 4, rays: 5 } as const;
/** How many steps the favour's fire climbs the crest in. */
export const BANDS = 8;
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#170c2a'));
export const G_RIM = '#22d0e0';

/** An arena champion's column: a deep barrel of a chest, solid hips, heavy limbs; shin and thigh of one length. 60 dots with his crest. */
export const G_BUILD: Build = buildOf(53, 1.06, { shoulders: 1.56, chest: 1.5, depth: 1.22, waist: 1.12, hips: 1.14, legs: 0.98, arms: 1.02, limbs: 1.42, trunk: 1.02, pad: 0.8 });

/** His pictures' own canvas and the floor point under him on it. */
export const G_CANVAS = { w: 208, h: 184, ax: 104, ay: 134 };
export const G_SIDES = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type GSide = keyof typeof G_SIDES;

/** A pose: the bones', and what is his alone. */
export interface GBones extends Bones {
  /** The whole of him turned to his left about the floor point under him; tumbled head first (about the height `tz` over the floor); and moved. */
  spin: number; tumble: number; tz: number; ox: number; oy: number; oz: number;
  /** The way the shield's face looks (as `heading` has it), and how it is held: 0 strapped on the forearm, 1 by its rim in the hand. */
  sAz: number; sEl: number; hold: number;
  /** What he has: the shield 1 or 0 (thrown); the sword 1 or 0; the helm 1 on his head, 0 laid by. */
  shield: number; helm: number;
  /** The favour, 0 to 1. */
  fire: number;
  /** Which foot stands still while he turns: 1 the left, -1 the right, 0 none (it does not go smoothly: as the earlier key has it). */
  pin: number;
  /** One finger of the right hand up. */
  finger: number;
  /** What he has laid on the floor (his fall): the sword, and with `helm` 0 his helm; the shield on the floor behind him, for his head. */
  laidSword: number; laidShield: number;
  /** HIS OTHER TWO WAYS (gladiator_ways.ts; a pose of the shield's names none of these). One long sword: the left hand on its haft under the right, 0 to 1. */
  two?: number;
  /** The left hand open, not a fist. */
  open?: number;
  /** Two swords: the way the left one points (as `heading` has it); and gone from his hand (thrown up). */
  lAz?: number; lEl?: number; lGone?: number;
}
export type Arms = 'shield' | 'one' | 'two';
export interface GLook { arms?: Arms; blade?: number }

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);
const heading2 = (az: number, spin: number): V3 => about(heading(az, 0), [0, 0, 1], spin);
const heading = (az: number, el: number): V3 => [Math.cos(el * D) * Math.cos(az * D), Math.cos(el * D) * Math.sin(az * D), Math.sin(el * D)];

/** Where everything of him is: his skeleton turned, tumbled and moved, his shield and his blades. */
export interface GPosed { helmDown?: { H: V3; ff: V3; fl: V3; fu: V3 }; s: Skeleton; q: GBones; shield: { c: V3; n: V3; up: V3; r: number } | null; blades: { hilt: V3; way: V3; edge: V3; long: number; hand: 'L' | 'R' | 'BL' | 'BR' }[]; /** the way the haft lies that the left hand holds too */ haftL?: V3 }
export const SHIELD_R = 10.6;
export const BLADE_LONG: Record<Arms, number> = { shield: 20, one: 43, two: 21 };
/** How far down the haft of the long sword the left hand holds, from the right. */
export const HAFT = 6.0;

const POINTS = ['pelvis', 'waist', 'ribs', 'back', 'neck', 'skull', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'heelL', 'heelR', 'toeL', 'toeR'] as const;
const ROTS = ['hips', 'belly', 'chest', 'upper', 'face'] as const;

export function posed(q: GBones, look: GLook = {}): GPosed {
  let s0 = solve(G_BUILD, q as Posed);
  if (look.arms === 'one' && (q.two ?? 0) > 0) {
    const on = lerp3(s0.handL, add(s0.handR, mul(s0.point, -HAFT)), clamp(q.two as number));
    let grip = s0.handR, l = on;
    // (both arms have to reach it: what the left cannot, the right gives way by, the sword with it)
    for (let i = 0; ; i++) {
      s0 = solve(G_BUILD, { ...q, rhIn: 2, rhx: grip[0], rhy: grip[1], rhz: grip[2], lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2] } as Posed);
      const off = sub(s0.handL, add(s0.handR, mul(s0.point, -HAFT)));
      if (i >= 14 || (q.two as number) < 1 || len(off) < 0.25) break;
      grip = add(s0.handR, mul(off, 0.6));
      l = add(grip, mul(s0.point, -HAFT));
    }
  }
  const turn = (v: V3): V3 => about(about(v, [0, 1, 0], q.tumble), [0, 0, 1], q.spin);
  const c: V3 = [0, 0, q.tz];
  // (going over: the lowest of him is on the floor, whatever is under him just then)
  let lift = 0;
  if (Math.abs(q.tumble % 360) > 0.01) {
    const low = (p: V3, r: number): number => turn(sub(p, c))[2] + q.tz - r;
    const least = Math.min(...(['heelL', 'heelR', 'toeL', 'toeR'] as const).map((k) => low(s0[k], 0)), low(s0.kneeL, 4), low(s0.kneeR, 4), low(s0.pelvis, 6.5), low(s0.ribs, 6.5), low(s0.back, 6.5), low(s0.shoulderL, 4.5), low(s0.shoulderR, 4.5), low(s0.elbowL, 3), low(s0.elbowR, 3.4), low(s0.head, 8.5));
    lift = -least;
  }
  const at = (p: V3): V3 => add(turn(sub(p, c)), [q.ox, q.oy, q.tz + q.oz + lift]);
  const s = { ...s0 } as { -readonly [K in keyof Skeleton]: Skeleton[K] };
  for (const k of POINTS) s[k] = at(s0[k]);
  for (const k of ROTS) s[k] = s0[k].map(turn) as unknown as Rot;
  s.point = turn(s0.point);
  s.across = turn(s0.across);
  const arms = look.arms ?? 'shield';
  let shield: GPosed['shield'] = null;
  if (arms === 'shield' && q.shield > 0.5) {
    const fd = norm(sub(s.handL, s.elbowL)), n = sq(turn(heading(q.sAz, q.sEl)), fd);
    const on = add(lerp3(s.elbowL, s.handL, 0.62), mul(n, 3.4)), by = add(add(s.handL, mul(fd, SHIELD_R - 1.4)), mul(n, 0.6));
    shield = { c: lerp3(on, by, q.hold), n, up: fd, r: SHIELD_R };
  }
  const down = (x: number, y: number, z: number): V3 => add(about([x, y, z], [0, 0, 1], q.spin), [q.ox, q.oy, 0]), way = (az: number, el: number): V3 => about(heading(az, el), [0, 0, 1], q.spin);
  if (shield && q.laidShield > 0.5) shield = { c: down(-17, -1.5, 1.0), n: [0, 0, 1], up: way(0, 0), r: SHIELD_R };
  if (q.stow > 0.5) {
    // (in town: the shield on his back, the sword laid by)
    const [cf, , cu] = s.chest;
    if (arms === 'shield') shield = { c: at3(lerp3(s.ribs, s.neck, 0.62), cf, -G_BUILD.ribDeep - 3.4), n: mul(cf, -1), up: cu, r: SHIELD_R };
    // (his two swords crossed on his back, the hilts over his shoulders)
    const back = (sg: number): GPosed['blades'][number] => { const cl = s.chest[1], hilt = at3(at3(s.neck, cf, -G_BUILD.ribDeep - 2.6, cu, 2.6), cl, sg * 7.2), way = norm(add(mul(cu, -0.86), mul(cl, -sg * 0.52))); return { hilt, way, edge: sq(cl, way), long: BLADE_LONG.two, hand: sg > 0 ? 'BL' : 'BR' }; };
    return { s, q, shield, blades: arms === 'two' ? [back(1), back(-1)] : [] };
  }
  const long = look.blade ?? BLADE_LONG[arms];
  const blades: GPosed['blades'] = [{ hilt: s.handR, way: s.point, edge: s.across, long, hand: 'R' }];
  if (q.laidSword > 0.5) blades[0] = { hilt: down(10, -10, 1.3), way: way(-14, 0), edge: way(76, 0), long, hand: 'R' };
  if (arms === 'two' && q.lEl !== undefined) {
    if (!((q.lGone ?? 0) > 0.5)) { const fd = norm(sub(s.handL, s.elbowL)), way = turn(heading(q.lAz ?? 0, q.lEl)); blades.push(q.laidSword > 0.5 ? { hilt: down(12, 9, 1.3), way: heading2(22, q.spin), edge: heading2(112, q.spin), long, hand: 'L' } : { hilt: s.handL, way, edge: sq(fd, way), long, hand: 'L' }); }
  } else if (arms === 'two') {
    // (the second sword lies in his left fist, held as a fist holds: square to the forearm, thrown forward)
    const fd = norm(sub(s.handL, s.elbowL)), way = norm(add(add(mul(sq(turn(heading(q.sAz, q.sEl)), fd), 0.5), mul(fd, 0.5)), turn([0, 0, 0.95])));
    blades.push({ hilt: s.handL, way, edge: sq(fd, way), long, hand: 'L' });
  }
  return { s, q, shield, blades, ...(arms === 'one' && (q.two ?? 0) > 0.9 ? { haftL: s.point } : {}), ...(q.helm > 0.5 ? {} : { helmDown: { H: down(5, -21, G_BUILD.headR[2] * 1.45), ff: way(-30, 0), fl: way(60, 0), fu: [0, 0, 1] as V3 } }) };
}

export interface GAround {
  /** Him one and a few pictures ago: the crest and the cloth come after him. */
  prev?: GPosed | null; past?: GPosed | null;
  /** The pose his light is taken from while he hardly moves. */
  still?: GPosed | null;
  wind?: number;
  /** The fire's own flicker, a picture's number. */
  beat?: number;
  /** What a blade (or the shield's edge) has just swept: its root and its tip, newest first; painted as a torn sheet that ends at the edge itself. */
  trails?: readonly (readonly (readonly [V3, V3])[])[];
  /** Leave out: the blades (they are baked on a sheet of their own). */
  no?: 'blades' | 'body';
}

/** HIM, at a pose, from one of his eight sides. */
export function paintGladiator(p: GPosed, side: GSide, around: GAround = {}, rim: string | null = G_RIM, canvas = G_CANVAS): Drawn7 {
  const raw = stage('front', canvas.ax, canvas.ay, canvas);
  const sheets: Sheet[] = [];
  const part0 = raw.part;
  raw.part = (where) => { const s = part0(where); sheets.push(s); return s; };
  const st = turnedStage(raw, G_SIDES[side]);
  const b = build(p, st, around);
  for (const tr of around.trails ?? []) sweep(st, [], tr, null, 4);
  const still = around.still && around.still !== p ? build(around.still, st, around) : null;
  return { ...paint7(b, st, sheets, canvas.w, canvas.h, rim, still), st } as Drawn7;
}

export function build(p: GPosed, st: Stage, around: GAround): Solid7 {
  const { s, q } = p, B = G_BUILD, b = new Solid7(), eye = st.eye;
  b.sun = 0.52;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const bronze = b.stuff({ ramp: BRONZE, gain: 1.35, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 5, spark: 18, takes: 0.5 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.25, lift: 0.055, steps: [1, 1, 2, 3, 4, 5, 5], seam: 1.5, whole: 7, takes: 0.4 });
  const helm = b.stuff({ ramp: BRONZE, gain: 1.35, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 1.7, whole: 8, spark: 16, takes: 0.5 });
  const red = b.stuff({ ramp: RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.6, whole: 4, takes: 0 });
  const cloth = b.stuff({ ramp: CLOTH, gain: 1.25, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 5, takes: 0 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.2, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 4, takes: 0 });
  const field = b.stuff({ ramp: MARKS.on ? seven7(4, 0) : RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.6, whole: 4, takes: 0 });
  const bone = b.stuff({ ramp: MARKS.on ? seven7(5, 0) : BRONZE, gain: 1.1, lift: 0.08, steps: [2, 2, 3, 4, 4, 5, 5], bold: 1.5, takes: 0 });
  const wood = b.stuff({ ramp: LEATHER, gain: 1.1, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 4], seam: 0.4, whole: 4, takes: 0 });
  const sand = b.stuff({ ramp: SAND, gain: 1.2, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.2, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const fire = b.stuff({ ramp: FIRE, takes: 0, glows: true });
  // (bronze shins the sand has climbed: one clear line a little over half way up, the same round the whole leg)
  const greave = b.stuff({ ramp: BRONZE, gain: 1.2, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 12, takes: 0 });
  const dusty = b.stuff({ ramp: SAND, gain: 1.0, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.5, whole: 12, takes: 0 });
  const scar = b.stuff({ ramp: SKIN, gain: 1.25, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.8, whole: 0, takes: 0.4, paint: (u, v, t) => (Math.abs(u - 0.42 - (v - 0.5) * 0.6) < 0.07 || Math.abs(u - 0.72 - (v - 0.5) * 0.6) < 0.07 ? 2 : 0) });

  const body = around.no !== 'body';
  if (body) {
  // --- THE LEGS: bare thighs, the knee, a bronze shin plate over a bare calf, a sandalled foot -------------------------------------------------
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR;
    const heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    let kn = sub(td, sd);
    kn = len(kn) > 0.12 ? norm(kn) : foot;
    const tf = sq(add(mul(foot, 0.4), kn), td), ts = norm(cross(td, tf)), sf = sq(add(mul(foot, 0.6), mul(kn, 0.6)), sd), ss = norm(cross(sd, sf));
    b.loft(`thigh${S}`, skin, ([[-0.02, lH + 0.5, 0], [0.3, lH + 0.9, 0.5], [0.72, lK + 1.0, 0.4], [1.0, lK + 0.4, 0]] as const).map(([t, r, o]) => ring(add(lerp3(hip, knee, t), mul(tf, o)), mul(tf, r), mul(ts, r), 7)), { cap: [true, true] });
    const CUT = 0.46, calf = (u: number, r: number, o: number): V3[] => ring(add(lerp3(knee, ankle, u), mul(sf, o)), mul(sf, r), mul(ss, r * 0.95), 6);
    b.loft(`calf${S}`, greave, [calf(0.04, lK + 0.2, 0), calf(0.3, lK + 0.7, -0.7), calf(CUT, lK + 0.45, -0.5)], { cap: [true, true], dk: () => -0.1 });
    b.loft(`calflow${S}`, dusty, [calf(CUT, lK + 0.6, -0.5), calf(0.75, lA + 0.5, -0.1), calf(1.0, lA + 0.4, 0)], { cap: [true, true], dk: () => -0.1 });
    const shin = (u: number, f: number, w: number): V3[] => [[-0.1, 1], [0.72, 0.68], [1, 0], [0.72, -0.68], [-0.1, -1]].map(([x, y]) => at3(lerp3(knee, ankle, u), sf, x * f, ss, y * w));
    b.loft(`shin${S}`, greave, [shin(-0.2, lK + 0.9, lK * 0.6), shin(0.06, lK + 1.9, lK + 1.2), shin(CUT, lK + 1.2, lK + 0.95)], { open: true, cap: [true, true] });
    b.loft(`shinlow${S}`, dusty, [shin(CUT, lK + 1.3, lK + 1.05), shin(0.94, lA + 1.5, lA + 1.2)], { open: true, cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), L = len(sub(toe, heel));
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.8, 0.7], [0, 1], [0.8, 0.7], [1, 0]].map(([l, z]) => { const v = at3(at3(sole, foot, x), fs, l * w, fu0, z * hi); return q.tumble % 360 ? v : floor(v, 0.02); });
    b.loft(`foot${S}`, sand, [row(-1.4, 1.8, 2.8), row(L * 0.32, 2.5, 4.4), row(L * 0.76, 3.0, 2.9), row(L + 1.9, 2.1, 1.5)], { cap: [true, true] });
  }

  // --- THE TRUNK: a deep bare chest, its two plates, a flat belly; behind, the two blades of the back ---------------------------------------------
  const [ribs, belly, pel] = trunkOf(B, s);
  const waist = girdle(pel, 0.5, 1.0);
  const wu = len(waist.u), wv = len(waist.v), wx = norm(waist.u), wy = norm(waist.v);
  const up = (o: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(o.c, mul(o.r[2], o.h[2] * k));
  b.loft('trunk', skin, ([
    [add(s.neck, mul(cu, 0.2)), cf, 2.8, cl, 3.6],
    [add(s.neck, mul(cu, -1.4)), cf, 3.6, cl, 7.4],
    [up(ribs, 0.5), cf, B.ribDeep * 0.95, cl, B.shoulderHalf * 0.96],
    [up(ribs, 0.0), cf, B.ribDeep + 0.5, cl, B.ribHalf + 1.0],
    [lerp3(up(ribs, -0.75), belly.c, 0.5), norm(add(cf, s.belly[0])), B.waistDeep + 0.7, norm(add(cl, s.belly[1])), B.waistHalf + 0.6],
    [add(waist.c, mul(hu, 0.6)), wx, wu, wy, wv],
  ] as const).map(([c, x, a, y, w]) => ring(c, mul(x, a), mul(y, w), 10, undefined, 18)), { cap: [true, false] });
  for (const sg of [1, -1]) {
    // the chest's plates, broad, square-cut below
    const P = (z: number, y: number, x: number): V3 => at3(up(ribs, z), cf, x, cl, y * sg);
    const rd = B.ribDeep, sh = B.shoulderHalf;
    b.quad(`pec${sg}`, skin, P(0.75, 0.6, rd * 0.86), P(0.62, sh * 0.86, rd * 0.5), P(0.12, sh * 0.84, rd * 0.86), P(-0.02, 0.6, rd + 1.9), 0.06);
    b.quad(`pec${sg}`, skin, P(-0.02, 0.6, rd + 1.9), P(0.12, sh * 0.84, rd * 0.86), P(-0.16, sh * 0.66, rd * 0.8), P(-0.24, 0.6, rd + 0.7), -0.2);
    // the back's
    b.quad(`blade${sg}`, skin, P(0.8, 0.9, -rd * 0.85), P(0.66, sh * 0.84, -rd * 0.6), P(0.0, sh * 0.72, -rd * 1.05), P(-0.2, 0.9, -rd - 0.7), 0.04);
    // two rows of the belly
    const Q = (k: number, y: number, o: number): V3 => at3(lerp3(up(ribs, -0.45), add(waist.c, mul(hu, 1.4)), k), norm(add(cf, s.belly[0])), B.waistDeep + o, norm(add(cl, s.belly[1])), y * sg);
    b.quad(`abs${sg}`, skin, Q(0.05, 0.5, 2.1), Q(0.05, 3.4, 1.0), Q(0.48, 3.1, 1.0), Q(0.48, 0.5, 2.0), 0.03);
    b.quad(`abt${sg}`, skin, Q(0.54, 0.5, 2.0), Q(0.54, 3.0, 1.0), Q(0.98, 2.6, 0.9), Q(0.98, 0.5, 1.8), -0.02);
  }

  // --- THE HIPS: pale cloth wound round them, and its two long tongues, before and behind, that swing after him -------------------------------------
  const hipMid = mid(s.hipL, s.hipR), back = around.past ?? around.prev ?? null;
  let lag: V3 = back ? mul(sub(s.pelvis, back.s.pelvis), -0.6) : [0, 0, 0];
  const turned = back ? wrap180(q.spin + q.yaw - back.q.spin - back.q.yaw) : 0;
  if (len(lag) > 7) lag = mul(lag, 7 / len(lag));
  b.loft('wrapcloth', cloth, [ring(waist.c, mul(wx, wu + 0.3), mul(wy, wv + 0.3), 10, undefined, 18), ring(add(hipMid, mul(hu, -0.6)), mul(hf, B.pelvisDeep + 1.6), mul(hl, B.pelvisHalf + 1.9), 10, undefined, 18), ring(add(hipMid, mul(hu, -4.6)), mul(hf, B.pelvisDeep + 1.7), mul(hl, B.pelvisHalf + 2.2), 10, undefined, 18)], { dk: (i) => (i ? -0.04 : 0) });
  for (const [nm, sg] of [['tongueF', 1], ['tongueB', -1]] as const) {
    const down: V3 = norm(add([0, 0, -1], mul(hu, -0.5)));
    const root = at3(waist.c, wx, sg * (wu + 0.9), hu, -0.4);
    const side = about(hl, [0, 0, 1], 0);
    // (it hangs clear of both thighs, by the one that is further out)
    let out = 0;
    const o = mul(hf, sg);
    for (const [h, k] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) for (const u of [0.35, 0.6, 0.85]) {
      const pt = lerp3(h, k, u), r = sub(pt, root), along = dot(r, down);
      if (along > 0 && along < 17 && Math.abs(dot(r, side)) < 6.5) out = Math.max(out, (dot(r, o) + lK + 1.5) * (along < 6 ? 0.8 : 1));
    }
    const fly = add(lag, mul(hl, -clamp(turned / 30, -1, 1) * 5)), L = sg > 0 ? 15.5 : 17;
    const wav = Math.sin(((around.wind ?? 0) + (sg > 0 ? 0 : 0.4)) * Math.PI * 2) * 0.5;
    const len0 = Math.hypot(...fly);
    const pt = (t: number, w: number): V3 => {
      const d = norm(add(mul(down, L), add(mul(o, out * 1.0 + 0.8), mul(fly, 1.5 * t))));
      return floor(at3(add(root, mul(d, L * t)), side, w, o, (w ? -0.5 : 0.6) + wav * t + Math.sin(t * 3.1) * 0.5 * (len0 > 2 ? -1 : 1)), 0.6);
    };
    const W = (t: number): number => 3.0 + 1.1 * t;
    for (const x of [-1, 1]) {
      b.quad(nm, cloth, pt(0, 0), pt(0.5, 0), pt(0.5, x * W(0.5)), pt(0, x * W(0)), x > 0 ? 0.03 : -0.03);
      b.quad(nm, cloth, pt(0.5, 0), pt(1, 0), pt(x > 0 ? 0.86 : 0.95, x * W(1)), pt(0.5, x * W(0.5)), x > 0 ? 0.03 : -0.03);
    }
    b.quad(nm + 'hem', red, pt(0.8, -W(0.8) - 0.1), pt(0.84, 0), pt(1.02, 0), pt(0.97, -W(1) - 0.1), 0.02);
    b.quad(nm + 'hem', red, pt(0.84, 0), pt(0.72, W(0.8) + 0.1), pt(0.88, W(1) + 0.1), pt(1.02, 0), 0.02);
  }
  // the belt: a hand broad, of bronze, its plate before
  b.loft('belt', leather, [[2.4, 0.4], [2.0, 1.4], [-1.6, 1.6], [-2.2, 0.6]].map(([y, o]) => ring(add(waist.c, mul(hu, y)), mul(wx, wu + o), mul(wy, wv + o), 10, undefined, 18)));
  b.block('plate', bronze, at3(waist.c, wx, wu + 1.5, hu, 0.1), mul(wy, 2.7), mul(hu, 2.5), mul(wx, 0.6));

  // --- THE ARMS: the left bare and scarred, a cuff at its wrist; the right in bands of bronze from the shoulder to the hand -----------------------------
  const [aS, aE, aW] = B.armR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sg = left ? 1 : -1;
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const outS = mul(cl, sg), ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf)), vf = sq(add(mul(bend, 0.75), mul(outS, 0.65)), fd), vs = norm(cross(fd, vf));
    const U = (t: number, r: number, n = 7): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), n, undefined, 12);
    const V = (t: number, r: number, n = 7): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r), n, undefined, 12);
    if (left) {
      b.ball('delt', skin, at3(sh, outS, 0.6, cu, -0.4), mul(cf, 3.9), mul(outS, 3.6), mul(cu, 3.9), 4, 7);
      b.loft('upperL', scar, [U(0.1, aS + 0.2), U(0.5, aS + 0.8), U(0.98, aE + 0.3)], { cap: [true, true] });
      b.loft('foreL', skin, [V(-0.06, aE + 0.4), V(0.28, aE + 1.1), V(0.66, aW + 0.4)], { cap: [true, true] });
      b.loft('cuffL', leather, [V(0.54, aW + 0.9), V(0.6, aW + 1.3), V(0.86, aW + 0.7)], { cap: [true, true] });
    } else {
      // (three bands above the elbow, three below, each lapped under the one before it)
      for (let i = 0; i < 3; i++) b.loft(`band${i}`, bronze, [U(0.2 + i * 0.26, aS + 0.7 - i * 0.12), U(0.36 + i * 0.27, aS + 1.4 - i * 0.2), U(0.48 + i * 0.27, aS + 0.6 - i * 0.2)], { cap: [true, true], dk: (k) => (k ? -0.12 : 0.08) });
      for (let i = 0; i < 3; i++) b.loft(`cuff${i}`, bronze, [V(-0.05 + i * 0.235, aE + 1.0 - i * 0.24), V(0.14 + i * 0.235, aE + 1.6 - i * 0.3), V(0.24 + i * 0.235, aE + 0.7 - i * 0.3)], { cap: [true, true], dk: (k) => (k ? -0.12 : 0.08) });
      // THE SHOULDER GUARD: one tall plate that stands up beside his helm, and a cap under it
      b.loft('cap', bronze, [[-52, 4.6], [6, 5.4], [70, 6.0]].map(([dg, r]) => {
        const way = norm(add(mul(cu, Math.cos(dg * D)), mul(outS, Math.sin(dg * D))));
        return [-80, -42, 0, 42, 80].map((t) => at3(at3(sh, outS, 0.6, cu, -0.8), way, Math.cos(t * D) * r, cf, Math.sin(t * D) * (r + 0.2)));
      }), { open: true, back: leather });
      const G = (y: number, x: number, o: number): V3 => at3(at3(sh, outS, 2.6 + o, cu, y), cf, x);
      b.quad('guard', bronze, G(2.6, -4.2, 0.6), G(8.2, -3.0, 1.7), G(8.9, 0, 2.5), G(2.8, 0, 2.2), 0.02);
      b.quad('guard', bronze, G(2.8, 0, 2.2), G(8.9, 0, 2.5), G(8.2, 3.0, 1.7), G(2.6, 4.2, 0.6), 0.08);
    }
    // THE FIST, closed round what it holds (its haft, or the shield's grip), the thumb across it
    const held = q.laidSword > 0.5 ? undefined : p.blades.find((w) => w.hand === S);
    const g: V3 = held ? held.way : left && p.haftL ? p.haftL : p.shield ? norm(cross(fd, p.shield.n)) : norm(cross(fd, bend), cl);
    const reach = sq(fd, g), over = norm(cross(g, reach)), bh = dot(over, sub(hand, ribs.c)) >= 0 ? over : mul(over, -1);
    if (left && (q.open ?? 0) > 0.5 && !p.haftL) {
      // (open: a flat palm, four fingers together, the thumb off it)
      // (the palm looks the way his chest does, or away from it)
      const pn = sq(cf, fd), side = norm(cross(fd, pn)), H = (x: number, y: number, o: number): V3 => at3(at3(hand, fd, x), side, y, pn, o);
      b.loft('palm', skin, ([[-1.6, 1.7, 1.2], [0.6, 2.5, 1.4], [2.9, 2.6, 1.1]] as const).map(([x, w, o]) => [H(x, -w, 0), H(x, -w * 0.6, o), H(x, w * 0.6, o), H(x, w, 0), H(x, w * 0.6, -o), H(x, -w * 0.6, -o)]), { cap: [true, true] });
      for (const [i, y] of [-1.9, 0, 1.9].entries()) b.loft(`finger${i}`, skin, ([[2.4, 1, 1.0], [5.2 - Math.abs(y) * 0.3, 1.45, 0.85]] as const).map(([x, f, w]) => [H(x, y * f - w, 0), H(x, y * f, w), H(x, y * f + w, 0), H(x, y * f, -w)]), { cap: [true, true], dk: () => (i - 1) * 0.07 });
      b.loft('thumbL', skin, ([[-0.4, 1.8, 0.9], [1.8, 4.0, 0.8]] as const).map(([x, y, w]) => [H(x - w, y, 0), H(x, y, w), H(x + w, y, 0), H(x, y, -w)]), { cap: [true, true], dk: () => 0.08 });
      continue;
    }
    // (as large as a fist round a hilt is: the back of it, the knuckles' ridge, four fingers told apart by their seams, the thumb over them)
    const big = held ? 1.16 : 1;
    b.loft(`wrist${S}`, skin, [ring(at3(hand, fd, -3.4), mul(sq(cu, fd), aW + 0.1), mul(norm(cross(fd, sq(cu, fd))), aW + 0.1), 6), ring(at3(hand, fd, -0.6), mul(sq(cu, fd), aW - 0.1), mul(norm(cross(fd, sq(cu, fd))), aW - 0.1), 6)], { dk: () => -0.04 });
    const F = ([[-2.6, 1.1, 2.0], [-0.4, 2.3, 2.4], [1.4, 2.3, 2.5], [2.6, 0.8, 2.5], [2.3, -1.6, 2.4], [0.2, -2.1, 2.3]] as const).map(([x, o, w]) => [x * big, o * big, w * big] as const);
    const edge = ([x, o, w]: readonly [number, number, number], t: number): V3 => at3(hand, reach, x, bh, o, g, t * w);
    for (let i = 0; i < 6; i++) {
      // (the fingers, from the knuckles round to the palm: four, each a little darker or lighter than the next)
      if (held && (i === 2 || i === 3)) for (let j = 0; j < 4; j++) b.quad(`fist${S}`, skin, edge(F[i], -1 + j * 0.5), edge(F[(i + 1) % 6], -1 + j * 0.5), edge(F[(i + 1) % 6], -0.5 + j * 0.5), edge(F[i], -0.5 + j * 0.5), (i === 2 ? 0.04 : -0.06) + (j % 2 ? 0.12 : -0.1));
      else b.quad(`fist${S}`, skin, edge(F[i], -1), edge(F[(i + 1) % 6], -1), edge(F[(i + 1) % 6], 1), edge(F[i], 1), i === 1 ? 0.12 : i === 2 ? 0 : -0.12);
    }
    for (const t of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${S}`, skin, edge(F[0], t), edge(F[i], t), edge(F[i + 1], t), -0.05);
    const tb = ([x, y, o, r]: readonly [number, number, number, number]): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(at3(hand, reach, x, g, y, bh, o), g, i * r, bh, j * r));
    b.loft(`thumb${S}`, skin, [tb([-1.6, 0.9, -1.0, 1.1]), tb([0.6, 2.1, -2.5, 1.1]), tb([2.3, 1.7, -2.5, 0.8])], { cap: [true, true], dk: () => 0.06 });
    if (!left && q.finger > 0.4) b.loft('finger', skin, [tb([1.2, 0.6, 0.8, 1.1]), at3l(tb([5.6 * q.finger, 0.6, 0.9, 0.9]))], { cap: [true, true], dk: () => 0.1 });
  }

  // --- THE HEAD: a bronze helm open over the face, cheek plates, a neck guard turned out behind; and THE CREST -----------------------------------------
  const R = B.headR;
  b.loft('neck', skin, [ring(at3(s.neck, cu, -0.5), mul(cf, 2.9), mul(cl, 3.4), 7), ring(at3(s.head, fu, -R[2] * 0.4, ff, -0.4), mul(ff, 2.6), mul(fl, 2.9), 7)], { dk: () => -0.12 });
  const on = q.helm > 0.5;
  if (p.helmDown) {
    helmet(b, p.helmDown.H, R, { bronze, helm, ink, fire }, { ...p.helmDown }, false);
    crest(b, { ...p.helmDown, back: [0, 0, 0] }, { bronze, red, fire }, q.fire, 0);
  }
  head(b, s, R, on, { bronze, helm, skin, red, ink, hair, fire, bone }, { ff, fl, fu, eye });
  if (on) crest(b, crestAt(p, around), { bronze, red, fire }, q.fire, around.beat ?? 0);

  // --- THE SHIELD ---------------------------------------------------------------------------------------------------------------------------
  if (p.shield) shieldOn(b, p.shield, { bronze, red: field, wood, bone, leather, skin });
  }
  if (around.no !== 'blades') for (const w of p.blades) sword(b, w, { bronze, leather });
  return b;
}
const at3l = (r: V3[]): V3[] => r;
export const wrap180 = (a: number): number => ((((a + 180) % 360) + 360) % 360) - 180;

type Stuffs = Record<string, number>;
/** His helm on his head (or his bare head). */
function head(b: Solid7, s: Skeleton, R: V3, on: boolean, m: Stuffs, w: { ff: V3; fl: V3; fu: V3; eye: V3 }): void {
  const { ff, fl, fu } = w, H = s.head;
  const P = (x: number, y: number, z: number): V3 => at3(H, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  // the face: a broad lit plate, a strong jaw with a short dark beard, two dark eyes (seen when the helm is off)
  if (!on) {
    b.loft('face', m.skin, [
      [P(0.6, 0.98, 0.5), P(1.06, 0.5, 0.5), P(1.12, 0, 0.5), P(1.06, -0.5, 0.5), P(0.6, -0.98, 0.5)],
      [P(0.6, 1.0, -0.1), P(1.1, 0.5, -0.1), P(1.34, 0, -0.14), P(1.1, -0.5, -0.1), P(0.6, -1.0, -0.1)],
      [P(0.5, 0.95, -0.55), P(1.06, 0.52, -0.52), P(1.16, 0, -0.5), P(1.06, -0.52, -0.52), P(0.5, -0.95, -0.55)],
    ], { open: true, dk: () => 0.1 });
    b.loft('jaw', m.hair, [
      [P(0.46, 1.0, -0.5), P(1.1, 0.56, -0.5), P(1.22, 0, -0.62), P(1.1, -0.56, -0.5), P(0.46, -1.0, -0.5)],
      [P(0.3, 0.7, -1.05), P(0.92, 0.46, -1.24), P(1.1, 0, -1.28), P(0.92, -0.46, -1.24), P(0.3, -0.7, -1.05)],
      [P(-0.2, 0.3, -0.95), P(0.2, 0.2, -1.1), P(0.3, 0, -1.1), P(0.2, -0.2, -1.1), P(-0.2, -0.3, -0.95)],
    ], { open: true, dk: () => -0.08 });
    for (const sg of [1, -1]) b.dot(P(1.1, 0.46 * sg, 0.12), m.ink, 0, 'face');
  }
  if (on) helmet(b, H, R, m, w, true);
  else {
    // his own head: cropped dark hair
    const cr = (el: number, k: number): V3[] => ring(at3(H, fu, Math.sin(el * D) * R[2] * 1.05 + 0.3, ff, -0.5), mul(ff, Math.cos(el * D) * (R[0] * 1.02 + k)), mul(fl, Math.cos(el * D) * (R[1] * 1.12 + k)), 9);
    b.loft('hair', m.hair, [cr(8, 0), cr(20, 0.3), cr(48, 0.1), cr(80, 0)], { cap: [false, true], dk: () => -0.14 });
  }
}

/** His helm: on his head, or (his fall) on the floor beside him. */
function helmet(b: Solid7, H: V3, R: V3, m: Stuffs, w: { ff: V3; fl: V3; fu: V3 }, eyes: boolean): void {
  const { ff, fl, fu } = w, P = (x: number, y: number, z: number): V3 => at3(H, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  const cr = (el: number, k: number): V3[] => ring(at3(H, fu, Math.sin(el * D) * R[2] * 1.24 + 0.4, ff, -0.5), mul(ff, Math.cos(el * D) * (R[0] * 1.2 + k)), mul(fl, Math.cos(el * D) * (R[1] * 1.32 + k)), 8, undefined, 22.5);
  b.loft('dome', m.helm, [cr(20, 0), cr(52, 0), cr(86, 0)], { cap: [false, true] });
  // the brow's edge, one lit band right round
  b.loft('brow', m.helm, [cr(33, 0.9), cr(18, 1.8), cr(18, 0.3)], { dk: () => 0.16 });
  // the dark in it, and his eyes in the dark
  b.loft('dark', m.ink, [[P(0.72, 1.0, 0.5), P(1.02, 0, 0.5), P(0.72, -1.0, 0.5)], [P(0.72, 0.9, -1.1), P(1.0, 0, -1.1), P(0.72, -0.9, -1.1)]], { open: true });
  for (const sg of [1, -1]) {
    if (eyes) b.dot(P(0.9, 0.44 * sg, 0.2), m.fire, 5, 'dark', 0, 0, 3);
    // the cheek plate: from the ear round to beside the mouth, down to a point under the chin; between the two a slot, wide at the eyes
    const C = (z0: number, z1: number, a: number): readonly [V3, V3] => [P(Math.cos(a * D) * 1.36 - 0.02, Math.sin(a * D) * 1.36 * sg, z0), P(Math.cos(a * D) * 1.22 + 0.02, Math.sin(a * D) * 1.12 * sg, z1)];
    const c = [C(0.5, -0.45, 128), C(0.5, -0.95, 92), C(-0.02, -1.36, 48), C(-0.08, -1.5, 13)];
    for (let i = 0; i < 3; i++) b.quad(`cheek${sg}`, m.helm, c[i][0], c[i + 1][0], c[i + 1][1], c[i][1], i === 2 ? 0.06 : 0);
  }
  // the neck guard, turned out over the nape
  const ng = (z: number, r: number): V3[] => [100, 135, 180, 225, 260].map((a) => at3(at3(H, fu, z * R[2]), ff, Math.cos(a * D) * (R[0] + r), fl, Math.sin(a * D) * (R[1] * 1.2 + r)));
  b.loft('nape', m.helm, [ng(0.4, 0.8), ng(-0.55, 0.9), ng(-0.95, 3.0)], { open: true });
}

export interface CrestPlace { H: V3; ff: V3; fl: V3; fu: V3; back: V3 }
export function crestAt(p: GPosed, around: GAround): CrestPlace {
  const [ff, fl, fu] = p.s.face, was = around.past ?? around.prev ?? null;
  let back: V3 = was ? mul(sub(p.s.head, was.s.head), -0.42) : [0, 0, 0];
  if (was) back = add(back, mul(sub(p.s.face[0], was.s.face[0]), -2.6));
  if (len(back) > 5.5) back = mul(back, 5.5 / len(back));
  return { H: p.s.head, ff, fl, fu, back: add(back, mul(fl, Math.sin((around.wind ?? 0) * Math.PI * 2) * 0.35)) };
}
/** The colours of band `q` of the crest while `lit` bands burn: the fire's own, paler toward its front. */
export const BURNS = (q: number, lit: number): readonly (readonly [number, number, number])[] => { const up = lit - q <= 1 ? 1.6 : lit - q <= 3 ? 1 : 0.4; return Array.from({ length: 7 }, (_, i) => FIRE[Math.max(0, Math.min(6, Math.round((i === 0 ? 0 : i * 0.72 + up)))) ]); };
export const CREST_RED = RED, BLADE_STEEL = STEEL, SHIELD_RAYS = BRONZE, HOLLOW = FIRE;
/** THE CREST: nine great tufts from over the brow, back across the helm and down between the shoulder blades, in a bronze holder; its fire. */
export function crest(b: Solid7, at: CrestPlace, m: Stuffs, fire: number, beat: number): void {
  const { H, ff, fl, fu, back } = at, R = G_BUILD.headR, N = 9;
  // (its bands from the root to the tips, torn tuft by tuft: those the fire has reached burn, palest at its front)
  const lit = Math.round(fire * BANDS), bands = Array.from({ length: BANDS }, (_, q) => b.stuff({ ramp: MARKS.on ? seven7(1, q) : q < lit ? BURNS(q, lit) : RED, takes: 0, whole: 3 }));
  const hair = b.stuff({ ramp: RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.6, whole: 4, takes: 0, paint: (u, v, t) => [bands[Math.max(0, Math.min(BANDS - 1, Math.floor(u * BANDS + (hash(Math.floor(v), 3, 5) - 0.5) * 1.5)))], t] as const });
  // (from over the brow, up over the crown and down behind; each tuft ends at a length of its own, so that its edge is hair and not a wheel's)
  const A = (i: number): number => -34 + (i / N) * 164;
  const way = (a: number): V3 => add(mul(fu, Math.cos(a * D)), mul(ff, -Math.sin(a * D)));
  const root = (a: number): V3 => at3(H, way(a), 1.32 * R[2], ff, -0.5);
  const LONG = [0.9, 1.06, 0.94, 1.12, 0.98, 1.14, 1.0, 1.12, 1.0];
  // how long the hair is there: high over the crown, longest behind, where it streams off the nape
  const tall = (a: number): number => (a < 20 ? 10.2 : a < 70 ? 10.2 - (a - 20) * 0.032 : 8.6 + (a - 70) * 0.035);
  // how the hair leans: back from the way straight out, and at the nape out behind him
  const lean = (a: number, t: number): V3 => { const off = a < 90 ? 0.42 : 0.42 - (a - 90) * 0.028; return at3(mul(way(a), t), way(a + 90), t * t * off); };
  for (let i = 0; i < N; i++) {
    const a0 = A(i), a1 = A(i + 1), nm = `tuft${i}`;
    const P = (a: number, t: number, y: number): V3 => {
      const r = root(a), l = tall(a) * (t > 0.5 ? 1 + (LONG[i] - 1) * (t - 0.5) * 2 : 1), k = t * t;
      return add(add(add(r, mul(lean(a, t), l)), mul(back, k * (0.6 + 0.5 * clamp((a + 40) / 178)))), mul(fl, y));
    };
    const T = [0, 0.34, 0.68, 1], w = [1.3, 1.7, 1.45, 0.35];
    for (let k = 0; k < 3; k++) {
      const t0 = T[k], t1 = T[k + 1], tip = k === 2 ? 0.74 : 1, u: readonly [number, number, number, number] = [t0, i, t1, i + 0.9];
      const dk = (i % 2 ? -0.07 : 0.03) + (k === 0 ? -0.1 : k === 2 ? 0.05 : 0);
      for (const sg of [1, -1]) b.quad(nm, hair, P(a0, t0, w[k] * sg), P(a0, k === 2 ? tip : t1, w[k + 1] * sg), P(a1, t1, w[k + 1] * sg), P(a1, t0, w[k] * sg), dk, -1, u);
      // the hair's outer edge, seen from before and above
      if (k === 2) b.quad(nm, hair, P(a0, tip, w[3]), P(a0, tip, -w[3]), P(a1, 1, -w[3]), P(a1, 1, w[3]), 0.12, -1, [0.95, i, 1, i + 0.9]);
      for (const [e, on] of [[a0, i === 0], [a1, i === N - 1]] as const) if (on) b.quad(nm, hair, P(e, t0, w[k]), P(e, k === 2 && e === a0 ? tip : t1, w[k + 1]), P(e, k === 2 && e === a0 ? tip : t1, -w[k + 1]), P(e, t0, -w[k]), 0.04, -1, u);
    }
    if (fire > 0.05) {
      // flames past the tips once it burns whole, and a light on what is near
      if (fire > 0.95) {
        const am = (a0 + a1) / 2 + (hash(i, beat, 9) - 0.5) * 8, h = 1.18 + 0.34 * hash(i, beat, 3);
        b.tri('flame' + i, m.fire, P(a0 + 3, 0.84, 0), P(am + 5, h, 0), P(a1 - 3, 0.9, 0), 0.2);
      }
    }
  }
  if (fire > 0.05) b.glows.push({ a: root(-20), b: root(90), r: 4 + 5 * fire, k: 0.5 + 0.5 * fire });
}

/** THE SHIELD: a bronze rim, eight rays of red and bone, a pointed boss; behind, wood, the strap over the forearm and the grip. */
export function shieldOn(b: Solid7, h: { c: V3; n: V3; up: V3; r: number }, m: Stuffs): void {
  const x = sq(h.up, h.n), y = norm(cross(h.n, x)), at = (r: number, z: number, turn = 0): V3[] => ring(add(h.c, mul(h.n, z)), mul(x, r), mul(y, r), 16, undefined, 11.25 + turn);
  const R = h.r;
  const N = 16, inR = at(3.0, 2.6), outR = at(R - 1.7, 0.9);
  for (let j = 0; j < N; j++) b.quad('field', m.red, inR[j], outR[j], outR[(j + 1) % N], inR[(j + 1) % N]);
  // (eleven thin rays beaten in bronze, no two of a length and none quite where the next would be: a sunburst round the boss, never a star)
  const LONG = [0.94, 0.62, 0.8, 0.55, 0.9, 0.68, 0.98, 0.58, 0.84, 0.64, 0.76];
  for (let j = 0; j < 11; j++) {
    const a = (j / 11) * 360 + 9 * Math.sin(j * 2.4), far = 3.4 + (R - 1.9 - 3.4) * LONG[j], P = (r: number, da: number, z: number): V3 => at3(h.c, h.n, z, x, Math.cos((a + da) * D) * r, y, Math.sin((a + da) * D) * r);
const zf = 2.85 - 0.288 * (far - 3);
    b.quad('field', m.bone, P(3.0, -6.5, 2.85), P(far, -3, zf), P(far, 3, zf), P(3.0, 6.5, 2.85));
  }
  b.loft('rim', m.bronze, [at(R - 2.0, 0.8), at(R - 1.4, 1.5), at(R, 0.5), at(R - 0.5, -0.7)], { dk: (i) => (i === 0 ? -0.05 : 0.04) });
  b.loft('boss', m.bronze, [at(3.1, 2.4), at(2.4, 3.6), at(0.7, 4.6)], { cap: [false, true] });
  b.loft('inside', m.wood, [at(R - 0.6, -0.6), at(R * 0.5, -0.1), at(0.6, 0.3)], { dk: (i) => (i ? 0 : -0.08) });
}

/** A GLADIUS: a broad waisted blade with a long point, a hollow down its middle in the friend's light, a bronze guard, a round pommel. */
export function sword(b: Solid7, w: { hilt: V3; way: V3; edge: V3; long: number; hand: string }, m: Stuffs): void {
  const steel = b.stuff({ ramp: MARKS.on ? seven7(2, 0) : STEEL, gain: 1.35, lift: 0.1, steps: [2, 2, 2, 3, 4, 5, 6], seam: 0.3, takes: 0, least: 2, bold: 1.5 });
  const core = b.stuff({ ramp: MARKS.on ? seven7(3, 0) : FIRE, takes: 0, glows: true, bold: 1.6, lift: 0.2, least: 3 });
  const g = w.way, e = sq(w.edge, g), n = norm(cross(g, e)), nm = `sword${w.hand}`;
  const P = (u: number, x: number, z = 0): V3 => at3(w.hilt, g, u, e, x, n, z);
  const L = w.long, long2 = L > 35, big = long2 ? 1.45 : L > 25 ? 1.15 : 1;
  const prof: readonly (readonly [number, number])[] = (long2 ? [[4.2, 2.2], [L * 0.5, 1.85], [L * 0.84, 2.1], [L + 3.2, 0.1]] : [[4.2, 2.3], [L * 0.45, 1.75], [L * 0.76, 2.35], [L + 3.2, 0.1]]).map(([u, x]) => [u, x * big] as const);
  for (const z of [1, -1]) for (let i = 0; i < 3; i++) {
    const [u0, x0] = prof[i], [u1, x1] = prof[i + 1];
    for (const sg of [1, -1]) b.quad(nm + (sg > 0 ? 'a' : 'b'), steel, P(u0, 0, 0.75 * z), P(u1, 0, i === 2 ? 0 : 0.75 * z), P(u1, x1 * sg), P(u0, x0 * sg), sg > 0 ? 0.14 : -0.06);
    if (i < 2) b.quad(nm + 'c', core, P(u0, 0.55, 0.8 * z), P(u1, 0.55, 0.8 * z), P(u1, -0.55, 0.8 * z), P(u0, -0.55, 0.8 * z));
  }
  // (guard and pommel stand clear of the fist, before it and behind it, and brighter than the bands on his arm: one sees that he HOLDS it)
  const hilt = b.stuff({ ramp: BRONZE, gain: 1.3, lift: 0.2, steps: [1, 2, 3, 4, 5, 5, 6], seam: 0.5, whole: 5, takes: 0, least: 3 });
  b.block(nm + 'guard', hilt, P(3.6, 0), mul(e, 4.0 * big), mul(g, 0.95), mul(n, 1.7), 0.05);
  b.loft(nm + 'grip', m.leather, [ring(P(long2 ? -9.4 : -4.2, 0), mul(e, 0.9), mul(n, 0.9), 5), ring(P(2.8, 0), mul(e, 0.9), mul(n, 0.9), 5)]);
  b.ball(nm + 'pommel', hilt, P(long2 ? -10.6 : -5.2, 0), mul(e, 2.0), mul(n, 2.0), mul(g, 1.8), 3, 6, 0.05);
  b.glows.push({ a: P(4, 0), b: P(L, 0), r: 4, k: 0.55 });
}

export { steady };
export type { Px };

/** THE SHIELD ALONE, in flight: its face's way in the world and how far it has turned (0 to 1), on a picture of 60 by 60 with its middle at (30, 30). */
export function shieldAlone(n: V3, turn: number, rim: string | null = G_RIM): Px {
  const size = { w: 60, h: 60 }, st = stage('front', 30, 30, size), b = new Solid7();
  b.sun = 0.52;
  const nn = norm(n), x = about(sq([1, 0, 0], nn), nn, turn * 360);
  const bronze = b.stuff({ ramp: BRONZE, gain: 1.35, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 5, spark: 18 }), red = b.stuff({ ramp: RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.6, whole: 4 });
  const bone = b.stuff({ ramp: BRONZE, gain: 1.1, lift: 0.08, steps: [2, 2, 3, 4, 4, 5, 5], bold: 1.5 }), wood = b.stuff({ ramp: LEATHER, gain: 1.1, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 4], seam: 0.4, whole: 4 });
  shieldOn(b, { c: [0, 0, 0], n: nn, up: x, r: SHIELD_R }, { bronze, red, bone, wood });
  return paint7(b, st, [], size.w, size.h, rim).px;
}

/** The stuffs of his sword and his shield alone, for a picture of them without him. */
export function stuffsOfThings(b: Solid7): Record<string, number> {
  b.sun = 0.52;
  return {
    bronze: b.stuff({ ramp: BRONZE, gain: 1.35, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 5, spark: 18 }),
    red: b.stuff({ ramp: MARKS.on ? seven7(4, 0) : RED, gain: 1.3, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.6, whole: 4 }),
    bone: b.stuff({ ramp: MARKS.on ? seven7(5, 0) : BRONZE, gain: 1.1, lift: 0.08, steps: [2, 2, 3, 4, 4, 5, 5], bold: 1.5 }),
    wood: b.stuff({ ramp: LEATHER, gain: 1.1, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 4], seam: 0.4, whole: 4 }),
    leather: b.stuff({ ramp: LEATHER, gain: 1.2, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 4 }),
  };
}
