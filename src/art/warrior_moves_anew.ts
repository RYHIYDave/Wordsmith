// THE WARRIOR MOVES ANEW: A HEAVY MAN BEHIND A HEAVIER SWORD. Behind a switch that is off (`WARRIOR_MOVES`); with it off nothing of the game reads
// this file. His stance, his runs, his town stance, his lengths and WHEN and WHERE each blow lands are today's (art/warrior_up_moves.ts): only the way he
// gets there is new. Painted by art/warrior_anew.ts, baked by tools/warrior_moves_bake.mjs, shown by godot/scripts/warrior_moves.gd.
//
// Every blow starts in the back foot, goes through the hips and the back, and the blade comes last and goes furthest; then its weight drags him on, and
// the next begins from there.
//   CUT ONE    a full stride into it: from behind his right shoulder down across him; it ends low behind his left side, his back half to the enemy
//   CUT TWO    out of that twist: he pivots on the front foot, the back unwinds, the blade comes up and across and carries both his arms high
//   CUT THREE  from up there: up on his toes, two frames he hangs; then all he weighs comes down through the point
// Each begins where the one before it ended. THE STEP: the rules carry him TUNE.swingStep on at the first moment of a swing; the pictures give it back in
// their first four (`stepped`), so that a foot that stands on the floor stays there.
import { TUNE } from '../game/defs';
import { UNITS_PER_TILE } from './moves3';
import type { Move3 } from './moves3';
import { bonesAt, solve } from './skeleton';
import type { Bones, Key3, Motion, Posed, V3 } from './skeleton';
import { WU_REST, WU_STRIKE3, onToes, smoothKeys } from './warrior_up_moves';

/** THE SWITCH: OFF. On, his great sword's lists are these (art/warrior_up_art.ts setOf). */
export const WARRIOR_MOVES = { on: false };

const FR = 1 / 30;
const R = WU_REST;
type P = Partial<Bones>;
/** The hilt where it stands on the figure's own floor; the blade's way: round (degrees to his left) and up. */
const hold = (x: number, y: number, z: number, az: number, el: number, roll = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, wRoll: roll });
/** His left foot and his right: where it stands, how far up, on its toes by so many degrees, turned, its knee. */
const L = (x: number, y: number, z = 0, toes = 0, turn = 6, knee = 5): P => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
const B = (x: number, y: number, z = 0, toes = 0, turn = -40, knee = -28): P => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });
const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });

/** The whole pose of a move at a moment, in one set of numbers (its hand from its shoulder: a key like any other). */
export function poseAt(m: Motion, rest: Bones, t: number): P {
  const q = bonesAt(m.keys, rest, t) as Posed & Record<string, unknown>, out: Record<string, unknown> = { ...q };
  const s = solve(WU_STRIKE3.build, q);
  for (const f of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete out[f];
  Object.assign(out, { rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2] });
  return out as P;
}
/** A pose carried `far` along the way he faces, feet, hips and hilt (a pose whose hilt stands on the floor's measure). */
const carried = (p: P, far: number): P => ({ ...p, px: (p.px ?? 0) + far, lfx: (p.lfx ?? 0) + far, rfx: (p.rfx ?? 0) + far, ...(p.rhIn === 2 ? { rhx: (p.rhx ?? 0) + far } : {}) });

/** What the rules' step has yet to be given back at a moment of a swing, in his own lengths. */
export const STEP = TUNE.swingStep * UNITS_PER_TILE;
export const stepLeft = (t: number): number => STEP * Math.max(0, 1 - t / (4 * FR));
/** A swing as it is painted: held back by what the rules' step has carried him too soon. */
export function stepped(m: Motion, stands?: 'lfx' | 'rfx'): Motion {
  // (`stands`: the foot that does not leave the floor in those four)
  const x0 = stands ? (m.keys[0].pose[stands] as number) - STEP : 0;
  return { ...m, keys: m.keys.map((k) => (stepLeft(k.at) > 0 ? { ...k, pose: { ...carried(k.pose, -stepLeft(k.at)), ...(stands ? { [stands]: x0 } : {}) } } : k)) };
}
const flow = (keys: Key3[], more: Partial<Motion> = {}): Motion => ({ ...more, keys: smoothKeys(keys, R) });

const cosd = (a: number): number => Math.cos((a * Math.PI) / 180), sind = (a: number): number => Math.sin((a * Math.PI) / 180);
/** (a foot whose ball stands on one spot of the floor while the foot turns on it, its heel up) */
function ball(left: boolean, x: number, y: number, z: number, toes: number, turn: number, knee: number): P {
  const b = WU_STRIKE3.build, far = b.ball * cosd(toes);
  const ax = x - cosd(turn) * far, ay = y - sind(turn) * far - (left ? 1 : -1) * b.stance;
  return left ? { lfx: ax, lfy: ay, lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee } : { rfx: ax, rfy: ay, rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee };
}
// ---------------------------------------------------------------------------------------------
// THE STRIKE'S THREE CUTS. The blow at 10, as today.
export const WM_HIT = 10 * FR;
const GUARD: P = { rhIn: 2, rhx: R.rhx, rhy: R.rhy, rhz: R.rhz };

