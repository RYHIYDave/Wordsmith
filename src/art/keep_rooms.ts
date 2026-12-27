// THE OTHER ROOMS OF THE CASTLE BY THE SEA (floor 19), each a thing of its own, on the way to the throne hall (keep_hall.ts): the court with its old tree and the boat; the gate; the
// loggia over the water; the wall walk with the bell; the hall of his fathers; the knights' hall; the armoury and its wooden horse; the feast's kitchen; the King's chamber, her
// portrait turned to the wall; the treasury; last the terrace from which he threw the goblet. What is set down here stands on the map's walls and terraces, never on a step of floor.
import * as A from './solid/world';
import { capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { gate } from './solid/openings';
import { cutOf, lancet, windowIn } from './keep_glass';
import type { Win } from './keep_glass';
import { candles, chair, course, farWall, hanging, local, scaled } from './keep_hall';
import type { Device } from './keep_hall';
import { AMBER, ASHLAR, FLAG, GOLD, GREEN, HONEY, IRON, LINEN, MOSS, OAK, PLATE, ROYAL, RUSSET, swan } from './keep_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const STEP = 0.36;

// --- which room, and what its floor is ---
type Room = { id: number; x: number; y: number; w: number; h: number };
let rooms: Room[] = [];
export function roomAt(x: number, y: number): number { let best = -1, bd = 3.2; for (const r of rooms) { const d = mx(r.x - x, x - r.x - r.w, r.y - y, y - r.y - r.h, 0); if (d < bd) (bd = d), (best = r.id); } return best; }
const COURTS: [number, number, number, number][] = [[31, 120, 48, 135], [19, 81, 31, 106.98], [42, 5, 52, 17]];
/** Where the sky is open: the court, the wall walk, the terrace at the end. */
export const openSky = (x: number, y: number): boolean => COURTS.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);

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
/** The ground of a room, over the common paving (`S` holds that: its joints and stones as they are): false where it stays so. */
export function roomFloor(px: number, py: number): void {
  const id = roomAt(px, py), v0 = S.v, big = (noise(Math.floor(px * 2) * 0.13, Math.floor(py * 2) * 0.13, 41) - 0.5) * 1.6;
  S.v = v0 + big * 0.7;
  if (id === 10) { S.m = OAK; S.v = boards(py, px, 0.24, 2.1, 42) + 0.6 + big * 0.7; return; }
  if (id === 12) { const c = 0.25, i = Math.floor(px / c), j = Math.floor(py / c), e = mn(px - i * c, py - j * c, i * c + c - px, j * c + c - py); const k = (i & 1) + (j & 1); S.m = k === 2 ? GREEN : k === 1 ? ASHLAR : LINEN; S.v = (h2(i, j, 47) - 0.5) * 0.5 + big * 0.5 + (k === 2 ? 0.3 : k === 1 ? 0.1 : -0.75) - (e < 0.014 ? 0.8 : 0); return; }
  if (id === 6) { const h = py + 0.1 * Math.sin(px * 2.6), n = Math.floor(h / 0.5), f = h / 0.5 - n; if (n % 4 === 0) (S.m = GREEN), (S.v = v0 * 0.6 + 0.35 + (f > 0.86 ? 0.5 : 0)); else if (n % 4 === 2) (S.m = ASHLAR), (S.v = v0 + 0.15 + big * 0.5); return; }
  if (id === 11 || id === 13) { const i = Math.floor(px), j = Math.floor(py), e = mn(px - i, py - j, i + 1 - px, j + 1 - py); if (id === 11) { S.m = (i + j) & 1 ? GREEN : FLAG; S.v = v0 * 0.7 + ((i + j) & 1 ? 0.3 : 0.1); } else { S.m = OAK; S.v = ((i + j) & 1 ? boards(px, py, 0.2, 1, 48) : boards(py, px, 0.2, 1, 49)) + 0.6 + big * 0.7 - (e < 0.02 ? 0.6 : 0); } return; }
  if (id === 4) { const a = ab(px - 27), n = Math.floor(py / 2) & 1; if (a > 1.7 && a < 2.05) (S.m = GREEN), (S.v = v0 * 0.6 + 0.25); else if (a < 1.7 && n) (S.m = ASHLAR), (S.v = v0 + 0.1 + big * 0.5); return; }
  if (id === 5) { const i = Math.floor(px * 2), j = Math.floor(py * 2), a = px * 2 - i, b = py * 2 - j, [u, w] = (i + j) & 1 ? [a, b] : [b, a], q = w < 0.5 ? 0 : 1, e = mn(u, 1 - u, (w - q * 0.5), (q + 1) * 0.5 - w) / 2; S.m = h2(i * 2 + q, j, 50) < 0.3 ? ASHLAR : FLAG; S.v = (h2(i * 2 + q, j, 64) - 0.5) * 0.7 + big * 0.9 - 0.1 - (e < 0.014 ? 0.9 : e < 0.04 ? -0.3 : 0); return; }
}

/** Where something of a room's own stands on its terrace, and nobody kneels. */
const TAKEN: [number, number, number][] = [[32.35, 125.6, 1.0], [45.1, 121.6, 2.4], [47.2, 122.4, 1], [38.5, 106.6, 2.2], [23.45, 50.3, 1.35], [23.5, 46.1, 0.8], [23.5, 52.4, 0.8], [23.5, 54.6, 0.8], [21.9, 61.5, 0.9], [23.3, 61.45, 0.9], [13.9, 66.2, 1.7], [6.1, 73.9, 1.7], [67.6, 43.8, 2.2], [70.7, 44.9, 1.1], [65.6, 45.5, 0.75], [69.75, 45.6, 0.7], [74.2, 44.9, 0.8]];
export const taken = (x: number, y: number): boolean => roomAt(x, y) === 8 || roomAt(x, y) === 12 || TAKEN.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);

// --- the walls' faces ---
type Paint = { face: 'x' | 'y'; p: number; a: number; b: number; z0: number; z1: number; what: 'sea' | 'timber' | 'plain' | 'panel'; s: number };
let paints: Paint[] = [];
/** Old painting on plaster, timber framing, oak panels: what is on the face of a wall instead of its bare courses. */
export function wallFace(face: 'x' | 'y', p: number, u: number, z: number): boolean {
  const was = S.v, on = faceOf(face, p, u, z);
  if (on && face === 'x') S.v += 1.1;
  if (!on && S.v !== was) return false;
  return on;
}
function faceOf(face: 'x' | 'y', p: number, u: number, z: number): boolean {
  for (const q of paints) {
    if (q.face !== face || ab(q.p - p) > 0.3 || u < q.a || u > q.b || z < q.z0 || z > q.z1) continue;
    const du = mn(u - q.a, q.b - u), dz = mn(z - q.z0, q.z1 - z);
    if (q.what === 'panel') { panel(u, z, q.z0, 0.52, 0.62); return true; }
    if (q.what === 'timber') {
      const n = Math.round((q.b - q.a) / 1.35), w = (q.b - q.a) / n, c = Math.floor((u - q.a) / w), fu = u - q.a - c * w, t = (z - q.z0) / (q.z1 - q.z0), mid = ab(z - (q.z0 + q.z1) / 2) < 0.075;
      const slant = c & 1 ? ab(fu / w - t) * w * 0.85 < 0.075 : ab(1 - fu / w - t) * w * 0.85 < 0.075;
      if (dz < 0.13 || mn(fu, w - fu) < 0.075 || mid || (slant && (c % 3 !== 1))) { S.m = OAK; S.v = 0.35 + (noise(u * 9, z * 9, 52) - 0.5) * 0.9; return true; }
      S.m = LINEN; S.v = -0.15 + (noise(u * 0.9, z * 0.9, 53) - 0.5) * 1.1 - (noise(u * 2.4, z * 2.4, 54) > 0.78 ? 0.6 : 0); return true;
    }
    // (the plaster has come off at its rim and in patches: the courses show)
    if (mn(du, dz) < 0.12 + 0.35 * noise(u * 1.7, z * 1.7, q.s) || noise(u * 1.1 + 9, z * 1.3, q.s + 1) > 0.8) { if (mn(du, dz) > 0.08 + 0.3 * noise(u * 1.7, z * 1.7, q.s)) S.v -= 0.4; return false; }
    S.m = LINEN; S.v = -0.1 + (noise(u * 0.8, z * 0.9, 55) - 0.5) * 0.7;
    if (q.what === 'plain') return true;
    // THE SEA VOYAGE, painted long ago: a ship under sail between two rocks, the sun going down
    const h = z - q.z0, U = u - (q.a + q.b) / 2, L = (q.b - q.a) / 2, frame = mn(du, dz);
    if (frame < 0.42 && frame > 0.34) { S.m = RUSSET; S.v = 0.3; return true; }
    const w = h + 0.08 * Math.sin(u * 3.2 + Math.floor(h / 0.24) * 2);
    const ship = ab(U + 0.2) < 0.85 && h > 0.86 + 0.2 * (U + 0.2) ** 2 && h < 1.12 + 0.25 * (U + 0.2) ** 2, sail = h > 1.26 && h < 2.2 && ab(U + 0.2) < 0.62 - 0.35 * ab(h - 1.7), mast = ab(U + 0.2) < 0.035 && h < 2.4 && h > 1;
    if (ship || mast) { S.m = OAK; S.v = 0.5 + (ab(((h * 7) % 1) - 0.5) < 0.15 ? -0.6 : 0); }
    else if (sail) { S.m = ab(((U * 2.4 + 20) % 1) - 0.5) < 0.25 ? RUSSET : LINEN; S.v = 0.8; }
    else if (w < 0.98) { S.m = Math.floor(w / 0.24) & 1 ? MOSS : ROYAL; S.v = 0.7 + (ab(((w / 0.24) % 1) - 0.1) < 0.12 ? 0.8 : 0); }
    else if (ab(U) > L * 0.62 && h < 1.0 + (ab(U) - L * 0.6) * 1.1) { S.m = MOSS; S.v = 0.2; }
    else if (Math.hypot(U - L * 0.42, h - 1.35) < 0.33) { S.m = GOLD; S.v = 0.9; }
    return true;
  }
  return false;
}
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

