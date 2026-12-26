// THE WAY THROUGH THE JUNGLE TO THE TROLL CHIEFTAIN'S HALL, its plan: where its rooms lie, how high each stands, which way he has walked (troll_way.ts builds it, troll_way_ground.ts
// paints its floor, troll_way_jungle.ts the forest round it; all of it one map with the hall, troll_city.ts).
//   IN THE GAME IT IS FLAT: every place is told as the game has it, x and y in tiles, no ledges (the screen's dot of a tile is all the game asks). What climbs is only SEEN to climb: a
//   place that stands `z` higher or lower than the hall is built so much further along the eye's line (`real`), and comes out on the very same dot. So the stair costs the game no rule of
//   height, and every sign on its landings lies where it should.
//   THE IDEA THAT LEADS THE WAY: he has walked here. STEPS is his path; `fresh` along it goes from 0 (moss in his prints) to 1 (still steaming).
import { h2, noise } from './solid/shapes';
import { ZPX } from './solid/world';
import { open as hallOpen } from './troll_city_jungle';

const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
export type P2 = [number, number];
/** The middle of the hall (troll_city.ts MID), how wide and long the whole map is. */
export const MID = 46, MW = 118, MH = 168;
/** One of height, as tiles along the eye's line. */
export const UP = ZPX / 32;

/** THE ROOMS: their middle, half their breadth along x and y, how square (2 round, 5 nearly square), how ragged their edge. */
export type Room = { name: string; x: number; y: number; a: number; b: number; p: number; rag: number };
export const ROOMS: Record<'ford' | 'grass' | 'camp', Room> = {
  ford: { name: 'The Ford', x: 49.5, y: 134, a: 14.5, b: 10, p: 2.8, rag: 0.55 },
  grass: { name: 'The High Grass', x: 84.5, y: 134.5, a: 13, b: 10.5, p: 3.0, rag: 0.5 },
  camp: { name: "The Hunters' Camp", x: 78.5, y: 104, a: 11.5, b: 10, p: 2.8, rag: 0.55 },
};
/** The ways between them, and how broad (half). */
export const NECKS: [P2[], number][] = [
  [[[62.5, 134.2], [67.5, 135.4], [73, 134.4]], 1.75],
  [[[84.6, 126], [83.2, 119.5], [80.2, 112.5]], 2.0],
  [[[68, 102.4], [64.5, 101.0], [60, 101.4]], 1.9],
];
/** THE STAIR. Three landings; each flight between two of them is as high as a troll is patient: great steps, each to a hero's thigh. `z` in units of height (one: ZPX dots). */
const LV = 24 / ZPX;
export type Landing = { x0: number; y0: number; x1: number; y1: number; z: number };
/** (told as they really lie, not as they are seen: `seen` below) */
export const LAND_R: Landing[] = [
  { x0: 36.2, y0: 90.7, x1: 57.4, y1: 101.5, z: -8 * LV },
  { x0: 36.6, y0: 79.7, x1: 56.8, y1: 88.0, z: -5 * LV },
  { x0: 37.4, y0: 68.8, x1: 55.6, y1: 77.0, z: -2 * LV },
];
/** The flights, from the lowest up: where it begins and ends along y, its middle, half its breadth, from what height to what, in how many steps. */
export const FLIGHTS: { y0: number; y1: number; x: number; half: number; z0: number; z1: number; n: number }[] = [
  { y0: 88.0, y1: 90.7, x: 47.4, half: 4.0, z0: -8 * LV, z1: -5 * LV, n: 3 },
  { y0: 77.0, y1: 79.7, x: 46.6, half: 3.7, z0: -5 * LV, z1: -2 * LV, n: 3 },
  { y0: 67.0, y1: 68.8, x: 46.2, half: 3.0, z0: -2 * LV, z1: 0, n: 2 },
];
/** How deep all the rooms before the stair lie under the hall; as tiles. */
export const LOW = -8 * LV, SHIFT = -LOW * UP;

/** A place of the game (as it is seen, at height `z`) as it really lies; and back. */
export const real = (x: number, y: number, z: number): [number, number, number] => [x + z * UP, y + z * UP, z];
export const seen = (x: number, y: number, z: number): P2 => [x - z * UP, y - z * UP];

