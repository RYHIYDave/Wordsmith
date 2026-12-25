// THE NECROMANCER: a cold, regal queen who glides. A gown of black feathers that comes apart a hand above the floor, a pale still face with cyan eyes,
// five long bones like the ribs of a fan standing behind her head (each of her dead who stands lights one of them), and the scythe.
// Painted as the heroes painted anew are (art/anew_solid.ts): flat pieces, one light, her own shadow on her, no ink. She has no legs to pose: her body is
// told by `Pose` (numbers only: necromancer_moves.ts), the gown hangs from it, and both hands are set ON the haft, wherever the scythe is.
// Lengths are the heroes' own: one of them is one dot of the picture; x the way she faces, y to her left, z up; her floor point is 0,0,0.
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7 } from '../anew_solid';
import type { Px } from '../../engine/px';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import { edge } from '../kit';
import { WU_RIM, spun, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';

// --- HER STUFFS: feathers that turn from indigo to a raven's cold blue-green, bone, pale skin, cold steel, the friend's light
export const FEATHER = ramp7('#0f0a26', '#161238', '#201e4c', '#2b3268', '#3b5284', '#6890aa', '#b4d8d8');
export const UNDER = ramp7('#0c081e', '#120d2c', '#19163c', '#222652', '#30406a', '#4c7088', '#80a8b4');
export const BONE = ramp7('#2a1e46', '#4a3a68', '#7a6688', '#ac9a9e', '#d6cab4', '#f4ecd0', '#fffef0');
export const SKIN = ramp7('#3a2c5c', '#5e4a7c', '#8a749c', '#b89cb8', '#dcc4cc', '#f4e2de', '#fff4ec');
/** Her face: bone white, and never darker than a cold ivory: the lightest thing round her head. */
export const FACE = ramp7('#8a7c9c', '#a898ac', '#c4b6c0', '#d8cccc', '#eae2da', '#f8f4ea', '#fffef8');
export const STEEL = ramp7('#17153c', '#2a2c60', '#46508a', '#7086b4', '#a4bcd8', '#d8ecf4', '#ffffff');
export const HAIR = ramp7('#0a071c', '#0f0a26', '#151032', '#1c1742', '#272456', '#3c4078', '#6c80a8');
export const HAFT = ramp7('#1c1234', '#34244c', '#56405e', '#80646e', '#ae8e84', '#d8bea4', '#f4e6cc');
export const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
export const LIP = ramp7('#24123c', '#341c50', '#442860', '#5c3a74', '#74508a', '#8c6aa0', '#a888b8');

/** HER BODY AT A MOMENT. Angles in degrees; every number runs on smoothly from key to key. */
export interface Pose {
  /** Her hips: forward, left, up (from where they are as she stands). */
  px: number; py: number; pz: number;
  /** Her hips turned to her left; the chest further than the hips; bowed forward from the hips, and in the back; leaned to her left. */
  yaw: number; twist: number; pitch: number; bend: number; side: number;
  /** Her head against the way she faces (0: straight on, whatever the chest does), and down. */
  hy: number; hp: number;
  /** THE SCYTHE: where her right hand is (from the floor under her hips, and with them); the way from butt to blade: round to her left, and up (past 90: over her); the blade turned round the haft (0: it reaps
   * to her left, 90: it reaps downward); how far up the haft each hand holds; `on`: the left hand on the haft (1) or free (0) at lx, ly, lz. */
  gx: number; gy: number; gz: number; az: number; el: number; roll: number; hr: number; hl: number; on: number; lx: number; ly: number; lz: number;
  /** (in a level swing the right hand is told round her: `pol` of it, `gr` from her middle, `off` degrees behind the haft's way) */
  pol: number; gr: number; off: number;
  /** THE GOWN: its hem pushed forward, left, up; flung out (1: as it hangs); wound round her; the seat (0 to 1); shut round her like a wing (0 to 1). */
  sx: number; sy: number; sz: number; flare: number; wind: number; sit: number; shut: number;
  /** She turns over forward (degrees), round a point that high. */
  tumble: number; axis: number;
  /** The bones that have climbed the blade (0 to 3). */
  grow: number;
  /** How much of her has blown away (0 to 1), from the hem up. */
  gone: number;
  /** The scythe is out of her hands (0 or 1). */
  thrown: number;
}
export const REST: Pose = {
  px: 0, py: 0, pz: 0, yaw: 0, twist: 0, pitch: 1, bend: -2, side: 0, hy: 0, hp: 0,
  gx: 11, gy: -24, gz: 33, az: -60, el: 84, roll: 98, hr: 28, hl: 16, on: 0, lx: 10, ly: 6, lz: 36, pol: 0, gr: 18, off: 30,
  sx: 0, sy: 0, sz: 0, flare: 1, wind: 0, sit: 0, shut: 0, tumble: 0, axis: 15, grow: 0, gone: 0, thrown: 0,
};
export interface Around {
  /** How many of her dead stand (0 to 5): so many bones of the halo are lit. */
  dead?: number;
  /** The clock of what never stands still in her (turns: 0 to 1 round). */
  t?: number;
  /** Which scythe she holds. */
  scythe?: ScytheLook;
  /** For the bake: every halo bone in tones of its own (HALO), so that one is lit by changing its colours, not its picture. */
  marked?: boolean;
  /** The scythe alone, or she without it. */
  only?: 'scythe' | 'her';
}
export type ScytheLook = 'plain' | 'thorn' | 'moon' | 'spine';

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);
/** A number that is always the same for the same two. */
export const rnd = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };

export type Frame = [V3, V3, V3];
/** A frame turned to her left, bowed forward, leaned to her left. */
export function framed(yaw: number, pitch: number, side: number): Frame {
  const f: V3 = [cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), -sin(pitch)];
  const l0: V3 = [-sin(yaw), cos(yaw), 0], u0 = cross(f, l0);
  return [f, add(mul(l0, cos(side)), mul(u0, -sin(side))), add(mul(u0, cos(side)), mul(l0, sin(side)))];
}

