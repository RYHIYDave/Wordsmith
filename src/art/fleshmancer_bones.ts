// THE FLESHMANCER'S ENTRANCE, "YOUR BONES WILL SERVE" (played by godot/scripts/boss_cines/fleshmancer.gd, baked by
// tools/bake_fleshmancer_entrance.ts). Nothing of the game imports this file; his fight's Mob and the skeleton's are only read.
//
// THE SCENE: his own dead lie before him, as many as his first raising calls up (fleshmancer.gd RAISE.n: three). He lifts an open hand
// and they are lifted with it by the breastbone; he tears it back past his shoulder, and what they wore and were goes off them as rags,
// ash and violet smoke into the skull on his staff; bone is left standing in the air.
//
// EVERY PICTURE has its own place on the floor (`DEAD`, `at`), said in picture dots from HIS place, two to a dot of the game's.
// He faces the left of the screen, his left hand (the one that lifts and tears) toward the eye, his staff in his right: one painting for
// every laying, never a mirror. NO MEAT, NO BLOOD: cloth, ash, smoke.

import { Px } from '../engine/px';
import type { Light } from '../engine/px';
import { INK, edge, hash } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME, SOCKET } from './mkit';
import { DAGGER_CULTIST, KNIFE_BODY, KNIFE_REST } from './cultists';
import { FM_BODY, FM_REST, fleshmancerBits, gripPix, staffOf, stamp, unit2, withFmLook } from './fleshmancer';
import { FM_ACT_LOOK } from './fleshmancer_action';
import { SKELETON3_BODY, SKELETON3_REST, paintBits as paintBones, skeletonBits } from './monster_bones3';
import { paintBits } from './new_mobs3';
import type { Moment, Put } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, elbowFor, mul, solve } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
export type BoneMoment = 'lie' | 'lift' | 'torn' | 'stand';
export interface Pic { px: Px; lights: Light[]; ax: number; ay: number }

/** A stage on which the figure faces `deg` to its left of the game's `front` (-135: square to the left of the screen). */
export function faced(deg: number, c: { w: number; h: number; ax: number; ay: number }): Stage {
  const st = turnedStage(stage('front', c.ax, c.ay, c), deg);
  const co = Math.cos(deg * D);
  const si = Math.sin(deg * D);
  const [bx, by, bz] = st.back;
  const row = (a: V3, k: number, b: V3, m: number): V3 => [a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m];
  return { ...st, back: [row(bx, co, by, si), row(by, co, bx, -si), bz] };
}

// ---------------------------------------------------------------------------------------------
// THE DEAD

/** Where each lies, picture dots from his place (right, down); the way it faces as it lies, and as it hangs. The first is the nearest the eye. */
export const DEAD: ReadonlyArray<{ at: readonly [number, number]; lie: number; hang: number }> = [
  { at: [-72, 29], lie: -100, hang: -6 },
  { at: [-162, 18], lie: 60, hang: 26 },
  { at: [-114, -24], lie: 25, hang: 2 },
];
const DEAD_CANVAS = { w: 200, h: 190, ax: 100, ay: 150 };
/** Violet rag, the last of the robe, where the raised dead of the fight have their teal one. */
export const LAST_RAG: Ramp = ['#1e0e38', '#1e0e38', '#40206a', '#6e4498', '#6e4498'];

/** ... torn nearly away. */
const SHREDS: readonly number[] = [16, 9, 14, 5, 12, 16, 7, 13, 4, 11, 15, 8, 14, 16];

