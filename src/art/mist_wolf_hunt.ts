// THE MIST WOLF HUNTS: how he moves on his frozen lake (godot/scripts/act1/wolf_hunt.gd; drawn by art/mist_wolf_anew.ts, his body as it is, to the dot).
// What a hunting wolf does and nothing else: he is low, his shoulders roll, his head is carried level and his eyes are on you; he goes round you, never at
// you, till he strikes. Then all of him goes: he sinks on his haunches, he flies, his jaws shut; and on the ice he cannot stop.
//   Lengths are his own (K dots each): x the way he faces, y to his left, z up. A paw on the floor stays where it is set: it goes back under him at just the pace
//   he goes forward (`TILE` of his lengths to a tile); the game runs his pictures by the ground he covers.
import { K, WA_STAND, clamp, sm } from './mist_wolf_anew';
import type { WaPose } from './mist_wolf_anew';
import { posed } from './f9_bosses_moves';
import type { Key } from './f9_bosses_moves';
import { TILE3 } from './new_mobs3';
import type { V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2, S = WA_STAND;
export const TILE = TILE3 / K;
const mod = (a: number, n = 1): number => ((a % n) + n) % n;
/** The sides from which one looks at his left flank (the others show his right, or him from before and behind). */
export const LEFT_NEAR = ['frontL', 'backL', 'sideL'];

// ------------------------------------------------------------------------------------------------ HIS PACES
/** One foot in a gait at `u` (0 to 1): set down at `on`, on the floor for `duty` of the round, gone back `sweep` by then; and through the air to the front again, `high`,
 *  folded up under him first, then thrown forward. */
function foot(u: number, on: number, duty: number, x: number, y: number, sweep: number, high: number, fling: number): V3 {
  const v = mod(u - on);
  if (v < duty) return [x + sweep * (0.5 - v / duty), y, 0];
  const k = (v - duty) / (1 - duty);
  return [x - sweep / 2 + sweep * sm(k) - fling * Math.sin(k * TAU) * (k < 0.5 ? 1 : 0.55), y * (1 - 0.25 * Math.sin(Math.PI * k)), high * Math.sin(Math.PI * Math.min(1, k * 1.04)) ** 0.75];
}
/** AT FULL RUN, one round of it. */
export const RUN = { secs: 0.46, tiles: 3.7 } as const;
/** From which sides his face is lost to us when he turns it to his left (1), to his right (-1): there he looks out of the corner of his eye, his head nearly straight. */
const AWAY: Record<string, number> = { side: 1, back: 1, sideL: -1, backL: -1 };
const glance = (side: string, way: number): number => (AWAY[side] === way ? 0.2 : 1);
/** `way`: 1 he runs round something on his left, -1 on his right, 0 straight on: he lies into the curve, his spine bent along it, his head turned in to it. */
function run(t: number, way: number, side: string): WaPose {
  const u = mod(t / RUN.secs), a = u * TAU, sweepF = RUN.tiles * TILE * 0.27, sweepH = RUN.tiles * TILE * 0.29, l = way || 0.4;
  // (hind feet one after the other, a push, all four off the floor at full stretch; fore feet one after the other; all four gathered under him in the air)
  const near = l > 0 ? 0 : 0.10, far = 0.10 - near, G = Math.cos(a - TAU * 0.95), E = Math.cos(a - TAU * 0.45), rock = Math.sin(a - TAU * 0.27);
  const pawHL = foot(u, near, 0.29, -17, 12, sweepH, 21, 27), pawHR = foot(u, far, 0.29, -17, -12, sweepH, 21, 27);
  const pawFL = foot(u, 0.47 + far, 0.27, 33, 11.5, sweepF, 24, 25), pawFR = foot(u, 0.47 + near, 0.27, 33, -11.5, sweepF, 24, 25);
  return { ...S, t, loop: RUN.secs, whole: 1, gather: 1, stream: 1, floor: 0, claws: 0.7,
    root: [4 * Math.sin(a), 0, -5 + 5 * Math.sin(a - TAU * 0.16)], pitch: 8 * rock, arch: 9 * G - 3, stretch: 0.26 + 0.5 * E,
    roll: -11 * way, bend: 11 * way, turn: 3 * way, neckUp: -3 - 6 * rock, headUp: -1 + 4 * rock, headTurn: 27 * way * glance(side, way), headTilt: 6 * way,
    jaw: 0.34, snarl: 0.9, ears: 1, bristle: 0.42, eyes: 1.5, tailUp: 34 + 10 * Math.sin(a - TAU * 0.5), tailSide: -22 * way,
    pawFL, pawFR, pawHL, pawHR, wind: [-42, 0, 4], lag: [-16, 0, 4 * Math.sin(a - TAU * 0.4)], tailLag: [-10, 6 * way, 5 * Math.sin(a - TAU * 0.6)] };
}
/** THE STALK round you: low, his head under his shoulders and level, turned in to you; one paw set down before the other, nearly in one line; the shoulder blades
 *  go up and down beside each other. */
export const STALK = { secs: 0.86, tiles: 1.75 } as const;
function stalk(t: number, way: number, side: string): WaPose {
  const u = mod(t / STALK.secs), a = u * TAU, duty = 0.62, sweep = STALK.tiles * TILE * duty;
  const pawHL = foot(u, 0.0, duty, -24, 9.5, sweep, 11, 3), pawFL = foot(u, 0.24, duty, 29, 9.5, sweep, 13, 4), pawHR = foot(u, 0.5, duty, -24, -9.5, sweep, 11, 3), pawFR = foot(u, 0.74, duty, 29, -9.5, sweep, 13, 4);
  return { ...S, t, loop: STALK.secs, whole: 0.38, gather: 0.95, floor: 0,
    root: [1.5 * Math.sin(a * 2), 1.6 * Math.sin(a), -15 + 1.3 * Math.cos(a * 2)], pitch: 3.5 + 1.1 * Math.sin(a * 2), roll: 4.5 * Math.sin(a) - 3 * way, bend: 8 * way + 5 * Math.sin(a + 0.5), arch: 2,
    neckUp: -27 - 1.2 * Math.sin(a * 2), headUp: 4 + 1.2 * Math.sin(a * 2), headTurn: 46 * way * glance(side, way) - 3 * Math.sin(a + 0.5), headTilt: 5 * way, jaw: 0.12, snarl: 0.75, ears: 0.85, bristle: 0.35, eyes: 1.45, claws: 0.3,
    pawFL, pawFR, pawHL, pawHR, tailUp: -4 + 3 * Math.sin(a), tailSide: 12 * Math.sin(a - 0.8), wind: [-17, 0, 2], lag: [-5, -2.5 * Math.sin(a), 1.5 * Math.sin(a * 2)], tailLag: [-3, 6 * Math.sin(a - 0.8), 0] };
}
/** One paw set down before the other, right at you: as he steps out of his mist. */
export const PAD = { secs: 1.1, tiles: 1.7 } as const;
function pad(t: number): WaPose {
  const u = mod(t / PAD.secs), a = u * TAU, duty = 0.66, sweep = PAD.tiles * TILE * duty;
  const pawHL = foot(u, 0.0, duty, -24, 7, sweep, 11, 3), pawFL = foot(u, 0.25, duty, 29, 6, sweep, 15, 4), pawHR = foot(u, 0.5, duty, -24, -7, sweep, 11, 3), pawFR = foot(u, 0.75, duty, 29, -6, sweep, 15, 4);
  return { ...S, t, loop: PAD.secs, whole: 0.38, gather: 0.95, floor: 0, root: [1.2 * Math.sin(a * 2), 2.4 * Math.sin(a), -12 + 1.6 * Math.cos(a * 2)], pitch: 4 + 1.2 * Math.sin(a * 2), roll: 6 * Math.sin(a), bend: 6 * Math.sin(a + 0.5),
    neckUp: -30 - 1.2 * Math.sin(a * 2), headUp: 3 + 1.2 * Math.sin(a * 2), headTurn: -5 * Math.sin(a + 0.5), jaw: 0.14, snarl: 0.9, ears: 0.8, bristle: 0.5, eyes: 1.6, claws: 0.45,
    pawFL, pawFR, pawHL, pawHR, tailUp: -6, tailSide: 14 * Math.sin(a - 0.8), wind: [-15, 0, 2], lag: [-4, -3 * Math.sin(a), 0], tailLag: [-2, 6 * Math.sin(a - 0.8), 0] };
}
/** HE STANDS, his breath going; his head low, his eyes on you. */
function stand(t: number): WaPose {
  const a = (t / 1.6) * TAU, b = Math.sin(a);
  return { ...S, t, loop: 1.6, whole: 0.38, gather: 0.95, floor: 0, root: [0, 0, -9 + 1.4 * b], pitch: 2 + 0.8 * b, swell: 0.03 + 0.05 * b, neckUp: -20 - 1.6 * b, headUp: 3 + 1.2 * b, headTurn: 3 * Math.sin(a + 1), jaw: 0.12 + 0.05 * b, snarl: 0.8, ears: 0.7, bristle: 0.35, eyes: 1.4, claws: 0.35,
    pawFL: [25, 14, 0], pawFR: [33, -14, 0], pawHL: [-31, 13, 0], pawHR: [-20, -13, 0], tailUp: -4, tailSide: 7 * Math.sin(a - 0.6), wind: [-14 - 2 * b, 0, 2], lag: [-1.5 * Math.cos(a), 1.2 * b, 0], tailLag: [0, 6 * Math.sin(a - 0.6), 0] };
}


// ------------------------------------------------------------------------------------------------ THE POUNCE, half of all he does
const y2 = (v: V3): V3 => [v[0], -v[1], v[2]];
/** The same turned over across his own length, painted so and never flipped: what he did to his left he does to his right. */
const over = (p: WaPose): WaPose => ({ ...p, root: y2(p.root), turn: -p.turn, bend: -p.bend, roll: -p.roll, headTurn: -p.headTurn, headTilt: -p.headTilt, tailSide: -(p.tailSide ?? 0), neckSide: -(p.neckSide ?? 0), pawFL: y2(p.pawFR), pawFR: y2(p.pawFL), pawHL: y2(p.pawHR), pawHR: y2(p.pawHL), lag: y2(p.lag), tailLag: y2(p.tailLag), wind: y2(p.wind) });
const LOW: Partial<WaPose> = { whole: 0.38, gather: 0.95, floor: 0, snarl: 1, ears: 1, claws: 0.6, wind: [-15, 0, 2] };
/** HE SINKS ON HIS HAUNCHES: stops, his eyes on you; down, his head between his shoulders, his mane up; his hind feet tread, his hips swing; and lower still. Then he goes. */
export const CROUCH = { secs: 0.7 } as const;
const CROUCHES: Key<WaPose>[] = [
  [0, { ...LOW, root: [0, 0, -14], pitch: 4, neckUp: -26, headUp: 4, headTurn: 6, jaw: 0.1, bristle: 0.35, eyes: 1.5, pawFL: [30, 13, 0], pawFR: [38, -13, 0], pawHL: [-27, 13, 0], pawHR: [-18, -13, 0], tailUp: -4 }],
  [0.13, { root: [-5, 0, -11], pitch: 0, neckUp: -12, headUp: 0, headTurn: 0, pawFL: [34, 15, 0], pawFR: [40, -15, 0], bristle: 0.6 }, 'out'],
  [0.32, { root: [-18, 0, -26], pitch: -4, neckUp: -31, headUp: 7, jaw: 0.3, bristle: 1, eyes: 1.9, tailUp: -24, arch: 4, claws: 1 }, 'io'],
  [0.40, { root: [-20, 2.5, -26], bend: 8, turn: 3, pawHR: [-20, -13, 8], tailSide: -26 }],
  [0.48, { root: [-21, -2.5, -26], bend: -8, turn: -3, pawHR: [-19, -13, 0], pawHL: [-29, 13, 8], tailSide: 26 }],
  [0.56, { root: [-22, 2, -27], bend: 6, turn: 2, pawHL: [-28, 13, 0], pawHR: [-20, -13, 6], tailSide: -20 }],
  [CROUCH.secs, { root: [-29, 0, -30], pitch: -9, bend: 0, turn: 0, pawHR: [-19, -13, 0], neckUp: -26, headUp: 12, jaw: 0.55, tailSide: 0, tailUp: -30, eyes: 2 }, 'in'],
];
/** HE FLIES, jaws first: off his hind legs, all of him drawn out, both paws and the open jaws before him; they SHUT as his paws come down. (How high over the ice: the rules.) */
export const POUNCE = { off: 0.05, shut: 0.34, secs: 0.44 } as const;
const POUNCES: Key<WaPose>[] = [
  [0, { ...LOW, whole: 1, gather: 1, root: [-26, 0, -27], pitch: -12, neckUp: -16, headUp: 10, jaw: 0.6, bristle: 0.9, claws: 1, eyes: 2, pawFL: [26, 16, 8], pawFR: [34, -16, 16], pawHL: [-28, 14, 0], pawHR: [-20, -14, 0], tailUp: -16 }],
  [POUNCE.off, { root: [2, 0, 6], pitch: -30, stretch: 0.6, neckUp: 16, headUp: 14, jaw: 0.85, pawFL: [38, 17, 54], pawFR: [48, -17, 66], pawHL: [-46, 14, 0], pawHR: [-40, -14, 3], tailUp: 4 }, 'in'],
  [0.13, { root: [8, 0, 26], pitch: -13, stretch: 1.15, neckUp: 14, headUp: 6, jaw: 1, pawFL: [72, 17, 62], pawFR: [80, -17, 48], pawHL: [-76, 12, 34], pawHR: [-68, -12, 24], tailUp: 30 }, 'out'],
  [0.24, { root: [10, 0, 24], pitch: 9, stretch: 1.05, neckUp: 13, headUp: 2, pawFL: [76, 18, 34], pawFR: [83, -18, 22], pawHL: [-70, 12, 52], pawHR: [-62, -12, 42], tailUp: 42 }, 'lin'],
  [0.30, { root: [10, 0, 10], pitch: 20, stretch: 0.6, neckUp: 10, headUp: 4, pawFL: [66, 19, 6], pawFR: [72, -19, 0], pawHL: [-48, 13, 50], pawHR: [-42, -13, 40] }, 'lin'],
  [POUNCE.shut, { root: [13, 0, -9], pitch: 19, stretch: 0.2, neckUp: -24, headUp: -8, jaw: 0, pawFL: [52, 20, 0], pawFR: [58, -20, 0], pawHL: [-26, 15, 30], pawHR: [-20, -15, 22], tailUp: 48 }, 'in'],
  [POUNCE.secs, { root: [8, 0, -23], pitch: 7, stretch: 0, neckUp: -14, headUp: -2, jaw: 0.1, pawFL: [46, 21, 0], pawFR: [52, -21, 0], pawHL: [-8, 19, 3], pawHR: [-2, -19, 0], tailUp: 22 }, 'out'],
];

// ------------------------------------------------------------------------------------------------ AND ON THE ICE HE CANNOT STOP
/** THE SKID, a second and a half: he is down on four spread paws, claws out, leaning back against it, and goes on; his hindquarters swing round (`turn`), his tail flung the other
 *  way; he scrabbles, his feet run away from under him; he has his footing, shakes his head, and has you in his eye again. His paws go with him: what they score in the ice, the
 *  rules draw from `pawsOf`. Written as he turns to his left; the other way round, turned over. */
export const SKID = { secs: 1.5, /** he slides so long; and from there he only scrabbles */ slides: 0.62 } as const;
const BRACE: Partial<WaPose> = { ...LOW, whole: 1, gather: 1, pawsTurn: 1, claws: 1, root: [8, 0, -23], pitch: 7, neckUp: -14, headUp: -2, jaw: 0.1, bristle: 0.8, eyes: 1.6, pawFL: [46, 21, 0], pawFR: [52, -21, 0], pawHL: [-8, 19, 0], pawHR: [-2, -19, 0], tailUp: 22 };
/** (his feet running away from under him, from `t0` to `t1`: each its own way, less and less) */
function scrabble(p: WaPose, t: number, t0: number, t1: number, k0 = 1): WaPose {
  if (t < t0 || t > t1) return p;
  const u = (t - t0) / (t1 - t0), k = k0 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) ** 0.6 * (1 - 0.55 * u), w = (ph: number): [number, number] => { const a = (t * 6.2 + ph) * TAU; return [15 * k * Math.cos(a), Math.max(0, 11 * k * Math.sin(a))]; };
  const paw = (q: V3, ph: number, y: number): V3 => { const [x, z] = w(ph); return [q[0] + x, q[1] + y * k, z]; };
  return { ...p, pawFL: paw(p.pawFL, 0, 3), pawFR: paw(p.pawFR, 0.5, -3), pawHL: paw(p.pawHL, 0.62, 5), pawHR: paw(p.pawHR, 0.12, -5), root: [p.root[0], p.root[1] + 3.5 * k * Math.sin(t * 6.2 * TAU * 0.5), p.root[2] - 3 * k * Math.abs(Math.sin(t * 6.2 * TAU))], pitch: p.pitch + 5 * k * Math.sin(t * 6.2 * TAU + 1), roll: p.roll + 5 * k * Math.sin(t * 6.2 * TAU * 0.5) };
}
const RISE = (turn: number): Key<WaPose>[] => [
  [1.12, { root: [0, 0, -17], pitch: 3, turn, bend: 4, roll: 0, neckUp: -4, headUp: 6, headTurn: 30, headTilt: 0, jaw: 0.3, tailSide: 0, tailUp: 2, pawFL: [28, 17, 0], pawFR: [36, -17, 0], pawHL: [-28, 16, 0], pawHR: [-18, -16, 0], claws: 0.8 }],
  [1.21, { headTurn: 4, headTilt: 30, neckUp: -16, bend: -6, root: [0, 0, -15] }], [1.30, { headTurn: 40, headTilt: -24, bend: 8 }],
  [SKID.secs, { root: [0, 0, -14], pitch: 4, neckUp: -27, headUp: 4, headTurn: 44, headTilt: 5, bend: 8, jaw: 0.12, whole: 0.5, bristle: 0.4, claws: 0.4, tailUp: -4, pawFL: [30, 11, 0], pawFR: [36, -11, 0], pawHL: [-28, 11, 0], pawHR: [-18, -11, 0] }],
];
const SKIDS: Key<WaPose>[] = [
  [0, BRACE],
  [0.10, { root: [-3, 0, -26], pitch: -10, turn: 12, bend: -14, roll: 5, neckUp: 12, headUp: 10, headTurn: 10, jaw: 0.5, pawFL: [48, 25, 0], pawFR: [53, -25, 0], pawHL: [-14, 23, 0], pawHR: [-8, -23, 0], tailSide: -30, tailUp: 12 }, 'out'],
  [0.30, { root: [-5, 0, -27], turn: 50, bend: -22, roll: 9, pitch: -9, headTurn: 26, tailSide: -64, pawHL: [-20, 26, 0], pawHR: [-10, -29, 0] }, 'io'],
  [0.50, { turn: 88, bend: -12, roll: 3, headTurn: 34, tailSide: -48, root: [-5, 0, -26] }, 'io'],
  [SKID.slides, { turn: 101, bend: 6, roll: -8, headTurn: 34, tailSide: 24, pitch: -3, root: [-3, 0, -23], neckUp: 4, headUp: 8 }, 'out'],
  ...RISE(90),
];
/** ALL THE WAY ROUND: his hindquarters overtake him, he goes on backward, his face to you, all four paws dug in, lower and lower; then he scrabbles up. */
const ROUNDS: Key<WaPose>[] = [
  [0, BRACE],
  [0.10, { root: [-3, 0, -26], pitch: -8, turn: 26, bend: -20, roll: 8, neckUp: 8, headUp: 8, headTurn: 24, jaw: 0.5, pawFL: [46, 26, 0], pawFR: [50, -26, 0], pawHL: [-16, 25, 0], pawHR: [-8, -27, 0], tailSide: -44, tailUp: 14 }, 'out'],
  [0.26, { turn: 104, bend: -26, roll: 10, headTurn: 34, tailSide: -70 }, 'lin'],
  [0.42, { turn: 172, bend: -10, roll: 2, headTurn: 8, tailSide: -36, root: [6, 0, -27], pitch: 5, neckUp: -16, headUp: 6, jaw: 0.7, pawFL: [46, 25, 0], pawFR: [52, -25, 0], pawHL: [-30, 23, 0], pawHR: [-22, -23, 0] }, 'out'],
  [0.78, { turn: 180, bend: 0, roll: 0, headTurn: 0, tailSide: 14, root: [10, 0, -29], pitch: 6, neckUp: -20, headUp: 9, jaw: 0.85, pawFL: [52, 26, 0], pawFR: [57, -26, 0] }],
  [1.12, { root: [2, 0, -18], pitch: 2, neckUp: -6, headUp: 4, jaw: 0.4, tailSide: 0, tailUp: 0, pawFL: [30, 17, 0], pawFR: [38, -17, 0], pawHL: [-28, 16, 0], pawHR: [-18, -16, 0], claws: 0.8 }],
  [1.21, { headTurn: -26, headTilt: 26, neckUp: -14 }], [1.30, { headTurn: 18, headTilt: -22 }],
  [SKID.secs, { root: [0, 0, -14], pitch: 4, neckUp: -26, headUp: 4, headTurn: 6, headTilt: 0, jaw: 0.12, whole: 0.5, bristle: 0.4, claws: 0.4, tailUp: -4, pawFL: [30, 11, 0], pawFR: [36, -11, 0], pawHL: [-28, 11, 0], pawHR: [-18, -11, 0] }],
];
/** AGAINST THE ICE WITH HIS SHOULDER: he comes round side on, and there it stands. `hits`: he is stopped dead, all of him goes on into it and is thrown back; he sags, shakes his head. */
export const SLAM = { hits: 0.24 } as const;
const SLAMS: Key<WaPose>[] = [
  [0, BRACE],
  [0.10, { root: [-2, 0, -25], pitch: -8, turn: 34, bend: -16, roll: 6, neckUp: 12, headUp: 10, headTurn: 10, jaw: 0.5, pawFL: [46, 25, 0], pawFR: [50, -25, 0], pawHL: [-14, 23, 0], pawHR: [-8, -24, 0], tailSide: -44 }, 'out'],
  [SLAM.hits - 0.02, { turn: 78, bend: -14, roll: 10, root: [-2, 0, -24], headTurn: 4 }, 'lin'],
  // (his right flank into it: his back and his head go on over it)
  [SLAM.hits + 0.03, { root: [9, 0, -20], turn: 86, bend: -30, roll: 25, neckUp: 10, headUp: 16, headTurn: -34, headTilt: 24, jaw: 1, tailSide: 60, tailUp: 40, pawFL: [30, 26, 12], pawHL: [-26, 25, 10], bristle: 1 }, 'out'],
  [SLAM.hits + 0.17, { root: [-12, 0, -26], roll: -12, bend: 16, headTurn: 22, headTilt: -20, neckUp: -10, jaw: 0.6, tailSide: -10, tailUp: 6, pawFL: [30, 24, 0], pawFR: [34, -20, 0], pawHL: [-26, 24, 0], pawHR: [-18, -18, 0] }, 'io'],
  [0.66, { root: [-10, 0, -31], roll: -5, bend: 6, turn: 90, pitch: 5, neckUp: -30, headUp: -4, headTurn: 6, headTilt: 14, jaw: 0.35, eyes: 0.8, bristle: 0.3, snarl: 0.4 }],
  [0.82, { headTurn: 30, headTilt: -26, root: [-9, 0, -29] }], [0.96, { headTurn: -14, headTilt: 26, eyes: 1 }],
  [1.14, { root: [-4, 0, -19], turn: 90, roll: 0, bend: 4, pitch: 3, neckUp: -8, headUp: 5, headTurn: 34, headTilt: 0, snarl: 1, eyes: 1.6, bristle: 0.7, pawFL: [28, 17, 0], pawFR: [36, -17, 0], pawHL: [-28, 16, 0], pawHR: [-18, -16, 0], tailSide: 0, tailUp: 2 }],
  [SKID.secs, { root: [0, 0, -14], pitch: 4, neckUp: -27, headUp: 4, headTurn: 44, headTilt: 5, bend: 8, jaw: 0.12, whole: 0.5, bristle: 0.4, claws: 0.4, tailUp: -4, pawFL: [30, 11, 0], pawFR: [36, -11, 0], pawHL: [-28, 11, 0], pawHR: [-18, -11, 0] }],
];

