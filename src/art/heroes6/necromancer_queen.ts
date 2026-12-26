// THE NECROMANCER, THE QUEEN: the body the owner picked for her (“6 with 9's head dress”): tall, narrow, dead straight, her chin up. A long smooth black gown in
// a few clean folds down to a closed hem with a thin dark green edge; a corset of pale ribs; a collar of dark green feathers; her hair up under a fan of five
// long bones with a cyan stone at its top; a pale face behind a black half mask; one arm out with the scythe upright like a staff of office, a soul burning in
// the other, open hand. Few large shapes, few tones: the contrast stands between the bone and the black, never inside the gown.
// She is told by the same `Pose` as before (necromancer.ts); her moves are the same moves, held as a queen holds herself (necromancer_queen_moves.ts).
// Lengths: one of them is one dot of the picture, up; x the way she faces, y to her left; her floor point is 0,0,0.
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { CANVAS, LIGHT, REST, SPIN, feather, framed, rimmed, rnd } from './necromancer';
import type { Canvas, Frame, Her, Painted, Pose, ScytheLook } from './necromancer';

// --- HER STUFFS: black (two tones and one cold edge of light), a raven's dark green, bone, a pale skin, cold steel, the friend's light
export const GOWN = ramp7('#06060c', '#0a0a13', '#10101a', '#1a1a28', '#282a3c', '#44506a', '#6a8098');
export const SLEEVE = ramp7('#0a0a14', '#12121e', '#1a1b2a', '#282b3e', '#3a4258', '#566880', '#7890a4');
export const GREEN = ramp7('#0a1520', '#0e2029', '#142f36', '#1c4146', '#285858', '#3e746e', '#64988c');
export const BONE_Q = ramp7('#2c2638', '#4e4656', '#837a80', '#b8aea4', '#dcd4c0', '#f2ecdc', '#fffcf0');
export const PALE = ramp7('#4a4260', '#6e6684', '#948ca8', '#b8b2c8', '#d8d2e0', '#eeeaf2', '#ffffff');
export const STEEL_Q = ramp7('#1c2236', '#303c58', '#54688a', '#829ab6', '#b4c8da', '#e0ecf4', '#ffffff');
export const HAIR_Q = ramp7('#08080f', '#0d0d18', '#141422', '#1e2032', '#2e344c', '#485670', '#6c8098');
export const WOOD = ramp7('#221c2a', '#3c3440', '#625660', '#8c8080', '#b4a8a0', '#d6ccc0', '#efe8dc');
/** THE CROWN'S OWN TONES: the bone's, each of the five bones' shafts a part or so off in its red, so that the bake can tell whose a dot is; and what each becomes when it is lit. */
export const CROWN = [0, 1, 2, 3, 4].map((i) => BONE_Q.map(([x, g, b]) => [x > 128 ? x - 1 - i : x + 1 + i, g, b] as const));
export const CROWN_LIT = [2, 2, 3, 3, 3, 3, 4].map((t) => LIGHT[t]);
/** Mask, lips, the dark of a hollow. */
export const INKS = ramp7('#0a0a14', '#10101c', '#1c1a2a', '#3a2038', '#54304c', '#7c7490', '#9a92ac');

/** HOW SHE STANDS (THE FORWARD RULE: everything goes the way she looks): the scythe upright before her right shoulder, her elbow bent and close, its foot beside
 * the front of her hem, its blade pointing where she looks, edge down, like a beak over whoever stands before her; the soul in her left palm before her breast.
 * (Its haft upright and its blade forward is told as 90 up and rolled 90, so that lowering it forward keeps the blade in the plane of her body.) */
export const QREST: Pose = {
  ...REST, pitch: -1, bend: -2, hp: -2,
  gx: 15.5, gy: -7.5, gz: 42, az: 0, el: 90, roll: 90, hr: 42, hl: 22, on: 0, lx: 10, ly: 5, lz: 40,
};
export interface QueenAround { dead?: number; t?: number; only?: 'scythe' | 'her'; /** How high the soul in her hand burns (1: as it always does; 1.8: one of her dead rises). */ flame?: number; /** Which scythe she holds. */ scythe?: ScytheLook; /** For the bake: every bone of the crown in tones of its own (CROWN), so that one is lit by changing its colours, not its picture. */ marked?: boolean }

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => { const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a)); return z ? add(p, mul(z, e)) : p; };
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);

export const HAFT_Q = 91, HIP_Q = 36, UPPER_Q = 13, FORE_Q = 13;

