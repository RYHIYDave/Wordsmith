// THE FLESHMANCER'S ENTRANCE, "YOUR BONES WILL SERVE" (played by godot/scripts/boss_cines/fleshmancer.gd, baked by
// tools/bake_fleshmancer_entrance.ts). Nothing of the game imports this file; his fight's Mob and the skeleton's are only read.
//
// THE SCENE: his own dead lie before him, as many as his first raising calls up (fleshmancer.gd RAISE.n: three). He lifts an open hand
// and they are dragged up with it by the breastbone, toes last; he closes it and TEARS it wide past his shoulder, and what they wore and
// were goes off them as strips of cloth, ash and violet smoke into the skull on his staff; bare bones hang in the air, drop, rattle, and
// one after another the skulls turn.
//
// EVERY PICTURE has its own place on the floor (`DEAD`, `at`), said in picture dots from HIS place, two to a dot of the game's.
// He is three quarters to the eye, turned to the left of the screen, his staff out at arm's length in his right hand: one painting for every
// laying, never a mirror. Only the last turn of the skulls and his staff's last sweep are painted twice, for a hero to the right or the left.
// NO MEAT, NO BLOOD: cloth, ash, smoke.

import { Px } from '../engine/px';
import type { Light } from '../engine/px';
import { along1 } from './along_keys';
import { edge, hash } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME, SOCKET } from './mkit';
import { DAGGER_CULTIST, KNIFE_BODY, KNIFE_REST } from './cultists';
import { FM_BODY, FM_REST, GOLD, fleshmancerBits, gripPix, staffOf, stamp, unit2, withFmLook } from './fleshmancer';
import { FM_ACT_LOOK, fleshmancerActionMob } from './fleshmancer_action';
import { SKELETON3_BODY, SKELETON3_REST, paintBits as paintBones, skeletonBits } from './monster_bones3';
import { paintBits, partOrder, posedOfMob } from './new_mobs3';
import type { Bit, Moment, Put } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, elbowFor, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
export const FR = 1 / 30;
export interface Pic { px: Px; lights: Light[]; ax: number; ay: number }
type P = Partial<Bones>;

// ---------------------------------------------------------------------------------------------
// WHEN (seconds from the gate's fall)

/** His hand begins to rise; they hang; he closes it; the tearing, and all of it off them. */
export const RISE = 0.4;
export const HUNG_AT = 2.45;
export const GRIP = 2.9;
export const TEAR = 3.13;
export const TORN = 3.3;
/** The last of the cloth is in the skull; he stands as in his fight again; the bones drop, each a moment after the one before. */
export const QUIET = 4.25;
export const STOOD = 4.85;
export const DROP = 4.95;
const APART = 0.09;
/** On their feet again; the first skull turns, and how long after it each other does; the last has. */
export const UP = 6.05;
export const TURNS = 6.2;
export const TURN_GAP = 0.32;
const TURN_LONG = 0.42;
export const TURNED = 7.3;
/** His staff's last sweep: how long, and when in it the skull is lowest. */
export const LOWER_LONG = 1.0;
const lin = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** A stage on which the figure faces `deg` to its left of the game's `front` (-135: square to the left of the screen). */
export function faced(deg: number, c: { w: number; h: number; ax: number; ay: number }): Stage {
  const st = turnedStage(stage('front', c.ax, c.ay, c), deg);
  const co = Math.cos(deg * D);
  const si = Math.sin(deg * D);
  const [bx, by, bz] = st.back;
  const row = (a: V3, k: number, b: V3, m: number): V3 => [a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m];
  return { ...st, back: [row(bx, co, by, si), row(by, co, bx, -si), bz] };
}


/** Poses along keys: every number of the bones on one curve through them. */
interface PoseKey { t: number; q: P; deg?: number }
function poseAlong(rest: Bones, keys: readonly PoseKey[], t: number): { q: Posed; deg: number } {
  const full = keys.map((k) => ({ hunch: 0, shrug: 0, ...rest, ...k.q }) as unknown as Record<string, number>);
  const ts = keys.map((k) => k.t);
  const o: Record<string, number> = { ...full[0] };
  for (const f of Object.keys(full[0])) if (typeof full[0][f] === 'number' && !['lhIn', 'rhIn', 'prop', 'stow'].includes(f)) o[f] = along1(ts, full.map((q) => q[f]), t);
  return { q: o as unknown as Posed, deg: along1(ts, keys.map((k) => k.deg ?? 0), t) };
}
/** Nothing of a body under the floor: a hand that would be laid on it, and the whole raised by what else would. */
function onFloor(b: Build, q0: Posed): Posed {
  let q = q0;
  let s = solve(b, q);
  const low = Math.min(s.kneeL[2] - 1.6, s.kneeR[2] - 1.6, s.pelvis[2] - 3.6, s.ribs[2] - 4.4, s.head[2] - 5.2, s.elbowL[2] - 1.6, s.elbowR[2] - 1.6);
  if (low < 0) { q = { ...q, pz: q.pz - low, lfz: q.lfz - low, rfz: q.rfz - low } as Posed; s = solve(b, q); }
  for (let n = 0; n < 4; n++) {
    const toes = Math.min(0, s.toeL[2], s.heelL[2], s.ankleL[2] - 1);
    const toesR = Math.min(0, s.toeR[2], s.heelR[2], s.ankleR[2] - 1);
    if (toes > -0.05 && toesR > -0.05) break;
    // (a leg already at its whole length comes up with the body)
    q = { ...q, pz: q.pz - Math.min(toes, toesR) * (n ? 1 : 0.4), lfz: q.lfz - toes, rfz: q.rfz - toesR } as Posed;
    s = solve(b, q);
  }
  for (const left of [true, false]) {
    const h = left ? s.handL : s.handR;
    if (h[2] >= 1.4) continue;
    const el = left ? s.elbowL : s.elbowR;
    const pole = norm(sub(el, mul(add(left ? s.shoulderL : s.shoulderR, h), 0.5)), [0, 0, 1]);
    q = { ...q, ...(left ? { lhIn: 2, lhx: h[0], lhy: h[1], lhz: 1.4 } : { rhIn: 2, rhx: h[0], rhy: h[1], rhz: 1.4 }) } as Posed;
    const e = elbowFor(b, q, left, pole);
    q = { ...q, ...(left ? { le: e } : { re: e }) } as Posed;
  }
  return q;
}

// ---------------------------------------------------------------------------------------------
// THE DEAD