// ------------------------------------------------------------------------------------------------ THE RUN-BY
/** HE SLASHES AS HE GOES BY: at full run his near forepaw goes up and out behind his head, his shoulder over it, and down through you and across; and he is past. `hits`: it is through you. */
export const SLASH = { hits: 0.215, secs: 0.46 } as const;
function slash(t: number, way: number, side: string): WaPose {
  const p = run(t, way, side), q = posed(S, [
    [0, { roll: -11, turn: 3, bend: 11, pitch: 0, headTurn: 27, headTilt: 6, jaw: 0.4, neckUp: -3, pawFL: p.pawFL, stretch: 0 }],
    [0.10, { roll: 8, turn: 8, bend: 2, pitch: -13, headTurn: 40, headTilt: 10, jaw: 0.7, pawFL: [22, 34, 66] }, 'out'],
    [0.165, { roll: 15, turn: 5, bend: -9, pitch: -18, headTurn: 48, headTilt: 14, jaw: 1, pawFL: [8, 50, 94] }, 'out'],
    [0.198, { roll: -4, turn: 14, bend: 12, pitch: -6, pawFL: [44, 66, 52] }, 'in'],
    [SLASH.hits + 0.018, { roll: -19, turn: 24, bend: 26, pitch: 9, headTurn: 34, headTilt: -8, jaw: 0.8, pawFL: [66, 40, 8] }, 'lin'],
    [0.267, { roll: -17, turn: 22, bend: 24, pitch: 11, headTurn: 22, pawFL: [64, 2, 4] }, 'lin'],
    [0.36, { roll: -11, turn: 10, bend: 14, pitch: 4, jaw: 0.5, headTurn: 30, headTilt: 6, pawFL: [36, 6, 0] }, 'out'],
    [SLASH.secs, { roll: -11, turn: 3, bend: 11, pitch: 0, headTurn: 27, jaw: 0.34, pawFL: run(0, 1, side).pawFL }],
  ] as Key<WaPose>[], t);
  if (way < 0) return over(slash(t, 1, over8(side)));
  return { ...p, loop: 0, claws: 1, roll: q.roll, turn: q.turn, bend: q.bend, pitch: q.pitch + p.pitch * 0.35, headTurn: q.headTurn * (AWAY[side] === way ? 0.45 : 1), headTilt: q.headTilt, jaw: q.jaw, neckUp: q.neckUp, pawFL: q.pawFL, bristle: 0.9, eyes: 1.8, root: [p.root[0], p.root[1], p.root[2] + 3 * Math.sin(Math.PI * clamp(t / 0.3))] };
}
/** (the side one sees him from, turned over across his length) */
const over8 = (side: string): string => ({ side: 'sideL', sideL: 'side', front: 'frontL', frontL: 'front', back: 'backL', backL: 'back' } as Record<string, string>)[side] ?? side;

