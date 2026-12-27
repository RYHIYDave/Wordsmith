// THE TRAPS OF THE CASTLE BY THE SEA (floor 19): the iron plate with its nine holes, the spikes that come up out of them, the plate one treads on that lets the bolts go; made solid in
// the hall's own colours, as large and in the same places as before (assets/things/small.json: spike19, plate19, hole19). Seconds.
//   npx esbuild tools/keep_small.ts --bundle --platform=node --format=esm --outfile=<file>.mjs && node <file>.mjs [--look=<file>.png]
// Makes godot/assets/keep_hall/small.png and small.json. Then: godot --headless --path godot --import
import { writeFileSync } from 'node:fs';
import * as A from '../src/art/solid/world';
import { painted } from '../src/art/keep_anew';
import { ASHLAR, GOLD, IRON, PLATE } from '../src/art/keep_things';
import { h2 } from '../src/art/solid/shapes';
import { PLACES } from './solid_places';
import { encodePng } from './png.mjs';

type Step = Parameters<typeof A.add>[0];
declare const process: { argv: string[] };
const { S } = A, mx = Math.max, mn = Math.min, ab = Math.abs, X = 38.5, Y = 112.5;
PLACES.keep.lay('floor19v2'); painted(true);
for (const l of A.lampList()) l.where = () => false;
const add = (f: (u: number, v: number, z: number) => number, m: Step['m'], b: number[], paint: (u: number, v: number, z: number) => void): Step => ({ f: (x, y, z) => f(x - X, y - Y, z), m: typeof m === 'number' ? m : (x, y, z) => (m as (a: number, b: number, c: number) => number)(x - X, y - Y, z), stand: true, d: X + Y, box: [X + b[0], Y + b[1], b[2], X + b[3], Y + b[4], b[5]], paint: (x, y, z) => paint(x - X, y - Y, z) });
/** The plate with the holes; `out`: the points just seen in them. */
const holes = (out: boolean): Step[] => {
  const near = (u: number, v: number): number => Math.hypot(u - mx(-0.29, mn(0.29, Math.round(u / 0.29) * 0.29)), v - mx(-0.29, mn(0.29, Math.round(v / 0.29) * 0.29)));
  const L = [add((u, v, z) => mx(ab(u) - 0.47, ab(v) - 0.47, z - 0.035 - 0.02 * mx(0, 1 - ab(near(u, v) - 0.115) / 0.03), -z) * 0.8, IRON, [-0.48, -0.48, 0, 0.48, 0.48, 0.06], (u, v) => { const r = near(u, v), e = 0.47 - mx(ab(u), ab(v)); S.m = r < 0.092 ? IRON : e < 0.05 ? PLATE : IRON; S.v = r < 0.092 ? -3 : r < 0.135 ? 2 : e < 0.05 ? 0.4 : Math.hypot(ab(u) - 0.435, ab(v) - 0.435) < 0.03 ? 2 : 0.35 + (h2(Math.floor(u * 9), Math.floor(v * 9), 5) - 0.5) * 0.7; })];
  if (out) for (const a of [-0.29, 0, 0.29]) for (const b of [-0.29, 0, 0.29]) L.push(add((u, v, z) => mx(Math.hypot(u - a, v - b) - 0.05 + (z - 0.03) * 0.4, z - 0.15, 0.02 - z) * 0.8, PLATE, [a - 0.06, b - 0.06, 0.02, a + 0.06, b + 0.06, 0.16], () => { S.v = 3; }));
  return L;
};
/** One spike, so high. */
const spike = (h: number): Step[] => [add((u, v, z) => { const a = Math.atan2(v, u), r = Math.hypot(u, v) * (0.93 + 0.07 * Math.cos(a * 4)); return mx(r - 0.085 * mx(0, 1 - z / h) ** 0.8 - 0.004, z - h, -z) * 0.7; }, PLATE, [-0.11, -0.11, 0, 0.11, 0.11, h + 0.01], (_u, _v, z) => { S.v = 1.5 + 2.4 * (z / 0.9); })];
/** The plate that gives: a worn stone in a rim of brass, a hand's breadth proud of the floor; `down`: trodden in. */
const plate = (down: boolean): Step[] => { const h = down ? 0.03 : 0.12; return [add((u, v, z) => mn(mx(mx(ab(u), ab(v)) - 0.38 + mx(0, z - h + 0.05) * 0.8, z - h, -z), mx(ab(mx(ab(u), ab(v)) - 0.44) - 0.035, z - 0.05, -z)) * 0.8, (u, v) => (mx(ab(u), ab(v)) > 0.4 ? GOLD : ASHLAR), [-0.49, -0.49, 0, 0.49, 0.49, 0.14], (u, v, z) => { S.v = S.m === GOLD ? 0.8 : down ? -0.6 : z > h - 0.01 ? 0.9 + (Math.hypot(u, v) < 0.2 ? -0.9 : 0) + (ab(Math.hypot(u, v) - 0.2) < 0.02 ? -1 : 0) : 0.2; })]; };
const want: [string, () => Step[], number, number, number, number][] = [...[0.1, 0.24, 0.36, 0.5, 0.64, 0.76, 0.86].map((h, i) => [`spike19:${i}`, () => spike(h), 15, 38, 7, 34] as [string, () => Step[], number, number, number, number]), ['plate19:0', () => plate(false), 64, 36, 32, 18], ['plate19:1', () => plate(true), 64, 36, 32, 18], ['hole19:0', () => holes(false), 64, 34, 32, 16], ['hole19:1', () => holes(true), 64, 34, 32, 16]];
const WIDE = 384, TALL = 84, px = new Uint8Array(WIDE * TALL * 4), J: Record<string, number[]> = {}, cx = (X - Y) * 32, cy = (X + Y) * 16;
let x = 1, y = 1;
for (const [name, f, w, h, ax, ay] of want) {
  if (x + w > WIDE) (x = 1), (y += 40);
  A.withThings(f(), () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = A.look(cx + i - ax, cy + j - ay, false); if (o.c) px.set([...A.NIGHT[o.c].slice(0, 3), 255], ((y + j) * WIDE + x + i) * 4); } }, true);
  J[name] = [x, y, w, h, ax, ay]; x += w + 1;
}
const look = process.argv.find((a) => a.startsWith('--look='))?.slice(7);
writeFileSync(look ?? 'godot/assets/keep_hall/small.png', encodePng(WIDE, TALL, px));
if (!look) writeFileSync('godot/assets/keep_hall/small.json', JSON.stringify(J));
