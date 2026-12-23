// HOW THE FLESHMANCER'S APPRENTICE MOVES (art/fleshmancer_apprentice.ts paints him): his eight lists, as long as today's and each blow on the same moment
// (godot/scripts/minifm.gd: his fire is out from 26 to 44 of 69, his call takes at 33 of 67). HE IS NOT GOOD AT IT YET: he bobs where his master hangs
// still; his robe is always a moment behind him; the fire, once out, has hold of him as much as he of it, and throws him round and nearly over.
import { AP_BODY, AP_GRIP } from './fleshmancer_apprentice';
import { REST as HIS, beats, held, shiver, stoodAt } from './fleshmancer_anew_moves';
import type { Body, FaMove, Pose } from './fleshmancer_anew_moves';
import { clamp } from './fleshmancer_anew';
import { TILE3 } from './new_mobs3';
import { add, lerp3, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

const f = (n: number): number => n / 30, D = Math.PI / 180;
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const ramp = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));
/** The robe is a hand longer than he is, though he floats. */
export const AP: Body = { build: AP_BODY, grip: AP_GRIP, links: 6, link: 5.6, wide: [6.6, 7.2, 8.0, 8.9, 10.0, 11.6] };

/** STANDING: stooped, his staff held close in like something to hide behind; his left hand up its sleeve against his belly; peering up from under the hood. */
export const TIMID: Pose = {
  ...HIS, pz: 2.6, yaw: 4, pitch: 5, bend: 11, twist: 5, faceTurn: 3, faceUp: 8, faceTilt: 4, rhx: -1.5, rhy: -15.5, rhz: -0.5, re: 40, lhx: 7.5, lhy: -5, lhz: -8.5, le: 16,
  phi: 76, lean: -0.12, curl: 0.5, wrist: 0, turnh: 0, palm: 0, heat: 0.55, eyes: 1, slv: 1, jaw: 0,
};
const R = TIMID;
const bt = (long: number, list: Parameters<typeof beats>[1], more: Parameters<typeof beats>[2] = {}, ends: Parameters<typeof beats>[3] = {}): ((t: number) => Pose) => beats(long, list, more, ends, TIMID);

const IDLE = 3;
const idle: FaMove = {
  who: AP, long: IDLE, fps: 10, n: 30, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, slip = ramp(t, 1.5, 1.68) * (1 - ramp(t, 1.75, 2.3)), look = ramp(t, 0.2, 0.6) * (1 - ramp(t, 1.0, 1.4));
    // (once round he slips a hand's breadth, and catches himself; once round he looks behind him for his master)
    return { ...R, pz: R.pz + 1.5 * Math.sin(a * 2) - 2.6 * slip, px: 0.6 * Math.sin(a), roll: 2 * Math.sin(a + 0.6) + 5 * slip, bend: R.bend + 1.4 * Math.sin(a * 2 + 1) + 5 * slip, faceTurn: R.faceTurn + 30 * look - 8 * slip, faceUp: R.faceUp + 5 * look - 6 * slip,
      phi: R.phi + 1.5 * Math.sin(a) - 7 * slip, lhx: R.lhx + 3 * slip, lhy: R.lhy + 5 * slip, lhz: R.lhz + 0.6 * Math.sin(a * 2) + 3 * slip, heat: R.heat + 0.12 * Math.sin(3 * a) - 0.2 * slip };
  },
};
const GO: Partial<Pose> = { pitch: 14, bend: 13, pz: 3.6, px: 1, faceUp: 12, twist: 8, rhx: 0, rhy: -15.5, rhz: 0.5, phi: 79, lhx: 3, lhy: 0, lhz: -10, heat: 0.75, eyes: 1.2 };
const goAt = (t: number): Pose => { const a = t * Math.PI * 2, g = { ...R, ...GO } as Pose; return { ...g, pz: g.pz + 1.5 * Math.sin(a * 2), roll: 3.4 * Math.sin(a), twist: g.twist + 6 * Math.sin(a), side: 1.4 * Math.sin(a), lhx: g.lhx + 2.6 * Math.sin(a + 1), phi: g.phi + 3 * Math.sin(a + 0.5), faceTilt: 5 * Math.sin(a + 0.4) }; };
const SPEED = 1.3 * TILE3;
const walk: FaMove = { who: AP, long: 1, fps: 16, n: 16, loop: true, go: () => SPEED, pose: goAt };
const setOff: FaMove = { who: AP, long: 0.4, fps: 30, n: 13, go: (t) => SPEED * ramp(t, 0.05, 0.36), pose: bt(0.4, [[0.12, { px: -2.6, pz: 1, pitch: -4, bend: 4, phi: 80, lhz: -4 }], [0.28, { ...GO, pitch: 19, bend: 16, phi: 108 }]], {}, { end: goAt(0) }) };
const halt: FaMove = { who: AP, long: 0.5, fps: 30, n: 16, go: (t) => SPEED * (1 - ramp(t, 0, 0.32)), pose: bt(0.5, [[0.16, { px: 3, pz: 5, pitch: -7, bend: 0, phi: 78, lhx: 10, lhy: 2, lhz: -2 }], [0.32, { px: 1.4, pz: 1.2, pitch: 8, bend: 17, phi: 96, lhx: 9 }]], {}, { start: goAt(0) }) };

