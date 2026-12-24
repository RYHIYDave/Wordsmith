// THE HAUNCH THE TROLL CHIEFTAIN EATS (art/side_arrivals_acts.ts): in his fist, and by itself.
import type { Ramp } from './kit';
import type { PaintView } from './skin';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { hash } from './side_arrivals';

const MEAT: Ramp = ['#3a0f10', '#651c18', '#97352a', '#c25c40', '#e08a60'];
const BONE: Ramp = ['#6a6458', '#9a9284', '#c4baa8', '#e2dac8', '#f6f0e4'];
/** Its solids: `at` puts a point of its own lengths (forward, left, up from the fist round its bone). */
export function cone3(sc: Sculpt, bone: number, at: (f: number, l: number, u: number) => V3): void {
  const meat = sc.mat({ ramp: MEAT, paint: (h) => (hash(Math.floor(h.x / 4), Math.floor(h.y / 3), 41) < 0.22 ? MEAT[Math.max(0, h.tone - 1)] : null) });
  const ball = (m: number, pc: string, c: V3, r: number): void => { sc.ell(m, pc, c, [[r, 0, 0], [0, r, 0], [0, 0, r]], 1.6); };
  sc.cone(bone, 'thigh', at(-1, 3, -13), at(2, -2, 26), 2.3, 2.3, 0.8);
  for (const s of [1, -1]) ball(bone, 'thigh', at(-1, 3 + s * 2, -14), 3);
  sc.cone(meat, 'meat', at(1, 0, 9), at(2, -2, 22), 5, 9.5, 1.6);
  ball(meat, 'meat', at(3, 1, 25), 9);
  for (const s of [1, -1]) ball(bone, 'knob', at(2.5, -3 + s * 2.4, 35), 3.4);
  sc.cone(bone, 'knob', at(2, -2, 24), at(2.5, -3, 35), 2.4, 2.4, 0.8);
}
export function sculptHaunch(spin: number): Drawn {
  const sc = new Sculpt();
  const bone = sc.mat({ ramp: BONE });
  const a = (spin * Math.PI) / 180;
  const K = 1.5;
  // (turned over across the screen: its length in the plane the eye looks at)
  cone3(sc, bone, (f, l, u) => {
    const v = u - 12;
    const x = v * Math.cos(a) - l * Math.sin(a);
    const z = v * Math.sin(a) + l * Math.cos(a);
    return [(x * 0.7071 + f * 0.7071) * K, (x * 0.7071 - f * 0.7071) * K, z * K];
  });
  return draw(sc, 'front' as PaintView, 90, 90, { w: 180, h: 180 }, undefined, null);
}
