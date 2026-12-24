// THE CANTOR'S ENTRANCE: HIS ECHO ANSWERS (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports this file: his
// entrance's pictures are painted from it alone, and his fight's Mob (art/cantor.ts) is as it was.
//
// WHAT HE CARRIES (art/cantor.ts, his brief): a long staff with a crook at its head and a bronze bell hung in it. THE BELL HE SWINGS IS THAT
// ONE: the staff thrust up one-handed over his head and swept wide, the bell flung out on its crook.
//
// HIS MOVES (each a list of pictures; the times: CS): `idle`, far off, swinging his bell slowly where he stands; `march`, a step, a stroke, a
// step; `stop`; `strike`, the bell struck where he stands; `lift` and `hold`, the staff thrust up; `last`, its foot brought down on the rock,
// one stroke, and he stands as his fight has him. THE ECHOES DO EXACTLY THESE, exactly late, in the see-through pink his fight's sound-copies
// are painted in (art/cantor.ts ghostInto): out of the rock as they do them (`paintEcho` with a wall), and at the last to dust.
// Frame: x the way he faces, y to his left, z up.

import { CANTOR, CANTOR_REST, FOOT0, G0, MORE_BELLS, MORE_NODS, airRing, bellMouth, bodyBits, byCurves, carried, curve, holding, staffOf } from './cantor';
import { INK, PINK, hash } from './kit';
import { FLAME, SOCKET } from './mkit';
import { TILE3, momentOf, paintBits, posedOfMob } from './new_mobs3';
import type { Mob, MobMove, Moment } from './new_mobs3';
import { Px, rgba } from '../engine/px';
import { norm } from './skeleton';
import type { Bones, V3 } from './skeleton';
import type { Sheet, Stage } from './skin';
import { sideCanvas, sideStage } from './mob_turned';
import { MORE_TURN } from './sides_more';
import type { WuSide } from './warrior_up';

type P = Partial<Bones>;
const R = CANTOR_REST;
const D = Math.PI / 180;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (u: number): number => { const k = clamp01(u); return k * k * (3 - 2 * k); };

/**
 * ITS TIMES, seconds: a round of the walk (two steps, one stroke), its stroke; how he stops; the strike and its stroke; the lift; the last
 * stroke. How fast he comes on, tiles a second; how far a stop still carries him.
 */
export const CS = { round: 1.2, stroke: 0.6, stop: 0.5, strike: 0.9, strikeAt: 0.4, lift: 0.36, hold: 0.4, last: 0.66, lastAt: 0.24, idle: 2.4, dust: 0.6, pace: 1.6 } as const;
/** (how long a foot of the walk is down, seconds) */
const FOOT_DOWN = 0.66;
/** Stopping, his front foot stays where it came down and the rest of him comes up over it: so far on, tiles, slowing to nothing. */
export const STOP_ON = (CS.pace * FOOT_DOWN) / 2;
export const STOP_POW = (CS.pace * CS.stop) / STOP_ON;
export const stopOn = (t: number): number => STOP_ON * (1 - Math.pow(1 - clamp01(t / CS.stop), STOP_POW));
/** How far behind the wall's face an echo that only steps out of it (the choir's) is as it begins, and how far before it as it ends, tiles. */
export const RISE = { from: -0.55, to: 0.3 } as const;
/** How far behind the wall's face the first two begin their walk out of it, tiles. */
export const LATE_FROM = -0.4;

// ---------------------------------------------------------------------------------------------
// HOW HE STANDS AT EACH MOMENT: his body, his hands off his shoulders, his staff by how far it leans to his right (`th`) and forward (`fo`),
// degrees, and how far up it he holds it (`G`)

