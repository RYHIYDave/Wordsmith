// THE NECROMANCER, PAINTED LIKE THE REST: a queen who has outlived her court, and brought it along. Drawn from nothing again, on bones of her own with two legs
// that carry her: 66 dots from her sole to the top of her head, a large head, large hands and boots, a waist and hips, shoulders made wide by her mantle.
//   RAVEN AND GARNET. A mantle of great feathers in three layers, a folded pair of wings from her shoulders to the knee, split behind: blue, violet, a glint of
//   green where one turns to the light. Under it a court dress of old garnet velvet, open before to above the knee, moth-eaten at the hem, with a torn train.
//   OLD BONE closed over the garnet like a corset; five long bones in a band of tarnished silver, round the back of her head from ear to ear: her crown, and the
//   count of her dead (each lights a small flame on one). At her hip on a chain a few things that belonged to somebody.
//   THE SCYTHE: a tool three hundred years at work: crooked ash with a second grip, wire and garnet rag, a raven's skull where the blade sits, the blade of beaten
//   dark steel, nicked, only its ground edge bright; the friend's light runs along that edge as she strikes, and not before.
// She is told by `RPose` (the old `Pose`, and her feet, her wings, her braid); her moves: raven_queen_moves.ts; her dead: raven_court.ts.
// Lengths: one of them is one dot of the picture, up; x the way she faces, y to her left, z up; her floor point is 0,0,0.
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, RGB } from '../anew_solid';
import type { Px } from '../../engine/px';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { REST, SPIN, framed, rnd } from './necromancer';
import type { Canvas, Frame, Pose, ScytheLook } from './necromancer';
import { climbed } from './raven_wheel';

// --- HER STUFFS: seven tones each, the darkest first; they turn in their colour as they darken
/** A raven is not black: violet in the dark, blue where the day falls on it, a glint of green on what turns to the light. */
export const RAVEN = ramp7('#0c0926', '#191646', '#25296a', '#30428e', '#4262b0', '#628ccc', '#9cc0e4');
export const RAVEN_V = ramp7('#0e0824', '#23134a', '#36216e', '#4a358e', '#6150ac', '#7e72c4', '#a4a0dc');
export const RAVEN_D = ramp7('#0a081e', '#15123c', '#1f2256', '#2a3676', '#385094', '#5276b4', '#84a8d4');
/** The green that a raven's feather has where it turns. */
export const GREEN = ramp7('#0a1420', '#10242e', '#183a40', '#22544e', '#2f7460', '#4c9a78', '#8acca0');
/** Heavy velvet: dark wine in the folds, warm red where the lamp catches it. */
export const GARNET = ramp7('#1a0518', '#340a24', '#540e2e', '#7a1636', '#9e2238', '#c63a40', '#f07a5a');
/** Old ivory, brown in the joints. */
export const IVORY = ramp7('#2a182a', '#583c44', '#8c6a5a', '#bf9f7a', '#e0c898', '#f4e8c4', '#fffbe8');
export const PALE = ramp7('#43304e', '#745878', '#a88ea0', '#d2bcc0', '#ecdcd8', '#faf2ea', '#ffffff');
export const LEATHER = ramp7('#0a0816', '#141024', '#221c36', '#342c4a', '#4a4262', '#76708e', '#b6b4c8');
export const STEEL = ramp7('#0f0f24', '#1b1f3a', '#2c3450', '#434f6c', '#647492', '#9db0c6', '#eef6fa');
export const SILVER = ramp7('#18162a', '#32304a', '#565666', '#80847e', '#aab09c', '#d6dabe', '#fbfbe8');
/** Old gold: a ring, a key. */
export const GOLD = ramp7('#22101e', '#46262a', '#7a4a2e', '#a87236', '#cc9c50', '#eccb82', '#fff2c4');
export const ASH = ramp7('#140b1a', '#281826', '#432c34', '#644640', '#8a6852', '#b4946c', '#dcc498');
export const HAIR = ramp7('#070615', '#0e0b22', '#181534', '#24224c', '#363a6a', '#56649a', '#9cb4d8');
export const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
/** Mask and brow, the dark of a hollow, her lips: tones picked by hand. */
export const INKS = ramp7('#0b0818', '#171126', '#3a1030', '#6a1c3c', '#94304a', '#8c7492', '#c8b4c0');

/** HER BODY AT A MOMENT: the old numbers (necromancer.ts), and what she has now that she had not. */
export interface RPose extends Pose {
  /** Her feet: the heel's place on the floor (forward, left, up), its toes up or down, turned out (degrees). */
  lfx: number; lfy: number; lfz: number; lfp: number; lfo: number;
  rfx: number; rfy: number; rfz: number; rfp: number; rfo: number;
  /** Her wings: how far open (0 folded, 1 spread); how far their feathers are left behind (forward, left, up). */
  wing: number; wx: number; wy: number; wz: number;
  /** Where an open wing is in its beat: -1 drawn up behind her, 0 out to her sides, 1 down and round before her. */
  beat: number;
  /** How far she is carried up while she goes over (`tumble`: crown first, about a line from her left to her right through her middle). `shut`: her velvet drawn up round her knees for it. */
  air: number;
  /** Her braid's end, left behind. */
  bx: number; by: number;
  /** The light along the scythe's edge (0: bright steel, 1: burning). */
  edge: number;
}
/** HOW SHE STANDS: straight, on her right leg, the left set before her and a little out; the scythe upright before her right shoulder, its point where she looks; the
 * soul over her open left hand. */
export const RREST: RPose = {
  ...REST, px: 0, py: 0, pz: -0.8, yaw: 0, twist: 0, pitch: -1, bend: -2, hp: -2,
  gx: 17.0, gy: -7.0, gz: 37, az: 0, el: 90, roll: 90, hr: 35, hl: 21, on: 0, lx: 8.6, ly: 10.6, lz: 34,
  lfx: 3.8, lfy: 4.8, lfz: 0, lfp: 0, lfo: 18, rfx: -4.2, rfy: -4.4, rfz: 0, rfp: 0, rfo: 18,
  wing: 0, wx: 0, wy: 0, wz: 0, beat: 0, air: 0, bx: 0, by: 0, edge: 0,
};
export interface RAround {
  /** How many of her dead stand (0 to 5): so many bones of the crown burn. */
  dead?: number;
  /** The clock of what never stands still in her (turns). */
  t?: number;
  /** How high the soul in her hand burns. */
  flame?: number;
  scythe?: ScytheLook;
  only?: 'scythe' | 'her';
  /** For the bake: each bone of the crown and its flame in tones of its own. */
  marked?: boolean;
  /** No soul in her hand. */
  bare?: boolean;
}
export const RCANVAS: Canvas = { w: 260, h: 220, ax: 130, ay: 150 };

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => { const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a)); return z ? add(p, mul(z, e)) : p; };
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);
const over = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

export const HAFT = 74, HIP = 28.6, UPPER = 11.9, FORE = 11.7, THIGH = 13.2, SHANK = 13.0, ANKLE = 2.7;

/** Her bones at a pose. */
export interface RBones {
  hips: Frame; chest: Frame; face: Frame; pelvis: V3; waist: V3; ribs: V3; neck: V3; head: V3; shL: V3; shR: V3; elL: V3; elR: V3; haL: V3; haR: V3;
  hipL: V3; hipR: V3; knL: V3; knR: V3; anL: V3; anR: V3; ftL: Frame; ftR: Frame; way: V3; blade: V3; butt: V3; top: V3;
  /** How far a hand is beyond its arm; how far a foot is beyond its leg. */
  short: number; lame: number;
}
/** HOW SHE HOLDS IT FOR WHOEVER LOOKS: in one hand and upright the scythe stands off her right shoulder, further out than in a blow, so that nothing of it lies before her face or her crown; from
 * each of her eight sides that is another way out: [forward, left (dots, her hand), leaning forward, leaning left (degrees)]. Its point looks where she looks from all of them. */
const HOLDS: Record<WuSide, readonly [number, number, number, number]> = {
  toward: [-1.5, -4.1, 0, -14], away: [-1.5, -4.1, 0, -14], front: [4.2, 1.4, 19, 3], backL: [4.2, 1.4, 19, 3], frontL: [0.5, -3.4, 4, -6], back: [0.5, -3.4, 4, -6], side: [1.0, -2.0, 6, 0], sideL: [1.0, -2.0, 6, 0],
};
/** How much of that is in a pose: all of it while she holds it in one hand; nothing in a blow, in the roll, or when it is not in her hand. */
const heldOut = (p: RPose): number => (p.thrown ? 0 : (1 - clamp(p.on)) * (1 - smooth(p.shut)));
export function ravenBones(p: RPose, side?: WuSide): RBones {
  const [hf, hl0, tf, tl] = side ? HOLDS[side].map((v) => v * heldOut(p)) : [0, 0, 0, 0];
  const pelvis: V3 = [p.px, p.py, HIP + p.pz];
  const hips = framed(p.yaw, p.pitch, p.side), chest = framed(p.yaw + p.twist, p.pitch + p.bend, p.side), belly = framed(p.yaw + p.twist * 0.5, p.pitch + p.bend * 0.5, p.side);
  const waist = add(pelvis, mul(hips[2], 4.7)), ribs = add(waist, mul(belly[2], 5.7)), neck = add(ribs, mul(chest[2], 5.9));
  const face = framed(p.hy, p.hp + (p.pitch + p.bend) * 0.2, p.side * 0.3);
  const head = sum(neck, mul(chest[2], 2.6), mul(face[2], 5.6), mul(face[0], 0.9));
  const sh = (l: number): V3 => at3(neck, chest[1], 7.2 * l, chest[2], -2.0);
  const shL = sh(1), shR = sh(-1);
  const way0: V3 = [cos(p.el) * cos(p.az), cos(p.el) * sin(p.az), sin(p.el)], way = norm(add(way0, [Math.tan(tf * D), Math.tan(tl * D), 0]));
  const Az: V3 = [-sin(p.az), cos(p.az), 0], El: V3 = [-sin(p.el) * cos(p.az), -sin(p.el) * sin(p.az), cos(p.el)];
  const blade = sq(add(mul(Az, cos(p.roll)), mul(El, -sin(p.roll))), way);
  const haR: V3 = [mix(p.gx, p.gr * cos(p.az - p.off), p.pol) + p.px + hf, mix(p.gy, p.gr * sin(p.az - p.off), p.pol) + p.py + hl0, p.gz + p.pz], butt = add(haR, mul(way, -p.hr)), top = add(butt, mul(way, HAFT));
  const onHaft = add(butt, mul(way, p.hl)), free: V3 = [p.lx + p.px, p.ly + p.py, p.lz + p.pz], haL = lerp3(free, onHaft, clamp(p.on));
  let short = 0, lame = 0;
  const elbow = (s: V3, h: V3, l: number): V3 => {
    const d = sub(h, s), n = len(d), r = Math.min(n, UPPER + FORE - 0.05);
    short = Math.max(short, n - r);
    const x = norm(d), pole = sq(sum(mul(chest[1], 0.16 * l), mul(chest[2], -0.95), mul(chest[0], -0.35)), x, chest[1]);
    const a = (UPPER * UPPER - FORE * FORE + r * r) / (2 * r), h2 = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
    return sum(s, mul(x, a), mul(pole, h2));
  };
  const leg = (l: number, x: number, y: number, z: number, pitch: number, out: number): { hip: V3; kn: V3; an: V3; ft: Frame } => {
    const hip = at3(pelvis, hips[1], 3.5 * l, hips[2], -0.8), o = out * l;
    // (the foot: its heel stands at x, y; toes down it stands on its ball, and the ankle comes up)
    const f: V3 = [cos(o) * cos(pitch), sin(o) * cos(pitch), sin(pitch)], s: V3 = [-sin(o), cos(o), 0], u = cross(f, s);
    let an: V3 = sum([x, y, z], mul(f, 1.6), mul(u, ANKLE));
    const d = sub(an, hip), n = len(d), r = Math.min(n, THIGH + SHANK - 0.05);
    lame = Math.max(lame, n - r);
    const w = norm(d); an = add(hip, mul(w, r));
    const pole = sq(sum(mul(hips[0], 1), mul(hips[1], 0.18 * l)), w, hips[0]), a = (THIGH * THIGH - SHANK * SHANK + r * r) / (2 * r);
    const ft: Frame = [f, s, u];
    return { hip, kn: sum(hip, mul(w, a), mul(pole, Math.sqrt(Math.max(0, THIGH * THIGH - a * a)))), an, ft };
  };
  const L = leg(1, p.lfx, p.lfy, p.lfz, p.lfp, p.lfo), R = leg(-1, p.rfx, p.rfy, p.rfz, p.rfp, p.rfo);
  return { hips, chest, face, pelvis, waist, ribs, neck, head, shL, shR, elL: elbow(shL, haL, 1), elR: elbow(shR, haR, -1), haL, haR, hipL: L.hip, hipR: R.hip, knL: L.kn, knR: R.kn, anL: L.an, anR: R.an, ftL: L.ft, ftR: R.ft, way, blade, butt, top, short, lame };
}

