// THE BROWN BATS OF THE SLOT CANYON: the game's own cave bat (art/bat2_sculpt.ts), its fur and its skin brown, and no bite: it SPITS SAND. Its
// flight and its death are the cave bat's own; new are how it hangs under a ledge, how it drops, and the spit.
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';
import { BT_CANVAS, BT_STAND, sculptBat } from './bat2_sculpt';
import type { BtPose, WingPose } from './bat2_sculpt';
import { BT_DIE, BT_FLY, beat, poseAt } from './bat2_moves';
import { easeOut, keyed, linear } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';

export const CB_CANVAS: Canvas = BT_CANVAS;
/** The cave bat's colours, and the brown each is here: a pale fawn chest, tan fur, wings of worn leather. */
const TO: Record<string, string> = {
  '#160e1e': '#1e100e', '#2c1e38': '#43261c', '#463454': '#6e432a', '#644c72': '#9a6a3e', '#846890': '#c4945a',
  '#1e1426': '#2a1812', '#382844': '#5a3a26', '#544264': '#8c6440', '#745c84': '#ba9060', '#9478a2': '#dcb884',
  '#2a0e26': '#26120e', '#4a1a40': '#4a2618', '#6e2a5c': '#743f22', '#94407a': '#a15e30', '#b85a96': '#c9854a',
  '#180c18': '#1a0d0a', '#30182c': '#38201a', '#4c2a44': '#5c382a', '#6a3c5e': '#855640', '#8c547c': '#b07a5a',
};
const MAP = new Map(Object.entries(TO).map(([a, b]) => [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)]));
export function brownBat(yaw: number, pose: BtPose): Px {
  const px = sculptBat('front', pose, yaw, BT_CANVAS, true).px;
  for (let k = 0; k < px.d.length; k += 4) {
    if (!px.d[k + 3]) continue;
    const c = MAP.get((px.d[k] << 16) | (px.d[k + 1] << 8) | px.d[k + 2]);
    if (c !== undefined) px.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255], k);
  }
  return px;
}
/** The tip of its snout, and its middle. */
export const cbMouth = (Q: BtPose): V3 => { const a = ((Q.pitch + Q.headUp) * Math.PI) / 180; return [Q.body[0] + Math.cos(a) * 10, Q.body[1], Q.body[2] + Math.sin(a) * 10 + 1]; };
export const cbChest = (Q: BtPose): V3 => Q.body;

const at30 = (fn: (t: number) => BtPose): ((f: number) => BtPose) => (f) => fn(f / 30);
const SHUT: WingPose = { elev: -58, sweep: 6, fold: 1, lag: -20 };
/** HANGING, 90 frames: head down from its ledge, its wings shut round it like a coat; it sways; once it opens them a hand's breadth and shuts them. */
const HUNG: BtPose = { ...BT_STAND, body: [0, 0, 32], pitch: -86, headUp: 14, jaw: 0, wingL: SHUT, wingR: SHUT, legs: 0.05, eyes: 1 };
const HANG: Clip<BtPose> = {
  frames: 90, loop: true,
  pose: (f) => {
    const a = (f / 90) * Math.PI * 2;
    const o = Math.max(0, Math.sin((f - 40) / 14 * Math.PI)) * (f > 40 && f < 54 ? 1 : 0);
    const w: WingPose = { elev: -58 + o * 26, sweep: 6, fold: 1 - o * 0.3, lag: -20 };
    return { ...HUNG, roll: Math.sin(a) * 5, pitch: -86 + Math.sin(a * 2) * 2, headUp: 14 + Math.sin(a) * 12, wingL: w, wingR: w };
  },
};
/** THE SPIT, 24 frames, on the wing: a great beat up and its head thrown back, its cheeks full (the warning, frames 3 to 9); its head whipped
 *  down and forward, its mouth as wide as it goes (it leaves on frame 11); a beat to catch itself, and on. */
export const CB_HIT = 11;
const SPIT: Clip<BtPose> = {
  frames: 24, hit: CB_HIT,
  pose: (() => {
    const g = poseAt(BT_FLY, 0);
    const w = (q: WingPose): Partial<BtPose> => ({ wingL: q, wingR: q });
    return keyed<BtPose>(g, [
      [0, {}], [5, { body: [-6, 0, 35], pitch: 44, headUp: 34, jaw: 0.1, legs: 0.7, ...w({ elev: 74, sweep: -22, fold: 0.16, lag: -10 }) }, easeOut],
      [9, { body: [-8, 0, 36], pitch: 50, headUp: 40, jaw: 0.25, ...w({ elev: 80, sweep: -26, fold: 0.1, lag: 6 }) }],
      [11, { body: [9, 0, 28], pitch: -20, headUp: -14, jaw: 1, legs: 0.1, ...w({ elev: -44, sweep: 22, fold: 0.04, lag: 20 }) }, linear],
      [14, { body: [10, 0, 28], jaw: 0.8, pitch: -10 }], [19, { body: [3, 0, 31], pitch: 14, headUp: -4, jaw: 0.2, ...w({ elev: 52, sweep: -10, fold: 0.42, lag: -16 }) }], [24, { ...g }],
    ]);
  })(),
};
const HURT: Clip<BtPose> = {
  frames: 10,
  pose: keyed<BtPose>(poseAt(BT_FLY, 0), [[0, {}], [2, { body: [-9, 0, 37], pitch: 46, roll: 38, headUp: 30, jaw: 1, wingL: { elev: 80, sweep: -10, fold: 0.5, lag: 0 }, wingR: { elev: 20, sweep: -30, fold: 0.6, lag: -20 }, legs: 1 }, easeOut], [6, { body: [-4, 0, 26], pitch: 4, roll: -14, wingL: beat(0.4), wingR: beat(0.3) }], [10, { ...poseAt(BT_FLY, 0) }]]),
};
export const CB_CLIPS: Record<'stand' | 'walk' | 'attack' | 'hurt' | 'die', Clip<BtPose>> = {
  stand: HANG, walk: { frames: 15, loop: true, pose: at30((t) => poseAt(BT_FLY, t)) }, attack: SPIT, hurt: HURT, die: { frames: 26, pose: at30((t) => poseAt(BT_DIE, t)) },
};
