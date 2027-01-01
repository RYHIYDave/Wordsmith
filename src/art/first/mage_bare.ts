// HOW A POINT OF THE MAGE'S STANDS IN THE PICTURE, from each of her eight sides: for her painter (tools/first/mage_paint.ts) and her force cards (tools/first/mage_force.ts).
import type { V3 } from '../skeleton';

/** The eight sides, in the game's order (godot/scripts/baked_hero.gd): how far each is turned to her left from the first. */
export const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
export const SPIN: Record<(typeof SIDES)[number], number> = { front: 0, back: 90, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, side: 45 };
const GRID = Math.sqrt(2 / 3), UNIT = GRID * Math.SQRT2;
/** Where a point of hers is in the picture (dots from the floor under her: across, down) and how near the eye. */
export function see(p: V3, spin: number): V3 {
  const a = (spin * Math.PI) / 180, x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  return [GRID * (x + y), GRID * 0.5 * (x - y) - p[2], 0.612 * (x - y) + 0.5 * p[2]];
}
