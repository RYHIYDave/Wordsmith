// THE CAMP ANEW: the square inside Vellum's gate where the caravan has pitched, made solid as the town was (town_anew.ts), with the town's own stuffs and hand: everything
// one uses on the square it has today (assets/campclear/layout.json). Four lights again, one to each of its people: the forge, his field forge now, by the back row;
// the lamps of the mystic's green wagon; the ring; the street lamp the stranger stands by. In the middle the fire they all eat at. The houses round it, the
// gate, the city below are its grounds (camp_grounds.ts): here they only throw their shadows.
import * as A from './solid/world';
import type { Layout, Skin } from './solid/world';
import type { Laid, Mover } from './town_anew';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { leanFloor } from './lean';
import { CYAN, SKIN as TOWN, STUFFS, TORCH, day, sign, straw } from './town_anew';
import { HOUSES } from './camp_grounds';
import { BELL, bell, loaf, OVEN, oven, ovenFire, spout, water } from './camp_moments';
import { CANVAS, EMBER, FIRES, FLAG, IRON, LEAF, PURPLE, SNOW, STONE, TEAL, WOOD, at, portalOn, standPortal, bedroll, coals, crate, flames, lantern, light, sack, setRing, thing, wagon, waypoint, flame, hotIron, take, table } from './town_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, LOW = 0.32, RING = { x: 21.5, y: 28.5, r0: 1.92, r1: 2.62 };
const tone = (s: number): number => (s < 0.0625 ? -0.6 : s > 0.9375 ? 0.6 : (s - 0.5) * 0.3);
/** THE SQUARE'S FLAGS: broad, laid round no middle, their joints dark with moss; in the passage and the two streets cobbles. */
function flags(x: number, y: number): [number, number] {
  const street = x < 16 || y > 32 || x > 36, k = street ? 2.6 : 0.82, j = Math.floor(y * k), o = h2(j, 7, 203), u0 = x * k * (street ? 1.2 : 1) + o * 3, i = Math.floor(u0), fx = (u0 - i) / k, fy = (y * k - j) / k, w = 1 / k, s = h2(i, j, 204), ed = mn(fx, fy, w - fx, w - fy);
  S.cx = x - fx + w / 2; S.cy = y - fy + w / 2;
  if (ed < (street ? 0.03 : 0.022 + 0.05 * mx(0, noise(x * 5, y * 5, 205) - 0.6))) return [-1.0, 1];
  return [(street ? (s - 0.5) * 0.8 : tone(s) + (s > 0.8 ? 0.3 : 0)) + (noise(x * 0.4, y * 0.4, 206) - 0.5) * 0.6 + (w - fy < 0.07 || fx < 0.06 ? 0.3 : 0), 0];
}
/** The joints of the flags at y, as town_anew.ts `jointsAt` has them. */
export function flagJoints(y: number): { top: number; at: (near: number) => number } { const k = 0.82, j = Math.floor(y * k), o = h2(j, 7, 203); return { top: j / k, at: (near) => (Math.round(near * k + o * 3) - o * 3) / k }; }
function floorSkin(px: number, py: number): void {
  const [v, joint] = flags(px, py), dx = px - RING.x, dy = py - RING.y, q = Math.hypot(dx, dy);
  // (the chest's own small light burns no single stone right beside it: that read as a plank)
  { const a = S.cx - 30.5, b = S.cy - 27.5, r = Math.hypot(a, b); if (r < 1.5) (S.cx = 30.5 + (a / (r || 1)) * 1.5), (S.cy = 27.5 + (b / (r || 1)) * 1.5); }
  S.v = 0; const lean = leanFloor(px - 16, py - 19.5);
  S.m = FLAG; S.v = v + lean; S.lit = 3.5 + v * 0.8; // (the moon is only a sheen on them: the fires are what one sees by)
  if (q < 2.8) {
    const e = mn(ab(q - RING.r0), ab(q - RING.r1));
    if (e < 0.045) { S.m = STONE; S.row = 4; S.glow = e < 0.022 ? 8 : 7; return; }
    if (e < 0.085) S.v -= 0.9;
    if (joint && q < RING.r1) { S.m = STONE; S.row = 4; S.glow = q > 1.35 ? 6 : q > 0.75 ? 5 : 4; return; }
    if (q > RING.r0 && q < RING.r1) { const a = (Math.atan2(dy, dx) / 6.2832) * 14 + 14, n = Math.floor(a), u = ((a - n - 0.5) * 6.2832 * 2.27) / 14; if (sign(n * 3, u / 0.16, (q - 2.27) / 0.17, 0.2)) { S.m = STONE; S.row = 4; S.glow = 7; } }
    return;
  }
  // (straw where the carts and the hay stand; ash round the fire; leaves the wind has left in the corners)
  const st = mn(Math.hypot((px - 34.6) / 1.5, (py - 29.8) / 1.7), Math.hypot((px - 26.4) / 2.6, (py - 16.8) / 1.0));
  if (st < 1 && straw(px, py) > 0.74 + st * 0.22) (S.m = WOOD), (S.v = 1.2);
  const ash = Math.hypot(px - 25.6, py - 24.6);
  if (ash < 1.25 && ash + noise(px * 3, py * 3, 207) * 0.5 < 1.3) S.v -= 0.8;
  const i = Math.floor(px * 6), j = Math.floor(py * 6), near = mx(0, 1 - mn(px - 15.9, py - 13.9, ab(px - 36), ab(py - 32)) / 2.4);
  if (h2(i, j, 208) > 0.985 - near * 0.1 && Math.hypot(px * 6 - i - 0.5, (py * 6 - j - 0.5) * 1.7) < 0.42) (S.m = WOOD), (S.v = h2(i, j, 209) > 0.5 ? 1.8 : 0.4);
}
/** (under its edge the terrace and the arches are the grounds': camp_grounds.ts `mass`) */
const SKIN: Skin = { ...TOWN, floor: (x, y) => floorSkin(x, y), foot: (_k, _x, _y, z) => (z < -0.26 ? -1 : 9), air: () => false,
  // (heads of the terrace's low walls: worn stone, no snow here)
  stone: (px, py, pz, u, nx, ny, nz, what) => { if (nz > 0.6 && what === 2) { S.v = flags(px * 1.6, py * 1.6)[0] * 0.8 + 0.3; S.lit = 4.7 + S.v * 0.8; S.cx = NaN; return; } TOWN.stone(px, py, pz, u, nx, ny, nz, what); if (S.m === SNOW) (S.m = STONE), (S.v = 0.2); } };