// ------------------------------------------------------------------------------------------------ FOUND IN THE RING
/** HE CRASHES OUT ON HIS SIDE, the one time he lies: struck in the mist, his head flung up; over, his legs swung out from under him; down on his flank, once up off it and down again,
 *  and he comes round with his head toward us. There he lies: his head flat on the ice, his jaws open, his tongue out, his eye half shut, his legs limp beside him as they fell, his sides
 *  going fast. His eye opens; he rolls up onto his breast, onto his feet, and shakes his head. `lies` to `up`: he is down. Written lying on his right, his legs to his left. */
export const FALL = { lies: 0.2, still: 0.5, wakes: 1.04, up: 1.3, secs: 1.8, /** one breath */ pant: 0.27 } as const;
const FALLS: Key<WaPose>[] = [
  [0, { ...LOW, whole: 1, gather: 1, claws: 1, pawsTurn: 1, limp: 0, lid: 0, tongue: 0, neckSide: 0, root: [0, 0, 2], pitch: -20, roll: 10, neckUp: 30, headUp: 34, headTurn: 18, headTilt: 16, jaw: 1, bristle: 1, eyes: 1.6, pawFL: [34, 20, 26], pawFR: [38, -14, 34], pawHL: [-26, 18, 0], pawHR: [-18, -8, 6], tailUp: 14 }],
  [0.11, { root: [0, -3, -10], pitch: -6, roll: 52, turn: 8, neckUp: 16, headUp: 20, headTurn: 4, pawFL: [52, 44, 36], pawFR: [58, 26, 20], pawHL: [-48, 40, 30], pawHR: [-42, 26, 10] }, 'in'],
  // (flat on his flank, his legs flung out from him; off it again, his head last; and down)
  [FALL.lies, { root: [0, -6, -42], pitch: 0, roll: 96, turn: 20, bend: -10, neckUp: 10, headUp: 8, headTurn: 0, headTilt: -30, neckSide: -14, jaw: 0.9, limp: 0.35, pawFL: [50, 50, 24], pawFR: [64, 44, 8], pawHL: [-44, 46, 24], pawHR: [-58, 38, 6], tailUp: 30, tailSide: 0, eyes: 1, bristle: 0.5 }, 'in'],
  [0.29, { root: [0, -6, -37], roll: 86, turn: 31, bend: 2, neckSide: 2, headTilt: -44, pawFL: [38, 50, 30], pawFR: [58, 46, 12], pawHL: [-32, 48, 28], pawHR: [-52, 40, 10], limp: 0.6 }, 'out'],
  [0.40, { root: [0, -6, -42], roll: 94, turn: 42, bend: -8, neckSide: -26, neckUp: 14, headUp: 15, headTilt: -52, jaw: 0.55, limp: 0.9, lid: 0.35, pawFL: [28, 51, 9], pawFR: [52, 46, 3], pawHL: [-22, 46, 10], pawHR: [-49, 38, 3], tongue: 0.3, claws: 0.4, bristle: 0.1, tailUp: 34 }, 'in'],
  [FALL.still, { roll: 91, turn: 46, bend: -4, neckSide: -24, neckUp: 16, headUp: 18, headTilt: -54, jaw: 0.78, limp: 1, lid: 0.6, tongue: 0.8, pawFL: [24, 50, 6], pawFR: [50, 46, 2], pawHL: [-20, 46, 7], pawHR: [-48, 38, 2], bristle: 0, claws: 0.3, eyes: 0.9 }, 'out'],
  // (his hind leg gives a twitch, no more)
  [0.72, { pawHL: [-20, 46, 7], tongue: 0.9 }], [0.78, { pawHL: [-14, 41, 10] }, 'out'], [0.90, { pawHL: [-21, 47, 6], tongue: 1 }, 'io'],
  [FALL.wakes, { roll: 90, turn: 47, lid: 0.6, tongue: 0.9, neckSide: -24, root: [0, -6, -42], limp: 1 }],
  // (his eye opens, his head comes up; he gets his fore legs under him)
  [1.12, { lid: 0, eyes: 1.4, tongue: 0, jaw: 0.5, neckSide: -8, neckUp: 20, headUp: 14, headTilt: -46, roll: 78, limp: 0.55, root: [0, -5, -41] }, 'io'],
  [1.21, { root: [0, -2, -36], roll: 34, turn: 47, bend: 6, neckSide: 0, neckUp: 14, headUp: 6, headTilt: -14, limp: 0, pawFL: [42, 28, 4], pawFR: [38, 0, 0], pawHL: [-20, 32, 5], pawHR: [-12, 8, 0], claws: 0.8, tailUp: 6, snarl: 0.8, bristle: 0.4 }, 'lin'],
  [FALL.up, { root: [0, 0, -30], roll: 4, turn: 46, pitch: -4, bend: 4, neckUp: -4, headUp: 8, headTilt: 0, pawFL: [38, 20, 0], pawFR: [42, -20, 0], pawHL: [-14, 23, 0], pawHR: [-6, -22, 0], tailUp: -6 }, 'out'],
  [1.42, { root: [0, 0, -22], roll: 0, turn: 45, pitch: 2, neckUp: -20, headUp: 2, headTurn: 24, headTilt: 28, jaw: 0.25 }], [1.54, { headTurn: -18, headTilt: -26, root: [0, 0, -17] }],
  [FALL.secs, { root: [0, 0, -14], pitch: 4, bend: 0, neckUp: -26, headUp: 4, headTurn: 6, headTilt: 0, jaw: 0.12, whole: 0.5, snarl: 1, bristle: 0.5, claws: 0.4, eyes: 1.6, tailUp: -4, pawFL: [30, 11, 0], pawFR: [36, -11, 0], pawHL: [-28, 11, 0], pawHR: [-18, -11, 0] }],
];
/** (as he lies: his sides go, his jaws and his tongue with them) */
function pants(p: WaPose, t: number): WaPose {
  const k = sm(clamp((t - 0.40) / 0.1)) * (1 - sm(clamp((t - FALL.wakes) / 0.1)));
  if (k <= 0) return p;
  const b = Math.sin(((t - 0.40) / FALL.pant) * TAU - 0.6);
  return { ...p, swell: k * (0.04 + 0.27 * b), root: [p.root[0], p.root[1], p.root[2] + 1.6 * k * b], roll: p.roll - 3 * k * b, jaw: p.jaw + 0.13 * k * b, headUp: p.headUp + 3 * k * b, neckUp: p.neckUp + 2 * k * b, tongue: Math.max(0, (p.tongue ?? 0) - 0.25 * k * b) };
}

