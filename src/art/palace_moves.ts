// THE PALACE'S SMALL ONES ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own moment
// (godot/scripts/act3/swan.gd, gardener.gd, groom.gd, lady.gd, order.gd, rshadow.gd), and a few the old have not: `doze` (not yet woken), `wake`,
// `fly` (struck down and thrown), and the swan's `run`. The body does the move; cloth and hair come after it by a sum of their own (city_moves.ts).
import { TAU, TILE3, clamp01, easeIn, easeOut, keyed, lerp, linear, mod, planted, smooth } from './desert_kit';
import type { Key } from './desert_kit';
import { norm } from './skeleton';
import type { V3 } from './skeleton';
import { clip, cloth, doze, fly, freed, idle, reel, steps, wake, walk } from './city_moves';
import type { CityClip, Way } from './city_moves';
import type { CityPose, Folk } from './city_folk';
import { BUILDS, isRoyal, restOf } from './palace_folk';
import type { PalPose, Palace } from './palace_folk';
import { BUSK, DOWN, FOLD, SAIL, SWAN_REST, WIDE } from './palace_swan';
import type { SwanPose } from './palace_swan';

type P = PalPose;
type K = Key<P>;
type C = CityClip<P>;
const as = (c: CityClip<CityPose>): C => c as unknown as C;
const F = (w: Palace): Folk => w as unknown as Folk;
const more = (c: C, q: Partial<C>): C => ({ ...c, ...q });
/** (a list with something of its own said over it) */
const over = (c: C, f: (f: number, p: P) => Partial<P>): C => ({ ...c, pose: (i) => { const p = c.pose(i); return { ...p, ...f(i, p) }; } });

// ================================================================================================ THE GARDENER
/** THE SHEAR LUNGE (his pick of 2 Nov), 85 frames, the blades shut on 35: sunk till his apron is on the grass, the shears drawn back low and
 *  open their widest, shaking; then the whole of him flung out long and flat over the lawn behind them, and they SHUT; he lands on one knee and
 *  slides, and stumbles up, 3.36 tiles on from where he began. */
const GO = (3.35721725415588 * TILE3) / BUILDS.gardener.size;
const lunge = (): C => {
  const R = restOf('gardener');
  const fl = planted(R.footL, [[2, 8, [9, 7, 2.2], 3], [30, 35, [GO - 6, 5, 2.2], 13], [52, 60, [GO + 5, 4.8, 2.2], 4]]);
  const fr = planted(R.footR, [[4, 10, [-13, -7, 2.2], 3], [31, 38, [GO - 40, -6, 2.6], 11], [38, 44, [GO - 34, -6, 2.6], 0.4], [56, 66, [GO - 5, -5, 2.2], 6]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [10, { hip: [-8, 0, -12.4], hips: [14, 0, -10], chest: [30, 0, -14], head: [-44, 0, 16], handR: [-6, -15, 17], handL: [4, 6, 22], tool: norm([1, 0.1, 0.16]), eyes: 2, elbowR: [-1, -0.4, 0.2], elbowL: [-0.4, 1, 0.1] }],
    [28, { hip: [-11, 0, -13.6], hips: [16, 0, -13], chest: [34, 0, -18], head: [-48, 0, 20], handR: [-10, -16, 16], handL: [0, 7, 22] }],
    [31, { hip: [6, 0, -6], hips: [34, 0, 0], chest: [30, 0, -4], head: [-54, 0, 4], handR: [22, -12, 26], handL: [24, 10, 27] }, easeIn],
    [33, { hip: [GO * 0.5, 0, 0], hips: [60, 0, 2], chest: [24, 0, 0], head: [-66, 0, 0], handR: [GO * 0.5 + 33, -11.4, 36], handL: [GO * 0.5 + 33, 11.4, 36], tool: norm([1, 0, 0.06]) }, linear],
    [34, { hip: [GO * 0.78, 0, -3], handR: [GO * 0.78 + 34, -10, 30], handL: [GO * 0.78 + 34, 10, 30], tool: norm([1, 0, -0.06]) }, linear],
    [35, { hip: [GO - 17, 0, -11.6], hips: [54, 0, 3], chest: [26, 0, 0], head: [-60, 0, 0], handR: [GO + 11, -2.6, 16], handL: [GO + 11, 2.6, 16], tool: norm([1, 0, -0.16]) }, linear],
    [39, { hip: [GO - 11, 0, -14.4], hips: [50, 0, 3], chest: [36, 0, 0], head: [-58, 0, 0], handR: [GO + 15, -2.4, 9], handL: [GO + 15, 2.4, 9], tool: norm([1, 0, -0.1]) }, easeOut],
    [48, { hip: [GO - 10, 0, -14], hips: [40, 0, 3], chest: [40, 5, 0], head: [-40, 0, 0], handR: [GO + 13, -3, 10], handL: [GO + 13, 3, 10], eyes: 1 }],
    [60, { hip: [GO - 1, 0, -7.4], hips: [24, 4, 0], chest: [36, -6, 0], head: [-34, 0, 0], handR: [GO + 15, -5, 18], handL: [GO + 16, 4, 18], tool: norm([1, 0, 0.2]) }],
    [70, { hip: [GO + 1, 0, -4], hips: [14, -4, 0], chest: [26, 4, 0], head: [-26, 0, 0], handR: [GO + 17, -7, 24], handL: [GO + 18, 5, 24], tool: norm([0.7, 0, 0.8]) }],
    [84, { ...R, hip: [R.hip[0] + GO, 0, R.hip[2]], handR: [R.handR[0] + GO, R.handR[1], R.handR[2]], handL: [R.handL[0] + GO, R.handL[1], R.handL[2]] }],
  ]);
  return clip(85, 30, 4, (f) => {
    const p = k(f), t = f > 10 && f < 29 ? (f % 4 < 2 ? 0.7 : -0.7) : 0;
    return { ...p, handR: [p.handR[0], p.handR[1] - t, p.handR[2]] as V3, handL: [p.handL[0], p.handL[1] + t, p.handL[2]] as V3, footL: f >= 84 ? [R.footL[0] + GO, R.footL[1], 2.2] as V3 : fl(f), footR: fr(f), toeR: f > 30 && f < 57 ? 62 : 0, kneeR: f > 34 && f < 54 ? [0.7, -0.2, -0.7] as V3 : [1, -0.35, 0] as V3, hush: f > 30 && f < 44 ? 1.2 : 0, flick: mod(f / 15, 1), way: [-0.8, -0.3] as const };
  }, { hit: 35, sharp: [[29, 39]] }) as unknown as C;
};

// ================================================================================================ THE GROOM
/** LOOSE THE HORSE (his pick of 31 Oct), 64 frames; the horse comes on 25. The fork rammed upright in the ground beside him; two fingers hook the
 *  cloth down, his breast fills till he bends back; the whistle, with no sound in it: the Hush goes out of him in one long jet; and on 25 his whole
 *  side is thrown after his arm, down the line it will come. */