interface Key { px: number; py: number; pz: number; pitch: number; roll: number; yaw: number; twist: number; bend: number; side: number; up: number; turn: number; tilt: number; draw: number; lx: number; ly: number; lz: number; hx: number; hy: number; hz: number; th: number; fo: number; G: number }
/** His stand's own first moment, the staff planted: what his fight takes up. */
const Q0 = skeletonlessStand();
function skeletonlessStand(): Key {
  const q = posedOfMob(CANTOR, 'stand', 0);
  return { px: q.px, py: q.py, pz: q.pz - R.pz, pitch: q.pitch, roll: q.roll, yaw: q.yaw, twist: q.twist, bend: q.bend, side: q.side, up: q.faceUp, turn: q.faceTurn, tilt: q.faceTilt, draw: q.draw, lx: q.lhx, ly: q.lhy, lz: q.lhz, hx: q.rhx, hy: q.rhy, hz: q.rhz, th: 0, fo: 0, G: G0 };
}
/** HIS STAFF CARRIED before him, upright, off the floor: what every move of the scene begins and ends in. */
const CARRY: Key = { ...Q0, py: 0, pz: 0, pitch: -3, roll: 0, bend: -4, up: 9, turn: 0, draw: 0.4, lx: 12, ly: 5, lz: -4, hx: 9, hy: -10, hz: 10, th: 5, fo: 0, G: 22 };
/** Drawn back over his other shoulder, his hips and back wound under it; and struck across, all of him thrown off it the other way. */
const DRAWN: Key = { ...CARRY, py: -3, pz: -3, roll: 5, yaw: -9, twist: 22, bend: -6, side: 8, up: 14, turn: 8, tilt: -4, draw: 0.6, lx: 14, ly: 9, lz: 4, hx: 9, hy: -4, hz: 27, th: -24, fo: 0, G: 15 };
const STRUCK: Key = { ...CARRY, px: 2, py: 5, pz: -1, pitch: 0, roll: -7, yaw: 13, twist: -24, bend: -10, side: -9, up: 20, turn: -10, tilt: 5, draw: 0.95, lx: 15, ly: 14, lz: 2, hx: 7, hy: -14, hz: 27, th: 27, fo: 4, G: 13 };
/** THE ANSWER: his chest and his head thrown back, the staff thrust straight up as high as it goes, his other hand flung up as a choirmaster brings his choir in. */
const LIFTED: Key = { ...CARRY, pz: 1.5, pitch: -3, bend: -11, up: 30, draw: 1, lx: 7, ly: 13, lz: 25, hx: 7, hy: -7, hz: 31, th: 10, fo: 0, G: 12 };

const NAMES_K = Object.keys(CARRY) as (keyof Key)[];
/** One smooth way through poses, each part of him by its own curve. */
function through(pts: ReadonlyArray<readonly [number, Key]>, period = 0): (t: number) => Key {
  // (going round, its first pose is its last: said once)
  const own = period ? pts.filter(([at]) => at < period) : pts;
  const c = NAMES_K.map((k) => curve(own.map(([at, q]) => [at, q[k]] as const), period));
  return (t) => Object.fromEntries(NAMES_K.map((k, i) => [k, c[i](t)])) as unknown as Key;
}
/** A foot of his walk (the round `T`, down for more than half of it round `mid`, carried back with the floor), and at rest as he stops. */
function walkFoot(t: number, mid: number, x0: number): [number, number, number] {
  const T = CS.round;
  const v = CS.pace * TILE3;
  const d = ((((t - mid) % T) + T * 1.5) % T) - T / 2;
  if (Math.abs(d) <= FOOT_DOWN / 2) return [x0 - v * d, 0, 0];
  const u = (d > 0 ? d - FOOT_DOWN / 2 : d + T - FOOT_DOWN / 2) / (T - FOOT_DOWN);
  const h = (v * FOOT_DOWN) / 2;
  const sw = v * (T - FOOT_DOWN);
  const u2 = u * u;
  const x = (2 * u2 * u - 3 * u2 + 1) * (x0 - h) - (u2 * u - 2 * u2 + u) * sw + (3 * u2 - 2 * u2 * u) * (x0 + h) - (u2 * u - u2) * sw;
  return [x, 7 * Math.sin(Math.PI * u), 18 * Math.sin(Math.PI * u) * (0.6 - u)];
}
function pose(k: Key, feet: P = {}): P {
  const body: P = { px: k.px, py: k.py, pz: R.pz + k.pz, pitch: k.pitch, roll: k.roll, yaw: k.yaw, twist: k.twist, bend: k.bend, side: k.side, faceUp: k.up, faceTurn: k.turn, faceTilt: k.tilt, draw: k.draw, lhx: k.lx, lhy: k.ly, lhz: k.lz, ...feet };
  return carried(body, [k.hx, k.hy, k.hz], norm([Math.tan(k.fo * D), -Math.tan(k.th * D), 1]), k.G);
}

