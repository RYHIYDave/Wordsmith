// THE MIST WOLF PAINTED ANEW, HOW IT MOVES (art/mist_wolf_anew.ts paints it). Its moves are today's: their lengths, their blows' moments and the
// ground each covers (art/f9_bosses_moves.ts WOLF_MOVES, wolfCarry; the rules: godot/scripts/act1/mistwolf.gd). New is how its body does them.
// The keys are its own lengths over the ground from where the move began; `poseOf` gives it back over the point the rules have carried it to.
//   IT NEVER HURRIES: its head stays level, its eyes on you, its shoulder blades sliding under the hide; the fog arrives after.
//   THE BITE closes with the weight of the neck. THE CLAWS: three rakes from the shoulder, the last both paws and all of it. THE LUNGE: a wave of cold
//   with a wolf's face on the front of it. THE CLOUD: only eyes and claws come out of it. THE HOWL: its head goes back; what its breath does, the marks.
//   ITS DEATH, as passed: its legs give, it sinks, it comes apart into the mist it was, its eyes last.
import { K, WA_STAND, clamp, mixn, sm } from './mist_wolf_anew';
import type { WaPose } from './mist_wolf_anew';
import { WOLF_MOVES, posed, wolfCarry } from './f9_bosses_moves';
import type { Key, WolfMove } from './f9_bosses_moves';
import { TILE3 } from './new_mobs3';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
/** Today's lengths in its own (it is a sixth larger; the ground a move covers stays). */
const CU = 1.1 / K;
const S = WA_STAND;
const paws = (d: number, o: Partial<Record<'fl' | 'fr' | 'hl' | 'hr', number>> = {}): Partial<WaPose> => ({
  pawFL: [S.pawFL[0] + d, S.pawFL[1], o.fl ?? 0], pawFR: [S.pawFR[0] + d, S.pawFR[1], o.fr ?? 0], pawHL: [S.pawHL[0] + d, S.pawHL[1], o.hl ?? 0], pawHR: [S.pawHR[0] + d, S.pawHR[1], o.hr ?? 0],
});
const END = 16 * CU;

// THE BITE. It sinks back on its haunches, which gather out of the fog under it, its head drawn in low between its shoulders, its lips off its teeth: HELD.
// Then all of it is thrown at you off its hind legs, forepaws first, jaws wide; its hindquarters fly apart behind it; the paws land and the head comes down
// over them with the whole neck: SHUT. It shakes what it has, the back wrenched one way and the other, and tears its head up and away.
const BITE: Key<WaPose>[] = [
  [0, {}],
  [0.34, { root: [-24, 0, -19], pitch: -4, bend: -16, neckUp: -16, headUp: 2, headTurn: 16, jaw: 0.35, snarl: 1, ears: 1, bristle: 1, gather: 1, eyes: 1.5, tailUp: -16, claws: 0.8, pawHL: [-31, 16, 0], pawHR: [-25, -16, 0], pawFL: [20, 17, 0], pawFR: [27, -17, 0] }],
  [0.55, { root: [-27, 0, -21], pitch: -5, bend: -19, neckUp: -18, jaw: 0.45, eyes: 1.8 }],
  [0.6, { root: [2, 0, 16], pitch: -24, bend: 0, stretch: 0.8, neckUp: 22, headUp: 14, headTurn: 0, jaw: 1, gather: 0.4, claws: 1, pawFL: [46, 17, 46], pawFR: [54, -17, 38], pawHL: [-30, 15, 1], pawHR: [-25, -15, 4], tailUp: 14 }, 'in'],
  [0.633, { root: [12, 0, 15], pitch: 4, stretch: 1, neckUp: 14, headUp: 4, gather: 0.12, pawFL: [62, 17, 16], pawFR: [68, -17, 11], pawHL: [-24, 14, 26], pawHR: [-20, -14, 20] }, 'lin'],
  // (it comes down beside you, on the side toward the eye, its head laid over, and shuts across you)
  [0.667, { root: [6, -18, -8], pitch: 18, turn: -15, bend: -8, roll: -9, stretch: 0.25, neckUp: -24, headUp: -9, headTurn: 16, headTilt: -18, jaw: 0, snarl: 1, gather: 0.42, pawFL: [42, 2, 0], pawFR: [38, -48, 0], pawHL: [-13, 3, 13], pawHR: [-8, -27, 10], tailUp: 26 }, 'lin'],
  // (the weight of it comes in after the teeth, down on them)
  [0.734, { root: [6, -18, -11], pitch: 19, arch: -4, neckUp: -24, gather: 0.6, pawHL: [-15, 11, 0], pawHR: [-8, -24, 0], tailUp: 10 }, 'out'],
  [0.834, { root: [6, -18, -11.5], arch: -5 }],
  // (it shakes what it has: the whole back wrenched one way and the other, a hind paw torn off the floor each time)
  [0.95, { arch: 0, turn: -24, bend: -26, roll: -18, headTurn: -6, headTilt: -36, root: [6, -14, -9], pawHR: [-7, -22, 9] }],
  [1.06, { turn: 0, bend: 12, roll: 6, headTurn: 24, headTilt: 10, root: [6, -19, -9], pawHL: [-14, 13, 8], pawHR: [-7, -25, 0] }],
  [1.15, { turn: -10, bend: -10, roll: -7, headTurn: 0, headTilt: -14, root: [6, -10, -8], pawHL: [-15, 12, 0] }],
  [1.32, { turn: 0, bend: 0, roll: 0, headTurn: -8, headTilt: 0, root: [7, 0, 3], pitch: -16, neckUp: 34, headUp: 26, jaw: 0.9, bristle: 0.8, pawFL: [42, 14, 8], pawFR: [44, -30, 0], pawHL: [-15, 13, 0], pawHR: [-7, -18, 0], tailUp: 4, gather: 0.75, stretch: 0 }],
  [1.46, { root: [11, 0, -2], pitch: 2, neckUp: 0, headUp: -4, headTurn: 0, jaw: 0.4, pawFL: [36, 16, 0], pawFR: [50, -16, 6], eyes: 1.2 }],
  [1.6, { ...S, root: [END, 0, 0], ...paws(END) }],
];