export interface RStuffs { [k: string]: number }
export function ravenStuffs(b: Solid7): RStuffs {
  const cloth = [1, 1, 2, 3, 4, 5, 5];
  const glint = b.stuff({ ramp: GREEN, takes: 0 }), sheen = vane(glint);
  return {
    raven: b.stuff({ ramp: RAVEN, gain: 1.4, lift: 0.04, steps: [1, 1, 2, 3, 3, 4, 4], whole: 3, seam: 0.45, takes: 0.45, paint: sheen }),
    violet: b.stuff({ ramp: RAVEN_V, gain: 1.4, lift: 0.09, steps: [1, 1, 2, 3, 3, 4, 4], whole: 3, seam: 0.45, takes: 0.45, paint: sheen }),
    night: b.stuff({ ramp: RAVEN_D, gain: 1.4, lift: 0.04, steps: [1, 1, 2, 3, 3, 4, 4], whole: 3, seam: 0.45, takes: 0.45, paint: sheen }),
    raven2: b.stuff({ ramp: RAVEN, gain: 1.45, lift: 0.0, steps: cloth, whole: 3, seam: 0.7, takes: 0.45 }),
    lining: b.stuff({ ramp: RAVEN_D, gain: 0.9, lift: -0.12, steps: [0, 1, 1, 2, 2, 3, 3], whole: 4, takes: 0.4 }),
    garnet: b.stuff({ ramp: GARNET, gain: 1.45, lift: 0.0, steps: cloth, whole: 3, seam: 0.8, takes: 0.5 }),
    wine: b.stuff({ ramp: GARNET, gain: 0.8, lift: -0.16, steps: [0, 1, 1, 2, 2, 3, 3], whole: 4, takes: 0.35 }),
    bone: b.stuff({ ramp: IVORY, gain: 1.3, lift: 0.06, steps: [1, 2, 3, 4, 5, 5, 6], whole: 2, seam: 0.9, takes: 0.25, bold: 1.3 }),
    rib: b.stuff({ ramp: IVORY, gain: 1.0, lift: 0.2, steps: [3, 3, 3, 4, 5, 5, 5], least: 3, takes: 0.3, bold: 1.1 }),
    skin: b.stuff({ ramp: PALE, gain: 1.1, lift: 0.12, least: 2, steps: [2, 2, 2, 3, 4, 5, 5], whole: 2, seam: 0.9, takes: 0.35, bold: 1.3 }),
    face: b.stuff({ ramp: PALE, gain: 0.95, lift: 0.2, least: 2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 4, takes: 0 }),
    leather: b.stuff({ ramp: LEATHER, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 2, 3, 4, 4], whole: 3, seam: 0.6, takes: 0.4 }),
    lace: b.stuff({ ramp: LEATHER, gain: 0.8, lift: 0.3, least: 4, takes: 0, bold: 1.4 }),
    hose: b.stuff({ ramp: LEATHER, gain: 1.0, lift: -0.12, steps: [0, 1, 1, 2, 2, 3, 3], whole: 4, seam: 0.6, takes: 0.3 }),
    steel: b.stuff({ ramp: STEEL, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 3, takes: 0, bold: 1.3 }),
    ground: b.stuff({ ramp: STEEL, gain: 0.7, lift: 0.4, least: 4, takes: 0, bold: 1.8 }),
    silver: b.stuff({ ramp: SILVER, gain: 1.4, lift: 0.06, steps: cloth, whole: 2, seam: 0.7, takes: 0.2, bold: 1.4 }),
    gold: b.stuff({ ramp: GOLD, gain: 1.3, lift: 0.1, steps: cloth, takes: 0.1, bold: 1.6 }),
    ash: b.stuff({ ramp: ASH, gain: 1.35, lift: 0.08, steps: [1, 2, 2, 3, 4, 5, 5], takes: 0.2, bold: 1.7 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.4, lift: -0.02, steps: cloth, whole: 3, takes: 0.15 }),
    plait: b.stuff({ ramp: HAIR, gain: 1.5, lift: 0.1, steps: [1, 2, 3, 3, 4, 5, 5], whole: 2, seam: 0.4, takes: 0.15 }),
    white: b.stuff({ ramp: PALE, gain: 0.8, lift: 0.1, least: 3, takes: 0, bold: 1.6 }),
    light: b.stuff({ ramp: LIGHT, takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t }),
    ink: b.stuff({ ramp: INKS, takes: 0, bold: 1.4, paint: (u, _v, t) => Math.round(u) - t }),
  };
}
/** The tone of what is picked by hand (light, ink): laid on every piece of that stuff since `from`. */
export const toned = (b: Solid7, from: number, m: number, tone: number): void => { for (let i = from; i < b.tris.length; i++) if (b.tris[i].m === m) (b.tris[i].uv as unknown as number[]).fill(tone); };

/**
 * ONE FEATHER: its quill bends from `P` over `C` to `T`, its broad side lies toward `face`: one flat vane, broad in its middle, ragged at the point, where one side
 * is torn away a little before the tip. What is drawn on it (`vane`) goes by where on it: `u` from root to point, `v` across, above 0 on the side that is turned to
 * the light `lit`. `back`: what it shows from beneath.
 */
export function plume(b: Solid7, name: string, m: number, P: V3, C: V3, T: V3, face: V3, wide: number, lit: V3, o: { dk?: number; back?: number; torn?: number; round?: boolean } = {}): void {
  const dk = o.dk ?? 0, back = o.back ?? -1, torn = o.torn ?? 0;
  const on = (t: number): V3 => sum(mul(P, (1 - t) * (1 - t)), mul(C, 2 * t * (1 - t)), mul(T, t * t)), way = (t: number): V3 => norm(add(mul(sub(C, P), 1 - t), mul(sub(T, C), t)), sub(T, P));
  const d0 = way(0.6), side = cross(d0, sq(face, d0, [0, 0, 1])), turn = dot(side, lit) >= 0 ? 1 : -1;
  const q = (t: number, x: number): V3 => { const d = way(t), f = sq(face, d, [0, 0, 1]), a = cross(d, f); return add(on(t), mul(a, x * wide)); };
  const whole = o.round ? [[0, 0.4], [0.3, 0.5], [0.74, 0.5], [0.9, 0.34], [1, 0.06]] as const : [[0, 0.36], [0.3, 0.5], [0.66, 0.5], [0.86, 0.3], [1, 0.03]] as const;
  const rent = o.round ? whole : [[0, 0.36], [0.3, 0.5], [0.64, 0.5], [0.72, 0.28], [0.88, 0.26], [1, 0.03]] as const;
  for (const s of [-1, 1]) {
    const E = (s > 0) === (torn > 0.5) ? rent : whole;
    for (let i = 0; i < E.length - 1; i++) b.quad(name, m, q(E[i][0], 0), q(E[i + 1][0], 0), q(E[i + 1][0], s * E[i + 1][1]), q(E[i][0], s * E[i][1]), dk, back, [E[i][0], 0, E[i + 1][0], s * turn]);
  }
}
/** What is drawn on a feather, in whole dots: dark at its root under the row above; its rim toward the light and round its point a tone lighter; a glint of green
 * inside that rim where it is turned to the light. */
const vane = (green: number) => (u: number, v: number, t: number): number | readonly [number, number] => {
  if (u < 0.3) return -1;
  if (v > 0.72 || u > 0.92) return t >= 3 ? 2 : 1;
  if (t >= 3 && v > 0.1 && v < 0.62 && u > 0.56 && u < 0.8) return [green, t + 1];
  return 0;
};

/** A long bone from `a` to `c`: a knuckle at each end, thinner between; `m2`: the stuff of its joints. */
export function longbone(b: Solid7, name: string, m: number, a: V3, c: V3, r: number, ref: V3 = [0.2, 0.3, 1], dk = 0): void {
  b.loft(name, m, along(([[0, 0.95], [0.1, 1.5], [0.24, 0.9], [0.72, 0.85], [0.9, 1.45], [1, 0.95]] as const).map(([t, x]) => ({ p: lerp3(a, c, t), x: r * x, y: r * x })), ref, 6), { cap: [true, true], dk: () => dk });
}

// --- HER LEGS: black hose, and high laced boots of black leather to under the knee, with bone buckles and a small heel
function legs(b: Solid7, m: RStuffs, h: RBones): void {
  for (const [N, l, hip, kn, an, ft] of [['L', 1, h.hipL, h.knL, h.anL, h.ftL], ['R', -1, h.hipR, h.knR, h.anR, h.ftR]] as const) {
    const [f, s, u] = ft, d1 = norm(sub(kn, hip)), d2 = norm(sub(an, kn));
    b.loft(`thigh${N}`, m.hose, along([{ p: add(hip, mul(d1, 1)), x: 3.7, y: 3.6 }, { p: lerp3(hip, kn, 0.55), x: 3.2, y: 3.1 }, { p: add(kn, mul(d1, 0.6)), x: 2.7, y: 2.6 }], h.hips[0], 7), { cap: [true, true] });
    b.loft(`shaft${N}`, m.leather, along([{ p: lerp3(kn, an, 0.1), x: 3.3, y: 3.2 }, { p: lerp3(kn, an, 0.2), x: 3.0, y: 2.9 }, { p: lerp3(kn, an, 0.45), x: 3.0, y: 2.8 }, { p: lerp3(kn, an, 0.82), x: 2.2, y: 2.1 }, { p: an, x: 2.3, y: 2.2 }], f, 7), { cap: [true, true], dk: (i) => (i === 0 ? 0.12 : 0) });
    // (the foot: a heel, an arch, a narrow toe that turns up a little)
    const sole = sum(an, mul(u, -ANKLE), mul(f, -1.6)), row = (x: number, r: number, lo: number, hi: number): V3[] => [[-1, 0], [-0.9, 0.62], [0, 1], [0.9, 0.62], [1, 0]].map(([k, z]) => over(at3(at3(sole, f, x), s, k * r, u, mix(lo, hi, z)), 0.04));
    b.loft(`boot${N}`, m.leather, [row(-0.6, 1.9, 0, 4.4), row(1.6, 2.3, 0.4, 5.4), row(4.2, 2.5, 0.7, 4.6), row(6.8, 2.6, 0, 3.0), row(9.0, 1.7, 0.1, 2.2), row(10.2, 0.6, 0.6, 1.3)], { cap: [true, true] });
    // (laced up the shin)
    for (const k of [0.2, 0.36, 0.52, 0.68]) { const c = add(lerp3(kn, an, k), mul(sq(f, d2), mix(3.05, 2.35, k))), x = norm(cross(d2, f)); b.quad(`lace${N}`, m.lace, add(c, mul(x, 1.3)), add(c, mul(x, -1.3)), sum(c, mul(x, -1.3), mul(d2, 0.9)), sum(c, mul(x, 1.3), mul(d2, 0.9)), 0.1); }
    // (two buckles of bone, on the outer side: over the instep and at the calf)
    for (const [p0, r] of [[lerp3(kn, an, 0.9), 2.4], [lerp3(kn, an, 0.36), 3.1]] as const) { const o = norm(add(mul(s, l * 0.75), mul(f, 0.8))), a = cross(d2, o); b.block(`buckle${N}${r}`, m.bone, add(p0, mul(o, r)), mul(a, 1.5), mul(d2, 0.9), mul(o, 0.5), 0.1); }
  }
}

/** How long the velvet is, belt to hem, by where round her (0 before her, 180 behind): its corners fall away from the open front, her boots show at either side
 * behind, and between them the train goes down to the floor and on. */
const BELT = 32.8;
const HEM = [[0, 21], [24, 22.5], [58, 27.2], [96, 27.2], [126, 24], [142, 23.4], [150, 36], [164, 44], [180, 46]] as const;
const hemAt = (a: number): number => { let i = 0; while (i < HEM.length - 2 && a > HEM[i + 1][0]) i++; return mix(HEM[i][1], HEM[i + 1][1], clamp((a - HEM[i][0]) / (HEM[i + 1][0] - HEM[i][0]))); };
/** The slit before her begins so far under the belt: above the knee. */
const SLIT = 14;