/** OVER THE TOP: a blade that goes over his head is told as pointing the way he faces and past upright (`el` over 90), so that from key to key it goes over him and never round his front. */
const over = (x: number, y: number, z: number, az: number, el: number): P => hold(x, y, z, az, el);
/** (his guard, its blade told so) */
const GUARD_OVER: P = { ...GUARD, wAz: 18, wEl: 220 };

function cutOne(): Motion {
  // (drawn up behind his right shoulder, all of him turned from the mark and sunk on the back leg, the front foot only resting)
  const coil: P = { ...L(9, 1, 0, 26, 2, 12), ...B(-19, -3, 0, 0, -62, -40), px: -10, py: -2, pz: -10, yaw: -58, twist: -46, pitch: -7, bend: -6, side: 5, faceTurn: 2, faceUp: 0, ...over(-16, -15, 49, 4, 168) };
  const low: P = { ...L(31, 1, 0, 0, 8, 6), ...B(-13, -3, 0, 52, -8, -8), px: 15, py: 4, pz: -13, faceUp: 2 };
  return flow([
    at(0, GUARD_OVER),
    at(2, { ...L(13, 1, 2.6, 0, 3, 8), ...B(-20, -2, 1.6, 0, -58, -40), px: -3, pz: -4, yaw: -48, twist: -38, pitch: 0, bend: 2 }, over(-9, -17, 32, 12, 196)),
    at(6, coil),
    at(8, coil, { px: -11, pz: -10.8, yaw: -61, twist: -49, bend: -8 }, over(-17, -15, 50, 5, 173)),
    // THE STRIKE: the hips first, the front foot in the air, the blade still behind him ...
    at(9, { ...L(23, 1, 4.5, -8, 4, 8), ...B(-18, -3, 0.9, 34, -34, -20), px: 3, pz: -6, yaw: -14, twist: -48, pitch: 6, bend: 2, side: 2 }, over(1, -11, 61, 6, 128)),
    // ... and down across him, the foot stamped, his whole length behind it
    at(10, low, { yaw: 30, twist: 14, pitch: 17, bend: 24, side: -4 }, hold(38, -5, 25, 11, -28)),
    at(11, low, { px: 16, pz: -14, yaw: 38, twist: 22, pitch: 16, bend: 25, side: -6 }, hold(36, 3, 23, 25, -26)),
    at(13, low, { px: 16.5, pz: -14.5, yaw: 50, twist: 34, pitch: 14, bend: 24, side: -6 }, hold(29, 18, 21, 54, -20)),
    at(15, low, { px: 16, pz: -14, yaw: 58, twist: 41, pitch: 12, bend: 21, side: -6 }, hold(20, 23, 22, 88, -16)),
    at(17, low, { px: 15, pz: -13, yaw: 64, twist: 45, pitch: 10, bend: 19, side: -5 }, hold(13, 23, 23, 118, -14)),
    at(19.5, low, { px: 14, pz: -12, yaw: 68, twist: 47, pitch: 8, bend: 17, side: -4 }, hold(8, 21, 25, 143, -15)),
    at(22, low, { px: 13, pz: -11.4, yaw: 67, twist: 46, pitch: 8, bend: 15, side: -4 }, hold(6, 20, 26, 155, -17)),
    // (there he stays, heaving for breath, till the next tap may come: 28 pictures at his own pace)
    at(29, low, { px: 13, pz: -12.4, yaw: 68, twist: 47, pitch: 8, bend: 17, side: -4 }, hold(6, 20, 25, 156, -18)),
    // (nothing follows: the blade is lifted before him, over, and laid back into his guard)
    at(32, { ...L(29, 1, 0, 0, 7, 6), ...B(-13, -2, 0, 46, -12, -12), px: 11, pz: -8, yaw: 42, twist: 30, pitch: 5, bend: 9 }, hold(19, 14, 33, 152, 34)),
    at(34.5, { ...L(27, 1, 1.4, 0, 7, 6), ...B(-13, -2, 0, 30, -26, -20), px: 8, pz: -4.5, yaw: 12, twist: 10, pitch: 3, bend: 3 }, hold(24, -2, 38, 170, 80)),
    at(38, { ...L(21, 1, 1, 0, 6, 5), ...B(-15, -2, 0.9, 10, -44, -34), px: 3, pz: -3.6, yaw: -22, twist: -16, pitch: 3, bend: 3 }, hold(9, -15, 34, 194, 34)),
    at(42, GUARD, { wAz: 198 }),
  ], { hit: WM_HIT });
}
const ONE = cutOne();
const END1 = poseAt(ONE, R, 29 * FR);

/** (his front foot in the second cut: its ball where the first cut stamped it, and he turns on it) */
const PIV = (toes: number, turn: number, knee: number): P => ball(true, 31 - STEP + WU_STRIKE3.build.ball * cosd(8), 1 + WU_STRIKE3.build.stance + WU_STRIKE3.build.ball * sind(8), 0, toes, turn, knee);

