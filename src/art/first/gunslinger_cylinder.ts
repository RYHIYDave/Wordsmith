// THE CYLINDER OVER HIS HEAD, drawn large: the drum of a revolver of dark steel, notched, its face darker still, a light burning in every chamber that is loaded. It hangs
// in the air over the hat and is his count: it always looks at the eye. Painted by art/first/gunslinger_paint.ts, as he is.
import { Form, at3, bump, camera, clamp, cross, mul, norm, paint, ring, tones } from './gunslinger_paint';
import type { Painted, Stuff, V3 } from './gunslinger_paint';
import { FRIEND_RIM } from '../hero3_knight';

/** Its picture, and its middle on it. `R`: how large it is; `ringR`: how far its chambers lie from its middle; `lean`: how far its head leans back, degrees. */
export const CYL = { w: 48, h: 50, ax: 24, ay: 23, R: 15.2, ringR: 9.7, hole: 3.35, deep: 10, lean: 20 } as const;
const STEEL = tones('#1a1840', '#2e3462', '#4e5e88', '#7a8eb0', '#a8bcd2'), FACE = tones('#131030', '#1e1b40', '#2b2954', '#3e3e6e', '#5a5e8c'), HOLE = tones('#07060f', '#0d0b1e', '#17142e');
const LIT = tones('#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');
const steel: Stuff = { tones: STEEL, shade: (d) => (d.sun > 0.4 ? 1.2 + 2.6 * d.nl : 0.8 + 0.7 * clamp(d.ny)), rim: 0.8, under: 0.3, whole: 3, takes: 0.4 };
const face: Stuff = { tones: FACE, shade: (d) => 1.2 + 1.4 * d.nl + 0.02 * d.p[2], rim: 0, under: 0.2, whole: 3, takes: 0.9 };
const hole: Stuff = { tones: HOLE, shade: () => 0.6, whole: 2, takes: 0 };
const fire: Stuff = { tones: LIT, shade: (d) => 1.7 + 3.9 * (1 - d.u), glows: true, bold: 1.3 };

/** `lit`: which chambers are loaded, from the one at the top on against the clock; `turn`: how far the drum has turned, in chambers. */
export function paintCylinder(lit: readonly boolean[], turn = 0, rim: string | null = FRIEND_RIM): Painted {
  const n = lit.length, cam = camera(0, CYL.ax, CYL.ay, CYL.w, CYL.h), f = new Form(), a = (CYL.lean * Math.PI) / 180;
  const out = norm(at3([0, 0, 0], cam.eye, Math.cos(a), cam.up, Math.sin(a))), x = cam.right, y = cross(out, x), step = 360 / n, k0 = Math.sqrt(3) / 2;
  const at = (r: number, deg: number, z: number): V3 => { const t = (deg * Math.PI) / 180; return at3([0, 0, 0], x, Math.sin(t) * r * k0, y, Math.cos(t) * r * k0, out, z * k0); };
  // (fluted between every two chambers)
  const flute = (deg: number): number => { let v = 1; for (let i = 0; i < n; i++) v -= 0.2 * bump(deg, (i + 0.5 + turn) * step, step * 0.24); return v; };
  const row = (r: number, z: number, fl = 1): V3[] => Array.from({ length: 72 }, (_, i) => { const d = i * 5; return at(r * (1 - fl * (1 - flute(d))), d, z); });
  f.begin('drum', steel);
  f.loft([row(CYL.R - 1.8, -CYL.deep, 0.4), row(CYL.R - 0.2, -CYL.deep + 1.4), row(CYL.R, -1), row(CYL.R - 0.8, 0), row(CYL.R - 2.2, 0.1)], { cap: [true, false] });
  f.begin('face', face);
  f.loft([row(CYL.R - 1.9, -0.2), row(4, -0.2, 0), row(0.1, -0.2, 0)]);
  f.begin('axle', steel);
  f.loft([ring(at(0, 0, -0.2), mul(x, k0), 3.4, mul(y, k0), 3.4, 14), ring(at(0, 0, 1.8), mul(x, k0), 2.4, mul(y, k0), 2.4, 14)], { cap: [false, true] });
  lit.forEach((on, i) => {
    const deg = (turn - i) * step, c = at(CYL.ringR, deg, 0.15), disc = (r: number, z: number): V3[] => ring(at3(c, out, z), mul(x, k0), r, mul(y, k0), r, 16);
    f.begin(`chamber${i}`, on ? fire : hole);
    f.loft([disc(0.05, 0.3), disc(CYL.hole * (on ? 1.1 : 0.96), 0.3)]);
    if (on) f.lamps.push({ a: at3(c, out, 1), b: at3(c, out, 1.1), r: 2.9, k: 0.62 });
  });
  return paint(f, cam, { rim, line: () => 'drum' });
}
