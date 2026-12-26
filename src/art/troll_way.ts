// THE WAY THROUGH THE JUNGLE TO THE TROLL CHIEFTAIN'S HALL (`--chiefjungle=1`, off): the ford, the high grass, the hunters' camp, the stair up between the terraces; laid in one map with his
// hall (troll_city.ts, which asks this file for what lies past his street), of the same stone, under the same trees, in a later light. troll_way_plan.ts says where everything lies and how it
// can climb and be flat in the game; troll_way_ground.ts paints its floor; troll_way_things.ts makes what stands on it.
import * as A from './solid/world';
import { noise } from './solid/shapes';
import { FLIGHTS, LAND_R, LATE, LOW, MID, PATH, STONES, UP, inRiver, isWay, levelOf, onStair, seen, wayOpen } from './troll_way_plan';
import { GH, GW, GX, GY, WATER } from './troll_way_ground';
import type { Floor } from './troll_way_ground';
import * as C from './troll_city_things';
import type { Put } from './troll_city_things';
import * as T from './troll_way_things';
import type { RGB } from './solid/world';

const { S } = A, { EARTH, HEART, MOSS, ab, hy, mn, mx } = C;
export { WATER };
/** THE RIVER'S COLOURS: green and clear, light at the edge, the sky on it. */
export const WATER_TONES = '0c2c36 12404a 18565a 24706a 3c8c76 62a884 94c49a c6dcb0 eef2d0'.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB);

