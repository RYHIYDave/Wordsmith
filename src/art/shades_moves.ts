// FLOOR 20'S HUSHED SHAPE AND RIME SHADE ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own
// moment (godot/scripts/act3/hshape.gd, rshade.gd), and `doze`, `wake`, `fly` besides.
import { TAU, TILE3, clamp01, easeIn, easeOut, keyed, lerp, linear, mod } from './desert_kit';
import type { Key } from './desert_kit';
import type { V3 } from './skeleton';
import { clip } from './city_moves';
import type { CityClip } from './city_moves';
import { RIME_REST, SHAPE_REST, SHAPE_SIZE } from './shades_anew';
import type { RimePose, ShapePose } from './shades_anew';

type S = ShapePose;
type C = CityClip<S>;
const R = SHAPE_REST;
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** All of it but its tail carried by `b`. */
const by = (p: S, b: V3): S => ({ ...p, root: plus(p.root, [b[0], b[1], 0]), hump: plus(p.hump, b), head: plus(p.head, b), elbowR: plus(p.elbowR, b), elbowL: plus(p.elbowL, b), handR: plus(p.handR, b), handL: plus(p.handL, b) });
const waves = (p: S, a: number, k: number): S => ({ ...p,
  root: plus(p.root, [0, 1.4 * k * Math.sin(a), 0.8 * k * Math.sin(a)]), hump: plus(p.hump, [0.8 * k * Math.cos(a), 1.8 * k * Math.sin(a - 0.8), 1.4 * k * Math.sin(a)]), head: plus(p.head, [0.8 * k * Math.cos(a), 2.2 * k * Math.sin(a - 1.5), 1.6 * k * Math.sin(a - 0.4)]),
  elbowR: plus(p.elbowR, [0, 0, 2 * k * Math.sin(a - 0.6)]), elbowL: plus(p.elbowL, [0, 0, 2 * k * Math.sin(a - 1.6)]), handR: plus(p.handR, [1.6 * k * Math.sin(a - 1), 0, 2.6 * k * Math.sin(a - 1.4)]), handL: plus(p.handL, [1.6 * k * Math.sin(a - 2), 0, 2.6 * k * Math.sin(a - 2.4)]),
  tail: plus(p.tail, [1.6 * k * Math.cos(a - 1), 2.6 * k * Math.sin(a - 1.8), 0]), look: plus(p.look, [0, 5 * k * Math.sin(a), 0]) });
const hovers: C = clip(24, 10, 3, (f) => { const a = (f / 24) * TAU; return { ...waves(R, a, 1), gape: 0.45 + 0.18 * Math.sin(a), flick: f / 24 }; }, { loop: true });
/** It comes: stretched forward along the floor, its tail long after it, the arms laid back. 18 pictures at 15. */
const DRIFT: S = { ...R, root: [-6, 0, 6], hump: [2, 0, 38], head: [18, 0, 39], tail: [-17, 0, 0], look: [-6, 0, 0], elbowR: [-3, -21, 52], elbowL: [-5, 20, 50], handR: [6, -23, 26], handL: [2, 24, 27], open: 0.2 };
const drifts: C = clip(18, 15, 1, (f) => { const a = (f / 18) * TAU; return { ...waves(DRIFT, a, 1.3), gape: 0.4, flick: f / 18 }; }, { loop: true });
/** Round you, its face to you: it lies over into the turn, its tail and its rags streaming the way it came from. `s`: 1 to its left. */
const rounds = (s: number, fast: boolean): C => clip(12, 10, 2, (f) => {
  const a = (f / 12) * TAU, k = fast ? 1 : 0.55;
  const p: S = { ...R, root: [-3, -7 * s * k, 6], hump: [-2, 3 * s * k, 43 - 5 * k], head: [10, 8 * s * k, 43 - 4 * k], tail: [-7, -20 * s * k, 0], look: [-12, 22 * -s * k, -8 * s * k],
    elbowR: [6 * (s > 0 ? -1 : 1), -20 - 4 * k * s, 56], elbowL: [6 * (s > 0 ? 1 : -1), 20 - 4 * k * s, 56], handR: [16, -14 - 12 * k * s, 28], handL: [16, 14 - 12 * k * s, 28], open: 0.5, gape: 0.4 + 0.3 * k, glow: 0.3 + 0.2 * k };
  return { ...waves(p, a, 1.1), flick: f / 12 };
}, { loop: true });

