// THE KEEP ANEW: floor 19, made solid (solid/world.ts knows how; this file knows only the keep). ONE GOLD DOOR AT THE FAR END: a clouded night, a whole
// castle in deep royal blue, and one far, low light out of the dying King's hall: it comes in through every window, arch and slit that looks his way,
// always from the same side, and lies in long bands over courts and stairs; every shadow points away from him. THE VIGIL: his knights kneel along the
// way on terraces nobody walks, turned to the light. What is lit lies in rows of colour of its own (`Skin.gold`): as he rises the colours alone put it
// out (godot/scripts/keep_anew.gd). Its knights are in keep_vigil.ts; what stands on its floor, keep_things.ts.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { gate } from './solid/openings';
import { swan, FLAG, GLASS, GOLD, IRON, MIST, OAK, PLATE, ROYAL, SHROUD, ASHLAR, banner, setBack, thing, propSteps, portSteps, birdSteps } from './keep_things';
import type { Step } from './keep_things';
import { knight, POSES } from './keep_vigil';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs: royal blue that never goes black; the light on them is another matter (LAMP) ---
export const STUFFS: Stuff[] = [];
STUFFS[FLAG] = { warm: true, tones: [[17, 19, 58], [23, 29, 80], [31, 42, 104], [42, 58, 128], [58, 78, 152], [82, 106, 178], [118, 144, 204], [166, 188, 226], [216, 228, 244]] };
STUFFS[ASHLAR] = { warm: true, tones: [[18, 16, 60], [26, 25, 84], [36, 38, 108], [50, 55, 134], [68, 77, 158], [96, 108, 184], [136, 150, 208], [184, 196, 230], [228, 234, 246]] };
STUFFS[PLATE] = { warm: true, tones: [[22, 22, 62], [36, 40, 88], [56, 64, 116], [82, 94, 146], [114, 130, 176], [150, 166, 204], [188, 202, 228], [220, 230, 244], [246, 250, 255]] };
STUFFS[ROYAL] = { warm: true, tones: [[16, 12, 56], [20, 20, 78], [26, 32, 104], [33, 47, 132], [45, 66, 158], [67, 92, 184], [102, 128, 206], [152, 172, 226], [206, 218, 244]] };
STUFFS[GOLD] = { warm: true, tones: [[34, 20, 56], [58, 34, 66], [90, 54, 70], [128, 80, 70], [168, 112, 72], [206, 152, 86], [234, 192, 118], [250, 226, 164], [255, 246, 216]] };
STUFFS[OAK] = { warm: true, tones: [[24, 16, 52], [38, 25, 66], [56, 37, 78], [78, 53, 88], [104, 74, 98], [136, 102, 112], [172, 138, 134], [208, 180, 164], [238, 220, 204]] };
STUFFS[IRON] = { warm: true, tones: [[14, 14, 48], [20, 22, 66], [29, 33, 86], [42, 48, 108], [60, 68, 132], [88, 98, 160], [128, 140, 190], [180, 192, 220], [232, 240, 250]] };
// (the cloaks of those who have knelt here for years: their blue gone out of them)
STUFFS[SHROUD] = { warm: true, tones: [[28, 24, 72], [44, 42, 98], [66, 66, 126], [92, 95, 154], [122, 128, 180], [156, 162, 204], [192, 198, 224], [222, 226, 238], [248, 246, 242]] };
STUFFS[GLASS] = { steady: true, tones: [[90, 40, 58], [132, 62, 58], [178, 92, 56], [214, 126, 58], [238, 162, 68], [250, 194, 92], [255, 220, 132], [255, 238, 180], [255, 250, 224]] };
STUFFS[MIST] = { tones: [[20, 24, 76], [25, 31, 92], [31, 40, 108], [39, 51, 124], [49, 64, 140], [61, 79, 156], [76, 96, 172], [214, 142, 72], [250, 200, 104]] };
const TORCH: RGB[] = [[40, 16, 52], [66, 26, 58], [98, 40, 58], [136, 60, 56], [174, 88, 56], [208, 120, 64], [232, 158, 86], [248, 198, 124], [255, 236, 180]];
/** The far lamp: old gold, plum where it is weak. */
export const LAMP: RGB[] = [[58, 22, 66], [84, 34, 70], [116, 50, 68], [152, 74, 60], [194, 102, 44], [226, 138, 42], [248, 176, 58], [255, 212, 104], [255, 242, 176]];

// --- the plan ---
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
export type Told = { things: [string, number, number, number, number][]; zones: string };
export const ZONE = { Bailey: 0, Walk: 1, Gate: 2, Hall: 3, Throne: 4, Barracks: 5, Armoury: 6, Chamber: 7 };
let L0: Layout, zones = '', runs = new Map<number, number>();
let ledge = new Uint8Array(0), rise = new Float32Array(0), tagged = new Uint8Array(0), merlon = new Uint8Array(0);
const HALL = { x: 44, y: 20, w: 19, h: 21 };
export const LEDGE = 0.45;
const isF = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < L0.w && j < L0.h && L0.tiles[j * L0.w + i] === 1;
const zoneAt = (i: number, j: number): number => (isF(i, j) ? Number(zones[j * L0.w + i]) : 3);
const at0 = (i: number, j: number): number => j * L0.w + i;
/** A stretch of terrace: whose room, along which wall, from where to where (tiles). */
type Terrace = { room: number; face: 'x' | 'y'; x0: number; y0: number; x1: number; y1: number };
let terraces: Terrace[] = [];