/** THE WALK'S UPPER HALF, a round: drawn back as he goes onto his right foot, struck across as his left comes down, carried over. */
const SWAY = through([[0, { ...CARRY, hz: 20, hy: -8, th: -8, G: 17, twist: 6 }], [0.3 * CS.round, DRAWN], [CS.stroke, STRUCK], [0.6 * CS.round, { ...STRUCK, th: 30, pz: -2 }], [CS.round, { ...CARRY, hz: 20, hy: -8, th: -8, G: 17, twist: 6 }]], CS.round);
const walkAt = (t: number): P => {
  const k = SWAY(t);
  // (his left foot comes down as the bell is struck, his right a half round after: he sinks into each step and rises over it, his hips going over onto it)
  const a = (t / CS.round) * Math.PI * 2;
  const [lx, lz, lp] = walkFoot(t, CS.stroke + FOOT_DOWN / 2, R.lfx);
  const [rx, rz, rp] = walkFoot(t, FOOT_DOWN / 2, R.rfx);
  return pose({ ...k, pz: k.pz - 1 - 2.6 * Math.cos(2 * a), py: k.py * 0.6 - 3 * Math.sin(a) }, { lfx: lx, lfz: lz, lfp: lp, rfx: rx, rfz: rz, rfp: rp });
};
const WALK0 = SWAY(0);
const stopAt = (t: number): P => {
  const u = smooth(t / CS.stop);
  const k = through([[0, WALK0], [CS.stop, CARRY]])(t);
  const [lx] = walkFoot(0, CS.stroke + FOOT_DOWN / 2, R.lfx);
  const [rx] = walkFoot(0, FOOT_DOWN / 2, R.rfx);
  const step = 4 * Math.sin(Math.PI * clamp01(t / CS.stop));
  return pose({ ...k, pz: k.pz - 3.6 * (1 - u), py: k.py * (0.6 + 0.4 * u) }, { lfx: lx + (R.lfx - lx) * u, lfz: step, rfx: rx - stopOn(t) * TILE3 });
};
const IDLE_S = through([[0, WALK0], [0.35 * CS.idle, DRAWN], [0.55 * CS.idle, STRUCK], [CS.idle, WALK0]], CS.idle);
const STRIKE_S = through([[0, CARRY], [0.24, DRAWN], [CS.strikeAt, STRUCK], [0.5, { ...STRUCK, th: 30, pz: -3 }], [CS.strike, CARRY]]);
const LIFT_S = through([[0, CARRY], [0.12, { ...CARRY, pz: -5, bend: 4, up: 2, hz: 4, lz: -8, th: 4 }], [0.28, { ...LIFTED, pz: 3, hz: 32 }], [CS.lift, LIFTED]]);
/** The last: the staff brought straight down, its foot on the rock beside him (`lastAt`), his weight sunk on it; and up into his stand. */
const LAST_S = through([[0, LIFTED], [0.08, { ...LIFTED, pz: 2.5, hz: 32 }], [CS.lastAt, { ...Q0, pz: -6, pitch: 3, bend: 7, up: 2, draw: 1, G: G0 - 7, lx: 13, ly: 8, lz: -6 }], [0.34, { ...Q0, pz: -5.5, pitch: 3, bend: 6, up: 3, draw: 0.8, G: G0 - 6.6, lx: 13, ly: 8, lz: -6 }], [CS.last, Q0]]);
/** (its foot on the floor from the stroke on, where his fight has it) */
const lastAt = (t: number): P => {
  const k = LAST_S(t);
  const P = pose(k);
  if (t < CS.lastAt) return P;
  const H: V3 = [FOOT0[0], FOOT0[1], (P.rhz as number)];
  return holding({ ...P, lhIn: 0, lhx: k.lx, lhy: k.ly, lhz: k.lz, rhIn: 0 }, H, [0, 0, 1], H[2]);
};
const MOVES: Record<string, { long: number; at: (t: number) => P; loop?: boolean; sway: (t: number) => number }> = {
  // (`sway`: how fast he is going over to his left, for his hem and his pipes, which come after)
  idle: { long: CS.idle, at: (t) => pose(IDLE_S(t)), loop: true, sway: (t) => IDLE_S(t).side },
  march: { long: CS.round, at: walkAt, loop: true, sway: (t) => SWAY(t).side + 4 * Math.sin((t / CS.round) * Math.PI * 2) },
  stop: { long: CS.stop, at: stopAt, sway: (t) => (SWAY(t).side + 4 * Math.sin((t / CS.round) * Math.PI * 2)) * (1 - smooth(t / CS.stop)) },
  strike: { long: CS.strike, at: (t) => pose(STRIKE_S(t)), sway: (t) => STRIKE_S(t).side },
  lift: { long: CS.lift, at: (t) => pose(LIFT_S(t)), sway: () => 0 },
  hold: { long: CS.hold, at: (t) => pose({ ...LIFTED, hz: LIFTED.hz + 0.5 * Math.sin((t / CS.hold) * Math.PI * 2), th: LIFTED.th + 0.8 * Math.sin((t / CS.hold) * Math.PI * 4) }), loop: true, sway: () => 0 },
  last: { long: CS.last, at: lastAt, sway: () => 0 },
};
const nameOf = (k: string): string => `entrance: ${k}`;
/** A struck bell: swinging hard, dying away. */
const ringOut = (tau: number, k: number): number => (tau < 0 ? 0 : k * Math.exp(-tau * 3.2) * Math.cos(tau * 21));
/** When the bell is struck in each move. */
export const STROKE: Record<string, number> = { idle: 0.55 * CS.idle, march: CS.stroke, strike: CS.strikeAt, lift: 0.28, last: CS.lastAt };
/** THE BELL, half as big again as his fight has it, for the scene alone; its own size again as his fight takes him up. */
const BIG = 1.5;
for (const [k, mv] of Object.entries(MOVES)) {
  const at = STROKE[k];
  MORE_BELLS[nameOf(k)] = (t) => {
    let swing = at === undefined ? (k === 'hold' ? 0.5 * Math.sin((t / CS.hold) * Math.PI * 2) : 0.3) : ringOut(t - at, 1.3) - (t < at ? 0.9 * smooth(t / at) : 0);
    if (k === 'march' || k === 'idle') swing += ringOut(t + mv.long - at, 1.3);
    if (k === 'stop') swing = ringOut(t + CS.round - CS.stroke, 1.3);
    if (k === 'last') swing *= 1 - smooth((t - 0.45) / 0.2);
    return { swing, fling: 0, big: k === 'last' ? BIG + (1 - BIG) * smooth((t - CS.lastAt) / 0.3) : BIG };
  };
  // (his crown of pipes goes over a twelfth of a second after the rest of him, and a little further)
  MORE_NODS[nameOf(k)] = (t) => [-0.011 * (mv.sway(mv.loop ? t - 0.085 + mv.long : Math.max(0, t - 0.085)) - mv.sway(t)) * 1.6, 0];
}
const JAW: Record<string, (t: number) => number> = { lift: (t) => smooth(t / 0.3), hold: () => 1, last: (t) => 1 - smooth(t / 0.4) };
const mobMove = (k: string): MobMove => {
  const mv = MOVES[k];
  return { name: nameOf(k), motion: { keys: byCurves(mv.long, 30, mv.at), ...(mv.loop ? { loop: 0 } : {}) }, rest: CANTOR_REST, jaw: JAW[k] ?? (() => 0), ...(k === 'march' ? { period: CS.round, ground: CS.pace * TILE3 } : {}) };
};
/** (his hem swings from side to side against his shoulders, a moment after them: cloth hangs back by how he has come) */
export const swung = (m: Moment): Moment => {
  const k = m.move?.replace('entrance: ', '') ?? '';
  const mv = MOVES[k];
  if (!mv) return m;
  const s = mv.sway(mv.loop ? m.t - 0.1 + mv.long : Math.max(0, m.t - 0.1));
  return { ...m, come: [k === 'march' ? 1.6 : 0, s * 0.62, 0] };
};
export const CANTOR_ENTRANCE: Mob = {
  ...CANTOR, more: Object.fromEntries(Object.keys(MOVES).map((k) => [k, mobMove(k)])),
  bits: (st, m) => {
    const bits = CANTOR.bits(st, swung(m));
    if (!m.bare) rung(st, m);
    return bits;
  },
};