// THE CLAWS. It rears up off the floor on haunches that have come together under it, taller than a man twice over, one great paw cocked behind its head, its
// eyes down on you: HELD. RAKE: the shoulder goes first, the paw after it, across and down through you. RAKE: the other, back. Up again, both, and DOWN: all
// of its weight on two paws.
const CLAW: Key<WaPose>[] = [
  [0, {}],
  [0.17, { root: [-6, 0, -13], pitch: 6, gather: 0.95, neckUp: -8, snarl: 1, ears: 1, bristle: 0.7, eyes: 1.4 }],
  [0.42, { root: [-13, 0, 10], pitch: -56, turn: -20, bend: -12, roll: -8, neckUp: -14, headUp: -36, headTurn: 14, jaw: 0.75, bristle: 1, gather: 1, claws: 1, pawFR: [-6, -42, 116], pawFL: [30, 25, 92], pawHL: [-22, 17, 0], pawHR: [-17, -17, 0], tailUp: -8 }, 'out'],
  [0.6, { root: [-19, 0, 15], pitch: -66, turn: -29, bend: -20, pawFR: [-24, -48, 128], eyes: 1.8 }],
  [0.634, { root: [2, 0, 6], pitch: -38, turn: 6, bend: 10, roll: 8, pawFR: [46, -26, 66], pawFL: [22, 36, 80], jaw: 1 }, 'in'],
  [0.667, { root: [10, 0, -4], pitch: -13, turn: 27, bend: 22, roll: 19, headUp: -14, headTurn: -20, pawFR: [60, 38, 4], pawFL: [14, 46, 74], gather: 0.8 }, 'lin'],
  [0.75, { root: [6, 0, 6], pitch: -34, turn: 24, bend: 18, roll: 14, pawFL: [0, 56, 100], pawFR: [44, 36, 6], headUp: -26, headTurn: -10 }, 'out'],
  [0.787, { root: [8, 0, 3], pitch: -26, turn: -4, bend: -10, roll: -8, pawFL: [50, 26, 58], headTurn: 6 }, 'in'],
  [0.82, { root: [11, 0, -3], pitch: -15, turn: -27, bend: -22, roll: -19, headUp: -14, headTurn: 20, pawFL: [56, -38, 6], pawFR: [34, -30, 30] }, 'lin'],
  [0.934, { root: [-2, 0, 20], pitch: -68, turn: 0, bend: 0, roll: 0, headUp: -20, neckUp: 4, headTurn: 0, jaw: 1, pawFL: [0, 22, 140], pawFR: [0, -22, 140], gather: 1, stretch: 0.3 }, 'out'],
  // (both paws either side of you, its face down past your shoulder on the side toward the eye, open)
  [1.0, { root: [12, -15, -17], pitch: 19, turn: -13, bend: -9, roll: -8, neckUp: -20, headUp: 0, headTurn: 8, headTilt: -16, pawFL: [49, 8, 0], pawFR: [49, -46, 0], pawHL: [-16, 10, 15], pawHR: [-11, -20, 12], gather: 0.4, stretch: 0, tailUp: 28 }, 'in'],
  [1.1, { root: [12, -15, -21], pitch: 21, neckUp: -23, pawHL: [-16, 12, 0], pawHR: [-10, -21, 0] }, 'out'],
  [1.33, { root: [11, -7, -17], pitch: 14, turn: -6, bend: -5, roll: -4, neckUp: -14, headTurn: 4, headTilt: -8, jaw: 0.6, gather: 0.8, tailUp: 0, eyes: 1.5 }],
  [1.6, { root: [13, 0, -4], pitch: 3, turn: 0, bend: 0, roll: 0, headTurn: 0, headTilt: 0, neckUp: -4, headUp: -4, pawFL: [40, 17, 8], pawFR: [50, -17, 0], claws: 0.5, bristle: 0.5 }],
  [1.9, { ...S, root: [END, 0, 0], ...paws(END) }],
];

// THE HOWL. It gathers low, all of the fog drawn in under it; then rises, up on its haunches, breast out, and its head goes back and back till its throat is
// one line with its belly: the howl, its forepaws treading the air, its whole frame shaken by it. Then it drops on them.
const HOWL: Key<WaPose>[] = [
  [0, {}],
  [0.45, { root: [-4, 0, -17], pitch: 9, neckUp: -26, headUp: -14, jaw: 0, snarl: 0.2, ears: 0.8, gather: 1, bristle: 0.3, eyes: 0.8, tailUp: -14 }],
  [0.8, { root: [-10, 0, 8], pitch: -50, neckUp: 14, headUp: 24, jaw: 0.5, bristle: 0.8, pawFL: [22, 17, 60], pawFR: [27, -17, 50], pawHL: [-24, 17, 0], pawHR: [-17, -17, 0] }, 'out'],
  [0.9, { root: [-13, 0, 17], pitch: -66, neckUp: 28, headUp: 40, jaw: 0.95, bristle: 1, ears: 1, eyes: 1.7, claws: 0.8, pawFL: [26, 19, 76], pawFR: [30, -19, 66], tailUp: 12, stretch: 0.25 }, 'lin'],
  [1.25, { pawFL: [29, 20, 64], pawFR: [25, -18, 80], turn: 5, headTurn: 8 }],
  [1.6, { pawFL: [24, 18, 80], pawFR: [30, -20, 64], turn: -5, headTurn: -8, root: [-13, 0, 19] }],
  [1.95, { pawFL: [29, 20, 66], pawFR: [25, -18, 78], turn: 4, headTurn: 6 }],
  [2.3, { pawFL: [26, 18, 74], pawFR: [28, -18, 70], turn: 0, headTurn: 0, headUp: 38 }],
  [2.5, { root: [4, 0, -16], pitch: 14, neckUp: -16, headUp: -8, jaw: 0.4, snarl: 1, stretch: 0, pawFL: [34, 18, 0], pawFR: [40, -18, 0], tailUp: -6, bristle: 0.7, gather: 0.7 }, 'in'],
  [2.72, { root: [4, 0, -12], pitch: 8, neckUp: -8, eyes: 1.2 }],
  [3.1, { ...S }],
];

