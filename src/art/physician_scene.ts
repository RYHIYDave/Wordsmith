// THE PHYSICIAN'S ENTRANCE (floor 14), THE EXAMINATION, AS IT MOVES. What he does, list by list (his body and his things:
// art/physician_entrance.ts); when things happen; the eye's own play. Baked by tools/bake_physician_entrance.ts, played by
// godot/scripts/boss_cines/physician.gd. Nothing of the game imports this file.
//   idle    before you come: the cloth goes round the lens, slowly, twice; he holds it to the lamp and looks; again (LOOP, a loop)
//   look    you are here: half a round more, and the cloth stops; the lens held to the lamp once more; his beak comes round to you
//   raise   the cane hauled up; down in two pictures: the knock (KNOCK)
//   struck  held
//   lean    the lens brought up before his face, and he comes in at us
//   fold    the lens folded on its handle with a snap and into his coat; the cane up like a blade; his fight's own stand
import { PH_BODY, PH_REST, caneOf, physicianStand } from './physician';
import { CIRCLE, lensHere, paintAs, rapHand, sideOf } from './physician_entrance';
import type { Things } from './physician_entrance';
import type { EyeSay } from './physician_eye';
import type { Painted } from './kit';
import { bonesAt, elbowFor, lerp3, norm, solve } from './skeleton';
import type { Bones, Posed, V3 } from './skeleton';

const B = PH_BODY;
const R = PH_REST;
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl(v) ** 2 * (3 - 2 * cl(v));
type P = Partial<Bones>;
type Body = Pick<Bones, 'px' | 'pz' | 'yaw' | 'pitch' | 'bend' | 'twist' | 'faceUp' | 'faceTurn' | 'faceTilt'>;
/** A moment of his: his body, both hands from the floor under him, the cane's way (up from level), where each elbow points. */
interface Beat {
  readonly t: number;
  readonly b: Body;
  readonly l: V3;
  readonly r: V3;
  readonly el: number;
  readonly wl: V3;
  readonly wr: V3;
  readonly ease?: 'in' | 'out' | 'lin';
}
const BK = ['px', 'pz', 'yaw', 'pitch', 'bend', 'twist', 'faceUp', 'faceTurn', 'faceTilt'] as const;
const AZ = -20;
function poseOf(b: Beat): P {
  const p: P = { ...b.b, lhIn: 2, lhx: b.l[0], lhy: b.l[1], lhz: b.l[2], rhIn: 2, rhx: b.r[0], rhy: b.r[1], rhz: b.r[2], wAz: AZ, wEl: b.el };
  const q = { ...R, ...p } as Posed;
  const le = elbowFor(B, q, true, norm(b.wl));
  return { ...p, le, re: elbowFor(B, { ...q, le } as Posed, false, norm(b.wr)) };
}
function along(beats: readonly Beat[], t: number): Beat {
  if (t <= beats[0].t) return beats[0];
  let i = 0;
  while (i < beats.length - 2 && t > beats[i + 1].t) i++;
  const a = beats[i];
  const b = beats[i + 1];
  const k0 = cl((t - a.t) / (b.t - a.t));
  const k = b.ease === 'lin' ? k0 : b.ease === 'in' ? k0 ** 2.2 : b.ease === 'out' ? 1 - (1 - k0) ** 2.2 : sm(k0);
  const body = {} as Record<string, number>;
  for (const f of BK) body[f] = a.b[f] + (b.b[f] - a.b[f]) * k;
  return { t, b: body as unknown as Body, l: lerp3(a.l, b.l, k), r: lerp3(a.r, b.r, k), el: a.el + (b.el - a.el) * k, wl: lerp3(a.wl, b.wl, k), wr: lerp3(a.wr, b.wr, k) };
}
const body = (o: Partial<Body>): Body => ({ px: 0, pz: R.pz, yaw: 0, pitch: 0, bend: 0, twist: 0, faceUp: 0, faceTurn: 0, faceTilt: 0, ...o });
/** Where his hands are, from the floor, in a pose said from his shoulders. */
const handsOf = (b: Body, l: V3, r: V3): { l: V3; r: V3 } => {
  const s = solve(B, { ...R, ...b, lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2] } as Posed);
  return { l: s.handL, r: s.handR };
};
const beat = (t: number, b: Partial<Body>, l: V3, r: V3, el: number, more: Partial<Beat> = {}): Beat => {
  const bd = body(b);
  return { t, b: bd, ...handsOf(bd, l, r), el, wl: [0.1, 0.8, -0.7], wr: [-0.1, -0.8, -0.75], ...more };
};
const EYE = sideOf().eye;

// =============================================================================================
// THE LENS WIPED, AND LOOKED THROUGH