type Hard = [number, number, number];
export type WayStood = { still: Put[]; hard: Hard[]; heads: number[][] };
let stood: WayStood | null = null;
const up = (L: Put[]): Put[] => L.map((p) => ({ ...p, stand: true }));
/** What stands along the way, each thing at its place in the game; the stair's own masonry as it really lies. */
export function wayStands(): WayStood {
  if (stood) return stood;
  const still: Put[] = [], hard: Hard[] = [], heads: number[][] = [];
  const on = (z: number, L: Put[]): void => { for (const p of L) still.push(T.lower(p, z)); }, low = (...L: Put[]): void => on(LOW, L), hold = (x: number, y: number, r: number): void => { hard.push([x, y, r]); };
  // --- THE STAIR: its walls and flights (as they lie), a head on either side of each flight, parapets
  FLIGHTS.forEach((f, n) => {
    const a = n === 0 ? 33 : n === 1 ? 33.5 : 34, b = n === 0 ? 59.5 : n === 1 ? 58.8 : 57.6;
    still.push(...T.terrace(a, b, f.y1, f.z0, f.z1, [f.x, f.half], 601 + n * 10), ...T.flight(f.x, f.half, f.y0, f.y1, f.z0, f.z1, f.n, 641 + n * 10));
    if (n < 2) for (const [p, q] of [[a + 2, f.x - f.half - 0.4], [f.x + f.half + 0.4, b - 1.4]]) still.push(...T.parapet(p, q, f.y1 - 0.42, f.z1, 671 + n * 10));
  });
  // (heads set before the walls: [flight, how far from its middle, how large, how deep, what is broken])
  const face = (n: number, dx: number, k: number, sink: number, s: number, look: object, out = 0.62): void => { const f = FLIGHTS[n], [x, y] = seen(f.x + dx, f.y1 + out, f.z0), h = C.head(x, y, -0.36 + 0.05 * (s % 4), k, sink, 0.02 * (s % 3), 0.08, s, 0.62, { late: true, ...look }); on(f.z0, up(h.puts)); heads.push([x, y, k, n]); hold(x, y, 1.75 * k); };
  face(0, -6.7, 0.66, 0.05, 21, { broken: -1, crack: -1, horns: true, ears: 0, gape: 0.62 }); face(0, 6.7, 0.6, 0.5, 33, { broken: 1, crack: 1, horns: false, ears: 3 });
  face(1, -6.4, 0.6, 0.3, 45, { broken: 1, crack: -1, horns: false, ears: 0, lids: -0.18 }); face(1, 6.4, 0.64, 0.05, 57, { broken: -1, crack: 1, horns: true, ears: 3, gape: 0.5, lids: 0.18 });
  face(2, -5.6, 0.52, 0.4, 69, { broken: -1, crack: 1, horns: false, ears: 0, lids: 0.2 }); face(2, 5.4, 0.52, 0.2, 81, { broken: 1, crack: -1, horns: true, ears: 0 });
  // --- THE FORD: two heads that have fallen into it, the stones over it, boulders and reeds at its banks
  for (const [i, [x, y, r]] of STONES.entries()) low(T.stepStone(x, y, r, 701 + i));
  { const h = C.head(55.4, 126.2, -0.3, 0.84, 0.3, 1.2, 0.62, 11, 0, { broken: 1, crack: -1, horns: true, ears: 0, gape: 0.8, lids: -0.05, late: true }); low(...up(h.puts)); hold(55.4, 126.2, 2.1); hold(56.9, 125.0, 1.7); hold(54.0, 127.6, 1.5); low(T.chest(55.0, 127.25, 0.9, 12)); }
  { const h = C.head(45.6, 141.6, -0.35, 0.72, 2.0, 0.16, -0.12, 27, 0.8, { broken: -1, crack: -1, horns: false, ears: 0, lids: 0.05, late: true }); low(...up(h.puts)); hold(45.6, 141.6, 1.5); }
  for (const [x, y, r, h, s] of [[44.0, 130.2, 0.7, 0.62, 711], [43.2, 131.0, 0.4, 0.34, 712], [57.4, 128.2, 0.8, 0.7, 713], [56.8, 139.4, 0.55, 0.42, 714], [42.4, 138.2, 0.62, 0.5, 715], [58.4, 127.2, 0.5, 0.4, 716], [41.6, 139.0, 0.36, 0.28, 717]] as const) { low(T.boulder(x, y, r, h, s, true)); if (r > 0.6) hold(x, y, r * 0.7); }
  for (const [x, y, k, s] of [[45.0, 128.6, 0.9, 721], [56.4, 130.6, 0.8, 722], [55.6, 140.2, 0.95, 723], [42.0, 140.4, 0.85, 724], [57.8, 126.0, 1.0, 725]] as const) low(T.reeds(x, y, k, s));
  for (const [x, y, r, h, s] of [[37.4, 129.4, 0.46, 2.6, 31], [41.4, 128.0, 0.44, 1.2, 32], [62.0, 128.8, 0.46, 2.9, 33], [59.6, 140.8, 0.42, 0.5, 34]] as const) { low(C.column(x, y, r, h, s, true)); hold(x, y, r * 0.9); }
  low(C.drums(39.8, 128.6, 0.4, 0.4, 2, 41, true)); hold(39.8, 128.6, 0.6);
  for (const [x, y, k, s] of [[36.6, 139.8, 1, 51], [60.8, 128.0, 0.9, 52], [45.2, 125.8, 0.8, 53]] as const) low(C.rubble(x, y, k, s));
  low(T.greatBone(65.2, 131.9, 0.5, 1.0, 61)); hold(65.2, 131.9, 0.5);
  // --- THE HIGH GRASS: a stone hand in it, and what is left of a column; a tree he has bitten through on the way out
  low(T.stoneHand(76.0, 128.4, 0.2, 1.0, 71)); hold(76.0, 128.4, 0.7);
  for (const [x, y, r, h, s] of [[90.4, 126.6, 0.46, 2.4, 35], [73.0, 139.6, 0.46, 1.7, 36], [95.2, 136.6, 0.44, 2.8, 37]] as const) { low(C.column(x, y, r, h, s, true)); hold(x, y, r * 0.9); }
  low(...T.bitten(87.6, 120.6, -0.35, 81)); hold(87.6, 120.6, 0.8); for (let i = 1; i < 6; i++) hold(87.6 + Math.cos(-0.35) * i, 120.6 + Math.sin(-0.35) * i, 0.55);
  // --- THE HUNTERS' CAMP: the frame of the great log, cages, spears, hides, the well
  low(...T.gallows(73.8, 97.9, 0, 2.0, 2.8, 91)); hold(71.8, 97.9, 0.35); hold(75.8, 97.9, 0.35);
  low(...T.gallows(86.2, 107.2, Math.PI / 2, 2.0, 2.8, 92)); hold(86.2, 105.2, 0.35); hold(86.2, 109.2, 0.35);
  low(...T.cage(87.4, 101.2, 0.12, 93)); hold(87.4, 101.2, 1.1); low(T.chest(87.4, 101.2, 0.3, 94));
  low(...T.cage(78.6, 95.6, -0.1, 95)); hold(78.6, 95.6, 1.1);
  low(...T.well(83.6, 97.0, 96)); hold(83.6, 97.0, 1.5);
  low(...C.hideRack(81.3, 95.0, 0.1, 62)); low(...C.hideRack(69.8, 107.6, Math.PI / 2 - 0.3, 63)); low(T.spears(76.4, 94.9, 97)); hold(76.4, 94.9, 0.5);
  low(...C.boneHeap(88.6, 104.2, 64)); hold(88.6, 104.2, 0.8);
  low(T.bench(72.6, 110.0, 0.5, 98)); hold(72.6, 110.0, 0.8); low(C.bones(74.6, 110.8, 75), C.bones(84.4, 100.0, 76));
  for (const [x, y, k, s] of [[69.2, 108.4, 1, 54], [84.4, 112.6, 1, 55]] as const) low(C.rubble(x, y, k, s));
  // --- THE STONE WITH HIS TUSK, on the way to the stair
  low(...T.tuskStone(65.2, 99.2, 99)); hold(65.2, 99.2, 1.0);
  return (stood = { still, hard, heads });
}