function cutTwo(): Motion {
  // (sunk deeper into the twist, his back to the mark, the blade dragged round behind him)
  const coil: P = { ...PIV(0, 22, 14), ...B(-18, -2, 0, 40, 6, 4), px: 1, py: 4, pz: -15, yaw: 78, twist: 50, pitch: 4, bend: 18, side: -6, faceTurn: 30, faceUp: 2, ...hold(-9, 19, 22, 172, -20) };
  const up: P = { ...PIV(0, -10, -4), ...B(-9, -7, 0, 44, -30, -20), px: 13, py: 0, pz: -1, faceUp: 8 };
  return flow([
    at(0, END1),
    at(2, coil, { ...PIV(0, 14, 8), ...B(-16, -2, 2.4, 24, 0, 0), px: 4, pz: -12, yaw: 70, bend: 16 }, hold(0, 21, 24, 158, -18)),
    at(5.5, coil, { pz: -15.4, yaw: 80, px: -3 }, hold(-16, 17, 26, 182, -3)),
    at(8, coil, { pz: -15.8, yaw: 82, twist: 52, px: -5 }, hold(-19, 16, 33, 187, 17)),
    // THE STRIKE: he comes up off the bent leg, hips and back unwinding, the blade the last of him
    at(9, coil, { ...PIV(0, 8, 6), ...B(-15, -4, 1.2, 46, -6, -6), px: 2, pz: -13, yaw: 42, twist: 47, pitch: 6, bend: 14 }, hold(-10, 22, 21, 172, -30)),
    at(10, up, { px: 17, pz: -4, yaw: -4, twist: -6, pitch: 11, bend: 8, side: 4 }, hold(42, 0, 52, 0, 40)),
    at(11, up, { yaw: -26, twist: -24, pitch: 0, bend: -4, side: 6 }, hold(33, -6, 60, -20, 55)),
    at(12.4, up, { yaw: -36, twist: -32, pitch: -3, bend: -9, side: 6 }, hold(23, -12, 67, -60, 66)),
    at(14, up, { yaw: -43, twist: -36, pitch: -5, bend: -12, side: 5, pz: -0.4 }, hold(14, -14, 69, -118, 64)),
    at(17, up, { yaw: -45, twist: -36, pitch: -5, bend: -12, side: 4, px: 11, pz: -1.2 }, hold(8, -12, 68, -158, 46)),
    at(22, up, { yaw: -44, twist: -35, pitch: -4, bend: -11, side: 4, px: 10, pz: -2 }, hold(8, -12, 67, -160, 44)),
    at(29, up, { yaw: -45, twist: -36, pitch: -4, bend: -10, side: 4, px: 9, pz: -3.2 }, hold(7, -12, 66, -161, 42)),
    // (nothing follows: it sinks behind his right shoulder and down into his guard)
    at(35, { ...L(20, 1, 1.4, 0, 0, 2), ...B(-13, -4, 0, 16, -44, -32), px: 3, pz: -3, yaw: -42, twist: -32, pitch: 1, bend: 0 }, hold(-3, -15, 42, -162, 8)),
    at(42, GUARD),
  ], { hit: WM_HIT });
}
const TWO = cutTwo();
const END2 = poseAt(TWO, R, 29 * FR);

function cutThree(): Motion {
  // (up on his toes, his back a bow, the blade hung down behind it: there he hangs)
  const hang: P = { ...L(12, 1, 0, 40, 2, 4), ...B(-9, -2, 0, 44, -14, -8), px: 0, pz: 5.5, yaw: -10, twist: -4, pitch: -9, bend: -22, faceUp: 4, ...over(-7, -2, 70, 3, 209) };
  const down: P = { ...L(29, 1, 0, 0, 4, 10), ...B(-13, -2, 0, 58, -6, -4), px: 13, pz: -15.5, yaw: 4, twist: 2, pitch: 18, bend: 28, faceUp: -10, ...hold(37, -6, 21, 10, -34) };
  return flow([
    at(0, { ...END2, wAz: (END2.wAz as number) + 180, wEl: 180 - (END2.wEl as number) }),
    at(2, hang, { ...L(15, 1, 2.2, 8, 2, 4), ...B(-10, -3, 2, 24, -20, -12), px: 2, pz: 0.5, yaw: -32, twist: -24, bend: -13, pitch: -6 }, over(4, -10, 69, 14, 154)),
    at(6, hang),
    at(8, hang, { pz: 6, bend: -25, px: -1 }, over(-9, -2, 71, 2, 221)),
    // THE STRIKE: he tips off his toes, the blade over his head ...
    at(9, { ...L(22, 1, 5, 10, 3, 12), ...B(-11, -2, 0, 52, -10, -6), px: 9, pz: -1, yaw: 2, twist: 0, pitch: 12, bend: -6, faceUp: 0 }, over(13, -1, 74, 4, 106)),
    // ... and all of him goes down behind the point
    at(10, down),
    at(12, down, { pz: -18.5, bend: 33, px: 14 }, hold(37, -6, 19, 10, -31)),
    at(16, down, { pz: -18, bend: 31, px: 14 }, hold(37, -6, 19.4, 10, -31.5)),
    // (heaved free, drawn back low past his right side, and he rises into his guard)
    at(20, down, { ...B(-14, -2, 0, 44, -16, -10), px: 9, pz: -14, yaw: -16, twist: -10, pitch: 14, bend: 24, faceUp: -4 }, hold(21, -14, 25, -40, -14)),
    at(24.5, { ...L(23, 1, 1.4, 0, 5, 5), ...B(-16, -2, 0, 16, -44, -32), px: 2, pz: -7, yaw: -36, twist: -26, pitch: 7, bend: 11 }, hold(3, -17, 26, -112, -24)),
    at(29, GUARD),
  ], { hit: WM_HIT });
}
const THREE = cutThree();