/** THE BELL RUNG, seen: rings of his sound in the air round it (as his fight rings it: art/cantor.ts airRing). NO STREAK behind the staff's head as it sweeps: solid, it made a scythe of it. */
function rung(st: Stage, m: Moment): void {
  const k = m.move?.replace('entrance: ', '') ?? '';
  const how = m.move === undefined ? undefined : MORE_BELLS[m.move];
  if (!how) return;
  const sf = staffOf(m.s, m.q);
  const mouth = bellMouth(sf.foot, sf.up, m.s.chest[1], how(m.t).swing, 0);
  const at = STROKE[k];
  const long = MOVES[k].long;
  // (three rings to a stroke, one after another; held, a ring and a ring and a ring)
  for (let j = 0; j < 3; j++) {
    let tau = k === 'hold' ? ((m.t + (j * long) / 3) % long) * 1.1 : m.t - (at ?? 9) - j * 0.07;
    if (MOVES[k].loop && k !== 'hold' && tau < 0) tau += long;
    airRing(st, mouth, tau, 0.45, 6, 46, 6101 + j, 1);
  }
}

/** What of an echo is out of the wall and out of its stone. */
export interface Emerge {
  /** The wall's face (forward of where it stands, his own lengths): what is behind it is still the rock's own, pressing out of it for `RELIEF` more, and then not there. None: right out. */
  wall?: number;
  /** How high the stone still clings, his own lengths from the floor: over it he is sound, under it stone running off him. 0: none. */
  stone: number;
  /** How many rings run out over the wall's face round it (three, if not said). */
  rings?: number;
  /** Going to dust, 0 not to 1 quite gone. */
  gone?: number;
}

