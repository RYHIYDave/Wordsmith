// THE FOUR SIDE BOSSES' ARRIVALS, HOW THEY MOVE: each boss by his fight's own painter, at his fight's own size, posed a moment at a time
// (seconds of his scene: godot/scripts/boss_cines/{stoker,keyblade,warchief,mistwolf}.gd). Laid out by tools/bake_side_arrivals_acts.ts.
// `turn`, everywhere: degrees he is turned from the game's front, as art/sides_more.ts MORE_TURN; -90 - turn is the same act mirrored
// across the screen, painted anew, never flipped (his weapon stays in its own hand).
import { Px } from '../engine/px';
import type { V3 } from './skeleton';
import type { Sculpt } from '../dev/sculpt';
import { cone3 } from './side_arrivals_kit';
import { stage } from './skin';
import { turnedStage } from './warrior_up';
import { canvasOf, paintMobOn } from './new_mobs3';
import type { Mob } from './new_mobs3';
import { ST_REST } from './stoker';
import { stokerAct } from './stoker_moves';
import type { StKey } from './stoker_moves';
import { FIRE_REST, grownBits, KEY_BLADE, KEY_FLAME, KEY_K, keyAtHip } from './key_bearers';
import { KNIFE_REST } from './cultists';
import { chiefAt, CHIEF_CARRIES, CHIEF_STAND, clubDirOf, sculptChief9, sculptWolf9, WOLF_STAND } from './f9_bosses_sculpt';
import type { ChiefPose, WolfPose } from './f9_bosses_sculpt';
import { chiefStill, posed, wolfStill } from './f9_bosses_moves';
import type { Key } from './f9_bosses_moves';
import { hash } from './side_arrivals';

export interface Shot { px: Px; ax: number; ay: number }
export const mirrored = (turn: number): number => -90 - turn;
const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
/** A number through its keys, eased between. */
export const along = (keys: ReadonlyArray<readonly [number, number]>, t: number): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
  return keys[keys.length - 1][1];
};

/** A mob on the bones at `t` of its stand, turned `turn`. */
export function mobAt(m: Mob, t: number, turn: number, which = 'stand'): Shot {
  const c = canvasOf(m);
  // (room either side alike, whichever way he is turned)
  const w = Math.max(c.ax, c.w - c.ax) * 2 + 60;
  const h = c.h + 40;
  const ax = w / 2;
  const ay = c.ay + 20;
  const mm: Mob = { ...m, canvas: { ...c, w, h, ax, ay } };
  const st = turnedStage(stage('front', ax, ay, { w, h } as never), turn);
  return { px: paintMobOn(mm, which, t, st).px, ax, ay };
}

// =============================================================================================
// THE STOKER: the shovel in, the fire choked; the burst; the shovel up, and round; the shovel down

