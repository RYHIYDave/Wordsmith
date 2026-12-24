// THE WARDEN COMES IN (floor 1): his moves in his entrance (godot/scripts/boss_cines/warden_anew.gd), 30 a second, painted by art/warden_prison.ts as he
// is in his fight: the same body, the same size. What looks like a lit cell in the wall is he.
//   sits   walled in, bent double in the hole, his own cell door before him and his lantern burning behind its bars; he breathes (a round)
//   rises  the bars go up in their arch; his hammer's stone comes through the wall first, and he after it; three steps; the stone set down beside him
//   locks  his hand off the haft, that stands by itself; the great key drawn over his shoulder off his back, held out high to the side; into his own door's lock; it does not want to; it gives (GIVES); put back
//   lifts  his fist shut round the haft; the stone out and up at his right in one swing and onto his shoulder: his fight's own stand
// Each picture has the way he is turned (`yaw`): out of the wall to the lower right (45), and round to us (0).
import type { V3 } from './skeleton';
import { add, lerp3, mul, norm, sub } from './skeleton';
import { GREAT_KEY, prisonSolid } from './warden_prison';
import type { Fx, WpPose } from './warden_prison';
import { BODY, PRISON_STAND, foot } from './warden_prison_poses';
import type { Pv } from './warden_prison_poses';
import { WP_MOVES, keyedW, whole } from './warden_prison_moves';
import type { Key } from './warden_prison_moves';
import { E, TAU, clamp01, smooth } from './warden2_moves';
import { turn } from './warden_anew';

export interface WeMove { n: number; fps: number; hold?: (f: number) => number; at: WpPose[]; yaw: (f: number) => number }
type Ease = (k: number) => number;
const IN: Ease = (k) => k * k, OUT: Ease = (k) => 1 - (1 - k) * (1 - k), IO: Ease = smooth;

// THE HAMMER, one hand on it, the thumb toward the stone in every hold (so it needs no other grip from the wall to the floor, nor from the floor to his shoulder).
const STONE = 21, PLACE = E(12, -74, 0), DOWN: V3 = norm(E(0.03, 0.05, -1));
/** The haft the way `way` from his fist to the stone, his fist at `at`, `far` from it to the stone's middle. */
const holds = (q: Partial<Pv>, at: V3, way: V3, far: number): WpPose => {
  const { th: _t, az: _a, ...rest } = { ...BODY, ...q } as Pv, haft = norm(way), up: V3 = Math.abs(haft[2]) > 0.9 ? E(1, -0.4, 0) : E(0, 0, -1);
  return { ...rest, haft, strike: norm(sub(up, mul(haft, up[0] * haft[0] + up[1] * haft[1] + up[2] * haft[2]))), grip: at, gripR: 64 - far, two: 0, thumbR: haft, heat: 0.2 } as unknown as WpPose;
};
/** SET DOWN: the stone on the floor at `at` (its height off it in the third), the haft standing up out of it, his fist `h` up it. */
const leans = (q: Partial<Pv>, h = 50, at: V3 = PLACE, way: V3 = DOWN): WpPose => holds(q, sub(E(at[0], at[1], STONE + at[2]), mul(norm(way), h)), way, h);

/** The one way he is turned all through, till he lifts his hammer: out of the wall and a little toward us; his door lies in the wall's own way (`FLUSH`). */
export const YAW = 22;
const FLUSH = 45 - YAW, IRONED = { doorAz: FLUSH + 6 };
/** How far out of his hole he stands in the end (his lengths). */
export const AHEAD = 92;

// WALLED IN: squatting, his door before him, its window at the height of his lantern.
const HOLE = E(30, -46, 0);
const SITS = (b: number): WpPose => ({ ...leans({ hip: E(-6, 0, -30), lean: 40, hipLean: 26, twist: -6, headUp: -6, breath: 2.4 * b, footL: E(12, 24, 7), footR: E(-6, -24, 7), outL: 30, outR: -30, ...IRONED, doorOut: E(20 + 0.6 * b, -5, 38 + 2.4 * b), shL: E(2, 0, 2 + b) }, 50, HOLE), within: 0.55 + 0.45 * b });
export const SITS_N = 24;
const sits = (f: number): WpPose => SITS(0.5 - 0.5 * Math.cos((TAU * f) / SITS_N));