/** THE TERRACES: behind the line of a room's two far walls, where the map is nothing but wall, the wall stands two or three tiles further back, and before
 *  it lies a step as high as a knee: nobody walks there today, nobody will. Then what is left of the map's walls: two tiles thick, the night behind. */
function plan(): Layout {
  const w = L0.w, h = L0.h, n = w * h;
  ledge = new Uint8Array(n); terraces = [];
  const free = (i0: number, j0: number, i1: number, j1: number): boolean => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i < 2 || j < 2 || i >= w - 2 || j >= h - 2 || isF(i, j) || ledge[at0(i, j)]) return false; return true; };
  for (const r of L0.rooms as Room[]) for (const face of ['y', 'x'] as const) {
    const depth = r.kind === 'boss' ? 4 : 3, a0 = face === 'y' ? r.x : r.y, a1 = a0 + (face === 'y' ? r.w : r.h);
    if (zoneAt(r.x + 2, r.y + 2) === ZONE.Walk && face === 'x') continue;
    if (r.kind === 'boss' && face === 'y') continue; // (the throne's own wall)
    let from = -1;
    for (let a = a0; a <= a1; a++) {
      const ok = a < a1 && (face === 'y' ? free(a - 1, r.y - depth - 2, a + 1, r.y - 1) : free(r.x - depth - 2, a - 1, r.x - 1, a + 1));
      if (ok && from < 0) from = a;
      if (!ok && from >= 0) {
        if (a - from >= 3) terraces.push(face === 'y' ? { room: r.id, face, x0: from, y0: r.y - depth, x1: a, y1: r.y } : { room: r.id, face, x0: r.x - depth, y0: from, x1: r.x, y1: a });
        from = -1;
      }
    }
    for (const t of terraces) for (let j = t.y0; j < t.y1; j++) for (let i = t.x0; i < t.x1; i++) ledge[at0(i, j)] = 1;
  }
  const tiles = L0.tiles.slice(), open = (i: number, j: number): boolean => isF(i, j) || (i >= 0 && j >= 0 && i < w && j < h && ledge[at0(i, j)] === 1);
  rise = new Float32Array(n); tagged = new Uint8Array(n); merlon = new Uint8Array(n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = at0(i, j);
    if (open(i, j)) continue;
    let by = false;
    for (let b = -2; b <= 2 && !by; b++) for (let a = -2; a <= 2; a++) if (open(i + a, j + b)) { by = true; break; }
    // (one tile thick over the night; two or three where another room lies behind it)
    if (by) {
      let next = false;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (open(i + a, j + b)) next = true;
      const to = (a: number, b: number): boolean => { for (let q = 1; q <= 3; q++) if (open(i + a * q, j + b * q)) return true; return false; };
      if (!next && !((to(1, 0) && to(-1, 0)) || (to(0, 1) && to(0, -1)) || (to(1, 1) && to(-1, -1)) || (to(1, -1) && to(-1, 1)))) by = false;
    }
    // (the wall walk: nothing west of its battlements but the city, far down)
    if (!by || (i < 24 && j > 82 && j < 105)) { tiles[c] = 0; continue; }
    let k = 1;
    for (; k <= 12; k++) if (isF(i - k, j - k) || isF(i - k, j - k + 1) || isF(i - k + 1, j - k)) break;
    let faces = false;
    for (let q = 1; q <= 2; q++) if (open(i + q, j) || open(i, j + q)) faces = true;
    const most = k > 12 ? 4.9 : (k - 1) / 1.225 + 0.4;
    rise[c] = !faces || most < 2.4 ? 1.5 : most < 3.5 ? 2.4 : most < 4.8 ? 3.5 : 4.9;
    const z = [zoneAt(i + 1, j), zoneAt(i - 1, j), zoneAt(i, j + 1), zoneAt(i, j - 1), zoneAt(i - 1, j - 1), zoneAt(i + 1, j + 1)];
    if (z.some((q) => q === ZONE.Bailey || q === ZONE.Walk)) merlon[c] = isF(i, j - 1) || isF(i, j - 2) || open(i, j + 1) ? 1 : isF(i - 1, j) || isF(i - 2, j) || open(i + 1, j) ? 2 : 3;
  }
  // (no wall's head goes up and down tile by tile: the lowest of three)
  const was = rise.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const c = at0(i, j); if (was[c] > 1.5) for (const o of [1, -1, w, -w]) if (was[c + o] > 1.5) rise[c] = mn(rise[c], was[c + o]); }
  // THE THRONE'S OWN WALL stands higher than all the rest; while he is in the room behind it, it is not drawn (tag 1)
  for (let j = HALL.y - 2; j < HALL.y; j++) for (let i = 51; i < 65; i++) { rise[at0(i, j)] = 6.6; tagged[at0(i, j)] = 1; }
  return { ...L0, tiles };
}

