// THE CITY ROUND THE CAMP (camp_anew.ts): Vellum by night, seen from the square inside its gate. The square is a terrace on the hill. Behind it stand the houses' fronts, lit
// from the camp, and over their roofs the hill goes on, row over row. To the left the city's wall, its gatehouse, and the fen black outside it. Before the square, a
// storey and more below, the lower town: roofs, lanes, a market with its fountain; two streets run out over it on arches, as the map has them.
import { BARE, CITY, LEANS, SLATE_ROOF, cobbles, fen, fountain, garland, mass, stall, streetLamp, timber } from './city_kit';
import { barrel, brazier, crate, groundAt, layGrounds, lamp, tower, useLand, wall, at, warming } from './yard_kit';
import { FIR, GLOW, IRON, SNOW as PALE, STONE, WOOD, glow } from './yard_kit';
import type { Alive, Land } from './yard_kit';
import { gateThings, stairChains } from './camp_moments';
import { capsule, h2, noise } from './solid/shapes';
import * as A from './solid/world';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** The hill stair's middle on the front, as the map has it. */
const STAIR = 28.4;
/** How deep the lower town lies. */
export const LOWER = -3.3;
const LAND: Land = {
  h: (x, y) => (x < 9.1 ? -1.8 : x > 36.5 || y > 32.5 ? (y < 13.6 ? 0 : LOWER) : 0),
  paths: [], banks: [], paved: () => 0, stuffs: CITY, reach: 100, top: 12, deep: 12,
  lie: (x, y) => (x < 9.1 ? fen(x, y) : garden(x, y) ? beds(x, y) : cobbles(x, y)),
};
/** The walled garden by the gate, below the square's left edge: beds of cabbages, a path of planks between. */
const garden = (x: number, y: number): boolean => x > 9.6 && x < 16 && y > 24 && y < 32.5;
/** (a path of flags down its middle and one across; six beds, each edged with a board: cabbages, leeks in rows, beans on their sticks, and two dug over, bare) */
function beds(x: number, y: number): number {
  const px = x - 12.9, py = y - 27.4;
  if (ab(px) < 0.36 || ab(py) < 0.32) { const i = Math.floor(x * 1.9 + (Math.floor(y * 2.2) & 1) * 0.5), j = Math.floor(y * 2.2), u = x * 1.9 + (j & 1) * 0.5 - i, v = y * 2.2 - j; S.m = 9; return mn(u, 1 - u, v, 1 - v) < 0.09 ? -1.4 : (h2(i, j, 152) - 0.5) * 1.2 + 0.4; }
  const col = px < 0 ? 0 : 1, row = py < 0 ? 0 : y < 30 ? 1 : 2, x0 = col ? 13.26 : 9.6, x1 = col ? 16 : 12.54, y0 = [24, 27.72, 30.3][row], y1 = [27.08, 30.0, 32.5][row], e = mn(x - x0, x1 - x, y - y0, y1 - y);
  if (y >= 30 && y < 30.3) { S.m = 4; return -0.6; }
  if (e < 0.09) { S.m = WOOD; return e > 0.06 ? -1.4 : 0.6; }
  const what = [[0, 1], [1, 2], [0, 3]][row][col], soil = (): number => { S.m = 4; const f = (y * 2.6) % 1; return (f < 0.42 ? -1.9 : f < 0.56 ? -1.1 : -3.3) + (noise(x * 5, y * 5, 150) - 0.5) * 0.9; };
  if (what === 0) { const i = Math.floor(x * 1.75), j = Math.floor(y * 1.75), a = x * 1.75 - i - 0.5 + (h2(i, j, 153) - 0.5) * 0.16, b = y * 1.75 - j - 0.5 + (h2(i, j, 154) - 0.5) * 0.16, r = 0.36 + 0.12 * h2(i, j, 155), q = Math.hypot(a, b) / r, an = Math.atan2(b, a); if (h2(i, j, 151) > 0.16 && q < 1 - 0.14 * ab(Math.sin(an * 2.5 + i))) { S.m = FIR; return q < 0.42 ? 1.7 : ab(Math.sin(an * 2.5 + i)) < 0.22 ? -1.3 : q > 0.8 ? 0.9 : 0; } return soil(); }
  if (what === 1) { const j = Math.floor(y / 0.42), i = Math.floor(x / 0.2), u = x / 0.2 - i - 0.5, w = y / 0.42 - j; if (w > 0.2 && w < 0.9 && h2(i, j, 156) > 0.14 && ab(u - (h2(i, j, 157) - 0.5) * 0.5 * w) < 0.2) { S.m = FIR; return w < 0.4 ? 2.2 : (i & 1 ? 0.5 : -0.4); } return soil(); }
  return soil();
}
/** The way over the fen to the gate: logs laid side by side on piles, a rope to hold on to. */
function causeway(): void {
  at(-6, 22.5, 0)((a, b, z) => mn(mx(ab(a) - 14.7, ab(b) - 1.05 - 0.1 * h2(Math.floor((a + 30) / 0.34), 3, 159), ab(z + 0.1) - 0.09), mx(ab((((a + 30) / 2.4) % 1) - 0.5) * 2.4 - 0.08, ab(ab(b) - 1.08) - 0.08, ab(a) - 14.6, z - 0.7), mx(ab(ab(b) - 1.08) - 0.02, ab(z - 0.62) - 0.02, ab(a) - 14.6)), WOOD, 14.8, 0.75, { ry: 1.3, z0: -3, v: (a, _b, z) => { const i = Math.floor((a + 30) / 0.34), f = (a + 30) / 0.34 - i; return z > 0.02 ? -0.6 : f < 0.14 ? -2.4 : (h2(i, 5, 159) - 0.5) * 1.2 - 1.7; } });
}
export function campYardAt(x: number, y: number): number { useLand(LAND); return groundAt(x, y); }
/** (his shape on the floor: what the houses' shadows are thrown by, told to the square as well) */
export const HOUSES: [number, number, number, number, number][] = [[16, 9.6, 27.3, 14, 4.2], [29.5, 9.6, 36.8, 14, 4.2], [11.4, 13, 16, 20.9, 4.2], [8.6, 0, 9.6, 21, 1.6], [9.4, 19.2, 11.5, 25.8, 3.6]];
export function campGrounds(): Alive {
  // (the stranger leans at (16.5, 19.5): bare stone behind him, no lamp near)
  LEANS.length = 0; LEANS.push([16, 19.5]); BARE.clear(); for (const i of [1, 2, 3]) BARE.add(41500 + i);
  return layGrounds(LAND, [], () => {
    // THE TERRACE: its near sides, dressed stone; the two streets on arches
    mass(9.6, 14, 37, 33, LOWER - 0.6, -0.02); mass(21, 32, 26, 47, LOWER - 0.6, -0.02, 'x'); mass(36, 24, 51, 29, LOWER - 0.6, -0.02, 'y');
    // THE HOUSES ROUND THE SQUARE: the back row, the hill stair between; the row by the gate
    timber(16, 10, 20.3, 14, 0, 2, 'x', { seed: 3, roof: 11, chimney: -0.5, dormers: 1, lit: 0.6 }); timber(20.3, 9.8, 24.2, 14, 0, 3, 'y', { seed: 8, roof: SLATE_ROOF, lit: 0.55 }); timber(24.2, 10, 27.3, 14, 0, 2, 'x', { seed: 15, roof: 11, chimney: 0.3, dormers: 1, lit: 0.5 });
    timber(29.5, 9.8, 33.2, 14, 0, 2, 'y', { seed: 21, roof: 11, lit: 0.6 }); timber(33.2, 10, 37, 14, 0, 3, 'x', { seed: 27, roof: SLATE_ROOF, chimney: 0.4, lit: 0.5 });
    timber(11.9, 14, 16, 17.4, 0, 3, 'y', { seed: 33, roof: 11, lit: 0.5 }); timber(11.5, 17.4, 16, 21, 0, 2, 'x', { seed: 41, roof: SLATE_ROOF, chimney: -0.6, lit: 0.7 });
    // THE HILL STAIR, climbing away between two of them, an arch at its foot
    at(STAIR, 14, 0)((a, b, z) => mx(ab(a) - 1.05, ab(b + 0.35) - 0.35, z - 3, -mx(mx(ab(a) - 0.72, z - 1.75), Math.hypot(a, mx(0, z - 1.75)) - 0.72)), (_a, _b, z) => (z > 2.95 ? PALE : STONE), 1.1, 3.1, { ry: 0.8 });
    at(STAIR, 10.4, 0)((a, b, z) => { const i = mn(11, mx(0, Math.floor((3.4 - b) / 0.5))); return mx(ab(a) - 1, b - 3.4, -3.4 - b, z - (i + 1) * 0.26) * 0.7; }, PALE, 1.1, 3.6, { ry: 3.5 });
    stairChains(STAIR);
    // THE HILL: two rows more, higher and higher, the last under the high town's wall
    mass(9.6, -14, 50, 9, -1, 2.6); mass(9.6, -14, 50, 3, 2, 5.4);
    for (const [x0, x1, n, r, s, d] of [[11, 15, 2, 0, 51, 1], [15.6, 19.4, 2, 1, 52, 0], [20, 24.4, 2, 0, 53, 2], [25, 28.4, 3, 1, 54, 0], [31, 35, 2, 0, 55, 1], [35.6, 39.4, 3, 1, 56, 0], [40, 44.4, 2, 0, 57, 1], [45, 49, 2, 1, 58, 0]]) timber(x0, 4.6, x1, 8.2, 2.6, n, r ? 'y' : 'x', { seed: s, dormers: d, chimney: 0.4, lit: 0.4 });
    for (const [x0, x1, n, r, s] of [[12, 16.4, 2, 0, 61], [17, 20.6, 2, 1, 62], [21.4, 25.4, 2, 0, 63], [32, 36.4, 2, 0, 64], [37, 40.6, 2, 1, 65]]) timber(x0, -1.4, x1, 2.2, 5.4, n, r ? 'y' : 'x', { seed: s, chimney: -0.4, lit: 0.35 });
    tower(28.6, -0.6, 1.5, 4, 12, ['x', 'y'], true);
    // THE CITY'S WALL and its gatehouse: two towers, the arch between them, its portcullis down behind him, the city's banner over it
    wall(8.6, -14, 9.6, 19.6, -4, 1.9, 'x-'); wall(8.6, 25.4, 9.6, 66, -4, 1.9, 'x-');
    tower(10.35, 20.0, 1.05, -4, 5.6, ['x']); tower(10.35, 25.0, 1.05, -4, 5.1, []);
    at(10.35, 22.5, 0)((a, b, z) => mx(ab(a) - 0.75, ab(b) - 1.6, z - 4.2, -mx(ab(b) - 1.4, Math.hypot(b, mx(0, z - 1.6)) - 1.4)), (_a, _b, z) => (z > 4.16 ? PALE : STONE), 0.9, 4.3, { ry: 1.7 });
    gateThings();
    // (the causeway he came in by, over the fen)
    causeway();
    // (by the gate: a lamp, planks and a barrel; in the garden a shed, a scarecrow of sticks)
    barrel(12.2, 21.4); crate(13, 21.4, 0.3); timber(9.9, 29.6, 12.4, 31.8, 0, 1, 'x', { seed: 5, lit: 0, shut: true });
    // (the bean sticks: four tied at the top, the vine round them)
    for (const [x, y] of [[14.1, 28.5], [15.1, 28.6], [14.1, 29.4], [15.15, 29.45]]) at(x, y, 0)((a, b, z) => { let d = 9; for (const [p, q] of [[0.24, 0.24], [-0.24, 0.24], [0.24, -0.24], [-0.24, -0.24]]) d = mn(d, capsule(a, b, z, [p, q, 0], [-p * 0.2, -q * 0.2, 1.3], 0.025, 0.02)); const r = 0.3 * (1 - z / 1.5); return mn(d, mx(ab(Math.hypot(a, b) - r) - 0.05, ab(((Math.atan2(b, a) / 6.283 + z * 2.6 + 9) % 1) - 0.5) * 0.34 - 0.07, z - 1.15, 0.06 - z)); }, (a, b, z) => (ab(Math.hypot(a, b) - 0.3 * (1 - z / 1.5)) < 0.06 && ab(((Math.atan2(b, a) / 6.283 + z * 2.6 + 9) % 1) - 0.5) * 0.34 < 0.08 ? FIR : WOOD), 0.36, 1.4, { z0: 0, clear: true, v: (_a, _b, z) => (S.m === FIR ? (noise(z * 9, _a * 9, 158) > 0.5 ? 1.2 : -0.4) : 0.3) });
    // LIGHT: lamps on the fronts, paper lanterns from house to house
    garland([16.1, 14.5, 2.7], [24.2, 14.15, 2.9], 9, 0.45); garland([30.2, 14.2, 2.6], [37, 14.6, 2.7], 7, 0.4); garland([16.15, 14.6, 2.5], [16.15, 17.7, 2.5], 3, 0.25);
    for (const [x, y] of [[16.25, 15.3], [27.05, 14.25], [29.85, 14.25]]) { at(x, y, 1.75)((a, b, z) => mn(mx(ab(a), ab(b), ab(z)) - 0.1, mx(mx(ab(a), ab(b)) - 0.13, ab(z - 0.13) - 0.03), mx(x < 17 ? ab(a + 0.12) - 0.16 : ab(a) - 0.03, x < 17 ? ab(b) - 0.03 : ab(b + 0.12) - 0.16, ab(z - 0.18) - 0.03)), (_a, _b, z) => (z < 0.1 ? GLOW : IRON), 0.3, 0.24, { z0: -0.12, safe: true, v: (_a, _b, z) => (z < 0.1 ? glow(7) : 0) }); lamp(x + (x < 17 ? 0.35 : 0), y + (x < 17 ? 0 : 0.35), 1.75, 3.2, 1.0, 2); }
    { const X = 13.5, Y = 21.2; at(X, Y, 1.35)((a, b, z) => mn(mx(ab(a), ab(b), ab(z)) - 0.1, mx(mx(ab(a), ab(b)) - 0.13, ab(z - 0.13) - 0.03), mx(ab(a) - 0.03, ab(b + 0.12) - 0.14, ab(z - 0.18) - 0.03)), (_a, _b, z) => (z < 0.1 ? GLOW : IRON), 0.28, 0.24, { z0: -0.12, safe: true, v: (_a, _b, z) => (z < 0.1 ? glow(7) : 0) }); lamp(X, Y + 0.35, 1.35, 3, 0.95, 2); }
    // THE LOWER TOWN, before the square
    for (const [x0, y0, x1, y1, n, r, s, d] of [
      [10.4, 36.2, 14, 40, 2, 0, 71, 1], [14.6, 35.8, 18.2, 40, 2, 1, 72, 0], [18.6, 36.4, 20.9, 39.8, 1, 0, 73, 0], [10.4, 42.6, 13.8, 46.4, 3, 1, 74, 0], [14.4, 43, 19.8, 46.6, 2, 0, 75, 2], [10.4, 49, 15.6, 52.6, 2, 0, 76, 1], [16.2, 49, 20, 53, 3, 1, 77, 0], [20.8, 49.4, 26, 53, 2, 0, 78, 2], [26.6, 49, 30.4, 53, 2, 1, 79, 0],
      [27, 36, 31.4, 39.8, 2, 0, 81, 2], [32, 36.2, 35.6, 40, 2, 1, 82, 0], [27, 42.6, 30.6, 46.6, 3, 1, 83, 0], [31.2, 43, 36.6, 46.6, 2, 0, 84, 1], [31, 49.4, 36.6, 53, 2, 0, 85, 1], [37.4, 49, 41, 53, 2, 1, 86, 0], [46.6, 38, 50.2, 42, 3, 1, 87, 0], [46.4, 43.6, 51.8, 47.2, 2, 0, 88, 2], [51, 32.4, 54.8, 36.4, 2, 1, 89, 0], [51.4, 38, 56.4, 41.6, 2, 0, 90, 1], [42, 49, 47.4, 52.6, 2, 0, 91, 1],
      [39.6, 14.6, 43.4, 18.2, 2, 1, 92, 0], [39.6, 19, 43.8, 22.4, 1, 0, 93, 1], [45.4, 14, 50.6, 17.6, 2, 0, 94, 2], [45.6, 18.6, 49.2, 22.6, 2, 1, 95, 0], [52.6, 13.6, 56.4, 17.6, 3, 1, 96, 0], [52.4, 19, 57.6, 22.8, 2, 0, 97, 1], [53, 25, 56.8, 29, 2, 1, 98, 0], [58.8, 14, 62.4, 18, 2, 1, 99, 0], [59, 20, 64, 23.6, 2, 0, 100, 1], [10.4, 55.6, 15.4, 59.4, 2, 1, 103, 0], [16.4, 55.6, 22, 59.2, 2, 0, 104, 2], [23, 55.8, 27, 59.6, 3, 1, 105, 0], [28, 55.6, 33.4, 59.2, 2, 0, 106, 1], [10.4, 62, 16, 66, 2, 0, 107, 1], [17, 62, 21, 66, 2, 1, 108, 0], [58.4, 38.4, 63.4, 42, 2, 0, 109, 1], [53, 44, 57, 48, 2, 1, 110, 0], [65, 14, 69, 18, 2, 0, 114, 1], [65.4, 20.4, 69.4, 24, 2, 1, 115, 0], [65, 26.6, 69.6, 30.4, 3, 0, 116, 0], [62.4, 32.4, 67.6, 36, 2, 0, 117, 1], [58.6, 26, 63.8, 29.6, 2, 0, 101, 1], [57, 32, 60.6, 36, 3, 1, 102, 0],
    ]) timber(x0, y0, x1, y1, LOWER, n, r ? 'y' : 'x', { seed: s, dormers: d, chimney: s % 3 ? 0.45 : undefined, lit: 0.42 });
    // (behind the right side, where the hill comes down)
    mass(37, 9, 60, 13.6, LOWER - 0.6, 0.0); timber(38, 9.8, 42, 13.2, 0, 2, 'x', { seed: 111, dormers: 1, lit: 0.45 }); timber(42.8, 9.6, 46.4, 13.2, 0, 2, 'y', { seed: 112, lit: 0.45 }); timber(47, 9.8, 52, 13.2, 0, 2, 'x', { seed: 113, dormers: 2, chimney: 0.2, lit: 0.45 });
    // THE MARKET: a fountain, stalls, a lamp at each corner, two who stay late
    fountain(41.4, 35.6, LOWER); stall(38.6, 33.6, LOWER); stall(44.2, 33.4, LOWER, FIR); stall(38.6, 38.4, LOWER, 11); stall(43.8, 39.6, LOWER);
    for (const [x, y] of [[40, 32], [45.4, 36.6], [38.2, 41.8], [44.8, 24.0], [38, 20], [22, 47.9], [12, 34.4], [19.4, 34.4], [29, 34.4], [35.8, 41.2], [50.6, 30.6], [26.4, 48]]) streetLamp(x, y, 1.9, LOWER);
    brazier(42.55, 33.98); warming(42.9, 34.2, 2.4, 1.5, 'hood'); warming(42.2, 33.8, -0.6, 1.6, 'fur');
    barrel(37.6, 35.4, LOWER); crate(37.8, 36, 0.34, LOWER); crate(37.4, 36.5, 0.26, LOWER); barrel(20.6, 34, LOWER); crate(26.6, 34.2, 0.32, LOWER); barrel(46, 24, LOWER);
    void WOOD; void S;
  });
}