// ---------------------------------------------------------------------------------------------
// THE WHIRL AND THE WHIRLWIND: a hammer thrower, not a top. He leans back against the pull of the blade, deep in his knees; the hips go first and the
// blade is dragged round behind them, low before him and high behind.
/** He at one moment of a turn: where the blade points, how far his chest is ahead of it, how hard he leans, how deep, how tilted the round, how far out the hilt. */
function thrown(blade: number, ahead: number, lean: number, deep: number, tilt: number, out = 22): P {
  const chest = blade + ahead;
  const pitch = -lean * cosd(blade), roll = lean * sind(blade);
  const px = -cosd(blade) * lean * 0.3, py = -sind(blade) * lean * 0.3;
  const el = -4 - tilt * cosd(blade), h = blade + ahead * 0.35;
  return { px, py, pz: -deep, yaw: chest + 14, twist: -14, pitch: pitch * 0.6, roll: roll * 0.6, bend: pitch * 0.4 + 0, side: roll * 0.4, faceTurn: blade + ahead * 0.5, faceUp: -2,
    ...hold(px * 1.6 + cosd(h) * out, py * 1.6 + sind(h) * out, 38 - deep * 0.7 - tilt * 0.12 * cosd(blade), blade, el) };
}
/** The one turn: the cut at 6 (the rules' 0.2 s). */
export const WM_WHIRL_HIT = 6 * FR;
function whirlOne(): Motion {
  // (his left foot's ball, on which he goes round; his right foot is carried round it)
  const X = R.lfx + 5.5, Y = 4.4;
  const right = (a: number, r: number, z: number, turn: number): P => ball(false, X + cosd(a) * r, Y + sind(a) * r, z, 14, turn, turn + 6);
  const k = (f: number, blade: number, ahead: number, lean: number, deep: number, tilt: number, a: number, r: number, z: number, more: P = {}): Key3 => {
    const p = thrown(blade, ahead, lean, deep, tilt, 23), yaw = p.yaw as number, off = 8;
    return at(f, carried({ ...p, ...ball(true, X - off, Y, 0, 30, yaw + 20, yaw + 26), ...right(a, r, z, yaw - 24) }, 0), { px: (p.px as number) + off, rhx: (p.rhx as number) + off, lfx: ball(true, X, Y, 0, 30, yaw + 20, 0).lfx }, more);
  };
  return flow([
    at(0, GUARD),
    // (wound up a quarter turn the other way, the blade drawn round behind him to his left)
    at(2, { ...L(R.lfx, 0.5, 0, 12, -8, -6), ...B(-17, -2, 0, 20, -76, -56), px: -6, pz: -8, yaw: -66, twist: -42, pitch: 2, bend: 6, faceTurn: -20 }, hold(-14, -13, 28, -190, -8)),
    at(4, { ...L(R.lfx, 0.5, 0, 22, -24, -20), ...B(-17, -3, 0, 24, -96, -78), px: -15, py: -3, pz: -12, yaw: -88, twist: -52, pitch: 0, bend: 6, side: -8, faceTurn: -52 }, hold(-28, -11, 35, -209, 5)),
    // THE CUT: thrown into it with the hips; then the blade has him, and he hangs back against it
    k(5, -110, 80, 10, 11, 10, 232, 26, 3, { px: 0, rhx: -3 }),
    k(6, 8, 46, -6, 11, 9, 310, 27, 4, { px: 17, rhx: 43, pitch: 8, bend: 8 }),
    k(7, 48, 56, 14, 11.5, 12, 352, 26, 4, { px: 11 }),
    k(8, 86, 62, 25, 12, 13, 398, 26, 4),
    k(9, 121, 68, 25, 12, 12, 436, 27, 4),
    k(10, 152, 74, 20, 11.5, 10, 462, 28, 2),
    // (its weight drags him on past where he would stand: the right foot stamps to catch him)
    at(12, { ...L(R.lfx, 0.5, 0, 14, 372, 368), ...B(-14, 3, 3, 0, 320, 332), px: -4, py: 3, pz: -13, yaw: 338, twist: -4, pitch: -4, bend: 8, side: -8, faceTurn: 344 }, hold(-3, -6, 26, 194, -12)),
    at(14.5, { ...L(R.lfx, 0.5, 0, 0, 366, 366), ...B(-19, -1, 0, 0, 306, 319), px: -7, py: -1, pz: -12, yaw: 306, twist: -36, pitch: 6, bend: 14, side: 4, faceTurn: 350 }, hold(-10, -12, 25, 214, -16)),
    at(17, { ...L(R.lfx, 0.5, 0, 0, 366, 365), ...B(-17.5, -1.5, 0, 0, 305, 320), px: -3, pz: -7, yaw: 314, twist: -34, pitch: 6, bend: 10, faceTurn: 356 }, hold(-6, -12, 25, 206, -32)),
    at(21, { ...L(R.lfx, R.lfy, 0, 0, 360 + R.lft, 360 + R.lk), ...B(R.rfx, R.rfy, 0, 0, 360 + R.rft, 360 + R.rk), yaw: 360 + R.yaw, faceTurn: 360 }, GUARD, { wAz: 198 }),
  ], { hit: WM_WHIRL_HIT });
}
/** The whirlwind's turns once it goes: three, each lower and wider than the one before, and the third goes on. 12 pictures a turn. Painted from the front alone, as the game shows it. */
export const WM_TURN = 12;
function whirlwind(): Motion {
  const keys: Key3[] = [], N = WM_TURN;
  for (let i = 0; i <= 3 * N; i++) {
    const g = Math.min(2, i / N), blade = 62 + (360 * i) / N, r = 11 + g * 2.5;
    const p = thrown(blade, 60, 22 + g * 5, 9 + g * 3, 12 + g * 4, 22.5), yaw = p.yaw as number;
    // (each foot stands for four pictures and is carried on half way round for two, one after the other: they cross)
    const foot = (left: boolean): P => {
      const j = i + (left ? 0 : 3), n = Math.floor(j / 6), u = j - n * 6, s = u <= 4 ? 0 : (u - 4) / 2;
      const a = 62 + 60 + 14 + (left ? 90 : -90) - 30 + (n * 180 + s * 180) - (left ? 0 : 90) + 60;
      return ball(left, cosd(a) * r + 2, sind(a) * r, s > 0 ? 3.2 : 0, 24, yaw + (left ? 14 : -20), yaw + (left ? 22 : -22));
    };
    keys.push({ at: i * FR, ease: 'lin', pose: { ...p, ...foot(true), ...foot(false) } });
  }
  return { keys, loop: 2 * N * FR };
}

