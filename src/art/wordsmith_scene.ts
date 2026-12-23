// THE WARPED WORDSMITH'S ENTRANCE: the poses of its moments (art/wordsmith_entrance.ts paints them).
import { BOAR_STAND, STOMP, boarSoles, headAt, stompPoseAt } from './endless_boss';
import type { BoarPose } from './endless_boss';
import { anvilOf } from './wordsmith_entrance';
import type { Work } from './wordsmith_entrance';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

/** Half the word's height, as it stands on the anvil. */
export const WORD = 7;
/** ... and how high it stands under the third blow. */
export const SQUASHED = 9.5;
/** The boar while the iron rings over its neck: its head low, its ears laid flat, holding still. */
const COWED: BoarPose = { ...BOAR_STAND, low: 16, look: 0, flap: 0, breath: 0.6, pulse: 0.25, lift: [0, 0, 0, 0] };

/** Where the word is: on the anvil, on its edge, its broad side to us. */
export function wordAt(w: Work): V3 {
  if (w.jaws && w.him.prop === 7) return w.jaws;
  const a = anvilOf(w.boar);
  return add(a.at, mul(a.u, WORD));
}

/** THE THIRD BLOW, as it lands: up off his seat, his whole back thrown over the iron, the hammer's head square on the word. */
export function third(): Work {
  const boar = { ...COWED, z: -2.2 };
  const a = anvilOf(boar);
  const top = add(a.at, [0, 0, SQUASHED + 7.2]);
  return {
    boar,
    up: [-12, 9],
    him: { pitch: 24, bend: 22, twist: 34, hunch: 16, faceTurn: 8, faceUp: 0, faceTilt: 0, re: -38, le: -20 },
    fist: add(top, [-12, -10, 3]),
    haft: [12, 10, -3],
    face: [-0.2, 0, -1],
    tongs: [9, 15, 68],
    jaws: add(a.at, [-2.5, 5.5, 5]),
  };
}

/** AT WORK, HIS BACK TO US: hunched over the iron, the hammer lifted a little way for a slow tap, his elbows out. */
export function atWork(): Work {
  const boar = { ...BOAR_STAND, low: 8, breath: 0.4, pulse: 0.1, lift: [0, 0, 0, 0] as const };
  const a = anvilOf(boar);
  return {
    boar,
    eyes: [0, 0],
    up: [0, 1],
    him: { pitch: 8, bend: 16, twist: 6, hunch: 20, faceTurn: 0, faceUp: -24, faceTilt: 0, re: -45, le: -40 },
    fist: add(a.at, [-9, -13, 17]),
    haft: [8, 11, 7],
    face: [0.4, 0.3, -1],
    tongs: [12, 15, 71],
    jaws: add(a.at, [-1, 2, 1.5]),
  };
}

/** THE TONGS HELD OUT FOR IT, open, behind him: he does not look round. */
export function reach(): Work {
  const w = atWork();
  return { ...w, him: { ...w.him, twist: 34, bend: 6, faceTurn: 8, faceUp: -12, le: 10, side: -8 }, up: [0, 2], tongs: [-9, 27, 80], jaws: [-20, 45, 86], open: 1 };
}

/** Where on the boar's brow the word goes, and the plate's own ways there: down its face, and to its left. */
export function browOf(boar: BoarPose): { at: V3; down: V3; left: V3 } {
  const H = headAt(boar);
  return { at: H.at(10, 0, 3.4), down: add(mul(H.f, 0.85), mul(H.u, -0.53)), left: H.l };
}
/** Its left eye, which these pictures see; and the floor between its forefeet. */
export const eyeOf = (boar: BoarPose): V3 => headAt(boar).at(8.8, 5, -1);
export function forefeet(boar: BoarPose): V3 {
  const [a, b] = boarSoles(boar);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
}
/** THE BRAND: right down over its neck, all his weight on the tongs. */
export function brand(): Work {
  const boar = { ...COWED, low: 12, z: -1.5, flap: 0.3, pulse: 0.5 };
  const b = browOf(boar);
  return {
    boar,
    eyes: [0, 1],
    up: [6, 9],
    him: { pitch: 38, bend: 34, twist: -26, hunch: 16, faceTurn: 4, faceUp: -14, faceTilt: 0, le: 20, re: -30 },
    // (the hammer let hang down the boar's far side, at the end of his arm)
    fist: [0, -20, 60],
    haft: [0.1, -0.1, -1],
    face: [1, 0, 0],
    tongs: [b.at[0] - 15, 10, b.at[2] + 20],
    jaws: b.at,
  };
}

/** THE STAMP, its forefeet just down: the whole weight of it thrown on to them, its haunches up behind, its head driven down; he is thrown
 *  forward on it, his staff struck down with it. */
export function stamp(): Work {
  const P = stompPoseAt(STOMP.hit);
  const feet = (P.feet ?? []).map((f, i) => (f && i < 2 ? ([f[0] + 7, f[1] * 1.35, 0, 0] as const) : f));
  return {
    boar: { ...P, x: P.x + 3, z: P.z - 1.5, pitch: -15, low: 6, feet, flap: 1, pulse: 1, ride: { lean: 30, brace: 0, still: true, cast: { raise: 1, hammer: 0.75, write: 0, stroke: 0, lead: 1 } } },
    him: { faceUp: 6 },
    armed: true,
    t: STOMP.hit,
  };
}

/** THE STILLS: each moment, from which side of them the eye is (degrees round from the game's front), how big it is painted over the fight's own size, and how far
 *  the word's light carries. `word`: where the word is in it (its middle), and its own ways across and up. */
export interface Still { work: Work; view: number; K: number; reach: number; word: { at: V3; across: V3; up: V3 } }
export function stills(): Record<string, Still> {
  const up: V3 = [0, 0, 1];
  // (across, as the eye of the -90 side has it: along the screen)
  const x90: V3 = [-0.71, 0.71, 0];
  const w = atWork(), r = reach(), h = third(), d = brand(), e = stamp();
  const A = anvilOf(h.boar);
  const b = browOf(d.boar);
  return {
    work: { work: w, view: 90, K: 1.5, reach: 22, word: { at: add(anvilOf(w.boar).at, [0, 0, 2]), across: [0.71, -0.71, 0], up } },
    reach: { work: r, view: 90, K: 1.5, reach: 34, word: { at: add(r.jaws!, [-6, 2, 3]), across: [0.71, -0.71, 0], up } },
    third: { work: h, view: -90, K: 2.2, reach: 30, word: { at: add(A.at, [0, 0, SQUASHED / 2]), across: x90, up } },
    brand: { work: d, view: -90, K: 2.3, reach: 26, word: { at: b.at, across: b.left, up: mul(b.down, -1) } },
    stamp: { work: e, view: -125, K: 1.8, reach: 40, word: { at: browOf(e.boar).at, across: browOf(e.boar).left, up: mul(browOf(e.boar).down, -1) } },
  };
}