/** How deep behind the wall's face he still shows as a swelling of the rock, his own lengths. */
const RELIEF = 13;
/** The rock swelling with him: the walls' own bands (src/art/canyon.ts), dark to light. */
const SWELL = ['#5c3e36', '#82504a', '#a46c54', '#bc8060', '#cc9670'] as const;

const ink = rgba(INK);
/** The canyon's walls' own red rock, lit (art/cantor.ts ROCK, a step more of it). */
const STONE = ['#4c3832', '#82504a', '#a46c54', '#c48a66', '#dcb08a'] as const;

/**
 * AN ECHO, `t` seconds into a move of his, seen from a side: his fight's sound-copy (pink by how light he is, every other game pixel, its
 * seam whole), as much of it as is through the wall; and the stone still on it, solid, running down off it in tongues.
 */
/** HIM AS ANOTHER PAINTER GIVES HIM (art/cantor_anew_scene.ts): his picture without an edge, its stage and floor point, and how far forward each dot of it is. */
export interface EchoOf { px: Px; st: Stage; can: { ax: number; ay: number }; fwd(x: number, y: number): number }
export function paintEcho(which: string, t: number, side: WuSide, e: Emerge = { stone: 0 }, seed = 1, given?: EchoOf): { px: Px; ax: number; ay: number } {
  const can = given?.can ?? sideCanvas(CANTOR, side);
  const st = given?.st ?? sideStage(CANTOR, side);
  const m = swung(momentOf(CANTOR_ENTRANCE, CANTOR_ENTRANCE.more![which], t));
  const sheets: Sheet[] = [];
  const st2: Stage = { ...st, part: (where) => { const sh = st.part(where); sheets.push(sh); return sh; } };
  if (!given) {
    rung(st, m);
    paintBits(st2, bodyBits(m, true), m.s.pelvis);
  }
  // (how far forward a painted pixel's own skin is, found again from how near the eye it is, then turned back to his own way:
  // frontL and backL are stages of their own, their axes already his; the rest are the front's, turned)
  const b = st.back;
  const ang = side === 'frontL' || side === 'backL' ? 0 : (-MORE_TURN[side] * Math.PI) / 180;
  const fwd = (sh: Sheet, x: number, y: number): number => {
    const k = y * sh.w + x;
    const n = sh.z[k] !== sh.z[k] ? sh.near : sh.z[k];
    const sx = x + 0.5 - can.ax;
    const sy = y + 0.5 - can.ay;
    return (b[0][0] * sx + b[0][1] * sy + b[0][2] * n) * Math.cos(ang) - (b[1][0] * sx + b[1][1] * sy + b[1][2] * n) * Math.sin(ang);
  };
  if (e.wall !== undefined) for (const sh of sheets) for (let y = 0; y < sh.h; y++) for (let x = 0; x < sh.w; x++) {
    if (!sh.has(x, y) || fwd(sh, x, y) >= e.wall - RELIEF) continue;
    sh.erase(x, y);
    sh.z[y * sh.w + x] = NaN;
  }
  let ids: Int16Array | null = null;
  const px = given?.px ?? st.whole(null, (w) => { ids = w.slice(); });
  if (given && e.wall !== undefined) for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3] && given.fwd(x, y) < e.wall - RELIEF) px.d[(y * px.w + x) * 4 + 3] = 0;
  const won = ids as unknown as Int16Array;
  const d = px.d;
  const W = px.w;
  const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < px.h && d[(y * W + x) * 4 + 3] > 0;
  /** Whether a pixel of him is still the wall's (a seam goes by what is beside it). */
  const inWall = (x: number, y: number): boolean => {
    if (e.wall === undefined) return false;
    if (given) return given.fwd(x, y) < e.wall;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const id = won[(y + dy) * W + x + dx];
      if (id >= 0 && sheets[id].has(x + dx, y + dy)) return fwd(sheets[id], x + dx, y + dy) < e.wall;
    }
    return false;
  };
  const rock = new Uint8Array(W * px.h);
  if (e.wall !== undefined) for (let y = 1; y < px.h - 1; y++) for (let x = 1; x < W - 1; x++) if (solid(x, y) && inWall(x, y)) rock[y * W + x] = 1;
  // (picture pixels to one of his lengths, up the screen)
  const up = Math.abs(st.seen([0, 0, 1])[1]);
  const set = (x: number, y: number, c: string): void => { px.set(x, y, c); };
  for (let y = 0; y < px.h; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (d[i + 3] === 0) continue;
    const gx = x >> 1;
    const gy = y >> 1;
    const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    const seam = d[i] === ink[0] && d[i + 1] === ink[1] && d[i + 2] === ink[2];
    if (rock[y * W + x]) {
      set(x, y, SWELL[seam ? 0 : lum < 34 ? 1 : lum < 90 ? 2 : lum < 150 ? 3 : 4]);
      continue;
    }
    // (the stone's edge: tongues of it, each column's own, some hanging long)
    const high = (can.ay - y) / up;
    const tongue = 13 * hash(gx >> 1, 3, seed) + 9 * Math.sin(gx * 0.55 + seed) - 26 * (hash(gx >> 1, 5, seed) < 0.16 ? 1 : 0);
    if (e.stone > 0 && high < e.stone + tongue) {
      const edgeOf = high > e.stone + tongue - 3;
      const run = hash(gx, (gy / 14) | 0, 9 + seed);
      const tone = seam ? 0 : Math.max(1, Math.min(4, (lum < 34 ? 1 : lum < 80 ? 2 : 3) + (run > 0.86 ? 1 : run < 0.1 ? -1 : 0)));
      set(x, y, edgeOf && !seam ? FLAME[3] : STONE[tone]);
      continue;
    }
    if (seam) {
      set(x, y, FLAME[0]);
      continue;
    }
    if (given) {
      // (as his copies are in the fight he is painted again for, act1/cantor_anew.gd: see-through, in bands)
      const c = lum < 41 ? [107, 15, 102] : lum < 82 ? [191, 33, 107] : lum < 148 ? [255, 79, 138] : [255, 184, 168];
      d.set([c[0], c[1], c[2], Math.floor((y + 3 * Math.sin(t * 17 + seed)) / 9) & 1 ? 214 : 158], i);
      continue;
    }
    if (((gx + gy) & 1) !== 0) {
      d[i + 3] = 0;
      continue;
    }
    set(x, y, lum < 60 ? FLAME[1] : lum < 130 ? SOCKET : PINK[3]);
  }
  /** A game pixel. */
  const dot = (gx: number, gy: number, c: string): void => {
    for (let j = 0; j < 4; j++) if (gx >= 0 && gy >= 0 && gx * 2 + 1 < W && gy * 2 + 1 < px.h) set(gx * 2 + (j & 1), gy * 2 + (j >> 1), c);
  };
  if (e.stone > 0) {
    const was = new Uint8Array(W * px.h);
    for (let k = 0; k < was.length; k++) was[k] = d[k * 4 + 3] > 0 ? 1 : 0;
    const stood = (gx: number, gy: number): boolean => was[gy * 2 * W + gx * 2] > 0 || was[gy * 2 * W + gx * 2 + 1] > 0;
    const [fx, fy] = st.at([m.s.pelvis[0], m.s.pelvis[1], 0]);
    const cx = Math.round(fx / 2);
    const cy = Math.round(fy / 2);
    // (and pours off what juts out, in ropes: two or three game pixels wide, lit on their left, breaking into drops)
    for (let j = 0; j < 13; j++) {
      const gx = cx + Math.round((hash(j, 21, seed) - 0.5) * 56);
      let low = -1;
      for (let gy = 0; gy < cy - 12; gy++) if (stood(gx, gy)) low = gy;
      if (low < 0 || low > cy - 16 || rock[low * 2 * W + gx * 2]) continue;
      const long = 7 + Math.round(17 * hash(j, 22, seed + Math.floor(t * 15)));
      const wide = 2 + (hash(j, 23, seed) > 0.6 ? 1 : 0);
      for (let q = 1; q < long && low + q < cy + 4; q++) {
        if (q > long * 0.65 && (q + j) % 4 < 2) continue;
        for (let k = 0; k < (q > long * 0.5 ? wide - 1 : wide); k++) if (!stood(gx + k, low + q)) dot(gx + k, low + q, STONE[k === 0 ? 4 : k === wide - 1 ? 1 : 3]);
      }
    }
  }
  // (THE WALL'S FACE GIVES ROUND HIM AS WATER DOES: rings of it, broken, light over dark, out from where he comes through)
  if (e.wall !== undefined) {
    const from: [number, number][] = [];
    for (let y = 2; y < px.h - 2; y += 2) for (let x = 2; x < W - 2; x += 2) if (rock[y * W + x] && (!solid(x - 2, y) || !solid(x + 2, y) || !solid(x, y - 2))) from.push([x >> 1, y >> 1]);
    const [, floor] = st.at([0, 0, 0]);
    if (from.length) for (let gy = 1; gy < (floor >> 1) - 14; gy++) for (let gx = 1; gx < (W >> 1) - 1; gx++) {
      if (solid(gx * 2, gy * 2)) continue;
      let q = 1e9;
      for (const [x, y] of from) q = Math.min(q, (x - gx) * (x - gx) + (y - gy) * (y - gy));
      q = Math.sqrt(q);
      for (const [i, at] of [5, 11, 18].slice(0, e.rings ?? 3).entries()) {
        const o = q - at;
        if (o < 0 || o >= 2 || hash((Math.atan2(gy - from[0][1], gx - from[0][0]) * 9) | 0, i, seed) < 0.12 + i * 0.2) continue;
        dot(gx, gy, o < 1 ? SWELL[1] : i === 0 ? STONE[4] : SWELL[4]);
      }
    }
  }
  if (e.gone) {
    // (to dust, from the head down: each game pixel lets go in its own time, drifts off to one side and thins away)
    const was = d.slice();
    d.fill(0);
    const [, fy] = st.at([0, 0, 0]);
    for (let gy = 1; gy < (px.h >> 1) - 1; gy++) for (let gx = 1; gx < (W >> 1) - 1; gx++) {
      let i = -1;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (i < 0 && was[((gy * 2 + dy) * W + gx * 2 + dx) * 4 + 3] > 0) i = ((gy * 2 + dy) * W + gx * 2 + dx) * 4;
      if (i < 0) continue;
      const from = 0.45 * clamp01((gy * 2 - (fy - 250)) / 250) + 0.18 * hash(gx, gy, 51 + seed);
      const u = clamp01((e.gone - from) / 0.42);
      if (u >= 1 || hash(gx, gy, 52 + seed) < u * 0.9) continue;
      const nx = gx + Math.round(u * (10 + 22 * hash(gx, gy, 53 + seed)));
      const ny = gy + Math.round(u * u * 16 * hash(gx, gy, 54 + seed) - u * 7);
      if (nx < 0 || ny < 0 || nx >= W >> 1 || ny >= px.h >> 1) continue;
      const c = u > 0.3 ? rgba(STONE[2 + ((hash(gx, gy, 55) * 3) | 0)]) : [was[i], was[i + 1], was[i + 2], 255];
      for (let j = 0; j < 4; j++) d.set([c[0], c[1], c[2], 255], ((ny * 2 + (j >> 1)) * W + nx * 2 + (j & 1)) * 4);
    }
  }
  return { px, ax: can.ax, ay: can.ay };
}