// --- what more than one room has ---
/** A window in a wall that is the map's own: cut into it, then set (keep_glass.ts). */
function win(w: Win, air = true): void {
  const T = A.onFace(w.face, w.p);
  A.carve(T((u, q, z) => mx(lancet(u - w.c, z, w.r, w.z0, w.z1), -q - 0.36)), A.faceBox(w.face, w.p, w.c - w.r - 0.1, -0.45, w.z0 - 0.1, w.c + w.r + 0.1, 0.25, w.z1 + 0.1));
  const i = w.face === 'y' ? Math.floor(w.c) : w.p - 1, j = w.face === 'y' ? w.p - 1 : Math.floor(w.c);
  windowIn(w, { stand: !A.isTall(i, j), d: w.c + w.p + 0.12, air });
}
const arms = (face: 'x' | 'y', p: number, c: number, top: number, low: number, half: number, dev: Device, field: [number, number], charge: number, split: 0 | 1 | 2): void => hanging(face, p, c, top, low, half, dev, field, charge, split, 0, p + c + 0.15);
/** A HEARTH in a wall: two carved posts, a hood that leans back into the wall, a bed of coals and two logs, and the fire. */
function hearth(face: 'x' | 'y', p: number, c: number, g: number, wide: number, high: number, tag = 0): void {
  const T = A.onFace(face, p), B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1), D = p + c, r = wide / 2, o = g + 1.12;
  A.carve(T((u, w, z) => mx(ab(u - c) - r + 0.1, -w - 0.62, z - o, g - z)), B(c - r, -0.65, g, c + r, 0.1, o));
  A.add({ f: T((u, w, z) => mn(mx(ab(ab(u - c) - r) - 0.13, w - 0.26, -w - 0.1, z - o, g - z), mx(ab(ab(u - c) - r) - 0.17, w - 0.31, -w - 0.1, ab(z - o + 0.1) - 0.1), mx(ab(ab(u - c) - r) - 0.17, w - 0.31, -w - 0.1, z - g - 0.14), mx(ab(u - c) - r - 0.2, w - 0.34, -w - 0.1, ab(z - o - 0.09) - 0.09), mx(ab(u - c) - r - 0.1 + mx(0, z - o) * 0.5, w - 0.3 + mx(0, z - o) * 0.42, -w - 0.1, z - o - high, o - z)) * 0.9), m: ASHLAR, stand: true, tag, d: D + 0.2, box: B(c - r - 0.25, -0.1, g, c + r + 0.25, 0.36, o + high),
    paint: (x, y, z) => { const u = (face === 'y' ? x : y) - c; S.v = z > o + 0.2 ? course(u + 9, z, face === 'y') : 0.45; if (z > o + 0.25 && swan(u / 0.7, (z - o - 0.28) / 0.7) < 0) { S.m = GOLD; S.v = 0.6; } } });
  A.add({ f: T((u, w, z) => mn(capsule(u - c, w, z - g, [-r * 0.6, -0.12, 0.13], [r * 0.55, -0.22, 0.16], 0.085, 0.075), capsule(u - c, w, z - g, [-r * 0.45, -0.34, 0.12], [r * 0.62, -0.1, 0.24], 0.075, 0.085)) + 0.012 * noise(u * 22, z * 22, 5)), m: OAK, stand: true, tag, d: D + 0.05, clear: true, lampSafe: true, box: B(c - r, -0.5, g, c + r, 0.1, g + 0.36), paint: () => { S.v = -0.4; } });
  // (tongues of fire, torn, no two as high; brightest at their foot)
  A.add({ f: T((u, w, z) => { const v = (u - c) / (r * 0.78), n = Math.floor((v + 1) * 3.5), f = ab((v + 1) * 3.5 - n - 0.5) * 2, top = (0.3 + 0.52 * h2(n, Math.round(c * 7), 71)) * (1 - 0.5 * v * v); return mx(ab(v) - 1, ab(w + 0.2) - 0.05, g + 0.1 - z, z - g - 0.1 - top * mx(0.12, 1 - f * f * 0.9)) * 0.45; }), m: AMBER, stand: true, tag, d: D + 0.1, clear: true, lampSafe: true, box: B(c - r * 0.8, -0.27, g + 0.1, c + r * 0.8, -0.13, g + 0.95), paint: (_x, _y, z) => { const t = (z - g - 0.1) / 0.75; S.m = t < 0.42 ? HONEY : AMBER; S.glow = t < 0.2 ? 8 : t < 0.42 ? 6 : t < 0.7 ? 5 : 3; } });
  const [X, Y] = face === 'y' ? [c, p + 0.35] : [p + 0.35, c];
  A.lamp(X, Y, g + 0.5, 4.6, 1.25, { dark: true, fall: 1.9 });
  // (and three flames that move, godot's own)
  for (const [u, k] of [[-0.3, 0.5], [0.02, 0.85], [0.32, 0.5]]) { const [a, b] = face === 'y' ? [c + u, p - 0.08] : [p - 0.08, c + u]; A.lamp(a, b, g + 0.16, 0.5, k); }
}
/** ONE OF HIS FATHERS, in stone, on a corbel or a plinth: a long robe in folds, his hands on his sword, a beard, a crown. */
function father(X: number, Y: number, Z: number, look: number, s: number, k = 1): void {
  const put = scaled(local(X, Y, Z, look, X + Y), k), tall = 1.52 + 0.1 * h2(s, 1), beard = 0.1 + 0.16 * h2(s, 2);
  put((u, w, z) => {
    const a = Math.atan2(w, u + 0.02), t = z / 1.15, fold = 0.022 * Math.sin(a * 9 + s) * mx(0, 1 - t) + 0.012 * Math.sin(a * 5 + z * 3), R = Math.hypot(u * 1.18, w);
    let d = mx(R - (0.3 - 0.1 * t + (z > 0.92 ? 0.05 * Math.sin(((z - 0.92) / 0.3) * 3.14) : 0)) - fold, z - 1.24, -z);
    d = mn(d, capsule(u, ab(w), z, [0, 0.2, 1.16], [0.12, 0.25, 0.9], 0.085, 0.07), capsule(u, ab(w), z, [0.12, 0.25, 0.9], [0.25, 0.03, 0.86], 0.065, 0.05), mx(Math.hypot(u, w) - 0.24 + mx(0, z - 1.16) * 1.5, ab(z - 1.18) - 0.09));
    d = mn(d, mx(Math.hypot((u - 0.02) * 0.95, w * 1.12, (z - tall + 0.17) * 0.8) - 0.125), mx(ab(u - 0.09) - 0.05 - mx(0, z - tall + 0.3) * 0.1, ab(w) - 0.075, ab(z - tall + 0.27 + beard / 2) - 0.06 - beard / 2), mx(ab(Math.hypot(u - 0.01, w) - 0.125) - 0.02, tall - 0.12 - z, z - tall - 0.02 - (ab(((a / 6.2832) * 6 + 6.5) % 1 - 0.5) > 0.3 ? 0.07 : 0)));
    return mn(d, mx(ab(w) - 0.045, ab(u - 0.28) - 0.016, z - 0.84, -z), mx(ab(w) - 0.14, ab(u - 0.28) - 0.025, ab(z - 0.86) - 0.025), Math.hypot(u - 0.28, w, z - 0.99) - 0.04, mx(oct(u, w, 0.34), z + 0.001, -0.22 - z)) * 0.72;
  }, LINEN, [-0.4, -0.4, -0.22, 0.42, 0.4, tall + 0.14], () => { S.v = 0.35; });
}