// HE GETS UP: his back under the wall, the bars go up in their arch; out, bent under the vault, three steps; up.
export const HEAVES = 14, BURSTS = 28, RISES_N = 80;
const HEAVE: WpPose = { ...leans({ hip: E(-4, 0, -8), lean: 41, hipLean: 26, twist: -8, headUp: -10, breath: 2, footL: E(14, 24, 7), footR: E(-8, -24, 7), outL: 30, outR: -30, ...IRONED, doorOut: E(20, -5, 45), shL: E(2, 2, 6), shR: E(2, 0, 5) }, 56, HOLE), within: 1 };
const AHEAD_: V3 = E(1, 0.06, 0.04);
const PRESS: WpPose = { ...holds({ hip: E(-18, 0, -22), lean: 34, hipLean: 22, twist: -34, headUp: -8, breath: 3, footL: E(14, 24, 7), footR: E(-22, -24, 7), outL: 30, outR: -30, ...IRONED, doorOut: E(16, -5, 42), shL: E(0, 2, 6), shR: E(-6, 0, 2) }, E(-24, -44, 58), AHEAD_, 44), within: 1 };
// (THE STONE THROUGH THE WALL, all of him behind it; it carries him out)
const RAMS = holds({ hip: E(14, 0, -20), lean: 44, hipLean: 26, twist: 30, hipTwist: 12, headUp: 10, headTurn: -10, jaw: 1, footL: E(14, 24, 7), footR: foot(-24, -24, 52, 0, -20), toeR: 52, outL: 22, outR: -20, doorAz: FLUSH + 16, doorOut: E(6, 4, 20), shL: E(2, 4, 4), shR: E(12, -2, 2) }, E(62, -40, 60), E(1, -0.04, 0.02), 44);
const OUTS = holds({ hip: E(38, 0, -20), lean: 47, hipLean: 27, twist: 16, headUp: 12, headTurn: -8, jaw: 1, footL: E(68, 24, 15), toeL: 8, footR: foot(-8, -23, 46, 0, -24), toeR: 46, outL: 16, outR: -24, doorAz: 46, doorOut: E(6, 4, 14), shL: E(6, 4, 4), shR: E(10, -2, 3) }, E(80, -46, 58), E(0.97, -0.1, -0.1), 44);
const DOWN1 = holds({ hip: E(60, 6, -27), lean: 45, hipLean: 25, twist: 4, headUp: 6, headTurn: -8, jaw: 1, footL: E(72, 25, 7), outL: 20, footR: foot(24, -24, 50, 0, -24), toeR: 50, outR: -24, doorAz: 52, doorOut: E(2, 2, 4), shL: E(5, 4, 0), shR: E(8, -3, -2) }, E(94, -54, 50), E(0.86, -0.22, -0.36), 44);
const OVER = holds({ hip: E(76, 2, -18), lean: 36, hipLean: 20, twist: -2, headUp: 6, headTurn: -8, jaw: 1, footL: E(72, 25, 7), outL: 22, footR: E(62, -26, 15), outR: -28, doorAz: 40, shL: E(3, 6, 1), shR: E(5, -5, 2) }, E(104, -62, 66), E(0.5, -0.24, -0.82), 46);
const DOWN2 = leans({ hip: E(84, -4, -24), lean: 32, hipLean: 19, twist: -4, headUp: 4, headTurn: -8, jaw: 1, footL: foot(80, 25, 40, 0, 24), toeL: 40, outL: 24, footR: E(AHEAD - 16, -26, 7), outR: -34, doorAz: 34, shL: E(2, 7, 0), shR: E(5, -7, 2) }, 48, E(AHEAD + 20, -74, 24), norm(E(0.16, -0.06, -1)));
const DOWN3 = leans({ hip: E(AHEAD + 2, -3, -17), lean: 27, hipLean: 14, twist: -10, roll: -7, headUp: 2, headTurn: -6, jaw: 1, footL: E(AHEAD + 12, 25, 7), outL: 30, footR: E(AHEAD - 16, -26, 7), outR: -34, doorAz: 34, shL: E(2, 8, 0), shR: E(4, -9, -3) }, 48, E(AHEAD + 12, -74, 0));
const STOOD = leans({ hip: E(AHEAD, 0, -7), lean: 13, hipLean: 5, twist: 0, headUp: 10, headTurn: -6, breath: 3, footL: E(AHEAD + 12, 25, 7), footR: E(AHEAD - 16, -26, 7), outL: 30, outR: -34, doorAz: 30, shL: E(-1, 10, 6), shR: E(1, -9, 3) }, 54, E(AHEAD + 12, -74, 0));
/** HIS HAND COME OFF THE HAFT: open, a hand's breadth away from it (`near`); then at his breast. The hammer stands by itself. */
const freed = (p: WpPose, a: number, near = false): WpPose => ({ ...p, handR: near ? E(a + 22, -54, 84) : E(a + 26, -44, 78), openR: near ? 1 : 0.6, thumbR: norm(near ? E(0.5, -0.2, 0.8) : E(0.2, 0.3, 1)), handRWay: undefined, elbowR: E(0.1, -1, -0.5) });
const swung = (p: WpPose, o: Partial<WpPose>): WpPose => ({ ...p, ...o });
const stoodAt = (a: number): WpPose => stands({ hip: E(a, 0, -8), footL: E(a + 12, 25, 7), footR: E(a - 16, -26, 7) }, E(a + 12, -74, 0));
export const STEPS = [BURSTS + 9, BURSTS + 20, BURSTS + 30] as const;
const risesAt = (f: number): WpPose => risesBy()(f);
let rises_: ((f: number) => WpPose) | null = null;
const risesBy = (): ((f: number) => WpPose) => (rises_ ??= hand([[0, SITS(0), IO], [HEAVES - 7, HEAVE, OUT], [HEAVES, swung(HEAVE, { within: 0.8 }), IO], [BURSTS - 4, PRESS, IO], [BURSTS - 1, PRESS, IO], [BURSTS + 1, RAMS, IN], [BURSTS + 4, RAMS, IO], [STEPS[0] - 3, OUTS, IO], [STEPS[0], DOWN1, IN], [STEPS[0] + 6, OVER, IO], [STEPS[1], DOWN2, IN], [STEPS[1] + 5, swung(DOWN2, { footL: E(AHEAD + 2, 25, 15), toeL: 0 }), IO], [STEPS[2], DOWN3, IN], [STEPS[2] + 4, DOWN3, IO], [STEPS[2] + 8, freed(STOOD, AHEAD, true), OUT], [STEPS[2] + 14, freed(STOOD, AHEAD), IO], [RISES_N - 1, freed(stoodAt(AHEAD), AHEAD), IO]]));

