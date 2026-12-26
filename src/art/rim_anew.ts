// THE SHAFT'S RIM ANEW, the endless mode's town, made solid with the first town's stuffs and hand: a round deck of old planks between beams of iron, laid round the mouth of a shaft
// nobody has seen the end of. Everything one uses is where the map has it today (assets/rim/layout.json). The great shaft it hangs in, its galleries, wheels and cranes: rim_grounds.ts.
import * as A from './solid/world';
import type { Layout, Skin } from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { leanDark, leanFloor } from './lean';
import { UNTOLD, layWalls, tell } from './town_walls';
import { CYAN, SKIN as TOWN, STUFFS, TORCH, day, sign } from './town_anew';
import type { Laid, Mover } from './town_anew';
import { C, DECK, PIT, TONGUE, arc } from './rim_grounds';
import { CANVAS, EMBER, FIRES, FLAG, IRON, LEAF, PURPLE, flame, hotIron, take, STONE, TEAL, WOOD, at, portalOn, standPortal, crate, lantern, light, sack, setRing, thing, waypoint } from './town_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = 6.283185, RING = { x: 10.5, y: 17.5, r0: 1.92, r1: 2.62 };
/** On the tongue or its landing: below 0. */
const tongue = (x: number, y: number): number => { const a = x - C, b = y - C, c = Math.cos(TONGUE.at), s = Math.sin(TONGUE.at), u = a * c + b * s, w = b * c - a * s; return mn(Math.hypot(u - TONGUE.out, w) - TONGUE.r, mx(ab(w) - TONGUE.half, TONGUE.out - u, u - PIT - 0.1)); };
const hole = (x: number, y: number): boolean => { const r = Math.hypot(x - C, y - C); return r > DECK || (r < PIT && tongue(x, y) > 0); };
/** THE DECK: twelve beams of iron from the kerb to the edge; between them the boards, laid across, each its own tone and a little worn; an iron band round the outside. */
function boards(x: number, y: number): void {
  const a = x - C, b = y - C, r = Math.hypot(a, b), an = ((Math.atan2(b, a) / PI2) * 12 + 12.5) % 12, i = Math.floor(an), t = ((an - i - 0.5) / 12) * PI2, u = r * Math.sin(t), p = r * Math.cos(t), side = r * Math.sin(PI2 / 24 - ab(t));
  S.m = WOOD; S.lit = 4;
  if (r < PIT) { // (the tongue: a grating of iron, its landing a plate cut in rings)
    if (opened(x, y)) return; S.m = IRON; const q = tongue(x, y), l = Math.hypot(x - C - TONGUE.out * Math.cos(TONGUE.at), y - C - TONGUE.out * Math.sin(TONGUE.at));
    if (q > -0.07) { S.v = 1.2; return; }
    if (l < TONGUE.r) { S.v = ab(l - 0.72) < 0.03 || ab(l - 0.4) < 0.025 ? -1.8 : (l > 0.75 && ab((((Math.atan2(y - C - TONGUE.out * Math.sin(TONGUE.at), x - C - TONGUE.out * Math.cos(TONGUE.at)) / PI2) * 16 + 16) % 1) - 0.5) < 0.09) ? 1.4 : 0.1; return; }
    S.v = ((a * 4 + 40) % 1) < 0.34 ? -2.6 : 0.4; return;
  }
  if (r < PIT + 0.46) { // (the kerb's own ring of stone, worn by ropes)
    const n = ((Math.atan2(b, a) / PI2) * 28 + 28) % 28, k = Math.floor(n), e = mn(n - k, k + 1 - n) * 0.85; S.m = STONE; S.v = (h2(k, 1, 181) - 0.5) * 0.9 + (e < 0.03 || PIT + 0.46 - r < 0.03 ? -1.2 : r < PIT + 0.05 ? 1 : 0.2); S.lit = 4.8 + S.v; return;
  }
  if (r > DECK - 0.34) { S.m = IRON; const n = (Math.atan2(b, a) / PI2) * 96 + 96, f = n - Math.floor(n); S.v = DECK - r < 0.05 || r < DECK - 0.29 ? 1.1 : Math.hypot((f - 0.5) * 0.62, r - DECK + 0.17) < 0.05 ? 1.8 : 0; S.lit = 4.4 + S.v; return; }
  if (side < 0.15) { S.m = IRON; const n = r / 0.55, f = n - Math.floor(n); S.v = side > 0.115 ? 0.9 : Math.hypot((f - 0.5) * 0.55, side - 0.02) < 0.045 ? 1 : -0.7; S.lit = 3.7 + S.v; return; }
  // (no two of a width: every pair of rows shares its breadth as it likes)
  const J = Math.floor(p / 0.74), cut = 0.37 + (h2(J, i, 179) - 0.5) * 0.17, row = p - J * 0.74 < cut ? 0 : 1, j = J * 2 + row, p0 = J * 0.74 + (row ? cut : 0), w = row ? 0.74 - cut : cut, f = (p - p0) / w, wide = p0 * 0.268, long = mx(0.9, wide > 1.5 ? wide * 0.72 : 9), o = h2(j, i, 182) * long, k = Math.floor((u + o + 20) / long), g = (u + o + 20) / long - k;
  { // (a board's own middle, as the lamps' pools go board by board)
    const m = PI2 * (i / 12), um = mx(-wide, mn(wide, (k + 0.5) * long - o - 20)), pm = p0 + w / 2; S.cx = C + Math.cos(m) * pm - Math.sin(m) * um; S.cy = C + Math.sin(m) * pm + Math.cos(m) * um; }
  const s = h2(j * 7 + k, i, 183), end = g * long, a1 = f * w, gap = 0.024 + 0.03 * mx(0, noise(u * 2.6, j * 5 + i, 180) - 0.62);
  // (its grain runs along it, round a knot here and there; hollow where feet go; a few are newer, a few have split, one or two are stopped with a square of tin)
  const grain = noise(u * 1.3 + j * 9, a1 * 21 + i, 184), knot = Math.hypot((end - long * (0.25 + 0.5 * h2(j, k, 187))) * 0.6, a1 - w * 0.5), feet = noise(x * 0.5, y * 0.5, 185);
  S.v = a1 < gap || end < 0.035 ? -1.9 : (s - 0.5) * 0.95 + (w - a1 < 0.045 ? 0.4 : a1 < gap + 0.03 ? -0.3 : 0) + (grain > 0.7 ? -0.5 : grain < 0.24 ? 0.32 : 0) + (feet - 0.5) * 0.7 - (s > 0.93 ? 0.8 : 0) + (s < 0.05 ? 0.9 : 0) + (h2(j, k + i, 188) > 0.72 && knot < 0.034 ? -1.1 : 0);
  if (h2(j, k + i * 3, 191) > 0.9 && ab(a1 - w * 0.5 - 0.05 * Math.sin(u * 3)) < 0.011 && end < long * 0.6) S.v = -1.8;
  if (h2(j, k + i * 5, 192) > 0.965 && ab(end - long * 0.45) < 0.15 && ab(f - 0.5) < 0.4) { S.m = IRON; S.v = ab(ab(end - long * 0.45) - 0.125) < 0.016 && ab(ab(f - 0.5) - 0.32) < 0.06 ? 1.6 : 0.2; S.lit = 3.9 + S.v; return; }
  // (two nails at each end of a board, their heads worn bright or sunk)
  if (mn(end, long - end) > 0.08 && mn(end, long - end) < 0.13 && ab(ab(f - 0.5) - 0.25) < 0.024 / w) S.v = h2(j, k, 193) > 0.8 ? 1.4 : -2.2;
  S.lit = 4.3 + S.v * 0.9;
}
/** Where the portal has the boards taken up (portal_anew.ts `taken`). */
let bare: (x: number, y: number) => boolean = () => false;
export const setBare = (f: typeof bare): void => { bare = f; };
function floorSkin(x: number, y: number): void {
  boards(x, y);
  if (bare(x, y) && !(S.m === IRON && Math.hypot(x - C, y - C) < DECK - 0.34)) { S.m = STONE; S.glow = bare(x, y + 0.13) && bare(x + 0.1, y) ? 0 : 1; return; } // (the depth under it)
  S.v += leanFloor(x - 4, y - 11.5) * 0.8;
  const dx = x - RING.x, dy = y - RING.y, q = Math.hypot(dx, dy);
  if (q < 2.8) { // (the wordsmith's ring: a round of stone let into the boards)
    const n = Math.floor(q / 0.66), t = ((Math.atan2(dy, dx) / PI2) * mx(1, n * 7) + 20) % mx(1, n * 7), e = mn(ab(q - RING.r0), ab(q - RING.r1)), joint = mn(ab(q - Math.round(q / 0.66) * 0.66), n ? (mn(t % 1, 1 - (t % 1)) * q * PI2) / (n * 7) : 9) < 0.028;
    S.m = q > 2.7 ? IRON : FLAG; S.cx = NaN; S.v = q > 2.7 ? 0.8 : (h2(n, Math.floor(t), 186) - 0.5) * 0.7 - (joint ? 1.2 : 0); S.lit = 4.4 + S.v;
    if (e < 0.045) { S.m = STONE; S.row = 4; S.glow = e < 0.022 ? 8 : 7; return; }
    if (joint && q < RING.r1) { S.m = STONE; S.row = 4; S.glow = q > 1.35 ? 6 : q > 0.75 ? 5 : 4; return; }
    if (q > RING.r0 && q < RING.r1) { const a = (Math.atan2(dy, dx) / PI2) * 14 + 14, m = Math.floor(a), u = ((a - m - 0.5) * PI2 * 2.27) / 14; if (sign(m * 3, u / 0.16, (q - 2.27) / 0.17, 0.2)) { S.m = STONE; S.row = 4; S.glow = 7; } }
  }
}
const SKIN: Skin = { ...TOWN, head: undefined, floor: (x, y) => floorSkin(x, y), hole, foot: () => -1, air: () => false,
  stone: (px, py, pz, u, nx, ny, nz, what) => TOWN.stone(px, py, pz, u, nx, ny, nz, what) };