/** Where each lies, picture dots from his place (right, down). The first is the nearest the eye; the second lies on his back, his hood fallen from his head. */
export const DEAD: ReadonlyArray<{ at: readonly [number, number] }> = [{ at: [-76, 29] }, { at: [-166, 16] }, { at: [-122, -24] }];
const LIE_DEG = [-100, 60, 25];
const HANG_DEG = [-6, 26, 2];
export const DEAD_CANVAS = { w: 200, h: 190, ax: 100, ay: 150 };
/** Violet rag, the last of the robe, where the raised dead of the fight have their teal one. */
export const LAST_RAG: Ramp = ['#1e0e38', '#1e0e38', '#40206a', '#6e4498', '#6e4498'];
/** Their robes a step lighter than the floor's own, so that they are seen lying on it. */
const LIGHTER = new Map(Object.entries({
  '#1e0e38': '#2a1650', '#40206a': '#59318e', '#6e4498': '#8f62bd', '#150a2a': '#1f1040', '#2e144c': '#452371', '#523078': '#7048a0',
  '#120e1c': '#1e1830', '#262036': '#3c3456', '#3e3652': '#60567c', '#221c30': '#302844', '#3a3250': '#544a70', '#584e72': '#7c7098',
}).map(([a, b]) => [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)]));