const UP: Partial<Body> = { px: -1, pz: R.pz + 0.6, twist: 12, faceUp: 26, faceTurn: -4 };
const L_UP: V3 = [29, -1, 7];
/** The cloth at `turn` round the glass (0: at its top), pressed on it, or lifted off it by `off`. */
function wiping(t: number, turn: number, sway: number): Beat {
  const a = beat(t, { ...UP, px: -1 + 0.5 * sway, twist: 12 + 2 * sway, faceTilt: 3 * sway }, L_UP, [22, 4, 12], 0);
  const L = lensHere(solve(B, { ...R, ...poseOf(a) } as Posed), EYE);
  const g = Math.PI / 2 - turn * Math.PI * 2;
  const at = (k: number): number => L.c[k] + L.n[k] * 2.2 + (L.u[k] * Math.cos(g) + L.v[k] * Math.sin(g) * 0.8 - L.v[k] * 0.35) * CIRCLE;
  return { ...a, r: [at(0), at(1), at(2)] };
}
/** Looking through it at the lamp: the cloth hand drawn back, high at his breast (never at his hip), his head laid over. */
const lookThrough = (t: number, tilt: number): Beat => beat(t, { ...UP, px: -2.5, bend: -4, faceUp: 30, faceTilt: tilt }, [29.5, -1, 9.5], [14, 1, 3], 0, { wr: [0, -0.7, -0.75] });
export const LOOP = 4;
const ROUNDS = 2.2;
function idleAt(t: number): Beat {
  const w = (s: number): Beat => wiping(s, 0.44 + (s / ROUNDS) * 2, Math.sin((s / ROUNDS) * Math.PI * 4));
  if (t < ROUNDS) return w(t);
  const from = w(ROUNDS);
  return along([from, { ...lookThrough(ROUNDS + 0.5, -7) }, { ...lookThrough(ROUNDS + 1.2, 9) }, { ...w(0), t: LOOP }], t);
}
export const LOOK = 1.5;
/** When the cloth stops. */
export const STOPS = 0.6;
function lookAt(t: number): Beat {
  const w = (s: number): Beat => wiping(s, 0.44 + (1 - (1 - cl(s / STOPS)) ** 1.6) * 0.62, 0);
  if (t < STOPS + 0.24) return w(t);
  const e = lookThrough(LOOK - 0.3, 4);
  return along([w(STOPS + 0.24), e, { ...e, t: LOOK, b: { ...e.b, faceTurn: -30, faceUp: 14, faceTilt: -10 } }], t);
}

// =============================================================================================
// THE KNOCK; HE COMES IN AT US

/** The cane up, from the first of `raise` to the strike; the knock itself. */
export const KNOCK = 0.5;
const L_RAP: V3 = [22, 7, -8];
const RAPPED: Partial<Body> = { px: 2.5, pz: R.pz - 3.8, pitch: 6, bend: 9, twist: -6, faceUp: 6, faceTurn: -20, faceTilt: -4 };
const EL_RAP = -82;
/** The hand as low as sets the ferrule on the boards. */
const R_RAP: V3 = rapHand((z) => poseOf(beat(0, RAPPED, L_RAP, [17.5, -5, z], EL_RAP)), [17.5, -5]);
const WR: V3 = [-0.3, -0.8, -0.4];
const DOWN = beat(KNOCK, RAPPED, L_RAP, R_RAP, EL_RAP, { wr: WR, ease: 'lin' });
const HIGH: Partial<Body> = { px: -1.5, pz: R.pz + 1.4, pitch: -4, bend: -7, twist: -4, faceUp: 14, faceTurn: -12 };
const raise: readonly Beat[] = [
  beat(0, { ...HIGH, px: 0, pz: R.pz, bend: -1, pitch: 0 }, L_RAP, [16, -6, 2], -78, { wr: WR }),
  beat(0.3, HIGH, L_RAP, [17, -6, 13], -76, { wr: WR, ease: 'out' }),
  beat(KNOCK - 2 / 30, { ...HIGH, pz: R.pz + 1.7 }, L_RAP, [16.5, -6, 15], -76, { wr: WR, ease: 'lin' }),
  DOWN,
];
export const LEAN = 0.5;
const lean: readonly Beat[] = [
  { ...DOWN, t: 0 },
  beat(LEAN, { px: 5, pz: R.pz - 3, yaw: -16, pitch: 10, bend: 15, twist: -30, faceUp: 2, faceTurn: -78, faceTilt: 0 }, [15, -19, 1], [18, -8, -22], EL_RAP, { r: DOWN.r, wl: [0.5, 0.5, -0.8], wr: WR, ease: 'in' }),
];

// =============================================================================================
// FOLDED AWAY; THE CANE UP LIKE A BLADE; HIS STAND