const whistle = (): C => {
  const R = restOf('groom');
  const fl = planted(R.footL, [[17, 22, [2, 5.6, 2.2], 3], [23, 26, [17, 8, 2.2], 5], [46, 55, R.footL, 4]]);
  const fr = planted(R.footR, [[4, 9, [-8, -7, 2.2], 2], [48, 57, R.footR, 3]]);
  const plant: Partial<P> = { handR: [5, -19, 31], tool: norm([-0.02, -0.1, 1]) };
  const k = keyed<P>(R, [
    [0, {}] as K,
    [4, { hip: [1, 0, 1], chest: [2, 0, 14], handR: [6, -19, 39], handL: [13, 6, 41], tool: norm([-0.02, -0.1, 1]) }],
    [7, { hip: [0, 0, -4.4], chest: [14, 0, 6], ...plant, handL: [10, 3, 47], openL: 0, eyes: 2 }, easeIn],
    [11, { hip: [-3, 0, -2], hips: [-8, 0, 4], chest: [-16, 0, 16], head: [-18, 0, -8], handL: [2, 2.4, 54], gag: 0, jaw: 0.4, elbowL: [-0.1, 1, 0.1] }, easeOut],
    [15, { hip: [-5, 0, -1.4], hips: [-12, 0, 6], chest: [-25, 0, 22], head: [-22, 0, -10], handL: [-3, 2.4, 54], jaw: 0.3 }],
    [17, { hip: [0, 0, -3], hips: [4, 0, 0], chest: [8, 0, 8], head: [-14, 0, -4], handL: [9.4, 2, 50], jaw: 1, hush: 2.6 }, easeIn],
    [22, { hip: [-3, 0, -5], hips: [-2, 0, 16], chest: [2, 0, 40], head: [-8, 0, -36], handL: [-13, 22, 47], openL: 0.2, hush: 3 }],
    [24, { hip: [6, 0, -5], hips: [10, 0, 0], chest: [10, 0, 0], handL: [14, 19, 59], hush: 1.6 }, linear],
    [25, { hip: [11, 0, -7.6], hips: [20, 0, -16], chest: [22, 0, -34], head: [-30, 0, 36], handL: [40, 4, 47], openL: 0.9, elbowL: [0, 1, -0.4], hush: 0.6 }, linear],
    [29, { hip: [12, 0, -9.4], hips: [23, 0, -20], chest: [28, 0, -42], head: [-34, 0, 44], handL: [40, -3, 42], hush: 0 }, easeOut],
    [42, { hip: [11, 0, -8.6], hips: [20, 0, -18], chest: [24, 0, -36], head: [-32, 0, 38], handL: [40, -1, 45] }],
    [54, { hip: [2, 0, -3.4], hips: [6, 0, 0], chest: [12, 0, 0], head: [-10, 0, 0], handL: [13, 4, 45], jaw: 0, gag: 0, elbowL: [-0.3, 1, -0.1], eyes: 1, openL: 0.2 }],
    [58, { handL: [11, 3, 48], gag: 1 }],
    [63, { ...R }],
  ]);
  return clip(64, 30, 3, (f) => { const p = k(f); return { ...p, footL: fl(f), footR: fr(f), toeR: f > 23 && f < 47 ? 44 : 0, flick: mod(f / 11, 1), way: [1, -0.1] as const, gag: f >= 9 && f < 57 ? 0 : 1 }; }, { hit: 25, sharp: [[22, 27]] }) as unknown as C;
};

// ================================================================================================ THE LADY
/** THE FLASH, 49 frames, on 27: the glass swept down across her and up over her head on a long arm, leaning back from it; it fills; then all of
 *  her comes round and down with it, and it is thrust out at you. */
const flash = (): C => {
  const R = restOf('lady');
  const k = keyed<P>(R, [
    [0, {}] as K,
    [5, { hip: [-1, 0, -1.6], hips: [4, 0, 20], chest: [12, 0, 26], head: [-6, 0, -20], handR: [15, 7, 33], tool: norm([0.5, 0.8, 0.3]), handL: [6, 17, 33] }],
    [10, { hip: [-3, -1, 0], hips: [-6, 0, -22], chest: [-14, -6, -34], head: [-10, 0, 40], handR: [-2, -19, 62], tool: norm([-0.1, -0.34, 1]), flat: [1, -0.2, 0.2], handL: [17, 15, 41], openL: 1, flare: 0.3, eyes: 2 }, easeOut],
    [24, { hip: [-4, -1, 0], hips: [-8, 0, -27], chest: [-18, -8, -42], head: [-10, 0, 50], handR: [-5, -19, 63], flare: 1 }],
    [26, { hip: [4, 0, -2], hips: [8, 0, 4], chest: [6, 0, 0], head: [-14, 0, 6], handR: [15, -14, 62], tool: norm([0.4, -0.1, 1]), handL: [4, 20, 38] }, linear],
    [27, { hip: [9, 0, -4], hips: [18, 0, 16], chest: [20, 0, 22], head: [-28, 0, -20], handR: [35, -3, 43], tool: norm([0.2, 0.05, 1]), flat: [1, 0, -0.1], handL: [-9, 19, 33] }, linear],
    [31, { hip: [10, 0, -5], hips: [20, 0, 20], chest: [25, 0, 28], head: [-32, 0, -26], handR: [36, 0, 39], handL: [-13, 18, 35], flare: 0.8, hush: 0.8 }, easeOut],
    [38, { hip: [7, 0, -3], chest: [16, 0, 16], handR: [29, -4, 40], flare: 0.1, hush: 0, eyes: 1 }],
    [48, { ...R }],
  ]);
  return clip(49, 30, 3, (f) => { const p = k(f), t = f > 11 && f < 25 ? (f % 6 < 3 ? 0.7 : -0.5) : 0; return { ...p, handR: [p.handR[0] + t, p.handR[1], p.handR[2] + t] as V3, flick: mod(f / 15, 1), footL: [R.footL[0] + 8 * clamp01((f - 24) / 3) * clamp01((46 - f) / 8), R.footL[1], R.footL[2]] as V3 }; }, { hit: 27, sharp: [[24, 28]] }) as unknown as C;
};
/** SHE GLIDES: no step shown; the wide skirt leans after her, the glass kept up. */
const glide = (way: readonly [number, number], frames: number, fps: number, step: number, lean: Partial<P>): C => {
  const R = restOf('lady');
  return clip(frames, fps, step, (f) => { const a = (f / frames) * TAU; return { ...R, ...lean, hip: [0, 0, -0.4 + 0.5 * Math.sin(a)] as V3, trail: [-way[0] * 6 + 1.2 * Math.sin(a), -way[1] * 6 + 1.2 * Math.cos(a), 0] as V3, whip: 5 * Math.sin(a), lift: 0.6 + 0.5 * Math.cos(a) }; }, { loop: true }) as unknown as C;
};

// ================================================================================================ THE SILENT ORDER
/** THE HUSHING PALM, 61 frames, on 28: still; one hand drawn back behind him, the cloak wound round after it, and held there; then the whole of the
 *  cloak comes open and the white palm is driven through it at you. */
const palm = (w: Palace): C => {
  const R = restOf(w);
  const fl = planted(R.footL, [[4, 10, [4, 7, 2.2], 2], [24, 28, [18, 7, 2.2], 5], [48, 57, R.footL, 3]]);
  const fr = planted(R.footR, [[2, 8, [-9, -6, 2.2], 2], [50, 59, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [12, { hip: [-6, 0, -7], hips: [0, 0, -30], chest: [2, 0, -52], head: [0, 0, 74], handR: [-17, -14, 40], openR: 1, handL: [18, 0, 44], openL: 1, elbowR: [-0.4, -0.8, 0], eyes: 2 }],
    [25, { hip: [-8, 0, -8.4], hips: [0, 0, -36], chest: [0, 0, -62], head: [0, 0, 86], handR: [-20, -11, 41], handL: [19, -2, 45] }],
    [27, { hip: [5, 0, -6], hips: [12, 0, 4], chest: [10, 0, 6], head: [-10, 0, 0], handR: [12, -16, 48], handL: [6, 18, 42] }, linear],
    [28, { hip: [11, 0, -8.6], hips: [22, 0, 20], chest: [22, 0, 30], head: [-28, 0, -34], handR: [39, -2, 45], handL: [-14, 19, 38], elbowR: [0, -1, -0.3] }, linear],
    [32, { hip: [12, 0, -9.6], hips: [24, 0, 24], chest: [25, 0, 36], head: [-30, 0, -42], handR: [40, 1, 44], handL: [-17, 18, 40] }, easeOut],
    [44, { hip: [10, 0, -8], chest: [20, 0, 28], head: [-26, 0, -32], handR: [36, 0, 42], eyes: 1 }],
    [60, { ...R }],
  ]);
  return clip(61, 30, 4, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 25 && f < 50 ? 48 : 0, flick: mod(f / 20, 1) }), { hit: 28, sharp: [[25, 29]] }) as unknown as C;
};
/** THE CURVED KNIFE, 61 frames, gone from his hand on 28: drawn across from under the cloak, up behind his head at the whole length of his arm; held;
 *  a step, and it is cast overarm, the cloak flung up behind him. */
