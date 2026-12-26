// THE QUEEN OF GLASS'S NEW FIGHT: her moves, posed (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png; the rules godot/scripts/act3/gqueen_fight.gd).
// She is art/gqueen_anew.ts, painted WITHOUT her train: the train is a cloth of its own, laid over the floor by the game as she goes
// (godot/scripts/act3/gqueen_train.gd), so it never lies the same way twice. Where it hangs on her goes out with each picture (`hemOf`).
// What carries her over the floor (the lunge, the flight, the tug) is the game's; a pose only leans into it.
import { combIn, drawQa } from './gqueen_anew';
import type { QaFrame } from './gqueen_anew';
import { QA_MOVES, REST, beats, frameOf } from './gqueen_anew_moves';
import type { Beat, Pose, QaMove } from './gqueen_anew_moves';
import { END, paintEnd } from './gqueen_fight_end';
import type { QaPicture } from './gqueen_anew_glass';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';

const D = Math.PI / 180;
/** SHE IS THE DRAWN PAGE'S (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png, which has the owner's yes; tools/gqueen_fight_drawn.ts LOOK): a black gown open over
 * lilac, lilac in her sleeves, pieces of mirror white, blue grey and black down her front and her back, a white crown, her tortoiseshell comb. Three rounds had
 * made her one closed dark blue shape with a comb of glass (`closed`, `mirrorComb`), and nobody saw her in her hall. */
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