/** A tent on two poles: its ridge along x or y, a patch or two, its mouth open toward the eye, a light in it or not. */
function ridgeTent(X: number, Y: number, alongY: boolean, m: number, lit: boolean, long = 1.15): void {
  const T = (f: F3): F3 => (alongY ? (a, b, z) => f(b, a, z) : f), put = (f: F3, k: number | F3, o: Parameters<ReturnType<typeof at>>[4] = {}): void => at(X, Y)(T(f), typeof k === 'number' ? k : T(k), long + 0.4, 1.95, { ry: long + 0.4, ...o, v: o.v && T(o.v) }), s = Math.round(X * 3 + Y);
  const slope = (w: number, z: number, u: number): number => (ab(w) * 0.86 + (z - 1.62 + 0.07 * (1 - (u / long) ** 2)) * 0.52);
  put((u, w, z) => mx(ab(slope(w, z, u)) - 0.028, ab(u) - long, 0.04 - z) * 0.9, m, { v: (u, w, z) => { const i = Math.floor(u / 0.42 + 9), j = Math.floor(z / 0.4); return h2(i + s, j, 210) > 0.84 ? ((S.m = [TEAL, PURPLE, CANVAS, WOOD][Math.floor(h2(i, s, 211) * 4)]), 0) : (ab(((u / 0.42 + 9) % 1) - 0.5) > 0.46 ? -0.7 : 0) + (noise(u * 3, z * 3 + w, 6) - 0.5) * 0.8 - (z < 0.2 ? 0.7 : 0); } });
  // (its far end shut; its mouth's two flaps tied back, the dark within)
  put((u, w, z) => mx(ab(u + long - 0.05) - 0.03, slope(w, z, 0), 0.04 - z), m, { v: () => -0.6 });
  put((u, w, z) => mx(ab(u - long + 0.03) - 0.025, slope(w, z, 0), 0.04 - z, 0.12 + mx(0, 1.35 - z) * 0.26 - ab(w)), m, { v: () => 0.4 });
  put((u, w, z) => mn(mx(oct(u - long - 0.04, w, 0.035), z - 1.85), mx(oct(u + long + 0.04, w, 0.035), z - 1.85), mn(...[1, -1].map((k) => capsule(u, w, z, [long + 0.02, 0, 1.6], [long + 0.02, k * 0.98, 0.02], 0.012, 0.012)))), WOOD, {});
  put((u, w, z) => mx(ab(u - long * 0.1) - long * 0.8, ab(w) - 0.36, z - 0.14), PURPLE, { v: () => 0.3 });
  if (lit) { const q = T((u, w) => u - long * 0.4 + w * 0); void q; A.lamp(X + (alongY ? 0 : long * 0.35), Y + (alongY ? long * 0.35 : 0), 0.7, 2.4, 0.9, { fall: 1.6, dark: true }); }
}
/** One who sits on a log at the fire, `to` where he looks; `what`: 0 a bowl, 1 a lute, 2 a cup and a wide hat. */
function sitter(X: number, Y: number, to: number, coat: number, what: number): void {
  const c = Math.cos(to), s = Math.sin(to), T = (f: F3): F3 => (a, b, z) => f(a * c + b * s, b * c - a * s, z), put = (f: F3, m: number, v?: F3): void => at(X, Y)(T(f), m, 0.75, 1.5, { v: v && T(v), d: 0.05 });
  put((u, w, z) => mn(mx(Math.hypot((u + 0.02) * 1.15, w) - 0.25 + mx(0, z - 0.6) * 0.18, z - 1.02 + ab(w) * 0.35, 0.36 - z) * 0.85, capsule(u, w, z, [0, 0.24, 0.92], [0.18, 0.28, 0.66], 0.09, 0.08), capsule(u, w, z, [0.18, 0.28, 0.66], [0.36, 0.08, 0.72], 0.08, 0.065), capsule(u, w, z, [0, -0.24, 0.92], [0.18, -0.28, 0.66], 0.09, 0.08), capsule(u, w, z, [0.18, -0.28, 0.66], [0.36, -0.08, 0.72], 0.08, 0.065)), coat, (_u, _w, z) => (ab(z - 0.5) < 0.03 ? ((S.m = WOOD), -0.8) : 0));
  put((u, w, z) => mn(capsule(u, ab(w), z, [0.05, 0.12, 0.46], [0.42, 0.15, 0.44], 0.1, 0.085), capsule(u, ab(w), z, [0.42, 0.15, 0.44], [0.4, 0.15, 0.08], 0.08, 0.06), mx(ab(ab(w) - 0.15) - 0.065, ab(u - 0.45) - 0.13, z - 0.12)), WOOD, (_u, _w, z) => (z < 0.2 ? -1.2 : -0.4));
  put((u, w, z) => mn(Math.hypot(u - 0.04, w, (z - 1.16) * 0.92) - 0.135, capsule(u, w, z, [0.15, 0, 1.18], [0.195, 0, 1.13], 0.02, 0.028)), WOOD, (u, w, z) => (u > 0.1 && ab(ab(w) - 0.05) < 0.02 && ab(z - 1.19) < 0.018 ? -3 : 2.3));
  if (what === 2) put((u, w, z) => mn(mx(Math.hypot(u - 0.02, w) - 0.3, ab(z - 1.27) - 0.022), mx(Math.hypot(u, w) - 0.15 + (z - 1.27) * 0.2, z - 1.45, 1.26 - z)), IRON, () => 0.6);
  else put((u, w, z) => mx(Math.hypot(u + 0.02, w, z - 1.2) - 0.165, u - 0.05 - (z - 1.2) * 0.8), what ? WOOD : CANVAS, () => (what ? -1.2 : 0.4));
  if (what === 1) { put((u, w, z) => mn(mx(Math.hypot((u - 0.34) * 2.2, (w + 0.1) * 0.95, z - 0.72) - 0.2), capsule(u, w, z, [0.32, 0, 0.76], [0.28, 0.62, 0.98], 0.035, 0.028)), WOOD, (u, w, z) => (Math.hypot(w + 0.1, z - 0.72) < 0.055 && u > 0.3 ? -2 : 1.6)); }
  else put((u, w, z) => mx(Math.hypot(u - 0.4, w) - 0.11 - (z - 0.74) * 0.3, ab(z - 0.76) - 0.055), what ? IRON : WOOD, (_u, _w, z) => (z > 0.79 ? 1.8 : 0.4));
}
function log(X: number, Y: number, alongY: boolean): void { at(X, Y)((a, b, z) => { const u = alongY ? b : a, w = alongY ? a : b; return mx(Math.hypot(w, z - 0.19) - 0.2 - 0.015 * Math.sin(u * 7), ab(u) - 0.62); }, WOOD, 0.7, 0.42, { v: (a, b, z) => { const u = alongY ? b : a, w = alongY ? a : b, q = Math.hypot(w, z - 0.19); return ab(u) > 0.6 ? (((q * 14) % 1) < 0.3 ? 0.4 : 1.6) : (noise(u * 2, Math.atan2(z - 0.19, w) * 3, 212) > 0.6 ? -0.8 : 0); } }); }
/** A handcart: two wheels, its box, its shafts on the ground; loaded or not. */
function handcart(X: number, Y: number, way: number, load: number, turn = 0): void {
  const c = Math.cos(way), s = Math.sin(way), T = (f: F3): F3 => (a, b, z) => f(a * c + b * s, b * c - a * s, z), put = (f: F3, m: number, v?: F3): void => at(X, Y)(T(f), m, 1.9, 1.7, { v: v && T(v) });
  const wheel = (u: number, w: number, z: number): number => { const q = Math.hypot(u, z - 0.42), an = Math.atan2(z - 0.42, u); return mx(mn(ab(q - 0.38) - 0.045, q - 0.08, mx(ab(Math.sin(an * 4 + turn)) * q * 0.36 - 0.025, q - 0.4)), ab(ab(w) - 0.56) - 0.04); };
  put((u, w, z) => mn(wheel(u, w, z), mx(ab(u) - 0.8, ab(w) - 0.46, ab(z - 0.6) - 0.04), mx(ab(u) - 0.8, ab(ab(w) - 0.46) - 0.04, ab(z - 0.76) - 0.18), mx(ab(ab(u) - 0.8) - 0.04, ab(w) - 0.46, ab(z - 0.76) - 0.18), capsule(u, ab(w), z, [0.8, 0.36, 0.62], [1.75, 0.3, 0.12], 0.04, 0.035)), WOOD, (_u, _w, z) => (((z * 8 + 20) % 1) < 0.14 ? -1 : 0.1));
  for (let i = 0; i < load; i++) { const u0 = -0.45 + (i % 3) * 0.45, z0 = 0.64 + Math.floor(i / 3) * 0.4, k = 0.19; put((u, w, z) => (i % 2 ? mx(ab(u - u0) - k, ab(w - 0.05) - k, ab(z - z0 - k) - k) : mx(oct(u - u0, w + 0.05, 0.22 - mx(0, z - z0 - 0.25) * 0.6), z0 - z, z - z0 - 0.42)), i % 2 ? WOOD : CANVAS, (u, w, z) => (i % 2 && mx(ab(u - u0), ab(w - 0.05), ab(z - z0 - k)) > k - 0.02 && mn(k - ab(u - u0), k - ab(w - 0.05)) < 0.04 ? 0.8 : 0)); }
}
const hay = (X: number, Y: number, z0: number, alongY: boolean): void => at(X, Y)((a, b, z) => mx(ab(alongY ? b : a) - 0.42, ab(alongY ? a : b) - 0.27, ab(z - z0 - 0.23) - 0.23) - 0.02 * noise(a * 14, b * 14 + z * 14, 213), WOOD, 0.5, z0 + 0.5, { z0, d: z0 * 0.1, v: (a, b, z) => (ab(ab(alongY ? b : a) - 0.2) < 0.025 ? -1.2 : 1.7 + (h2(Math.floor((a - b) * 18), Math.floor((a + b) * 6 + z * 12), 214) - 0.5) * 1.8) });
/** The lamp the stranger stands by: a post, an arm, the light hanging from it. */
function street(X: number, Y: number): void {
  at(X, Y)((a, b, z) => mn(mx(oct(a, b, 0.05), z - 2.45), mx(oct(a, b, 0.14 - z * 0.2), z - 0.3), capsule(a, b, z, [0, 0, 2.25], [0.42, 0, 2.42], 0.028, 0.024), mx(oct(a - 0.42, b, 0.012), ab(z - 2.33) - 0.1)), IRON, 0.6, 2.5, { safe: true });
  lantern(X + 0.42, Y, 1.98, 0.02); A.lamp(X + 0.42, Y + 0.02, 1.95, 4.6, 1.25, { fall: 2.8, dark: true });
}