type Bones = Record<string, number>;
const R = ST_REST as unknown as Bones;
/** (his scene's own moments: stoker.gd) */
export const STOKE = { long: 3.6, burst: 1.3 } as const;
const HOLD: StKey = { body: { pz: R.pz - 4, px: 3, pitch: 9, bend: 12, yaw: -4, twist: 10, hunch: 16, faceUp: -12, lfx: R.lfx + 10, rfx: R.rfx - 9 }, grip: [22, -28, 60], az: 8, el: -10, hold: 14, face: [0, 0, 1], on: 1, al: 42, wl: [-0.2, 0.9, -0.4], wr: [-0.6, -0.8, -0.1] };
const step = { lfx: R.lfx, rfx: R.rfx };
const RAISED: StKey = { body: { ...step, pz: R.pz + 2, px: -3, pitch: -8, bend: -10, twist: -14, hunch: 2, faceUp: 10, faceTurn: 0, lfy: R.lfy + 5, rfy: R.rfy - 5 }, grip: [6, -54, 94], az: -76, el: 74, hold: 42, face: [1, 0, 0], left: [8, 26, -36], wl: [-0.4, 1, 0.1], wr: [-0.2, -1, -0.2] };
export const STOKER_KEYS: ReadonlyArray<readonly [number, StKey]> = [
  [0, HOLD],
  [0.3, { ...HOLD, body: { ...HOLD.body, px: -5, pitch: 3, bend: 6, twist: 22, yaw: -10 }, grip: [4, -34, 62], el: -8 }],
  // (IN THROUGH THE GRATE, to the end of his reach)
  [0.46, { ...HOLD, body: { ...HOLD.body, pz: R.pz - 8, px: 10, pitch: 20, bend: 22, twist: -4, faceUp: -20 }, grip: [46, -18, 56], el: -14 }],
  [0.6, { ...HOLD, body: { ...HOLD.body, pz: R.pz - 8, px: 9, pitch: 20, bend: 22, twist: -4, faceUp: -20 }, grip: [45, -18, 58], el: -10, face: [0, -0.9, 0.2] }],
  [0.88, { ...HOLD, body: { ...HOLD.body, px: 0, pitch: 6, bend: 9, faceUp: -10 }, grip: [16, -30, 58], el: -20, face: [0, -0.5, 0.8] }],
  [1.28, { ...HOLD, body: { ...HOLD.body, px: 2, pitch: 10, bend: 13, faceUp: -14 }, grip: [15, -30, 56], el: -24, face: [0, -0.2, 1] }],
  // (thrown back on his heels by it)
  [1.38, { ...HOLD, body: { ...HOLD.body, pz: R.pz - 1, px: -9, pitch: -12, bend: -12, faceUp: 14, twist: 0 }, grip: [10, -42, 70], az: -20, el: 20, hold: 26, on: 0, left: [20, 22, 0] }],
  [1.68, RAISED],
  [2.55, { ...RAISED, body: { ...RAISED.body, pitch: -10, bend: -12, faceUp: 4 }, grip: [8, -54, 97] }],
  // (and down, its blade on the floor at his right, as he stands)
  [2.72, { ...RAISED, body: { ...RAISED.body, pitch: -12, bend: -13, faceUp: 6 }, grip: [4, -54, 100] }],
  [2.9, { body: { pz: R.pz - 5, px: 3, pitch: 8, bend: 10, hunch: 16, faceUp: 2 }, grip: [R.rhx + 1, R.rhy - 3, R.rhz - 2] }],
  [3.3, {}],
  [3.6, {}],
];
/** (round to his right, a step to each third of it) */
export const ROUND_AT: ReadonlyArray<readonly [number, number, 'L' | 'R']> = [[1.6, 1.88, 'L'], [1.88, 2.18, 'R'], [2.18, 2.46, 'L']];
export const stokerTurn = (t: number): number => ROUND_AT.reduce((a, [t0, t1]) => a - 60 * ease((t - t0) / (t1 - t0)), 90);
const stokerMob3 = (shade: boolean): Mob => stokerAct(STOKE.long, STOKER_KEYS, {
  heat: (m) => (shade ? 0 : along([[0, 0.2], [0.9, 0.05], [STOKE.burst, 0.1], [1.4, 1.35], [2.9, 1.35], [3.6, 0.5]], m.t)),
  door: (m) => along([[1.42, 0], [1.62, 1], [2.95, 1], [3.2, 0]], m.t),
  load: (m) => ({ n: m.t < 0.5 ? 1 : m.t < 0.6 ? 0.5 : 0, hot: 0 }),
}, (t) => {
  // (each foot off the floor as he goes round on the other)
  const up = (f: 'L' | 'R'): number => ROUND_AT.reduce((a, [t0, t1, g]) => a + (g === f && t > t0 && t < t1 ? 5 * Math.sin((Math.PI * (t - t0)) / (t1 - t0)) : 0), 0);
  return { lfz: (R.lfz ?? 0) + up('L'), rfz: (R.rfz ?? 0) + up('R') } as never;
});
let _st: Mob | null = null;
/** He, `t` into it, seen as the furnace stands (`mirror`: in the left far wall). */
export function stokerShot(t: number, mirror: boolean): Shot {
  const m = (_st ??= stokerMob3(false));
  const a = stokerTurn(t);
  const s = mobAt(m, t, mirror ? mirrored(a) : a);
  // THE FIRE BEHIND HIM AND ITS LIGHT ON HIM: the side of him toward the mouth white-hot along its edge
  const k = along([[STOKE.burst, 0], [1.38, 1], [2.5, 0.85], [3.3, 0]], t);
  if (k > 0) litBy(s.px, mirror ? -1 : 1, k);
  return s;
}
/** Light laid on a figure from one side: warm by its outline there, falling off in four steps. */
export function litBy(px: Px, side: number, k: number): void {
  const C = [[255, 238, 200], [255, 186, 120], [236, 104, 64], [168, 48, 44]];
  const a = (x: number, y: number): number => (x < 0 || y < 0 || x >= px.w || y >= px.h ? 0 : px.d[(y * px.w + x) * 4 + 3]);
  const src = px.d.slice();
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4;
    if (!px.d[i + 3]) continue;
    let deep = 99;
    for (let j = 1; j <= 11; j++) if (!a(x + side * j, y - (j >> 1))) { deep = j; break; }
    if (deep > 11) continue;
    const n = hash(x >> 1, y >> 1, 3) * 2;
    const st = deep + n < 3 ? 0 : deep + n < 5.5 ? 1 : deep + n < 9 ? 2 : 3;
    const w = k * [0.85, 0.66, 0.42, 0.24][st];
    const lum = 0.45 + (0.55 * (src[i] + src[i + 1] + src[i + 2])) / 420;
    for (let c = 0; c < 3; c++) px.d[i + c] = Math.min(255, src[i + c] * (1 - w) + C[st][c] * Math.min(1.1, lum) * w);
  }
}
/** His outline as the fire throws it on the wall beside him, on the wall's own slope; `k` times his size. Its foot's middle is the picture's point. */
export function stokerShade(t: number, mirror: boolean, k: number): Shot {
  const s = mobAt((_st ??= stokerMob3(false)), t, along([[1.3, 20], [2.5, -70]], t));
  const W = Math.ceil(s.px.w * k);
  const H = Math.ceil(s.px.h * k + W / 2);
  const out = new Px(W, H);
  const ax = Math.round(s.ax * k);
  const ay = Math.round(s.ay * k + W / 4);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    // (the left far wall falls away to the left, the right one to the right)
    const up = ay - y + (mirror ? (x - ax) / 2 : -(x - ax) / 2);
    const X = Math.floor(s.ax + ((x - ax) / k) + (hash(0, Math.floor(up / 5), 4) - 0.5) * 1.6);
    const Y = Math.floor(s.ay - up / k);
    if (X >= 0 && Y >= 0 && X < s.px.w && Y < s.px.h && s.px.d[(Y * s.px.w + X) * 4 + 3]) out.set(x, y, '#120810');
  }
  return { px: out, ax, ay };
}

