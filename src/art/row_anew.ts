// THE CELL ROW'S INSIDE ANEW: the prison's row under the yards of floor 2 (behind PRISON_ANEW), in the yards' own colours (yard_anew.ts), made
// with the same tool. From outside it is one roofed house (yard_anew.ts `ofRow`); while he is inside, this is drawn in its place
// (godot/scripts/row_anew.gd). Every tile, door and piece stands where the map and cell_row.gd have it.
//   THE LIGHT: the same moon, come round to its windows: it falls through barred windows high in the outer wall (the near one, cut low so that
//     the eye sees in: only its light tells of them), through the barred windows at the rooms' left ends, and through gratings of the yard above.
//   THE CUT: walls toward the eye are cut off low, their heads dark; the far ones stand whole, with the vault's ribs broken off above them.
import * as A from './solid/world';
import { faceBox as ubox, isFloor, kindAt as at, onFace as uw } from './solid/world';
import type { Layout, Skin } from './solid/world';
import { capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { opening } from './solid/openings';
import type { Laid, Mover } from './king_tomb';
import { BONE, CLOTH, COBBLE, FIRE, IRON, MIST, MOSS, SLATE, STONE, STRAW, TORCH, WATER, WOOD, area, cresset, day, lantern, noYard, otherSkin, planks, put, rowGate, skeleton, stoneSkin, stuffs, toned, torch, turn } from './yard_anew';

import { ROOM, board, bunk, corner, stove, widerRoom } from './turnkey_room';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
type Rect = { x: number; y: number; w: number; h: number };
const mx = Math.max, mn = Math.min, ab = Math.abs;
const AX = 0.9, AY = -1.5, FULL = 2.6;
/** The turnkey's room, where it is laid wide (turnkey_room.ts). */
let his: Rect | null = null;
let front = 0; // (the line of the outer wall's inner face)
let inn: Uint8Array;
let lined: { face: 'x' | 'y'; p: number; u: number; z: number; n: number; s: number }[] = []; // (tallies scratched in a wall)
let straws: number[][] = [], outs: number[] = []; // (straw heaped; the middles of the ways out)

/** How high a wall stands: as high as it may without hiding a whole tile of floor behind it. */
function high(line: number, ends: number[][]): (k: number, i: number, j: number) => [number, boolean] {
  return (_k, i, j) => {
    let k = 1;
    for (; k < 8; k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
    // (the halls' back wall whole, over the necks of the cells too)
    if (j === line - 1 && ends.some(([a, b]) => i >= a && i < b)) return [2.4, false];
    const h = mn(FULL, (k - 0.1) / 1.225);
    return [h, k >= 5];
  };
}

/** A window with bars through the outer wall (its face on the line y = p), known by its light alone. */
function slab(c: number, p: number, half: number, z0: number, z1: number): void {
  const zOf = (Y: number): number => (Y - p) / AY, uOf = (X: number, z: number): number => X - AX * z - c;
  const hull = (X: number, Y: number): boolean => { const z = zOf(Y); return z > z0 && z < z1 + 0.25 && ab(uOf(X, z)) < half && z < z1 + 0.25 - 0.3 * (uOf(X, z) / half) ** 2; };
  A.open({ x0: c - half + AX * z0, x1: c + half + AX * (z1 + 0.3), y0: p + AY * (z1 + 0.3), y1: p + AY * z0, hull, f: (X, Y) => {
    if (!hull(X, Y)) return false;
    const z = zOf(Y), u = uOf(X, z), g = (2 * half) / 5;
    return ab(((u / g + 40.5) % 1) - 0.5) * g > 0.07 && mn(ab(z - z0 - (z1 - z0) * 0.36), ab(z - z0 - (z1 - z0) * 0.72)) > 0.055;
  } });
}
/** The same in a wall at a room's left end (its face on x = p): seen, a true hole with true bars. */
function endWindow(p: number, c: number, half: number, z0: number, z1: number): void {
  const V = uw('x', p), m = (z0 + z1) / 2, h = (z1 - z0) / 2;
  A.carve(V((u, w, z) => mx(ab(u - c) - half, ab(w + 0.5) - 0.8, z0 - z, z - z1 + 0.35 * ((u - c) / half) ** 2)), ubox('x', p, c - half, -1.3, z0, c + half, 0.3, z1));
  put(V((u, w, z) => mn(mx(ab(u - c) - half - 0.11, w - 0.12 + mx(0, z - z0) * 0.6, -w - 0.05, ab(z - z0 + 0.05) - 0.055), mx(ab(ab(u - c) - half - 0.055) - 0.055, w - 0.07, -w - 0.05, ab(z - m) - h - 0.1), mx(ab(u - c) - half - 0.11, w - 0.09, -w - 0.05, ab(z - z1 - 0.07) - 0.07))), STONE, ubox('x', p, c - half - 0.2, 0, z0 - 0.15, c + half + 0.2, 0.17, z1 + 0.22), false);
  put(V((u, w, z) => mn(mx(oct(((u - c) / 0.21 + 40.5) % 1 * 0.21 - 0.105, w + 0.3, 0.025), ab(u - c) - half), mx(oct(w + 0.3, z - m, 0.024), ab(u - c) - half))), IRON, ubox('x', p, c - half, -0.36, z0, c + half, -0.24, z1), false);
  const inside = (X: number, Y: number): boolean => { const z = (X - p) / AX, u = Y - AY * z - c; return z > z0 && z < z1 && ab(u) < half; };
  A.open({ x0: p + AX * z0, x1: p + AX * z1, y0: c - half + AY * z1, y1: c + half + AY * z0, hull: inside, f: inside });
}
/** A grating of the yard above, in the vault over (x, y) of the floor where its light falls. */
const grating = (x: number, y: number, r: number, s: number): void => A.open(opening(x, y, r, 'grate', s));

/** A niche barred off in a wall along x: a cell a man can neither stand nor lie in. */
function niche(p: number, c: number, half: number, s: number): void {
  const V = uw('y', p), sp = 1.02, r = half;
  A.carve(V((u, w, z) => mx(ab(u - c) - half, -w - 1.35, z > sp ? Math.hypot((u - c) * 0.72, z - sp) - r * 0.72 : -1)), ubox('y', p, c - half, -1.36, 0, c + half, 0.2, sp + r));
  // (its arch, and the sill the bars stand in)
  put(V((u, w, z) => mx(ab((z > sp ? Math.hypot((u - c) * 0.72, z - sp) - r * 0.72 : (ab(u - c) - r) * 0.72) - 0.07) - 0.07, w - 0.08, -w - 0.12)), STONE, ubox('y', p, c - half - 0.34, 0, 0, c + half + 0.34, 0.1, sp + r * 0.72 + 0.24), true, c + p + 0.02);
  put(V((u, w, z) => mx(ab(u - c) - half, ab(w + 0.12) - 0.13, z - 0.09)), STONE, ubox('y', p, c - half, -0.26, 0, c + half, 0.01, 0.1), true, c + p + 0.02);
  const bent = Math.floor(h2(s, 3) * 3) - 1;
  put(V((u, w, z) => {
    const n = Math.round((u - c) / 0.2), k = n === bent ? 0.05 * Math.sin(z * 2.6) : 0;
    if (z > sp && Math.hypot((u - c) * 0.72, z - sp) > r * 0.72 + 0.02) return 0.1;
    return mn(mx(oct(u - c - n * 0.2 - k, w + 0.12, 0.025), ab(u - c) - half), mx(ab(u - c) - half, ab(w + 0.12) - 0.035, ab(z - 1.04) - 0.028), mx(ab(u - c - 0.1) - 0.09, ab(w + 0.07) - 0.06, ab(z - 0.68) - 0.07));
  }), IRON, ubox('y', p, c - half, -0.22, 0.1, c + half, 0.02, sp + r * 0.75), true, c + p + 0.03);
  const what = Math.floor(h2(s, 5) * 4);
  const X = c - 0.1, Y = p - 0.95;
  if (what === 0 || what === 3) put((x, y, z) => skeleton(x - X, y - Y, z, 0), BONE, [X - 0.3, Y - 0.3, 0, X + 0.3, Y + 0.45, 0.72], true, c + p - 1.2);
  if (what === 1) heap(c, p - 0.85, 0.45, 0.4, 0.3, c + p - 1.2);
  if (what === 2) { lantern(c + 0.1, p - 0.7); pot(c + 0.1, p - 0.75, c + p - 1.1); }
  for (const q of [-0.28]) put(V((u, w, z) => chain(u, w, z, [c + q, -1.3, 1.5], [c + q + 0.08, -1.22, 0.7], 0.05)), IRON, ubox('y', p, c + q - 0.1, -1.35, 0.6, c + q + 0.2, -1.15, 1.56), true, c + p - 1.3);
  if (what !== 2) bowl(c + 0.3, p - 0.5);
}
/** A torch at a wall along x (it burns higher than the yards': there is no moon by it). */
const flare = (X: number, Y: number, z: number): void => { torch(X, Y, z, 'y'); A.lamp(X, Y + 0.45, z + 0.3, 4.6, 0.95, { dark: true }); };
/** A pilaster at a wall, and the rib of the vault that sprang from it, broken off. */
function rib(face: 'x' | 'y', p: number, c: number, s: number, h: number): void {
  const V = uw(face, p), out = 0.55 + 0.5 * h2(s, 7), d = face === 'y' ? c + p + 0.05 : c + p + 0.05;
  put(V((u, w, z) => {
    const a = ab(u - c);
    let q = mx(a - 0.15, w - 0.16, -w - 0.1, z - 1.6);
    q = mn(q, mx(a - 0.2, w - 0.23 + mx(0, z - 0.2) * 0.5, -w - 0.1, z - 0.28), mx(a - 0.2 + mx(0, 1.72 - z) * 0.5, w - 0.24 + mx(0, 1.72 - z) * 0.6, -w - 0.1, ab(z - 1.64) - 0.09));
    // (the rib: it bows out from the wall as it rises, and ends in broken stones)
    const t = mx(0, z - 1.7), bow = 0.12 + t * t * 0.62;
    return mn(q, mx(a - 0.105, ab(w - bow) - 0.11 - (h - z > 0.7 ? 0 : 0.02), 1.66 - z, z - h - 0.28 + (w - 0.3) * (h2(s, 8) - 0.3), w - out) * 0.72);
  }), STONE, ubox(face, p, c - 0.22, 0, 0, c + 0.22, 1.1, h + 0.35), true, d);
}
/** Straw heaped (rx, ry), and scattered about it. */
function heap(X: number, Y: number, rx: number, ry: number, h: number, d = X + Y): void {
  put((x, y, z) => (Math.hypot((x - X) / rx, (y - Y) / ry, (z / h) * 0.9) - 1 + (noise(x * 6, y * 6, 5) - 0.5) * 0.4) * mn(rx, ry, h) * 0.7, STRAW, [X - rx * 1.2, Y - ry * 1.2, 0, X + rx * 1.2, Y + ry * 1.2, h * 1.2], h > 0.2, d);
  straws.push([X, Y, mx(rx, ry) * 2.1]);
}
function bowl(X: number, Y: number): void {
  put((x, y, z) => { const r = Math.hypot(x - X, y - Y); return mx(r - 0.09 - z * 0.45, z - 0.12, -mx(r - 0.05 - z * 0.45, 0.04 - z)) * 0.8; }, WOOD, [X - 0.16, Y - 0.16, 0, X + 0.16, Y + 0.16, 0.12], false);
}
function shoe(X: number, Y: number, a: number): void {
  const c = Math.cos(a), q = Math.sin(a);
  put((x, y, z) => { const u = (x - X) * c + (y - Y) * q, w = -(x - X) * q + (y - Y) * c; return mn(mx(ab(u) - 0.17, ab(w) - 0.065 - u * 0.1, z - 0.05), mx(ab(u - 0.06) - 0.1, ab(w) - 0.065, z - 0.13 + mx(0, u) * 0.4), mx(ab(u + 0.11) - 0.06, ab(w) - 0.06, z - 0.2, -mx(ab(u + 0.11) - 0.035, ab(w) - 0.035, 0.08 - z))); }, (_x, _y, z) => (z < 0.03 ? WOOD : CLOTH), [X - 0.2, Y - 0.2, 0, X + 0.2, Y + 0.2, 0.2], false);
}
/** An ember pot: clay on three feet, what glows in it seen from above. */
function pot(X: number, Y: number, d = X + Y): void {
  put((x, y, z) => { const a = x - X, b = y - Y, r = Math.hypot(a, b); return mx(r - 0.2 - 0.09 * Math.sin(mx(0, z) * 7), z - 0.36, -mx(r - 0.17, 0.24 - z), (z < 0.07 ? 0.12 - r : -1)) * 0.8; }, (x, y, z) => (Math.hypot(x - X, y - Y) < 0.185 && z < 0.31 && z > 0.2 ? FIRE : IRON), [X - 0.32, Y - 0.32, 0, X + 0.32, Y + 0.32, 0.36], true, d);
  A.lamp(X, Y, 0.62, 3.1, 1.15, { dark: true });
}
function pail(X: number, Y: number): void {
  put((x, y, z) => mn(mx(oct(x - X, y - Y, 0.15 + 0.05 * z), z - 0.32, -mx(oct(x - X, y - Y, 0.13), 0.1 - z)), mx(ab(Math.hypot(x - X, z - 0.3) - 0.2) - 0.015, ab(y - Y) - 0.02, 0.3 - z)), (x, y, z) => (ab(ab(z - 0.16) - 0.1) < 0.025 || z > 0.33 ? IRON : WOOD), [X - 0.24, Y - 0.24, 0, X + 0.24, Y + 0.24, 0.52], true);
}
/** A sack of straw on boards, a blanket thrown back from it. */
function pallet(X: number, Y: number, s: number): void {
  put((x, y, z) => mn(mx(ab(x - X) - 0.92, ab(y - Y) - 0.42, ab(z - 0.12) - 0.05 + planks(0.16)(y)), mx(ab(ab(x - X) - 0.75) - 0.08, ab(y - Y) - 0.42, z - 0.08)), WOOD, [X - 0.95, Y - 0.45, 0, X + 0.95, Y + 0.45, 0.18], true, X + Y);
  put((x, y, z) => mx(ab(x - X + 0.03) - 0.85, ab(y - Y) - 0.36, ab(z - 0.24) - 0.08 + 0.05 * (((x - X) / 0.85) ** 4 + ((y - Y) / 0.36) ** 4) + 0.05 * noise(x * 3, y * 3, s)) * 0.8, STRAW, [X - 0.9, Y - 0.4, 0.14, X + 0.85, Y + 0.4, 0.36], true, X + Y + 0.01);
  put((x, y, z) => { const u = x - X - 0.35, w = y - Y; return mx(ab(u) - 0.5 + 0.14 * noise(w * 5, s, 3), ab(w) - 0.42, ab(z - 0.33 - 0.05 * Math.sin(u * 8 + w * 5) * 0.6 + mx(0, ab(w) - 0.34) * 2.2) - 0.03) * 0.6; }, CLOTH, [X - 0.2, Y - 0.46, 0.1, X + 0.88, Y + 0.46, 0.43], true, X + Y + 0.02);
}
/** A chain from a ring in the wall down over the floor to a shackle: worn bright by hands. */
function shackled(face: 'x' | 'y', p: number, c: number, s: number): void {
  const V = uw(face, p), e = [c + 0.75 * (h2(s, 1) - 0.4), 1.15 + 0.4 * h2(s, 2), 0.05];
  put(V((u, w, z) => mn(mx(ab(Math.hypot(u - c, z - 1.12) - 0.1) - 0.028, ab(w - 0.05) - 0.04), mx(ab(u - c) - 0.06, ab(w - 0.02) - 0.03, ab(z - 1.24) - 0.06), chain(u, w, z, [c, 0.09, 1.02], [c + 0.05, 0.2, 0.06], 0.055), chain(u, w, z, [c + 0.05, 0.2, 0.05], e, 0.055), mx(ab(Math.hypot(u - e[0] - 0.13, w - e[1]) - 0.13) - 0.035, z - 0.09))), IRON, ubox(face, p, c - 0.65, 0, 0, c + 0.85, 1.75, 1.32), false);
}
function bench(X: number, Y: number, over: boolean): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return over ? mn(mx(ab(a) - 0.85, ab(b + 0.12) - 0.045, ab(z - 0.18) - 0.17), mx(ab(ab(a) - 0.62) - 0.05, ab(b - 0.1) - 0.2, ab(z - 0.18) - 0.13)) : mn(mx(ab(a) - 0.88, ab(b) - 0.18, ab(z - 0.4) - 0.05), mx(ab(ab(a) - 0.65) - 0.05, ab(b) - 0.17 - (0.4 - z) * 0.1, z - 0.4)); }, WOOD, [X - 0.9, Y - 0.35, 0, X + 0.9, Y + 0.35, 0.47], true, X + Y);
}
function stool(X: number, Y: number, over: boolean): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return over ? mn(mx(ab(b) - 0.04, oct(a, z - 0.19, 0.19)), mx(ab(ab(a) - 0.1) - 0.03, b - 0.4, -b, ab(ab(z - 0.19) - 0.1) - 0.03)) : mn(mx(oct(a, b, 0.2), ab(z - 0.42) - 0.045), mx(ab(ab(a) - 0.12) - 0.03, ab(ab(b) - 0.12) - 0.03, z - 0.4)); }, WOOD, [X - 0.24, Y - 0.24, 0, X + 0.24, Y + 0.44, 0.48], true, X + Y);
}
/** A lantern standing at (X, Y, z): four posts of iron round a flame. */
function light(X: number, Y: number, z0: number, d: number, k = 1): void {
  put((x, y, z) => { const a = ab(x - X), b = ab(y - Y), t = z - z0; return mn(mx(a - 0.1, b - 0.1, ab(t - 0.02) - 0.03), mx(ab(a - 0.085) - 0.018, ab(b - 0.085) - 0.018, ab(t - 0.15) - 0.13), mx(oct(a, b, 0.14 - mx(0, t - 0.28) * 0.8), 0.27 - t, t - 0.4), mx(ab(Math.hypot(x - X, t - 0.46) - 0.07) - 0.014, b - 0.016), mx(a - 0.05, b - 0.05, ab(t - 0.13) - 0.08)); }, (x, y, z) => (ab(x - X) < 0.06 && ab(y - Y) < 0.06 && z - z0 < 0.24 && z - z0 > 0.04 ? FIRE : IRON), [X - 0.15, Y - 0.15, z0, X + 0.15, Y + 0.15, z0 + 0.56], true, d);
  A.lamp(X, Y, z0 + 0.45, 4.2, 1.25 * k, { dark: true });
}
/** THE GUARDS' TABLE: what they left when the row broke loose: a lantern, mugs, a loaf with a knife in it, a throw of bones. */
function table(X: number, Y: number): void {
  const d = X + Y;
  put((x, y, z) => mn(mx(ab(x - X) - 1.02, ab(y - Y) - 0.47, ab(z - 0.68) - 0.05 + planks(0.16)(y)), mx(ab(ab(x - X) - 0.86) - 0.07, ab(ab(y - Y) - 0.36) - 0.07, z - 0.66), mx(ab(x - X) - 0.86, ab(y - Y) - 0.04, ab(z - 0.2) - 0.05)), WOOD, [X - 1.05, Y - 0.5, 0, X + 1.05, Y + 0.5, 0.74], true, d);
  light(X - 0.45, Y - 0.12, 0.73, d + 0.03);
  for (const [a, b] of [[0.05, 0.22], [0.72, -0.2]]) put((x, y, z) => { const u = x - X - a, w = y - Y - b; return mn(mx(oct(u, w, 0.075), z - 0.92, 0.72 - z), mx(ab(Math.hypot(u - 0.09, z - 0.82) - 0.05) - 0.014, ab(w) - 0.02)); }, SLATE, [X + a - 0.1, Y + b - 0.1, 0.72, X + a + 0.18, Y + b + 0.1, 0.93], true, d + 0.04);
  put((x, y, z) => mn((Math.hypot((x - X - 0.38) * 0.7, y - Y - 0.02, (z - 0.74) * 1.1) - 0.13) * 0.8), STRAW, [X + 0.18, Y - 0.14, 0.72, X + 0.58, Y + 0.18, 0.88], true, d + 0.045);
  put((x, y, z) => mn(capsule(x, y, z, [X + 0.4, Y + 0.02, 0.84], [X + 0.5, Y + 0.02, 1.08], 0.016, 0.022)), IRON, [X + 0.36, Y - 0.03, 0.8, X + 0.54, Y + 0.07, 1.1], true, d + 0.046);
  for (let i = 0; i < 3; i++) { const a = X - 0.12 + 0.1 * i, b = Y + 0.28 - 0.09 * (i & 1); put((x, y, z) => mx(ab(x - a), ab(y - b), ab(z - 0.76)) - 0.03, BONE, [a - 0.04, b - 0.04, 0.72, a + 0.04, b + 0.04, 0.8], true, d + 0.05); }
}
/** The turnkey's high desk: a slope with a great book shut on it, a candle of its own. */
function desk(X: number, Y: number): void {
  const d = X + Y;
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.46, ab(b) - 0.36, z - 0.92 + (b + 0.36) * 0.28, 0.7 - z), mx(ab(ab(a) - 0.4) - 0.05, ab(ab(b) - 0.3) - 0.05, z - 0.75), mx(ab(a) - 0.42, ab(b) - 0.3, ab(z - 0.25) - 0.04)); }, WOOD, [X - 0.48, Y - 0.38, 0, X + 0.48, Y + 0.38, 0.95], true, d);
  put((x, y, z) => { const a = x - X + 0.02, b = y - Y, t = z - 0.9 + (b + 0.36) * 0.28; return mx(ab(a) - 0.27, ab(b - 0.02) - 0.2, ab(t - 0.05) - 0.06) * 0.95; }, (x, _y) => (ab(ab(x - X + 0.02) - 0.18) < 0.03 ? IRON : CLOTH), [X - 0.3, Y - 0.22, 0.7, X + 0.26, Y + 0.26, 1.05], true, d + 0.01);
  light(X + 0.36, Y - 0.24, 0.92, d + 0.02, 0.8);
}
/** His board of pegs: every cell's key on it, and one peg empty. */
function pegs(p: number, c: number): void {
  const V = uw('y', p), d = c + p + 0.1;
  put(V((u, w, z) => mx(ab(u - c) - 0.62, ab(w - 0.05) - 0.05, ab(z - 1.45) - 0.42) + planks(0.2)(z)), WOOD, ubox('y', p, c - 0.63, 0, 1.02, c + 0.63, 0.1, 1.88), true, d);
  put(V((u, w, z) => {
    let q = 9;
    for (let i = 0; i < 9; i++) {
      const a = c - 0.42 + (i % 5) * 0.21 + (i > 4 ? 0.1 : 0), b = i > 4 ? 1.36 : 1.76;
      q = mn(q, mx(oct(u - a, z - b, 0.022), w - 0.2));
      if (i !== 6) q = mn(q, mx(ab(Math.hypot(u - a, z - b + 0.05) - 0.055) - 0.017, ab(w - 0.14) - 0.02), mx(ab(u - a) - 0.016, ab(z - b + 0.2) - 0.1, ab(w - 0.14) - 0.018), mx(u - a - 0.07, a - u, ab(z - b + 0.27) - 0.03, ab(w - 0.14) - 0.018));
    }
    return q;
  }), IRON, ubox('y', p, c - 0.55, 0.05, 0.95, c + 0.6, 0.21, 1.84), true, d + 0.01);
}
/** The guards' rack: three pikes and an axe standing in it. */
function rack(p: number, c: number): void {
  const V = uw('y', p), d = c + p + 0.2;
  put(V((u, w, z) => mn(mx(ab(u - c) - 0.95, ab(w - 0.2) - 0.08, mn(ab(z - 0.35), ab(z - 1.35)) - 0.06), mx(ab(ab(u - c) - 0.9) - 0.06, ab(w - 0.16) - 0.12, z - 1.5), mx(oct(((u - c) / 0.42 + 40.5) % 1 * 0.42 - 0.21, w - 0.2, 0.028), ab(u - c) - 0.7, z - 2.0))), WOOD, ubox('y', p, c - 0.98, 0, 0, c + 0.98, 0.3, 2.02), true, d);
  put(V((u, w, z) => { let q = 9; for (const [k, a] of [[0, 0], [1, 1], [2, 0]]) { const e = u - c - (k - 1) * 0.42; q = mn(q, a ? mx(e - 0.26, -0.05 - e, ab(z - 1.85) - 0.09 - mx(0, e) * 0.5, ab(w - 0.2) - 0.03) : mx(ab(e) - 0.06 + mx(0, z - 2.0) * 0.22, 1.95 - z, z - 2.3, ab(w - 0.2) - 0.03)); } return q; }), IRON, ubox('y', p, c - 0.55, 0.14, 1.6, c + 0.55, 0.26, 2.3), true, d + 0.01);
}
/** His colours on the wall: oxblood, an axe's head on it. */
function cloth(p: number, c0: number): void {
  const V = uw('y', p);
  for (const c of [c0 - 0.42, c0 + 0.42]) put(V((u, w, z) => { const g = u - c, tear = 1.05 + 0.18 * noise(u * 9, p, 3) + (h2(Math.floor(u * 13), p, 4) < 0.3 ? 0.18 : 0); return mx(ab(g) - 0.32, ab(w - 0.11 - 0.03 * Math.sin(g * 14 + z * 2)) - 0.022, z - 2.15, tear - z) * 0.72; }), (x, _y, z) => { const g = (x - c) * 1.45, q = (z - 1.66) * 1.45; return ab(g + 0.16) < 0.055 && q > -0.62 && q < 0.5 ? IRON : g > -0.11 && g < 0.27 && ab(q - 0.2) < 0.1 + ((g + 0.11) / 0.38) ** 2 * 0.22 ? BONE : CLOTH; }, ubox('y', p, c - 0.34, 0, 1.02, c + 0.34, 0.18, 2.17), true, c + p + 0.1);
}