// THE LUNGE. Down flat, turned a little from you, its eyes on you, and from the tail forward it comes apart: HELD. Then what goes through you is a wave of
// cold with a wolf's face on the front of it. Beyond you the paws come out of it first and score the ground; it swings round on them, and it is whole.
// (The rules turn it about as the lunge ends: mistwolf.gd `end`.)
const L = 200 * CU;
const LUNGE: Key<WaPose>[] = [
  [0, {}],
  [0.4, { root: [-20, 0, -25], pitch: 3, turn: -16, bend: -14, neckUp: -12, headUp: 4, headTurn: 24, jaw: 0.3, snarl: 1, ears: 1, bristle: 0.8, gather: 1, eyes: 1.6, claws: 1, pawFL: [23, 19, 0], pawFR: [32, -19, 0], pawHL: [-34, 17, 0], pawHR: [-24, -17, 0] }],
  [0.69, { root: [-25, 0, -27], pitch: 2, turn: -19, bend: -17, gather: 0.35, ghost: 0.25, eyes: 2, jaw: 0.5 }],
  [0.733, { root: [18, 0, -8], pitch: -6, turn: 0, bend: 0, headTurn: 0, stretch: 1.1, neckUp: 6, headUp: 4, jaw: 1, gather: 0, ghost: 0.62, pawFL: [60, 17, 24], pawFR: [70, -17, 18], pawHL: [-30, 12, 14], pawHR: [-26, -12, 10] }, 'lin'],
  [0.767, { root: [62, 0, -4], ghost: 0.8, pawFL: [110, 17, 26], pawFR: [118, -17, 20], pawHL: [16, 12, 14], pawHR: [20, -12, 10] }, 'lin'],
  [0.84, { root: [L - 9, 0, -4], ghost: 0.8, pawFL: [L + 36, 17, 26], pawFR: [L + 44, -17, 20], pawHL: [L - 58, 12, 14], pawHR: [L - 54, -12, 10] }, 'lin'],
  [1.0, { root: [L, 0, -21], pitch: 6, turn: 62, bend: 20, roll: -12, pawsTurn: 1, headTurn: 34, stretch: 0, neckUp: -8, ghost: 0.42, gather: 0.3, ...paws(L), claws: 1, jaw: 0.7 }, 'out'],
  [1.25, { turn: 158, bend: 14, roll: -3, headTurn: 16, ghost: 0.1, gather: 0.7, root: [L, 0, -20] }, 'out'],
  [1.45, { turn: 180, bend: 0, roll: 0, headTurn: 0, root: [L, 0, -16], pitch: 6, ghost: 0, gather: 0.9, jaw: 0.4, eyes: 1.4 }, 'out'],
  [1.8, { ...S, root: [L, 0, 0], ...paws(L), turn: 180, pawsTurn: 1 }],
];

// THE CLOUD. It breathes the mist in, its breast swelling; and breathes it out, and is gone in it. Two eyes go to and fro there, low; four times a foreleg
// comes out of nothing, claws first, and is gone again. Then the eyes stand still, and come nearer, and it is there.
const HURTS = [0.95, 1.35, 1.75, 2.15];
const CLOUD: Key<WaPose>[] = [
  [0, {}],
  [0.42, { root: [-10, 0, 2], pitch: -20, neckUp: 18, headUp: 8, jaw: 0.25, bristle: 1, ears: 0.8, gather: 1, pawFL: [22, 17, 0], pawFR: [27, -17, 0], eyes: 1.4 }],
  [0.6, { root: [-13, 0, 4], pitch: -26, neckUp: 26, headUp: 10, jaw: 0.5 }],
  [0.667, { root: [6, 0, -8], pitch: 12, neckUp: -12, headUp: -6, jaw: 1, ghost: 0.55, gather: 0.2, eyes: 2 }, 'lin'],
  [0.767, { root: [4, 0, -14], ghost: 1, gather: 0, jaw: 0.4, pitch: 0, neckUp: 0, headUp: 0, eyes: 1.6 }, 'out'],
  [0.95, { root: [8, 8, -16], headTurn: 14 }], [1.35, { root: [8, -14, -12], headTurn: -18 }], [1.75, { root: [10, 12, -17], headTurn: 18 }], [2.15, { root: [10, -10, -13], headTurn: -12 }],
  [2.45, { root: [0, 0, -14], headTurn: 0, ghost: 1, gather: 0, eyes: 1.8 }],
  [2.75, { root: [2, 0, -12], ghost: 0.5, gather: 0.3, jaw: 0.5, neckUp: -6 }],
  [3.2, { ...S }],
];
/** In its cloud: the foreleg that comes out of it at each of its blows. */
function strikes(p: WaPose, t: number): WaPose {
  const h = HURTS.findIndex((q) => t > q - 0.035 && t < q + 0.2);
  if (h < 0) return p;
  const u = t - HURTS[h], s = h % 2 ? 1 : -1, r = p.root[0];
  const from: V3 = [r + 12, s * 40, 104], thru: V3 = [r + 52, s * 12, 58], to: V3 = [r + 58, -s * 30, 8], back: V3 = [r + 30, -s * 24, 10];
  const mix = (a: V3, b: V3, k: number): V3 => [mixn(a[0], b[0], k), mixn(a[1], b[1], k), mixn(a[2], b[2], k)];
  const q = u < -0.05 ? from : u < 0 ? mix(from, u < -0.02 ? thru : to, u < -0.02 ? (u + 0.05) / 0.03 : 1) : mix(to, back, sm(u / 0.2));
  return { ...p, claws: 1, turn: s * mixn(-20, 24, clamp((u + 0.05) / 0.05)), pitch: -16, ...(s < 0 ? { pawFR: q, pawFL: [0, 16, 0] as V3 } : { pawFL: q, pawFR: [0, -16, 0] as V3 }) };
}

const REEL: Key<WaPose>[] = [
  [0, {}],
  [0.067, { root: [-9, 0, 3], pitch: -10, bend: 16, turn: 8, roll: 8, neckUp: 10, headUp: 12, headTurn: 38, headTilt: 20, jaw: 0.8, snarl: 1, ears: 1, gather: 0.42, bristle: 0.9, eyes: 1.6, pawFL: [16, 16, 7] }, 'out'],
  [0.3, { ...S }],
];
const DIE: Key<WaPose>[] = [
  [0, {}],
  // (struck its death blow: thrown back, its head flung up, a howl cut short)
  [0.15, { root: [-15, 0, 9], pitch: -30, bend: 12, roll: 9, neckUp: 26, headUp: 30, headTurn: 14, jaw: 1, snarl: 1, ears: 1, bristle: 1, eyes: 2, gather: 0.5, pawFL: [20, 18, 20], pawFR: [27, -17, 9] }, 'out'],
  [0.35, { root: [-15, 0, 5], jaw: 0.9 }],
  // (its legs give, the hind ones first: it sinks down onto its breast, its head going down last)
  [0.7, { root: [-8, 0, -27], pitch: -8, bend: 6, roll: 6, neckUp: 6, headUp: 6, headTurn: 6, jaw: 0.6, gather: 0.35, pawFL: [30, 20, 0], pawFR: [38, -19, 0], pawHL: [-20, 18, 0], pawHR: [-13, -18, 0], tailUp: 12, bristle: 0.3, eyes: 1.3 }, 'in'],
  [1.05, { root: [-4, 0, -37], pitch: 3, roll: 3, neckUp: -30, headUp: -3, headTurn: 0, headTilt: 6, jaw: 0.25, snarl: 0.4, gather: 0.15, pawFL: [40, 20, 0], pawFR: [46, -19, 0], bristle: 0, eyes: 1.1 }, 'in'],
  [1.25, { gone: 0.02, root: [-4, 0, -36] }],
  // (and it comes apart into the mist it was, from its tail to its face; its eyes look on out of nothing, and go)
  [2.1, { gone: 0.86, gather: 0, eyes: 1.4, root: [-4, 0, -35] }, 'lin'],
  [2.45, { gone: 0.98, eyes: 1.3 }, 'lin'],
  [2.65, { gone: 1, eyes: 1.1 }],
  [2.8, { gone: 1, eyes: 0 }],
];