const cast = (w: Palace): C => {
  const R = restOf(w);
  const fl = planted(R.footL, [[8, 13, [1, 6, 2.2], 2], [23, 28, [20, 6, 2.2], 7], [48, 57, R.footL, 3]]);
  const fr = planted(R.footR, [[6, 12, [-11, -6, 2.2], 2], [50, 59, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [4, { chest: [10, 0, 18], handR: [11, 7, 30], openR: 0, head: [2, 0, -16] }],
    [6, { tool: norm([-0.3, 0.9, 0.3]), flat: [1, 0, 0] }, linear],
    [13, { hip: [-6, 0, -4], hips: [-8, 0, -28], chest: [-16, 0, -46], head: [4, 0, 62], handR: [-14, -19, 60], tool: norm([-0.7, -0.1, 0.8]), flat: [0.9, 0, 0.6], handL: [20, 7, 46], openL: 1, eyes: 2 }, easeOut],
    [24, { hip: [-9, 0, -5.4], hips: [-10, 0, -32], chest: [-24, 0, -52], head: [6, 0, 70], handR: [-19, -17, 58], tool: norm([-0.95, 0, 0.45]), handL: [21, 5, 49] }],
    [27, { hip: [6, 0, -5], hips: [14, 0, 6], chest: [2, 0, 2], head: [-8, 0, 0], handR: [9, -14, 68], tool: norm([0, -0.1, 1]), flat: [1, 0, 0], handL: [6, 19, 40] }, easeIn],
    [28, { hip: [12, 0, -8], hips: [28, 0, 20], chest: [26, 0, 26], head: [-34, 0, -28], handR: [39, -6, 42], tool: null, openR: 0.8, handL: [-12, 18, 36] }, linear],
    [32, { hip: [13, 0, -9.6], hips: [32, 0, 26], chest: [36, 0, 36], head: [-40, 0, -40], handR: [30, 14, 20], handL: [-16, 17, 38] }, easeOut],
    [44, { hip: [10, 0, -7], hips: [22, 0, 18], chest: [30, 0, 24], head: [-34, 0, -26], handR: [27, 12, 22], eyes: 1 }],
    [60, { ...R }],
  ]);
  return clip(61, 30, 4, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 24 && f < 50 ? 52 : 0, flick: mod(f / 20, 1) }), { hit: 28, sharp: [[25, 29]] }) as unknown as C;
};
/** STILL, THEN SUDDEN, 28 frames: the game flings them on from 10 to 15 (4.5 tiles). A flick of a crouch; one long flat line, the cloak straight out
 *  behind; a landing with nothing moving but the cloak. */
const rush = (w: Palace): C => {
  const R = restOf(w);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [5, {}],
    [8, { hip: [-5, 0, -11], hips: [16, 0, 0], chest: [26, 0, 0], head: [-30, 0, 0], handR: [0, -17, 22], handL: [2, 17, 23], eyes: 2 }, easeOut],
    [10, { hip: [8, 0, -5], hips: [50, 0, 0], chest: [18, 0, 0], head: [-56, 0, 0], footR: [-22, -4, 9], footL: [-12, 4, 4], handR: [-12, -18, 34], handL: [-10, 18, 36], trail: [-9, 0, 0], lift: 11, toeR: 60, toeL: 50 }, linear],
    [14, { hip: [10, 0, -4], hips: [56, 0, 0], trail: [-10, 0, 0], lift: 14 }, linear],
    [16, { hip: [4, 0, -11], hips: [22, 0, 0], chest: [30, 0, 0], head: [-36, 0, 0], footR: [-12, -5, 2.4], footL: [12, 6, 2.2], handR: [12, -13, 22], handL: [16, 11, 24], trail: [4, 0, 0], lift: 6, toeR: 54, toeL: 0 }, linear],
    [20, { hip: [1, 0, -4], hips: [6, 0, 0], chest: [10, 0, 0], head: [-8, 0, 0], trail: [2, 0, 0], lift: 0 }, easeOut],
    [23, { ...R }],
    [27, {}],
  ]);
  return clip(28, 30, 3, (f) => ({ ...k(f), flick: mod(f / 14, 1) }), { sharp: [[7, 17]] }) as unknown as C;
};
/** HE DIES (his pick): the blow stops him; the mask cracks from the brow to the chin, its halves part and drop; there is nobody in the cloak, and it
 *  goes down on itself, empty. 45 frames, `fps` 20. */
const empties = (w: Palace): C => {
  const R = restOf(w);
  const k = keyed<P>(R, [
    [0, { hip: [-2, 0, -1], hips: [-6, 0, -10], chest: [-10, -4, -16], head: [-14, -4, -8], mask: 0.3 }] as K,
    [4, { hip: [-3, 0, -2], hips: [0, 0, 0], chest: [4, 0, 0], head: [6, 0, 0], handR: [13, -8, 48], handL: [13, 8, 48], openR: 1, openL: 1, mask: 1, eyes: 1 }],
    [9, { split: 0.12, chest: [8, 0, 0] }],
    [12, { split: 1, head: [-16, 0, 0], handR: [8, -20, 40], handL: [8, 20, 40] }, easeIn],
    [13, { mask: 2, split: 0 }, linear],
    [18, { hip: [-2, 0, -13.6], hips: [6, 0, 0], chest: [30, 0, 0], head: [34, 0, 0], footR: [-13, -4.6, 2.6], footL: [-12, 4.6, 2.6], toeR: 58, toeL: 58, kneeR: [1, -0.2, -0.4], kneeL: [1, 0.2, -0.4], handR: [8, -14, 14], handL: [9, 14, 14], openR: 0.3, openL: 0.3, torn: 0.1 }, easeIn],
    [24, { hip: [2, 0, -20], hips: [70, 0, 6], chest: [14, 0, -4], head: [0, 6, 20], handR: [24, -15, 4], handL: [28, 12, 5], footR: [-22, -6, 2.4], footL: [-23, 5, 2.4], toeR: 64, toeL: 64, torn: 0.3 }, easeIn],
    [28, { hip: [3, 0, -22.6], hips: [86, 0, 6], chest: [3, 0, -4], head: [-10, 6, 40], handR: [25, -17, 2], handL: [31, 12, 2] }, easeOut],
    [44, { torn: 0.95 }],
  ]);
  return clip(45, 20, 3, (f) => ({ ...k(f), dead: f >= 13 ? 1 : 0, flick: mod(f / 20, 1) }), { sharp: [[0, 4], [10, 13]] }) as unknown as C;
};