const AT = (1.5 * TILE3) / SHAPE_SIZE;
/** THE GRIP, shut on 22 of 52: it rears to twice its breadth, the arms flung wide and high, the maw torn open and burning; held, shaking; then all of
 *  its length goes out over the floor and the arms shut round you, one over the other; it has you; it opens and sinks back. `s`: come out of its round. */
const grips = (s: number): C => {
  const RISE: Partial<S> = { root: [-7, 0, 8], hump: [-12, 0, 55], head: [-1, 0, 62], look: [-34, 0, 0], tail: [-10, 0, 0], elbowR: [-8, -30, 68], elbowL: [-10, 30, 66], handR: [-3, -43, 55], handL: [-5, 43, 53], open: 1, gape: 1, glow: 1 };
  const k = keyed<S>(s ? rounds(s, true).pose(0) : R, [
    [0, {}] as Key<S>,
    [5, { root: [-4, 0, 6], hump: [-7, 0, 36], head: [4, 0, 34], look: [6, 0, 0], tail: [-9, s * -8, 0], elbowR: [2, -18, 48], elbowL: [0, 18, 47], handR: [13, -12, 26], handL: [12, 12, 27], gape: 0.2 }],
    [11, RISE, easeOut], [19, { hump: [-15, 0, 56], head: [-4, 0, 63], look: [-40, 0, 0], handR: [-8, -45, 58], handL: [-10, 45, 56] }],
    [20, {}],
    [21, { root: [6, 0, 7], hump: [10, 0, 52], head: [24, 0, 52], look: [-14, 0, 0], tail: [-20, 0, 0], elbowR: [26, -32, 58], elbowL: [24, 32, 56], handR: [46, -30, 42], handL: [44, 30, 40] }, linear],
    [22, { root: [14, 0, 6], hump: [22, 0, 43], head: [37, 0, 44], look: [-8, 0, 0], tail: [-26, 0, 0], elbowR: [44, -26, 50], elbowL: [42, 26, 52], handR: [AT + 13, 6, 28], handL: [AT + 9, -7, 36], open: 0.2, glow: 1 }, linear],
    [26, { hump: [24, 0, 39], head: [39, 0, 40], look: [-2, 0, 0], elbowR: [44, -23, 46], elbowL: [42, 23, 48], handR: [AT + 4, 34, 13], handL: [AT - 2, -33, 22], gape: 0.7 }, easeOut],
    [35, { hump: [21, 0, 41], head: [36, 0, 42], handR: [AT - 9, 27, 21], handL: [AT - 12, -27, 28] }],
    [40, { root: [6, 0, 6], hump: [6, 0, 46], head: [21, 0, 47], look: [-14, 0, 0], tail: [-16, 0, 0], elbowR: [18, -28, 56], elbowL: [16, 28, 54], handR: [36, -24, 34], handL: [34, 25, 36], open: 0.8, gape: 0.5, glow: 0.4 }],
    [51, { ...(s ? rounds(s, true).pose(0) : R) }],
  ]);
  return clip(52, 30, 3, (f) => { const p = k(f), q = f > 11 && f < 20 ? (f % 6 < 3 ? 1 : -1) : f > 25 && f < 36 ? (f % 6 < 3 ? 0.7 : -0.7) : 0; return { ...p, handR: plus(p.handR, [0, q, q]), handL: plus(p.handL, [0, q, -q]), flick: mod(f / 26, 1) }; }, { hit: 22, sharp: [[20, 23]] });
};
/** Struck: thrown back and bent round the blow, its slates half torn off it and falling to again. */
const jolts: C = (() => { const k = keyed<S>(R, [[0, { ...by(R, [-3, 0, 0]), torn: 0.12 }] as Key<S>, [2, { hump: [-14, -3, 43], head: [-8, -6, 50], look: [-46, 14, 0], elbowR: [-6, -26, 58], elbowL: [-8, 26, 64], handR: [4, -36, 46], handL: [2, 38, 56], open: 1, gape: 1, torn: 0.3 }], [7, { torn: 0.1 }], [12, { ...R, torn: 0 }]]); return clip(13, 30, 4, k, { sharp: [[0, 2]] }); })();
/** IT UNRAVELS, 41 frames, `fps` 20: its maw to the sky; the word it had swallowed comes up out of it and goes, taking its own white again; slate by
 *  slate it goes up after it, and there is nothing. */