/** HOW HIGH THE GROUND LIES at a place told as it really is (what is steep there is built of blocks: troll_way.ts). */
export function levelOf(X: number, Y: number): number {
  // (where a flight is, its foot: the steps themselves are blocks)
  for (const f of FLIGHTS) if (Y > f.y0 + 0.02 && Y < f.y1 + 0.5 && ab(X - f.x) < f.half) return f.z0;
  if (Y < 67.05) return X < 60 || Y < 60 ? 0 : LOW;
  if (X > 59.5 || Y > 90.65) return LOW;
  return Y < 77.02 ? (Y < 68.75 ? 0 : LAND_R[2].z) : Y < 88.02 ? (Y < 79.65 ? LAND_R[2].z : LAND_R[1].z) : LAND_R[1].z;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ what is open
const line = (L: P2[], x: number, y: number): number => { let d = 99; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], ux = L[i][0] - ax, uy = L[i][1] - ay, t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))); d = mn(d, hy(x - ax - ux * t, y - ay - uy * t)); } return d; };
export const offLine = line;
/** How far a place is inside a room, tiles, its ragged edge and all. */
export function inRoom(q: Room, x: number, y: number): number {
  const u = ab(x - q.x) / q.a, w = ab(y - q.y) / q.b;
  if (u > 1.4 || w > 1.4) return -mx((u - 1) * q.a, (w - 1) * q.b, 0.1);
  const r = Math.pow(Math.pow(u, q.p) + Math.pow(w, q.p), 1 / q.p), an = Math.atan2((y - q.y) / q.b, (x - q.x) / q.a), s = q.x * 0.37;
  return (1 - r) * mn(q.a, q.b) + q.rag * (0.6 * Math.sin(an * 5 + s) + 0.45 * Math.sin(an * 9 + s * 3) + 0.3 * Math.sin(an * 17 + s * 5));
}
/** (a landing's own edge: square, its sides broken) */
const inLanding = (q: Landing, X: number, Y: number): number => {
  // (beside the flight that comes up to it it reaches out to its own front wall, where a broken parapet stands)
  const f = FLIGHTS.find((g) => ab(g.z1 - q.z) < 0.01 && g.y0 === q.y1), w = f ? ab(X - f.x) - f.half - 0.35 : -1, y1 = w > 0 ? f!.y1 - 0.75 : q.y1 + 0.05;
  // (where a flight goes up from it or down, its edge is no edge: one walks on)
  const g = FLIGHTS.find((k) => ab(k.z0 - q.z) < 0.01 && k.y1 === q.y0), back = g && ab(X - g.x) < g.half - 0.4 && Y >= q.y0 ? 9 : Y - q.y0;
  return mn(X - q.x0, q.x1 - X, back, w > 0 ? mn(y1 - Y, Y > q.y1 ? w : 9) : f && w < -0.75 && Y <= q.y1 ? 9 : y1 - Y) - (X - q.x0 < 1 || q.x1 - X < 1 ? 0.35 * (noise(Y * 0.8, q.x0, 5) - 0.3) : 0);
};
/** THE STAIR AS THE GAME HAS IT: what of it one sees at a place, and how far inside its open ground that is. A dot of the screen is one place of the game; what is seen there is the highest of what lies on its line. */
export function onStair(x: number, y: number): { o: number; z: number; flight: number } {
  let best = { o: -9, z: LOW, flight: -1 };
  for (const q of LAND_R) { const [X, Y] = real(x, y, q.z), o = inLanding(q, X, Y); if (o > best.o) best = { o, z: q.z, flight: -1 }; }
  FLIGHTS.forEach((f, n) => {
    // (between its foot's front edge and its head's: what is seen there is a tread or the face of a step)
    const [X0, Y0] = real(x, y, f.z0), [X1, Y1] = real(x, y, f.z1);
    if (Y0 > f.y1 + 0.02 || Y1 < f.y0 - 0.02) return;
    const k = mn(1, mx(0, (f.y1 - Y0) / (f.y1 - Y0 + Y1 - f.y0 + 1e-6))), X = X0 + (X1 - X0) * k, o = f.half - ab(X - f.x);
    if (o > mx(0, best.o) || (o > 0 && best.o < 0.6)) best = { o: mn(o, 1.2), z: f.z0 + (f.z1 - f.z0) * k, flight: n };
  });
  return best;
}
/** How far a place of the game is inside the open ground of the way (below 0: in the forest); the hall is not asked. */
export function wayOpen(x: number, y: number): number {
  let o = -99;
  if (y > 94 || x > 62) for (const q of Object.values(ROOMS)) o = mx(o, inRoom(q, x, y));
  for (const [L, w] of NECKS) o = mx(o, w + 0.3 * Math.sin(x * 1.3 + y * 0.9) - line(L, x, y));
  if (x < 66 && y < 112 && y > 64) { const s = onStair(x, y); o = mx(o, s.o); }
  return o;
}
/** The same for all of the level, the hall and its street with it. */
export const allOpen = (x: number, y: number): number => mx(hallOpen(x - MID, y - MID), wayOpen(x, y));
/** Whether a place belongs to the way rather than to the hall (its light, its floor, its forest). */
export const isWay = (x: number, y: number): boolean => y > 68.3 - 0.35 * ab(x - 46.4) * (x < 46.4 ? 1 : 0) || x > 68;