type P = Partial<Bones>;
/** Lying: on his face, an arm under him; on his back, arms flung out; on his side, drawn up. */
const LIES: readonly P[] = [
  { px: 8, pz: -24.5, pitch: 84, bend: 6, yaw: 10, faceUp: -10, faceTurn: 70, faceTilt: 20, lfx: -16, rfx: -15, lfy: 4.5, rfy: -2.5, lfz: 1.2, rfz: 1.2, lfp: 85, rfp: 85, lk: 0, rk: 0, rhIn: 0, rhx: 9, rhy: -6, rhz: 2, re: 40, lhIn: 0, lhx: 5, lhy: 8, lhz: -4, le: -30, draw: 0.6 },
  { px: -8, pz: -24.5, pitch: -86, bend: -3, yaw: -8, twist: 6, faceUp: 60, faceTurn: 30, faceTilt: 0, lfx: 17, rfx: 14, lfy: 5, rfy: -7, lfz: 1.5, rfz: 1.5, lfp: -70, rfp: -70, lk: 30, rk: -40, lkUp: 60, rkUp: 60, rhIn: 0, rhx: -4, rhy: -17, rhz: 3, re: 40, lhIn: 0, lhx: -4, lhy: 12, lhz: -13, le: 30, draw: 0.8 },
  { px: 8, pz: -24.2, pitch: 82, roll: 0, bend: 10, yaw: -14, faceUp: -10, faceTurn: -70, faceTilt: -20, lfx: -9, rfx: -16, lfy: 9, rfy: -3, lfz: 1.2, rfz: 1.2, lfp: 85, rfp: 85, lk: 50, rk: 0, rhIn: 0, rhx: 6, rhy: -8, rhz: 16, re: 40, lhIn: 0, lhx: 6, lhy: 9, lhz: -12, le: -30, draw: 0.7 },
];
/** HUNG BY THE BREASTBONE: the chest highest, the back bowed over nothing, the head fallen back, arms and legs hanging straight down. */
const HUNG: P = {
  px: 0, pz: 13, pitch: -20, bend: -30, twist: 0, roll: 0, side: 0, faceUp: 62, faceTurn: 0, faceTilt: 0,
  lfx: -5, lfy: 0.6, lfz: 12, lfp: 52, lft: 6, rfx: -9, rfy: -0.6, rfz: 15, rfp: 56, rft: -6, lk: 0, rk: 0,
  rhIn: 0, rhx: -14, rhy: -5, rhz: -19, re: 0, lhIn: 0, lhx: -14, lhy: 5, lhz: -19, le: 0, draw: 0.25, gale: 0,
};
const HANGS: readonly P[] = [
  { faceTilt: 10, roll: -3 },
  { pz: 15, lfz: 17, rfz: 14, lfx: -10, rfx: -6, faceTilt: -14, roll: 4, twist: 8 },
  { pz: 12, lfz: 13, rfz: 11, faceTilt: 6, roll: 2, twist: -8 },
];
/** TORN: jerked up and toward him by the breastbone, everything loose flung out behind. */
const JERKED: readonly P[] = [
  { pz: 17, px: 6, pitch: -30, bend: -26, faceUp: 14, faceTurn: -20, faceTilt: 14, rhx: -13, rhy: -17, rhz: 4, lhx: -9, lhy: 19, lhz: 8, re: 50, le: 50, lfx: -7, lfz: -6, lfy: 7, rfx: -20, rfz: 4, rfy: -6, lk: 14, rk: -18, draw: 1 },
  { pz: 20, px: 5, pitch: -26, bend: -30, twist: 10, faceUp: 12, faceTurn: -40, faceTilt: -16, rhx: -8, rhy: -19, rhz: 11, lhx: -15, lhy: 14, lhz: -10, re: 60, le: 30, lfx: -22, lfz: 8, lfy: 7, rfx: -7, rfz: -4, rfy: -5, lk: 16, rk: -6, draw: 0.95 },
  { pz: 17, px: 5, pitch: -28, bend: -24, twist: -10, faceUp: 10, faceTurn: -20, faceTilt: 10, rhx: -16, rhy: -14, rhz: -6, lhx: -6, lhy: 18, lhz: 14, re: 40, le: 60, lfx: -9, lfz: -6, lfy: 5, rfx: -19, rfz: 6, rfy: -7, lk: 10, rk: -12, draw: 0.9 },
];
const poseOf = (rest: Bones, ...ps: P[]): Posed => Object.assign({}, rest, ...ps) as Posed;
const momentAt = (s: Skeleton, q: Posed, t: number, come: V3 = [0, 0, 0]): Moment => ({ s, q, t, come, wind: 0, blur: false, glint: 0, bare: false, skull: false }) as unknown as Moment;

