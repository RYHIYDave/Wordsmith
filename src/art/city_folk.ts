// THE CITY'S SMALL ONES ANEW, ITS PEOPLE: the Hushed (a porter, a goodwife, a baker), the Silent Order's scribe, the reaper and the gleaner
// of the fields, the patient of the House of Quiet. Behind the game's CITY_SMALL_ANEW, off (godot/scripts/city_small.gd); nothing of the game
// imports this but its bake and its pictures (tools/city_look.ts, tools/godot_bake_city.ts). Built in their own lengths as the dunes' figures
// are (desert_kit.ts: `f` forward, `l` to the left, `u` up), lit as the cult is (cult_light.ts), the cloth the cult's own rig (cult_anew.ts skirt).
//
// WHO THEY ARE is as it was (art/hushed.ts, scribes.ts, fieldhands.ts, patients.ts: his picks of 18 Oct): the city's grown men and women, their
// words stolen; the Hush leaking out of them, and leaving them as they fall. NEW: a red cloth is bound over the mouth, knotted behind (the
// patients': a bandage of the ward's green lint); as one dies it slips, and what was kept in goes out of him. The scribe has his mask, his ink and his quill, and no book any more.
import { D, TAU, clamp01, dot3, hash, jointsOf, len3, lerp, lerp3, mod, seg } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin, skirt } from './cult_anew';
import type { Px } from '../engine/px';

export type Folk = 'porter' | 'goodwife' | 'baker' | 'scribe' | 'reaper' | 'gleaner' | 'patient' | 'patientw';
export const FOLK_CANVAS: Canvas = { w: 230, h: 210, ax: 115, ay: 150 };

// THE STUFFS, seven tones each, dark to light, the dark going to violet and indigo
export const T = {
  face: ['#1d1236', '#3f2a50', '#705065', '#a5857f', '#d0b3a0', '#ead6c0', '#fdf3e2'],
  tan: ['#2a1636', '#553242', '#8c5c54', '#be8c6c', '#dfb48c', '#f2d4ac', '#fff0d2'],
  gag: ['#3a0a30', '#6c0e3a', '#a01c3e', '#cc3444', '#ea5a54', '#fb8c74', '#ffc8ac'],
  band: ['#141c40', '#1e3454', '#2f5868', '#4a8280', '#74ac98', '#a8d0b4', '#e0f0d4'],
  ink: ['#060512', '#0a091c', '#10102c', '#1a1b42', '#2a3062', '#4a5a96', '#a8bcf4'],
  blue: ['#0b0c2a', '#131a48', '#1f3070', '#2f509c', '#4a7cc2', '#7eb0de', '#c4e2f4'],
  teal: ['#0b1030', '#10224a', '#17405f', '#22687a', '#3a9690', '#74c2ac', '#c0e8cc'],
  rust: ['#1c0a2c', '#3a1238', '#661e3c', '#9a3638', '#cc5c3c', '#ea9056', '#fccc8e'],
  mustard: ['#1c1030', '#3c2038', '#6c3c38', '#a06634', '#cc963c', '#eac25c', '#fdeaa0'],
  madder: ['#200a2e', '#420e3c', '#701a44', '#a42c48', '#d0494c', '#ec7c66', '#fcbc9c'],
  plum: ['#140a2c', '#2a1246', '#4a1e60', '#6e3478', '#965090', '#c07cac', '#e8b8cc'],
  green: ['#0a1030', '#10264a', '#18455a', '#266a5c', '#459458', '#82bc64', '#cce296'],
  linen: ['#1e1840', '#3e3562', '#6a5e84', '#9e92a2', '#cec4bc', '#ebe3d0', '#fffcf0'],
  sack: ['#1c1236', '#3a2848', '#62485a', '#92705f', '#be9c74', '#dfc696', '#f8ecc8'],
  grey: ['#120e2c', '#221d46', '#3c3764', '#5e5c86', '#8886a8', '#b6b6c8', '#e6e8ea'],
  habit: ['#080716', '#100e28', '#1c1a40', '#2d2c5c', '#474a80', '#7078ac', '#a8b4d8'],
  brown: ['#120a22', '#241434', '#40243e', '#623c48', '#8a5c50', '#b48664', '#dcb888'],
  leather: ['#140a20', '#2a1430', '#4c2438', '#76403c', '#a26444', '#ca9058', '#eec488'],
  straw: ['#24122e', '#4a2638', '#7e4a36', '#b87c36', '#e2ac44', '#f8d66c', '#fff4b4'],
  iron: ['#0e0c24', '#201e44', '#3c3c70', '#6a6ea0', '#a4accc', '#dce6f2', '#ffffff'],
  mask: ['#2a2048', '#4e4470', '#82789c', '#b8b0c0', '#e0dad8', '#f6f2e8', '#ffffff'],
  hair: ['#140a1e', '#28142c', '#442234', '#683a3a', '#905c46', '#b8845c', '#e0b888'],
  dark: ['#0a0818', '#141028', '#221a3c', '#342a54', '#4c4070', '#6e6494', '#9c94bc'],
  black: ['#060410', '#0a0718', '#100b22', '#170f2c', '#1e1436', '#281a42', '#34224e'],
} as const;
export type Tone = keyof typeof T;
/** THEIR CLOTHES IN OTHER COLOURS, dealt out by the game to one or another of them: which stuff becomes which (the pictures stay the same, only
 *  their list of colours is another). */
export const COLOURS: Record<Folk, readonly Partial<Record<Tone, Tone>>[]> = {
  porter: [{}, { blue: 'rust', brown: 'dark' }, { blue: 'green', brown: 'leather' }],
  goodwife: [{}, { madder: 'blue', green: 'mustard', mustard: 'linen' }, { madder: 'plum', green: 'rust', mustard: 'grey' }],
  baker: [{}, { brown: 'teal', hair: 'grey' }, { sack: 'grey', brown: 'plum' }],
  scribe: [{}],
  reaper: [{}, { blue: 'teal', brown: 'dark' }, { blue: 'plum', hair: 'grey' }],
  gleaner: [{}, { plum: 'blue', madder: 'green' }, { plum: 'teal', madder: 'mustard' }],
  patient: [{}, { hair: 'grey' }],
  patientw: [{}, { hair: 'grey' }],
};

export interface CityPose extends ManPose {
  /** Where the cloth's end hangs to, off from under him; its turn; how far it flies up. */
  trail: V3;
  whip: number;
  lift: number;
  /** The cloth over the mouth: 1 bound, 0 slipped to the neck. The mouth open, 0 to 1. The eyes: 0 shut, 1 staring, 2 wide. */
  gag: number;
  jaw: number;
  eyes: number;
  /** The hands: 0 a fist, 1 open, the fingers spread. */
  openR: number;
  openL: number;
  /** What the right hand holds: the way it goes up out of the fist (null: nothing in it), and the way its flat looks. */
  tool: V3 | null;
  flat: V3;
  /** The Hush going out of him: how much (0 none, 1 a leak, 3 all of it), its moment (0 to 1, round), and its way on the picture. */
  hush: number;
  flick: number;
  way: readonly [number, number];
  /** All of him turned heels over head (degrees), and moved. */
  over: number;
  by: V3;
  /** The scribe's mask: 0 whole, up to 1 cracked, 2 gone. How far he is emptied (1: only the habit is left). The hat: gone. */
  mask: number;
  hatOff: number;
  /** Drops of ink thrown: how far along (0 none). */
  spill: number;
  /** Where he lies on a bed or has risen from it: the floor does not stop his cloth. */
  bed: number;
  dead: number;
}