export const HAFT_LONG = 58, HIP = 24, UPPER = 11.5, FORE = 11.5;
/** Her bones at a pose. */
export interface Her { hips: Frame; chest: Frame; face: Frame; pelvis: V3; waist: V3; ribs: V3; neck: V3; head: V3; shL: V3; shR: V3; elL: V3; elR: V3; haL: V3; haR: V3; way: V3; blade: V3; butt: V3; top: V3; short: number }
export function herBones(p: Pose): Her {
  const pelvis: V3 = [p.px, p.py, HIP + p.pz];
  const hips = framed(p.yaw, p.pitch, p.side), chest = framed(p.yaw + p.twist, p.pitch + p.bend, p.side), mid = framed(p.yaw + p.twist * 0.5, p.pitch + p.bend * 0.5, p.side);
  const waist = add(pelvis, mul(hips[2], 5)), ribs = add(waist, mul(mid[2], 6)), neck = add(ribs, mul(chest[2], 5.4));
  const face = framed(p.hy, p.hp + (p.pitch + p.bend) * 0.3, p.side * 0.4);
  const head = sum(neck, mul(chest[2], 2.2), mul(face[2], 3.4), mul(face[0], 0.6));
  const sh = (l: number): V3 => at3(ribs, chest[1], 6.0 * l, chest[2], 2.6);
  const shL = sh(1), shR = sh(-1);
  const way: V3 = [cos(p.el) * cos(p.az), cos(p.el) * sin(p.az), sin(p.el)];
  const Az: V3 = [-sin(p.az), cos(p.az), 0], El: V3 = [-sin(p.el) * cos(p.az), -sin(p.el) * sin(p.az), cos(p.el)];
  const blade = add(mul(Az, cos(p.roll)), mul(El, -sin(p.roll)));
  const haR: V3 = [mix(p.gx, p.gr * cos(p.az - p.off), p.pol) + p.px, mix(p.gy, p.gr * sin(p.az - p.off), p.pol) + p.py, p.gz + p.pz], butt = add(haR, mul(way, -p.hr)), top = add(butt, mul(way, HAFT_LONG));
  const onHaft = add(butt, mul(way, p.hl)), free: V3 = [p.lx + p.px, p.ly + p.py, p.lz + p.pz];
  const haL = lerp3(free, onHaft, clamp(p.on));
  let short = 0;
  const elbow = (s: V3, h: V3, l: number): V3 => {
    const d = sub(h, s), n = len(d), r = Math.min(n, UPPER + FORE - 0.05);
    short = Math.max(short, n - r);
    const x = norm(d), pole = sq(sum(mul(chest[1], 0.75 * l), mul(chest[2], -0.8), mul(chest[0], -0.35)), x, chest[1]);
    const a = (UPPER * UPPER - FORE * FORE + r * r) / (2 * r), h2 = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
    return sum(s, mul(x, a), mul(pole, h2));
  };
  return { hips, chest, face, pelvis, waist, ribs, neck, head, shL, shR, elL: elbow(shL, haL, 1), elR: elbow(shR, haR, -1), haL, haR, way, blade, butt, top, short };
}

const RAD = [3.9, 5.2, 5.9, 6.7, 8.2, 11.4];
/** ONE FEATHER: from its root along `dir`, its broad side toward `face`: two flat halves either side of the quill, the tip bent by `curl`. */
export function feather(b: Solid7, name: string, m: number, root: V3, dir: V3, face: V3, long: number, wide: number, curl = 0, dk = 0, back = -1): void {
  const d = norm(dir), f = sq(face, d, [0, 0, 1]), a = cross(d, f);
  const q = (t: number, x: number, o: number): V3 => sum(root, mul(d, long * t), mul(a, x * wide), mul(f, o + curl * t * t));
  const R = q(0, 0, 0.3), T = q(1, 0.06, 0);
  for (const s of [-1, 1]) {
    b.quad(name, m, R, q(0.5, 0, 0.55), q(0.45, s * 0.5, -0.1), q(0, s * 0.3, 0), dk, back);
    b.quad(name, m, q(0.5, 0, 0.55), T, q(0.78, s * 0.4, -0.1), q(0.45, s * 0.5, -0.1), dk, back);
  }
}

/** A long bone from `a` to `b`: a knuckle at each end, thinner between. */
export function longBone(b: Solid7, name: string, m: number, a: V3, c: V3, r: number, ref: V3 = [0.2, 0.3, 1], dk = 0): void {
  const P = (t: number, x: number): { p: V3; x: number; y: number } => ({ p: lerp3(a, c, t), x: r * x, y: r * x });
  b.loft(name, m, along([P(0, 1.1), P(0.12, 1.5), P(0.26, 0.85), P(0.74, 0.8), P(0.88, 1.4), P(1, 1.0)], ref, 5), { cap: [true, true], dk: () => dk });
}

/** THE HALO'S OWN TONES: the bone's, each of the five one or two parts off in its blue, so that the bake can tell whose a dot is; and what each becomes when it is lit. */
export const HALO = [0, 1, 2, 3, 4].map((i) => BONE.map(([r, g, b]) => [r, g, b > 128 ? b - 1 - i : b + 1 + i] as const));
export const HALO_LIT = [3, 4, 4, 4, 4, 4, 5].map((t) => LIGHT[t]);
/** (and the shaft round the marrow, so told apart by its red: lit, it glows a step darker than the marrow; the knuckles stay bone) */
export const SHAFT = [0, 1, 2, 3, 4].map((i) => BONE.map(([r, g, b]) => [r > 128 ? r - 1 - i : r + 1 + i, g, b] as const));
export const SHAFT_LIT = [2, 2, 3, 3, 3, 3, 4].map((t) => LIGHT[t]);
export interface Stuffs { feather: number; under: number; bone: number; skin: number; face: number; brow: number; steel: number; hair: number; haft: number; light: number; lip: number }
export function stuffs(b: Solid7): Stuffs {
  return {
    feather: b.stuff({ ramp: FEATHER, gain: 1.35, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 5], whole: 4, takes: 0.7 }),
    under: b.stuff({ ramp: UNDER, gain: 1.2, lift: -0.04, steps: [1, 1, 2, 2, 3, 4, 4], whole: 4, takes: 0.5 }),
    bone: b.stuff({ ramp: BONE, gain: 1.3, lift: 0.09, steps: [1, 2, 3, 4, 5, 5, 6], whole: 3, takes: 0.5, bold: 1.2 }),
    skin: b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.15, least: 3, whole: 3, takes: 0.3 }),
    face: b.stuff({ ramp: FACE, gain: 0.8, lift: 0.24, least: 3, steps: [3, 3, 3, 3, 4, 5, 5], whole: 4, takes: 0 }),
    brow: b.stuff({ ramp: ramp7('#1c1038', '#1c1038', '#5a4470', '#8c7492', '#5c1f4c', '#5c1f4c', '#5c1f4c'), takes: 0 }),
    steel: b.stuff({ ramp: STEEL, gain: 1.4, lift: 0.1, steps: [1, 2, 3, 4, 5, 5, 6], gloss: 0.9, shine: 1, whole: 3, takes: 0, bold: 1.4 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.2, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], whole: 4, takes: 0.3 }),
    haft: b.stuff({ ramp: HAFT, gain: 1.2, lift: 0.1, steps: [1, 2, 3, 4, 5, 5, 5], takes: 0.3, bold: 1.9 }),
    light: b.stuff({ ramp: LIGHT, takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t }),
    lip: b.stuff({ ramp: LIP, takes: 0 }),
  };
}
const lightTone = (b: Solid7, from: number, m: number, tone: number): void => { for (let i = from; i < b.tris.length; i++) if (b.tris[i].m === m) (b.tris[i].uv as unknown as number[]).fill(tone); };

