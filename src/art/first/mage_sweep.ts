// THE MAGE'S STROKE HAS A BODY: the sheet her staff's crystal has really swept in the last moments (Nova: the whole staff as it comes over), laid with the heroes' broad dry brush (art/first/stroke.ts) in her own
// light, cyan going out into blue; wide, bright, gone in a blink, so that she herself is still seen. A picture of its own over her, what of her stands before it cut out of it.
import { Form, camera, paint, tones } from '../first_paint';
import { layBrush } from './stroke';
import type { Span } from './stroke';
import { add, mul, norm, sub } from '../skeleton';
import { mageAt } from './mage_moves';
import type { Move } from './mage_moves';

export const LIGHT = tones('#0f4f94', '#1c94cc', '#48dcee', '#b4fbfa', '#ffffff');
/** By picture after the blow: from when to when its stroke was laid (pictures from the blow), how much of it is left. */
const CAST: Readonly<Record<number, readonly [number, number, number]>> = { 0: [0, -1.05, 1], 1: [1, -0.72, 0.8], 2: [1.4, -0.2, 0.34] };
/** How far in from the crystal the stroke begins (dots along the staff), by move. */
const WIDE: Readonly<Record<string, number>> = { tap1: 24, tap2: 24, tap3: 36, nova: 30, hold: 24, orb: 24, ball: 28, spear: 12 };
/** Where root and tip of it are at picture `f` of a move, and the middle of her chest: what a word's own sheet goes along too. */
export function spanOf(m: Move, f: number): Span {
  const { staff } = mageAt(m, f / m.fps), name = m.name.replace(/_walk\d/, ''), way = norm(sub(staff.tip, staff.foot)), w = WIDE[name] ?? 24;
  return name === 'nova' ? { root: add(staff.foot, mul(way, w)), tip: staff.foot } : { root: add(staff.crystal, mul(way, -w)), tip: add(staff.tip, mul(way, -2)) };
}
/** The stroke of picture `i` from the side turned `spin`, on a canvas like hers; null: none. */
export function sweepOf(m: Move, i: number, spin: number, c: { w: number; h: number; ax: number; ay: number }): { d: Uint8Array | Uint8ClampedArray; z: Float32Array } | null {
  const q = m.hit === undefined ? undefined : CAST[i - m.hit];
  if (!q) return null;
  const N = 36, [to, from0, left] = q, from = m.name === 'nova' && i === m.hit ? -2 : from0, f = new Form(), path = Array.from({ length: N + 1 }, (_, k): Span => spanOf(m, m.hit! + to + ((from - to) * k) / N));
  layBrush(f, path, { left, seed: 3 + m.name.length + m.hit!, inner: 0.05, tail: 0.5, colours: LIGHT, bristles: m.name.startsWith('tap3') ? 14 : 11 });
  if (!f.part.length) return null;
  const p = paint(f, camera(spin, c.ax, c.ay, c.w, c.h), { rim: null });
  return { d: p.px.d, z: p.z };
}