export function queenBones(p: Pose): Her {
  const pelvis: V3 = [p.px, p.py, HIP_Q + p.pz];
  const hips = framed(p.yaw, p.pitch, p.side), chest = framed(p.yaw + p.twist, p.pitch + p.bend, p.side), mid = framed(p.yaw + p.twist * 0.5, p.pitch + p.bend * 0.5, p.side);
  const waist = add(pelvis, mul(hips[2], 5)), ribs = add(waist, mul(mid[2], 6.8)), neck = add(ribs, mul(chest[2], 5.8));
  const face = framed(p.hy, p.hp + (p.pitch + p.bend) * 0.2, p.side * 0.3);
  const head = sum(neck, mul(chest[2], 3.4), mul(face[2], 3.6), mul(face[0], 0.5));
  const sh = (l: number): V3 => at3(ribs, chest[1], 5.2 * l, chest[2], 3.0);
  const shL = sh(1), shR = sh(-1);
  const way: V3 = [cos(p.el) * cos(p.az), cos(p.el) * sin(p.az), sin(p.el)];
  const Az: V3 = [-sin(p.az), cos(p.az), 0], El: V3 = [-sin(p.el) * cos(p.az), -sin(p.el) * sin(p.az), cos(p.el)];
  const blade = add(mul(Az, cos(p.roll)), mul(El, -sin(p.roll)));
  const haR: V3 = [mix(p.gx, p.gr * cos(p.az - p.off), p.pol) + p.px, mix(p.gy, p.gr * sin(p.az - p.off), p.pol) + p.py, p.gz + p.pz], butt = add(haR, mul(way, -p.hr)), top = add(butt, mul(way, HAFT_Q));
  const onHaft = add(butt, mul(way, p.hl)), free: V3 = [p.lx + p.px, p.ly + p.py, p.lz + p.pz], haL = lerp3(free, onHaft, clamp(p.on));
  let short = 0;
  const elbow = (s: V3, h: V3, l: number): V3 => {
    const d = sub(h, s), n = len(d), r = Math.min(n, UPPER_Q + FORE_Q - 0.05);
    short = Math.max(short, n - r);
    const x = norm(d), pole = sq(sum(mul(chest[1], 0.12 * l), mul(chest[2], -0.95), mul(chest[0], -0.3)), x, chest[1]);
    const a = (UPPER_Q * UPPER_Q - FORE_Q * FORE_Q + r * r) / (2 * r), h2 = Math.sqrt(Math.max(0, UPPER_Q * UPPER_Q - a * a));
    return sum(s, mul(x, a), mul(pole, h2));
  };
  return { hips, chest, face, pelvis, waist, ribs, neck, head, shL, shR, elL: elbow(shL, haL, 1), elR: elbow(shR, haR, -1), haL, haR, way, blade, butt, top, short };
}

export interface Stuffs { gown: number; sleeve: number; green: number; bone: number; skin: number; face: number; steel: number; hair: number; wood: number; light: number; ink: number; rib: number }
export function queenStuffs(b: Solid7): Stuffs {
  return {
    gown: b.stuff({ ramp: GOWN, gain: 1.5, lift: 0.02, steps: [1, 1, 2, 3, 3, 4, 4], whole: 9, takes: 0.45 }),
    sleeve: b.stuff({ ramp: SLEEVE, gain: 1.4, lift: 0.02, steps: [1, 1, 2, 3, 4, 4, 5], whole: 4, takes: 0.4 }),
    green: b.stuff({ ramp: GREEN, gain: 1.3, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 2, takes: 0.35, seam: 0.35 }),
    bone: b.stuff({ ramp: BONE_Q, gain: 1.25, lift: 0.09, steps: [1, 2, 3, 4, 4, 5, 5], whole: 2, takes: 0.2, bold: 1.25 }),
    skin: b.stuff({ ramp: PALE, gain: 1.0, lift: 0.14, least: 2, whole: 2, takes: 0.3, bold: 1.5 }),
    face: b.stuff({ ramp: PALE, gain: 0.9, lift: 0.22, least: 3, steps: [3, 3, 3, 4, 4, 4, 5], whole: 4, takes: 0 }),
    steel: b.stuff({ ramp: STEEL_Q, gain: 1.3, lift: 0.12, steps: [2, 2, 3, 4, 4, 5, 5], whole: 3, takes: 0, bold: 1.5 }),
    hair: b.stuff({ ramp: HAIR_Q, gain: 1.3, lift: 0, steps: [1, 1, 2, 3, 4, 4, 5], whole: 4, takes: 0.1 }),
    wood: b.stuff({ ramp: WOOD, gain: 1.2, lift: 0.1, steps: [1, 2, 2, 3, 4, 5, 5], takes: 0.2, bold: 1.6 }),
    light: b.stuff({ ramp: LIGHT, takes: 0, glows: true, bold: 1.8, paint: (u, _v, t) => Math.round(u) - t }),
    ink: b.stuff({ ramp: INKS, takes: 0, bold: 1.5, paint: (u, _v, t) => Math.round(u) - t }),
    rib: b.stuff({ ramp: BONE_Q, gain: 1.0, lift: 0.24, least: 3, takes: 0, bold: 1.25 }),
  };
}
const toned = (b: Solid7, from: number, m: number, tone: number): void => { for (let i = from; i < b.tris.length; i++) if (b.tris[i].m === m) (b.tris[i].uv as unknown as number[]).fill(tone); };

// --- THE SCYTHE: a pale haft, a grip bound green, a small skull at the blade's root, a long crescent of cold steel, broad, its edge cyan. The blade lies
// in the plane of the haft and of her own way forward: from the side it is long, from before it comes at you.
export function queenGrowth(g: number, look: ScytheLook = 'plain'): { long: number; wide: number; round: number } {
  const moon = look === 'moon', L = [moon ? 50 : 33, 58, 100, 168], W = [moon ? 9 : 8, 11, 15, 20], R = [moon ? 150 : 58, moon ? 150 : 92, 128, 165], i = Math.min(2, Math.floor(clamp(g, 0, 3))), k = clamp(g, 0, 3) - i;
  return { long: mix(L[i], L[i + 1], k), wide: mix(W[i], W[i + 1], k), round: mix(R[i], R[i + 1], k) };
}
function bladePlace(top: V3, way: V3, blade: V3, g: { long: number; wide: number; round: number }, t: number): { c: V3; d: V3; o: V3; n: V3; w: number } {
  const a0 = -16, a = a0 + g.round * t, r = g.long / (g.round * D), x = r * (sin(a) - sin(a0)), y = r * (cos(a) - cos(a0));
  const d = add(mul(blade, cos(a)), mul(way, -sin(a))), o0 = add(mul(blade, sin(a)), mul(way, cos(a))), n0 = norm(cross(way, blade));
  return { c: sum(top, mul(blade, x), mul(way, y - 1.5)), d, o: o0, n: n0, w: g.wide * (t < 0.12 ? 0.7 + 2.5 * t : Math.pow(1 - (t - 0.12) / 0.88, 0.7) + 0.02) };
}
export function queenBladeLine(top: V3, way: V3, blade: V3, grow = 0, n = 8, look: ScytheLook = 'plain'): V3[] { const g = queenGrowth(grow, look); return Array.from({ length: n + 1 }, (_, i) => bladePlace(top, way, blade, g, i / n).c); }