/** The middle of the flag that a place is on: the moon's light goes stone by stone. */
function flagAt(x: number, y: number): [number, number] { const a = S.cx, b = S.cy; flags(x, y); const q: [number, number] = [S.cx, S.cy]; S.cx = a; S.cy = b; return q; }
/** The two carts across the street's mouth: where each stands, what it has on it. */
export const CARTS: [number, number, number][] = [[36.75, 25.6, 5], [36.75, 26.85, 3]];
/** (where the houses' own fronts close the square, and the two streets run on into the town: tools/check_corners.ts) */
const HOUSE_SIDES = [[15, 13, 37, 14], [36, 13, 37, 24], [15, 14, 16, 21], [10, 20, 16, 21], [10, 21, 11, 24]];
export type CampLaid = Pick<Laid, 'movers' | 'more'>;
/** (`step`: laid anew for what throws another light on the floor: 1 the way on asleep, 2 the oven lit) */
export function layCamp(layout: Layout, step = 0): CampLaid {
  A.setLight(-0.62, 1.15, portalOn() ? 6.1 : 5.3, -5.2, 4.7);
  A.colours(STUFFS, TORCH, day, { second: CYAN, secondMix: [0.6, 0.88] });
  FIRES.length = 0; setRing(RING.x, RING.y);
  const n = layout.w * layout.h, L = { ...layout, tiles: layout.tiles.map((t) => (t === 1 ? 1 : 0)), cut: new Array(n).fill(0), height: new Array(n).fill(0), stair: new Array(n).fill(0) } as Layout, floor = (i: number, j: number): boolean => layout.tiles[j * L.w + i] === 1;
  // THE TERRACE'S OWN EDGE: a low wall on the two sides toward the eye, its corners whole; on the far sides the houses stand (camp_grounds.ts)
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) if (!floor(i, j) && (floor(i - 1, j) || floor(i, j - 1) || floor(i - 1, j - 1) || (floor(i + 1, j - 1) && !floor(i + 1, j)) || (floor(i - 1, j + 1) && !floor(i, j + 1)) || ((j > 31 || i > 35 || (i < 16 && j > 23)) && [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 1]].some(([a, b]) => floor(i + a, j + b))))) L.tiles[j * L.w + i] = 2;
  A.begin(L, SKIN, LOW, undefined, () => [LOW, true]);
  // THE MOON comes through torn cloud: broad fields of it, none on the rest
  // (and none where a fire is the light one sees by, nor on the two waypoints, which burn by themselves)
  const FIRE = [[25.6, 24.6, 5.2], [20.1, 25.1, 2.6], [29.9, 19.9, 3], [34.5, 27.5, 2.6], [17.5, 22.5, 2], [33.5, 23, 2], [21.5, 28.5, 3.4], [31.8, 16.5, 5], [26.4, 17, 4], [16.4, 19.6, 2.1], ...(portalOn() ? [[20.6, 21.4, 3.4], [23.2, 19.8, 1.4]] : [])];
  A.open({ x0: 0, y0: 0, x1: A.W, y1: A.H, f: (x0, y0) => { const [x, y] = flagAt(x0, y0); if (noise(x * 0.13 + 1.7, y * 0.13, 215) + 0.22 * noise(x * 0.5, y * 0.5, 216) <= 0.62) return false; const e = (noise(x * 0.9, y * 0.9, 217) - 0.5) * 1.6; for (const [u, v, q] of FIRE) if (Math.hypot(x - u, y - v) + e < q) return false; return true; }, hull: () => false });
  for (const [x0, y0, x1, y1, h] of HOUSES) A.add({ f: (x, y, z) => box(x, y, z, (x0 + x1) / 2, (y0 + y1) / 2, h / 2, (x1 - x0) / 2, (y1 - y0) / 2, h / 2), m: STONE, ghost: true, box: [x0, y0, 0, x1, y1, h] });
  // WHAT ONE USES
  for (const p of layout.props) if (['runeRing', 'runeSlab', 'runeStone', 'wordsmith', 'stash', 'brazier', 'stranger'].includes(p.kind)) thing(p.kind, p.x, p.y);
  if (portalOn()) standPortal(); else { waypoint(17.5, 22.5); waypoint(33.5, 23, step === 1); }
  for (let q = 0; q < 28; q++) { const a = (q / 28) * 6.2832, b = ((q + 1) / 28) * 6.2832; A.vein({ ax: RING.x + Math.cos(a) * 2.3, ay: RING.y + Math.sin(a) * 2.3, bx: RING.x + Math.cos(b) * 2.3, by: RING.y + Math.sin(b) * 2.3, wa: 0.05, wb: 0.05, r: 1.5, k: 0.62, z: 0.05 }); }
  A.vein({ ax: 21.4, ay: 29.5, bx: 21.6, by: 29.5, wa: 0.05, wb: 0.05, r: 1.4, k: 0.8, z: 0.8 });
  // THE SMITH: his forge against the back row, the anvil; a rack beside it
  thing('forge', 31.6, 15.1); thing('anvil', 32.1, 17.5); thing('armourer', 32.1, 16.5); thing('rack', 33.9, 14.5); thing('trough', 33.1, 16.4);
  // THE MYSTIC: his green wagon, its lamps, his table before it
  wagon(26.4, 15.5, false, 0, 1.55, false, LEAF); lantern(25.0, 16.24, 1.0, 1.2); lantern(27.7, 16.24, 1.0, 1.2); A.lamp(25.0, 16.6, 1.15, 3.2, 0.9, { fall: 2.2, dark: true }); A.lamp(27.7, 16.6, 1.15, 3.2, 0.9, { fall: 2.2, dark: true });
  thing('rug', 26.4, 18.0); table(26.4, 18.6, 0.82);
  // (before it a basket of roots; by the forge his bin of coal and a bucket)
  at(26.55, 19.5)((a, b, z) => mn(mx(ab(oct(a, b, 0.25 + z * 0.16)) - 0.03, z - 0.3), mx(oct(a, b, 0.27), z - 0.2 - 0.1 * noise(a * 9, b * 9, 218))), (a, b, z) => (oct(a, b, 0.21 + z * 0.16) < 0 && z > 0.12 ? (h2(Math.floor(a * 9), Math.floor(b * 9), 219) > 0.5 ? PURPLE : LEAF) : WOOD), 0.36, 0.34, { v: (a, b, z) => (S.m === WOOD ? (((z * 14 + Math.floor(Math.atan2(b, a) * 4) * 0.5 + 9) % 1) < 0.3 ? -1.2 : 0.6) : 0.4) });
  at(30.42, 15.0)((a, b, z) => mn(mx(ab(ab(a) - 0.33) - 0.035, ab(b) - 0.72, z - 0.42), mx(ab(ab(b) - 0.69) - 0.035, ab(a) - 0.36, z - 0.42), mx(ab(a) - 0.3, ab(b) - 0.66, z - 0.3 - 0.22 * mx(0, 1 - Math.hypot(a * 2.2, b * 1.2)) - 0.05 * h2(Math.floor(a * 9), Math.floor(b * 9), 220))), (a, b) => (ab(a) > 0.3 || ab(b) > 0.655 ? WOOD : IRON), 0.4, 0.6, { ry: 0.76, v: (a, b) => (S.m === IRON ? (h2(Math.floor(a * 9), Math.floor(b * 9), 221) - 0.5) * 3 - 1.4 : 0) });
  at(31.32, 16.4)((a, b, z) => mn(mx(oct(a, b, 0.17 + z * 0.12), z - 0.34), mx(ab(Math.hypot(b, z - 0.34) - 0.2) - 0.015, ab(a) - 0.02, 0.34 - z)), (_a, _b, z) => (z > 0.32 && z < 0.345 ? FLAG : WOOD), 0.26, 0.58, { v: (_a, _b, z) => (ab(z - 0.1) < 0.025 || ab(z - 0.26) < 0.025 ? ((S.m = IRON), 0) : 0) });
  // THE FIRE they eat at, three round it
  at(25.6, 24.6)((a, b, z) => { let d = 9; for (let i = 0; i < 11; i++) { const w = i * 0.571, e = Math.hypot(a - Math.cos(w) * 0.6, b - Math.sin(w) * 0.6, (z - 0.06) * 1.2) - 0.13 - 0.04 * h2(i, 3); d = mn(d, e); } return d; }, STONE, 0.8, 0.26);
  at(25.6, 24.6)((a, b, z) => mn(...[0.3, 2.4, 4.5].map((k) => capsule(a, b, z, [Math.cos(k) * 0.62, Math.sin(k) * 0.62, 0], [0, 0, 1.6], 0.035, 0.03)), mx(oct(a, b, 0.24 - mx(0, 0.62 - z) * 0.5), ab(z - 0.7) - 0.17, -mx(oct(a, b, 0.19), 0.76 - z)), mx(oct(a, b, 0.015), ab(z - 1.2) - 0.36)), IRON, 0.75, 1.65, { safe: true });
  at(25.6, 24.6)((a, b, z) => mn(mx(Math.hypot(a, b) - 0.42, z - 0.1), capsule(a, b, z, [-0.4, -0.1, 0.08], [0.35, 0.2, 0.14], 0.07, 0.07), capsule(a, b, z, [0.2, -0.4, 0.08], [-0.1, 0.38, 0.14], 0.07, 0.06)), EMBER, 0.5, 0.24, { safe: true, v: (a, b, z) => (z > 0.11 ? ((S.m = WOOD), -1) : coals(a, b, z)) });
  flames(25.6, 24.6, 0.1, 0.3, 0.62, 0.02); A.lamp(25.6, 24.6, 0.75, 6.4, 1.6, { fall: 4.6, dark: true });
  log(25.6, 22.5, false); log(23.4, 24.8, true); log(27.8, 25, true);
  sitter(25.6, 22.45, 1.57, TEAL, 0); sitter(23.4, 24.7, 0, PURPLE, 1); sitter(27.8, 25.1, 3.14, CANVAS, 2);
  // THE TENTS; the bedrolls beside them
  ridgeTent(18.4, 15.5, true, CANVAS, true); ridgeTent(22.4, 15.5, true, TEAL, false, 1.05); ridgeTent(17.3, 25.0, false, CANVAS, true, 0.95); ridgeTent(33.9, 20.9, false, CANVAS, true, 0.95);
  bedroll(18.3, 17.9, 0, false, PURPLE, false); bedroll(22.6, 18, 0, false, TEAL, false);
  // GOODS and what they came on
  for (const [x, y, k] of [[23.9, 15.2, 0.8], [23.8, 15.8, 0.95], [24.1, 16.3, 0.7]]) sack(x, y, 0, k);
  crate(31.4, 30.8, 0, 0.26); crate(31.95, 30.9, 0, 0.22); crate(31.6, 30.85, 0.52, 0.2, 0.05); thing('barrel', 30.4, 31.2); sack(30.45, 30.55, 0, 0.95); crate(35.2, 24.3, 0, 0.26); crate(35.25, 24.75, 0, 0.2); sack(34.55, 24.45, 0, 0.9);
  hay(34.9, 29.4, 0, false); hay(34.9, 29.95, 0, false); hay(34.85, 29.65, 0.46, false); handcart(33.2, 30.7, 0.35, 2);
  crate(26.5, 30.9, 0, 0.24); crate(25.9, 30.7, 0, 0.2); sack(26.1, 31.2, 0, 0.8);
  street(18.6, 31.4);
  // (at the corner of his front, where a lamp would light him: empty casks and a crate, dark; the lamp of that corner hangs in the passage, camp_grounds.ts)
  thing('barrel', 16.32, 20.42); thing('barrel', 16.72, 20.72); crate(16.3, 20.8, 0, 0.17, 0.2);
  void light;
  // WHAT CHANGES HERE AS THE STORY GOES (camp_moments.ts): the spout, the oven
  spout(); oven();
  // (what runs over goes away: a grating at the trough's foot)
  at(16.8, 18.1)((a, b, z) => mx(ab(a) - 0.19, ab(b) - 0.19, z - 0.02), IRON, 0.2, 0.03, { lies: true, v: (a, b) => (mx(ab(a), ab(b)) > 0.155 ? 0.9 : ((a * 11 + 9) % 1) < 0.45 ? -3.4 : 0.3) });
  if (step === 2) A.lamp(OVEN.x - 0.3, OVEN.y + 0.75, 0.62, 2.7, 0.62, { fall: 2.2, dark: true });
  const movers: Mover[] = [], put = (kind: string, i: number, x: number, y: number, steps: (() => void)[]): void => { movers.push({ kind, i, x, y, steps: steps.map((f) => take(f)) }); };
  FIRES.forEach((f, i) => put('fire', i, f.x, f.y, Array.from({ length: 8 }, (_, n) => () => flame(f, n))));
  put('water', 0, 16.4, 17.5, Array.from({ length: 8 }, (_, n) => () => water(n + 1)));
  put('heat', 0, OVEN.x, OVEN.y, Array.from({ length: 5 }, (_, n) => () => ovenFire(n)));
  for (let i = 0; i < 4; i++) put('loaf', i, OVEN.x, OVEN.y, [() => loaf(i)]);
  put('bell', 0, BELL.x, BELL.y, [0, 0.16, 0.32, -0.16, -0.32].map((a) => () => bell(a)));
  put('iron', 0, 32.1, 17.5, [() => hotIron(32.1, 17.5)]);
  // (the carts, across the street's mouth: three turns of their wheels; Godot rolls them)
  CARTS.forEach(([x, y, load], i) => put('cart', i, x, y, [0, 1, 2].map((n) => () => handcart(x, y, 0, load, (n * Math.PI) / 3))));
  movers.push({ kind: 'onward', i: 0, x: 33.5, y: 23, steps: [null, null], again: [32.6, 22.1, 0, 34.4, 23.9, 0.2] }, { kind: 'ovenlight', i: 0, x: OVEN.x, y: OVEN.y, steps: [null, null], again: [17.6, 14, 0, 23.2, 18.2, 0.1], from: 1 });
  A.seal();
  return { movers, more: { rows: A.rowsNow(), lowWall: 0, outWays: HOUSE_SIDES, carts: CARTS } };
}