/** Lying: on his face, an arm under him; on his back, arms flung out; across from them, on his face too. */
const LIES: readonly P[] = [
  { px: 8, pz: -24.5, pitch: 84, bend: 6, yaw: 10, faceUp: -10, faceTurn: 70, faceTilt: 20, lfx: -16, rfx: -15, lfy: 4.5, rfy: -2.5, lfz: 1.2, rfz: 1.2, lfp: 85, rfp: 85, lk: 0, rk: 0, rhx: 9, rhy: -6, rhz: 2, re: 40, lhx: 5, lhy: 8, lhz: -4, le: -30, draw: 0.6 },
  { px: -8, pz: -24.5, pitch: -86, bend: -3, yaw: -8, twist: 6, faceUp: 60, faceTurn: 30, faceTilt: 0, lfx: 17, rfx: 14, lfy: 5, rfy: -7, lfz: 1.5, rfz: 1.5, lfp: -70, rfp: -70, lk: 30, rk: -40, lkUp: 60, rkUp: 60, rhx: -4, rhy: -17, rhz: 3, re: 40, lhx: -4, lhy: 12, lhz: -13, le: 30, draw: 0.8 },
  { px: 8, pz: -24.2, pitch: 82, bend: 10, yaw: -14, faceUp: -10, faceTurn: -70, faceTilt: -20, lfx: -9, rfx: -16, lfy: 9, rfy: -3, lfz: 1.2, rfz: 1.2, lfp: 85, rfp: 85, lk: 50, rk: 0, rhx: 6, rhy: -8, rhz: 16, re: 40, lhx: 6, lhy: 9, lhz: -12, le: -30, draw: 0.7 },
];
/** DRAGGED: the breast up first, everything else hanging from it, the hips still on the floor, the feet behind. */
const DRAGGED: readonly P[] = [
  { px: 1, pz: -17, pitch: 26, bend: -30, faceUp: -30, faceTurn: 10, faceTilt: 14, lfx: -19, rfx: -17, lfy: 3, rfy: -3, lfz: 1, rfz: 1, lfp: 80, rfp: 80, rhx: 0, rhy: -6, rhz: -22, re: 0, lhx: 0, lhy: 6, lhz: -22, le: 0, draw: 0.3 },
  { px: -3, pz: -19, pitch: -40, bend: -26, faceUp: 66, faceTurn: 8, faceTilt: -10, lfx: 13, rfx: 11, lfy: 3, rfy: -4, lfz: 1, rfz: 1, lfp: -20, rfp: -24, lk: 20, rk: -20, lkUp: 50, rkUp: 50, rhx: -14, rhy: -7, rhz: -18, re: 0, lhx: -14, lhy: 7, lhz: -18, le: 0, draw: 0.3 },
  { px: 1, pz: -17, pitch: 28, bend: -30, faceUp: -30, faceTurn: -14, faceTilt: -12, lfx: -15, rfx: -19, lfy: 4, rfy: -3, lfz: 1, rfz: 1, lfp: 80, rfp: 80, rhx: 0, rhy: -6, rhz: -22, re: 0, lhx: 0, lhy: 6, lhz: -22, le: 0, draw: 0.3 },
];
/** HUNG BY THE BREASTBONE: the chest highest, the back bowed over nothing, the head fallen back, arms and legs hanging straight down. */
const HUNG: P = {
  px: 0, pz: 13, pitch: -20, bend: -30, twist: 0, roll: 0, side: 0, yaw: 0, faceUp: 58, faceTurn: 0, faceTilt: 0,
  lfx: -5, lfy: 0.6, lfz: 12, lfp: 52, lft: 6, rfx: -9, rfy: -0.6, rfz: 15, rfp: 56, rft: -6, lk: 0, rk: 0, lkUp: 0, rkUp: 0,
  rhx: -14, rhy: -5, rhz: -19, re: 0, lhx: -14, lhy: 5, lhz: -19, le: 0, draw: 0.25, gale: 0,
};
const HANGS: readonly P[] = [
  { faceTilt: 10, roll: -3 },
  { pz: 15, lfz: 17, rfz: 14, lfx: -10, rfx: -6, faceTilt: -14, roll: 4, twist: 8 },
  { pz: 12, lfz: 13, rfz: 11, faceTilt: 6, roll: 2, twist: -8 },
];
/** ... its toes still on the floor. */
const TIPTOE: P = { pz: -3, pitch: -12, bend: -30, faceUp: 40, lfz: 1.5, rfz: 1.5, lfx: -9, rfx: -13, lfp: 66, rfp: 70, rhx: -9, lhx: -9, rhz: -21, lhz: -21 };
/** TORN: jerked up and toward him by the breastbone, everything loose flung out behind. */
const JERKED: readonly P[] = [
  { pz: 17, px: 6, pitch: -30, bend: -26, faceUp: 14, faceTurn: -20, faceTilt: 14, rhx: -13, rhy: -17, rhz: 4, lhx: -9, lhy: 19, lhz: 8, re: 50, le: 50, lfx: -7, lfz: -6, lfy: 7, rfx: -20, rfz: 4, rfy: -6, lk: 14, rk: -18, draw: 1 },
  { pz: 20, px: 5, pitch: -26, bend: -30, twist: 10, faceUp: 12, faceTurn: -40, faceTilt: -16, rhx: -8, rhy: -19, rhz: 11, lhx: -15, lhy: 14, lhz: -10, re: 60, le: 30, lfx: -22, lfz: 8, lfy: 7, rfx: -7, rfz: -4, rfy: -5, lk: 16, rk: -6, draw: 0.95 },
  { pz: 17, px: 5, pitch: -28, bend: -24, twist: -10, faceUp: 10, faceTurn: -20, faceTilt: 10, rhx: -16, rhy: -14, rhz: -6, lhx: -6, lhy: 18, lhz: 14, re: 40, le: 60, lfx: -9, lfz: -6, lfy: 5, rfx: -19, rfz: 6, rfy: -7, lk: 10, rk: -12, draw: 0.9 },
];
/** When each is taken hold of. */
const TAKEN = [RISE + 0.12, RISE + 0.0, RISE + 0.24];
const robedKeys = [0, 1, 2].map((i): PoseKey[] => {
  const a = TAKEN[i];
  const long = HUNG_AT - a;
  const hung = { ...HUNG, ...HANGS[i] };
  return [
    { t: 0, q: LIES[i], deg: LIE_DEG[i] },
    { t: a, q: LIES[i], deg: LIE_DEG[i] },
    { t: a + long * 0.42, q: { ...LIES[i], ...DRAGGED[i] }, deg: LIE_DEG[i] + (HANG_DEG[i] - LIE_DEG[i]) * 0.35 },
    { t: a + long * 0.74, q: { ...hung, ...TIPTOE }, deg: LIE_DEG[i] + (HANG_DEG[i] - LIE_DEG[i]) * 0.85 },
    { t: HUNG_AT + 0.02 * i, q: hung, deg: HANG_DEG[i] },
    { t: TEAR, q: hung, deg: HANG_DEG[i] },
    { t: TORN - 0.03 + 0.012 * i, q: { ...hung, ...JERKED[i] }, deg: HANG_DEG[i] },
    { t: TORN + 0.3, q: { ...hung, ...JERKED[i] }, deg: HANG_DEG[i] },
  ];
});
/** Its bones alone: hanging still, dropped, on one knee with its hand on its blade, shaken straight, stood. Seen as it lands from before it. */
export const STANDS_DEG = -45;
const BONE_HUNG: P = { ...HUNG, pz: 14, pitch: -10, bend: -16, faceUp: -34, draw: 0.2 };
const KNEE: P = {
  pz: -11.5, px: 1, pitch: 20, bend: 34, faceUp: -44, faceTurn: 0, faceTilt: 4, roll: 0, twist: 14, side: 0,
  lfx: 6, lfy: 1.5, lfz: 0, lfp: 0, lft: 10, lk: 14, rfx: -9, rfy: -1.5, rfz: 1.0, rfp: 52, rft: -10, rk: -16, lkUp: 0, rkUp: 0,
  lhx: 13, lhy: 3, lhz: -19, le: 0, rhx: 7, rhy: -5, rhz: -17, re: 10, wAz: 24, wEl: -4, draw: 0.1,
};
const boneKeys = [0, 1, 2].map((i): PoseKey[] => {
  const d = DROP + APART * i;
  const hung = { ...HUNG, ...HANGS[i] };
  const still = { ...BONE_HUNG, pz: 13 + 2 * (i === 1 ? 1 : 0), roll: i === 1 ? 4 : -3, faceTilt: i === 1 ? -12 : 10, lfx: -3, rfx: -6, lfz: 13, rfz: 15 };
  return [
    { t: TEAR, q: hung, deg: HANG_DEG[i] },
    { t: TORN - 0.03 + 0.012 * i, q: { ...hung, ...JERKED[i] }, deg: HANG_DEG[i] },
    { t: TORN + 0.3, q: { ...hung, ...JERKED[i] }, deg: HANG_DEG[i] },
    { t: TORN + 0.82, q: { ...still, lfx: 3, rfx: 1, pitch: -4 }, deg: HANG_DEG[i] * 0.7 },
    { t: QUIET + 0.2, q: still, deg: HANG_DEG[i] * 0.5 },
    { t: d, q: { ...still, lfx: -4, rfx: -7 }, deg: HANG_DEG[i] * 0.5 },
    { t: d + 0.17, q: { ...KNEE, pz: 1, pitch: 6, bend: 12, faceUp: -20, lfz: 0.6, rfz: 2, rfx: -4, lhz: -14, wEl: -30 }, deg: -34 },
    { t: d + 0.27, q: KNEE, deg: STANDS_DEG },
    { t: d + 0.5, q: { ...KNEE, pz: -10.6 }, deg: STANDS_DEG },
    { t: UP - 0.12 + 0.06 * i, q: { faceUp: -34 }, deg: STANDS_DEG },
    { t: TURNS + TURN_GAP * i, q: { faceUp: -30 }, deg: STANDS_DEG },
  ];
});
const momentAt = (s: Skeleton, q: Posed, t: number, come: V3 = [0, 0, 0]): Moment => ({ s, q, t, come, wind: (t * 0.6) % 1, blur: false, glint: 0, bare: false, skull: false }) as unknown as Moment;
/** THE BARE HEAD of the one whose hood has fallen back: pale, shorn, his eyes shut; the hood in folds behind his neck. */
function bareHead(put: Put, s: Skeleton): void {
  const [f, l, u] = s.face;
  const c = add(s.head, add(mul(f, 0.6), mul(u, 0.4)));
  const skin: Ramp = ['#6a5866', '#6a5866', '#a48e8c', '#d4c2b6', '#e6d8ca'];
  const hair = ['#241a2e', '#3a2c44', '#4e3e58'];
  put('head', 'head', {
    k: 'ball', c, ax: [mul(f, 4.5), mul(l, 3.9), mul(u, 5.0)],
    skin: (v, tone) => {
      if (v[2] > 0.92 - 0.3 * v[0] || v[0] < -0.5) return hair[Math.min(2, Math.max(0, tone - 1))];
      // (shut: a dark line each side of the nose; his mouth)
      if (v[0] > 0.3 && Math.abs(v[2] - 0.06) < 0.1 && Math.abs(v[1]) > 0.2 && Math.abs(v[1]) < 0.66) return '#4a3a44';
      if (v[0] > 0.4 && Math.abs(v[2] + 0.5) < 0.08 && Math.abs(v[1]) < 0.34) return '#7a5c66';
      return skin[tone];
    },
  });
  const cowl: Ramp = ['#150a2a', '#150a2a', '#2e144c', '#523078', '#523078'];
  put('cowl', 'cowl', { k: 'ball', c: add(s.neck, add(mul(s.chest[0], -2.8), mul(s.chest[2], 0.6))), ax: [mul(s.chest[0], 3.4), mul(s.chest[1], 5.6), mul(s.chest[2], 2.8)], skin: cowl });
  put('cowl', 'cowl', { k: 'rod', a: add(s.neck, mul(s.chest[0], -4.6)), b: add(s.neck, add(mul(s.chest[0], -8.2), [0, 0, -3])), ra: 2.4, rb: 0.7, ramp: cowl });
}
/** One of them in his robe, as he is posed `t` seconds in. */
export function robedNow(i: number, t: number): { q: Posed; s: Skeleton; deg: number } {
  const { q: q0, deg } = poseAlong({ ...KNIFE_REST, lhIn: 0, rhIn: 0 }, robedKeys[i], t);
  // (hanging, they sway, arms and feet after the rest)
  const sway = lin(t, TAKEN[i] + 0.7, HUNG_AT) * (1 - lin(t, TEAR - 0.04, TEAR));
  const w = Math.sin(t * 3.4 + i * 2.1);
  const w2 = Math.sin(t * 3.4 + i * 2.1 - 0.9);
  const q = onFloor(KNIFE_BODY, { ...q0, out: 1, roll: q0.roll + 2.2 * w * sway, lhx: q0.lhx + 1.8 * w2 * sway, rhx: q0.rhx + 1.8 * w2 * sway, lfx: q0.lfx + 2 * w2 * sway, rfx: q0.rfx + 2 * w2 * sway } as Posed);
  return { q, s: solve(KNIFE_BODY, q), deg };
}
function robedAt(i: number, t: number, st: (deg: number) => Stage): { px: Px; s: Skeleton; st: Stage } {
  const { q, s, deg } = robedNow(i, t);
  const stg = st(deg);
  const bare = i === 1;
  const bits: Bit[] = DAGGER_CULTIST.bits(stg, momentAt(s, q, t, t > TEAR ? [-4, 0, 0] : [0, 0, 0]))
    .filter((b) => b.part !== 'dagger' && b.shape.k !== 'glow' && !(bare && b.part === 'cowl'))
    .flatMap((b): Bit[] => {
      if (b.part !== 'robe' || b.shape.k !== 'cloth') return [b];
      // (whole at its hem, and the hem of gold)
      const { torn: _torn, ...whole } = b.shape;
      const last = whole.rings[whole.rings.length - 1];
      return [{ ...b, shape: whole }, { part: 'robe', piece: 'robe', shape: { k: 'band', ring: { c: add(last.c, [0, 0, 0.7]), u: last.u, v: last.v }, ramp: GOLD, rows: 1 } }];
    });
  if (bare) bareHead((part, piece, shape) => bits.push({ part, piece, shape }), s);
  paintBits(stg, bits, s.pelvis);
  const px = stg.whole(null);
  for (let k = 0; k < px.d.length; k += 4) {
    const c = LIGHTER.get((px.d[k] << 16) | (px.d[k + 1] << 8) | px.d[k + 2]);
    if (c !== undefined && px.d[k + 3]) { px.d[k] = c >> 16; px.d[k + 1] = (c >> 8) & 255; px.d[k + 2] = c & 255; }
  }
  return { px, s, st: stg };
}
/** Their breastbones as they are torn: the bones hang from the same one, and come back to their own as they still. */
const HELD_UP = [0, 1, 2].map((i): V3 => {
  const at = (b: Build, rest: Bones, keys: readonly PoseKey[]): V3 => solve(b, onFloor(b, poseAlong({ ...rest, lhIn: 0, rhIn: 0 }, keys, TORN).q)).neck;
  return sub(at(KNIFE_BODY, KNIFE_REST, robedKeys[i]), at(SKELETON3_BODY, SKELETON3_REST, boneKeys[i]));
});
/** Its bones, `t` seconds in; `to`: the way it is turned at last (0: down the screen and to the right; -90: to the left). */
export function bonesNow(i: number, t: number, to: number): { q: Posed; s: Skeleton; deg: number } {
  const b = SKELETON3_BODY;
  const k = poseAlong({ ...SKELETON3_REST, lhIn: 0, rhIn: 0 }, boneKeys[i], t);
  let q = k.q;
  let deg = k.deg;
  const d = DROP + APART * i;
  const held = 1 - smooth(lin(t, TORN + 0.3, QUIET + 0.2));
  const o = mul(HELD_UP[i], held);
  q = { ...q, px: q.px + o[0], py: q.py + o[1], pz: q.pz + o[2], lfx: q.lfx + o[0], rfx: q.rfx + o[0], lfz: q.lfz + o[2], rfz: q.rfz + o[2] } as Posed;
  // (stilling in the air, a creak from side to side)
  const hangs = lin(t, TORN + 0.4, QUIET) * (1 - lin(t, d - 0.05, d));
  q.roll += 2.4 * Math.sin(t * 5 + i * 2) * hangs;
  // (it shakes itself, the skull and the cage knocked from side to side)
  const shake = lin(t, d + 0.42, d + 0.5) * (1 - lin(t, UP - 0.12, UP + 0.06));
  const f = Math.round((t - d) * 30);
  q.pt = [1.3, 0, -1.3, 0][((f % 4) + 4) % 4] * shake;
  q.roll += [2.5, 0, -2.5, 0][(((f + 1) % 4) + 4) % 4] * shake;
  q.draw += 0.5 * shake * (f & 2 ? 1 : 0);
  // THE SKULL TURNS, and the rest after it
  const a = TURNS + TURN_GAP * i;
  const head = smooth(lin(t, a, a + 0.2));
  const body = smooth(lin(t, a + 0.12, a + TURN_LONG));
  if (t >= a) {
    const R = SKELETON3_REST;
    deg = STANDS_DEG + (to - STANDS_DEG) * body;
    q.faceTurn = R.faceTurn + (to - STANDS_DEG) * (head - body);
    q.faceUp = -30 + (R.faceUp + 30) * head;
  }
  q.out = t < a + 0.12 ? 1 : 0;
  if (t >= a + 0.12) q.draw += 0.55 * (1 - lin(t, a + 0.16, a + TURN_LONG));
  q = onFloor(b, q);
  return { q, s: solve(b, q), deg };
}
/** When its hand closes on its blade. */
export const GRABS = (i: number): number => DROP + APART * i + 0.27;
type BoneBits = ReturnType<typeof skeletonBits>['bits'];
function bonedAt(i: number, t: number, to: number, st: (deg: number) => Stage): { px: Px; s: Skeleton; st: Stage; lights: Light[] } {
  const { q, s, deg } = bonesNow(i, t, to);
  const stg = st(deg);
  const mo = { s, q, come: [0, 0, 0] as V3, wind: 0, trail: [[s.handL, s.handL]] as [V3, V3][] };
  const { bits, lights } = skeletonBits(stg, mo);
  const armed = t >= GRABS(i) - 1e-6;
  const shreds = 14 * (1 - lin(t, TORN + 0.3, UP));
  const own = bits.filter((b) => (armed || b.part !== 'sword') && b.part !== 'streak').map((b) => {
    if (b.part === 'rag' && b.shape.k === 'cloth') return { ...b, shape: { ...b.shape, ramp: LAST_RAG, torn: b.shape.torn?.map((n, j) => Math.max(n, Math.round(shreds * (0.4 + 0.6 * hash(j, i, 57))))) } };
    if (b.part === 'knot' && b.shape.k === 'ball') return { ...b, shape: { ...b.shape, skin: LAST_RAG } };
    return b;
  }) as BoneBits;
  paintBones(stg, own, s.pelvis);
  return { px: stg.whole(null), s, st: stg, lights };
}
/** ITS BLADE, lying by where it will kneel, till its hand is on it. */
export function paintBlade(i: number): Pic {
  const c = DEAD_CANVAS;
  const { q, s } = bonesNow(i, GRABS(i), 0);
  const st = faced(STANDS_DEG, c);
  const { bits } = skeletonBits(st, { s, q, come: [0, 0, 0], wind: 0, trail: [[s.handL, s.handL]] });
  paintBones(st, bits.filter((b) => b.part === 'sword'), s.pelvis);
  return { px: st.whole(null), lights: [], ax: c.ax, ay: c.ay };
}
/** How far across each the tearing has gone, dots from the middle of him: off the far side of him first. The nearest one's is the slowest. */
export const PEEL = (i: number, t: number): number => -46 + 92 * (i === 0 ? along1([TEAR, TEAR + 0.1, TEAR + 0.27, TEAR + 0.4], [0, 0.47, 0.55, 1], t) : lin(t, TEAR + 0.02 * i, TEAR + 0.02 * i + 0.17));
const bareBy = (line: readonly (readonly [number, number])[], off: number) => (x: number, y: number): boolean => {
  let i = 0;
  while (i < line.length - 2 && y > line[i + 1][1]) i++;
  const [a, b] = [line[i], line[i + 1]];
  const mid = a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / Math.max(1, b[1] - a[1])));
  return x < mid + off + (hash(Math.floor(y / 3), 4, 91) - 0.5) * 7 + 3 * Math.sin(y * 0.3);
};
/** One of his dead, `t` seconds in; `to` as in `bonesNow`. `other`: its bones painted by another hand (art/fleshmancer_dead_anew.ts), with or without the edge of light; `robed`: itself in its robe too. */
export function paintDead(i: number, t: number, to: number, other?: (i: number, t: number, to: number, rim: boolean) => { px: Px; lights: Light[] }, robed?: (i: number, t: number) => { px: Px }): Pic {
  const c = DEAD_CANVAS;
  const st = (deg: number): Stage => faced(deg, c);
  const lights: Light[] = [];
  const peel = PEEL(i, t);
  let px: Px;
  let at: readonly [number, number, number?];
  if (t < TEAR || peel < 46) {
    const r = robedAt(i, t, st);
    px = robed ? robed(i, t).px : r.px;
    at = r.st.at(r.s.ribs);
    if (t >= TEAR) {
      const bone = other ? other(i, t, to, false).px : bonedAt(i, t, to, st).px;
      const bareAt = bareBy([r.s.head, r.s.neck, r.s.ribs, r.s.pelvis].map((v) => { const p = r.st.at(v); return [p[0], p[1]] as const; }), peel);
      const out = new Px(px.w, px.h);
      for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) out.set(x, y, (bareAt(x, y) ? bone : px).get(x, y));
      // (the edge of what is being pulled off him, burning)
      for (let y = 1; y < px.h - 1; y++) for (let x = 1; x < px.w - 1; x++) if (!bareAt(x, y) && bareAt(x - 1, y) && px.has(x, y)) { out.set(x, y, FLAME[2]); if (hash(x, y, 7) > 0.5 && px.has(x + 1, y)) out.set(x + 1, y, FLAME[1]); }
      px = out;
    }
  } else {
    const b = bonedAt(i, t, to, st);
    const o = other ? other(i, t, to, true) : b;
    px = o.px;
    at = b.st.at(b.s.ribs);
    lights.push(...o.lights);
  }
  // (what they are held up by: a small light in the breast)
  const hold = smooth(lin(t, TAKEN[i] - 0.1, TAKEN[i] + 0.25)) * (1 - lin(t, DROP + APART * i - 0.1, DROP + APART * i));
  if (hold > 0.02) lights.push({ x: at[0], y: at[1], r: 13, color: SOCKET, a: 0.34 * hold * (t > TEAR ? 0.45 : 1) });
  if (t > TAKEN[i] && !(other && peel >= 46)) edge(px, ENEMY_RIM);
  return { px, lights, ax: c.ax, ay: c.ay };
}

