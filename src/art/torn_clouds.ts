// TORN CLOUDS, as their shades go over an open place's ground (tools/solid_places.ts: the canyon, the quarry and others lay them; godot/scripts/solid_place.gd).
import { h2 } from './solid/shapes';

/** TORN CLOUDS: how thick, 0 to 1, closing on itself both ways (CW x CH). */
export const CW = 512, CH = 256;
export function cloud(x: number, y: number): number {
  const per = (u: number, v: number, nx: number, ny: number, s: number): number => { // noise that repeats each nx, ny
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (m: number, n: number): number => h2(((m % nx) + nx) % nx, ((n % ny) + ny) % ny, s);
    return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q;
  };
  const X = x / CW, Y = y / CH, w = per(X * 6, Y * 6, 6, 6, 5) * 0.25;
  let v = 0, k = 0.5;
  for (const [nx, ny] of [[3, 4], [7, 9], [15, 20], [32, 44]]) { v += k * per((X + w * 0.3) * nx, Y * ny, nx, ny, nx); k *= 0.55; }
  return Math.max(0, Math.min(1, v / 1.0 * 1.05));
}