// ------------------------------------------------------------------------------------------------ UP ON THE ICE, AND DOWN OVER IT
/** THE HOWL on the plates before the fall: he stands there whole; his head sinks; it goes back and back till his throat is bare to the moon, his breast working; and down, his eyes on you. */
export const CRY = { from: 0.75, to: 2.5, secs: 3.1 } as const;
const CRIES: Key<WaPose>[] = [
  [0, { whole: 0.38, gather: 1, floor: 0, root: [0, 0, -4], pitch: 1, neckUp: -6, headUp: 0, jaw: 0, snarl: 0.4, ears: 0.3, bristle: 0.3, claws: 0.4, eyes: 1.4, tailUp: -8, pawFL: [24, 13, 0], pawFR: [28, -13, 0], pawHL: [-24, 14, 0], pawHR: [-17, -14, 0] }],
  [0.42, { root: [-3, 0, -7], pitch: 6, neckUp: -30, headUp: -14, eyes: 0.8 }],
  [CRY.from, { root: [-6, 0, -1], pitch: -24, neckUp: 40, headUp: 44, jaw: 0.65, snarl: 0.2, ears: 1, bristle: 0.9, eyes: 1.2, tailUp: -22, pawFL: [22, 13, 0], pawFR: [26, -13, 0] }, 'out'],
  [1.0, { pitch: -28, headUp: 50, jaw: 0.85, swell: 0.12 }, 'out'], [1.4, { pitch: -27, headUp: 49, jaw: 0.8, headTurn: 5, swell: 0.02 }],
  [1.9, { pitch: -26, headUp: 46, jaw: 0.72, headTurn: -5, swell: -0.06 }], [CRY.to, { pitch: -24, headUp: 42, jaw: 0.5, headTurn: 0, swell: -0.1 }],
  [2.78, { root: [2, 0, -10], pitch: 8, neckUp: -20, headUp: -6, jaw: 0.35, snarl: 1, bristle: 0.7, eyes: 1.9, swell: 0 }, 'in'],
  [CRY.secs, { root: [0, 0, -12], pitch: 5, neckUp: -24, headUp: 2 }],
];
/** FROM BLOCK TO BLOCK, one leap of it: down on all four, gathered, off, stretched out, forepaws down to the next. */
export const BOUND = { secs: 0.5, off: 0.1, down: 0.42 } as const;
const BOUNDS: Key<WaPose>[] = [
  [0, { ...LOW, whole: 1, gather: 1, claws: 1, eyes: 1.8, bristle: 0.6, root: [-6, 0, -25], pitch: 2, neckUp: -16, headUp: 4, jaw: 0.35, pawFL: [30, 15, 0], pawFR: [36, -15, 0], pawHL: [-14, 15, 0], pawHR: [-6, -15, 0], tailUp: 10 }],
  [BOUND.off, { root: [4, 0, 2], pitch: -24, stretch: 0.5, neckUp: 10, headUp: 10, pawFL: [44, 15, 40], pawFR: [52, -15, 48], pawHL: [-40, 13, 0], pawHR: [-34, -13, 0], tailUp: 0 }, 'in'],
  [0.22, { root: [8, 0, 18], pitch: -4, stretch: 1, neckUp: 6, headUp: 2, pawFL: [70, 15, 46], pawFR: [78, -15, 36], pawHL: [-72, 12, 36], pawHR: [-64, -12, 28], tailUp: 30 }, 'out'],
  [0.34, { root: [8, 0, 12], pitch: 16, stretch: 0.7, neckUp: 4, headUp: 4, pawFL: [62, 15, 10], pawFR: [70, -15, 2], pawHL: [-54, 12, 46], pawHR: [-46, -12, 38], tailUp: 40 }, 'lin'],
  [BOUND.down, { root: [6, 0, -14], pitch: 14, stretch: 0.1, neckUp: -10, headUp: 2, pawFL: [42, 16, 0], pawFR: [48, -16, 0], pawHL: [-24, 14, 26], pawHR: [-16, -14, 20], tailUp: 34 }, 'in'],
  [BOUND.secs, { root: [-6, 0, -25], pitch: 2, stretch: 0, neckUp: -16, headUp: 4, pawFL: [30, 15, 0], pawFR: [36, -15, 0], pawHL: [-14, 15, 0], pawHR: [-6, -15, 0], tailUp: 10 }, 'out'],
];
/** HE HAS YOU BY THE LEG and goes backward with you, round in a curve: his jaws shut on it, his haunches down: he pulls, sets his feet, and pulls. */
export const HAUL = { secs: 0.8 } as const;
function haul(t: number): WaPose {
  const a = (t / HAUL.secs) * TAU, pull = Math.max(0, Math.sin(a)), st = (ph: number): V3 => { const u = mod(t / HAUL.secs + ph); return u < 0.6 ? [9 - 30 * (u / 0.6), 0, 0] : [-21 + 30 * ((u - 0.6) / 0.4), 0, 9 * Math.sin(((u - 0.6) / 0.4) * Math.PI)]; };
  const paw = (x: number, y: number, ph: number): V3 => { const q = st(ph); return [x - q[0] - 6, y, q[2]]; };
  return { ...S, t, loop: HAUL.secs, whole: 1, gather: 1, floor: 0, stream: 0.5, root: [-12 - 5 * pull, 0, -19 - 3 * pull], pitch: 10 + 3 * pull, neckUp: -32 + 6 * pull, headUp: 0, headTurn: 10 * Math.sin(a * 2), headTilt: 12 * Math.sin(a * 2 + 0.6), jaw: 0.16, snarl: 1, ears: 1, bristle: 0.7, claws: 1, eyes: 1.7, tailUp: 8, bend: 5 * Math.sin(a * 2),
    pawFL: paw(32, 20, 0), pawFR: paw(38, -20, 0.5), pawHL: paw(-30, 17, 0.55), pawHR: paw(-22, -17, 0.05), wind: [14, 0, 2], lag: [5 + 4 * pull, 2 * Math.sin(a * 2), 0], tailLag: [4, 5 * Math.sin(a), 0] };
}

