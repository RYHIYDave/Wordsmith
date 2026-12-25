// THE CITY'S SMALL ONES ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own moment
// (godot/scripts/act2/hushed.gd, scribe.gd, fieldhand.gd, patient.gd, rat.gd, inkling.gd), and a few the old have not: `doze` (not yet woken),
// `wake`, `fly` (struck down and thrown). Each move is told by the body only; cloth, knots and hair come after it by a sum of their own (`cloth`).
import { TILE3, clamp01, easeIn, easeOut, jointsOf, keyed, lerp, linear, mod, planted, smooth, D, TAU } from './desert_kit';
import type { Clip, Key } from './desert_kit';
import { norm } from './skeleton';
import type { V3 } from './skeleton';
import { REST, folkFrame } from './city_folk';
import type { CityPose, Folk } from './city_folk';
import { INK_REST, RAT_FEET, RAT_REST } from './city_beasts';
import type { InkPose, RatPose } from './city_beasts';
import { breathing } from './hushed_head';

export interface CityClip<P> extends Clip<P> { fps: number; step: number; sharp?: readonly (readonly [number, number])[] }
type K = Key<CityPose>;
type C = CityClip<CityPose>;
export const clip = <P>(frames: number, fps: number, step: number, pose: (f: number) => P, more: Partial<CityClip<P>> = {}): CityClip<P> => ({ frames, fps, step, pose, ...more });

/** THEIR CLOTH AFTER THEM: springs that chase where they go, worked out once for a whole list. */
export function cloth(who: Folk, c: C): (f: number) => CityPose {
  const n = c.frames;
  const k = 30 / c.fps;
  const pose = (f: number): CityPose => c.pose(c.loop ? mod(f, n) : Math.max(0, Math.min(n - 1, f)));
  const go = (f: number): readonly [number, number] => (c.carry ? c.carry(f) : [0, 0]);
  const Fm = folkFrame(who);
  const mid = (f: number): V3 => { const p = pose(f), g = go(f); const h = jointsOf(Fm, p).chest.to([0, 0, 38]); return [(p.hip[0] + h[0]) / 2 + g[0] + p.by[0], (p.hip[1] + h[1]) / 2 + g[1] + p.by[1], p.hip[2] + p.by[2]]; };
  const turn = (f: number): number => { const p = pose(f); return p.hips[2] + p.chest[2] * 0.6; };
  const out: CityPose[] = [];
  const x = [0, 0, 0, 0], v = [0, 0, 0, 0], cap = [11, 7, 50, 8];
  for (let f = c.loop ? -2 * n : 0; f < n; f++) {
    const still = !c.loop && f === 0;
    const a = mid(f), b = still ? a : mid(f - 1);
    const m = [a[0] - b[0], a[1] - b[1], a[2] - b[2]].map((q) => q / k);
    const w = still ? 0 : (turn(f) - turn(f - 1)) / k;
    const want = [-m[0] * 2.8, -m[1] * 2.8, -w * 4, Math.max(0, -m[2]) * 2.4];
    for (let i = 0; i < 4; i++) {
      const N = Math.max(3, Math.round(3 * k));
      for (let j = 0; j < N; j++) { v[i] += ((want[i] - x[i]) * 0.3 - v[i] * 0.62) * (k / N); x[i] += v[i] * (k / N) * 1.6; }
      x[i] = Math.max(-cap[i], Math.min(cap[i], x[i]));
    }
    if (f >= 0) { const p = pose(f); out.push({ ...p, trail: [p.trail[0] + x[0], p.trail[1] + x[1], 0], whip: p.whip + x[2], lift: p.lift + Math.max(0, x[3]) }); }
  }
  return (f) => out[Math.max(0, Math.min(n - 1, Math.round(c.loop ? mod(f, n) : f)))];
}
/** A foot on the floor for half its round, going back under him at just his pace, then through. */
export const steps = (q: number, go: number, high: number): V3 => { const k = mod(q, 1), h = go / 4; return k < 0.5 ? [h - k * go, 0, 2.2] : [-h + go / 2 * smooth((k - 0.5) * 2), 0, 2.2 + high * Math.sin((k - 0.5) * TAU)]; };