const smooth = (a: number, b: number, v: number): number => ease((v - a) / (b - a));
const noise = (x: number, y: number, s: number): number => {
  const i = Math.floor(x); const j = Math.floor(y); const u = ease(x - i); const v = ease(y - j);
  const g = (p: number, q: number): number => hash(i + p, j + q, s);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
};
const fbm = (x: number, y: number, s: number): number => noise(x, y, s) * 0.5 + noise(x * 2.1 + 7, y * 2.1, s) * 0.3 + noise(x * 4.3 + 3, y * 4.3, s) * 0.2;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** THE COAL'S OWN LIGHT: white-hot to cherry, down to a dark wine red (the Chained One's gateway is orange). */
const CHERRY = ['#1c0a14', '#3c101c', '#6e1a24', '#ac3430', '#de6448', '#f8a878', '#ffe2b8'];

/** THE WALL THE FIRE FINDS, without his shadow: `long` dots from the room's far corner, `high` up; the light a torn pool of it, falling away in steps, gone before the corner, the top and the far end. */
export function litWall(mirror: boolean, long = 400, high = 380): Shot {
  const px = new Px(long, high + long / 2);
  for (let u = 0; u < long; u++) for (let v = 0; v < high; v++) {
    const x = mirror ? u : long - 1 - u;
    const y = Math.round(high + u / 2 - v) - 1;
    if (y < 0 || y >= px.h) continue;
    const row = Math.floor(v / 18);
    const uu = u + (row % 2) * 18;
    const joint = v % 18 < 1.5 || uu % 36 < 1.5;
    const lip = v % 18 > 15.5 || uu % 36 > 34;
    const du = (u - 185) / 190;
    const dv = v < 130 ? (v - 130) / 330 : (v - 130) / 235;
    const r = Math.hypot(du, dv);
    // (block by block, as rough stone takes it, and torn between)
    const L0 = 1.06 - r * 1.04 + (hash(Math.floor(uu / 36), row, 5) - 0.5) * 0.17 + (fbm(u / 30, v / 30, 7) - 0.5) * 0.3;
    const edge = Math.min(smooth(6, 60, u), smooth(long - 4, long - 70, u), smooth(high - 4, high - 80, v));
    const L = L0 * edge;
    if (L < 0.14 + dither(x, y) * 0.16) continue;
    let tone = Math.min(4.6, L * 5.4) + (dither(x, y) - 0.5) * 0.8;
    if (joint) tone -= 1.3; else if (lip) tone += 0.5;
    px.set(x, y, CHERRY[Math.max(0, Math.min(5, Math.floor(tone)))]);
  }
  return { px, ax: mirror ? 0 : long - 1, ay: high };
}