const FR: Frame = { hipU: 28, hipOut: 3, thigh: 14.4, shin: 13.6, waist: [0, 0, 31], shoulder: [0, 7, 44], neck: [0.8, 0, 46.5], armUp: 11.2, armFore: 11 };
interface Build { wide: number; deep: number; arm: number; belly: number }
const BUILD: Record<Folk, Build> = {
  porter: { wide: 1.2, deep: 1.1, arm: 1.2, belly: 0.3 },
  goodwife: { wide: 0.95, deep: 1, arm: 0.95, belly: 0 },
  baker: { wide: 1.22, deep: 1.18, arm: 1.32, belly: 1 },
  scribe: { wide: 0.94, deep: 0.95, arm: 0.86, belly: 0 },
  reaper: { wide: 1.12, deep: 1, arm: 1.16, belly: 0 },
  gleaner: { wide: 0.95, deep: 0.98, arm: 0.98, belly: 0 },
  patient: { wide: 1.0, deep: 0.92, arm: 0.86, belly: 0 },
  patientw: { wide: 0.9, deep: 0.9, arm: 0.8, belly: 0 },
};
/** (others built on the same bones, the palace's own: art/palace_folk.ts enlists them with their frame and how they stand) */
const FRAMES: Record<string, Frame> = {};
export function enlist(w: string, frame: Frame, rest: CityPose): void { FRAMES[w] = frame; (REST as Record<string, CityPose>)[w] = rest; }
export const FOLK_FRAME: Frame = FR;
export const folkFrame = (w: Folk): Frame => FRAMES[w] ?? ({ ...FR, shoulder: [0, 7 * BUILD[w].wide, 44], hipOut: BUILD[w].wide > 1.1 ? 3.6 : 3 });

export const REST: Record<Folk, CityPose> = (() => {
  const base: CityPose = {
    hip: [0, 0, -1.2], hips: [5, 0, 0], chest: [13, 0, 0], head: [-14, 0, 0], footR: [-4, -4.2, 2.2], footL: [4, 4, 2.2],
    // (their hands come up before them, the fingers open: they reach)
    handR: [17, -10, 39], handL: [19, 8, 43], elbowR: [-0.5, -0.7, -0.6], elbowL: [-0.4, 0.7, -0.7], openR: 1, openL: 1,
    trail: [-1, 0, 0], whip: 0, lift: 0, gag: 1, jaw: 0, eyes: 1, tool: null, flat: [0, 1, 0], hush: 0, flick: 0, way: [-0.3, -1], over: 0, by: [0, 0, 0], mask: 0, hatOff: 0, spill: 0, bed: 0, dead: 0,
  };
  return {
    porter: { ...base, footR: [-5, -5, 2.2], footL: [5, 4.8, 2.2] },
    goodwife: base,
    baker: { ...base, hips: [2, 0, 0], chest: [12, 0, 0], footR: [-4, -5, 2.2], footL: [4, 5, 2.2] },
    // (the quill up over his shoulder, the horn of ink held out before him)
    scribe: { ...base, hip: [0, 0, -1], chest: [18, 0, -8], head: [-16, 0, 6], handR: [9, -14, 40], handL: [15, 6, 37], elbowR: [-0.3, -0.9, -0.5], tool: norm([-0.42, -0.36, 1]), openR: 0, openL: 0 },
    reaper: { ...base, chest: [11, 0, -8], head: [-20, 0, 4], handR: [9, -18, 38], handL: [18, 8, 40], openR: 0, tool: norm([0.25, -0.3, 1]), flat: [0, -1, 0], elbowR: [-0.6, -0.8, -0.2] },
    gleaner: { ...base, chest: [13, 0, -8], head: [-18, 0, 4], handR: [9, -17, 37], handL: [18, 7, 40], openR: 0, tool: norm([0.25, -0.3, 1]), flat: [0, -1, 0], elbowR: [-0.6, -0.8, -0.2] },
    patient: { ...base, hip: [0, 0, -1], hips: [0, 0, 0], chest: [10, 5, 0], head: [0, 14, 0], handR: [14, -10, 36], handL: [17, 8, 42], openR: 1 },
    patientw: { ...base, hip: [0, 0, -1], hips: [0, 0, 0], chest: [10, -5, 0], head: [0, -12, 0], handR: [17, -8, 42], handL: [14, 10, 36], openR: 1 },
  };
})();

/** THE SICKLE, its lengths from the fist: the handle, then one great curve of iron, broad and lit. */
export const SICKLE_MID = 15;
export function sickle(g: ReturnType<typeof begin>['fig'], m: { wood: number; iron: number; edge: number }, f: V3, way: V3, flat: V3): V3[] {
  const d = norm(way);
  const s = norm(sub(flat, mul(d, dot3(flat, d))), [0, 1, 0]);
  const n = cross(d, s);
  const at = (a: number, b: number): V3 => add(add(f, mul(d, a)), mul(s, b));
  g.cone(m.wood, 'haft', at(-4.2, 0), at(4.6, 0), 1.25, 1.05, 0.2);
  g.ellOn(m.wood, 'haft', at(-4.4, 0), mul(d, 1.2), mul(s, 1.5), mul(n, 1.5), 0.2);
  g.cone(m.iron, 'tang', at(4.4, 0), at(6.6, -0.6), 1.25, 1.1, 0.2);
  // (the curve: one great hook, out from the haft's end, over and round, its point coming back; broad in the middle, its inner edge ground white)
  const P: V3[] = [];
  const N = 12, r = 9.6;
  const c = at(6.2 + r * 0.92, r * 0.42);
  for (let i = 0; i <= N; i++) { const a = (204 - 238 * (i / N)) * D; P.push(add(c, add(mul(d, Math.cos(a) * r), mul(s, Math.sin(a) * r)))); }
  const wide = (k: number): number => 0.5 + 3.5 * Math.sin(Math.min(1, k * 0.9 + 0.12) * Math.PI) ** 0.8;
  for (let i = 0; i < N; i++) {
    const a = P[i], b = P[i + 1];
    const a2 = add(a, mul(norm(sub(c, a)), wide(i / N))), b2 = add(b, mul(norm(sub(c, b)), wide((i + 1) / N)));
    g.tri(m.iron, 'blade', a, b, b2, 0.6, 0.3); g.tri(m.iron, 'blade', a, b2, a2, 0.6, 0.3);
    g.cone(m.edge, 'edge', a2, b2, 0.62, 0.62, 0);
  }
  return P;
}
/** THE QUILL, as long as his arm: a pale vane, split here and there, on a bone shaft; it goes through the fist to its black nib. */
export const QUILL_NIB = 9;
export function quill(g: ReturnType<typeof begin>['fig'], m: { shaft: number; vane: number; ink: number }, f: V3, way: V3, flat: V3): void {
  const d = norm(way);
  const s = norm(sub(flat, mul(d, dot3(flat, d))), [0, 1, 0]);
  const bow = (k: number): number => -0.0085 * Math.max(0, k) ** 2;
  const at = (k: number, o = 0): V3 => add(add(f, mul(d, k)), mul(s, o + bow(k)));
  g.rod(m.shaft, 'shaft', [at(-6.4), at(2), at(12), at(22), at(29)], [0.7, 0.8, 0.75, 0.6, 0.4], 0.1);
  g.cone(m.ink, 'nib', at(-5.6), at(-QUILL_NIB), 0.95, 0.25, 0.1);
  const V: readonly (readonly [number, number, number])[] = [[5, 0.8, 1.2], [8, 2.6, 3.4], [13, 3.2, 4.4], [18, 3, 4.4], [23, 2.4, 3.8], [27.5, 1.6, 2.6], [31, 0.2, 0.6]];
  for (let i = 0; i + 1 < V.length; i++) for (const e of [1, 2] as const) {
    const sg = e === 1 ? -1 : 1;
    const [k0, k1] = [V[i][0], V[i + 1][0]];
    const w0 = V[i][e], w1 = V[i + 1][e];
    // (its barbs sweep up; between two of them it is split)
    g.tri(m.vane, 'vane' + e, at(k0), at(k1), at(k1 + 1.6, sg * w1), 0.42, 0.2);
    g.tri(m.vane, 'vane' + e, at(k0), at(k1 + 1.6, sg * w1), at(k0 + (i % 2 ? 2.6 : 1.6), sg * w0), 0.42, 0.2);
  }
}