// ------------------------------------------------------------------------------------------------ WHAT ALL PEOPLE OF IT DO
export interface Way { limp: number; sway: number; pace: number; fps: number; frames: number; idle: number }
/** STANDING: they breathe, sway, the head turning after something; a leak of the Hush now and then through the cloth. */
export const idle = (who: Folk, w: Way): C => clip(w.idle, 10, 2, (f) => {
  const R = REST[who], a = (f / w.idle) * TAU, b = Math.sin(a * 2);
  return { ...R, hip: [R.hip[0] + 0.5 * Math.sin(a), w.sway * Math.cos(a), R.hip[2] - 0.35 * b], hips: [R.hips[0], 1.6 * Math.sin(a), R.hips[2]], chest: [R.chest[0] + 2.2 * b, R.chest[1] - 2.4 * Math.sin(a), R.chest[2] + 3 * Math.cos(a)],
    head: [R.head[0] - 2 * b, R.head[1] + 5 * Math.sin(a + 0.6), R.head[2] + 7 * Math.sin(a)],
    handR: [R.handR[0] + 0.9 * Math.sin(a + 1), R.handR[1], R.handR[2] + 1.6 * Math.sin(a * 2 + 0.6)], handL: [R.handL[0] + 0.9 * Math.sin(a + 2.4), R.handL[1], R.handL[2] + 1.6 * Math.sin(a * 2 + 2.2)],
    openL: R.openL * (0.85 + 0.15 * b), };
}, { loop: true });
/** NOT YET WOKEN: on their feet, everything hanging: the head on the breast, the arms before them, the eyes shut. */
export const DOZES: Record<string, Partial<CityPose>> = {};
const dozing = (who: Folk): Partial<CityPose> => {
  if (DOZES[who]) return DOZES[who];
  const R = REST[who], held = R.tool !== null;
  return { hip: [0, 0, -1.4], hips: [4, 0, 0], chest: [25, 3, 0], head: [30, 6, 6], eyes: 0, handR: held ? [10, -13, 27] : [11, -8, 23], handL: [12, 8, 24], openR: held ? 0 : 0.3, openL: 0.3, hush: 0, ...(held && who !== 'scribe' ? { tool: norm([0.12, -0.42, -0.9]) } : {}) };
};
export const doze = (who: Folk): C => clip(30, 10, 5, (f) => { const p = { ...REST[who], ...dozing(who) }, a = (f / 30) * TAU; return { ...p, hip: [0.6 * Math.sin(a), 1.2 * Math.cos(a), p.hip[2] - 0.4 * Math.sin(a)], chest: [p.chest[0] + 2 * Math.sin(a), p.chest[1] + 2.5 * Math.cos(a), 0], head: [p.head[0] + 3 * Math.sin(a + 0.7), p.head[1] + 4 * Math.cos(a), p.head[2]] }; }, { loop: true });
/** WOKEN: the head snaps up, the shoulders after it, as if somebody had pulled a string. */
export const wake = (who: Folk): C => {
  const R = REST[who];
  const k = keyed<CityPose>({ ...R, ...dozing(who) }, [
    [0, {}] as K,
    [3, { chest: [2, -4, -6], head: [-34, -8, -10], eyes: 2, hip: [-1.4, 0, 0], handR: [6, -13, 28], handL: [7, 13, 29], openL: 1, openR: R.openR, tool: R.tool }, easeOut],
    [7, { chest: [4, 3, 4], head: [-26, 6, 8] }],
    [12, { ...R, hush: 0 }],
  ]);
  return clip(13, 30, 2, (f) => k(f), { sharp: [[0, 1]] });
};
/** THEY COME: a lurch, one leg dragged after the other, the body thrown over the foot that stands, the hands reaching. */
export const walk = (who: Folk, w: Way): C => {
  const go = w.pace * TILE3 * (w.frames / w.fps);
  return clip(w.frames, w.fps, 1, (f) => {
    const R = REST[who], p = f / w.frames, a = p * TAU;
    const r = steps(p, go, 5), l = steps(p + 0.5, go, w.limp ? 2 : 5);
    const drag = w.limp * Math.max(0, Math.sin(a + 0.4));
    return { ...R, hip: [1.5 + 0.8 * Math.sin(a * 2), 1.9 * Math.sin(a), R.hip[2] - 1.2 - 1.1 * Math.cos(a * 2) - 1.4 * drag], hips: [9, 5 * Math.sin(a), 9 * Math.cos(a)], chest: [R.chest[0] + 7 + 3 * Math.sin(a * 2), R.chest[1] - 7 * Math.sin(a), R.chest[2] - 12 * Math.cos(a)],
      head: [R.head[0] - 5, R.head[1] + 8 * Math.sin(a), 5 * Math.cos(a)], footR: [r[0] + 1, -4.2, r[2]], footL: [l[0] + 1, 4.2, l[2]], toeR: r[2] > 2.3 ? 24 * (1 - mod(p, 1)) + 6 : 0, toeL: l[2] > 2.3 ? 28 : 0,
      handR: [R.handR[0] + 2 + 2.6 * Math.cos(a), R.handR[1], R.handR[2] + 2 * Math.sin(a * 2)], handL: [R.handL[0] + 2 - 2.6 * Math.cos(a), R.handL[1], R.handL[2] + 2 * Math.sin(a * 2 + 1)] };
  }, { loop: true, carry: (f) => [(f / w.frames) * go, 0] });
};
/** STRUCK: thrown half round off his standing foot, the head last. */
export const reel = (who: Folk, frames: number): C => {
  const R = REST[who], e = frames - 1;
  const fr = planted(R.footR, [[1, 4, [-10, -6.5, 2.2], 3], [e - 4, e, R.footR, 3]]);
  const t = R.tool ? { tool: norm([R.tool[0] - 0.7, R.tool[1] - 0.6, R.tool[2] * 0.5] as V3) } : {};
  const k = keyed<CityPose>(R, [
    [0, { hip: [-2, 0, -1.6], hips: [-6, -4, -16], chest: [-12, -8, -24], head: [-14, -10, -24], eyes: 2 }] as K,
    [2, { hip: [-6, -1, -3], hips: [-11, -7, -26], chest: [-24, -13, -42], head: [-20, -18, -40], handL: [2, 16, 56], handR: [-14, -17, 33], openR: R.openR, openL: 1, hush: 1.1, ...t }],
    [6, { hip: [-6, 0, -4.4], hips: [0, -2, -14], chest: [16, -4, -20], head: [20, -6, -8], handL: [13, 8, 38], handR: [2, -14, 31], hush: 0.6 }],
    [e, { ...R }],
  ]);
  return clip(frames, 30, 2, (f) => ({ ...k(f), footR: fr(f), flick: f / frames }), { sharp: [[0, 3]] });
};
/** STRUCK DOWN AND THROWN: off both feet, folded round the blow, down on his shoulders, the legs after him, one slide, and he lies. */
export const fly = (who: Folk): C => {
  const R = REST[who];
  const k = keyed<CityPose>(R, [
    [0, { hip: [-3, 0, 0], hips: [-10, 0, -12], chest: [24, -4, -10], head: [20, 0, 0], handL: [20, 9, 40], handR: [20, -9, 38], openL: 1, openR: 1, eyes: 2, tool: null, hush: 0.8 }] as K,
    [4, { hip: [-10, 0, 7], hips: [-48, 0, -12], chest: [30, -4, -14], head: [26, 0, 0], footR: [14, -6, 23], footL: [17, 6, 29], handL: [16, 10, 50], handR: [15, -10, 46], hatOff: 1, gag: 0, jaw: 0.8, hush: 1.4 }, easeOut],
    [9, { hip: [-18, 0, -13], hips: [-84, 0, -10], chest: [-2, 0, -8], head: [-12, 0, 10], footR: [2, -8, 24], footL: [6, 9, 30], handL: [-30, 24, 24], handR: [-28, -24, 20], kneeR: [0.4, -0.2, 1], kneeL: [0.4, 0.2, 1], eyes: 1 }, easeIn],
    [11, { hip: [-19, 0, -22.4], hips: [-88, 0, -8], chest: [2, 0, -4], head: [6, 0, 14], footR: [4, -9, 12], footL: [6, 8, 16], handL: [-38, 24, 5], handR: [-36, -23, 4] }, linear],
    [14, { hip: [-22, 0, -20.6], hips: [-84, 0, -6], chest: [-4, 0, -4], head: [-10, 0, 20], footR: [2, -10, 5], footL: [3, 8, 9], handL: [-42, 22, 8], handR: [-40, -22, 7], hush: 1 }, easeOut],
    [19, { hip: [-24, 0, -23.6], hips: [-88, 0, -6], chest: [-2, 0, -4], head: [-4, 0, 34], footR: [1, -10, 2.2], footL: [2, 8, 2.4], handL: [-44, 20, 2], handR: [-40, -22, 2], openL: 0.5, openR: 0.5, eyes: 0, jaw: 0.4, hush: 0 }, easeIn],
    [23, {}],
  ]);
  return clip(24, 30, 2, (f) => ({ ...k(f), dead: 1, flick: f / 24, outR: -34, outL: 34 }), { sharp: [[0, 11]] });
};
/** LYING ON HIS FACE, his head to one side, the arms where they fell. */
const PRONE: Partial<CityPose> = { hip: [3, 0, -22.6], hips: [86, 0, 6], chest: [3, 0, -4], head: [-10, 6, 48], footR: [-23, -6, 2.4], footL: [-24, 5, 2.4], toeR: 64, toeL: 64, kneeR: [0.2, -0.3, -1], kneeL: [0.2, 0.3, -1], handR: [25, -17, 2], handL: [31, 12, 2], openR: 0.4, openL: 0.4, elbowR: [0, -1, 0.1], elbowL: [0, 1, 0.1] };
/** THE HUSH LEAVES THEM (his pick of October): the cloth slips from the mouth, the head goes back, and all that was kept in him goes up out of
 *  him in one great breath; then there is nothing that holds him. His knees, his hands, his face. A man again, asleep. `fps` 20. */
export const freed = (who: Folk, frames: number): C => {
  const R = REST[who], e = frames - 1;
  const k = keyed<CityPose>(R, [
    [0, { hip: [-2, 0, -1], hips: [-4, 0, -8], chest: [-8, -4, -12], head: [-12, -6, -10], eyes: 2, tool: R.tool }] as K,
    [3, { hip: [-3, 0, 0.6], hips: [-10, 0, 0], chest: [-22, 0, 0], head: [-40, 0, 0], handR: [-6, -20, 38], handL: [-5, 20, 41], openR: 1, openL: 1, gag: 0, jaw: 1, hush: 1.6, tool: null }, easeOut],
    [6, { chest: [-27, 0, 0], head: [-46, 0, 0], hush: 3, handR: [-9, -22, 41], handL: [-8, 22, 44], eyes: 1 }],
    [12, { hip: [-3, 0, -0.4], chest: [-24, 3, 0], head: [-42, 5, 0], hush: 3 }],
    [16, { hip: [0, 0, -13.4], hips: [2, 0, 0], chest: [4, 0, 0], head: [0, 6, 0], footR: [-13, -4.6, 2.6], footL: [-12, 4.6, 2.6], toeR: 58, toeL: 58, kneeR: [1, -0.2, -0.4], kneeL: [1, 0.2, -0.4], handR: [4, -12, 14], handL: [5, 12, 15], openR: 0.3, openL: 0.3, hush: 1.4, eyes: 0, jaw: 0.6 }, easeIn],
    [19, { hip: [0, 1, -14.2], chest: [16, 7, 4], head: [26, 10, 0], hush: 0.8 }, easeOut],
    [24, { hip: [0, -1, -13.8], chest: [12, -7, -4], head: [30, -8, 0], hush: 0.3 }],
    [29, { hip: [2, 0, -16.5], hips: [44, 0, 4], chest: [30, 0, -4], head: [20, 0, 10], handR: [24, -12, 6], handL: [27, 11, 8], hush: 0 }, easeIn],
    [32, { ...PRONE, hip: [3, 0, -21.4], jaw: 0.3 }, easeIn],
    [35, { ...PRONE }, easeOut],
    [e, {}],
  ]);
  return clip(frames, 20, 2, (f) => ({ ...k(f), dead: f >= 14 ? 1 : 0, flick: mod(f / 14, 1), way: [-0.12, -1.15] }), { sharp: [[0, 6], [14, 17], [28, 34]] });
};