// --- room by room ---
function court(): void {
  // THE OLD TREE in the corner over the wall, its leaves turning, and its long shadow over the cobbles
  const X = 32.35, Y = 125.6, L: [number[], number[], number, number][] = [[[0, 0, 0.2], [0.16, 0.1, 1.5], 0.27, 0.2], [[0.16, 0.1, 1.5], [-0.35, 0.5, 2.8], 0.17, 0.11], [[0.16, 0.1, 1.5], [0.75, 0.2, 2.7], 0.16, 0.1], [[-0.35, 0.5, 2.8], [-0.9, 0.9, 3.7], 0.1, 0.05], [[0.75, 0.2, 2.7], [1.35, -0.1, 3.4], 0.09, 0.05], [[0.75, 0.2, 2.7], [0.6, 0.9, 3.7], 0.08, 0.05], [[-0.35, 0.5, 2.8], [0.1, -0.2, 3.9], 0.08, 0.04]];
  A.add({ f: (x, y, z) => { let d = 9; const a = x - X, b = y - Y; for (const [p, q, r0, r1] of L) d = mn(d, capsule(a, b, z, p, q, r0, r1)); const an = Math.atan2(b, a); for (let i = 0; i < 5; i++) { const t = i * 1.257 + 0.4; d = mn(d, capsule(a, b, z, [0, 0, 0.7], [Math.cos(t) * 0.55, Math.sin(t) * 0.55, 0.36], 0.13, 0.05)); } return (d + 0.02 * Math.sin(an * 7 + z * 3)) * 0.8; }, m: OAK, stand: true, d: X + Y, box: [X - 1.2, Y - 0.7, 0.3, X + 1.5, Y + 1.1, 4], paint: (x, y, z) => { S.v = 0.3 + (noise((x - y) * 11, z * 2, 72) - 0.5) * 1.3; } });
  const C: [number, number, number, number][] = [[-0.9, 1.0, 4.0, 0.85], [0.1, 0.1, 4.5, 1.0], [1.2, -0.2, 3.8, 0.85], [0.6, 1.1, 4.0, 0.8], [-0.7, -0.2, 3.7, 0.7], [0.2, 0.7, 4.9, 0.7]];
  A.add({ f: (x, y, z) => { let d = 9; for (const [a, b, c, r] of C) d = mn(d, Math.hypot(x - X - a, y - Y - b, (z - c) * 1.25) - r); if (d > 0.5) return d - 0.3; const n = noise(x * 5.2 + z * 3, y * 5.2 - z * 2, 73), m = noise(x * 9 - z * 5, y * 9 + z * 6, 74); return (d + 0.36 * n + 0.16 * m - 0.12 + (n > 0.72 ? 0.3 : 0)) * 0.42; }, m: RUSSET, stand: true, d: X + Y + 0.3, box: [X - 1.9, Y - 1.4, 2.7, X + 2.2, Y + 2.1, 5.8],
    paint: (x, y, z) => { const i = Math.floor((x - y) * 11), j = Math.floor(z * 11 + (x + y) * 5), s = h2(i, j, 75), h = (z - 3.6) * 0.5; S.m = s < 0.38 ? GOLD : s < 0.72 ? RUSSET : MOSS; S.v = 0.5 + h + (h2(i, j, 76) - 0.5) * 1.6; } });
  // THE BOAT brought up out of the sea, keel up on two trestles; its oars; the nets hung on the wall to dry
  const bx = 45.1, by = 121.6, z0 = STEP + 0.45;
  A.add({ f: (x, y, z) => { const u = (x - bx) / 1.55, w = (y - by), h = z - z0, half = 0.46 * Math.sqrt(mx(0, 1 - u * u * 0.98)) * mx(0, 1 - h * h * 2.6), sk = mx(ab(w) - half, h - 0.6 + 0.12 * u * u, -h, ab(u) - 1); return mn(sk, mx(ab(w) - 0.03, ab(u) - 0.99, h - 0.68 + 0.12 * u * u, -h + 0.3)) * 0.6; }, m: OAK, stand: true, d: bx + by, box: [bx - 1.6, by - 0.52, z0, bx + 1.6, by + 0.52, z0 + 0.72], paint: (_x, _y, z) => { const c = ((z - z0) / 0.13) % 1; S.m = z - z0 < 0.13 ? ROYAL : OAK; S.v = 0.8 + (c < 0.16 ? -1.2 : c > 0.8 ? 0.4 : 0); } });
  for (const e of [-0.85, 0.85]) A.add({ f: (x, y, z) => mn(mx(ab(x - bx - e) - 0.05, ab(y - by) - 0.5, ab(z - z0 + 0.05) - 0.05), mx(ab(x - bx - e) - 0.045, ab(ab(y - by) - 0.36 - (z0 - z) * 0.25) - 0.045, z - z0, STEP - z)), m: OAK, stand: true, d: bx + e + by + 0.1, box: [bx + e - 0.1, by - 0.55, STEP, bx + e + 0.1, by + 0.55, z0] });
  A.add({ f: (x, y, z) => { let d = 9; for (const k of [0, 1]) { const a = [43.15 + k * 0.22, 120.55, STEP + 1.75], b = [43.3 + k * 0.3, 121.2, STEP]; d = mn(d, capsule(x, y, z, a, b, 0.03, 0.03), mx(ab(x - a[0]) - 0.085, ab(y - a[1] - 0.06) - 0.03, ab(z - a[2] + 0.1) - 0.24)); } return d; }, m: OAK, stand: true, d: 164.4, box: [42.95, 120.4, STEP, 43.75, 121.3, STEP + 1.95], paint: () => { S.v = 0.9; } });
  A.add({ f: (x, y, z) => { const u = x - 46.6, low = 1.0 + 0.25 * Math.cos(u * 3), p = ab(((u + z) * 5.5 + 40) % 1 - 0.5), q = ab(((u - z) * 5.5 + 40) % 1 - 0.5); return mx(ab(y - 120.12 - 0.05 * Math.sin(u * 7)) - 0.018, ab(u) - 1.1, z - 2.05 + 0.18 * Math.cos(u * 2.85), low - z, mn(0.5 - p, 0.5 - q) - 0.09) * 0.4; }, m: OAK, stand: true, d: 166.8, clear: true, box: [45.45, 120.02, 0.7, 47.75, 120.24, 2.3], paint: () => { S.v = 1; } });
  // (fish baskets, one in another, and a coil of rope)
  for (const [x, y, k] of [[47.35, 122.3, 1], [46.95, 122.6, 0.8]]) A.add({ f: (a, b, z) => { const R = Math.hypot(a - x, b - y), h = z - STEP; return mx(ab(R - 0.2 * k - h * 0.22) - 0.03, h - 0.42 * k, -h) * 0.9; }, m: GOLD, stand: true, d: x + y, box: [x - 0.34, y - 0.34, STEP, x + 0.34, y + 0.34, STEP + 0.44], paint: (a, b, z) => { const n = Math.floor(z * 16), t = Math.floor(Math.atan2(b - y, a - x) * 5); S.v = (n + t) & 1 ? 0.6 : -0.7; } });
}
function gateway(): void {
  win({ face: 'y', p: 105, c: 38.2, r: 1.2, z0: STEP + 1.5, z1: 6.0, lights: 2, pic: 'tower', s: 21 });
  // THE GREAT WINDLASS that lifts the gate: a drum between two frames, its wheel of spokes, the chain up into the wall
  const X = 38.5, Y = 106.6, Z = STEP;
  A.add({ f: (x, y, z) => { const u = x - X, w = y - Y, h = z - Z; return mn(mx(ab(ab(u) - 0.95) - 0.07, ab(ab(w) - 0.34 + h * 0.28) - 0.055, h - 1.2, -h), mx(ab(ab(u) - 0.95) - 0.08, ab(w) - 0.1, ab(h - 1.05) - 0.13), mx(Math.hypot(w, h - 1.05) - 0.17, ab(u) - 0.86), mx(ab(u) - 1.05, ab(ab(w) - 0.36) - 0.05, h - 0.1, -h)); }, m: OAK, stand: true, d: X + Y, box: [X - 1.1, Y - 0.45, Z, X + 1.1, Y + 0.45, Z + 1.25], paint: () => { S.v = 0.5; } });
  A.add({ f: (x, y, z) => { const u = x - X, w = y - Y, h = z - Z - 1.05, R = Math.hypot(w, h), a = ((Math.atan2(h, w) / 6.2832) * 8 + 8) % 1; const wheel = mx(mn(ab(R - 0.52) - 0.035, mx(ab(a - 0.5) * R * 0.78 - 0.026, R - 0.7)), ab(u - 1.12) - 0.035), rope = mx(ab(R - 0.19) - 0.025, ab(u) - 0.5, ab(((u / 0.09 + 40) % 1) - 0.5) * 0.09 - 0.032); return mn(wheel, rope); }, m: IRON, stand: true, d: X + Y + 0.6, box: [X - 0.55, Y - 0.72, Z + 0.3, X + 1.2, Y + 0.72, Z + 1.8], paint: () => { S.v = 0.9; } });
  for (const e of [-0.28, 0.28]) A.add({ f: (x, y, z) => chain(x, y, z, [X + e, Y - 0.12, Z + 1.2], [X + e, 105.2, 5.6], 0.05), m: IRON, stand: true, clear: true, d: X + Y - 0.4, box: [X + e - 0.1, 105.1, Z + 1.1, X + e + 0.1, Y, 5.7], paint: () => { S.v = 0.8; } });
  // the shields of those who have gone out, one row on the wall beside the way
  ([[115, 'tower'], [116.6, 'fish'], [118.3, 'oak']] as [number, Device][]).forEach(([c, dev], i) => arms('x', 33, c, i ? 2.2 + i * 0.4 : 1.42, i ? 1.0 : 0.6, 0.42, dev, [[MOSS, ROYAL], [ROYAL, ROYAL], [RUSSET, ROYAL]][i] as [number, number], [LINEN, GOLD, GOLD][i], i as 0 | 1 | 2));
}
function loggia(): void {
  // THE LOGGIA over the water: seven slender columns with round arches between them, a rail, and nothing behind it but the evening
  const p = 104.35, a0 = 16.3, n = 6, w = 1.12, sp = STEP + 1.75;
  for (let i = 0; i <= n; i++) { const x = a0 + i * w; A.add({ f: (a, b, z) => { const u = a - x, v = b - p, h = z - STEP, R = Math.hypot(u, v); return mn(mx(oct(u, v, 0.15), h - 0.12, -h), mx(R - 0.085 - 0.03 * mx(0, 0.3 - h), h - 1.55, -h), mx(R - 0.085 - mx(0, h - 1.42) * 0.42, ab(h - 1.56) - 0.14), mx(oct(u, v, 0.15), ab(h - 1.72) - 0.04)) * 0.9; }, m: LINEN, stand: true, d: x + p, box: [x - 0.17, p - 0.17, STEP, x + 0.17, p + 0.17, sp + 0.02], paint: () => { S.v = 0.7; } }); }
  for (let i = 0; i < n; i++) { const c = a0 + (i + 0.5) * w; A.add({ f: (x, y, z) => mx(ab(x - c) - w / 2, ab(y - p) - 0.13, z - sp - 0.86, sp - z, 0.44 - Math.hypot(x - c, mx(0, z - sp))), m: ASHLAR, stand: true, d: c + p + 0.1, box: [c - w / 2, p - 0.13, sp, c + w / 2, p + 0.13, sp + 0.86], paint: (x, _y, z, _a, _b, nz) => { const r = Math.hypot(x - c, z - sp), t = Math.atan2(z - sp, x - c) * 3.4; S.v = nz > 0.7 ? 0.7 : r < 0.6 ? (ab(t - Math.round(t)) < 0.05 ? -0.8 : r > 0.57 ? -0.7 : 0.75) : 0.1; } });
    A.add({ f: (x, y, z) => { const v = ab((((x - c) / 0.18 + 40) % 1) - 0.5) * 0.18, h = z - STEP; return mn(mx(ab(x - c) - w / 2, ab(y - p) - 0.08, ab(h - 0.5) - 0.04), mx(ab(x - c) - w / 2, Math.hypot(v, y - p) - 0.035, h - 0.5, -h)); }, m: LINEN, stand: true, d: c + p, box: [c - w / 2, p - 0.09, STEP, c + w / 2, p + 0.09, STEP + 0.55], paint: () => { S.v = 0.4; } }); }
  A.open(gate('y', p, a0, a0 + n * w, STEP + 0.05, sp + 0.45, (u, z) => { const q = (u - a0) / w, f = (q - Math.floor(q) - 0.5) * w; return ab(f) < 0.47 && (z < sp || Math.hypot(f, z - sp) < 0.44); }));
  hearth('y', 107, 24, 0, 1.5, 1.5);
  paints.push({ face: 'x', p: 13, a: 107.2, b: 112.9, z0: STEP + 0.7, z1: 4.9, what: 'sea', s: 31 });
}
function walk(): void {
  // THE BELL that calls the ships in, in its frame on the wall's corner; an iron basket for the fire that shows them the way
  const X = 26.5, Y = 105.3; void X; void Y;
  const b = { x: 24.55, y: 104.6 };
  A.add({ f: (x, y, z) => { const u = x - b.x, w = y - b.y, h = z - 1.5; return mn(mx(ab(ab(w) - 0.55) - 0.07, ab(u) - 0.07, h - 1.75, -h), mx(ab(w) - 0.75, ab(u) - 0.08, ab(h - 1.72) - 0.08), mx(ab(w) - 0.85, ab(u) - 0.34 + mx(0, h - 1.85) * 1.1, h - 2.14, 1.84 - h), capsule(ab(w), u, h, [0.55, 0, 1.2], [0.2, 0, 1.66], 0.045, 0.045)); }, m: OAK, stand: true, d: b.x + b.y, box: [b.x - 0.4, b.y - 0.9, 1.5, b.x + 0.4, b.y + 0.9, 3.66], paint: () => { S.v = 0.5; } });
  A.add({ f: (x, y, z) => { const R = Math.hypot(x - b.x, y - b.y), h = z - 2.2, r = h < 0 || h > 0.8 ? 0 : 0.36 - 0.17 * Math.sin(mn(1, h / 0.62) * 1.57) + (h < 0.09 ? 0.03 : 0); return mn(mx(R - r, -h, h - 0.72), Math.hypot(R, h + 0.04) - 0.055, mx(R - 0.04, ab(h - 0.86) - 0.16)) * 0.6; }, m: GOLD, stand: true, d: b.x + b.y + 0.05, box: [b.x - 0.42, b.y - 0.42, 2.08, b.x + 0.42, b.y + 0.42, 3.25], paint: (_x, _y, z) => { S.v = 0.7 + (ab(z - 2.42) < 0.02 || ab(z - 2.75) < 0.02 ? -1 : 0); } });
  const f = { x: 29.6, y: 92.6 };
  A.add({ f: (x, y, z) => { const u = x - f.x, w = y - f.y, h = z - 1.5, R = Math.hypot(u, w), a = ((Math.atan2(w, u) / 6.2832) * 8 + 8) % 1, r = 0.17 + mx(0, h - 0.7) * 0.42; return mn(mx(R - 0.05, h - 0.75, -h), mx(ab(R - r) - 0.022, ab(a - 0.5) * R * 0.78 - 0.024, ab(h - 0.95) - 0.27), mx(ab(R - r) - 0.028, mn(ab(h - 0.74), ab(h - 0.97), ab(h - 1.18)) - 0.03), mx(R - 0.2, ab(h - 0.03) - 0.04)) * 0.85; }, m: IRON, stand: true, clear: true, lampSafe: true, d: f.x + f.y, box: [f.x - 0.42, f.y - 0.42, 1.5, f.x + 0.42, f.y + 0.42, 2.78], paint: () => { S.v = 0.9; } });
  A.lamp(f.x, f.y, 2.6, 3.4, 1);
  // (a great crossbow on its post, turned out to sea)
  const q = local(29.55, 98.6, 1.5, 0.25, 29.55 + 98.6);
  q((u, w, z) => mn(mx(oct(u, w, 0.09), z - 0.55, -z), mx(ab(w) - 0.075, ab(u - 0.1) - 0.85, ab(z - 0.66) - 0.075), mx(ab(ab(u) - 0.18 + z * 0.2) - 0.05, ab(w) - 0.05, z - 0.4, -z)), OAK, [-0.8, -0.15, 0, 1, 0.15, 0.8], () => { S.v = 0.6; });
  q((u, w, z) => mn(mx(ab(u - 0.72 + w * w * 0.42) - 0.045, ab(w) - 0.95, ab(z - 0.72) - 0.05), mx(ab(u + 0.12 - ab(w) * 0.48) - 0.012, ab(w) - 0.93, ab(z - 0.76) - 0.014), mx(ab(w) - 0.02, ab(u - 0.35) - 0.62, ab(z - 0.78) - 0.02)) * 0.8, PLATE, [-0.4, -0.98, 0.6, 1.05, 0.98, 0.84], () => { S.v = 0.6; });
}
function fathers(): void {
  // THE HALL OF HIS FATHERS: four old kings in stone along the wall, each on his own foot, a candle before the last of them
  win({ face: 'x', p: 21, c: 64.0, r: 1.05, z0: STEP + 1.5, z1: 5.9, lights: 2, pic: 'swan', s: 22 });
  for (const [x, y, z, t, s] of [[24.34, 68.05, 0.5, 0.2, 1], [24.34, 69.4, 0.5, -0.1, 2], [21.9, 61.5, STEP + 0.3, 0.75, 3], [23.3, 61.45, STEP + 0.3, 1.2, 4]]) father(x, y, z, t, s, 1.12);
  for (const y of [68.05, 69.4]) A.add({ f: (a, b, z) => mx(ab(b - y) - 0.36, a - 24.72 + mx(0, 0.32 - z) * 0.7, 23.9 - a, ab(z - 0.18) - 0.12), m: ASHLAR, stand: true, d: 24.3 + y - 0.2, box: [23.9, y - 0.36, 0, 24.74, y + 0.36, 0.32], paint: () => { S.v = 0.5; } });
  win({ face: 'y', p: 61, c: 24.85, r: 0.8, z0: 2.2, z1: 5.8, lights: 2, pic: 'tree', s: 44 });
  arms('x', 26, 59, 4.4, 2.0, 0.62, 'stag', [RUSSET, OAK], GOLD, 0);
  arms('x', 24, 78, 1.42, 0.35, 0.5, 'sheaf', [ROYAL, MOSS], GOLD, 1); arms('x', 24, 79.8, 1.42, 0.35, 0.5, 'key', [LINEN, RUSSET], OAK, 2);
}
function armoury(): void {
  win({ face: 'x', p: 22, c: 47.4, r: 0.98, z0: STEP + 1.5, z1: 5.8, lights: 2, pic: 'ship', s: 23 }); win({ face: 'x', p: 22, c: 53.2, r: 0.98, z0: STEP + 1.5, z1: 5.8, lights: 2, pic: 'fish', s: 24 });
  win({ face: 'y', p: 45, c: 23.55, r: 0.92, z0: 2.3, z1: 5.9, lights: 2, pic: 'swan', s: 45 }); win({ face: 'y', p: 45, c: 29.2, r: 0.68, z0: 2.1, z1: 5.7, lights: 1, pic: 'tree', s: 46 });
  hearth('y', 45, 26.9, 0, 1.6, 1.9);
  arms('y', 64, 37, 4.3, 1.9, 0.62, 'oak', [MOSS, MOSS], GOLD, 0);
  // A HORSE OF WOOD in his master's horse's armour, as large as life
  const h = scaled(local(23.45, 50.3, STEP, 1.25, 23.45 + 50.3), 1.08);
  h((u, w, z) => { let d = mx(Math.hypot((u + 0.05) * 0.5, w * 1.05, (z - 0.98) * 1.05) - 0.31); for (const [a, b] of [[0.42, 0.14], [0.42, -0.14], [-0.5, 0.14], [-0.5, -0.14]]) d = mn(d, capsule(u, w, z, [a, b, 0.85], [a + (a > 0 ? 0.05 : -0.04), b, 0.06], 0.1, 0.055)); return mn(d, capsule(u, w, z, [0.5, 0, 1.12], [0.82, 0, 1.6], 0.19, 0.12), capsule(u, w, z, [0.82, 0, 1.62], [1.12, 0, 1.38], 0.12, 0.075), capsule(u, w, z, [-0.62, 0, 1.1], [-0.84, 0, 0.6], 0.07, 0.03), mx(ab(u) - 0.85, ab(w) - 0.3, z - 0.07, -z)) * 0.8; }, OAK, [-0.95, -0.35, 0, 1.25, 0.35, 1.8], () => { S.v = 0.4; });
  h((u, w, z) => { const skirt = mx(ab(Math.hypot((u + 0.05) * 0.5, w * 1.05, mn(0, z - 0.98) * 0.1 + mx(0, z - 0.98) * 1.05) - 0.345) - 0.022, 0.6 - z + 0.05 * Math.sin(u * 14), z - 1.32, ab(u + 0.05) - 0.6); return mn(skirt, mx(ab(capsule(u, w, z, [0.55, 0, 1.18], [0.84, 0, 1.6], 0.215, 0.145)) - 0.018, u - 0.92, 1.12 - z), mx(ab(capsule(u, w, z, [0.84, 0, 1.64], [1.13, 0, 1.4], 0.135, 0.088)) - 0.016, 0.8 - u), mx(Math.hypot(u - 0.92, w) - 0.03, ab(z - 1.86) - 0.12), mx(ab(ab(u + 0.12) - 0.2) - 0.05, ab(w) - 0.2, ab(z - 1.36) - 0.1), mx(ab(u + 0.12) - 0.2, ab(w) - 0.17, ab(z - 1.3) - 0.05)) * 0.75; }, (u, w, z) => (z > 1.28 && ab(u + 0.12) < 0.26 ? RUSSET : ab(((u * 2.4 + 20) % 1) - 0.5) < 0.05 || ab(w) < 0.02 ? GOLD : PLATE), [-0.75, -0.4, 0.5, 1.3, 0.4, 2], () => { S.v = 0.7; });
  // (suits of armour on their stands, a rank of them)
  for (const [y, t] of [[46.1, 0.3], [52.4, 0.1], [54.6, -0.1]]) { const a = local(23.5, y, STEP, t, 23.5 + y); a((u, w, z) => { const v = ab(w); return mn(mx(oct(u, w, 0.2), z - 0.08, -z), capsule(u, w, z, [0, 0, 0], [0, 0, 1.3], 0.035, 0.035)); }, OAK, [-0.22, -0.22, 0, 0.22, 0.22, 1.3]); a((u, w, z) => { const v = ab(w), t2 = (z - 0.72) / 0.5; return mn(mx(Math.hypot(u * 1.25, w) - 0.17 - 0.09 * Math.sin(mx(0, mn(1, t2)) * 2.2), z - 1.24, 0.72 - z), mx(Math.hypot(u * 1.2, w) - 0.2 - (0.72 - z) * 0.35, z - 0.74, 0.5 - z), mx(Math.hypot(u, v - 0.31, (z - 1.14) * 1.2) - 0.135), capsule(u, v, z, [0, 0.33, 1.08], [0.06, 0.37, 0.72], 0.07, 0.055), mx(Math.hypot(u * 0.95, w * 1.1, (z - 1.42) * 0.85) - 0.13, 1.28 - z), mx(ab(w) - 0.02, Math.hypot(u, z - 1.42) - 0.2, 1.42 - z)) * 0.8; }, (u, w, z) => (u > 0.07 && ab(z - 1.42) < 0.018 && ab(w) < 0.09 ? IRON : ab(z - 0.74) < 0.03 || ab(z - 1.29) < 0.02 ? GOLD : PLATE), [-0.3, -0.48, 0.48, 0.3, 0.48, 1.65], () => { S.v = 0.5; }); }
  arms('x', 22, 50.3, 4.9, 2.5, 0.62, 'heron', [MOSS, ROYAL], LINEN, 0);
}
function anteroom(): void {
  // TWO SWANS of bronze on either side of the gold door, their necks bent to it; a tapestry
  for (const s of [-1, 1]) { const x = 49.5 + s * 2.95, y = 43.62, z0 = s < 0 ? 1.5 : 1.52, q = scaled(local(x, y, z0, s < 0 ? 0.6 : 2.2, x + y + 0.8), 1.25);
    q((u, w, z) => mn(mx(Math.hypot(u * 0.62, w, (z - 0.24) * 1.15) - 0.21, 0.03 - z), capsule(u, w, z, [0.26, 0, 0.3], [0.44, 0, 0.62], 0.1, 0.06), capsule(u, w, z, [0.44, 0, 0.62], [0.3, 0, 0.88], 0.06, 0.05), capsule(u, w, z, [0.3, 0, 0.88], [0.42, 0, 1.0], 0.05, 0.05), capsule(u, w, z, [0.42, 0, 1.0], [0.6, 0, 0.9], 0.052, 0.014), mx(ab(ab(w) - 0.2 - (0.2 - u) * 0.12) - 0.03, Math.hypot((u + 0.08) * 0.6, z - 0.42) - 0.24 - 0.02 * Math.sin(u * 30), 0.1 - z), mx(ab(u) - 0.42, ab(w) - 0.24, z - 0.04, -z)) * 0.8, GOLD, [-0.5, -0.3, 0, 0.68, 0.3, 1.08], () => { S.v = 0.5; }); }
  win({ face: 'y', p: 44, c: 44, r: 1.05, z0: 1.3, z1: 4.65, lights: 2, pic: 'tree', s: 25 });
  arms('x', 42, 44.95, 3.1, 0.7, 0.55, 'ship', [ROYAL, MOSS], GOLD, 0);
}
function chamber(): void {
  // HIS CHAMBER: oak to the shoulder all round, painted plaster over it; its two far walls are things of their own, gone while he is in a room behind them (tag 6)
  const wall: A.Paint = (x, y, z, nx) => { const face = nx > 0.6 ? 'x' : 'y', u = face === 'x' ? y : x; if (z < 1.5) { panel(u, z, 0, 0.52, 0.72); S.v += face === 'x' ? 0.9 : 0; return; } if (z < 1.62) { S.m = GOLD; S.v = 0.6; return; } leaves(u, z, face === 'x' ? 0.9 : 0); };
  const w1: Win = { face: 'x', p: 51, c: 58.1, r: 0.92, z0: 1.7, z1: 4.75, lights: 2, pic: 'tree', s: 41 }, w2: Win = { face: 'y', p: 55, c: 52.5, r: 0.8, z0: 2.55, z1: 4.8, lights: 2, pic: 'plain', s: 42 };
  farWall('x', 51, 55, 65, 6, [w1], [], { top: 5.3, bare: true, face: wall, cut: (u, z) => mx(ab(u - 62.2) - 0.72, z - 1.12) });
  farWall('y', 55, 51, 62, 6, [w2], [{ c: 55.5, r: 1.5, top: 2.75 }, { c: 59.5, r: 1.18, top: 3.0 }], { top: 5.3, bare: true, face: wall });
  windowIn(w1, { stand: true, tag: 6, d: w1.c + 51.12 }); windowIn(w2, { stand: true, tag: 6, d: w2.c + 55.12 });
  hearth('x', 51, 62.2, 0, 1.6, 2.0, 6);
  hanging('x', 51, 60.15, 4.3, 1.75, 0.6, 'ship', [ROYAL, MOSS], GOLD, 0, 6, 51 + 60.15 + 0.15);
  for (const [c, r] of [[55.5, 1.5], [59.5, 1.18]]) A.add({ f: (x, y, z) => { const e = lancet(x - c, z, r, -1, r > 1.3 ? 2.75 : 3.0); return mx(ab(e - 0.09) - 0.09, y - 55.12, 54.9 - y); }, m: OAK, stand: true, tag: 6, d: c + 55.1, box: [c - r - 0.2, 54.9, 0, c + r + 0.2, 55.13, 3.4], paint: () => { S.v = 0.9; } });
  // HER PORTRAIT, turned to the wall: one sees only the back of it, its stretcher, the canvas nailed over, the cord it hangs by
  const c = 52.5, T = A.onFace('y', 55.04);
  A.add({ f: T((u, w, z) => { const a = ab(u - c), b = ab(z - 1.24); return mn(mx(a - 0.5, b - 0.66, ab(w - 0.09) - 0.022), mx(ab(mx(a - 0.43, b - 0.59)) - 0.075, ab(w - 0.115) - 0.04), mx(a - 0.43, ab(z - 1.24) - 0.035, ab(w - 0.12) - 0.025), mx(ab(a * 0.55 + z - 2.2) * 0.87 - 0.014, z - 2.2, 1.9 - z, ab(w - 0.07) - 0.014)); }), m: (x, _y, z) => { const a = ab(x - c), b = ab(z - 1.24); return a < 0.355 && b < 0.515 && b > 0.035 ? LINEN : z > 1.94 ? IRON : OAK; }, stand: true, tag: 6, d: c + 55.2, box: A.faceBox('y', 55.04, c - 0.55, 0, 0.5, c + 0.55, 0.17, 2.24), paint: () => { S.v = S.m === LINEN ? 0.7 : 1.2; } });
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
function knightsHall(): void {
  paints.push({ face: 'y', p: 65, a: 8, b: 20, z0: STEP, z1: 5.9, what: 'timber', s: 1 }, { face: 'x', p: 5, a: 68, b: 78, z0: STEP, z1: 5.9, what: 'timber', s: 2 });
  for (const [c, pic, s] of [[10.2, 'fish', 26], [17.6, 'tree', 27]] as [number, Win['pic'], number][]) win({ face: 'y', p: 65, c, r: 1.08, z0: STEP + 1.7, z1: 5.8, lights: 2, pic, s });
  hearth('y', 65, 13.9, STEP, 1.9, 2.0);
  // THEIR CLOAKS AND SHIELDS on pegs; two casks on their sides, a tap in one; hammocks slung between posts
  for (const [y, m] of [[69.3, MOSS], [70.2, ROYAL], [71.1, RUSSET], [76.4, LINEN], [77.2, MOSS]] as [number, number][]) A.add({ f: (x, yy, z) => { const u = yy - y, t = (2.35 - z) / 1.5; return mx(ab(u) - 0.1 - 0.24 * mn(1, mx(0, t) ** 0.7), ab(x - 5.13 - 0.04 * Math.sin(u * 22) * t) - 0.05 - 0.04 * t, z - 2.38, 0.95 - z + 0.05 * Math.sin(u * 15)) * 0.7; }, m, stand: false, box: [5, y - 0.36, 0.85, 5.3, y + 0.36, 2.4], paint: (_x, yy) => { S.v = 0.6 * Math.cos((yy - y) * 22) + 0.4; } });
  for (const [y, k] of [[73.2, 1], [74.6, 1]]) { A.add({ f: (x, yy, z) => { const R = Math.hypot(yy - y, z - STEP - 0.66), l = ab(x - 6.1); return mx(R - 0.5 + l * l * 0.28, l - 0.62) * 0.9; }, m: (x, yy, z) => (ab(ab(x - 6.1) - 0.36) < 0.05 || (x > 6.68 && ab(Math.hypot(yy - y, z - STEP - 0.66) - 0.37) < 0.03) ? IRON : OAK), stand: true, d: 6.1 + y, box: [5.45, y - 0.52, STEP + 0.12, 6.75, y + 0.52, STEP + 1.2], paint: (x, yy) => { S.v = 0.4 + (x > 6.68 && ab(((yy * 6) % 1) - 0.5) > 0.42 ? -1 : 0); } });
    A.add({ f: (x, yy, z) => mn(mx(ab(ab(x - 6.1) - 0.36) - 0.06, ab(yy - y) - 0.42, z - STEP - 0.3 + 0.35 * mx(0, 0.3 - ab(yy - y)), STEP - z), capsule(x, yy, z, [6.7, y, STEP + 0.42], [6.86, y, STEP + 0.4], 0.035, 0.03)), m: OAK, stand: true, d: 6.1 + y + 0.05, box: [5.65, y - 0.45, STEP, 6.9, y + 0.45, STEP + 0.46] }); void k; }
}
function treasury(): void {
  win({ face: 'y', p: 31, c: 29.8, r: 0.9, z0: STEP + 1.7, z1: 5.8, lights: 2, pic: 'plain', s: 28 }); win({ face: 'y', p: 31, c: 33.7, r: 0.9, z0: STEP + 1.7, z1: 5.8, lights: 2, pic: 'plain', s: 29 });
  // SHELVES of cups, every one of them of gold or silver, and none of them the one he drank from
  const cup = (u: number, w: number, z: number, k: number): number => { const r = Math.hypot(u, w), h = z / k; return mn(mx(r - 0.07 * k, z - 0.025), mx(r - 0.02, z - 0.13 * k), mx(ab(r - 0.02 - 0.075 * k * Math.sqrt(mx(0.01, mn(1, (h - 0.11) / 0.1)))) - 0.016, 0.1 * k - z, z - 0.25 * k)) * 0.8; };
  const X = 25.35;
  A.add({ f: (x, y, z) => { const h = z - STEP, u = y - 37.5; return mn(mx(ab(x - X) - 0.2, ab(u) - 2.6, mn(ab(h - 0.55), ab(h - 1.12), ab(h - 1.7), ab(h - 0.05)) - 0.035), mx(ab(x - X) - 0.22, ab(((u / 1.3 + 40.5) % 1) - 0.5) * 1.3 - 0.04, ab(u) - 2.65, h - 2.05, -h), mx(ab(x - X) - 0.27, ab(u) - 2.7, ab(h - 2.05) - 0.06)); }, m: OAK, stand: true, d: X + 37.5, slice: (_x, y) => Math.floor(y - 34.8), box: [X - 0.28, 34.8, STEP, X + 0.28, 40.2, STEP + 2.12], paint: () => { S.v = 0.4; } });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const y = 35.1 + i * 0.53, s = h2(i, r, 77); if (s < 0.14) continue; const k = 1.1 + 0.5 * h2(i, r, 78), z0 = STEP + [0.085, 0.585, 1.155][r]; A.add({ f: (a, b, z) => cup(a - X - 0.04, b - y, z - z0, k), m: s < 0.7 ? GOLD : PLATE, stand: true, d: X + y + 0.15, box: [X - 0.12, y - 0.13, z0, X + 0.2, y + 0.13, z0 + 0.42], paint: () => { S.v = 1.1; } }); }
  // (a ship of silver under sail, as long as an arm, on a chest)
  const q = scaled(local(32.1, 32.4, STEP, 0.15, 32.1 + 32.4), 1.25);
  q((u, w, z) => mn(mx(ab(u) - 0.62, ab(w) - 0.32, z - 0.5, -z), mx(ab(u) - 0.66, ab(w) - 0.36, ab(z - 0.5) - 0.05)), (u, _w, z) => (ab(ab(u) - 0.45) < 0.05 || z > 0.44 ? GOLD : OAK), [-0.68, -0.38, 0, 0.68, 0.38, 0.56], () => { S.v = 0.4; });
  q((u, w, z0) => { const z = z0 - 0.56; return mn(mx(ab(w) - 0.13 * Math.sqrt(mx(0, 1 - (u / 0.55) ** 2)), z - 0.26 - u * u * 0.35, 0.05 + u * u * 0.2 - z), mx(ab(u) - 0.02, ab(w) - 0.02, z - 0.95, -z), mx(ab(u - 0.06 - 0.1 * Math.cos((z - 0.58) * 4)) - 0.018, ab(w) - 0.26 + mx(0, z - 0.6) * 0.3, ab(z - 0.6) - 0.24), mx(ab(ab(u) - 0.3) - 0.03, ab(w) - 0.03, z - 0.1, -z)) * 0.8; }, PLATE, [-0.6, -0.3, 0.55, 0.6, 0.3, 1.55], () => { S.v = 1; });
}
function kitchen(): void {
  // THE FEAST'S KITCHEN: the great hearth, a cauldron on its chain; hams, copper pans on the wall; the block, a goose on it; loaves
  hearth('y', 64, 39.2, 0, 2.3, 2.2);
  const w: Win = { face: 'x', p: 39, c: 58.7, r: 0.8, z0: STEP + 1.5, z1: 4.6, lights: 2, pic: 'plain', s: 43 };
  farWall('x', 39, 57, 63, 7, [w], [], { top: 5, bare: true, face: (_x, y, z) => { if (z < 1.9 && z > STEP) { const c = 0.21, i = Math.floor(y / c), j = Math.floor(z / c), e = mn(y - i * c, z - j * c, i * c + c - y, j * c + c - z); S.m = (i + j) & 1 ? LINEN : MOSS; S.v = e < 0.015 ? -0.4 : 1.1 + (h2(i, j, 58) - 0.5) * 0.5; } else S.v += 0.9; } });
  windowIn(w, { stand: true, tag: 7, d: w.c + 39.12 });
  A.add({ f: (x, y, z) => { const u = x - 39.2, w = y - 64.12, R = Math.hypot(u, w), h = z - 0.62; return mn(mx(Math.hypot(R, h * 1.1) - 0.24, h - 0.1), mx(ab(R - 0.23) - 0.03, ab(h - 0.1) - 0.03), chain(x, y, z, [39.2, 64.12, 0.82], [39.2, 64.12, 1.1], 0.03)) * 0.85; }, m: IRON, stand: true, clear: true, lampSafe: true, d: 103.6, box: [38.9, 63.85, 0.35, 39.5, 64.4, 1.12], paint: () => { S.v = 0.4; } });
  for (let i = 0; i < 5; i++) { const y = 60.05 + i * 0.42, x = 39.13, z = 2.85 + (i & 1) * 0.06; A.add({ f: (a, b, c) => mn(mx(ab(Math.hypot(b - y, c - z) - 0.05) - 0.1, ab(a - x) - 0.03), capsule(a, b, c, [x, y, z - 0.12], [x, y, z - 0.5], 0.022, 0.02)), m: GOLD, stand: true, tag: 7, d: x + y + 0.1, box: [x - 0.05, y - 0.17, z - 0.55, x + 0.08, y + 0.17, z + 0.17], paint: () => { S.v = 0.7; } }); }
  for (const [y, k] of [[60.0, 1], [60.55, 0.85], [61.3, 1.1], [62.2, 0.9]]) A.add({ f: (a, b, c) => { const t = (c - 1.35) / 0.62; return mn(mx(Math.hypot((a - 39.22), b - y) - 0.15 * k * Math.sqrt(mx(0.02, 1 - t * t)) * (t > 0 ? 1 - t * 0.45 : 1), ab(t) - 1), capsule(a, b, c, [39.2, y, 1.9], [39.16, y, 2.25], 0.012, 0.012)) * 0.7; }, m: RUSSET, stand: true, tag: 7, d: 39.3 + y, box: [39, y - 0.2, 0.7, 39.45, y + 0.2, 2.28], paint: (_a, _b, c) => { S.v = 0.7 + (c > 1.75 ? -0.9 : 0); } });
  const Z = STEP + 0.62;
  A.add({ f: (x, y, z) => mn(mx(ab(x - 40.7) - 0.42, ab(y - 60.2) - 1.7, ab(z - Z + 0.05) - 0.06), mx(ab(ab(x - 40.7) - 0.3) - 0.06, ab(ab(y - 60.2) - 1.4) - 0.07, z - Z, STEP - z), mx(ab(x - 40.7) - 0.34, ab(y - 60.2) - 1.45, ab(z - STEP - 0.16) - 0.03)), m: OAK, stand: true, d: 40.7 + 60.2, slice: (_x, y) => Math.floor(y - 58.4), box: [40.25, 58.45, STEP, 41.15, 61.95, Z + 0.02], paint: () => { S.v = 0.7; } });
  const on = (x: number, y: number, t: number): ReturnType<typeof local> => local(x, y, Z, t, x + y + 1.2);
  on(40.7, 60.9, 0.5)((u, w, z) => mn(mx(Math.hypot(u * 0.72, w, (z - 0.12) * 1.1) - 0.18), capsule(ab(w), u, z, [0.1, -0.12, 0.13], [0.14, -0.34, 0.16], 0.06, 0.03), capsule(u, w, z, [0.2, 0, 0.14], [0.36, 0.08, 0.06], 0.045, 0.03)) * 0.85, RUSSET, [-0.42, -0.26, 0, 0.42, 0.26, 0.32], () => { S.v = 1.2; });
  on(40.7, 60.9, 0.5)((u, w, z) => mx(Math.hypot(u * 0.7, w) - 0.27 - z * 0.5, z - 0.03, -z), PLATE, [-0.45, -0.3, 0, 0.45, 0.3, 0.03], () => { S.v = 0.8; });
  for (let i = 0; i < 5; i++) on(40.5 + 0.28 * (i & 1), 59 + i * 0.2, i)((u, w, z) => mx(Math.hypot(u * 0.66, w, z * 1.05) - 0.12, -z), OAK, [-0.19, -0.13, 0, 0.19, 0.13, 0.12], (x, y) => { S.v = 1.3 - (ab((((x + y) / 0.09) % 1 + 1) % 1 - 0.5) < 0.14 ? 1 : 0); });
  on(40.85, 61.5, 0)((u, w, z) => { let d = 9; for (let i = 0; i < 7; i++) d = mn(d, Math.hypot(u - 0.16 * Math.cos(i * 0.9), w - 0.16 * Math.sin(i * 0.9), z - 0.09 - (i === 6 ? 0.1 : 0)) - 0.085); return d; }, (u, w) => (u > w ? MOSS : GOLD), [-0.28, -0.28, 0, 0.28, 0.28, 0.32], () => { S.v = 0.9; });
}
function lists(): void {
  // THE HALL OF THE LISTS: lances against the wall, long as two men, striped; the helms they rode in, on posts; the shields that were broken there
  win({ face: 'y', p: 43, c: 71.1, r: 0.92, z0: STEP + 1.8, z1: 5.9, lights: 2, pic: 'swan', s: 30 }); win({ face: 'y', p: 43, c: 73.6, r: 0.92, z0: STEP + 1.8, z1: 5.9, lights: 2, pic: 'ship', s: 47 });
  for (let i = 0; i < 6; i++) { const x = 66.2 + i * 0.52, top = STEP + [2.0, 2.0, 2.0, 2.0, 3.0, 3.0][i] + 0.25 * h2(i, 81), m = [RUSSET, MOSS, ROYAL, GOLD, MOSS, RUSSET][i]; A.add({ f: (a, b, z) => { const t = (z - STEP) / (top - STEP), r = 0.06 - 0.028 * t; return mn(Math.hypot(a - x - 0.12 * t, b - 43.75 + 0.6 * t) - r, mx(Math.hypot(a - x - 0.03, b - 43.6) - 0.15 + ab(z - STEP - 0.62) * 0.55, ab(z - STEP - 0.62) - 0.16)) * 0.9 + mx(0, z - top, STEP - z); }, m: (a, b, z) => (z - STEP > 0.48 && z - STEP < 0.76 && Math.hypot(a - x - 0.03, b - 43.6) > 0.07 ? PLATE : Math.floor((z * 1.3 + Math.atan2(b - 43.6, a - x) / 6.28) * 2) & 1 ? m : LINEN), stand: true, d: x + 43.6, box: [x - 0.2, 43.0, STEP, x + 0.3, 43.95, top], paint: () => { S.v = 0.8; } }); }
  candles(65.6, 45.5, STEP); candles(69.75, 45.6, STEP);
  for (const [x, k] of [[70.4, 0], [71.2, 1], [74.2, 2]]) { const q = scaled(local(x, 44.9, STEP, 1.4, x + 44.9), 1.2); q((u, w, z) => mn(mx(oct(u, w, 0.17), z - 0.08, -z), mx(Math.hypot(u, w) - 0.045, z - 0.85, -z)), OAK, [-0.2, -0.2, 0, 0.2, 0.2, 0.86]); q((u, w, z) => { const h = z - 0.98; return mn(mx(Math.hypot(u * 0.9, w * 1.08) - 0.17 * Math.sqrt(mx(0.02, 1 - mx(0, h / 0.24) ** 2)), -0.2 - h, h - 0.24), mx(ab(u - 0.12) - 0.09 - h * 0.1, ab(w) - 0.1, ab(h + 0.06) - 0.1)) * 0.8; }, (u, w, z) => (u > 0.12 && ab(z - 1.02) < 0.018 ? IRON : ab(w) < 0.02 ? GOLD : PLATE), [-0.22, -0.22, 0.75, 0.25, 0.22, 1.24], () => { S.v = 0.8; });
    q((u, w, z) => { const h = z - 1.2; return k === 0 ? mn(capsule(u, ab(w), h, [0, 0.04, 0], [-0.05, 0.22, 0.28], 0.035, 0.015), capsule(u, ab(w), h, [-0.02, 0.13, 0.13], [0.08, 0.26, 0.22], 0.025, 0.012)) : k === 1 ? mx(swan((u + 0.03) / 0.5, (h - 0.0) / 0.5) * 0.5, ab(w) - 0.05) : mn(capsule(u, w, h, [0, 0, 0], [-0.1, 0, 0.3], 0.06, 0.09), capsule(u, w, h, [-0.1, 0, 0.3], [-0.32, 0, 0.12], 0.09, 0.03)); }, k === 2 ? RUSSET : GOLD, [-0.4, -0.3, -0.02 + 1.2, 0.35, 0.3, 1.75], () => { S.v = 0.9; }); }
}
function lastTerrace(): void {
  // THE TERRACE OVER THE SEA, where he stood and threw it: a rail on two sides, broken where he leant; his chair, turned to the water; the wine still on the stones
  const rail = (face: 'x' | 'y', p: number, a: number, b: number): void => { for (let u0 = a; u0 < b; u0++) { if (face === 'y' && u0 === 48) continue; const T = A.onFace(face, p); A.add({ f: T((u, w, z) => { const v = ab((((u - u0) / 0.25 + 40) % 1) - 0.5) * 0.25, h = z - STEP; return mn(mx(ab(u - u0 - 0.5) - 0.5, ab(w) - 0.1, ab(h - 0.62) - 0.05), mx(ab(u - u0 - 0.5) - 0.5, ab(w) - 0.1, h - 0.1, -h), mx(ab(u - u0 - 0.5) - 0.5, Math.hypot(w, v) - 0.055 - 0.022 * Math.cos((h - 0.3) * 12), h - 0.6, -h)) * 0.85; }), m: LINEN, stand: true, d: p + u0 + 0.5, box: A.faceBox(face, p, u0, -0.11, STEP, u0 + 1, 0.11, STEP + 0.68), paint: () => { S.v = 0.5; } }); } };
  rail('y', 5.3, 45, 52); rail('x', 42.3, 8, 17);
  for (const [x, y] of [[45.2, 5.3], [51.8, 5.3], [42.3, 8.2], [42.3, 12.5], [42.3, 16.8], [47.9, 5.3], [49.1, 5.3]]) A.add({ f: (a, b, z) => { const u = a - x, w = b - y, h = z - STEP; return mn(mx(oct(u, w, 0.17), h - 0.82, -h), mx(oct(u, w, 0.22), ab(h - 0.8) - 0.05), mx(Math.hypot(u, w, h - 1.05) - 0.19)) * 0.9; }, m: ASHLAR, stand: true, d: x + y + 0.02, box: [x - 0.24, y - 0.24, STEP, x + 0.24, y + 0.24, STEP + 1.25], paint: () => { S.v = 0.6; } });
  chair(48.5, 6.6, STEP, -1.45, ROYAL, false, 1.35, GOLD);
}

/** THE FAR WALLS THAT COME AND GO: each its mark (solid/world.ts `tag`), and where he stands when it is not there: in a room it would hide. */
export const GOES: number[][] = [[3, 30, 0, 57, 19.4], [4, 20, 32, 39, 45], [6, 30, 41, 62, 54.6], [6, 30, 41, 50.4, 72], [7, 20, 41, 38.8, 63.6]];
/** THE ROOMS, all of them; called once the walls stand, before the place is sealed. */
export function layRooms(all: Room[]): void {
  rooms = all; paints = [];
  court(); gateway(); loggia(); walk(); fathers(); armoury(); anteroom(); chamber(); knightsHall(); treasury(); kitchen(); lists(); lastTerrace();
}