// HIS OWN DOOR LOCKED. He stands where he has come to (AHEAD before the hole).
const HERE = PLACE;
function stands(q: Partial<Pv>, at: V3 = HERE): WpPose { return leans({ hip: E(0, 0, -8), lean: 13, hipLean: 6, twist: 2, headUp: 6, footL: E(12, 25, 7), footR: E(-16, -26, 7), outL: 30, outR: -34, doorAz: 30, shL: E(1, 9, 3), shR: E(1, -8, 3), ...q }, 54, at); }
/** (a blend turns his right thumb along his hammer: his hand is where the key's own poses say, turned as they say) */
const hand = (keys: readonly Key[]) => (f: number): WpPose => {
  const p = keyedW(keys)(f), i = Math.max(1, keys.findIndex((k) => f <= k[0])), [a, b] = [keys[i - 1], keys[i]], k = b[2](clamp01((f - a[0]) / (b[0] - a[0]))), A = a[1], B = b[1];
  const t = (P: WpPose): V3 => P.thumbR ?? P.haft, th = norm(lerp3(t(A), t(B), k)), ar = (P: WpPose): V3 => P.handR ?? P.grip, key = A.keyR && B.keyR ? norm(lerp3(A.keyR, B.keyR, k)) : k < 0.5 ? A.keyR : B.keyR;
  return { ...p, thumbR: th, ...(A.handR || B.handR ? { handR: lerp3(ar(A), ar(B), k), handRWay: th } : { handR: undefined, handRWay: undefined }), keyR: key };
};
/** The great key in his right hand: his fist `at`, its shaft the way `d`, its bow's bar the way `r`. */
const keyed_ = (p: WpPose, at: V3, d: V3, r: V3, elbow?: V3): WpPose => ({ ...p, handR: at, keyR: norm(d), thumbR: norm(r), handRWay: norm(r), ...(elbow ? { elbowR: elbow } : {}) });
/** ... in the lock of his own door, `far` still to go, turned `g` degrees. */
const inLock = (p: WpPose, far: number, g: number, sunk = 0): WpPose => {
  const s = prisonSolid({ ...p, handR: undefined, keyR: undefined }, PRISON_STAND), n = s.lockN, d = mul(n, -1), up = norm(sub(E(0, 0, 1), mul(d, d[2])));
  return { ...keyed_(p, add(s.lock, mul(n, GREAT_KEY - sunk + far)), d, turn(up, d, g), E(0.4, -1, -0.4)), keyIn: sunk > 0 ? sunk : 0 };
};
const ACROSS: Partial<Pv> = { doorAz: -90, doorOut: E(32, 15, 35) };
const OFF = freed(stands({ lean: 11 }), 0, true);
const REACH = keyed_(stands({ twist: -16, lean: 10, headUp: 2, headTurn: 16, shR: E(-4, -5, 9), doorAz: 20 }), E(-20, -22, 112), E(-0.35, 0.2, -1), E(0.2, 1, 0.1), E(0.5, -0.7, 0.8));
const HELD = keyed_(stands({ twist: -14, lean: 6, roll: 3, headUp: 10, headTurn: -16, shR: E(2, -10, 10), doorAz: -6, doorOut: E(8, 6, 8) }), E(14, -74, 122), E(0.1, -0.2, 1), E(0.42, 1, 0), E(0.1, -0.5, -0.9));
const AT = inLock(stands({ ...ACROSS, twist: 14, lean: 12, headUp: -4, headTurn: 22, shR: E(6, 0, 2) }), 9, 0);
const PUT = inLock(stands({ ...ACROSS, twist: 18, lean: 13, headUp: -6, headTurn: 24, shR: E(8, 2, 2) }), 0, 0, 14);
const STRAIN = inLock(stands({ ...ACROSS, hip: E(-2, 0, -12), twist: 24, lean: 19, headUp: -10, headTurn: 24, shR: E(10, 3, 6) }), 0, -9, 14);
const GAVE = inLock(stands({ ...ACROSS, hip: E(4, -2, -14), twist: 6, lean: 18, headUp: 2, headTurn: 12, shR: E(8, 0, -4), roll: -7 }), 0, -92, 14);
const LOOKS = inLock(stands({ ...ACROSS, hip: E(2, 0, -10), twist: 12, lean: 14, headUp: -8, headTurn: 16, shR: E(6, 1, 0) }), 0, -92, 14);
export const TAKES = 10, SHOWS = 17, PUTS = 36, GIVES = 47, LOCKS_N = 84;
const locksAt = hand([[0, freed(stands({}), 0), IO], [TAKES, REACH, IO], [SHOWS, HELD, OUT], [27, HELD, IO], [PUTS - 2, AT, IO], [PUTS, PUT, IN], [GIVES - 3, STRAIN, IO], [GIVES, GAVE, IN], [GIVES + 8, GAVE, IO], [GIVES + 20, LOOKS, IO], [LOCKS_N - 1, LOOKS, IO]]);
/** (what a blend of two poses leaves half way: the key in his hand from when his hand has it to when it has not) */
const locks = (f: number): WpPose => { const p = locksAt(f); return f < TAKES - 0.5 ? { ...p, keyR: undefined } : p; };

