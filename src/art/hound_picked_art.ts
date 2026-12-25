// THE MUTE HOUND AS PICKED: HIS LISTS (hound_picked.ts his paint). The live game's five at its poses, as long and as fast (hounds.ts: his stand, his lope, his pounce, struck, his death with
// the gag thrown off and the howl without a sound); and the three this set has beside them, in the same body: not yet woken, waking, and struck down as he is thrown.
import type { CityClip } from './city_moves';
import { clip } from './city_moves';
import { HOUND_FEET, HOUND_STAND, HOUND_WALK, poseOf } from './hounds';
import type { HoundPose } from './hounds';
import type { HoundMoment } from './hound_picked';
import { c01, step } from './picked_paint';
import type { V3 } from './skeleton';

const at = (which: string, t: number, round: number): HoundMoment => ({ P: poseOf(which, t), round, t });
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
function between(a: HoundPose, b: HoundPose, k: number): HoundPose {
  const o = { ...b } as unknown as Record<string, unknown>;
  for (const [n, v] of Object.entries(a)) { const w = (b as unknown as Record<string, unknown>)[n]; if (typeof v === 'number') o[n] = mix(v, w as number, k); else if (Array.isArray(v)) o[n] = v.map((q, i) => (Array.isArray(q) ? q.map((x: number, j) => mix(x, (w as number[][])[i][j], k)) : mix(q as number, (w as number[])[i], k))); }
  return o as unknown as HoundPose;
}
const STAND = poseOf('stand', 0), feet = (...f: V3[]): V3[] => f;
/** Lying: down on his breast, his head on his forelegs, his eyes shut; breathing. */
const lies = (f: number): HoundPose => { const b = Math.sin((f / 30) * Math.PI * 2); return { ...STAND, x: -1, y: 0, z: -13.6 + 0.35 * b, yaw: 0, pitch: 0, roll: 0, neck: 34, head: [10, 6, 4], ears: -18, tail: 34, feet: feet([22, -4.6, 0], [23, 4.6, 0], [-5, -7, 0], [-6, 7, 0]), fold: [0, 0, 0, 0], breath: b, eyes: 0, seep: 0.25 + 0.15 * Math.max(0, b), drag: [0, 0, 0] }; };
const UP: HoundPose = { ...STAND, x: -2, z: 1.6, pitch: -5, neck: -12, head: [-10, -8, 0], ears: 26, eyes: 1.8, seep: 0.9, tail: -10 };
const wakes = (f: number): HoundPose => (f <= 2 ? { ...lies(0), eyes: 1.6, ears: 10 } : f <= 7 ? between({ ...lies(0), eyes: 1.6, ears: 10 }, UP, step(2, 7, f)) : between(UP, STAND, step(7, 12, f)));
// (thrown: off his feet, over in the air, and down on his side; the gag holds)
const END: HoundPose = { ...poseOf('dying', 1.9), gag: 0, leave: -1, gape: 0, x: -14, drag: [0, 0, 0] };
const AIR: HoundPose = { ...STAND, x: -10, z: 11, pitch: -16, roll: -38, neck: -14, head: [24, -18, 12], ears: -40, tail: -30, eyes: 1.8, seep: 1.2, feet: feet([6, -4, 27], [2, 8, 30], [-24, -4, 24], [-27, 6, 29]), fold: [40, 50, 20, 30], alive: false };
const flies = (f: number): HoundPose => {
  const k = f <= 6 ? 1 - (1 - f / 6) ** 2 : step(0, 1, c01((f - 6) / 7)), P = f <= 6 ? between({ ...STAND, eyes: 1.8, alive: false }, AIR, k) : between(AIR, END, k), hop = f > 13 && f < 18 ? 1.6 * Math.sin((Math.PI * (f - 13)) / 5) : 0;
  return { ...P, z: P.z + hop, alive: false, eyes: f < 11 ? 1.8 : 0, seep: f < 13 ? 1 : 0, drag: f > 2 && f < 12 ? [-3, 0, -2] : [0, 0, 0] };
};
void HOUND_FEET;
export const houndPickedLists: Record<string, CityClip<HoundMoment>> = {
  idle: clip(36, 15, 3, (f) => at('stand', f / 15, (2 * f) / HOUND_STAND.frames), { loop: true }),
  walk: clip(8, 16, 1, (f) => at('walk', f / 16, f / HOUND_WALK.frames), { loop: true }),
  attack: clip(37, 30, 2, (f) => at('attack', f / 30, f / 18), { hit: 18, sharp: [[11, 20]] }),
  die: clip(61, 30, 3, (f) => at('dying', f / 30, f / 20), { sharp: [[0, 6], [36, 46]] }),
  reel: clip(15, 30, 2, (f) => at('reel', f / 30, f / 15), { sharp: [[0, 6]] }),
  doze: clip(30, 10, 5, (f) => ({ P: lies(f), round: f / 30, t: f / 10 }), { loop: true }),
  wake: clip(13, 30, 1, (f) => ({ P: wakes(f), round: f / 13, t: f / 30 })),
  fly: clip(24, 30, 2, (f) => ({ P: flies(f), round: f / 20, t: f / 30 }), { sharp: [[0, 14]] }),
};