/** THE HUSH, going out of a mouth: grey breath in rolling, soft-edged heaps, lighter at the top, always upward. `size` 1 a leak, 3 all of it. */
const HUSH = ['#6a6494', '#8f89b4', '#b8b2d0', '#dad6e8', '#f4f2f8'].map(rgb);
export const vnoise = (x: number, y: number, n: number): number => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y;
  const s = (t: number): number => t * t * (3 - 2 * t), q = (i: number, j: number): number => hash(i, j, n);
  return lerp(lerp(q(X, Y), q(X + 1, Y), s(u)), lerp(q(X, Y + 1), q(X + 1, Y + 1), s(u)), s(v));
};
export function hushOut(L: Lit, x: number, y: number, z: number, size: number, way: readonly [number, number], t: number, seed: number): void {
  if (size < 0.1) return;
  const { px } = L;
  const l = Math.hypot(way[0], way[1]) || 1, dx = way[0] / l, dy = way[1] / l;
  const long = 7 + 12.5 * size, wide = 0.7 + 2.0 * size;
  const R = Math.ceil(long * 1.1 + wide * 2.4);
  // (once round `t` it has gone on by a whole number of the pattern's own lengths, so that it runs without a seam)
  const per = 6;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const v = (i * dx + j * dy) / long;
    if (v < 0.02 || v > 1.12) continue;
    const c = -i * dy + j * dx;
    const go = v * long / (1.6 + 1.1 * size) - t * per;
    const w0 = mod(go, per);
    const n1 = lerp(vnoise(c / (1.5 + 0.8 * size) + 40, w0, seed), vnoise(c / (1.5 + 0.8 * size) + 40, w0 - per, seed), w0 / per);
    const bend = (Math.sin(go * (TAU / per) + seed) * 0.6 + Math.sin(go * (TAU / per) * 2 + 1.7) * 0.4) * (0.4 + 2.6 * v) * Math.min(1.6, size) * 0.9;
    const half = wide * (0.42 + 1.25 * v) * (1 - 0.5 * Math.max(0, v - 0.6) / 0.5);
    const e = 1 - Math.abs(c - bend) / half;
    const f = e + (n1 - 0.5) * (0.7 + 1.7 * v) - v * v * 0.62;
    if (f < 0.16) continue;
    const X = Math.round(x) + i, Y = Math.round(y) + j;
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h || L.z[Y * px.w + X] > z) continue;
    if (f < 0.34 && (X + Y) % 2) continue;
    const lit = 0.32 + f * 0.42 - ((c - bend) / half) * (dy < 0 ? 0.24 : -0.24) + (n1 - 0.5) * 0.5;
    const q = HUSH[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
    px.d.set([q[0], q[1], q[2], 255], (Y * px.w + X) * 4);
  }
}

export interface FolkDrawn { px: Px; lit: Lit; J: Joints; eyes: readonly (readonly [number, number])[]; mouth: readonly [number, number] }