const unravels: C = (() => {
  const k = keyed<S>(R, [[0, { hump: [-9, 0, 44], head: [-2, 0, 50], look: [-40, 0, 0], gape: 0.9, glow: 1 }] as Key<S>,
    [5, { root: [-3, 0, 7], hump: [-9, 0, 50], head: [-4, 0, 60], look: [-68, 0, 0], elbowR: [-8, -24, 52], elbowL: [-9, 24, 54], handR: [-2, -34, 36], handL: [-3, 35, 40], gape: 1, open: 1, tail: [-6, 0, 0] }, easeOut],
    [12, { torn: 0.16, word: 0.3 }], [20, { torn: 0.5, word: 0.62, glow: 0.2 }], [30, { torn: 0.9, word: 1.05 }, linear], [34, { torn: 1 }, linear], [40, {}]]);
  return clip(41, 20, 2, (f) => { const p = k(f); return { ...p, word: f < 6 || f > 31 ? 0 : p.word, dead: 1, flick: f / 41 }; });
})();
const torn: C = (() => { const k = keyed<S>(jolts.pose(1), [[0, {}] as Key<S>, [6, { ...by(jolts.pose(2), [-15, 0, 5]), torn: 0.42, dead: 1 }, linear], [14, { ...by(jolts.pose(2), [-24, 0, -3]), torn: 0.8 }], [20, { torn: 1 }, linear], [23, {}]]); return clip(24, 30, 3, (f) => ({ ...k(f), dead: 1 })); })();
/** Not yet woken: it lies coiled on its own tail, its maw shut and sunk among its slates, the arms folded over it. */
const COILED: S = { ...R, root: [-5, 0, 5], hump: [-3, 0, 20], head: [9, 0, 15], tail: [6, 11, 0], look: [34, 0, 0], gape: 0, glow: 0, elbowR: [6, -16, 27], elbowL: [4, 16, 26], handR: [17, 3, 8], handL: [16, -3, 11], open: 0 };
const coiled: C = clip(30, 10, 10, (f) => { const a = (f / 30) * TAU; return { ...COILED, hump: plus(COILED.hump, [0, 0, 1.2 * Math.sin(a)]), flick: f / 30 }; }, { loop: true });
const uncoils: C = (() => { const k = keyed<S>(COILED, [[0, {}] as Key<S>, [4, { hump: [-8, 0, 44], head: [1, 0, 55], look: [-40, 0, 0], tail: [-3, 6, 0], gape: 0.9, glow: 1, elbowR: [-2, -23, 60], elbowL: [-3, 23, 58], handR: [6, -28, 40], handL: [5, 29, 41], open: 1 }, easeOut], [12, { ...R }]]); return clip(13, 30, 3, k); })();
export const SHAPE_CLIPS: Record<string, C> = { idle: hovers, walk: drifts, attack: grips(0), die: unravels, reel: jolts, circleLeft: rounds(1, false), circleRight: rounds(-1, false), circleLeftFast: rounds(1, true), circleRightFast: rounds(-1, true), swoopLeft: grips(1), swoopRight: grips(-1), doze: coiled, wake: uncoils, fly: torn };