// ---------------------------------------------------------------------------------------------
// THE LUNGE: the game carries him; sixteen pictures by how far through he is, then the landing. A coil, one line from the back heel to the point, both
// feet off the floor; and he lands behind the point, deep, and is dragged on by it.
function lunge(): Motion {
  const k = (share: number, ...p: P[]): Key3 => ({ at: share * 0.5, pose: Object.assign({ lhIn: 3, lhx: -5.2, lhy: 0, lhz: 0 }, ...p) as P });
  const arm = (x: number, y: number, z: number, az: number, el: number, re = 0, le = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re, le });
  const line: P = { px: 0, pz: -1, yaw: -8, pitch: 62, twist: -2, bend: -4, faceUp: 12, ...L(3, 1, 13, 40, 4, 10), ...B(-40, 0, 9, 74, -4, -6), ...arm(21, -1.5, 5, 0, 1) };
  const deep: P = { px: 7, pz: -17, yaw: -8, twist: -2, pitch: 40, bend: 18, faceUp: 4, ...L(24, 1, 0, 0, 4, 12), ...B(-25, -1, 0, 62, -6, -6), ...arm(21.5, -1.5, -3, 0, -4) };
  return flow([
    k(0, { px: -5, pz: -14, yaw: -46, twist: -34, pitch: 16, bend: 18, faceUp: 2, ...L(14, 0.5, 0, 0, 4, 10), ...B(-20, -2, 0, 40, -34, -22), ...hold(-12, -13, 23, -150, -20) }),
    k(0.07, { px: -6, pz: -18, yaw: -44, twist: -34, pitch: 24, bend: 22, faceUp: 4, ...L(13, 0.5, 0, 0, 4, 14), ...B(-22, -2, 0, 58, -26, -14), ...hold(-13, -14, 21, -110, -8) }),
    k(0.2, { px: 3, pz: -7, yaw: -18, twist: -18, pitch: 50, bend: 12, faceUp: 8, ...L(6, 0.5, 5, 30, 4, 18), ...B(-24, -1, 0, 70, -10, -6), ...arm(9, -3, -7, -14, 2, -10, 4) }),
    k(0.38, line),
    k(0.62, line, { pz: 1, pitch: 58, ...L(8, 1, 13, 24, 4, 12) }),
    k(0.84, { px: 5, pz: -5, yaw: -10, twist: -8, pitch: 50, bend: 10, faceUp: 6, ...L(16, 0.5, 6, -10, 4, 20), ...B(-27, 0, 8, 66, -6, -8), ...arm(11, -2, -3, 0, -4, 16, 8) }),
    k(1, deep, { pz: -14.5 }),
    k(1 + 2 / 15, deep, { px: 9, pz: -19, pitch: 42, bend: 20 }),
    k(1 + 5 / 15, deep, { px: 8.5, pz: -18.4, pitch: 41, bend: 19 }),
    k(1 + 9 / 15, { px: 5, pz: -13, yaw: -26, twist: -22, pitch: 22, bend: 16, faceUp: 0, ...L(22, 1, 0, 0, 5, 8), ...B(-21, -1, 0, 40, -24, -18), ...hold(18, -12, 27, -40, -10) }),
    k(1 + 12.5 / 15, { px: 2, pz: -8, yaw: -36, twist: -28, pitch: 10, bend: 11, ...L(20, 1, 1.4, 0, 6, 6), ...B(-18, -1.5, 1.4, 14, -46, -34), ...hold(3, -16, 26, -108, -26) }),
    k(2, GUARD),
  ], { hit: 0.5 });
}