function poseDead(i: number, m: BoneMoment): P[] {
  if (m === 'lie') return [LIES[i]];
  if (m === 'lift') return [HUNG, HANGS[i]];
  return [HUNG, HANGS[i], JERKED[i]];
}
/** One of them in his robe, no blade, no light in his eyes, no edge of light yet. */
function robed(i: number, m: BoneMoment, st: Stage): { px: Px; s: Skeleton } {
  const q = poseOf(KNIFE_REST, ...poseDead(i, m), { out: 1 });
  const s = solve(KNIFE_BODY, q);
  const bits = DAGGER_CULTIST.bits(st, momentAt(s, q, 0, m === 'torn' ? [-4, 0, 0] : [0, 0, 0])).filter((b) => b.part !== 'dagger' && b.shape.k !== 'glow');
  paintBits(st, bits, s.pelvis);
  return { px: st.whole(null), s };
}
/** The same one, bone: hung by the same breastbone. */
function boned(i: number, m: BoneMoment, st: Stage, neck: V3): Px {
  const q0 = poseOf({ ...SKELETON3_REST, wRoll: 0 }, ...poseDead(i, m), { out: 1 });
  const s0 = solve(SKELETON3_BODY, q0);
  const up = neck[2] - s0.neck[2];
  const q = { ...q0, px: q0.px + neck[0] - s0.neck[0], py: q0.py + neck[1] - s0.neck[1], pz: q0.pz + up, lfx: q0.lfx + neck[0] - s0.neck[0], rfx: q0.rfx + neck[0] - s0.neck[0], lfz: q0.lfz + up, rfz: q0.rfz + up } as Posed;
  const s = solve(SKELETON3_BODY, q);
  const mo = { s, q, come: [0, 0, 0] as V3, wind: 0.2, trail: [[s.handL, s.handL]] as [V3, V3][] };
  const { bits } = skeletonBits(st, mo);
  const own = bits.filter((b) => b.part !== 'sword' && b.part !== 'streak').map((b) => (['rag', 'knot'].includes(b.part) ? { ...b, shape: { ...b.shape, ...('ramp' in b.shape ? { ramp: LAST_RAG, torn: SHREDS } : { skin: LAST_RAG }) } as typeof b.shape } : b));
  paintBones(st, own, s.pelvis);
  return st.whole(null);
}
/** Which of the nearest one's dots are bone already: all that is away from him of a ragged line down the middle of him, through his face. */
const bareBy = (line: readonly (readonly [number, number])[]) => (x: number, y: number): boolean => {
  let i = 0;
  while (i < line.length - 2 && y > line[i + 1][1]) i++;
  const [a, b] = [line[i], line[i + 1]];
  const mid = a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / Math.max(1, b[1] - a[1])));
  return x < mid + (hash(Math.floor(y / 3), 4, 91) - 0.5) * 7 + 3 * Math.sin(y * 0.3);
};
export function paintDead(i: number, m: BoneMoment, half = m === 'torn' && i === 0): Pic {
  const deg = m === 'lie' ? DEAD[i].lie : DEAD[i].hang;
  const c = DEAD_CANVAS;
  const r = robed(i, m, faced(deg, c));
  let px = r.px;
  const lights: Light[] = [];
  const st = faced(deg, c);
  const [hx, hy] = st.at(r.s.ribs);
  if (m === 'torn') {
    const bone = boned(i, m, faced(deg, c), r.s.neck);
    if (half) {
      const bareAt = bareBy([r.s.head, r.s.neck, r.s.ribs, r.s.pelvis].map((v) => { const p = st.at(v); return [p[0], p[1]] as const; }));
      const out = new Px(px.w, px.h);
      for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) out.set(x, y, (bareAt(x, y) ? bone : px).get(x, y));
      // (the edge of what is being pulled off him, lit)
      for (let y = 1; y < px.h - 1; y++) for (let x = 1; x < px.w - 1; x++) if (!bareAt(x, y) && bareAt(x - 1, y) && px.has(x, y) && bone.has(x - 1, y)) { out.set(x, y, FLAME[2]); if (hash(x, y, 7) > 0.5) out.set(x + 1, y, FLAME[1]); }
      px = out;
    } else px = bone;
  }
  if (m !== 'lie') {
    // (what they are hung by)
    lights.push({ x: hx, y: hy, r: m === 'torn' ? 9 : 14, color: SOCKET, a: m === 'torn' ? 0.16 : 0.3 });
  }
  if (m !== 'lie') edge(px, ENEMY_RIM);
  return { px, lights, ax: c.ax, ay: c.ay };
}