// --- how its floor and its stone are worked ---
const slabs = new Map<number, Int16Array>(), M = 6;
/** Slabs of one to three tiles, cut by halving. */
function slab(i: number, j: number): Int16Array {
  const bi = Math.floor(i / M), bj = Math.floor((j + (bi & 1) * 3) / M), key = bi * 4096 + bj;
  let g = slabs.get(key);
  if (!g) {
    const G = (g = new Int16Array(M * M * 4));
    const go = (x: number, y: number, w: number, h: number, s: number): void => {
      if (w <= 3 && h <= 3 && w * h <= 6 && (w * h > 2 || h2(s, key) < 0.9)) { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) G.set([x, y, w, h], (b * M + a) * 4); return; }
      const v = w === h ? h2(s, key, 1) < 0.5 : w > h, l = v ? w : h, c = l <= 2 ? 1 : l === 3 ? 1 + Math.floor(h2(s, key, 2) * 2) : 2 + Math.floor(h2(s, key, 2) * (l - 3));
      if (v) (go(x, y, c, h, s * 2), go(x + c, y, w - c, h, s * 2 + 1)); else (go(x, y, w, c, s * 2), go(x, y + c, w, h - c, s * 2 + 1));
    };
    go(0, 0, M, M, 1);
    slabs.set(key, g);
  }
  return g;
}
function flags(px: number, py: number, i: number, j: number, calm: number): void {
  const bi = Math.floor(i / M), jj = j + (bi & 1) * 3, bj = Math.floor(jj / M), g = slab(i, j), q = ((jj - bj * M) * M + (i - bi * M)) * 4;
  const ax = bi * M + g[q], ay = bj * M + g[q + 1] - (bi & 1) * 3, w = g[q + 2], h = g[q + 3], fx = px - ax, fy = py - ay, s = h2(ax, ay, 3), ed = mn(fx, fy, w - fx, h - fy);
  const chip = 0.03 + 0.05 * mx(0, noise(px * 3.1, py * 3.1, 7) - 0.62) * 4;
  let v = (s - 0.5) * 0.8 * calm;
  if (ed < chip) v -= 1.3 * calm;
  else if (w - fx < chip + 0.035 || fy < chip + 0.035) v += 0.6 * calm; // (the edge toward the lamp)
  else if (s > 0.82) { const cr = ab(fy - h * 0.5 - (noise(px * 2.3, ax, 5) - 0.5) * 0.9 - (fx - w / 2) * (s - 0.9) * 6); if (cr < 0.018) v -= 1.3; else if (cr < 0.045) v += 0.4; }
  S.m = FLAG; S.v = v;
}
/** The King's runner, blue cloth with a gold thread along it: how far across it a place is (9: not on it). */
function runner(px: number, py: number, i: number, j: number): number {
  let b = 9;
  for (const [a, q] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const v = runs.get(at0(i + a, j + q));
    if (v === undefined) continue;
    const across = v >= 2 ? ab(px - i - a - 0.5) : ab(py - j - q - 0.5), along = v >= 2 ? q : a;
    if (!along) b = mn(b, across);
  }
  return b;
}
let traps: number[][] = [];
function floorSkin(px: number, py: number, i: number, j: number): void {
  const z = zoneAt(i, j);
  if (z === ZONE.Chamber) {
    const c = Math.floor(py / 0.42), fv = py / 0.42 - c, len = 2.6, q = px / len + h2(c, 3, 9), b = Math.floor(q), fu = (q - b) * len;
    S.m = OAK; S.v = (h2(b, c, 4) - 0.5) * 0.9 - (fv < 0.09 || fu < 0.035 ? 1.3 : fv < 0.2 ? -0.45 : 0) + (noise(px * 1.3, py * 13, 5) - 0.5) * 0.5;
  } else flags(px, py, i, j, z === ZONE.Throne ? 0.6 : 1);
  if (z === ZONE.Throne) {
    // (a line of old gold let into the floor, a tile in from its walls)
    const e = mn(px - HALL.x, py - HALL.y, HALL.x + HALL.w - px, HALL.y + HALL.h - py);
    if (ab(e - 1.05) < 0.07 && noise(px * 0.8, py * 0.8, 71) < 0.7) (S.m = GOLD), (S.v = 0.2), (S.gloss = 0.3);
    else if (ab(e - 1.05) < 0.13) S.v -= 0.9;
  }
  const r = runner(px, py, i, j), torn = 0.86 + 0.05 * noise((px + py) * 6, 3, 8) - (noise(px * 0.9, py * 0.9, 12) > 0.8 ? 0.2 : 0);
  if (r < torn) { const g = ab(r - 0.68) < 0.045 && noise(px * 2, py * 2, 9) < 0.72; S.m = g ? GOLD : ROYAL; S.v = g ? 0.4 : -0.45 + (r > 0.74 ? -0.3 : 0) + (noise(px * 0.8, py * 0.8, 10) - 0.5) * 0.7; S.gloss = 0; }
  // (a trapdoor: oak in an iron rim, let into the flags)
  for (const [tx, ty] of traps) {
    const a = ab(px - tx), b = ab(py - ty), e = mx(a, b);
    if (e > 0.66) continue;
    if (e > 0.56) (S.m = IRON), (S.v = 0.3);
    else { S.m = OAK; S.v = ab(((py - ty) / 0.28 + 20.5) % 1 - 0.5) > 0.42 ? -1.6 : -0.2; if (ab(a - 0.3) < 0.05) (S.m = IRON), (S.v = 0.2); if (ab(Math.hypot(px - tx, py - ty - 0.3) - 0.11) < 0.03) (S.m = IRON), (S.v = 1.2); }
    S.gloss = 0;
  }
}
function stoneSkin(px: number, py: number, pz: number, u: number, _nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  if (nz > 0.75 && what === 2 && pz < 0.7 && pz > 0) { flags(px, py, Math.floor(px), Math.floor(py), 0.8); S.v += 0.35; return; }
  if (what !== 3 && !Number.isNaN(u) && pz < -0.45 && pz > -1.2) {
    // (deep down in the outer walls a small window here and there, somebody still awake)
    const q = u / 2.3, b = Math.floor(q), a = ab(q - b - 0.5) * 2.3;
    if (h2(b, ny > 0.5 ? 7 : 8, 27) < 0.34 && a < 0.2) { if (a < 0.13 && pz > -1.1 && pz < -0.55 && ab(pz + 0.82) > 0.035) { S.m = GLASS; S.v = 0; S.glow = 4; return; } S.v = -1.4; return; }
  }
  if (what !== 3 && !Number.isNaN(u)) {
    // GREAT ROUGH ASHLAR: courses, a drafted edge round each block, its face left rough
    const deep = pz < 0, ch = deep ? 0.98 : 0.7, c = Math.floor(pz / ch), len = 1.35 + 0.8 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q), fu = (q - b) * len, fv = pz - c * ch, e = mn(fu, len - fu, fv, ch - fv);
    v += (h2(b, c, 13) - 0.5) * 0.8;
    if (e < 0.03) v -= 1.25;
    else if (ch - fv < 0.075) v += 0.6;
    else if (fv < 0.07) v -= 0.4;
    else if (ny > 0.5 ? len - fu < 0.075 : fu < 0.075) v += 0.5;
    else if (h2(b, c, 14) < 0.35) v += ab(((u * 1.1 + pz * 1.7) / 0.17 + 90) % 1 - 0.5) > 0.36 && noise(u * 2.4, pz * 2.4, 15) > 0.5 ? 0.45 : 0; // (the chisel)
  } else if (nz > 0.75 && what === 2) {
    // (a wall's head: great coping stones)
    const i = Math.floor(px / 1.3), j = Math.floor(py / 1.3), e = mn(px / 1.3 - i, i + 1 - px / 1.3, py / 1.3 - j, j + 1 - py / 1.3);
    v += (h2(i, j, 21) - 0.5) * 0.16 + 0.12 - (e < 0.022 ? 0.8 : 0);
  } else v += 0.15;
  S.v = v;
}
const SKIN: Skin = {
  water: MIST, mist: MIST, worked: [ASHLAR, FLAG], floor: floorSkin, stone: stoneSkin, gold: true, fineRim: true, crisp: true, kerb: true,
  other: (m, x, y, z, nz) => {
    if (m === GLASS) S.glow = 5;
    else if (m === ROYAL) S.v = (noise((x + y) * 7, (x - y) * 7 + z * 0.8, 25) - 0.5) * 1.5 - 0.1;
    else if (m === SHROUD) S.v = (noise((x + y) * 5, (x - y) * 5 + z * 0.6, 26) - 0.5) * 1.2 - 0.55;
    else if (m === OAK) S.v = (noise((x - y) * 13, z * 2.2 + (x + y) * 2, 23) - 0.5) * 1.4;
    else if (m === PLATE) (S.gloss = 0.5), (S.v = nz > 0.6 ? 0.4 : 0);
    else if (m === GOLD) (S.gloss = 0.6), (S.v = 0.9);
    else if (m === IRON) (S.gloss = 0.3), (S.v = -0.1);
  },
  ripple: () => 0,
  // (the heads of the walls are cut off for the eye: no light lies on them)
  within: (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), h = i > 0 && j > 0 && i < L0.w && j < L0.h && !isF(i, j) && !ledge[at0(i, j)] ? rise[at0(i, j)] : 9; return z < h - 0.17 && (z > -0.05 || isF(i, j)); },
  // (a wall's head: a coping; over the courts and the wall walk merlons on it)
  head: (c, x, y, z, p, h) => {
    let e = mn(mx(p, z - h), mx(p - 0.05, ab(z - h + 0.07) - 0.07));
    const i = c % A.W, j = Math.floor(c / A.W);
    if (i < L0.w && j < L0.h && merlon[at0(i, j)] && h > 1) {
      // (one row of them, along the wall's outer edge; at a corner one block)
      const k = merlon[at0(i, j)], q = (k === 2 ? y : x) / 1.6, f = k === 3 ? ab((k === 3 ? x - i : 0) - 0.5) - 0.1 : ab(q - Math.floor(q) - 0.5) * 1.6;
      const edge = k === 1 ? (merlon[at0(i, j + 1)] ? 1 : 0.62 - (y - j)) : k === 2 ? (merlon[at0(i + 1, j)] ? 1 : 0.62 - (x - i)) : 0.35 - mn(x - i, y - j);
      e = mn(e, mx(p, z - h - 0.5, f - 0.46, edge * 0.9));
    }
    return e;
  },
};