/** THE BLADE'S EDGE as points of space, root to tip: the sheet it sweeps is made from them (and the bake hands them out). */
export function bladeLine(top: V3, way: V3, blade: V3, grow = 0, n = 8, look: ScytheLook = 'plain'): V3[] {
  const g = growth(grow, look);
  return Array.from({ length: n + 1 }, (_, i) => bladeAt(top, way, blade, g, i / n).c);
}
/** (how long and how broad the blade is, and how far round it bends, at a step of the harvest) */
export function growth(g: number, look: ScytheLook = 'plain'): { long: number; wide: number; round: number } {
  const moon = look === 'moon', L = [moon ? 50 : 31, 58, 100, 168], W = [moon ? 8.6 : 7.4, 11, 15, 20], R = [moon ? 168 : 62, moon ? 150 : 92, 128, 165], i = Math.min(2, Math.floor(clamp(g, 0, 3))), k = clamp(g, 0, 3) - i;
  return { long: mix(L[i], L[i + 1], k), wide: mix(W[i], W[i + 1], k), round: mix(R[i], R[i + 1], k) };
}
/** A place on the blade: the middle of it there, the way it runs, the way out (its back), how broad it is. */
function bladeAt(top: V3, way: V3, blade: V3, g: { long: number; wide: number; round: number }, t: number): { c: V3; d: V3; o: V3; w: number } {
  // (an arc: it leaves the haft a little upward and bends round toward the butt)
  const a0 = -20, a = a0 + g.round * t, r = g.long / (g.round * D);
  const x = r * (sin(a) - sin(a0)), y = r * (cos(a) - cos(a0));
  const d = add(mul(blade, cos(a)), mul(way, -sin(a)));
  return { c: sum(top, mul(blade, x), mul(way, y - 1.5)), d, o: add(mul(blade, sin(a)), mul(way, cos(a))), w: g.wide * (t < 0.1 ? 0.75 + 2.5 * t : Math.pow(1 - (t - 0.1) / 0.9, 0.72) + 0.02) };
}

/** THE SCYTHE: a long haft of pale old wood with a grip bound dark, a socket of bone, a broad crescent of cold steel with one line of cyan along its edge. */
export function scytheOf(b: Solid7, m: Stuffs, h: { butt: V3; top: V3; way: V3; blade: V3 }, grow: number, look: ScytheLook = 'plain', as?: { long: number; wide: number; round: number }): void {
  const { butt, top, way, blade } = h, n = norm(cross(way, blade)), g = as ?? growth(grow, look), steel = look === 'spine' ? m.bone : m.steel;
  if (look === 'spine') for (let i = 0; i < 11; i++) {
    const c = add(butt, mul(way, 3 + i * 5.6));
    b.loft(`vert${i}`, m.bone, along([{ p: add(c, mul(way, -2.4)), x: 0.9, y: 0.9 }, { p: c, x: 1.9, y: 1.5 }, { p: add(c, mul(way, 2.4)), x: 0.9, y: 0.9 }], blade, 5), { cap: [true, true] });
  } else {
    const bend = (t: number): V3 => sum(butt, mul(way, HAFT_LONG * t), mul(blade, look === 'moon' ? 0 : 1.1 * Math.sin(t * Math.PI * 2)));
    b.loft('haft', m.haft, along([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => ({ p: bend(t), x: 1.15, y: 1.15 })), blade, 5), { cap: [true, true] });
    b.loft('butt', m.steel, along([{ p: add(butt, mul(way, -3.4)), x: 0.3, y: 0.3 }, { p: butt, x: 1.7, y: 1.7 }, { p: add(butt, mul(way, 2)), x: 1.4, y: 1.4 }], blade, 5), { cap: [true, true] });
  }
  // (the socket: a knuckle of bone that bites the haft's head, its spur standing out behind)
  b.block('socket', m.bone, sum(top, mul(way, -1.4)), mul(blade, 2.4), mul(way, 2.6), mul(n, 1.7));
  b.loft('spur', m.bone, along([{ p: sum(top, mul(blade, -1.5)), x: 1.6, y: 1.2 }, { p: sum(top, mul(blade, -4), mul(way, 1.4)), x: 1.1, y: 0.8 }, { p: sum(top, mul(blade, -6.4), mul(way, 3.6)), x: 0.2, y: 0.2 }], n, 4), { cap: [true, true] });
  const N = as ? 20 : grow > 0.05 || look === 'moon' ? 12 : 6, P = Array.from({ length: N + 1 }, (_, i) => bladeAt(top, way, blade, g, i / N));
  const th = 0.8 + 0.4 * grow, moon = 1;
  const from = b.tris.length;
  for (let i = 0; i < N; i++) {
    const A = P[i], B = P[i + 1], aw = A.w * moon, bw = B.w * moon;
    // (its back, its ridge, its edge: two planes a side, and the bright line of the edge itself)
    const back = (q: typeof A, w: number): V3 => add(q.c, mul(q.o, w * 0.5)), ridge = (q: typeof A, w: number, s: number): V3 => sum(q.c, mul(q.o, w * 0.18), mul(n, s * th));
    const low = (q: typeof A, w: number): V3 => sum(q.c, mul(q.o, -w * 0.32)), edge = (q: typeof A, w: number): V3 => sum(q.c, mul(q.o, -w * 0.5 - 0.35));
    for (const s of [-1, 1]) {
      b.quad('blade', steel, back(A, aw), back(B, bw), ridge(B, bw, s), ridge(A, aw, s), -0.1);
      b.quad('blade', steel, ridge(A, aw, s), ridge(B, bw, s), low(B, bw), low(A, aw), 0.05);
    }
    b.quad('edge', m.light, low(A, aw), low(B, bw), edge(B, bw), edge(A, aw), 0, -1, [4, 0, 4, 1]);
    if (look === 'thorn' && i > 0 && i < N) feather(b, `thorn${i}`, m.bone, back(A, aw * 0.9), add(A.o, mul(A.d, 0.5)), n, 10 - i * 0.9, 3.6);
  }
  lightTone(b, from, m.light, 4);
  if (grow > 0.05) {
    // (the bones of her dead have climbed it: ribs and long bones laid over each other along its back, the biggest at the root, each its own)
    const many = Math.round((5 + grow * 9) * (as ? 1.7 : 1)), reach = as ? 1.02 : 0.3 + 0.7 * clamp(grow);
    for (let i = 0; i < many; i++) {
      const t = ((i + 0.5) / many) * reach * 0.94, q = bladeAt(top, way, blade, g, t), s = i % 2 ? 1 : -1, r1 = rnd(i, 3), r2 = rnd(i, 7);
      const c = sum(q.c, mul(q.o, q.w * (0.5 + 0.12 * r1)), mul(n, s * (1.4 + r2)));
      const L = (6 + 4.4 * grow) * (1.1 - 0.5 * t), dir = norm(sum(mul(q.d, 0.8), mul(q.o, 0.55 + 0.7 * r1), mul(n, s * 0.2)));
      if (i % 3 === 2) b.loft(`rib${i}`, m.bone, along([0, 0.35, 0.7, 1].map((k) => ({ p: sum(c, mul(dir, L * k * 1.1), mul(q.d, L * 0.5 * k * k)), x: 1.7 * (1 - k * 0.8), y: 1.3 * (1 - k * 0.8) })), n, 4), { cap: [true, true] });
      else longBone(b, `long${i}`, m.bone, sub(c, mul(dir, L * 0.5)), add(c, mul(dir, L * 0.6)), 1.25 + 0.2 * grow, n);
    }
    for (let i = 0; i < Math.floor(grow + 0.3) * 2; i++) {
      const q = bladeAt(top, way, blade, g, 0.1 + i * 0.13);
      skullOf(b, m, `cap${i}`, sum(q.c, mul(q.o, q.w * 0.55), mul(n, i % 2 ? 2.4 : -2.4)), [mul(n, i % 2 ? 1 : -1), q.d, q.o], 3.6 + grow * 0.3, 1);
    }
  }
  const mids = [0.15, 0.5, 0.85].map((t) => bladeAt(top, way, blade, g, t).c);
  b.glows.push({ a: mids[0], b: mids[1], r: 5 + 3 * grow, k: 0.42 + 0.1 * grow }, { a: mids[1], b: mids[2], r: 5 + 3 * grow, k: 0.42 + 0.1 * grow });
}

