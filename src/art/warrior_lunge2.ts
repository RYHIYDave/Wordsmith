// THE WARRIOR'S NEW SWIPE+HOLD MOVE, THE LUNGE (his card "Build the six new swipe+hold moves"; his words, 13 Dec 2026: “lunge for the
// warrior where you stand in place with the sword couched charging then shooting forward in a lunge”, and “you can just called the
// sword one LUNGE”; the doc "Swipe+hold moves: a proposal"). His pictures for it, on his own bones (moves3.ts KNIGHT_BODY), from his
// rear stance (warrior_up_moves.ts WU_REST), by his rulebook (every list 30 a second, keys eased, alive when still, the blow by
// Movement 9: a big wind-up HELD, the strike quick, a big wind-down; a foot down stays where it is):
//   THE COUCH (WU_COUCH3): from his guard he sinks into a low, wide stance, his weight on the back leg, and draws the great sword
//     back to his right hip, its point turned forward along the way he aims, his left hand laid along the blade to guide it (how a
//     knight couches a lance, a sword set for a thrust); then HELD, alive: breathing, his weight settling, the point trembling as he
//     gathers (looped from COUCH_IN).
//   THE DRIVE (WU_DRIVE3): he shoots forward off the back foot, the whole of him behind the point, arms and blade driven out straight
//     before him, low, his back leg trailing (the game carries him, its pictures by how far through he is: DRIVE_SPAN), then the
//     skid to a stop, the point held out a beat, and the wind-down back into his guard.
import { KNIGHT_BODY } from './moves3';
import type { Move3 } from './moves3';
import { WU_REST, onToes } from './warrior_up_moves';
import type { Bones, Key3 } from './skeleton';

const FR = 1 / 30;
const R = WU_REST;

/** How long he takes to settle into the couch; the loop held after it. */
export const COUCH_IN = 8 * FR;
export const COUCH_LOOP = 30 * FR;
/** The drive: how long its flight's pictures span (the game plays them by how far through the flight he is), then its end. */
export const DRIVE_SPAN = 8 * FR;
export const DRIVE_END = 22 * FR;

/** THE COUCH: low and wide, the sword at his right hip, its point forward, the left hand along the blade. */
const COUCHED: Partial<Bones> = {
  px: -3.5,
  pz: -9,
  yaw: -34,
  pitch: 10,
  twist: -18,
  bend: 12,
  faceUp: 2,
  faceTurn: 0,
  // (his right hand at his hip, gripping low; his left along the blade toward its point)
  rhIn: 1,
  rhx: -3,
  rhy: -2.5,
  rhz: -17,
  re: 18,
  lhIn: 3,
  lhx: 7,
  lhy: 0,
  lhz: 0,
  le: 22,
  // (the point forward and a little up, along his aim)
  wAz: 2,
  wEl: 4,
  wRoll: 0,
  // (a wide stance: the front foot well forward, the back one far behind, up on its toes, both knees bent)
  lfx: 22,
  lfy: 1.5,
  lft: 8,
  rfx: -22,
  rfy: -3,
  rfp: 30,
  rfz: onToes(30),
  rft: -30,
  lk: 12,
  rk: -28,
};

function couchKeys(): Key3[] {
  const breath = (k: number): Partial<Bones> => ({ ...COUCHED, pz: COUCHED.pz! - 0.7 * k, bend: COUCHED.bend! + 1.5 * k, px: COUCHED.px! - 0.4 * k, wEl: COUCHED.wEl! + 1.2 * k, rhz: COUCHED.rhz! - 0.6 * k });
  return [
    { at: 0, pose: {} },
    // (sinking, the sword swinging forward round his hip as he goes down)
    { at: 4 * FR, pose: { ...COUCHED, pz: -6, wAz: -60, wEl: -12, rhz: -14, px: -1.5 }, ease: 'in' },
    { at: COUCH_IN, pose: COUCHED, ease: 'out' },
    // HELD, ALIVE: breathing in and out, the point trembling
    { at: COUCH_IN + COUCH_LOOP * 0.5, pose: breath(1), ease: 'io' },
    { at: COUCH_IN + COUCH_LOOP, pose: COUCHED, ease: 'io' },
  ];
}
export const WU_COUCH3: Move3 = { name: 'The Lunge: couched, gathering', held: 'greatsword', build: KNIGHT_BODY, rest: R, motion: { keys: couchKeys(), loop: COUCH_IN } };

/** THE DRIVE: the whole of him behind the point, driven out straight and low, the back leg trailing. */
const DRIVEN: Partial<Bones> = {
  px: 6,
  pz: -7,
  yaw: -12,
  pitch: 34,
  twist: -6,
  bend: 6,
  faceUp: 22,
  rhIn: 1,
  rhx: 15,
  rhy: 1,
  rhz: -6,
  re: -6,
  lhIn: 3,
  lhx: 5,
  lhy: 0,
  lhz: 0,
  le: 6,
  wAz: 0,
  wEl: -3,
  wRoll: 0,
  lfx: 20,
  lfy: 1,
  lfz: 2,
  lfp: 10,
  lft: 4,
  rfx: -26,
  rfy: -2,
  rfz: 7,
  rfp: 64,
  rft: -10,
  lk: 22,
  rk: -6,
};
function driveKeys(): Key3[] {
  const held: Partial<Bones> = { ...DRIVEN, px: 7.5, pz: -9.5, pitch: 30, lfx: 22, lfz: 0, lfp: 0, rfx: -22, rfz: onToes(40), rfp: 40 };
  return [
    // (off the back foot: the point first, the body after it)
    { at: 0, pose: { ...COUCHED, rhx: 2, wAz: 0, wEl: 0 } },
    { at: 2 * FR, pose: DRIVEN, ease: 'in' },
    { at: DRIVE_SPAN, pose: { ...DRIVEN, px: 7, pz: -7.5 }, ease: 'lin' },
    // (the skid: his front foot down, low, the point held out a beat)
    { at: DRIVE_SPAN + 4 * FR, pose: held, ease: 'out' },
    { at: DRIVE_SPAN + 9 * FR, pose: { ...held, pz: -9, rhx: 14 }, ease: 'io' },
    // (the wind-down: drawn back round into his guard)
    { at: DRIVE_SPAN + 15 * FR, pose: { ...R, pz: -5, px: 1.5, yaw: -30, twist: -22, wAz: -110, wEl: -24, rhIn: 1, rhx: 2, rhy: -6, rhz: -12 }, ease: 'in' },
    { at: DRIVE_SPAN + DRIVE_END, pose: {}, ease: 'out' },
  ];
}
export const WU_DRIVE3: Move3 = { name: 'The Lunge: the drive', held: 'greatsword', build: KNIGHT_BODY, rest: R, motion: { keys: driveKeys(), hit: 2 * FR } };