// --- what is of the walls ---
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, more?: { glass?: boolean; low?: boolean }) => void;
/** A pointed window's outline: how far outside it (u from its middle, z). */
const lancet = (u: number, z: number, r: number, z0: number, z1: number): number => { const sp = z1 - r * 1.5; return mx(ab(u) - r, z0 - z, z > sp ? Math.hypot(ab(u) + r * 0.7, (z - sp)) - r * 1.7 : -1); };
/** Its stonework in the light: one mullion, or two, and bars across. */
const barred = (u: number, z: number, r: number, z0: number, z1: number): boolean => {
  const n = r > 1.2 ? 3 : 2, q = ((u + r) / (2 * r)) * n, f = ab(q - Math.round(q)) * ((2 * r) / n);
  if (f < 0.085 && Math.round(q) > 0 && Math.round(q) < n) return true;
  const zz = (z - z0) / 1.15;
  return ab(zz - Math.round(zz)) * 1.15 < 0.055 && z > z0 + 0.4 && z < z1 - 0.5;
};
type Win = { face: 'y'; p: number; c: number; r: number; z0: number; z1: number; tag: number };
let windows: Win[] = [];
function windowIn(q: Win): void {
  const { p, c, r, z0, z1 } = q, T = A.onFace('y', p), B = (u0: number, w0: number, a: number, u1: number, w1: number, b: number): number[] => A.faceBox('y', p, u0, w0, a, u1, w1, b);
  windows.push(q);
  const stand = !A.isTall(Math.floor(c), p - 1), d = c + p + 0.3, tag = q.tag;
  A.carve(T((u, w, z) => mx(lancet(u - c, z, r, z0, z1), -w - 0.42)), B(c - r - 0.1, -0.5, z0 - 0.1, c + r + 0.1, 0.2, z1 + 0.2));
  A.add({ f: T((u, w, z) => mx(lancet(u - c, z, r + 0.02, z0 - 0.02, z1 + 0.02), ab(w + 0.4) - 0.04)), m: GLASS, stand, d, tag, box: B(c - r, -0.46, z0, c + r, -0.34, z1) });
  A.add({ f: T((u, w, z) => (barred(u - c, z, r, z0, z1) ? mx(lancet(u - c, z, r, z0, z1), ab(w + 0.24) - 0.07) : 0.03)), m: IRON, stand, d: d + 0.02, tag, box: B(c - r, -0.32, z0, c + r, -0.16, z1) });
  A.add({ f: T((u, w, z) => mx(ab(lancet(u - c, z, r + 0.09, z0 - 0.09, z1 + 0.09)) - 0.09, w - 0.09, -w - 0.1)), m: ASHLAR, stand, d: d + 0.04, tag, box: B(c - r - 0.2, -0.1, z0 - 0.2, c + r + 0.2, 0.1, z1 + 0.3) });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - r - 0.22, ab(z - z0 + 0.13) - 0.08, w - 0.2, -w - 0.1)), m: ASHLAR, stand, d: d + 0.05, tag, box: B(c - r - 0.24, -0.1, z0 - 0.22, c + r + 0.24, 0.2, z0) });
  A.open(gate('y', p, c - r, c + r, z0, z1, (u, z) => lancet(u - c, z, r, z0, z1) < 0 && !barred(u - c, z, r, z0, z1)));
}
/** THE GOLD DOOR, the one the whole keep looks to: its two leaves thrown open against the wall, a swan on each, gold round the arch, and two of his
 *  forefathers of stone on either side, leaning on their swords. */