// ITS ARRIVAL (godot/scripts/boss_cines/mistwolf.gd: its moments): under the mist, its ears and its eyes over it; up out of it before you, head and
// shoulders first, its forelegs flung out of it; down on them, its head brought low at you; and as it stands.
export const ARRIVE = { rise: 1.7, up: 2.12, long: 3.7 } as const;
const ARRIVES: Key<WaPose>[] = [
  [0, { root: [0, 0, 0], pitch: -12, neckUp: 4, headUp: 4, ears: 0.05, eyes: 1.5, jaw: 0.05, bristle: 0.5 }],
  [ARRIVE.rise, { root: [-10, 0, 4], pitch: -30, neckUp: 20, headUp: 12, jaw: 0.3, ears: 0.8, claws: 1, gather: 0.8, pawFL: [30, 17, 30], pawFR: [38, -17, 42] }],
  [1.98, { root: [-8, 0, 10], pitch: -40, neckUp: 16, headUp: 4, jaw: 0.8, bristle: 1, eyes: 1.9, pawFL: [44, 19, 66], pawFR: [50, -20, 80] }],
  [ARRIVE.up, { root: [4, 0, 2], pitch: -10, neckUp: 12, headUp: -10, jaw: 1, snarl: 1, ears: 1, pawFL: [33, 19, 0], pawFR: [42, -19, 0] }, 'in'],
  [2.24, { root: [9, 0, 0], pitch: -5, neckUp: 9, headUp: -14 }, 'out'],
  [2.6, { headTurn: 8, jaw: 0.75, root: [8, 0, 0] }],
  [2.95, { headTurn: -4, jaw: 1, headUp: -10 }],
  [3.45, { ...S }],
  [ARRIVE.long, {}],
];