// ------------------------------------------------------------------------------------------------------------------------------------------ what the hall's file asks
/** Whether a place told as it really lies is of the way: its level, its light. */
export const realWay = (X: number, Y: number): boolean => Y > 68.2 || X > 62;
export const wayLight = (X: number, Y: number): [number, number] | null => (realWay(X, Y) ? LATE : null);
let F: Floor | null = null;
export const giveFloor = (f: Floor): void => { F = f; };
/** The floor at a place as it really lies, on ground of height z: what it is of, how light. */
export function wayFloor(X: number, Y: number, z: number): void {
  const i = Math.floor((X - Y) * 32) + GX, j = Math.floor((X + Y - 2 * MID) * 16 - z * A.ZPX) + GY;
  S.m = MOSS; S.v = -2.6;
  if (!F || i < 0 || j < 0 || i >= GW || j >= GH) return;
  const k = j * GW + i;
  S.m = F.m[k]; S.v = F.v[k];
  if (F.wet[k]) { S.lit = mx(0.4, S.v + 0.9); S.v -= 1.2; S.mirror = 0.72; }
}
/** How a place of the game really lies. */
export function waySpot(x: number, y: number): [number, number, number] {
  const s = x < 66 && y < 112 && y > 64 ? onStair(x, y) : null, z = isWay(x, y) ? (s && s.o > -0.5 ? s.z : LOW) : 0;
  return [x + z * UP, y + z * UP, z];
}
/** THE SHADE OF THE GIANTS that stand behind its rooms (they are painted, not built: only their shade is here): long bars over the grass, the way the late sun has them; torn where their leaves begin. */
export function trunkShade([sx, sy, r, , high]: number[]): Put[] {
  const x = MID + (sx / 32 + sy / 16) / 2, y = MID + (sy / 16 - sx / 32) / 2, [X, Y, Z] = waySpot(x, y), R = (r / 45) * 0.78, H = mn(5.6, high / A.ZPX), s = Math.round(sx);
  if (y < 66 || H < 2) return [];
  return [{ f: (a, b, c) => { const t = (c - Z) / H, q = hy(a - X, b - Y); return mx(q - R * (1 - 0.3 * t) + 0.35 * mx(0, t - 0.62) * (noise(a * 3.1, c * 3.1, s) + noise(b * 5, c * 6, s + 1)) * R * 2.2, c - Z - H, Z - c) * 0.6; }, m: HEART, box: [X - R, Y - R, Z, X + R, Y + R, Z + H], stand: false, ghost: true, d: x + y } as Put];
}
/** What one can walk on of it. */
export function wayWalk(x: number, y: number): boolean {
  if (wayOpen(x, y) < 0.35) return false;
  if (y > 106 && x < 64) { const [d] = inRiver(x, y); if (d > 0.4 && wayOpen(x, y) < 1.8) return false; }
  return !wayStands().hard.some(([a, b, r]) => hy(mx(0, ab(a - x) - 0.5), mx(0, ab(b - y) - 0.5)) < r * 0.72);
}
void [EARTH, HEART, mn, noise, LAND_R, PATH, levelOf];
