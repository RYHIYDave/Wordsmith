// WHO LEANS TOUCHES WHAT HE LEANS ON. The stranger (townsfolk_anew.ts) is drawn for something upright half a tile behind his point, toward -x: his back and one shoulder on it, one heel at
// its foot. Whatever that is in a place, a wall, a post, it is painted with him in mind: `leanDark`, how much darker it is where he touches it and where his own shadow falls.
import { noise } from './solid/shapes';
/** `u`: along the wall from his middle (toward +y), `z`: how high. Below 0: darker. */
export function leanDark(u: number, z: number): number {
  if (z > 1.95 || Math.abs(u) > 0.95) return 0;
  // (his shape: skirts, back, shoulders, hood; then the same thrown a little down the wall, away from the light at the upper right)
  const half = z < 0.75 ? 0.3 : z < 1.28 ? 0.35 : z < 1.62 ? 0.2 : 0.2 - (z - 1.62) * 1.1, on = Math.abs(u) - half, v = u - 0.24, t = z + 0.06, h2 = t < 0.75 ? 0.3 : t < 1.28 ? 0.35 : t < 1.62 ? 0.21 : 0.21 - (t - 1.62) * 1.1, thrown = Math.abs(v) - h2;
  return on < 0.05 ? -3.4 : thrown < 0.03 * noise(u * 8, z * 8, 230) ? -1.7 : 0;
}
/** The same on the floor before it: `a` from the wall's foot outward, `u` along it. */
export const leanFloor = (a: number, u: number): number => (a < 0 || a > 0.75 ? 0 : Math.hypot((a - 0.12) / 0.34, u / 0.42) < 1 ? -2.2 : Math.hypot((a - 0.2) / 0.55, (u - 0.22) / 0.62) < 1 ? -1.1 : 0);
