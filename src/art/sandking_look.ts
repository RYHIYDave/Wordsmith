// THE POSES OF HIS LOOK (docs/audit/2026-12-23/desert-boss/look.png): stills, not yet his moves. Read by tools/sandking_look.ts only.
import { SK_STAND, rippleHeight, skSting } from './sandking';
import type { SkPose } from './sandking';
import type { V3 } from './skeleton';


/** At the top of its hook: his body drawn back and low before, his haunches up, both claws thrown wide, the whole tail cocked behind it. */
export const SK_COCKED: SkPose = {
  ...SK_STAND, x: -26, z: 48, pitch: 9, tail: [112, 101, 93, 82, 58, 18, -26], tailYaw: 0,
  knee: [44, 44, 46, 46, 42, 42, 34, 34], hot: 1.4, pour: 0.8,
  crusher: { elbow: [98, 118, 22], wrist: [122, 162, 24], way: [0.86, 0.42, 0.3], part: [-0.3, 0.8, 0.5], open: 1 },
  spear: { elbow: [96, -118, 22], wrist: [122, -160, 24], way: [0.84, -0.46, 0.28], part: [-0.3, -0.8, 0.5], open: 0.9 },
};
/** Landed: his whole weight gone after it, his haunches thrown up, the tail flung out over his head to its full reach, the sting deep in the sand. */
export const SK_STRUCK: SkPose = {
  ...SK_STAND, x: 54, z: 47, pitch: 12, tail: [50, 26, 8, -6, -20, -36, -62], tailYaw: 0,
  knee: [30, 30, 40, 40, 44, 44, 46, 46], hot: 1.4, pour: 0.8,
  crusher: { elbow: [82, 126, 16], wrist: [70, 176, 8], way: [0.12, 0.98, 0.1], part: [-0.9, 0.1, 0.45], open: 1 },
  spear: { elbow: [80, -124, 22], wrist: [76, -170, 22], way: [0.25, -0.95, 0.16], part: [-0.7, -0.2, 0.6], open: 0.6 },
};
const PIT = 40;
{
  const [tx, ty] = skSting(SK_STRUCK).tip;
  SK_STRUCK.ground = (x, y) => { const d = Math.hypot(x - tx, y - ty); return d > PIT * 2.2 ? 0 : d < PIT ? 13 - 24 * (1 - d / PIT) : 13 * Math.exp(-(((d - PIT) / 15) ** 2)); };
  SK_STRUCK.heap = { c: [tx, ty, 0], r: PIT * 2.2 };
  SK_STRUCK.spray = [{ c: [tx, ty, 6], r: PIT, up: 165, front: 40, lean: 0.6, grains: 420, seed: 9 }];
}
const UPC: V3 = [-6, 0, 0];
const R = 140;
const rise = (x: number, y: number): number => {
  const d = Math.hypot(x - UPC[0], y - UPC[1]);
  return d < R ? 17 - 34 * (1 - d / R) ** 0.8 : 17 * Math.exp(-(((d - R) / 24) ** 2));
};
/** Coming up: his fore half out and rearing, his haunches still under, his tail breaking out behind him, both claws open, the sand in a ring. */
export const SK_RISING: SkPose = {
  ...SK_STAND, x: -14, z: 40, pitch: -33, tail: [116, 100, 76, 44, 10, -24, -60],
  feet: [[52, 118, 4], [52, -118, 4], [8, 122, 6], [8, -122, 6], [-40, 90, -40], [-40, -90, -40], [-90, 70, -70], [-90, -70, -70]],
  knee: [26, 26, 30, 30, 10, 10, 0, 0], hot: 1.4, pour: 1,
  crusher: { elbow: [110, 112, 14], wrist: [118, 160, 22], way: [0.62, 0.66, 0.42], part: [-0.35, -0.2, 0.9], open: 1 },
  spear: { elbow: [104, -114, 16], wrist: [92, -164, 26], way: [0.12, -0.9, 0.42], part: [0.1, 0.4, 0.9], open: 1 },
  ground: rise, heap: { c: UPC, r: 205 },
  spray: [{ c: [UPC[0], UPC[1], 8], r: R, up: 175, front: 44, lean: 0.5, grains: 620, seed: 5 }],
};
export const SK_RIPPLE: SkPose = { ...SK_STAND, ground: rippleHeight, heap: { c: [-90, 0, 0], r: 250 }, pour: 0 };

export const SK_LOOK: ReadonlyArray<readonly [string, string, SkPose, boolean]> = [
  ...(['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as const).map((s) => [`stand-${s}`, s, SK_STAND, true] as const),
  ['ripple', 'side', SK_RIPPLE, false],
  ['rising', 'front', SK_RISING, true],
  ['cocked', 'side', SK_COCKED, true],
  ['struck', 'side', SK_STRUCK, true],
];
