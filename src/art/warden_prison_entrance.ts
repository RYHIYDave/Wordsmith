// THE WARDEN COMES IN (floor 1): his moves in his entrance (godot/scripts/boss_cines/warden_anew.gd), 30 a second, painted by art/warden_prison.ts as he
// is in his fight: the same body, the same size. What looks like a lit cell in the wall is he.
//   sits   walled in, bent double in the hole, his own cell door before him and his lantern burning behind its bars; he breathes (a round)
//   rises  the bars go up in their arch; he comes out through the wall, horns first, the hammer set down before him; up, and round to us
//   locks  the great key drawn over his shoulder off his back, held up; into his own door's lock; it does not want to; it gives (GIVES); put back
//   lifts  the stone up off the floor and onto his shoulder: his fight's own stand
// Each picture has the way he is turned (`yaw`): out of the wall to the lower right (45), and round to us (0).
import type { V3 } from './skeleton';
import { add, lerp3, mul, norm, sub } from './skeleton';
import { GREAT_KEY, prisonSolid } from './warden_prison';
import type { Fx, WpPose } from './warden_prison';
import { BODY, PRISON_STAND, foot } from './warden_prison_poses';
import type { Pv } from './warden_prison_poses';
import { LIFTED, WP_MOVES, keyedW, whole } from './warden_prison_moves';
import type { Key } from './warden_prison_moves';
import { E, TAU, clamp01, smooth } from './warden2_moves';
import { turn } from './warden_anew';

export interface WeMove { n: number; fps: number; hold?: (f: number) => number; at: WpPose[]; yaw: (f: number) => number }
type Ease = (k: number) => number;
const IN: Ease = (k) => k * k, OUT: Ease = (k) => 1 - (1 - k) * (1 - k), IO: Ease = smooth;

// THE HAMMER SET DOWN: the stone on the floor to his right and before him, the beam up out of it, his right hand round its end, the thumb up.
const UP: V3 = norm(E(-0.12, 0.06, 1)), STONE = 21, PLACE = E(18, -60, 0);
/** With the stone standing at `at`, his right hand `h` up the beam from the stone's middle (or off it: `hand`). */
const leans = (q: Partial<Pv>, h = 60, at: V3 = PLACE, way: V3 = UP): WpPose => {
  const { th: _t, az: _a, ...rest } = { ...BODY, ...q } as Pv, w = norm(way), haft = mul(w, -1);
  const strike = norm(sub(E(1, -0.4, 0), mul(haft, haft[0] - 0.4 * haft[1])));
  return { ...rest, haft, strike, grip: add(E(at[0], at[1], STONE + at[2]), mul(w, h)), gripR: 64 - h, two: 0, thumbR: w, heat: 0.2 } as unknown as WpPose;
};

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
const PRESS: WpPose = { ...leans({ hip: E(-14, 0, -22), lean: 44, hipLean: 26, twist: 8, headUp: -12, breath: 3, footL: E(14, 24, 7), footR: E(-12, -24, 7), outL: 30, outR: -30, ...IRONED, doorOut: E(16, -5, 42), shL: E(0, 2, 6), shR: E(0, 0, 6) }, 56, HOLE), within: 1 };
const OUTS = leans({ hip: E(34, 0, -20), lean: 48, hipLean: 27, twist: -22, headUp: 12, headTurn: -8, jaw: 1, footL: E(66, 24, 15), toeL: 8, footR: foot(-8, -23, 46, 0, -24), toeR: 46, outL: 16, outR: -24, doorAz: 46, doorOut: E(6, 4, 14), shL: E(6, 4, 4), shR: E(8, -2, 6) }, 60, E(66, -52, 18));
const DOWN1 = leans({ hip: E(60, 6, -27), lean: 45, hipLean: 25, twist: -10, headUp: 6, headTurn: -8, jaw: 1, footL: E(72, 25, 7), outL: 20, footR: foot(24, -24, 50, 0, -24), toeR: 50, outR: -24, doorAz: 52, doorOut: E(2, 2, 4), shL: E(5, 4, 0), shR: E(8, -3, 3) }, 60, E(92, -56, 10));
const OVER = leans({ hip: E(76, 2, -18), lean: 38, hipLean: 20, twist: 6, headUp: 6, headTurn: -8, jaw: 1, footL: E(72, 25, 7), outL: 22, footR: E(62, -26, 15), outR: -28, doorAz: 40, shL: E(3, 6, 1), shR: E(5, -4, 5) }, 61, E(AHEAD + 14, -60, 9));
const DOWN2 = leans({ hip: E(84, -4, -24), lean: 36, hipLean: 19, twist: 8, headUp: 4, headTurn: -8, jaw: 1, footL: foot(80, 25, 40, 0, 24), toeL: 40, outL: 24, footR: E(AHEAD - 16, -26, 7), outR: -34, doorAz: 34, shL: E(2, 7, 0), shR: E(6, -5, 1) }, 61, E(AHEAD + 18, -60, 0));
const DOWN3 = leans({ hip: E(AHEAD + 2, 2, -16), lean: 30, hipLean: 14, twist: 4, headUp: 2, headTurn: -6, jaw: 1, footL: E(AHEAD + 12, 25, 7), outL: 30, footR: E(AHEAD - 16, -26, 7), outR: -34, doorAz: 34, shL: E(2, 8, 0), shR: E(4, -6, 1) }, 62, E(AHEAD + 18, -60, 0));
const STOOD = leans({ hip: E(AHEAD, 0, -4), lean: 9, hipLean: 4, twist: 4, headUp: 14, headTurn: -6, breath: 3, footL: E(AHEAD + 12, 25, 7), footR: E(AHEAD - 16, -26, 7), outL: 30, outR: -34, doorAz: 30, shL: E(-1, 10, 6), shR: E(1, -7, 6) }, 62, E(AHEAD + 18, -60, 0));
const swung = (p: WpPose, o: Partial<WpPose>): WpPose => ({ ...p, ...o });
const stoodAt = (a: number): WpPose => stands({ hip: E(a, 0, -8), footL: E(a + 12, 25, 7), footR: E(a - 16, -26, 7) }, E(a + 18, -60, 0));
export const STEPS = [BURSTS + 9, BURSTS + 20, BURSTS + 30] as const;
const risesAt = keyedW([[0, SITS(0), IO], [HEAVES - 7, HEAVE, OUT], [HEAVES, swung(HEAVE, { within: 0.8 }), IO], [BURSTS - 4, PRESS, IO], [BURSTS, PRESS, IO], [BURSTS + 5, OUTS, IN], [STEPS[0], DOWN1, IN], [STEPS[0] + 6, OVER, IO], [STEPS[1], DOWN2, IN], [STEPS[1] + 5, swung(DOWN2, { footL: E(AHEAD + 2, 25, 15), toeL: 0 }), IO], [STEPS[2], DOWN3, IN], [STEPS[2] + 13, STOOD, IO], [RISES_N - 1, stoodAt(AHEAD), IO]]);