/** THE BLAST out of the burst mouth, `a` seconds old: one low torn billow of it along the floor into the room, thrown out in a tenth of a second, in rags by a half. (To the left and down; `mirror`, to the right.) */
export function blast(a: number, mirror: boolean): Shot {
  const W = 300;
  const H = 250;
  const px = new Px(W, H);
  const root: V3 = [W - 46, 104, 0];
  const L = 160 * (1 - Math.exp(-a / 0.07));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = root[0] - x;
    const dy = y - root[1];
    // (along its way, down the screen by half; and off it: higher over it than under it)
    const s = dx * 0.894 + dy * 0.447;
    const p = dy * 0.894 - dx * 0.447;
    if (s < -20 + 16 * noise(y / 5, 2, 8)) continue;
    const wide = (p < 0 ? 30 + s * 0.4 : 20 + s * 0.17) * (0.75 + 0.6 * noise(s / 24 - a * 16, 1, 9));
    const n = fbm(s / 40 - a * 11, p / 17 + (a * 5 * p) / (Math.abs(p) + 14), 4);
    const front = Math.max(0, (s - L + 40) / 40);
    const gone = Math.max(0, a - 0.12) * (2.3 - 0.9 * Math.min(1, s / 200));
    const v = 1.05 - Math.pow(Math.abs(p) / wide, 1.7) - front * front - gone * 1.15 + (n - 0.5) * (1.1 + a * 2.6);
    if (v < 0.12) continue;
    const hot = v * 3.4 + 3.4 - s / 95 - a * 3.4 + (dither(x, y) - 0.5) * 0.8;
    px.set(mirror ? W - 1 - x : x, y, CHERRY[Math.max(1, Math.min(6, Math.floor(hot)))]);
  }
  return { px, ax: mirror ? W - 1 - root[0] : root[0], ay: root[1] };
}

// =============================================================================================
// THE KEYBEARERS: back to back, their heads bowed; up; each a key out of the air, hung at his hip; and each his own way

