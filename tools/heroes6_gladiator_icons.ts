// The Gladiator's weapons for the bag: the sword across its shield, 44 by 44 dots, in the colours of each look.
import { Solid7, paint7 } from '../src/art/anew_solid';
import { G_RIM, MARKS, shieldOn, stuffsOfThings, sword } from '../src/art/heroes6/gladiator';
import { stage } from '../src/art/skin';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import type { Px } from '../src/engine/px';
type Ramp = readonly (readonly number[])[];
/** A short sword alone, `turn` (0 to 1) of the way round, on 56 by 56 with its middle at (28, 28), in its own colours. */
export function swordAlone(turn: number): Px {
  const was = MARKS.on;
  MARKS.on = false;
  const st = stage('front', 28, 28, { w: 56, h: 56 }), b = new Solid7(), eye = st.eye, m = stuffsOfThings(b), a = turn * Math.PI * 2, right: V3 = norm([1, 1, 0]), u = norm([0, 1, 2].map((i) => [0, 0, 1][i] - eye[i] * eye[2]) as unknown as V3);
  const mix = (x: number, y: number): V3 => [0, 1, 2].map((i) => right[i] * x + u[i] * y) as unknown as V3, way = mix(Math.cos(a), Math.sin(a));
  sword(b, { hilt: mix(-8 * Math.cos(a), -8 * Math.sin(a)), way, edge: mix(-Math.sin(a), Math.cos(a)), long: 21, hand: 'L' }, m);
  const p = paint7(b, st, [], 56, 56, G_RIM).px;
  MARKS.on = was;
  return p;
}
export function weaponIcon(look: readonly Ramp[], twin = false): Px {
  MARKS.on = true;
  const size = { w: 48, h: 48 }, st = stage('front', 24, 24, size), b = new Solid7(), eye = st.eye, m = stuffsOfThings(b);
  // (seen as they hang on a wall: the shield's face to the eye, the sword over it from low on the left to high on the right)
  const right: V3 = norm([1, 1, 0]), up: V3 = [0, 1, 2].map((i) => [0, 0, 1][i] - eye[i] * eye[2]) as unknown as V3, u = norm(up);
  const mix = (x: number, y: number, z: number): V3 => [0, 1, 2].map((i) => right[i] * x + u[i] * y + eye[i] * z) as unknown as V3;
  if (twin) sword(b, { hilt: mix(9.5, -11.5, -2), way: norm(mix(-0.72, 0.9, 0)), edge: norm(mix(0.9, 0.72, 0)), long: 26, hand: 'L' }, m);
  else shieldOn(b, { c: mix(2, 1, -4), n: norm(mix(-0.25, 0.2, 1)), up: u, r: 13 }, m);
  sword(b, { hilt: mix(-9.5, -11.5, 5), way: norm(mix(0.72, 0.9, 0)), edge: norm(mix(-0.9, 0.72, 0)), long: 26, hand: 'R' }, m);
  const p = paint7(b, st, [], size.w, size.h, G_RIM).px;
  MARKS.on = false;
  for (let i = 0; i < p.d.length; i += 4) { const [r, g, t] = [p.d[i], p.d[i + 1], p.d[i + 2]]; if (p.d[i + 3] === 255 && r >= 2 && r <= 5 && g === 0 && t < 7) for (let c = 0; c < 3; c++) p.d[i + c] = look[r - 2][t][c]; }
  return p;
}