// --- HIS FIRE: the bone hand out of its sleeve ----------------------------------------------------------------------------------------------------
export const AP_HIT = f(26), AP_STOP = f(44);
export const apprenticeWhip = (t: number): number => (-1.3 + 2.6 * (1 - (1 - clamp((t - AP_HIT) / (AP_STOP - AP_HIT))) ** 1.35)) / D;
const pour = (t: number): number => ramp(t, AP_HIT, AP_HIT + 0.07) * (1 - ramp(t, AP_STOP - 0.03, AP_STOP + 0.06));
/** Wound right up: the arm flung back over his shoulder, on his toes if he had the floor, all of him behind it. */
const WOUND: Partial<Pose> = {
  pz: 9, px: -6, pitch: -14, bend: -20, twist: 34, side: -3, faceUp: 4, faceTurn: -20, lhx: -7, lhy: 7, lhz: 13, le: 60, slv: 0, curl: 0.85, wrist: 20, palm: 1.2, rhx: 11, rhy: -5, rhz: -3, phi: 112, lean: 0.1, eyes: 2, heat: 1.1,
};
/** It is out: his arm straight before him, and all of him thrown back off it. */
const LOOSED: Partial<Pose> = {
  pz: 2.5, px: 6, pitch: 6, bend: 6, twist: -30, side: 0, faceUp: 4, faceTurn: 22, lhx: 16.5, lhy: -5, lhz: 1, le: 26, slv: 0, curl: 0, wrist: 58, palm: 2.2, rhx: -6, rhy: -9, rhz: -3, re: 50, phi: 62, lean: -0.35, eyes: 2, heat: 1.6,
};
const attack: FaMove = {
  who: AP, long: f(68), fps: 30, n: 69, hold: (i) => (i > 50 ? i - (i % 2) : i),
  pose: (() => {
    const base = bt(f(68), [
      [f(5), { pz: 0.8, px: 2, bend: 19, pitch: 9, faceUp: 0, lhz: -10, lhx: 6, slv: 1, heat: 0.7 }],
      [f(9), { slv: 0.3, lhx: 9, lhy: 5, lhz: 0, curl: 0.7, palm: 0.4 }], [f(15), WOUND], [f(24), { ...WOUND, px: -8, bend: -25, twist: 39, palm: 1.7 }, 'lin'],
      [AP_HIT, LOOSED, 'lin'], [f(31), { ...LOOSED, px: -1, pitch: -9, bend: -5, lhz: 4 }, 'out'], [AP_STOP, { ...LOOSED, px: -4, pitch: -13, bend: -9, lhz: 6, side: 4 }, 'lin'],
      // it lets go of him: round he goes, and all but over
      [f(49), { px: 3, pz: -0.4, pitch: 14, bend: 32, roll: 14, twist: 18, faceUp: -10, lhx: 12, lhy: 7, lhz: -12, palm: 0.5, curl: 0.3, wrist: 10, rhx: 11, rhy: -5, rhz: -2, phi: 116, lean: -0.3, heat: 0.4, eyes: 1 }, 'out'],
      [f(57), { px: 1, pz: 1.4, pitch: 7, bend: 18, roll: 3, twist: 2, faceUp: -6, faceTurn: 16, lhx: 11, lhy: 0, lhz: -3, curl: 0.35, wrist: -20, turnh: 140, palm: 0.2, slv: 0, phi: 94, lean: -0.1 }],
      [f(63), { lhx: 8, lhy: -4, lhz: -7, slv: 0.75, palm: 0, curl: 0.6 }],
    ], { pz: (t) => shiver(t, 0.6, 4) * pour(t) + shiver(t, 0.5, 2) * held(f(15), f(24))(t), lhz: (t) => shiver(t, 0.9, 3) * pour(t) + shiver(t, 0.8, 1) * held(f(15), f(24))(t), roll: (t) => shiver(t, 1.6, 6) * pour(t), phi: (t) => shiver(t, 3, 7) * pour(t) });
    return (t) => {
      const w0 = apprenticeWhip(AP_HIT), w1 = apprenticeWhip(AP_STOP);
      const spin = t < AP_HIT ? w0 * ramp(t, f(6), f(16)) : t < AP_STOP ? apprenticeWhip(t) : t < f(49) ? w1 + 26 * ramp(t, AP_STOP, f(49)) : (w1 + 26) * (1 - ramp(t, f(50), f(62)));
      return { ...base(t), spin };
    };
  })(),
};