export const KEYS = { up: 0.98, reach: 1.86, take: 2.08, hung: 2.46 } as const;
type Pose = Record<string, number>;
const mobPosed = (m: Mob, rest: Pose, keys: ReadonlyArray<readonly [number, Pose]>, hand: 'L' | 'R'): Mob => {
  let was = rest;
  const full = keys.map(([at, p]) => { was = { ...was, ...p }; return { at, pose: was as never, ease: 'io' as const }; });
  return {
    ...m,
    stand: { ...m.stand, rest: rest as never, motion: { keys: full as never } },
    bits: (st, mo) => {
      const all = m.bits(st, mo);
      if (mo.t >= KEYS.hung) return all;
      const bits = all.filter((b) => b.part !== 'key');
      if (mo.t < KEYS.take) return bits;
      const put: { part: string; piece: string; shape: never }[] = [];
      const h = (hand === 'L' ? mo.s.handL : mo.s.handR) as V3;
      const fall = Math.max(0, 1 - (mo.t - KEYS.take) / 0.3);
      keyAtHip(((part: string, piece: string, shape: never) => put.push({ part, piece, shape })) as never, h, [0, 0, -1], mo.s.belly[1] as V3, Math.sin(mo.t * 24) * 2 * fall);
      return [...bits, ...grownBits(put as never, KEY_K)];
    },
  };
};
const KR = KNIFE_REST as unknown as Pose;
const FR = FIRE_REST as unknown as Pose;
/** (his blade point down before him, both fists on it; up; the key taken in his left) */
const BLADE = mobPosed(KEY_BLADE, KR, [
  [0, { pitch: 0, bend: 12, twist: 0, yaw: 0, faceUp: -36, faceTurn: 0, lfx: -1, lfy: 3.6, rfx: 1, rfy: -3.6, lk: 0, rk: 0, rhx: 8.5, rhy: 2.5, rhz: -9, re: 0, wAz: 0, wEl: -84, lhx: 8.5, lhy: -2.5, lhz: -7.6, le: 0 }],
  [0.94, {}],
  // (up, and his blade with him: out before him, long and level with his eyes)
  [1.08, { pitch: -3, bend: 0, faceUp: 12, faceTurn: 24, rhx: 10, rhy: -5, rhz: -1, re: 20, wAz: -8, wEl: 34, lhx: 6, lhy: 4, lhz: -13, le: -8 }],
  [1.3, { faceUp: 5, wEl: 28 }],
  // (the blade up out of the way as his left goes up for the key)
  [KEYS.reach, { rhx: KR.rhx, rhy: KR.rhy - 1, rhz: KR.rhz - 3, re: KR.re, wAz: KR.wAz, wEl: 60, faceUp: 14, faceTurn: 6 }],
  [KEYS.take, { lhx: 11, lhy: 3, lhz: 8, le: -10, faceUp: 22 }],
  [2.2, { lhz: 4 }],
  [KEYS.hung, { lhx: 5, lhy: 3, lhz: -13, le: -8, faceUp: -8, bend: 6 }],
  [2.7, KR],
  [4, KR],
], 'L');
const FLAME = mobPosed(KEY_FLAME, FR, [
  [0, { pitch: 0, bend: 12, faceUp: -36, lhx: 9, lhy: 2, lhz: -9 }],
  [0.94, {}],
  [1.08, { pitch: -3, bend: 0, faceUp: 12, faceTurn: -24, lhx: 11, lhz: -1 }],
  [1.3, { faceUp: 5 }],
  [KEYS.reach, { faceUp: 14, faceTurn: -6 }],
  [KEYS.take, { rhx: 11, rhy: -3, rhz: 8, re: 10, faceUp: 22 }],
  [2.2, { rhz: 4 }],
  [KEYS.hung, { rhx: 5, rhy: -3, rhz: -13, re: 8, faceUp: -8 }],
  [2.7, FR],
  [4, FR],
], 'R');
export const bearerShot = (flame: boolean, t: number, turn: number): Shot => mobAt(flame ? FLAME : BLADE, t, turn);
export const bearerWalk = (flame: boolean, t: number, turn: number): Shot => mobAt(flame ? KEY_FLAME : KEY_BLADE, t, turn, 'walk');

// =============================================================================================
// THE TROLL CHIEFTAIN: chewing, his back to us; the haunch put down; up, round, and the ground with him