function hallDoor(p: number, c: number): void {
  const T = A.onFace('y', p), B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox('y', p, u0, w0, z0, u1, w1, z1), sp = 2.1, r = 1.5;
  const hole = (u: number, z: number): number => mx(ab(u) - r, z > sp ? Math.hypot(ab(u) + 0.6, z - sp) - r - 0.6 : -1);
  A.add({ f: T((u, w, z) => mx(ab(hole(u - c, z) - 0.16) - 0.13, w - 0.1, -w - 0.3)), m: GOLD, stand: true, d: c + p + 0.1, box: B(c - r - 0.35, -0.3, 0, c + r + 0.35, 0.1, sp + 2.3) });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - 2.75 + mx(0, z - 4.9) * 1.6, ab(w + 0.42) - 0.3, 4.55 - z, z - 5.4)), m: ASHLAR, stand: true, d: c + p + 0.02, box: B(c - 2.8, -0.75, 4.5, c + 2.8, -0.1, 5.5) });
  A.add({ f: T((u, w, z) => mx(swan((u - c) / 1.0, (z - 4.35) / 1.0), ab(w + 0.06) - 0.09) * 0.8), m: GOLD, stand: true, d: c + p + 0.12, box: B(c - 0.8, -0.15, 4.3, c + 0.8, 0.05, 5.4) });
  for (const s of [-1, 1]) {
    const u0 = c + s * 2.62;
    A.add({ f: T((u, w, z) => { const a = ab(u - u0) - 0.7, h = z > sp ? Math.hypot(mx(0, (u - u0) * s + 0.7) + 0.6, z - sp) - r - 0.6 : -1; return mx(mx(a, h), ab(w - 0.12) - 0.07 - (ab(ab(u - u0) - 0.6) < 0.09 || ab(z - 0.2) < 0.12 || ab(z - 2.05) < 0.08 ? 0.05 : 0), 0.03 - z, z - 3.6) * 0.85; }),
      m: (x, _y, z) => (ab(ab(x - u0) - 0.6) < 0.09 || ab(z - 0.2) < 0.12 || ab(z - 2.05) < 0.08 || swan(((x - u0) * -s) / 0.85, (z - 0.72) / 0.85) < 0 || (z > 2.05 && h2(Math.floor(x * 5), Math.floor(z * 4), 5) < 0.0) ? GOLD : ROYAL), stand: true, d: u0 + p + 0.25, box: B(u0 - 0.75, 0, 0, u0 + 0.75, 0.28, 3.62) });
  }
}
/** An arch over a way three tiles wide in a far wall (its middle `c`, its line `p`). */
function mouth(face: 'x' | 'y', p: number, c: number, great: boolean): void {
  const T = A.onFace(face, p), B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  const sp = great ? 2.1 : 1.5, r = 1.5, hw = great ? 0.5 : 0.34, top = sp + 2.1 + (great ? 0.7 : 0);
  const hole = (u: number, z: number): number => mx(ab(u) - r, z > sp ? Math.hypot(ab(u) + 0.6, z - sp) - r - 0.6 : -1);
  for (const s of [-1, 1]) {
    const u0 = c + s * (r + hw);
    A.add({ f: T((u, w, z) => mn(mx(ab(u - u0) - hw, ab(w + 0.45) - 0.4, z - top), mx(ab(u - u0) - hw - 0.1, ab(w + 0.45) - 0.52, z - 0.42), mx(ab(u - u0) - hw - 0.07, ab(w + 0.45) - 0.48, ab(z - sp) - 0.1), mx(ab(u - u0) - hw - 0.09, ab(w + 0.45) - 0.5, ab(z - top) - 0.12))), m: ASHLAR, stand: true, d: u0 + p - 0.45, box: B(u0 - hw - 0.12, -1, 0, u0 + hw + 0.12, 0.1, top + 0.15) });
  }
  A.add({ f: T((u, w, z) => mx(ab(u - c) - r, ab(w + 0.45) - 0.34, z - top + ab(u - c) * 0.14, sp - 0.05 - z, -hole(u - c, z))), m: ASHLAR, stand: true, d: c + p - 0.2, box: B(c - r, -0.85, sp - 0.1, c + r, -0.1, top) });
  if (great && face === 'y' && p === 44) return hallDoor(p, c);
  if (great) {
    // (THE GOLD DOOR of his hall: a moulding of old gold round it, two swans' necks over it)
    A.add({ f: T((u, w, z) => mx(ab(hole(u - c, z) - 0.12) - 0.09, w + 0.02, -w - 0.2)), m: GOLD, stand: true, d: c + p - 0.1, box: B(c - r - 0.25, -0.2, 0, c + r + 0.25, 0, sp + 2.2) });
  }
}