// ------------------------------------------------------------------------------------------------ HIS END
/** THE LAST BLOW HAS STOPPED HIM: he stands, whole, his head up, his sides going, and looks at you. */
export const HEAVE = { secs: 1.0 } as const;
const STANDS: Partial<WaPose> = { whole: 1, gather: 1, floor: 0, snarl: 0.15, ears: 0.15, claws: 0.2, bristle: 0.1, eyes: 1.2, pawFL: [26, 15, 0], pawFR: [32, -15, 0], pawHL: [-29, 14, 0], pawHR: [-19, -14, 0] };
function heave(t: number): WaPose {
  const a = (t / HEAVE.secs) * TAU, b = Math.sin(a), l = Math.sin(a - 0.8);
  return { ...S, ...STANDS, t, loop: HEAVE.secs, root: [-1 - l, 0, -4 + 2.4 * b], pitch: 1 + 1.6 * l, swell: 0.02 + 0.13 * b, neckUp: 15 + 3 * l, headUp: -9 - 2 * l, headTurn: 2, jaw: 0.42 + 0.12 * l, tailUp: -20 + 2 * b, wind: [-14 - 2 * b, 0, 2], lag: [-1, 0, -1.5 * b], tailLag: [0, 2 * l, 0] };
}
/** AND THE WIND TAKES HIM: from his tail to his head he goes off in rags; he stands and looks on; his eyes last. */
export const GOES = { secs: 2.2 } as const;
function goes(t: number): WaPose {
  const k = clamp(t / 2.0), a = (t / HEAVE.secs) * TAU, w = sm(clamp(t / 0.7));
  return { ...S, ...STANDS, t, loop: 0, gone: 0.05 + 1.0 * k ** 0.9, root: [0, 0, -3 + 1.4 * Math.sin(a) * (1 - k)], pitch: -2 - 3 * k, neckUp: 17 + 8 * k, headUp: -9 - 5 * k, jaw: 0.35 * (1 - k), eyes: 1.3 + 0.4 * k, tailUp: -14 + 26 * w, wind: [-14 - 48 * w, 0, 2 + 9 * w], lag: [-14 * w, 0, 4 * w], tailLag: [-20 * w, 5 * Math.sin(t * 9), 8 * w], swell: 0.04 * (1 - k) };
}