// ---------------------------------------------------------------------------------------------
// HIM

export const HIM_CANVAS = { w: 300, h: 290, ax: 150, ay: 220 };
/** x the way he is turned (`deg`), y to his left, z up. `tip`: how far his staff leans, degrees along x and out to his right. `fire`: the skull's jaws. `glow`: how strongly his work lights him from below. */
interface HimKey { t: number; deg?: number; q?: P; L?: V3; eL?: V3; R?: V3; eR?: V3; tip?: readonly [number, number]; fire?: number; glow?: number }
type HimFull = Required<HimKey>;
const LOOKING: Omit<HimFull, 't'> = {
  deg: -84, q: { pz: 6, px: 0, pitch: 4, bend: 8, twist: 0, hunch: 14, faceUp: -20, faceTurn: -10, draw: 0.9, pt: 0.1, gale: 0.05, roll: 0 },
  L: [13, 12, 49], eL: [-0.5, 0.8, -0.4], R: [5, -29, 43], eR: [-0.4, -0.5, -0.8], tip: [2, 5], fire: 0, glow: 0.35,
};
const filled = (keys: readonly HimKey[]): HimFull[] => {
  let was = LOOKING;
  return keys.map((k) => { const { t, ...r } = k; was = { ...was, ...r, q: { ...was.q, ...r.q } }; return { ...was, t }; });
};
const HIM = filled([
  { t: 0 },
  { t: RISE },
  // (the hand turned up, and slowly, slowly raised: all three on it)
  { t: RISE + 0.35, L: [15, 22, 50], eL: [-0.3, 0.6, -0.8], q: { draw: 0.3, bend: 6 } },
  { t: 1.5, L: [13, 29, 62], q: { draw: 0, pz: 8, bend: 0, hunch: 8, faceUp: -12, faceTurn: -14, twist: 3, pt: 0.3, gale: 0.12 }, fire: 0.15, glow: 0.6 },
  { t: HUNG_AT, L: [8, 34, 80], q: { pz: 11.5, pitch: -3, bend: -6, hunch: 2, faceUp: 2, twist: 6, pt: 0.45, gale: 0.2 }, fire: 0.25, glow: 0.8 },
  { t: GRIP - 0.06, L: [8, 34, 81], q: { pz: 12 } },
  // (he takes hold: the hand shut, thrown out toward them, his whole weight after it, wound the other way)
  { t: TEAR - 0.02, deg: -90, L: [25, 16, 57], eL: [0, 0.8, -0.5], q: { pz: 7, px: 5, pitch: 6, bend: 8, twist: -14, faceUp: 0, faceTurn: -6, roll: 5, pt: 0.7, gale: 0.1, draw: 1 }, tip: [8, 9], fire: 0.6, glow: 1 },
  // (and TEARS: hips, back, shoulder, and the fist last and furthest, wide past his shoulder)
  { t: TEAR + 0.05, deg: -80, L: [14, 32, 72], eL: [-0.4, 0.7, 0.3], q: { px: 0, pitch: -2, bend: 0, twist: 14, roll: -2, gale: 0.7 }, fire: 1 },
  { t: TORN, deg: -62, L: [-12, 42, 84], eL: [-0.6, 0.2, 0.6], R: [9, -28, 42], q: { pz: 13, px: -7, pitch: -5, bend: -5, twist: 30, side: -10, roll: -10, faceUp: 6, faceTurn: -26, gale: 1, pt: 1 }, tip: [16, 12], fire: 1, glow: 1 },
  { t: TORN + 0.12, L: [-16, 43, 87], q: { px: -8.5, pitch: -6, bend: -6, twist: 33, side: -12, roll: -12, gale: 1 } },
  { t: QUIET - 0.2, L: [-15, 42, 85], q: { px: -8, gale: 0.75 }, fire: 0.9 },
  { t: STOOD, deg: -90, L: [5, 20, 58], q: { pz: 6, px: 0, pitch: 0, bend: 2, twist: 4, side: 0, roll: 0, faceUp: -2, faceTurn: 4, gale: 0.1, pt: 0.1 }, tip: [2, 6], fire: 0, glow: 0.2 },
]);
/** HIS STAFF'S LAST SWEEP, from his fight's stand and back to it: the skull thrown down at the hero, held, and up again. */
const LOWER: readonly { t: number; k: number }[] = [{ t: 0, k: 0 }, { t: 0.1, k: -0.12 }, { t: 0.3, k: 1 }, { t: 0.62, k: 1 }, { t: LOWER_LONG - 0.04, k: 0 }, { t: LOWER_LONG, k: 0 }];