// --- ITS FIGHT THOUGHT ANEW (godot/scripts/act1/wolf_fight.gd, off): the fog is its body ---
// THE SNAP: out of the fog, low, nothing of it behind the ribs; both paws and the open jaws at you; SHUT; and the fog has it again.
export const SNAP = { shut: 0.24, gone: 0.75 } as const;
const REACH: Partial<WaPose> = { root: [6, 0, 6], pitch: -12, neckUp: 16, headUp: 6, headTurn: 0, stretch: 0.9, jaw: 1, snarl: 1, ears: 1, claws: 1, gather: 0, eyes: 1.8, bristle: 0.9, tailUp: 14, pawFL: [54, 19, 40], pawFR: [62, -19, 28], pawHL: [-24, 14, 20], pawHR: [-20, -14, 16] };
const SNAPS: Key<WaPose>[] = [
  [0, { root: [-46, 0, -40], pitch: -20, neckUp: -6, headUp: 4, jaw: 0.3, snarl: 1, ears: 1, claws: 1, gather: 0, ghost: 0.5, eyes: 1.6, bristle: 0.5, pawFL: [-2, 17, 6], pawFR: [6, -17, 0], pawHL: [-60, 14, 0], pawHR: [-56, -14, 0] }],
  [0.1, { ...REACH, root: [-14, 0, -10], pitch: -26, ghost: 0.15, pawFL: [26, 19, 38], pawFR: [36, -19, 50] }, 'in'],
  [0.17, { ...REACH, ghost: 0 }, 'lin'],
  [SNAP.shut, { ...REACH, root: [14, 0, -6], pitch: 12, neckUp: -18, headUp: -8, jaw: 0, pawFL: [58, 19, 4], pawFR: [64, -19, 0], tailUp: 24 }, 'in'],
  [0.34, { root: [13, 0, -9], pitch: 14, headTurn: 14, headTilt: 16 }, 'out'],
  [0.44, { root: [6, 0, -10], pitch: 8, headTurn: -10, headTilt: -10, neckUp: -8, jaw: 0.35, ghost: 0.1 }],
  [0.62, { root: [-14, 0, -30], pitch: 0, headTurn: 0, headTilt: 0, neckUp: -4, jaw: 0.2, ghost: 0.6, eyes: 1.4, pawFL: [30, 18, 0], pawFR: [38, -18, 0] }, 'in'],
  [SNAP.gone, { root: [-26, 0, -46], ghost: 1, gone: 0.6, eyes: 0.8 }, 'lin'],
];
// STRUCK ON THE NOSE: its head flung up; over it goes on its side and its back, whole, its legs in the air; it kicks (`TUMBLE.kick` to `.up`, round and
// round while it cannot get up); rolls onto its breast, shakes its head, stands.
export const TUMBLE = { kick: 0.45, up: 1.25, long: 2.15 } as const;
const OVER: Partial<WaPose> = { whole: 1, root: [0, 0, -34], roll: 112, pitch: 6, turn: 0, bend: 20, neckUp: 10, headUp: 14, headTurn: -20, headTilt: 10, jaw: 0.7, snarl: 0.6, ears: 1, gather: 1, bristle: 0.4, eyes: 0.8, claws: 0.8, stretch: 0, ghost: 0, pawFL: [40, -34, 64], pawFR: [60, -40, 24], pawHL: [-40, -38, 54], pawHR: [-58, -42, 20], tailUp: 20 };
const TUMBLES: Key<WaPose>[] = [
  [0, { root: [4, 0, 2], pitch: -8, neckUp: 10, headUp: 8, jaw: 1, snarl: 1, ears: 1, claws: 1, gather: 1, whole: 0.5, eyes: 1.6, bristle: 1, stretch: 0.4, pawFL: [46, 18, 14], pawFR: [50, -18, 8] }],
  [0.09, { root: [-12, 0, 10], pitch: -34, roll: 16, neckUp: 30, headUp: 34, headTurn: 22, headTilt: 20, jaw: 0.9, gather: 1, whole: 1, stretch: 0, pawFL: [26, 18, 34], pawFR: [30, -18, 46] }, 'out'],
  [0.26, { root: [-10, -2, -8], pitch: -16, roll: 66, bend: 10, neckUp: 14, headUp: 20, headTurn: 0, gather: 1, pawFL: [34, -8, 62], pawFR: [54, -34, 44], pawHL: [-18, -8, 34], pawHR: [-48, -30, 12] }, 'in'],
  [0.36, { ...OVER, root: [-4, 0, -37], roll: 118 }, 'in'],
  [TUMBLE.kick, { ...OVER }, 'out'],
  [0.65, { ...OVER, roll: 106, bend: 10, headTurn: -4, jaw: 0.5, pawFL: [50, -30, 52], pawFR: [50, -42, 38], pawHL: [-50, -40, 44], pawHR: [-46, -40, 34] }],
  [0.85, { ...OVER, roll: 116, bend: 24, headTurn: -24, jaw: 0.8, pawFL: [34, -36, 66], pawFR: [62, -38, 20], pawHL: [-36, -36, 56], pawHR: [-62, -42, 16] }],
  [1.05, { ...OVER, roll: 108, bend: 12, headTurn: -8, jaw: 0.5, pawFL: [48, -30, 54], pawFR: [52, -42, 36], pawHL: [-48, -40, 44], pawHR: [-48, -40, 32] }],
  [TUMBLE.up, { ...OVER }],
  [1.5, { root: [0, 0, -34], pitch: 4, roll: 14, bend: 14, neckUp: -30, headUp: 0, headTurn: 18, headTilt: 24, jaw: 0.35, snarl: 0.2, eyes: 0.6, bristle: 0.1, claws: 0.3, pawFL: [40, 20, 0], pawFR: [44, -26, -10], pawHL: [-14, 24, 0], pawHR: [-6, -24, 0], tailUp: -10 }, 'in'],
  [1.66, { headTurn: -22, headTilt: -26, bend: -8, roll: 6, root: [0, 0, -31] }],
  [1.8, { headTurn: 14, headTilt: 14, bend: 4, roll: 0, root: [0, 0, -20] }],
  [TUMBLE.long, { ...S, whole: 1, gather: 1, eyes: 1.4, snarl: 1 }],
];
// THE LEAP out of the wall it had made of the fog, all of it: drawn together, flung out at full stretch, both paws and the jaws down on you, its hind legs
// coming in under it; and on, low, into the fog behind you.
export const LEAP = { off: 0.12, down: 0.44, gone: 0.95 } as const;
const LEAPS: Key<WaPose>[] = [
  [0, { whole: 1, gather: 1, root: [-14, 0, -22], pitch: -8, bend: 0, neckUp: -14, headUp: 2, jaw: 0.5, snarl: 1, ears: 1, bristle: 0.6, claws: 1, eyes: 2, ghost: 0.1, pawFL: [16, 17, 0], pawFR: [24, -17, 0], pawHL: [-26, 15, 0], pawHR: [-18, -15, 0], tailUp: -10 }],
  [LEAP.off, { root: [4, 0, 12], pitch: -26, stretch: 0.5, neckUp: 14, headUp: 12, jaw: 0.8, ghost: 0, pawFL: [40, 17, 52], pawFR: [50, -17, 66], pawHL: [-40, 14, 2], pawHR: [-34, -14, 5], tailUp: 6 }, 'in'],
  [0.24, { root: [6, 0, 34], pitch: -6, stretch: 1, neckUp: 12, headUp: 4, jaw: 1, pawFL: [66, 17, 60], pawFR: [74, -17, 46], pawHL: [-66, 13, 40], pawHR: [-58, -13, 28], tailUp: 34 }, 'out'],
  [0.36, { root: [8, 0, 22], pitch: 14, stretch: 0.8, neckUp: 4, headUp: -4, pawFL: [66, 17, 22], pawFR: [72, -17, 12], pawHL: [-54, 13, 52], pawHR: [-48, -13, 42], tailUp: 44 }, 'lin'],
  [LEAP.down, { root: [6, 0, -6], pitch: 20, stretch: 0.2, neckUp: -18, headUp: -8, jaw: 0, pawFL: [48, 18, 0], pawFR: [54, -18, 0], pawHL: [-20, 14, 30], pawHR: [-14, -14, 24], tailUp: 40 }, 'in'],
  [0.58, { root: [2, 0, -16], pitch: 4, stretch: 0, neckUp: -10, headTurn: 14, jaw: 0.4, pawFL: [34, 20, 0], pawFR: [40, -20, 0], pawHL: [-8, 17, 0], pawHR: [-2, -17, 0], tailUp: 0 }, 'out'],
  [0.75, { root: [4, 0, -24], headTurn: 0, whole: 0.4, gather: 0.6, ghost: 0.35, jaw: 0.2 }],
  [LEAP.gone, { root: [10, 0, -46], whole: 0, gather: 0, ghost: 1, gone: 0.6, eyes: 0.8 }, 'lin'],
];
// THE CRY, on the rock: it stands there whole; its head sinks, all of its fog stands still; its head goes back and back, throat bare; and down, its eyes on you.
export const CRY = { from: 0.75, to: 2.5, long: 3.1 } as const;
const STAND1: Partial<WaPose> = { whole: 1, gather: 1, root: [0, 0, 0], pitch: 0, neckUp: 2, headUp: 0, jaw: 0, snarl: 0.4, ears: 0.1, bristle: 0.2, claws: 0.3, tailUp: -8, pawFL: [24, 13, 0], pawFR: [28, -13, 0], pawHL: [-24, 14, 0], pawHR: [-17, -14, 0] };
const CRIES: Key<WaPose>[] = [
  // (its hind half is weather, as on its drawn page: its coat streams off it, back and down behind the rock)
  [0, { ...STAND1, whole: 0, wind: [-20, 0, -5] }],
  [0.4, { root: [-3, 0, -4], pitch: 5, neckUp: -26, headUp: -12, eyes: 0.8 }],
  [CRY.from, { root: [-6, 0, -1], pitch: -24, neckUp: 40, headUp: 44, jaw: 0.6, snarl: 0.2, ears: 1, bristle: 0.8, eyes: 1.4, tailUp: -22, pawFL: [22, 13, 0], pawFR: [26, -13, 0] }, 'out'],
  [1.2, { pitch: -26, headUp: 48, jaw: 0.75, headTurn: 5 }],
  [1.8, { pitch: -25, headUp: 45, jaw: 0.7, headTurn: -5 }],
  [CRY.to, { pitch: -24, headUp: 42, jaw: 0.6, headTurn: 0 }],
  [2.8, { root: [2, 0, -7], pitch: 8, neckUp: -16, headUp: -8, jaw: 0.3, snarl: 1, bristle: 0.6, eyes: 1.8 }, 'in'],
  [CRY.long, { root: [0, 0, -4], pitch: 4 }],
];
// INTO THE FOG: it lies down in it as it goes, and is not there (and out of it, the other way round).
const SINKS: Key<WaPose>[] = [
  [0, { root: [0, 0, -9], pitch: 7, neckUp: -40, headUp: -8, jaw: 0, snarl: 0.3, gather: 0.9, claws: 0.2, eyes: 1.2, pawFL: [34, 15, 0], pawHL: [-34, 14, 0] }],
  [0.2, { root: [6, 0, -26], pitch: 6, neckUp: -30, headUp: -4, gather: 0.4, ghost: 0.5, eyes: 1.6 }, 'in'],
  [0.4, { root: [16, 0, -46], ghost: 1, gone: 0.6, gather: 0, eyes: 0.8 }, 'lin'],
];