// THE KEY OFF AGAIN OVER HIS SHOULDER; THE STONE UP ONTO HIS SHOULDER, both hands: his fight's stand.
export const LIFT_OFF = 19, LIFTS_N = 46;
const BACKTO: WpPose = { ...OFF, ...{ hip: E(2, -4, -13), lean: 20, twist: -10 } };
const GRIPS = stands({ hip: E(4, -8, -20), lean: 29, hipLean: 17, twist: -20, roll: -9, headUp: 0, doorAz: 44, shR: E(5, -9, -3) });
const TIPS = holds({ hip: E(6, 6, -21), lean: 24, hipLean: 14, twist: -30, roll: 8, headUp: 0, footL: E(12, 25, 7), footR: E(-16, -26, 7), outL: 30, outR: -34, doorAz: 50, shR: E(5, -8, 0) }, E(18, -66, 66), E(0.42, -0.6, -0.7), 54);
const SIDE = holds({ hip: E(0, 9, -13), lean: 8, hipLean: 4, twist: -20, roll: 15, headUp: 2, footL: E(12, 25, 7), footR: E(-16, -26, 7), outL: 30, outR: -34, doorAz: 56, doorHang: E(0, 0.3, -1), shR: E(0, -9, 6) }, E(8, -72, 98), E(0.12, -0.96, 0.25), 50);
const TOP = holds({ hip: E(-4, 4, -4), lean: 1, hipLean: 0, twist: -8, roll: 6, headUp: 0, footL: E(12, 25, 7), footR: E(-14, -26, 7), outL: 32, outR: -34, doorAz: 40, shR: E(-1, -5, 9) }, E(10, -48, 112), E(-0.36, -0.36, 0.86), 54);
const LANDS: WpPose = { ...PRISON_STAND, hip: E(2, -3, -18), grip: add(PRISON_STAND.grip, E(1, -2, -9)), doorAz: 34 };
const liftsAt = hand([[0, LOOKS, IO], [6, HELD, OUT], [11, REACH, IO], [15, BACKTO, IO], [17, GRIPS, IO], [LIFT_OFF + 2, GRIPS, IO], [25, TIPS, IN], [28, SIDE, IO], [31, TOP, IO], [34, LANDS, IN], [36, LANDS, IO], [LIFTS_N - 1, PRISON_STAND, IO]]);
const lifts = (f: number): WpPose => { const p = liftsAt(f); return f > 11 ? { ...p, keyR: undefined } : p; };
const twos = (f: number): number => f - (f % 2);
/** (his elbows through a whole list, what hangs on him coming after; and then again what only a pose can say) */
const made = (n: number, fps: number, at: (f: number) => WpPose, o: { loop?: boolean } = {}): WpPose[] => whole(n, fps, at, o).map((p, f) => ({ ...p, within: at(f).within, keyR: at(f).keyR }));
const back = (from: number, to: number) => (f: number): number => YAW * (1 - smooth(clamp01((f - from) / (to - from))));
export const WE_MOVES: Record<string, WeMove> = {
  sits: { n: SITS_N, fps: 12, hold: twos, at: made(SITS_N, 12, sits, { loop: true }), yaw: () => YAW },
  rises: { n: RISES_N, fps: 30, hold: (f) => (f > BURSTS && f < STEPS[2] + 2 ? f : twos(f)), at: made(RISES_N, 30, risesAt), yaw: () => YAW },
  locks: { n: LOCKS_N, fps: 30, hold: (f) => (f < 4 || f >= 30 && f <= PUTS + 1 || f >= GIVES - 4 && f < GIVES + 3 ? f : twos(f)), at: made(LOCKS_N, 30, locks), yaw: () => YAW },
  lifts: { n: LIFTS_N, fps: 30, hold: (f) => (f > LIFT_OFF && f < 37 ? f : twos(f)), at: made(LIFTS_N, 30, lifts), yaw: back(12, 33) },
};
const at = (l: string, f: number): [WpPose, number] => [WE_MOVES[l].at[f], WE_MOVES[l].yaw(f)];
/** (for the look: a list and every so many of its pictures, `rises:4`) */
export const wePoses = (names: string): [string, WpPose, number][] => names.split(',').flatMap((n) => { const [l, step, from, to] = n.split(':'); return Array.from({ length: WE_MOVES[l].n }, (_, f) => f).filter((f) => f % Number(step ?? 6) === 0 && f >= Number(from ?? 0) && f <= Number(to ?? 1e3)).map((f) => [`${l} ${f}`, ...at(l, f)] as [string, WpPose, number]); });
export type { Fx, Key };