/** A cell's door: oak below, bars above, bound in iron; it turns out into the hall and lies back against the wall. `t`: degrees; `up`: shaken. */
function cellDoor(k: number[], t: number, up: number): Put[] {
  const a0 = (t * Math.PI) / 180, c = Math.cos(a0), s = Math.sin(a0), hx = k[0] + 0.06, hy = k[1] + 1.02;
  const to = (x: number, y: number): [number, number] => { const p = x - hx, q = y - hy; return [p * c + q * s, -p * s + q * c]; };
  const f = (a: number, b: number, z0: number): number => {
    const z = z0 - up, e = ab(a - 0.45) - 0.44;
    return mn(mx(e, ab(b) - 0.045 + planks(0.15)(a), ab(z - 0.41) - 0.39), mx(e, ab(b) - 0.05, ab(z - 1.38) - 0.05), mx(ab(e + 0.035) - 0.035, ab(b) - 0.05, ab(z - 0.735) - 0.695), mx(e, ab(b) - 0.065, mn(ab(z - 0.15), ab(z - 0.76)) - 0.038),
      mx(oct((((a - 0.45) / 0.13 + 40.5) % 1) * 0.13 - 0.065, b, 0.019), e, ab(z - 1.07) - 0.3), mx(ab(Math.hypot(a - 0.76, z - 0.55) - 0.055) - 0.017, ab(b) - 0.095));
  };
  const m = (x: number, y: number, z0: number): number => { const [a, b] = to(x, y), z = z0 - up; return z > 0.81 || ab(b) > 0.051 || mn(ab(z - 0.15), ab(z - 0.76)) < 0.039 || ab(ab(a - 0.45) - 0.405) < 0.037 ? IRON : WOOD; };
  // (shut it stands in the doorway; open, before the wall)
  return [{ f: (x, y, z) => { const [a, b] = to(x, y); return f(a, b, z); }, m, stand: true, d: k[0] + k[1] + (t > 90 ? 0.7 : 1.5), box: [hx - 1, hy - 0.2, 0, hx + 1, hy + 1, 1.48] }];
}
/** What a cell's door goes through: shut, three ways shaken, six moments of being flung open, open (row_anew.gd `cell_door`). */
export const DOOR: [number, number][] = [[0, 0], [2.5, 0.02], [0.8, 0.04], [3.5, 0], [70, 0.03], [178, 0], [160, 0], [172, 0], [168, 0], [174, 0], [173, 0]];

