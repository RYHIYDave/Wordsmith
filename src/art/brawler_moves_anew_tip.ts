// HEAD OVER HEELS: a whole body turned over in the air or on the floor (the Brawler's roll, his kick over the top, his fall).
import { about, add, sub } from './skeleton';
import type { V3 } from './skeleton';
/** HEAD OVER HEELS: his whole body turned `deg` forward about a point of his (his own measure), then lifted (`up`): a roll, a man thrown. `side`: laid over to his right first. */
export interface Tip { deg: number; side?: number; at: V3; up: number }
export const tipped = (t: Tip | undefined, v: V3, dir = false): V3 => {
  if (!t) return v;
  let p = dir ? v : sub(v, t.at);
  p = about(p, [1, 0, 0], t.side ?? 0);
  p = about(p, [0, 1, 0], t.deg);
  return dir ? p : add(add(p, t.at), [0, 0, t.up]);
};
export const untipped = (t: Tip | undefined, v: V3, dir = false): V3 => {
  if (!t) return v;
  let p = dir ? v : sub(sub(v, t.at), [0, 0, t.up]);
  p = about(p, [0, 1, 0], -t.deg);
  p = about(p, [1, 0, 0], -(t.side ?? 0));
  return dir ? p : add(p, t.at);
};
