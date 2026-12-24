// FLOOR 17'S MASKED DANCERS ANEW. Behind the game's DANCERS_ANEW, off (godot/scripts/dancers_anew.gd); nothing of the game imports this but its
// bake and its pictures (tools/godot_bake_dancers.ts, tools/dancers_look.ts). Built, lit and moved as the palace's small ones are (art/palace_folk.ts).
//
// WHO THEY ARE is as it was (art/masque_dancers.ts, his picks of 29 and 30 Oct): the Prince's guests, waltzing in pairs, a lady and a gentleman in
// their room's colour, white porcelain masks, white gloves; whirling when they come. NEW: the masks are great HEADDRESSES, and by them each is known as a black
// shape: THE HARE (a lady as wide as a table in her hoops, two long ears, one of them bent), THE HERON (a thin gentleman, a beak as long as his
// forearm, a swept crest, coat-tails to his heels), THE MOON (a lady narrow as a candle, a train, sleeves to the floor, her face in the bowl of a great crescent), THE BULL
// (a broad gentleman, horns wider than his shoulders). Hare dances with heron, moon with bull.
import { D, TAU, clamp01, dot3, jointsOf, lerp, lerp3, mod, seg } from './desert_kit';
import type { Canvas, Frame, Joints, Seg } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin, skirt } from './cult_anew';
import { FOLK_FRAME, REST, enlist, hushOut } from './city_folk';
import type { CityPose } from './city_folk';
import type { Px } from '../engine/px';

export const DANCERS = ['hare', 'heron', 'moon', 'bull'] as const;
export type Dancer = (typeof DANCERS)[number];
export const isLady = (w: Dancer): boolean => w === 'hare' || w === 'moon';
export const PARTNER: Record<Dancer, Dancer> = { hare: 'heron', heron: 'hare', moon: 'bull', bull: 'moon' };
export const DANCE_CANVAS: Canvas = { w: 420, h: 330, ax: 210, ay: 215 };

/** THE STUFFS, seven tones each, dark to light; the rooms' colours muted, as old silk is by candles. */
export const DT = {
  // (the seven rooms', but the black: which of them is worn is said by the list of colours only)
  blue: ['#0e1030', '#1b2350', '#2f3f74', '#4c6394', '#7389b0', '#a2b4cc', '#d8e2ec'],
  purple: ['#130c2c', '#271a48', '#413064', '#604c82', '#8670a0', '#b09cc0', '#dccfe2'],
  green: ['#0d1430', '#172c42', '#294a50', '#456a5c', '#6d8e70', '#9db492', '#d4dfc4'],
  orange: ['#1c0e2c', '#3c1c3a', '#673640', '#925644', '#b67e56', '#d4aa7c', '#f0d8b2'],
  white: ['#1c1a3a', '#37355a', '#5c5a7c', '#8785a0', '#b0aebe', '#d5d2d6', '#f6f3ee'],
  violet: ['#180a2c', '#321646', '#54285e', '#7a4478', '#a06a94', '#c49ab4', '#e6cfda'],
  ivory: ['#241d3e', '#453c5e', '#73687e', '#a3989c', '#cabfb4', '#e6ddcc', '#fbf6e8'],
  // (trimmings: the ribbon, the mask's painted brow and horns, the hair: other stuffs in other lists of colours)
  trim: ['#130b26', '#281a3c', '#4a3654', '#75596a', '#a08478', '#c8b092', '#ecdcb8'],
  trim2: ['#0c1030', '#1a244c', '#33446a', '#566c88', '#8296a6', '#b2c2c6', '#e2eae6'],
  trim3: ['#180a26', '#34163a', '#5a2c4a', '#844c5a', '#ab7870', '#d0a892', '#f0d8c0'],
  porcelain: ['#383456', '#5e5a7c', '#8c88a4', '#b9b5c4', '#dcd8da', '#f1eeea', '#ffffff'],
  hair: ['#120a20', '#241632', '#3e2a42', '#5e4450', '#82645e', '#a88a74', '#d2ba98'],
  hair2: ['#100e28', '#222040', '#3e3c60', '#605e80', '#8a88a2', '#b6b4c4', '#e4e2e6'],
  hair3: ['#0a0818', '#151024', '#251c38', '#3a2e4e', '#564868', '#7c6e8c', '#aea4b8'],
  skin: ['#1d1236', '#3f2a50', '#705065', '#a5857f', '#d0b3a0', '#ead6c0', '#fdf3e2'],
  shoe: ['#08071a', '#121028', '#1f1b3e', '#322d58', '#504a78', '#7e78a2', '#c0bcd6'],
  dark: ['#060410', '#0b0818', '#130e24', '#1c1532', '#281f42', '#382c56', '#4e4070'],
} as const;
export type DTone = keyof typeof DT;
const ROOM: readonly DTone[] = ['blue', 'purple', 'green', 'orange', 'white', 'violet'];
/** THE GAME'S FORMS (0 to 11: a room's lady, then its gentleman) -> whose body, and which of his lists of colours: three to a form. */
export const bodyOfForm = (form: number): { who: Dancer; room: number } => { const r = form >> 1; return { who: form % 2 === 0 ? (r % 2 ? 'moon' : 'hare') : (r % 2 ? 'bull' : 'heron'), room: r }; };
/** His lists of colours: room by room (the hare and heron dance in rooms 0, 2, 4, the moon and bull in 1, 3, 5), three in each. */
export const DANCE_COLOURS = (who: Dancer): readonly Partial<Record<DTone, DTone>>[] => {
  const rooms = who === 'hare' || who === 'heron' ? [0, 2, 4] : [1, 3, 5];
  return rooms.flatMap((r) => [{ blue: ROOM[r] }, { blue: ROOM[r], trim: 'trim2', hair: 'hair2' }, { blue: ROOM[r], trim: 'trim3', hair: 'hair3' }] as Partial<Record<DTone, DTone>>[]);
};