export function paintFolk(who: Folk, yaw: number, Q: CityPose, C: Canvas = FOLK_CANVAS): FolkDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const B = folkFrame(who);
  const K = BUILD[who];
  const W = K.wide, De = K.deep;
  const field = who === 'reaper' || who === 'gleaner', sick = who === 'patient' || who === 'patientw', scribe = who === 'scribe';
  const woman = who === 'goodwife' || who === 'gleaner' || who === 'patientw';
  const seed = ['porter', 'goodwife', 'baker', 'scribe', 'reaper', 'gleaner', 'patient', 'patientw'].indexOf(who) * 5 + 2;
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  if (Q.bed) g.floor = false;
  // (his face turned a little to the eye: the face is what is read first)
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  let P: CityPose = Q;
  if (Q.dead < 0.5 && !Q.bed && dot3(g.F, own) > 0) P = { ...P, head: [P.head[0], P.head[1], P.head[2] + (dot3(g.L, own) > 0 ? 16 : -16)] };
  const J = jointsOf(B, P);
  const st = (t: Tone, more: Partial<Stuff> = {}): number => of({ tones: T[t], hollow: 0.18, ...more });
  // THE STUFFS
  const grain = (n: number, by: number) => (p: V3): { d: number } => ({ d: hash(Math.floor(p[0] * 0.7), Math.floor(p[2] * 0.7 + p[1] * 0.5), n) < 0.1 ? by : 0 });
  const face = st(field ? 'tan' : 'face', { least: 0.62, hollow: 0.08 });
  const skin = sick
    ? st('face', { hollow: 0.2, at: (_p, _n, tag) => (tag === 'mark' ? { d: -2.6 } : null) })
    : scribe ? st('ink', { shine: 0.34 }) : st(field ? 'tan' : 'face', { hollow: 0.2 });
  const gag = st(sick ? 'band' : 'gag', { least: 0.5, hollow: 0.1, at: (p) => ({ d: mod(p[2] * 1.1 + p[1] * 0.25, 2.3) < 0.5 ? -0.8 : 0 }) });
  const inside = st('black');
  const hair = st('hair');
  const main = st(who === 'porter' ? 'blue' : who === 'goodwife' ? 'madder' : who === 'baker' ? 'linen' : scribe ? 'habit' : who === 'reaper' ? 'blue' : who === 'gleaner' ? 'plum' : 'linen', {
    hollow: 0.22, at: scribe ? (p) => (p[2] < 6 + 3 * hash(Math.floor(p[0] / 2), Math.floor(p[1] / 2), 4) ? { d: -0.9 } : null) : sick ? (p) => (p[2] < 24 && hash(Math.floor(p[0] / 3), Math.floor((p[2] + p[1]) / 3), 9) < 0.09 ? { d: -0.8 } : null) : undefined,
  });
  const breech = st('brown');
  const shoe = st(who === 'reaper' ? 'leather' : 'dark', { shine: 0.2 });
  const hose = st(who === 'porter' ? 'grey' : who === 'reaper' ? 'sack' : 'linen', { at: who === 'reaper' ? (p) => ({ d: mod(p[2] + p[0] * 0.3 + p[1] * 0.3, 3.4) < 0.8 ? -2 : 0 }) : undefined });
  const leather = st('leather', { shine: 0.12 });
  const iron = st('iron', { shine: 0.5, least: 0.4 });
  const apron = st(who === 'gleaner' ? 'sack' : who === 'baker' ? 'sack' : 'linen', { hollow: 0.2, at: who === 'baker' ? grain(7, 1.2) : undefined });
  const wood = st('brown');
  const inked = st('ink', { shine: 0.36 });

  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const belt0 = J.hips.to([0, 0, 31.5]);
  const belt: V3 = [belt0[0], belt0[1], Q.bed ? belt0[2] : Math.max(3.6, belt0[2])];
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const knees = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5);
  const bare = sick || who === 'gleaner';
  // (a skirt lying on the floor lies over the legs: what is under it is not seen)
  const under = ['goodwife', 'scribe', 'gleaner', 'patientw'].includes(who) && !Q.bed && belt[2] < 13 && Math.hypot(feet[0] - belt[0], feet[1] - belt[1]) > 15;
  // ------------------------------------------------------------------ LEGS AND FEET: every one of them stands on two
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s];
    const o = l.out * D;
    const toe: V3 = [Math.cos(o), Math.sin(o), 0];
    const up = l.toe * D;
    // (one who lies on his back has his soles to his feet's end, not to the floor)
    const lie = clamp01((9 - Math.abs(l.knee[2] - l.ankle[2])) / 7) * (Q.dead > 0.5 || Q.bed ? 1 : 0);
    const upw: V3 = lie > 0.4 ? norm(add([0, 0, l.toe > 90 ? -1 : 1], mul(norm(sub(l.ankle, l.knee)), 0.35))) : [0, 0, 0];
    const heel = lie > 0.4 ? add(l.ankle, mul(upw, -1.4)) : add(l.ankle, [-toe[0] * 1.6 * Math.cos(up), -toe[1] * 1.6 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = lie > 0.4 ? add(l.ankle, mul(upw, 4)) : add(l.ankle, [toe[0] * 4.2 * Math.cos(up), toe[1] * 4.2 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = lie > 0.4 ? add(l.ankle, mul(upw, 5.6)) : add(ball, [toe[0] * 1.9, toe[1] * 1.9, -0.1]);
    const trousers = who === 'porter' || who === 'baker' || who === 'reaper';
    if (trousers) g.cone(breech, 'breech' + s, l.hip, l.knee, 3.9 * De, 3.1, 1);
    if (trousers) g.ellOn(breech, 'breech' + s, l.knee, [2.9, 0, 0], [0, 2.9, 0], [0, 0, 2.6], 0.8);
    const lm = bare || scribe ? skin : hose;
    const calf = lerp3(l.knee, l.ankle, 0.36);
    const back = mul(norm(sub(calf, lerp3(l.hip, l.ankle, 0.5)), [-1, 0, 0]), -0.6);
    if (!under) g.cone(lm, 'leg' + s, trousers ? lerp3(l.knee, l.ankle, 0.1) : l.knee, add(calf, back), 2.2, 2.45 * (W > 1.1 ? 1.15 : 1), 0.8, 'leg');
    g.cone(lm, 'leg' + s, under ? lerp3(l.knee, l.ankle, 0.72) : add(calf, back), l.ankle, 2.45 * (W > 1.1 ? 1.15 : 1), 1.5, 0.8, 'leg');
    if (sick && !Q.bed && !under) g.cone(skin, 'mark' + s, lerp3(l.knee, l.ankle, 0.74), lerp3(l.knee, l.ankle, 0.86), 1.95, 1.8, 0, 'mark');
    const fm = bare ? skin : shoe;
    const fat = bare ? 1 : 1.18;
    g.cone(fm, 'foot' + s, l.ankle, heel, 1.6 * fat, 1.4 * fat, 0.8);
    g.cone(fm, 'foot' + s, heel, ball, 1.4 * fat, 1.8 * fat, 0.8);
    g.cone(fm, 'foot' + s, ball, tip, 1.7 * fat, 1.15 * fat, 0.5);
    if (who === 'porter') g.ellOn(iron, 'buckle' + s, add(lerp3(l.ankle, ball, 0.55), [0, 0, 1.7]), mul(toe, 0.8), [-toe[1] * 1.2, toe[0] * 1.2, 0], [0, 0, 0.7], 0);
  }
  // ------------------------------------------------------------------ WHAT HANGS FROM THE BELT
  const long = { porter: 11, goodwife: 25, baker: 9, scribe: 30.5, reaper: 13, gleaner: 23.5, patient: 19, patientw: 24.5 }[who];
  const full = long > 15;
  const drop = Math.max(1, belt[2]);
  const spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2));
  const ld = sub(feet, belt);
  const lying = Math.max(clamp01((Math.hypot(ld[0], ld[1]) - 11) / 12) * clamp01((19 - drop) / 8), Q.bed);
  const legs = [{ p: J.leg.R.knee, r: 4.2 * De }, { p: J.leg.L.knee, r: 4.2 * De }, ...(full && !Q.bed ? [{ p: lerp3(J.leg.R.knee, J.leg.R.ankle, 0.8), r: 3.4 }, { p: lerp3(J.leg.L.knee, J.leg.L.ankle, 0.8), r: 3.4 }] : [])];
  if (full && lying > 0.3 && !Q.bed) for (const s of ['R', 'L'] as const) { const l = J.leg[s]; for (const k of [0.4, 0.7, 1]) legs.push({ p: lerp3(l.hip, l.knee, k), r: 5.4 }); for (const k of [0.3, 0.6, 0.9]) legs.push({ p: lerp3(l.knee, l.ankle, k), r: 4.4 }); }
  const end = Q.bed ? add(belt, add(mul(norm(sub(knees, belt), [0, 0, -1]), Math.min(14, long)), mul(norm(sub(feet, knees), [0, 0, -1]), Math.max(0, long - 14)))) : null;
  const hang: V3 = full ? add(lerp3(feet, belt, 0.32 * (1 - lying) + (under ? 0.2 : 0)), [Q.trail[0], Q.trail[1], 0]) : add(lerp3(belt, knees, 0.85), [Q.trail[0] * 0.7, Q.trail[1] * 0.7, 0]);
  const foot: V3 = end ?? [hang[0], hang[1], full ? Math.max(0.6, lerp(belt[2] - long, feet[2] - 1.6, lying) + Q.lift) : Math.max(0.6, belt[2] - long + Q.lift + spare * 0.2)];
  const R0 = { porter: 7.6, goodwife: 10.6, baker: 6.8, scribe: 10.4, reaper: 8, gleaner: 10, patient: 8.4, patientw: 9 }[who];
  const fl = [R0, R0 * 1.06].map((r) => r * (0.55 + 0.45 * De) + (Q.bed ? 0 : spare * 0.32) + Q.lift * 0.35 * (1 - lying));
  // (open at the back: a slit of the patient's gown never closes)
  const slit = sick ? (a: number): boolean => Math.cos(a) < -0.72 : undefined;
  const ring = skirt(g, main, 'skirt', {
    top: belt, tx: mul(hx, 5.0 * De), ty: mul(hy, 5.7 * W), foot, rx: fl[0], ry: fl[1], long, n: full ? 8 : 7, push: legs, fwd: hx, whip: Q.whip, seed,
    ragged: { porter: 0.6, goodwife: 1, baker: 0.6, scribe: 1.6, reaper: 2.4, gleaner: 2.6, patient: 1.6, patientw: 1.4 }[who], front: scribe ? 3 : 0, flat: clamp01((spare - 14) / 10), back: scribe ? 2.6 : full ? 1 : 0.4, thick: 0.7, skip: slit,
  });
  // ------------------------------------------------------------------ THE TRUNK
  const tr = who === 'goodwife' ? st('green', { hollow: 0.2 }) : who === 'gleaner' ? st('madder') : main;
  const bod = who === 'goodwife' ? st('sack') : tr;
  g.ell(bod, 'body', [0, 0, 31], [5.4 * De, 6.0 * W, 3.6], 1.4, 'trunk', J.hips);
  g.cone(bod, 'body', [-0.4, 0, 32], [-0.4, 0, 39], 5.2 * De, 5.6 * De, 1.6, 'trunk', J.waist);
  g.ell(bod, 'body', [-1.0, 0, 41], [5.6 * De, 7.4 * W, 5.8], 2, 'trunk', J.chest);
  if (K.belly) g.ell(bod, 'body', [2.8 * K.belly, 0, 34], [5.8, 6.8, 5.4], 2, 'trunk', J.waist);
  // (his shoulders: a yoke of bone under the cloth, so that no arm hangs from nothing)
  for (const s of [1, -1]) g.cone(bod, 'body', [-0.4, s * 2, 45.6], [-0.2, s * 7 * W, 44], 2.6, 3.0, 1.6, 'trunk', J.chest);
  if (woman) for (const s of [1, -1]) g.ell(bod, 'body', [3.6, s * 2.6, 40], [2.8, 2.7, 2.8], 1.4, 'trunk', J.chest);
  if (!sick) g.ell(scribe ? st('grey') : leather, 'belt', [0, 0, 31.6], [5.7 * De + K.belly * 1.6, 6.5 * W, 1.2], 0.3, undefined, J.hips);
  if (sick) {
    // (open down the back: his spine, tied once at the neck)
    g.ell(skin, 'back', [-5.0 * De, 0, 40.4], [2.3, 3.2, 6.4], 0.2, undefined, J.chest);
    g.ell(skin, 'backlow', [-4.4 * De, 0, 33], [2.0, 2.9, 4.6], 0.2, undefined, J.waist);
    for (let i = 0; i < 5; i++) g.ell(skin, 'spine', [-7.1 * De, 0, 34.8 + i * 2.6], [0.8, 0.8, 0.8], 0.3, undefined, J.chest);
    g.cone(main, 'tie', [-6.2 * De, -2.4, 46], [-6.4 * De, 2.4, 45.6], 0.6, 0.6, 0, undefined, J.chest);
  }
  if (who === 'porter') {
    // (a coat: its two edges over a pale shirt, brass down it, a carrier's strap across, a broad collar)
    g.tri(st('linen'), 'shirt', [5.6 * De, -1.6, 47], [5.6 * De, 1.6, 47], [6.4 * De, 0, 33], 0.6, 0.2, undefined, J.chest);
    for (const s of [1, -1]) g.cone(main, 'edge' + s, [5.4 * De, s * 3, 46], [6.0 * De, s * 1.4, 32], 1.3, 1.0, 0.5, undefined, J.chest);
    for (let i = 0; i < 3; i++) g.ell(st('mustard', { shine: 0.4, least: 0.55 }), 'button' + i, [7.1 * De, 1.9, 43 - i * 3.6], [0.6, 0.75, 0.75], 0, undefined, J.chest);
    g.rod(leather, 'strap', [[-2, -5.6 * W, 47], [4.6 * De, -4.6, 44.6], [6.9 * De, 0, 39], [5.6 * De, 6, 32]].map((p) => J.chest.to(p as unknown as V3)), [1.1, 1.2, 1.2, 1.1], 0.2);
    g.rod(leather, 'strapb', [[-2, -5.6 * W, 47], [-6.2 * De, -2, 41], [-5.8 * De, 5, 32.5]].map((p) => J.chest.to(p as unknown as V3)), [1.1, 1.2, 1.1], 0.2);
  }
  const strip = (m: number, name: string, wide: readonly number[], to: number, torn: number): void => {
    // (an apron: from the breast over the belt and down the front of the skirt)
    const n = ring.length;
    const pick = ring[0], p2 = ring[2 % n], p3 = ring[(n - 2) % n];
    const mid = (j: number): V3 => { const q = mul(add(add(pick[j], p2[j]), p3[j]), 1 / 3); return add(q, mul(hx, j ? 1.9 : 1.6)); };
    const pts: V3[] = [J.hips.to([6.3 * De + K.belly * 3.4, 0, 32]), mid(1), lerp3(mid(1), mid(2), to)];
    g.strip(m, name, pts, wide, hy, 0.5, torn);
  };
  const cover = (long2: number, more: number, open: number): void => {
    const lo: V3 = Q.dead > 0.5 || Q.bed ? lerp3(belt, foot, Math.min(1, long2 / long)) : [lerp(belt[0], foot[0], Math.min(1.1, long2 / Math.max(14, long))), lerp(belt[1], foot[1], Math.min(1.1, long2 / Math.max(14, long))), Math.max(0.8, belt[2] - long2 + Q.lift)];
    skirt(g, apron, 'apron', { top: add(belt, mul(hx, 0.7 + K.belly * 2.4)), tx: mul(hx, 5.9 * De), ty: mul(hy, 6.1 * W), foot: add(lo, mul(hx, 1)), rx: more, ry: more, long: long2, n: 7, push: legs.map((o) => ({ p: o.p, r: o.r + 0.9 })), fwd: hx, whip: Q.whip, seed: seed + 1, ragged: who === 'gleaner' ? 2.6 : 0.5, thick: 0.6, flat: 0.3, skip: (t) => Math.cos(t + TAU / 28) < open });
  };
  void strip;
  if (who === 'goodwife') cover(19, 10.8, 0.62);
  if (who === 'gleaner') cover(17, 10.4, 0.5);
  if (who === 'baker') {
    cover(21, 9.6, 0.1);
    const a = J.chest.to([6.3 * De, 0, 45]), b = J.waist.to([9.4, 0, 35.6]), c = J.hips.to([8.6, 0, 31]);
    g.strip(apron, 'bib', [a, b, c], [7, 11, 13], hy, 0.55, 0);
    for (const s of [1, -1]) g.cone(apron, 'band' + s, J.chest.to([6 * De, s * 3, 45]), J.chest.to([-1.5, s * 4.4, 47.4]), 0.8, 0.8, 0.2);
  }
  if (who === 'goodwife') {
    // (a shawl, crossed on the breast, its point down her back)
    skirt(g, tr, 'shawl', { top: J.chest.to([-0.4, 0, 46.8]), tx: J.chest.way([3.6, 0, 0]), ty: J.chest.way([0, 4.4, 0]), foot: add(J.chest.to([-1.4, 0, 35.5]), [Q.trail[0] * 0.3, Q.trail[1] * 0.3, 0]), rx: 7.6, ry: 9.8, long: 11, n: 7, push: [], fwd: J.chest.way([1, 0, 0]), whip: Q.whip * 0.3, ragged: 2.4, seed: 4, thick: 0.6, bulge: 1.4, back: 2, skip: (a) => Math.cos(a) > 0.72 });
    for (const s of [1, -1]) g.rod(tr, 'cross' + s, [J.chest.to([2.6, s * 5.4, 46]), J.chest.to([6.6, s * 1.6, 40]), J.chest.to([6.2, -s * 2.2, 34])], [2, 2.1, 1.1], 0.6);
  }
  if (who === 'gleaner') g.rod(st('linen'), 'collar', [J.chest.to([3.6, 4, 46]), J.chest.to([6.6, 0, 42]), J.chest.to([3.6, -4, 46])], [1.4, 1.2, 1.4], 0.4);
  if (scribe) {
    // (THE HORN OF INK on his cord is in his hand; on the cord hang blotted rags; the cape of his cowl over the shoulders)
    skirt(g, main, 'cape', { top: J.chest.to([-0.6, 0, 46.8]), tx: J.chest.way([3.4, 0, 0]), ty: J.chest.way([0, 4.4, 0]), foot: add(J.chest.to([-0.4, 0, 39]), [Q.trail[0] * 0.15, 0, 0]), rx: 7, ry: 9.4, long: 7, n: 7, push: [], fwd: J.chest.way([1, 0, 0]), whip: Q.whip * 0.3, ragged: 1.4, seed: 9, thick: 0.6, bulge: 1 });
    const a = J.hips.to([5.6, -3, 31.4]);
    g.rod(st('grey'), 'cord', [a, add(a, [1.6 + Q.trail[0] * 0.3, Q.trail[1] * 0.3, -6]), add(a, [1.8 + Q.trail[0] * 0.6, Q.trail[1] * 0.5, -13])].map((p) => [p[0], p[1], Math.max(1, p[2])] as V3), [0.8, 0.8, 1.1], 0.2);
  }
  // ------------------------------------------------------------------ THE ARMS
  const kA = K.arm;
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4));
    const rolled = who === 'baker' || who === 'gleaner' || who === 'reaper';
    const sl = who === 'baker' ? main : who === 'goodwife' ? st('linen') : who === 'gleaner' ? st('linen') : main;
    if (who === 'reaper') {
      g.cone(main, 'arm' + s, top, lerp3(top, elbow, 0.3), 3.6, 3.5, 1.2);
      g.cone(skin, 'fore' + s, lerp3(top, elbow, 0.2), elbow, 2.7 * kA, 2.1 * kA, 0.8);
    } else g.cone(sl, 'arm' + s, top, elbow, 3.3 * (W > 1.1 ? 1.12 : 1), 2.8 * (W > 1.1 ? 1.12 : 1), 1.2);
    if (rolled && who !== 'reaper') g.ellOn(sl, 'roll' + s, lerp3(elbow, wrist, 0.06), mul(fa, 1.3), mul(norm(cross(fa, [0.1, 0.2, 1])), 3.1 * (W > 1.1 ? 1.15 : 1)), mul(norm(cross(fa, cross(fa, [0.1, 0.2, 1]))), 3.1 * (W > 1.1 ? 1.15 : 1)), 0.2);
    if (!rolled && !scribe) {
      const to = sick ? 0.5 : 0.9;
      g.cone(sl, 'arm' + s, elbow, lerp3(elbow, wrist, to), 2.7, who === 'porter' ? 2.5 : sick ? 3.2 : 2.3, 1);
      if (who === 'porter') g.cone(main, 'cuff' + s, lerp3(elbow, wrist, 0.68), lerp3(elbow, wrist, 0.98), 3.0, 3.1, 0);
    }
    if (scribe) {
      // (a wide sleeve, from the elbow down soaked black: it shines, it drips)
      const c = lerp3(elbow, wrist, 0.5);
      g.cone(inked, 'sleeve' + s, elbow, c, 2.9, 4, 0.8);
      const dn = norm(add(sub([0, 0, -1], mul(fa, -fa[2])), mul(Q.trail, 0.05)), [0, 0, -1]);
      const sd = norm(cross(dn, fa), [0, 1, 0]);
      const e = add(add(c, mul(dn, 8.4)), mul(fa, -1.5));
      for (const q of [1, -1]) g.tri(inked, 'sleeve' + s, add(add(elbow, mul(dn, 1.5)), mul(sd, q)), add(add(c, mul(fa, 0.4)), mul(sd, q * 2.2)), [e[0], e[1], Math.max(0.8, e[2])], 0.7, 0.8);
    }
    g.cone(skin, 'fore' + s, elbow, lerp3(elbow, wrist, 0.4), 2.0 * kA, 2.15 * kA, 0.6);
    g.cone(skin, 'fore' + s, lerp3(elbow, wrist, 0.4), wrist, 2.15 * kA, 1.4 * kA, 0.6);
    if (sick) {
      g.cone(leather, 'strap' + s, lerp3(elbow, wrist, 0.74), lerp3(elbow, wrist, 0.94), 1.95, 1.85, 0);
      if (s === 'R') { const w = lerp3(elbow, wrist, 0.84); g.strip(leather, 'loose', [w, add(w, [-1 + Q.trail[0] * 0.5, -1, -5]), add(w, [-0.5 + Q.trail[0], -0.4, -10.5])].map((p) => [p[0], p[1], Math.max(0.9, p[2])] as V3), [1.8, 1.8, 1.6], [0.7, 0.7, 0], 0.4, 0); }
    }
    const hk = 0.98 * (W > 1.1 ? 1.1 : 1);
    const hold = s === 'R' ? Q.tool : null;
    if (hold) g.hand(skin, 'hand' + s, wrist, fist, hold, hk * 0.92, 0.9);
    else {
      const open = s === 'L' ? Q.openL : Q.openR;
      const side = s === 'L' ? 1 : -1;
      // (an open hand reaches: the palm down and forward, four fingers spread and hooked, the thumb under them)
      const pal = norm(sub([0.2, 0, -1], mul(fa, dot3([0.2, 0, -1], fa))), [0, 0, -1]);
      const sd = norm(cross(pal, fa));
      g.cone(skin, 'hand' + s, wrist, fist, 1.4 * hk, 1.6 * hk, 0.6);
      g.ellOn(skin, 'hand' + s, add(fist, mul(fa, 0.6)), mul(fa, 2.4 * hk), mul(sd, 2.2 * hk), mul(pal, 1.1 * hk), 0.5);
      for (let i = 0; i < 4; i++) {
        const o = i - 1.5;
        const a = add(fist, add(mul(fa, 2.2 * hk), mul(sd, o * 1.2 * hk)));
        const b = add(a, add(mul(fa, lerp(1.0, 3.0, open) * hk), add(mul(sd, o * 0.75 * hk * open), mul(pal, lerp(1.6, -0.5, open)))));
        const c = add(b, add(mul(fa, lerp(-1.4, 1.5, open) * hk), add(mul(sd, o * 0.3 * open), mul(pal, lerp(0.8, 2.0, open)))));
        g.cone(skin, 'hand' + s, a, b, 0.82 * hk, 0.7 * hk, 0.25);
        g.cone(skin, 'hand' + s, b, c, 0.7 * hk, 0.45 * hk, 0.15);
      }
      g.cone(skin, 'hand' + s, add(fist, mul(sd, -side * 1.4 * hk)), add(fist, add(mul(fa, 2.0 * hk), add(mul(sd, -side * (1.4 + 2.2 * open) * hk), mul(pal, 1.2)))), 0.85 * hk, 0.6 * hk, 0.3);
    }
    if (scribe && s === 'L' && Q.mask < 2) {
      // THE HORN OF INK: a cow's horn, iron at its mouth, held upright, brimming
      const f = add(fist, mul(fa, 1));
      g.rod(st('sack', { least: 0.4 }), 'horn', [add(f, [2.0, 1.4, -6.5]), add(f, [0.6, 0.4, -2]), add(f, [0.2, 0, 3.4])], [0.7, 1.7, 2.5], 0.6);
      g.ellOn(iron, 'hornlip', add(f, [0.2, 0, 3.6]), [2.8, 0, 0], [0, 2.8, 0], [0, 0, 0.9], 0);
      g.ellOn(inked, 'hornink', add(f, [0.2, 0, 4.3]), [2, 0, 0], [0, 2, 0], [0, 0, 0.5], 0);
    }
  }
  // ------------------------------------------------------------------ THE HEAD
  const H = J.head;
  const SZ = 0.92;
  const h = (f: number, l: number, u: number): V3 => [0.8 + (f - 0.8) * SZ, l * SZ, 47.4 + (u - 47.4) * SZ];
  const E = (m: number, piece: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, piece, h(...c), [r[0] * SZ, r[1] * SZ, r[2] * SZ], b, undefined, H, carve);
  const Co = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1): void => g.cone(m, piece, h(...a), h(...b), ra * SZ, rb * SZ, bl, undefined, H);
  g.cone(face, 'neck', J.chest.to([0, 0, 44]), H.to([0.4, 0, 49.4]), 2.3, 2.1, 0.6);
  const hooded = scribe;
  if (!hooded || Q.mask >= 2) {
    E(face, 'face', [-0.4, 0, 53.4], [4.4, 3.8, 4.4], 1);
    E(face, 'face', [1.6, 0, 50.2], [3.0, 2.9, 3.2 + Q.jaw * 0.7], 1.4);
    Co(face, 'face', [4.0, 0, 53.4], [5.5, 0, 51.3], 0.7, 1.0, 0.5);
    for (const s of [1, -1]) {
      Co(face, 'face', [3.9, s * 0.9, 54.8], [3.0, s * 3.1, 54.8], 0.85, 0.75, 0.4);
      E(face, 'face', [2.9, s * 2.5, 51.4], [1.2, 1.1, 1.0], 0.7);
      if (!hooded) E(face, 'ear' + s, [-0.4, s * 3.9, 52.2], [1.2, 0.7, 1.8], 0.2);
    }
  }
  if (!scribe) {
    if (Q.gag > 0.5) {
      // THE CLOTH OVER THE MOUTH, from the nose's end to under the chin, knotted behind, its two ends hanging down the back
      E(gag, 'gag', [1.3, 0, 49.7], [4.1, 3.75, 2.5], 0.4);
      E(gag, 'gag', [-1.6, 0, 50.4], [3.6, 4.0, 1.5], 0.8);
    } else {
      g.rod(gag, 'gag', [H.to(h(3.4, 0, 46)), J.chest.to([2.6, 4.2, 47]), J.chest.to([-2.6, 3.4, 47.6]), J.chest.to([-2.6, -3.4, 47.6]), J.chest.to([2.6, -4.2, 47]), H.to(h(3.4, 0, 46))], [1.7, 1.5, 1.3, 1.3, 1.5, 1.7], 0.6);
    }
    const kn = Q.gag > 0.5 ? H.to(h(-4.9, 0.4, 50.6)) : J.chest.to([-4.2, 0.4, 47.4]);
    g.ellOn(gag, 'knot', kn, [1.5, 0, 0], [0, 1.6, 0], [0, 0, 1.4], 0.4);
    for (const s of [1, -1]) {
      const a = add(kn, [-1.8 + Q.trail[0] * 0.25, s * 1.4 + Q.trail[1] * 0.3, -3.4]);
      const b = add(kn, [-2.6 + Q.trail[0] * 0.8, s * 2.4 + Q.trail[1] * 0.8, s > 0 ? -8.5 : -6.5]);
      g.strip(gag, 'tail' + s, [kn, a, [b[0], b[1], Math.max(0.8, b[2])]], [1.8, 2.2, 2.2], [0.35, 0.94, 0], 0.4, 1.2);
    }
  }
  if (who === 'porter') {
    // (a flat cap, broad, pulled to one side, its peak over the brow; sideburns)
    E(hair, 'hair', [-1.2, 0, 53.6], [4.2, 4.25, 3.4], 0.6);
    if (!Q.hatOff) { E(breech, 'cap', [-0.8, 0.8, 57.3], [5.6, 5.9, 1.9], 0.8); E(breech, 'cap', [-0.6, 0, 56], [4.7, 4.3, 1.5], 0.6); Co(breech, 'peak', [3.8, -2.2, 56], [3.8, 2.2, 56], 1.3, 1.3, 0.4); Co(breech, 'peak', [5.4, -1, 55.6], [5.4, 1, 55.6], 0.9, 0.9, 1); }
  } else if (who === 'goodwife') {
    // (her hair parted under a yellow kerchief tied at the nape)
    E(hair, 'hair', [0.2, 0, 54.8], [4.6, 4.1, 3.6], 0.5);
    const kc = st('mustard', { at: (p) => { const q = H.back(p); return { d: hash(Math.floor(q[0] / 2 + 40), Math.floor(q[2] / 2) + Math.floor(q[1] / 2) * 7, 5) < 0.16 ? 1.6 : 0 }; } });
    E(kc, 'kerchief', [-1.2, 0, 55.2], [4.7, 4.6, 3.9], 0.8);
    E(kc, 'kerchief', [-3, 0, 52.4], [2.8, 4.1, 3.4], 1.4);
    g.tri(kc, 'kerchief', H.to(h(-4.6, 2.4, 51.4)), H.to(h(-4.6, -2.4, 51.4)), add(H.to(h(-6, 0, 46.4)), [Q.trail[0] * 0.3, Q.trail[1] * 0.3, 0]), 0.6, 0.6);
  } else if (who === 'baker') {
    E(hair, 'hair', [-1.4, 0, 52.4], [3.9, 4.2, 2.6], 0.6);
    // (a soft linen cap: a band, and the full crown fallen to one side)
    E(main, 'band', [-0.4, 0, 55.6], [4.7, 4.3, 1.4], 0.4);
    E(main, 'cap', [-1.2, 1, 58], [5.0, 4.9, 2.8], 1);
    E(main, 'cap', [-2.2, 3.8 + Q.trail[1] * 0.12, 56.8], [3.6, 2.9, 2.6], 1.4);
  } else if (who === 'reaper') {
    E(hair, 'hair', [-1.2, 0, 53.4], [4.2, 4.2, 3.2], 0.6);
    // (THE STRAW HAT: a broad brim in plaited rings, torn at one side, straws standing out of the tear; a low round crown, a band)
    const straw = st('straw', { hollow: 0.2, least: 0.2, at: (p) => { const q = H.back(p); const r = Math.hypot(q[0], q[1]); return { d: mod(r * 1.05 + 0.2, 2.0) < 0.55 ? -1.1 : hash(Math.floor(Math.atan2(q[1], q[0]) * 9), Math.floor(r), 3) < 0.12 ? 0.9 : 0 }; } });
    const off = Q.hatOff;
    if (off < 1) {
      const n = 16;
      const rim = (i: number): V3 => { const a = (i / n) * TAU + 0.2; const tear = i % n === 11 ? 0.62 : i % n === 10 || i % n === 12 ? 0.86 : 1; const r = (Math.cos(a) > 0.4 ? 0.86 : 1) * (9.4 + 1.1 * hash(i % n, 1, 8)) * tear; return H.to(h(-0.4 + Math.cos(a) * r, Math.sin(a) * r, 55.6 + 2.5 * Math.cos(a) - 1.2 * hash(i % n, 2, 8))); };
      const cc = (i: number): V3 => { const a = (i / n) * TAU + 0.2; return H.to(h(-0.6 + Math.cos(a) * 4.4, Math.sin(a) * 4.2, 56.8 + 1.2 * Math.cos(a))); };
      for (let i = 0; i < n; i++) { g.tri(straw, 'brim', cc(i), cc(i + 1), rim(i + 1), 0.55, 0.2); g.tri(straw, 'brim', cc(i), rim(i + 1), rim(i), 0.55, 0.2); }
      for (const [i, l] of [[10.6, 11.4], [11.2, 10.4], [3.4, 12.4], [6.2, 12]] as const) { const a = (i / n) * TAU + 0.2; g.cone(straw, 'brim', H.to(h(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 55.6 + 1.5 * Math.cos(a))), H.to(h(Math.cos(a) * l, Math.sin(a) * l, 54.6 + 2.6 * Math.cos(a))), 0.45, 0.25, 0.1); }
      E(straw, 'crown', [-0.6, 0, 57.6], [4.5, 4.3, 3.4], 0.4);
      E(st('madder'), 'hatband', [-0.6, 0, 56.9], [4.75, 4.55, 1.0], 0);
    }
  } else if (who === 'gleaner') {
    // (a field sunbonnet: a stiff deep brim round the face, its curtain on the neck: a soft white)
    E(hair, 'hair', [0.4, 0, 54.6], [4.4, 3.9, 3.2], 0.5);
    const bon = st('linen', { hollow: 0.2, at: (p) => ({ d: mod(H.back(p)[0] * 1.0, 2.6) < 0.6 ? -0.9 : 0 }) });
    E(bon, 'bonnet', [-1.8, 0, 54.4], [4.6, 4.9, 4.6], 0.8);
    const lipOf = (a: number, f: number, r: number): V3 => H.to(h(f + 1.2 * Math.max(0, Math.sin(a)), Math.cos(a) * r, 53 + Math.sin(a) * r));
    for (let i = 0; i < 9; i++) { const a = (-28 + (236 * i) / 9) * D, b = (-28 + (236 * (i + 1)) / 9) * D; g.tri(bon, 'brim', lipOf(a, 0, 4.7), lipOf(b, 0, 4.7), lipOf(b, 4.6, 6.6), 0.5, 0.3); g.tri(bon, 'brim', lipOf(a, 0, 4.7), lipOf(b, 4.6, 6.6), lipOf(a, 4.6, 6.6), 0.5, 0.3); }
    skirt(g, bon, 'curtain', { top: H.to(h(-3, 0, 51.6)), tx: H.way([3, 0, 0]), ty: H.way([0, 4.4, 0]), foot: add(J.chest.to([-3.4, 0, 43]), [Q.trail[0] * 0.3, Q.trail[1] * 0.3, 0]), rx: 4.4, ry: 7, long: 7, n: 5, push: [], fwd: H.way([1, 0, 0]), whip: 0, ragged: 0.8, seed: 3, thick: 0.5, skip: (a) => Math.cos(a) > 0.1 });
  } else if (who === 'patient') {
    // (his head shaved for the ward some weeks ago: what has grown again stands off it, thin; old scars of the leads at the temple)
    E(hair, 'fringe', [-1.9, 0, 52.4], [3.5, 4.25, 2.6], 0.5);
    for (const y of [1, -1]) { Co(hair, 'fringe', [-2.4, y * 3.4, 53], [-4.4, y * 5.0, 51], 1.3, 0.3, 0.6); Co(hair, 'fringe', [-4, y * 1.6, 52.4], [-6, y * 2.4, 49.6], 1.2, 0.3, 0.6); }
  } else if (who === 'patientw') {
    // (her hair down, long, in strands, out of a turn of bandage)
    E(hair, 'hair', [-1.2, 0, 54.6], [4.5, 4.4, 4.2], 0.6);
    E(gag, 'bind', [-0.4, 0, 55.8], [4.9, 4.55, 1.4], 0.3);
    for (const [y, f, l] of [[3.9, 1.4, 13], [-3.9, 1.2, 15], [3.2, -2.6, 18], [-3, -2.8, 17], [0.4, -4.2, 20]] as const) {
      const a = H.to(h(f, y, 54));
      const b = add(H.to(h(f - 0.6, y * 1.12, 47.4)), [Q.trail[0] * 0.15, Q.trail[1] * 0.15, 0]);
      const c = add(b, [Q.trail[0] * 0.8 - 1.4, Q.trail[1] * 0.7, -(l - 7)]);
      g.rod(hair, 'lock' + y, [a, b, [c[0], c[1], Math.max(1, Q.dead > 0.5 || Q.bed ? Math.max(c[2], b[2] - 2.4) : c[2])]], [1.9, 1.7, 0.5], 0.8);
    }
  } else if (scribe) {
    // THE COWL: round, close, its crown low (no point); its mouth wide, so that the mask is in the light
    E(main, 'cowl', [-1.6, 0, 53], [5.6, 5.5, 5.8], 1.4);
    Co(main, 'cowl', [-2, 0, 47.4], [-1.4, 0, 51], 5.4, 5.0, 1.6);
    E(main, 'cowl', [5.4, 0, 52.2], [5.8, 4.9, 5.7], 0, true);
    const lip = (a: number): V3 => [1.5 + 0.8 * Math.abs(Math.sin(a)), Math.cos(a) * 4.9, 52.2 + Math.sin(a) * 5.5];
    for (let i = 0; i < 12; i++) Co(main, 'lip', lip((i / 12) * TAU), lip(((i + 1) / 12) * TAU), 0.95, 0.95, 0.5);
    if (Q.mask < 2) {
      E(inside, 'dark', [-0.8, 0, 52], [3.2, 4.4, 5.2], 0);
      // THE MASK: white, broad at the brow and cut off square under the cheeks; a ridge for a nose; no mouth. Ink has run down it from one eye
      const mk = st('mask', { least: 0.5, hollow: 0.1 });
      E(mk, 'mask', [1.5, 0, 53], [3.3, 4.0, 4.2], 0.6);
      E(mk, 'mask', [1.7, 0, 49.8], [3.0, 3.1, 2.9], 1.6);
      Co(mk, 'mask', [4.5, 0, 54.2], [5.1, 0, 50.8], 0.6, 0.9, 0.5);
      for (const s of [1, -1]) Co(mk, 'mask', [4.3, s * 0.8, 55.2], [3.2, s * 3.4, 55.6], 0.7, 0.7, 0.3);
    }
  }
  // ------------------------------------------------------------------ WHAT HE HOLDS
  if (Q.tool && field) sickle(g, { wood, iron, edge: st('iron', { least: 0.86 }) }, J.arm.R.fist, Q.tool, Q.flat);
  if (Q.tool && scribe) quill(g, { shaft: st('sack'), vane: st('linen', { least: 0.6, hollow: 0.05 }), ink: inked }, J.arm.R.fist, Q.tool, Q.flat);

  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5 });
  // ------------------------------------------------------------------ THE FACE, laid on
  const eyes: [number, number][] = [];
  const fw = H.way([1, 0, 0]);
  const see = dot3(own, add(mul(g.F, fw[0]), add(mul(g.L, fw[1]), [0, 0, fw[2]])));
  const X = (p: V3): readonly [number, number, number] => lit.at(g.W(H.to(h(...p))));
  const mth = X([4.6, 0, 49.4]);
  if (see > 0.08) {
    const right = X([5, 0, 52])[0] >= X([0, 0, 52])[0];
    for (const s of [1, -1]) {
      const p = g.W(H.to(scribe && Q.mask < 2 ? h(4.7, s * 1.9, 53.2) : h(3.95, s * 1.85, 53)));
      const q = lit.at(p);
      const near = (s === 1) === (X([4, 1.85, 53])[0] > X([4, -1.85, 53])[0]) ? right : !right;
      void near;
      if (scribe && Q.mask < 2) lay(lit, p, ['kkk', 'pek'], { k: '#120a24', p: Q.dead > 0.5 ? '#120a24' : '#ff4f8a', e: Q.dead > 0.5 ? '#4e4470' : '#ffc8d4' }, 2.6);
      else if (Q.eyes < 0.3) lay(lit, p, ['...', 'kkk'], { k: '#3a2348' }, 2.2);
      // (wide open: a dark hollow, the white of the eye, a pin of the enemy's pink in it)
      else lay(lit, p, right ? ['kkk', 'kwp', 'kww'] : ['kkk', 'pwk', 'wwk'], { k: Q.dead > 0.5 ? '#4a3050' : '#1c1030', w: Q.dead > 0.5 ? '#cbb8b4' : '#ffffff', p: Q.dead > 0.5 ? '#5a4460' : '#e8306c' }, 2.2);
      if (Q.eyes > 0.3 && Q.dead < 0.5) eyes.push([q[0], q[1]]);
    }
    if (!scribe && Q.gag < 0.5) lay(lit, g.W(H.to(h(4.7, 0, 48.9 - Q.jaw * 0.6))), Q.jaw > 0.6 ? ['.kk.', 'kddk', 'kddk', '.kk.'] : Q.jaw > 0.25 ? ['kkk', 'kdk'] : ['kkk'], { k: '#3a1838', d: '#160818' }, 2.6);
    if (scribe && Q.mask < 2) {
      lay(lit, g.W(H.to(h(4.5, 1.9, 50.8))), ['k', 'k', 'k', '.', 'k'], { k: '#1a1430' }, 2.6);
      if (Q.mask > 0) lay(lit, g.W(H.to(h(4.4, 0, 53.2))), ['k....', '.k...', '.kk..', '..k..', '.k.k.', '.k..k', 'k....', 'k....'].slice(0, 2 + Math.round(6 * Math.min(1, Q.mask))), { k: '#100a20' }, 3);
    }
  }
  if (sick && dot3(own, add(mul(g.F, J.chest.way([1, 0, 0])[0]), add(mul(g.L, J.chest.way([1, 0, 0])[1]), [0, 0, J.chest.way([1, 0, 0])[2]]))) > 0.35) lay(lit, g.W(J.chest.to([5.4, 3.4, 42.4])), ['k.kk', 'k..k', 'k.kk', 'k.k.', 'k.kk'], { k: '#2a2048' }, 1.6);
  if (Q.spill > 0) {
    // (INK THROWN: off the quill's end, a torn arc of drops, the great ones first)
    const nib = lit.at(g.W(add(J.arm.R.fist, mul(norm(Q.tool ?? [1, 0, 0]), 24))));
    const f = lit.at(g.W([20, 0, 0])), o = lit.at(g.W([0, 0, 0]));
    const vx = (f[0] - o[0]) / 20, vy = (f[1] - o[1]) / 20;
    for (let i = 0; i < 15; i++) {
      const k = Q.spill * (6 + 22 * (i / 15)) + hash(i, 1, 77) * 3;
      const x = Math.round(nib[0] + vx * k + (hash(i, 2, 77) - 0.5) * 5), y = Math.round(nib[1] + vy * k - 7 * Math.sin((i / 15) * 2.4) + (hash(i, 3, 77) - 0.5) * 5);
      const r = i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
        if (Math.abs(a) + Math.abs(b) > r + 0.5 || x + a < 0 || y + b < 0 || x + a >= C.w || y + b >= C.h) continue;
        const c = rgb(a === -r || b === -r ? T.ink[4] : T.ink[1]);
        lit.px.d.set([c[0], c[1], c[2], 255], ((y + b) * C.w + x + a) * 4);
      }
    }
  }
  if (Q.hush > 0.05) {
    // (bound, it leaks out at the cloth's edge under the far cheek; free, it goes out of the mouth, and never over the eyes)
    const sd = X([5, 0, 52])[0] >= X([0, 0, 52])[0] ? 1 : -1;
    const bound = Q.gag > 0.5 && !scribe;
    hushOut(lit, mth[0] + sd * (bound ? 4 : 1.5), mth[1] + (bound ? 1 : 0), mth[2] + (see > 0 ? 6 : -4), Q.hush, bound && Q.way[1] < -0.8 ? [sd * 0.55, -0.85] : Q.way, Q.flick, seed);
  }
  void len3;
  return { px: lit.px, lit, J, eyes, mouth: [mth[0], mth[1]] };
}