// --- HIS CALL: he hauls at them, and they do not come; he hauls again -------------------------------------------------------------------------------
const TAKES = f(33);
const raise: FaMove = {
  who: AP, long: 2.2, fps: 30, n: 67, hold: (i) => (i > 39 ? i - (i % 2) : i),
  pose: bt(2.2, [
    [f(6), { pz: 1, px: 3, pitch: 11, bend: 21, faceUp: -8, lhx: 10, lhy: 2, lhz: -12, slv: 0.2, curl: 0.1, wrist: 30, palm: 0.7, heat: 0.8 }],
    [f(11), { pz: 0.6, px: 4, bend: 23, lhx: 14, lhy: 3, lhz: -12, slv: 0, curl: 0, palm: 1.2, eyes: 1.6 }],
    // (takes hold, and pulls: his hand is dragged down again)
    [f(15), { pz: 4, px: -2, pitch: 0, bend: 6, lhx: 13, lhz: -2, curl: 0.75, wrist: 0, palm: 1.6 }], [f(20), { pz: 0.6, px: 4, pitch: 10, bend: 22, lhx: 14.5, lhz: -11, roll: 5 }],
    // (both feet off, all of him hung on it)
    [f(31), { pz: 5, px: -5, pitch: -13, bend: -8, roll: -4, faceUp: 0, lhx: 13.5, lhy: 3, lhz: -3, palm: 2, phi: 80, lean: -0.2, heat: 1.3, eyes: 2 }, 'in'],
    [TAKES, { pz: 11, px: -8, pitch: -20, bend: -24, twist: 12, lhx: 4, lhy: 8, lhz: 14, le: 60, curl: 1, palm: 2.3, rhx: 5, rhy: -9, rhz: 2, phi: 72, lean: -0.45, heat: 1.8 }, 'lin'],
    [f(38), { pz: 12.5, px: -10, bend: -27, lhz: 15 }, 'out'],
    // (down he comes with a bump, and is as surprised as anyone)
    [f(46), { pz: -1, px: -7, pitch: 6, bend: 22, twist: 0, faceUp: 6, lhx: 9, lhy: 7, lhz: -5, curl: 0.3, palm: 1, rhx: 9, rhy: -2, rhz: -4, phi: 98, lean: -0.1, heat: 0.7 }, 'in'],
    [f(54), { pz: 3.4, px: -2, pitch: 1, bend: 7, faceUp: 13, lhx: 9, lhy: 3, lhz: -2, curl: 0.15, wrist: -40, turnh: 160, palm: 0.7 }], [f(61), { slv: 0.6, lhx: 8, lhy: -4, lhz: -6, palm: 0.1, curl: 0.5, wrist: 0, turnh: 20 }],
  ], { lhz: (t) => shiver(t, 0.9, 3) * held(f(21), f(31))(t), pz: (t) => shiver(t, 0.6, 5) * held(f(21), f(31))(t), roll: (t) => shiver(t, 1.6, 2) * held(f(21), f(31))(t) }),
};