export const CHIEF_CAN2 = { w: 620, h: 640, ax: 310, ay: 500 } as const;
/** (his scene's moments: warchief.gd) */
export const CHIEFT = { act: 0.45, drop: 1.02, heave: 1.3, up: 1.5, down: 2.75, long: 3.7 } as const;
const SITS: Partial<ChiefPose> = { hip: [0, 0, -26], lean: 14, headUp: -6, jaw: 0.3, footL: [31, 22, 5], footR: [31, -22, 5], fistR: [14, -46, 33], clubEnd: [60, -82, 34], fistL: [24, 44, 72], carry: 0, elbowR: [-0.3, -0.8, -1] };
const LOW = CHIEF_CARRIES.low;
const CHIEF_BASE: ChiefPose = { ...CHIEF_STAND, carry: 0, elbowR: [-0.3, -0.8, -1] };
const STILL0 = chiefStill(0);
const CHIEF_KEYS: Key<ChiefPose>[] = [
  [CHIEFT.act, SITS],
  [0.6, { headUp: 12, jaw: 0.05, lean: 6 }],
  [0.78, {}],
  // (the haunch down on the grass at his left)
  [CHIEFT.drop, { fistL: [22, 58, 32], lean: 26, twist: 12, headUp: -2 }],
  [1.14, { fistL: [34, 40, 30], twist: 0 }],
  // (gathered: down on his fists, his feet drawn in under him)
  [CHIEFT.heave, { hip: [6, 0, -30], lean: 40, headUp: -10, footL: [12, 24, 5], footR: [-6, -24, 5], fistR: [22, -46, 36], clubEnd: [60, -74, 34], fistL: [40, 34, 32], jaw: 0.1 }],
  // (UP: hips, back, and the club last, torn round over his head)
  [1.4, { hip: [4, 0, -8], lean: 20, twist: 26, headUp: -8, fistR: [20, -50, 60], clubEnd: [10, -100, 56], fistL: [30, 44, 40], jaw: 0.5 }, 'in'],
  [CHIEFT.up, { hip: [0, 0, 4], lean: -6, twist: -14, headUp: 14, fistR: [6, -44, 100], clubEnd: [-18, -74, 134], fistL: [26, 52, 44], jaw: 1, footL: [17, 25, 5], footR: [-12, -24, 5] }, 'lin'],
  // (the foot stamped, his weight down on it, and the roar)
  [1.64, { hip: [5, 0, -7], lean: 12, headUp: 6 }],
  [1.95, { hip: [3, 0, -4], lean: 9, headUp: 9, jaw: 1 }],
  [2.45, { hip: [3, 0, -5], lean: 12, headUp: 5, jaw: 0.9 }],
  // (the club down to his side, its head on the ground)
  [CHIEFT.down, { hip: [5, 0, -8], lean: 15, twist: 0, headUp: 0, jaw: 0.4, fistR: [14, -46, 52], clubEnd: [54, -84, 36], fistL: [16, 38, 28] }, 'in'],
  [3.3, { ...STILL0, fistR: LOW.fistR, clubEnd: LOW.clubEnd, elbowR: LOW.elbow, carry: 0 }],
  [CHIEFT.long, {}],
];
/** (round with the heave: most of it in the leap up, a last step to face the hero) */
export const chiefTurn = (t: number): number => along([[1.02, 135], [CHIEFT.heave, 150], [CHIEFT.up, 283], [2.4, 285], [3.0, 270], [4, 270]], t);
export function chiefShot(t: number, mirror: boolean, sits = false, chew = 0): Shot {
  const last = t >= CHIEFT.long - 1e-6;
  let p: ChiefPose = sits ? { ...CHIEF_BASE, ...SITS, elbowR: CHIEF_BASE.elbowR } : posed(CHIEF_BASE, CHIEF_KEYS, t);
  if (sits) {
    // (a pull at the meat with his whole back, and chewing)
    const a = chew * 2 * Math.PI;
    p = { ...p, breath: 0.5 + 0.5 * Math.sin(a), lean: 14 - 5 * Math.max(0, Math.sin(a)), headUp: -6 + 9 * Math.max(0, Math.sin(a)), jaw: 0.3 + 0.3 * Math.sin(a * 2), fistL: [24 - 2 * Math.sin(a), 44, 72 - 5 * Math.max(0, Math.sin(a))] };
  }
  if (!last && t > 1.6 && t < 2.45) p = { ...p, hip: [p.hip[0], p.hip[1], p.hip[2] + (Math.round(t * 30) % 2 ? 0.7 : -0.7)], jaw: p.jaw - (Math.round(t * 15) % 2 ? 0.12 : 0) };
  const turn = chiefTurn(sits ? 0 : t);
  const yaw = 45 + (mirror ? mirrored(turn) : turn);
  const d = sculptChief9('front', p, yaw, CHIEF_CAN2, { arm: true, with: t < CHIEFT.drop ? haunch(p) : undefined });
  void chiefAt; void clubDirOf;
  return { px: d.px, ax: CHIEF_CAN2.ax, ay: CHIEF_CAN2.ay };
}
const haunch = (p: ChiefPose) => (sc: Sculpt, W: (q: V3) => V3, mats: { bone: number }): void => {
  const at = (f: number, l: number, u: number): V3 => W([p.fistL[0] + f, p.fistL[1] + l, p.fistL[2] + p.hip[2] + u]);
  cone3(sc, mats.bone, at);
};
/** The haunch by itself, where it was put, and as it is thrown. */
export function haunchAlone(spin: number): Shot {
  const d = sculptHaunch(spin);
  return { px: d.px, ax: 90, ay: 90 };
}
import { sculptHaunch } from './side_arrivals_kit';