/** THE STONE THAT HAS RUN OFF ONE, on the floor: a pool, flat, its edge rippling, ring within ring; `k` how far out it has run, 0 to 1. */
export function paintPool(k: number, seed = 3): { px: Px; ax: number; ay: number } {
  const px = new Px(136, 72);
  for (let y = -17; y <= 17; y++) for (let x = -33; x <= 33; x++) {
    const a = Math.atan2(y * 2, x);
    const edge = (24 + 1.4 * Math.sin(a * 3 + seed) + 0.8 * Math.sin(a * 7 + seed * 2)) * (0.35 + 0.65 * k);
    const q = Math.hypot(x, y * 2.1) / edge;
    if (q > 1) continue;
    const wave = Math.sin(q * 15 - k * 9);
    // (near the floor's own tones, open at its edge: a wet stain of stone, not a thing laid down)
    if (q > 0.8 && hash(x, y, 17) < (q - 0.8) * 4) continue;
    const c = STONE[wave > 0.75 ? 4 : wave > -0.6 ? 3 : 2];
    for (let j = 0; j < 4; j++) px.set(68 + x * 2 + (j & 1), 36 + y * 2 + (j >> 1), c);
  }
  return { px, ax: 68, ay: 36 };
}

/**
 * THE HAZE he comes out of: the canyon's own dust hanging over the floor at the far end of his ground, in long flat drifts: three flat
 * see-through tones, their edges whole game pixels (no smooth fade). Its middle on the floor at `ax`, `ay`.
 */
