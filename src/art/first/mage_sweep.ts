// THE MAGE'S STROKE HAS A BODY: the sheet her staff's crystal has really swept in the last moments, laid with the heroes' broad dry brush (art/first_sweep.ts) in her own light. As broad as the
// crystal in its fork, no broader; white where the crystal is, violet where it was. Behind her where the crystal went behind her. A picture of its own till it is laid with hers.
import { Form, camera, paint, tones } from '../first_paint';
import { layStroke } from '../first_sweep';
import type { Span } from '../first_sweep';
import { add, mul, norm, sub } from '../skeleton';
import { HIT, mageAt } from './mage_moves';
import type { Move } from './mage_moves';

export const LIGHT = tones('#3a1f9a', '#6a3ae8', '#28b8ee', '#8cf6f8', '#ffffff');
/** By picture of a cast: from when to when its stroke was laid (pictures), and how much of it is left. After the blow it tears WHERE IT WAS: never a rest of it at the crystal, which would
 *  make a scythe of her staff. */
const CAST: Readonly<Record<number, readonly [number, number, number]>> = { [HIT]: [HIT, HIT - 1, 1], [HIT + 1]: [HIT - 0.12, HIT - 0.8, 0.5] };
export function strokeOf(m: Move, i: number): { path: Span[]; left: number } | null {
  if (m.hit === undefined || !CAST[i]) return null;
  const [to, from, left] = CAST[i], N = 30, path = Array.from({ length: N + 1 }, (_, k): Span => {
    const { staff } = mageAt(m, (to + ((from - to) * k) / N) / m.fps), way = norm(sub(staff.tip, staff.foot));
    return { root: add(staff.crystal, mul(way, -13)), tip: add(staff.tip, mul(way, 1)) };
  });
  return { path, left };
}
export interface Laid { d: Uint8Array | Uint8ClampedArray; z: Float32Array }
/** The stroke of picture `i` from the side turned `spin`, on a canvas like hers; null: none. */
export function sweepOf(m: Move, i: number, spin: number, c: { w: number; h: number; ax: number; ay: number }): Laid | null {
  const q = strokeOf(m, i), hit = m.hit ?? -9, f = new Form(), cam = camera(spin, c.ax, c.ay, c.w, c.h);
  if (q) layStroke(f, q.path, { left: q.left, seed: 3 + hit, inner: 0.02, colours: LIGHT, bristles: 8 });
  if (!f.part.length) return null;
  const p = paint(f, cam, { rim: null });
  return { d: p.px.d, z: p.z };
}