/** The arch of a way out, seen from within: the yard's cold light beyond it. */
function wayOut(c: number, Y: number): void {
  const r = 1.5, sp = 1.25;
  put((x, y, z) => mx(ab((z > sp ? Math.hypot(x - c, z - sp) : ab(x - c)) - r - 0.12) - 0.12, ab(y - Y + 0.25) - 0.25 - (ab(z - sp) < 0.06 ? 0.04 : 0)), STONE, [c - r - 0.36, Y - 0.56, 0, c + r + 0.36, Y + 0.06, sp + r + 0.36], true, c + Y - 0.1);
}

// --- what a dot is made of ---
function floorOf(px: number, py: number, i: number, j: number): void {
  if (py > front + 4) { // (the yard beyond the way out: its cobbles cold in the moon, lost in its mist a few steps on)
    const J = Math.floor(py / 0.26), a = px / 0.27 + (J & 1) * 0.5, I = Math.floor(a), fu = a - I, fv = py / 0.26 - J, m = outs.reduce((q, c) => mn(q, Math.hypot((px - c) * (px > c + 1.5 ? 1.9 : 0.85), py - front - 4)), 9);
    const far = m / 7.5 + (noise(px * 1.6, py * 1.6, 8) - 0.5) * 0.7;
    S.m = far > 0.86 ? MIST : COBBLE;
    S.v = toned(h2(I, J, 9)) - (mn(fu, fv, 1 - fu, 1 - fv) < 0.09 ? 0.9 : 0);
    S.lit = far > 0.86 ? (far > 1.0 ? 3 : 4) : mx(1, 7.2 - far * 5.6 + S.v);
    return;
  }
  // FLAGS, worn hollow where they walked, no two alike
  S.m = COBBLE;
  const row = Math.floor(py / 0.5), w2 = px + h2(row, 3, 62) * 0.5, pair = Math.floor(w2), two = h2(pair, row, 60) < 0.16, len = two ? 1 : 0.5, b = two ? pair * 2 : Math.floor(w2 * 2), fu = w2 - b * 0.5, fv = py - row * 0.5, s = h2(b, row, 63);
  let v = toned(s) * 1.1 + (noise(px * 0.5, py * 0.5, 64) - 0.5) * 0.9 - 0.15;
  const e = mn(fu, len - fu, fv, 0.5 - fv);
  if (e < 0.022) v -= 1.1; else if (fu < 0.055 || 0.5 - fv < 0.055) v += 0.45;
  if (s > 0.92 && ab(fu - len * 0.5 - (fv - 0.25) * 0.6 - 0.05 * Math.sin(fv * 30)) < 0.02) v -= 1.2; // (cracked across)
  if (e < 0.05 && noise(px * 0.9, py * 0.9, 65) > 0.72) { S.m = MOSS; v += 0.5; }
  const wet = noise(px * 0.35 + 3, py * 0.35, 66);
  if (wet > 0.6 && e >= 0.022) { S.gloss = 0.9; v -= 0.3; }
  // (a gutter down the middle of the halls, water lying in it)
  const g = ab(py - (front - 1.45));
  if (g < 0.2 && inn[j * A.W + i] === 2) {
    if (g < 0.12) { S.m = WATER; v = -0.6 + (noise(px * 2.2, 3, 67) > 0.62 ? 1.2 : 0); S.gloss = 1.4; } else v -= 0.9;
  }
  // STRAW, thick where somebody lay
  let k = noise(px * 0.5, py * 0.5, 68) * 0.55;
  for (const q of straws) k = mx(k, 0.95 - (Math.hypot(px - q[0], py - q[1]) / q[2]) * 0.7);
  if (k > 0.42) for (let n = 0; n < 4; n++) {
    const G = 0.26, I = Math.floor(px / G + n * 0.37), J = Math.floor(py / G + n * 0.61), a = h2(I, J, 32 + n) * 3.14, r = h2(I, J, 36 + n);
    if (r > (k - 0.4) * 2.4) continue;
    const u = px / G + n * 0.37 - I - 0.5, q = py / G + n * 0.61 - J - 0.5;
    if (ab(u * Math.sin(a) - q * Math.cos(a)) < 0.075 && ab(u * Math.cos(a) + q * Math.sin(a)) < 0.47) { S.m = STRAW; v = 0.1 + r; S.gloss = 0; }
  }
  // (his room: the moon stands in it through every grating, and no corner of its floor is black)
  if (his && px >= his.x) { S.lit = 5.3 + v * 0.5; v = v * 0.9 + 2.0; }
  S.v = v;
}
function stoneOf(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 1 && py > front + 4) { S.m = MIST; S.v = -3; S.lit = 3; return; }
  if (what === 2 && nz > 0.6) {
    // (where a wall is cut off: its core, dark, its two skins of stone a little lighter)
    S.m = STONE;
    let e = 1;
    for (const [a, b] of [[0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]]) if (at(Math.floor(px + a), Math.floor(py + b)) !== 2) e = 0;
    const g = h2(Math.floor(px * 3.1), Math.floor(py * 3.1), 71);
    S.v = e ? -2.3 + (g - 0.5) * 0.8 : -1.2 + (((px + py) * 1.7) % 1 < 0.06 ? -1 : 0);
    S.lit = e ? 1.7 + g * 0.6 : 3.1;
    // (his room's walls: a walk along their heads, flagged, the moon on it)
    if (his && px > his.x - 1.2 && py < front + 1.1) { const q = mn(((px * 1.6) % 1 + 1) % 1, ((py * 1.6) % 1 + 1) % 1); S.v = e ? (g - 0.5) * 0.7 - (q < 0.09 ? 1 : 0) : 0.8; S.lit = 4.1 + S.v; }
    return;
  }
  stoneSkin(px, py, pz, u, nx, ny, nz, what);
  if (Number.isNaN(u) || S.m === SLATE) return;
  // (the outer wall's outside: the moon full on it, less toward its foot)
  if (what !== 3 && py > front + 0.5 && ny > 0.5) { S.lit = mx(1, mn(6.4, 6.35 + S.v * 1.1 + mn(0, pz) * 1.5)); return; }
  if (his && what === 2 && px > his.x - 1.3) S.v += 0.75;
  // soot and dark gathered under the vault; damp at the foot
  if (what === 2 && pz > 1.7) S.v -= (pz - 1.7) * 0.9;
  for (const t of lined) {
    if (ab((t.face === 'y' ? py : px) - t.p) > 0.05) continue;
    const a = u - t.u, z = pz - t.z, R = Math.floor(-z / 0.26);
    if (a < 0 || z > 0 || R > 2) continue;
    // (plain strokes in fives, no two alike, none crossing another: crossed they read as letters)
    const n = Math.floor(a / 0.075), G = Math.floor(n / 6), q = -z - R * 0.26, long = 0.15 + 0.05 * h2(n, R, t.s + 1);
    if (R * 24 + n - G >= t.n || G > 3 || q > long || n % 6 === 5) continue;
    const f = a / 0.075 - n, lean = (h2(n, R, t.s) - 0.5) * 0.45;
    if (ab(f - 0.5 - lean * (q / 0.2 - 0.5)) < 0.2) { S.m = STONE; S.v = 2.3; }
  }
}
const skinOf = (): Skin => ({
  water: WATER, mist: MIST, floor: floorOf, stone: stoneOf, worked: [STONE, STONE], ripple: () => 0,
  other: (m, x, y, z, nz) => { otherSkin(m, x, y, z); if (m === IRON) { S.gloss = 0.4; S.v = 0.2 + 1.2 * (noise(x * 9 + y * 9, z * 9, 12) - 0.5); if (z > 0.13) S.lit = 5 + S.v; } if (m === STRAW) S.v += 0.2; if (nz > 0.9 && m === WOOD) S.v += 0.2; },
  head: (_c, _x, _y, z, p, h) => mx(p, z - h),
  foot: (k, x, y, z, nx) => { if (y > front + 4.1) return -1; const n = noise((x - y) * 0.55 + 7, z * 1.1, 91) * 0.7 + noise((x - y) * 1.7, z * 2.6, 92) * 0.3; return k > 0.2 + 0.3 * n ? -1 : k > 0.12 + 0.22 * n ? (nx > 0.5 ? 1 : k > 0.1 + 0.12 * n ? 3 : 4) : 9; },
  within: (x, y, z) => y > front + 4 || (y > front + 0.97 && z < 2.2) || (z < 2.28 && [[0, 0], [0.12, 0], [0, 0.12], [-0.12, 0], [0, -0.12], [0, 1.5]].some(([a, b]) => { const i = Math.floor(x + a), j = Math.floor(y + b); return i >= 0 && j >= 0 && i < A.W && j < A.H && inn[j * A.W + i] > 0; })),
  air: (x, y) => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && i < A.W && j < A.H && inn[j * A.W + i] > 0; },
});