// =============================================================================================
// THE MIST WOLF: under, up out of the mist head and shoulders first, down at the hero, and as it stands

export const WOLF_CAN2 = { w: 640, h: 480, ax: 320, ay: 380 } as const;
/** (its scene's moments: mistwolf.gd) */
export const WOLFT = { rise: 1.7, up: 2.12, long: 3.7 } as const;
const PAWS = { pawFL: WOLF_STAND.pawFL, pawFR: WOLF_STAND.pawFR, pawHL: WOLF_STAND.pawHL, pawHR: WOLF_STAND.pawHR };
const W0: WolfPose = { ...wolfStill(0), turn: 0, roll: 0, pawsTurn: 0 };
const WOLF_KEYS: Key<WolfPose>[] = [
  // (under the mist: its head level before it, ears up)
  [0, { root: [0, 0, 0], pitch: -18, headUp: -9, headTurn: 0, jaw: 0.1, tailUp: -10, ...PAWS }],
  [WOLFT.rise, { pitch: -26, headUp: 26, jaw: 0.15, root: [-6, 0, 4], pawFL: [34, 9, 22], pawFR: [40, -9, 30] }],
  // (UP, its forelegs flung out of it, its throat high)
  [1.98, { pitch: -28, headUp: 22, jaw: 0.5, root: [-4, 0, 6], pawFL: [48, 11, 40], pawFR: [54, -11, 52] }],
  // (down on them, before the hero, its head brought low at him)
  [WOLFT.up, { pitch: -6, headUp: 2, jaw: 0.9, root: [8, 0, 2], pawFL: [36, 13, 3], pawFR: [42, -13, 3], tailUp: 12 }, 'in'],
  [2.24, { pitch: 5, headUp: -3, jaw: 1, root: [10, 0, -3] }],
  [2.6, { pitch: 3, headUp: -5, jaw: 0.75, headTurn: 8, root: [9, 0, -2] }],
  [2.95, { headTurn: -4, jaw: 1, headUp: -2 }],
  [3.45, { ...W0 }],
  [WOLFT.long, {}],
];
export function wolfShot(t: number, turn: number): Shot {
  const p = { ...posed(W0, WOLF_KEYS, t), t: t < WOLFT.long - 1e-6 ? t : 0 };
  return { px: sculptWolf9('front', p, 45 + turn, WOLF_CAN2).px, ax: WOLF_CAN2.ax, ay: WOLF_CAN2.ay };
}