// ------------------------------------------------------------------------------------------------ THE HUSHED: THE LUNGE AND GRAB
/** 43 frames, the hands shut on frame 18: he rears back off his front foot, arms high, fingers wide; then everything goes at you, hip, back,
 *  shoulders, both hands together, the whole length of him; they close, and he tears down what he has. */
const grab = (who: Folk): C => {
  const R = REST[who];
  const fl = planted(R.footL, [[2, 7, [0, 4.6, 2.2], 4], [13, 18, [19, 5, 2.2], 7], [32, 39, R.footL, 4]]);
  const fr = planted(R.footR, [[1, 6, [-11, -5.4, 2.2], 3], [24, 29, [-2, -5, 2.2], 3], [36, 41, R.footR, 3]]);
  const k = keyed<CityPose>(R, [
    [0, {}] as K,
    [6, { hip: [-7, 0, -3], hips: [-8, 0, -6], chest: [-20, 0, -10], head: [-6, 0, 6], handR: [0, -15, 60], handL: [3, 14, 62], elbowR: [-0.7, -1, 0], elbowL: [-0.7, 1, 0], openR: 1, openL: 1, eyes: 2, hush: 0.7 }, easeOut],
    [12, { hip: [-9, 0, -4.4], hips: [-12, 0, -8], chest: [-27, 0, -14], head: [-4, 0, 8], handR: [-5, -16, 60], handL: [-1, 15, 63], hush: 1.1 }],
    [16, { hip: [3, 0, -5], hips: [12, 0, 6], chest: [-20, 0, -4], head: [-10, 0, 0], handR: [-6, -15, 60], handL: [-2, 14, 62], hush: 0.5 }, easeIn],
    [17, { hip: [10, 0, -6.4], hips: [26, 0, 8], chest: [18, 0, 4], head: [-26, 0, 0], handR: [7, -14, 69], handL: [11, 13, 70], hush: 0 }, linear],
    [18, { hip: [13, 0, -8], hips: [33, 0, 8], chest: [30, 0, 4], head: [-46, 0, 0], handR: [44, -4.6, 26], handL: [46, 4.4, 26], openR: 0.55, openL: 0.55, elbowR: [0, -1, 0.2], elbowL: [0, 1, 0.2] }, linear],
    [21, { hip: [14, 0, -10.6], hips: [40, 0, 6], chest: [40, 0, 4], head: [-52, 0, 0], handR: [30, -4, 7], handL: [32, 4, 7], openR: 0, openL: 0 }, easeOut],
    [25, { hip: [12, 0, -10.6], hips: [36, 0, 4], chest: [42, 5, 0], head: [-46, 0, 0], handR: [27, -6, 11], handL: [29, 6, 12] }],
    [33, { hip: [5, 0, -5], hips: [16, 0, 0], chest: [28, -4, 0], head: [-20, 0, 0], handR: [18, -8, 26], handL: [20, 8, 28], openR: 0.6, openL: 0.6, eyes: 1 }],
    [42, { ...R, hush: 0 }],
  ]);
  return clip(43, 30, 2, (f) => { const p = k(f), t = f > 7 && f < 14 ? (f % 2 ? 1 : -1) * 0.8 : 0; return { ...p, handR: [p.handR[0] + t, p.handR[1], p.handR[2] - t], handL: [p.handL[0] - t, p.handL[1], p.handL[2] + t], footL: fl(f), footR: fr(f), toeR: f > 14 && f < 25 ? 52 : 0, flick: mod(f / 15, 1), way: f > 15 && f < 24 ? [-0.7, -0.5] : [-0.3, -1] }; }, { hit: 18, sharp: [[14, 21]] });
};

// ------------------------------------------------------------------------------------------------ THE SCRIBE: THE FLICK OF INK
/** 42 frames, the ink leaves on 19: the quill's nib into the horn, held out to him; the arm drawn back till the feather stands behind his back,
 *  his breast to the side; a step, and it is cast overarm, the whole sleeve after it. */
const flick = (): C => {
  const R = REST.scribe;
  const fl = planted(R.footL, [[8, 13, [1, 5, 2.2], 3], [14, 19, [15, 5, 2.2], 6], [31, 38, R.footL, 4]]);
  const fr = planted(R.footR, [[7, 12, [-10, -6, 2.2], 3], [33, 40, R.footR, 3]]);
  const k = keyed<CityPose>(R, [
    [0, {}] as K,
    [5, { hip: [-1, 0, -2], chest: [22, 0, 8], head: [4, 0, 10], handL: [16, 4, 34], handR: [11, 0, 47], tool: norm([-0.45, -0.35, 0.85]), elbowR: [0, -1, 0.4] }],
    [7, { chest: [23, 0, 9], handR: [12, 1, 45] }],
    [13, { hip: [-7, 0, -4], hips: [-10, 0, -26], chest: [-22, 0, -40], head: [4, 0, 46], handL: [19, 12, 47], handR: [-17, -17, 52], tool: norm([-0.8, 0.1, 0.55]), elbowR: [-0.3, -0.6, -0.6] }],
    [16, { hip: [-6, 0, -4.6], hips: [-6, 0, -28], chest: [-28, 0, -46], handR: [-19, -15, 50], tool: norm([-0.9, 0.1, 0.35]) }],
    [17, { hip: [1, 0, -5], hips: [6, 0, -14], handR: [-17, -16, 51] }, linear],
    [18, { hip: [7, 0, -5], hips: [16, 0, 8], chest: [2, 0, 4], head: [-10, 0, 8], handL: [6, 17, 40], handR: [8, -13, 65], tool: norm([-0.1, 0, 1]) }, linear],
    [19, { hip: [10, 0, -6.6], hips: [24, 0, 18], chest: [22, 0, 24], head: [-28, 0, 0], handL: [-4, 18, 36], handR: [35, -7, 47], tool: norm([0.95, 0.1, 0.35]) }, linear],
    [22, { hip: [11, 0, -8.6], hips: [28, 0, 26], chest: [38, 0, 36], head: [-34, 0, -10], handL: [-8, 18, 36], handR: [30, 13, 18], tool: norm([0.7, 0.75, -0.25]) }, easeOut],
    [27, { hip: [10, 0, -8], chest: [36, 0, 32], handR: [27, 14, 18] }],
    [35, { hip: [3, 0, -3], hips: [8, 0, 0], chest: [22, 0, 0], head: [-14, 0, 4], handL: [13, 9, 36], handR: [16, -8, 36], tool: norm([0, -0.3, 1]) }],
    [41, { ...R }],
  ]);
  const drops = [0, 0.22, 0.6, 1];
  return clip(42, 30, 2, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 16 && f < 34 ? 50 : 0, spill: f >= 18 && f <= 21 ? drops[f - 18] + 0.08 : 0 }), { hit: 19, sharp: [[16, 22]] });
};
/** HE IS EMPTIED: the mask cracks from the brow down and drops off him in halves; ink goes up out of the hood where a voice should; he turns up
 *  his hands, topples back, and what lies there is a wet habit and a tired old man's face. 49 frames, `fps` 20. */
