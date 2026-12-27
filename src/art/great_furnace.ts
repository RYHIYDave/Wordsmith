// THE GREAT FURNACE: floor 3, the Stoker's, made solid (solid/world.ts knows how; great_furnace_kit.ts its colours and its light; great_furnace_things.ts what stands
// in it; coals.ts what burns). ONE COMES IN THROUGH COLD ASH AND WALKS TOWARD THE HEAT: a grey yard with a last ember, then ember red, orange, at last white-gold, and
// at the end his hall, whose whole far wall is the furnace. Laid on the old floor's own maps (godot/assets/floor3v4*): its walls, doors, traps and chests stay where
// they are; what stood on it and was no wall is gone, and what stands there now is told to the game by `ways` (tools/great_furnace_ways.ts).
import * as A from './solid/world';
import type { Layout, Skin } from './solid/world';
import { h2, noise, oct } from './solid/shapes';
import * as G from './great_furnace_kit';
import type { Frame } from './great_furnace_kit';
import * as X from './great_furnace_things';
import * as OLD from './iron_prison';
import * as ROOMS from './great_furnace_rooms';

const { S } = A;
const { IRON, SOOT, BRICK, RUST, WOOD, ASH, BONE, COAL } = G;
const mx = Math.max, mn = Math.min, ab = Math.abs;
export { SOOT as MIST };
export const GLOW = G.GLOW;
export type Room = { id: number; x: number; y: number; w: number; h: number; kind: string; path: number; stoker?: boolean; nook?: boolean };
export type Mover = OLD.Mover;

