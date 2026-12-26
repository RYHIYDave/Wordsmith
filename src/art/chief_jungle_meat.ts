// THE CHIEFTAIN'S ROAST in his hall in the jungle: a whole haunch on the spit over his fire, brown and crackled, fat running on it; the same in his fist as he eats, and what he throws
// away: a bone, gnawed, a few rags of meat still on it. (greatHaunch, chief_anew.ts, is the pine camp's; this one is told the same way: from `o` along `ax`, the bitten side toward q.)
import { Solid7, along, ramp7 } from './anew_solid';
import { row } from './chief_anew';
import { hash } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const CRUST = ['#1a0c10', '#341612', '#592a16', '#81441c', '#ac6a28', '#d69a42', '#f6d684'] as const, FLESH = ['#4a1c20', '#74342c', '#a2543c', '#c67c54', '#e0a474', '#f0c698', '#fbe6c4'] as const;
const BONE = ['#2c2440', '#51465c', '#827678', '#b0a698', '#d6ceb8', '#f0ead6', '#fffff4'] as const, CHAR = ['#0e080c', '#1a0e10', '#2a1614', '#3e2018', '#58301e', '#744428', '#946038'] as const;

/** `eaten`: 0 whole, 1 a mouthful out of its side. `k`: how large. */
export function roastInto(b: Solid7, o: V3, ax: V3, q: V3, k: number, eaten: number): void {
  const crust = b.stuff({ ramp: ramp7(...CRUST), gain: 1.25, lift: -0.02, gloss: 0.93, shine: 1, paint: (u, v) => { const h = hash(Math.floor(u * 13 + 2 * Math.sin(v * 9)), Math.floor(v * 9), 311); return h > 0.86 ? 1 : h < 0.1 ? -2 : h < 0.26 ? -1 : 0; } });
  const flesh = b.stuff({ ramp: ramp7(...FLESH), gain: 1.3, lift: 0.05, paint: (u, v) => (Math.floor(u * 22 + v * 3) % 3 === 0 ? -1 : 0) }), bone = b.stuff({ ramp: ramp7(...BONE), gain: 1.5, lift: 0.08 }), char = b.stuff({ ramp: ramp7(...CHAR), gain: 1.4, lift: 0 }), fat = b.stuff({ ramp: ramp7('#3c1c14', '#6a3a1c', '#96602a', '#ba8238', '#d6a650', '#ecc878', '#fbe8b4'), gain: 1.2, lift: 0.0, gloss: 0.94, shine: 1, paint: (u, v) => ((Math.floor(u * 10) + Math.floor(v * 14)) % 4 === 0 ? -1 : 0) });
  const wd = norm(cross(ax, q)), R = (h: number, side: number, x: number, y = x) => row(at3(o, ax, h * k, wd, side * k), x * k, y * k), bite = (d: number): boolean => eaten > 0 && Math.cos((d - 90) * D) > 0.5;
  // (the bone, out of its shank a little way, and its other head out of the thick end)
  b.loft('bone', bone, along([R(-13, 0.4, 1.4), R(-11.8, 0.4, 4.0, 3.2), R(-9.8, 0.4, 3.5, 2.9), R(-7.8, 0.5, 2.1), R(6, 0.6, 2.3)], q, 8), { cap: [true, true] });
  b.loft('head', bone, along([R(44, -3, 2.6), R(50.5, -2.4, 2.8), R(51.8, -2.4, 4.0, 3.6), R(53.6, -2.4, 2.2)], q, 8), { cap: [true, true] });
  // THE MEAT: shank and thigh, one leg of a great beast: bent at the knee, the thigh deep on one side; its skin drawn tight, blistered
  const L: [number, number, number, number][] = [[-6, 0.5, 2.8, 2.6], [-4.4, 0.5, 4.6, 4.2], [2, 0.8, 5.2, 4.8], [8.5, 1.6, 6.4, 5.8], [13, 1.4, 7.4, 6.6], [18, -0.4, 10.2, 8.8], [25, -2.6, 13.6, 11.2], [32, -4.0, 15.6, 12.6], [39, -4.0, 15.2, 12.2], [44.5, -3.2, 12.0, 10.0], [48.4, -2.4, 6.4, 5.8]];
  b.loft('roast', crust, along(L.map((r) => R(...r)), q, 20, 0, (i, d) => 1 + 0.06 * Math.sin(d * D * 3 + i * 1.7) + 0.05 * (hash(i, Math.round(d), 312) - 0.5) - (i > 4 && i < 9 && bite(d) ? 0.44 + 0.07 * Math.sin(d * 0.4 + i * 2) : 0)), { cap: [true, true], dk: (i, j) => (i < 1 ? -0.3 : 0) + (hash(i, j, 313) - 0.5) * 0.26 });
  if (eaten) b.loft('flesh', flesh, along([R(17, -0.4, 7.0, 6.2), R(25, -2.6, 10.6, 9.0), R(32, -4.0, 12.0, 10.0), R(39, -4.0, 11.6, 9.6), R(44, -3, 7, 6.4)], q, 14, 0, (i, d) => 1 + 0.09 * Math.sin(d * D * 5 + i * 2)), { cap: [true, true] });
  // (its fat, all down the thigh's one side, golden, scored; and burnt black where it hung lowest)
  const over = (at: number, wide: number, out: number) => (_i: number, d: number): number => { let e = Math.abs((((d - at) % 360) + 540) % 360 - 180); e = e / wide; return e < 1 ? out + 0.04 * Math.sqrt(1 - e * e) : 0.6; };
  b.loft('fat', fat, along(L.slice(4, 10).map((r) => R(...r)), q, 24, 0, over(250, 62, 1.03)), { dk: (i, j) => ((i + j) % 2 ? 0.05 : -0.06) });
  b.loft('burnt', char, along(L.slice(1, 5).map((r) => R(...r)), q, 18, 0, over(40, 74, 1.02)), {});
  b.loft('burnt2', char, along(L.slice(7, 10).map((r) => R(...r)), q, 24, 0, over(20, 34, 1.025)), {});
}
/** In his fist (his meal in the city). */
export const inHisFist = (b: Solid7, _meat: number, _bone: number, o: V3, ax: V3, q: V3): void => roastInto(b, o, ax, q, 1.4, 1);