const emptied = (): C => {
  const R = REST.scribe;
  const k = keyed<CityPose>(R, [
    [0, { hip: [-2, 0, -1], hips: [-6, 0, -10], chest: [-8, -4, -16], head: [-14, -4, -8], handR: [2, -18, 46], mask: 0.2 }] as K,
    [4, { hip: [-3, 0, -2], hips: [2, 0, 0], chest: [22, 0, 0], head: [16, 0, 0], handR: [13, -7, 47], handL: [13, 7, 47], openR: 1, openL: 1, mask: 1, tool: null }],
    [8, { hip: [-3, 0, -3], chest: [28, 0, 0], head: [20, 0, 0], mask: 1.4 }],
    [10, { hip: [-3, 0, 0], hips: [-8, 0, 0], chest: [-24, 0, 0], head: [-40, 0, 0], handR: [2, -21, 52], handL: [2, 21, 55], mask: 2, hush: 2.2, jaw: 1, eyes: 1 }, easeOut],
    [17, { hip: [-4, 0, -0.6], chest: [-28, 3, 0], head: [-44, 5, 0], hush: 2.8 }],
    [22, { hip: [-6, 0, -9], hips: [-20, 0, 0], chest: [-14, 0, 0], head: [-10, 0, 0], footR: [-1, -5, 2.2], footL: [5, 5, 2.2], handR: [2, -18, 34], handL: [4, 18, 38], hush: 1, eyes: 0 }, easeIn],
    [27, { hip: [-17, 0, -22.4], hips: [-74, 0, 0], chest: [-8, 0, 0], head: [16, 0, 8], footR: [4, -7, 2.4], footL: [6, 7, 4], handR: [-28, -22, 10], handL: [-28, 22, 14], kneeR: [0.4, -0.2, 1], kneeL: [0.4, 0.2, 1], hush: 0.4 }, easeIn],
    [31, { hip: [-18, 0, -23.2], hips: [-88, 0, 0], chest: [-2, 0, 0], head: [-4, 0, 22], footR: [5, -8, 2.4], footL: [6, 7, 2.4], handR: [-34, -22, 2], handL: [-38, 20, 2], openR: 0.5, openL: 0.5, hush: 0, jaw: 0.3 }, easeOut],
    [48, {}],
  ]);
  return clip(49, 20, 2, (f) => ({ ...k(f), dead: f >= 20 ? 1 : 0, flick: mod(f / 14, 1), way: [-0.1, -1.15], outR: f > 24 ? -30 : -14, outL: f > 24 ? 30 : 14 }), { sharp: [[0, 4], [8, 11], [25, 31]] });
};

// ------------------------------------------------------------------------------------------------ THE FIELDHANDS: THE SICKLE THROWN AND CAUGHT
/** 91 frames; it leaves the hand on 23 and is in it again on 68. He winds right round after it, his back to you, the great hook out behind;
 *  unwinds from the feet up and lets go at the end of his reach; stands off balance, his hand out after it, turning as it comes round his right
 *  side; and it pulls him back a step as he takes it out of the air. */
const boomerang = (who: Folk): C => {
  const R = REST[who];
  const fl = planted(R.footL, [[3, 10, [2, 6, 2.2], 4], [17, 22, [18, 6, 2.2], 8], [36, 43, [8, 6, 2.2], 4], [80, 87, R.footL, 3]]);
  const fr = planted(R.footR, [[2, 8, [-11, -5, 2.2], 3], [28, 35, [-2, -8, 2.2], 5], [54, 60, [-6, -8, 2.2], 3], [68, 73, [-14, -8, 2.2], 4], [82, 89, R.footR, 3]]);
  const k = keyed<CityPose>(R, [
    [0, {}] as K,
    [9, { hip: [-7, 0, -5], hips: [-4, 0, -36], chest: [-10, 0, -56], head: [-4, 0, 74], handR: [-20, -17, 40], tool: norm([-0.9, 0.1, 0.45]), flat: [0.2, -1, 0.3], handL: [24, 5, 45], openL: 1, elbowR: [-0.2, -0.8, 0.2], eyes: 2 }],
    [17, { hip: [-9, 0, -7], hips: [-6, 0, -44], chest: [-14, 0, -68], head: [-2, 0, 88], handR: [-24, -13, 38], tool: norm([-1, 0.25, 0.25]), handL: [25, 3, 48] }],
    [21, { hip: [2, 0, -6.6], hips: [10, 0, -14], chest: [-4, 0, -60], head: [-8, 0, 46], handR: [-22, -17, 40], tool: norm([-0.98, 0, 0.25]), handL: [14, 17, 44] }, easeIn],
    [22, { hip: [8, 0, -6.6], hips: [18, 0, 14], chest: [16, 0, -4], head: [-18, 0, 4], handR: [20, -25, 45], tool: norm([0.55, -0.85, 0.1]), flat: [0.8, 0.6, 0], handL: [0, 20, 40] }, linear],
    [23, { hip: [11, 0, -7.6], hips: [22, 0, 24], chest: [24, 0, 16], head: [-28, 0, -8], handR: [36, -9, 42], tool: norm([0.85, 0.5, 0.1]), flat: [-0.5, 0.9, 0], handL: [-10, 18, 37] }, linear],
    [27, { hip: [12, 0, -9.6], hips: [26, 0, 36], chest: [34, 0, 34], head: [-34, 0, -30], handR: [24, 17, 27], tool: null, openR: 1, handL: [-14, 14, 38] }, easeOut],
    [36, { hip: [6, 0, -5], hips: [10, 0, 10], chest: [16, 0, 8], head: [-20, 0, 6], handR: [18, -8, 36], handL: [4, 15, 38], eyes: 1 }],
    [48, { hip: [1, 0, -4], hips: [4, 0, -6], chest: [12, 0, -12], head: [-20, 0, 2], handR: [22, -13, 47], handL: [10, 13, 34] }],
    [60, { hip: [-1, -1, -4], hips: [0, 0, -18], chest: [6, 0, -28], head: [-18, 0, -8], handR: [17, -27, 50], handL: [11, 12, 36], elbowR: [-0.4, -0.4, -1] }],
    [67, { hip: [-1, -2, -4], chest: [6, -4, -30], handR: [13, -30, 47], openR: 1 }],
    [68, { handR: [10, -30, 44], tool: norm([0.4, -0.5, 0.75]), flat: [0.6, -0.5, -0.4], openR: 0, eyes: 2 }, linear],
    [72, { hip: [-8, -2, -7], hips: [-8, 0, -34], chest: [-10, -8, -48], head: [-12, 0, 40], handR: [-20, -22, 45], tool: norm([-0.75, -0.6, 0.3]), handL: [16, 14, 46] }, easeOut],
    [79, { hip: [-6, -1, -5], hips: [0, 0, -20], chest: [8, 0, -26], head: [-14, 0, 20], handR: [-4, -20, 38], tool: norm([-0.2, -0.6, 0.8]), flat: [0, -1, 0], eyes: 1 }],
    [90, { ...R }],
  ]);
  return clip(91, 30, 4, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 19 && f < 29 ? 50 : 0, flick: mod(f / 45, 1), hush: 0, tool: f > 23 && f < 68 ? null : (k(f).tool ?? R.tool) }), { hit: 23, sharp: [[19, 24], [67, 72]] });
};

// ------------------------------------------------------------------------------------------------ THE PATIENT
/** THE SILENT SCREAM, 46 frames, out of him on 21: both hands to the throat, folded over it; then the hands tear the bandage down, the head is
 *  thrown forward, the arms back, and it comes, with no sound. */