// ================================================================================================ THE ROYAL SHADOWS
/** Asleep a shadow lies on the floor with nobody over it; woken it stands up out of it, thin as it is, and turns its whole breadth on you. */
const lies = (w: Palace): C => clip(30, 10, 30, (f) => { const a = (f / 30) * TAU; return { ...restOf(w), rise: 0.03 * Math.sin(a), broad: 1 + 0.03 * Math.cos(a), eyes: 0, smoke: 0.12, flick: f / 30, dead: 0 }; }, { loop: true }) as unknown as C;
const stands = (w: Palace): C => { const k = keyed<P>(restOf(w), [[0, { rise: 0.1, broad: 0.8, eyes: 0, smoke: 0.3 }] as K, [4, { rise: 0.62, broad: 0.4, smoke: 1 }, easeIn], [7, { rise: 1.08, broad: 0.22, eyes: 2 }, easeOut], [12, { rise: 1, broad: 1, smoke: 0.5 }]]); return clip(13, 30, 3, (f) => ({ ...k(f), flick: f / 13 })) as unknown as C; };
/** STRUCK, it is turned on its edge, and there is nothing of it. */
const edgeOn = (w: Palace, frames: number): C => {
  const c = as(reel(F(w), frames)), e = frames - 1;
  const k = keyed<{ b: number; s: number }>({ b: 1, s: 0.5 }, [[0, { b: 0.7, s: 1 }], [2, { b: 0.16, s: 1.4 }], [5, { b: 0.5 }], [e, { b: 1, s: 0.5 }]]);
  return more(over(c, (f) => ({ broad: k(f).b, smoke: k(f).s, hush: 0, tool: restOf(w).tool, flick: f / frames })), { step: 4, sharp: [[0, 2]] });
};
/** IT BLOWS APART like smoke (his pick), and its royal's sign is left standing a moment, then goes the same way. 49 frames, `fps` 20. */
const blown = (w: Palace, frames: number): C => {
  const k = keyed<P>(restOf(w), [
    [0, { broad: 0.6, smoke: 1, chest: [-14, 0, 0], head: [-16, 0, 0] }] as K,
    [2, { broad: 0.2, smoke: 1.4, torn: 0.05 }], [5, { broad: 0.9, torn: 0.24 }], [15, { torn: 0.96, broad: 1.1 }, linear], [16, { torn: 1, smoke: 0 }],
  ]);
  return clip(frames, 20, 4, (f) => ({ ...k(f), dead: 1, flick: mod(f / 20, 1), sign: f < 9 ? 0 : f < 13 ? (f - 8) / 4 : f < 36 ? 1 : Math.max(0, 1 - (f - 35) / (frames - 38)) }), { sharp: [[1, 2]] }) as unknown as C;
};
const flung = (w: Palace): C => { const k = keyed<P>(restOf(w), [[0, { broad: 0.3, smoke: 1.4, by: [-3, 0, 2] }] as K, [5, { over: -40, by: [-16, 0, 6], broad: 0.8, torn: 0.25 }, linear], [12, { over: -74, by: [-26, 0, -6], torn: 0.75 }, linear], [16, { torn: 1, smoke: 0 }, linear], [23, {}]]); return clip(24, 30, 4, (f) => ({ ...k(f), dead: 1, flick: mod(f / 24, 1) })) as unknown as C; };
/** THEY STAND, breathing no air: a slow waver, as a shadow has before a flame. */
const wavers = (w: Palace, frames: number): C => clip(frames, 10, 7, (f) => {
  const R = restOf(w), a = (f / frames) * TAU;
  return { ...R, hip: [R.hip[0], 0.8 * Math.sin(a), R.hip[2]] as V3, chest: [R.chest[0] + 1.6 * Math.sin(a), R.chest[1] + 2 * Math.cos(a), R.chest[2]] as V3, head: [R.head[0], R.head[1], R.head[2] + 8 * Math.sin(a)] as V3, trail: [2 * Math.sin(a + 1), 2 * Math.cos(a), 0] as V3, wings: R.wings + 0.12 * Math.sin(a), broad: 1 - 0.09 * (1 + Math.cos(a)) / 2, flick: f / frames, smoke: 0.5 };
}, { loop: true }) as unknown as C;
const sweeps = (w: Palace, frames: number, fps: number, pace: number, step: number): C => {
  const go = (pace * TILE3 * (frames / fps)) / BUILDS[w].size;
  const legs = w === 'prince' || w === 'king';
  return clip(frames, fps, step, (f) => {
    const R = restOf(w), q = f / frames, a = q * TAU;
    const r = steps(q, legs ? Math.min(go, 44) : 0, w === 'king' ? 6 : 8), l = steps(q + 0.5, legs ? Math.min(go, 44) : 0, w === 'king' ? 6 : 8);
    const base = { ...R, flick: q, smoke: 0.9, trail: [-7 + Math.sin(a), 1.5 * Math.cos(a), 0] as V3, whip: 4 * Math.sin(a), wings: R.wings + 0.24 * Math.sin(a), head: [R.head[0] - 6, R.head[1], R.head[2]] as V3 };
    if (!legs) return { ...base, hips: [10, 0, 0] as V3, chest: [8, 2 * Math.sin(a), R.chest[2] + 4 * Math.cos(a)] as V3, hip: [2, 0, 0.6 * Math.sin(a)] as V3, lift: 1 };
    const big = w === 'king' ? 1 : 0.5;
    return { ...base, hip: [2, 2 * big * Math.sin(a), R.hip[2] - 1 - 1.6 * Math.cos(a * 2)] as V3, hips: [w === 'king' ? 8 : 4, 4 * big * Math.sin(a), 10 * Math.cos(a)] as V3, chest: [w === 'king' ? 16 : 8, -5 * big * Math.sin(a), R.chest[2] - 10 * Math.cos(a)] as V3, footR: [r[0], R.footR[1], r[2]] as V3, footL: [l[0], R.footL[1], l[2]] as V3, toeR: r[2] > 2.3 ? 24 : 0, toeL: l[2] > 2.3 ? 24 : 0, handL: [R.handL[0] - 8 * Math.cos(a), R.handL[1], R.handL[2]] as V3 };
  }, { loop: true }) as unknown as C;
};
/** THE PRINCESS: THE VINE'S LASH, 49 frames, on 24: flung out behind her, all of her wound after it; then round and over the lawn, six tiles. */
const lash = (): C => {
  const R = restOf('princess'), S = BUILDS.princess.size, far = (5.6 * TILE3) / S;
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { hip: [-4, 0, -2], hips: [-4, 0, -34], chest: [-10, 0, -52], head: [-4, 0, 74], handR: [-18, -17, 50], handL: [18, 6, 46], wings: 0.9 }],
    [21, { hip: [-5, 0, -2], chest: [-14, 0, -58], handR: [-20, -15, 54], wings: 1, vine: 58, vineAz: 215, vineUp: 6, eyes: 2 }],
    [22, { hip: [2, 0, -2], hips: [6, 0, -10], chest: [2, 0, -16], head: [-8, 0, 20], handR: [8, -20, 56], vine: far * 0.62, vineAz: -64, vineUp: 24, wings: 0.7 }, linear],
    [23, { hip: [6, 0, -3], hips: [12, 0, 4], chest: [10, 0, 8], head: [-14, 0, 0], handR: [24, -12, 50], vine: far * 0.92, vineAz: -30, vineUp: 14 }, linear],
    [24, { hip: [9, 0, -4], hips: [16, 0, 16], chest: [16, 0, 26], head: [-20, 0, -26], handR: [29, 6, 40], vine: far, vineAz: 4, vineUp: 5, handL: [-10, 18, 40], wings: 0.4 }, linear],
    [27, { hip: [10, 0, -4], chest: [20, 0, 36], handR: [22, 18, 34], vine: far * 0.86, vineAz: 42, vineUp: 2 }, easeOut],
    [34, { chest: [14, 0, 26], handR: [18, 14, 34], vine: far * 0.4, vineAz: 50, vineUp: 0, eyes: 1 }],
    [40, { ...R, vine: 0 }],
    [48, {}],
  ]);
  return clip(49, 30, 6, (f) => { const p = k(f); return { ...p, vine: f < 9 ? 0 : f < 22 ? lerp(24, 58, clamp01((f - 9) / 8)) : f > 37 ? 0 : p.vine, vineAz: f < 22 ? 215 : p.vineAz, vineUp: f < 22 ? 6 : p.vineUp, flick: mod(f / 24, 1), smoke: 0.8 }; }, { hit: 24, sharp: [[21, 26]] }) as unknown as C;
};
/** THE SNARE, 49 frames, on 25: both hands and the wings lifted high, held; then down on her knees with both fists into the floor. */
const snare = (): C => {
  const R = restOf('princess');
  const k = keyed<P>(R, [
    [0, {}] as K,
    [9, { hip: [-2, 0, 0], hips: [-6, 0, 0], chest: [-18, 0, 0], head: [-16, 0, 0], handR: [2, -13, 67], handL: [2, 13, 67], openL: 1, wings: 1, eyes: 2 }, easeOut],
    [21, { chest: [-22, 0, 0], handR: [-3, -13, 68], handL: [-3, 13, 68] }],
    [24, { hip: [6, 0, -9], hips: [24, 0, 0], chest: [26, 0, 0], head: [-34, 0, 0], handR: [27, -10, 30], handL: [27, 10, 30], wings: 0.6 }, easeIn],
    [25, { hip: [7, 0, -14], hips: [30, 0, 0], chest: [38, 0, 0], head: [-46, 0, 0], handR: [25, -9, 3], handL: [25, 9, 3], openL: 0.2, wings: 0.1, footR: [-12, -4.6, 2.6], footL: [-8, 4.6, 2.6] }, linear],
    [36, { hip: [6, 0, -13], chest: [34, 0, 0], wings: 0.3, eyes: 1 }],
    [48, { ...R }],
  ]);
  return clip(49, 30, 6, (f) => ({ ...k(f), flick: mod(f / 24, 1), smoke: 0.8 }), { hit: 25, sharp: [[23, 26]] }) as unknown as C;
};
/** THE PRINCE: THE THRUST, 61 frames, on 26: a flourish; coiled right back on his hind leg, the cane drawn to his ear; one long lunge, his body a
 *  line behind it; and back on his toes. */