/** (the same, of a pose) */
export const bladeLineOf = (p: Pose): V3[] => { const h = queenBones(p); return queenBladeLine(h.top, h.way, h.blade, p.grow); };

function skull(b: Solid7, m: Stuffs, name: string, c: V3, f: Frame, r: number, spark = true): void {
  const [F, L, U] = f;
  b.loft(name, m.bone, [ring(at3(c, U, r, F, -r * 0.15), mul(F, r * 0.5), mul(L, r * 0.45), 7), ring(at3(c, U, r * 0.5, F, -r * 0.1), mul(F, r), mul(L, r * 0.86), 7), ring(at3(c, U, -r * 0.1), mul(F, r), mul(L, r * 0.84), 7), ring(at3(c, U, -r * 0.9, F, r * 0.25), mul(F, r * 0.6), mul(L, r * 0.5), 7)], { cap: [true, true] });
  for (const s of [-1, 1]) {
    const from = b.tris.length;
    b.block(`${name}eye`, m.ink, at3(c, F, r * 0.9, L, s * r * 0.46, U, r * 0.02), mul(L, r * 0.3), mul(U, r * 0.32), mul(F, r * 0.25));
    toned(b, from, m.ink, 0);
    if (spark && r > 3.2) { const f1 = b.tris.length; b.block(`${name}spark`, m.light, at3(c, F, r * 1.04, L, s * r * 0.44, U, r * 0.02), mul(L, r * 0.15), mul(U, r * 0.15), mul(F, r * 0.1)); toned(b, f1, m.light, 4); }
  }
}
function longBone(b: Solid7, name: string, m: number, a: V3, c: V3, r: number, ref: V3): void {
  b.loft(name, m, along(([[0, 1.1], [0.12, 1.5], [0.26, 0.85], [0.74, 0.8], [0.88, 1.4], [1, 1]] as const).map(([t, x]) => ({ p: lerp3(a, c, t), x: r * x, y: r * x })), ref, 5), { cap: [true, true] });
}
function scythe(b: Solid7, m: Stuffs, h: { butt: V3; top: V3; way: V3; blade: V3; haR: V3 }, grow: number, look: ScytheLook = 'plain', as?: { long: number; wide: number; round: number }): void {
  const { butt, top, way, blade } = h, n = norm(cross(way, blade)), g = as ?? queenGrowth(grow, look), steel = look === 'spine' ? m.bone : m.steel;
  // (as the wheel its blade comes round past its own haft: it winds a little to the one side, so that it goes by it and not through it)
  const place = (t: number): ReturnType<typeof bladePlace> => { const q = bladePlace(top, way, blade, g, t); return as ? { ...q, c: add(q.c, mul(n, 5 * t)) } : q; };
  // (the bone scythe's haft is a spine, link upon link; its blade is one whetted bone)
  if (look === 'spine') for (let i = 0; i < 12; i++) { const c = add(butt, mul(way, 5 + i * 7.2)); b.loft(`link${i}`, m.bone, along([{ p: add(c, mul(way, -3.4)), x: 0.8, y: 0.8 }, { p: add(c, mul(way, 1.4)), x: 1.7, y: 1.3 }, { p: add(c, mul(way, 3.4)), x: 0.75, y: 0.75 }], blade, 5), { cap: [true, true] }); }
  else b.loft('haft', m.wood, along([0, 0.25, 0.5, 0.75, 1].map((t) => ({ p: add(butt, mul(way, HAFT_Q * t)), x: 0.85, y: 0.85 })), blade, 5), { cap: [true, true] });
  b.loft('butt', m.steel, along([{ p: add(butt, mul(way, 0)), x: 0.7, y: 0.7 }, { p: add(butt, mul(way, 3)), x: 1.5, y: 1.5 }, { p: add(butt, mul(way, 6)), x: 1.3, y: 1.3 }], blade, 5), { cap: [true, true] });
  b.loft('grip', m.green, along([{ p: sub(h.haR, mul(way, 6)), x: 1.35, y: 1.35 }, { p: add(h.haR, mul(way, 6)), x: 1.35, y: 1.35 }], blade, 5), { cap: [true, true] });
  const N = as ? 22 : grow > 0.05 || look === 'moon' ? 12 : 7, P = Array.from({ length: N + 1 }, (_, i) => place(i / N)), th = 1.1 + 0.3 * grow, from = b.tris.length;
  for (let i = 0; i < N; i++) {
    const A = P[i], B = P[i + 1];
    type Q = typeof A;
    const back = (q: Q): V3 => add(q.c, mul(q.o, q.w * 0.5)), ridge = (q: Q, s: number): V3 => sum(q.c, mul(q.o, q.w * 0.16), mul(q.n, s * th)), low = (q: Q): V3 => sum(q.c, mul(q.o, -q.w * 0.3)), edge = (q: Q): V3 => sum(q.c, mul(q.o, -q.w * 0.5 - 0.4));
    for (const s of [-1, 1]) { b.quad('blade', steel, back(A), back(B), ridge(B, s), ridge(A, s), -0.14); b.quad('blade', steel, ridge(A, s), ridge(B, s), low(B), low(A), 0.08); }
    b.quad('edge', m.light, low(A), low(B), edge(B), edge(A));
    if (look === 'thorn' && i % 2 === 1) feather(b, `thorn${i}`, m.bone, sub(back(A), mul(A.o, 0.8)), add(A.o, mul(A.d, -0.9)), n, 12.5 - i * 1.1, 5);
  }
  toned(b, from, m.light, 4);
  skull(b, m, 'root', add(top, mul(way, 0.4)), [n, blade, way], 2.8, false);
  if (grow > 0.05) {
    const many = Math.round((5 + grow * 9) * (as ? 1.5 : 1)), reach = as ? 1.02 : 0.3 + 0.7 * clamp(grow);
    for (let i = 0; i < many; i++) {
      const t = ((i + 0.5) / many) * reach * 0.94, q = place(t), s = i % 2 ? 1 : -1, r1 = rnd(i, 3), r2 = rnd(i, 7);
      const c = sum(q.c, mul(q.o, q.w * (0.5 + 0.12 * r1)), mul(q.n, s * (1.4 + r2))), L = (6 + 4.4 * grow) * (1.1 - 0.5 * t), dir = norm(sum(mul(q.d, 0.8), mul(q.o, 0.55 + 0.7 * r1), mul(q.n, s * 0.2)));
      if (i % 3 === 2) b.loft(`rib${i}`, m.bone, along([0, 0.35, 0.7, 1].map((k) => ({ p: sum(c, mul(dir, L * k * 1.1), mul(q.d, L * 0.5 * k * k)), x: 1.7 * (1 - k * 0.8), y: 1.3 * (1 - k * 0.8) })), q.n, 4), { cap: [true, true] });
      else longBone(b, `long${i}`, m.bone, sub(c, mul(dir, L * 0.5)), add(c, mul(dir, L * 0.6)), 1.25 + 0.2 * grow, q.n);
    }
    for (let i = 0; i < Math.floor(grow + 0.3) * 2; i++) { const q = place(0.1 + i * 0.13), s = i % 2 ? 1 : -1; skull(b, m, `cap${i}`, sum(q.c, mul(q.o, q.w * 0.55), mul(q.n, s * 2.4)), [mul(q.n, s), q.d, q.o], 3.6 + grow * 0.3); }
  }
}