const scream = (who: Folk): C => {
  const R = REST[who];
  const fl = planted(R.footL, [[3, 8, [0, 4.6, 2.2], 2], [16, 21, [13, 5, 2.2], 5], [35, 42, R.footL, 3]]);
  const fr = planted(R.footR, [[5, 10, [-6, -4.6, 2.2], 2], [36, 43, R.footR, 2]]);
  const k = keyed<CityPose>(R, [
    [0, {}] as K,
    [8, { hip: [-4, 0, -5], hips: [10, 0, 0], chest: [32, 0, 0], head: [22, 0, 0], handR: [11, -2.6, 42], handL: [11.6, 2.6, 43], openR: 0.4, openL: 0.4, elbowR: [-0.2, -1, -0.1], elbowL: [-0.2, 1, -0.1], eyes: 0 }],
    [15, { hip: [-6, 0, -7], hips: [12, 0, 0], chest: [38, 0, 0], head: [28, 0, 0], handR: [10, -2.4, 40], handL: [10.6, 2.4, 41] }],
    [18, { hip: [-6, 0, -2], hips: [-8, 0, 0], chest: [-18, 0, 0], head: [-20, 0, 0], handR: [6, -4.4, 47], handL: [6, 4.4, 48], openR: 0, openL: 0, eyes: 2 }, easeOut],
    [20, { hip: [5, 0, -4], hips: [14, 0, 0], chest: [6, 0, 0], head: [-30, 0, 0], handR: [6, -13, 36], handL: [6, 13, 37], gag: 0, jaw: 1, hush: 1.4 }, linear],
    [21, { hip: [10, 0, -6], hips: [28, 0, 0], chest: [28, 0, 0], head: [-44, 0, 0], handR: [-8, -22, 34], handL: [-7, 22, 36], openR: 1, openL: 1, hush: 3, elbowR: [0, -0.6, 0.9], elbowL: [0, 0.6, 0.9] }, linear],
    [24, { hip: [12, 0, -8], hips: [34, 0, 0], chest: [35, 0, 0], head: [-54, 0, 0], handR: [-14, -23, 41], handL: [-13, 23, 43], hush: 3.2 }, easeOut],
    [31, { hip: [11, 0, -8], chest: [31, 0, 0], head: [-48, 0, 0], hush: 1.8 }],
    [38, { hip: [3, 0, -4], hips: [8, 0, 0], chest: [26, 3, 0], head: [10, 8, 0], handR: [12, -9, 28], handL: [13, 8, 31], jaw: 0.4, hush: 0.4, gag: 0 }],
    [45, { ...R, gag: 1, jaw: 0 }],
  ]);
  return clip(46, 30, 2, (f) => { const p = k(f), t = f > 8 && f < 16 ? (f % 2 ? 0.5 : -0.5) : 0; 
    // (his hands are at his throat wherever that is, and pull there)
    const J = jointsOf(folkFrame(who), p), on = f < 18 ? clamp01((f - 1) / 6) : clamp01((20 - f) / 2);
    const at = (s: number): V3 => J.head.to([4.6, s * 2.9, 45.8]);
    const to = (h: V3, s: number): V3 => { const q = at(s); return [lerp(h[0], q[0], on), lerp(h[1], q[1], on), lerp(h[2], q[2], on)]; };
    return { ...p, handR: to(p.handR, -1), handL: to(p.handL, 1), chest: [p.chest[0] + t, p.chest[1], p.chest[2]], footL: fl(f), footR: fr(f), toeR: f > 18 && f < 34 ? 40 : 0, flick: mod(f / 11, 1), way: f >= 20 && f < 34 ? [who === 'patient' ? 1 : 1, -0.35] : [-0.3, -1], gag: f >= 20 && f < 42 ? 0 : 1 }; }, { hit: 21, sharp: [[17, 24]] });
};
/** The bed they lie on: its middle behind where they will stand, its mattress so high (art/floor14.ts wardBed; art/patients.ts PT_BED). */
export const BED = { x: -20, half: 27, wide: 12, top: 18.6 } as const;
/** LYING on his back along the bed, his head to his left (the pillow's end is at +l), knees drawn up a little. */
const LYING: Partial<CityPose> = {
  hip: [BED.x, -5, BED.top + 5.2 - 28], hips: [-90, 0, -90], chest: [2, 0, 0], head: [8, 0, 0], footR: [BED.x - 3.4, -24, BED.top + 2.4], footL: [BED.x + 4, -20, BED.top + 2.4], kneeR: [0, 0, 1], kneeL: [0, 0, 1], outR: -90, outL: -90,
  handR: [BED.x - 5, -1, BED.top + 9], handL: [BED.x + 5, -1, BED.top + 9], elbowR: [-1, 0, -0.2], elbowL: [1, 0, -0.2], openR: 0.3, openL: 0.3, eyes: 0, bed: 1,
};
const abed = (who: Folk): C => clip(30, 10, 5, (f) => { const p = { ...REST[who], ...LYING }, b = Math.sin((f / 30) * TAU); return { ...p, chest: [p.chest[0] + 1.6 * b, 0, 0], head: [p.head[0], 5 * b, 0], handR: [p.handR[0], p.handR[1], p.handR[2] + 0.5 * b], handL: [p.handL[0], p.handL[1], p.handL[2] + 0.5 * b] }; }, { loop: true });
/** HE GETS UP AS IF PULLED BY A STRING at his breast: the breast first, the head hanging back, the arms hanging; bolt upright; the head comes
 *  up last and turns to you; then the legs are swung over the side, and the string takes him off the bed onto his feet. 70 frames; his feet on
 *  the floor at 40, up at 59. */
const rising = (who: Folk): C => {
  const R = REST[who], T0 = BED.top, edge = BED.x + BED.wide;
  const k = keyed<CityPose>({ ...R, ...LYING }, [
    [0, {}] as K,
    [3, { eyes: 2, chest: [-8, 0, 0], head: [-14, 0, 0] }],
    [8, { hips: [-52, 0, -90], chest: [-22, 0, 0], head: [-44, 0, 0], handR: [BED.x - 9, 4, T0 + 3], handL: [BED.x + 9, 4, T0 + 3], hip: [BED.x, -5, T0 + 5 - 28] }, easeIn],
    [13, { hips: [-4, 0, -90], chest: [-14, 0, 0], head: [-46, 0, 0], handR: [BED.x - 8, -4, T0 + 3], handL: [BED.x + 8, -4, T0 + 3] }, easeOut],
    [18, { hips: [2, 0, -90], chest: [6, 0, 0], head: [0, 0, 0] }],
    [23, { head: [-4, 10, 62], hips: [2, 0, -88] }, easeOut],
    [31, { hips: [2, 0, -46], hip: [BED.x + 5, -3, T0 + 5 - 28], chest: [8, 0, 10], head: [-6, 8, 34], footR: [edge - 1, -18, T0 + 3.5], footL: [edge + 5, -12, T0 + 2.6], kneeR: [0.5, 0, 1], kneeL: [0.5, 0, 1], handR: [BED.x + 1, -13, T0 + 3], handL: [BED.x + 10, 8, T0 + 3], outR: -50, outL: -40 }],
    [40, { hips: [6, 0, 0], hip: [edge - 3, 0, T0 + 5 - 28], chest: [14, 0, 0], head: [-10, 6, 0], footR: [R.footR[0] + 1, -4.6, 2.2], footL: [R.footL[0], 4.6, 2.2], kneeR: [1, -0.2, 0.4], kneeL: [1, 0.2, 0.4], handR: [edge - 5, -12, T0 + 3], handL: [edge - 5, 12, T0 + 3], outR: -14, outL: 14, bed: 0.5 }],
    [44, { hip: [edge - 1, 0, T0 + 4.6 - 28], chest: [22, 0, 0], head: [10, 6, 0], bed: 0.2 }],
    [52, { hip: [-2, 0, -4], hips: [-14, 0, 0], chest: [-24, 0, 0], head: [-34, 10, 0], handR: [-8, -11, 26], handL: [-7, 11, 27], openR: 0.4, openL: 0.4, bed: 0, elbowR: [-1, -0.4, 0], elbowL: [-1, 0.4, 0], kneeR: [1, -0.35, 0], kneeL: [1, 0.35, 0] }, easeIn],
    [59, { hip: [0, 0, 0.4], hips: [-2, 0, 0], chest: [4, 4, 0], head: [-24, 12, 0], handR: [5, -10, 27], handL: [6, 10, 28] }, easeOut],
    [69, { ...R, hush: 0, kneeR: [1, -0.35, 0], kneeL: [1, 0.35, 0], bed: 0, outR: -14, outL: 14 }],
  ]);
  return clip(70, 30, 4, (f) => ({ ...k(f), flick: mod(f / 20, 1) }), { sharp: [[6, 9]] });
};
/** THE SICK GO DOWN SOFTLY (his pick): the great breath out of them; then the string is cut: straight down where he stands, onto his side, and
 *  he draws his knees up, asleep at last. 53 frames, `fps` 20. */