const thrust = (): C => {
  const R = restOf('prince'), S = BUILDS.prince.size, far = (3.2 * TILE3) / S - 72;
  const fl = planted(R.footL, [[8, 13, [4, 4, 2.2], 3], [22, 26, [far + 27, 4, 2.2], 7], [36, 42, R.footL, 8]]);
  const fr = planted(R.footR, [[6, 12, [-12, -5, 2.2], 3], [23, 27, [far - 22, -4, 2.4], 4], [34, 41, R.footR, 8]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { chest: [-4, 0, 0], handR: [18, -14, 52], tool: norm([0.7, -0.3, 0.7]) }],
    [13, { hip: [-9, 0, -6], hips: [-4, 0, -30], chest: [-6, 0, -46], head: [0, 0, 74], handR: [-15, -11, 50], tool: norm([-1, -0.1, 0.02]), handL: [19, 5, 48], openL: 1, eyes: 2 }],
    [22, { hip: [-11, 0, -7.6], chest: [-9, 0, -50], handR: [-18, -10, 50] }],
    [24, { hip: [far * 0.42, 0, -6], hips: [16, 0, -8], chest: [10, 0, -10], head: [-10, 0, 14], handR: [far * 0.42 + 12, -10, 47] }, easeIn],
    [25, { hip: [far * 0.8, 0, -8], hips: [30, 0, 6], chest: [14, 0, 14], head: [-30, 0, -10], handR: [far * 0.8 + 32, -6, 42] }, linear],
    [26, { hip: [far, 0, -11.6], hips: [38, 0, 12], chest: [18, 0, 26], head: [-42, 0, -22], handR: [far + 42, -2, 36], tool: norm([-1, 0, 0.03]), handL: [far - 22, 14, 40] }, linear],
    [30, { hip: [far + 1.5, 0, -12.6], hips: [40, 0, 12], handR: [far + 43, -1, 34] }, easeOut],
    [35, { hip: [far - 2, 0, -9], hips: [24, 0, 0], chest: [10, 0, 6], head: [-24, 0, 0], handR: [far + 28, -8, 38] }],
    [42, { hip: [-2, 0, 2], hips: [-4, 0, -16], chest: [-6, 0, -20], head: [0, 0, 30], handR: [17, -14, 44], tool: norm([-0.6, 0, 0.8]), handL: [2, 18, 48], eyes: 1 }],
    [49, { ...R }], [60, {}],
  ]);
  return clip(61, 30, 6, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 23 && f < 36 ? 50 : 0, flick: mod(f / 20, 1), smoke: 0.9 }), { hit: 26, sharp: [[23, 27]] }) as unknown as C;
};
/** HIS MASKS, 57 frames, gone from his hand on 26: three of them, fanned behind his head; the whole of him turned round after the throw. */
const masks = (): C => {
  const R = restOf('prince');
  const fr = planted(R.footR, [[21, 26, [14, -6, 2.2], 6], [42, 50, R.footR, 5]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { handL: [8, 5, 33], chest: [10, 0, -20], left: norm([0, 0, 1]), openL: 0 }],
    [14, { hip: [-6, 0, -4], hips: [-6, 0, 28], chest: [-14, 0, 46], head: [2, 0, -66], handL: [-16, 17, 59], left: norm([-0.5, 0.1, 0.8]), handR: [20, -12, 42], tool: norm([-0.7, 0.3, 0.6]), eyes: 2 }, easeOut],
    [22, { hip: [-8, 0, -5], chest: [-20, 0, 52], handL: [-20, 14, 58] }],
    [25, { hip: [5, 0, -5], hips: [12, 0, -4], chest: [6, 0, -6], head: [-10, 0, 0], handL: [14, 12, 62], left: norm([0.3, 0, 1]) }, easeIn],
    [26, { hip: [10, 0, -7], hips: [24, 0, -20], chest: [22, 0, -28], head: [-32, 0, 34], handL: [37, 0, 46], left: null, openL: 1, handR: [-12, -18, 36] }, linear],
    [30, { hip: [11, 0, -8], chest: [30, 0, -40], head: [-34, 0, 44], handL: [27, -15, 30] }, easeOut],
    [40, { hip: [6, 0, -4], chest: [16, 0, -28], eyes: 1 }],
    [56, { ...R }],
  ]);
  return clip(57, 30, 6, (f) => ({ ...k(f), left: f < 5 || f >= 26 ? null : (k(f).left ?? norm([0, 0, 1])), footR: fr(f), flick: mod(f / 19, 1), smoke: 0.8 }), { hit: 26, sharp: [[24, 27]] }) as unknown as C;
};
/** THE QUEEN: THE COMB, 46 frames, on 24, carried 1.15 tiles on: up over her crown in a straight arm, all of her drawn up under it; then down. */
const COMB = (1.152 * TILE3) / BUILDS.queen.size;
const comb = (): C => {
  const R = restOf('queen');
  const on = (f: number): number => COMB * smooth(clamp01((f - 21) / 4));
  const k = keyed<P>(R, [
    [0, {}] as K,
    [8, { hip: [-3, 0, 0.4], hips: [-6, 0, -14], chest: [-16, 0, -22], head: [-6, 0, 30], handR: [-4, -14, 66], tool: norm([-0.2, 0, 1]), handL: [18, 10, 44], openL: 1, eyes: 2 }, easeOut],
    [21, { hip: [-4, 0, 0.4], chest: [-20, 0, -28], handR: [-9, -13, 66], tool: norm([-0.5, 0, 0.9]) }],
    [23, { hip: [4, 0, -3], hips: [14, 0, 6], chest: [12, 0, 6], head: [-16, 0, 0], handR: [18, -10, 60], tool: norm([0.8, 0, 0.6]), handL: [4, 17, 38] }, easeIn],
    [24, { hip: [8, 0, -7], hips: [26, 0, 12], chest: [30, 0, 14], head: [-38, 0, -10], handR: [32, -3, 26], tool: norm([0.8, 0.1, -0.56]), handL: [-10, 17, 34] }, linear],
    [28, { hip: [8, 0, -8], chest: [36, 0, 20], handR: [28, 3, 17], tool: norm([0.7, 0.3, -0.6]) }, easeOut],
    [35, { hip: [3, 0, -3], hips: [8, 0, 0], chest: [14, 0, 0], head: [-14, 0, 0], handR: [18, -8, 30], tool: norm([0.6, 0, 0.5]), eyes: 1 }],
    [45, { ...R }],
  ]);
  return clip(46, 30, 6, (f) => { const p = k(f), x = on(f); const m = (v: V3): V3 => [v[0] + x, v[1], v[2]]; return { ...p, hip: m(p.hip), handR: m(p.handR), handL: m(p.handL), footR: m(p.footR), footL: m(p.footL), flick: mod(f / 23, 1), smoke: 0.9 }; }, { hit: 24, sharp: [[22, 25]] }) as unknown as C;
};
/** INTO HER GLASS, 31 frames, gone into it by 20: the great hand mirror held up at arm's length; she looks, and is drawn into it, edge and all. */
const blinkIn = (): C => { const k = keyed<P>(restOf('queen'), [[0, {}] as K, [10, { left: norm([0, 0.1, 1]), handL: [18, 14, 56], openL: 0, head: [-16, 0, 26], chest: [-6, 0, 16], eyes: 2, elbowL: [-0.2, 1, -0.4] }, easeOut], [17, { handL: [19, 14, 58], broad: 0.7 }], [20, { into: 0.93, broad: 0.3 }, easeIn], [24, { into: 0.95 }], [27, { into: 1, smoke: 1 }]]); return clip(31, 30, 3, (f) => ({ ...k(f), left: f < 4 ? null : (k(f).left ?? norm([0, 0.1, 1])), sign: 0, torn: f > 25 ? 1 : 0, flick: mod(f / 15, 1) }), { sharp: [[16, 20]] }) as unknown as C; };
/** AND OUT OF IT, 28 frames, her stab on 11. */
const blinkOut = (): C => {
  const R = restOf('queen');
  const k = keyed<P>({ ...R, into: 0.97, left: norm([0, 0.1, 1]), handL: [18, 14, 56] }, [
    [0, {}] as K, [7, { into: 0.9, broad: 0.5, handR: [-6, -14, 64], tool: norm([-0.3, 0, 1]), chest: [-14, 0, -24], eyes: 2 }, easeOut],
    [9, { into: 0, broad: 1, hip: [0, 0, 0] }, easeIn], [10, { hip: [5, 0, -3], hips: [14, 0, 4], chest: [10, 0, 4], handR: [18, -10, 60], tool: norm([0.8, 0, 0.6]), handL: [2, 18, 44] }, linear],
    [11, { hip: [10, 0, -7], hips: [26, 0, 12], chest: [30, 0, 14], head: [-38, 0, -10], handR: [36, -3, 26], tool: norm([0.8, 0.1, -0.56]), handL: [-10, 17, 38] }, linear],
    [15, { chest: [36, 0, 20], handR: [30, 3, 17] }, easeOut], [27, { ...R, into: 0, broad: 1 }],
  ]);
  return clip(28, 30, 3, (f) => ({ ...k(f), left: f < 10 ? norm([0, 0.1, 1]) : null, torn: f < 2 ? 1 : 0, flick: mod(f / 14, 1), smoke: 1 }), { hit: 11, sharp: [[7, 12]] }) as unknown as C;
};
/** THE KING: THE CHARGE, 82 frames: braced low behind his shoulder, the sword laid back; he runs from 24 to 46 (the game carries him), its point
 *  ploughing the floor; he plants himself and drags it up over his head, and on 64 it comes down and all the line he ran bursts. */