/** THE SOUL IN HER HAND: torn tongues of their own heights, the highest bent over at its tip, a scrap let go above them, a white heart. */
function soul(b: Solid7, m: Stuffs, c: V3, t: number, big: number, lean: V3, side: WuSide): void {
  // (told across the picture, so that every side sees tongues and not a drop)
  const g = 45 + (0 - SPIN[side]), X: V3 = [cos(g), sin(g), 0], w = (k: number): number => Math.sin((t * 2 + k) * Math.PI * 2), H = 13 * big, W = 1.9 * (0.6 + 0.4 * big);
  const tongue = (tone: number, x: number, h: number, r: number, bow: number, k: number, z = 0): void => {
    const from = b.tris.length, P = [0, 0.2, 0.45, 0.75, 1].map((u, i) => ({ p: sum(c, [0, 0, z + h * u], mul(lean, u * u * h * 0.55), mul(X, x + bow * Math.sin(u * 4.4) + (i > 1 ? 0.7 * w(k + u) * u : 0))), x: r * [0.7, 1, 0.75, 0.4, 0.1][i], y: r * [0.7, 1, 0.75, 0.4, 0.1][i] }));
    b.loft('soul', m.light, along(P, X, 6), { cap: [true, true] });
    toned(b, from, m.light, tone);
  };
  tongue(3, 0, H, W, 0.9, 0); tongue(2, -2.4, H * 0.5, W * 0.5, -0.8, 0.3); tongue(2, 2.5, H * 0.66, W * 0.45, 0.8, 0.6);
  tongue(3, -1.5 + 0.6 * w(0.2), H * 0.2, 0.8, 0, 0.5, H * 0.86);
  for (const [z, tone, n] of [[0.8, 5, 2], [1.8, 6, 2], [2.8, 6, 2], [3.8, 6, 1], [4.9, 5, 1], [6, 4, 1]] as const) for (let dx = 0; dx < n; dx++) b.dot(sum(c, [0, 0, z * (0.5 + 0.5 * big)]), m.light, tone, 'soul', dx, 0, 9);
  b.glows.push({ a: c, b: add(c, [0, 0, H * 0.6]), r: 5 * big, k: 0.55 });
}

/** HER CROWN: five long bones, the ribs of a fan that stands up behind her hair and sweeps back at its sides like a shell; small bones arch from tip to tip; at
 * its top a cyan stone. A bone is lit for each of her dead who stands. */