const asleep = (who: Folk): C => {
  const R = REST[who];
  const a = freed(who, 53);
  const k = keyed<CityPose>({ ...R, ...a.pose(14) }, [
    [14, {}] as K,
    [17, { hip: [-1, 0, -13.6], hips: [0, 6, 0], chest: [10, 8, 0], head: [24, 16, 0], footR: [-13, -4.6, 2.6], footL: [-12, 4.6, 2.6], toeR: 58, toeL: 58, kneeR: [1, -0.2, -0.4], kneeL: [1, 0.2, -0.4], handR: [6, -11, 14], handL: [8, 10, 15], openR: 0.2, openL: 0.2, eyes: 0, hush: 1, jaw: 0.4, elbowR: [-0.7, -0.7, 0], elbowL: [-0.7, 0.7, 0] }, easeIn],
    [22, { hip: [-1, 1, -14.4], hips: [6, 12, 0], chest: [22, 10, 0], head: [34, 14, 0], hush: 0.4 }],
    [28, { hip: [0, 7, -21.6], hips: [12, 62, 0], chest: [16, 18, 0], head: [10, 8, 0], footR: [-12, -9, 6], footL: [-11, -3, 2.6], handR: [15, 13, 11], handL: [14, 22, 4], hush: 0 }, easeIn],
    [32, { hip: [0, 9, -22.6], hips: [10, 86, 0], chest: [14, 6, 0], head: [18, 2, 0], footR: [-10, -13, 6.4], footL: [-9, -9, 2.4], kneeR: [1, 0, 0], kneeL: [1, 0, 0], toeR: 0, toeL: 0, handR: [16, 25, 8], handL: [15, 30, 2.4] }, easeOut],
    [42, { chest: [24, 4, 0], head: [28, 2, 0], footR: [-3, -10, 6.4], footL: [-2, -8, 2.4], handR: [12, 30, 7], handL: [13, 33, 2.4] }],
    [52, {}],
  ]);
  return clip(53, 20, 2, (f) => (f < 14 ? a.pose(f) : { ...k(f), dead: 1, flick: mod(f / 14, 1), way: [-0.12, -1.15] }), { sharp: [[0, 6], [15, 17], [27, 31]] });
};

const LISTS: Record<Folk, () => Record<string, C>> = (() => {
  const hushed = (who: Folk, limp: number): Record<string, C> => {
    const w: Way = { limp, sway: 1.3, pace: 0.9, fps: 16, frames: 20, idle: 28 };
    return { idle: idle(who, w), walk: { ...walk(who, w), step: 2 }, attack: grab(who), die: freed(who, 45), reel: reel(who, 13), doze: doze(who), wake: wake(who), fly: fly(who) };
  };
  const field = (who: Folk): Record<string, C> => {
    const w: Way = { limp: who === 'reaper' ? 1 : 0.3, sway: 1.3, pace: 0.9, fps: 16, frames: 20, idle: 30 };
    return { idle: { ...idle(who, w), step: 5 }, walk: { ...walk(who, w), step: 2 }, attack: boomerang(who), die: { ...freed(who, 45), step: 4 }, reel: reel(who, 13), doze: doze(who), wake: wake(who), fly: { ...fly(who), step: 3, sharp: [[0, 4], [8, 11]] } };
  };
  const sick = (who: Folk): Record<string, C> => {
    const w: Way = { limp: 0.6, sway: 1.8, pace: 0.8, fps: 16, frames: 20, idle: 30 };
    return { idle: { ...idle(who, w), step: 5 }, walk: { ...walk(who, w), step: 2 }, attack: scream(who), die: { ...asleep(who), step: 4 }, reel: reel(who, 13), abed: abed(who), rise: rising(who), doze: doze(who), wake: wake(who), fly: { ...fly(who), step: 3, sharp: [[0, 4], [8, 11]] } };
  };
  return {
    porter: () => hushed('porter', 1), goodwife: () => hushed('goodwife', 0.3), baker: () => hushed('baker', 0.7),
    scribe: () => {
      const w: Way = { limp: 0, sway: 0.8, pace: 1, fps: 20, frames: 20, idle: 30 };
      const wk = walk('scribe', w);
      // (he glides: short quick steps under the habit, the head still)
      return { idle: idle('scribe', w), walk: clip(20, 20, 2, (f) => { const p = wk.pose(f), a = (f / 20) * TAU, R = REST.scribe; const go = TILE3 / 2; const r = steps((f / 20) * 2, go, 2.4), l = steps((f / 20) * 2 + 0.5, go, 2.4); return { ...p, hip: [1.5, 0.7 * Math.sin(a * 2), -1.4 - 0.4 * Math.cos(a * 4)], hips: [8, 0, 4 * Math.cos(a * 2)], chest: [24, 2 * Math.sin(a), -8 - 5 * Math.cos(a * 2)], head: [-20, 0, 6], footR: [r[0], -4, r[2]], footL: [l[0], 4, l[2]], toeL: 0, toeR: 0, handR: [R.handR[0] + 1, R.handR[1], R.handR[2] + 0.8 * Math.sin(a)], handL: [R.handL[0] + 1, R.handL[1], R.handL[2] + 0.8 * Math.sin(a + 2)] }; }, { loop: true, carry: (f) => [(f / 20) * TILE3, 0] }),
        attack: flick(), die: emptied(), reel: reel('scribe', 12), doze: doze('scribe'), wake: wake('scribe'), fly: fly('scribe') };
    },
    reaper: () => field('reaper'), gleaner: () => field('gleaner'), patient: () => sick('patient'), patientw: () => sick('patientw'),
  };
})();
const memo = new Map<string, Record<string, C>>();
const cloths = new Map<string, (f: number) => CityPose>();
export function folkLists(who: Folk): Record<string, C> { let l = memo.get(who); if (!l) { l = LISTS[who](); memo.set(who, l); } return l; }
export function folkPose(who: Folk, list: string, f: number): CityPose {
  const key = `${who}:${list}`;
  let c = cloths.get(key);
  if (!c) { c = cloth(who, folkLists(who)[list]); cloths.set(key, c); }
  const p = c(f);
  return who === 'scribe' ? p : { ...p, ...breathing(list, f, folkLists(who)[list], p) };
}