/** ON THE SPIT, `turn` degrees round it: along the bar (across the picture), its middle at the place it is told from. */
export function onTheSpit(turn: number, k = 1.25): Solid7 {
  const b = new Solid7(), ax = norm([0.7, 0.7, 0] as V3), n = norm([0.7, -0.7, 0] as V3), c = Math.cos(turn * D), s = Math.sin(turn * D);
  roastInto(b, mul(ax, -20 * k), ax, norm([n[0] * c, n[1] * c, s] as V3), k, 0);
  return b;
}
/** GNAWED: end over end, `deg`; `lies` flat on the ground. */
export function gnawed(deg: number, lies = false): Solid7 {
  const b = new Solid7(), a = deg * D, k = 1.3, ax = norm([Math.cos(a) * 0.7, Math.cos(a) * 0.7, lies ? 0.06 : Math.sin(a)] as V3), q0 = norm([0.5, -0.5, 0.4] as V3), dt = ax[0] * q0[0] + ax[1] * q0[1] + ax[2] * q0[2], q = norm(at3(q0, ax, -dt)), wd = cross(ax, q);
  const o = add([0, 0, lies ? 5 : 20] as V3, mul(ax, -16 * k)), R = (h: number, x: number, y = x, side = 0) => row(at3(o, ax, h * k, wd, side * k), x * k, y * k);
  const bone = b.stuff({ ramp: ramp7(...BONE), gain: 1.5, lift: 0.1, paint: (u, v) => (hash(Math.floor(u * 14), Math.floor(v * 7), 314) < 0.16 ? -1 : 0) }), crust = b.stuff({ ramp: ramp7(...CRUST), gain: 1.6, lift: 0.02 }), flesh = b.stuff({ ramp: ramp7(...FLESH), gain: 1.4, lift: 0.04 });
  b.loft('shaft', bone, along([R(-14, 1.4), R(-12.6, 4.4, 3.2), R(-10.4, 3.8, 3), R(-7.5, 2.3), R(8, 2.2), R(26, 2.7), R(33, 3.8), R(38, 5.4, 4.6), R(41.5, 5.6, 4.6), R(43.5, 2.4)], q, 9, 0, (i, d) => 1 + (i > 6 ? 0.2 * Math.cos(d * D * 2) : 0)), { cap: [true, true] });
  // (what he left: two rags of meat about it, torn, one with its crust still on)
  const torn = (n: number) => (i: number, d: number): number => 0.86 + 0.3 * Math.sin(d * D * 3 + i * 2.1 + n) + 0.34 * (hash(i, Math.round(d / 36), 315 + n) - 0.4) - (Math.cos((d - 60 * n - 20 * i) * D) > 0.5 ? 0.3 : 0);
  b.loft('rag', flesh, along([R(4, 2.4), R(8, 3.7, 3.2, 0.4), R(12, 3.4, 2.9, 0.9), R(17, 5.0, 4.2, 1.3), R(22, 4.4, 3.8, 0.4), R(26, 3.6), R(29, 2.9)], q, 10, 0, torn(1)), { cap: [true, true], dk: (i, j) => (hash(i, j, 316) - 0.5) * 0.3 });
  b.loft('rind', crust, along([R(20, 2.6), R(24, 5.2, 4.3, -1.6), R(29, 6.6, 5.2, -2.0), R(34, 7.4, 5.8, -1.6), R(38, 6.6, 5.2, -0.8), R(40, 4.6)], q, 11, 0, torn(3)), { cap: [true, true] });
  return b;
}
