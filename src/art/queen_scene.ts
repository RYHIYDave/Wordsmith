// THE CARRION QUEEN'S ENTRANCE, AS IT MOVES (floor 7): HER SHADOW FIRST. Her poses are art/carrion_queen2_entrance.ts's, on her own body;
// what she breaks is art/queen_perch.ts's. Baked by tools/bake_queen_entrance.ts, played by godot/scripts/boss_cines/queen.gd. Nothing of
// the game imports this file.
//   Her clock here, `s`, starts as she comes in at the top of the frame:
//   DROP    she falls claws first, her wings torn up over her by the air
//   LAND    into her legs; her wings crack open; at SPREAD_AT the great pose (landPose), held to BEATS
//   BEATS   two great slow beats, each bent at the shoulder, then the elbow, then the wrist, the feathers last
//   FOLD    she rears a little, draws breath, and folds forward, turning to the hero, one foot and then the other
//   SCREAM  her neck thrown out at him, her wings thrown wide behind her
//   SETTLE  drawn back up onto her perch: her last picture is the first of her fight's own stand
// EVERY WING IS A CHAIN: what the arm does the forearm does a little later, the hand later still, and the feathers after them (LAG).

import { mixWing, standPose, wingBones } from './carrion_queen2';
import type { QueenPose, WingPose } from './carrion_queen2';
import { through } from './carrion_queen2_moves';
import { CLOAK, SPREAD, glidePose, landPose, screamPose } from './carrion_queen2_entrance';
import { add, lerp3 } from './skeleton';
import type { V3 } from './skeleton';
import { spun } from './warrior_up';

