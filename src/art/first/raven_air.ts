// WHAT FLIES IN HER HARVEST: her scythe, flat, going round and round (twelve pictures a turn), its point leaving a broad stroke; and the ravens her feathers break into: six beats of the wing, eight sides.
import { Clay, add, at3, cross, lerp3, mixn, mul, norm, paint, ramp, turn } from '../heroes6/queen_solid';
import type { V3 } from '../heroes6/queen_solid';
import { FRIEND_RIM } from '../hero3_knight';
import type { PaintView } from '../skin';
import { Form, camera, paint as brush } from './assassin_paint';
import { REST, scytheOf } from './raven_bones';
import { VIEW, scythe, scytheStuffs } from './raven';
import { AIR, trail } from './raven_stroke';

export const ROUND = 12, FLY = { w: 260, h: 190, ax: 130, ay: 110 }, BEATS = 6, BIRD = { w: 74, h: 64, ax: 37, ay: 40 };
const at = (i: number): ReturnType<typeof scytheOf> => scytheOf({ ...REST, sa: (i * 360) / ROUND, se: 0, sr: -90, fold: 0.62, rs: 34 }, [0, 0, 6]);
const cold = { cold: { from: norm([0.5, 0.58, -0.64] as V3), k: 1, tall: 96 } };
export function flying(i: number): Uint8ClampedArray {
  const c = new Clay(), M = scytheStuffs(c, 'front' as PaintView); c.kin = [[/./, 'scythe']];
  scythe(c, M, at(i));
  // (the painter wants one thing that throws a shadow: a crumb nobody sees)
  c.tri('crumb', c.stuff({ ramp: ramp('#07070f') }), [0, 0, 5], [0.2, 0, 5], [0, 0.2, 5], { ghost: true });
  const d = new Uint8ClampedArray(paint(c, { view: 'front' as PaintView, ...FLY }, [], cold, FRIEND_RIM).px.d), f = new Form(), cam = camera(0, FLY.ax, FLY.ay, FLY.w, FLY.h);
  trail(f, (v) => { const s = at(v); return { root: s.joint, tip: s.tip }; }, i - 3.6, i, i, cam, 0, 26);
  const p = brush(f, cam, { rim: null }).px.d;
  for (let k = 0; k < FLY.w * FLY.h; k++) if (p[k * 4 + 3] && d[k * 4 + 3] !== 255) d.set(p.subarray(k * 4, k * 4 + 4), k * 4);
  return d;
}
/** A raven on the wing: `i` of its six beats, seen from a side; it flies the way she would face. */
export function raven(i: number, side: string): Uint8ClampedArray {
  const c = new Clay(), a = (i / BEATS) * Math.PI * 2, up = Math.sin(a), lag = Math.sin(a - 0.9), coat = c.stuff({ cold: 0.4, ramp: ramp('#07070f', '#0d1122', '#16233e', '#1f3b5a', '#2f5f7c', '#74bcc6'), gain: 0.72, lift: -0.1, whole: 3, most: 4 }), beak = c.stuff({ cold: 0, ramp: ramp('#324462', '#587490', '#8fabc2'), whole: 1, bold: 2 }), z0 = 8 - 1.6 * up;
  c.kin = [[/./, 'raven']];
  c.tube('body', coat, [[-8, 0, z0 + 0.4], [-3, 0, z0], [3, 0, z0 + 0.4], [7, 0, z0 + 1.6]], [1.2, 2.6, 2.5, 1.9], { n: 8, steps: 8 });
  c.lump('head', coat, [8.4, 0, z0 + 2.2], [1, 0, 0], 2.4, [0, 1, 0], 2.0, [0, 0, 1], 2.0, { n: 8, up: 5 });
  c.tube('beak', beak, [[10, 0, z0 + 2.3], [12, 0, z0 + 2.0], [13.6, 0, z0 + 1.0]], [1.0, 0.8, 0.1], { n: 6, steps: 4 });
  c.folds('tail', coat, [[[-7, 1, z0 + 0.6], [-15, 3.6, z0 + 0.8 - lag]], [[-7, 0, z0 + 1], [-17, 0, z0 + 1 - lag]], [[-7, -1, z0 + 0.6], [-15, -3.6, z0 + 0.8 - lag]]], { steps: 4 });
  for (const e of [1, -1]) {
    const w = (v: number): V3 => [1.5 - 2.5 * v * v, e * (2 + 17 * v * Math.cos(up * 0.75 * v)), z0 + 1.2 + 15 * v * Math.sin(mixn(up, lag, v) * 0.95)];
    for (let k = 0; k < 7; k++) { const v = 0.12 + (0.88 * k) / 6, r = w(v), out = norm(add([-1, 0, 0], [0, e * mixn(0.1, 0.95, v ** 2), mixn(0, lag * 0.5, v)])), long = mixn(8, 12.5, v), y = norm(cross(out, [0, 0, 1])), t = at3(r, out, long); c.folds(`wing${k}`, coat, [[at3(r, y, 1.7), at3(lerp3(r, t, 0.7), y, 1.9), t], [r, lerp3(r, t, 0.7), t], [at3(r, y, -1.7), at3(lerp3(r, t, 0.7), y, -1.9), t]], { steps: 4 }); }
    c.tube('arm', coat, [w(0), w(0.5), w(1)], [1.5, 1.2, 0.6], { n: 6, steps: 6 });
  }
  return paint(c, { view: VIEW[side], ...BIRD }, [], cold, FRIEND_RIM).px.d as Uint8ClampedArray;
}
void mul; void turn;