export const ballAt = (pelvis: V3, hips: Frame): V3 => at3(pelvis, hips[0], 3, hips[2], 3);
/** THE SCYTHE AS SHE ROLLS: it goes over with her: the haft bent along her spine, the blade curled on round before her, a hoop with her inside it, and
 * her two hands on it over her shoulders. */
function hoopOf(b: Solid7, m: Stuffs, c: V3, f: Frame, look: ScytheLook = 'plain'): void {
  const [F, L, U] = f, R = 15.4, at = (deg: number, r = R, l = 0): V3 => sum(c, mul(F, r * sin(deg)), mul(U, r * cos(deg)), mul(L, l));
  // (from low behind her, up her back, to over her head: the haft; from there forward and down before her, under her: the blade)
  const H0 = -205, H1 = 6, bone = look === 'spine';
  b.loft('haft', bone ? m.bone : m.haft, along(Array.from({ length: 12 }, (_, i) => ({ p: at(H0 + ((H1 - H0) * i) / 11), x: bone && i % 2 ? 1.7 : 1.2, y: bone && i % 2 ? 1.5 : 1.2 })), L, 5), { cap: [true, true] });
  b.block('socket', m.bone, at(H1 + 3), mul(sub(at(H1 + 90, 1), c), 2.3), mul(sub(at(H1, 1), c), 2.4), mul(L, 1.7));
  const N = 9, steel = bone ? m.bone : m.steel, w = (t: number): number => (look === 'moon' ? 8.6 : 7.6) * Math.pow(1 - t, 0.62) + 0.1, A = (t: number): number => H1 + 6 + 128 * t, from = b.tris.length;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N;
    for (const s of [-1, 1]) {
      b.quad('blade', steel, at(A(t0), R + w(t0) * 0.75), at(A(t1), R + w(t1) * 0.75), at(A(t1), R + w(t1) * 0.35, s), at(A(t0), R + w(t0) * 0.35, s), -0.08);
      b.quad('blade', steel, at(A(t0), R + w(t0) * 0.35, s), at(A(t1), R + w(t1) * 0.35, s), at(A(t1), R - w(t1) * 0.05), at(A(t0), R - w(t0) * 0.05), 0.05);
    }
    b.quad('edge', m.light, at(A(t0), R - w(t0) * 0.05), at(A(t1), R - w(t1) * 0.05), at(A(t1), R - w(t1) * 0.05 - 1.2), at(A(t0), R - w(t0) * 0.05 - 1.2));
    if (look === 'thorn' && i % 2 === 0 && i) feather(b, `thorn${i}`, m.bone, at(A(t0), R + w(t0) * 0.7), sub(at(A(t0) - 40, 1), c), L, 5.5, 3);
  }
  lightTone(b, from, m.light, 4);
  for (const s of [-1, 1]) b.ball(`fist${s}`, m.skin, at(-34 + s * 13, R, 0), mul(F, 1.9), mul(L, 2.2), mul(U, 1.9), 3, 6);
}
/** A SKULL in relief: a dome, cheekbones, dark holes with a spark in them, a jaw. `f`: the way it looks, its left, its up. */
export function skullOf(b: Solid7, m: Stuffs, name: string, c: V3, f: Frame, r: number, spark: number): void {
  const [F, L, U] = f;
  b.loft(`${name}dome`, m.bone, [ring(at3(c, U, r * 1.0, F, -r * 0.15), mul(F, r * 0.45), mul(L, r * 0.42), 7), ring(at3(c, U, r * 0.55, F, -r * 0.1), mul(F, r * 0.98), mul(L, r * 0.84), 7), ring(at3(c, U, 0, F, -r * 0.12), mul(F, r * 1.02), mul(L, r * 0.86), 7), ring(at3(c, U, -r * 0.42, F, 0), mul(F, r * 0.8), mul(L, r * 0.62), 7)], { cap: [true, true] });
  b.block(`${name}jaw`, m.bone, at3(c, U, -r * 0.8, F, r * 0.32), mul(F, r * 0.48), mul(L, r * 0.44), mul(U, r * 0.24), -0.06);
  b.quad(`${name}teeth`, m.lip, at3(c, U, -r * 0.5, F, r * 0.86, L, r * 0.36), at3(c, U, -r * 0.5, F, r * 0.86, L, -r * 0.36), at3(c, U, -r * 0.64, F, r * 0.84, L, -r * 0.36), at3(c, U, -r * 0.64, F, r * 0.84, L, r * 0.36), -0.2);
  for (const s of [-1, 1]) {
    // (a dark hole as deep as a third of the face, and in it the spark, large enough to be seen across a hall)
    b.quad(`${name}eye${s}`, m.lip, at3(c, F, r * 1.0, L, s * r * 0.08, U, r * 0.4), at3(c, F, r * 0.78, L, s * r * 0.78, U, r * 0.36), at3(c, F, r * 0.8, L, s * r * 0.72, U, -r * 0.34), at3(c, F, r * 1.0, L, s * r * 0.1, U, -r * 0.26), -0.3);
    if (spark > 0) { const from = b.tris.length; b.block(`${name}spark${s}`, m.light, at3(c, F, r * 1.02, L, s * r * 0.4, U, r * 0.04), mul(L, r * 0.17), mul(U, r * 0.17), mul(F, r * 0.1)); lightTone(b, from, m.light, 4); }
  }
}