export function paintHaze(w: number, h: number, seed: number): { px: Px; ax: number; ay: number } {
  const px = new Px(w, h);
  const drifts = Array.from({ length: 11 }, (_, i) => ({ x: w * (0.22 + 0.56 * hash(i, 1, seed)), y: h * (0.3 + 0.52 * hash(i, 2, seed)), rx: w * (0.12 + 0.12 * hash(i, 3, seed)), ry: h * (0.06 + 0.07 * hash(i, 4, seed)) }));
  const [cr, cg, cb] = rgba('#f2dcb8');
  for (let gy = 0; gy < h >> 1; gy++) for (let gx = 0; gx < w >> 1; gx++) {
    const y = gy * 2 + 5 * Math.sin(gx * 0.06 + seed) + 3 * Math.sin(gx * 0.17 + seed * 2);
    let v = 0;
    for (const q of drifts) v += Math.max(0, 1 - Math.hypot((gx * 2 - q.x) / q.rx, (y - q.y) / q.ry));
    const a = v > 0.95 ? 165 : v > 0.5 ? 115 : v > 0.16 ? 60 : 0;
    if (a) for (let j = 0; j < 4; j++) px.d.set([cr, cg, cb, a], ((gy * 2 + (j >> 1)) * w + gx * 2 + (j & 1)) * 4);
  }
  return { px, ax: w >> 1, ay: Math.round(h * 0.72) };
}