// ---------------------------------------------------------------------------------------------
// STRUCK: it goes through him, the head last; a step back that has to be caught; then the shoulder comes forward again, angry. (Any move or step cuts it.)
function reel(): Motion {
  return flow([
    at(0, GUARD),
    at(1, { px: -4, pz: -4, yaw: -50, twist: -40, pitch: -4, bend: -10, side: 4, faceUp: -14, ...B(-19, -2, 1.5, 0, -50, -36) }, GUARD, { rhx: -5, rhz: 28 }),
    at(3, { px: -11, pz: -7, yaw: -56, twist: -44, pitch: -10, bend: -20, side: 8, faceUp: 34, faceTilt: 10, ...L(17, 0.5, 0, -14, 4, 5), ...B(-30, -4, 3, 0, -46, -34) }, hold(-9, -13, 33, -156, -26)),
    at(5, { px: -13, pz: -11, yaw: -50, twist: -38, pitch: -2, bend: -4, side: 6, faceUp: 16, ...L(17, 0.5, 0, 0, 4, 6), ...B(-32, -4, 0, 0, -50, -36) }, hold(-12, -13, 27, -158, -30)),
    at(8, { px: -2, pz: -10, yaw: -20, twist: -20, pitch: 14, bend: 20, side: -8, faceUp: -10, ...L(17.5, 0.5, 0, 0, 4, 8), ...B(-28, -3.5, 0.9, 34, -44, -30) }, hold(2, -14, 23, -158, -26)),
    at(10, { px: 1, pz: -6, yaw: -32, twist: -26, pitch: 8, bend: 11, faceUp: -3, ...B(-21, -2, 2.2, 8, -50, -36) }, GUARD),
    at(12, GUARD),
  ]);
}
function lurch(): Motion {
  return flow([
    at(0, GUARD),
    at(1, { px: 4, pz: -4, yaw: -36, twist: -26, pitch: 0, bend: -14, faceUp: 18, ...L(20, 1, 1.5, 0, 4, 5) }, GUARD, { rhx: 0 }),
    at(3, { px: 12, pz: -8, yaw: -26, twist: -20, pitch: 14, bend: 24, faceUp: -22, ...L(31, 1.5, 3, -8, 4, 6), ...B(-17, -2, 0, 34, -44, -30) }, hold(9, -13, 25, -160, -26)),
    at(5, { px: 14, pz: -13, yaw: -22, twist: -14, pitch: 14, bend: 28, faceUp: -20, ...L(32, 1.5, 0, 0, 4, 10), ...B(-16, -2, 0, 48, -36, -22) }, hold(13, -13, 22, -160, -20)),
    at(8, { px: 8, pz: -9, yaw: -48, twist: -40, pitch: 2, bend: 4, side: 8, faceUp: 2, faceTurn: -62, ...L(29, 1, 0, 0, 4, 7), ...B(-17, -2, 0, 12, -52, -38) }, hold(2, -14, 27, -158, -30)),
    at(10, { px: 3, pz: -5, yaw: -42, twist: -32, faceTurn: -22, ...L(23, 0.8, 2.2, 0, 4, 5) }, GUARD),
    at(12, GUARD),
  ]);
}