/** Every light of the keep that no window shows: ways through, and what comes over or through the walls that are cut low for the eye. */
const WAYS: [number, number, number, number][] = [ // (its line, from, to, how high)
  [120, 37, 40, 4.6], [104, 25, 28, 4.4], [82, 25, 28, 4.4], [56, 26, 29, 4.6], [41, 30, 33, 3.6], [41, 48, 51, 5.2], [17, 47, 50, 4.4], [51, 44, 47, 4.6], [51, 54, 57, 4.4],
];
const SLITS: [number, number, number, number, number][] = [ // (toward x: its line, from, to, from how high, to how high)
  [30, 62.2, 64.4, 0.8, 4.2], [30, 68.4, 70.2, 0.9, 4], [30, 73.6, 76, 0.8, 4.2], [48, 55, 57.2, 0.9, 4], [48, 60.4, 62.6, 0.9, 4.2], [41, 108.6, 110, 0.9, 3.6], [59, 44.4, 46, 1, 3.8], [33, 107.4, 109, 0.8, 3.9], [39, 46, 48, 1, 3.8], [48, 123.2, 125.4, 1, 4.2], [48, 128.6, 130.4, 1, 3.6],
  [30, 78.4, 80.6, 0.8, 4.2], [33.4, 58, 60.4, 1, 4.6], [48, 64.4, 66.6, 0.9, 4.2], [62, 57, 59, 0.9, 4], [75, 47.4, 49.6, 0.9, 4.2], [75, 52, 54.4, 0.9, 4],
];
const MOUTHS: ['x' | 'y', number, number, boolean?][] = [['y', 123, 38.5, true], ['y', 107, 26.5], ['y', 84, 26.5], ['y', 61, 27.5], ['y', 45, 31.5], ['y', 44, 49.5, true], ['y', 20, 48.5], ['y', 54, 45.5], ['y', 55, 55.5], ['x', 36, 110.5], ['x', 42, 47.5], ['x', 65, 48.5], ['x', 24, 74.5], ['x', 42, 65.5]];