// --- THE DRESS: heavy garnet velvet hung from the belt in eleven deep folds, each a lit edge and a dark valley; stretched over what her legs do under it
function dress(b: Solid7, m: RStuffs, h: RBones, p: RPose): void {
  const { hips, waist } = h, [hf, hl, hu] = hips, flat = norm([hf[0], hf[1], 0], hf), turn = p.wind * 0.5;
  const X = flat, Y: V3 = [-flat[1], flat[0], 0], drift: V3 = [p.sx, p.sy, 0], back = norm(add(mul(X, -1), mul(drift, 0.16)), mul(X, -1));
  const FOLDS = 11, U = [[0, -1], [0.3, 1], [0.64, 0.5]] as const, LV = [0, 0.13, 0.3, 0.5, 0.7, 0.87, 1], lines: { q: V3; r: number }[] = [];
  for (const [hip, kn, an] of [[h.hipL, h.knL, h.anL], [h.hipR, h.knR, h.anR]] as const) {
    for (const k of [0.35, 0.6, 0.85, 1]) lines.push({ q: lerp3(hip, kn, k), r: 3.3 });
    for (const k of [0.25, 0.5, 0.75, 1]) lines.push({ q: lerp3(kn, an, k), r: 2.9 });
  }
  // (down its middle: from the belt as her hips lean, then straight down, its lower half left behind)
  const down = (l: number): V3 => { const k = clamp(l / BELT), lean = norm(lerp3(mul(hu, -1), [0, 0, -1], smooth(k * 1.6))); return sum(waist, mul(lean, l), mul(drift, k ** 1.7), [0, 0, p.sz * k * k * 0.6]); };
  const wide = (l: number): [number, number] => { const T = [[0, 3.9, 4.9], [2.5, 4.9, 5.9], [6, 6.2, 7.1], [14, 7.2, 8.0], [24, 8.6, 9.2], [36, 10.4, 10.6]] as const; let i = 0; while (i < T.length - 2 && l > T[i + 1][0]) i++; const k = clamp((l - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1.4); return [mix(T[i][1], T[i + 1][1], k), mix(T[i][2], T[i + 1][2], k)]; };
  // (how far each side of the open front stands off the middle, at a depth: further where a leg comes out through it)
  const open = (l: number, s: number, c: V3): number => {
    if (l < SLIT) return 1.5;
    let a = 4 + 27 * smooth((l - SLIT) / 14);
    for (const { q, r } of lines) { const v = sub(q, c), x = dot(v, X), y = dot(v, Y) * s; if (Math.abs(v[2]) > 3.6 || x < wide(l)[0] * 0.55) continue; const R = Math.hypot(x, y); a = Math.max(a, Math.atan2(y, x) / D + Math.asin(clamp((r + 1.1) / R, 0, 1)) / D); }
    return Math.min(a, 78);
  };
  // (where a leg is at a height; how far out the velvet lies over them that way: over each, and stretched from one to the other)
  const at = (hip: V3, kn: V3, an: V3, z: number): V3 | null => { const [A, B] = z > kn[2] ? [hip, kn] : [kn, an]; if (z < an[2] - 1.5 || z > hip[2] + 2) return null; return lerp3(A, B, clamp((A[2] - z) / Math.max(0.5, A[2] - B[2]))); };
  const past = (c: V3, o: V3, legsAt: readonly V3[], R: number): number => {
    if (!legsAt.length) return 0;
    const [A, B] = [legsAt[0], legsAt[legsAt.length - 1]], bx = B[0] - A[0], by = B[1] - A[1], bb = bx * bx + by * by;
    for (let t = 34; t > 0; t -= 0.7) { const x = c[0] + o[0] * t - A[0], y = c[1] + o[1] * t - A[1], k = bb > 0.01 ? clamp((x * bx + y * by) / bb) : 0, sag = R - 1.6 * Math.sin(k * Math.PI) * clamp(Math.sqrt(bb) / 24); if (Math.hypot(x - bx * k, y - by * k) < sag) return t; }
    return 0;
  };
  const shut = smooth(p.shut), cols: V3[][] = [], many = FOLDS * 3 + 1;
  for (let j = 0; j < many; j++) {
    const fold = Math.floor(j / 3), [u, f] = U[j % 3], t = Math.min(1, (fold + u) / FOLDS), a0 = 32 + t * 296, s = a0 < 180 ? 1 : -1, off = Math.abs(a0 > 180 ? 360 - a0 : a0), R = rnd(fold, 5), train = off > 152;
    const long = mix(hemAt(off), 17 + 5 * R, shut) + (j % 3 === 1 ? 1.4 : j % 3 === 0 ? -1.6 : 0) + (R - 0.5) * 3.2 + (train ? 5 * (rnd(j, 2) - 0.6) * (1 - shut) : 0), col: V3[] = [];
    for (const k of LV) {
      const l = long * k, c = down(Math.min(l, BELT + 2)), [rx, ry] = wide(Math.min(l, 38)), edge = open(l, s, c), g = (s > 0 ? mix(edge, 180, clamp(t * 2)) : 360 - mix(edge, 180, clamp((1 - t) * 2))) + turn * k * k, o = add(mul(X, cos(g)), mul(Y, sin(g)));
      let r = 1 / Math.hypot(cos(g) / rx, sin(g) / ry);
      const under = ([[h.hipL, h.knL, h.anL], [h.hipR, h.knR, h.anR]] as const).map(([a, k1, n]) => at(a, k1, n, c[2])).filter((q): q is V3 => !!q && !(dot(sub(q, c), X) > rx * 0.55 && l > SLIT && off < 74));
      r = Math.max(r, past(c, o, under, 4.6));
      const deep = mix(0.3, 1.7, clamp(l / 24));
      r = (r + deep * f) * mix(1, p.flare, clamp(l / BELT) ** 1.5);
      let P = add([c[0], c[1], c[2] + (p.flare - 1) * 7 * k * k], mul(o, r));
      if (P[2] < 0.7 + 0.5 * (f > 0 ? 1 : 0)) { const e = 0.7 - P[2]; P = sum([P[0], P[1], 0.7 + (f > 0 ? 0.9 : 0.1)], mul(back, Math.max(0, e))); }
      col.push(P);
    }
    cols.push(col);
  }
  // (laid fold by fold, so that no fold's edge is lost in the next one's)
  for (let j = 0; j < many - 1; j++) for (let i = 0; i < LV.length - 1; i++) {
    const A = cols[j], B = cols[j + 1], w = j % 3;
    b.quad('dress', m.garnet, A[i], A[i + 1], B[i + 1], B[i], w === 0 ? 0.05 : w === 1 ? 0.02 : -0.12, m.wine);
  }
}

/** Where a place on her trunk is: `z` up from the waist (0) to the root of her neck (11.6), `deg` round (0 before her, 90 to her left), `o` off it. */
function trunk(h: RBones): (z: number, deg: number, o?: number) => V3 {
  const T = [[-2, 4.4, 5.2, 0], [0, 3.5, 4.4, 0], [2.8, 3.8, 4.7, 0.2], [5.7, 4.5, 5.4, 0.7], [8.3, 4.1, 5.9, 0.5], [10.3, 3.0, 5.8, 0], [11.6, 1.9, 2.4, 0]] as const, { waist, ribs, hips, chest } = h;
  return (z, deg, o = 0) => {
    let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++;
    const k = clamp((z - T[i][0]) / (T[i + 1][0] - T[i][0])), x = mix(T[i][1], T[i + 1][1], k), y = mix(T[i][2], T[i + 1][2], k), f = mix(T[i][3], T[i + 1][3], k), t = smooth(z / 8), F = norm(lerp3(hips[0], chest[0], t)), L = norm(lerp3(hips[1], chest[1], t));
    const c = z < 0 ? at3(waist, hips[2], z) : z < 5.7 ? lerp3(waist, ribs, z / 5.7) : at3(ribs, chest[2], z - 5.7);
    return sum(c, mul(F, f + (x + o) * cos(deg)), mul(L, (y + o) * sin(deg)));
  };
}
// --- THE BODICE of garnet velvet, and closed over it like a corset four pairs of ribs of old bone from one breastbone; the belt, and what hangs from it
function bodice(b: Solid7, m: RStuffs, h: RBones): void {
  const on = trunk(h), cu = h.chest[2];
  b.loft('bodice', m.garnet, [-2, 0, 2.8, 5.7, 8.3, 10.3, 11.6].map((z) => Array.from({ length: 14 }, (_, j) => on(z, (j * 360) / 14))), { cap: [true, true] });
  // (the velvet between them lies in their shade)
  b.loft('under', m.wine, [1.4, 5.7, 10.1].map((z) => Array.from({ length: 11 }, (_, j) => on(z, -100 + j * 20, 0.35))), { open: true });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const z0 = 9.4 - i * 2.05, far = [74, 96, 102, 86][i], P = [0.05, 0.3, 0.55, 0.8, 1], at = (k: number, e: number): V3 => on(z0 - 1.5 * k ** 2 + e * 0.52, s * far * k, 1.1);
    for (let k = 0; k < P.length - 1; k++) b.quad(`rib${i}${s}`, m.rib, at(P[k], 1), at(P[k + 1], 1), at(P[k + 1], -1), at(P[k], -1), 0.03);
  }
  b.quad('sternum', m.rib, on(10.0, -9, 1.4), on(10.0, 9, 1.4), on(2.2, 7, 1.4), on(2.2, -7, 1.4), 0.05);
  // (a neck, long and pale, in the shade of her chin)
  b.loft('neck', m.skin, along([{ p: at3(h.neck, cu, -1.4), x: 2.1, y: 2.3 }, { p: at3(h.head, h.face[2], -3.6, h.face[0], -1.0), x: 1.9, y: 2.0 }], h.chest[0], 8), { cap: [true, true], dk: () => -0.16 });
  b.loft('belt', m.leather, [[-2.4, 0.5], [-2.2, 1.2], [0.2, 1.1], [0.5, 0.4]].map(([z, o]) => Array.from({ length: 14 }, (_, j) => on(z, (j * 360) / 14, o))), { dk: () => 0.06 });
  b.block('clasp', m.silver, on(-1, 0, 1.2), mul(h.hips[1], 1.5), mul(h.hips[2], 1.2), mul(h.hips[0], 0.6), 0.08);
}

/** WHAT IS TOO SMALL FOR A SOLID is drawn by hand: `rows` of dots laid upright on the picture, their middle top at `p`, in front of it by `near`. `of`: each letter's stuff
 * and tone. */
export function stamp(b: Solid7, st: Stage, name: string, p: V3, rows: readonly string[], of: Record<string, readonly [number, number]>, near = 1): void {
  const [x, y] = st.at(p), X = Math.floor(x) - (rows[0].length >> 1), Y = Math.floor(y), z = st.near(p) + near;
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const q = of[row[i]]; if (q) b.skins.push({ x: X + i, y: Y + j, z, n: st.eye, p, name, m: q[0], tone: q[1] }); } });
}
// --- AT HER HIP on a chain from the clasp round to her left: what belonged to somebody: a signet ring, a key, a child's rattle
function keepsakes(b: Solid7, m: RStuffs, h: RBones, st: Stage, swing: V3): void {
  const on = trunk(h), G = { a: [m.gold, 5], g: [m.gold, 4], d: [m.gold, 2], R: [m.garnet, 5], r: [m.garnet, 3], b: [m.bone, 5], c: [m.bone, 3], s: [m.silver, 5], t: [m.silver, 2], K: [m.ink, 0] } as const;
  const C = [[4, 0.6], [24, 2.6], [46, 3.4], [68, 2.8], [92, 0.4]] as const, q = (d: number, l: number): V3 => sum(on(-1.6, d, 2.2 + 0.5 * l), [0, 0, -l], mul(swing, l * 0.05));
  for (let i = 0; i < C.length - 1; i++) for (const k of [0, 0.34, 0.67]) stamp(b, st, `chain${i}${k}`, q(mix(C[i][0], C[i + 1][0], k), mix(C[i][1], C[i + 1][1], k)), [k === 0.34 ? 't' : 's'], G, 1.4);
  stamp(b, st, 'ring', q(24, 3.4), ['.ag.', 'a.Kg', 'g.Kd', '.Rr.', '.rr.'], G, 1.6);
  stamp(b, st, 'key', q(46, 4.2), ['.ag.', 'a..g', '.gd.', '.a..', '.ag.', '.g..', '.ad.'], G, 1.6);
  stamp(b, st, 'rattle', q(68, 3.6), ['.c..', '.b..', '.bc.', 'bbbc', 'RRRr', 'bbcc', '.cc.'], G, 1.6);
}

