// THE QUEEN OF GLASS'S NEW FIGHT: her moves, posed (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png; the rules godot/scripts/act3/gqueen_fight.gd).
// She is art/gqueen_anew.ts, painted WITHOUT her train: the train is a cloth of its own, laid over the floor by the game as she goes
// (godot/scripts/act3/gqueen_train.gd), so it never lies the same way twice. Where it hangs on her goes out with each picture (`hemOf`).
// What carries her over the floor (the lunge, the flight, the tug) is the game's; a pose only leans into it.
import { drawQa } from './gqueen_anew';
import type { QaFrame } from './gqueen_anew';
import { QA_MOVES, REST, beats, clothOf, frameOf } from './gqueen_anew_moves';
import type { Beat, Pose, QaMove } from './gqueen_anew_moves';
import { paintList } from './gqueen_anew_glass';
import type { QaPicture } from './gqueen_anew_glass';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';

const D = Math.PI / 180;
/** Her mirrors in this fight: larger pieces, more of them blazing. */
export const QF_LOOK = { cells: 8, bright: 0.74, train: false } as const;
type P = Partial<Pose>;
const move = (long: number, list: readonly Beat[], ends: { start?: P; end?: P } = {}, more: Partial<QaMove> = {}, own: Parameters<typeof beats>[2] = {}): QaMove => ({ long, fps: 30, n: Math.round(long * 30) + 1, pose: beats(long, list, own, ends), ...more });
const shiver = (a: number, b: number, k: number) => (t: number): number => (t > a && t < b ? k * (Math.sin(t * 61) * 0.6 + Math.sin(t * 43 + 2) * 0.4) : 0);
const flash = (a: number, b: number) => (t: number): number => (t >= a && t <= b ? 1.12 + 1.24 * ((t - a) / (b - a)) - 0.24 : 0);

// --- 1 THE COMB: up like a statue, then down at full length ---
export const RAKE = { long: 1.2, up: 0.44, go: 0.67, hit: 0.74 } as const;
const COCK: P = { pz: 24, px: -9, yaw: -38, twist: -40, pitch: -16, bend: -26, side: 4, faceTurn: 26, faceUp: -4, rhx: -20, rhy: -20, rhz: 27, re: 50, az: 150, el: 50, cr: 80, lhx: 28, lhy: 6, lhz: 6, le: -10, curl: 0, wrist: 34, eyes: 2, hot: 1 };
const DOWN: P = { pz: -8, px: 12, yaw: 26, twist: 34, pitch: 34, bend: 40, faceTurn: -16, faceUp: 12, rhx: 24, rhy: -8, rhz: -22, re: 0, az: -4, el: -52, cr: 84, lhx: -24, lhy: 14, lhz: 18, le: 0, curl: 0, wrist: -10, eyes: 2, hot: 1 };
const rake = move(RAKE.long, [
  [0.13, { pz: -3, px: 4, pitch: 8, bend: 9, yaw: 6, twist: 6, rhx: 10, rhz: -10, lhx: 18, lhz: -8, eyes: 1.6 }], [RAKE.up, COCK], [RAKE.go, { ...COCK, px: -12, bend: -31, twist: -46, pz: 27 }, 'lin'], [RAKE.hit, DOWN, 'lin'],
  [0.86, { ...DOWN, px: 14, pz: -13, bend: 45, pitch: 37, twist: 40, rhx: 21, rhz: -25, hot: 0.6 }, 'out'], [1.05, { pz: 0, px: 6, pitch: 10, bend: 10, yaw: 6, twist: 10, rhx: 12, rhy: -16, rhz: -12, lhx: 4, lhy: 16, lhz: -8, hot: 0, eyes: 1.2 }],
], {}, {}, { rhz: shiver(RAKE.up, RAKE.go, 0.8), flash: flash(0.15, 0.42) });

// --- somebody stands on her train: jerked to a stop, and over backwards ---
export const TUG = { long: 2.7, jerk: 0.13, down: 0.5, up: 1.75 } as const;
const JERKED: P = { pz: -2, px: -6, yaw: 10, twist: 22, pitch: -36, bend: -34, roll: 4, faceTurn: 8, faceUp: 34, faceTilt: 14, rhx: 18, rhy: -16, rhz: 26, re: 20, az: 10, el: 70, cr: 80, lhx: 16, lhy: 22, lhz: 20, le: 10, curl: 0, wrist: 40, eyes: 2 };
const FLAT: P = { pz: -40, px: -26, yaw: 6, twist: 8, pitch: -74, bend: -8, roll: 0, faceTurn: 22, faceUp: 6, faceTilt: 10, rhx: 6, rhy: -30, rhz: 2, re: 10, az: -70, el: 4, cr: 20, lhx: 6, lhy: 30, lhz: 0, le: 0, curl: 0.1, wrist: 10, eyes: 1, wide: 7 };
const SITS: P = { pz: -34, px: -14, yaw: 4, twist: -10, pitch: -16, bend: 18, faceTurn: -10, faceUp: -12, faceTilt: -8, rhx: -8, rhy: -20, rhz: -20, re: 0, az: -50, el: -20, cr: 60, lhx: 8, lhy: 6, lhz: 24, le: 40, curl: 0.4, eyes: 1, wide: 8 };
const tug = move(TUG.long, [
  [TUG.jerk, JERKED, 'out'], [0.3, { ...JERKED, pz: 4, px: -16, pitch: -54, lhz: 26, rhz: 30 }, 'lin'], [TUG.down, FLAT, 'in'], [0.6, { ...FLAT, pz: -37, pitch: -68, lhz: 8, rhz: 8 }, 'out'], [0.72, FLAT, 'in'], [1.45, { ...FLAT, faceTurn: -14, rhz: 0 }],
  [TUG.up, SITS], [2.05, { ...SITS, bend: 22, faceUp: -16 }], [2.4, { pz: -12, px: -4, pitch: 16, bend: 20, twist: 0, faceUp: -4, rhx: 12, rhy: -20, rhz: -16, lhx: 14, lhy: 12, lhz: -14, eyes: 1.6, wide: 3 }],
], { start: { ...DOWN, pitch: 14, bend: 8, pz: 2, px: 6 } });