// ------------------------------------------------------------------------------------------------------------------------------------------ the river
/** Its middle, from where it comes out of the trees to where it goes in again; half its breadth there. */
export const RIVER: [number, number, number][] = [[30, 104, 3.0], [37.5, 113, 3.2], [44.5, 120.5, 3.5], [50.2, 126.4, 4.0], [51.9, 131.4, 4.5], [50.2, 136.5, 4.4], [47.0, 142.5, 4.0], [45.5, 150, 3.6], [44, 158, 3.4]];
/** How far a place is in the river (over 0: tiles from its bank), how far along it, how far to a side of its middle. */
export function inRiver(x: number, y: number): [number, number, number] {
  let d = -99, along = 0, l = 0, side = 0;
  for (let i = 1; i < RIVER.length; i++) {
    const [ax, ay, aw] = RIVER[i - 1], [bx, by, bw] = RIVER[i], ux = bx - ax, uy = by - ay, n = hy(ux, uy), t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (n * n))), e = aw + (bw - aw) * t - hy(x - ax - ux * t, y - ay - uy * t);
    if (e > d) (d = e), (along = l + n * t), (side = ((x - ax) * uy - (y - ay) * ux) / n);
    l += n;
  }
  return [d + 0.32 * Math.sin(along * 0.9 + 1) + 0.2 * Math.sin(along * 2.3) + 0.3 * (noise(x * 0.9, y * 0.9, 71) - 0.5), along, side];
}
/** The river as one sees it: past the first room it goes on between the trees, and is lost there (over 0: water one sees). */
export function riverSeen(x: number, y: number): number { if (x > 64 || y < 108) return -9; const [d] = inRiver(x, y); return d < 0 ? d : mn(d, 6.5 + inRoom(ROOMS.ford, x, y)); }
/** THE STEPPING STONES over it: where, how large; between the third and the fifth lies one that has eyes (the old turtle: she is no part of the place, the game sets her down). */
export const STONES: [number, number, number][] = [[46.4, 134.7, 0.78], [47.9, 133.6, 0.66], [49.3, 135.0, 0.72], [53.2, 133.4, 0.74], [54.8, 134.7, 0.62], [56.2, 133.7, 0.8]];
export const TURTLE: P2 = [51.0, 131.2];

// ------------------------------------------------------------------------------------------------------------------------------------------ his steps
/** HIS PATH, from the first room to his fire. The hall's own begins at its street (troll_city_ground.ts). */
const WALKED: P2[] = [[34, 135.4], [38, 135.6], [43, 134.6], [47, 136.8], [54, 136.2], [59, 134.6], [64, 134.4], [68, 135.4], [73, 134.4], [78, 132.6], [83, 135.2], [87.2, 133], [86.4, 127.6], [84.4, 124], [82.6, 118.6], [80, 112], [80.6, 107], [77.6, 103.6], [72.6, 103.4], [67.6, 102.2], [63.6, 101], [58, 101.6], [54.2, 100.6], [52.6, 97]];
/** (no corner in it: he is too heavy to turn on the spot) */
const round2 = (L: P2[]): P2[] => { const o: P2[] = [L[0]]; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } return [...o, L[L.length - 1]]; };
export const PATH: P2[] = round2(round2(WALKED));
/** (up the stair he goes in the middle: one print to a landing or two) */
export const PATH_R: { z: number; at: P2[] }[] = [{ z: LAND_R[1].z, at: [[47.2, 86.8], [46.4, 80.6]] }, { z: LAND_R[2].z, at: [[46.7, 75.8], [46.1, 69.4]] }];
/** Where a tree has gone down, where something was thrown: what he has done along it stands in troll_way.ts. */
export type Print = { x: number; y: number; a: number; side: number; fresh: number; n: number };
/** HIS PRINTS along it, left and right: each as long as a man is tall. */
export function prints(): Print[] {
  const out: Print[] = []; let left = 0.6, side = 1, run = 0, all = 0;
  for (let i = 1; i < PATH.length; i++) all += hy(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]);
  for (let i = 1; i < PATH.length; i++) {
    const [ax, ay] = PATH[i - 1], ux = PATH[i][0] - ax, uy = PATH[i][1] - ay, l = hy(ux, uy);
    while (left < l) { const t = left / l, a = Math.atan2(uy, ux) + (h2(out.length, 3, 5) - 0.5) * 0.3; out.push({ x: ax + ux * t - (uy / l) * side * 0.5, y: ay + uy * t + (ux / l) * side * 0.5, a, side, fresh: (run + left) / all, n: out.length }); side = -side; left += 2.05 + 0.35 * h2(out.length, 3, 7); }
    left -= l; run += l;
  }
  for (const q of PATH_R) for (const [k, p] of q.at.entries()) { const [x, y] = seen(p[0], p[1], q.z); out.push({ x, y, a: -Math.PI / 2 + (h2(k, q.z * 100, 6) - 0.5) * 0.3, side: k ? 1 : -1, fresh: 1, n: out.length }); }
  return out;
}
/** Where the hero comes in, and which way he looks. */
export const START = { x: 38.6, y: 134.4, fx: 1, fy: 0 };
/** THE LIGHT over the way: late sun, low from the left, a little toward the eye: every face that looks to the lower left is lit, a shade is a little longer than its thrower is high. */
export const LATE: [number, number] = [0.52, -0.88];