// --- 3 HER PIECES: the comb held out over the row of them ---
export const POINTS = { long: 1.15, at: 0.5 } as const;
const point = move(POINTS.long, [
  [0.2, { pz: 0, bend: 6, twist: -16, rhx: 2, rhy: -16, rhz: 4, az: -40, el: 40, lhx: 6, lhz: -18, eyes: 1.8 }],
  [0.42, { pz: 12, px: -2, yaw: -6, twist: -26, bend: -10, faceUp: 8, rhx: -2, rhy: -22, rhz: 27, re: 30, az: 20, el: 74, lhx: 4, lhy: 16, lhz: -12, eyes: 2, hot: 1 }],
  [POINTS.at, { pz: 5, px: 5, yaw: 8, twist: 22, pitch: 8, bend: 6, faceUp: 4, rhx: 30, rhy: -9, rhz: 4, re: 0, az: 0, el: 2, hot: 1 }, 'lin'], [0.86, { rhz: 6, bend: 2, hot: 0.5 }],
], {}, {}, { flash: flash(0.2, 0.6) });
// --- 4 INTO A GLASS as into water, and out of it: on her face, if hers was the one he broke ---
export const INTO = { long: 0.95, go: 0.4 } as const;
const into = move(INTO.long, [
  [0.2, { faceTurn: 0, faceUp: 4, lhx: 20, lhy: 6, lhz: 2, curl: 0.1, wrist: 30, eyes: 1.8 }], [INTO.go, { pz: 5, px: -2, bend: -4, lhx: 26, lhy: 5, lhz: 9, curl: 0, wrist: 50, rhx: -4, rhy: -22, rhz: -10, eyes: 2 }],
  [0.66, { pz: 2, pitch: 16, bend: 8, lhx: 30, lhz: 6, wrist: 10 }],
], { end: { pz: 2, pitch: 18, bend: 8, lhx: 30, lhz: 4, wrist: 0, rhx: -8, rhy: -22, rhz: -6 } });
export const FALLS = { long: 3.1, down: 0.34, up: 2.0 } as const;
const SPRAWL: P = { pz: -33, px: 12, pitch: 72, bend: 10, twist: 16, yaw: 8, faceTurn: 24, faceUp: 26, rhx: 27, rhy: -16, rhz: 2, re: 0, az: -24, el: 0, cr: 30, lhx: 25, lhy: 14, lhz: -4, le: -30, curl: 0.1, wrist: 60, eyes: 1, wide: 8 };
const falls = move(FALLS.long, [
  [0.14, { pz: 6, px: 6, pitch: 44, bend: 20, rhx: 28, rhz: 14, lhx: 28, lhy: 12, lhz: 14, faceUp: 30, eyes: 2 }, 'lin'], [FALLS.down, SPRAWL, 'in'], [0.44, { ...SPRAWL, pz: -29, pitch: 66, bend: 16 }, 'out'], [0.56, SPRAWL, 'in'],
  [1.1, { ...SPRAWL, faceUp: 6, faceTurn: 30 }], [1.7, { ...SPRAWL, bend: 0, faceUp: 34, faceTurn: -6 }], [FALLS.up, { ...SPRAWL, pz: -32, pitch: 40, bend: -8, lhx: 18, lhz: -14, rhx: 20, rhz: -12, faceUp: 30 }],
  [2.5, { pz: -24, px: 4, pitch: 14, bend: 22, twist: 4, faceUp: -10, faceTurn: 0, rhx: 14, rhy: -20, rhz: -18, lhx: 16, lhy: 10, lhz: -18, eyes: 1.6, wide: 6 }],
], { start: { pz: 8, px: -6, pitch: 26, bend: 10, rhx: 22, rhy: -18, rhz: 20, lhx: 24, lhy: 16, lhz: 18, curl: 0, eyes: 2 } });
// --- 5 SHE THROWS THE SUN: her train goes up behind her like a sail (the game's own: gqueen_train.gd); she leans against it, and throws ---
export const SAIL = { long: 4.0, up: 0.75, throws: 1.75, down: 3.4 } as const;
const HELD: P = { pz: 10, px: 3, yaw: 10, twist: 26, pitch: 5, bend: -18, side: -8, faceTurn: 0, faceUp: 10, lhx: -10, lhy: 24, lhz: 24, le: 40, curl: 0.9, wrist: 0, rhx: 4, rhy: -24, rhz: 6, re: 20, az: 60, el: 40, cr: 80, eyes: 2, hot: 0.6 };
const sail = move(SAIL.long, [
  [0.25, { pz: -10, px: 4, pitch: 14, bend: 22, twist: -30, yaw: -10, faceUp: 6, lhx: -12, lhy: 16, lhz: -26, le: 0, curl: 0.9, rhx: 12, rhy: -14, rhz: -12, eyes: 1.6 }], [SAIL.up, HELD, 'out'], [SAIL.throws - 0.25, { ...HELD, pz: 13, bend: -24, twist: 32, rhx: -12, rhz: 22, az: 140 }],
  [SAIL.throws, { ...HELD, pz: 3, px: 9, bend: 2, twist: -4, pitch: 14, rhx: 29, rhy: -12, rhz: 8, re: 0, az: 0, el: 12, hot: 1 }, 'lin'], [SAIL.down, { ...HELD, pz: 5, px: 7, bend: -2, twist: 0, pitch: 10, rhx: 28, rhy: -12, rhz: 10, re: 0, az: 0, el: 14, hot: 1 }],
], {}, {}, { lhz: shiver(SAIL.up, SAIL.down, 0.9), rhz: shiver(SAIL.throws, SAIL.down, 1.1), pz: shiver(SAIL.up, SAIL.down, 0.5) });
const burnt = move(2.4, [
  [0.1, { pz: 4, px: -10, pitch: -20, bend: -22, twist: -20, faceTurn: -20, faceUp: 26, lhx: 10, lhy: 14, lhz: 28, le: 30, rhx: -8, rhy: -26, rhz: 14, az: -110, el: 20, eyes: 2 }, 'out'],
  [0.5, { pz: -14, px: -12, yaw: -26, twist: -36, pitch: 2, bend: 26, side: 6, faceTurn: -34, faceUp: -20, lhx: 14, lhy: -2, lhz: 21, le: 40, curl: 0.2, wrist: 40, rhx: -10, rhy: -22, rhz: -8, re: 0, az: -120, el: -30, eyes: 1 }],
  [0.95, { pz: -18, bend: 32, side: 2 }], [1.4, { pz: -14, bend: 26, side: 7 }], [1.8, { pz: -16, bend: 28 }],
], { start: { ...HELD, rhx: 28, rhz: 10, az: 0, el: 14 } });