const D = Math.PI / 180;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => {
  const k = cl01(v);
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

export const LAND = 0.2;
export const SPREAD_AT = LAND + 0.13;
export const BEATS = SPREAD_AT + 0.84;
export const BEAT = 0.64;
export const FOLD = BEATS + 2 * BEAT - 0.12;
export const SCREAM = FOLD + 0.78;
export const SETTLE = SCREAM + 1.12;
export const LONG = SETTLE + 0.5;
/** How far behind the arm the forearm, the hand and the feathers are, seconds. */
const LAG = [0, 0.055, 0.12, 0.16] as const;

/** A beat's lift, -1 (down) to 1 (up), `k` (0 to 1) through it: up slowly, down hard, back. */
function lift(k: number): number {
  if (k <= 0 || k >= 1) return 0;
  const K: [number, number][] = [[0, 0], [0.4, 1], [0.74, -1], [1, 0]];
  let i = 0;
  while (k >= K[i + 1][0]) i++;
  return mix(K[i][1], K[i + 1][1], sm((k - K[i][0]) / (K[i + 1][0] - K[i][0])));
}
const beats = (s: number): number => {
  const k = (s - BEATS) / BEAT;
  return k < 1 ? lift(k) : lift(k - 1) * 0.9;
};
/** A bone's way raised about her body's line. */
const up = (v: V3, deg: number): V3 => {
  const c = Math.cos(deg * D);
  const sn = Math.sin(deg * D);
  return [v[0], v[1] * c - v[2] * sn, v[1] * sn + v[2] * c];
};
/** The way a wing's face looks, tipped back (its feathers' ends left behind as it moves). */
const tip = (v: V3, deg: number): V3 => {
  const c = Math.cos(deg * D);
  const sn = Math.sin(deg * D);
  return [v[0] * c + v[2] * sn, v[1], -v[0] * sn + v[2] * c];
};
/** Two poses of a wing blended bone by bone, each bone by its own share. */
function chain(a: WingPose, b: WingPose, k: (lag: number) => number): WingPose {
  const m = LAG.map((l) => mixWing(a, b, k(l)));
  return { arm: m[0].arm, fore: m[1].fore, hand: m[2].hand, top: m[2].top, tipTop: m[3].tipTop, open: m[2].open, fan: m[3].fan };
}
/** Torn up over her as she falls: long and narrow, their hands shut. */
const STREAM: WingPose = { arm: [-0.15, 0.42, 0.9], fore: [-0.1, 0.22, 0.97], hand: [-0.2, 0.3, 0.93], top: [-0.9, 0.3, 0], tipTop: [-0.9, 0.35, 0], open: 0.6, fan: 0.35 };
/** As they catch the air: past the great pose, thrown up and forward by it. */
const CAUGHT: WingPose = { ...SPREAD, arm: [0.16, 0.7, 0.72], fore: [0.2, 0.86, 0.5], hand: [0.25, 0.8, 0.6] };

/** One wing at a moment (`sd` 1 her left, -1 her right). */
function wingAt(s: number, sd: number): WingPose {
  const R = standPose(0).wings[sd === 1 ? 0 : 1];
  if (s < BEATS) {
    const open = chain(STREAM, CAUGHT, (l) => sm((s - LAND + 0.05 - l * 0.4) / 0.1));
    const held = chain(open, SPREAD, (l) => sm((s - LAND - 0.05 - l * 0.4) / 0.08));
    // (held: only the air going out from under them, her fingers shivering in it)
    const q = Math.max(0, 1 - (s - SPREAD_AT) / 0.6) * (s > SPREAD_AT ? 1 : 0);
    return { ...held, hand: up(held.hand, 1.6 * q * Math.sin(s * 55 + sd)), fan: held.fan - 0.03 * q * (1 + Math.sin(s * 70)) };
  }
  const e = LAG.map((l) => beats(s - l));
  // (how fast it is going, the feathers' own time: they trail it)
  const v = beats(s - LAG[3]) - beats(s - LAG[3] - 0.05);
  let W: WingPose = {
    ...SPREAD,
    arm: up(SPREAD.arm, e[0] > 0 ? 21 * e[0] : 40 * e[0]),
    fore: up(SPREAD.fore, e[1] > 0 ? 29 * e[1] : 42 * e[1]),
    hand: up(SPREAD.hand, e[2] > 0 ? 22 * e[2] : 52 * e[2]),
    top: tip(SPREAD.top, -60 * v),
    tipTop: tip(SPREAD.tipTop, -95 * v),
    fan: 1 - 0.3 * Math.max(0, v * 3),
  };
  W = chain(W, CLOAK, (l) => sm((s - FOLD - l) / (SCREAM - FOLD - 0.2)));
  // (drawn in a little with her breath, thrown wide with the scream, and shaking through it)
  const b = Math.sin(Math.PI * cl01((s - SCREAM + 0.3) / 0.34)) * (s < SCREAM + 0.04 ? 1 : 0);
  const y = s > SCREAM && s < SETTLE ? 1 - sm((s - SETTLE + 0.25) / 0.25) : 0;
  W = { ...W, arm: up(W.arm, -9 * b + 1.6 * y * Math.sin(s * 88 + sd)), fore: up(W.fore, -14 * b + 2.2 * y * Math.sin(s * 88 - 1 + sd)), hand: up(W.hand, -12 * b + 3 * y * Math.sin(s * 88 - 2 + sd)) };
  return chain(W, R, (l) => sm((s - SETTLE - l * 0.6) / (LONG - SETTLE - 0.1)));
}

/** How far she is turned from the front her fight has her on, degrees: square to the eye; then to the hero; then as her fight stands. */
export function turnAt(s: number): number {
  return mix(mix(-45, -20, sm((s - FOLD - 0.1) / 0.55)), 0, sm((s - SETTLE) / 0.4));
}

const S0 = standPose(0);
const L0 = landPose();
const Y0 = screamPose();
const at = (P: QueenPose, o: Partial<QueenPose>): QueenPose => ({ ...P, ...o });
const KEYS: [number, QueenPose][] = [
  [LAND, at(L0, { body: [-2, 0, 78], pitch: 52, head: [66, 0, 138], look: [1, 0, -0.5], gape: 0.6 })],
  // (her own weight, taken in her legs)
  [LAND + 0.06, at(L0, { body: [-6, 0, 56], pitch: 40, head: [70, 0, 112], look: [1, 0, -0.45] })],
  [SPREAD_AT, L0],
  [BEATS, L0],
  [BEATS + BEAT * 0.4, at(L0, { body: [-12, 0, 70], pitch: 52, head: [48, 0, 160] })],
  [BEATS + BEAT * 0.74, at(L0, { body: [-9, 0, 84], pitch: 60, head: [48, 0, 172] })],
  [BEATS + BEAT * 1.4, at(L0, { body: [-12, 0, 70], pitch: 50, head: [50, 0, 158], gape: 0.3 })],
  [BEATS + BEAT * 1.74, at(L0, { body: [-9, 0, 83], pitch: 56, head: [50, 0, 168], gape: 0.2 })],
  // (folding forward, her eyes on him all the way down)
  [FOLD + 0.34, at(L0, { body: [-3, 0, 78], pitch: 36, head: [82, 0, 140], look: [1, 0, -0.3], gape: 0.12, tail: 0.8 })],
  [SCREAM - 0.16, at(Y0, { body: [4, 0, 72], pitch: 13, head: [112, 0, 100], look: [1, 0, -0.1], gape: 0.12, heat: 0.7, ruffle: 0.6 })],
  // (her breath: her neck drawn back into its crook)
  [SCREAM, at(Y0, { body: [-5, 0, 77], pitch: 24, head: [80, 0, 130], look: [1, 0, 0], gape: 0.3 })],
  [SCREAM + 0.09, Y0],
  [SETTLE - 0.12, Y0],
  [SETTLE + 0.22, at(S0, { body: [0, 0, 77], pitch: 20, head: [104, 0, 116], gape: 0.25, heat: 0.6, ruffle: 0.5 })],
  [LONG, S0],
];

/** Her feet: planted on the rock while she turns over them, each taken up once and set down on its new spot. */
function footAt(s: number, i: 0 | 1, other = false): V3 {
  const turn = (d: number): number => (other ? -90 - d : d);
  const deg = turn(turnAt(s));
  const spots: [number, V3][] = [[turn(-45), L0.feet[i]], [turn(-20), Y0.feet[i]], [turn(0), S0.feet[i]]];
  const on = spots.map(([d, p]) => spun(p, d));
  const steps: [number, number][] = [[FOLD + 0.12 + 0.24 * i, FOLD + 0.36 + 0.24 * i], [SETTLE + 0.02 + 0.18 * i, SETTLE + 0.22 + 0.18 * i]];
  let p = on[0];
  steps.forEach(([a, b], k) => {
    if (s >= b) p = on[k + 1];
    else if (s > a) p = add(lerp3(on[k], on[k + 1], sm((s - a) / (b - a))), [0, 0, 13 * Math.sin((Math.PI * (s - a)) / (b - a))]);
  });
  return spun(p, -deg);
}

/** HER POSE at a moment. */
export function sceneBody(s: number, other = false): QueenPose {
  if (s >= LONG - 1e-6) return S0;
  if (s < LAND) {
    // (falling: already as fast as she will go; claws first, her legs run out under her, her head down between them)
    const z = 430 * (1 - (s / LAND) ** 1.15);
    return at(L0, { body: [-2, 0, 92 + z], pitch: 58, head: [62, 0, 150 + z], look: [1, 0, -0.7], gape: 0.6, wings: [wingAt(s, 1), wingAt(s, -1)], feet: [[20, 24, z + 4], [14, -24, z + 8]], grasp: [0, 0], tail: 0.4, drop: z > 40 });
  }
  const P = through(KEYS, s);
  const y = s > SCREAM + 0.05 && s < SETTLE - 0.1 ? Math.sin(s * 100) : 0;
  return { ...P, head: add(P.head, [1.5 * y, 0, 1.8 * y]), gape: cl01(P.gape), wings: [wingAt(s, 1), wingAt(s, -1)], feet: [footAt(s, 0, other), footAt(s, 1, other)] };
}
/** The same, turned to her other front (her perch facing the other way). */
export const sceneBodyL = (s: number): QueenPose => sceneBody(s, true);
/** How much of the scene's own light is on her wings: gone by her fight's first picture. */
export const litAt = (s: number): number => (1 + 0.5 * sm((s - FOLD) / 0.5)) * (1 - sm((s - SETTLE) / (LONG - SETTLE)));

/** HER SHADOW'S WINGS, one beat through its passing (`k` 0 to 1), bent bone after bone as hers are. */
export function shadowPose(k: number): QueenPose {
  const P = glidePose();
  const e = [0, 0.06, 0.13].map((l) => lift((k - l - 0.12) / 0.62));
  const W = P.wings[0];
  const w: WingPose = { ...W, arm: up(W.arm, 38 * e[0]), fore: up(W.fore, 52 * e[1]), hand: up(W.hand, 58 * e[2]) };
  return { ...P, wings: [w, w] };
}

/** Where her wing's bones are (for the test: her figure's own lengths, as built). */
export const bonesAt = (s: number, sd: 1 | -1): ReturnType<typeof wingBones> => wingBones(sceneBody(s), sd);