/** What hangs loose of him in a move that is not a round: his mane and his tail left behind by what carries them; his mist, the way he goes. Stepped 120 times a second. */
interface Loose { lag: V3; tail: V3; wind: V3 }
const LOOSE = new Map<string, Loose[]>();
function looseOf(name: string, keys: Key<WaPose>[], secs: number): Loose[] {
  const have = LOOSE.get(name); if (have) return have;
  const out: Loose[] = [], dt = 1 / 120, cl = (q: V3, m: number): V3 => { const k = Math.hypot(...q); return k > m ? [q[0] * m / k, q[1] * m / k, q[2] * m / k] : q; };
  const at = (t: number): { h: V3; r: V3; p: WaPose } => { const p = posed(S, keys, Math.max(0, t)), y = (p.turn + p.bend) * D, c = Math.cos(p.turn * D), n = Math.sin(p.turn * D), e = -p.pitch * D; return { p, h: [p.root[0] + 50 * Math.cos(y), p.root[1] + 50 * Math.sin(y), p.root[2] + 50 * Math.sin(e + p.neckUp * D * 0.5)], r: [p.root[0] - 40 * c, p.root[1] - 40 * n, p.root[2] - 40 * Math.sin(e)] }; };
  let o1: V3 = [0, 0, 0], v1: V3 = [0, 0, 0], o2: V3 = [0, 0, 0], v2: V3 = [0, 0, 0], w: V3 = [-15, 0, 2];
  for (let i = 0; i < Math.ceil(secs * 120) + 4; i++) {
    const a = at((i - 1) * dt), b = at(i * dt), vh = b.h.map((q, k) => (q - a.h[k]) / dt), vr = b.r.map((q, k) => (q - a.r[k]) / dt), vb = b.p.root.map((q, k) => (q - a.p.root[k]) / dt), th = b.p.turn * D;
    v1 = v1.map((v, k) => v + (-260 * o1[k] - 19 * v - 9 * vh[k]) * dt) as unknown as V3; o1 = cl(o1.map((q, k) => q + v1[k] * dt) as unknown as V3, 26);
    v2 = v2.map((v, k) => v + (-120 * o2[k] - 12 * v - 6 * vr[k]) * dt) as unknown as V3; o2 = cl(o2.map((q, k) => q + v2[k] * dt) as unknown as V3, 34);
    const to: V3 = [-15 * Math.cos(th) - vb[0] * 0.05, -15 * Math.sin(th) - vb[1] * 0.05, 2 - vb[2] * 0.04]; w = cl(w.map((q, k) => q + (to[k] - q) * (1 - Math.exp(-dt / 0.06))) as unknown as V3, 46);
    out.push({ lag: o1, tail: o2, wind: w });
  }
  LOOSE.set(name, out); return out;
}
/** One move: its keys, `t` seconds in, what is loose of him following. */
function move(name: string, keys: Key<WaPose>[], secs: number, t: number): WaPose {
  const L = looseOf(name, keys, secs), q = L[Math.min(L.length - 1, Math.round(t * 120))];
  return { ...posed(S, keys, t), t, loop: 0, lag: q.lag, tailLag: q.tail, wind: q.wind };
}
/** (his paws stand under his own shoulders and hips, however his spine is bent) */
function under(p: WaPose): WaPose {
  const f = (q: V3): V3 => { const x = q[0] - p.root[0], l = q[1] - p.root[1], a = p.bend * D * (x / 36); return [p.root[0] + x * Math.cos(a * 0.5) - l * Math.sin(a), p.root[1] + x * Math.sin(a * 0.5) + l * Math.cos(a), q[2]]; };
  return { ...p, pawFL: f(p.pawFL), pawFR: f(p.pawFR), pawHL: f(p.pawHL), pawHR: f(p.pawHR) };
}
/** His paws scratching about under him as he slides and as he scrambles. */
const slid = (name: string, keys: Key<WaPose>[], t: number, from: number, to: number, k = 1): WaPose => under(scrabble(move(name, keys, SKID.secs, t), t, from, to, k));