// ---------------------------------------------------------------------------------------------
// HIS FALL, HIS OWN: hit, he turns half round; he drives the sword into the floor and hangs on it; the hands slip down the blade one after the other; he
// turns as he sinks and sits back against it, and the head sinks. Never on his knees, never on his face. The light goes out of the blade last.
/** Where the sword stands from the moment it is driven in: its grip, straight up. (seconds from, the point) */
export const WM_STUCK = { from: 15 * FR, grip: [-25.5, 0, 36.2] as V3 };
function fall(): Motion {
  const [gx, gy, gz] = WM_STUCK.grip;
  const both: P = { ...hold(gx, gy, gz, 0, -90), wAz: -180 };
  // (his feet once he has turned: he faces back the way he came from)
  const F = (lx: number, ly: number, rx: number, ry: number, turn: number, lz = 0, rz = 0): P => ({ lfx: lx, lfy: ly - 3.8, lfz: lz, lfp: 0, lft: turn + 12, lk: turn + 12, rfx: rx, rfy: ry + 3.8, rfz: rz, rfp: 0, rft: turn - 12, rk: turn - 12 });
  // (hung on it upright, close behind it: from here his hips only go down)
  const hang: P = { ...F(-11, -9, -5, 8, -184), px: -10.5, pz: -9, yaw: -180, twist: 0, pitch: -3, bend: -11, faceTurn: -180, faceUp: -26, ...both };
  const free = (l: V3, r: V3): P => ({ lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], wAz: -180, wEl: -90 });
  const sat: P = { ...F(17, 8, 20, -7, -360), lk: -350, rk: -374, lft: -346, rft: -378, px: -12.5, pz: -25, yaw: -360, twist: 0, pitch: -14, bend: 4, faceTurn: -360 };
  return flow([
    at(0, GUARD),
    at(2, { px: -6, pz: -5, yaw: -58, twist: -46, pitch: -10, bend: -20, side: 8, faceUp: 26, ...B(-22, -3, 3, 0, -60, -50) }, hold(-8, -12, 32, -170, -24)),
    // (it spins him: the left foot is carried across)
    at(6, { px: -8, pz: -8, yaw: -100, twist: -40, pitch: -4, bend: -6, side: 6, faceTurn: -80, faceUp: 6, ...L(8, 4, 3, 0, -70, -70), ...B(-16, 3, 1.5, 0, -110, -104) }, hold(-16, -14, 40, -190, 30)),
    at(10, { ...F(-12, -9.5, -9, 9, -172, 0.8, 2.4), px: -10, pz: -3, yaw: -160, twist: -12, pitch: 4, bend: 6, faceTurn: -165, faceUp: 0 }, hold(-22, -1, 58, -186, 74)),
    at(13, { ...F(-11, -9, -5, 8, -184), px: -10.5, pz: -3.5, yaw: -178, twist: 0, pitch: 2, bend: 5, faceTurn: -180, faceUp: -12 }, hold(gx + 1, 0, gz + 14, -180, -84)),
    // (driven in; and from here down and never up: he hangs, sinking)
    at(15, hang, { pz: -6 }),
    at(18, hang, { pz: -8.5, bend: -14 }),
    at(24, hang, { pz: -10, bend: -13, faceUp: -12, side: 3 }),
    at(29, hang, { pz: -11.5, bend: -14, faceUp: -32 }),
    // (the right hand slips, then the left; he turns as he sinks, straight down and a little back)
    at(33, hang, { pz: -14, bend: -12, side: -5, yaw: -198, faceTurn: -194, faceUp: -34 }, free([gx + 1, 1, gz - 4], [gx + 4, 4, 21])),
    at(37, { ...F(-7, -9, -4, 6, -232, 1.4, 0), px: -11, pz: -17.5, yaw: -244, twist: 16, pitch: -4, bend: -6, faceTurn: -234, faceUp: -22 }, free([gx + 5, -5, 21], [gx + 14, 14, 17])),
    at(41, { ...F(6, -2, 6, 1, -302, 2, 2.6), px: -11.5, pz: -21.5, yaw: -308, twist: 6, pitch: -8, bend: 2, faceTurn: -302, faceUp: -10 }, free([gx + 9, -14, 14], [gx + 19, 13, 12])),
    at(46, sat, { faceUp: 6 }, free([-4, 14, 4.5], [-5, -14, 4.5])),
    at(52, sat, { faceUp: 12, faceTurn: -354 }, free([-3, 14, 4], [-4, -14, 4])),
    at(62, sat, { bend: 12, faceUp: -30, faceTilt: 8, out: 0.25 }, free([-1, 14, 3.6], [-2, -14, 3.6])),
    at(74, sat, { bend: 14, faceUp: -36, faceTilt: 10, out: 1 }, free([-1, 14, 3.4], [-2, -14, 3.4])),
  ]);
}

// ---------------------------------------------------------------------------------------------
// AT REST, now and then: his stance unchanged, his feet where they are.
function restShoulder(): Motion {
  const on: P = { yaw: -26, twist: -8, pz: -3, bend: 2, pitch: 2, ...hold(13, 11.5, 45, 171, 21) };
  // (the point stays behind him: the hands rise to the chest, the blade rises behind his right shoulder, passes over behind his head and lies down on the left; and back)
  const rise: P = { yaw: -38, twist: -24, bend: 4, ...hold(4, -13, 34, 198, 12) };
  const past: P = { yaw: -32, twist: -14, bend: 1, pz: -2, ...hold(16, -5, 46, 192, 70) }, by: P = { yaw: -28, twist: -9, bend: 1, pz: -2, ...hold(17, 7, 47, 174, 62) };
  return flow([
    at(0, GUARD, { wAz: 198 }),
    at(8, rise), at(14, past), at(18, by), at(23, on, { pz: -4.2 }), at(28, on), at(36, on, { pz: -3.8, bend: 4, faceTurn: -12 }), at(44, on),
    at(49, by), at(53, past), at(59, rise), at(66, GUARD, { wAz: 198 }),
  ]);
}
function restNeck(): Motion {
  return flow([at(0, GUARD), at(7, GUARD, { faceUp: -22, faceTilt: 6, bend: 8 }), at(13, GUARD, { faceUp: -8, faceTilt: 26, faceTurn: -14, side: 3, bend: 7 }), at(19, GUARD, { faceUp: 22, faceTilt: 10, faceTurn: -8, bend: 3, pz: -2.6 }), at(25, GUARD, { faceUp: 12, faceTilt: -24, faceTurn: 8, side: -3, bend: 3, pz: -2.8 }), at(31, GUARD, { faceUp: -8, faceTilt: -10, bend: 8, pz: -4.6 }), at(38, GUARD)]);
}
function restBehind(): Motion {
  return flow([at(0, GUARD), at(8, GUARD, { faceTurn: -80, faceUp: 0, twist: -40, px: -1 }), at(13, GUARD, { faceTurn: -148, twist: -52, yaw: -46, px: -3, bend: 3 }), at(28, GUARD, { faceTurn: -156, twist: -54, yaw: -46, px: -3, bend: 4, pz: -4.4 }), at(36, GUARD, { faceTurn: -50, twist: -34, px: -1 }), at(44, GUARD)]);
}