// --- the ground and the walls ---
/** Each tile's ground: 0 flags of soot-black stone, 1 plates of iron, 2 broad slabs laid the other way, coal grit trodden into their joints. Each tile's wall: 0 burnt brick, 1 the furnace's own iron. */
let ground: Uint8Array, wall: Uint8Array, pale: Float32Array, ashy: Float32Array, trap: Uint8Array, away: Uint8Array;
/** How far the nearest wall is (tiles, to 4); by tile, how many rings of floor are round it. */
let walls: Float32Array;
function toWall(x: number, y: number): number {
  let d = 4;
  const i = Math.floor(x), j = Math.floor(y), c = j * A.W + i;
  if (walls[c] === 0) { let k = 1; for (; k < 5; k++) { let ok = true; for (let q = -k; q <= k && ok; q++) if (!A.isFloor(i + q, j - k) || !A.isFloor(i + q, j + k) || !A.isFloor(i - k, j + q) || !A.isFloor(i + k, j + q)) ok = false; if (!ok) break; } walls[c] = k; }
  if (walls[c] >= 5) return d;
  for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (!A.isFloor(i + a, j + b)) d = mn(d, Math.hypot(mx(0, i + a - x, x - i - a - 1), mx(0, j + b - y, y - j - b - 1)));
  return d;
}
/** WHERE HE HAS GONE: the prints of a giant's boots, left and right, from where one comes in on toward his hall; and how dark the ash is there (0 none). */
let prints = new Map<number, number[][]>();
function trodden(x: number, y: number): number {
  let v = 0;
  for (const p of prints.get(Math.floor(y) * A.W + Math.floor(x)) ?? []) {
    const a = x - p[0], b = y - p[1], u = a * p[2] + b * p[3], w = -a * p[3] + b * p[2], sole = mx(ab(w) - 0.21 + 0.06 * mx(0, -u), ab(u) - 0.5, (ab(u) + ab(w) - 0.6) * 0.7071), heel = u < -0.15 && u > -0.22;
    if (sole < 0) v = mn(v, heel ? -0.5 : -1.5); else if (sole < 0.06 && v === 0) v = 0.8;
  }
  return v;
}
function walked(L: Layout & Record<string, any>, to: { x: number; y: number }): void {
  prints = new Map();
  const w = L.w, far = new Int32Array(w * L.h).fill(-1), way = new Set<number>(L.doors.flatMap((d) => [...d.way, ...(d.tiles ?? [])]));
  const ok = (c: number): boolean => (L.walk[c] === 1 || opened.has(c) || way.has(c)) && !shut.has(c), Q = [Math.floor(to.y) * w + Math.floor(to.x)];
  far[Q[0]] = 0;
  for (let i = 0; i < Q.length; i++) for (const o of [Q[i] - 1, Q[i] + 1, Q[i] - w, Q[i] + w]) if (o >= 0 && o < far.length && far[o] < 0 && ok(o)) (far[o] = far[Q[i]] + 1), Q.push(o);
  let c = Math.floor(L.start.y) * w + Math.floor(L.start.x), P0: number[][] = [];
  while (far[c] > 0 && P0.length < 90) { P0.push([(c % w) + 0.5, Math.floor(c / w) + 0.5]); let n = c; for (const o of [c - 1, c + 1, c - w, c + w, c - w - 1, c - w + 1, c + w - 1, c + w + 1]) if (o >= 0 && far[o] >= 0 && far[o] < far[n]) n = o; if (n === c) break; c = n; }
  for (let k = 0; k < 14; k++) P0 = P0.map((v, i) => (i && i < P0.length - 1 ? [(P0[i - 1][0] + v[0] * 2 + P0[i + 1][0]) / 4, (P0[i - 1][1] + v[1] * 2 + P0[i + 1][1]) / 4] : v));
  let gone = 0, side = 1;
  for (let i = 1; i < P0.length; i++) {
    const a = P0[i - 1], b = P0[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    gone += l;
    if (gone < 1.55) continue;
    gone = 0; side = -side;
    const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, q = [b[0] - uy * 0.4 * side, b[1] + ux * 0.4 * side, ux, uy];
    for (let y = Math.floor(q[1] - 0.7); y <= q[1] + 0.7; y++) for (let x = Math.floor(q[0] - 0.7); x <= q[0] + 0.7; x++) { const t = y * A.W + x; if (!prints.has(t)) prints.set(t, []); prints.get(t)!.push(q); }
  }
}
/** One stone or plate in rows `H` deep and `L` long: where in it a place is, its number. */
const P = { fx: 0, fy: 0, L: 1, s: 0, cx: 0, cy: 0 };
function course(x: number, y: number, L: number, H: number, s: number): void {
  const k = Math.floor(y / H + 1e-9), o = x / L + (k & 1) * 0.5 + h2(k, s, 11) * 0.22 + 400, n = Math.floor(o), half = h2(n, k, s + 1) < 0.22;
  P.fy = y - k * H; P.L = (half ? 0.5 : 1) * L; P.fx = ((half ? (o - n) % 0.5 : o - n)) * L; P.s = h2(half && o - n >= 0.5 ? n + 9001 : n, k, s + 2);
  P.cx = x - P.fx + P.L / 2; P.cy = y - P.fy + H / 2;
}
/** The floor's fields where no light falls: three calm tones, in shapes as large as half a room, their rims stone by stone. */
const field = (x: number, y: number): number => { const up = pale[Math.floor(y) * A.W + Math.floor(x)]; if (P.cx < 0) return 0.4; const a = noise(P.cx * 0.09 + 7, P.cy * 0.09 + 7, 2); return 0.75 + up + (a > 0.7 ? 0.95 : a < 0.33 && up < 1.2 ? -0.95 : 0); };
function floorSkin(x: number, y: number, i: number, j: number): void {
  const c = j * A.W + i;
  P.cx = -1;
  if (trap[c]) {
    const u = x - i - 0.5, w = y - j - 0.5, e = mx(ab(u), ab(w)), q = Math.hypot((ab(((u + 0.5) * 3) % 1 - 0.5)) / 3, (ab(((w + 0.5) * 3) % 1 - 0.5)) / 3);
    S.m = trap[c] === 1 ? IRON : RUST;
    S.v = e > 0.47 ? -1.4 : e > 0.42 ? 0.9 : trap[c] === 1 ? (q < 0.075 ? -2.2 : q < 0.105 ? 0.8 : 0.1) : e < 0.3 && e > 0.26 ? -0.9 : 0.3;
    return;
  }
  // ASH, drifted against the walls and where nobody walks: one pale shape with a clean rim, its crest lighter
  // (`much` over 1: a yard under ash from wall to wall, in calm tones, trodden darker where one goes; great footprints in it)
  const d = toWall(x, y), much = ashy[c];
  if (much > 1) {
    P.cx = -1;
    const a = noise(x * 0.16 + 9, y * 0.16 + 9, 5), t = trodden(x, y), e = 0.14, sl = (noise((x - e) * 0.3 + 30, (y + e) * 0.3 + 30, 8) - noise((x + e) * 0.3 + 30, (y - e) * 0.3 + 30, 8)) * 9;
    S.m = ASH; S.v = (a > 0.6 ? 0.55 : a < 0.36 ? -0.45 : 0) - 0.35 + (d < 0.9 + noise(x * 0.5, y * 0.5, 9) ? 0.75 : 0) + (sl > 0.5 ? 0.35 : 0) + t;
    return;
  }
  const n = noise(x * 0.42 + 30, y * 0.42 + 30, 5) * 0.92 + noise(x * 1.3, y * 1.3, 6) * 0.08, drift = much > 0 ? n * (0.55 + 1.5 * much) - 0.36 - mn(3, d) * (0.42 - 0.34 * much) : -1;
  if (drift > 0) {
    const e = 0.12, sl = (noise((x - e) * 0.42 + 30, (y + e) * 0.42 + 30, 5) - noise((x + e) * 0.42 + 30, (y - e) * 0.42 + 30, 5)) * 6;
    P.cx = -1;
    S.m = ASH; S.v = (drift < 0.035 ? -0.9 : -0.35) + mn(0.6, drift * 1.5) + (sl > 0.32 ? 0.7 : sl < -0.36 ? -0.7 : 0);
    return;
  }
  if (ground[c] === 1) {
    // PLATES OF IRON, two tiles by one: a seam, a rivet in each corner, a raised rib across each second one
    course(x, y, 2, 1, 21);
    const { fx, fy, L, s } = P, ed = mn(fx, L - fx, fy, 1 - fy);
    S.m = IRON;
    S.v = (s - 0.5) * 0.12;
    if (ed < 0.022) S.v -= 1.1;
    else if (ed < 0.055) S.v += fx < 0.06 || 1 - fy < 0.06 ? 0.55 : -0.15;
    else if (Math.hypot(mn(fx, L - fx) - 0.14, mn(fy, 1 - fy) - 0.14) < 0.042) S.v += 0.9;
    else if (Math.hypot(mn(fx, L - fx) - 0.175, mn(fy, 1 - fy) - 0.115) < 0.04) S.v -= 0.6;
    return;
  }
  if (ground[c] === 2) {
    // SLABS, three hands thick once, now worn hollow: coal grit lies in their joints and in the chips of their edges
    course(y, x, 1.8, 0.9, 61);
    const { fx, fy, L, s } = P, ed = mn(fx, L - fx, fy, 0.9 - fy), g = noise(x * 6, y * 6, 31), cx = P.cx;
    P.cx = P.cy; P.cy = cx;
    S.m = SOOT; S.v = (s - 0.5) * 0.16;
    if (ed < 0.02 + (g > 0.7 ? 0.035 : 0)) S.v -= 0.95;
    else if (ed < 0.06) S.v += fx < 0.07 || 0.9 - fy < 0.07 ? 0.35 : 0;
    return;
  }
  course(x, y, 1, 0.5, 31);
  const { fx, fy, L, s } = P, ed = mn(fx, L - fx, fy, 0.5 - fy);
  S.m = SOOT;
  S.v = (s - 0.5) * 0.16;
  if (ed < 0.02) S.v -= s > 0.4 && s < 0.5 ? 0.3 : 0.85;
  else if (ed < 0.045) S.v += fx < 0.05 || 0.5 - fy < 0.05 ? 0.35 : 0;
}
export const STOREY = 1.86;
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  const c = Math.floor(y - ny * 0.02) * A.W + Math.floor(x - nx * 0.02), iron = wall[c] === 1 && z > -0.02;
  if (nz > 0.75) {
    // (a wall's head: a course of coping, soot on it)
    S.m = iron ? IRON : SOOT;
    course(x + y * 0.001, y, 1, 0.5, 41);
    S.v = -0.25 + (P.s - 0.5) * 0.3 - (mn(P.fx, P.L - P.fx, P.fy, 0.5 - P.fy) < 0.022 ? 0.8 : 0);
    return;
  }
  if (Number.isNaN(u)) { S.v = (noise(x * 3 + z * 2, y * 3 - z * 2, 19) - 0.5) * 0.5; return; }
  const low = z < 0 ? -z * 0.62 : 0;
  if (iron) {
    // THE FURNACE'S FRONT: plates of black iron, a storey high, riveted; a belt between two storeys; soot and rust run down from the rivets
    const H = 2.1, k = Math.floor(z / H), f = z - k * H, L = 1.7, o = u / L + (k & 1) * 0.5 + 400, n = Math.floor(o), e = mn(o - n, 1 - o + n) * L, s = h2(n, k, 51);
    S.m = IRON;
    S.v = 0.1 + (s - 0.5) * 0.55;
    if (f < 0.16) S.v += rivetRow(u, f - 0.08) < 0.045 ? 1.2 : f < 0.025 ? -1.1 : f > 0.135 ? 0.7 : 0.25;
    else if (e < 0.022) S.v -= 1.1;
    else if (mn(Math.hypot(e - 0.12, ab((f / 0.35 + 40.5) % 1 - 0.5) * 0.35), Math.hypot(ab((u / 0.35 + 400.5) % 1 - 0.5) * 0.35, f - H + 0.13)) < 0.042) S.v += 1;
    else if (noise(u * 1.9, k * 5 + f * 0.3, 52) > 0.7) { S.v -= 0.55; if (s > 0.7) S.m = RUST; }
    return;
  }
  // BURNT BRICK: courses, blackened from the foot up; iron ties here and there
  const ch = z < 0 ? 0.36 : 0.265, q = Math.floor(z / ch), len = (z < 0 ? 0.8 : 0.62) + 0.2 * h2(q, 3, 11), o = u / len + h2(q, 5, 12), b = Math.floor(o), fu = (o - b) * len, fv = z - q * ch, s = h2(b, q, 13);
  S.m = BRICK;
  const ub = (b + 0.5 - h2(q, 5, 12)) * len, zb = (q + 0.5) * ch, soot = z > 0 ? mx(0, 0.9 - zb * 0.55 + (noise(ub * 0.5 + 60, 2.2, 14) - 0.5) * 1.4) + (noise(ub * 0.8 + 60, zb * 0.14, 15) > 0.7 ? 0.6 : 0) : 0.5; // (brick by brick)
  S.v = (h2(Math.floor(u / 2.3), Math.floor(z / 0.9), 16) - 0.5) * 0.35 + (s < 0.1 ? -0.5 : s > 0.9 ? 0.5 : (s - 0.5) * 0.3) - mn(1.1, soot * 0.7) - low;
  if (soot > 0.55) S.m = SOOT;
  if (mn(fu, len - fu) < 0.022 || fv < 0.024) S.v -= 0.75;
  else if (ch - fv < 0.05) S.v += 0.35;
}
const rivetRow = (u: number, v: number): number => Math.hypot((ab((u / 0.35 + 400.5) % 1) - 0.5) * 0.35, v);
const SKIN: Skin = {
  water: SOOT, mist: SOOT, worked: [BRICK, SOOT], floor: floorSkin, stone: stoneSkin, kerb: true, clean: true, touch: 0.24, sky: () => 0, ripple: () => 0,
  other: (m, x, y, z) => {
    if (m === WOOD) S.v = (noise((x - y) * 9, z * 2 + (x + y), 23) - 0.5) * 1.1;
    else if (m === RUST) S.v = (noise(x * 4 + z * 2, y * 4 - z * 2, 26) - 0.5) * 0.8 + 0.1;
    else if (m === ASH) S.v = (noise(x * 3 + y * 2, z * 3, 25) - 0.5) * 0.9 - 0.4;
    else if (m === IRON) S.v = 0.1;
    else if (m === COAL) S.v = (noise(x * 5 + z * 3, y * 5 - z * 3, 27) - 0.5) * 0.8;
  },
  light: G.light, takes: G.takes,
  // (for what moves: whether the fire's light falls there, and which of its steps)
  told: (x, y, free) => { const l = G.lightAt(x, y, 0.05, 0, 0, 1, true, free); return [l > 0 ? 1 : 0, l / 4, 0]; },
};