// ---------------------------------------------------------------------------------------------
// HIM

const HIM_CANVAS = { w: 300, h: 280, ax: 150, ay: 220 };
interface HimAt { turn: number; q: P; L: V3; eL: V3; R: V3; eR: V3; way: readonly [number, number]; maw: number; jaw: number; fist?: boolean }
/** x toward the left of the screen, y toward the eye, z up. */
const HIM: Record<BoneMoment, HimAt> = {
  lie: { turn: -150, q: { pz: 6, pitch: 7, bend: 12, hunch: 20, faceUp: -34, faceTurn: 4, draw: 0.9, pAz: 0, pt: 0.1 }, L: [-11, 9, 42], eL: [-0.7, 0.7, 0], R: [10, -15, 42], eR: [-0.4, -0.8, 0], way: [0, 86], maw: 0, jaw: 0, fist: true },
  lift: { turn: -138, q: { pz: 12, pitch: -2, bend: -5, hunch: 4, twist: -12, faceUp: 8, faceTurn: 6, draw: 0, pAz: 0.5, pt: 0.4, gale: 0.15 }, L: [30, 9, 84], eL: [0, 0.5, -0.9], R: [4, -18, 44], eR: [-0.5, -0.8, 0], way: [180, 84], maw: 0.25, jaw: 1 },
  torn: { turn: -128, q: { pz: 13, px: -7, pitch: -15, roll: 0, bend: -13, twist: 40, hunch: 0, faceUp: 8, faceTurn: -14, draw: 1, pAz: 0, pt: 1, gale: 1 }, L: [-36, 8, 90], eL: [-0.5, 0.4, 0.4], R: [14, -8, 37], eR: [-0.4, -0.6, -0.5], way: [0, 62], maw: 1, jaw: 4, fist: true },
  stand: { turn: 0, q: {}, L: [0, 0, 0], eL: [0, 0, 0], R: [0, 0, 0], eR: [0, 0, 0], way: [0, 0], maw: 0, jaw: 0 },
};
function himPosed(k: HimAt): Posed {
  const q = poseOf(FM_REST, { yaw: 0, twist: 0, prop: 0 }, k.q, { lhIn: 2, lhx: k.L[0], lhy: k.L[1], lhz: k.L[2], rhIn: 2, rhx: k.R[0], rhy: k.R[1], rhz: k.R[2], wAz: k.way[0], wEl: k.way[1] });
  q.le = elbowFor(FM_BODY, q, true, k.eL);
  q.re = elbowFor(FM_BODY, q, false, k.eR);
  return q;
}
export function paintHim(m: Exclude<BoneMoment, 'stand'>): Pic & { skull: readonly [number, number]; hand: readonly [number, number] } {
  const k = HIM[m];
  const st = faced(k.turn, HIM_CANVAS);
  const q = himPosed(k);
  const s = solve(FM_BODY, q);
  const look = { ...FM_ACT_LOOK, maw: () => k.maw, jaw: () => k.jaw };
  const { bits, sk } = withFmLook(look, () => ({ bits: fleshmancerBits(st, momentAt(s, q, 0.3, m === 'torn' ? [-3, 0, 0.5] : [0, 0, 0])), sk: staffOf(s).skull }));
  if (k.fist) {
    // (closed: on what he has hold of)
    const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].part === 'handL') bits.splice(i, 1);
    const g = st.at(s.handL);
    const e = st.at(s.elbowL);
    stamp(st, put, 'fistL', 'fistL', gripPix([Math.floor(g[0]) + 0.5, Math.floor(g[1]) + 0.5], unit2([1, 0.55]), unit2([e[0] - g[0], e[1] - g[1]]), 0.6), add(s.handL, mul(st.eye, 2.4)));
  }
  const lights = paintBits(st, bits, s.pelvis);
  const px = st.whole(ENEMY_RIM);
  const [sx, sy] = st.at(sk);
  const [hx, hy] = st.at(s.handL);
  if (m === 'torn') lights.push({ x: sx, y: sy, r: 60, color: SOCKET, a: 0.5 });
  const c = HIM_CANVAS;
  return { px, lights, ax: c.ax, ay: c.ay, skull: [sx - c.ax, sy - c.ay], hand: [hx - c.ax, hy - c.ay] };
}