const charge = (): C => {
  const R = restOf('king');
  const k = keyed<P>(R, [
    [0, {}] as K,
    [9, { hip: [-7, 0, -8], hips: [16, 0, -26], chest: [26, 0, -34], head: [-36, 0, 50], handR: [-16, -18, 25], tool: norm([-1, -0.16, -0.24]), handL: [22, 4, 42], openL: 0, footR: [-15, -7, 2.2], footL: [10, 7, 2.2], eyes: 2 }],
    [22, { hip: [-10, 0, -10], chest: [30, 0, -40], head: [-40, 0, 56], handR: [-19, -17, 23] }],
    [24, { hip: [6, 0, -5], hips: [34, 0, -14], chest: [24, 0, -20], head: [-48, 0, 30], handR: [-10, -20, 27], tool: norm([-1, -0.1, -0.3]), handL: [26, 8, 40] }, easeIn],
    [46, {}],
    [50, { hip: [-5, 0, -9], hips: [-8, 0, -12], chest: [4, 0, -10], head: [-14, 0, 14], footR: [-12, -7, 2.2], footL: [14, 8, 2.2], handR: [-4, -22, 26], handL: [18, 12, 34] }, easeOut],
    [59, { hip: [-6, 0, -3], hips: [-10, 0, 0], chest: [-20, 0, 0], head: [-10, 0, 0], handR: [-6, -5, 71], handL: [-6, 5, 67], tool: norm([-0.7, 0, 0.7]), flat: [0, 1, 0] }, easeIn],
    [61, { chest: [-24, 0, 0], handR: [-10, -5, 70], handL: [-10, 5, 66] }],
    [63, { hip: [6, 0, -6], hips: [16, 0, 0], chest: [10, 0, 0], head: [-20, 0, 0], handR: [18, -4, 62], handL: [17, 4, 58], tool: norm([0.8, 0, 0.6]) }, easeIn],
    [64, { hip: [10, 0, -13], hips: [30, 0, 0], chest: [32, 0, 0], head: [-46, 0, 0], handR: [36, -3, 19], handL: [32, 3, 21], tool: norm([1, 0, -0.3]) }, linear],
    [72, { hip: [10, 0, -13.6], chest: [36, 0, 0] }, easeOut],
    [81, { ...R }],
  ]);
  return clip(82, 30, 6, (f) => {
    const p = k(f);
    if (f < 24 || f >= 46) return { ...p, flick: mod(f / 27, 1), smoke: 0.9 };
    const q = (f - 24) / 8, a = q * TAU, r = steps(q, 46, 9), l = steps(q + 0.5, 46, 9);
    return { ...p, hip: [6, 2 * Math.sin(a), -5 + 1.8 * Math.cos(a * 2)] as V3, footR: [r[0] + 4, -6, r[2]] as V3, footL: [l[0] + 4, 6, l[2]] as V3, toeR: r[2] > 2.4 ? 36 : 0, toeL: l[2] > 2.4 ? 36 : 0, trail: [-9, 0, 0] as V3, lift: 6, flick: mod(q, 1), smoke: 1.3 };
  }, { hit: 64, sharp: [[62, 65], [24, 24]] }) as unknown as C;
};
/** THE CROWN'S WEIGHT, 169 frames: his fist closes on his own crown and flings it up (gone from his head on 33); his arm holds it there in the air,
 *  trembling with it; on 123 he drags it down; and it comes home to his head on 156. */
const weight = (): C => {
  const R = restOf('king');
  const k = keyed<P>(R, [
    [0, {}] as K,
    [14, { hip: [-2, 0, -4], chest: [18, 0, -6], head: [10, 0, 0], handL: [6, 8, 61], openL: 0.6, elbowL: [0.2, 1, 0], eyes: 2 }],
    [26, { hip: [-3, 0, -7], chest: [24, 0, -8], handL: [8, 6, 59], openL: 0 }],
    [33, { hip: [0, 0, 1], hips: [-6, 0, 0], chest: [-16, 0, 14], head: [-24, 0, 0], handL: [4, 14, 74], openL: 1 }, easeIn],
    [44, { hip: [-2, 0, -2], chest: [-12, 0, 16], handL: [8, 16, 72], openL: 0.8 }],
    [112, { hip: [-3, 0, -7], hips: [0, 0, 0], chest: [-8, 0, 16], handL: [8, 15, 66], openL: 0.3 }],
    [118, { hip: [-4, 0, -3], chest: [-20, 0, 18], handL: [0, 15, 72], openL: 0 }],
    [123, { hip: [6, 0, -13], hips: [24, 0, 0], chest: [36, 0, -10], head: [-30, 0, 0], handL: [27, 6, 12] }, easeIn],
    [134, { hip: [5, 0, -12], chest: [34, 0, -8], handL: [25, 7, 13] }, easeOut],
    [146, { hip: [0, 0, -4], hips: [4, 0, 0], chest: [4, 0, 6], head: [-14, 0, 0], handL: [10, 12, 60], openL: 1 }],
    [156, { hip: [0, 0, -5], chest: [12, 0, 0], head: [-4, 0, 0], handL: [6, 8, 62] }],
    [168, { ...R }],
  ]);
  return clip(169, 30, 16, (f) => { const p = k(f), t = f > 46 && f < 116 ? (f % 32 < 16 ? 0.9 : -0.9) : 0; return { ...p, handL: [p.handL[0] + t, p.handL[1], p.handL[2] - t] as V3, crown: f >= 33 && f < 156 ? 0 : 1, flick: mod(f / 40, 1), smoke: 0.8 }; }, { hit: 123, sharp: [[31, 33], [121, 123], [156, 156]] }) as unknown as C;
};