/** THE GATE to the next endless level: two posts of stone bound in iron, a great beam, three sockets in it for the words (rim.gd `sockets`), the dark between with a grating of cold light. */
export const GATE = { x: 8.5, y: 6.5 }, SOCKETS = [-0.64, 0.05, 0.74], SOCKET_Z = 3.1;
function gate(): void {
  const put = at(GATE.x, GATE.y);
  put((a, b, z) => mn(mx(ab(ab(a) - 1.16) - 0.27, ab(b) - 0.3, z - 2.7), mx(ab(ab(a) - 1.16) - 0.36, ab(b) - 0.38, z - 0.24), mx(ab(a) - 1.52, ab(b) - 0.28, ab(z - 3.08) - 0.38 - 0.12 * mx(0, 1 - ab(a) / 1.5)), mx(ab(a) - 0.9, ab(b) - 0.2, ab(z - 2.62) - 0.2, 0.88 - Math.hypot(a, mx(0, z - 1.78)))), STONE, 1.55, 3.6, { ry: 0.4, v: (a, b, z) => (z > 0.26 && z < 2.68 && ab(((z + 0.42) % 0.84) - 0.42) < 0.05 && ab(ab(a) - 1.16) < 0.28 ? ((S.m = IRON), 0.8) : b > 0.26 && SOCKETS.some((c) => ab(Math.hypot(a - c, z - SOCKET_Z) - 0.17) < 0.045) ? ((S.m = IRON), 1.2) : b > 0.26 && SOCKETS.some((c) => Math.hypot(a - c, z - SOCKET_Z) < 0.13) ? -3 : 0.2) });
  // (its two leaves of iron stand open; between them nothing but the dark)
  put((a, b, z) => mx(ab(a) - 0.9, ab(b + 0.12) - 0.05, z - 2.66, Math.hypot(a, mx(0, z - 1.78)) - 0.9), IRON, 0.95, 2.7, { ry: 0.3, d: -0.02, v: (a, _b, z) => (ab(a) < 0.03 ? -1 : ab(((a / 0.3 + 20.5) % 1) - 0.5) < 0.14 || ab(((z / 0.6 + 20) % 1) - 0.5) < 0.06 ? -0.8 : -3.6) });
  put((a, b, z) => mn(mx(ab(ab(a) - 1.16) - 0.025, ab(b - 0.4) - 0.14, ab(z - 2.2) - 0.025), mx(ab(ab(a) - 1.16) - 0.07, ab(b - 0.31) - 0.03, ab(z - 2.12) - 0.16)), IRON, 1.3, 2.32, { ry: 0.6, z0: 1.9, d: 0.3, clear: true, safe: true, v: () => 1 });
  for (const s of [-1, 1]) { lantern(GATE.x + s * 1.16, GATE.y + 0.48, 1.85, 0.12); A.lamp(GATE.x + s * 1.16, GATE.y + 0.85, 1.7, 3.6, 0.95, { fall: 2.4, dark: true }); }
}
/** THE RECORD STONE: a slab as tall as the gate's posts, a line cut round it, room for a notch to every endless level (cut by godot, rim_anew.gd). */
export const RECORD = { x: 5.5, y: 9.5 }, TROPHIES = { x: 11.5, y: 5.5 }, MOUNTS = [-1.02, -0.34, 0.34, 1.02];
function record(): void {
  // (its shoulders worn round, one corner of its foot gone, a lichen on the side away from the lamp; cracked once and held by two cramps of iron at the edge, clear of what is cut into it)
  at(RECORD.x, RECORD.y)((a, b, z) => { const chip = 0.06 * mx(0, noise(a * 6 + 2, z * 6 + b * 5, 660) - 0.68) * 3; return mn(mx(ab(a) - 0.46 + chip, ab(b) - 0.17, z - 1.95 + 0.5 * mx(0, ab(a) - 0.12) + 0.5 * mx(0, ab(a) - 0.36), (ab(a) + ab(b)) * 0.7071 - 0.425), mx(ab(a) - 0.52, ab(b) - 0.29, z - 0.2 + 0.03 * noise(a * 7, b * 7, 661), 0.12 - Math.hypot(a - 0.56, b - 0.33, z - 0.2)), mx(ab(a) - 0.49, ab(b) - 0.215, ab(z - 0.23) - 0.05)) * 0.92; }, STONE, 0.52, 1.95, { ry: 0.32, v: (a, b, z) => {
    const e = mn(0.46 - ab(a), 1.9 - z - 0.5 * mx(0, ab(a) - 0.12) - 0.5 * mx(0, ab(a) - 0.36), z - 0.28);
    if (z < 0.3) return ab(z - 0.19) < 0.014 ? 1 : (noise(a * 8 + b * 8, z * 8, 662) > 0.66 ? -0.7 : 0.1);
    if (b < 0.15) return a > 0.4 ? (noise(b * 14, z * 5, 663) > 0.64 ? -0.8 : 0) + (ab(((z / 0.52 + 9) % 1) - 0.5) < 0.02 ? -0.8 : 0.1) : 0.1;
    if (ab(e - 0.07) < 0.014) return -1.8;
    if (e < 0.056) return ab(((z * 5.5 + a * 5.5 + 20) % 1) - 0.5) < 0.1 ? -0.9 : 0.5; // (a border of short strokes)
    if (e < 0.1) return 1.6;
    const c = a - 0.3 + 0.1 * (z - 0.4) + 0.05 * (noise(z * 7, 3, 664) - 0.5);
    if (z < 0.78 && ab(c) < 0.011) return -1.9;
    if (z < 0.74 && ab(c) < 0.075 && mn(ab(z - 0.46), ab(z - 0.64)) < 0.017) return (S.m = IRON), ab(ab(c) - 0.06) < 0.014 ? 2.6 : 1.2;
    return 1.2 + (noise(a * 8, z * 5, 187) - 0.5) * 0.7 - (noise(a * 5 + 7, z * 3.4, 665) > 0.72 ? 0.55 : 0);
  } });
}
/** THE TROPHIES: a low wall of timber and iron, four mounts for the shards of the tablet. */
function trophies(): void {
  at(TROPHIES.x, TROPHIES.y)((a, b, z) => mn(mx(ab(a) - 1.42, ab(b) - 0.13, z - 1.28), mx(ab(ab(a) - 1.42) - 0.09, ab(b) - 0.18, z - 1.44), mx(ab(a) - 1.5, ab(b) - 0.21, ab(z - 1.3) - 0.05), mx(ab(a) - 1.48, ab(b) - 0.24, z - 0.16)), WOOD, 1.55, 1.5, { ry: 0.28, v: (a, b, z) => { if (b > 0.1 && z > 0.3 && z < 1.2) for (const c of MOUNTS) { const u = ab(a - c), w = z - 0.78, q = mx(u - 0.21, ab(w) - 0.27, u + ab(w) * 0.75 - 0.33); if (q < 0) return q > -0.045 ? ((S.m = IRON), 1.2) : ((S.m = IRON), -2.6); } if (ab(ab(a) - 1.42) < 0.095 && z > 0.16 && z < 1.25) return ab(z - 0.36) < 0.05 || ab(z - 1.08) < 0.05 ? ((S.m = IRON), Math.hypot(ab(a) - 1.42, mn(ab(z - 0.36), ab(z - 1.08))) < 0.022 ? 2.4 : 0.5) : (noise(z * 1.6, a * 16, 666) > 0.66 ? -0.8 : 0.4); if (ab(z - 1.3) < 0.055 || z < 0.16) return ab(((a / 0.94 + 9.2) % 1) - 0.5) > 0.485 ? -1.4 : 0.9 + (noise(a * 2.2, z * 20, 667) > 0.66 ? -0.7 : 0); const q = a * 4.2 + 20 + 0.16 * Math.sin(a * 9), k = Math.floor(q), n = noise(z * 1.4, q * 5, 668); return q - k < 0.09 ? -1.6 : ab(z - 0.24) < 0.016 && ab(q - k - 0.5) < 0.08 ? 1.2 : (h2(k, 2, 188) - 0.5) * 1.2 + (n > 0.68 ? -0.8 : n < 0.26 ? 0.4 : 0) - (z < 0.34 ? 0.4 : 0); } });
}
/** (from where to where, in degrees, the rail is away for the portal) */
const OPEN = [221, 254];
const bay = (an: number): [number, number] => { const q = (((an / PI2) % 1 + 1) % 1) * 48 - 0.5, i = Math.floor(q); return [i, q - i]; }, tied = (an: number): boolean => { const i = (bay(an)[0] + 48) % 48; return i === 9 || i === 22 || i === 41; };
/** A rail of iron round the outside, low, posts at every other step; toward the eye too: it hides nobody. */
function rail(): void {
  const add = (o: Parameters<typeof A.add>[0]): ReturnType<typeof A.add> => A.add(o);
  // (away where the portal hangs over the edge)
  const away = (x: number, y: number): boolean => { const t = (Math.atan2(y - C, x - C) * 57.2958 + 360) % 360; return t > OPEN[0] && t < OPEN[1]; };
// (bars from post to post, in sockets, each a little bent by what has been leant on it; in three bays the bar is gone and a rope does)
  arc(DECK - 0.18, DECK - 0.1, 0.2, 0.64, 0, 360, (_u, _r, _z, an) => (tied(an) ? CANVAS : IRON), { off: 0, add: (o) => (portalOn() && away((o.box[0] + o.box[3]) / 2, (o.box[1] + o.box[4]) / 2) ? (o as never) : add(o)), cut: 7.5, stand: true, clear: true, f: (_u, _r, z, an) => { const [i, t] = bay(an), sag = 4 * t * (1 - t) * (tied(an) ? 0.1 : 0.03 * (h2(i, 1, 670) - 0.35)); return mn(ab(z - 0.33 + sag * 0.6), ab(z - 0.59 + sag)) - (mn(t, 1 - t) < 0.07 ? 0.038 : 0.022); }, v: (u, _r, _z, an) => (tied(an) ? (((u * 11 + 60) % 1) < 0.4 ? -1.6 : 0) : mn(bay(an)[1], 1 - bay(an)[1]) < 0.07 ? -0.8 : -1.6) });
  for (let i = 0; i < 48; i++) { const t = ((i + 0.5) / 48) * PI2; const X = C + Math.cos(t) * (DECK - 0.14), Y = C + Math.sin(t) * (DECK - 0.14); if (portalOn() && away(X, Y)) continue; at(X, Y)((a, b, z) => mn(mx(oct(a, b, 0.045), z - 0.62), Math.hypot(a, b, z - 0.66) - 0.07), IRON, 0.1, 0.74, { d: 0.02, clear: true }); }
}
/** The kerb round the pit: short posts of iron with a chain between, open where the tongue goes out. */
function kerb(): void {
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * PI2, u = ((i + 1) / 20) * PI2, P = (q: number, r = PIT + 0.16): [number, number] => [C + Math.cos(q) * r, C + Math.sin(q) * r], [X, Y] = P(t), [U, V] = P(u), way = ab((((t - TONGUE.at) / PI2 + 1.5) % 1) - 0.5) * PI2, mid = ab((((t + PI2 / 40 - TONGUE.at) / PI2 + 1.5) % 1) - 0.5) * PI2;
    if (way > 0.13) at(X, Y)((a, b, z) => mn(mx(oct(a, b, 0.06), z - 0.46), mx(oct(a, b, 0.09), z - 0.08), Math.hypot(a, b, z - 0.5) - 0.085), IRON, 0.12, 0.6, { v: (_a, _b, z) => (z > 0.42 ? 1 : 0), clear: true });
    if (mid > 0.17) { const mxx = (X + U) / 2, my = (Y + V) / 2; at(mxx, my)((a, b, z) => { const L = Math.hypot(U - X, V - Y), s = (a * (U - X) + b * (V - Y)) / L, w = (b * (U - X) - a * (V - Y)) / L; return mx(Math.hypot(w, z - 0.44 + 0.16 * (1 - (2 * s / L) ** 2)) - 0.022 - 0.014 * Math.sin(s * 40), ab(s) - L / 2); }, IRON, ab(U - X) / 2 + 0.05, 0.5, { ry: ab(V - Y) / 2 + 0.05, z0: 0.2, clear: true, v: () => 0.6 }); }
  }
}
/** Hewn timber: `u` along it, `w` across. */
const hewn = (u: number, w: number, s: number): number => { const n = noise(u * 1.4, w * 17 + s, 672), k = Math.floor(u / 0.46 + s * 0.3); return (h2(k, s, 673) - 0.5) * 0.7 + (n > 0.68 ? -0.8 : n < 0.27 ? 0.45 : 0) + (ab(w - 0.04 * Math.sin(u * 1.7 + s)) < 0.009 && noise(u * 0.7, s, 674) > 0.42 ? -1.3 : 0); };
/** THE GREAT CRANE over the shaft: its foot outside the rail, its arm of timber, a chain straight down into the dark, a cage of lamps on it below. */
function crane(): void {
  const F = [18.55, 4.85], TIP = [14.2, 10.2], dx = TIP[0] - F[0], dy = TIP[1] - F[1], L = Math.hypot(dx, dy), c = dx / L, s = dy / L, T = (f: F3): F3 => (x, y, z) => f((x - F[0]) * c + (y - F[1]) * s, (y - F[1]) * c - (x - F[0]) * s, z), H = 5.6;
  A.add({ f: T((u, w, z) => mn(mx(ab(u) - 0.2, ab(w) - 0.2, z - H - 0.5), capsule(u, w, z, [0, 0, 3.4], [2.5, 0, H - 0.2], 0.12, 0.11), mx(ab(u) - 0.34, ab(w) - 0.34, z - 0.3))), m: T((u, w, z) => (z < 0.3 || ab(((z / 1.3) % 1) - 0.5) < 0.05 && mx(ab(u), ab(w)) < 0.24 ? IRON : WOOD)), stand: true, d: F[0] + F[1], clear: true, v: T((u, w, z) => (z < 0.3 ? (Math.hypot(ab(u) - 0.27, ab(w) - 0.27) < 0.035 ? 2.2 : 0.6) : S.m === IRON ? (ab(((z / 1.3) % 1) - 0.5) < 0.012 ? 2 : 0.3) : hewn(z, ab(u) > ab(w) ? w : u + 3, 1))), box: [F[0] - 2.6, F[1] - 0.5, 0, F[0] + 0.5, F[1] + 2.8, H + 0.6] });
  A.add({ f: T((u, w, z) => mn(mx(ab(w) - 0.13, ab(z - H) - 0.15, -1.6 - u, u - L - 0.25), capsule(u, w, z, [0, 0, H + 0.5], [L - 0.3, 0, H + 0.12], 0.032, 0.032), mx(Math.hypot(u - L, z - H) - 0.3, ab(w) - 0.09), mx(ab(u + 1.25) - 0.4, ab(w) - 0.36, ab(z - H + 0.1) - 0.42))), m: T((u, _w, z) => (Math.hypot(u - L, z - H) < 0.32 || u < -0.8 ? IRON : ab(((u / 1.7 + 9) % 1) - 0.5) < 0.035 ? IRON : WOOD)), stand: true, d: TIP[0] + TIP[1] - 0.4, clear: true, v: T((u, w, z) => { if (u < -0.82) { const p = u + 1.25, q = z - H + 0.1, e = [0.4 - ab(p), 0.36 - ab(w), 0.42 - ab(q)].sort((x, y) => x - y)[1]; return e < 0.022 ? 1.5 : e < 0.09 ? (ab((((p + w + q) / 0.15 + 20) % 1) - 0.5) < 0.15 && e > 0.035 && e < 0.075 ? 2.2 : -0.6) : ab(ab(p + w * 0.7) - 0.1) < 0.014 && ab(q) < 0.12 ? ((S.m = CANVAS), -0.8) : noise(p * 4 + w * 4, q * 4, 671) > 0.62 ? -0.9 : -0.1; } const r = Math.hypot(u - L, z - H); return r < 0.32 ? (r > 0.25 ? 1 : r < 0.07 ? 1.6 : -0.6) : S.m === IRON ? 0.4 : hewn(u, w + z * 0.7, 2) + (z > H + 0.13 ? 0.8 : 0); }), box: [TIP[0] - 0.5, F[1] - 1.8, H - 0.6, F[0] + 1.6, TIP[1] + 0.5, H + 0.6] });
  at(TIP[0], TIP[1])((a, b, z) => mx(oct(a, b, 0.036 + 0.022 * Math.sin(z * 22)), z - H + 0.2), IRON, 0.09, H - 0.2, { z0: -0.75, clear: true, safe: true, d: -0.2, v: () => 0.9 });
  // (and at its end what it is let down for: a cage of iron with a lamp in it, going down to those below)
  at(TIP[0], TIP[1])((a, b, z) => mn(mx(oct(a, b, 0.3), ab(z + 0.86) - 0.04), mx(oct(a, b, 0.3), ab(z + 1.5) - 0.05), mx(ab(oct(a, b, 0.27)) - 0.02, ab(((Math.atan2(b, a) / PI2) * 8 + 8.5) % 1 - 0.5) * 0.24 - 0.025, ab(z + 1.18) - 0.34), mx(oct(a, b, 0.05), ab(z + 0.78) - 0.1)), IRON, 0.36, -0.66, { z0: -1.6, clear: true, safe: true, d: -0.2, v: () => 0.8 });
  at(TIP[0], TIP[1])((a, b, z) => mx(oct(a, b, 0.14), ab(z + 1.2) - 0.17), EMBER, 0.2, -1, { z0: -1.4, clear: true, safe: true, d: -0.21, v: (_a, _b, z) => light(EMBER, z > -1.1 ? 6 : 8) }); A.lamp(TIP[0], TIP[1], -1.2, 3, 0.9, { fall: 2, dark: true });
}
export const RIM_FOLK: [string, number, number][] = [['stranger', 4.5, 11.5], ['armourer', 17.5, 9.5], ['mystic', 18.5, 13.5], ['wordsmith', 10.5, 17.5]];
/** THE LANDING as it opens (`step`): 0 shut, 1 a cross of light in its seams, 2 to 5 its four plates drawn back, 6 the way down, light at the bottom of it. */
let landing = 0;
/** Sets the landing's dot; false: as it lies shut. */
function opened(x: number, y: number): boolean {
  const a = x - C - TONGUE.out * Math.cos(TONGUE.at), b = y - C - TONGUE.out * Math.sin(TONGUE.at), q = Math.hypot(a, b), cross = mn(ab(a), ab(b)); if (q > 0.86 || !landing) return false;
  const gap = [0, 0.03, 0.12, 0.3, 0.5, 0.72, 9][landing];
  if (cross > gap + 0.05) return false;
  if (cross > gap) { S.m = STONE; S.row = 4; S.glow = 6; return true; }
  if (landing < 2) { S.m = STONE; S.row = 4; S.glow = 8; return true; }
  // (looking down it: rings of its wall, each darker, then lit again from below; the light itself, off toward the eye's far side)
  const u = a + 0.12, w = b + 0.12, r = Math.hypot(u, w), n = Math.floor(r / 0.15), t = (Math.atan2(w, u) / PI2) * (6 + n * 4) + 40;
  if (r < 0.17) { S.m = STONE; S.row = 4; S.glow = r < 0.09 ? 8 : 7; return true; }
  if (r < 0.42) { S.m = STONE; S.row = 4; S.glow = ((r / 0.15) % 1) < 0.18 || (t % 1) < 0.12 ? 2 : 6 - n; return true; }
  S.m = STONE; S.v = ((r / 0.15) % 1) < 0.18 || (t % 1) < 0.1 ? -4 : -1.2 - n * 0.35; S.lit = 1.5; return true;
}
const MOUNT_Z = 0.78, FRONT = TROPHIES.y + 0.13;
/** THE TROPHIES, each on its mount: a skull on a rag of violet; a clod of the swamp with an amber eye; a white mask under a black hat, a brush; a moth's face. */
function trophy(i: number): void {
  const put = (f: F3, m: number | F3, v?: F3): void => at(TROPHIES.x + MOUNTS[i], FRONT)(f, m, 0.42, 1.42, { ry: 0.34, z0: 0.24, d: TROPHIES.x + TROPHIES.y + 0.2 - (TROPHIES.x + MOUNTS[i] + FRONT), /* (all of them just before the wall they hang on, however far along it) */ clear: true, safe: true, v }), Z = MOUNT_Z;
  if (i === 0) {
    put((a, b, z) => mx(ab(a + 0.03 * Math.sin(z * 14)) - 0.2, ab(b - 0.05 - 0.02 * Math.sin(a * 22)) - 0.035, z - Z + 0.02, Z - 0.44 + 0.08 * ab(Math.sin(a * 13)) - z), PURPLE, (a) => (ab(((a * 9 + 9) % 1) - 0.5) < 0.12 ? -1.2 : 0.8));
    put((a, b, z) => mx(mn(Math.hypot(a, (b - 0.12) * 1.1, (z - Z - 0.14) * 1.02) - 0.21, mx(ab(a) - 0.1, ab(b - 0.17) - 0.1, ab(z - Z + 0.08) - 0.08)), -(Math.hypot(ab(a) - 0.085, b - 0.31, z - Z - 0.12) - 0.075), -(Math.hypot(a, b - 0.33, (z - Z - 0.01) * 0.8) - 0.045)), CANVAS, (a, b, z) => (z < Z - 0.03 && b > 0.2 && ab(((a * 22 + 9) % 1) - 0.5) < 0.16 ? -3 : Math.hypot(ab(a) - 0.085, z - Z - 0.12) < 0.07 && b < 0.3 ? -4 : 2.2));
  } else if (i === 1) {
    put((a, b, z) => mn(Math.hypot(a, (b - 0.1) * 1.2, z - Z - 0.06) - 0.23 - 0.035 * noise(a * 12, z * 12 + b * 5, 233), capsule(a, b, z, [0.03, 0.08, Z - 0.1], [-0.05, 0.1, Z - 0.44], 0.07, 0.02), capsule(a, b, z, [-0.08, 0.08, Z - 0.1], [-0.15, 0.08, Z - 0.34], 0.045, 0.015)), WOOD, (a, b, z) => { const q = Math.hypot(a, (z - Z - 0.07) * 1.3); return q < 0.115 && b > 0.1 ? (ab(a) < 0.025 ? -4 : light(EMBER, q < 0.07 ? 7 : 5)) : q < 0.15 && b > 0.1 ? -2.6 : noise(a * 9, z * 9, 234) > 0.55 ? ((S.m = LEAF), -0.6) : -0.4; });
  } else if (i === 2) {
    put((a, b, z) => mn(mx(Math.hypot(a * 1.25, (z - Z - 0.02)) - 0.21, ab(b - 0.1 + a * a * 0.8) - 0.05), 9), CANVAS, (a, _b, z) => (ab(ab(a) - 0.075) < 0.04 && ab(z - Z - 0.05) < 0.014 ? -5 : ab(a) < 0.045 && ab(z - Z + 0.1) < 0.012 ? -3 : 3.4));
    put((a, b, z) => mn(mx(Math.hypot(a, b - 0.1) - 0.32, ab(z - Z - 0.2 - 0.08 * a) - 0.022), mx(Math.hypot(a, b - 0.1) - 0.17 + (z - Z - 0.2) * 0.3, z - Z - 0.4, Z + 0.2 - z)), IRON, (_a, _b, z) => (ab(z - Z - 0.25) < 0.025 ? 1.6 : -1.6));
    put((a, b, z) => mn(capsule(a, b, z, [-0.26, 0.2, Z - 0.34], [0.14, 0.2, Z - 0.08], 0.022, 0.022), capsule(a, b, z, [-0.36, 0.2, Z - 0.41], [-0.26, 0.2, Z - 0.34], 0.012, 0.045)), (a) => (a < -0.25 ? IRON : WOOD), (a) => (a < -0.25 ? -3 : 1.6));
  } else {
    put((a, b, z) => mn(mx(ab(a) - 0.34 + ab(z - Z - 0.08) * 0.75, ab(b - 0.07) - 0.035, ab(z - Z - 0.02) - 0.26 + 0.14 * ab(Math.sin(a * 9))), Math.hypot(a * 1.15, (b - 0.1) * 1.3, (z - Z - 0.02) * 0.95) - 0.17), IRON, (a, b, z) => (Math.hypot(ab(a) - 0.085, z - Z - 0.05) < 0.068 ? (Math.hypot(ab(a) - 0.085, z - Z - 0.05) < 0.025 ? ((S.m = CANVAS), -5) : ((S.m = CANVAS), 2.6)) : ab(a) > 0.17 ? (Math.hypot(ab(a) - 0.25, z - Z - 0.06) < 0.045 ? ((S.m = PURPLE), 1.6) : 0.9) : (noise(a * 24, z * 12, 235) - 0.5) * 2 + 0.2));
    put((a, b, z) => mn(capsule(ab(a), b, z, [0.05, 0.14, Z + 0.16], [0.2, 0.16, Z + 0.36], 0.02, 0.012), mx(ab(ab(a) - 0.06 - (z - Z - 0.16) * 0.75) - 0.045 * (1 - (z - Z - 0.16) * 3), ab(b - 0.15) - 0.012, Z + 0.16 - z, z - Z - 0.35)), IRON, () => 1.4);
  }
}
/** THE TABLET'S FOUR SHARDS in the bench, over the wordsmith's slab: `i` one of them lying there dark, `lit`: how far it burns (0 to 3). */
function shard(i: number, lit: number): void {
  const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1;
  at(10.5, 18.5)((a, b, z) => { const u = a * sx, w = b * sy, g = lit ? 0.004 : 0.022; return mx(g + 0.02 * Math.sin(w * 30 + i) - u, g + 0.02 * Math.sin(u * 26 + i * 2) - w, u - 0.27, w - 0.2, (u + w) * 0.7071 - 0.29, ab(z - 0.655) - 0.03); }, IRON, 0.3, 0.7, { ry: 0.24, z0: 0.62, d: 0.03, clear: true, safe: true, v: (a, b, z) => { const u = a * sx, w = b * sy, line = lit ? mn(u, w) < 0.2 - u * 0.2 : ab(u - 0.04 - w * 1.2) < 0.022; return z > 0.66 && line ? light(TEAL, lit ? 5 + lit : 3) : z > 0.66 ? (lit ? 0.8 : -0.6) : -1.6; } });
}
export function layRim(layout: Layout, step = 0): Pick<Laid, 'movers' | 'more'> {
  landing = step;
  A.setLight(-0.62, 1.15, 6.4, -5.2, 6.3);
  A.colours(STUFFS, TORCH, day, { second: CYAN, secondMix: [0.6, 0.88] });
  FIRES.length = 0; setRing(RING.x, RING.y);
  const n = layout.w * layout.h, zero = new Array(n).fill(0), L = { ...layout, cut: zero, height: zero, stair: zero, tiles: layout.tiles.map((_t, c) => { const i = c % layout.w, j = Math.floor(c / layout.w); return Math.hypot(i + 0.5 - C, j + 0.5 - C) < DECK + 0.9 ? 1 : 0; }) } as Layout;
  A.begin(L, SKIN, 0.3); layWalls(() => false); tell(UNTOLD);
  // THE LIGHT from far up the shaft: broad fields of it, board by board, none where a fire burns
  const FIRE = [[7.5, 5.5, 2.2], [5.5, 7.5, 2.2], [15.5, 5.5, 2.4], [17.5, 16.5, 2.4], [14.5, 19.5, 2.4], [7.5, 17.5, 1.6], [18.4, 9, 4.4], [18.4, 13.8, 2.6], [12.5, 7.5, 2], [10.5, 17.5, 3.4], [11.5, 5.5, 2.1], [8.5, 6.5, 2.2], [6.4, 10.4, 2.7], [4.2, 11.6, 1.7], [5, 14.4, 3.6]];
  A.open({ x0: 0, y0: 0, x1: A.W, y1: A.H, f: (x0, y0) => { const a = S.cx, b = S.cy, m = S.m, v = S.v, l = S.lit; S.cx = NaN; S.cy = NaN; boards(x0, y0); const x = Number.isNaN(S.cx) ? x0 : S.cx, y = Number.isNaN(S.cx) ? y0 : S.cy; S.cx = a; S.cy = b; S.m = m; S.v = v; S.lit = l; if (Math.hypot(x0 - 6.4, y0 - 10.5) < 3.2) return false; if (noise(x * 0.2 + 4.1, y * 0.2, 189) + 0.2 * noise(x * 0.7, y * 0.7, 190) <= 0.6) return false; for (const [u, w, q] of FIRE) if (Math.hypot(x - u, y - w) < q) return false; return true; }, hull: () => false });
  // WHAT ONE USES
  // (one of the braziers stood where the portal hangs)
  for (const p of layout.props) if (!(portalOn() && p.kind === 'brazier' && p.x === 7.5 && p.y === 5.5) && ['forge', 'rack', 'trough', 'anvil', 'armourer', 'mystic', 'tentTable', 'rug', 'wordsmith', 'runeSlab', 'runeRing', 'runeStone', 'stash', 'stranger', 'brazier'].includes(p.kind)) thing(p.kind, p.x, p.y);
  if (portalOn()) standPortal(); else { waypoint(12.5, 7.5); gate(); } record(); trophies(); kerb(); rail(); crane();
  for (let q = 0; q < 28; q++) { const a = (q / 28) * PI2, b = ((q + 1) / 28) * PI2; A.vein({ ax: RING.x + Math.cos(a) * 2.3, ay: RING.y + Math.sin(a) * 2.3, bx: RING.x + Math.cos(b) * 2.3, by: RING.y + Math.sin(b) * 2.3, wa: 0.05, wb: 0.05, r: 1.5, k: 0.62, z: 0.05 }); }
  A.vein({ ax: 10.4, ay: 18.5, bx: 10.6, by: 18.5, wa: 0.05, wb: 0.05, r: 1.4, k: 0.8, z: 0.8 });
  // (where the map has the kept words' stand: tackle, a coil of rope on a chest; a lamp by the stranger and one by the record stone)
  crate(7.45, 15.5, 0, 0.27, 0.1); at(7.45, 15.5)((a, b, z) => { const q = Math.hypot(a, b); return mn(Math.hypot(q - 0.2, z - 0.61) - 0.07, Math.hypot(q - 0.17, z - 0.72) - 0.065); }, CANVAS, 0.32, 0.85, { z0: 0.5, d: 0.02, v: (a, b) => (((Math.atan2(b, a) * 6 + 50) % 1) < 0.4 ? 0.8 : -1) });
  // (the mystic's own goods, under his cloth)
  crate(17.45, 12.4, 0, 0.27); crate(17.5, 12.42, 0.54, 0.2, 0.3); sack(18.5, 12.45, 0, 0.95); thing('barrel', 19.45, 12.45); sack(17.4, 13.3, 0, 0.75); crate(19.5, 13.35, 0, 0.24, 0.2);
  // (THE STRANGER'S POST, one of those that carry the works: as thick as he is wide, bound in iron, set down through the deck, a brace to the rail. No lamp near him)
  at(3.7, 11.5)((a, b, z) => mn(mx(ab(a) - 0.3, ab(b) - 0.36, z - 2.9), mx(ab(a) - 0.36, ab(b) - 0.42, z - 0.16), mx(ab(a) - 0.35, ab(b) - 0.41, mn(ab(z - 2.72), ab(z - 0.52)) - 0.07), capsule(a, b, z, [0, 0, 2.3], [-0.95, 0.1, 0.3], 0.1, 0.1)), (a, b, z) => (mx(ab(a) - 0.305, ab(b) - 0.365) > 0 && a > -0.36 ? IRON : WOOD), 1.05, 2.95, { ry: 0.45, d: -0.1, v: (a, b, z) => (a > 0.26 ? leanDark(b, z) : -0.8) + (z > 2.86 ? 1 : S.m === IRON ? (ab(ab(a > 0.33 ? b : a) - 0.2) < 0.025 && mn(ab(z - 2.72), ab(z - 0.52)) < 0.025 ? 2.4 : 0.4) : hewn(z, a > 0.26 ? b : a + 2, 3) + (ab((a > 0.26 ? b : a) - 0.12 - 0.05 * Math.sin(z * 2.1)) < 0.012 && z > 0.9 ? -1.4 : 0) + (z > 2.4 && noise(b * 9 + a * 9, z * 4, 675) > 0.6 ? -0.6 : 0)) });
  // (what it is for: the works' ropes are made fast to it; a coil of one on its peg, an iron cleat over that)
  at(3.7, 11.5)((a, b, z) => mn(Math.hypot(Math.hypot(a, (z - 1.42) * 0.8) - 0.2, b - 0.42) - 0.055, Math.hypot(Math.hypot(a, (z - 1.38) * 0.76) - 0.17, b - 0.5) - 0.05), CANVAS, 0.3, 1.8, { ry: 0.6, z0: 1.0, d: 0.1, clear: true, v: (a, _b, z) => (((Math.atan2(z - 1.4, a) * 5 + 50) % 1) < 0.35 ? -1.4 : 0) });
  at(3.7, 11.5)((a, b, z) => mn(mx(ab(a) - 0.035, ab(b - 0.46) - 0.12, ab(z - 1.6) - 0.035), mx(ab(a) - 0.24, ab(b - 0.46) - 0.04, ab(z - 2.2) - 0.045), mx(ab(a) - 0.05, ab(b - 0.4) - 0.07, ab(z - 2.2) - 0.05)), IRON, 0.3, 2.3, { ry: 0.6, z0: 1.5, d: 0.11, clear: true, v: () => 1 });
  for (const [x, y, z] of [[3.12, 14.62, 1.95], [3.5, 8.12, 1.6]]) { at(x, y)((a, b, h) => mn(mx(oct(a, b, 0.05), h - z - 0.42), mx(oct(a, b, 0.14 - h * 0.2), h - 0.3), capsule(a, b, h, [0, 0, z + 0.3], [0.34, 0.08, z + 0.38], 0.026, 0.024)), IRON, 0.45, z + 0.5, { safe: true, clear: true }); lantern(x + 0.34, y + 0.08, z, 0.02); A.lamp(x + 0.4, y + 0.12, z - 0.05, 4, 1.15, { fall: 2.6, dark: true }); }
  void light; void TEAL; void PURPLE; void EMBER;
  const movers: Mover[] = [], put = (kind: string, i: number, x: number, y: number, steps: (() => void)[]): void => { movers.push({ kind, i, x, y, steps: steps.map((f) => take(f)) }); };
  FIRES.forEach((f, i) => put('fire', i, f.x, f.y, Array.from({ length: 8 }, (_, n) => () => flame(f, n))));
  for (let i = 0; i < 4; i++) { put('trophy', i, TROPHIES.x, TROPHIES.y, [() => trophy(i)]); put('shard', i, 10.5, 18.5, [0, 1, 2, 3].map((l) => () => shard(i, l))); }
  put('iron', 0, 17.5, 10.5, [() => hotIron(17.5, 10.5)]);
  movers.push({ kind: 'landing', i: 0, x: C, y: C, steps: new Array(7).fill(null), again: [C + TONGUE.out * Math.cos(TONGUE.at) - 1, C + TONGUE.out * Math.sin(TONGUE.at) - 1, 0, C + TONGUE.out * Math.cos(TONGUE.at) + 1, C + TONGUE.out * Math.sin(TONGUE.at) + 1, 0.02] });
  A.seal();
  return { movers, more: { rows: A.rowsNow() } };
}