const reel: FaMove = {
  who: AP, long: 0.4, fps: 30, n: 13,
  pose: bt(0.4, [
    [f(2), { px: -9, pz: 4, pitch: -4, bend: 36, twist: -24, side: 5, roll: -9, faceUp: -26, faceTilt: 16, lhx: 12, lhy: 9, lhz: 0, slv: 0.4, curl: 0.1, rhx: 11, rhy: -5, rhz: 0, phi: 116, lean: -0.4, heat: 0.05, eyes: 0.3 }, 'lin'],
    [f(5), { px: -12, pz: 1, bend: 38, roll: -12 }, 'out'], [f(9), { px: -4, pz: 1.4, bend: 20, pitch: 4, roll: 0, twist: 0, faceUp: 0, lhx: 8, lhy: 0, lhz: -7, slv: 1, phi: 94, lean: -0.08, heat: 0.35, eyes: 1 }],
  ]),
};

// --- HIS DEATH: the fire goes out of him; he falls the way he is thrown, and is a heap of cloth with one white hand out of it ----------------------
const falls: FaMove = {
  who: AP, long: 2, fps: 20, n: 41, hold: (i) => (i > 32 ? 32 : i),
  pose: bt(2, [
    [0.1, { px: -8, pz: 6, pitch: -14, bend: -14, twist: -20, roll: -6, faceUp: 24, lhx: 6, lhy: 11, lhz: 8, slv: 0.1, curl: 0, palm: 0.8, rhx: 9, rhy: -8, rhz: 2, phi: 70, lean: -0.5, heat: 1.8, eyes: 2 }, 'lin'],
    [0.32, { px: -10, pz: 5, pitch: -9, bend: -6, twist: -6, faceUp: 6, lhx: 10, lhy: 3, lhz: 6, slv: 0, wrist: -20, turnh: 160, palm: 1.6, heat: 0.6 }],
    // (he looks at the hand: the fire in it goes out, and he with it)
    [0.62, { px: -9, pz: 2, pitch: 0, bend: 14, faceUp: -10, lhx: 11, lhy: 0, lhz: 2, palm: 0.5, curl: 0.3, heat: 0.15, eyes: 1 }], [0.8, { palm: 0, eyes: 0.35, pz: 0.5, heat: 0 }],
    [0.95, { px: -7, pz: -11, pitch: 6, bend: 26, lhx: 9, lhy: 4, lhz: -10, rhx: 8, rhy: -9, rhz: -10, phi: 100, lean: -0.3, eyes: 0 }, 'in'], [1.06, { pz: -12, pitch: 14, bend: 30, faceUp: -16 }],
    [1.32, { px: 2, pz: -18.5, pitch: 85, bend: 16, twist: 6, faceUp: -4, faceTurn: 40, lhx: 15, lhy: 4, lhz: -1, le: 60, curl: 0.35, rhx: 9, rhy: -8, rhz: -2 }, 'in'],
    [1.4, { pz: -17.4, pitch: 82 }, 'out'], [1.5, { pz: -18.8, pitch: 87 }],
  ], {}, { end: { px: 2, pz: -18.8, pitch: 87, bend: 16, twist: 6, roll: 0, faceUp: -4, faceTurn: 40, faceTilt: 10, lhx: 15.5, lhy: 4, lhz: -3.4, le: 60, curl: 0.6, slv: 0, palm: 0, rhx: 9, rhy: -8, rhz: -3, heat: 0, eyes: 0, phi: 100, lean: -0.3 } }),
};
/** (let go of as his knees go: it topples to his right, strikes, starts up once and lies) */
const LIES = { foot: [-8, -9, 1.4] as V3, way: norm([0.62, -0.78, 0.045]) };
const die: FaMove = {
  ...falls,
  stood: (t) => {
    const g = stoodAt(falls, t), k = clamp((t - 0.9) / 0.42) ** 2, up = 0.16 * Math.sin(Math.PI * clamp((t - 1.32) / 0.16));
    if (k <= 0) return g;
    const was = stoodAt(falls, 0.9), w0 = was.s.point, f0 = add(was.s.handR, mul(w0, -AP_GRIP));
    return { ...g, x: { ...g.x, staff: { foot: lerp3([f0[0], f0[1], Math.max(1, f0[2])], LIES.foot, k), way: norm(add(lerp3(w0, LIES.way, k), [0, 0, up])) } } };
  },
};
export const AP_MOVES: Readonly<Record<string, FaMove>> = { idle, walk, attack, die, reel, raise, setOff, halt };
export const AP_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'raise', 'setOff', 'halt'] as const;