export interface DancePose extends CityPose {
  /** All of him turned to his left (degrees), and moved from his own spot, on the floor. */
  turn: number;
  at: V3;
  /** The skirt or the tails flung out by the turning: 0 hanging, 1 flat out. */
  flare: number;
  /** The mask: 0 on his face, 1 off it: where it is then (its middle), leant, rolled, turned. */
  off: number;
  loose: V3;
  looseAt: V3;
}
interface Build { wide: number; deep: number; size: number; long: number; rx: number; ry: number; tall: number }
export const DBUILD: Record<Dancer, Build> = {
  hare: { wide: 0.84, deep: 0.86, size: 1.06, long: 30.4, rx: 11.5, ry: 20, tall: 0 },
  heron: { wide: 0.96, deep: 0.88, size: 1.12, long: 25, rx: 8.4, ry: 8.6, tall: 0 },
  moon: { wide: 0.86, deep: 0.86, size: 1.08, long: 30.6, rx: 9.4, ry: 9.6, tall: 0 },
  bull: { wide: 1.36, deep: 1.2, size: 1.08, long: 17, rx: 12, ry: 12.6, tall: 0 },
};
export const dframe = (w: Dancer): Frame => ({ ...FOLK_FRAME, shoulder: [0, 7 * DBUILD[w].wide, 44], hipOut: DBUILD[w].wide > 1.1 ? 4 : 3 });
const DREST: Record<Dancer, DancePose> = (() => {
  const base: DancePose = { ...REST.porter, turn: 0, at: [0, 0, 0], flare: 0, off: 0, loose: [0, 0, 0], looseAt: [0, 0, 0], gag: 1, tool: null, eyes: 1, hush: 0, elbowR: [-0.5, -0.9, 0], elbowL: [-0.5, 0.9, 0] };
  return {
    // (each stands as one stands who has just been bowed to)
    hare: { ...base, hip: [0, 0, 0], hips: [0, 0, 0], chest: [-4, 0, -8], head: [2, 0, 4], footR: [-2, -3.4, 2.2], footL: [3, 3.4, 2.2], handR: [9, -21, 34], handL: [10, 21, 36], openR: 0.7, openL: 0.7 },
    heron: { ...base, hip: [-0.6, 0, -0.4], hips: [0, 0, -14], chest: [-5, 0, -8], head: [6, 0, 16], footR: [-5, -3, 2.2], footL: [7, 3, 2.2], handR: [11, -7, 46], handL: [-7, 9, 31], openR: 0.3, elbowR: [-0.4, -1, -0.4], openL: 0.2, elbowL: [-0.5, 1, 0.2] },
    moon: { ...base, hip: [0, 0, 0], hips: [-2, 0, 0], chest: [-6, 0, 6], head: [4, 0, -4], footR: [-1, -3, 2.2], footL: [2, 3, 2.2], handR: [13, -11, 37], handL: [6, 19, 43], openR: 0.6, openL: 0.8 },
    bull: { ...base, hip: [0, 0, -1], hips: [0, 0, 8], chest: [-2, 0, 6], head: [8, 0, -10], footR: [-4, -6.6, 2.2], footL: [5, 6.4, 2.2], handR: [13, -8, 43], handL: [10, 23, 53], openR: 0, openL: 0.8, elbowR: [-0.4, -1, -0.3] },
  };
})();
for (const w of DANCERS) enlist(w, dframe(w), DREST[w]);
export const drest = (w: Dancer): DancePose => DREST[w];

export interface Danced { px: Px; lit: Lit; J: Joints; eyes: readonly (readonly [number, number])[] }
/** Where a point of the floor (`f` before him, `l` to his left, as `yaw` stands) is on the picture, from his spot, in dots. */
export const onFloor = (yaw: number, size: number, f: number, l: number): readonly [number, number] => {
  const a = yaw * D, x = Math.cos(a) * f - Math.sin(a) * l, y = Math.sin(a) * f + Math.cos(a) * l;
  const wx = (x + y) * Math.SQRT1_2, wy = (-x + y) * Math.SQRT1_2, k = size / 0.8660254;
  return [(wx + wy) * Math.SQRT1_2 * k, (wx - wy) * Math.SQRT1_2 * 0.5 * k];
};