// ------------------------------------------------------------------------------------------------ THE RAT
type RK = Key<RatPose>;
const F4 = RAT_FEET;
const ft = (dx: readonly number[], dz: readonly number[]): RatPose['feet'] => F4.map((p, i) => [p[0] + dx[i], p[1], p[2] + dz[i]] as V3) as unknown as RatPose['feet'];
const R0 = RAT_REST;
const ratLists = (): Record<string, CityClip<RatPose>> => {
  const T = TILE3;
  const sit: Partial<RatPose> = { lean: -58, at: [-1, 0, 1], fore: -6, arch: 2, head: [58, 0, 0], feet: [[2.4, 3, 16.5], [3.2, -3, 15.6], F4[2], F4[3]], tail: [-22, 8, -5], bristle: 0.7 };
  const look = keyed<RatPose>(R0, [
    [0, {}] as RK, [3, { at: [-1, 0, -1.4], lean: 5, head: [6, 0, 0] }], [9, { ...sit }, easeOut], [12, { head: [52, 0, 0] }], [16, { head: [54, 8, 46], bendy: 8 }], [21, { head: [50, 8, 48] }], [26, { head: [54, -8, -46], bendy: -8 }], [31, { head: [50, -8, -48] }], [34, { ...sit, head: [50, 0, 0], bendy: 0 }], [39, { ...R0 }, easeIn]]);
  // (the leap: down on its haunches, quivering; the whole of it one line in the air; its teeth; it is carried 24 of its own lengths and back)
  const X = 26;
  const bite = keyed<RatPose>(R0, [
    [0, {}] as RK,
    [4, { at: [-5, 0, -2], lean: -7, arch: 3, fore: 10, head: [-8, 0, 0], feet: ft([-1, -1, 1.5, 1.5], [0, 0, 0, 0]), gape: 0.7, eyes: 2, bristle: 1.5, tail: [-20, 6, 8], up: 2.4 }],
    [10, { at: [-6.5, 0, -2.6], arch: 3.6, gape: 1 }],
    [13, { at: [-6, 0, -1.6], lean: -10, arch: 4, gape: 1, feet: ft([-1, -1, 1.5, 1.5], [1.5, 1, 0, 0]) }],
    [14, { at: [X - 13, 0, 13], lean: -7, arch: -1, fore: -6, head: [2, 0, 0], feet: [[X + 5, 4, 17], [X + 6, -4, 16], [X - 29, 4.4, 9], [X - 28, -4.4, 8]], tail: [-27, 0, -4], whip: 0, up: 0 }, linear],
    [15, { at: [X, 0, 4], lean: 14, fore: 8, arch: 0.4, head: [14, 0, 0], gape: 0.1, feet: [[X + 11, 4.4, 4], [X + 12, -4.2, 3], [X - 17, 5, 9], [X - 16, -5, 8]], tail: [-24, 0, 12] }, linear],
    [18, { at: [X + 0.6, 0, 2.4], lean: 11, fore: 9, head: [14, 5, 6], arch: 2, feet: ft([X, X, X - 1, X - 1], [0, 0, 1, 0]), tail: [-22, 6, 10], up: 2 }, easeOut],
    [20, { at: [X + 0.2, 0, 2.2], head: [13, -5, -6], feet: ft([X, X, X + 1, X + 1], [0, 0, 0, 0]) }],
    [25, { at: [X * 0.45, 0, 3], arch: 3, lean: -4, head: [0, 0, 0], gape: 0.4, feet: ft([X * 0.55, X * 0.5, X * 0.3, X * 0.35], [2, 4, 1, 3]), eyes: 1, bristle: 0.8 }],
    [30, { ...R0 }],
  ]);
  const st = (q: number, go: number, high: number): readonly [number, number] => { const k = mod(q, 1); return k < 0.36 ? [go * 0.18 - k * go, 0] : [-go * 0.18 + go * 0.36 * smooth((k - 0.36) / 0.64), Math.sin(((k - 0.36) / 0.64) * Math.PI) * high]; };
  const die = keyed<RatPose>(R0, [
    [0, { at: [-2, 0, 2], lean: -12, head: [-30, 0, 0], gape: 1, eyes: 2 }] as RK,
    [4, { at: [-5, 0, 11], lean: -30, roll: 60, arch: 2.4, head: [-34, 0, 14], hush: 0.7, tail: [-20, 10, 4], up: 1, feet: [[8, 8, 16], [11, 2, 14], [-6, 10, 10], [-3, 0, 7]] }, easeOut],
    [9, { at: [-7, 0, 8], lean: -8, roll: 150, arch: 1.4, head: [-20, 0, 10], hush: 1.2, feet: [[4, 6, 24], [6, -3, 24], [-15, 7, 23], [-13, -4, 22]], tail: [-20, 9, -4] }, easeIn],
    [12, { at: [-8, 0, 1.6], roll: 176, lean: 0, feet: [[5, 5, 15], [7, -4, 15], [-16, 6, 15], [-14, -5, 14]], tail: [-22, 10, 0] }, linear],
    [16, { at: [-8, 0, 2.6], roll: 170, hush: 1.4 }, easeOut],
    [22, { at: [-8, 0, 0.6], roll: 168, feet: [[1, 4, 14.5], [3, -3, 14], [-11, 5, 14], [-9, -5, 13]], hush: 1, gape: 0.8, eyes: 0 }],
    [31, { hush: 0.2, gape: 0.4, feet: [[0, 4, 13], [1.6, -3, 12.6], [-9, 5, 12.6], [-7, -5, 12]], roll: 160 }],
    [33, { hush: 0 }], [45, {}]]);
  return {
    idle: clip(36, 15, 3, (f) => { const a = (f / 36) * TAU, s = Math.max(0, Math.sin(a * 6)); return { ...R0, arch: 1 + 0.35 * Math.sin(a * 2), head: [-6 * s + 4 * Math.sin(a), 0, 18 * Math.sin(a)], bendy: 5 * Math.sin(a), whip: 5 * Math.sin(a + 1), tail: [-25, 5 + 5 * Math.sin(a), -7] }; }, { loop: true }),
    // (it does not patter: it bounds, both hind feet under it and past its hands, the back bent like a spring and thrown out straight)
    walk: clip(8, 32, 1, (f) => {
      const p = f / 8, a = p * TAU, go = 2.8 * T * 0.25;
      const h = [st(p + 0.02, go * 1.5, 4), st(p + 0.94, go * 1.5, 4), st(p + 0.5, go * 1.7, 5), st(p + 0.44, go * 1.7, 5)];
      const fold = Math.cos(a - 0.5);
      return { ...R0, at: [0.6 * Math.sin(a), 0, 2.2 + 2 * Math.sin(a + 2.4)], lean: 9 * Math.sin(a + 0.4), arch: 1 + 2.4 * fold, fore: -6 * fold, head: [4 * fold, 0, 0], feet: ft([h[0][0] + 1.5, h[1][0] + 1.5, h[2][0] + 1, h[3][0] + 1], h.map((q) => q[1])), tail: [-26, 3 * Math.sin(a), -2 + 6 * Math.sin(a + 1)], whip: 3 * Math.cos(a), up: 1.4 - Math.sin(a), bristle: 0.9 };
    }, { loop: true, carry: (f) => [(f / 8) * 2.8 * T * 0.25, 0] }),
    attack: clip(31, 30, 2, (f) => { const p = bite(f); return f > 3 && f < 11 ? { ...p, yaw: (f % 2 ? 5 : -5), whip: f % 2 ? 6 : -6 } : p; }, { hit: 15, sharp: [[10, 18]] }),
    die: clip(46, 30, 2, (f) => ({ ...die(f), dead: f > 21 ? 1 : 0, flick: mod(f / 18, 1) }), { sharp: [[0, 12]] }),
    reel: clip(12, 30, 2, keyed<RatPose>(R0, [[0, { at: [-2, 0, 1], lean: -10, head: [-20, 0, -20], gape: 0.8 }] as RK, [2, { at: [-6, 0, 4], lean: -26, roll: -16, bendy: -24, head: [-26, 0, -34], gape: 1, eyes: 2, bristle: 1.6, feet: [[7, 6, 9], [8, -3, 7], [-10, 6, 1], [-7, -6, 1]], tail: [-22, 10, 8] }], [6, { at: [-4, 0, -1], lean: 2, roll: 0, bendy: 6, head: [8, 0, 10], feet: F4, arch: 2.6 }], [11, { ...R0 }]]), { sharp: [[0, 2]] }),
    look: clip(40, 30, 2, look),
    // (asleep: rolled up, its nose in its tail)
    fly: clip(20, 30, 2, (f) => {
      const k = keyed<RatPose>(R0, [[0, { at: [-2, 0, 3], lean: -20, head: [-20, 0, 0], gape: 1, eyes: 2 }] as RK, [4, { at: [-7, 0, 15], lean: -110, arch: 3, head: [20, 0, 0], tail: [-10, 6, 12], up: 0, feet: [[-14, 6, 28], [-13, -4, 27], [4, 6, 16], [5, -4, 14]] }, linear], [8, { at: [-10, 0, 12], lean: -200, tail: [16, 6, 12], feet: [[-24, 6, 20], [-23, -4, 19], [-6, 6, 26], [-5, -4, 25]] }, linear], [11, { at: [-12, 0, 2], lean: -180, roll: 0, arch: 2, feet: [[-22, 5, 14], [-21, -4, 14], [-6, 6, 15], [-5, -5, 14]], tail: [20, 8, 0] }, easeIn], [14, { at: [-14, 0, 4] }, easeOut], [17, { at: [-16, 0, 0.8], lean: -176, gape: 0.4, eyes: 0 }, easeIn], [19, {}]]);
      return { ...k(f), dead: 1, tail: k(f).tail };
    }, { sharp: [[0, 11]] }),
  };
};