export const FOLD = 1.5;
/** The lens shut on its handle (SNAP: with a snap), in his coat at COAT (his syringe out of it), the cane up at BLADE, his stand at FOLD. */
export const SNAP = 0.3;
const COAT = 0.62;
export const BLADE = 0.78;
const STAND = bonesAt(physicianStand().keys, R, 0);
const standS = solve(B, STAND);
const sb = {} as Record<string, number>;
for (const f of BK) sb[f] = STAND[f];
const LAST: Beat = { t: FOLD, b: sb as unknown as Body, l: standS.handL, r: standS.handR, el: R.wEl, wl: [-0.2, 0.75, -0.6], wr: [-0.4, -0.75, -0.5] };
const TALL: Partial<Body> = { px: 0, pz: R.pz + 0.8, pitch: -2, bend: -4, twist: -4, faceUp: 6, faceTurn: 0 };
// (the cane goes up and comes down past level with his hand at his shoulder, never at his waist)
const fold: readonly Beat[] = [
  beat(0, { ...TALL, px: 1.5, pz: R.pz - 2.4, bend: 6 }, [21, 6, -4], [17, -6, -20], EL_RAP, { r: DOWN.r, wr: WR }),
  beat(SNAP, { ...TALL, px: 1.5, pz: R.pz - 2, bend: 5 }, [20, 6, -5], [17, -6, -19], EL_RAP, { r: DOWN.r, wr: WR, ease: 'lin' }),
  beat(COAT, TALL, [7.5, 0, -9], [15, -7, 2], -72, { wl: [-0.3, 0.9, -0.2], wr: [-0.1, -0.85, -0.5] }),
  beat(BLADE, TALL, [8, 1, -10], [16, -7, 4], 80, { wr: [0, -0.9, -0.5], ease: 'lin' }),
  beat(BLADE + 0.26, TALL, [9.5, 2, -13], [16, -7, 4.5], 83, { wr: [0, -0.9, -0.5] }),
  beat(BLADE + 0.42, TALL, [10, 2.4, -15], [16, -7, 3], -66, { wr: [-0.2, -0.85, -0.5], ease: 'in' }),
  LAST,
];

// =============================================================================================

export type List = 'idle' | 'wipe' | 'look' | 'raise' | 'struck' | 'lean' | 'fold';
export const LISTS: readonly { name: List; fps: number; long: number }[] = [
  { name: 'idle', fps: 12, long: LOOP },
  // (the same, by a name the stage does not wait for the end of: boss_cines/physician.gd)
  { name: 'wipe', fps: 12, long: LOOP },
  { name: 'look', fps: 15, long: LOOK },
  { name: 'raise', fps: 30, long: KNOCK },
  { name: 'struck', fps: 10, long: 0.1 },
  { name: 'lean', fps: 20, long: LEAN },
  { name: 'fold', fps: 24, long: FOLD },
];
/** Him `t` seconds into a list: his pose, and what is in his hands. */
export function himAt(list: List, t: number): { pose: P; things: Things } {
  const cloth: Things = { lens: 1, fold: 0, cloth: true, cane: 'arm', syringe: false };
  const rapping: Things = { lens: 0.4, fold: 0, cloth: false, cane: 'hand', syringe: false };
  switch (list) {
    case 'idle':
    case 'wipe':
      return { pose: poseOf(idleAt(t)), things: cloth };
    case 'look':
      return { pose: poseOf(lookAt(t)), things: cloth };
    case 'raise':
      return { pose: poseOf(along(raise, t)), things: rapping };
    case 'struck':
      return { pose: poseOf(DOWN), things: rapping };
    case 'lean':
      return { pose: poseOf(along(lean, t)), things: { ...rapping, lens: 0.6 } };
    case 'fold':
      return { pose: poseOf(along(fold, t)), things: { lens: t < COAT ? 0.4 : null, fold: cl((t - SNAP + 0.1) / 0.1), cloth: false, cane: 'hand', syringe: t >= COAT } };
  }
}
export const paintHim = (list: List, t: number): Painted => paintAs(himAt(list, t));
/** Where the ferrule is, for the test: on the boards at the knock. */
export const ferruleAt = (list: List, t: number): V3 => caneOf(solve(B, { ...R, ...himAt(list, t).pose } as Posed)).tip;

// =============================================================================================
// THE EYE: it wanders, finds us, its pupil closes to a point; one slow blink

export const EYES = 1.75;
const keyed = (K: readonly (readonly [number, number])[], t: number): number => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * sm((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return K[K.length - 1][1];
};
/** When it finds us. */
export const FOUND = 0.62;
export function eyeAt(t: number): EyeSay {
  // (it goes as an eye does: held, then across in a blink's tenth)
  const x = keyed([[0, -0.3], [0.2, -0.3], [0.27, 0.27], [0.5, 0.27], [FOUND - 0.05, 0], [9, 0]], t);
  const y = keyed([[0, 0.14], [0.2, 0.14], [0.27, -0.08], [0.5, -0.08], [FOUND - 0.05, 0]], t);
  return { look: [x, y], pupil: keyed([[0, 1.15], [FOUND, 1.15], [FOUND + 0.26, 0.42], [9, 0.42]], t), open: keyed([[0, 1], [1.02, 1], [1.24, 0], [1.3, 0], [1.56, 1]], t) };
}