export function paintDancer(who: Dancer, yaw0: number, Q: DancePose, C0: Canvas = DANCE_CANVAS): Danced {
  const K = DBUILD[who];
  const o = onFloor(yaw0, K.size, Q.at[0], Q.at[1]);
  const C: Canvas = { ...C0, ax: C0.ax + Math.round(o[0]), ay: C0.ay + Math.round(o[1] - (Q.at[2] * K.size)) };
  const yaw = yaw0 + Q.turn;
  const { fig: g, stuff, of } = begin(yaw);
  const B = dframe(who);
  const W = K.wide, De = K.deep;
  const lady = isLady(who);
  const seed = DANCERS.indexOf(who) * 9 + 4;
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const J = jointsOf(B, Q);
  const st = (t: DTone, more: Partial<Stuff> = {}): number => of({ tones: DT[t], hollow: 0.18, ...more });
  // (silk breaks its light in long folds)
  const silk = st('blue', { hollow: 0.22, shine: 0.3, at: (_p, n) => ({ d: Math.abs(n[2]) < 0.4 && mod(Math.atan2(n[1], n[0]) * 3.2, 1.6) < 0.24 ? 0.9 : 0 }) });
  const coat = st('blue', { hollow: 0.22 });
  const ivory = st('ivory', { hollow: 0.2, least: 0.16 });
  const trim = st('trim', { least: 0.3 });
  const glove = st('ivory', { least: 0.5 });
  const hose = st('ivory', { least: 0.22 });
  const shoe = st('shoe', { shine: 0.5 });
  const hair = st('hair');
  const skin = st('skin', { least: 0.5, hollow: 0.08 });
  const porc = st('porcelain', { least: 0.6, hollow: 0.1, shine: 0.3 });
  const inner = st('dark');
  const bone = st('ivory', { least: 0.5, shine: 0.3 });
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const belt0 = J.hips.to([0, 0, 31.5]);
  const belt: V3 = [belt0[0], belt0[1], Math.max(3.6, belt0[2])];
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const under = lady && belt[2] < 13 && Math.hypot(feet[0] - belt[0], feet[1] - belt[1]) > 15;
  // ------------------------------------------------------------------ LEGS AND FEET
  for (const s of ['R', 'L'] as const) {
    if (under) break;
    const l = J.leg[s];
    const out = l.out * D, up = l.toe * D;
    const toe: V3 = [Math.cos(out), Math.sin(out), 0];
    const lie = clamp01((9 - Math.abs(l.knee[2] - l.ankle[2])) / 7) * (Q.dead > 0.5 ? 1 : 0);
    const upw: V3 = lie > 0.4 ? norm(add([0, 0, l.toe > 90 ? -1 : 1], mul(norm(sub(l.ankle, l.knee)), 0.35))) : [0, 0, 0];
    const heel = lie > 0.4 ? add(l.ankle, mul(upw, -1.4)) : add(l.ankle, [-toe[0] * 1.6 * Math.cos(up), -toe[1] * 1.6 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = lie > 0.4 ? add(l.ankle, mul(upw, 4)) : add(l.ankle, [toe[0] * 4.2 * Math.cos(up), toe[1] * 4.2 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = lie > 0.4 ? add(l.ankle, mul(upw, 5.6)) : add(ball, [toe[0] * 1.9, toe[1] * 1.9, -0.1]);
    const fat = who === 'bull' ? 1.3 : lady ? 1 : 1.12;
    if (!lady) {
      // (breeches to the knee, tied there; white stockings)
      g.cone(coat, 'breech' + s, l.hip, l.knee, 3.8 * De, 2.9 * fat, 1);
      g.ellOn(coat, 'breech' + s, l.knee, [2.9 * fat, 0, 0], [0, 2.9 * fat, 0], [0, 0, 2.4], 0.8);
      g.cone(trim, 'garter' + s, lerp3(l.knee, l.ankle, 0.13), lerp3(l.knee, l.ankle, 0.22), 2.75 * fat, 2.6 * fat, 0.1);
    }
    const calf = lerp3(l.knee, l.ankle, 0.4);
    g.cone(hose, 'leg' + s, lerp3(l.knee, l.ankle, lady ? 0 : 0.18), calf, 2.1 * fat, 2.5 * fat, 0.8);
    g.cone(hose, 'leg' + s, calf, l.ankle, 2.5 * fat, 1.4 * fat, 0.8);
    g.cone(shoe, 'foot' + s, l.ankle, heel, 1.6 * fat, 1.4 * fat, 0.8); g.cone(shoe, 'foot' + s, heel, ball, 1.4 * fat, 1.8 * fat, 0.8); g.cone(shoe, 'foot' + s, ball, tip, 1.7 * fat, 1.1 * fat, 0.5);
    if (!lady) g.ellOn(porc, 'buckle' + s, add(lerp3(l.ankle, ball, 0.55), [0, 0, 1.8]), mul(toe, 0.9), [-toe[1] * 1.3, toe[0] * 1.3, 0], [0, 0, 0.8], 0);
  }
  // ------------------------------------------------------------------ THE GOWN, THE COAT'S SKIRTS
  const { long } = K;
  const drop = Math.max(1, belt[2]);
  const full = long > 28;
  const spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2));
  const ld = sub(feet, belt);
  const lying = clamp01((Math.hypot(ld[0], ld[1]) - 11) / 12) * clamp01((19 - drop) / 8);
  const legs = (['R', 'L'] as const).flatMap((s) => { const l = J.leg[s]; const r = [{ p: l.knee, r: 4.2 * De }]; if (full) r.push({ p: lerp3(l.knee, l.ankle, 0.8), r: 3.4 }); if (lying > 0.3) { for (const k of [0.4, 0.7]) r.push({ p: lerp3(l.hip, l.knee, k), r: 5.2 }); for (const k of [0.3, 0.6, 0.9]) r.push({ p: lerp3(l.knee, l.ankle, k), r: 4.2 }); } return r; });
  const fl = Q.flare;
  const hang: V3 = add(lerp3(feet, belt, 0.32 * (1 - lying) + (under ? 0.2 : 0)), [Q.trail[0], Q.trail[1], 0]);
  const hem = Math.max(0.6, lerp(belt[2] - long, feet[2] - 1.6, lying) + Q.lift + fl * long * 0.42);
  const foot: V3 = [hang[0], hang[1], hem];
  const grow = spare * 0.2 + Q.lift * 0.3 + fl * 13;
  if (lady) {
    const open = (a: number): boolean => Math.cos(a) > (who === 'hare' ? 0.8 : 0.72);
    skirt(g, ivory, 'petti', { top: belt, tx: mul(hx, 4.6 * De), ty: mul(hy, 5), foot, rx: K.rx - 1.6 + grow * 0.86, ry: K.ry * 0.86 + grow * 0.8, long: long - 0.6, n: 7, push: legs, fwd: hx, whip: Q.whip * 0.8, seed: seed + 2, ragged: 0.3, thick: 0.6, bulge: 1.4, skip: (a) => Math.cos(a) < 0.35 });
    skirt(g, silk, 'skirt', { top: belt, tx: mul(hx, 5 * De), ty: mul(hy, who === 'hare' ? 11 : 5.8), foot, rx: K.rx + grow, ry: K.ry + grow, long, n: 8, push: legs, fwd: hx, whip: Q.whip, seed, ragged: 0.7, thick: 0.7, bulge: who === 'hare' ? 2.6 : 1.2, back: who === 'moon' ? 15 * (1 - fl * 0.4) : 2, flat: clamp01((spare - 14) / 10), skip: open });
    // (a band of trimming round the hem, seen as she turns)
    if (who === 'hare') for (const s of [1, -1]) g.ell(silk, 'puff' + s, [-0.6, s * 11, 28.4], [5.6, 6.2, 4.4], 1.6, undefined, J.hips);
  } else {
    // (the coat: open before on the breeches; the heron's two long tails, the bull's full round skirts)
    skirt(g, coat, 'tails', { top: belt, tx: mul(hx, 5.2 * De), ty: mul(hy, 6 * W), foot: [foot[0] - (who === 'heron' ? 3 : 0), foot[1], hem], rx: K.rx + grow * 0.9, ry: K.ry + grow * 0.9, long, n: 7, push: legs, fwd: hx, whip: Q.whip, seed, ragged: who === 'heron' ? 1.6 : 0.6, thick: 0.75, back: who === 'heron' ? 6 : 1, bulge: who === 'bull' ? 1.6 : 0,
      skip: (a) => (who === 'heron' ? Math.cos(a) > 0.05 || Math.abs(Math.sin(a)) < 0.2 : Math.cos(a) > 0.62) });
    skirt(g, ivory, 'lining', { top: belt, tx: mul(hx, 4.8 * De), ty: mul(hy, 5.6 * W), foot: [foot[0] - (who === 'heron' ? 2.4 : 0), foot[1], hem + 0.4], rx: K.rx - 1.2 + grow * 0.86, ry: K.ry - 1.4 + grow * 0.86, long: long - 0.6, n: 7, push: legs, fwd: hx, whip: Q.whip, seed, ragged: 0.6, thick: 0.4, back: who === 'heron' ? 5 : 0.6,
      skip: (a) => (who === 'heron' ? Math.cos(a) > 0.05 || Math.abs(Math.sin(a)) < 0.2 : Math.cos(a) > 0.62) });
  }
  // ------------------------------------------------------------------ THE TRUNK
  const bod = lady ? silk : coat;
  g.ell(bod, 'body', [0, 0, 31], [(lady ? 4.2 : 5.2) * De, (lady ? 4.6 : 5.8) * W, 3.6], 1.4, 'trunk', J.hips);
  g.cone(bod, 'body', [-0.4, 0, 32], [-0.4, 0, 39], (lady ? 4.0 : 5.0) * De, 5.4 * De, 1.6, 'trunk', J.waist);
  g.ell(bod, 'body', [-1.0, 0, 41], [5.4 * De, 7.2 * W, 5.8], 2, 'trunk', J.chest);
  for (const s of [1, -1]) g.cone(bod, 'body', [-0.4, s * 2, 45.6], [-0.2, s * 7 * W, 44], 2.6, 3.0, 1.6, 'trunk', J.chest);
  if (who === 'bull') g.ell(ivory, 'vest', [3.6, 0, 35], [5.6, 6.0, 6.2], 1, 'trunk', J.waist);
  if (lady) {
    for (const s of [1, -1]) g.ell(bod, 'body', [3.4, s * 2.6, 40], [2.7, 2.6, 2.7], 1.4, 'trunk', J.chest);
    // (the long pale stomacher, laced)
    g.tri(ivory, 'stomach', [5.5 * De, -3.6, 45], [5.5 * De, 3.6, 45], [7.0 * De, 0, 28], 0.9, 0.2, undefined, J.chest);
    for (let i = 0; i < 3; i++) g.ell(trim, 'bow' + i, [7.2 * De - 0.1 * i, 0, 43 - i * 4], [0.8, 2.1 - i * 0.4, 0.8], 0, undefined, J.chest);
    g.ell(skin, 'throat', [0.6, 0, 46.4], [4, 4.8, 1.6], 0.4, undefined, J.chest);
  } else {
    // (ivory waistcoat and a fall of white at the throat between the coat's edges)
    if (who === 'heron') g.tri(ivory, 'vest', [5.8 * De, -3.2, 46], [5.8 * De, 3.2, 46], [6.6 * De, 0, 31], 0.9, 0.2, undefined, J.chest);
    for (const s of [1, -1]) g.cone(coat, 'edge' + s, [5.0 * De, s * 3.8, 46.4], [5.6 * De, s * (who === 'bull' ? 5.6 : 2.8), 33], 1.4, 1.1, 0.4, undefined, J.chest);
    for (let i = 0; i < 3; i++) g.ell(porc, 'jabot' + i, [6.0 * De + 0.4 * i, 0, 45 - i * 2.5], [1.4, 2.8 - 0.5 * i, 2.0], 0.4, undefined, J.chest);
    if (who === 'bull') for (let i = 0; i < 3; i++) g.ell(trim, 'button' + i, [9.0, 0.2, 38.4 - i * 3], [0.8, 0.9, 0.9], 0, undefined, J.waist);
  }
    // ------------------------------------------------------------------ THE ARMS
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4));
    const w1 = who === 'bull' ? 1.3 : lady ? 0.86 : 1;
    g.cone(bod, 'arm' + s, top, elbow, 3.3 * w1, 2.7 * w1, 1.2);
    if (who === 'hare') g.ellOn(bod, 'puffa' + s, lerp3(top, elbow, 0.24), [4.4, 0, 0], [0, 4.4, 0], [0, 0, 4.2], 0.8);
    if (lady) {
      g.cone(glove, 'fore' + s, elbow, wrist, 2.0, 1.4, 0.6);
      if (who === 'hare') g.cone(ivory, 'cuff' + s, lerp3(elbow, wrist, -0.12), lerp3(elbow, wrist, 0.34), 2.6, 4.2, 0);
      else {
        // THE MOON'S SLEEVES: from the elbow they hang open, nearly to the floor, and fly as she turns
        const fall = 21, sw: V3 = [Q.trail[0] * 1.1, Q.trail[1] * 1.1, 0];
        const side = s === 'L' ? 1 : -1;
        const a = lerp3(top, elbow, 0.8), b = lerp3(elbow, wrist, 0.5);
        const dn = (p: V3, k: number): V3 => { const u = fl; const q = add(p, add(mul(sw, k), [-3 * k, side * (2 + 15 * u) * k, -fall * k * (1 - 0.72 * u)])); return [q[0], q[1], Math.max(1, q[2])]; };
        for (const [m, off] of [[silk, 0], [ivory, 1]] as const) {
          const e = mul([-(fa[1]), fa[0], 0] as V3, off * 0.9 * -side);
          const p = [a, b, dn(b, 0.56), dn(a, 0.6), dn(lerp3(a, b, 0.4), 1)].map((q) => add(q, e));
          g.tri(m, 'sleeve' + s + off, p[0], p[1], p[2], 0.5, 0.2); g.tri(m, 'sleeve' + s + off, p[0], p[2], p[3], 0.5, 0.2); g.tri(m, 'sleeve' + s + off, p[3], p[2], p[4], 0.5, 0.2);
        }
      }
    } else {
      g.cone(bod, 'arm' + s, elbow, lerp3(elbow, wrist, 0.8), 2.7 * w1, 2.3 * w1, 1);
      // (deep turned-back cuffs in the ribbon's colour, a fall of lace)
      g.cone(trim, 'cuff' + s, lerp3(elbow, wrist, 0.36), lerp3(elbow, wrist, 0.82), 3.0 * w1, 3.7 * w1, 0);
      g.cone(ivory, 'lace' + s, lerp3(elbow, wrist, 0.78), lerp3(elbow, wrist, 1.02), 2.2 * w1, 2.8 * w1, 0);
    }
    const hk = who === 'bull' ? 1.2 : lady ? 0.88 : 1;
    const open = s === 'L' ? Q.openL : Q.openR, side = s === 'L' ? 1 : -1;
    const pal = norm(sub([0.2, 0, -1], mul(fa, dot3([0.2, 0, -1], fa))), [0, 0, -1]);
    const sd = norm(cross(pal, fa));
    g.cone(glove, 'hand' + s, wrist, fist, 1.4 * hk, 1.6 * hk, 0.6);
    g.ellOn(glove, 'hand' + s, add(fist, mul(fa, 0.6)), mul(fa, 2.4 * hk), mul(sd, 2.1 * hk), mul(pal, 1.1 * hk), 0.5);
    for (let i = 0; i < 4; i++) {
      const q = i - 1.5;
      const a = add(fist, add(mul(fa, 2.2 * hk), mul(sd, q * 1.15 * hk)));
      const b = add(a, add(mul(fa, lerp(1, 3, open) * hk), add(mul(sd, q * 0.5 * hk * open), mul(pal, lerp(1.6, -0.5, open)))));
      const c = add(b, add(mul(fa, lerp(-1.4, 1.5, open) * hk), mul(pal, lerp(0.8, 2.0, open))));
      g.cone(glove, 'hand' + s, a, b, 0.82 * hk, 0.7 * hk, 0.25); g.cone(glove, 'hand' + s, b, c, 0.7 * hk, 0.45 * hk, 0.15);
    }
    g.cone(glove, 'hand' + s, add(fist, mul(sd, -side * 1.4 * hk)), add(fist, add(mul(fa, 2.0 * hk), add(mul(sd, -side * (1.4 + 2 * open) * hk), mul(pal, 1.2)))), 0.85 * hk, 0.6 * hk, 0.3);
  }
  // ------------------------------------------------------------------ THE HEAD
  const H = J.head;
  const SZ = 0.9;
  const h = (f: number, l: number, u: number): V3 => [0.8 + (f - 0.8) * SZ, l * SZ, 47.4 + (u - 47.4) * SZ];
  const on = (S: Seg) => ({
    El: (m: number, piece: string, c: V3, r: V3, b = 1): void => g.ell(m, piece, h(...c), [r[0] * SZ, r[1] * SZ, r[2] * SZ], b, undefined, S),
    Rod: (m: number, piece: string, p: readonly V3[], r: readonly number[], b = 0.4): void => { for (let i = 0; i + 1 < p.length; i++) g.cone(m, piece, h(...p[i]), h(...p[i + 1]), r[i] * SZ, r[i + 1] * SZ, b, undefined, S); },
    Tri: (m: number, piece: string, a: V3, b: V3, c: V3, t = 0.6): void => g.tri(m, piece, h(...a), h(...b), h(...c), t, 0.2, undefined, S),
  });
  const Hd = on(H);
  g.cone(skin, 'neck', J.chest.to([0, 0, 44]), H.to([0.4, 0, 49.4]), 2.2, 2.0, 0.6);
  Hd.El(skin, 'face', [-0.4, 0, 53.2], [4.2, 3.6, 4.4], 1); Hd.El(skin, 'face', [1.6, 0, 50.2], [2.8, 2.7, 3.0], 1.4);
  Hd.El(hair, 'hair', [-1.4, 0, 54.6], [4.6, 4.3, 4.2], 0.8);
  if (lady) {
    // (her hair drawn up behind in a roll, a lock let down on her neck)
    Hd.El(hair, 'coil', [-4.4, 0, 57.2], [3.4, 3.6, 3.2], 0.5);
    const a = H.to(h(-4, 1.6, 54));
    g.rod(hair, 'lock', [a, add(a, [-1.4 + Q.trail[0] * 0.2, 1, -6]), add(a, [-1 + Q.trail[0] * 0.6, 1.6 + Q.trail[1] * 0.5, -12])], [1.8, 1.6, 0.5], 0.5);
  } else {
    const a = H.to(h(-4.8, 0, 53));
    g.rod(hair, 'queue', [a, add(a, [-2.4 + Q.trail[0] * 0.3, Q.trail[1] * 0.3, -4.6]), add(a, [-2.8 + Q.trail[0] * 0.8, Q.trail[1] * 0.8, -10])], [1.7, 1.5, 0.5], 0.4);
    g.ellOn(trim, 'ribbon', add(a, [-1, 0, -1.2]), [1.6, 0, 0], [0, 2.6, 0], [0, 0, 1.1], 0.1);
  }
  // THE MASK: in white porcelain, tied on; as he dies it is flung off and rolls away
  const M: Seg = Q.off > 0.5 ? seg([0.8, 0, 52], Q.loose[0], Q.loose[1], Q.loose[2], add(Q.looseAt, [-0.8, 0, -52])) : H;
  const Mk = on(M);
  if (Q.off < 0.5) { Hd.El(trim, 'band', [-0.8, 0, 53.6], [4.9, 4.75, 1.0], 0); for (const s of [1, -1]) { const a = H.to(h(-5.4, s * 0.6, 53.4)); const b = add(a, [-2 + Q.trail[0] * 0.5, s * 2 + Q.trail[1] * 0.5, -5]); if (lady) g.strip(trim, 'tie' + s, [a, b, add(b, [-0.6 + Q.trail[0] * 0.5, s * 0.6 + Q.trail[1] * 0.5, -5])], [1.4, 1.8, 1.8], [0.3, 0.95, 0], 0.4, 1); } }
  const leaf = (piece: string, P: readonly V3[], w: readonly number[], inn: boolean): void => {
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1];
      const L = (p: V3, k: number, f = 0): V3 => [p[0] + f, p[1] + k, p[2]];
      Mk.Tri(porc, piece, L(a, -w[i]), L(a, w[i]), L(b, w[i + 1]), 0.75); Mk.Tri(porc, piece, L(a, -w[i]), L(b, w[i + 1]), L(b, -w[i + 1]), 0.75);
      if (inn) { Mk.Tri(trim, piece + 'in', L(a, -w[i] * 0.46, 1), L(a, w[i] * 0.46, 1), L(b, w[i + 1] * 0.46, 1), 0.4); Mk.Tri(trim, piece + 'in', L(a, -w[i] * 0.46, 1), L(b, w[i + 1] * 0.46, 1), L(b, -w[i + 1] * 0.46, 1), 0.4); }
    }
  };
  if (who === 'hare') {
    Mk.El(porc, 'mask', [1.6, 0, 53.4], [4.0, 4.4, 4.9], 0.8); Mk.El(porc, 'mask', [4.8, 0, 50.8], [4.2, 3.0, 2.8], 1.8);
    // (round cheeks, a small painted nose at the very tip: a hare's, no skull's)
    for (const s of [1, -1]) Mk.El(porc, 'mask', [4.4, s * 2.2, 49.8], [2.6, 1.9, 2.0], 1.2);
    Mk.El(trim, 'nose', [8.9, 0, 51.6], [0.6, 1.0, 0.6], 0);
    leaf('earL', [[-0.4, 2.0, 56.6], [-1.6, 2.9, 62], [-2.6, 4.0, 69], [-3.2, 4.8, 75.6]], [1.5, 2.6, 2.4, 0.3], true);
    leaf('earR', [[-0.4, -2.0, 56.6], [-1.4, -3.4, 62.4], [-1.6, -5.0, 67.6]], [1.5, 2.6, 2.2], true);
    leaf('earRb', [[-1.4, -5.0, 67.6], [-0.4, -8.6, 67.8], [1.2, -12, 63.8]], [2.1, 2.2, 0.4], false);
  } else if (who === 'heron') {
    Mk.El(porc, 'mask', [1.4, 0, 53.6], [4.0, 4.1, 4.5], 0.8);
    Mk.Rod(porc, 'mask', [[4.2, 0, 53.2], [9, 0, 52.2], [15, 0, 50.4], [20.6, 0, 48.2]], [2.5, 1.7, 1.05, 0.3], 0.8);
    Mk.Rod(inner, 'bill', [[4.6, 0, 51.4], [10, 0, 50.4], [17.6, 0, 48.3]], [1.6, 1.0, 0.3], 0.2);
    // (the crest: three long feathers laid back from the brow, black at the tip as a heron's are)
    for (const [y, l, u] of [[0, 21, 9], [1.4, 17, 4.4], [-1.4, 17, 4.8]] as const) {
      const p0: V3 = [0.4, y, 57.6], p1: V3 = [-l * 0.5, y * 1.8, 58 + u * 0.9], p2: V3 = [-l, y * 2.6, 57 + u * 0.8];
      Mk.Tri(porc, 'crest' + y, p0, [p1[0], p1[1], p1[2] + 1.5], [p1[0], p1[1], p1[2] - 1.5], 0.6); Mk.Tri(inner, 'crestb' + y, [p1[0], p1[1], p1[2] + 1.5], [p1[0], p1[1], p1[2] - 1.5], p2, 0.6);
    }
  } else if (who === 'moon') {
    Mk.El(porc, 'mask', [1.8, 0, 53.6], [3.9, 4.0, 4.8], 0.8); Mk.El(porc, 'mask', [2.6, 0, 50], [3.0, 2.6, 2.6], 1.4); Mk.Rod(porc, 'mask', [[5.4, 0, 54], [6.6, 0, 51.4]], [0.6, 0.9], 0.5);
    // THE CRESCENT: her face lies in the bowl of it; its two points come round to her left
    const N = 14, O = (a: number): V3 => [-0.6, Math.cos(a) * 13.4 - 1, 56 + Math.sin(a) * 13.4], I = (a: number): V3 => [-0.6, Math.cos(a) * 10.4 + 2.6, 56.6 + Math.sin(a) * 10.8];
    for (let i = 0; i < N; i++) {
      const a = (34 + (292 * i) / N) * D, b = (34 + (292 * (i + 1)) / N) * D;
      const m = i % 2 ? bone : porc;
      Mk.Tri(m, 'moon', O(a), O(b), I(b), 0.9); Mk.Tri(m, 'moon', O(a), I(b), I(a), 0.9);
      Mk.Rod(trim, 'moonrim', [O(a), O(b)], [0.75, 0.75], 0.1);
    }
  } else {
    Mk.El(porc, 'mask', [1.4, 0, 54], [4.2, 4.9, 4.9], 0.8); Mk.El(porc, 'mask', [5.4, 0, 49.8], [3.9, 3.7, 3.0], 1.6);
    // (a painted forelock between the horns, a ring of the ribbon's colour round the muzzle)
    for (const [y, u] of [[0, 57.6], [1.9, 58.2], [-1.9, 58.2]] as const) Mk.El(trim, 'lock', [3.6, y, u], [2.0, 1.5, 1.9], 0.6);
    Mk.El(trim, 'halter', [4.4, 0, 50.6], [1.0, 4.1, 3.5], 0);
    for (const s of [1, -1]) {
      Mk.El(inner, 'nostril' + s, [9.0, s * 1.6, 50.4], [0.6, 0.7, 0.6], 0);
      Mk.Rod(bone, 'horn' + s, [[0.4, s * 3.6, 57], [0.8, s * 8.4, 58.4], [2, s * 12.4, 61.6], [2.6, s * 13.6, 66.2], [2, s * 12.4, 70]], [2.4, 2.2, 1.7, 1.0, 0.25], 0.5);
      Mk.Tri(porc, 'ear' + s, [-0.6, s * 4, 55], [-1, s * 8.8, 53.8], [-0.4, s * 4.4, 52.4], 0.6);
    }
  }
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5, size: K.size });
  // ------------------------------------------------------------------ THE EYES of the mask, and what is painted on it
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const eyes: [number, number][] = [];
  const fw = M.way([1, 0, 0]), lw = M.way([0, 1, 0]);
  const V = (v: V3): V3 => add(mul(g.F, v[0]), add(mul(g.L, v[1]), [0, 0, v[2]]));
  const see = dot3(own, V(fw));
  const lone = Q.off > 0.5 || Q.dead > 0.5;
  for (const s of [1, -1]) {
    if (see + 0.75 * s * dot3(own, V(lw)) < 0.12) continue;
    const p = g.W(M.to(h(5.2, s * (who === 'bull' ? 2.7 : 2.3), 54.2)));
    const q = lit.at(p);
    const right = (lit.at(g.W(M.to(h(5, 5, 54))))[0] > lit.at(g.W(M.to(h(5, -5, 54))))[0]) === (s === 1);
    if (Q.eyes < 0.3 && !lone) { lay(lit, p, ['kkk'], { k: '#1c1230' }, 2.8); continue; }
    lay(lit, p, right ? ['.kkk', 'kppk', 'kkk.'] : ['kkk.', 'kppk', '.kkk'], { k: '#140c24', p: lone ? '#140c24' : Q.eyes > 1.4 ? '#ff9ec0' : '#ff4f8a' }, 2.8);
    if (!lone) eyes.push([q[0], q[1]]);
  }
  if (Q.off > 0.5) { const f = H.way([1, 0, 0]); if (dot3(own, V(f)) > 0.1) for (const s of [1, -1]) lay(lit, g.W(H.to(h(3.8, s * 1.8, 53))), ['kk'], { k: '#4a3050' }, 2.4); }
  if (Q.hush > 0.05) { const m = lit.at(g.W(H.to(h(5, 0, 50)))); const sd = lit.at(g.W(H.to(h(8, 0, 50))))[0] >= m[0] ? 1 : -1; hushOut(lit, m[0] + sd * 2, m[1], m[2] + 6, Q.hush, [sd * Math.abs(Q.way[0]), Q.way[1]], Q.flick, seed); }
  void TAU;
  return { px: lit.px, lit, J, eyes };
}