const move = (name: string, motion: Motion, more: Partial<Move3> = {}): Move3 => ({ name, held: 'greatsword', build: WU_STRIKE3.build, rest: R, motion, ...more });
/** (as the force card reads them: the rules' step left out, as it was for the measures) */
export const WM_BARE = { one: move('WM cut one, bare', ONE), two: move('WM cut two, bare', TWO), three: move('WM cut three, bare', THREE) };
export const WM_CUT1 = move('Strike, cut one', stepped(ONE), { tail: true });
export const WM_CUT2 = move('Strike, cut two', stepped(TWO, 'lfx'), { tail: true });
export const WM_CUT3 = move('Strike, cut three', stepped(THREE), { tail: true });

export const WM_WHIRL1 = move('Whirl, one turn', whirlOne());
export const WM_WHIRLWIND = move('Whirlwind, building', whirlwind());
export const WM_LUNGE = move('The lunge', lunge(), { arc: { until: 0.5, high: 10 } });
export const WM_REEL = move('Struck, anew', reel());
export const WM_LURCH = move('Struck from behind, anew', lurch());
export const WM_FALL = move('His fall, on his sword', fall());
export const WM_RESTS = [move('At rest: the other shoulder', restShoulder()), move('At rest: the neck', restNeck()), move('At rest: behind him', restBehind())];

export const WM_MOVES: Record<string, Move3> = { whirl: WM_WHIRL1, wind: WM_WHIRLWIND, lunge: WM_LUNGE, reel: WM_REEL, lurch: WM_LURCH, fall: WM_FALL, shoulder: WM_RESTS[0], neck: WM_RESTS[1], behind: WM_RESTS[2], one: WM_BARE.one, two: WM_BARE.two, three: WM_BARE.three, cut1: WM_CUT1, cut2: WM_CUT2, cut3: WM_CUT3 };
export type { V3 };

// ---------------------------------------------------------------------------------------------
// WHAT COMES AFTER HIM: his skirt, on a spring from his hips, stepped 120 times a second through the whole move (his scarf's two ends are the game's own,
// godot/scripts/tails.gd, and hang from his neck wherever it goes). And his sword where it stands in the floor.
type Sway = { off: V3; turn: number; out: number };
function swayOf(m: Move3): (t: number) => Sway {
  const keys = m.motion.keys, end = keys[keys.length - 1].at, loop = m.motion.loop, H = 1 / 120, out: Sway[] = [];
  const hips = (t: number): { p: V3; yaw: number } => {
    const q = bonesAt(keys, m.rest, Math.min(end, t));
    return { p: [q.px, q.py, q.pz], yaw: q.yaw };
  };
  const h0 = hips(0), p = [...h0.p], v = [0, 0, 0];
  let yaw = h0.yaw, w = 0;
  const N = Math.round(end / H);
  for (let i = 0; i <= N; i++) {
    const h = hips(i * H), left = m.motion.hit !== undefined && m.name.startsWith('Strike') ? stepLeft(i * H) : 0;
    // (what the rules' step gives back is no wind in his skirt)
    const aim = [h.p[0] + left, h.p[1], h.p[2]];
    for (let k = 0; k < 3; k++) { v[k] += ((aim[k] - p[k]) * 420 - v[k] * 30) * H; p[k] += v[k] * H; }
    w += ((h.yaw - yaw) * 420 - w * 30) * H;
    yaw += w * H;
    const cap = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
    out.push({ off: [cap((p[0] - aim[0]) * 0.8, -8, 8), cap((p[1] - aim[1]) * 0.8, -8, 8), cap((p[2] - aim[2]) * 1.2, -2, 11)], turn: cap((yaw - h.yaw) * 0.6, -32, 32), out: cap(Math.abs(w) * 0.008 + Math.max(0, p[2] - aim[2]) * 0.5, 0, 7) });
  }
  return (t) => out[Math.max(0, Math.min(N, Math.round((loop !== undefined && t > end ? loop + ((t - loop) % (end - loop)) : t) / H)))];
}
/** For the painter, by move: how his skirt hangs at a moment, and where his sword stands if his hands have left it. */
export const WM_AROUND = new Map<Move3, (t: number) => { sway: Sway; stuck?: { grip: V3; point: V3 } }>();
for (const m of Object.values(WM_MOVES)) {
  let sway: ((t: number) => Sway) | undefined;
  WM_AROUND.set(m, (t) => ({ sway: (sway ??= swayOf(m))(t), ...(m === WM_FALL && t >= WM_STUCK.from - 1e-6 ? { stuck: { grip: WM_STUCK.grip, point: [0, 0, -1] as V3 } } : {}) }));
}

/** When a move is swept (seconds, from and to): its blow and the picture after it; the turning ones for as long as they turn. */
export const WM_SWEPT: Readonly<Record<string, readonly [number, number]>> = {
  [WM_CUT1.name]: [9 * FR, 11 * FR], [WM_CUT2.name]: [9 * FR, 11 * FR], [WM_CUT3.name]: [9 * FR, 11 * FR], [WM_WHIRL1.name]: [5 * FR, 11 * FR], [WM_WHIRLWIND.name]: [0, 9],
};
/** How many pictures a second his rests are painted at (godot/scripts/warrior_moves.gd plays them so). */
export const WM_REST_FPS = 20;