const RIBS = [0, -37, 37, -72, 72];
function crown(b: Solid7, m: Stuffs, h: Her, dead: number, lie: number, side: WuSide, fold = 0, marked = false): void {
  const [f0, l0, fu] = h.face, eye = -45 - SPIN[side], off0 = ((eye - Math.atan2(f0[1], f0[0]) / D + 540) % 360) - 180, off = Math.abs(off0) > 90 ? off0 - 180 * Math.sign(off0) : off0;
  // (it turns itself a little toward whoever looks, before or behind, as the old halo did: never more than 20 degrees)
  const tn = Math.abs(off) > 80 ? 0 : clamp(off, -20, 20), ff = add(mul(f0, cos(tn)), mul(l0, sin(tn))), fl = add(mul(l0, cos(tn)), mul(f0, -sin(tn)));
  const c0 = sum(h.head, mul(ff, -2.4), mul(fu, 2.2)), c: V3 = lie ? [mix(c0[0], h.pelvis[0], lie * 0.6), mix(c0[1], h.pelvis[1], lie * 0.6), mix(c0[2], 3, lie)] : c0;
  // (a place on the fan: how far out, how far round; it leans back a little, its sides more)
  // (gathered: folded together and laid back)
  const q = (r0: number, deg: number): V3 => { const r = r0 * (1 - 0.25 * fold); return sum(q0(r, deg), mul(ff, -r * 0.5 * fold), mul(fu, -r * 0.18 * fold)); };
  const q0 = (r: number, deg: number): V3 => sum(c, mul(fu, r * cos(deg) * 1.06 * (1 - 0.6 * lie)), mul(fl, r * sin(deg) * 0.86), mul(ff, -r * (0.16 + 0.16 * Math.abs(sin(deg)))));
  RIBS.forEach((deg0, i) => {
    const deg = deg0 * (1 - 0.55 * fold);
    const lit = i < dead, R = 13.2 - Math.abs(deg) * 0.02, from = b.tris.length;
    const own = marked ? b.stuff({ ...b.stuffs[m.bone], ramp: CROWN[i], takes: 0 }) : lit ? m.light : m.bone;
    b.loft(`crown${i}`, own, along([{ p: q(2.6, deg), x: 0.8, y: 0.8 }, { p: q(R * 0.55, deg), x: 0.7, y: 0.7 }, { p: q(R * 0.86, deg), x: 0.75, y: 0.75 }], ff, 5), { cap: [true, true] });
    toned(b, from, m.light, 3);
    b.loft(`knuck${i}`, m.bone, along([{ p: q(R * 0.84, deg), x: 0.8, y: 0.8 }, { p: q(R * 0.96, deg), x: 1.5, y: 1.3 }, { p: q(R * 1.1, deg), x: 0.8, y: 0.8 }, { p: q(R * 1.17, deg), x: 0.35, y: 0.35 }], ff, 5), { cap: [true, true] });
    if (lit && !marked) b.glows.push({ a: q(4, deg), b: q(R, deg), r: 1.8, k: 0.35 });
  });
  for (const [a, z] of [[-72, -37], [-37, 0], [0, 37], [37, 72]] as const) b.loft(`arch${a}`, m.bone, along([0, 0.25, 0.5, 0.75, 1].map((k) => ({ p: q(10.6 + 1.2 * Math.sin(k * Math.PI), mix(a, z, k) * (1 - 0.55 * fold)), x: 0.6, y: 0.6 })), ff, 5), { cap: [true, true] });
  if (fold < 0.3) for (const s of [-1, 1]) b.loft(`end${s}`, m.bone, along([{ p: q(11.4, 72 * s), x: 1, y: 0.8 }, { p: q(10.4, 92 * s), x: 0.9, y: 0.7 }, { p: q(8, 106 * s), x: 0.4, y: 0.4 }], ff, 5), { cap: [true, true] });
  const from = b.tris.length;
  b.ball('stone', m.light, q(16.4, 0), mul(ff, 1.4), mul(fl, 1.4), mul(fu, 2.0), 3, 5);
  toned(b, from, m.light, 4);
  b.dot(q(17, 0), m.light, 6, 'stone', 0, 0, 5);
}