/** HER, at a pose, laid as pieces. */
export function lay(p: Pose, side: WuSide, a: Around = {}): { b: Solid7; bones: Her } {
  const b = new Solid7(), m = stuffs(b), h = herBones(p), t = a.t ?? 0;
  const { hips, chest, face, pelvis, waist, ribs, neck, head } = h;
  const [cf, cl, cu] = chest;
  const here = (z: number): boolean => p.gone < 0.02 || p.gone < clamp(0.12 + z / 70);
  const solid = a.only !== 'scythe';
  if (solid) {
    // --- THE GOWN: a line down its middle; round it rows of feathers, each row lying over the one below; the last row is apart, points a hand above the floor
    const seat = smooth(p.sit), shut = smooth(p.shut);
    const hem: V3 = [pelvis[0] + p.sx, pelvis[1] + p.sy, Math.max(4.5, 8.5 + p.sz)];
    const mid = (u: number): V3 => {
      const hang: V3 = lerp3(waist, hem, u), k = Math.pow(u, 1.7);
      const x: V3 = [mix(waist[0], hem[0], k), mix(waist[1], hem[1], k), hang[2]];
      if (!seat) return x;
      // (sitting: forward along the thighs, then down)
      const s: V3 = u < 0.45 ? add(waist, sum(mul(hips[0], (u / 0.45) * 18 - 2), [0, 0, -6 * Math.min(1, u / 0.12) + 2.5 * (u / 0.45)])) : sum(waist, mul(hips[0], 16 + 3 * (u - 0.45)), [0, 0, -3.5 - ((u - 0.45) / 0.55) * (waist[2] - 3.5 - hem[2])]);
      return lerp3(x, s, seat);
    };
    const R = (u: number): number => RAD[Math.min(4, Math.floor(u * 5))] + (RAD[Math.min(5, Math.floor(u * 5) + 1)] - RAD[Math.min(4, Math.floor(u * 5))]) * (u * 5 - Math.min(4, Math.floor(u * 5)));
    const ball: V3 = ballAt(pelvis, hips);
    /** A place on the gown: down it (0 waist, 1 hem) and round it (0 before her). */
    const G = (u: number, deg: number, out = 0): V3 => {
      const w = deg + p.yaw + p.wind * u * u, c = mid(u), train = Math.max(0, -cos(deg)) * u * u * u * 7 * (1 - seat);
      const r = R(u) * mix(1, p.flare, Math.pow(u, 1.3)) + out + train;
      const q: V3 = [c[0] + cos(w) * r * 0.96, c[1] + sin(w) * r, c[2] + (p.flare - 1) * 7 * u * u];
      if (!shut) return q;
      const e = mix(-28, 205, u), rr = 12.5 + out;
      const s = sum(ball, mul(hips[2], rr * 1.12 * cos(e * 0.86)), mul(norm(add(mul(hips[0], cos(deg)), mul(hips[1], sin(deg)))), rr * Math.max(0.2, Math.abs(sin(e * 0.86)))));
      return lerp3(q, s, shut);
    };
    const core = [0, 0.18, 0.4, 0.62, 0.78];
    if (here(12)) b.loft('core', m.under, core.map((u) => Array.from({ length: 10 }, (_, j) => G(u, j * 36, u > 0.7 ? -3.2 : -0.9))), { cap: [true, false], back: m.under });
    const ROWS = [
      { u0: -0.02, u1: 0.33, n: 9, w: 5.2, o: 1.0, off: 0 },
      { u0: 0.17, u1: 0.55, n: 10, w: 6.0, o: 0.5, off: 18 },
      { u0: 0.38, u1: 0.8, n: 10, w: 6.8, o: 0.2, off: 0 },
      { u0: 0.58, u1: 1.02, n: 10, w: 5.8, o: 0.3, off: 14 },
      { u0: 0.74, u1: 1.16, n: 8, w: 4.6, o: -0.8, off: 30 },
    ];
    ROWS.forEach((r, i) => {
      for (let j = 0; j < r.n; j++) {
        const deg = r.off + (j * 360) / r.n, v = rnd(i, j), breath = i > 2 ? Math.sin((t + v) * Math.PI * 2) * (i - 2) * 0.55 : 0;
        const u1 = r.u1 + (i > 2 ? (v - 0.5) * 0.2 : (v - 0.5) * 0.04);
        const A = G(Math.max(0, r.u0), deg, r.o), mid1 = G((Math.max(0, r.u0) + u1) / 2, deg, r.o + 0.4), z = G(Math.min(1, u1), deg, r.o + (i > 2 ? 1.2 : 0.6) + breath);
        const B: [number, number, number] = u1 > 1 && !shut ? [z[0], z[1], z[2] - (u1 - 1) * 24] : [z[0], z[1], z[2]];
        if (B[2] < 1.6 && !p.tumble) B[2] = 1.6 + v;
        const zz = (A[2] + B[2]) / 2 + (v - 0.5) * 12;
        if (!here(zz)) {
          // (blown away from under her: each lets go in its turn, turns over as it flies, and is gone)
          const k = (p.gone - 0.12 - zz / 70) / 0.36;
          if (k > 1 || k < 0 || i === 1) continue;
          const g = v * 360 + k * 300, w: V3 = [cos(g), sin(g), 0.7 * sin(g * 1.7)];
          feather(b, `f${i}_${j}`, m.feather, sum(lerp3(A, B, 0.4), [-k * (22 + 20 * v), (rnd(j, i) - 0.4) * 34 * k, k * 13 * (v - 0.25) + 5 * Math.sin(k * 5 + v * 6)]), w, [0.2, 0.3, 1], 9 - 4 * k, 4.2 - 1.6 * k, 1);
          continue;
        }
        const face1 = norm(sub(mid1, lerp3(mid((r.u0 + r.u1) / 2), ball, shut)), hips[0]);
        const dirv = sub(B, A), L = len(dirv);
        feather(b, `f${i}_${j}`, i === 4 ? m.under : m.feather, A, dirv, face1, L, r.w * mix(1, 1.25, shut) * mix(1, p.flare, 0.4), (i > 2 ? 0.8 : 0.2), (j + i) % 2 ? 0.02 : -0.03, m.under);
      }
    });
    // (and those that have come away: they drift under her and behind, slowly, and are gone)
    if (!shut) for (let i = 0; i < 6; i++) {
      const k = (t + i / 6) % 1, g = i * 137.5, r = 7 + 5 * rnd(i, 1) + k * 5, c = mid(1);
      if (k > 0.86 || p.gone > 0.4) continue;
      const at: V3 = [c[0] + cos(g) * r - k * 3 - p.sx * k * 0.6, c[1] + sin(g) * r - p.sy * k * 0.6, 7.5 - k * 5.6];
      feather(b, `loose${i}`, i % 2 ? m.feather : m.under, at, [cos(g + k * 160), sin(g + k * 160), -0.5 + 0.7 * Math.sin(k * 9)], [0.3, 0.2, 1], 4.6, 2.6, 0.6);
    }
    // (as she is shut and goes over, a whirl of them is torn off round her and left behind)
    if (shut > 0.4) for (let i = 0; i < 12; i++) {
      const g = p.tumble * 0.9 + i * 137.5, r = 17 + 7 * rnd(i, 4), back = 10 + 16 * rnd(i, 9);
      feather(b, `whirl${i}`, i % 3 ? m.feather : m.under, [p.px - back + cos(g) * r * 0.7, p.py + sin(g) * r, 4 + 20 * rnd(i, 2)], [cos(g + 90), sin(g + 90), 0.5 - rnd(i, 5)], [0.2, 0.1, 1], 6.5, 3.2, 0.8);
    }
    // --- THE TRUNK: a close bodice of small feathers, open in a deep narrow point at the throat; a girdle of three small bones is no part of her: nothing stuck on
    if (here(36)) {
      const wf = hips[0], wl = hips[1];
      b.loft('bodice', m.feather, [
        ring(at3(waist, hips[2], -1.2), mul(wf, 3.5), mul(wl, 4.0), 10), ring(at3(waist, hips[2], 1.6), mul(wf, 3.1), mul(wl, 3.5), 10),
        ring(lerp3(waist, ribs, 0.6), mul(cf, 3.9), mul(cl, 4.5), 10), ring(at3(ribs, cu, 1.0), mul(cf, 4.4), mul(cl, 5.5), 10), ring(at3(ribs, cu, 4.0), mul(cf, 2.8), mul(cl, 4.8), 10), ring(at3(neck, cu, -0.6), mul(cf, 1.8), mul(cl, 2.4), 10),
      ], { cap: [true, true], dk: (i) => (i === 1 ? -0.08 : 0) });
      const on = (y: number, x: number, z: number): V3 => sum(ribs, mul(cu, z), mul(cl, y), mul(cf, x));
      b.tri('throat', m.skin, on(-2.8, 3.6, 4.4), on(2.8, 3.6, 4.4), on(0, 5.0, -3.2), 0.06);
      b.loft('neck', m.skin, [ring(at3(neck, cu, -1.4), mul(cf, 1.9), mul(cl, 2.1), 7), ring(at3(head, face[2], -3, face[0], -0.6), mul(cf, 1.6), mul(cl, 1.7), 7)], { cap: [true, true], dk: () => -0.08 });
    }
    // --- THE MANTLE: a raven's shoulders: broad feathers from the neck out over both shoulders, longest at the sides and behind, open before her throat
    if (here(42)) for (let row = 0; row < 2; row++) for (let j = 0; j < 12; j++) {
      const deg = 40 + (j * 280) / 11, sideways = Math.abs(sin(deg)), o = norm(add(mul(cf, cos(deg)), mul(cl, sin(deg))));
      const root = sum(neck, mul(o, 1.9), mul(cl, sin(deg) * 1.3), mul(cu, row ? 0.4 : -1.0));
      const L = (row ? 4.6 : 7.2) + sideways * 2.2;
      feather(b, `m${row}_${j}`, m.feather, root, sum(mul(o, 0.8 + 0.3 * sideways), mul(cu, -0.72 + 0.16 * sideways)), add(cu, mul(o, 0.55)), L, row ? 4.4 : 5.2, 0.9, j % 2 ? 0.03 : -0.03, m.under);
    }
    // --- THE ARMS: the upper arm in feathers, the forearm bare and pale, long fingers closed round the haft
    if (here(34) && p.shut <= 0.45) for (const s of [1, -1]) {
      const sh = s > 0 ? h.shL : h.shR, el = s > 0 ? h.elL : h.elR, hand = s > 0 ? h.haL : h.haR, N = s > 0 ? 'L' : 'R';
      const holds = (s < 0 || p.on > 0.8) && !p.thrown;
      const ud = norm(sub(el, sh)), fd = norm(sub(hand, el)), wrist = add(hand, mul(fd, -1.6));
      b.loft(`upper${N}`, m.feather, along([{ p: sh, x: 2.5, y: 2.5 }, { p: lerp3(sh, el, 0.55), x: 2.3, y: 2.3 }, { p: add(el, mul(ud, 0.8)), x: 1.9, y: 1.9 }], cu, 6), { cap: [true, true] });
      feather(b, `cuff${N}`, m.feather, lerp3(sh, el, 0.62), add(ud, mul(cl, s * 0.25)), add(mul(cl, s), mul(cu, 0.3)), 6.6, 4.6, 0, 0, m.under);
      b.loft(`fore${N}`, m.skin, along([{ p: el, x: 1.75, y: 1.75 }, { p: lerp3(el, wrist, 0.35), x: 1.75, y: 1.65 }, { p: wrist, x: 1.1, y: 1.1 }], cu, 6), { cap: [true, true] });
      if (holds) {
        const g = h.way, reach = sq(fd, g, cl), bh = cross(g, reach);
        const E = [[-2.2, 0.8, 1.5], [-0.2, 1.9, 2.0], [1.6, 1.4, 2.1], [2.1, -0.4, 2.0], [0.6, -1.9, 1.9], [-1.4, -1.5, 1.6]] as const;
        const e = ([x, o, w]: readonly [number, number, number], k: number): V3 => at3(hand, reach, x, bh, o, g, k * w);
        for (let i = 0; i < 6; i++) b.quad(`fist${N}`, m.skin, e(E[i], -1), e(E[(i + 1) % 6], -1), e(E[(i + 1) % 6], 1), e(E[i], 1), i % 2 ? -0.08 : 0.04);
        for (const k of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${N}`, m.skin, e(E[0], k), e(E[i], k), e(E[i + 1], k), -0.05);
      } else {
        // (open: the palm, and long fingers together with the thumb apart)
        const up = sq(cu, fd, cf), acr = cross(fd, up);
        b.loft(`palm${N}`, m.skin, [[-1.2, 1.1, 0.8], [1.2, 1.8, 0.9], [3.2, 1.5, 0.7], [6.4, 0.5, 0.35]].map(([x, w, d]) => ring(at3(hand, fd, x, up, x > 3 ? 0.8 : 0), mul(acr, w), mul(up, d), 6)), { cap: [true, true] });
        b.loft(`thumb${N}`, m.skin, along([{ p: at3(hand, acr, -s * 1.2), x: 0.8, y: 0.8 }, { p: at3(hand, acr, -s * 2.4, fd, 2.6, up, 1), x: 0.4, y: 0.4 }], up, 4), { cap: [true, true] });
      }
    }
    // --- THE HEAD: black hair drawn back from a high brow and falling behind; a real woman's face, pale and still; eyes of cyan
    if (here(41)) {
      const [ff, fl, fu] = face;
      const K = 1.16, at = (x: number, y: number, z: number): V3 => sum(head, mul(ff, x * K), mul(fl, y * K), mul(fu, z * K + 0.5));
      // (a long oval, its front broad and nearly flat, so that both eyes are seen from three-quarters too)
      const O = [[0, 1], [42, 1.06], [74, 0.98], [110, 0.92], [180, 0.86], [250, 0.92], [286, 0.98], [318, 1.06]] as const;
      const oval = (z: number, x: number, y: number, o = 0): V3[] => O.map(([d, k]) => at(o + x * k * cos(d), y * k * sin(d), z));
      b.loft('face', m.face, [oval(-5.0, 1.1, 1.1, 1.9), oval(-3.8, 2.0, 2.2, 1.5), oval(-1.6, 3.2, 3.4, 0.7), oval(0.8, 3.3, 3.7, 0.5), oval(2.8, 3.2, 3.5, 0.4), oval(4.4, 2.2, 2.4, 0.1)], { cap: [true, true] });
      for (const s of [-1, 1]) {
        // (each eye cyan, a dark brow and lid over it; the far one too, while it is this side of the nose)
        const eye = at(3.5, s * 1.75, 0.4), out = at(3.2, s * 2.55, 0.4);
        b.dot(eye, m.light, 3, 'face', 0, 0, 2.6);
        b.dot(eye, m.brow, 1, 'face', 0, -1, 2.6);
        b.dot(out, m.brow, 1, 'face', 0, -1, 2.6);
      }
      // (the shade of the nose falls to the side away from the light; the lips two dots, dark)
      b.dot(at(4.0, 0, -0.9), m.brow, 3, 'face', 1, 0, 3);
      b.dot(at(3.9, 0.45, -2.5), m.brow, 5, 'face', 0, 0, 3);
      b.dot(at(3.9, -0.45, -2.5), m.brow, 5, 'face', 0, 0, 3);
      // the hair: from a high brow back over the skull, behind the cheeks and down her back; nothing of it before the ear
      const cap = (z: number, x: number, y: number, o: number, from: number): V3[] => Array.from({ length: 9 }, (_, j) => { const d = from + ((360 - 2 * from) * j) / 8; return at(o + x * cos(d), y * sin(d), z); });
      b.loft('hair', m.hair, [cap(5.4, 1.6, 1.5, -0.7, 6), cap(4.5, 3.6, 3.5, -0.6, 14), cap(3.3, 4.2, 4.1, -0.7, 52), cap(1.4, 4.4, 4.3, -0.9, 84), cap(-1.4, 4.3, 4.3, -1.1, 98), cap(-4.4, 3.9, 3.9, -1.5, 106)], { open: true, cap: [true, false] });
      const lag = clamp(-p.sx * 0.1, -2, 3), fall = (k: number, w: number): V3[] => [-1, -0.4, 0.4, 1].map((x) => sum(at(-3.8 - 0.8 * k - (1 - Math.abs(x)) * 1.5, x * w, -2.4), [-lag * k * k, 0, 0], mul(cu, -9.5 * k), mul(cf, -2.4 * Math.sin(Math.min(1, k) * 1.5))));
      b.loft('fall', m.hair, [fall(0, 3.6), fall(0.35, 3.0), fall(0.8, 2.2), fall(1.3, 0.5)], { open: true });
    }
    // --- THE HALO: five long finger bones, end to end in a broken ring, standing free behind her head, air all round. It turns itself a little to whoever looks, so that all five are told apart
    haloOf(b, m, h, side, a, p);
  }
  if (solid && p.shut > 0.45) hoopOf(b, m, sum(ballAt(pelvis, hips)), hips, a.scythe);
  else if (a.only !== 'her' && !p.thrown && p.gone < 0.9) {
    const from = b.tris.length;
    scytheOf(b, m, h, p.grow, a.scythe);
    // (as she goes it goes with her, piece by piece, from the butt up)
    if (p.gone > 0.02) { const keep = b.tris.splice(from); for (const x of keep) if (p.gone < 0.06 + clamp(dot(sub(x.p[0], h.butt), h.way) / 105) + 0.1 * rnd(x.p[0][0], x.p[1][1])) b.tris.push(x); }
  }
  // SHE TURNS OVER: all of her, forward, round a point above the floor
  if (p.tumble) {
    const c: V3 = [p.px, p.py, p.axis], turn = (v: V3): V3 => { const q = sub(v, c); return [c[0] + q[0] * cos(p.tumble) + q[2] * sin(p.tumble), v[1], c[2] - q[0] * sin(p.tumble) + q[2] * cos(p.tumble)]; };
    const way = (n: V3): V3 => [n[0] * cos(p.tumble) + n[2] * sin(p.tumble), n[1], -n[0] * sin(p.tumble) + n[2] * cos(p.tumble)];
    for (const x of b.tris) if (!/^whirl/.test(b.parts()[x.g])) { (x as { p: unknown }).p = x.p.map(turn); x.n = way(x.n); }
    b.dots.forEach((d) => { d.p = turn(d.p); });
  }
  return { b, bones: h };
}

function haloOf(b: Solid7, m: Stuffs, h: Her, side: WuSide, a: Around, p: Pose): void {
  const lie = smooth((p.gone - 0.8) / 0.2);
  const [ff, , fu] = h.face, eyeYaw = -45 - (SPIN[side] ?? 0);
  // (the way it faces: hers, but never more than 24 degrees off the eye's own line, before or behind)
  let off = ((Math.atan2(ff[1], ff[0]) / D - eyeYaw + 540) % 360) - 180, flip = 0;
  if (Math.abs(off) > 90) { flip = 180; off = off > 0 ? off - 180 : off + 180; }
  const yaw = eyeYaw + flip + clamp(off, -14, 14), n: V3 = [cos(yaw), sin(yaw), 0], up0 = sq(fu, n, [0, 0, 1]), l0 = cross(up0, n);
  const up = norm(lerp3(up0, mul(n, 1), lie * 0.22)), L = l0, N = cross(L, up);
  const c0 = sum(h.head, mul(ff, -5.2), mul(fu, 1.6)), c: V3 = [mix(c0[0], h.pelvis[0], lie * 0.6), mix(c0[1], h.pelvis[1], lie * 0.6), mix(c0[2] - 0, 1.5, lie)];
  const dead = a.dead ?? 0, ORDER = [2, 1, 3, 0, 4], q = (r: number, deg: number): V3 => sum(c, mul(up, r * cos(deg)), mul(L, r * sin(deg)));
  const R = 13 * (1 - 0.5 * smooth(p.shut));
  for (let i = 0; i < 5; i++) {
    const s = i - 2, mid = s * 47, lit = ORDER.indexOf(i) < dead;
    // (a finger bone along the ring: a knuckle at each end, thin between, a little flatter than the ring itself)
    const at1 = (k: number, out = 0): V3 => add(q(R + out + 0.5 * Math.cos(k * Math.PI), mid + k * 17), [0, 0, 0]);
    const P = [-1, -0.84, -0.6, 0, 0.6, 0.84, 1].map((k, j) => ({ p: at1(k), x: [0.9, 1.75, 1.4, 1.3, 1.4, 1.75, 0.9][j], y: [0.7, 1.2, 0.8, 0.7, 0.8, 1.2, 0.7][j] }));
    const rings = along(P, N, 5), shaft = a.marked ? b.stuff({ ramp: SHAFT[i], gain: 1.3, lift: 0.09, steps: [1, 2, 3, 4, 5, 5, 6], whole: 3, takes: 0, bold: 1.4 }) : lit ? m.light : m.bone, from = b.tris.length;
    b.loft(`halo${i}`, shaft, rings.slice(2, 5));
    if (lit && !a.marked) for (let j = from; j < b.tris.length; j++) (b.tris[j].uv as unknown as number[]).fill(3);
    b.loft(`halo${i}`, m.bone, rings.slice(0, 3), { cap: [true, false] });
    b.loft(`halo${i}`, m.bone, rings.slice(4, 7), { cap: [false, true] });
    // (its marrow, a thread down the shaft and out at the upper tip: that is what burns)
    const own = a.marked ? b.stuff({ ramp: HALO[i], gain: 1.3, lift: 0.09, steps: [3, 3, 4, 4, 5, 5, 5], takes: 0, bold: 1.8 }) : lit ? m.light : -1, from1 = b.tris.length;
    if (own >= 0) for (const f of [1, -1]) {
      const w = (k: number, o: number): V3 => add(at1(k, o), mul(N, f * 1.25));
      for (const [k0, k1, h] of [[-0.6, 0, 0.55], [0, 0.6, 0.55]] as const) b.quad(`marrow${i}`, own, w(k0, -h), w(k1, -h), w(k1, h), w(k0, h));
      const e = s < 0 ? 1 : -1, t0 = s === 0 ? 1 : e; // (the tip that points up the ring)
      b.quad(`marrow${i}`, own, add(w(t0 * 0.8, -0.9), mul(N, f * 0.5)), add(w(t0 * 1.02, -0.9), mul(N, f * 0.5)), add(w(t0 * 1.02, 0.9), mul(N, f * 0.5)), add(w(t0 * 0.8, 0.9), mul(N, f * 0.5)));
    }
    if (lit && !a.marked) { for (let j = from1; j < b.tris.length; j++) (b.tris[j].uv as unknown as number[]).fill(4); b.glows.push({ a: P[1].p, b: P[5].p, r: 2.2, k: 0.4 }); }
  }
}

export const SPIN: Readonly<Record<WuSide, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
export const SIDES: readonly WuSide[] = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'];
export interface Canvas { w: number; h: number; ax: number; ay: number }
export const CANVAS: Canvas = { w: 240, h: 200, ax: 120, ay: 142 };
export interface Painted { px: Px; drawn: Drawn7; bones: Her; at: (p: V3) => readonly [number, number]; edge: V3[] }

/** THE FRIEND'S EDGE round what is large enough to wear one: a feather adrift or a splinter with a ring round it would be a bubble. */
export function rimmed(d: Drawn7, rim: string | null, least = 60, bare?: RegExp): Drawn7 {
  if (!rim) return d;
  const { w, h } = d.px, o = d.px.d, seen = new Uint8Array(w * h), small: number[] = [];
  // (what wears none whatever its size: her halo, so that a bone unlit is bone and nothing else)
  if (bare) for (let k = 0; k < w * h; k++) if (d.piece[k] >= 0 && bare.test(d.names[d.piece[k]] ?? '')) { small.push(k); seen[k] = 1; }
  for (let k0 = 0; k0 < w * h; k0++) {
    if (seen[k0] || !o[k0 * 4 + 3]) continue;
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const j of [own[i] - 1, own[i] + 1, own[i] - w, own[i] + w]) if (j >= 0 && j < w * h && !seen[j] && o[j * 4 + 3]) { seen[j] = 1; own.push(j); }
    if (own.length < least) small.push(...own);
  }
  const keep = small.map((k) => [k, o[k * 4], o[k * 4 + 1], o[k * 4 + 2]] as const);
  for (const k of small) o[k * 4 + 3] = 0;
  edge(d.px, rim);
  for (const [k, r, g, b] of keep) { o[k * 4] = r; o[k * 4 + 1] = g; o[k * 4 + 2] = b; o[k * 4 + 3] = 255; }
  return d;
}
/** HER, PAINTED from one of her eight true sides. `still`: the pose her light is taken from, if she has hardly left it. */
export function paintNecromancer(p: Pose, side: WuSide, a: Around = {}, c: Canvas = CANVAS, rim: string | null = WU_RIM, still?: { p: Pose; a: Around }): Painted {
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  const { b, bones } = lay(p, side, a), s = still ? lay(still.p, side, still.a).b : null;
  const drawn = rimmed(paint7(b, st, [], c.w, c.h, null, s), rim, 60, /^(halo|marrow)/);
  return { px: drawn.px, drawn, bones, at: (v) => st.at(v) as readonly [number, number], edge: bladeLine(bones.top, bones.way, bones.blade, p.grow, 8, a.scythe) };
}
export { spun };