// ---------------------------------------------------------------------------------------------
// WHAT GOES OFF THEM: rags of their robes, ash and violet smoke, into the skull on his staff; a few go by it after his hand

export const STREAM = { w: 330, h: 190, ax: 222, ay: 150 };
type XY = readonly [number, number];
const CLOTH: readonly [string, string, string, string] = ['#1a0c30', '#3a1c60', '#5e3a88', '#8a5cb4'];
const SMOKE: readonly [string, string, string] = ['#2c1846', '#47296a', '#6b4590'];
const bez = (a: XY, b: XY, c: XY, d: XY, t: number): [number, number] => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as [number, number];
};
/** A RAG of robe, flying: a torn strip lying along the way it goes, folded over on itself, its edges bitten, its hind end in tatters, its fore end drawn out. */
function rag(px: Px, way: (t: number) => [number, number], t0: number, long: number, wide: number, seed: number, hot: number): void {
  const pts: [number, number][] = [];
  let far = 0;
  for (let t = t0; t < 1 && far < long; t += 0.004) {
    const p = way(t);
    const l = pts[pts.length - 1];
    if (l) far += Math.hypot(p[0] - l[0], p[1] - l[1]);
    pts.push(p);
  }
  if (pts.length < 6) return;
  const cells = new Map<number, number>();
  const fold = 0.3 + 0.4 * hash(seed, 2, 71);
  const flip = hash(seed, 3, 71) > 0.5 ? 1 : -1;
  const kink = 0.35 + 0.3 * hash(seed, 4, 71);
  for (let n = 0; n < pts.length - 1; n++) for (let sub = 0; sub < 3; sub++) {
    const u = (n + sub / 3) / (pts.length - 1);
    const [a, b] = [pts[n], pts[n + 1]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const x = a[0] + ((b[0] - a[0]) * sub) / 3;
    const y = a[1] + ((b[1] - a[1]) * sub) / 3;
    const bite = (k: number): number => Math.max(0, hash(Math.floor(u * 9), seed, k) - 0.35) * wide * 0.45;
    // (broad, pinched where it is folded over, broad again, and drawn out)
    const pinch = 1 - 0.55 * Math.max(0, 1 - Math.abs(u - kink) / 0.13);
    const full = wide * 0.5 * pinch * (u < 0.68 ? 1 : 1 - ((u - 0.68) / 0.32) * 0.86);
    const [top, low] = [-full + bite(72), full - bite(73)];
    // (bent where it is folded)
    const bow = flip * wide * 0.7 * (u < kink ? (kink - u) / kink : 0) ** 1.5;
    for (let v = top; v <= low; v += 0.45) {
      if (u < hash(Math.floor((v + 40) / 2.4), seed, 74) * 0.3) continue;
      const X = Math.floor(x - dy * (v + bow));
      const Y = Math.floor(y + dx * (v + bow));
      if (X < 1 || Y < 1 || X >= px.w - 1 || Y >= px.h - 1) continue;
      const e = (v - top) / Math.max(1, low - top);
      const under = u > kink === flip > 0;
      cells.set(Y * px.w + X, Math.abs(e - fold) < 0.13 ? 0 : e < 0.16 ? (under ? 2 : 3) : e < fold ? (under ? 1 : 2) : under ? 0 : 1);
    }
  }
  for (const [k] of cells) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!cells.has(k + oy * px.w + ox)) px.set((k % px.w) + ox, Math.floor(k / px.w) + oy, INK);
  for (const [k, tone] of cells) {
    // (lit by the skull's fire as it comes near it)
    const near = hot > 0 && !cells.has(k + 1) ? hot : 0;
    px.set(k % px.w, Math.floor(k / px.w), near > 0.6 ? FLAME[3] : near > 0.2 ? FLAME[2] : CLOTH[tone]);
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
/** Where each one's breast is as it is torn, and the skull's jaws, and his fist: picture dots from his place. */
const FROM: readonly XY[] = [[-58, -36], [-148, -52], [-100, -90]];
const JAWS: XY = [-34, -72];
const FIST: XY = [37, -78];
/** `u` 0 to 1: how far along it is (0.45: the great moment). */
export function paintStream(u = 0.45): Px {
  const { w, h, ax, ay } = STREAM;
  const px = new Px(w, h);
  const go = u - 0.45;
  const wayOf = (i: number, k: number, past: boolean) => {
    const a: XY = [FROM[i][0] + (hash(i, k, 1) - 0.4) * 16 + ax, FROM[i][1] + (hash(i, k, 2) - 0.45) * 44 + ay];
    const z: XY = past ? [FIST[0] + ax, FIST[1] + ay] : [JAWS[0] + ax, JAWS[1] + ay];
    const lift = (hash(i, k, 3) - 0.5) * 24;
    const b: XY = [a[0] + (z[0] - a[0]) * 0.35, a[1] + (z[1] - a[1]) * 0.3 + lift];
    const c: XY = [a[0] + (z[0] - a[0]) * 0.72, z[1] + (past ? -34 : lift * 0.4)];
    return (t: number): [number, number] => bez(a, b, c, z, Math.max(0, t));
  };
  for (let i = 0; i < 3; i++) for (let k = 0; k < 9; k++) {
    const p = wayOf(i, k, false)(Math.min(0.94, 0.08 + 0.1 * k + go));
    puff(px, p[0], p[1] - 3, (11 - k * 0.9) * (0.8 + 0.4 * hash(i, k, 5)), i * 10 + k);
  }
  // (great pieces where they are torn off, smaller and closer together as they go in)
  for (let i = 0; i < 3; i++) for (let k = 0; k < 11; k++) {
    const past = k === 4 || k === 8;
    const t = 0.9 * ((k + 0.7 * hash(i, k, 8)) / 11) ** 1.15 + go;
    if (t < 0 || t > 0.95) continue;
    const big = past ? 0.6 : 1 - 0.6 * t;
    rag(px, wayOf(i, k, past), t, (26 + 26 * hash(i, k, 9)) * big, (9 + 8 * hash(i, k, 6)) * big, i * 20 + k, past ? 0.3 : t > 0.7 ? 0.8 : t > 0.42 ? 0.4 : 0);
  }
  // (ash: broken flecks, in clots, along the same ways)
  for (let i = 0; i < 3; i++) for (let k = 0; k < 46; k++) {
    const t = hash(i, k, 11) ** 0.8;
    const p = wayOf(i, k % 9, k % 9 === 7)(t);
    const x = Math.floor(p[0] + (hash(i, k, 12) - 0.5) * 30 * (1 - t));
    const y = Math.floor(p[1] + (hash(i, k, 13) - 0.5) * 34 * (1 - t));
    const c = t > 0.7 ? FLAME[hash(i, k, 14) > 0.5 ? 2 : 3] : ['#8d80a6', '#5c5078', '#b9aecb'][k % 3];
    px.set(x, y, c);
    if (k % 2) px.set(x + 1, y, c);
    if (k % 5 === 0) px.set(x, y + 1, c);
  }
  return px;
}