const FIST_FROM = GRIP + 0.05;
const NUMS = ['deg', 'fire', 'glow'] as const;
function himKeyed(t: number): HimFull {
  const ts = HIM.map((k) => k.t);
  const vec = (f: 'L' | 'R' | 'eL' | 'eR'): V3 => [0, 1, 2].map((i) => along1(ts, HIM.map((k) => k[f][i]), t)) as unknown as V3;
  const o = { t, L: vec('L'), R: vec('R'), eL: vec('eL'), eR: vec('eR'), tip: [0, 1].map((i) => along1(ts, HIM.map((k) => k.tip[i]), t)) as unknown as [number, number], q: poseAlong(FM_REST, HIM.map((k) => ({ t: k.t, q: { yaw: 0, prop: 0, pAz: 0, pEl: 0, ...k.q } })), t).q } as unknown as HimFull & Record<string, number>;
  for (const f of NUMS) o[f] = along1(ts, HIM.map((k) => k[f]), t);
  return o;
}
/** A staff leaning so far along x and out to his right, as the pose says it. */
const wayOf = (tip: readonly [number, number]): { wAz: number; wEl: number } => {
  const v = norm([Math.tan(tip[0] * D), -Math.tan(tip[1] * D), 1]);
  return { wAz: Math.atan2(v[1], v[0]) / D, wEl: Math.asin(v[2]) / D };
};
const elbowOf = (s: Skeleton, left: boolean): V3 => norm(sub(left ? s.elbowL : s.elbowR, mul(add(left ? s.shoulderL : s.shoulderR, left ? s.handL : s.handR), 0.5)), [0, 0, -1]);
function held(q0: Posed, L: V3, eL: V3, R: V3, eR: V3): Posed {
  const q = { ...q0, lhIn: 2, rhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhx: R[0], rhy: R[1], rhz: R[2] } as Posed;
  q.le = elbowFor(FM_BODY, q, true, eL);
  q.re = elbowFor(FM_BODY, q, false, eR);
  return q;
}
const STAND_Q = (): Posed => posedOfMob(fleshmancerActionMob(), 'stand', 0);
export interface HimNow { q: Posed; s: Skeleton; deg: number; fire: number; glow: number; fist: boolean; drag: number }
export function himNow(t: number): HimNow {
  const k = himKeyed(t);
  // (a hand that lifts three men is not still)
  const strain = lin(t, 1.2, HUNG_AT) * (1 - lin(t, GRIP, GRIP + 0.1)) + 0.8 * lin(t, TORN, TORN + 0.1) * (1 - lin(t, QUIET - 0.2, QUIET));
  const sh = (a: number, b: number): number => (Math.sin(t * 41 + b) * 0.6 + Math.sin(t * 27 + b * 2) * 0.4) * a * strain;
  const L: V3 = [k.L[0] + sh(0.5, 1), k.L[1] + sh(0.5, 2), k.L[2] + sh(0.9, 3)];
  let q = held({ ...k.q, ...wayOf(k.tip) } as Posed, L, norm(k.eL), k.R, norm(k.eR));
  let s = solve(FM_BODY, q);
  // (into his fight's own stand)
  const c = smooth(lin(t, QUIET - 0.1, STOOD));
  if (c > 0) {
    const S0 = STAND_Q();
    const ss = solve(FM_BODY, S0);
    const a = { hunch: 0, shrug: 0, ...q } as unknown as Record<string, number>;
    const b = { hunch: 0, shrug: 0, ...S0 } as unknown as Record<string, number>;
    const o = { ...a };
    for (const f of Object.keys(a)) if (typeof b[f] === 'number' && !['lhIn', 'rhIn', 'prop'].includes(f)) o[f] = a[f] + (b[f] - a[f]) * c;
    const w = norm(lerp3(s.point, ss.point, c));
    o.wAz = Math.atan2(w[1], w[0]) / D;
    o.wEl = Math.asin(w[2]) / D;
    q = held(o as unknown as Posed, lerp3(s.handL, ss.handL, c), norm(lerp3(elbowOf(s, true), elbowOf(ss, true), c)), lerp3(s.handR, ss.handR, c), norm(lerp3(elbowOf(s, false), elbowOf(ss, false), c)));
    s = solve(FM_BODY, q);
  }
  const drag = along1([TEAR, TORN, TORN + 0.1, TORN + 0.42, TORN + 0.7, STOOD - 0.1], [0, 0.9, 1, 0.45, -0.18, 0], t);
  return { q, s, drag, deg: k.deg, fire: k.fire, glow: k.glow, fist: t < RISE + 0.12 || (t >= FIST_FROM && t < QUIET + 0.1) };
}
const HIS = new Set(['robe', 'hood', 'mantle', 'trim', 'collar', 'opening', 'tail0', 'tail1', 'tail2', 'sleeveL', 'sleeveR']);
export interface HimPic extends Pic { skull: readonly [number, number]; hand: readonly [number, number] }
function paintedHim(h: HimNow, t: number, come: V3): HimPic {
  const c = HIM_CANVAS;
  const st = faced(h.deg, c);
  const { q, s } = h;
  const look = { ...FM_ACT_LOOK, maw: () => h.fire, jaw: () => 4 * h.fire };
  const { bits, sk } = withFmLook(look, () => ({ bits: fleshmancerBits(st, momentAt(s, q, t, come)), sk: staffOf(s).skull }));
  // HIS ROBE THROWN BY THE PULL: from the waist down it stays behind the body torn away from it, the hem most, and swings after
  if (h.drag) {
    const top = s.pelvis[2] + 2;
    const move = (v: V3): V3 => { const k = Math.max(0, (top - v[2]) / top); return k ? add(v, [22 * h.drag * k ** 1.3, -9 * h.drag * k ** 1.3, 7 * Math.abs(h.drag) * k ** 2]) : v; };
    bits.forEach((b, i) => {
      if (!/^(robe|tail\d|embers)$/.test(b.part)) return;
      const sh = b.shape;
      if (sh.k === 'rod') bits[i] = { ...b, shape: { ...sh, a: move(sh.a), b: move(sh.b) } };
      else if (sh.k === 'mote') bits[i] = { ...b, shape: { ...sh, p: move(sh.p) } };
      else if (sh.k === 'cloth') bits[i] = { ...b, shape: { ...sh, rings: sh.rings.map((q) => (q.c[2] < top ? { ...q, c: move(q.c), ...(q.pts ? { pts: q.pts.map(move) } : {}) } : q)) } };
    });
  }
  const g = st.at(s.handL);
  if (h.fist) {
    // (closed: on what he has hold of)
    const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].part === 'handL') bits.splice(i, 1);
    const e = st.at(s.elbowL);
    stamp(st, put, 'fistL', 'fistL', gripPix([Math.floor(g[0]) + 0.5, Math.floor(g[1]) + 0.5], unit2([1, 0.55]), unit2([e[0] - g[0], e[1] - g[1]]), 0.6), add(s.handL, mul(st.eye, 2.4)));
  }
  const lights = paintBits(st, bits, s.pelvis);
  let ids: Int16Array = new Int16Array(0);
  const px = st.whole(ENEMY_RIM, (x) => (ids = x.slice()));
  const names = partOrder(bits);
  const [sx, sy] = st.at(sk);
  // WHAT HE DOES LIGHTS HIM: from below and before him, the inside of his hood and his breast most, in three steps
  if (h.glow > 0.02) {
    const [f] = s.chest;
    const [lx, ly] = st.at(add(s.ribs, [f[0] * 11, f[1] * 11, -9]));
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
      const k = y * px.w + x;
      if (!px.d[k * 4 + 3] || ids[k] < 0 || !HIS.has(names[ids[k]])) continue;
      const near = Math.max(1 - Math.hypot(x - lx, (y - ly) * (y < ly ? 0.72 : 1.3)) / 34, h.fire * (0.9 - Math.hypot(x - sx, y - sy) / 40));
      // (the dark of his hood stays dark, for the eyes in it; and what is turned from the light goes down as the rest comes up)
      const dark = px.d[k * 4] + px.d[k * 4 + 1] + px.d[k * 4 + 2] < 90;
      const step = (near > 0.62 ? 1 : near > 0.36 ? 0.6 : near > 0.12 ? 0.28 : -0.55) * h.glow * (dark ? 0 : 1);
      if (step < 0) for (let j = 0; j < 3; j++) px.d[k * 4 + j] = Math.round(px.d[k * 4 + j] * (1 + 0.5 * step));
      if (step <= 0) continue;
      [30, 8, 14].forEach((a, j) => { px.d[k * 4 + j] = Math.min(255, Math.round(px.d[k * 4 + j] * (1 + 0.2 * step) + a * step)); });
    }
  }
  if (h.fire > 0.05) lights.push({ x: sx, y: sy, r: 22 + 14 * h.fire, color: SOCKET, a: 0.4 * h.fire });
  return { px, lights, ax: c.ax, ay: c.ay, skull: [sx - c.ax, sy - c.ay], hand: [g[0] - c.ax, g[1] - c.ay] };
}
export function paintHim(t: number): HimPic {
  const h = himNow(t);
  const was = himNow(Math.max(0, t - FR));
  return paintedHim(h, t % 1.2, sub(h.s.pelvis, was.s.pelvis));
}
/** Where his hood is, picture dots from his place. */
export function hoodAt(t: number): readonly [number, number] {
  const h = himNow(t);
  const c = HIM_CANVAS;
  const a = faced(h.deg, c).at(h.s.head);
  return [a[0] - c.ax, a[1] - c.ay];
}
/** Looking down at them, till the gate falls: once round in 1.2 s, only his fires and his hem stirring. */
export const paintIdle = (t: number): HimPic => paintedHim(himNow(0), t % 1.2, [0, 0, 0]);
/** His staff thrown down at the hero, `deg` the way he is turned (0 or -135). */
export function paintLower(t: number, deg: number): HimPic {
  const S0 = STAND_Q();
  const ss = solve(FM_BODY, S0);
  const k = along1(LOWER.map((x) => x.t), LOWER.map((x) => x.k), t);
  const R = add(ss.handR, mul(deg === 0 ? [9, -5, 7] : [13, 3, 8], k));
  const tip = 58 * k;
  // (out to his right as it comes down, clear of his face, where that is toward the eye)
  const out = deg === 0 ? -88 : -8;
  const w = norm([Math.sin(tip * D) * Math.cos(out * D), Math.sin(tip * D) * Math.sin(out * D), Math.cos(tip * D)]);
  const v = k === 0 ? ss.point : norm(lerp3(ss.point, w, Math.min(1, Math.abs(k) * 4)));
  const body = { ...S0, pitch: S0.pitch + 9 * k, bend: S0.bend + 8 * k, px: S0.px + 3 * k, faceUp: S0.faceUp - 2 * k, twist: S0.twist + 10 * k, gale: Math.max(S0.gale, 0.5 * Math.abs(k)), pt: S0.pt + 0.7 * Math.max(0, k), wAz: Math.atan2(v[1], v[0]) / D, wEl: Math.asin(v[2]) / D } as Posed;
  const q = k === 0 ? S0 : held(body, add(ss.handL, mul([-3, 4, -6], k)), elbowOf(ss, true), R, elbowOf(ss, false));
  return paintedHim({ q, s: solve(FM_BODY, q), deg, fire: Math.max(0, k) * 0.7, glow: 0.5 * Math.max(0, k), fist: false, drag: 0 }, t % 1.2, [0, 0, 0]);
}