// ================================================================================================ THE RIME SHADE
type Q = RimePose;
type CR = CityClip<Q>;
const Z = RIME_REST;
const breathes: CR = clip(24, 10, 3, (f) => { const a = (f / 24) * TAU; return { ...Z, hip: plus(Z.hip, [0, 0, 1.2 * Math.sin(a)]), chest: plus(Z.chest, [2.4 * Math.sin(a), 0, 0]), head: plus(Z.head, [-2 * Math.sin(a), 0, 9 * Math.sin(a - 1)]), handR: plus(Z.handR, [0, 0, 2 * Math.sin(a - 0.6)]), handL: plus(Z.handL, [0, 0, 2 * Math.sin(a - 1.4)]), trail: [1.4 * Math.sin(a - 1), 1.6 * Math.cos(a), 0] as V3, flick: f / 24 }; }, { loop: true });
/** It drifts: leaning, both arms carried wide, the frozen fall swinging under them. 18 pictures at 15. */
const glides: CR = clip(18, 15, 1, (f) => { const a = (f / 18) * TAU; return { ...Z, hip: [2, 1.2 * Math.sin(a), 0.6 + 1.2 * Math.sin(a * 2)] as V3, hips: [18, 0, 5 * Math.sin(a)] as V3, chest: [27, -4 * Math.sin(a), 6 * Math.sin(a)] as V3, head: [-16, 0, -8 * Math.sin(a)] as V3, handR: [9 + 5 * Math.sin(a), -27, 40 + 2 * Math.cos(a)] as V3, handL: [9 - 5 * Math.sin(a), 27, 42 - 2 * Math.cos(a)] as V3, trail: [-7 + 1.6 * Math.sin(a * 2 - 1), 2.4 * Math.sin(a - 1), 0] as V3, whip: 4 * Math.sin(a), lift: 1, flick: f / 18 }; }, { loop: true });
/** THE RIME BREATH, 76 frames, breathed out on 25: it sinks; then rises to its whole height, both arms flung up and back like wings with all their ice
 *  under them, its hood to the ceiling, the ice growing as it draws in; and all of it comes down and forward behind its open hood, the arms after it,
 *  and it pours out on the floor; spent, bowed to its own knees, its ice gone short; and slowly up. */