/** The row of one laying, its roof off. */
export function layRow(layout0: Layout, name = ''): Laid {
  const layout = widerRoom(layout0, name);
  const cr = (layout as any).cellRow, [x0, y0, x1, y1] = cr.rect as number[], room = (id: number): Rect => layout.rooms.find((r) => r.id === id)!;
  const ha = room(cr.hallA), hb = room(cr.hallB), g = room(cr.guard), tk = room(cr.turnkey), cells = (cr.cells as { room: number; door: number[]; hall: string; what: string }[]).map((c) => ({ ...c, r: room(c.room) }));
  his = ROOM.rooms[name] ? tk : null;
  A.setLight(AX, AY, 5.3, -5.2);
  A.colours(stuffs(), TORCH, day);
  const w = layout.w, n = w * layout.h, L: Layout = { ...layout, tiles: new Array(n).fill(0), cut: new Array(n).fill(0), height: new Array(n).fill(0), stair: new Array(n).fill(0), rooms: [], doors: [], props: [], stairs: [] };
  front = ha.y + ha.h;
  const ways = cr.ways as number[][];
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (j < front) L.tiles[j * w + i] = layout.tiles[j * w + i];
  for (let i = x0; i <= x1; i++) if (layout.tiles[front * w + i]) L.tiles[front * w + i] = 2;
  for (const [a, b, c, d] of ways) {
    for (let j = b; j <= d; j++) for (let i = a - 1; i <= c + 1; i++) L.tiles[j * w + i] = i < a || i > c ? 2 : 1;
    // (and a little of the yard past it)
    for (let j = d + 1; j <= d + 9; j++) for (let i = a - 9; i <= c + 9; i++) if (j < layout.h && layout.tiles[j * w + i] === 1) L.tiles[j * w + i] = 1;
  }
  lined = []; straws = []; outs = ways.map((q) => (q[0] + q[2] + 1) / 2);
  A.begin(L, skinOf(), 2);
  noYard();
  A.begin(L, skinOf(), 2, undefined, high(ha.y, [[ha.x, ha.x + ha.w], [hb.x, hb.x + hb.w]]));
  inn = new Uint8Array(A.W * A.H);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (at(i, j) === 1) inn[j * A.W + i] = j >= ha.y && j < front && (i < g.x || i >= g.x + g.w) && i < tk.x ? 2 : 1;
  A.setTags(() => 0);

  // THE HALLS: at each door a pilaster either side; a barred niche to its right; a torch; the moon in slabs over the floor
  const Y = ha.y;
  cells.forEach((c, i) => {
    const d = c.door[0], hall = c.hall === 'a' ? ha : hb, last = hall.x + hall.w;
    rib('y', Y, d + 1.62, i * 7 + 1, 2.4);
    if (d - 1.55 > hall.x + 0.4) rib('y', Y, d - 1.55, i * 7 + 2, 2.4);
    flare(d - 1.55, Y + (d - 1.55 > hall.x + 0.4 ? 0.2 : 0), 1.72);
    if (d + 4.7 < last + 1) for (const e of [0, 1]) niche(Y, d + 2.88 + e * 1.24, 0.5, d + e * 31); // (two side by side, each as narrow as a man)
    // (the wall over the door, a stone lintel on two jambs)
    put(uw('y', Y)((u, q, z) => mn(mx(ab(u - d - 0.5) - 0.7, q - 0.12, -q - 0.1, ab(z - 1.6) - 0.12), mx(ab(ab(u - d - 0.5) - 0.58) - 0.085, q - 0.08, -q - 0.1, z - 1.48))), STONE, ubox('y', Y, d - 0.3, 0, 0, d + 1.3, 0.14, 1.73), true, d + Y + 0.05);
    A.carve((x, y, z) => mx(ab(x - d - 0.5) - 0.49, ab(y - Y + 0.5) - 0.7, z - 1.48), [d, Y - 1.2, 0, d + 1, Y + 0.2, 1.48]);
    lined.push({ face: 'y', p: Y, u: d - 0.95, z: 1.35, n: 9 + Math.floor(h2(d, 4) * 22), s: d });
  });
  // (outside the outer wall it is all moonlight)
  A.open({ x0: x0 - 2, x1: x1 + 4, y0: front + 1, y1: front + 9, f: () => true, hull: () => false });
  const slabs = (a: number, b: number, step: number): void => { const m = mx(1, Math.round((b - a) / step)); for (let i = 0; i < m; i++) { const c = a + ((i + 0.5) * (b - a)) / m - 1.4; if (!ways.some((q) => c > q[0] - 1.4 && c < q[2] + 2.4)) slab(c, front, 1.22, 0.75, 3.35); } };
  slabs(ha.x, ha.x + ha.w, 3.5); slabs(hb.x, hb.x + hb.w, 3.5);
  slabs(g.x, g.x + g.w, 4); slabs(tk.x, tk.x + tk.w, his ? 5 : 4);
  endWindow(ha.x, ha.y + 2.75, 0.95, 0.85, 2.2);
  if (g.y + 2 < ha.y) endWindow(g.x, g.y + 3, 0.85, 1.0, 2.3);
  if (!his) endWindow(tk.x, tk.y + 3, 0.85, 1.0, 2.3);
  grating(g.x + g.w * 0.72, g.y + 3.6, 2.3, 3); grating(g.x + g.w * 0.22, g.y + 3.6, 2.0, 5);
  if (his) { grating(tk.x + 4.6, tk.y + 4.6, 2.3, 7); grating(tk.x + 11.2, tk.y + 5.0, 2.3, 9); } else grating(tk.x + tk.w * 0.66, tk.y + 4.2, 2.0, 7);
  for (const [a, , c, d] of ways) {
    const m = (a + c + 1) / 2, P = d + 1, r = 1.5, sp = 1.25;
    wayOut(m, P);
    const f = (X: number, Q: number): boolean => { if (Q > P) return true; const z = (Q - P) / AY, u = ab(X - AX * z - m); return z < sp ? u < r : Math.hypot(u, z - sp) < r; };
    A.open({ x0: a - 12, y0: P - 3, x1: c + 14, y1: P + 12, f, hull: (X, Q) => Q <= P && f(X, Q) });
  }

  // THE CELLS
  cells.forEach((c, i) => {
    const { x, y, h } = c.r, s = c.door[0];
    lined.push({ face: 'y', p: y, u: x + 1.95 + (i % 2) * 0.3, z: 1.5, n: 14 + Math.floor(h2(s, 9) * 50), s });
    lined.push({ face: 'x', p: x, u: y + 0.6, z: 1.3, n: 5 + Math.floor(h2(s, 10) * 14), s: s + 1 });
    shackled('y', y, x + 1.5 + (i % 2), s);
    if (c.what === 'empty') {
      const X = x + 2.1, Q = y + 0.62;
      put((a, b, z) => skeleton(a - X, b - Q, z, 0), BONE, [X - 0.3, Q - 0.35, 0, X + 0.3, Q + 0.45, 0.72], true);
      heap(x + 1.1, y + 0.9, 0.75, 0.5, 0.26);
      if (c.hall === 'a') pot(x + 3.05, y + 1.3); else barrel(x + 3.8 - 0.3, y + 0.7 + 0.5 - 0.3);
      pail(x + 0.9, y + 2.2); shoe(x + 2.7, y + 2.1, 0.6); bowl(x + 1.7, y + 2.2);
    } else {
      pallet(x + 1.2, y + 0.5, s);
      straws.push([x + 1.3, y + 1.1, 1.8]);
      if (i % 2 === 0) { pail(x + 3.5, y + h - 0.9); shoe(x + 2.2, y + 1.7, 2.4 + i); } else { heap(x + 3.1, y + 0.8, 0.6, 0.45, 0.22); }
      bowl(x + 2.6 + 0.4 * h2(s, 4), y + 1.3);
      // (the moon through a grating of the yard above: every second one)
      if (i % 2 === 0) grating(x + 2.2, y + 0.85, 1.35, s);
    }
  });

  // THE GUARDS' ROOM
  const gx = g.x + (g.w - 9) / 2, gy = g.y;
  table(gx + 4, gy + 4); bench(gx + 4, gy + 2.9, false); bench(gx + 3.8, gy + 5.1, true);
  cresset(gx + 6, gy + 7); stool(gx + 7.5, gy + 3.5, false); stool(gx + 1.9, gy + 7.1, true); pail(gx + 1.1, gy + 8.1);
  const mid = g.x + Math.floor(g.w / 2) + 1;
  rack(gy, mid); flare(g.x + 1.5, gy, 1.75); flare(g.x + g.w - 1.5, gy, 1.75);
  cloth(gy, mid - 3); cloth(gy, mid + 3);
  for (const q of [-4.6, -1.6, 1.6, 4.6]) rib('y', gy, mid + q, Math.round(q * 3) + 40, FULL);
  shackled('y', gy, g.x + g.w - 3, 77);
  // THE TURNKEY'S
  // (wider now, and free in the middle: all that is his along its two far walls, turnkey_room.ts)
  if (his) {
    const X = tk.x, Q = tk.y;
    ROOM.bunks.forEach(([a, b], i) => bunk(X + a, Q + b, 31 + i * 7));
    stove(X + ROOM.stove[0], Q + ROOM.stove[1], Q);
    board(Q, X + ROOM.keys);
    desk(X + ROOM.desk[0], Q + ROOM.desk[1]);
    corner(X + 14.45, Q + 0.5);
    flare(X + 3.75, Q, 1.75); flare(X + 9.45, Q, 1.75);
    cloth(Q, X + 13.0);
    for (const q of [4.05, 9.15, 12.0]) rib('y', Q, X + q + (q > 9.1 && q < 9.2 ? 0.75 : 0), Math.round(q * 3) + 51, FULL);
  } else {
    desk(tk.x + 6.7, tk.y + 1.3); stool(tk.x + 8.1, tk.y + 2.2, false); cresset(tk.x + 5, tk.y + 6); barrel(tk.x + 9.9, tk.y + 7.9);
    pegs(tk.y, tk.x + 1.5); flare(tk.x + 2.65, tk.y, 1.75); flare(tk.x + 10.4, tk.y, 1.75);
    cloth(tk.y, tk.x + 4.6); rib('y', tk.y, tk.x + 3.5, 51, FULL); rib('y', tk.y, tk.x + 8.2, 52, FULL);
    shackled('y', tk.y, tk.x + 9.3, 78);
  }

  const movers: Mover[] = cells.map((c, i) => ({ kind: 'cell', i, x: c.door[0] + 0.5, y: c.door[1] + 1, steps: DOOR.map(([t, up]) => cellDoor(c.door, t, up)) }));
  movers.push({ kind: 'gate', i: 0, x: cr.gate.x + 1.5, y: cr.gate.y + 1, steps: Array.from({ length: 9 }, (_, k) => rowGate(cr.gate.x + 1.5, cr.gate.y + 1, (k / 8) * 2.6)) });
  A.seal();
  return { movers, more: { rect: [x0, y0, x1 - x0 + 1, front + 4 - y0], rows: A.rowsNow(), ...(his ? { his: [tk.x, tk.y, tk.w, tk.h] } : {}) } };
}
function barrel(X: number, Y: number): void {
  put((x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.74, -mx(oct(x - X, y - Y, 0.22), 0.7 - z)) * 0.9, (_x, _y, z) => (ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : WOOD), [X - 0.31, Y - 0.31, 0, X + 0.31, Y + 0.31, 0.74]);
}