// ================================================================================================ ALL OF THEM
/** (the tool falls out of the hand as he dies: it lies by him) */
const letsGo = (c: C, from: number, till: number): C => over(c, (f) => ({ drop: f < from ? 0 : Math.max(0.02, clamp01((f - from) / (till - from))) }));
const LISTS: Record<Palace, () => Record<string, C>> = (() => {
  const w = (o: Partial<Way>): Way => ({ limp: 0, sway: 1.2, pace: 1.6, fps: 15, frames: 10, idle: 24, ...o });
  const servant = (who: Palace, o: Partial<Way>, attack: C): Record<string, C> => {
    const R = restOf(who), wk = as(walk(F(who), w(o)));
    return {
      idle: more(as(idle(F(who), w(o))), { step: 4 }),
      // (they RUN at you: thrown forward, what they hold carried across them)
      walk: more(over(wk, (f, p) => { const a = (f / 10) * TAU; return who === 'groom'
        ? { hips: [16, p.hips[1], p.hips[2]] as V3, chest: [18, p.chest[1], 12 - 12 * Math.cos(a)] as V3, head: [-26, 0, -6] as V3, handR: [12 + 3 * Math.cos(a), -17, 33 + Math.sin(a * 2)] as V3, tool: norm([0.62, -0.16, 0.8]), handL: [10 - 12 * Math.cos(a), 14, 33 - 4 * Math.cos(a)] as V3, openL: 0.2 }
        : { hips: [20, p.hips[1], p.hips[2]] as V3, chest: [28, p.chest[1], -8 * Math.cos(a)] as V3, head: [-40, 0, 0] as V3, handR: [R.handR[0] + 5 + 1.5 * Math.cos(a), -7.6, 26 + 1.5 * Math.sin(a * 2)] as V3, handL: [R.handL[0] + 5 + 1.5 * Math.cos(a), 5, 28 + 1.5 * Math.sin(a * 2)] as V3, tool: norm([0.6, 0, 0.8]) }; }), { step: 1 }),
      attack, die: more(letsGo(as(freed(F(who), 45)), 2, 9), { step: 4 }), reel: more(over(as(reel(F(who), 13)), () => (who === 'gardener' ? { tool: norm([0.1, -0.4, 1]) } : {})), { step: 3 }),
      doze: more(as(doze(F(who))), { step: 8 }), wake: as(wake(F(who))), fly: more(letsGo(as(fly(F(who))), 0, 9), { step: 3, sharp: [[0, 4], [8, 11]] }),
    };
  };
  const order = (who: Palace): Record<string, C> => {
    const R = restOf(who);
    // (utterly still: only the cloak's hem and the eyes)
    const still = clip(32, 10, 8, (f) => { const a = (f / 32) * TAU; return { ...R, trail: [1.4 * Math.sin(a), 1.4 * Math.cos(a), 0] as V3, whip: 3 * Math.sin(a), eyes: 1, flick: f / 32 }; }, { loop: true }) as unknown as C;
    const run = clip(10, 30, 2, (f) => { const a = (f / 10) * TAU, r = steps(f / 10, 44, 6), l = steps(f / 10 + 0.5, 44, 6); return { ...R, hip: [3, 0, -3.4] as V3, hips: [20, 0, 6 * Math.cos(a)] as V3, chest: [14, 0, -6 * Math.cos(a)] as V3, head: [-28, 0, 4] as V3, footR: [r[0], -4, r[2]] as V3, footL: [l[0], 4, l[2]] as V3, toeR: r[2] > 2.3 ? 34 : 0, toeL: l[2] > 2.3 ? 34 : 0, trail: [-8, 1.5 * Math.sin(a), 0] as V3, lift: 4 + 1.4 * Math.sin(a), whip: 4 * Math.cos(a), flick: f / 10 }; }, { loop: true }) as unknown as C;
    return {
      idle: still, walk: run, attack: palm(who), die: empties(who), reel: more(over(as(reel(F(who), 13)), () => ({ hush: 0, tool: null })), { step: 3 }), knife: cast(who), rush: rush(who),
      doze: more(as(doze(F(who))), { step: 10 }), wake: more(as(wake(F(who))), { step: 3 }), fly: more(over(as(fly(F(who))), (f) => ({ mask: f < 3 ? 1 : 2, hush: 0, torn: who === 'mask' ? clamp01(f / 20) : 0 })), { step: 3, sharp: [[0, 4], [8, 11]] }),
    };
  };
  const royal = (who: Palace, idleN: number, walkN: number, fps: number, pace: number, rl: number, step: number): Record<string, C> => ({ idle: wavers(who, idleN), walk: sweeps(who, walkN, fps, pace, step), attack: who === 'princess' ? lash() : who === 'prince' ? thrust() : who === 'queen' ? comb() : charge(), die: blown(who, 49), reel: edgeOn(who, rl) });
  const after = (who: Palace): Record<string, C> => ({ doze: lies(who), wake: stands(who), fly: flung(who) });
  return {
    groom: () => servant('groom', {}, whistle()),
    gardener: () => servant('gardener', { limp: 0.3 }, lunge()),
    lady: () => ({
      idle: more(as(idle(F('lady'), w({ sway: 0.6 }))), { step: 4 }), walk: glide([1, 0], 8, 30, 4, { hips: [9, 0, 0], chest: [6, 0, -10] }), attack: flash(), die: more(letsGo(as(freed(F('lady'), 73)), 2, 9), { step: 5 }), reel: more(as(reel(F('lady'), 13)), { step: 3 }),
      glideBack: glide([-1, 0], 8, 30, 4, { hips: [-5, 0, 0], chest: [2, 0, -10], handL: [16, 12, 40], openL: 1 }), glideLeft: glide([0, 1], 8, 30, 4, { hips: [2, 7, 0], chest: [2, 4, -12] }), glideRight: glide([0, -1], 8, 30, 4, { hips: [2, -7, 0], chest: [2, -4, -8] }),
      doze: more(as(doze(F('lady'))), { step: 8 }), wake: more(as(wake(F('lady'))), { step: 3 }), fly: more(letsGo(as(fly(F('lady'))), 0, 9), { step: 3, sharp: [[0, 4], [8, 11]] }),
    }),
    guest: () => order('guest'), armed: () => order('armed'), mask: () => order('mask'),
    princess: () => ({ ...royal('princess', 28, 12, 20, 2.5, 13, 3), snare: snare(), ...after('princess') }),
    prince: () => ({ ...royal('prince', 24, 12, 30, 2.5, 16, 2), masks: masks(), ...after('prince') }),
    queen: () => ({ ...royal('queen', 28, 16, 12, 2.5, 13, 4), blinkIn: blinkIn(), blinkOut: blinkOut(), ...after('queen') }),
    king: () => ({ ...royal('king', 36, 18, 10, 2.5, 13, 3), weight: weight(), ...after('king') }),
  };
})();
const memo = new Map<string, Record<string, C>>();
const cloths = new Map<string, (f: number) => P>();
export function palaceLists(w: Palace): Record<string, C> { let l = memo.get(w); if (!l) { l = LISTS[w](); memo.set(w, l); } return l; }
export function palacePose(w: Palace, list: string, f: number): P {
  const key = `${w}:${list}`;
  let c = cloths.get(key);
  if (!c) { c = cloth(F(w), palaceLists(w)[list] as unknown as CityClip<CityPose>) as unknown as (f: number) => P; cloths.set(key, c); }
  return c(f);
}
void isRoyal;