// --- where something stands: the tiles it shuts ---
let shut = new Set<number>(), opened = new Set<number>(), LW = 0, L0: Layout;
/** Every tile whose middle lies in a box of a wall's own measure is shut. */
export function block(F: Frame, u0: number, w0: number, u1: number, w1: number): void {
  const [x0, y0, , x1, y1] = F.B(u0, w0, 0, u1, w1, 0);
  for (let j = Math.floor(y0); j <= y1; j++) for (let i = Math.floor(x0); i <= x1; i++) if (i + 0.5 > x0 && i + 0.5 < x1 && j + 0.5 > y0 && j + 0.5 < y1 && A.isFloor(i, j)) shut.add(j * LW + i);
}
export function blockRound(F: Frame, cu: number, cw: number, ru: number, rw: number): void {
  const [x0, y0, , x1, y1] = F.B(cu - ru, cw - rw, 0, cu + ru, cw + rw, 0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (let j = Math.floor(y0); j <= y1; j++) for (let i = Math.floor(x0); i <= x1; i++) if (Math.hypot((i + 0.5 - cx) / (x1 - cx), (j + 0.5 - cy) / (y1 - cy)) < 1 && A.isFloor(i, j)) shut.add(j * LW + i);
}

// --- HIS HALL ---
export type Hall = { F: Frame; G: Frame; L: number; D: number; centre: number };
/** His hall's own measure: F along the furnace (u from the corner it shares with the bellows' wall, w out of it), G along the bellows' wall (u out from the furnace). */
export function hallOf(r: Room, face: 'x' | 'y'): Hall {
  const F = G.frame(face, face === 'y' ? r.y : r.x, face === 'y' ? r.x : r.y), other = face === 'y' ? 'x' : 'y', Gf = G.frame(other, face === 'y' ? r.x : r.y, face === 'y' ? r.y : r.x);
  const L = face === 'y' ? r.w : r.h, D = face === 'y' ? r.h : r.w;
  return { F, G: Gf, L, D, centre: L / 2 };
}
export const STROKES = 8;
let chuteAt: number[][] | null = null;
function hall(r: Room, face: 'x' | 'y', movers: Mover[]): Hall {
  const H = hallOf(r, face), { F, L, D, centre: c } = H, B = H.G;
  // THE FURNACE: its front of plates, three mouths side by side, the middle one twice as high as he is
  const M: X.Arch = { c, half: 2.35, z0: 0.5, z1: 2.15 }, N: X.Arch = { c: c - 7.1, half: 1.35, z0: 0.45, z1: 1.35 }, O: X.Arch = { c: c + 7.1, half: 1.35, z0: 0.45, z1: 1.35 };
  X.plate(F, c, 4.5, 6.2, 0.32, [M]);
  for (const q of [N, O]) X.plate(F, q.c, 2.3, 3.7, 0.24, [q]);
  X.mouth(F, M, { deep: 3, k: 4, far: 17.5, wide: 0.42, ring: 0.5, out: 0.62, leaves: 2.15, seed: 101, wash: false });
  X.mouth(F, N, { deep: 2.2, k: 3, far: 9.5, wide: 0.34, ring: 0.34, out: 0.45, leaves: 2.2, seed: 102, wash: false });
  X.mouth(F, O, { deep: 2.2, k: 3, far: 9.5, wide: 0.34, ring: 0.34, out: 0.45, leaves: 2.2, seed: 103, wash: false });
  // (flues and pipes, up into the dark; no two alike, none over another's middle like an eye)
  X.flue(F, c - 2.2, 0.75, 0.62, 5.9, 8.8); X.flue(F, c + 0.9, 0.62, 0.44, 6.1, 8.8); X.flue(F, c + 2.6, 0.5, 0.3, 5.6, 8.8, RUST);
  X.flue(F, N.c + 0.35, 0.6, 0.5, 3.5, 8.8); X.flue(F, O.c - 0.5, 0.6, 0.5, 3.5, 8.8);
  X.pipe(F, [[N.c + 0.35, 1.05, 5.2], [c - 5.0, 1.05, 5.2], [c - 5.0, 0.4, 5.2], [c - 5.0, 0.4, 8.8]], 0.2, RUST);
  X.pipe(F, [[O.c - 0.5, 0.95, 6.4], [c + 3.6, 0.95, 6.4], [c + 3.6, 0.35, 6.4]], 0.24);
  X.pipe(F, [[O.c + 1.7, 0.3, 0.9], [O.c + 1.7, 0.3, 8.8]], 0.17, RUST);
  // THE COALS that have come over the middle sill: a broad tongue before it
  X.heapAt(F, [c - 3.2, 0.5, c + 3.2, 4.4], {
    seed: 104, size: 1.3, ash: 0.05, d: c + 2.0,
    high: (u, w) => { const a = (u - c) / (2.55 + 0.35 * noise(u * 0.9 + 4, 2, 8) + mx(0, w - 1) * 0.12), b = (w - 0.4) / (3.0 + 0.9 * (noise(u * 0.8 + 11, 1, 7) - 0.4)), t = Math.hypot(a, b); return t > 1 ? 0 : 1.15 * (1 - t ** 1.7) ** 0.9 * (1 - 0.35 * b); },
    hot: (u, w, z) => mx(0.1, mn(1, 1.12 - mx(0, w - 0.9) * 0.24 - ab(u - c) * 0.1 - mx(0, z - 0.7) * 0.2 + (noise(u * 0.8 + 3, w * 0.8 + 3, 9) - 0.5) * 1.25)),
  });
  G.rim({ x0: F.at(c - 2.7, 0)[0], y0: F.at(c - 2.7, 0)[1], x1: F.at(c + 2.7, 3.2)[0], y1: F.at(c + 2.7, 3.2)[1], d: (x, y) => { const [u, w] = F.of(x, y); return (Math.hypot((u - c) / 2.8, mx(0, w - 0.4) / 3.2) - 1) * 2.8; }, r: 0.9, k: 3, z: 0.6 });
  X.crumbs(F, c - 1.6, 4.5, 1.4, 105, 0.07, 0.4); X.crumbs(F, c + 2.7, 3.9, 1.2, 106, 0.08, 0.3);
  blockRound(F, c, 0.4, 3.0, 3.4); block(F, 0, 0, L, 1); block(F, c - 4.2, 0, c + 4.2, 2.2);
  for (const q of [N, O]) { X.heapAt(F, [q.c - 1.7, 0.4, q.c + 1.7, 2.1], { seed: 107 + Math.round(q.c), size: 0.8, ash: 0.25, high: (u, w) => { const t = Math.hypot((u - q.c) / 1.5, (w - 0.3) / 1.45); return t > 1 ? 0 : 0.62 * (1 - t ** 1.7); }, hot: (u, w) => mx(0.1, 0.95 - w * 0.36 - ab(u - q.c) * 0.14) }); block(F, q.c - 2.3, 0, q.c + 2.3, 2); }
  // THE BELLOWS on the other wall, and the pipe that takes its breath over the wall to the furnace
  const b0 = 13.2, bl = 5.4, bw = 1.95;
  X.bellowsFrame(B, b0, bl, bw);
  movers.push({ kind: 'bellows', i: 0, ...xy(B, b0 + bl / 2, bw), steps: Array.from({ length: STROKES }, (_, k) => [...X.bellows(B, b0, bl, bw, k / (STROKES - 1)), ...X.beam(B, b0, bl, bw, k / (STROKES - 1))]) });
  for (const s of [-0.26, 0.26]) G.put(B, (u, w, z) => mx(ab(u - b0 - bl * 0.42) - 0.1, ab(w - 0.42 - s) - 0.06, z - 3.75), IRON, [b0 + bl * 0.42 - 0.1, 0.1, 0, b0 + bl * 0.42 + 0.1, 0.76, 3.75]);
  X.pipe(B, [[b0 + 0.1, bw, 0.7], [b0 - 0.75, bw, 0.7], [b0 - 0.75, 0.45, 0.7], [b0 - 0.75, 0.45, 4.35], [0.7, 0.45, 4.35]], 0.27);
  block(B, b0 - 1.2, 0, b0 + bl + 0.3, 3.5);
  ribs(B, 0, D, () => 8.6, (u) => (u < b0 - 0.4 || u > b0 + bl + 0.2) && !(ab(u - 9.5) < 2.4) && !(ab(u - 4.6) < 0.9));
  // TWO HILLS of coal against the walls, higher than he is; over the one in the corner the chute it comes down by
  X.hill(F, 1.7, 2.0, 2.7, 2.5, 2.35, 0.62, 111); blockRound(F, 1.7, 2.0, 2.5, 2.3); block(F, 0, 0, 3, 3);
  X.hill(F, L - 1.9, 2.4, 2.4, 2.9, 2.2, 0.72, 112); blockRound(F, L - 1.9, 2.4, 2.2, 2.7); block(F, L - 3, 0, L, 3);
  X.chute(B, 4.6, 6.6, 2.4, 1.7, 3.6);
  chuteAt = [[...B.at(4.6, 0.1), 6.7], [...B.at(2.4, 1.7), 3.7], [...B.at(2.1, 1.8), 2.2]].map((q) => q.map((v) => Math.round(v * 100) / 100));
  // TUBS on a short rail along the near wall, heaped
  const at = D - 1.3, t0 = c - 3.4;
  X.rails(F, t0 - 1.4, t0 + 8.6, at);
  X.tub(F, t0, at, 121, 0.95); X.tub(F, t0 + 2.35, at, 122, 0.7, { load: 0.3 }); X.tub(F, t0 + 4.7, at, 125, 0.95, { load: 0.45 }); X.tub(F, t0 + 7.05, at, 123, 0.9, { load: 0.5 });
  block(F, t0 - 1.1, D - 2.1, t0 + 8.1, D);
  // A TROUGH OF COALS along the other near wall, as long as it: the hall's near half has its light from there, and from the tubs
  // (it ends where the floor does: some halls have that corner cut off)
  const onFloor = (u: number, w: number): boolean => { const [x, y] = F.at(u, w); return A.isFloor(Math.floor(x), Math.floor(y)); };
  let end = D - 1.2;
  while (end > 10 && !(onFloor(L - 0.1, end + 0.3) && onFloor(L - 0.1, end - 0.6))) end -= 0.5;
  X.trough(F, 5.9, end, L - 0.55, 141, 1, { along: 'w', r: 2.4 }); block(F, L - 1, 5.9, L, end + 0.2);
  // HIS OWN: spare shovels on the bellows' wall
  X.shovels(B, D - 2.4, 131, 1, true); block(B, D - 3.4, 0, D - 1, 1);
  return H;
}
/** RIBS OF IRON up a far wall, a buttress of brick between two of them where it is long: so many, and none where something stands against it (`free`). */
function ribs(F: Frame, a: number, b: number, high: (u: number) => number, free: (u: number) => boolean, every = 3.4): void {
  const n = mx(1, Math.round((b - a) / every));
  for (let i = 0; i <= n; i++) {
    const c = mx(a + 0.22, mn(b - 0.22, a + ((b - a) * i) / n)), top = high(c) + 0.05;
    if (top < 2 || !free(c)) continue;
    G.put(F, (u, w, z) => { const g = ab(u - c); return mn(mx(ab(w - 0.17) - 0.035, g - 0.16, z - top), mx(g - 0.05, w - 0.17, -w - 0.1, z - top), mx(Math.hypot(ab(g - 0.1), ab((z / 0.42 + 40.5) % 1 - 0.5) * 0.42) - 0.035, w - 0.24, -w, z - top), mx(g - 0.22, w - 0.26, -w - 0.1, z - 0.3), mx(g - 0.2, w - 0.23, -w - 0.1, ab(z - 2.05) - 0.1)); }, IRON, [c - 0.24, 0, 0, c + 0.24, 0.27, top]);
  }
}
const xy = (F: Frame, u: number, w: number): { x: number; y: number } => { const [x, y] = F.at(u, w); return { x, y }; };

// --- the layings ---
export type Thing = { what: string; x: number; y: number; solid: boolean };
export type Input = { name: string; layout: Layout & Record<string, any>; things: Thing[] };
export function layFurnace(q: Input): { movers: Mover[]; more: Record<string, unknown> } {
  const L = q.layout, rooms = L.rooms as Room[], boss = rooms.find((r) => r.kind === 'boss')!, movers: Mover[] = [];
  G.colours(); G.dark();
  A.roof(8.8, -3.7);
  const near = (r: Room, i: number, j: number): boolean => i >= r.x - 1 && i <= r.x + r.w && j >= r.y - 1 && j <= r.y + r.h;
  // (a wall that would hide who stands behind it stays low; the farther the next floor behind it, the higher it goes, and never so high that it hides that; round his
  // hall's near side only a parapet: the fight is seen)
  A.begin(L, SKIN, 1.15, (i, j) => (near(boss, i, j) ? 0.5 : 1.15), (k, i, j) => (k <= 2 ? (near(boss, i, j) ? 0.5 : 1.15) : k === 3 ? [2.4, true] : k === 4 ? [3.2, true] : k <= 6 ? [4.0, true] : near(boss, i, j) ? [8.6, true] : [5.4, true]));
  const N = A.W * A.H;
  LW = L.w; L0 = L; shut = new Set(); opened = new Set();
  ground = new Uint8Array(N); wall = new Uint8Array(N); ashy = new Float32Array(N); pale = new Float32Array(N).fill(1); // (every floor is trodden bright: whoever fights on it is seen wherever he is)
  trap = new Uint8Array(N); away = new Uint8Array(N); walls = new Float32Array(N); G.FIELD.f = field; G.FIELD.up = (x, y) => pale[Math.floor(y) * A.W + Math.floor(x)];
  for (const h of L.hazards as any[]) for (let j = 0; j < h.h; j++) for (let i = 0; i < h.w; i++) trap[(h.y + j) * A.W + h.x + i] = h.kind === 'spikes' ? 1 : 2;
  for (const t of q.things) if (t.solid) opened.add(Math.floor(t.y) * L.w + Math.floor(t.x));
  const E = L.ways.exit, face: 'x' | 'y' = E.alongX ? 'y' : 'x';
  // (his hall: iron underfoot before the furnace and along the way from its mouth, stone round it; the wall of the furnace iron)
  const H = hallOf(boss, face);
  for (let j = boss.y - 1; j <= boss.y + boss.h; j++) for (let i = boss.x - 1; i <= boss.x + boss.w; i++) {
    const [u, w] = H.F.of(i + 0.5, j + 0.5), c = j * A.W + i;
    if (w < 0 && !A.isFloor(i, j)) wall[c] = 1;
    ground[c] = w < 6 || ab(u - H.centre) < 3 ? 1 : 0;
    ashy[c] = u < 5 && w > 7 && w < 15 ? 0.42 : 0;
    pale[c] = 1.25; // (his hall: a little lighter still, and nowhere the dark one of the three tones: his fight's dusk takes one from it)
  }
  hall(boss, face, movers);
  furnish(L, boss, movers);
  // (ribs of iron up every other far wall, where no mouth is)
  A.faces((f, p, a, b) => {
    if (near(boss, f === 'y' ? (a + b) / 2 : p - 1, f === 'y' ? p - 1 : (a + b) / 2) || b - a < 3) return;
    const F1 = G.frame(f, p, 0), high = (u: number): number => { const q1 = mx(a, mn(b - 1, Math.floor(u))); return f === 'y' ? A.wallHeight(q1, p - 1) : A.wallHeight(p - 1, q1); };
    ribs(F1, a, b, (u) => mn(high(u - 0.3), high(u + 0.3)), (u) => !G.fanList().some((q1) => q1.face === f && ab(q1.p - p) < 2 && ab(q1.c - u) < q1.half + 1.3) && !ROOMS.CHUTES.some((c) => Math.hypot(c[0][0] - F1.at(u, 0)[0], c[0][1] - F1.at(u, 0)[1]) < 1.6), 4.4);
  });
  walked(L, { x: boss.x + boss.w / 2, y: boss.y + boss.h / 2 });
  doors(L, movers);
  void away; void BONE; void L0; void SOOT;
  A.seal();
  G.close((x, y) => A.isFloor(Math.floor(x), Math.floor(y)));
  return { movers, more: { hall: [boss.x, boss.y, boss.w, boss.h], face: face === 'y' ? 1 : 0, plane: H.F.p, centre: H.F.c + H.centre, ways: { open: [...opened].filter((c) => !shut.has(c)), shut: [...shut] }, hot: G.rimList().map((r) => [r.x0, r.y0, r.x1, r.y1, r.z, r.k]), chutes: [chuteAt!, ...ROOMS.CHUTES], steam: ROOMS.STEAM,
    fans: G.fanList().map((f) => [f.face === 'y' ? 1 : 0, f.p, f.c, f.half, f.far, f.wide, f.k, f.high, f.from]) } };
}
/** EVERY OTHER ROOM: which is which, by its place on the way; each stood along its own walls. */
function furnish(L: Layout & Record<string, any>, boss: Room, movers: Mover[]): void {
  const taken = new Uint8Array(L.w * L.h), mark = (x: number, y: number, r: number): void => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i >= 0 && j >= 0 && i < L.w && j < L.h) taken[j * L.w + i] = 1; };
  for (const d of L.doors) for (const t of [...d.way, ...(d.tiles ?? [])]) mark((t % L.w) + 0.5, Math.floor(t / L.w) + 0.5, 2.4);
  for (const h of L.hazards as any[]) for (let j = -1; j <= h.h; j++) for (let i = -1; i <= h.w; i++) taken[(h.y + j) * L.w + h.x + i] = 1;
  for (const p of L.props as any[]) if (p.i !== L.furnace?.crank) mark(p.x, p.y, 1);
  mark(L.start.x, L.start.y, 3); mark(L.waypoint.x, L.waypoint.y, 2);
  for (const c of shut) taken[c] = 1;
  // (the ways without a door: wherever a room's floor goes on through its wall)
  const inside = new Int16Array(L.w * L.h).fill(-1);
  for (const r of L.rooms as Room[]) for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) inside[j * L.w + i] = r.id;
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) if (L.walk[j * L.w + i] && inside[j * L.w + i] < 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside[(j + b) * L.w + i + a] >= 0 && A.isFloor(i + a, j + b)) mark(i + 0.5, j + 0.5, 2);
  // (THE WAY, room after room, each hotter than the last; the one with the trench across it is the long fire wherever it lies; the wing that ends at his den; the rest)
  const WAY = [ROOMS.ashYard, ROOMS.coalStore, ROOMS.toolRoom, ROOMS.tubYard, ROOMS.cages, ROOMS.chutes, ROOMS.rowOfMouths, ROOMS.bellowsRoom], WING = [ROOMS.clinker, ROOMS.waterTank, ROOMS.mending, ROOMS.chimneyFoot, ROOMS.sleepers];
  const inRoom = (r: Room, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h, den: Room = { id: 250, ...L.arena.room, kind: 'den', path: -1 };
  const rooms = [...(L.rooms as Room[]).filter((r) => r !== boss), den], last = mx(...rooms.map((r) => r.path)), C0 = (L.channels as any[])[0], fire = C0 ? rooms.find((r) => (C0.alongX ? inRoom(r, C0.open0 + 0.5, C0.row + 0.5) : inRoom(r, C0.row + 0.5, C0.open0 + 0.5)))!.path : 99;
  let wing = 0;
  ROOMS.STEAM.length = 0; ROOMS.CHUTES.length = 0;
  for (let j = den.y; j < den.y + den.h; j++) for (let i = den.x; i < den.x + den.w; i++) inside[j * L.w + i] = den.id;
  for (const r of rooms) {
    const F = G.frame('y', r.y, r.x), B = G.frame('x', r.x, r.y), each = (F1: Frame, u0: number, w0: number, u1: number, w1: number, f: (i: number, j: number) => void): void => { const [x0, y0, , x1, y1] = F1.B(u0, w0, 0, u1, w1, 0); for (let j = Math.floor(y0 + 1e-6); j < y1 - 1e-6; j++) for (let i = Math.floor(x0 + 1e-6); i < x1 - 1e-6; i++) f(i, j); };
    const q: ROOMS.Where = {
      r, F, B, W: r.w, H: r.h, seed: r.id * 97 + r.x, movers, heat: r.path >= 0 ? r.path / last : 0.5,
      free: (F1, u0, w0, u1, w1, up = 0) => { let ok = true; each(F1, u0, w0, u1, w1, (i, j) => { const c = j * L.w + i; if (i < 0 || j < 0 || i >= L.w || j >= L.h || inside[c] !== r.id || !A.isFloor(i, j) || L.cut[c] || taken[c] || L.height[c] !== up || L.stair[c] || (!L.walk[c] && !opened.has(c))) ok = false; }); return ok; },
      take: (F1, u0, w0, u1, w1) => { block(F1, u0, w0, u1, w1); each(F1, u0, w0, u1, w1, (i, j) => { taken[j * L.w + i] = 1; }); },
      keep: (F1, u0, w0, u1, w1) => each(F1, u0, w0, u1, w1, (i, j) => { taken[j * L.w + i] = 1; }),
      floor: (kind, ash) => { for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) (ground[j * A.W + i] = kind), (ashy[j * A.W + i] = ash); },
    };
const ch = (L.channels as any[]).find((c) => (c.alongX ? inRoom(r, c.open0 + 0.5, c.row + 0.5) : inRoom(r, c.row + 0.5, c.open0 + 0.5)));
    if (r === den) ROOMS.den(q); else if (ch) ROOMS.longFire(q, ch); else if (r.path >= 0) WAY[r.path - (r.path > fire ? 1 : 0)](q);
    else if (r.nook || r.w < 6) ROOMS.cell(q); else if (r.kind === 'treasure') ROOMS.stove(q); else if (r.kind === 'guardian') ROOMS.chimneyFoot(q); else if (r.stoker) WING[wing++ % WING.length](q); else ROOMS.ashPit(q);
  }
}
/** WAYS THROUGH, and what can be opened, thrown or broken: where the maps have them. */
function doors(L: Layout & Record<string, any>, movers: Mover[]): void {
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), Xm = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Ym = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length;
    if (d.kind === 'door' || d.kind === 'worddoor') {
      OLD.doorway(d.alongX, Xm, Ym);
      movers.push({ kind: 'door', i, x: Xm, y: Ym, steps: Array.from({ length: 7 }, (_, k) => (d.kind === 'worddoor' ? OLD.sealed(d.alongX, Xm, Ym, k / 6, (d as any).word) : OLD.leaf(d.alongX, Xm, Ym, k / 6))) });
    } else if (d.kind === 'bossgate') X.gateway(d.alongX, Xm, Ym);
    else { OLD.gateFrame(d.alongX, Xm, Ym); movers.push({ kind: 'door', i, x: Xm, y: Ym, steps: Array.from({ length: 9 }, (_, k) => OLD.portcullis(d.alongX, Xm, Ym, k / 8, 2.1)) }); }
  });
  if (L.waypoint) {
    // (THE WAYPOINT: a plate of iron let into the floor, eight-sided, a groove round it: what glows in it is drawn live, cyan)
    const wx = L.waypoint.x as number, wy = L.waypoint.y as number;
    A.add({ f: (x, y, z) => { const o = oct(x - wx, y - wy, 0), q = Math.hypot(x - wx, y - wy); return mx(o - 1.02 + z * 0.8, z - 0.1 + (q > 0.6 && q < 0.74 ? 0.07 : 0) + (q < 0.2 ? 0.07 : 0)) * 0.8; }, m: IRON, box: [wx - 1.1, wy - 1.1, 0, wx + 1.1, wy + 1.1, 0.12] });
  }
  for (const p of L.props) {
    if (p.i === L.furnace?.crank) continue;
    const Z = A.groundAt(p.x, p.y);
    if (p.kind === 'lever') { movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [OLD.leverOf(p.x, p.y, Z, false), OLD.leverOf(p.x, p.y, Z, true)].map((q) => OLD.sized(0.8, p.x, p.y, Z, q)) }); continue; }
    movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: (p.kind === 'chest' ? [OLD.chestOf(p.x, p.y, Z, false), OLD.chestOf(p.x, p.y, Z, true)] : [OLD.caskOf(p.x, p.y, Z, p.kind === 'barrel', false), OLD.caskOf(p.x, p.y, Z, p.kind === 'barrel', true)]).map((q) => OLD.sized(0.85, p.x, p.y, Z, q)) });
  }
  for (const h of L.hazards as any[]) if (h.slot) {
    // (the slot its darts come from: an iron face, its mouth open)
    const q = h.slot, x0 = q.x + 0.5 + q.dx * 0.5, y0 = q.y + 0.5 + q.dy * 0.5, F = G.frame(q.dx ? 'x' : 'y', q.dx ? x0 : y0, q.dx ? y0 : x0);
    G.put(F, (u, w, z) => mn(mx(ab(u) - 0.36, ab(z - 1.05) - 0.36, w - 0.12, -w - 0.05, -mx(ab(u) - 0.07, ab(z - 1.05) - 0.2, 0.02 - w)), mx(Math.hypot(ab(u) - 0.27, ab(z - 1.05) - 0.27) - 0.05, w - 0.17)), (u, _w, z) => (ab(z - 1.05) < 0.2 && ab(u) < 0.07 ? SOOT : IRON), [-0.4, 0, 0.65, 0.4, 0.2, 1.45]);
  }
}