function dressWalls(): void {
  windows = [];
  const wallAt = (i: number, j: number): number => (A.kindAt(i, j) === 2 && !ledge[at0(i, j)] ? rise[at0(i, j)] : 0), foot = (i: number, j: number): boolean => isF(i, j) || (i < L0.w && j < L0.h && ledge[at0(i, j)] === 1);
  for (let j = 3; j < L0.h; j++) for (let i = 1; i < L0.w; i++) {
    // (a straight run of one height, faced to the lower left)
    const is = (q: number): boolean => wallAt(q, j - 1) >= 2.4 && foot(q, j) && wallAt(q, j - 1) === wallAt(i, j - 1) && ledge[at0(q, j)] === ledge[at0(i, j)];
    if (!is(i) || (is(i - 1) && wallAt(i - 1, j - 1) === wallAt(i, j - 1))) continue;
    let e = i;
    while (is(e)) e++;
    const n = e - i, h = wallAt(i, j - 1), g = ledge[at0(i, j)] ? LEDGE : 0;
    if (h > 6) {
      // THE THRONE'S WALL: five lights, the greatest over him
      for (const [c, r, a, b] of [[53.5, 1.15, 2.7, 6.1], [56.9, 1.0, 1.1, 5.5], [60.1, 1.0, 1.1, 5.0]]) windowIn({ face: 'y', p: j, c, r, z0: a, z1: b, tag: 1 });
      continue;
    }
    if (n < 2) continue;
    const many = mx(1, Math.floor(n / 3)), wide = n / many;
    for (let q = 0; q < many; q++) {
      const c = i + (q + 0.5) * wide, s = h2(i + q * 7, j, 31), r = n < 3 ? 0.6 : 0.72 + 0.3 * h2(i + q, j, 32), z0 = g + (h < 3 ? 0.6 : 0.8);
      if (many > 2 && s < 0.26) { banner('y', j, c, h, g, false); continue; }
      windowIn({ face: 'y', p: j, c, r, z0, z1: mn(h - 0.4, z0 + 3.6), tag: 0 });
    }
  }
  // the walls faced to the lower right: buttresses, the King's banners, dark stairs' mouths, slits
  for (let i = 3; i < L0.w; i++) for (let j = 1; j < L0.h; j++) {
    const is = (q: number): boolean => wallAt(i - 1, q) >= 2.4 && foot(i, q) && wallAt(i - 1, q) === wallAt(i - 1, j) && ledge[at0(i, q)] === ledge[at0(i, j)];
    if (!is(j) || is(j - 1)) continue;
    let e = j;
    while (is(e)) e++;
    const n = e - j, h = wallAt(i - 1, j), g = ledge[at0(i, j)] ? LEDGE : 0;
    if (n < 3) continue;
    const many = mx(1, Math.round(n / 3.4)), wide = n / many, T = A.onFace('x', i);
    for (let q = 1; q < many; q++) { const c = j + q * wide; A.add({ f: T((u, w, z) => mn(mx(ab(u - c) - 0.3, w - 0.34 + mx(0, z - h + 1.1) * 0.4, -w - 0.1, z - h + 0.1), mx(ab(u - c) - 0.4, w - 0.46, -w - 0.1, z - g - 0.4))), m: ASHLAR, stand: !A.isTall(i - 1, Math.floor(c)), d: c + i, box: A.faceBox('x', i, c - 0.42, -0.1, 0, c + 0.42, 0.48, h) }); }
    for (let q = 0; q < many; q++) {
      const c = j + (q + 0.5) * wide, s = h2(j + q * 5, i, 41);
      if (s < 0.5) banner('x', i, c, h, g, h2(j + q, i, 42) < 0.3);
      else if (s < 0.72) {
        // (a stair that goes up in the wall: its mouth, dark, worn at the foot)
        A.carve(T((u, w, z) => mx(ab(u - c) - 0.55, -w - 1.1, g - z, z > g + 1.2 ? Math.hypot(u - c, z - g - 1.2) - 0.55 : -1)), A.faceBox('x', i, c - 0.6, -1.15, g, c + 0.6, 0.2, g + 1.9));
        A.add({ f: T((u, w, z) => mx(ab(u - c) - 0.55, w + 0.12, -w - 1.1, z - g - 0.24 * (1 + Math.floor((-w - 0.12) / 0.26)))), m: FLAG, stand: false, box: A.faceBox('x', i, c - 0.55, -1.1, g, c + 0.55, -0.1, g + 1.2) });
      } else if (h > 3) A.carve(T((u, w, z) => mn(mx(ab(u - c) - 0.09 - mx(0, 0.15 + w) * 0.8, ab(z - g - 1.6) - 0.6), mx(ab(u - c) - 0.32, ab(z - g - 1.6) - 0.08)) - 0.01 + (w < -0.5 ? 1 : 0)), A.faceBox('x', i, c - 0.5, -0.6, g + 0.9, c + 0.5, 0.2, g + 2.3));
    }
  }
}

// --- the vigil ---
export type Kneels = { x: number; y: number; hall: boolean; i: number };
function vigil(movers: Mover[]): Kneels[] {
  const out: Kneels[] = [];
  let i = 0, fell = -3;
  for (const t of terraces) {
    const alongY = t.face === 'x', len = alongY ? t.y1 - t.y0 : t.x1 - t.x0, deep = alongY ? t.x1 - t.x0 : t.y1 - t.y0, hall = t.room === 7;
    const room = (L0.rooms as Room[]).find((r) => r.id === t.room)!;
    if (room.kind === 'treasure') continue;
    const ranks = deep > 3 ? 2 : 1;
    for (let k = 0; k < ranks; k++) for (let a = 0.9 + 0.5 * h2(t.x0, k, 52) + k * 1.1; a < len - 0.5; a += alongY ? 2.0 : 1.75) {
      const s = Math.round(a * 100) + t.x0 * 131 + t.y0 * 17 + k * 7;
      if (h2(s, 1) < 0.13) { a += 0.7 * h2(s, 2); continue; }
      const o = 0.86 + k * 1.75 + 0.24 * (h2(s, 3) - 0.5), b = a + 0.3 * (h2(s, 4) - 0.5);
      const X = alongY ? t.x1 - o : t.x0 + b, Y = alongY ? t.y0 + b : t.y1 - o, pose = i - fell > 6 && h2(s, 5) < 0.3 ? POSES - 1 : Math.floor(h2(s, 6) * (POSES - 1)), turn = (h2(s, 7) - 0.5) * 0.35;
      if (pose === POSES - 1) fell = i;
      const steps = [0, 1, 2].map((n) => [knight(X, Y, LEDGE, pose, turn, n)]);
      A.add({ ...steps[0][0], ghost: true, stand: true });
      movers.push({ kind: 'vigil', i, x: X, y: Y, steps: pose === POSES - 1 ? [steps[0]] : steps });
      if (pose < POSES - 1) out.push({ x: X, y: Y, hall, i });
      i++;
    }
  }
  return out;
}