// ================================================================================================ THE SWAN
type SK = Key<SwanPose>;
const S0 = SWAN_REST;
/** Its neck: up like a snake; the S of its anger; along the ground like a lance; laid back asleep along its wing. */
const LOW = { n1: [8, 0, 2] as V3, n2: [14, 0, 3] as V3, n3: [24, 0, 1] as V3, head: [2, 0, 0] as V3 };
const HIGH = { n1: [6, 0, 6] as V3, n2: [-1, 0, 16] as V3, n3: [3, 0, 25] as V3, head: [14, 0, 0] as V3 };
const COIL = { n1: [11, 0, 5] as V3, n2: [-12, 0, 16] as V3, n3: [1, 0, 17] as V3, head: [0, 0, 0] as V3 };
const ASLEEP = { n1: [11, 0, 5] as V3, n2: [2, 5, 11] as V3, n3: [-11, 4.6, 5.4] as V3, head: [16, 0, 168] as V3 };
const swanLists = (): Record<string, CityClip<SwanPose>> => {
  const gait = (f: number, n: number, high: number, go: number): Partial<SwanPose> => { const l = steps(f / n, go, high), r = steps(f / n + 0.5, go, high); return { footL: [l[0] + 0.5, 3.4, l[2] - 1.4], footR: [r[0] + 0.5, -3.4, r[2] - 1.4] }; };
  const GOES = 1.4 * TILE3 * 0.4;
  /** THE LUNGE, 33 frames, on 15, 1.1 tiles before it: crouched, the wings up like sails, the neck coiled, hissing; then off the ground breast first,
   *  the neck shot out and the bend of the wing brought down over it like a club. */
  const X = 17;
  const bite = keyed<SwanPose>(S0, [
    [0, {}] as SK,
    [5, { at: [-3, 0, 0], lean: -14, ...COIL, L: SAIL, R: SAIL, gape: 0.9, eyes: 2 }, easeOut],
    [12, { at: [-6, 0, -2.4], lean: -20, ...COIL, head: [-6, 0, 0], gape: 1, L: SAIL, R: { ...SAIL, wri: [-1, 6, 16], tip: [-6, 6, 23] }, footL: [3, 4, 0.8], footR: [-5, -4, 0.8] }],
    [13, { at: [2, 0, 1], lean: -4, footR: [-3, -4, 0.8] }, linear],
    [14, { at: [X - 5, 0, 6], lean: 6, yaw: 10, ...HIGH, R: { ...WIDE, elb: [3, 4, 5], wri: [9, 8, 9], tip: [10, 15, 14] }, L: { ...WIDE, wri: [-2, 13, 9], tip: [-8, 20, 12] }, footL: [X - 8, 3.4, 5], footR: [X - 14, -3.4, 5] }, linear],
    [15, { at: [X, 0, 2.4], lean: 15, yaw: 20, n1: [9, 0, 3], n2: [16, 0, 3], n3: [25, -1, 2], head: [10, 0, -12], gape: 0.1, R: { elb: [5, 3, 1], wri: [14.5, 3.4, 0.4], tip: [16, 9, -7], sec: [-0.8, 0.5, 0.3], pri: [-0.3, 0.9, -0.5] }, L: { ...WIDE, wri: [-4, 13, 7], tip: [-12, 18, 10] }, footL: [X + 4, 4, 0.8], footR: [X - 9, -3.6, 2] }, linear],
    [19, { at: [X + 1, 0, 0.6], lean: 13, R: { elb: [5, 3.4, -1], wri: [13, 5, -5], tip: [13, 12, -10], sec: [-0.8, 0.5, 0.2], pri: [-0.4, 0.9, -0.3] }, footR: [X - 6, -3.6, 0.8] }, easeOut],
    [26, { at: [X * 0.4, 0, 0], lean: 0, yaw: 0, ...HIGH, L: BUSK, R: BUSK, gape: 0.4, footL: [X * 0.4 + 2, 3.4, 2.4], footR: [X * 0.4 - 3, -3.4, 0.8], eyes: 1 }],
    [32, { ...S0 }],
  ]);
  const die = keyed<SwanPose>(S0, [
    [0, { at: [-2, 0, 2], lean: -18, ...HIGH, L: SAIL, R: SAIL, gape: 1, eyes: 2, many: 1 }] as SK,
    [4, { at: [-6, 0, 7], lean: -34, roll: 20, n1: [4, 0, 6], n2: [-8, 2, 12], n3: [-16, 3, 10], head: [-30, 0, 0], L: WIDE, R: WIDE, footL: [2, 4, 6], footR: [0, -3, 5] }, easeOut],
    [10, { at: [-8, 0, -4], lean: 4, roll: 74, n1: [8, 2, 0], n2: [16, 3, 0], n3: [23, 3, -2], head: [10, 0, 0], L: { ...WIDE, tip: [-6, 18, 4] }, R: FOLD, footL: [-9, 8, 5], footR: [-12, 5, 3], gape: 0.5, eyes: 0 }, easeIn],
    [14, { at: [-8, 0, -4.6], roll: 82, L: { elb: [-3, 4, 1], wri: [0, 12, 4], tip: [-8, 17, 3], sec: [-0.9, 0.4, 0], pri: [-0.9, 0.4, 0] } }, easeOut],
    [18, { L: { elb: [-5, 2.6, 1], wri: [1, 7, 3], tip: [-8, 9, 3], sec: [-1, 0.1, 0], pri: [-1, 0.1, 0] }, gape: 0.2 }], [48, {}]]);
  const fall = keyed<SwanPose>(S0, [
    [0, { at: [-3, 0, 4], lean: -30, ...HIGH, L: WIDE, R: WIDE, gape: 1, eyes: 0, many: 0.8 }] as SK,
    [5, { at: [-10, 0, 16], lean: -110, L: DOWN, R: SAIL, n1: [8, 0, 1], n2: [15, 2, 5], n3: [20, 4, 11], footL: [-16, 3, 20], footR: [-15, -3, 18] }, linear],
    [10, { at: [-17, 0, 4], lean: -196, L: WIDE, R: DOWN, footL: [-14, 4, 22], footR: [-13, -4, 21] }, linear],
    [12, { at: [-19, 0, -2], lean: -186, roll: 14, n1: [8, 0, 2], n2: [15, 0, 5], n3: [22, 2, 7], L: { ...WIDE, tip: [-4, 20, -2] }, R: { ...WIDE, tip: [-8, 18, -2] }, footL: [-17, 4, 15], footR: [-16, -4, 14] }, easeIn],
    [15, { at: [-21, 0, 0] }, easeOut], [18, { at: [-22, 0, -3], gape: 0.3 }, easeIn], [23, {}]]);
  const wakes = keyed<SwanPose>({ ...S0, ...ASLEEP, L: FOLD, R: FOLD, at: [0, 0, -4.6], eyes: 0 }, [[0, {}] as SK, [4, { ...COIL, head: [-10, 0, 40], eyes: 2, at: [0, 0, -2] }, easeOut], [7, { ...HIGH, at: [0, 0, 2], lean: -12, L: SAIL, R: SAIL, gape: 1 }, easeOut], [12, { ...S0 }]]);
  return {
    // (roused: the neck's S, the wings up over the back, the head going from side to side)
    idle: clip(36, 15, 4, (f) => { const a = (f / 36) * TAU; return { ...S0, at: [0, 0, 0.4 * Math.sin(a * 2)] as V3, lean: -2 + 1.5 * Math.sin(a), n2: [S0.n2[0] + 1.5 * Math.sin(a), 1.4 * Math.cos(a), S0.n2[2]] as V3, n3: [S0.n3[0], 2.6 * Math.sin(a), S0.n3[2]] as V3, head: [10 + 4 * Math.sin(a * 2), 0, 26 * Math.sin(a)] as V3, gape: Math.max(0, Math.sin(a * 2 + 1)) > 0.8 ? 0.5 : 0 }; }, { loop: true }),
    walk: clip(12, 30, 2, (f) => { const a = (f / 12) * TAU; return { ...S0, ...gait(f, 12, 3, GOES), at: [0, 0.8 * Math.sin(a), 0.4 * Math.cos(a * 2)] as V3, roll: 7 * Math.sin(a), yaw: 5 * Math.cos(a), lean: 3, n1: [9, 0, 3] as V3, n2: [1 + 2 * Math.sin(a * 2), 0, 14] as V3, n3: [10 + 2 * Math.sin(a * 2), -0.8 * Math.sin(a), 21] as V3, head: [12, -6 * Math.sin(a), 0] as V3 }; }, { loop: true, carry: (f) => [(f / 12) * GOES, 0] }),
    attack: clip(33, 30, 3, (f) => { const p = bite(f); return f > 5 && f < 13 ? { ...p, head: [p.head[0], 0, f % 4 < 2 ? 5 : -5] as V3 } : p; }, { hit: 15, sharp: [[12, 17]] }),
    die: clip(49, 30, 4, (f) => ({ ...die(f), burst: (f + 1) / 49, dead: f > 5 ? 1 : 0 }), { sharp: [[0, 6]] }),
    reel: clip(15, 30, 3, (f) => ({ ...keyed<SwanPose>(S0, [[0, { at: [-2, 0, 1], lean: -16, n3: [-4, 3, 22], gape: 0.8 }] as SK, [2, { at: [-6, 0, 3], lean: -30, roll: -14, yaw: -16, n1: [4, 0, 6], n2: [-10, 4, 12], n3: [-17, 7, 12], head: [-20, 0, -20], L: WIDE, R: SAIL, gape: 1, eyes: 2, many: 0.3 }], [7, { at: [-4, 0, -1], lean: 6, roll: 0, yaw: 0, ...HIGH, L: BUSK, R: BUSK }], [14, { ...S0, many: 0.3 }]])(f), burst: (f + 1) / 15 * 0.5 }), { sharp: [[0, 2]] }),
    // THE CHARGE: over the grass on its toes, the neck out like a lance, the wings beating it on
    run: clip(12, 30, 2, (f) => { const a = (f / 12) * TAU, u = 0.5 + 0.5 * Math.cos(a); const m = (p: V3, q: V3): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)]; const W = { elb: m(DOWN.elb, WIDE.elb), wri: m(DOWN.wri, [2, 13, 12]), tip: m(DOWN.tip, [-1, 19, 19]), sec: m(DOWN.sec, WIDE.sec), pri: m([-0.7, 0.7, 0.3], [-0.6, 0.8, 0.2]) }; return { ...S0, ...gait(f, 12, 6, GOES), at: [1, 0, 4 - 3 * Math.cos(a - 0.6)] as V3, lean: 9 - 4 * Math.sin(a), ...LOW, n3: [24, 0, 3 + 2 * Math.sin(a)] as V3, gape: 0.8, eyes: 2, L: W, R: W }; }, { loop: true, carry: (f) => [(f / 12) * GOES, 0] }),
    doze: clip(30, 10, 10, (f) => { const b = Math.sin((f / 30) * TAU); return { ...S0, ...ASLEEP, at: [0, 0, -4.6 + 0.4 * b] as V3, L: FOLD, R: FOLD, footL: [1, 3, 0.8] as V3, footR: [0, -3, 0.8] as V3, eyes: 0 }; }, { loop: true }),
    wake: clip(13, 30, 2, wakes, { sharp: [[0, 1]] }),
    fly: clip(24, 30, 3, (f) => ({ ...fall(f), burst: (f + 1) / 24 * 0.7, dead: 1 }), { sharp: [[0, 4], [9, 12]] }),
  };
};
let swans: Record<string, CityClip<SwanPose>> | null = null;
export const swanClips = (): Record<string, CityClip<SwanPose>> => (swans ??= swanLists());