// --- 2 THE QUEEN'S MOVE: she looks down her line, leans back from it, and is gone ---
export const LINE = { long: 0.95, go: 0.86 } as const;
const line = move(LINE.long, [
  [0.16, { pz: 5, faceTurn: 0, faceUp: 8, faceTilt: 0, bend: -6, twist: 0, lhx: 5, lhy: 9, lhz: -20, curl: 0.2, rhx: 6, rhy: -18, rhz: -14, eyes: 2 }], [0.42, { pz: 6, faceUp: 6 }],
  [0.72, { pz: -10, px: -10, yaw: -14, twist: -30, pitch: 4, bend: 14, faceTurn: 16, faceUp: 6, rhx: -16, rhy: -20, rhz: -4, az: 160, el: 0, cr: 80, lhx: 26, lhy: 4, lhz: -2, hot: 1 }],
  [LINE.go, { pz: -12, px: -12, yaw: -16, twist: -34, pitch: 6, bend: 18, hot: 1, eyes: 2 }, 'lin'], [LINE.long, { pz: 0, px: 6, pitch: 46, bend: 14, twist: 10, yaw: 0, faceTurn: 0, faceUp: 34, rhx: 24, rhy: -10, rhz: 6, az: 0, el: 6, lhx: -14, lhy: 14, lhz: 10 }, 'in'],
], { end: { pz: 0, px: 6, pitch: 46, bend: 14, twist: 10, faceTurn: 0, faceUp: 34, faceTilt: 0, rhx: 24, rhy: -10, rhz: 6, re: 0, az: 0, el: 6, cr: 80, lhx: -14, lhy: 14, lhz: 10, hot: 1, eyes: 2 } }, {}, { flash: flash(0.1, 0.8) });
const FLIES: P = { pz: 4, px: 6, pitch: 58, bend: 14, twist: 24, yaw: 4, faceTurn: -4, faceUp: 44, faceTilt: 0, rhx: 29, rhy: -8, rhz: 12, re: 0, az: 0, el: 6, cr: 80, lhx: -20, lhy: 14, lhz: 16, le: 0, curl: 0, wrist: 0, eyes: 2, hot: 1 };
const fly = move(0.27, [], { start: FLIES, end: { ...FLIES, pz: 6, twist: 28, lhz: 19 } }, { go: () => 430 });
export const LAND = { long: 0.8 } as const;
const land = move(LAND.long, [
  [0.1, { ...FLIES, pz: -12, pitch: 30, bend: 26, rhz: -12, el: -20, faceUp: 20 }, 'out'], [0.3, { pz: -10, px: 4, pitch: 2, bend: 16, yaw: 20, twist: 24, faceTurn: -10, faceUp: 4, rhx: 14, rhy: -24, rhz: -14, az: -40, el: -20, lhx: 6, lhy: 24, lhz: 2, hot: 0.3 }],
  [0.55, { pz: 2, px: 0, pitch: -3, bend: -4, yaw: 0, twist: 4, hot: 0, eyes: 1.4 }],
], { start: FLIES });

/** Her lists, in the order of her file. */
export const QF_MOVES: Readonly<Record<string, QaMove>> = { idle: QA_MOVES.idle, walk: QA_MOVES.walk, reel: QA_MOVES.reel, rake, tug, line, fly, land, die: QA_MOVES.die };
export const QF_LISTS = ['idle', 'walk', 'reel', 'rake', 'tug', 'line', 'fly', 'land', 'die'] as const;

/** WHERE HER TRAIN HANGS ON HER in a picture: before her, to her left, up (her own lengths), the way she is turned there (degrees), and how wide. */
export function hemOf(fr: QaFrame): [number, number, number, number, number] {
  const c = fr.cloth.c, q = c[c.length - 1], a = fr.cloth.turn[c.length - 1], r = fr.cloth.flare[c.length - 1];
  return [q[0] - Math.cos(a * D) * r * 0.15, q[1] - Math.sin(a * D) * r * 0.15, Math.max(0, q[2] - 1.4), a, r * 0.98];
}
/** Picture `i` of list `name`, as the bake takes it. */
export function paintFight(name: string, i: number, view: PaintView): QaPicture & { hem: number[] } {
  const m = QF_MOVES[name], fr = frameOf(m, i), hem = hemOf(fr).map((v) => Math.round(v * 100) / 100);
  if (name === 'die') { for (const c of clothOf(m)) c.train = c.train.map(() => { const q = c.c[c.c.length - 1]; return [q[0] - 12, q[1], 0.9]; }); return { ...paintList(name, i, view), hem }; }
  const d = drawQa(fr, view, name === 'tug' ? { ...QF_LOOK, under: 0.34 } : QF_LOOK);
  edge(d.px, ENEMY_RIM);
  return { px: d.px, ax: d.ax, ay: d.ay, lights: [], hem } as unknown as QaPicture & { hem: number[] };
}
void REST;