const breath: CR = (() => {
  const k = keyed<Q>(Z, [
    [0, {}] as Key<Q>,
    [6, { hip: [-3, 0, -5], hips: [18, 0, 0], chest: [38, 0, 0], head: [8, 0, 0], handR: [17, -17, 25], handL: [18, 16, 27], cold: 0.2 }],
    [15, { hip: [-5, 0, 6], hips: [-8, 0, 0], chest: [-20, 0, 0], head: [-28, 0, 0], handR: [-13, -28, 63], handL: [-13, 28, 65], openR: 1, openL: 1, ice: 1.25, cold: 0.7, eyes: 2, elbowR: [-0.2, -0.6, 0.8], elbowL: [-0.2, 0.6, 0.8] }, easeOut],
    [23, { hip: [-8, 0, 7], hips: [-12, 0, 0], chest: [-27, 0, 0], head: [-34, 0, 0], handR: [-19, -26, 66], handL: [-19, 26, 68], ice: 1.35, cold: 1 }],
    [24, { hip: [6, 0, 1], hips: [20, 0, 0], chest: [20, 0, 0], head: [-14, 0, 0], handR: [2, -31, 60], handL: [2, 31, 60] }, linear],
    [25, { hip: [12, 0, -5], hips: [34, 0, 0], chest: [40, 0, 0], head: [-44, 0, 0], handR: [16, -30, 44], handL: [16, 30, 44], hush: 3, trail: [-10, 0, 0], lift: 5 }, linear],
    [31, { hip: [19, 0, -14], hips: [50, 0, 0], chest: [54, 0, 0], head: [-40, 0, 0], handR: [32, -23, 18], handL: [33, 22, 20], ice: 1, trail: [3, 0, 0], lift: 0 }, easeOut],
    [42, { hush: 2 }], [47, { hush: 0, cold: 0, ice: 0.72, eyes: 1, hip: [8, 0, -10], hips: [30, 0, 0], chest: [54, 0, 0], head: [6, 0, 0], handR: [22, -16, 18], handL: [23, 15, 20] }],
    [62, { chest: [44, 0, 0], ice: 0.86 }], [75, { ...Z }],
  ]);
  return clip(76, 30, 4, (f) => { const p = k(f), t = f > 15 && f < 24 ? (f % 8 < 4 ? 0.8 : -0.8) : 0; return { ...p, handR: plus(p.handR, [t, 0, t]), handL: plus(p.handL, [-t, 0, t]), trail: f > 32 && f < 47 ? [3 * Math.cos(f), 0, 0] as V3 : p.trail, way: [1, 0.62] as const, flick: mod(f / 19, 1), hush: f < 25 ? 0 : p.hush }; }, { hit: 25, sharp: [[22, 26]] });
})();
const cracks: CR = (() => { const k = keyed<Q>(Z, [[0, { hip: [-4, 0, 0], chest: [6, -6, -14], head: [-20, 0, -10] }] as Key<Q>, [2, { hip: [-9, 0, 0], hips: [-6, 0, -16], chest: [-14, -10, -26], head: [-26, -10, -20], handR: [-12, -28, 50], handL: [4, 28, 64], openR: 1, openL: 1, ice: 0.62, torn: 0.14, eyes: 2, trail: [6, 0, 0] }], [7, { torn: 0, ice: 0.7 }], [12, { ...Z }]]); return clip(13, 30, 4, k, { sharp: [[0, 2]] }); })();
/** IT COMES APART, 45 frames, `fps` 20: its hollow to the sky, one last cold breath up out of it; its ice cracks off and falls; its fog goes up. */
const melts: CR = (() => {
  const k = keyed<Q>(Z, [[0, { chest: [4, 0, 0], head: [-30, 0, 0], eyes: 2 }] as Key<Q>, [4, { hip: [-5, 0, 4], hips: [-6, 0, 0], chest: [-26, 0, 0], head: [-48, 0, 0], handR: [-6, -29, 36], handL: [-6, 29, 38], openR: 1, openL: 1, hush: 1.6, cold: 1 }, easeOut],
    [14, { hush: 3, torn: 0.3, eyes: 0 }], [22, { hip: [-4, 0, 2], torn: 0.62, hush: 2.6 }], [30, { torn: 0.86, hush: 1.4 }], [36, { torn: 1, hush: 0 }], [44, {}]]);
  return clip(45, 20, 3, (f) => ({ ...k(f), dead: 1, way: [-0.1, -1.15] as const, flick: mod(f / 15, 1) }));
})();
const blown: CR = (() => { const k = keyed<Q>(cracks.pose(1), [[0, {}] as Key<Q>, [6, { over: -44, by: [-14, 0, 8], torn: 0.24 }, linear], [12, { over: -78, by: [-22, 0, -12], torn: 0.5 }, easeIn], [18, { torn: 0.84 }], [22, { torn: 1 }], [23, {}]]); return clip(24, 30, 3, (f) => ({ ...k(f), dead: 1 })); })();
/** Not yet woken: sunk together till it is a heap of broken ice in a hall that is cold. */
const HEAP: Partial<Q> = { hip: [-2, 0, -17], hips: [24, 0, 0], chest: [50, 0, 0], head: [34, 0, 0], handR: [18, -13, 11], handL: [19, 12, 12], eyes: 0, cold: 0, ice: 0.55, elbowR: [-0.3, -1, 0.4], elbowL: [-0.3, 1, 0.4] };
const heap: CR = clip(30, 10, 10, (f) => ({ ...Z, ...HEAP, chest: [50 + 1.4 * Math.sin((f / 30) * TAU), 0, 0] as V3, flick: f / 30 }), { loop: true });
const rises: CR = (() => { const k = keyed<Q>({ ...Z, ...HEAP }, [[0, {}] as Key<Q>, [4, { hip: [-4, 0, 3], hips: [0, 0, 0], chest: [4, 0, 0], head: [-26, 0, 0], handR: [2, -29, 54], handL: [2, 29, 56], ice: 0.8, eyes: 2, openR: 1, openL: 1 }, easeOut], [12, { ...Z }]]); return clip(13, 30, 3, k); })();
export const RIME_CLIPS: Record<string, CR> = { idle: breathes, walk: glides, attack: breath, die: melts, reel: cracks, doze: heap, wake: rises, fly: blown };
void clamp01; void lerp;