/** HER, at a pose, laid as pieces. */
export function layQueen(p: Pose, side: WuSide, a: QueenAround = {}): { b: Solid7; bones: Her } {
  const b = new Solid7(), m = queenStuffs(b), h = queenBones(p), t = a.t ?? 0, { hips, chest, face, pelvis, waist, ribs, neck, head } = h, [cf, cl, cu] = chest;
  if (a.only !== 'scythe') {
    // --- THE GOWN: one closed bell from her waist to the floor: a line down its middle, seven folds that are nothing at the hip and stand out at the hem
    const seat = smooth(p.sit), shut = smooth(p.shut), trail = p.pz < -1 ? 0.75 : 1, hem: V3 = [pelvis[0] + p.sx * trail, pelvis[1] + p.sy * trail, Math.max(0.8, 0.8 + p.sz * 0.5)], spine = hips[2], tuck = add(waist, mul(spine, -38)), go = clamp(Math.hypot(p.sx, p.sy) / 11) * (1 - seat) * (p.pz < -1 ? 0.45 : 1);
    const back = go > 0.05 ? norm([p.sx, p.sy, 0]) : ([-1, 0, 0] as V3);
    const mid = (u: number): V3 => {
      const k = Math.pow(u, 1.8), x: V3 = [mix(waist[0], hem[0], k), mix(waist[1], hem[1], k), mix(waist[2], hem[2], u)];
      if (!seat) return x;
      // (sitting: down behind her, forward along the thighs, square over the knees, straight down)
      const s: V3 = u < 0.14 ? add(waist, [-1.5 * (u / 0.14), 0, -4.5 * (u / 0.14)]) : u < 0.5 ? add(waist, sum(mul(hips[0], -1.5 + ((u - 0.14) / 0.36) * 15.5), [0, 0, -4.5])) : sum(waist, mul(hips[0], 14 + 3 * (u - 0.5)), [0, 0, -4.5 - ((u - 0.5) / 0.5) * (waist[2] - 4.5 - hem[2])]);
      return lerp3(x, s, seat);
    };
    const RR = [[0, 3.3], [0.12, 5.0], [0.28, 5.7], [0.5, 6.3], [0.7, 7.2], [0.87, 8.8], [1, 10.8]] as const;
    const R = (u: number): number => { let i = 0; while (i < RR.length - 2 && u > RR[i + 1][0]) i++; return mix(RR[i][1], RR[i + 1][1], (u - RR[i][0]) / (RR[i + 1][0] - RR[i][0])); };
    const n = 28, folds = 7;
    const G = (u: number, j: number, out = 0): V3 => {
      const deg = (j * 360) / n, w = deg + p.yaw + p.wind * 0.7 * u * u, c = mid(u), f = Math.cos(((deg + 14) * folds * Math.PI) / 180), away: V3 = [cos(w), sin(w), 0];
      const deep = (0.03 + 0.05 * u) * (f > 0 ? f : f * 1.4), fl = mix(1, p.flare, Math.pow(u, 1.5)), tail = Math.max(0, dot(away, back)) ** 2 * u ** 5 * 9 * go;
      const r = mix(R(u), u < 0.14 ? 3.3 + u * 14 : u < 0.5 ? 5.3 : 5.3 + 8 * (u - 0.5) ** 1.4, seat) * fl * (1 + deep) + out, q: V3 = sum(c, mul(away, r), mul(back, tail), [0, 0, (p.flare - 1) * 5 * u * u]);
      if (!shut) return q;
      // (GATHERED for the roll: drawn close along the line of her body, like a raven's shut wings, its hem a narrow tail)
      const line = lerp3(waist, tuck, u), s = sum(line, mul(add(mul(hips[0], cos(deg + 150 * u)), mul(hips[1], sin(deg + 150 * u))), (3.3 + 5.2 * Math.sin(Math.min(1, u * 1.25) * Math.PI) * (1 - 0.35 * u) + 1.6 * u) * (1 + deep * 2.2) + out));
      return lerp3(q, s, shut);
    };
    const U = [0, 0.14, 0.3, 0.5, 0.6, 0.72, 0.86, 0.955], row = (u: number, o = 0): V3[] => Array.from({ length: n }, (_, j) => G(u, j, o));
    b.loft('gown', m.gown, U.map((u) => row(u)), { cap: [true, false], back: m.gown });
    b.loft('hem', m.green, [row(0.955, 0.1), row(1, 0.25)], { back: m.gown, dk: () => -0.2 });
    // --- THE CORSET: close black, and laid round it four pairs of pale ribs from a breastbone, each lower one shorter
    {
      const wf = hips[0], wl = hips[1], up = (z: number): V3 => (z < 0 ? at3(waist, hips[2], z) : z < 6.8 ? lerp3(waist, ribs, z / 6.8) : at3(ribs, cu, z - 6.8));
      const wide = (z: number): readonly [number, number] => { const T = [[-1.5, 3.3, 3.7], [1, 2.9, 3.2], [5, 3.5, 4.1], [8.4, 3.9, 4.9], [11, 2.5, 4.3], [12.6, 1.5, 1.8]] as const; let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const k = (z - T[i][0]) / (T[i + 1][0] - T[i][0]); return [mix(T[i][1], T[i + 1][1], k), mix(T[i][2], T[i + 1][2], k)]; };
      const around = (z: number, deg: number, o: number): V3 => { const [x, y] = wide(z), f = z < 3 ? wf : cf, l = z < 3 ? wl : cl; return sum(up(z), mul(f, cos(deg) * (x + o)), mul(l, sin(deg) * (y + o))); };
      b.loft('bodice', m.gown, [-1.5, 1, 5, 8.4, 11, 12.6].map((z) => Array.from({ length: 12 }, (_, j) => around(z, j * 30, 0))), { cap: [true, true] });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
        const z0 = 8.9 - i * 2.4, far = [82, 92, 84, 66][i];
        for (const [d0, d1] of [[5, 0.36 * far], [0.36 * far, 0.7 * far], [0.7 * far, far]]) {
          const drop = (d: number): number => z0 - 1.5 * Math.pow(d / 90, 1.6), hi = d1 === far ? 0.3 : 0.52;
          b.quad('ribs', m.rib, around(drop(d0) + 0.52, s * d0, 0.75), around(drop(d1) + hi, s * d1, 0.75), around(drop(d1) - hi, s * d1, 0.75), around(drop(d0) - 0.52, s * d0, 0.75), -0.02 * i);
        }
      }
      b.quad('ribs', m.rib, around(10.4, -6, 0.8), around(10.4, 6, 0.8), around(1.6, 5, 0.8), around(1.6, -5, 0.8), 0.04);
      b.loft('neck', m.skin, [ring(at3(neck, cu, -1.6), mul(cf, 1.7), mul(cl, 1.9), 7), ring(at3(head, face[2], -3, face[0], -0.6), mul(cf, 1.35), mul(cl, 1.5), 7)], { cap: [true, true], dk: () => -0.1 });
      // --- THE COLLAR: a raven's feathers: long ones out over her shoulders, short ones standing up behind her neck; open before her throat
      for (let j = 0; j < 13; j++) {
        const deg = 58 + (j * 244) / 12, sideways = Math.abs(sin(deg)), o = norm(add(mul(cf, cos(deg)), mul(cl, sin(deg)))), rt = sum(neck, mul(o, 1.6), mul(cl, sin(deg) * 1.2), mul(cu, j % 2 ? -1.3 : -0.6));
        feather(b, `m${j}`, m.green, rt, sum(mul(o, 0.8 + 0.25 * sideways), mul(cu, -0.62 + 0.2 * sideways)), add(cu, mul(o, 0.6)), 7.4 + 1.6 * sideways + (j % 2 ? 2.4 : 0), 3.3, 0.6, j % 2 ? 0.06 : -0.12, m.green);
      }
      for (let j = 0; j < 7; j++) {
        const deg = 84 + (j * 192) / 6, o = norm(add(mul(cf, cos(deg)), mul(cl, sin(deg))));
        feather(b, `n${j}`, m.green, sum(neck, mul(o, 1.9), mul(cu, -0.6)), sum(mul(o, 0.72), mul(cu, 0.75)), sum(mul(cu, -0.5), mul(o, 0.8)), 5.2, 3.6, -0.5, j % 2 ? -0.02 : -0.08, m.green);
      }
      // --- THE ARMS: thin, in close black to the wrist, a green cuff; long pale hands
      for (const s of [1, -1]) {
        const sh = s > 0 ? h.shL : h.shR, el = s > 0 ? h.elL : h.elR, hand = s > 0 ? h.haL : h.haR, N = s > 0 ? 'L' : 'R', holds = (s < 0 || p.on > 0.8) && !p.thrown;
        const ud = norm(sub(el, sh)), fd = norm(sub(hand, el)), wrist = add(hand, mul(fd, holds ? -2.2 : -0.6));
        b.loft(`upper${N}`, m.sleeve, along([{ p: sh, x: 2.0, y: 2.0 }, { p: lerp3(sh, el, 0.5), x: 1.9, y: 1.9 }, { p: add(el, mul(ud, 0.6)), x: 1.6, y: 1.6 }], cu, 6), { cap: [true, true] });
        b.loft(`fore${N}`, m.sleeve, along([{ p: el, x: 1.65, y: 1.65 }, { p: lerp3(el, wrist, 0.4), x: 1.6, y: 1.6 }, { p: wrist, x: 1.2, y: 1.2 }], cu, 6), { cap: [true, true] });
        b.loft(`cuff${N}`, m.green, along([{ p: sub(wrist, mul(fd, 1.8)), x: 1.55, y: 1.55 }, { p: add(wrist, mul(fd, 0.2)), x: 1.9, y: 1.9 }], cu, 6), { cap: [true, true] });
        if (holds) {
          // (closed round the haft: the back of the hand, four long fingers laid over one another, the thumb across)
          const g = h.way, reach = sq(fd, g, cl), bh = cross(g, reach), E = [[-2.4, 0.7, 1.7], [-0.2, 2.0, 2.2], [1.7, 1.5, 2.3], [2.2, -0.4, 2.2], [0.6, -2.0, 2.1], [-1.5, -1.6, 1.8]] as const;
          const e = ([x, o, w]: readonly [number, number, number], k: number): V3 => at3(hand, reach, x, bh, o, g, k * w);
          for (let i = 0; i < 6; i++) b.quad(`fist${N}`, m.skin, e(E[i], -1), e(E[(i + 1) % 6], -1), e(E[(i + 1) % 6], 1), e(E[i], 1), i % 2 ? -0.1 : 0.04);
          for (const k of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${N}`, m.skin, e(E[0], k), e(E[i], k), e(E[i + 1], k), -0.05);
        } else {
          // (open, palm up, four long thin fingers spread and curled up at their ends, the thumb apart; thrown forward they point where she points)
          const flat = clamp(p.thrown || (p.on > 0.05 ? 1 : 0)), fwd = norm(add(fd, mul([0, 0, 1], -dot(fd, [0, 0, 1]) * 0.7 * (1 - flat)))), up = sq([0, 0, 1], fwd, cf), acr = cross(up, fwd);
          b.loft(`palm${N}`, m.skin, ([[-0.6, 1.1, 0.8], [1.4, 1.9, 0.9], [3.2, 2.0, 0.6]] as const).map(([x, w, d]) => ring(at3(hand, fwd, x), mul(acr, w), mul(up, d), 6)), { cap: [true, true] });
          [-1, -0.34, 0.34, 1].forEach((k, i) => {
            const L = [4.0, 5.2, 5.2, 4.2][i], dir = norm(add(fwd, mul(acr, k * 0.5))), r0 = at3(hand, fwd, 2.9, acr, k * 1.5), kn = add(r0, mul(dir, L * 0.55)), tip = sum(kn, mul(dir, L * 0.45), mul(up, 2.2));
            b.loft(`finger${N}${i}`, m.skin, along([{ p: r0, x: 0.62, y: 0.62 }, { p: kn, x: 0.55, y: 0.55 }, { p: tip, x: 0.3, y: 0.3 }], up, 4), { cap: [true, true] });
          });
          b.loft(`thumb${N}`, m.skin, along([{ p: at3(hand, acr, s * 1.4, fwd, 0.8), x: 0.7, y: 0.7 }, { p: at3(hand, acr, s * 3.4, fwd, 2.6, up, 1.6), x: 0.35, y: 0.35 }], up, 4), { cap: [true, true] });
          if (s > 0 && p.on < 0.15 && !p.thrown && p.gone < 0.4) soul(b, m, at3(hand, fwd, 2.6, up, 1.2), t, a.flame ?? 1, mul([p.sx, p.sy, 0], 0.05), side);
        }
      }
      // --- HER HEAD: a long pale oval; across the eyes a black mask, in it the eyes, cyan; dark lips; black hair drawn up into a knot
      const [ff, fl, fu] = face, at = (x: number, y: number, z: number): V3 => sum(head, mul(ff, x), mul(fl, y), mul(fu, z));
      const O = [[0, 1], [40, 1.06], [74, 1], [110, 0.94], [180, 0.86], [250, 0.94], [286, 1], [320, 1.06]] as const;
      const oval = (z: number, x: number, y: number, o = 0, grow = 0): V3[] => O.map(([d, k]) => at(o + (x * k + grow) * cos(d), (y * k + grow) * sin(d), z));
      b.loft('face', m.face, [oval(-5.4, 0.9, 0.9, 1.9), oval(-4.0, 1.9, 1.9, 1.4), oval(-1.6, 2.9, 3.0, 0.7), oval(0.8, 3.1, 3.4, 0.4), oval(3.0, 3.0, 3.3, 0.3), oval(4.6, 2.2, 2.3, 0)], { cap: [true, true] });
      const band = (z: number, o: number): V3[] => Array.from({ length: 9 }, (_, j) => { const d = -96 + j * 24, k = 1.05; return at(0.45 + (3.05 * k + o) * cos(d), (3.35 * k + o) * sin(d), z + (Math.abs(d) > 60 ? 0.6 : 0)); }), from = b.tris.length;
      b.loft('mask', m.ink, [band(1.9, 0.35), band(-0.35, 0.4)], { open: true });
      toned(b, from, m.ink, 0);
      const flank = Math.abs(sin(SPIN[side] + 45)) > 0.9;
      if (!flank) for (const s of [-1, 1]) for (const y of [1.15, 2.1]) b.dot(at(3.6, s * y, 0.75), m.light, y < 2 ? 5 : 3, 'mask', 0, 0, 2.6);
      else for (const s of [-1, 1]) for (const x of [2.0, 3.0]) b.dot(at(x, s * 2.9, 0.75), m.light, x > 2.5 ? 5 : 3, 'mask', 0, 0, 2.2);
      b.dot(at(3.6, 0.35, -3.0), m.ink, 3, 'face', 0, 0, 3); b.dot(at(3.6, -0.35, -3.0), m.ink, 3, 'face', 0, 0, 3);
      const cap = (z: number, x: number, y: number, o: number, open: number): V3[] => Array.from({ length: 11 }, (_, j) => { const d = open + ((360 - 2 * open) * j) / 10; return at(o + x * cos(d), y * sin(d), z); });
      b.loft('hair', m.hair, [cap(6.0, 1.4, 1.4, -1.0, 4), cap(5.2, 3.2, 3.2, -0.6, 10), cap(3.6, 3.75, 3.75, -0.4, 46), cap(1.4, 3.9, 3.9, -0.7, 88), cap(-1.4, 3.6, 3.6, -1.0, 104), cap(-3.6, 2.4, 2.5, -1.3, 116)], { open: true, cap: [true, false] });
      b.ball('knot', m.hair, at(-3.2, 0, 5.0), mul(ff, 2.6), mul(fl, 2.7), mul(fu, 2.4), 4, 7);
      crown(b, m, h, a.dead ?? 0, smooth((p.gone - 0.8) / 0.2), side, smooth(p.shut), a.marked);
    }
  }
  if (a.only !== 'her' && !p.thrown && p.gone < 0.9) scythe(b, m, h, p.grow, a.scythe);
  if (p.gone > 0.02) {
    // (SHE GOES from the hem up, piece by piece, and what goes is feathers)
    const names = b.parts(), keep = b.tris.splice(0);
    for (const x of keep) { const z = (x.p[0][2] + x.p[1][2]) / 2, nm = names[x.g]; if (/^(crown|knuck|arch|end|stone)/.test(nm) || p.gone < 0.08 + z / 77 + 0.2 * rnd(x.p[0][0], x.p[1][1])) b.tris.push(x); }
    for (let i = 0; i < 26; i++) { const k = (p.gone - (i / 26) * 0.7) / 0.3; if (k <= 0 || k >= 1) continue; const g = i * 137.5; feather(b, `f${i}`, i % 3 ? m.gown : m.green, [pelvis[0] + 9 * cos(g) - k * 20, pelvis[1] + 9 * sin(g) * (1 + k), (i / 26) * 50 + 6 + k * 12], [cos(g + k * 200), sin(g + k * 200), 0.6], [0.2, 0.3, 1], 8 - 3 * k, 3.8 - k, 0.8); }
  }
  if (p.tumble) {
    // (SHE ROLLS as a raven does, once round the line of her own body as she shoots along the floor; never head over heels)
    const A = hips[2], T = p.tumble, way = (n: V3): V3 => sum(mul(n, cos(T)), mul(cross(A, n), sin(T)), mul(A, dot(A, n) * (1 - cos(T)))), turn = (v: V3): V3 => { const q = add(waist, way(sub(v, waist))); return [q[0], q[1], Math.max(0.3, q[2])]; };
    for (const x of b.tris) { (x as { p: unknown }).p = x.p.map(turn); x.n = way(x.n); }
    b.dots.forEach((d) => { d.p = turn(d.p); });
  }
  return { b, bones: h };
}

/** HER, PAINTED from one of her eight true sides. `still`: the pose her light is taken from, if she has hardly left it. */
export function paintQueen(p: Pose, side: WuSide, a: QueenAround = {}, c: Canvas = CANVAS, rim: string | null = WU_RIM, still?: { p: Pose; a: QueenAround }): Painted {
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), { b, bones } = layQueen(p, side, a), s = still ? layQueen(still.p, side, still.a).b : null;
  const drawn = rimmed(paint7(b, st, [], c.w, c.h, null, s), rim, 40);
  return { px: drawn.px, drawn, bones, at: (v) => st.at(v) as readonly [number, number], edge: queenBladeLine(bones.top, bones.way, bones.blade, p.grow, 8, a.scythe) };
}

/** Thrown straight at us or straight away it would be seen on its edge, a thin band: there its round is turned so many degrees, that one always sees a wheel with a blade. */
const WHEEL_YAW: Partial<Record<WuSide, number>> = { toward: 42, away: 42 };
/** THE WHEEL SHE THROWS: the grown scythe itself, whole, turning over and over the way she threw it: its haft whole from end to end, its blade drawn on round into
 * the bright part of the ring, the bones of her dead along its back. `turn`: degrees; `step`: 1 to 3; `curl`: 0 the scythe as she lifted it, 1 the wheel. */
export function paintQueenWheel(turn: number, side: WuSide, step = 3, curl = 1, c: Canvas = { w: 340, h: 300, ax: 170, ay: 220 }, rim: string | null = WU_RIM): Painted['px'] {
  const b = new Solid7(), m = queenStuffs(b), g = queenGrowth(step), round = mix(g.round, 285, curl), R = mix(g.long / (g.round * D), 38, curl), hub: V3 = [0, 0, HAFT_Q - R + 4], yaw = (WHEEL_YAW[side] ?? 0) * curl, way: V3 = [sin(turn) * cos(yaw), sin(turn) * sin(yaw), cos(turn)], blade: V3 = [cos(turn) * cos(yaw), cos(turn) * sin(yaw), -sin(turn)];
  const top = add(hub, mul(way, R * cos(16))), butt = add(top, mul(way, -HAFT_Q));
  scythe(b, m, { butt, top, way, blade, haR: add(butt, mul(way, 47)) }, step, 'plain', { long: R * round * D, wide: g.wide, round });
  return rimmed(paint7(b, turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), [], c.w, c.h, null), rim).px;
}