// --- HER ARMS: garnet to the elbow, a torn cuff that falls open there, close black below it, a ring of bone at the wrist; long pale hands
function arms(b: Solid7, m: RStuffs, h: RBones, p: RPose): void {
  const cu = h.chest[2];
  for (const s of [1, -1]) {
    const N = s > 0 ? 'L' : 'R', sh = s > 0 ? h.shL : h.shR, el = s > 0 ? h.elL : h.elR, hand = s > 0 ? h.haL : h.haR, holds = (s < 0 || p.on > 0.8) && !p.thrown;
    const ud = norm(sub(el, sh)), fd = norm(sub(hand, el)), wrist = add(hand, mul(fd, holds ? -2.6 : -1.0));
    b.loft(`sleeve${N}`, m.garnet, along([{ p: add(sh, mul(ud, 0.4)), x: 1.6, y: 1.6 }, { p: lerp3(sh, el, 0.4), x: 2.7, y: 2.7 }, { p: lerp3(sh, el, 0.8), x: 2.6, y: 2.6 }, { p: add(el, mul(ud, 0.8)), x: 2.3, y: 2.3 }], cu, 7), { cap: [true, true] });
    b.loft(`fore${N}`, m.hose, along([{ p: el, x: 2.2, y: 2.2 }, { p: lerp3(el, wrist, 0.4), x: 2.1, y: 2.1 }, { p: wrist, x: 1.6, y: 1.6 }], cu, 7), { cap: [true, true], dk: () => 0.16 });
    // (the cuff hangs from the elbow, torn, whichever way the arm goes)
    { const c = lerp3(el, wrist, 0.1), x = sq(cu, fd), y = cross(fd, x), n = 12, up = Array.from({ length: n }, (_, j) => at3(add(c, mul(fd, -1.6)), x, 2.5 * cos(j * 30), y, 2.5 * sin(j * 30))), lo = Array.from({ length: n }, (_, j) => { const under = Math.max(0, -x[2] * cos(j * 30) - y[2] * sin(j * 30)); return sum(at3(add(c, mul(fd, 1.6 + 0.8 * rnd(j, 3))), x, 3.5 * cos(j * 30), y, 3.5 * sin(j * 30)), [0, 0, -under * (3.2 + 2.2 * rnd(j, 8))]); }); b.loft(`cuff${N}`, m.garnet, [up, lo], { back: m.wine, dk: (_, j) => (j % 2 ? -0.08 : 0.05) }); }
    b.loft(`wrist${N}`, m.bone, along([{ p: add(wrist, mul(fd, -1.0)), x: 1.9, y: 1.9 }, { p: add(wrist, mul(fd, 0.4)), x: 2.1, y: 2.1 }], cu, 7), { cap: [true, true] });
    if (holds) grip(b, m, N, hand, h.way, fd, h.chest[1]); else open(b, m, N, s, hand, fd, h.chest[0], clamp(p.thrown || (p.on > 0.05 ? 1 : 0)));
  }
}
/** A HAND CLOSED round a shaft that goes `g`: the back of it, four fingers laid over one another, the thumb across them. */
function grip(b: Solid7, m: RStuffs, N: string, hand: V3, g: V3, fd: V3, cl: V3): void {
  const reach = sq(fd, g, cl), bh = cross(g, reach), E = [[-3.0, 0.9, 2.2], [-0.4, 2.5, 2.7], [1.9, 2.2, 2.8], [2.8, -0.2, 2.7], [1.4, -2.4, 2.5], [-1.3, -2.0, 2.3]] as const;
  const e = ([x, o, w]: readonly [number, number, number], k: number): V3 => at3(hand, reach, x, bh, o, g, k * w);
  for (let i = 0; i < 6; i++) b.quad(`fist${N}`, m.skin, e(E[i], -1), e(E[(i + 1) % 6], -1), e(E[(i + 1) % 6], 1), e(E[i], 1), i % 2 ? -0.1 : 0.04);
  for (const k of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${N}`, m.skin, e(E[0], k), e(E[i], k), e(E[i + 1], k), -0.05);
  // (the fingers: three dark lines between them, where they go round)
  for (const k of [-0.9, 0.5, 1.8]) for (const o of [1.6, 0.2]) b.dot(at3(hand, reach, 2.7 - 0.3 * o, bh, o, g, k), m.skin, 2, `fist${N}`, 0, 0, 1.2);
  b.block(`thumb${N}`, m.skin, at3(hand, reach, 0.7, bh, -2.5, g, 1.3), mul(reach, 1.8), mul(g, 1.0), mul(bh, 0.7), 0.05);
}
/** AN OPEN HAND, palm up: four long fingers spread and curled up at their ends, the thumb apart; `flat`: thrown forward, they point where she points. */
function open(b: Solid7, m: RStuffs, N: string, s: number, hand: V3, fd: V3, cf: V3, flat: number): void {
  const fwd = norm(add(fd, mul([0, 0, 1], -dot(fd, [0, 0, 1]) * 0.7 * (1 - flat)))), up = sq([0, 0, 1], fwd, cf), acr = cross(up, fwd);
  b.loft(`palm${N}`, m.skin, ([[-1.0, 1.5, 1.1], [1.4, 2.4, 1.1], [3.4, 2.5, 0.8]] as const).map(([x, w, d]) => ring(at3(hand, fwd, x), mul(acr, w), mul(up, d), 6)), { cap: [true, true] });
  [-1, -0.34, 0.34, 1].forEach((k, i) => { const L = [4.4, 5.6, 5.6, 4.6][i], dir = norm(add(fwd, mul(acr, k * 0.42))), r0 = at3(hand, fwd, 3.0, acr, k * 1.9), kn = add(r0, mul(dir, L * 0.52)), tip = sum(kn, mul(dir, L * 0.36), mul(up, 2.6 - 1.4 * flat)); b.loft(`finger${N}${i}`, m.skin, along([{ p: r0, x: 0.8, y: 0.8 }, { p: kn, x: 0.75, y: 0.75 }, { p: tip, x: 0.4, y: 0.4 }], up, 5), { cap: [true, true] }); });
  b.loft(`thumb${N}`, m.skin, along([{ p: at3(hand, acr, s * 1.8, fwd, 0.8), x: 0.9, y: 0.9 }, { p: at3(hand, acr, s * 3.8, fwd, 2.4, up, 1.8), x: 0.45, y: 0.45 }], up, 5), { cap: [true, true] });
}

// --- THE MANTLE: a raven's great feathers in three layers like shingles, from her shoulders to the knee, split behind: at rest a folded pair of wings. `p.wing`
// opens them: each wing is lifted from the shoulder out and back, its feathers spread like a fan; `wx`, `wy`, `wz` is how far they are left behind.
const LAYERS = [
  // (over the shoulders: from her neck out and down; `n` of them a side, from `from` to `to` degrees round from behind; `split`: how far the wings part there)
  { n: 4, r0: [2.6, 3.8], z0: -1.4, r1: [7.2, 13.4], z1: -3.2, r2: [12.0, 17.2], z2: 10.0, from: 14, to: 134, w: 8.8, far: 1.0, split: 0, short: 0 },
  { n: 4, r0: [6.8, 10.2], z0: 3.2, r1: [7.8, 11.6], z1: 12.0, r2: [7.8, 9.8], z2: 23.6, from: 14, to: 120, w: 8.4, far: 5.0, split: 12, short: 5 },
  { n: 4, r0: [6.0, 8.6], z0: 14.0, r1: [8.4, 9.0], z1: 24.0, r2: [17.4, 14.6], z2: 34.4, from: 18, to: 106, w: 7.4, far: 12.0, split: 38, short: 15 },
] as const;
/** The light, in her own space, seen from a side (art/anew_solid.ts LIT). */
export function litOf(st: Stage): V3 { const [x0, y0] = st.at([0, 0, 0]), rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]); return norm(sum(mul(rx, -0.6), mul(tw, 0.42), [0, 0, 0.68])); }
function mantle(b: Solid7, m: RStuffs, h: RBones, p: RPose, lit: V3, eye: V3): void {
  const [cf, cl, cu] = h.chest, N = h.neck, dn = norm(lerp3(mul(cu, -1), [0, 0, -1], 0.55)), e = smooth(p.wing), drift: V3 = [p.wx, p.wy, p.wz], stuffs = [m.violet, m.raven, m.night], beat = -36 + p.beat * (p.beat > 0 ? 95 : 48), up = 0.3 + 0.3 * Math.max(0, -p.beat);
  // (a wing that is wide open is not seen on its edge while she is upright: it is held off the line on which one looks at her; to which side of that line goes by where one stands, so that it
  // never changes sides in the middle of a move)
  const X: V3 = norm([cf[0], cf[1], 0], cf), flat = Math.hypot(eye[0], eye[1]), from = Math.atan2(eye[1] * X[0] - eye[0] * X[1], dot(eye, X)) / D, from0 = Math.atan2(eye[1], eye[0]) / D, held = smooth((flat - 0.35) / 0.4) * smooth(p.beat ? p.wing * 1.6 : (p.wing - 0.42) / 0.4), LEAST = 40;
  const off = (g: number): number => ((((g % 180) + 270) % 180) + 180) % 180 - 90, shown = (s: number): number => { const g = 90 - beat, to = off(126 - s * from0) < 14 ? -1 : 1, x = to * off(g - s * from); return s * (g + (x < LEAST ? held * to * (LEAST - x) * smooth((x + 2 * LEAST) / LEAST) : 0)); };
  for (const s of [1, -1]) {
    const g = shown(s), sh = at3(N, cl, s * 6.4, cu, -1.0), W = norm(sum(mul(cl, 1.06 * sin(g)), mul(cf, 1.06 * cos(g)), mul(cu, up))), Wp = sq(W, dn);
    LAYERS.forEach((L, k) => {
      for (let j = 0; j < L.n; j++) {
        // (row upon row, each feather under the gap between two of the row above)
        const a = j / (L.n - 1), r = rnd(j + 7 * k, s + 2), phi = mix(L.from, L.to, a), at = ([x, y]: readonly [number, number], z: number, g = phi): V3 => sum(N, mul(cf, -x * cos(g)), mul(cl, s * y * sin(g)), mul(dn, z));
        const out = norm(sum(mul(cf, -cos(phi) / L.r2[0]), mul(cl, (s * sin(phi)) / L.r2[1]))), lift = mul(out, (L.n - 1 - j) * 0.5), long = (r - 0.5) * 1.8 - L.short * a ** 1.5;
        const P = add(at(L.r0, L.z0), lift), C = add(at(L.r1, L.z1 + long * 0.4, phi + L.split * (1 - a) * 0.4), lift), T = add(at(L.r2, L.z2 + long, phi + L.split * (1 - a)), lift);
        // (open: along the wing's arm, from down beside her to straight out)
        const psi = mix(6, 104, a), dO = add(mul(dn, cos(psi)), mul(Wp, sin(psi))), rO = sum(sh, mul(W, 13.5 * a), mul(dO, L.far)), nO = norm(mul(cross(Wp, dn), s)), far = (len(sub(C, P)) + len(sub(T, C))) * (1 + 0.16 * (k === 2 ? 1 : 0.3)), dr = [0.1, 0.5, 1][k];
        const PP = add(lerp3(P, rO, e), mul(drift, dr * 0.35)), CC = add(lerp3(C, sum(rO, mul(dO, far * 0.5), mul(nO, 0.9)), e), mul(drift, dr * 0.6)), TT = add(lerp3(T, add(rO, mul(dO, far)), e), mul(drift, dr));
        plume(b, `w${s}${k}${j}`, stuffs[k], PP, CC, TT, norm(lerp3(out, nO, e)), L.w * (1 + 0.12 * e), lit, { dk: (r - 0.5) * 0.04, back: m.lining, torn: r, round: k === 0 });
      }
    });
    // (the collar: short feathers that stand up and out round the back of her neck)
    for (let j = 0; j < 5; j++) { const phi = 18 + j * 27, o = norm(sum(mul(cf, -cos(phi)), mul(cl, s * sin(phi)))), P = sum(N, mul(o, 3.2), mul(cu, -0.8)), T = sum(P, mul(o, 7.6 - 0.2 * j), mul(cu, 5.6 - 0.9 * j)); plume(b, `c${s}${j}`, m.raven, P, sum(P, mul(o, 3.4), mul(cu, 3.4 - 0.4 * j)), T, sum(mul(cu, 0.8), mul(o, -0.6)), 4.4, lit, { dk: j % 2 ? 0.05 : -0.04, back: m.night }); }
  }
}

/**
 * HER HEAD, DRAWN BY HAND, dot by dot, once for each of her eight sides, in the light that falls from the picture's upper left: black hair drawn back from a point over
 * the brow, one white lock from over her left eye down beside that cheek into the braid; a narrow black mask cut like a wing, the left brow raised over it; the eyes; a
 * sharp nose, dark lips, a small chin. K k h H the hair from its darkest on, W w the white lock, M the mask, E e her eyes, A to D her skin from the light into the
 * shade, F the shade under the jaw, L l her lips. Rows 7 to 9 are the mask, 8 her eyes in it, column 8 the middle of her head.
 */
const HEADS: Record<WuSide, readonly string[]> = {
  front: [
    '.....KKKKKK.....', '...KKhhhhkkKK...', '..KhHHhhkKkkkK..', '.KhHHhhkkkKWkkK.', 'KhHhhkkKKKKKWkK.', 'KhhhkkKBAAKKwKK.',
    'KhhkkKMBAABBBMMK', 'KhkkKMMMMMMMMMMK', 'KhkkKMEEMMMEEMK.', 'KhkkKMMMMMMMMMK.', 'KkkkKBBBMMBBBK..', '.KkkKCBBAAAAAK..',
    '.KkkkKCBAAADK...', '.KkkkKCBBBCDK...', '..KkkKDCBLLLK...', '..KkkkKDCAlK....', '...KKKKKCBBK....', '.......KKKK.....',
  ],
  back: [
    '.....KKKKKK.....', '...KKhhhhhkKK...', '..KhHHHhhkkkkK..', '.KhHHhhkhkkkkkK.', 'KhHHhhkhhkkkkkkK', 'KhHhhkhhkkkkkkKK',
    'KhhhkhhkkkkkkKBK', 'KhhkhhkkkkkkKKMK', 'KhkhhkkkkkkKCKMK', 'KhkhkkkkkkkKCBKK', 'KkhhkkkkkkkKCBCK', '.KhkkkkkkkkKDCCK',
    '.KkkkkkkkkkKDDK.', '.KkkkkkkkkkKKK..', '..KkkkkkkkkK....', '..KkkkkkkkK.....', '...KKKKKKK......', '................',
  ],
  toward: [
    '.....KKKKKK.....', '...KKhhhkkkKK...', '..KhHHhkKwWkkK..', '.KhHhkKKKKWWkkK.', 'KhHhkKBAKKKKWkkK', 'KhhkKBAAKKBKwkkK',
    'KhkMBAABBBBMMkkK', 'KhkMMMMMMMMMMwkK', 'KhkMEEMMMMEEMWkK', 'KkkKMMMMMMMMKwkK', '.KkKBBBMMBCCKWK.', '.KkKCBAABCDKkwK.',
    '.KkkKBADBCDKkWK.', '.KkkKCLLLDKKkwK.', '..KkkKCllDK.KWK.', '..KKKKKBCK..KK..', '......KKK.......',
  ],
  frontL: [
    '.....KKKKKK.....', '...KKhhhhkkKK...', '..KhHhhhKkkkkK..', '.KhHhhKwWkkkkkK.', '.KhKKKKKKWwkkkkK', '.KKKAABKKKWkkkkK',
    '.KMBABBBBMMwkkkK', 'KMMMMMMMMMMMWkkK', '.MEEMMMEEMMKwkkK', '.KMMMMMMMMCKWkkK', '..KBMMABBBCKwkkK', '..KAAAAABBCKWkK.',
    '...KDAAABCDKwkK.', '...KDBBBCDKkWkK.', '...KLLLBCDKkwK..', '....KlABDKkkWK..', '....KBBCKKKKK...', '.....KKKK.......',
  ],
  sideL: [
    '.....KKKKKK.....', '...KKhhhhhkKK...', '..KhHHhhhhhkkK..', '.KhkwWhhhhhhkkK.', '.KKKKKwWhhhhhkkK', '.KAABBKkwWhhhkkK',
    '.KAABBMMkkWwhhkK', 'KMMMMMMMkkwWhhkK', 'KMEEMMMKkkkWhkkK', '.KMMMMBCKkkwhkkK', 'KAAMBBBCKkkWkkkK', 'KAABBBBCKkkwkkK.',
    '.KCBBBCDKkkWkkK.', '..KBBBCDKkkwkkK.', '.KLLBCDFKkWkkK..', '.KlBCDFKKkwkkK..', '..KCDFKKkWkKK...', '...KKK.KKKK.....',
  ],
  backL: [
    '.....KKKKKK.....', '...KKhhhhhkKK...', '..KkkhHHhhhkkK..', '.KkkkkhHhhhhkkK.', 'KkkkwWkkhhhhhkkK', 'KKkkkwWkkhhhhkkK',
    'KBKkkkWwkkhhhkkK', 'KMKKkkkWkkkhhhkK', 'KMKCKkkwkkkkhhkK', 'KKBCKkkWkkkkkhkK', 'KBBCKkkwkkkkkkkK', 'KCCDKkkWkkkkkkK.',
    '.KDDKkwWkkkkkkK.', '..KKKkWkkkkkkkK.', '....KkwkkkkkkK..', '....KWWkkkkkkK..', '....KKKKKKKKK...', '................',
  ],
  away: [
    '.....KKKKKK.....', '...KKhhhhkkKK...', '..KhHHhhhkkkkK..', '.KhHhhhkhkkkkkK.', 'KhHhhhkhhkkkkkkK', 'KhHhhkhhkkkkkkkK',
    'KhhhkhhkkkkhkkkK', 'KhhkhhkkkkhkkkkK', 'KhkhhkkkkhkkkkkK', 'KkhhkkkkhkkkkkkK', 'KkhhkkkhkkkkkkkK', '.KhhkkhkkkkkkkK.',
    'KWkhkhkkkkkkkkK.', 'KwkkhhkkkkkkkK..', 'KWkkhkkkkkkkkK..', 'KwKkkkkkkkkKK...', '.KKKKKKKKKK.....', '................',
  ],
  side: [
    '.....KKKKKK.....', '...KKhhhhhkKK...', '..KhHHHhhkkkkK..', '.KhHHhhkkkkkkkK.', 'KhHhhhkkkkKKKKK.', 'KhhhhkkkkKBBAAK.',
    'KhhhkkkkMMBBAAK.', 'KhhkkkkkMMMMMMMK', 'KhkkkkkkKMMMEEMK', 'KhkkkkkKCBMMMMK.', 'KkkkkkkKCBBBMAAK', '.KkkkkkKCBBBBAAK',
    '.KkkkkkKDCBBBCK.', '.KkkkkkKDCBBBK..', '..KkkkkKFDCBLLK.', '..KkkkkKKFDCBlK.', '...KKkkKKKFDCK..', '.....KKKK.KKK...',
  ],
};
const DOTS: Record<string, readonly [string, number]> = { K: ['hair', 0], k: ['hair', 1], h: ['hair', 2], H: ['hair', 4], W: ['white', 5], w: ['white', 3], M: ['ink', 0], E: ['light', 4], e: ['light', 3], A: ['face', 5], B: ['face', 4], C: ['face', 3], D: ['face', 2], F: ['face', 1], L: ['ink', 3], l: ['ink', 4] };
// --- HER HEAD. It is one of eight, dot for dot (the least turn would make another face of a handful of dots): while she is upright, the head she stands with.
interface Head { c: V3; ff: V3; fl: V3; fu: V3; at: (x: number, y: number, z: number) => V3; look: number; /** Which of the eight it is; none: bowed or thrown so far that it is laid as a solid. */ of: WuSide | null }
function headOf(h: RBones, st: Stage, solid = false): Head {
  const [f0, l0, u0] = h.face;
  let ff = f0, fl = l0, fu = u0, c = h.head, of: WuSide | null = null;
  if (u0[2] > 0.3 && !solid) {
    const yaw = Math.atan2(f0[1], f0[0]) / D, tilt = Math.asin(clamp(f0[2], -1, 1)) / D, az = Math.abs(((yaw + 540) % 360) - 180) < 32 ? 0 : Math.round(yaw / 45) * 45, el = Math.abs(tilt) < 24 ? 2 : Math.round(tilt / 20) * 20;
    ff = [cos(el) * cos(az), cos(el) * sin(az), sin(el)]; fl = [-sin(az), cos(az), 0]; fu = norm(cross(ff, fl));
    // (it lies the same way on the dots, whatever the rest of her does)
    const [x0, y0] = st.at([0, 0, 0]), right = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), wide = st.at(right)[0] - x0, [x, y] = st.at(c);
    c = add(add(c, mul(right, (Math.floor(x) + 0.5 - x) / wide)), [0, 0, Math.floor(y) + 0.5 - y < 0 ? y - Math.floor(y) - 0.5 : -(Math.floor(y) + 0.5 - y)]);
    if (el === 2) { const seen = (((Math.atan2(dot(st.eye, fl), dot(st.eye, ff)) / D) % 360) + 360) % 360; of = (['toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side', 'front'] as const)[Math.round(seen / 45) % 8]; }
  }
  // (her face a little toward whoever looks, as every hero's)
  const seen = Math.atan2(dot(st.eye, fl), dot(st.eye, ff)) / D, look = Math.abs(seen) < 100 ? clamp(seen, -95, 95) * 0.25 : 0, F = norm(add(mul(ff, cos(look)), mul(fl, sin(look)))), Lf = norm(cross(fu, F));
  return of ? { c, ff, fl, fu, at: (x, y, z) => sum(c, mul(ff, x), mul(fl, y), mul(fu, z)), look: seen, of } : { c, ff: F, fl: Lf, fu, at: (x, y, z) => sum(c, mul(F, x), mul(Lf, y), mul(fu, z)), look: seen, of };
}
function head(b: Solid7, m: RStuffs, h: RBones, H: Head, st: Stage): void {
  const { at, c } = H, eye = st.eye;
  if (H.of) {
    const [x, y] = st.at(c), X = Math.floor(x), Y = Math.floor(y), z = st.near(c);
    HEADS[H.of].forEach((row, j) => { for (let i = 0; i < row.length; i++) { const q = DOTS[row[i]]; if (!q) continue; const dx = (i - 7.5) / 8, dy = (j - 8) / 8.8; b.skins.push({ x: X + i - 8, y: Y + j - 8, z: z + 6.0 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), n: eye, p: c, name: 'head', m: m[q[0]], tone: q[1] }); } });
    // (the light sees a head there)
    const R = (d: number, [z0, r]: readonly [number, number]): V3 => at(r * cos(d), r * sin(d), z0), rows = [[7.0, 2], [4.6, 5], [0, 5.8], [-4, 4.6], [-7, 1.6]] as const;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 8; j++) { const A = R(j * 45, rows[i]), B = R(j * 45, rows[i + 1]), C1 = R(j * 45 + 45, rows[i + 1]), E1 = R(j * 45 + 45, rows[i]); b.ghosts.push([A, B, C1], [A, C1, E1]); }
    return;
  }
  // a long, sharp face: brow, cheekbone, a narrow jaw
  const ROW: readonly (readonly [number, readonly (readonly [number, number])[]])[] = [
    [5.4, [[3.4, 0], [3.1, 1.6], [1.6, 3.0], [-1.6, 3.2], [-3.0, 0]]],
    [3.4, [[4.2, 0], [3.9, 1.7], [2.2, 3.3], [-1.6, 3.4], [-3.0, 0]]],
    [1.5, [[4.4, 0], [4.1, 1.8], [2.3, 3.5], [-1.6, 3.4], [-3.0, 0]]],
    [0.2, [[4.0, 0], [3.7, 1.8], [2.2, 3.4], [-1.6, 3.4], [-3.0, 0]]],
    [-1.4, [[4.2, 0], [3.9, 1.9], [2.3, 3.5], [-1.4, 3.1], [-2.6, 0]]],
    [-3.4, [[4.2, 0], [3.7, 1.5], [1.9, 2.7], [-1.0, 2.5], [-2.0, 0]]],
    [-5.0, [[4.2, 0], [3.5, 1.2], [1.6, 1.9], [-0.6, 1.8], [-1.4, 0]]],
    [-6.2, [[3.7, 0], [3.1, 0.7], [1.6, 1.0], [0, 0.9], [-0.6, 0]]],
  ];
  b.loft('face', m.face, ROW.map(([z, r]) => [...r.map(([x, y]) => at(x, y, z)), ...r.slice(1, 4).reverse().map(([x, y]) => at(x, -y, z))]), { cap: [true, true] });
  const br = at(4.2, 0, 1.2), tip = at(5.7, 0, -1.7), wl = at(4.1, 1.0, -2.0), wr = at(4.1, -1.0, -2.0), un = at(4.2, 0, -2.4);
  b.tri('face', m.face, br, wl, tip, 0.05); b.tri('face', m.face, br, tip, wr, 0); b.tri('face', m.face, tip, wl, un, -0.2); b.tri('face', m.face, tip, un, wr, -0.2);
  // the mask: a narrow band of black across her eyes, a little higher at its ends
  const from = b.tris.length, band = (z: number, o: number): V3[] => Array.from({ length: 9 }, (_, j) => { const d = -92 + j * 23, k = 1 / Math.hypot(cos(d) / 4.35, sin(d) / 3.6); return at((k + o) * cos(d), (k + o) * sin(d), z + 0.9 * sin(d) ** 2); });
  b.loft('mask', m.ink, [band(1.35, 0.35), band(-0.75, 0.35)], { open: true });
  toned(b, from, m.ink, 0);
  // her eyes, of two dots each; one brow raised; dark lips; the shade under the lip
  for (const s of [1, -1]) {
    const e = at(4.3, s * 1.75, 0.35);
    if (dot(sub(e, c), eye) < 0.9) continue;
    const out = dot(mul(H.fl, s), norm(cross([0, 0, 1], [eye[0], eye[1], 0]))) > 0 ? 1 : -1;
    b.dot(e, m.light, 5, 'mask', 0, 0, 2.4); b.dot(e, m.light, 3, 'mask', out, 0, 2.4);
    const up = s > 0 ? -3 : -2; for (const x of [0, 1, 2]) b.dot(e, m.ink, 1, 'face', out * x, up - (s > 0 && x === 1 ? 1 : 0) + (x === 2 ? 1 : 0), 3);
  }
  { const q = at(4.2, 0, -3.7); for (const x of [-1, 0, 1]) b.dot(q, m.ink, x ? 3 : 2, 'face', x, 0, 2.6); b.dot(q, m.ink, 4, 'face', 0, 1, 2.6); }
  // black hair drawn back from a point over her brow, close over her ears to the nape
  const cap = (z: number, x: number, y: number, o: number, away: number): V3[] => Array.from({ length: 13 }, (_, j) => { const d = away + ((360 - 2 * away) * j) / 12; return at(o + x * cos(d), y * sin(d), z); });
  b.loft('hair', m.hair, [cap(7.6, 1.6, 1.6, -0.8, 2), cap(6.9, 3.4, 3.2, -0.5, 4), cap(5.2, 4.9, 4.4, -0.4, 12), cap(3.6, 5.0, 4.8, -0.6, 44), cap(1.0, 4.8, 4.9, -0.9, 74), cap(-1.6, 4.4, 4.6, -1.3, 84), cap(-4.0, 3.2, 3.5, -1.7, 96), cap(-5.2, 1.6, 2.0, -2.2, 100)], { open: true, cap: [true, false] });
  b.tri('hair', m.hair, at(4.6, 0.9, 5.2), at(4.6, -0.9, 5.2), at(4.7, 0, 3.7));
  // (the white strand: from over her left brow back to the braid)
  for (const [z0, x0, y0, z1, x1, y1] of [[5.1, 4.3, 1.6, 6.9, 1.8, 2.4], [6.9, 1.8, 2.4, 5.6, -1.2, 4.0], [5.6, -1.2, 4.0, 1.2, -2.6, 4.6]] as const) b.quad('strand', m.white, at(x0 + 0.3, y0 - 0.6, z0 + 0.3), at(x1, y1 - 0.5, z1 + 0.6), at(x1, y1 + 0.7, z1 + 0.1), at(x0 + 0.3, y0 + 0.6, z0 + 0.1));
}
/** A drawing turned so many degrees to the right: each dot is looked for in the drawing made four times as large by the rule that keeps its edges whole. */
const TURNED = new Map<string, readonly string[]>();
function turnedHead(of: WuSide, deg: number): readonly string[] {
  const key = `${of}${deg}`, had = TURNED.get(key);
  if (had) return had;
  const twice = (g: readonly string[]): string[] => { const at = (x: number, y: number): string => g[y]?.[x] ?? '.', o: string[] = []; g.forEach((row, y) => { let a = '', b = ''; for (let x = 0; x < row.length; x++) { const P = row[x], A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), E = at(x, y + 1); a += (C === A && C !== E && A !== B ? A : P) + (A === B && A !== C && B !== E ? B : P); b += (E === C && E !== B && C !== A ? C : P) + (B === E && B !== A && E !== C ? E : P); } o.push(a, b); }); return o; };
  const big = twice(twice(HEADS[of])), n = 24, out = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => { const x = i - 11.5, y = j - 11.5, u = x * cos(deg) + y * sin(deg), v = -x * sin(deg) + y * cos(deg); return big[Math.floor((v + 9) * 4)]?.[Math.floor((u + 8) * 4)] ?? '.'; }).join(''));
  TURNED.set(key, out);
  return out;
}
/** Her head while she goes over: the one of the eight that whoever looks would see, turned as she is turned (`F`: her face's three ways as they lie now, `c` the middle of her head). */
function headOver(b: Solid7, m: RStuffs, c: V3, F: Frame, st: Stage): void {
  const [x, y] = st.at(c), [u, v] = st.at(add(c, mul(F[2], 10))), seen = (((Math.atan2(dot(st.eye, F[1]), dot(st.eye, F[0])) / D) % 360) + 360) % 360, of = (['toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side', 'front'] as const)[Math.round(seen / 45) % 8];
  const deg = ((Math.round(Math.atan2(u - x, y - v) / D / 15) * 15) % 360 + 360) % 360, X = Math.round(x), Y = Math.round(y), z = st.near(c);
  turnedHead(of, deg).forEach((row, j) => { for (let i = 0; i < row.length; i++) { const q = DOTS[row[i]]; if (!q) continue; const r2 = ((i - 11.5) ** 2 + (j - 11.5) ** 2) / 81; b.skins.push({ x: X + i - 12, y: Y + j - 12, z: z + 6.0 * Math.sqrt(Math.max(0, 1 - r2)), n: st.eye, p: c, name: 'head', m: m[q[0]], tone: q[1] }); } });
}
/** ONE THICK BRAID, from behind her left ear over the shoulder and down before her to the belt; the white strand goes through it; it swings. */
function braid(b: Solid7, m: RStuffs, h: RBones, H: Head, p: RPose): void {
  const on = trunk(h), [cf, cl, cu] = h.chest, P: V3[] = [H.at(0.6, 4.6, -5.2), sum(h.neck, mul(cl, 5.0), mul(cf, 2.2), mul(cu, 1.0)), sum(h.neck, mul(cl, 5.8), mul(cf, 5.0), mul(cu, -1.8)), on(7.8, 45, 2.6), on(3.2, 45, 2.9), on(-3.2, 47, 4.2)];
  const at = (t: number): V3 => { const x = clamp(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i, a = P[Math.max(0, i - 1)], q = P[i], r = P[i + 1], z = P[Math.min(P.length - 1, i + 2)], g = [0, 1, 2].map((c) => 0.5 * (2 * q[c] + (r[c] - a[c]) * k + (2 * a[c] - 5 * q[c] + 4 * r[c] - z[c]) * k * k + (3 * q[c] - a[c] - 3 * r[c] + z[c]) * k ** 3)) as unknown as V3, w = Math.max(0, t - 0.3) / 0.7; return add(g, [p.bx * w * w, p.by * w * w, 0]); };
  // (eight plaits, laid over one another by turns from the left and from the right)
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, q = at(t), d = norm(sub(at(Math.min(1, t + 0.05)), at(Math.max(0, t - 0.05)))), f = sq(cf, d, cl), s = cross(d, f), g = i % 2 ? 1 : -1, r = mix(2.5, 1.9, t), w = norm(add(d, mul(s, g * 0.9)));
    b.ball(`plait${i}`, m.plait, sum(q, mul(s, g * 0.8), mul(f, 0.35 * g)), mul(cross(w, f), r * 0.72), mul(f, r * 0.8), mul(w, r * 1.15), 3, 6, i % 2 ? 0.05 : -0.02);
  }
  // (the white strand goes from side to side through them)
  for (let i = 0; i < 2 * n; i++) { const w = (k: number): V3 => { const t = clamp(k / (2 * n)), q = at(t), d = norm(sub(at(Math.min(1, t + 0.05)), at(Math.max(0, t - 0.05)))), f = sq(cf, d, cl), s = cross(d, f); return sum(q, mul(f, mix(2.6, 2.0, t)), mul(s, 1.5 * Math.sin(k * 1.5708 + 0.6))); }, A = w(i), B = w(i + 1), a = norm(cross(sub(B, A), cf), cl); if (i % 4 === 3) continue; b.quad('strand', m.white, add(A, mul(a, 0.6)), add(B, mul(a, 0.6)), sub(B, mul(a, 0.6)), sub(A, mul(a, 0.6))); }
  const z = at(1), d = norm(sub(z, at(0.93)));
  b.ball('tie', m.silver, z, mul(sq(cf, d, cl), 1.5), mul(cross(d, sq(cf, d, cl)), 1.5), mul(d, 0.9), 3, 6);
  b.loft('tuft', m.hair, along([{ p: add(z, mul(d, 0.8)), x: 1.2, y: 1.2 }, { p: add(z, mul(d, 2.4)), x: 1.7, y: 1.5 }, { p: add(z, mul(d, 5.4)), x: 0.3, y: 0.3 }], cf, 5), { cap: [true, true] });
}

/** THE CROWN'S OWN TONES, for the bake: each of the five bones a part or so off in its red, so that one can be lit by changing its colours; and what they become. */
export const CROWN5 = [0, 1, 2, 3, 4].map((i) => IVORY.map(([r, g, c]) => [r > 128 ? r - 1 - i : r + 1 + i, g, c] as const));
export const CROWN5_LIT = [2, 2, 3, 3, 4, 4, 5].map((t) => LIGHT[t]);
/** HER CROWN, A FAN of nine slim old bones round the back of her head: by turns a finger bone, which can burn, and a rib between. Each: which of the four pairs it is of (0 the middle one),
 * and on which side. The first five burn, in the order in which her dead light them. */
export const FAN = [[0, 0], [2, -1], [2, 1], [4, -1], [4, 1], [1, -1], [1, 1], [3, -1], [3, 1]] as const;
/** Where the tip of each pair is from the middle of her head (to its side, behind her, up), as the fan is seen from before, from her side, from behind: it is drawn for whoever looks, as her head
 * is, so that it is a half circle of rays from everywhere (a stiff one, seen from above, is an arch from one side only). */
const RAYS = {
  before: [[0, 6.5, 17.6], [6.3, 7.0, 16.0], [11.8, 7.5, 11.9], [15.4, 7.0, 6.6], [17.2, 5.5, 1.0]],
  beside: [[0, 5.1, 21.6], [4.6, 10.4, 19.4], [5.6, 14.8, 15.0], [6.0, 16.6, 9.2], [6.4, 16.0, 3.4]],
  behind: [[0, 6.6, 22.4], [6.4, 7.0, 20.8], [12.0, 7.0, 16.2], [15.6, 6.5, 10.2], [17.0, 5.0, 3.6]],
} as const;
/** And as it is seen from three quarters: the same even half circle on the picture, whose rays stand apart on both sides of it: the tips on whoever looks's side of her, and those on the far
 * side (the middle one leans a little to the far side). */
const QUARTER = {
  before: { near: [[-2.8, 6.5, 17.8], [5.2, 7, 19.3], [12.0, 7.5, 17.6], [17.0, 7, 13.9], [20.5, 5.5, 9.5]], far: [[2.8, 6.5, 17.8], [11.9, 7, 12.3], [19.6, 7.5, 4.7], [23.7, 7, -2.7], [24.1, 5.5, -8.7]] },
  behind: { near: [[2.9, 6.6, 23.3], [11.9, 7, 25.5], [19.1, 7, 24.1], [23.4, 6.5, 19.6], [23.9, 5, 13]], far: [[-2.9, 6.6, 23.3], [5.2, 7, 18.5], [12.5, 7, 11.2], [17.7, 6.5, 2.8], [21.2, 5, -5.4]] },
} as const;
// --- HER CROWN: a band of tarnished silver from ear to ear round the back of her head, and in it five long bones as thick as fingers: a high collar of them
/** A small pointed flame, three pictures of it: a dim, b light, c its heart; its foot is the middle of the last row. */
const FLAME = [['.a.', '.b.', '.bb', 'bcb', 'bcb', '.c.'], ['a..', '.b.', 'bb.', 'bcb', 'bcb', '.c.'], ['..a', '.b.', '.bb', 'bcb', 'bcb', '.c.']] as const;
/** The flame on each bone in tones of its own (`marked`): the game's list of colours lets so many burn, and the others are not seen. */
export const FLAME5: RGB[][] = [0, 1, 2, 3, 4].map((i) => [2, 3, 5].map((t) => [LIGHT[t][0] + 1 + i, LIGHT[t][1], LIGHT[t][2]] as const));
/** Where a flame stands before her own hair, a bone or her edge, its dot has a colour nobody else has, that tells which flame it is, how light it is there and what lies under it:
 * the game's list of colours shows the one or the other. (Few tones under them, a sheet has 255 colours: a rare one is taken for its neighbour.) */
const UNDER: readonly RGB[] = [HAIR[0], HAIR[1], HAIR[2], HAIR[3], IVORY[2], IVORY[4], [28, 128, 146]];
const same = (c: RGB, d: ArrayLike<number>, q: number): boolean => c[0] === d[q] && c[1] === d[q + 1] && c[2] === d[q + 2];
const underOf = (d: ArrayLike<number>, q: number): number => { const h = HAIR.findIndex((c) => same(c, d, q)), v = IVORY.findIndex((c) => same(c, d, q)); return h >= 0 ? Math.min(3, h) : v >= 0 ? (v < 3 ? 4 : 5) : -1; };
const overInk = (i: number, bright: boolean, u: number): RGB => [2 + i * 2 + (bright ? 1 : 0), 255 - u, 3];
export function overOf(c: RGB): { i: number; lit: RGB; under: RGB } | null { const u = 255 - c[1], q = c[0] - 2; return c[2] === 3 && u >= 0 && u < UNDER.length && q >= 0 && q < 10 ? { i: q >> 1, lit: LIGHT[q & 1 ? 5 : 3], under: UNDER[u] } : null; }
/** Where the crown is as she goes: on her head; then it sinks, and stands on what is left of her, leaning back a little. */
function sunk(H: Head, h: RBones, gone: number): Head {
  const k = clamp((gone - 0.64) / 0.26) ** 1.7;
  if (k <= 0) return H;
  const c = lerp3(H.c, [h.pelvis[0] + 1, h.pelvis[1], 3.4], k), t = -9 * k, ff = norm(add(mul(H.ff, cos(t)), mul(H.fu, -sin(t)))), fu = norm(cross(ff, H.fl));
  return { ...H, c, ff, fu, at: (x, y, z) => sum(c, mul(ff, x), mul(H.fl, y), mul(fu, z)) };
}
function crown(b: Solid7, m: RStuffs, H: Head, dead: number, st: Stage, marked = false): V3[] {
  const { at, fu, ff, fl } = H, RX = 6.2, RY = 6.0, OX = -0.4, tips: V3[] = [], low = (d: number): number => 5.0 - 2.6 * (Math.abs(d) / 82) ** 1.5;
  const round = (d: number, r: number, z: number): V3 => at(OX - (RX + r) * cos(d), (RY + r) * sin(d), z), away = (d: number): V3 => add(mul(ff, -cos(d)), mul(fl, sin(d)));
  // (the band: small bones laid end to end from ear to ear, brown where they meet)
  for (let j = 0; j < 12; j++) { const d0 = -88 + j * 14.7, d1 = d0 + 12.6, P = [0, 0.5, 1].map((k) => { const d = mix(d0, d1, k); return { p: round(d, 0.7, low(d) - 0.4), x: k === 0.5 ? 0.95 : 1.35, y: k === 0.5 ? 0.95 : 1.35 }; }); b.loft(`band${j % 2}`, m.bone, along(P, fu, 6), { cap: [true, true], dk: () => (j % 2 ? -0.1 : -0.03) }); }
  // (how she is seen: 1 from before, -1 from behind, 0 from her side)
  const ex = dot(st.eye, ff), ey = dot(st.eye, fl), look = ex / Math.max(0.01, Math.hypot(ex, ey)), w = smooth(clamp(Math.abs(look) / 0.62)), W = [look > 0 ? w : 0, 1 - w, look < 0 ? w : 0], by = ey > 0 ? 1 : -1, Q = H.of && /^(front|back)L?$/.test(H.of) ? QUARTER[look > 0 ? 'before' : 'behind'] : null;
  FAN.forEach(([k, l], i) => {
    const d = l * k * 21, mine = l || -by, [left, back, up] = (Q ? [...Q[mine === by ? 'near' : 'far'][k]] : [0, 1, 2].map((q) => W[0] * RAYS.before[k][q] + W[1] * RAYS.beside[k][q] + W[2] * RAYS.behind[k][q])).map((v, q) => (q ? v : v * mine)), o = away(d), root = round(d, 0.8, low(d)), tip = at(-back, left, up), L = len(sub(tip, root)), dir = norm(sub(tip, root)), side = norm(cross(dir, o)), finger = i < 5, lit = i < dead && !marked;
    const own = !finger ? m.bone : marked ? b.stuff({ ...b.stuffs[m.bone], ramp: CROWN5[i], takes: 0 }) : lit ? b.stuff({ ...b.stuffs[m.bone], ramp: CROWN5_LIT, takes: 0 }) : m.bone;
    // (each bows back a little toward the middle of the fan, as ribs do)
    const P = (k: number): V3 => sum(root, mul(dir, L * k), mul(cross(side, dir), (finger ? 0.7 : 1.5) * Math.sin(k * Math.PI) * -1)), R = (ks: readonly (readonly [number, number])[], stuff: number): void => b.loft(`bone${i}`, stuff, along(ks.map(([k, x]) => ({ p: P(k), x, y: x })), o, 6), { cap: [true, true], dk: () => (finger ? 0.02 : -0.1) });
    if (finger) { R([[0, 1.25], [0.12, 0.95], [0.4, 0.9], [0.46, 1.25], [0.52, 0.9], [0.8, 0.88]], m.bone); R([[0.8, 0.88], [0.92, 1.2], [1, 0.95]], own); }
    else R([[0, 1.1], [0.2, 0.95], [0.7, 0.85], [0.9, 1.05], [1, 0.6]], m.bone);
    if (!finger) return;
    tips.push(P(1.0)); if (lit) b.glows.push({ a: P(0.8), b: add(P(1), [0, 0, 4]), r: 2.4, k: 0.4 });
  });
  return tips;
}

// --- THE SCYTHE. The haft is crooked where no hand goes; every place on it is told from its foot, 0 to 1.
const CROOK = [[0, -2.0, 0.3], [0.1, -1.9, 0.5], [0.2, -0.1, 0], [0.34, 0.1, 0], [0.56, 0.1, 0], [0.64, 1.3, 0.3], [0.77, 2.4, 0.1], [0.9, 1.3, -0.3], [1, 0, 0]] as const;
export function ravenGrowth(g: number, look: ScytheLook = 'plain'): { long: number; wide: number; round: number } {
  const moon = look === 'moon', L = [moon ? 50 : 34, 58, 100, 168], W = [moon ? 10 : 9.6, 12, 16, 21], R = [moon ? 150 : 62, moon ? 150 : 92, 128, 165], i = Math.min(2, Math.floor(clamp(g, 0, 3))), k = clamp(g, 0, 3) - i;
  return { long: mix(L[i], L[i + 1], k), wide: mix(W[i], W[i + 1], k), round: mix(R[i], R[i + 1], k) };
}
type Grown = { long: number; wide: number; round: number };
function bladePlace(top: V3, way: V3, blade: V3, g: Grown, t: number): { c: V3; d: V3; o: V3; n: V3; w: number } {
  const a0 = -18, a = a0 + g.round * t, r = g.long / (g.round * D), x = r * (sin(a) - sin(a0)), y = r * (cos(a) - cos(a0));
  return { c: sum(top, mul(blade, x + 1), mul(way, y - 4.4)), d: add(mul(blade, cos(a)), mul(way, -sin(a))), o: add(mul(blade, sin(a)), mul(way, cos(a))), n: norm(cross(way, blade)), w: g.wide * (t < 0.14 ? 0.72 + 2.0 * t : Math.pow(1 - (t - 0.14) / 0.86, 0.72) + 0.02) };
}
export const ravenBladeLine = (top: V3, way: V3, blade: V3, grow = 0, n = 8, look: ScytheLook = 'plain'): V3[] => { const g = ravenGrowth(grow, look); return Array.from({ length: n + 1 }, (_, i) => bladePlace(top, way, blade, g, i / n).c); };
/** Where her blade's edge is, root to point, at a pose. */
export const ravenEdge = (p: RPose): V3[] => { const h = ravenBones(p); return ravenBladeLine(h.top, h.way, h.blade, p.grow); };

export function layScythe(b: Solid7, m: RStuffs, h: { butt: V3; top: V3; way: V3; blade: V3 }, grow: number, edge: number, t: number, o: { look?: ScytheLook; as?: Grown; rag?: V3; see?: V3 } = {}): void {
  const { butt, top, way, blade } = h, n = norm(cross(way, blade)), g = o.as ?? ravenGrowth(grow, o.look);
  const on = (k: number): V3 => { let i = 0; while (i < CROOK.length - 2 && k > CROOK[i + 1][0]) i++; const A = CROOK[i], B = CROOK[i + 1], u = clamp((k - A[0]) / (B[0] - A[0])); return sum(butt, mul(way, HAFT * k), mul(blade, mix(A[1], B[1], u)), mul(n, mix(A[2], B[2], u))); };
  const tube = (name: string, stuff: number, ks: readonly number[], r: number, dk = 0): void => b.loft(name, stuff, along(ks.map((k) => ({ p: on(k), x: r, y: r })), blade, 6), { cap: [true, true], dk: () => dk });
  const look = o.look ?? 'plain', spine = look === 'spine', metal = spine ? m.bone : m.steel;
  if (spine) {
    // THE BONE SCYTHE: its haft the backbone of something long, link upon link on a dark cord, each with a spur behind it; its blade one whetted bone
    tube('cord', m.leather, [0.02, 0.2, 0.34, 0.56, 0.66, 0.78, 0.9, 0.99], 0.8);
    for (let i = 0; i < 15; i++) {
      const k = 0.058 + i * 0.0635, c = on(k), r = 1.95 - 0.02 * i, sp = sum(c, mul(blade, -1.2), mul(way, 0.4));
      b.loft(`link${i % 2}`, m.bone, along([[-0.026, 0.55], [-0.017, 1], [0.012, 0.92], [0.023, 0.5]].map(([q, x]) => ({ p: on(k + q), x: r * x, y: r * x * 0.9 })), blade, 6), { cap: [true, true], dk: () => (i % 2 ? -0.07 : 0.03) });
      b.loft(`spur${i % 2}`, m.bone, along([{ p: sp, x: 0.95, y: 0.8 }, { p: sum(sp, mul(blade, -2.0), mul(way, -0.5)), x: 0.7, y: 0.6 }, { p: sum(sp, mul(blade, -3.2), mul(way, -1.7)), x: 0.25, y: 0.25 }], way, 4), { cap: [true, true], dk: () => -0.08 });
    }
  } else {
    tube('haft', m.ash, [0.03, 0.1, 0.2, 0.34, 0.56, 0.66, 0.78, 0.9, 0.99], 1.12);
    // (a knot in the wood where it bends; an iron shoe; the second grip, a peg with a worn head)
    b.ball('knot', m.ash, on(0.78), mul(blade, 1.7), mul(n, 1.6), mul(way, 1.9), 3, 6, -0.06);
  }
  b.loft('shoe', metal, along([{ p: add(on(0), mul(way, -2.2)), x: 0.4, y: 0.4 }, { p: on(0.012), x: 1.6, y: 1.6 }, { p: on(0.07), x: 1.5, y: 1.5 }], blade, 6), { cap: [true, true] });
  { const a = on(0.235), d = norm(add(mul(blade, 1), mul(way, 0.25))); b.loft('peg', spine ? m.bone : m.ash, along([{ p: a, x: 1.0, y: 1.0 }, { p: add(a, mul(d, 4.6)), x: 0.9, y: 0.9 }, { p: add(a, mul(d, 5.4)), x: 1.5, y: 1.5 }, { p: add(a, mul(d, 7.2)), x: 1.3, y: 1.3 }], way, 6), { cap: [true, true], dk: () => 0.05 }); tube('wire0', m.silver, [0.21, 0.26], 1.5); }
  // (garnet rag bound over the wood above her hand, one end of it loose; wire under the skull)
  tube('rag', m.garnet, [0.575, 0.605, 0.64], 1.75, 0.08); tube('rag2', m.garnet, [0.65, 0.68], 1.6);
  { const a = on(0.6), w = o.rag ?? [0, 0, 0], d1 = norm(sum(mul(blade, -0.7), mul(n, 0.35), [0, 0, -0.7], mul(w, 0.12))), d2 = norm(sum(mul(blade, -0.25), [0, 0, -1], mul(w, 0.2))), q = add(a, mul(d1, 4.2)), z = add(q, mul(d2, 5)), s = norm(cross(d1, [0.3, 0.5, 0.8])); b.quad('ragend', m.garnet, add(a, mul(s, 0.9)), add(q, mul(s, 1.5)), sub(q, mul(s, 1.3)), sub(a, mul(s, 0.9)), 0.06, m.wine); b.quad('ragend', m.garnet, add(q, mul(s, 1.5)), add(z, mul(s, 1.2)), sub(z, mul(s, 0.2)), sub(q, mul(s, 1.3)), -0.04, m.wine); }
  tube('wire1', m.silver, [0.9, 0.955], 1.55);
  // THE BLADE: a back, a hollow, a bevel; hammered, so that no two hands' breadths of it lie quite alike; three nicks; the ground edge
  const N = o.as ? 32 : grow > 0.05 ? 12 + Math.round(5 * grow) : o.look === 'moon' ? 14 : 10, th = 1.15 + 0.3 * grow, P = Array.from({ length: N + 1 }, (_, i) => { const q = bladePlace(top, way, blade, g, i / N); return o.as ? { ...q, c: add(q.c, mul(n, (5 * i) / N)) } : q; }), hot = edge > 0.5, from = b.tris.length;
  type Q = (typeof P)[number];
  const cut = (i: number): number => (look !== 'moon' && look !== 'spine' && (i === Math.round(N * 0.3) || i === Math.round(N * 0.6)) ? Math.min(0.2, 1.7 / P[i].w) : 0), back = (q: Q): V3 => add(q.c, mul(q.o, q.w * 0.5)), rim = (q: Q, s: number): V3 => sum(q.c, mul(q.o, q.w * 0.36), mul(q.n, s * th)), mid = (q: Q, s: number): V3 => sum(q.c, mul(q.o, q.w * 0.02), mul(q.n, s * th * 0.7)), low = (q: Q, i: number): V3 => sum(q.c, mul(q.o, -q.w * (0.3 - cut(i)))), lip = (q: Q, i: number): V3 => sum(q.c, mul(q.o, -q.w * (0.5 - cut(i)) - 0.5));
  for (let i = 0; i < N; i++) {
    const A = P[i], B = P[i + 1], k = (rnd(i, 4) - 0.5) * 0.16;
    for (const s of [-1, 1]) { b.quad('blade', metal, back(A), back(B), rim(B, s), rim(A, s), 0.16); b.quad('blade', metal, rim(A, s), rim(B, s), mid(B, s), mid(A, s), -0.12 + k); b.quad('blade', metal, mid(A, s), mid(B, s), low(B, i + 1), low(A, i), 0.02 - k); }
    b.quad('edge', hot ? m.light : spine ? m.white : m.ground, low(A, i), low(B, i + 1), lip(B, i + 1), lip(A, i));
  }
  if (hot) toned(b, from, m.light, 4);
  if (look !== 'plain') {
    const q0 = (u: number): Q => bladePlace(top, way, blade, g, u), f0 = b.tris.length;
    // (holes in the bone, as a shoulder blade has them)
    if (spine) for (const [u, r] of [[0.2, 1.0], [0.42, 0.8], [0.6, 0.6]] as const) { const q = q0(u); b.block('hole', m.ink, add(q.c, mul(q.o, q.w * 0.08)), mul(q.d, r), mul(q.o, r), mul(q.n, 2.2)); }
    toned(b, f0, m.ink, 0);
    // THE GRAVE SCYTHE: a great thin crescent, whole, a line of silver let into it; at its root a grave's bell of old gold, that hangs and swings
    if (look === 'moon') {
      for (let i = 1; i < N - 1; i++) for (const s of [-1, 1]) { const A = P[i], B = P[i + 1], at = (q: Q, y: number): V3 => sum(q.c, mul(q.o, q.w * 0.1 + y), mul(q.n, s * (th * 0.8 + 0.12))); b.quad('inlay', m.silver, at(A, -0.55), at(B, -0.55), at(B, 0.55), at(A, 0.55), 0.1); }
      const w = o.rag ?? [0, 0, 0], a = add(on(0.875), mul(blade, -1.6)), z = sum(a, [0, 0, -4.4], mul(w, 0.16));
      b.loft('chain', m.silver, along([{ p: a, x: 0.45, y: 0.45 }, { p: z, x: 0.45, y: 0.45 }], blade, 4), { cap: [true, true] });
      b.loft('bell', m.gold, [[0, 0.6], [-0.9, 1.5], [-2.4, 1.7], [-3.6, 2.5], [-4.0, 2.3]].map(([y, r]) => Array.from({ length: 7 }, (_, j) => sum(z, [r * cos(j * 51.4), r * sin(j * 51.4), y], mul(w, 0.02 * -y)))), { cap: [true, true] });
      for (const k of [0.3, 0.5]) tube('band', m.steel, [k - 0.012, k + 0.012], 1.6);
    }
    // THE RAREST: a briar has grown round it, haft and blade; three thorns of bone as long as fingers stand on the blade's back; one rose at its root
    if (look === 'thorn') {
      const green = b.stuff({ ramp: GREEN, gain: 1.3, lift: 0.05, steps: [1, 1, 2, 3, 4, 5, 5], takes: 0.1, bold: 1.5 }), round = (k: number): V3 => { const a = k * 1180; return sum(on(k), mul(blade, 2.0 * cos(a)), mul(n, 2.0 * sin(a))); }, R = 34;
      b.loft('briar', green, along(Array.from({ length: R + 1 }, (_, i) => ({ p: round(0.12 + (0.86 * i) / R), x: 0.75, y: 0.75 })), way, 4), { cap: [true, true] });
      for (let i = 0; i < 9; i++) { const k = 0.16 + i * 0.094, p = round(k), d = norm(sub(p, on(k))); b.tri('prick', green, add(p, mul(way, 0.8)), add(p, mul(way, -0.8)), add(p, mul(d, 2.3)), 0.16); }
      b.loft('briar2', green, along([0, 0.12, 0.26, 0.42, 0.58, 0.72].map((u, i) => { const q = q0(u); return { p: sum(q.c, mul(q.o, q.w * (0.5 + (i % 2 ? 0.02 : 0.16))), mul(q.n, i % 2 ? 1.2 : -1.2)), x: 0.8, y: 0.8 }; }), n, 4), { cap: [true, true] });
      for (const [u, l] of [[0.14, 12.5], [0.38, 10], [0.62, 7]] as const) { const q = q0(u), c0 = add(q.c, mul(q.o, q.w * 0.4)), dir = norm(add(q.o, mul(q.d, -0.35))); b.loft(`thorn${u}`, m.bone, along([0, 0.35, 0.7, 1].map((k) => ({ p: sum(c0, mul(dir, l * k), mul(q.d, -l * 0.42 * k * k)), x: [2.3, 1.7, 1.0, 0.2][Math.round(k * 3)], y: [1.7, 1.3, 0.8, 0.2][Math.round(k * 3)] })), n, 6), { cap: [true, true] }); }
      const r = sum(on(0.93), mul(blade, -2.4));
      b.ball('rose', m.garnet, r, mul(blade, 2.9), mul(n, 2.9), mul(way, 2.6), 4, 7, 0.04); for (const s of [-1, 1]) b.ball(`rosein${s}`, m.garnet, add(r, mul(n, s * 1.9)), mul(blade, 1.5), mul(n, 1.5), mul(way, 1.4), 3, 6, 0.24);
    }
  }
  if (grow > 0.05) climbed(b, (t) => { const q = bladePlace(top, way, blade, g, t); return o.as ? { ...q, c: add(q.c, mul(n, 5 * t)) } : q; }, grow, !!o.as, o.see ?? [0.6, -0.6, 0.5]);
  // THE RAVEN'S SKULL under which it sits: a round brain pan on the haft's head, a deep eye, the long beak over the blade's back, hooked at its end
  const bk = norm(add(blade, mul(way, -0.06))), bu = sq(way, bk), c = sum(top, mul(way, 1.0), mul(blade, -0.4)), row = (x: number, y: number, u: number, l: number, w: number): V3[] => [[0, u], [0.8, u * 0.6], [1, 0], [0.75, -l * 0.7], [0, -l], [-0.75, -l * 0.7], [-1, 0], [-0.8, u * 0.6]].map(([a, h1]) => sum(c, mul(bk, x * 1.1), mul(bu, (y + h1) * 1.12), mul(n, a * w * 1.12)));
  b.loft('skull', m.bone, [row(-4.4, -0.2, 1.0, 1.2, 1.0), row(-3.2, 0, 2.4, 2.2, 2.3), row(-1.0, 0.3, 3.0, 2.6, 2.8), row(1.4, 0.2, 2.5, 2.4, 2.4), row(3.0, 0, 1.7, 1.8, 1.7)], { cap: [true, true] });
  b.loft('beak', m.bone, [row(2.8, 0.1, 1.5, 1.0, 1.5), row(5.6, 0.4, 1.4, 1.0, 1.2), row(8.6, 0.1, 1.2, 0.9, 0.9), row(11.0, -0.8, 0.8, 0.9, 0.6), row(12.4, -2.2, 0.2, 0.5, 0.3)], { cap: [true, true], dk: () => -0.05 });
  b.loft('jaw', m.bone, [row(1.6, -2.2, 0.5, 0.9, 1.4), row(5.4, -1.5, 0.4, 0.7, 1.0), row(9.4, -1.2, 0.2, 0.4, 0.5)], { cap: [true, true], dk: () => -0.2 });
  const f1 = b.tris.length;
  for (const s of [-1, 1]) { b.block('socket', m.ink, sum(c, mul(bk, 1.0), mul(bu, 0.7), mul(n, s * 2.3)), mul(bk, 1.4), mul(bu, 1.3), mul(n, 0.7)); b.block('slit', m.ink, sum(c, mul(bk, 5.0), mul(bu, 0.7), mul(n, s * 0.9)), mul(bk, 0.9), mul(bu, 0.4), mul(n, 0.34)); }
  toned(b, f1, m.ink, 0);
  void t;
}

/** THE SOUL IN HER HAND: torn tongues of their own heights, the highest bent over at its tip, a scrap let go above them, a white heart. */
function soul(b: Solid7, m: RStuffs, c: V3, t: number, big: number, lean: V3, side: WuSide): void {
  const g = 45 - SPIN[side], X: V3 = [cos(g), sin(g), 0], w = (k: number): number => Math.sin((t * 2 + k) * Math.PI * 2), H = 12.5 * big, W = 2.0 * (0.6 + 0.4 * big);
  const tongue = (tone: number, x: number, hh: number, r: number, bow: number, k: number, z = 0): void => { const from = b.tris.length; b.loft('soul', m.light, along([0, 0.2, 0.45, 0.75, 1].map((u, i) => ({ p: sum(c, [0, 0, z + hh * u], mul(lean, u * u * hh * 0.55), mul(X, x + bow * Math.sin(u * 4.4) + (i > 1 ? 0.7 * w(k + u) * u : 0))), x: r * [0.7, 1, 0.75, 0.4, 0.1][i], y: r * [0.7, 1, 0.75, 0.4, 0.1][i] })), X, 6), { cap: [true, true] }); toned(b, from, m.light, tone); };
  tongue(3, 0, H, W, 0.9, 0); tongue(2, -2.5, H * 0.52, W * 0.5, -0.8, 0.3); tongue(2, 2.6, H * 0.68, W * 0.45, 0.8, 0.6); tongue(3, -1.5 + 0.6 * w(0.2), H * 0.2, 0.8, 0, 0.5, H * 0.86);
  for (const [z, tone, n] of [[0.8, 5, 2], [1.8, 6, 2], [2.8, 6, 2], [3.8, 6, 1], [4.9, 5, 1], [6, 4, 1]] as const) for (let dx = 0; dx < n; dx++) b.dot(sum(c, [0, 0, z * (0.5 + 0.5 * big)]), m.light, tone, 'soul', dx, 0, 9);
  b.glows.push({ a: c, b: add(c, [0, 0, H * 0.6]), r: 4.6 * big, k: 0.5 });
}

/** The way to whoever looks at the picture, in her own space. */
export const seenFrom = (side: WuSide): V3 => { const g = -45 - SPIN[side]; return norm([cos(g), sin(g), 0.6]); };
/** HER END (`gone` 0 to 1). She sits as on a throne; then what she is made of lets go, from the hem upward, and her face: the velvet falls in on itself, and for a moment her mantle still sits
 * there with nobody in it under the crown; then its feathers come away, one by one, and go up round her as ravens leave a tree. What stays is a heap of garnet velvet and black feathers, and
 * her crown, that has sunk down on it and stands. */
const CROWNED = /^(bone\d|band\d)$/, HERS = /^(haft|knot|shoe|peg|wire\d|rag\d?|ragend|blade|edge|skull|beak|jaw|socket|slit)$/, ARMS = /^(sleeve|cuff|fore|wrist|fist|thumb)/;
function parted(b: Solid7, m: RStuffs, h: RBones, gone: number, lit: V3): void {
  const names = b.partNames(), own = new Map<string, number>(), when = (n: string): number => { let v = own.get(n); if (v === undefined) { let q = 7; for (const c of n) q = (q * 31 + c.charCodeAt(0)) % 9973; own.set(n, (v = rnd(q, 3))); } return v; };
  const keep = b.tris.splice(0);
  for (const x of keep) {
    const n = names[x.g], z = (x.p[0][2] + x.p[1][2] + x.p[2][2]) / 3;
    // (a feather goes whole; the rest by its height, ragged)
    const w = /^([wc])-?1(\d)\d?$/.exec(n), last = CROWNED.test(n) || HERS.test(n) ? 9 : w ? (w[1] === 'c' || w[2] === '0' ? 0.52 + 0.2 * when(n) : w[2] === '1' ? 0.36 + 0.26 * when(n) : 0.14 + 0.32 * when(n)) : ARMS.test(n) ? 0.3 + 0.12 * when(n) : 0.08 + z / 112 + 0.08 * rnd(x.p[0][0] * 3, x.p[1][1] * 3);
    if (gone < last) b.tris.push(x);
  }
  // (what has fallen: velvet in folds, wider as more of it comes down; feathers on it)
  const k = smooth((gone - 0.16) / 0.6), c: V3 = [h.pelvis[0] + 1, h.pelvis[1], 0];
  if (k > 0.02) {
    const n = 15, ring = (r: number, z: number, s: number): V3[] => Array.from({ length: n }, (_, j) => { const d = (j * 360) / n, w = r * k ** 0.6 * (0.8 + 0.36 * rnd(j, s)) * (j % 2 ? 1.06 : 0.9); return add(c, [w * 0.92 * cos(d), w * 1.12 * sin(d), Math.max(0.4, z * k * (0.72 + 0.5 * rnd(j, s + 1)))]); });
    b.loft('heap', m.garnet, [ring(15.5, 0.3, 1), ring(12.5, 3.2, 2), ring(7.6, 5.4, 3), ring(2.6, 5.0, 4)], { cap: [false, true], dk: (i, j) => (j % 2 ? -0.14 : 0.05) - (i === 0 ? 0.06 : 0) });
    for (let i = 0; i < 13; i++) { const f = clamp((k - 0.25 - i * 0.045) / 0.12); if (f <= 0) continue; const d = i * 137.5 + 20, r = 5.5 + 9.5 * rnd(i, 6), o: V3 = [cos(d), sin(d), 0], t: V3 = [cos(d + 50 - 100 * rnd(i, 8)), sin(d + 50 - 100 * rnd(i, 8)), 0], z = mix(6.0, 1.0, clamp((r - 5) / 10)) * k + 0.8 + 9 * (1 - f), P = add(c, sum(mul(o, r), [0, 0, z])); plume(b, `lies${i}`, i % 3 ? m.raven : m.violet, P, sum(P, mul(t, 5), [0, 0, 1.4]), sum(P, mul(t, 10.5), [0, 0, 0.2 - z * 0.45]), [0.1 * o[0], 0.1 * o[1], 1], 5.2, lit, { back: m.lining, torn: rnd(i, 9) }); }
  }
  // (and those that are on their way: up and round her, turning over)
  for (let i = 0; i < 40; i++) {
    const u = (gone - 0.1 - (i / 40) ** 0.8 * 0.6) / 0.3;
    if (u <= 0 || u >= 1) continue;
    const a = i * 137.5 + u * 210, r = 9 + 17 * u + 4 * rnd(i, 2), z = 9 + 38 * rnd(i, 4) + 34 * u, P: V3 = add(c, [r * cos(a), r * sin(a), z]), t: V3 = norm([-sin(a) * 0.8, cos(a) * 0.8, 0.7 + 0.5 * Math.sin(u * 9 + i)]), q = 1 - 0.45 * u;
    plume(b, `flies${i}`, i % 3 === 0 ? m.violet : i % 3 === 1 ? m.raven : m.night, P, add(P, mul(t, 5.5 * q)), sum(P, mul(t, 12.5 * q), [0, 0, 1.6 * Math.sin(i + u * 7)]), [cos(a + u * 260), sin(a + u * 260), 0.5], 6.0 * q, lit, { back: m.lining, torn: rnd(i, 5) });
  }
}
/** AS SHE GOES OVER, crown first, about a line from her left to her right through her middle: how a way (`way`) and a place (`lies`) of her own upright space lie now, and back again. She is
 * carried by `air`; no boot goes into the floor. Not going over: nothing. */
export function ravenOver(p: RPose, h: RBones): { way: (n: V3) => V3; back: (n: V3) => V3; lies: (v: V3) => V3 } | null {
  const T = ((p.tumble % 360) + 360) % 360;
  if (T <= 3 || T >= 357) return null;
  const A: V3 = norm([h.hips[1][0], h.hips[1][1], 0], [0, 1, 0]), mid = add(h.waist, mul(h.hips[2], 1)), spun = (n: V3, g: number): V3 => sum(mul(n, cos(g)), mul(cross(A, n), sin(g)), mul(A, dot(A, n) * (1 - cos(g))));
  const soles = [[h.anL, h.ftL], [h.anR, h.ftR]].flatMap(([an, ft]) => [-1.6, 8].map((x) => sum(an as V3, mul((ft as Frame)[0], x), mul((ft as Frame)[2], -ANKLE)))), low = Math.min(...soles.map((v) => mid[2] + spun(sub(v, mid), T)[2]));
  const up: V3 = [0, 0, Math.max(p.air, 0.2 - low)];
  return { way: (n) => spun(n, T), back: (n) => spun(n, -T), lies: (v) => sum(mid, spun(sub(v, mid), T), up) };
}
/** HER, at a pose, laid as pieces. */
export function layRaven(p: RPose, side: WuSide, a: RAround = {}, st: Stage = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), SPIN[side])): { b: Solid7; bones: RBones; tips: V3[] } {
  const b = new Solid7(), m = ravenStuffs(b), h = ravenBones(p, side), t = a.t ?? 0;
  let tips: V3[] = [];
  // (as she goes over: how a way and a place of her own upright space lie now, and from where in that space she is looked at)
  const G = ravenOver(p, h), over1 = !!G, way = G?.way ?? ((n: V3): V3 => n), turn = (v: V3): V3 => { const q = G ? G.lies(v) : v; return [q[0], q[1], Math.max(0.3, q[2])]; }, st1: Stage = G ? { ...st, eye: G.back(st.eye) } : st;
  if (a.only !== 'scythe') {
    const H = headOf(h, st1, over1);
    legs(b, m, h); dress(b, m, h, p); bodice(b, m, h); if (!over1) keepsakes(b, m, h, st, [p.sx, p.sy, 0]); arms(b, m, h, p); mantle(b, m, h, p, G ? G.back(litOf(st)) : litOf(st), st1.eye); if (!over1) head(b, m, h, H, st); braid(b, m, h, H, p); tips = crown(b, m, sunk(H, h, p.gone), a.dead ?? 0, st1, a.marked);
    if (p.on < 0.15 && !p.thrown && !a.bare && p.gone < 0.4) { const fd = norm(sub(h.haL, h.elL)), fwd = norm(add(fd, [0, 0, -fd[2] * 0.7])), up = sq([0, 0, 1], fwd, h.chest[0]); soul(b, m, at3(h.haL, fwd, 2.6, up, 1.6), t, a.flame ?? 1, [p.sx * 0.05, p.sy * 0.05, 0], side); }
  }
  if (a.only !== 'her' && !p.thrown) layScythe(b, m, h, p.grow, p.edge, t, { look: a.scythe, rag: [p.sx, p.sy, 0], see: seenFrom(side) });
  if (p.gone > 0.02) { parted(b, m, h, p.gone, litOf(st)); const face = b.skins.splice(0); for (const d of face) if (p.gone < 0.36 + 0.2 * rnd(d.x, d.y)) b.skins.push(d); }
  if (over1) {
    for (const x of b.tris) { (x as { p: unknown }).p = x.p.map((q) => turn(q)); x.n = way(x.n); }
    b.dots.forEach((d) => { d.p = turn(d.p); }); b.glows.forEach((g) => { g.a = turn(g.a); g.b = turn(g.b); }); tips = tips.map((q) => turn(q));
    if (a.only !== 'scythe' && over1) headOver(b, m, turn(h.head), [way(h.face[0]), way(h.face[1]), way(h.face[2])], st);
  }
  return { b, bones: h, tips };
}
export interface RPainted { px: Px; drawn: Drawn7; bones: RBones; at: (p: V3) => readonly [number, number] }
/** HER, PAINTED from one of her eight true sides. `still`: the pose her light is taken from, if she has hardly left it. */
export function paintRaven(p: RPose, side: WuSide, a: RAround = {}, c: Canvas = RCANVAS, rim: string | null = WU_RIM, still?: { p: RPose; a: RAround }): RPainted {
  const st: Stage = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), { b, bones, tips } = layRaven(p, side, a, st), s = still ? layRaven(still.p, side, still.a, st).b : null;
  const drawn = paint7(b, st, [], c.w, c.h, rim, s), px = drawn.px;
  // (the flames on her crown: a bone that does not burn leaves nothing there)
  const clock = a.t ?? 0;
  tips.forEach((tip, i) => {
    if (!a.marked && i >= (a.dead ?? 0)) return;
    const [tx, ty] = st.at(tip), near = st.near(tip), F = FLAME[(Math.floor(clock * 12) + i * 2) % 3], ink = a.marked ? FLAME5[i] : [LIGHT[2], LIGHT[3], LIGHT[5]];
    F.forEach((row, r) => { for (let k = 0; k < 3; k++) {
      const v = 'abc'.indexOf(row[k]), X = Math.round(tx) - 1 + k, Y = Math.round(ty) - 6 + r, j = Y * c.w + X, q = j * 4;
      if (v < 0 || X < 0 || Y < 0 || X >= c.w || Y >= c.h) continue;
      let C = ink[v];
      if (px.d[q + 3]) {
        const edge = px.d[q + 3] < 255, u = edge ? UNDER.length - 1 : underOf(px.d, q);
        if (u < 0 || (!edge && drawn.z[j] > near)) continue;
        C = a.marked ? overInk(i, v === 2, u) : LIGHT[v === 2 ? 5 : 3];
      }
      px.d[q] = C[0]; px.d[q + 1] = C[1]; px.d[q + 2] = C[2]; px.d[q + 3] = 255;
    } });
  });
  return { px: drawn.px, drawn, bones, at: (v) => st.at(v) as readonly [number, number] };
}
export type { RGB };