export const HUNT_LISTS = ['idle', 'walk', 'stalkL', 'stalkR', 'runL', 'runR', 'run', 'crouch', 'pounce', 'skidL', 'skidR', 'round', 'slamL', 'slamR', 'slashL', 'slashR', 'fall', 'cry', 'bound', 'haul', 'heave', 'goes'] as const;
export type HuntList = (typeof HUNT_LISTS)[number];
export const HUNT: Readonly<Record<HuntList, { n: number; fps: number }>> = {
  idle: { n: 16, fps: 10 }, walk: { n: 22, fps: 20 }, stalkL: { n: 16, fps: 16 / STALK.secs }, stalkR: { n: 16, fps: 16 / STALK.secs }, runL: { n: 12, fps: 12 / RUN.secs }, runR: { n: 12, fps: 12 / RUN.secs }, run: { n: 12, fps: 12 / RUN.secs },
  crouch: { n: 15, fps: 20 }, pounce: { n: 14, fps: 30 }, skidL: { n: 31, fps: 20 }, skidR: { n: 31, fps: 20 }, round: { n: 31, fps: 20 }, slamL: { n: 31, fps: 20 }, slamR: { n: 31, fps: 20 }, slashL: { n: 14, fps: 30 }, slashR: { n: 14, fps: 30 }, fall: { n: 37, fps: 20 },
  cry: { n: 63, fps: 20 }, bound: { n: 15, fps: 30 }, haul: { n: 16, fps: 20 }, heave: { n: 12, fps: 12 }, goes: { n: 45, fps: 20 },
};
/** The sides each is painted from: all eight; the howl from the two he stands to; his fall from the two that lay his legs toward us; his end from the four that show his face. */
export const seenFrom = (list: string, side: string): boolean => (list === 'cry' ? ['front', 'frontL'].includes(side) : list === 'fall' ? ['side', 'sideL'].includes(side) : list === 'goes' || list === 'heave' ? ['front', 'frontL', 'side', 'sideL'].includes(side) : true);
export function huntAt(list: string, t: number, side = 'front'): WaPose {
  const aside = (p: WaPose): WaPose => {
    // (from straight behind and before: his mist and his tail blown a little to one side, never between his legs)
    if (side !== 'away' && side !== 'toward') return p;
    const a = 0.8, w = p.wind;
    return { ...p, tailSide: (p.tailSide ?? 0) + 34, wind: [w[0] * Math.cos(a) - w[1] * Math.sin(a), w[0] * Math.sin(a) + w[1] * Math.cos(a), w[2] + 2] };
  };
  switch (list) {
    case 'walk': return aside(pad(t));
    case 'stalkL': return aside(stalk(t, 1, side));
    case 'stalkR': return aside(stalk(t, -1, side));
    case 'runL': return aside(run(t, 1, side));
    case 'runR': return aside(run(t, -1, side));
    case 'run': return aside(run(t, 0, side));
    case 'crouch': return aside(move('crouch', CROUCHES, CROUCH.secs, t));
    case 'pounce': return aside({ ...move('pounce', POUNCES, POUNCE.secs, t), stream: 0.8 });
    case 'bound': return aside({ ...move('bound', BOUNDS, BOUND.secs, t), stream: 0.7 });
    case 'skidL': return slid('skid', SKIDS, t, 0.56, 1.14);
    case 'skidR': return over(slid('skid', SKIDS, t, 0.56, 1.14));
    case 'round': return slid('round', ROUNDS, t, 0.74, 1.14, 0.9);
    case 'slamL': return slid('slam', SLAMS, t, 0.9, 1.16, 0.6);
    case 'slamR': return over(slid('slam', SLAMS, t, 0.9, 1.16, 0.6));
    case 'slashL': return slash(t, 1, side);
    case 'slashR': return slash(t, -1, side);
    // (his legs are always toward us)
    case 'fall': { const p = pants(move('fall', FALLS, FALL.secs, t), t); return LEFT_NEAR.includes(side) || side === 'toward' ? p : over(p); }
    case 'cry': return { ...move('cry', CRIES, CRY.secs, t), wind: [-18, 0, -3] };
    case 'haul': return aside(haul(t));
    case 'heave': return heave(t);
    case 'goes': return goes(t);
    default: return aside(stand(t));
  }
}