// ------------------------------------------------------------------------------------------------ THE INKLING
type IK = Key<InkPose>;
const I0 = INK_REST;
const inkLists = (): Record<string, CityClip<InkPose>> => {
  const go = 1.3 * TILE3 * (10 / 12);
  const hand = (q: number): readonly [number, number] => { const k = mod(q, 1), h = go / 4; return k < 0.5 ? [h - k * go, 0] : [-h + (go / 2) * smooth((k - 0.5) * 2), 11 * Math.sin((k - 0.5) * TAU)]; };
  const I = I0;
  const fall: Partial<InkPose> = { lean: 62, head: -30, hip: [0, 0, -3], handL: [17, 13, 1.6], handR: [16, -13, 1.6] };
  const lash = keyed<InkPose>(I, [
    [0, {}] as IK,
    [8, { hip: [-3, 0, 6], lean: -6, head: 4, handL: [-6, 20, 45], handR: [-6, -20, 44], spread: 1, eyes: 1.6, pool: 1.3 }, easeOut],
    [14, { hip: [-5, 0, 6.6], lean: -17, handL: [-13, 19, 47], handR: [-13, -19, 46], footR: [-9, -5.6, 1.4] }],
    [16, { hip: [1, 0, 4], lean: -8, handL: [-11, 19, 48], handR: [-11, -19, 47], footL: [10, 5.4, 1.4] }, linear],
    [17, { hip: [8, 0, 1], lean: 34, handL: [26, 14, 44], handR: [26, -14, 43] }, linear],
    [18, { hip: [11, 0, -1.5], lean: 58, head: 12, handL: [35, -2, 9], handR: [34, 2, 7], spread: 0.8 }, linear],
    [21, { hip: [12, 0, -3], lean: 66, handL: [17, -21, 3], handR: [17, 21, 3.4], spread: 0.6 }, easeOut],
    [27, { lean: 62, hip: [10, 0, -3], eyes: 1.3 }],
    [39, { ...I, pool: 1 }],
  ]);
  const melting = keyed<InkPose>(I, [[0, {}] as IK, [4, { ...fall, eyes: 1 }], [9, { melt: 0.5, pool: 1.5, spread: 1 }, easeIn], [13, { melt: 0.86, pool: 1.5, eyes: 0 }], [17, { melt: 1, pool: 1.45 }], [27, { pool: 1.3 }]]);
  const rising2 = keyed<InkPose>({ ...I, ...fall, melt: 1, pool: 1.3, eyes: 0 }, [[0, {}] as IK, [4, { pool: 1.6 }], [11, { melt: 0.45, eyes: 1.4, pool: 1.5, lean: 30, handL: [12, 14, 20], handR: [12, -14, 26] }], [17, { melt: 0, lean: 4, hip: [0, 0, 5], head: 10, handL: [8, 18, 40], handR: [8, -18, 42], spread: 1, eyes: 1.6 }, easeOut], [22, { lean: 0, handL: [6, 18, 42], handR: [6, -18, 43] }], [33, { ...I }]]);
  const die = keyed<InkPose>(I, [
    [0, { lean: 10, hip: [-3, 0, 2], head: 20, handL: [4, 19, 32], handR: [2, -19, 30], spread: 1, eyes: 1.6 }] as IK,
    [3, { lean: -14, hip: [-5, 0, 5], head: 26, handL: [-6, 23, 40], handR: [-6, -23, 38], pool: 1.4, fling: 0.3 }, easeOut],
    [8, { lean: 50, hip: [0, 0, -1], head: -20, handL: [15, 14, 2], handR: [14, -14, 2], melt: 0.35, eyes: 1, pool: 1.6 }, easeIn],
    [13, { melt: 0.82, pool: 1.7, eyes: 0, lean: 66 }], [18, { melt: 1, pool: 1.75 }], [24, { pool: 1.7 }], [36, { pool: 1.5, dry: 1 }]]);
  const L = (n: number) => (f: number): Partial<InkPose> => ({ gleam: mod(f / n, 1), drip: mod((f / n) * 2, 1) });
  const g28 = L(28), g20 = L(20);
  return {
    idle: clip(28, 10, 2, (f) => { const a = (f / 28) * TAU; return { ...I, ...g28(f), hip: [0, Math.sin(a), 0.7 * Math.sin(a * 2)], lean: I.lean + 4 * Math.sin(a * 2), turn: 6 * Math.sin(a), look: -14 * Math.sin(a), head: 6 + 6 * Math.sin(a + 1), handL: [14, 11, 2 + 5 * Math.max(0, Math.sin(a * 2)) ** 2], handR: [11, -12, 2 + 5 * Math.max(0, -Math.sin(a * 2)) ** 2], spread: 0.6 + 0.3 * Math.sin(a * 3) }; }, { loop: true }),
    // (on its knuckles, low and quick, and where it has set its hand or its foot the floor is wet)
    walk: clip(20, 24, 2, (f) => {
      const p = f / 20, a = p * TAU, l = hand(p), r = hand(p + 0.5), fl = hand(p + 0.55), fr = hand(p + 0.05);
      const at = (o: number, x: number, y: number): [number, number, number][] => [0, 1].map((n) => { const q = mod(p - o, 1) + n; return [x - q * go + go / 4, y, clamp01(1 - (q - 0.5) / 1.3)] as [number, number, number]; }).filter((q) => q[0] < x - go / 4 + 1);
      return { ...I, gleam: mod(p, 1), drip: mod(p * 2, 1), hip: [1, 1.4 * Math.sin(a), 0.5 + 1.2 * Math.sin(a * 2)], lean: 52 + 5 * Math.sin(a * 2), turn: 14 * Math.cos(a), head: 14, look: -10 * Math.cos(a), handL: [16 + l[0], 10.5, 1.8 + l[1]], handR: [16 + r[0], -10.5, 1.8 + r[1]], footL: [fl[0] - 2, 5, 1.4 + fl[1] * 0.3], footR: [fr[0] - 2, -5, 1.4 + fr[1] * 0.3], pool: 0.75, spread: 0.8, prints: [...at(0, 16, 10.5), ...at(0.5, 16, -10.5)] };
    }, { loop: true, carry: (f) => [(f / 20) * go, 0] }),
    attack: clip(40, 30, 2, (f) => { const p = lash(f), t = f > 8 && f < 13 ? (f % 2 ? 0.9 : -0.9) : 0; return { ...p, ...g20(f), handL: [p.handL[0] + t, p.handL[1], p.handL[2] - t], handR: [p.handR[0] - t, p.handR[1], p.handR[2] + t], fling: f >= 18 && f < 27 ? (f - 17) / 9 : 0, ahead: 1 }; }, { hit: 18, sharp: [[15, 21]] }),
    die: clip(37, 20, 2, (f) => ({ ...die(f), ...g20(f), fling: f < 12 ? (f + 1) / 12 : 0, dead: f > 12 ? 1 : 0 }), { sharp: [[0, 5]] }),
    reel: clip(12, 30, 2, (f) => { const p = keyed<InkPose>(I, [[0, { hip: [-2, 0, 1], lean: 20, turn: -14 }] as IK, [2, { hip: [-6, 0, 3], lean: -8, turn: -34, head: 24, look: -26, handL: [4, 18, 30], handR: [-10, -18, 22], spread: 1, eyes: 1.6 }], [6, { hip: [-4, 0, -1], lean: 46, turn: -10, head: -8 }], [11, { ...I }]])(f); return { ...p, ...g20(f), fling: f < 8 ? (f + 1) / 9 : 0 }; }, { sharp: [[0, 2]] }),
    melt: clip(28, 30, 2, (f) => ({ ...melting(f), ...g20(f) })),
    rise: clip(34, 30, 2, (f) => ({ ...rising2(f), ...g20(f) })),
    // (asleep it is a heap of ink with a back, and its gleam goes over it slowly)
    doze: clip(30, 10, 3, (f) => { const a = (f / 30) * TAU; return { ...I, ...fall, lean: 70 + 2 * Math.sin(a), melt: 0.22 + 0.03 * Math.sin(a), pool: 1.5, eyes: 0, gleam: f / 30, drip: 0.2 }; }, { loop: true }),
  };
};
const beasts: { rat?: Record<string, CityClip<RatPose>>; ink?: Record<string, CityClip<InkPose>> } = {};
export const ratClips = (): Record<string, CityClip<RatPose>> => (beasts.rat ??= ratLists());
export const inkClips = (): Record<string, CityClip<InkPose>> => (beasts.ink ??= inkLists());
void D;
void lerp;