// ---------------------------------------------------------------------------------------------
// WHAT GOES OFF THEM: long strips of their robes, the hem of gold on them, burning as they go; ash that falls; violet smoke

export const STREAM = { w: 330, h: 230, ax: 240, ay: 160 };
type XY = readonly [number, number];
const CLOTH: readonly [string, string, string, string] = ['#1f1040', '#452371', '#6a40a0', '#9468c4'];
const SMOKE: readonly [string, string, string] = ['#2c1846', '#47296a', '#6b4590'];
const bez = (a: XY, b: XY, c: XY, d: XY, t: number): [number, number] => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as [number, number];
};
/**
 * A STRIP OF ROBE: one long flat ribbon of cloth turning over as it flies, its light side and then its dark, pinched where it turns; as wide at
 * one end as at the other; the hem of gold down one side of it; its ends torn; burning in from its fore end (`burn` 0 to 1).
 */
function strip(px: Px, way: (t: number) => [number, number], t0: number, t1: number, wide: number, seed: number, burn: number, wave: number, gold: boolean): void {
  const cells = new Map<number, string>();
  const [p, q] = [way(t0), way(t1)];
  const n = Math.max(12, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.8));
  const turns = 1.1 + 0.9 * hash(seed, 5, 71);
  const lag = hash(seed, 6, 71);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const t = t0 + (t1 - t0) * u;
    const [x, y] = way(t);
    const [x2, y2] = way(t + 0.012);
    const L = Math.hypot(x2 - x, y2 - y) || 1;
    const [nx, ny] = [-(y2 - y) / L, (x2 - x) / L];
    const face = Math.cos((u * turns + lag - wave * 1.6) * Math.PI);
    const half = (wide / 2) * (0.24 + 0.76 * Math.abs(face));
    const flap = Math.sin(u * 5.5 - wave * 24 + seed) * 3.6;
    for (let v = -half; v <= half; v += 0.4) {
      const e = (v + half) / (2 * half);
      if (u * n < hash(Math.floor(e * 4), seed, 74) * 13 || (1 - u) * n < hash(Math.floor(e * 4), seed, 75) * 8) continue;
      const X = Math.floor(x + nx * (v + flap));
      const Y = Math.floor(y + ny * (v + flap));
      if (X < 1 || Y < 1 || X >= px.w - 1 || Y >= px.h - 1) continue;
      const eaten = 1.15 - burn * 1.2 + (hash(X >> 1, Y >> 1, 77) - 0.5) * 0.24;
      if (u > eaten) continue;
      const up = Math.abs(face);
      let c = face > 0 ? CLOTH[up > 0.6 ? (e < 0.4 ? 3 : 2) : 2] : CLOTH[up > 0.5 ? 1 : 0];
      const g = face > 0 ? e : 1 - e;
      if (gold && g > 0.74) c = face > 0.45 ? GOLD[3] : GOLD[2];
      if (u > eaten - 0.1) c = u > eaten - 0.045 ? FLAME[3] : FLAME[2];
      cells.set(Y * px.w + X, c);
    }
  }
  for (const [k] of cells) if (!cells.has(k + px.w)) px.set(k % px.w, Math.floor(k / px.w) + 1, CLOTH[0]);
  for (const [k, c] of cells) {
    const edgeOn = !cells.has(k - px.w) && burn > 0.25 && hash(k % px.w, seed, 79) > 0.5;
    px.set(k % px.w, Math.floor(k / px.w), edgeOn ? FLAME[2] : c);
  }
}
/** SMOKE: a rolling heap, lighter at its top, its edge broken. */
function puff(px: Px, x: number, y: number, r: number, seed: number): void {
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r * 1.3); i <= r * 1.3; i++) {
    const a = Math.atan2(j, i);
    const R = r * (0.78 + 0.16 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 5 + seed * 2.3));
    const d = Math.hypot(i / 1.25, j) / R;
    if (d > 1) continue;
    if (d > 0.72 && ((Math.floor(x + i) + Math.floor(y + j)) & 1)) continue;
    const up = -j / R + 0.35 * Math.sin(i * 0.5 + seed);
    px.set(Math.floor(x + i), Math.floor(y + j), SMOKE[up > 0.45 ? 2 : up > -0.2 ? 1 : 0]);
  }
}
/** Where each one's breast is as it is torn: picture dots from his place. */
const FROM: readonly XY[] = [[-62, -36], [-152, -54], [-108, -90]];
const PER = 7;
/** The last of the ash is on the floor. */
export const ASH_GONE = 5.5;
/** All of it, `t` seconds in; null when there is nothing. */
export function paintStream(t: number): Pic | null {
  if (t <= TEAR || t >= ASH_GONE) return null;
  const { w, h, ax, ay } = STREAM;
  const px = new Px(w, h);
  const jaws = paintedSkull(Math.max(TORN, Math.min(t, QUIET)));
  const wayOf = (i: number, k: number): ((u: number) => [number, number]) => {
    const a: XY = [FROM[i][0] + (hash(i, k, 1) - 0.45) * 12 + ax, FROM[i][1] + ((k + 0.5) / PER - 0.42) * 56 + ay];
    const z: XY = [jaws[0] + ax - 2, jaws[1] + ay + 8];
    const lift = (hash(i, k, 3) - 0.5) * 26;
    return (u) => bez(a, [a[0] + (z[0] - a[0]) * 0.35, a[1] + (z[1] - a[1]) * 0.2 + lift], [a[0] + (z[0] - a[0]) * 0.72, z[1] + lift * 0.5], z, Math.max(0, Math.min(1.02, u)));
  };
  const flight = (i: number, k: number): { u: number; head: number; tail: number } => {
    const s = TEAR + 0.03 + 0.02 * i + 0.3 * hash(i, k, 8) ** 1.4;
    const u = lin(t, s, s + 0.66);
    return { u, head: Math.min(1, 0.5 * lin(u, 0, 0.2) + 0.7 * lin(u, 0.12, 1) ** 1.4), tail: 0.96 * lin(u, 0.2, 1) ** 1.7 };
  };
  for (let i = 0; i < 3; i++) for (let k = 0; k < PER; k++) {
    const { u, tail } = flight(i, k);
    if (u <= 0.05 || u >= 1) continue;
    const p = wayOf(i, k)(tail + 0.05);
    puff(px, p[0] - 4, p[1] - 4 * u, (10 - 5 * u) * (0.6 + 0.5 * hash(i, k, 5)) * Math.min(1, u * 6), i * 10 + k);
  }
  for (let i = 0; i < 3; i++) for (let k = 0; k < PER; k++) {
    const { u, head, tail } = flight(i, k);
    if (u <= 0 || u >= 1 || head - tail < 0.04) continue;
    strip(px, wayOf(i, k), tail, head, 5.5 + 3 * hash(i, k, 6), i * 8 + k, lin(u, 0.18, 1), t, k % 2 === 0);
  }
  // THE ASH: let go of along the way as it burns, a clot at a time; it drifts after the rest, and falls to the floor
  for (let i = 0; i < 3; i++) for (let k = 0; k < 44; k++) {
    const born = TEAR + 0.12 + 0.62 * hash(i, k, 11);
    const age = t - born;
    const long = 0.8 + 0.6 * hash(i, k, 12);
    if (age < 0 || age > long) continue;
    const p = wayOf(i, k % PER)(0.12 + 0.75 * hash(i, k, 13));
    const x = Math.floor(p[0] + (12 + 18 * hash(i, k, 14)) * (1 - Math.exp(-age * 3)) + Math.sin(age * 7 + k) * 2);
    const floor = ay + DEAD[i].at[1] - 8 + 18 * hash(i, k, 15);
    const y = Math.floor(Math.min(floor, p[1] + 6 * age + 58 * age * age));
    if (hash(i, k, 16) < lin(age, long - 0.3, long)) continue;
    const c = age < 0.1 ? FLAME[3] : age < 0.26 ? FLAME[2] : ['#a99cc0', '#736490', '#d2c8de', '#564a70'][k % 4];
    px.set(x, y, c);
    if (k % 3) px.set(x + 1, y, c);
    if (k % 4 === 0) px.set(x, y + 1, c);
  }
  return { px, lights: [], ax, ay };
}
const SKULLS = new Map<number, readonly [number, number]>();
/** Where the skull on his staff is, picture dots from his place. */
/** (he painted anew is another height: where the skull is on him then, said by art/fleshmancer_anew_entrance.ts as it bakes the cloth's flight) */
export const HIS_SKULL: { at: ((t: number) => readonly [number, number]) | null } = { at: null };
function paintedSkull(t: number): readonly [number, number] {
  if (HIS_SKULL.at) return HIS_SKULL.at(t);
  const k = Math.round(t * 30);
  let p = SKULLS.get(k);
  if (!p) {
    const h = himNow(k / 30);
    const c = HIM_CANVAS;
    const a = faced(h.deg, c).at(withFmLook(FM_ACT_LOOK, () => staffOf(h.s).skull));
    SKULLS.set(k, (p = [a[0] - c.ax, a[1] - c.ay]));
  }
  return p;
}
