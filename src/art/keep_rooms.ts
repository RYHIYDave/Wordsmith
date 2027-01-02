// THE OTHER ROOMS OF THE CASTLE BY THE SEA (floor 19), on the way to the throne hall (keep_hall.ts). EACH IS SOMEBODY'S PLACE, AND NO TWO ARE MADE ALIKE: one great thing one stops for,
// a floor of its own, a light of its own that comes from something one sees. The painted glass is the throne hall's alone. What holds them together is the stone, the green marble, the
// gold, and the King's own tale: the ship she came on, the goblet, the last feast, the sea he threw it into.
//    0 the court             the prow of her ship, set up in the wall; its swan's long shadow in the evening sun
//    1 the gatekeeper's      the treadwheel that lifts the gate; one lantern behind it, its spokes thrown over the stones
//    2 the watch by the sea  the great horn under its arch; the cool evening off the water
//    3 the wall walk         the storm bell in its tower outside the wall; the sun low over the sea, bell and battlements lying across the way
//    4 his fathers' hall     two kings of stone with fire in their hands, and a seat beside them that is still empty
//   10 the cellar            the great cask; a lantern somebody left burning
//    5 the armoury           an empty armour on a rearing horse of wood; torches in iron hands
//   11 the treasury          the scales: an empty pan that weighs more than all his gold; a pierced lamp, its stars over everything
//   12 the kitchen           a hearth as wide as a house, geese on the spit
//    9 his chamber           her portrait, turned to the wall; one candle, and the glimmer of the sea
//    6 before the gold door  the swan's fountain, where one washes one's hands before the feast; candles that float in it
//   13 the navigator's       the kingdom laid into the floor; the lamp in the rings of heaven
//    8 the terrace           his chair, turned to the water; its shadow
// What is set down here stands on the map's walls and terraces, or on a tile that was closed before, never on a free step of floor.
import * as A from './solid/world';
import { capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { DEVICES, chair, course, farWall, flame, local, scaled } from './keep_hall';
import type { Device, Local } from './keep_hall';
import { lancet } from './keep_glass';
import { roofOn } from './keep_roofs';
import { AMBER, ASHLAR, FLAG, GLIM, GOLD, GREEN, HONEY, IRON, LINEN, MIST, MOSS, OAK, PALE, PLATE, ROYAL, RUSSET, SUN, swan } from './keep_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const STEP = 0.36;
const frac = (v: number): number => v - Math.floor(v);
/** How far a place is from the middle of its cell, so many cells to a tile: 0 in the middle, half a cell at its rim (tiles). */
const cell = (v: number, wide: number): number => ab(frac(v / wide) - 0.5) * wide;

// --- which room, and what its floor is ---
type Room = { id: number; x: number; y: number; w: number; h: number };
let rooms: Room[] = [];
export function roomAt(x: number, y: number): number { let best = -1, bd = 3.2; for (const r of rooms) { const d = mx(r.x - x, x - r.x - r.w, r.y - y, y - r.y - r.h, 0); if (d < bd) (bd = d), (best = r.id); } return best; }
const COURTS: [number, number, number, number, number][] = [[31, 120, 48, 135, 0], [19, 81, 31, 104.02, 3], [42, 5, 52, 17, 8]];
const courtAt = (x: number, y: number): number => { for (const [a, b, c, d, n] of COURTS) if (x > a && x < c && y > b && y < d) return n; return -1; };
/** Where the sky is open: the court, the wall walk, the terrace at the end. */
export const openSky = (x: number, y: number): boolean => courtAt(x, y) >= 0;
/** (THE DAY GOES DOWN AS ONE GOES ON: the sun's own way over the wall walk, and over the last terrace; elsewhere the castle's) */
export const HOURS: Record<number, [number, number]> = { 3: [1.72, 0.3], 8: [0.75, 2.6] };
export const hourAt = (x: number, y: number): [number, number] | null => HOURS[courtAt(x, y)] ?? null;

const boards = (px: number, py: number, wide: number, long: number, s: number): number => { const c = Math.floor(py / wide), fv = py / wide - c, q = px / long + h2(c, s, 9), b = Math.floor(q), fu = (q - b) * long; return (h2(b, c, s) - 0.5) * 0.8 - (fv < 0.12 || fu < 0.03 ? 1.0 : fv < 0.28 ? -0.35 : 0) + (noise(px * 1.3, py * 11, s) - 0.5) * 0.5; };
/** THE CHAMBER'S BOARDS, and on them a great carpet, worn before the hearth and the bed. */
export function chamberFloor(px: number, py: number): void {
  S.m = OAK; S.v = boards(px, py, 0.2, 1.7, 65) + 0.35;
  const u = px - 56.4, v = py - 60.4, e = mn(3.3 - ab(u), 2.35 - ab(v)) + (noise(px * 9, py * 9, 66) - 0.5) * 0.05;
  if (e < 0) { if (e > -0.09 && ab(ab(u) - 3.3) < 0.1) { S.m = LINEN; S.v = ab(((py * 9) % 1) - 0.5) < 0.25 ? 0.3 : -0.8; } return; }
  const w = noise(px * 0.8, py * 0.8, 67) * 0.7 + noise(px * 3, py * 3, 68) * 0.3;
  if (w > 0.74) { S.v -= 0.3; return; }
  const k = (e > 0.62 ? 0 : e > 0.52 ? 1 : e > 0.14 ? 2 : 3), a = ab(((u / 0.9 + 40.5) % 1) - 0.5) * 0.9, b = ab(((v / 0.9 + 40.5) % 1) - 0.5) * 0.9, d = a + b;
  S.m = k === 1 || k === 3 ? GOLD : k === 2 ? ROYAL : MOSS; S.v = k === 1 || k === 3 ? 0.35 : k === 2 ? (ab(((u + v) * 2.2 + 40) % 1 - 0.5) < 0.16 ? 0.9 : 0) : 0.05;
  if (k === 0) { if (d < 0.1) (S.m = GOLD), (S.v = 0.6); else if (d < 0.3) (S.m = LINEN), (S.v = -0.5); else if (d < 0.35) (S.m = GOLD), (S.v = 0.1); else if (a > 0.36 && b > 0.36) (S.m = GOLD), (S.v = 0.3); }
  S.v += (w - 0.5) * 0.6 + (Math.floor(py * 32) & 1 ? 0.12 : -0.12);
}
/** A star of four long and four short points: how far outside it (below 0 in it). */
const star = (u: number, v: number, r: number): number => { const a = ab(u), b = ab(v), t = (x: number, y: number, l: number, w: number): number => x / l + y / w - 1; return mn(t(a, b, r, r * 0.24), t(b, a, r, r * 0.24), t((a + b) * 0.7071, ab(a - b) * 0.7071, r * 0.6, r * 0.2)); };
/** THE KINGDOM IN STONES (the navigator's floor): coast, hills, woods, rivers, a road from tower to tower, the sea with its ships. `x`, `y` from its upper corner, 10 by 14. */
function kingdom(x: number, y: number, v0: number): void {
  const e = mn(x, y, 10 - x, 14 - y);
  if (e < 0.34) { S.m = e < 0.06 || (e > 0.24 && e < 0.34) ? GOLD : ROYAL; S.v = e < 0.06 || e > 0.24 ? 0.4 : -0.1 + (cell(x + y, 0.7) < 0.09 ? 0.9 : 0); return; }
  const at = (a: number, b: number): number => noise(a * 0.36 + 3.1, b * 0.36 + 1.7, 91) * 0.72 + noise(a * 1.05, b * 1.05, 92) * 0.28 + 0.16 * Math.sin(a * 0.55 + 0.9) - 0.012 * (b - 6) ** 2 * 0.35;
  const h = at(x, y), shore = 0.5;
  if (h < shore) {
    // the sea: green stone, a paler line along the coast, waves in short strokes, three ships
    for (const [a, b, k] of [[7.7, 2.6, 0.62], [1.9, 11.6, 0.7], [8.3, 9.9, 0.52]] as number[][]) { const d = DEVICES.ship(((x - a) + (b - y)) * 0.7071 / k * 0.9, ((b - y) - (x - a)) * -0.0 + ((b - y) + 0) / k); if (d < 0) { S.m = d > -0.035 ? OAK : LINEN; S.v = 0.6; return; } }
    if (star(x - 8.2, y - 12.3, 1.15) < 0) { S.m = (x - 8.2) * (y - 12.3) > 0 ? GOLD : LINEN; S.v = 0.5; return; }
    const w = y + 0.08 * Math.sin(x * 5) + 0.4 * Math.floor(x / 1.3); S.m = GREEN; S.v = v0 * 0.4 + (shore - h < 0.035 ? 1.2 : 0.1) + (cell(w, 0.62) > 0.285 && frac(x / 1.3) < 0.55 && h < 0.44 ? 0.9 : 0); return;
  }
  if (h < shore + 0.012) { S.m = GOLD; S.v = 0.5; return; }
  // a river, a road; towers on it; woods; hills
  const river = ab(x - 3.6 - 1.1 * Math.sin(y * 0.75) - 0.2 * Math.sin(y * 2.3)); if (river < 0.075) { S.m = ROYAL; S.v = 0.9; return; }
  for (const [a, b] of [[2.2, 3.1], [5.4, 5.2], [3.3, 8.3], [6.2, 10.4]] as number[][]) { const d = DEVICES.tower((x - a) / 0.72, (b - y) / 0.72); if (d < 0.05) { S.m = d < 0 ? LINEN : OAK; S.v = d < 0 ? 1.2 : -0.6; return; } }
  const road = [[2.2, 3.1], [4.1, 3.9], [5.4, 5.2], [4.4, 6.8], [3.3, 8.3], [4.9, 9.2], [6.2, 10.4]] as number[][];
  for (let i = 0; i + 1 < road.length; i++) { const [a, b] = road[i], [c, d] = road[i + 1], t = mn(1, mx(0, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); if (Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t) < 0.035 && frac(t * 7) < 0.62) { S.m = GOLD; S.v = 0.6; return; } }
  const c = 0.52, i = Math.floor(x / c + 0.5 * (Math.floor(y / c) & 1)), j = Math.floor(y / c), u = (x / c + 0.5 * (j & 1) - i - 0.5) * c, w = (y / c - j - 0.5) * c, what = noise(x * 0.6 + 7, y * 0.6, 93);
  if (what > 0.6 && h > 0.54) { const d = ab(u) * 1.25 + mx(0, -w) * 0.9 - 0.21 + mx(0, w - 0.15) * 4; if (d < 0) { S.m = ASHLAR; S.v = u < 0 ? 1.3 : -0.7; return; } }
  else if (what < 0.38) { if (Math.hypot(u, w + 0.03) < 0.15) { S.m = MOSS; S.v = u + w < 0 ? 0.9 : 0.1; return; } if (ab(u) < 0.025 && w > 0 && w < 0.24) { S.m = OAK; S.v = 0; return; } }
  S.m = LINEN; S.v = v0 * 0.35 - 0.75 + (h > 0.62 ? 0.35 : 0) + (noise(x * 1.7, y * 1.7, 94) - 0.5) * 0.5;
}
/** The ground of each room, over the common paving (`S` holds that: its joints and stones as they are). */
export function roomFloor(px: number, py: number): void {
  const id = roomAt(px, py), v0 = S.v, big = (noise(Math.floor(px * 2) * 0.13, Math.floor(py * 2) * 0.13, 41) - 0.5) * 1.6;
  S.v = v0 + big * 0.7;
  if (id === 0) { S.v -= 0.55; return; }
  if (id === 1) {
    // cobbles, two smooth tracks where three hundred years of carts went in and out
    const t = mn(ab(px - 37.55), ab(px - 39.55)); if (t < 0.24) { const j = Math.floor(py / 0.9), f = frac(py / 0.9); S.m = ASHLAR; S.v = (t > 0.205 || f < 0.03 ? -1 : t < 0.1 ? 0.35 : 0.1) + (h2(j, px < 38.5 ? 1 : 2, 42) - 0.5) * 0.6; } else S.v -= 0.25; return;
  }
  if (id === 2) {
    // the deck of a ship that is no more: long grey boards, tarred joints, the bungs over the nails
    const c = Math.floor(py / 0.3), f = frac(py / 0.3), q = px / 3.1 + h2(c, 43), b = Math.floor(q), u = frac(q) * 3.1, e = mn(u, 3.1 - u); S.m = ASHLAR;
    S.v = (h2(b, c, 44) - 0.5) * 0.9 + big * 0.5 + 0.1 + (noise(px * 1.6, py * 12, 45) - 0.5) * 0.7; if (f < 0.1 || e < 0.022) (S.m = IRON), (S.v = 0.1); else if (Math.hypot(e - 0.12, (f - 0.55) * 0.3) < 0.035) (S.m = OAK), (S.v = -0.2); return;
  }
  if (id === 3) {
    // long slabs laid across the wall, hollowed down the middle by three hundred years of watches; grass where nobody treads
    const c = 0.44, j = Math.floor(py / c), q = px / 1.7 + h2(j, 160), i = Math.floor(q), u = frac(q) * 1.7, w = frac(py / c) * c, e = mn(u, 1.7 - u, w, c - w), way = ab(px - 26.6), n = noise(px * 1.1, py * 1.1, 161); S.m = ASHLAR;
    if (e < 0.045 && way > 1.0 && n > 0.5 && h2(Math.floor(px * 14), Math.floor(py * 14), 162) < 0.75) { S.m = MOSS; S.v = (h2(Math.floor(px * 20), Math.floor(py * 20), 163) - 0.5) * 1.6; return; }
    S.v = (h2(i, j, 164) - 0.5) * 0.8 + big * 0.5 - 0.35 + (e < 0.018 ? -0.95 : w < 0.05 ? 0.4 : 0) - (way < 0.55 ? 0.25 : 0); return;
  }
  if (id === 4) {
    // black-green marble, polished, in great flags; three crowns of gold let in, before each of the three seats
    const i = Math.floor(px), j = Math.floor(py), e = mn(px - i, py - j, i + 1 - px, j + 1 - py), side = mn(px - 24, 30 - px); S.m = GREEN; S.v = -0.55 + (h2(i, j, 46) - 0.5) * 0.7 + (e < 0.02 ? -0.6 : e < 0.045 ? 0.35 : 0) + (noise(px * 1.4 + py * 2.2, py * 0.8, 47) > 0.8 ? 0.6 : 0); S.mirror = 0.62;
    if (side < 0.34) { S.m = ASHLAR; S.v = v0 * 0.7 + 0.1; S.mirror = 0; } else if (side < 0.42) (S.m = GOLD), (S.v = 0.4), (S.mirror = 0);
    for (const y of [62.05, 64.1, 66.15]) { const u = (py - y) / 0.62, z = (25.35 - px) / 0.62; if (ab(u) < 0.62 && z > -0.42 && z < 0.5) { const p = cell(u + 0.31, 0.31), up = z < 0.02 ? 1 : 0.46 - z - p * 3 > 0 ? 1 : 0; if (up && ab(u) < 0.5 + mx(0, z) * 0.2) { S.m = GOLD; S.v = ab(z + 0.2) < 0.05 ? -0.4 : 0.8; S.mirror = 0; } } }
    return;
  }
  if (id === 5) { const i = Math.floor(px * 2), j = Math.floor(py * 2), a = px * 2 - i, b = py * 2 - j, [u, w] = (i + j) & 1 ? [a, b] : [b, a], q = w < 0.5 ? 0 : 1, e = mn(u, 1 - u, w - q * 0.5, (q + 1) * 0.5 - w) / 2; S.m = h2(i * 2 + q, j, 50) < 0.3 ? ASHLAR : FLAG; S.v = (h2(i * 2 + q, j, 64) - 0.5) * 0.7 + big * 0.9 - 0.45 - (e < 0.014 ? 0.9 : e < 0.04 ? -0.3 : 0); return; }
  if (id === 6) { const h = py + 0.1 * Math.sin(px * 2.6), n = Math.floor(h / 0.5), f = h / 0.5 - n; if (n % 4 === 0) (S.m = GREEN), (S.v = v0 * 0.6 + 0.35 + (f > 0.86 ? 0.5 : 0)); else if (n % 4 === 2) (S.m = ASHLAR), (S.v = v0 + 0.15 + big * 0.5); return; }
  if (id === 10) {
    // round stones in damp earth, a gutter down the middle from the great cask, what was spilt still wet
    const c = 0.4, j = Math.floor(py / c), i = Math.floor(px / c + 0.5 * (j & 1)), u = (px / c + 0.5 * (j & 1) - i - 0.5 + (h2(i, j, 51) - 0.5) * 0.24), w = (py / c - j - 0.5 + (h2(i, j, 52) - 0.5) * 0.24), r = Math.hypot(u, w), g = ab(py - 73.1 - 0.25 * Math.sin(px * 0.8));
    S.m = ASHLAR; S.v = r > 0.47 ? -0.95 : (h2(i, j, 53) - 0.5) * 0.5 - 0.3 + (u + w < -0.38 ? 0.3 : 0) + big * 0.5;
    // (before the casks a kerb let into the floor, level with it, and flags behind it)
    const edge = mx(8 - px, 68 - py); if (edge > 0) { if (edge < 0.16) { S.m = ASHLAR; S.v = edge > 0.13 ? -0.8 : 0.45 + (h2(Math.floor((px + py) / 0.9), 7, 56) - 0.5) * 0.4; } else { const a = Math.floor(px / 0.62), b = Math.floor(py / 0.62), e = mn(px - a * 0.62, py - b * 0.62); S.m = FLAG; S.v = e < 0.025 ? -0.9 : (h2(a, b, 59) - 0.5) * 0.5 - 0.5; } return; }
    if (g < 0.17) { S.m = FLAG; S.v = g > 0.13 ? 0.4 : -1.1 + (noise(px * 3, 4, 54) > 0.6 ? 0.9 : 0); S.gloss = 0.4; } else if (Math.hypot((px - 8.9) * 0.8, py - 73.1) + 0.5 * (noise(px * 2, py * 2, 55) - 0.5) < 0.95) { S.v = S.v * 0.35 - 0.85; S.gloss = 0.7; }
    return;
  }
  if (id === 11) {
    // white and green, polished flat; a band of green with a gold thread before the gold
    const i = Math.floor(px), j = Math.floor(py), edge = mx(28 - px, 34 - py), e = mn(px - i, py - j, i + 1 - px, j + 1 - py);
    if (edge > -0.5 && edge < 0) { S.m = edge > -0.1 || edge < -0.42 ? GOLD : GREEN; S.v = S.m === GOLD ? 0.2 : -0.5 + big * 0.4; return; }
    S.m = (i + j) & 1 ? GREEN : FLAG; S.v = ((i + j) & 1 ? -0.25 : -0.55) + big * 0.4 + (e < 0.022 ? -0.7 : 0); return;
  }
  if (id === 12) {
    // small tiles, white and green; soot before the hearth, flour where the dough was, a trail of feet through it
    const c = 0.25, i = Math.floor(px / c), j = Math.floor(py / c), e = mn(px - i * c, py - j * c, i * c + c - px, j * c + c - py), k = (i & 1) + (j & 1); S.m = k === 2 ? GREEN : k === 1 ? ASHLAR : LINEN; S.v = (h2(i, j, 47) - 0.5) * 0.5 + big * 0.5 + (k === 2 ? 0.3 : k === 1 ? 0.1 : -0.75) - (e < 0.014 ? 0.8 : 0);
    const soot = Math.hypot((px - 41.6) * 0.8, (py - 60) * 0.55) + (noise(px * 2, py * 2, 56) - 0.5) * 0.9; if (soot < 1.1) S.v -= soot < 0.7 ? 1.1 : 0.6;
    const fl = Math.hypot(px - 44.6, (py - 57.8) * 1.2) + (noise(px * 2.6, py * 2.6, 57) - 0.5) * 0.9; if (fl < 0.75) { const st = cell(py + px * 0.4, 0.62) < 0.13 && cell(px, 0.5) < 0.1; S.m = LINEN; S.v = st ? -0.4 : 0.85; } return;
  }
  if (id === 13) { if (px > 65 && px < 75 && py > 46) kingdom(px - 65, py - 46, v0); return; }
  if (id === 8) S.v = v0 * 0.8 + big * 0.5 - 0.7;
}
/** Where a floor is so polished that whoever walks there is seen in it (godot). */
export const mirrors = (x: number, y: number): boolean => x > 24.4 && x < 29.6 && y > 61 && y < 81;

/** WHERE HIS KNIGHTS KNEEL on the way to the hall (0: turned along x, 1: along y): in the court on either side of the ship, by the gate, by the sea, between the men of iron. */
export const WATCH: [number, number, 0 | 1][] = [[32.95, 124.1, 0], [32.95, 130.5, 0], [32.95, 132.1, 0], [32.95, 133.75, 0], [35.05, 114.85, 0], [35.05, 116.6, 0], [35.05, 118.35, 0], [15.05, 108.1, 0], [15.05, 109.9, 0], [15.05, 111.7, 0], [24.35, 49.2, 0], [24.35, 52.1, 0]];
/** THE COURT'S SUN: it comes low over the gatehouse and the wall behind the ship; their shade ends in the battlements' own teeth, straight and even (solid/world.ts `roofless`). */
export function sunCourt(x: number, y: number, z: number): number | null {
  if (x < 33.9 || y < 122.9 || courtAt(x, y) !== 0 || (z > 0.45 && x < 35.6)) return null;
  const a = x + 0.7 * mx(0, z), b = y + 1.45 * mx(0, z), at = a - 0.4828 * (b - 123);
  if (at < 36.62 && b < 129.6 + (frac(a / 0.9) < 0.5 ? 0.46 : 0)) return 0;
  if (a < 34.62 + (frac(b / 0.9) < 0.5 ? 0.3 : 0)) return 0;
  // (what stands in it throws its own shade: the well, the boat, the rack)
  return a < 42.6 ? 0.02 : mx(0.05, (2 - z) * 1.9);
}

// --- the walls' faces ---
type Paint = { face: 'x' | 'y'; p: number; a: number; b: number; z0: number; z1: number; f: (u: number, z: number, e: number) => boolean };
let paints: Paint[] = [];
/** What is on the face of a wall instead of its bare courses (`e`: how far a place is from the rim of it). */
export function wallFace(face: 'x' | 'y', p: number, u: number, z: number): boolean {
  for (const q of paints) if (q.face === face && ab(q.p - p) < 0.3 && u >= q.a && u <= q.b && z >= q.z0 && z <= q.z1) { const on = q.f(u, z, mn(u - q.a, q.b - u, z - q.z0, q.z1 - z)); if (on && face === 'x') S.v += 0.95; return on; }
  return false;
}
const dress = (face: 'x' | 'y', p: number, a: number, b: number, z0: number, z1: number, f: Paint['f']): void => { paints.push({ face, p, a, b, z0, z1, f }); };
/** Plaster, old: its tone, and where it has come off (false: the stones show). */
const plaster = (u: number, z: number, e: number, s: number): boolean => { if (e < 0.1 + 0.3 * noise(u * 1.7, z * 1.7, s) || noise(u * 1.1 + 9, z * 1.3, s + 1) > 0.82) return false; S.m = LINEN; S.v = -0.1 + (noise(u * 0.8, z * 0.9, s + 2) - 0.5) * 0.7; return true; };
/** Great polished plates of dark green stone, a gold line between them. */
const plates = (u: number, z: number): boolean => { const a = cell(u, 1.36), b = cell(z - STEP, 1.5); if (a > 0.655 || b > 0.725) { S.m = GOLD; S.v = 0.3; return true; } S.m = GREEN; S.v = -0.3 + (noise(u * 2.2 + z * 3.1, z * 1.4, 96) - 0.5) * 1.3 + (a > 0.61 ? 0.4 : 0); return true; };

/** THE HEADS OF THE WALLS: a carved edge all along, then two rows of great stones, then what the wall is filled with. `solid(i, j)`: whether that tile is as high. */
export function wallHead(px: number, py: number, solid: (i: number, j: number) => boolean): void {
  const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j;
  let d = 9, along = px;
  const to = (e: number, u: number): void => { if (e < d) (d = e), (along = u); };
  for (let k = 0; k < 2; k++) {
    if (!solid(i - 1 - k, j)) to(fx + k, py); if (!solid(i + 1 + k, j)) to(1 - fx + k, py); if (!solid(i, j - 1 - k)) to(fy + k, px); if (!solid(i, j + 1 + k)) to(1 - fy + k, px);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) if (!solid(i + a, j + b)) to(mx(a < 0 ? fx : 1 - fx, b < 0 ? fy : 1 - fy), a * b > 0 ? px - py : px + py);
  S.m = ASHLAR;
  if (d < 0.07) { S.v = 0.95; return; }
  if (d < 0.095) { S.v = -1; return; }
  if (d < 0.25) { const q = along / 0.25, f = ab(q - Math.floor(q) - 0.5) * 0.25, r = Math.hypot(f, d - 0.095); S.v = r < 0.095 ? (r < 0.055 ? -0.9 : 0.55) : -0.1; return; }
  if (d < 0.275) { S.v = -0.9; return; }
  if (d < 0.62) { const q = along / 0.58 + (h2(3, 5, 57) > 2 ? 0 : 0), b = Math.floor(q), f = (q - b) * 0.58, s = h2(b, i + j, 58); S.v = (f < 0.018 ? -0.9 : f < 0.05 ? 0.5 : (s - 0.5) * 0.5) + (d > 0.6 ? -0.9 : 0.05); return; }
  // (the filling: rubble in mortar, moss where the rain lies)
  const c = 0.21, a = Math.floor(px / c + 0.5 * (Math.floor(py / c) & 1)), b = Math.floor(py / c), u = px / c + 0.5 * (b & 1) - a - 0.5 + (h2(a, b, 59) - 0.5) * 0.3, w = py / c - b - 0.5 + (h2(a, b, 60) - 0.5) * 0.3, r = Math.hypot(u, w);
  if (noise(px * 0.8, py * 0.8, 61) > 0.7 && r > 0.2) { S.m = MOSS; S.v = -0.35 + (h2(a, b, 62) - 0.5) * 0.8; return; }
  S.m = FLAG; S.v = r > 0.44 ? -1.0 : (h2(a, b, 63) - 0.5) * 0.9 - 0.15 + (u + w < -0.3 ? 0.4 : 0);
}

/** IVY: where it has climbed or hangs on a wall out of doors (`z` from its foot, `low` how far down it hangs from the head at `top`): sets the dot, or not. */
export function ivy(u: number, z: number, top: number, low: number, s: number): boolean {
  const n = noise(u * 0.32, s, 81), long = mx(0, n - 0.42) * low * 2.4 + 0.5 * noise(u * 2.3, s, 82) * (n > 0.4 ? 1 : 0), h = top - z;
  if (h > long || h < 0) return false;
  const i = Math.floor(u * 8.5), j = Math.floor(z * 8.5 + 0.5 * (i & 1)), fu = u * 8.5 - i - 0.5, fz = z * 8.5 + 0.5 * (i & 1) - j - 0.5, r = h2(i, j, 83);
  if (r > 0.9 - 0.5 * mx(0, h / long - 0.45)) return false;
  const e = ab(fu) + ab(fz) * 0.9;
  S.m = MOSS; S.v = (e > 0.62 ? -1 : r < 0.3 ? 0.9 : r < 0.6 ? 0.35 : -0.15) + (fz > 0.1 && e < 0.5 ? 0.35 : 0); S.gloss = 0;
  return true;
}

/** Oak panels: a frame, a raised field with two flutes. */
function panel(u: number, z: number, z0: number, wide: number, high: number): void {
  const c = Math.floor(u / wide), fu = u - c * wide, r = Math.floor((z - z0) / high), fz = z - z0 - r * high, e = mn(fu, wide - fu, fz, high - fz);
  S.m = OAK; S.v = (e < 0.035 ? -0.9 : e < 0.075 ? 0.7 : e < 0.1 ? -0.4 : 0.35 + (ab(fu - wide / 2) < 0.05 && e > 0.14 ? 0.5 : ab(ab(fu - wide / 2) - 0.07) < 0.02 ? -0.5 : 0)) + (h2(c, r, 51) - 0.5) * 0.3;
}
/** Plaster painted with a running branch: leaves of green, small gold fruit, much of it gone. */
function leaves(u: number, z: number, more: number): void {
  S.m = LINEN; S.v = more - 0.25 + (noise(u * 0.8, z * 0.9, 55) - 0.5) * 0.8;
  if (noise(u * 1.3 + 4, z * 1.3, 56) > 0.7) { S.v -= 0.5; return; }
  const n = Math.floor(z / 0.62), y = z - n * 0.62 - 0.31 - 0.14 * Math.sin(u * 3.4 + n * 2.2), k = Math.floor(u / 0.3), f = (u / 0.3 - k - 0.5) * 0.3, side = k & 1 ? 1 : -1;
  if (ab(y) < 0.022) { S.m = MOSS; S.v = more + 0.1; } else if (Math.hypot(f * 0.75, y - side * 0.13) < 0.07) { S.m = MOSS; S.v = more + 0.6; } else if (h2(k, n, 57) < 0.4 && Math.hypot(f - 0.03, y + side * 0.1) < 0.038) { S.m = GOLD; S.v = more + 0.6; }
}
// --- what more than one room has ---
/** (the throne hall keeps the light it has: none of theirs goes over its walls) */
const apart = (x: number, y: number): boolean => x < 39.9 || (x > 64.6 && y > 42.6) || y < 17.5 || y > 44 || (x < 46.4 && y > 42.7);
/** A fire that lives: godot draws the flame (as large as a torch's, or so large as a brazier's), here is its light. `r` how far, `k` how strong, `fall` how slowly it grows weaker. */
const fire = (x: number, y: number, z: number, r: number, k: number, fall?: number, big = true): void => { A.lamp(x, y, z, 0.45, big ? 0.85 : 0.5); A.lamp(x, y, z + 0.25, r, k, { dark: true, where: apart, fall }); };
/** A cask on its side, its heads toward `axis`, hooped; `tap`: a spigot in its near head. */
function cask(X: number, Y: number, Z: number, r: number, half: number, axis: 'x' | 'y', tap = false, s = 1): void {
  const al = (x: number, y: number): number => (axis === 'x' ? x - X : y - Y), ac = (x: number, y: number): number => (axis === 'x' ? y - Y : x - X);
  const bx = axis === 'x' ? [half + 0.14, r + 0.04] : [r + 0.04, half + 0.14];
  A.add({ f: (x, y, z) => { const l = al(x, y), rr = Math.hypot(ac(x, y), z - Z), R = r - 0.13 * r * (l / half) ** 2; let d = mx(rr - R, ab(l) - half, -mx(rr - R + 0.07 * r + 0.02, half - 0.07 - ab(l))); d = mn(d, mx(ab(rr - R) - 0.022, mn(ab(ab(l) - half * 0.42), ab(ab(l) - half * 0.86)) - 0.045 - r * 0.02)); return tap ? mn(d, mx(Math.hypot(ac(x, y), z - Z + r * 0.62) - 0.05, ab(l - half - 0.04) - 0.1)) * 0.9 : d * 0.9; },
    m: (x, y, z) => { const l = al(x, y), rr = Math.hypot(ac(x, y), z - Z), R = r - 0.13 * r * (l / half) ** 2; return rr > R - 0.005 && mn(ab(ab(l) - half * 0.42), ab(ab(l) - half * 0.86)) < 0.05 + r * 0.02 ? IRON : l > half - 0.02 && Math.hypot(ac(x, y), z - Z + r * 0.62) < 0.06 ? GOLD : OAK; },
    stand: true, d: X + Y, box: [X - bx[0], Y - bx[1], Z - r - 0.04, X + bx[0], Y + bx[1], Z + r + 0.04],
    paint: (x, y, z) => { if (S.m !== OAK) { S.v = 0.6; return; } const l = al(x, y), c = ac(x, y), h = z - Z; if (l > half - 0.09) { const q = c / (r * 0.3), n = Math.floor(q); S.v = 0.35 + (h2(n, s, 97) - 0.5) * 0.7 - (cell(c, r * 0.3) > r * 0.14 ? 0.9 : 0); } else { const a = (Math.atan2(h, c) / 6.2832) * Math.round(22 * r + 6), n = Math.floor(a); S.v = 0.2 + (h2(n, s, 98) - 0.5) * 0.8 - (ab(a - Math.round(a)) < 0.07 ? 0.9 : 0); } } });
}
/** A knight's shield on a wall, hollow side in, its point down: two colours and his device. */
function shield(face: 'x' | 'y', p: number, c: number, z0: number, half: number, dev: Device | 'wave', field: [number, number], charge: number, split: number): void {
  const T = A.onFace(face, p), f = dev === 'wave' ? (u: number, h: number): number => (ab(u) > 0.42 ? ab(u) - 0.42 : cell(h - 0.05 * Math.cos(u * 15), 0.27) - 0.055 + mx(0, ab(h) - 0.4)) : DEVICES[dev], flip = face === 'x' ? -1 : 1, out = (u: number, h: number): number => { const a = ab(u) / half, k = h / half; return k > -0.1 ? mx(a - 1, k - 1.05 - 0.12 * a) * half : (a - Math.sqrt(mx(0, 1 - ((-k - 0.1) / 1.35) ** 2))) * half * 0.75; };
  A.add({ stand: !A.isTall(face === 'y' ? Math.floor(c) : p - 1, face === 'y' ? p - 1 : Math.floor(c)), d: p + c + 0.1, f: T((u, w, z) => mx(out(u - c, z - z0), ab(w - 0.12 + ((u - c) / half) ** 2 * 0.07) - 0.035) * 0.75), m: field[0], box: A.faceBox(face, p, c - half - 0.02, 0, z0 - half * 1.5, c + half + 0.02, 0.18, z0 + half * 1.2),
    paint: (x, y, z) => { const u = (face === 'y' ? x : y) - c, h = z - z0, e = -out(u, h), g = f((u * flip) / (half * 1.35), h / (half * 1.35)) * half; S.m = e < 0.045 ? PLATE : g < 0 ? charge : field[(split === 0 ? h > -0.05 : split === 1 ? u > 0 : u * flip + h > 0) ? 0 : 1]; S.v = e < 0.045 ? 0.9 : (g < 0 ? 0.9 : 0.4) + (face === 'x' ? 0.8 : 0) + (u * flip < -half * 0.4 ? 0.5 : u * flip > half * 0.5 ? -0.5 : 0); } });
}
/** An empty suit of armour that stands at guard; its right hand up, to hold something (`torch`: a torch, and it burns). */
function ironMan(X: number, Y: number, Z: number, look: number, torch: boolean, k = 1.15): void {
  const put = scaled(local(X, Y, Z, look, X + Y), k), shine: A.Paint = (_x, _y, z) => { S.v = 0.6; void z; };
  put((u, w, z) => { const v = ab(w), t = (z - 0.78) / 0.46; let d = mn(capsule(u, v, z, [0, 0.12, 0.78], [0.02, 0.13, 0.42], 0.1, 0.075), capsule(u, v, z, [0.02, 0.13, 0.42], [-0.02, 0.14, 0.08], 0.085, 0.06), mx(ab(u - 0.06) - 0.15, ab(v - 0.14) - 0.065, z - 0.09, -z));
    d = mn(d, mx(Math.hypot(u * 1.25, w) - 0.16 - 0.08 * Math.sin(mx(0, mn(1, t)) * 2.2), z - 1.26, 0.78 - z), mx(Math.hypot(u * 1.15, w) - 0.19 - (0.8 - z) * 0.4, z - 0.82, 0.62 - z), mx(Math.hypot(u, v - 0.29, (z - 1.17) * 1.2) - 0.13), mx(Math.hypot(u * 0.95, w * 1.1, (z - 1.44) * 0.86) - 0.125, 1.3 - z), mx(ab(w) - 0.02, Math.hypot(u, z - 1.44) - 0.19, 1.44 - z), mx(Math.hypot(u, w) - 0.1, ab(z - 1.29) - 0.04));
    d = mn(d, capsule(u, w, z, [0, 0.33, 1.1], [0.08, 0.37, 0.82], 0.068, 0.055), capsule(u, w, z, [0.08, 0.37, 0.82], [0.2, 0.3, 0.66], 0.055, 0.055));
    return (torch ? mn(d, capsule(u, w, z, [0, -0.33, 1.12], [0.2, -0.44, 0.98], 0.068, 0.058), capsule(u, w, z, [0.2, -0.44, 0.98], [0.3, -0.46, 1.28], 0.056, 0.06)) : mn(d, capsule(u, w, z, [0, -0.33, 1.1], [0.08, -0.37, 0.82], 0.068, 0.055), capsule(u, w, z, [0.08, -0.37, 0.82], [0.2, -0.28, 0.66], 0.055, 0.055))) * 0.82; },
    (u, w, z) => (u > 0.07 && ab(z - 1.44) < 0.018 && ab(w) < 0.09 ? IRON : ab(z - 0.81) < 0.028 || ab(z - 1.3) < 0.02 || (ab(z - 1.44) < 0.05 && ab(w) < 0.012 && u > 0) ? GOLD : PLATE), [-0.3, -0.56, 0, 0.42, 0.48, 1.66], shine);
  if (!torch) return;
  put((u, w, z) => mn(capsule(u, w, z, [0.31, -0.46, 1.12], [0.34, -0.46, 1.66], 0.03, 0.04), mx(Math.hypot(u - 0.345, w + 0.46) - 0.075 - (z - 1.7) * 0.25, ab(z - 1.7) - 0.09)) * 0.9, (_u, _w, z) => (z > 1.72 ? HONEY : z > 1.6 ? IRON : OAK), [0.2, -0.6, 1.05, 0.5, -0.32, 1.82], () => { if (S.m === HONEY) S.glow = 6; else S.v = 0; });
  const c = Math.cos(look), s = Math.sin(look), x = X + (0.35 * c + 0.46 * s) * k, y = Y + (0.35 * s - 0.46 * c) * k;
  fire(x, y, Z + 1.78 * k, 5.4, 1.25, 1.7);
}

// --- room by room ---
function court(): void {
  // THE PROW OF HER SHIP, set up in the wall of the court: she came to him in it, out of the sea. The gilded swan at its head has looked over his gate ever since
  const X = 31, Y = 127.3, L = (h: number): number => 1.9 + 0.62 * h, top = (u: number): number => 2.5 + 0.055 * u * u, half = (u: number, h: number): number => 1.3 * Math.pow(mn(1, mx(0, h + 0.14) / 1.9), 0.6) * mx(0, 1 - Math.pow(mx(0, u) / L(h), 2.3));
  A.add({ f: (x, y, z) => { const u = x - X, w = ab(y - Y), h = z - STEP; const hull = mx(w - half(u, h), h - top(u), -h, -u - 0.3, (u - L(h)) * 0.85) * 0.5, well = mx(w - half(u, h) + 0.13, top(u) - 0.45 - h, 0.2 + u - L(h)); return mn(mx(hull, -well), mx(w - 0.1, ab(u - L(h) + 0.02) - 0.12, h - 3.15, -h) * 0.7, mx(ab(w - half(u, h) - 0.02) - 0.05, ab(h - top(u) + 0.47) - 0.05, -u, u - L(h) + 0.1) * 0.5); },
    m: OAK, stand: true, d: 33.2 + Y, box: [X - 0.3, Y - 1.42, STEP, X + 4.2, Y + 1.42, STEP + 3.4],
    paint: (x, _y, z) => { const u = x - X, h = z - STEP, t = top(u) - h, c = (h + 0.05 * u * u) / 0.27; if (t < 0.42 && t > 0.05) { S.m = t > 0.36 || t < 0.1 ? GOLD : ROYAL; S.v = t > 0.36 || t < 0.1 ? 1 : 0.7 + (cell(u, 0.5) < 0.07 ? 0.7 : 0); return; }
      if (h < 0.62 + 0.25 * noise(u * 3, 2, 99)) { S.m = noise(u * 7, h * 7, 100) > 0.6 ? LINEN : MOSS; S.v = -0.2 + (noise(u * 9, h * 9, 101) - 0.5) * 1.4; return; }
      S.v = 0.7 + (h2(Math.floor(c), Math.floor(u / 1.3 + (Math.floor(c) & 1) * 0.5), 102) - 0.5) * 0.9 - (frac(c) < 0.13 ? 1.4 : frac(c) > 0.84 ? -0.4 : 0) - (frac(u / 1.3 + (Math.floor(c) & 1) * 0.5) < 0.03 ? 1 : 0); } });
  // the swan: breast, neck, head, its wings laid back along the bows in three rows of feathers
  const sw: [number[], number[], number, number][] = [[[2.95, 0, 2.6], [3.75, 0, 3.1], 0.42, 0.33], [[3.75, 0, 3.1], [4.2, 0, 3.75], 0.3, 0.19], [[4.2, 0, 3.75], [4.22, 0, 4.3], 0.19, 0.15], [[4.22, 0, 4.3], [3.98, 0, 4.72], 0.15, 0.135], [[3.98, 0, 4.72], [4.18, 0, 5.02], 0.135, 0.165], [[4.18, 0, 5.02], [4.66, 0, 4.86], 0.13, 0.03]];
  A.add({ f: (x, y, z) => { const u = x - X, w = y - Y, h = z - STEP; let d = 9; for (const [a, b, r0, r1] of sw) d = mn(d, capsule(u, w, h, a, b, r0, r1));
      for (let i = 0; i < 3; i++) { const h0 = 2.95 - i * 0.36 + 0.1 * (3 - u), n = cell(u + i * 0.13, 0.46), low = h0 - 0.36 - (0.23 - n) * 0.5; d = mn(d, mx(ab(ab(w) - half(u, mn(h, 2.9)) - 0.06 + i * 0.012) - 0.045, h - h0, low - h, 1.15 + i * 0.35 - u, u - 3.3 + i * 0.12) * 0.55); } return d * 0.85; },
    m: GOLD, stand: true, d: 33.4 + Y, box: [X + 1, Y - 1.6, STEP + 1.4, X + 4.8, Y + 1.6, STEP + 5.3],
    paint: (x, _y, z) => { const u = x - X, h = z - STEP; S.v = 0.7; if (h > 4.55 && u > 4.3) { S.m = OAK; S.v = 0.2; } else if (Math.hypot(u - 4.16, h - 5.04) < 0.045) { S.m = IRON; S.v = -1; } else if (h > 3.2 && cell(h + 0.4 * u, 0.24) < 0.03) S.v = -0.3; else if (h < 3.05 && u < 3.3) { const n = Math.floor((2.95 + 0.1 * (3 - u) - h) / 0.36), f = cell(u + n * 0.13, 0.23); S.v = 1.5 - n * 0.35 + (f < 0.02 ? -1.6 : f > 0.095 ? 0.4 : 0); } } });
  // (shores under it, both sides)
  for (const s of [-1, 1]) A.add({ f: (x, y, z) => mn(capsule(x, y, z, [X + 1.9, Y + s * 1.62, STEP], [X + 1.7, Y + s * 0.95, STEP + 1.5], 0.09, 0.08), mx(ab(x - X - 1.9) - 0.28, ab(y - Y - s * 1.62) - 0.16, z - STEP - 0.1, STEP - z)), m: OAK, stand: true, d: 32.9 + Y + s * 1.6, box: [X + 1.5, Y + mn(s * 0.8, s * 1.85), STEP, X + 2.3, Y + mx(s * 0.8, s * 1.85), STEP + 1.65], paint: () => { S.v = 0.3; } });
  // her boat, keel up on two trestles, its oars; the nets hung on the wall to dry; baskets
  const bx = 45.1, by = 121.6, z0 = STEP + 0.45;
  A.add({ f: (x, y, z) => { const u = (x - bx) / 1.55, w = y - by, h = z - z0, hb = 0.46 * Math.sqrt(mx(0, 1 - u * u * 0.98)) * mx(0, 1 - h * h * 2.6); return mn(mx(ab(w) - hb, h - 0.6 + 0.12 * u * u, -h, ab(u) - 1), mx(ab(w) - 0.03, ab(u) - 0.99, h - 0.68 + 0.12 * u * u, -h + 0.3)) * 0.6; }, m: OAK, stand: true, d: bx + by, box: [bx - 1.6, by - 0.52, z0, bx + 1.6, by + 0.52, z0 + 0.72], paint: (_x, _y, z) => { const c = frac((z - z0) / 0.13); S.m = z - z0 < 0.13 ? ROYAL : OAK; S.v = 0.8 + (c < 0.16 ? -1.2 : c > 0.8 ? 0.4 : 0); } });
  for (const e of [-0.85, 0.85]) A.add({ f: (x, y, z) => mn(mx(ab(x - bx - e) - 0.05, ab(y - by) - 0.5, ab(z - z0 + 0.05) - 0.05), mx(ab(x - bx - e) - 0.045, ab(ab(y - by) - 0.36 - (z0 - z) * 0.25) - 0.045, z - z0, STEP - z)), m: OAK, stand: true, d: bx + e + by + 0.1, box: [bx + e - 0.1, by - 0.55, STEP, bx + e + 0.1, by + 0.55, z0] });
  A.add({ f: (x, y, z) => { let d = 9; for (const k of [0, 1]) { const a = [43.15 + k * 0.22, 120.55, STEP + 1.75], b = [43.3 + k * 0.3, 121.2, STEP]; d = mn(d, capsule(x, y, z, a, b, 0.03, 0.03), mx(ab(x - a[0]) - 0.085, ab(y - a[1] - 0.06) - 0.03, ab(z - a[2] + 0.1) - 0.24)); } return d; }, m: OAK, stand: true, d: 164.4, box: [42.95, 120.4, STEP, 43.75, 121.3, STEP + 1.95], paint: () => { S.v = 0.9; } });
  A.add({ f: (x, y, z) => { const u = x - 46.6, low = 1.0 + 0.25 * Math.cos(u * 3), p = ab(frac((u + z) * 5.5 + 40) - 0.5), q = ab(frac((u - z) * 5.5 + 40) - 0.5); return mx(ab(y - 120.12 - 0.05 * Math.sin(u * 7)) - 0.018, ab(u) - 1.1, z - 2.05 + 0.18 * Math.cos(u * 2.85), low - z, mn(0.5 - p, 0.5 - q) - 0.09) * 0.4; }, m: OAK, stand: true, d: 166.8, clear: true, box: [45.45, 120.02, 0.7, 47.75, 120.24, 2.3], paint: () => { S.v = 1; } });
}
function gateway(): void {
  // THE TREADWHEEL: whoever had the gate to lift walked in it. Three great bodies high; on its axle the drum with the chain, the stone that hangs against the gate; behind it his lantern
  const X = 38.4, Y = 106.85, Z = STEP + 1.78, R = 1.62;
  A.add({ f: (x, y, z) => { const u = x - X, h = z - Z, w = ab(y - Y), r = Math.hypot(u, h), a = Math.atan2(h, u) / 6.2832, sp = cell(a, 1 / 8) * r * 6.2832, tr = cell(a, 1 / 24) * r * 6.2832; return mn(mx(ab(r - R) - 0.075, ab(w - 0.36) - 0.05), mx(sp - 0.05, ab(w - 0.36) - 0.045, r - R), mx(ab(r - R + 0.14) - 0.022, tr - 0.11, w - 0.34), mx(r - 0.2, w - 0.5), mx(ab(r - 0.86) - 0.04, ab(w - 0.36) - 0.04)) * 0.85; }, m: (x, y, z) => (mx(Math.hypot(x - X, z - Z) - 0.21, 0.4 - ab(y - Y)) < 0.01 ? IRON : OAK), stand: true, d: X + Y, box: [X - R - 0.1, Y - 0.52, Z - R - 0.1, X + R + 0.1, Y + 0.52, Z + R + 0.1], paint: (x, _y, z) => { S.v = 0.75 + (noise(x * 9, z * 9, 103) - 0.5) * 0.8; } });
  // its two stands, the drum, the chains up into the wall, the stone
  A.add({ f: (x, y, z) => { const u = x - X, w = ab(y - Y), h = z - STEP; return mn(mx(ab(ab(u) - 0.16 - (1.78 - h) * 0.4) - 0.07, ab(w - 0.6) - 0.07, h - 1.95, -h), mx(ab(u) - 1.05, ab(w - 0.6) - 0.09, h - 0.14, -h), mx(ab(u) - 0.24, ab(w - 0.6) - 0.08, ab(h - 1.8) - 0.16)); }, m: OAK, stand: true, d: X + Y + 0.1, box: [X - 1.1, Y - 0.7, STEP, X + 1.1, Y + 0.7, STEP + 2], paint: () => { S.v = 0.2; } });
  A.add({ f: (x, y, z) => mn(mx(Math.hypot(x - X, z - Z) - 0.15, ab(y - Y + 0.8) - 0.22), mx(ab(Math.hypot(x - X, z - Z) - 0.18) - 0.03, cell(y, 0.1) - 0.035, ab(y - Y + 0.8) - 0.2)), m: IRON, stand: true, d: X + Y - 0.9, box: [X - 0.35, Y - 1.2, Z - 0.35, X + 0.35, Y - 0.7, Z + 0.35], paint: () => { S.v = 0.6; } });
  const cx = 40.42; A.add({ f: (x, y, z) => mn(chain(x, y, z, [cx, 105.75, STEP + 1.55], [cx, 105.75, 4.7], 0.075), chain(x, y, z, [X + 0.18, Y - 0.8, Z], [cx, 105.6, 4.6], 0.06)), m: IRON, stand: true, d: cx + 105.8, box: [X, 105.2, STEP + 1.4, cx + 0.12, Y - 0.7, 4.8], paint: () => { S.v = 0.9; } });
  A.add({ f: (x, y, z) => mn(mx(ab(x - cx) - 0.42 + 0.03 * noise(z * 5, y * 5, 1), ab(y - 105.75) - 0.36, ab(z - STEP - 1.0) - 0.42, (ab(x - cx) + ab(z - STEP - 1.0)) * 0.7071 - 0.5) * 0.9, mx(ab(Math.hypot(x - cx, z - STEP - 1.53) - 0.11) - 0.035, ab(y - 105.75) - 0.04)), m: (_x, _y, z) => (z > STEP + 1.43 ? IRON : ASHLAR), stand: true, d: cx + 105.9, box: [cx - 0.45, 105.35, STEP + 0.55, cx + 0.45, 106.15, STEP + 1.72], paint: (x, _y, z) => { S.v = 0.6 + (noise(x * 6, z * 6, 104) > 0.62 ? -0.8 : 0); } });
  const lx = X - 0.1, ly = 105.3, lz = Z + 0.95;
  A.add({ f: (x, y, z) => { const u = x - lx, w = y - ly, h = z - lz; return mn(mx(oct(u, w, 0.15), ab(h) - 0.2), mx(oct(u, w, 0.19), ab(ab(h) - 0.22) - 0.03), mx(Math.hypot(u, w) - 0.17 + (h - 0.25) * 0.8, h - 0.44, 0.25 - h), chain(x, y, z, [lx, ly, lz + 0.42], [lx, ly, 4.9], 0.035)) * 0.9; }, m: (x, y, z) => (ab(z - lz) < 0.19 && mn(ab(ab(x - lx) - 0.15), ab(ab(y - ly) - 0.15)) < 0.03 && cell(x - y, 0.2) < 0.075 ? HONEY : IRON), stand: true, clear: true, lampSafe: true, d: lx + ly - 0.2, box: [lx - 0.21, ly - 0.21, lz - 0.27, lx + 0.21, ly + 0.21, 4.9], paint: () => { if (S.m === HONEY) S.glow = 8; else S.v = 0.6; } });
  A.lamp(lx, ly, lz, 14, 1.15, { dark: true, where: apart, fall: 60 });
  // (the gallows it all hangs from)
  A.add({ f: (x, y, z) => mn(mx(ab(x - 38.5) - 2.55, ab(y - 105.32) - 0.11, ab(z - 4.72) - 0.13), mx(ab(x - 40.92) - 0.11, ab(y - 105.32) - 0.11, z - 4.75, STEP - z), mx(ab((x - 40.92) + (4.72 - z)) * 0.7071 - 0.06, ab(y - 105.32) - 0.07, 3.75 - z, z - 4.7), mx(ab(Math.hypot(x - cx, z - 4.5) - 0.15) - 0.04, ab(y - 105.55) - 0.05)), m: OAK, stand: true, d: 143.6, slice: (x) => Math.floor(x), box: [35.9, 105.18, STEP, 41.05, 105.62, 4.87], paint: () => { S.v = 0.8; } });
  // his keys, each as long as an arm, on their hooks; his stool, his loaf, his jug
  for (const [c, k] of [[115.2, 1], [116.35, 0.82], [117.4, 1.1]]) { const T = A.onFace('x', 33), z0 = 1.45 + (c > 116 ? 0.35 : 0) + (c > 117 ? 0.5 : 0), f = DEVICES.key; A.add({ f: T((u, w, z) => mn(mx(f((u - c) / k, (z - z0 + 0.1) / k) * k, ab(w - 0.1) - 0.045), mx(Math.hypot(u - c, z - z0 - 0.42 * k) - 0.03, ab(w - 0.1) - 0.1)) * 0.8), m: GOLD, stand: true, d: 33 + c + 0.1, box: A.faceBox('x', 33, c - 0.4, 0, z0 - 0.7, c + 0.4, 0.22, z0 + 0.6), paint: () => { S.v = 1; } }); }
  chair(34.1, 118.9, STEP, 0.4, RUSSET); local(34.0, 116.4, STEP, 0.2, 150.4)((u, w, z) => mn(mx(ab(u) - 0.3, ab(w) - 0.42, ab(z - 0.5) - 0.035), mx(ab(ab(u) - 0.22) - 0.03, ab(ab(w) - 0.33) - 0.03, z - 0.5, -z), mx(Math.hypot((u + 0.05) * 1.1, w - 0.16, (z - 0.55) * 1.2) - 0.13, 0.53 - z), mx(Math.hypot(u, w + 0.18) - 0.085 - 0.03 * Math.sin((z - 0.53) * 14), z - 0.8, 0.53 - z)), (_u, w, z) => (z < 0.54 ? OAK : w > 0 ? RUSSET : PLATE), [-0.34, -0.46, 0, 0.34, 0.46, 0.82], () => { S.v = 0.7; });
}
function watch(): void {
  // THE WATCH BY THE SEA: one great arch, a small one on each side; behind them nothing but water. Under the great one THE HORN that called the ships home, on two swans of bronze
  const p = 104.35, sp = STEP + 1.55;
  for (const [x, r] of [[16.45, 0.12], [17.6, 0.17], [21.7, 0.17], [22.85, 0.12]]) A.add({ f: (a, b, z) => { const u = a - x, v = b - p, h = z - STEP, R = Math.hypot(u, v); return mn(mx(oct(u, v, r * 1.6), h - 0.14, -h), mx(R - r - 0.03 * mx(0, 0.3 - h), h - 1.4, -h), mx(R - r - mx(0, h - 1.22) * 0.5, ab(h - 1.36) - 0.14), mx(oct(u, v, r * 1.7), ab(h - 1.52) - 0.045)) * 0.9; }, m: LINEN, stand: true, d: x + p, box: [x - 0.32, p - 0.32, STEP, x + 0.32, p + 0.32, sp + 0.02], paint: () => { S.v = 0.7; } });
  for (const [c, r] of [[17.02, 0.44], [19.65, 1.88], [22.28, 0.44]]) A.add({ f: (x, y, z) => mx(ab(x - c) - r - 0.13, ab(y - p) - 0.17, z - sp - 2.3 + 0.18 * ab(x - 19.65), sp - z, r - Math.hypot(x - c, mx(0, z - sp))), m: ASHLAR, stand: true, d: c + p + 0.1, box: [c - r - 0.13, p - 0.18, sp, c + r + 0.13, p + 0.18, sp + 2.3], paint: (x, _y, z, _a, _b, nz) => { const q = Math.hypot(x - c, z - sp), t = (Math.atan2(z - sp, x - c) / 3.1416) * (r > 1 ? 15 : 7); S.v = nz > 0.7 ? 0.7 : q < r + 0.3 ? (cell(t, 1) > 0.46 ? -0.8 : q > r + 0.27 ? -0.7 : 0.8 + (h2(Math.floor(t), 3, 105) - 0.5) * 0.4) : course(x, z, true) + 0.1; } });
  for (let x0 = 16.4; x0 < 22.8; x0 += 0.8) A.add({ f: (x, y, z) => { const v = cell(x, 0.2), h = z - STEP, u = ab(x - x0 - 0.4) - 0.4; return mn(mx(u, ab(y - p + 0.1) - 0.08, ab(h - 0.42) - 0.04), mx(u, Math.hypot(v, y - p + 0.1) - 0.04, h - 0.42, -h)); }, m: LINEN, stand: true, d: x0 + p - 0.1, box: [x0, p - 0.2, STEP, x0 + 0.8, p, STEP + 0.47], paint: () => { S.v = 0.4; } });
  // (the horn: thin where one blows it, wide as a cartwheel at its mouth, bent like a wave; bands of gold)
  const Q: number[][] = []; for (let i = 0; i <= 22; i++) { const t = i / 22; Q.push([17.3 + 4.3 * t, 105.75 - 0.35 * t * t, STEP + 1.12 - 0.42 * Math.sin(t * 3.1) + 0.95 * t * t * t, 0.055 + 0.2 * t * t + 0.42 * Math.pow(t, 9)]); }
  A.add({ f: (x, y, z) => { let d = 9; for (let i = 0; i < 22; i++) { const a = Q[i], b = Q[i + 1]; if (ab(x - a[0]) > 1.1) { d = mn(d, ab(x - a[0]) - 0.8); continue; } d = mn(d, capsule(x, y, z, a, b, a[3], b[3])); } const e = Q[22]; return mx(d, -(Math.hypot(x - e[0] - 0.16, y - e[1] + 0.05, z - e[2] - 0.12) - 0.5), (x - e[0]) * 0.8 + (z - e[2]) * 0.55 - 0.1) * 0.75; }, m: GOLD, stand: true, d: 125.4, box: [17.1, 104.6, STEP + 0.4, 22.3, 106.6, STEP + 2.6],
    paint: (x) => { const t = (x - 17.3) / 4.3, b = [0.08, 0.3, 0.52, 0.72, 0.88].some((q) => ab(t - q) < 0.016); S.v = b ? 1.4 : 0.35 + (cell(t, 0.044) < 0.004 ? -0.7 : 0); if (!b && noise(x * 2.3, 5, 106) > 0.72) { S.m = GREEN; S.v = 0.6; } } });
  for (const x of [18.6, 20.7]) scaled(local(x, 105.72, STEP, -0.3, x + 105.95), 0.8)((u, w, z) => mn(mx(Math.hypot(u * 0.7, w, (z - 0.32) * 1.1) - 0.24, 0.06 - z), mx(ab(ab(w) - 0.2) - 0.05, ab(u) - 0.16, z - 0.86, -z), capsule(u, w, z, [0.22, 0, 0.42], [0.42, 0, 0.8], 0.1, 0.06), capsule(u, w, z, [0.42, 0, 0.8], [0.32, 0, 1.02], 0.06, 0.055), capsule(u, w, z, [0.32, 0, 1.02], [0.55, 0, 0.96], 0.05, 0.015), mx(ab(u) - 0.36, ab(w) - 0.3, z - 0.07, -z)) * 0.8, IRON, [-0.4, -0.34, 0, 0.62, 0.34, 1.12], () => { S.v = 0.9; });
  // the evening off the water: cool and wide, no edge to it
  A.lamp(19.65, 104.9, 1.9, 7.5, 1.35, { dark: true, where: apart, cold: true, fall: 6 }); A.lamp(17, 104.8, 1.5, 3, 0.5, { dark: true, where: apart, cold: true }); A.lamp(22.3, 104.8, 1.5, 3.4, 0.5, { dark: true, where: apart, cold: true });
  // on the wall the ship they all watched for, painted once by one of them; their oilskins on pegs, a coil of rope, two ship's lanterns not lit
  dress('x', 13, 107.2, 112.9, STEP + 0.6, 4.5, (u, z, e) => { const h = z - STEP - 0.6, U = u - 110.05; if (!plaster(u, z, e, 31)) return false; if (e < 0.42 && e > 0.34) { S.m = ROYAL; S.v = 0.3; return true; } const w = h + 0.08 * Math.sin(u * 3.2 + Math.floor(h / 0.24) * 2), a = U + 0.2;
    if ((ab(a) < 0.95 && h > 0.86 + 0.18 * a * a && h < 1.14 + 0.24 * a * a) || (ab(a) < 0.035 && h < 2.5 && h > 1)) { S.m = OAK; S.v = 0.5 + (cell(h, 0.14) < 0.02 ? -0.6 : 0); } else if (h > 1.28 && h < 2.35 && ab(a) < 0.72 - 0.35 * ab(h - 1.75)) { S.m = cell(U, 0.42) < 0.105 ? ROYAL : LINEN; S.v = 0.8; } else if (w < 0.98) { S.m = Math.floor(w / 0.24) & 1 ? MOSS : ROYAL; S.v = 0.7 + (frac(w / 0.24) < 0.2 ? 0.8 : 0); } else if (Math.hypot(U - 1.35, h - 1.3) < 0.36) { S.m = GOLD; S.v = 0.9; } return true; });
  for (const [x, m] of [[23.35, MOSS], [23.95, OAK], [24.55, MOSS]] as number[][]) A.add({ f: (a, y, z) => { const u = a - x, t = (2.25 - z) / 1.5; return mx(ab(u) - 0.09 - 0.2 * Math.pow(mn(1, mx(0, t)), 0.7), ab(y - 107.13 - 0.04 * Math.sin(u * 22) * t) - 0.05 - 0.04 * t, z - 2.28, 0.85 - z + 0.05 * Math.sin(u * 15)) * 0.7; }, m, stand: true, d: x + 107.2, box: [x - 0.32, 107, 0.75, x + 0.32, 107.3, 2.3], paint: (a) => { S.v = 0.6 * Math.cos((a - x) * 22) + 0.5; } });
}
function belfry(): void {
  // THE STORM BELL, as wide as a man is long, in its own tower built out over the water; it cracked the night the ship did not come
  const X = 21.9, Y = 93.2, R = 1.95;
  A.add({ f: (x, y, z) => { const a = x - X, b = y - Y, r = Math.hypot(a, b); return mn(mx(r - R - (z < -0.25 ? mx(0, z + 0.25) : 0) + mx(0, -z - 0.35) * 0.75, z, -2.6 - z), mx(ab(r - R + 0.12) - 0.12, z - 0.62, -z, a - 1.25)) * 0.8; }, m: ASHLAR, stand: false, box: [X - R - 0.1, Y - R - 0.1, -2.7, X + R + 0.1, Y + R + 0.1, 0.66],
    paint: (x, y, z, _a, _b, nz) => { const t = Math.atan2(y - Y, x - X) * R; S.v = nz > 0.7 ? (z > 0.3 ? 0.9 : (noise(x * 2, y * 2, 107) - 0.5) + (cell(x, 0.5) > 0.235 || cell(y, 0.5) > 0.235 ? -0.8 : 0) - 0.4) : course(t, z, true); } });
  A.add({ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y), top = 4.3; let d = mn(mx(ab(a - 1.12) - 0.1, ab(b - 1.12) - 0.1, z - top, -z), mx(a - 1.25, ab(b - 1.12) - 0.09, ab(z - top + 0.1) - 0.11), mx(b - 1.25, ab(a - 1.12) - 0.09, ab(z - top + 0.1) - 0.11), mx(a - 0.12, b - 1.2, ab(z - 3.36) - 0.13)); for (const [u, w] of [[a, b], [b, a]]) d = mn(d, mx(ab(w - 1.12) - 0.06, ab(u - 1.12 + (z - 3.35) * 1.0) - 0.07, 3.3 - z, z - 4.2)); return d; }, m: OAK, stand: true, d: X + Y + 0.2, box: [X - 1.3, Y - 1.3, 0, X + 1.3, Y + 1.3, 4.35], paint: () => { S.v = 0.5; } });
  A.add({ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y), h = z - 4.3, q = mx(a, b); return mn(mx(q - 1.55 + h * 0.78 + 0.05 * frac(h / 0.24), -h, h - 1.85) * 0.7, Math.hypot(a, b, h - 1.95) - 0.11); }, m: (_x, _y, z) => (z > 6.12 ? GOLD : RUSSET), stand: true, d: X + Y + 0.3, box: [X - 1.6, Y - 1.6, 4.3, X + 1.6, Y + 1.6, 6.4], paint: (x, y, z) => { if (S.m === GOLD) { S.v = 1; return; } const c = Math.floor((z - 4.3) / 0.24), u = (ab(x - X) > ab(y - Y) ? y : x) / 0.22 + 0.5 * (c & 1); S.v = 0.5 + (h2(Math.floor(u), c, 108) - 0.5) * 0.9 - (cell(u, 1) > 0.45 || frac((z - 4.3) / 0.24) < 0.14 ? 0.9 : 0); } });
  A.add({ f: (x, y, z) => { const r = Math.hypot(x - X, y - Y), h = z - 1.45, q = mx(0, mn(1, h / 1.7)), R0 = 0.98 - 0.5 * Math.pow(Math.sin(q * 1.5708), 0.8) - (h > 1.55 ? (h - 1.55) * 0.9 : 0) + (h < 0.14 ? 0.05 : 0); const crack = mx(ab((y - Y) - (x - X) * 0.35 + 0.25 * Math.sin(h * 7) * 0.12 - 0.35) - 0.03 - mx(0, 0.5 - h) * 0.05, h - 0.95, 0.2 - (x - X)); return mn(mx(ab(r - R0 + 0.05) - 0.05, -h, h - 1.72, -crack), mx(r - 0.42, ab(h - 1.7) - 0.06), mx(ab(Math.hypot(x - X, h - 1.88) - 0.13) - 0.045, ab(y - Y) - 0.05), Math.hypot(r, h + 0.02) - 0.13, mx(r - 0.04, ab(h - 0.5) - 0.5)) * 0.62; }, m: GOLD, stand: true, d: X + Y + 0.25, box: [X - 1.08, Y - 1.08, 1.25, X + 1.08, Y + 1.08, 3.6],
    paint: (x, y, z) => { const h = z - 1.45; S.v = 0.4 + ([0.1, 0.26, 1.12, 1.22].some((q) => ab(h - q) < 0.02) ? -1 : 0); if (noise((x - y) * 1.6, h * 2.2, 109) > 0.62) { S.m = GREEN; S.v = 0.75; } } });
  // the basket for the fire that shows them the way in, at the walk's far end
  const f = { x: 29.6, y: 86.4 };
  A.add({ f: (x, y, z) => { const u = x - f.x, w = y - f.y, h = z - 1.5, q = Math.hypot(u, w), a = frac((Math.atan2(w, u) / 6.2832) * 8), r = 0.17 + mx(0, h - 0.7) * 0.42; return mn(mx(q - 0.05, h - 0.75, -h), mx(ab(q - r) - 0.022, ab(a - 0.5) * q * 0.78 - 0.024, ab(h - 0.95) - 0.27), mx(ab(q - r) - 0.028, mn(ab(h - 0.74), ab(h - 0.97), ab(h - 1.18)) - 0.03), mx(q - 0.2, ab(h - 0.03) - 0.04)) * 0.85; }, m: IRON, stand: true, clear: true, lampSafe: true, d: f.x + f.y, box: [f.x - 0.42, f.y - 0.42, 1.5, f.x + 0.42, f.y + 0.42, 2.78], paint: () => { S.v = 0.9; } });
  fire(f.x, f.y, 2.55, 4, 1);
}
/** One of his fathers, in stone, seated, twice as large as life: a robe in deep folds, a beard, a crown; on his knees he holds a bowl with a fire in it. `empty`: the seat alone, a blue cloak laid over it. */
function seated(X: number, Y: number, k: number, beard: number, empty: boolean): void {
  const Z = STEP + 0.3 * k, put = scaled(local(X, Y, Z, 0, X + Y + 0.4), k);
  put((u, w, z) => { const v = ab(w); return mn(mx(ab(u + 0.02) - 0.64, v - 0.5, z + 0.001, -0.3 - z), mx(ab(u - 0.0) - 0.68, v - 0.54, ab(z + 0.27) - 0.03), mx(ab(u + 0.2) - 0.27, v - 0.42, z - 0.6, -z), mx(ab(u + 0.44) - 0.075, v - 0.43, z - 1.5 + v * v * 1.6, -z), mx(ab(v - 0.42) - 0.06, ab(u + 0.16) - 0.28, z - 0.94, -z), Math.hypot(u - 0.1, v - 0.42, z - 0.94) - 0.085, Math.hypot(u + 0.44, w, z - 1.55) - 0.09) * 0.9; }, ASHLAR, [-0.72, -0.56, -0.3, 0.72, 0.56, 1.66], () => { S.v = 0.35; });
  if (empty) {
    put((u, w, z) => { const f = 0.02 * Math.sin(w * 26) + 0.02 * Math.sin(w * 11 + z * 5); return mn(mx(ab(u + 0.12) - 0.2, ab(w) - 0.3, ab(z - 0.625 - f) - 0.025), mx(ab(u - 0.1 - f) - 0.03, ab(w - 0.03) - 0.29, z - 0.64, 0.14 + 0.05 * Math.sin(w * 13) - z), mx(ab(u + 0.34 - f) - 0.03, ab(w) - 0.27, z - 1.38, 0.6 - z)) * 0.6; }, (_u, w, z) => (ab(ab(w - 0.02) - 0.25) < 0.025 || (z < 0.24 && z > 0.19) ? GOLD : ROYAL), [-0.45, -0.36, 0, 0.2, 0.36, 1.42], () => { S.v = 0.8; });
    return;
  }
  put((u, w, z) => {
    const v = ab(w), t = z / 0.68, robe = mx(ab(u - 0.12 - 0.1 * (1 - t)) - 0.2, v - 0.27 - 0.04 * (1 - t) + 0.022 * Math.sin(w * 30) * (1 - t * 0.5), z - 0.7, -z), th = (z - 0.62) / 0.66;
    let d = mn(robe * 0.7, capsule(u, v, z, [-0.18, 0.13, 0.7], [0.24, 0.15, 0.7], 0.16, 0.135), mx(Math.hypot((u + 0.14) * 1.15, w) - 0.24 - 0.05 * Math.sin(mx(0, mn(1, th)) * 3) - 0.01 * Math.sin(w * 24 + z * 3), 0.6 - z, z - 1.3), mx(Math.hypot(u + 0.14, v - 0.25, (z - 1.2) * 1.15) - 0.115));
    d = mn(d, capsule(u, v, z, [-0.13, 0.29, 1.18], [0.0, 0.34, 0.92], 0.085, 0.07), capsule(u, v, z, [0.0, 0.34, 0.92], [0.27, 0.17, 0.87], 0.07, 0.05), mx(Math.hypot(u + 0.1, w) - 0.2 + mx(0, z - 1.26) * 1.6, ab(z - 1.29) - 0.07));
    const hu = u + 0.07; d = mn(d, mx(Math.hypot(hu * 0.95, w * 1.1, (z - 1.52) * 0.82) - 0.145), mx(ab(hu - 0.13) - 0.035, v - 0.03, ab(z - 1.51) - 0.045), mx(ab(hu - 0.09) - 0.06 - mx(0, z - 1.3) * 0.12, v - 0.095 + (1.45 - z) * 0.08 + 0.01 * Math.sin(w * 60), z - 1.47, 1.47 - 0.14 - beard - z));
    return mn(d, mx(ab(Math.hypot(hu, w) - 0.15) - 0.024, 1.6 - z, z - 1.7 - (cell(Math.atan2(w, hu), 6.2832 / 7) < 0.2 ? 0.1 : 0)), mx(v - 0.075, ab(hu - 0.115) - 0.03, ab(z - 1.565) - 0.014)) * 0.75;
  }, LINEN, [-0.45, -0.46, 0, 0.48, 0.46, 1.84], (_x, _y, z) => { S.v = 0.45; void z; });
  put((u, w, z) => { const r = Math.hypot(u - 0.36, w); return mx(ab(Math.hypot(r, z - 1.06) - 0.2) - 0.022, z - 1.0, mx(0, 0)) * 0.9; }, (u, w, z) => (Math.hypot(u - 0.36, w) < 0.155 && z > 0.93 ? AMBER : IRON), [0.12, -0.24, 0.82, 0.6, 0.24, 1.02], (x, y) => { if (S.m === AMBER) { const q = noise(x * 9, y * 9, 127); if (q > 0.55) S.m = HONEY; S.glow = q > 0.55 ? 6 : 4; } else S.v = -0.6; });
  A.lamp(X + 0.36 * k, Y, Z + 0.98 * k, 0.45, 0.85); A.lamp(X + 0.42 * k, Y, Z + 1.12 * k, 7, 1.55, { dark: true, where: apart, fall: 2.4 });
}
function fathers(): void {
  dress('x', 21, 61, 67, STEP, 4.9, plates); dress('y', 61, 21, 26, 0, 4.9, plates); dress('x', 24, 67, 70, 0, 4.9, plates); dress('x', 24, 76, 81, 0, 1.4, plates); dress('x', 24, 70, 73, 0, 1.4, plates);
  seated(22.55, 66.05, 1.92, 0.24, false); seated(22.55, 64.0, 1.92, 0.1, false); seated(22.55, 61.98, 1.8, 0, true);
}
function cellar(): void {
  // ONE FLOOR, TWO WHOLE WALLS, AND NOTHING BUT CASKS ALONG THEM (keep_anew.ts WHOLE: the floor ends at x 5, y 66)
  const STEP = 0, LEFT = 5, BACK = 66, TOP = 4.2;
  // THE GREAT CASK, the wine of a whole reign in it, and now it only drips; its swan as wide as a table; a stair to its bung
  const X = 6.5, Y = 73.1, R = 1.72, Z = STEP + 0.12 + R;
  A.add({ f: (x, y, z) => { const l = x - X, r = Math.hypot(y - Y, z - Z), q = R - 0.2 * (l / 1.35) ** 2; return mn(mx(r - q, ab(l) - 1.35, -mx(r - q + 0.17, 1.24 - l)), mx(ab(r - q) - 0.035, mn(ab(ab(l) - 0.62), ab(ab(l) - 1.16)) - 0.085)) * 0.9; }, m: (x, y, z) => { const l = x - X, r = Math.hypot(y - Y, z - Z), q = R - 0.2 * (l / 1.35) ** 2; return r > q - 0.01 && mn(ab(ab(l) - 0.62), ab(ab(l) - 1.16)) < 0.09 ? IRON : OAK; }, stand: true, d: X + Y + 0.6, box: [X - 1.4, Y - R - 0.05, Z - R - 0.05, X + 1.4, Y + R + 0.05, Z + R + 0.05],
    paint: (x, y, z) => { const c = y - Y, h = z - Z; if (S.m === IRON) { S.v = 0.6 + (cell(Math.atan2(h, c), 0.26) < 0.025 ? 0.9 : 0); return; }
      if (x > X + 1.2) { const r = Math.hypot(c, h), n = Math.floor(c / 0.27); if (swan(-c / 1.75, (h + 0.62) / 1.75) < 0) { S.m = GOLD; S.v = swan(-c / 1.75, (h + 0.62) / 1.75) > -0.022 ? -0.3 : 1; return; } S.v = 1.0 + (h2(n, 5, 110) - 0.5) * 0.8 - (cell(c, 0.27) > 0.125 ? 1 : 0) - (ab(h + 0.95) < 0.09 || ab(h - 1.05) < 0.09 ? -0.5 : 0) - (r > R - 0.35 ? 0.6 : 0); return; }
      const a = (Math.atan2(h, c) / 6.2832) * 44, n = Math.floor(a); S.v = 0.4 + (h2(n, 6, 111) - 0.5) * 0.9 - (ab(a - Math.round(a)) < 0.06 ? 1 : 0); } });
  A.add({ f: (x, y, z) => mn(mx(Math.hypot(y - Y, z - Z + 1.02) - 0.075, x - X - 1.62, X + 1.1 - x), mx(ab(y - Y) - 0.16, ab(z - Z + 0.86) - 0.03, ab(x - X - 1.52) - 0.04), mx(Math.hypot(x - X - 1.56, y - Y) - 0.045, ab(z - Z + 1.12) - 0.08)), m: GOLD, stand: true, d: X + Y + 1.6, box: [X + 1.1, Y - 0.18, Z - 1.22, X + 1.65, Y + 0.18, Z - 0.8], paint: () => { S.v = 1.2; } });
  for (const e of [-0.85, 0.85]) A.add({ f: (x, y, z) => mx(ab(x - X - e) - 0.13, ab(y - Y) - 1.35, z - STEP - 0.1 - (y - Y) ** 2 * 0.33, STEP - z), m: OAK, stand: true, d: X + e + Y, box: [X + e - 0.14, Y - 1.36, STEP, X + e + 0.14, Y + 1.36, STEP + 0.72], paint: () => { S.v = 0.2; } });
  // (a ladder against it, a tub under the tap)
  A.add({ f: (x, y, z) => { const t = (z - STEP) / 2.9, yy = Y + 2.35 - t * 0.95; return mx(mn(mx(ab(ab(x - X - 0.5) - 0.27) - 0.04, ab(y - yy) - 0.05), mx(ab(x - X - 0.5) - 0.27, Math.hypot(ab(y - yy), cell(z, 0.36)) - 0.035)), z - STEP - 2.9, STEP - z) * 0.85; }, m: OAK, stand: true, d: X + Y + 2.2, box: [X + 0.15, Y + 1.3, STEP, X + 0.85, Y + 2.45, STEP + 2.95], paint: () => { S.v = 0.9; } });
  A.add({ f: (x, y, z) => { const r = Math.hypot(x - X - 1.5, y - Y), h = z - STEP; return mx(ab(r - 0.3 - h * 0.12) - 0.035, h - 0.36, -h) * 0.9; }, m: (_x, _y, z) => (ab(z - STEP - 0.27) < 0.035 ? IRON : OAK), stand: true, d: X + Y + 1.8, box: [X + 1.1, Y - 0.4, STEP, X + 1.9, Y + 0.4, STEP + 0.38], paint: () => { S.v = 0.7; } });
  // (its two daughters beside it, each on its own sleepers)
  for (const [y, r, n] of [[69.35, 1.24, 41], [76.72, 1.04, 42]]) {
    cask(6.55, y, 0.16 + r, r, 1.14, 'x', true, n);
    for (const e of [-0.66, 0.66]) A.add({ f: (a, b, z) => mx(ab(a - 6.55 - e) - 0.11, ab(b - y) - r * 0.82, z - 0.12 - (b - y) ** 2 * 0.36, -z), m: OAK, stand: true, d: 6.55 + e + y, box: [6.43 + e, y - r * 0.83, 0, 6.67 + e, y + r * 0.83, 0.5], paint: () => { S.v = 0.1; } });
  }
  // THE COMMON CASKS, stacked along the whole of the other wall, heads to the room: high at both ends, low in the middle
  const wide = 1.15, x0 = 6.1 + 2.4, N = 11;
  for (let k = 0; k < N; k++) cask(x0 + k * wide, 66.98, 0.1 + 0.55, 0.55, 0.8, 'y', k % 3 === 1, 200 + k);
  for (let k = 0; k < N - 1; k++) if (k < 4 || k > 5) cask(x0 + (k + 0.5) * wide, 66.95, 0.1 + 1.49, 0.54, 0.78, 'y', false, 230 + k);
  for (const k of [0, 1, 2, 7, 8]) cask(x0 + (k + 1) * wide, 66.92, 0.1 + 2.42, 0.53, 0.76, 'y', false, 260 + k);
  for (const e of [-0.5, 0.5]) A.add({ f: (a, y, z) => mx(mx(x0 - 0.6 - a, a - x0 - 0.6 - (N - 1) * wide), ab(y - 66.98 - e) - 0.07, z - 0.12, -z), m: OAK, stand: true, d: x0 + 66.9, slice: (a) => Math.floor(a), box: [x0 - 0.62, 66.9 + e, 0, x0 + 0.62 + (N - 1) * wide, 67.06 + e, 0.13] });
  // BRICK ARCHES on both walls, whitewashed, the damp in them, as even as a row of windows; over them a course of brick
  const arch = (u: number, z: number, wid: number, s: number): boolean => {
    if (z > 3.52 && z < 3.72) { const n = Math.floor(u / 0.17); S.m = RUSSET; S.v = -0.1 + (h2(n, 3, 118) - 0.5) * 0.6 - (cell(u, 0.17) > 0.07 || z < 3.545 ? 0.8 : z > 3.67 ? -0.6 : 0); return true; }
    const r = wid / 2 - 0.44, spring = 1.75, q = cell(u, wid), d = z > spring ? Math.hypot(q, z - spring) - r : q - r;
    if (d > 0.27 || z > 3.52) return false;
    if (d > 0.02) { const t = z > spring ? Math.atan2(z - spring, q) * (r + 0.13) / 0.17 : z / 0.17; S.m = RUSSET; S.v = 0.05 + (cell(t, 1) > 0.43 ? -0.8 : 0) + (h2(Math.floor(t), Math.floor(u / (wid / 2)), 112) - 0.5) * 0.6; return true; }
    S.m = LINEN; S.v = -0.45 + (noise(u * 0.9, z * 0.9, s) - 0.5) * 0.9 - (z < 0.9 + 0.7 * noise(u * 1.2, 3, s + 1) ? 0.7 : 0) - (d > -0.08 ? 0.9 : 0); return true;
  };
  dress('y', BACK, LEFT, 21, 0, TOP, (u, z) => arch(u - LEFT, z, 3.2, 113)); dress('x', LEFT, BACK, 78, 0, TOP, (u, z) => arch(u - BACK, z, 3, 115));
  // THE LANTERN somebody left burning on the table (its table is one of the castle's own things)
  const lx = 13.5, ly = 70.15, lz = 0.63;
  A.add({ f: (x, y, z) => { const u = x - lx, w = y - ly, h = z - lz; return mn(mx(oct(u, w, 0.115), h - 0.36, 0.05 - h), mx(oct(u, w, 0.15), ab(h - 0.035) - 0.035), mx(Math.hypot(u, w) - 0.17 + (h - 0.36) * 0.75, h - 0.52, 0.36 - h), mx(ab(Math.hypot(u, h - 0.56) - 0.08) - 0.018, ab(w) - 0.018)) * 0.9; }, m: (x, y, z) => (z > lz + 0.08 && z < lz + 0.36 && cell(x - y, 0.18) < 0.07 ? HONEY : IRON), stand: true, clear: true, lampSafe: true, d: lx + ly + 1.2, box: [lx - 0.18, ly - 0.18, lz, lx + 0.18, ly + 0.18, lz + 0.68], paint: () => { if (S.m === HONEY) S.glow = 8; else S.v = 0.8; } });
  A.lamp(lx, ly, lz + 1.05, 9, 2.0, { dark: true, where: apart, fall: 4 });
}
function armoury(): void {
  const STEP = 0;
  // (the wall before the treasury, whole while he is on this side of it)
  farWall('y', 45, 22, 39, 8, [], [{ c: 31.5, r: 1.5, top: 2.7 }], { top: 4.2, bare: true }); roofOn('y', 45, 22, 39, 4.2, 8);
  // THE KING'S OWN ARMOUR, from when he was young, and nobody in it: on a horse of wood that rears, his lance up
  const X = 23.35, Y = 50.4, k = 1.5, Z = STEP + 0.34, put = scaled(local(X, Y, Z, 0.35, X + Y + 0.5), k), c = Math.cos(0.52), s = Math.sin(0.52);
  scaled(local(X, Y, STEP, 0.35, X + Y), k)((u, w, z) => mn(mx(Math.hypot(mx(0, ab(u + 0.1) - 0.55), w) - 0.42, z - 0.17, -z), mx(Math.hypot(mx(0, ab(u + 0.1) - 0.55), w) - 0.36, z - 0.23, -z)), ASHLAR, [-1.1, -0.45, 0, 0.9, 0.45, 0.24], () => { S.v = 0.5; });
  // (its own frame: the body leans back on its haunches)
  const R = (u: number, z: number): [number, number] => { const a = u + 0.42, b = z - 0.1; return [a * c + b * s - 0.42, -a * s + b * c + 0.1]; }, at = (u: number, z: number): [number, number] => { const a = u + 0.42, b = z - 0.1; return [a * c - b * s - 0.42, a * s + b * c + 0.1]; };
  const hip = at(-0.46, 0.92), body: F3 = (u, w, z) => { const [a, h] = R(u, z); let d = mn(mx(Math.hypot((a + 0.05) * 0.52, w * 1.05, (h - 0.98) * 1.05) - 0.3), Math.hypot((a + 0.42) * 0.9, w, h - 0.95) - 0.3, capsule(a, w, h, [0.42, 0, 1.08], [0.76, 0, 1.55], 0.2, 0.125), capsule(a, w, h, [0.76, 0, 1.57], [1.03, 0, 1.3], 0.125, 0.075), capsule(a, ab(w), h, [0.72, 0.06, 1.68], [0.72, 0.09, 1.8], 0.04, 0.015));
    d = mn(d, capsule(a, w, h, [0.4, 0.13, 0.86], [0.78, 0.13, 0.74], 0.1, 0.07), capsule(a, w, h, [0.78, 0.13, 0.74], [0.68, 0.13, 0.42], 0.065, 0.05), capsule(a, w, h, [0.4, -0.13, 0.86], [0.7, -0.13, 0.98], 0.1, 0.07), capsule(a, w, h, [0.7, -0.13, 0.98], [0.86, -0.13, 0.68], 0.065, 0.05));
    return mn(d, capsule(u, ab(w), z, [hip[0], 0.14, hip[1]], [-0.42, 0.15, 0.42], 0.17, 0.09), capsule(u, ab(w), z, [-0.42, 0.15, 0.42], [-0.62, 0.15, 0.06], 0.075, 0.06), capsule(u, w, z, [at(-0.66, 1.05)[0], 0, at(-0.66, 1.05)[1]], [-1.0, 0, 0.18], 0.075, 0.03)) * 0.8; };
  put(body, OAK, [-1.25, -0.42, 0, 1.0, 0.42, 2.2], (x, y, z) => { S.v = 0.5 + (noise((x + y) * 5, z * 9, 120) - 0.5) * 0.9; });
  put((u, w, z) => { const [a, h] = R(u, z), skirt = mx(ab(Math.hypot((a + 0.06) * 0.5, w * 1.02, mn(0, h - 0.96) * 0.15 + mx(0, h - 0.96) * 1.05) - 0.345) - 0.022, 0.62 - h + 0.05 * Math.sin(a * 13), h - 1.32, ab(a + 0.04) - 0.62);
    return mn(skirt, mx(ab(capsule(a, w, h, [0.46, 0, 1.12], [0.78, 0, 1.55], 0.225, 0.15)) - 0.018, a - 0.86, 1.05 - h), mx(ab(capsule(a, w, h, [0.78, 0, 1.59], [1.04, 0, 1.32], 0.14, 0.09)) - 0.016, 0.74 - a), mx(Math.hypot(a - 0.86, w) - 0.03, ab(h - 1.8) - 0.12), mx(ab(ab(a + 0.1) - 0.2) - 0.05, ab(w) - 0.19, ab(h - 1.36) - 0.12)) * 0.75; }, (u, w, z) => { const [a, h] = R(u, z); return h > 1.27 && ab(a + 0.1) < 0.26 ? RUSSET : cell(a, 0.4) < 0.022 || ab(w) < 0.02 || (h < 0.72 && h > 0.67) ? GOLD : PLATE; }, [-1.2, -0.42, 0.3, 1.0, 0.42, 2.35], () => { S.v = 0.7; });
  // (the rider: upright in the saddle, a plume, a shield with the swan; the lance along his horse's neck, toward the vault)
  const sd = at(-0.1, 1.36);
  put((u, w, z) => { const a = u - sd[0], h = z - sd[1], v = ab(w), t = h / 0.5; return mn(mx(Math.hypot((a + 0.02 * t) * 1.25, w) - 0.155 - 0.085 * Math.sin(mx(0, mn(1, t)) * 2.2), h - 0.5, -0.04 - h), mx(Math.hypot(a, v - 0.28, (h - 0.42) * 1.2) - 0.13), mx(Math.hypot((a - 0.02) * 0.95, w * 1.1, (h - 0.7) * 0.86) - 0.13, 0.55 - h), capsule(a, v, h, [0.02, 0.17, 0.0], [0.26, 0.31, -0.2], 0.095, 0.075), capsule(a, v, h, [0.26, 0.31, -0.2], [0.12, 0.35, -0.6], 0.075, 0.055), capsule(a, w, h, [0, -0.3, 0.38], [-0.08, -0.4, 0.1], 0.07, 0.06), capsule(a, w, h, [-0.08, -0.4, 0.1], [0.2, -0.38, 0.12], 0.06, 0.055), capsule(a, w, h, [0, 0.3, 0.38], [0.2, 0.4, 0.14], 0.07, 0.058)) * 0.82; }, (u, w, z) => (u - sd[0] > 0.09 && ab(z - sd[1] - 0.71) < 0.018 && ab(w) < 0.1 ? IRON : ab(z - sd[1] - 0.53) < 0.03 || ab(z - sd[1] - 0.02) < 0.035 ? GOLD : PLATE), [sd[0] - 0.4, -0.5, sd[1] - 0.7, sd[0] + 0.5, 0.5, sd[1] + 0.9], () => { S.v = 1; });
  put((u, w, z) => { const a = u - sd[0], h = z - sd[1]; return mn(capsule(a, w, h, [-0.02, 0, 0.82], [-0.14, 0, 1.02], 0.045, 0.085), capsule(a, w, h, [-0.14, 0, 1.02], [-0.42, 0, 0.88], 0.085, 0.03)) + 0.018 * Math.sin(a * 40 + h * 30); }, ROYAL, [sd[0] - 0.55, -0.12, sd[1] + 0.7, sd[0] + 0.1, 0.12, sd[1] + 1.15], () => { S.v = 1; });
  put((u, w, z) => { const a = u - sd[0], h = z - sd[1], p = [-0.35, -0.4, -0.12], q = [1.75, -0.36, 1.15]; const l = capsule(a, w, h, p, q, 0.045, 0.022); return mn(l, mx(capsule(a, w, h, [0.28, -0.39, 0.26], [0.42, -0.39, 0.345], 0.12, 0.055)), mx(ab(w + 0.3 + 0.04 * Math.sin(a * 9)) - 0.015, ab(a - 1.35) - 0.32, ab(h - 0.62 - (a - 1.35) * 0.6 + 0.02) - 0.16 + mx(0, 1.35 - a) * 0.25)) * 0.85; }, (u, w, z) => (w > -0.34 && u - sd[0] > 0.9 ? ROYAL : ab(frac((u - sd[0]) * 2.2) - 0.5) < 0.22 ? LINEN : ROYAL), [sd[0] - 0.45, -0.52, sd[1] - 0.25, sd[0] + 1.85, -0.18, sd[1] + 1.25], () => { S.v = 1; });
  // FOUR SUITS OF IRON hold the light for him: a torch in each right hand
  for (const y of [46.35, 48.15, 53.1, 54.9]) ironMan(24.1, y, STEP, 0.05, y === 46.35 || y === 48.15 || y > 53, 1.12);
  // his knights' shields, two rows on the wall behind him, no two alike
  const D: (Device | 'wave')[] = ['tower', 'fish', 'ship', 'heron', 'wave', 'key'], F: [[number, number], number][] = [[[ROYAL, ROYAL], GOLD], [[MOSS, MOSS], LINEN], [[RUSSET, OAK], GOLD], [[LINEN, LINEN], ROYAL], [[GREEN, ROYAL], GOLD], [[OAK, MOSS], GOLD], [[ROYAL, RUSSET], LINEN]];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const y = 46.0 + i * 1.13 + r * 0.56, n = i * 5 + r * 3; if (y > 55.4 || ab(y - 50.4) < 1.75) continue; const [f, ch] = F[(i * 3 + r * 4) % F.length]; shield('x', 22, y, 2.55 + r * 1.2, 0.44, D[n % D.length], f, ch, (i + r) % 3); }
  // (on the other wall the great swords, laid across one above another; the bills in their rack)
  const T = A.onFace('y', 45);
  for (let i = 0; i < 4; i++) { const z0 = 1.5 + i * 0.62, c0 = 27.5 + (i & 1) * 0.12, t = 1; A.add({ tag: 8, f: T((u, w, z) => { const a = (u - c0) * t, h = z - z0 - 0.05 * Math.cos(a * 2); return mn(mx(ab(h) - 0.075 + mx(0, a - 0.4) * 0.05, ab(w - 0.1) - 0.02, a - 1.35, -0.55 - a), mx(ab(a + 0.58) - 0.05, ab(h) - 0.24, ab(w - 0.1) - 0.045), mx(ab(a + 0.85) - 0.24, ab(h) - 0.04, ab(w - 0.1) - 0.04), Math.hypot(a + 1.14, h, w - 0.1) - 0.075); }), m: (x) => { const a = x - c0; return a > -0.52 ? PLATE : a > -0.66 || a < -1.05 ? GOLD : OAK; }, stand: true, d: 72.6, box: A.faceBox('y', 45, c0 - 1.25, 0, z0 - 0.3, c0 + 1.4, 0.2, z0 + 0.3), paint: (_x, _y, z) => { S.v = S.m === PLATE ? (ab(z - z0) < 0.015 ? -0.3 : z > z0 ? 1.1 : 0.4) : 0.8; } }); }
}
/** Gold in a heap, `r` wide and `h` high: coins lying one on another, a cup or two. */
const heap = (u: number, w: number, z: number, r: number, h: number): number => { const q = Math.hypot(u, w) / r, e = z - h * mx(0, 1 - q * q) - 0.035 * (noise(u * 17, w * 17, 121) - 0.4); return mx(e * 0.7, (q - 1) * r, -z); };
const coins: A.Paint = (x, y, z) => { const j = Math.floor(((x + y) * 16 - z * A.ZPX) / 2), i = Math.floor(((x - y) * 32) / 4 + 0.5 * (j & 1)), s = h2(i, j, 122), g = noise(x * 2.1, y * 2.1 + z, 125); S.v = (s > 0.93 ? 1.5 : s > 0.74 ? 0.5 : s > 0.2 ? 0 : -0.7) + (g > 0.62 ? 0.5 : g < 0.38 ? -0.5 : 0); };
/** A coffer, iron-bound; open and heaped, or shut. */
function coffer(X: number, Y: number, Z: number, look: number, k: number, open: boolean): void {
  const put = scaled(local(X, Y, Z, look, X + Y), k);
  put((u, w, z) => mn(mx(ab(u) - 0.26, ab(w) - 0.42, z - 0.42, -z, open ? -mx(ab(u) - 0.21, ab(w) - 0.37, 0.2 - z) : -9), open ? mx(ab(Math.hypot(u + 0.42, z - 0.55) - 0.27) - 0.03, ab(w) - 0.42, (u + 0.42) * 0.5 + (z - 0.55) * -0.86) : mx(Math.hypot(u, (z - 0.42) * 1.25) - 0.26, 0.42 - z, ab(w) - 0.42)), (u, w, z) => (ab(ab(w) - 0.28) < 0.04 || ab(z - 0.4) < 0.025 || (u > 0.2 && ab(w) < 0.06 && ab(z - 0.36) < 0.08) ? IRON : OAK), [-0.72, -0.45, 0, 0.3, 0.45, 0.85], () => { S.v = S.m === IRON ? 0.9 : 0.5; });
  if (open) put((u, w, z) => mx(heap(u, w * 0.62, z - 0.36, 0.3, 0.2), ab(u) - 0.22, ab(w) - 0.38), GOLD, [-0.25, -0.42, 0.3, 0.25, 0.42, 0.62], coins);
}
const SCALES = { x: 32.2, y: 33.0, z: 3.95 };
function treasury(): void {
  const cup = (u: number, w: number, z: number, k: number): number => { const r = Math.hypot(u, w), h = z / k; return mn(mx(r - 0.07 * k, z - 0.025), mx(r - 0.02, z - 0.13 * k), mx(ab(r - 0.02 - 0.075 * k * Math.sqrt(mx(0.01, mn(1, (h - 0.11) / 0.1)))) - 0.016, 0.1 * k - z, z - 0.25 * k)) * 0.8; };
  // A STRONGROOM: iron bands over the stone, gold heaped along both walls as high as a man where they meet, and THE SCALES: in one pan all the gold there was room for; it hangs in the
  // air. In the other a blue cushion with the mark of a cup's foot in it, and nothing on it; and that one is down. One floor (keep_anew.ts WHOLE: it ends at x 26, y 32)
  const STEP = 0, LEFT = 26, BACK = 32, TOP = 4.2;
  const { x: X, y: Y } = SCALES, H = STEP + 3.3, put = local(X, Y, STEP, 0, X + Y + 0.3), d = 0.34, L = 1.78;
  put((u, w, z) => { const r = Math.hypot(u, w), t = z / 3.3; return mn(mx(r - 0.62, z - 0.12, -z), mx(r - 0.5, z - 0.22, -z), mx(r - 0.42 + mx(0, z - 0.22) * 0.9 - 0.02 * Math.sin(z * 26), z - 0.62, -z), mx(r - 0.1 + 0.03 * t - 0.012 * Math.cos(Math.atan2(w, u) * 6 + z * 5), z - 3.25, 0.5 - z), mx(Math.hypot(r, (z - 1.75) * 1.4) - 0.15), mx(Math.hypot(r, (z - 3.22) * 1.2) - 0.16)) * 0.85; }, (_u, _w, z) => (z < 0.22 ? GREEN : GOLD), [-0.65, -0.65, 0, 0.65, 0.65, 3.4], () => { S.v = S.m === GREEN ? 0.4 : 0.7; });
  // (its beam, a swan's head at each end; three chains to each pan)
  put((u, w, z) => { const h = z - 3.3 - (u / L) * d, a = ab(u); let e = mn(mx(ab(h - 0.09 * Math.cos(a * 1.7)) - 0.075 + a * 0.018, ab(w) - 0.05, a - L), mx(ab(Math.hypot(a - 0.6, h + 0.02) - 0.18) - 0.022, ab(w) - 0.03)); const s = u > 0 ? 1 : -1; void s; e = mn(e, capsule(a, w, h, [L - 0.02, 0, 0.0], [L + 0.16, 0, 0.17], 0.05, 0.05), capsule(a, w, h, [L + 0.16, 0, 0.17], [L + 0.05, 0, 0.3], 0.05, 0.06), capsule(a, w, h, [L + 0.05, 0, 0.3], [L - 0.13, 0, 0.24], 0.05, 0.014)); return e * 0.85; }, GOLD, [-2.05, -0.09, 2.7, 2.05, 0.09, 4.05], () => { S.v = 1; });
  for (const s of [-1, 1]) {
    const px = X + s * L, top = H + s * d, pan = s < 0 ? STEP + 0.62 : STEP + 1.5, R = 0.78;
    A.add({ f: (x, y, z) => { let e = 9; for (let i = 0; i < 3; i++) { const t = i * 2.0944 + 0.5; e = mn(e, chain(x, y, z, [px, Y, top], [px + Math.cos(t) * (R - 0.05), Y + Math.sin(t) * (R - 0.05), pan + 0.16], 0.045)); } return e; }, m: GOLD, stand: true, d: px + Y + 0.5, clear: true, box: [px - R, Y - R, pan, px + R, Y + R, top + 0.1], paint: () => { S.v = 0.8; } });
    A.add({ f: (x, y, z) => { const r = Math.hypot(x - px, y - Y), h = z - pan; return mn(mx(ab(h - 0.16 * (r / R) ** 2) - 0.025, r - R), mx(ab(r - R) - 0.03, ab(h - 0.17) - 0.035), Math.hypot(r, h + 0.05) - 0.08) * 0.85; }, m: GOLD, stand: true, d: px + Y + 0.4, box: [px - R - 0.05, Y - R - 0.05, pan - 0.15, px + R + 0.05, Y + R + 0.05, pan + 0.24], paint: () => { S.v = 0.6; } });
    const on = local(px, Y, pan + 0.03, 0.4, px + Y + 0.55);
    if (s > 0) { on((u, w, z) => heap(u, w, z, 0.7, 0.62), GOLD, [-0.72, -0.72, 0, 0.72, 0.72, 0.68], coins); on((u, w, z) => { const r = Math.hypot(u - 0.05, w + 0.05), a = cell(Math.atan2(w + 0.05, u - 0.05), 6.2832 / 6); return mx(ab(r - 0.2) - 0.025, 0.56 - z, z - 0.72 - (a < 0.22 ? 0.12 : 0)) * 0.8; }, GOLD, [-0.3, -0.3, 0.5, 0.3, 0.3, 0.86], () => { S.v = 1.6; }); }
    else on((u, w, z) => { const q = mx(ab(u), ab(w)), r = Math.hypot(u, w); return mx(q - 0.4 - 0.05 * Math.sin(z * 14), z - 0.24 + 0.3 * mx(0, q - 0.22) + 0.12 * mx(0, 1 - r / 0.2) ** 0.5, -z) * 0.7; }, (u, w, z) => (z > 0.06 && z < 0.1 ? GOLD : ab(Math.hypot(u, w) - 0.13) < 0.02 ? GOLD : ROYAL), [-0.46, -0.46, 0, 0.46, 0.46, 0.27], () => { S.v = 0.9; });
  }
  // (on its head a swan, its wing raised)
  A.add({ f: (x, y, z) => mx(swan((x - X) / 0.72, (z - 3.34) / 0.72) * 0.72, ab(y - Y) - 0.06) * 0.8, m: GOLD, stand: true, d: X + Y + 0.6, box: [X - 0.55, Y - 0.08, 3.3, X + 0.55, Y + 0.08, 4.12], paint: () => { S.v = 1.3; } });
  // THE GOLD, one long heap in the corner and along the walls; what lies in it: a crown, cups, a shield, a chest gone under
  const HEAPS: [number, number, number, number][] = [[26.75, 32.75, 2.5, 1.45], [28.9, 32.6, 1.6, 0.75], [26.6, 35.0, 1.6, 0.7], [30.4, 32.5, 1.2, 0.4], [33.9, 32.5, 1.2, 0.5], [35.5, 32.6, 1.4, 0.85], [26.6, 40.3, 1.3, 0.75], [26.6, 38.8, 1.1, 0.4]];
  const lies = (x: number, y: number): number => { let h = 0; for (const [a, b, r, t] of HEAPS) { const q = Math.hypot(x - a, y - b) / r; if (q < 1) h = mx(h, t * (1 - q * q) ** 1.25); } return h > 0 ? h * mn(1, mx(0, mx(28.05 - x, 34.05 - y)) * 1.15) ** 0.8 + (noise(x * 2.3, y * 2.3, 124) - 0.5) * 0.22 * mn(1, h * 3) : 0; };
  A.add({ f: (x, y, z) => { const h = lies(x, y); return h < 0.035 ? 0.05 + (0.035 - h) : (z - h - 0.03 * (noise(x * 17, y * 17, 121) - 0.4)) * 0.6; }, m: GOLD, stand: true, d: 59, slice: (x, y) => Math.floor((x + y - 59) * 2) / 2, box: [LEFT, BACK, 0, 36, 41, 1.9], paint: coins });
  const atop = (x: number, y: number, dz = 0): number => lies(x, y) + dz;
  // (a crown, on the lid of a chest that is shut)
  local(27.4, 37.4, 0.72, 0.5, 65.2)((u, w, z) => { const r = Math.hypot(u, w), t = cell(Math.atan2(w, u), 6.2832 / 6); return mx(ab(r - 0.2) - 0.028, -z, z - 0.13 - (t < 0.24 ? 0.15 - t * 0.5 : 0)) * 0.8; }, GOLD, [-0.26, -0.26, 0, 0.26, 0.26, 0.3], () => { S.v = 1.9; });
  for (const [x, y, k, t] of [[28.5, 33.3, 1.7, 0.2], [27.5, 34.9, 1.5, -0.3], [33.7, 33.15, 1.6, 0.3], [35.0, 33.5, 1.8, -0.2], [27.3, 40.1, 1.7, 0.15]]) local(x, y, atop(x, y, -0.05), 0.6, x + y + 0.3)((u, w, z) => cup(u - z * t, w, z, k), x === 27.5 || x === 35.0 ? PLATE : GOLD, [-0.3, -0.3, 0, 0.3, 0.3, 0.5], () => { S.v = 1.5; });
  // SHELVES of cups, every one of them of gold or silver, and none of them the one he drank from
  const C = 26.3;
  A.add({ f: (x, y, z) => { const h = z - STEP, u = y - 37.5; return mn(mx(ab(x - C) - 0.2, ab(u) - 2.6, mn(ab(h - 0.55), ab(h - 1.12), ab(h - 1.7), ab(h - 0.05)) - 0.035), mx(ab(x - C) - 0.22, ab(((u / 1.3 + 40.5) % 1) - 0.5) * 1.3 - 0.04, ab(u) - 2.65, h - 2.05, -h), mx(ab(x - C) - 0.27, ab(u) - 2.7, ab(h - 2.05) - 0.06)); }, m: OAK, stand: true, d: C + 37.5, slice: (_x, y) => Math.floor(y - 34.8), box: [C - 0.28, 34.8, STEP, C + 0.28, 40.2, STEP + 2.12], paint: () => { S.v = 0.4; } });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const y = 35.1 + i * 0.53, s = h2(i, r, 77); if (s < 0.14) continue; const k = 1.1 + 0.5 * h2(i, r, 78), z0 = STEP + [0.085, 0.585, 1.155][r]; A.add({ f: (a, b, z) => cup(a - C - 0.04, b - y, z - z0, k), m: s < 0.7 ? GOLD : PLATE, stand: true, d: C + y + 0.15, box: [C - 0.12, y - 0.13, z0, C + 0.2, y + 0.13, z0 + 0.42], paint: () => { S.v = 1.1; } }); }
  coffer(27.35, 36.1, 0, 0.05, 1.05, true); coffer(27.4, 37.4, 0, -0.1, 0.95, false); coffer(27.35, 38.75, 0, 0.12, 1.05, true); coffer(30.3, 33.25, 0, 1.5, 1.0, true);
  // THE WALLS: great blocks held by upright ribs of iron, a boss at three heights on each, a rail along the foot and one under the eaves (nothing crosses)
  const bars = (u: number, z: number): boolean => {
    const a = 0.8 - cell(u, 1.6), side = frac(u / 1.6) < 0.5 ? a : -a, rail = z < 0.34 || (z > 3.62 && z < 3.84);
    for (const h of [0.98, 1.98, 2.98]) if (!rail && Math.hypot(a, z - h) < 0.14) { S.m = GOLD; S.v = z - h + side * 0.5 > 0.02 ? 1.3 : 0.5; return true; }
    if (rail) { S.m = IRON; S.v = (z < 1 ? z > 0.28 : z > 3.79) ? 1.1 : (z > 1 && z < 3.655) ? -0.9 : 0.2; return true; }
    if (a < 0.085 && z < 3.62) { S.m = IRON; S.v = side > 0.045 ? 1.1 : side < -0.05 ? -0.7 : 0.25; return true; }
    if (a < 0.115 || (z > 3.57 && z < 3.62)) { S.m = ASHLAR; S.v = -1.4; return true; }
    return false;
  };
  dress('y', BACK, LEFT, 36, 0, TOP, (u, z) => bars(u - LEFT, z)); dress('x', LEFT, BACK, 41, 0, TOP, (u, z) => bars(u - BACK - 0.3, z));
  // THE FIRE: a bowl of iron on three legs, between the heap and the scales; its light lies on the gold and in one round on the floor
  const fx = 29.45, fy = 33.55;
  A.add({ f: (x, y, z) => { const u = x - fx, w = y - fy, r = Math.hypot(u, w), t = z / 0.95, a = cell(Math.atan2(w, u) + 0.4, 6.2832 / 3); return mn(mx(ab(Math.hypot(r, (z - 1.32) * 1.15) - 0.34) - 0.03, z - 1.3), mx(ab(r - 0.34) - 0.03, ab(z - 1.3) - 0.035), mx(ab(r - 0.3 + 0.18 * t) - 0.035, a * r - 0.04, z - 1.05, -z)) * 0.8; }, m: IRON, stand: true, clear: true, lampSafe: true, d: fx + fy + 0.2, box: [fx - 0.42, fy - 0.42, 0, fx + 0.42, fy + 0.42, 1.38], paint: () => { S.v = 0.5; } });
  fire(fx, fy, 1.45, 8.6, 1.75, 3);
}
function kitchen(): void {
  // THE GREAT HEARTH, wide enough to roast a whole ox in: a hood like the roof of a house, a beam as thick as a man over its mouth, an iron plate behind the fire with his swan on it
  const p = 39, c = 60, r = 2.1, o = STEP + 2.12, T = A.onFace('x', p), mouth = (u: number, z: number): number => mx(ab(u - c) - r + 0.16 * mx(0, z - 1.4), z - o);
  A.carve(T((u, w, z) => mx(mouth(u, z), STEP - z, -w - 0.97, w - 0.1)), A.faceBox('x', p, c - r - 0.05, -0.99, STEP, c + r + 0.05, 0.12, o + 0.02));
  farWall('x', p, 57, 63, 7, [], [], { top: 5, bare: true, cut: (u, z) => mx(mouth(u, z), STEP - 0.02 - z), face: (_x, y, z) => { const e = mouth(y, z), sm = 0.9 + 0.35 * noise(y * 2, z * 2, 123); if (z < 1.7 && z > STEP && e > 0.02) { const k = 0.21, i = Math.floor(y / k), j = Math.floor(z / k), q = mn(y - i * k, z - j * k, i * k + k - y, j * k + k - z); S.m = (i + j) & 1 ? LINEN : MOSS; S.v = q < 0.015 ? -0.4 : 1.1 + (h2(i, j, 58) - 0.5) * 0.5; } else S.v += 0.9; void sm; } });
  const X = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox('x', p, u0, w0, z0, u1, w1, z1), on = (f: F3, m: A.Obj['m'], d: number, b: number[], paint?: A.Paint, soft = false): void => { A.add({ f: T(f), m, stand: true, tag: 7, d: p + c + d, box: b, paint, clear: soft, lampSafe: soft }); };
  on((u, w, z) => mx(ab(u - c) - r - 0.05, ab(w + 0.92) - 0.05, z - o - 0.1, STEP - z), (_x, y, z) => (swan(-(y - c) / 1.25, (z - STEP - 0.42) / 1.25) < 0 ? RUSSET : IRON), -3.4, X(c - r - 0.05, -0.98, STEP, c + r + 0.05, -0.86, o + 0.1), (_x, y, z) => { S.v = S.m === RUSSET ? 0.6 : -0.9 + (ab(mx(ab(y - c) / 1.35, ab(z - 1.15) / 0.68) - 1) < 0.045 ? 1.4 : 0); });
  // (the hood: two great corbels, the beam, then up and back into the wall, course by course)
  on((u, w, z) => { const h = z - o; return mn(mx(ab(ab(u - c) - r - 0.16) - 0.2, w - 0.34, -w - 0.05, z - o, STEP - z), mx(ab(ab(u - c) - r - 0.16) - 0.24, w - 0.62 + mx(0, o - 0.05 - z) * 1.2, -w, o - 0.5 - z, z - o)); }, ASHLAR, 1.6, X(c - r - 0.42, -0.05, STEP, c + r + 0.42, 0.64, o), (_x, y, z) => { S.v = course(y, z, false) + 0.8; });
  on((u, w, z) => mx(ab(u - c) - r - 0.5, ab(w - 0.36) - 0.36, ab(z - o - 0.16) - 0.17, (ab(w - 0.36) + ab(z - o - 0.16)) * 0.707 - 0.35), OAK, 1.7, X(c - r - 0.52, -0.02, o - 0.03, c + r + 0.52, 0.74, o + 0.35), (_x, y, z) => { S.v = 0.6 + (noise(y * 1.3, z * 14, 124) - 0.5) * 1.6; });
  on((u, w, z) => { const h = z - o - 0.32; return mx(ab(u - c) - r - 0.38 + h * 0.52, w - 0.62 + h * 0.2, -w - 0.05, -h, z - 5.35) * 0.85; }, LINEN, 1.65, X(c - r - 0.4, -0.05, o + 0.3, c + r + 0.4, 0.66, 5.4), (_x, y, z, _a, _b, nz) => { const h = z - o - 0.32, u = y - c; if (nz > 0.8) { S.m = ASHLAR; S.v = 0.6; return; } if (ab(h - 0.12) < 0.08 || (h > 2.42 && h < 2.54)) { S.m = GREEN; S.v = 0.9 + (cell(u, 0.4) < 0.04 ? 0.8 : 0); return; } if (ab(h - 0.23) < 0.03) { S.m = GOLD; S.v = 1; return; } const soot = 1.75 - 0.62 * u * u + 1.1 * (noise(u * 2.1, z * 0.8, 125) - 0.4) - h; S.v = 0.5 + (noise(u * 1.3, z * 1.3, 151) - 0.5) * 0.7 - (soot > 0.5 ? 2.1 : soot > 0.25 ? 1.3 : soot > 0 ? 0.6 : 0); const w = swan(-u / 1.15, (h - 0.62) / 1.15); if (w < 0) { S.m = GOLD; S.v = soot > 0.5 ? -0.3 : 0.6; } });
  // (the bed of embers, three logs as long as a man; the fire is godot's own, six flames of it)
  on((u, w, z) => mx(ab(u - c) - r + 0.35, ab(w + 0.4) - 0.42, z - STEP - 0.1 - 0.12 * noise(u * 6, w * 6, 126) * (1 - ((u - c) / r) ** 2), STEP - z) * 0.7, AMBER, -3, X(c - r, -0.85, STEP, c + r, 0.05, STEP + 0.26), (x, y) => { const q = noise(x * 9, y * 9, 127); if (q > 0.66) (S.m = HONEY), (S.glow = 7); else if (q > 0.4) S.glow = 5; else if (q > 0.24) S.glow = 3; else (S.m = IRON), (S.v = -0.6); }, true);
  on((u, w, z) => mn(capsule(u - c, w, z - STEP, [-1.3, -0.3, 0.2], [0.9, -0.52, 0.26], 0.12, 0.1), capsule(u - c, w, z - STEP, [-0.8, -0.55, 0.22], [1.35, -0.24, 0.2], 0.1, 0.12), capsule(u - c, w, z - STEP, [-0.9, -0.34, 0.4], [0.7, -0.46, 0.44], 0.1, 0.09)) + 0.012 * noise(u * 20, z * 20, 5), OAK, -2.9, X(c - 1.45, -0.7, STEP, c + 1.5, -0.1, STEP + 0.56), () => { S.v = -0.7; }, true);
  // (behind them the body of the fire, torn tongues as high as a boy)
  on((u, w, z) => { const v = (u - c) / 1.55, q = (v + 1) * 4.5, n = Math.floor(q), f = ab(q - n - 0.5) * 2, top = (0.62 + 0.72 * h2(n, 71)) * (1 - 0.55 * v * v); return mx(ab(v) - 1, ab(w + 0.72) - 0.05, STEP + 0.1 - z, z - STEP - 0.15 - top * mx(0.16, 1 - f * f * 0.85)) * 0.45; }, AMBER, -3.2, X(c - 1.56, -0.78, STEP + 0.1, c + 1.56, -0.66, STEP + 1.55), (_x, _y, z) => { const t = (z - STEP - 0.1) / 1.2; S.m = t < 0.3 ? HONEY : AMBER; S.glow = t < 0.16 ? 7 : t < 0.3 ? 5 : t < 0.55 ? 5 : t < 0.8 ? 4 : 3; }, true);
  for (const [u, x, z] of [[-1.1, 0.66, 0.42], [-0.55, 0.66, 0.78], [0.05, 0.66, 0.92], [0.6, 0.66, 0.7], [1.15, 0.66, 0.4], [-1.35, 0.3, 0.2], [-0.82, 0.3, 0.42], [-0.26, 0.3, 0.5], [0.32, 0.3, 0.5], [0.88, 0.3, 0.38], [1.38, 0.3, 0.2]]) A.lamp(p - x, c + u, STEP + z, 0.4, 0.85);
  A.lamp(p + 0.02, c, STEP + 0.72, 12, 0.95, { dark: true, where: apart, fall: 34 });
  // (the spit before it with two geese, its iron dogs, the wheel one turns it by)
  on((u, w, z) => { const h = z - STEP; let e = mx(Math.hypot(w - 0.42, h - 1.02) - 0.028, ab(u - c) - 2.0); for (const q of [-1.55, 1.55]) e = mn(e, mx(ab(u - c - q) - 0.04, ab(w - 0.42) - 0.04 - mx(0, 0.25 - h) * 0.7, h - 1.05, -h), mx(ab(u - c - q) - 0.04, ab(Math.hypot(w - 0.42, h - 1.08) - 0.08) - 0.025, h - 1.1)); const R = Math.hypot(w - 0.42, h - 1.02); return mn(e, mx(ab(R - 0.24) - 0.025, ab(u - c - 1.98) - 0.025), mx(R - 0.24, mn(ab(w - 0.42), ab(h - 1.02)) - 0.018, ab(u - c - 1.98) - 0.02)); }, IRON, 1.5, X(c - 2.05, 0.1, STEP, c + 2.05, 0.74, STEP + 1.32), () => { S.v = 1; });
  for (const q of [-0.62, 0.5]) on((u, w, z) => { const a = u - c - q, b = w - 0.42, h = z - STEP - 1.02; return mn(Math.hypot(a * 0.62, b, h * 1.05) - 0.2, capsule(a, ab(b), h, [0.2, 0.1, -0.04], [0.46, 0.09, 0.05], 0.075, 0.03), capsule(a, ab(b), h, [-0.1, 0.17, 0.04], [0.1, 0.24, -0.06], 0.06, 0.04), capsule(a, b, h, [-0.28, 0, 0.02], [-0.44, 0, -0.14], 0.055, 0.035)) * 0.8; }, RUSSET, 1.55, X(c + q - 0.5, 0.14, STEP + 0.76, c + q + 0.52, 0.7, STEP + 1.26), (_x, _y, z) => { S.v = 1.1 + (z > STEP + 1.1 ? 0.6 : -0.2); });
  // (copper along the beam; onions, herbs)
  for (const i of [0, 1, 6, 7]) { const y = c - 2.05 + i * 0.585, k = 0.13 + 0.05 * h2(i, 128), z = o - 0.12; if (i === 1 || i === 6) on((u, w, h) => { let e = 9; for (let n = 0; n < 4; n++) e = mn(e, Math.hypot(u - y - (n & 1 ? 0.05 : -0.05), w - 0.78, h - z + 0.02 - 0.12 * (3 - n) + 0.3) - 0.075); return e; }, i === 1 ? GOLD : LINEN, 1.8, X(y - 0.14, 0.68, z - 0.45, y + 0.14, 0.88, z + 0.12), () => { S.v = 0.9; }); else on((u, w, h) => mn(mx(Math.hypot(u - y, h - z - 0.02) - k, ab(w - 0.78) - 0.045), mx(ab(u - y) - 0.02, ab(w - 0.76) - 0.014, ab(h - z - 0.28) - 0.18)), (_x, yy, zz) => (Math.hypot(yy - y, zz - z - 0.02) < k - 0.035 ? RUSSET : GOLD), 1.8, X(y - 0.2, 0.7, z - 0.2, y + 0.2, 0.84, z + 0.48), () => { S.v = S.m === GOLD ? 1.4 : 1.2; }); }
  // THE CAULDRON, as wide as a barrel, on its three feet; the ladle in it
  scaled(local(40.55, 62.35, STEP, 0, 103.1), 1.05)((u, w, z) => { const R = Math.hypot(u, w), h = z - 0.42; let e = mx(Math.hypot(R, h * 1.02) - 0.4, h - 0.24, -mx(Math.hypot(R, h) - 0.34, 0.08 - h)); e = mn(e, mx(ab(R - 0.35) - 0.05, ab(h - 0.25) - 0.035), capsule(u, w, h, [0.1, 0.05, 0.1], [0.34, -0.22, 0.75], 0.025, 0.025)); for (let i = 0; i < 3; i++) { const t = i * 2.1 + 0.6; e = mn(e, capsule(u, w, z, [Math.cos(t) * 0.24, Math.sin(t) * 0.24, 0.16], [Math.cos(t) * 0.3, Math.sin(t) * 0.3, 0], 0.045, 0.035)); } return e * 0.85; }, (u, w, z) => (z > 0.5 && Math.hypot(u, w) < 0.33 && z < 0.56 ? RUSSET : IRON), [-0.46, -0.46, 0, 0.46, 0.46, 1.2], () => { S.v = S.m === IRON ? 0.6 : 0.4; });
  // THE BLOCK where they were at it when it all stopped: bread half cut, a cabbage, a knife standing in the wood
  const Z = STEP + 0.66, B = { x: 41.05, y: 57.95 }, at = (x: number, y: number, t: number): Local => local(x, y, Z, t, x + y + 0.4);
  A.add({ f: (x, y, z) => mn(mx(ab(x - B.x) - 0.52, ab(y - B.y) - 0.72, ab(z - Z + 0.09) - 0.09), mx(ab(ab(x - B.x) - 0.4) - 0.08, ab(ab(y - B.y) - 0.58) - 0.08, z - Z, STEP - z)), m: OAK, stand: true, d: B.x + B.y, box: [B.x - 0.54, B.y - 0.74, STEP, B.x + 0.54, B.y + 0.74, Z], paint: () => { S.v = 1; } });
  for (let i = 0; i < 3; i++) at(B.x + 0.05, B.y - 0.45 + i * 0.27, 0.2 * i)((u, w, z) => mx(Math.hypot(u * 0.62, w, z * 1.05) - 0.14, -z), OAK, [-0.24, -0.15, 0, 0.24, 0.15, 0.14], (x, y) => { S.v = 1.7 - (cell(x + y, 0.1) < 0.016 ? 1.2 : 0); });
  at(B.x - 0.1, B.y + 0.42, 0)((u, w, z) => Math.hypot(u, w, z - 0.15) - 0.17 + 0.02 * Math.sin(Math.atan2(w, u) * 5 + z * 9), MOSS, [-0.2, -0.2, 0, 0.2, 0.2, 0.34], () => { S.v = 1.4; });
  at(B.x + 0.32, B.y + 0.3, 0.7)((u, w, z) => mn(mx(ab(w) - 0.012, ab(u - 0.02 * z) - 0.06, z - 0.3, -z), mx(ab(w) - 0.03, ab(u) - 0.035, ab(z - 0.4) - 0.1)), (_u, _w, z) => (z < 0.3 ? PLATE : OAK), [-0.1, -0.05, 0, 0.1, 0.05, 0.52], () => { S.v = 1.4; });
  for (const [x, y, k, m] of [[40.0, 57.4, 1, GOLD], [41.55, 59.3, 0.8, MOSS]] as number[][]) { A.add({ f: (a, b, z) => { const R = Math.hypot(a - x, b - y), h = z - STEP; return mx(ab(R - 0.26 * k - h * 0.22) - 0.03, h - 0.4 * k, -h) * 0.9; }, m: OAK, stand: true, d: x + y, box: [x - 0.42, y - 0.42, STEP, x + 0.42, y + 0.42, STEP + 0.44], paint: (a, b, z) => { const n = Math.floor(z * 16), t = Math.floor(Math.atan2(b - y, a - x) * 5); S.v = (n + t) & 1 ? 1.2 : -0.5; } }); local(x, y, STEP + 0.24 * k, 0, x + y + 0.1)((u, w, z) => { let e = 9; for (let i = 0; i < 7; i++) e = mn(e, Math.hypot(u - 0.17 * k * Math.cos(i * 1.05) * (i < 6 ? 1 : 0), w - 0.17 * k * Math.sin(i * 1.05) * (i < 6 ? 1 : 0), z - 0.1 - (i === 6 ? 0.09 : 0)) - 0.1); return e; }, m, [-0.3, -0.3, 0, 0.3, 0.3, 0.32], () => { S.v = 1; }); }
  // (in the way that comes in: the logs for it, stacked to the shoulder)
  A.add({ f: (x, y, z) => { const j = Math.floor((z - 0.02) / 0.235), i = Math.floor(x / 0.27 + 0.5 * (j & 1)), u = x - (i + 0.5 - 0.5 * (j & 1)) * 0.27, h = z - 0.02 - (j + 0.5) * 0.235; return mx(Math.hypot(u, h) - 0.125 + 0.02 * h2(i, j, 129), ab(y - 64.16) - 0.16 - 0.08 * h2(i, j, 130), z - 1.42, ab(x - 37) - 1.6) * 0.8; }, m: OAK, stand: true, d: 101, slice: (x) => Math.floor(x), box: [35.4, 63.98, 0, 38.6, 64.42, 1.45], paint: (x, _y, z) => { const j = Math.floor((z - 0.02) / 0.235), i = Math.floor(x / 0.27 + 0.5 * (j & 1)), q = Math.hypot(x - (i + 0.5 - 0.5 * (j & 1)) * 0.27, z - 0.02 - (j + 0.5) * 0.235); S.v = q > 0.1 ? -0.8 : 1.3 + (h2(i, j, 131) - 0.5) * 0.9 - (cell(q, 0.045) < 0.01 ? 0.6 : 0); } });
}
/** THE GLIMMER THE SEA THROWS UP: a net of light, thin lines that meet; which of its nine steps a dot has (they run through one another in godot, `_glitter`), or -1. */
export function glimmer(u: number, z: number, thin: number): number {
  const a = u * 0.62 + 0.2 * Math.sin(z * 2.3 + 1), b = z * 1.5 + 0.2 * Math.sin(u * 2.1); let d0 = 9, d1 = 9;
  const c = 0.52, i0 = Math.floor(a / c), j0 = Math.floor(b / c);
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const q = Math.hypot(a - (i + 0.15 + 0.7 * h2(i, j, 132)) * c, b - (j + 0.15 + 0.7 * h2(i, j, 133)) * c); if (q < d0) (d1 = d0), (d0 = q); else if (q < d1) d1 = q; }
  return d1 - d0 > thin * mn(1, mx(0, (noise(u * 1.9, z * 2.6, 150) - 0.3) * 3.2)) ? -1 : Math.floor(frac(noise(u * 0.9, z * 0.9, 134) * 2.4 + u * 0.35) * 9);
}
/** The same on a wall: strokes that lie, bent like the swell that throws them, thinner and fewer away from the window (`k`: how near, 0 to 1). */
function swell(u: number, z: number, k: number): number {
  const b = z + 0.07 * Math.sin(u * 2.6 + z * 0.8) + 0.03 * Math.sin(u * 6.1), j = Math.floor(b / 0.17), l = 0.55 + 0.5 * h2(j, 152), q = u / l + h2(j, 153), n = Math.floor(q), f = 2 * (q - n) - 1, s = h2(n, j, 154);
  return s > 0.25 + 0.75 * k || ab(b / 0.17 - j - 0.5) * 0.17 > (0.018 + 0.052 * k) * (1 - (f * 1.25) ** 2) ? -1 : Math.floor(h2(n, j, 155) * 9);
}
function chamber(): void {
  // HIS CHAMBER: oak to the shoulder all round, painted plaster over it, and over the plaster the glimmer of the sea; its two far walls are things of their own, gone while he is in a room behind them (tag 6)
  const near = (u: number, z: number, face: 'x' | 'y'): number => { const d = face === 'x' ? u - 57.0 : u - 51 + 6.4; return 1 - Math.hypot(d * 0.2, (z - 3.1) * 0.52); };
  const wall: A.Paint = (x, y, z, nx) => { const face = nx > 0.6 ? 'x' : 'y', u = face === 'x' ? y : x, k = near(u, z, face);
    if (z < 1.5) { panel(u, z, 0, 0.52, 0.72); S.v += face === 'x' ? 0.9 : 0; return; } if (z < 1.62) { S.m = GOLD; S.v = 0.6; return; }
    const g = k > 0 ? swell(u, z, k) : -1; if (g >= 0) { S.m = GLIM; S.glow = g; return; } leaves(u, z, face === 'x' ? 0.9 : 0); };
  farWall('x', 51, 55, 65, 6, [], [], { top: 5.3, bare: true, face: wall });
  farWall('y', 55, 51, 62, 6, [], [{ c: 55.5, r: 1.5, top: 2.75 }, { c: 59.5, r: 1.18, top: 3.0 }], { top: 5.3, bare: true, face: wall });
  for (const [c, r] of [[55.5, 1.5], [59.5, 1.18]]) A.add({ f: (x, y, z) => { const e = lancet(x - c, z, r, -1, r > 1.3 ? 2.75 : 3.0); return mx(ab(e - 0.09) - 0.09, y - 55.12, 54.9 - y); }, m: OAK, stand: true, tag: 6, d: c + 55.1, box: [c - r - 0.2, 54.9, 0, c + r + 0.2, 55.13, 3.4], paint: () => { S.v = 0.9; } });
  // THE ONE WINDOW, low, as wide as two arms, its shutters open: nothing in it but water, and the evening over it
  const T = A.onFace('x', 51), W = 57.0, r = 0.72, z0 = 1.02, z1 = 3.5, inW = (u: number, z: number): number => mx(ab(u - W) - r, z0 - z, z > z1 - r ? Math.hypot(u - W, z - z1 + r) - r : -9);
  A.add({ f: T((u, w, z) => mx(inW(u, z), ab(w - 0.02) - 0.03)), m: MIST, stand: true, tag: 6, d: 108.2, clear: true, box: A.faceBox('x', 51, W - r, -0.02, z0, W + r, 0.06, z1), paint: (_x, y, z) => { const h = z - 2.35; if (h > 0) { S.m = h > 0.62 ? HONEY : SUN; S.glow = h < 0.03 ? 8 : h < 0.16 ? 7 : h < 0.36 ? 6 : h < 0.62 ? 5 : 4; return; } const j = Math.floor(z / 0.0512), l = 0.3 + 0.4 * h2(j, 135), q = y / l + h2(j, 136), n = Math.floor(q); if (q - n < 0.72 && h2(n, j, 137) < 0.5) { S.m = GLIM; S.glow = Math.floor(h2(n, j, 138) * 9); } else { S.m = MIST; S.glow = h > -0.12 ? 5 : 3 + (h2(n >> 1, j >> 1, 139) < 0.4 ? 1 : 0); } } });
  A.add({ f: T((u, w, z) => { const e = inW(u, z); return mn(mx(ab(e - 0.07) - 0.08, w - 0.13, -w - 0.02), mx(ab(u - W) - r - 0.24, w - 0.3, -w, ab(z - z0 + 0.05) - 0.06), mx(ab(u - W) - 0.03, w - 0.09, -w, e)) * 0.95; }), m: ASHLAR, stand: true, tag: 6, d: 108.3, box: A.faceBox('x', 51, W - r - 0.26, -0.02, z0 - 0.13, W + r + 0.26, 0.31, z1 + 0.17), paint: () => { S.v = 1.3; } });
  for (const s of [-1, 1]) A.add({ f: T((u, w, z) => { const a = (u - W) * s - r - 0.14; return mx(ab(a - 0.3) - 0.33, ab(w - 0.09 - 0.2 * a) - 0.028, z0 - z, z - z1 + 0.05 + 0.5 * mx(0, a) ** 2); }), m: OAK, stand: true, tag: 6, d: 108.35, box: A.faceBox('x', 51, W + mn(s * 0.8, s * 1.55), 0, z0, W + mx(s * 0.8, s * 1.55), 0.34, z1), paint: (_x, y, z) => { S.v = 0.9 + (cell(y, 0.17) > 0.075 ? -1 : 0) - (ab(z - 1.4) < 0.05 || ab(z - 2.9) < 0.05 ? 0.8 : 0); } });
  A.lamp(51.9, W, 2.2, 7.5, 1.0, { dark: true, where: apart, cold: true, fall: 5 });
  // HER PORTRAIT, as tall as she was, turned to the wall: one sees only the back of it, its frame, the bars across it, the canvas nailed over, the cord it hung by
  const c = 61.9, hw = 1.12, hh = 1.42, m = 2.18, F = A.onFace('x', 51);
  A.add({ f: F((u, w, z) => { const a = ab(u - c), b = ab(z - m), q = w - 0.12 - (m + hh - z) * 0.05; return mn(mx(a - hw + 0.05, b - hh + 0.05, ab(q) - 0.02), mx(ab(mx(a - hw + 0.14, b - hh + 0.14)) - 0.13, ab(q - 0.03) - 0.06), mx(a - hw + 0.1, ab(z - m) - 0.06, ab(q - 0.045) - 0.03), mx(ab((a - hw + 0.42) + (b - hh + 0.42)) * 0.7071 - 0.05, mx(a - hw, b - hh) + 0.12, ab(q - 0.045) - 0.03), mx(ab(a * 0.62 + z - m - hh - 0.62) * 0.85 - 0.035, z - m - hh - 0.62, m + hh - 0.1 - z, ab(w - 0.06) - 0.04), Math.hypot(a, z - m - hh - 0.62, w - 0.08) - 0.09); }),
    m: (_x, y, z) => { const a = ab(y - c), b = ab(z - m); return z > m + hh + 0.01 ? (z > m + hh + 0.55 ? IRON : GOLD) : mx(a - hw, b - hh) > -0.09 ? GOLD : a < hw - 0.27 && b < hh - 0.27 && b > 0.06 && ab((a - hw + 0.42) + (b - hh + 0.42)) * 0.7071 > 0.05 ? LINEN : OAK; }, stand: true, tag: 6, d: 51 + c + 0.2, box: A.faceBox('x', 51, c - hw - 0.02, 0, m - hh - 0.02, c + hw + 0.02, 0.4, m + hh + 0.72),
    paint: (_x, y, z) => { const a = ab(y - c), b = ab(z - m); if (S.m === LINEN) { S.v = 0.55 + (noise(y * 3, z * 3, 138) - 0.5) * 0.7 - (Math.hypot(a - 0.0, z - m + 0.75) < 0.0 ? 1 : 0); return; } if (S.m === OAK) { S.v = 1.2 + (noise(y * 2, z * 12, 139) - 0.5) * 0.8; const n = mn(cell(y, 0.24), cell(z, 0.24)); if (ab(mx(a - hw, b - hh) + 0.22) < 0.02 && n < 0.025) (S.m = IRON), (S.v = 0.6); return; } S.v = 0.9; } });
  // THE ONE CANDLE, by the casket, burnt low on a tall stick
  const kx = 61.72, ky = 56.18, kz = 1.02;
  A.add({ f: (x, y, z) => { const R = Math.hypot(x - kx, y - ky); return mn(mx(R - 0.028 - 0.02 * mx(0, Math.cos(z * 16)), z - kz, -z), mx(R - 0.18 + z * 0.9, z - 0.09, -z), mx(R - 0.12, ab(z - kz) - 0.022)); }, m: GOLD, stand: true, clear: true, lampSafe: true, d: kx + ky + 0.2, box: [kx - 0.2, ky - 0.2, 0, kx + 0.2, ky + 0.2, kz + 0.04], paint: () => { S.v = 1; } });
  A.add({ f: (x, y, z) => mx(oct(x - kx, y - ky, 0.055), kz - z, z - kz - 0.24), m: LINEN, stand: true, clear: true, lampSafe: true, d: kx + ky + 0.22, box: [kx - 0.06, ky - 0.06, kz, kx + 0.06, ky + 0.06, kz + 0.25], paint: () => { S.v = 1.8; } });
  flame(kx, ky, kz + 0.23, kx + ky + 0.24, 0, 1.6); A.lamp(kx, ky + 0.05, kz + 0.6, 9, 1.75, { dark: true, where: apart, fall: 4 });
}
function fountain(): void {
  // THE SWAN'S FOUNTAIN, where whoever went in to the feast washed his hands first: a niche as high as two men, a shell of white marble in it, the swan of bronze that fills it; candles float on it, somebody lit them tonight
  const p = 44, c = 44.0, r = 1.5, T = A.onFace('y', p), nic = (u: number, z: number): number => (z > 2.35 ? Math.hypot(u, z - 2.35) - r : ab(u) - r);
  A.carve(T((u, w, z) => { const a = u - c, h = mx(0, z - 2.35); return mx(Math.hypot(a, w * 1.45, h) - r, 0.3 - z, -w - 1.1, w - 0.1); }), A.faceBox('y', p, c - r, -1.1, 0.3, c + r, 0.12, 2.35 + r));
  dress('y', p, c - r - 0.3, c + r + 0.3, 0.3, 4.3, (u, z) => { const e = nic(u - c, z); if (e < 0 || e > 0.26) return false; S.m = e < 0.05 || e > 0.21 ? GOLD : GREEN; S.v = e < 0.05 || e > 0.21 ? 0.7 : 0.2 + (cell(z > 2.35 ? Math.atan2(z - 2.35, u - c) * 1.6 : z, 0.42) < 0.03 ? 0.9 : 0); return true; });
  NICHE = { x: c, y: p, r };
  const put = (f: F3, m: A.Obj['m'], d: number, b: number[], paint?: A.Paint, soft = false): void => { A.add({ f: T((u, w, z) => f(u - c, w, z)), m, stand: true, clear: soft, lampSafe: soft, d: c + p + d, box: A.faceBox('y', p, c + b[0], b[1], b[2], c + b[3], b[4], b[5]), paint }); };
  // (the shell: ribs, a waved rim; a foot like a wave)
  put((u, w, z) => { const v = w + 0.42, R = Math.hypot(u, v * 1.12), a = Math.atan2(v, u), rib = 0.035 * Math.cos(a * 18), h = z - 0.42, prof = 0.42 + 0.95 * Math.sqrt(mx(0, mn(1, h / 0.52))); return mn(mx(R - prof + rib, h - 0.5 - 0.02 * Math.cos(a * 18), -h, -mx(R - prof + 0.13, 0.16 - h)), mx(R - 0.4 - 0.14 * Math.cos(z * 7), z - 0.46, -z)) * 0.7; }, LINEN, 0.4, [-1.42, -1.0, 0, 1.42, 0.98, 0.98], (_x, _y, _z, _a, _b, nz) => { S.v = nz > 0.75 ? 1.1 : 0.35; });
  put((u, w, z) => mx(Math.hypot(u, (w + 0.42) * 1.12) - 1.2, ab(z - 0.8) - 0.02), GLIM, 0.45, [-1.22, -1.0, 0.77, 1.22, 0.7, 0.83], (x, y) => { const q = Math.hypot(x - c, (y - p + 0.42) * 1.12), g = glimmer(x * 1.4, y * 1.4, 0.09); if (q > 1.13) { S.m = PALE; S.glow = 6; return; } if (g >= 0) S.glow = g; else { S.m = MIST; S.glow = 3 + (noise(x * 3, y * 3, 140) > 0.55 ? 1 : 0); } });
  // (the swan of bronze, its wings up, its neck bent over the water; the stream out of its bill)
  const K = 1.5, Q = scaled(local(c + 0.18, p - 0.52, 0.92, 2.36, c + p + 0.3), K), flat = (u: number, z: number): number => swan(u - 0.04, z);
  Q((u, w, z) => { const d = flat(u, z), fat = u < 0.14 && z < 0.5 ? 0.2 : 0.07, core = Math.hypot(mx(0, d + fat), w * (z < 0.45 ? 0.8 : 1)) - fat, wings = mx(ab(ab(w) - 0.15 - 0.3 * mx(0, z - 0.2)) - 0.03, mx(flat(mn(u, 0.1), z), u - 0.16, 0.16 - z)); return mn(core, wings, mx(Math.hypot(u, w) - 0.22, z - 0.08, -0.3 - z)) * 0.7; }, (u, w, z) => (u > 0.44 && z > 0.72 ? OAK : z < 0.06 ? ASHLAR : GOLD), [-0.72, -0.4, -0.12, 0.7, 0.4, 1.0], (_x, _y, z) => { S.v = S.m === GOLD ? 0.7 + (cell(z, 0.12) < 0.014 ? -0.7 : 0) : 0.6; });
  const bx = 0.18 + 0.6 * K * Math.cos(2.36), bw = -0.52 + 0.6 * K * Math.sin(2.36), bz = 0.92 + 0.8 * K;
  put((u, w, z) => mx(ab(u - bx) - 0.03 - 0.03 * mx(0, 1.5 - z), ab(w - bw - 0.04 * (bz - z)) - 0.03, 0.8 - z, z - bz), GLIM, 0.9, [bx - 0.09, bw - 0.05, 0.78, bx + 0.09, bw + 0.14, bz], (_x, _y, z) => { S.glow = Math.floor(frac(z * 1.9) * 9); }, true);
  for (const [u, w] of [[-0.78, 0.05], [-0.38, 0.38], [0.52, 0.3], [0.86, -0.12], [0.2, 0.55]]) {
    put((a, b, z) => mn(mx(Math.hypot(a - u, b - w) - 0.12 - (z - 0.82) * 0.3, z - 0.88, 0.8 - z), mx(oct(a - u, b - w, 0.045), z - 0.99, 0.85 - z)), LINEN, 0.6 + u * 0.3 + w, [u - 0.16, w - 0.16, 0.79, u + 0.16, w + 0.16, 1.0], () => { S.v = 1.6; }, true);
    flame(c + u, p + w, 0.98, c + p + 0.75 + u * 0.3 + w, 0, 1.5);
  }
  // (and the two of bronze on either side of the gold door, their necks bent to it)
  for (const s of [-1, 1]) { const x = 49.5 + s * 2.95, y = 43.62, z0 = s < 0 ? 1.5 : 1.52, q = scaled(local(x, y, z0, s < 0 ? 0.6 : 2.2, x + y + 0.8), 1.25);
    q((u, w, z) => mn(mx(Math.hypot(u * 0.62, w, (z - 0.24) * 1.15) - 0.21, 0.03 - z), capsule(u, w, z, [0.26, 0, 0.3], [0.44, 0, 0.62], 0.1, 0.06), capsule(u, w, z, [0.44, 0, 0.62], [0.3, 0, 0.88], 0.06, 0.05), capsule(u, w, z, [0.3, 0, 0.88], [0.42, 0, 1.0], 0.05, 0.05), capsule(u, w, z, [0.42, 0, 1.0], [0.6, 0, 0.9], 0.052, 0.014), mx(ab(ab(w) - 0.2 - (0.2 - u) * 0.12) - 0.03, Math.hypot((u + 0.08) * 0.6, z - 0.42) - 0.24 - 0.02 * Math.sin(u * 30), 0.1 - z), mx(ab(u) - 0.42, ab(w) - 0.24, z - 0.04, -z)) * 0.8, GOLD, [-0.5, -0.3, 0, 0.68, 0.3, 1.08], () => { S.v = 0.5; }); }
  A.lamp(c, p + 0.55, 1.5, 7.5, 1.6, { dark: true, where: apart, fall: 3 });
}
let NICHE = { x: 0, y: 0, r: 0 };
/** The inside of the fountain's niche: small stones of blue and gold, thicker toward the top. */
export function mosaic(x: number, y: number, z: number): boolean {
  if (!NICHE.r || y > NICHE.y - 0.02 || y < NICHE.y - 1.2 || ab(x - NICHE.x) > NICHE.r || z < 0.28 || z > 4) return false;
  const a = Math.atan2(y - NICHE.y, x - NICHE.x) * 1.35, i = Math.floor(a / 0.075), j = Math.floor(z / 0.075), h = h2(i, j, 141), up = (z - 0.9) / 2.9, seam = cell(a, 0.075) > 0.029 || cell(z, 0.075) > 0.029;
  const w = z - 1.05 - 0.13 * Math.sin(a * 4.2), wave = w < 0.75 && cell(w, 0.25) < 0.045;
  S.m = wave ? LINEN : star(cell(a, 0.62) * (frac(a / 0.62) > 0.5 ? 1 : -1), (frac(z / 0.62) - 0.5) * 0.62, 0.17) < 0 && z > 2 ? GOLD : h < up * 0.35 ? GOLD : h < 0.7 ? ROYAL : GREEN; S.v = (seam ? -0.7 : 0.3) + (h2(i, j, 142) - 0.5) * 1.1 + (S.m === GOLD ? 0.7 : 0); return true;
}
/** (the sphere of heaven's middle, where its lamp burns) */
const SKY = { x: 70.1, y: 44.55, z: STEP + 2.05, r: 1.42 };
function navigator(): void {
  // THE RINGS OF HEAVEN, as wide as two men are long, the lamp in the middle of them where the world should be: their shadows go round the whole room, over a kingdom he will not see again
  const { x: X, y: Y, z: Z, r: R } = SKY, tilt = 0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
  // (rings: the normal each turns about, how wide, how thick)
  const rings: [number[], number, number, number][] = [[[0, 0, 1], R, 0.075, 0.03], [[1, 0, 0], R - 0.06, 0.05, 0.03], [[0, 1, 0], R - 0.06, 0.05, 0.03], [[0.38, 0.2, 0.9], R - 0.17, 0.15, 0.022], [[0, 0, 1], (R - 0.12) * 0.8, 0.04, 0.025]];
  const D = [0, 0, 0, 0, (R - 0.12) * 0.55];
  A.add({ f: (x, y, z) => { const a = x - X, b = y - Y, c = z - Z, v = b * ct - c * st, w = b * st + c * ct; let d = 9; rings.forEach(([n, r, wide, thin], i) => { const l = Math.hypot(n[0], n[1], n[2]), h = (a * n[0] + v * n[1] + w * n[2]) / l - D[i], q = Math.sqrt(mx(0, a * a + v * v + w * w - (h + D[i]) ** 2)); d = mn(d, mx(ab(h) - wide, ab(q - r) - thin)); if (i === 4) d = mn(d, mx(ab(h + 2 * D[4]) - wide, ab(q - r) - thin)); });
      d = mn(d, mx(Math.hypot(a, v) - 0.022, ab(w) - R - 0.24), Math.hypot(a, v, ab(w) - R - 0.22) - 0.07); for (const [t, r, m] of [[0.7, 0.72, 0.1], [3.4, 0.95, 0.075], [5.0, 0.52, 0.06]]) d = mn(d, Math.hypot(a - Math.cos(t) * r, v - Math.sin(t) * r, w) - m); return d * 0.9; }, m: GOLD, stand: true, clear: true, d: X + Y + 0.6, box: [X - R - 0.1, Y - R - 0.15, Z - R - 0.3, X + R + 0.1, Y + R + 0.15, Z + R + 0.3],
    paint: (x, y, z) => { const a = x - X, b = y - Y, c = z - Z, v = b * ct - c * st, w = b * st + c * ct, q = Math.hypot(a, b, c); S.v = 0.9; if (q > R - 0.21 && q < R - 0.1) { S.m = ROYAL; const t = Math.atan2(v, a); S.v = 0.7; if (star((cell(t, 0.5236) * (frac(t / 0.5236) > 0.5 ? 1 : -1)) * 1.25, (a * 0.38 + v * 0.2 + w * 0.9) / 0.997, 0.13) < 0) (S.m = GOLD), (S.v = 1.8); } else if (q > R - 0.02 && cell(Math.atan2(v, a), 0.13) < 0.02) S.v = -0.6; } });
  // (what holds it: a round foot of green marble, a turned post, four arms up to the ring)
  local(X, Y, STEP, 0, X + Y + 0.1)((u, w, z) => { const r = Math.hypot(u, w), a = cell(Math.atan2(w, u), 1.5708); void a; let e = mn(mx(r - 0.72, z - 0.13, -z), mx(r - 0.58, z - 0.24, -z), mx(r - 0.13 - 0.05 * Math.cos(z * 19), z - 0.62, 0.2 - z)); const m = Math.atan2(w, u), k = (Math.round((m - 0.785) / 1.5708) * 1.5708 + 0.785), p = u * Math.cos(k) + w * Math.sin(k), q = -u * Math.sin(k) + w * Math.cos(k); e = mn(e, mx(ab(Math.hypot(p, z - 2.05) - R - 0.1) - 0.05, ab(q) - 0.045, z - 2.05, p - 9)); return e * 0.85; }, (_u, _w, z) => (z < 0.24 ? GREEN : OAK), [-1.62, -1.62, 0, 1.62, 1.62, 2.1], () => { S.v = 0.6; });
  A.add({ f: (x, y, z) => Math.hypot(x - X, y - Y, z - Z) - 0.17, m: HONEY, stand: true, clear: true, lampSafe: true, d: X + Y + 0.62, box: [X - 0.18, Y - 0.18, Z - 0.18, X + 0.18, Y + 0.18, Z + 0.18], paint: () => { S.glow = 8; } });
  A.lamp(X, Y, Z, 13, 2.5, { dark: true, where: apart, fall: 8 });
  // his heaven on the walls: night blue, the stars he steered by, the lines from one to the next; a frame round it
  const heaven = (u: number, z: number, e: number, s: number): boolean => { if (e < 0.05 || (e > 0.17 && e < 0.21)) { S.m = GOLD; S.v = 0.5; return true; } S.m = ROYAL; S.v = e < 0.17 ? 0.5 : -0.75 + (noise(u * 0.8, z * 0.9, s) - 0.5) * 0.7; if (e < 0.21) return true;
    const c = 0.92, i0 = Math.floor(u / c), j0 = Math.floor(z / c), P = (i: number, j: number): [number, number, number] => [(i + 0.2 + 0.6 * h2(i, j, s)) * c, (j + 0.2 + 0.6 * h2(i, j, s + 1)) * c, h2(i, j, s + 2)];
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const [a, b, k] = P(i, j); if (star(u - a, z - b, 0.07 + 0.13 * k * k) < 0) { S.m = GOLD; S.v = 1.6; return true; } if (k > 0.45) { const [p, q] = k > 0.72 ? P(i + 1, j) : P(i, j + 1), l = (p - a) ** 2 + (q - b) ** 2, t = mn(0.88, mx(0.12, ((u - a) * (p - a) + (z - b) * (q - b)) / l)); if (Math.hypot(u - a - (p - a) * t, z - b - (q - b) * t) < 0.016) { S.m = PLATE; S.v = 0; return true; } } }
    return true; };
  dress('y', 43, 65.2, 74.8, STEP + 0.5, 4.75, (u, z, e) => heaven(u, z, e, 143)); dress('x', 62, 51.1, 53.9, STEP + 0.4, 4.7, (u, z, e) => heaven(u, z, e, 146));
  // his charts, rolled, in a great rack of holes; the small globe; a ship of his, no longer than an arm
  const T = A.onFace('y', 43); A.add({ f: T((u, w, z) => { const a = cell(u - 66.9, 0.36), b = cell(z - STEP - 0.22, 0.36); return mx(ab(u - 66.9) - 1.12, ab(w - 0.3) - 0.3, z - STEP - 1.68, STEP - z, -mx(mx(a, b) - 0.15, 0.06 - w)); }), m: OAK, stand: true, d: 110, box: A.faceBox('y', 43, 65.76, 0, STEP, 68.04, 0.62, STEP + 1.7), paint: () => { S.v = 0.7; } });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const s = h2(i, j, 147); if (s < 0.18) continue; const u0 = 66.0 + i * 0.36, z = STEP + 0.4 + j * 0.36, l = 0.62 + 0.24 * h2(i, j, 148); A.add({ f: T((u, w, h) => mx(Math.hypot(u - u0, h - z + 0.05) - 0.085, ab(w - l / 2 - 0.05) - l / 2)), m: LINEN, stand: true, d: 110.1 + i * 0.01, box: A.faceBox('y', 43, u0 - 0.1, 0.05, z - 0.15, u0 + 0.1, l + 0.06, z + 0.05), paint: (_x, y, _z, _a, ny) => { S.v = ny > 0.7 ? 0.9 : 1.3; void y; if (ny < 0.7 && s > 0.6 && ab(y - 43 - l + 0.12) < 0.03) (S.m = ROYAL), (S.v = 0.6); } }); }
  local(66.6, 43.35, STEP + 1.7, 0, 110.2)((u, w, z) => { const h = z - 0.2; return mn(mx(ab(w) - 0.12 * Math.sqrt(mx(0, 1 - (u / 0.6) ** 2)), h - 0.04 - u * u * 0.4, -0.16 + u * u * 0.2 - h), mx(ab(u - 0.05) - 0.018, ab(w) - 0.018, h - 0.75, -h), mx(ab(u - 0.12 - 0.12 * Math.cos((h - 0.4) * 4)) - 0.018, ab(w) - 0.24, ab(h - 0.4) - 0.26), mx(ab(ab(u) - 0.35) - 0.03, ab(w) - 0.05, z - 0.08, -z)) * 0.8; }, (_u, _w, z) => (z > 0.28 ? LINEN : OAK), [-0.65, -0.28, 0, 0.65, 0.28, 1.0], () => { S.v = 1; });
  globe(73.4, 44.6, STEP, 1); chair(72.2, 45.3, STEP, 2.6, MOSS);
}
/** A globe of the world, as far as it was known, in a stand of three legs. */
function globe(X: number, Y: number, Z: number, k: number): void {
  scaled(local(X, Y, Z, 0.3, X + Y), k)((u, w, z) => { const h = z - 0.86; let e = mn(Math.hypot(u, w, h) - 0.4, mx(ab(Math.hypot(u, w) - 0.47) - 0.05, ab(h) - 0.03), mx(ab(Math.hypot(u, h) - 0.44) - 0.02, ab(w) - 0.03)); for (let i = 0; i < 3; i++) { const t = i * 2.0944; e = mn(e, capsule(u, w, z, [Math.cos(t) * 0.46, Math.sin(t) * 0.46, 0.84], [Math.cos(t) * 0.3, Math.sin(t) * 0.3, 0], 0.045, 0.035)); } return e * 0.9; }, (u, w, z) => { const h = z - 0.86, q = Math.hypot(u, w, h); return q > 0.415 ? (z > 0.8 ? GOLD : OAK) : noise(Math.atan2(w, u) * 2.2 + 9, h * 5 + 9, 149) > 0.52 ? LINEN : GREEN; }, [-0.55, -0.55, 0, 0.55, 0.55, 1.34], () => { S.v = 0.6; });
}
function lastTerrace(): void {
  // THE TERRACE OVER THE SEA: HIS CHAIR, larger than any man needs, turned to the water, his cloak still over it; before it the rail is broken, there where he stood and threw it
  const rail = (face: 'x' | 'y', p: number, a: number, b: number): void => { for (let u0 = a; u0 < b; u0++) { if (face === 'y' && (u0 === 47 || u0 === 48 || u0 === 49)) continue; const T = A.onFace(face, p); A.add({ f: T((u, w, z) => { const v = cell(u - u0, 0.25), h = z - STEP; return mn(mx(ab(u - u0 - 0.5) - 0.5, ab(w) - 0.1, ab(h - 0.62) - 0.05), mx(ab(u - u0 - 0.5) - 0.5, ab(w) - 0.1, h - 0.1, -h), mx(ab(u - u0 - 0.5) - 0.5, Math.hypot(w, v) - 0.055 - 0.022 * Math.cos((h - 0.3) * 12), h - 0.6, -h)) * 0.85; }), m: LINEN, stand: true, d: p + u0 + 0.5, box: A.faceBox(face, p, u0, -0.11, STEP, u0 + 1, 0.11, STEP + 0.68), paint: () => { S.v = 0.5; } }); } };
  rail('y', 5.3, 45, 52); rail('x', 42.3, 8, 17);
  for (const [x, y] of [[45.2, 5.3], [51.8, 5.3], [42.3, 8.2], [42.3, 12.5], [42.3, 16.8], [46.9, 5.3], [50.1, 5.3]]) A.add({ f: (a, b, z) => { const u = a - x, w = b - y, h = z - STEP; return mn(mx(oct(u, w, 0.17), h - 0.82, -h), mx(oct(u, w, 0.22), ab(h - 0.8) - 0.05), mx(Math.hypot(u, w, h - 1.05) - 0.19)) * 0.9; }, m: ASHLAR, stand: true, d: x + y + 0.02, box: [x - 0.24, y - 0.24, STEP, x + 0.24, y + 0.24, STEP + 1.25], paint: () => { S.v = 0.6; } });
  // (what is left of the rail in the gap: three stumps, a length of it lying in)
  for (const [x, k] of [[47.35, 0.36], [48.1, 0.16], [49.55, 0.27]]) A.add({ f: (a, b, z) => mx(Math.hypot(a - x, b - 5.3) - 0.075, z - STEP - k - 0.1 * (a - x) * 5, STEP - z), m: LINEN, stand: true, d: x + 5.3, box: [x - 0.1, 5.2, STEP, x + 0.1, 5.4, STEP + k + 0.08], paint: () => { S.v = 0.7; } });
  local(47.2, 6.25, STEP, 0.5, 53.6)((u, w, z) => mn(mx(ab(u) - 0.55, ab(w) - 0.1, ab(z - 0.09) - 0.06), mx(Math.hypot(u + 0.75, w - 0.2, z - 0.09) - 0.09), mx(ab(w - 0.22) - 0.05, Math.hypot(z - 0.06, u * 0.2) - 0.05)), LINEN, [-0.9, -0.2, 0, 0.6, 0.35, 0.18], () => { S.v = 0.7; });
  const X = 48.75, Y = 7.15, k = 1.55, q = scaled(local(X, Y, STEP, -1.5, X + Y + 0.2), k);
  q((u, w, z) => { const hi = 1.42 - w * w * 1.3; return mn(mx(ab(ab(u) - 0.27) - 0.05, ab(ab(w) - 0.28) - 0.05, z - 0.44, -z), mx(ab(u) - 0.33, ab(w) - 0.34, ab(z - 0.42) - 0.05), mx(ab(u + 0.29) - 0.04, ab(w) - 0.32, z - hi, 0.4 - z), mx(ab(ab(w) - 0.32) - 0.045, ab(u + 0.02) - 0.3, ab(z - 0.74) - 0.035), mx(ab(ab(w) - 0.32) - 0.04, ab(u - 0.24) - 0.045, ab(z - 0.58) - 0.16), Math.hypot(u + 0.29, ab(w) - 0.3, z - 1.36) - 0.07, mx(swan(w / 0.44, (z - 1.38) / 0.44) * 0.44, ab(u + 0.29) - 0.035)) * 0.9; }, (u, w, z) => (z > 1.37 || (u < -0.24 && ab(ab(w) - 0.27) < 0.05) || ab(z - 0.74) < 0.04 ? GOLD : OAK), [-0.4, -0.42, 0, 0.36, 0.42, 1.85], () => { S.v = 0.8; });
  // (the cloak: over the back and the one arm, down the steps of stone behind it)
  q((u, w, z) => { const f = 0.022 * Math.sin(w * 30) + 0.02 * Math.sin(w * 13 + z * 4), hi = 1.45 - w * w * 1.2, drop = mx(ab(u + 0.38 + mx(0, 0.5 - z) * 0.35 + f) - 0.028, ab(w - 0.04) - 0.3 - mx(0, 1 - z) * 0.14, z - hi, 0.03 - z), over = mx(ab(Math.hypot(u + 0.31, mx(0, z - hi + 0.05)) - 0.09) - 0.028, ab(w - 0.04) - 0.3, hi - 0.1 - z), train = mx(z - 0.05 - 0.03 * Math.sin(u * 14 + w * 6) - f, -z, ab(u + 0.72) - 0.34, ab(w - 0.04) - 0.42 - 0.05 * Math.sin(u * 9)); return mn(drop, over, train) * 0.55; }, (u, w, z) => (ab(ab(w - 0.04) - 0.29 - mx(0, 1 - z) * 0.13) < 0.035 || (u < -0.98 && z < 0.12) ? GOLD : ROYAL), [-1.12, -0.6, 0, -0.18, 0.62, 1.62], () => { S.v = 1; });
  // (a table no higher than its arm, a jug that has fallen over)
  local(50.4, 7.0, STEP, 0.3, 57.5)((u, w, z) => mn(mx(Math.hypot(u, w) - 0.34, ab(z - 0.62) - 0.04), mx(Math.hypot(u, w) - 0.06 - 0.03 * Math.cos(z * 17), z - 0.6, -z), mx(Math.hypot(u, w) - 0.24 + z * 0.8, z - 0.14, -z), mx(Math.hypot(w - 0.05, z - 0.76) - 0.1 + ab(u + 0.03) * 0.18, ab(u) - 0.22)), (_u, _w, z) => (z > 0.67 ? PLATE : OAK), [-0.36, -0.36, 0, 0.36, 0.36, 0.9], () => { S.v = 1; });
}
/** WHAT THIS ROOM HAS WHERE THE GAME'S OWN DRESSER SETS SOMETHING COMMON (keep_things.ts): laid here, or left out; false: as everywhere. A closed tile stays a tile with something on it. */
export function ownThing(what: string, x: number, y: number, v: number): boolean {
  const id = roomAt(x, y), rack = /rack$/.test(what), torch = what === 'a torch in its sconce';
  if (torch) return (id === 6 && x < 50) || id === 5 || id === 11 || id === 10 || id === 12 || id === 9 || id === 13 || id === 1 || (id === 4 && y < 66) || (id === 2 && x > 25);
  if (what === 'a royal banner') return id === 4 || id === 2 || id === 9 || id === 12 || (id === 6 && x < 50);
  if (what === 'an arrow slit') return id === 0 && x < 36 && y < 130;
  if (what === 'barracks bunks') { for (const s of [-0.48, 0.48]) (v === 1 ? cask(x, y + s, 0.52, 0.42, 0.44, 'x', true, x + s) : cask(x + s, y, 0.52, 0.42, 0.44, 'y', true, x + s)); A.add({ f: (a, b, z) => mx(ab(a - x) - (v === 1 ? 0.32 : 0.9), ab(b - y) - (v === 1 ? 0.9 : 0.32), z - 0.12, -z), m: OAK, stand: true, d: x + y - 0.3, box: [x - 0.92, y - 0.92, 0, x + 0.92, y + 0.92, 0.13] }); return true; }
  if (id === 11 && rack) { coffer(x, y, 0, x > 34 ? 2.6 : 1.45, 0.95, h2(Math.round(x), 3) < 0.6); return true; }
  if (id === 11 && what === "an armourer's anvil") { coffer(x, y, 0, 0.8, 1.05, true); local(x - 0.05, y + 0.1, 0, 0, x + y - 0.2)((u, w, z) => heap(u, w, z, 0.48, 0.2), GOLD, [-0.5, -0.5, 0, 0.5, 0.5, 0.25], coins); return true; }
  if (id === 13 && what === "an armourer's anvil") { globe(x, y, 0, 0.92); return true; }
  if (id === 13 && rack) { local(x, y, 0, v === 1 ? 0 : 1.5708, x + y)((u, w, z) => { const a = cell(w, 0.3), b = cell(z - 0.12, 0.3); return mx(ab(u) - 0.22, ab(w) - 0.46, z - 1.02, -z, -mx(mx(a, b) - 0.125, -0.1 - u)); }, OAK, [-0.24, -0.48, 0, 0.24, 0.48, 1.04], () => { S.v = 0.7; }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (h2(i, j, Math.round(x)) > 0.2) local(x, y, 0, v === 1 ? 0 : 1.5708, x + y + 0.05)((u, w, z) => mx(Math.hypot(w - (i - 1) * 0.3, z - 0.24 - j * 0.3) - 0.08, ab(u - 0.1) - 0.24), LINEN, [-0.2, -0.45, 0.1, 0.36, 0.45, 1], () => { S.v = 1; }); return true; }
  return false;
}

/** THE FAR WALLS THAT COME AND GO: each its mark (solid/world.ts `tag`), and where he stands when it is not there: in a room it would hide. */
export const GOES: number[][] = [[3, 30, 0, 57, 19.4], [4, 20, 32, 39, 45], [6, 30, 41, 62, 54.6], [6, 30, 41, 50.4, 72], [7, 20, 41, 38.8, 63.6], [8, 20, 30, 39.5, 45]];
/** THE ROOMS, all of them; called once the walls stand, before the place is sealed. */
export function layRooms(all: Room[]): void {
  rooms = all; paints = [];
  court(); gateway(); watch(); belfry(); fathers(); armoury(); fountain(); chamber(); cellar(); treasury(); kitchen(); navigator(); lastTerrace();
}