// HIS OWN DOOR LOCKED. He stands where he has come to (AHEAD before the hole).
const HERE = E(18, -60, 0);
function stands(q: Partial<Pv>, at: V3 = HERE): WpPose { return leans({ hip: E(0, 0, -8), lean: 15, hipLean: 6, twist: 4, headUp: 6, footL: E(12, 25, 7), footR: E(-16, -26, 7), outL: 30, outR: -34, doorAz: 30, shL: E(1, 9, 3), shR: E(3, -7, 3), ...q }, 62, at); }
/** (a blend turns his right thumb along his hammer: his hand is where the key's own poses say, turned as they say) */
const hand = (keys: readonly Key[]) => (f: number): WpPose => {
  const p = keyedW(keys)(f), i = Math.max(1, keys.findIndex((k) => f <= k[0])), [a, b] = [keys[i - 1], keys[i]], k = b[2](clamp01((f - a[0]) / (b[0] - a[0]))), A = a[1], B = b[1];
  const t = (P: WpPose): V3 => P.thumbR ?? mul(P.haft, -1), th = norm(lerp3(t(A), t(B), k)), ar = (P: WpPose): V3 => P.handR ?? P.grip, key = A.keyR && B.keyR ? norm(lerp3(A.keyR, B.keyR, k)) : k < 0.5 ? A.keyR : B.keyR;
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
const REACH = keyed_(stands({ twist: -16, lean: 10, headUp: 2, headTurn: 16, shR: E(-4, -5, 9), doorAz: 20 }), E(-20, -22, 112), E(-0.35, 0.2, -1), E(0.2, 1, 0.1), E(0.5, -0.7, 0.8));
const HELD = keyed_(stands({ twist: 8, lean: 9, headUp: 8, headTurn: -4, shR: E(5, -6, 8), doorAz: -30, doorOut: E(12, 6, 12) }), E(32, -26, 108), E(0.05, -0.12, 1), E(0.3, 1, 0), E(0.2, -1, -0.5));
const AT = inLock(stands({ ...ACROSS, twist: 14, lean: 12, headUp: -4, headTurn: 22, shR: E(6, 0, 2) }), 9, 0);
const PUT = inLock(stands({ ...ACROSS, twist: 18, lean: 13, headUp: -6, headTurn: 24, shR: E(8, 2, 2) }), 0, 0, 14);
const STRAIN = inLock(stands({ ...ACROSS, hip: E(-2, 0, -12), twist: 24, lean: 19, headUp: -10, headTurn: 24, shR: E(10, 3, 6) }), 0, -9, 14);
const GAVE = inLock(stands({ ...ACROSS, hip: E(4, -2, -14), twist: 6, lean: 18, headUp: 2, headTurn: 12, shR: E(8, 0, -4), roll: -7 }), 0, -92, 14);
const LOOKS = inLock(stands({ ...ACROSS, hip: E(2, 0, -10), twist: 12, lean: 14, headUp: -8, headTurn: 16, shR: E(6, 1, 0) }), 0, -92, 14);
export const TAKES = 9, SHOWS = 17, PUTS = 33, GIVES = 47, LOCKS_N = 84;
const locksAt = hand([[0, stands({}), IO], [TAKES, REACH, IO], [SHOWS, HELD, OUT], [24, HELD, IO], [30, AT, IO], [PUTS, PUT, IN], [GIVES - 3, STRAIN, IO], [GIVES, GAVE, IN], [GIVES + 8, GAVE, IO], [GIVES + 20, LOOKS, IO], [LOCKS_N - 1, LOOKS, IO]]);
/** (what a blend of two poses leaves half way: the key in his hand from when his hand has it to when it has not) */
const locks = (f: number): WpPose => { const p = locksAt(f); return f < TAKES - 0.5 ? { ...p, keyR: undefined } : p; };

// THE KEY OFF AGAIN OVER HIS SHOULDER; THE STONE UP ONTO HIS SHOULDER, both hands: his fight's stand.
export const LIFT_OFF = 22, LIFTS_N = 46;
const GRIPS = stands({ hip: E(6, -6, -19), lean: 32, hipLean: 18, twist: -14, headUp: -2, doorAz: 44, shR: E(4, -8, 0) });
const HOISTS: WpPose = { ...LIFTED, heat: 0.2 };
const liftsAt = hand([[0, LOOKS, IO], [6, HELD, OUT], [12, REACH, IO], [18, GRIPS, IO], [LIFT_OFF, GRIPS, IO], [LIFT_OFF + 9, HOISTS, IO], [LIFTS_N - 1, PRISON_STAND, IO]]);
const lifts = (f: number): WpPose => { const p = liftsAt(f); return f > 12 ? { ...p, keyR: undefined } : p; };
const twos = (f: number): number => f - (f % 2);
/** (his elbows through a whole list, what hangs on him coming after; and then again what only a pose can say) */
const made = (n: number, fps: number, at: (f: number) => WpPose, o: { loop?: boolean } = {}): WpPose[] => whole(n, fps, at, o).map((p, f) => ({ ...p, within: at(f).within, keyR: at(f).keyR }));
const back = (from: number, to: number) => (f: number): number => YAW * (1 - smooth(clamp01((f - from) / (to - from))));
export const WE_MOVES: Record<string, WeMove> = {
  sits: { n: SITS_N, fps: 12, hold: twos, at: made(SITS_N, 12, sits, { loop: true }), yaw: () => YAW },
  rises: { n: RISES_N, fps: 30, hold: (f) => (f > BURSTS && f < STEPS[2] + 2 ? f : twos(f)), at: made(RISES_N, 30, risesAt), yaw: () => YAW },
  locks: { n: LOCKS_N, fps: 30, hold: (f) => (f >= 28 && f <= PUTS + 1 || f >= GIVES - 4 && f < GIVES + 3 ? f : twos(f)), at: made(LOCKS_N, 30, locks), yaw: () => YAW },
  lifts: { n: LIFTS_N, fps: 30, hold: twos, at: made(LIFTS_N, 30, lifts), yaw: back(12, 34) },
};
const at = (l: string, f: number): [WpPose, number] => [WE_MOVES[l].at[f], WE_MOVES[l].yaw(f)];
/** (for the look: a list and every so many of its pictures, `rises:4`) */
export const wePoses = (names: string): [string, WpPose, number][] => names.split(',').flatMap((n) => { const [l, step, from, to] = n.split(':'); return Array.from({ length: WE_MOVES[l].n }, (_, f) => f).filter((f) => f % Number(step ?? 6) === 0 && f >= Number(from ?? 0) && f <= Number(to ?? 1e3)).map((f) => [`${l} ${f}`, ...at(l, f)] as [string, WpPose, number]); });
export type { Fx, Key };