export const WA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'claw', 'howl', 'lunge', 'cloud', 'breath', 'arrive', 'nose', 'snap', 'tumble', 'sink', 'leap', 'cry', 'haul', 'rush', 'cross', 'last', 'pant'] as const;
export type WaList = (typeof WA_LISTS)[number];
/** Each list's pictures: how many, how many a second. */
export const WA_MOVES: Readonly<Record<WaList, { n: number; fps: number }>> = {
  idle: { n: 24, fps: 12 }, walk: { n: 15, fps: 24 }, attack: { n: 49, fps: 30 }, die: { n: 57, fps: 20 }, reel: { n: 10, fps: 30 },
  claw: { n: 58, fps: 30 }, howl: { n: 94, fps: 30 }, lunge: { n: 55, fps: 30 }, cloud: { n: 97, fps: 30 },
  breath: { n: 10, fps: 20 }, arrive: { n: 112, fps: 30 },
  nose: { n: 20, fps: 20 }, snap: { n: 23, fps: 30 }, tumble: { n: 44, fps: 20 }, sink: { n: 9, fps: 20 },
  leap: { n: 29, fps: 30 }, cry: { n: 63, fps: 20 }, haul: { n: 16, fps: 20 }, rush: { n: 10, fps: 20 }, cross: { n: 10, fps: 20 }, last: { n: 12, fps: 8 }, pant: { n: 14, fps: 20 },
};
const KEYS: Partial<Record<WaList, Key<WaPose>[]>> = { attack: BITE, claw: CLAW, howl: HOWL, lunge: LUNGE, cloud: CLOUD, reel: REEL, die: DIE, arrive: ARRIVES, snap: SNAPS, tumble: TUMBLES, sink: SINKS, leap: LEAPS, cry: CRIES };
const RULE: Partial<Record<WaList, WolfMove>> = { attack: 'bite', claw: 'claw', howl: 'howl', lunge: 'lunge', cloud: 'cloud' };
/** How far the rules have carried it, its own lengths. */
export const carryOf = (l: WaList, t: number): number => (RULE[l] ? wolfCarry(RULE[l] as WolfMove, t) * CU : 0);
const held = (l: WaList, t: number): number => (l === 'attack' ? +(t > 0.34 && t < 0.56) : l === 'claw' ? +(t > 0.42 && t < 0.61) : l === 'lunge' ? +(t > 0.4 && t < 0.69) : l === 'howl' ? 1.7 * +(t > 0.88 && t < 2.32) : l === 'cry' ? 1.2 * +(t > 0.72 && t < 2.5) : 0);