export type Mover = { again?: number[]; kind: string; i: number; steps: (Step[] | null)[]; well?: Parameters<typeof A.withWell>[0]; x: number; y: number };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
export function layKeep(layout: Layout, told: Told, ports: { x: number; y: number; n: number; alongX: boolean }[], bird: { x: number; y: number }): Laid {
  L0 = layout; zones = told.zones;
  A.setLight(-0.85, 2.9, 7.6, -5.2, 7.2);
  A.colours(STUFFS, TORCH, (c) => c, { below: { ramp: LAMP, mix: [0, 0.34, 0.9] } });
  runs = new Map(told.things.filter((t) => t[0] === 'the royal runner').map((t) => [at0(Math.floor(t[1]), Math.floor(t[2])), t[4]]));
  traps = [[31.5, 111.6], [28.6, 78.6], [36.6, 54], [43.2, 62.5], [73, 57.2], [18.5, 75.6], [45.4, 133], [57.4, 49.8]];
  const L = plan();
  A.begin(L, SKIN, 1.5, undefined, (_k, i, j) => {
    if (i >= L0.w || j >= L0.h) return [1.5, true];
    if (ledge[at0(i, j)]) return [LEDGE, true];
    let k = 1;
    const h = rise[at0(i, j)] || 1.5;
    for (; k <= 12; k++) if (isF(i - k, j - k) || isF(i - k, j - k + 1) || isF(i - k + 1, j - k)) break;
    return [h, !tagged[at0(i, j)] && k - 1 > h * 1.3];
  });
  A.setTags((c) => { const i = c % A.W, j = Math.floor(c / A.W); return i < L0.w && j < L0.h ? tagged[at0(i, j)] : 0; });
  for (const [face, p, c, great] of MOUTHS) mouth(face, p, c, !!great);
  dressWalls();
  for (const [p, a, b, h] of WAYS) A.open(gate('y', p, a, b, 0, h));
  // (over the hall's own near wall, into the room before it: its light is as wide as he is great)
  for (const [a, b] of [[52.2, 54.4], [55.8, 57.4]]) A.open(gate('y', 42, a, b, 1.7, 4.9, (u, z) => lancet(u - (a + b) / 2, z, (b - a) / 2, 1.7, 4.9) < 0));
  for (const [p, a, b, z0, z1] of SLITS) A.open(gate('x', p, a, b, z0, z1, (u, z) => lancet(u - (a + b) / 2, z, (b - a) / 2, z0, z1) < 0 && ab(u - (a + b) / 2) > 0.07));
  // (the bailey: over the wall by the gate, onto where he comes in; the hall: down the whole of its long terrace, between posts)
  A.open(gate('y', 120, 42.9, 46.4, 2.7, 4.8, (u) => ab(u - 44.6) > 0.16));
  A.open(gate('y', 21.5, 40.6, 46.2, 0.6, 6.6, (u, z) => { const q = (u - 40.6) / 1.87; return lancet((q - Math.floor(q) - 0.5) * 1.87, z, 0.74, 0.6, 6.6 - Math.floor(q) * 0.5) < 0; }));
  // (the far armoury: over its wall, between posts)
  A.open(gate('y', 44, 67.4, 73.6, 1.4, 4.9, (u, z) => { const q = (u - 67.4) / 2.07; return lancet((q - Math.floor(q) - 0.5) * 2.07, z, 0.86, 1.4, 4.9) < 0; }));
  // (the wall walk: over its parapet, between the merlons)
  A.open(gate('x', 29, 80, 103, 1.05, 4.3, (u, z) => { const q = (u + 0.4) / 2.1; return (z > 1.75 || ab(q - Math.floor(q) - 0.5) * 2.1 > 0.62) && !(u > 95.4 && u < 97.8); }));
  const movers: Mover[] = [];
  const kneels = vigil(movers);
  setBack((x, y, face) => { const T = terraces.find((q) => q.face === face && (face === 'x' ? ab(q.x1 - x) < 0.1 && y > q.y0 && y < q.y1 : ab(q.y1 - y) < 0.1 && x > q.x0 && x < q.x1)); const o = T ? (face === 'x' ? T.x1 - T.x0 : T.y1 - T.y0) : 0, i = Math.floor(face === 'x' ? x - o - 0.5 : x), j = Math.floor(face === 'y' ? y - o - 0.5 : y); return [o, A.wallHeight(i, j) < 2.3 ? -1 : T ? LEDGE + 0.3 : 0]; });
  for (const t of told.things) thing(t[0], t[1], t[2], t[4]);
  for (const p of layout.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: propSteps(p.kind, p.x, p.y) });
  ports.forEach((q, i) => movers.push({ kind: 'port', i, x: q.x + (q.alongX ? q.n / 2 : 0.5), y: q.y + (q.alongX ? 0.5 : q.n / 2), steps: portSteps(q) }));
  movers.push({ kind: 'bird', i: 0, x: bird.x, y: bird.y, steps: birdSteps(bird.x, bird.y) });
  for (const [x, y] of [[layout.ways.way.x, layout.ways.way.y], [layout.ways.onward.x, layout.ways.onward.y]] as [number, number][]) A.add({ f: (a, b, c) => mn(mx(oct(a - x, b - y, 0.98), c - 0.07), mx(oct(a - x, b - y, 0.84), c - 0.14)), m: ASHLAR, box: [x - 1, y - 1, 0, x + 1, y + 1, 0.15] });
  A.seal();
  return { movers, more: { kneels: kneels.map((k) => [Math.round(k.x * 100) / 100, Math.round(k.y * 100) / 100, k.hall ? 1 : 0, k.i]), rows: A.rowsNow() } };
}