// --- THE LASH: she turns her back on him, on her heel, and goes on round; her train comes after her like a tail. What her train does is the game's
// (act3/gqueen_train.gd `lash`); she faces him at `yaw` -150, and again at 210, all the way round. ---
export const LASH = { long: 1.3, back: 0.4, go: 0.56, stop: 0.82, from: -150 } as const;
const COILS: P = { pz: -11, px: -2, pitch: 6, bend: 20, twist: -34, side: -5, faceTurn: -30, faceUp: -2, faceTilt: 0, rhx: 14, rhy: 14, rhz: -6, re: 20, az: 80, el: -10, cr: 80, lhx: -8, lhy: 20, lhz: -24, le: 0, curl: 0.8, eyes: 2, wide: 3 };
const FLUNG: P = { pz: 5, px: 3, pitch: 10, bend: -14, twist: 34, side: 8, faceTurn: 24, faceUp: 6, rhx: 6, rhy: -30, rhz: 14, re: 0, az: -80, el: 24, cr: 80, lhx: 2, lhy: 30, lhz: 6, le: 0, curl: 0, wrist: 0, eyes: 2, hot: 1, wide: 12 };
const lash = move(LASH.long, [
  [0.1, { yaw: -156, pz: 6, bend: -4, twist: 14, eyes: 1.6 }], [LASH.back, { ...COILS, yaw: -4 }], [LASH.go, { ...COILS, yaw: 4, pz: -13, twist: -40, bend: 23 }, 'lin'],
  [0.7, { ...FLUNG, yaw: 92 }, 'lin'], [LASH.stop, { ...FLUNG, yaw: 168, twist: 24 }, 'lin'], [1.06, { pz: -2, yaw: 216, twist: 14, bend: 6, pitch: 3, side: 0, rhx: 6, rhy: -26, rhz: -8, az: -60, el: -30, lhx: 10, lhy: 18, lhz: -10, hot: 0, eyes: 1.4, wide: 4 }, 'out'],
], { start: { yaw: LASH.from }, end: { yaw: LASH.from + 360 } }, {}, { flash: flash(0.4, 0.8) });
const dies: QaMove = { ...QA_MOVES.die, long: END.long, n: END.long * END.fps + 1 };

/** Her lists, in the order of her file. */
export const QF_MOVES: Readonly<Record<string, QaMove>> = { idle: QA_MOVES.idle, walk: QA_MOVES.walk, reel: QA_MOVES.reel, rake, tug, line, fly, land, die: dies, point, into, falls, sail, burnt, lash };
export const QF_LISTS = ['idle', 'walk', 'reel', 'rake', 'tug', 'line', 'fly', 'land', 'die', 'point', 'into', 'falls', 'sail', 'burnt', 'lash'] as const;

/** WHERE HER TRAIN HANGS ON HER in a picture: before her, to her left, up (her own lengths), the way she is turned there (degrees), and how wide. */
export function hemOf(fr: QaFrame): [number, number, number, number, number] {
  const c = fr.cloth.c, q = c[c.length - 1], a = fr.cloth.turn[c.length - 1], r = fr.cloth.flare[c.length - 1];
  return [q[0] - Math.cos(a * D) * r * 0.15, q[1] - Math.sin(a * D) * r * 0.15, Math.max(0, q[2] - 1.4), a, r * 0.98];
}
/** THE WAY HER COMB'S TEETH GO as it comes down (her own lengths, before her, to her left, up; 120 a second from `from` on): five of them, evenly over its breadth.
 * The game draws their tearing of the air from this, so that it runs where they run (godot/scripts/act3/gqueen_fight_marks.gd _claws). */
export const TEETH = { from: 0.58, to: 0.84, fps: 120 } as const;
export function teethOf(): number[][] {
  const m: QaMove = { ...QF_MOVES.rake, fps: TEETH.fps, n: Math.round(RAKE.long * TEETH.fps) + 1 }, out: number[][] = [];
  for (let i = Math.round(TEETH.from * TEETH.fps); i <= Math.round(TEETH.to * TEETH.fps); i++) {
    const T = combIn(frameOf(m, i).s).tips;
    out.push([0, 1, 2, 3, 4].flatMap((k) => { const u = (k / 4) * (T.length - 1), a = Math.min(T.length - 2, Math.floor(u)), v = u - a; return [0, 1, 2].map((n) => Math.round((T[a][n] * (1 - v) + T[a + 1][n] * v) * 100) / 100); }));
  }
  return out;
}
/** Picture `i` of list `name`, as the bake takes it. */
export function paintFight(name: string, i: number, view: PaintView): QaPicture & { hem: number[] } {
  const m = QF_MOVES[name], fr = frameOf(name === 'die' ? QA_MOVES.die : m, name === 'die' ? Math.min(i, 37) : i), hem = hemOf(fr).map((v) => Math.round(v * 100) / 100);
  if (name === 'die') { const e = paintEnd(i, view), n = Math.min(i, 37), h = hemOf(frameOf(QA_MOVES.die, n)).map((v) => Math.round(v * 100) / 100); return { ...e, lights: [], hem: h } as unknown as QaPicture & { hem: number[] }; }
  const d = drawQa(fr, view, name === 'tug' || name === 'falls' ? { ...QF_LOOK, under: 0.5 } : QF_LOOK);
  edge(d.px, ENEMY_RIM);
  return { px: d.px, ax: d.ax, ay: d.ay, lights: [], hem } as unknown as QaPicture & { hem: number[] };
}
void REST;