function idle(t: number): WaPose {
  const a = (t / 2) * Math.PI * 2, br = Math.sin(a);
  return { ...S, t, loop: 2, root: [0.8 * Math.sin(a), 0, -1.5 + 1.1 * br], pitch: 1 + 0.8 * Math.sin(a + 0.5), neckUp: -9 - 1.2 * br, headUp: 3 + 1.1 * br, headTurn: 3 * Math.sin(a + 1), jaw: 0.1 + 0.07 * (0.5 + 0.5 * Math.sin(a * 2)), snarl: 0.55 + 0.25 * Math.sin(a + 2), bristle: 0.25 + 0.14 * br, gather: 0.72 + 0.08 * Math.sin(a + 1), tailUp: 5 * Math.sin(a - 0.6), wind: [-15 - 2 * br, 0, 2], lag: [-2 * Math.cos(a), 1.6 * Math.sin(a), 0], tailLag: [0, 9 * Math.sin(a), 0] };
}
/** Its walk, one round of it: 0.625 s, 1.5 tiles; each paw set down where the last was lifted, its head carried level, its shoulder blades working. */
export const ROUND = 0.625;
function walk(t: number): WaPose {
  const u = (((t / ROUND) % 1) + 1) % 1, a = u * Math.PI * 2, stride = (2.4 * ROUND * TILE3) / K, down = 0.58;
  const paw = (ph: number, home: V3, high: number): V3 => {
    const v = (((u + ph) % 1) + 1) % 1;
    if (v < down) return [home[0] + stride * (down / 2 - v), home[1], 0];
    const k = (v - down) / (1 - down), e = k * k * (3 - 2 * k);
    return [home[0] + stride * down * (e - 0.5), home[1] * 0.94, high * Math.sin(Math.PI * k) ** 0.8];
  };
  return { ...S, t, loop: ROUND, root: [2, 1.2 * Math.sin(a), -6.5 + 1.3 * Math.cos(a * 2)], pitch: 3 + 1.2 * Math.sin(a * 2), roll: 2.6 * Math.sin(a), bend: 5 * Math.sin(a + 0.6), neckUp: -17 - 1.4 * Math.sin(a * 2), headUp: 4 + 1.2 * Math.sin(a * 2), headTurn: -3 * Math.sin(a + 0.6), jaw: 0.16, snarl: 0.8, ears: 0.75, bristle: 0.35, eyes: 1.25,
    pawFL: paw(0, [25, 15, 0], 12), pawHL: paw(0.3, [-22, 13.5, 0], 9), pawFR: paw(0.5, [25, -15, 0], 12), pawHR: paw(0.8, [-22, -13.5, 0], 9),
    gather: 0.66, tailUp: 14, wind: [-26, 0, 3], lag: [-7, -2.5 * Math.sin(a), 2 * Math.sin(a * 2)], tailLag: [-6, 7 * Math.sin(a - 0.8), 0], claws: 0.35 };
}
/** ITS OTHER WALK: low, slow, its nose along the ground; the same stride, a second to a round. */
export const NOSE_ROUND = 1;
function nose(t: number): WaPose {
  const a = t * Math.PI * 2, w = walk(t * ROUND);
  return { ...w, t, loop: NOSE_ROUND, root: [w.root[0], w.root[1], -10 + 1.2 * Math.cos(a * 2)], pitch: 7 + Math.sin(a * 2), roll: 2 * Math.sin(a), bend: 6 * Math.sin(a + 0.6), neckUp: -40 - 2 * Math.sin(a * 2), headUp: -8 + 2 * Math.sin(a * 2), headTurn: 9 * Math.sin(a + 1.4), jaw: 0.02, snarl: 0.12, ears: 0.15, bristle: 0.12, eyes: 1.1, gather: 0.95, tailUp: -10, claws: 0.1, wind: [-10, 0, 1], lag: [-3, -2 * Math.sin(a), Math.sin(a * 2)], tailLag: [-2, 5 * Math.sin(a - 0.8), 0] };
}
/** IT HAS YOU BY THE LEG and goes backwards, its jaws shut on it, its haunches down: a pull, and it sets its feet, and a pull. */
function haul(t: number): WaPose {
  const a = (t / 0.8) * Math.PI * 2, pull = Math.max(0, Math.sin(a)), st = (ph: number): V3 => { const u = (((t / 0.8 + ph) % 1) + 1) % 1; return u < 0.6 ? [9 - 30 * (u / 0.6), 0, 0] : [-21 + 30 * ((u - 0.6) / 0.4), 0, 9 * Math.sin(((u - 0.6) / 0.4) * Math.PI)]; };
  const paw = (home: V3, ph: number): V3 => { const q = st(ph); return [home[0] - q[0] - 6, home[1], q[2]]; };
  return { ...S, t, loop: 0.8, whole: 1, gather: 1, root: [-12 - 5 * pull, 0, -19 - 3 * pull], pitch: 10 + 3 * pull, neckUp: -32 + 6 * pull, headUp: 0, headTurn: 10 * Math.sin(a * 2), headTilt: 12 * Math.sin(a * 2 + 0.6), jaw: 0.16, snarl: 1, ears: 1, bristle: 0.7, claws: 1, eyes: 1.7, tailUp: 8, bend: 5 * Math.sin(a * 2),
    pawFL: paw([32, 20, 0], 0), pawFR: paw([38, -20, 0], 0.5), pawHL: paw([-30, 17, 0], 0.55), pawHR: paw([-22, -17, 0], 0.05), wind: [14, 0, 2], lag: [5 + 4 * pull, 2 * Math.sin(a * 2), 0], tailLag: [4, 5 * Math.sin(a), 0] };
}
/** AT FULL RUN: gathered under itself, flung out. `fog`: one of those that run in the wave, all fog but its face and its forelegs; or it itself, whole, across bare ground. */
function rush(t: number, fog: boolean): WaPose {
  const a = (t / 0.5) * Math.PI * 2, c = Math.cos(a), q = Math.cos(a - 0.7), paw = (home: V3, k: number, lift: number): V3 => [home[0] + 32 * k, home[1] * 0.75, Math.max(0, lift)];
  return { ...S, t, loop: 0.5, root: [0, 0, 2 + 6 * Math.sin(a)], pitch: 7 * Math.sin(a + 0.4), arch: -7 * c, stretch: 0.3 + 0.35 * c, neckUp: fog ? 2 : -14, headUp: 4, jaw: fog ? 0.8 : 0.3, snarl: 1, ears: 1, claws: 0.8, bristle: 0.4, tailUp: 36, eyes: fog ? 0 : 1.5,
    ...(fog ? { ghost: 0.45, gather: 0.3, rimless: true } : { whole: 1, gather: 1 }),
    pawFL: paw(S.pawFL, c, 14 - 14 * c), pawFR: paw(S.pawFR, q, 14 - 14 * q), pawHL: paw(S.pawHL, -c, 12 - 12 * c), pawHR: paw(S.pawHR, -q, 12 - 12 * q), wind: [fog ? -56 : -26, 0, 6], lag: [-14, 0, 3], tailLag: [-8, 0, 0] };
}
/** THE LAST OF IT: it stands in the open and looks. */
function last(t: number): WaPose {
  const a = (t / 1.5) * Math.PI * 2;
  return { ...S, ...STAND1, t, loop: 1.5, root: [0, 0, 0.8 * Math.sin(a)], neckUp: 8, headUp: -8, snarl: 0, ears: 0, bristle: 0, eyes: 1, tailUp: -14 + 3 * Math.sin(a), wind: [-9, 0, 1] };
}
/** WINDED: it has thrown itself at nobody and stands there on spread legs, its head hanging, its tongue out, its sides going like a bellows. */
function pant(t: number): WaPose {
  const a = (t / 0.7) * Math.PI * 2, q = Math.sin(a), late = Math.sin(a - 0.9);
  return { ...S, t, loop: 0.7, whole: 0.35, root: [-3 - 2 * late, 0, -9 + 4 * q], pitch: 6 + 2.4 * late, arch: 4 + 7 * q, swell: 0.02 + 0.2 * q, tongue: 0.6 + 0.4 * late, neckUp: -37 + 5 * late, headUp: -13 + 4 * late, headTurn: 4, headTilt: 3 * late, jaw: 0.72 + 0.16 * late, snarl: 0.1, ears: 0.75, bristle: 0.05, eyes: 0.9, claws: 0.15, gather: 0.95, tailUp: -22,
    pawFL: [27, 21, 0], pawFR: [33, -21, 0], pawHL: [-32, 18, 0], pawHR: [-20, -18, 0], wind: [-7 - 3 * q, 0, 2], lag: [0, 0, -2 * q], tailLag: [0, 2 * late, 0] };
}
/** THE BREATH OF ITS HOWL: a wolf of nothing but fog, at full stretch: gathered under itself, flung out. */
function breath(t: number): WaPose {
  const a = (t / 0.5) * Math.PI * 2, c = Math.cos(a), q = Math.cos(a - 0.7), paw = (home: V3, k: number, lift: number): V3 => [home[0] + 32 * k, home[1] * 0.7, lift];
  return { ...S, t, loop: 0.5, root: [0, 0, 8 + 6 * Math.sin(a)], pitch: 7 * Math.sin(a + 0.4), arch: -7 * c, stretch: 0.3 + 0.35 * c, neckUp: -8, headUp: 4, jaw: 0.35, ears: 1, gather: 0.7, claws: 0, bristle: 0.5, eyes: 0, tailUp: 40,
    pawFL: paw(S.pawFL, c, 22 - 10 * c), pawFR: paw(S.pawFR, q, 20 - 10 * q), pawHL: paw(S.pawHL, -c, 18 - 9 * c), pawHR: paw(S.pawHR, -q, 18 - 9 * q), wind: [-52, 0, 6], lag: [-22, 0, 4], tailLag: [-10, 0, 0], rimless: true };
}
/** What is loose of it, stepped 120 times a second after what carries it. */
interface Loose { lag: V3; tail: V3; wind: V3 }
const LOOSE = new Map<WaList, Loose[]>();
function looseOf(l: WaList): Loose[] {
  const have = LOOSE.get(l);
  if (have) return have;
  const keys = KEYS[l] as Key<WaPose>[], n = Math.ceil((WA_MOVES[l].n / WA_MOVES[l].fps) * 120) + 2, out: Loose[] = [], dt = 1 / 120;
  const at = (t: number): { h: V3; r: V3; p: WaPose } => { const p = posed(S, keys, t), c = Math.cos(p.turn * D), s = Math.sin(p.turn * D), e = (-p.pitch) * D, y = (p.turn + p.bend) * D; return { p, h: [p.root[0] + 50 * Math.cos(y), p.root[1] + 50 * Math.sin(y), p.root[2] + 50 * Math.sin(e + p.neckUp * D * 0.5)], r: [p.root[0] - 40 * c, p.root[1] - 40 * s, p.root[2] - 40 * Math.sin(e)] }; };
  let o1: V3 = [0, 0, 0], v1: V3 = [0, 0, 0], o2: V3 = [0, 0, 0], v2: V3 = [0, 0, 0], w: V3 = [-15, 0, 2];
  const cl = (q: V3, m: number): V3 => { const k = Math.hypot(...q); return k > m ? [q[0] * m / k, q[1] * m / k, q[2] * m / k] : q; };
  for (let i = 0; i < n; i++) {
    const t = i * dt, a = at(Math.max(0, t - dt)), b = at(t);
    const vh = b.h.map((q, k) => (q - a.h[k]) / dt), vr = b.r.map((q, k) => (q - a.r[k]) / dt), vb = b.p.root.map((q, k) => (q - a.p.root[k]) / dt);
    v1 = v1.map((v, k) => v + (-260 * o1[k] - 19 * v - 9 * vh[k]) * dt) as unknown as V3; o1 = o1.map((q, k) => q + v1[k] * dt) as unknown as V3;
    v2 = v2.map((v, k) => v + (-120 * o2[k] - 12 * v - 6 * vr[k]) * dt) as unknown as V3; o2 = o2.map((q, k) => q + v2[k] * dt) as unknown as V3;
    const th = b.p.turn * D, to: V3 = [-15 * Math.cos(th) - vb[0] * 0.075, -15 * Math.sin(th) - vb[1] * 0.075, 2 - vb[2] * 0.05];
    w = cl(w.map((q, k) => q + (to[k] - q) * (1 - Math.exp(-dt / 0.06))) as unknown as V3, 74);
    out.push({ lag: cl(o1, 26), tail: cl(o2, 34), wind: w });
  }
  LOOSE.set(l, out);
  return out;
}
/** IT TURNED OVER ACROSS ITS OWN LENGTH, painted so and never flipped: what it did to its right it does to its left. */
function other(p: WaPose): WaPose {
  const y = (v: V3): V3 => [v[0], -v[1], v[2]];
  return { ...p, root: y(p.root), turn: -p.turn, bend: -p.bend, roll: -p.roll, headTurn: -p.headTurn, headTilt: -p.headTilt, pawFL: y(p.pawFR), pawFR: y(p.pawFL), pawHL: y(p.pawHR), pawHR: y(p.pawHL), lag: y(p.lag), tailLag: y(p.tailLag), wind: y(p.wind) };
}
/** Seen from these the side toward the eye is its left: in the bite and the claws its head comes down there (from the others, to its right). */
const LEFT_NEAR = ['frontL', 'backL', 'sideL'];
/** It `t` seconds into `list` as it is painted for one of its sides. */
export function poseOf(list: string, t: number, side = 'front'): WaPose {
  const p = poseAt(list, t);
  // (its rakes are struck with the same paws whichever way it is seen, the right one first: only the last stroke, both paws, and the bite turn over)
  const over = !LEFT_NEAR.includes(side) ? 0 : list === 'attack' ? sm((t - 0.04) / 0.24) * (1 - sm((t - 1.2) / 0.36)) : list === 'claw' ? (t < 0.93 ? 0 : 1 - sm((t - 1.42) / 0.44)) : 0;
  // (over on its back, its legs are always toward the eye)
  const q = list === 'tumble' && !LEFT_NEAR.includes(side) ? other(p) : over ? posed(p, [[0, {}], [1, other(p), 'lin']], over) : p;
  // (from straight behind and before: the fog and the tail blown to one side, never between its legs)
  if (side !== 'away' && side !== 'toward') return q;
  const a = 0.95, w = q.wind;
  return { ...q, tailSide: 58, wind: [w[0] * Math.cos(a) - w[1] * Math.sin(a), w[0] * Math.sin(a) + w[1] * Math.cos(a), w[2] + 2] };
}
/** It `t` seconds into `list`, over the floor point the rules have carried it to. */
function poseAt(list: string, t: number): WaPose {
  const l = list as WaList;
  if (l === 'breath') return breath(t);
  if (l === 'idle') return idle(t);
  if (l === 'walk') return walk(t);
  if (l === 'nose') return nose(t);
  if (l === 'haul') return haul(t);
  if (l === 'rush' || l === 'cross') return rush(t, l === 'rush');
  if (l === 'last') return last(t);
  if (l === 'pant') return pant(t);
  let p = posed(S, KEYS[l] as Key<WaPose>[], t);
  if (l === 'cloud') p = strikes(p, t);
  const L1 = looseOf(l), q = L1[Math.min(L1.length - 1, Math.round(t * 120))], sh = held(l, t), c = carryOf(l, t);
  const off = (v: V3): V3 => [v[0] - c, v[1], v[2]];
  return { ...p, t, loop: 0, root: [p.root[0] - c + sh * 0.7 * Math.sin(t * 88), p.root[1] + sh * 0.6 * Math.sin(t * 97 + 1), p.root[2] + sh * 0.35 * Math.sin(t * 79)], pawFL: off(p.pawFL), pawFR: off(p.pawFR), pawHL: off(p.pawHL), pawHR: off(p.pawHR), lag: q.lag, tailLag: q.tail, wind: q.wind, rimless: l === 'die' && t > 1.2 };
}
export const frameOf = (l: WaList, i: number, side = 'front'): WaPose => poseOf(l, i / WA_MOVES[l].fps, side);
/** The picture frame `i` of a list shows: where it is held, or gone into its cloud, one picture for two frames; for its last steps back to its stand too. */
export function pictureOf(l: WaList, i: number): number {
  const t = i / WA_MOVES[l].fps, two = l === 'attack' ? (t > 0.35 && t < 0.53) || t > 1.14 : l === 'claw' ? (t > 0.44 && t < 0.58) || t > 1.12 : l === 'howl' ? t < 0.6 || t > 0.95 : l === 'lunge' ? t < 0.66 || t > 1.1 : l === 'cloud' ? t < 0.5 || (t > 0.8 && !HURTS.some((h) => t > h - 0.1 && t < h + 0.07)) : false;
  if (l === 'arrive') return t < 1.6 ? 0 : t < 2.4 ? i : t < 3.5 ? i - (i % 3) : WA_MOVES.arrive.n - 1;
  if (l === 'cry') return t < 0.6 || t > 2.6 ? i : i - (i % 2);
  return two && i % 2 && i < WA_MOVES[l].n - 1 ? i - 1 : i;
}
void WOLF_MOVES;
