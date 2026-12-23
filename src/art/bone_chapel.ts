// THE CHAPEL OF BONES ANEW: floor 4, a cathedral that was buried and forgotten, made solid (solid/world.ts knows how; this file knows only the
// chapel). Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and chapel_anew.gd.
//   THE LIGHT: candles. In every great room hangs a chandelier of bones (`source`; the thing itself: `chandelier`, a film of its own, and its
//     turning shadow: chapel_anew.gd): gold where it is near, grey green and violet where it is far, and every shadow runs away from it. In the
//     niches and on the floor rows of candles, their wax run down in frozen falls. In the break-in a miner's lantern, cold, white.
//   THE RULES: no cross, no skull over crossed bones, no carved words; grim, never bloody.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import type { Mover } from './king_tomb';
import { box, capsule, h2, limbs, noise, oct, taper } from './solid/shapes';
import type { F3, Limb } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const frac = (v: number): number => v - Math.floor(v);

// --- the stuffs ---
export const STONE = 0, WALL = 1, BONE = 2, OLD = 3, ROCK = 4, WOOD = 5, IRON = 6, WAX = 7, DUST = 8, CLOTH = 9, FLAME = 10, MIST = 11, MAW = 12, CYAN = 13;
export const STUFFS: Stuff[] = [
  /* stone */ { warm: true, tones: [[25, 19, 44], [37, 30, 61], [51, 45, 75], [67, 65, 87], [86, 88, 97], [124, 110, 98], [168, 138, 102], [210, 176, 120], [246, 222, 168]] },
  /* wall  */ { warm: true, tones: [[21, 19, 43], [31, 31, 58], [43, 47, 71], [58, 67, 82], [78, 90, 93], [112, 113, 98], [156, 139, 102], [202, 174, 122], [240, 216, 164]] },
  /* bone  */ { warm: true, tones: [[34, 26, 50], [53, 43, 70], [77, 66, 90], [105, 95, 110], [138, 127, 128], [173, 160, 146], [206, 192, 166], [232, 220, 192], [252, 245, 222]] },
  /* old   */ { warm: true, tones: [[29, 21, 42], [44, 34, 56], [63, 51, 67], [86, 72, 77], [113, 97, 89], [146, 126, 104], [181, 158, 124], [212, 191, 152], [240, 226, 190]] },
  /* rock  */ { warm: true, tones: [[23, 19, 40], [36, 28, 53], [53, 40, 64], [73, 56, 73], [98, 77, 83], [127, 104, 98], [160, 137, 121], [198, 178, 154], [234, 220, 196]] },
  /* wood  */ { warm: true, tones: [[26, 17, 38], [42, 26, 49], [62, 38, 57], [86, 54, 63], [113, 76, 70], [144, 104, 82], [180, 142, 106], [214, 184, 142], [240, 222, 184]] },
  /* iron  */ { warm: true, tones: [[19, 17, 36], [27, 26, 50], [38, 37, 66], [52, 53, 82], [71, 73, 101], [98, 100, 126], [138, 140, 160], [188, 190, 200], [236, 238, 240]] },
  /* wax   */ { tones: [[70, 44, 66], [102, 66, 74], [138, 92, 80], [174, 124, 90], [206, 160, 108], [230, 192, 134], [245, 218, 164], [253, 238, 198], [255, 251, 230]] },
  /* dust  */ { tones: [[33, 26, 50], [48, 40, 67], [66, 58, 83], [87, 81, 99], [114, 109, 114], [146, 137, 129], [180, 167, 147], [210, 196, 168], [236, 225, 196]] },
  /* cloth */ { tones: [[27, 15, 38], [44, 22, 50], [66, 31, 58], [92, 43, 62], [120, 60, 66], [150, 86, 76], [182, 122, 96], [212, 166, 132], [238, 212, 180]] },
  /* flame */ { tones: [[92, 36, 40], [150, 58, 40], [204, 92, 42], [240, 134, 50], [252, 172, 70], [255, 202, 100], [255, 226, 144], [255, 243, 194], [255, 254, 238]] },
  /* mist  */ { tones: [[30, 28, 62], [37, 36, 73], [45, 46, 83], [54, 58, 92], [66, 73, 100], [86, 92, 106], [138, 124, 102], [186, 152, 98], [250, 214, 132]] },
  /* maw   */ { tones: [[52, 14, 40], [88, 20, 54], [134, 28, 64], [184, 42, 70], [226, 72, 72], [248, 118, 76], [255, 168, 88], [255, 212, 124], [255, 244, 200]] },
  /* cyan  */ { tones: [[12, 34, 62], [14, 52, 84], [16, 78, 110], [20, 112, 140], [28, 154, 176], [48, 200, 212], [110, 232, 236], [180, 248, 246], [236, 255, 253]] },
];
const CANDLE: RGB[] = [[42, 21, 46], [70, 35, 52], [106, 53, 54], [144, 80, 56], [182, 114, 64], [214, 150, 80], [238, 190, 110], [252, 222, 154], [255, 245, 210]];
/** The morning does not reach down here: the candles burn on, the dark is a little thinner. */
function day(c: RGB, i: number, m: number): RGB {
  if (m === FLAME || m === MAW || m === CYAN) return c;
  const k = mx(0, 1 - i / 6) * 0.35;
  return [c[0] + (92 - c[0]) * k, c[1] + (88 - c[1]) * k, c[2] + (104 - c[2]) * k];
}

// --- how its floor is worked: grave slabs, worn smooth ---
const M = 6;
const slabs = new Map<number, Int16Array>();
function slab(i: number, j: number): Int16Array {
  const bi = Math.floor(i / M), bj = Math.floor((j + (bi & 1) * 2) / M), key = bi * 4096 + bj;
  let g = slabs.get(key);
  if (!g) {
    const G = (g = new Int16Array(M * M * 4));
    const go = (x: number, y: number, w: number, h: number, s: number): void => {
      if ((w <= 3 && h <= 3 && w * h <= 6 && w * h > 1) || w * h === 1) { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) G.set([x, y, w, h], (b * M + a) * 4); return; }
      const v = w === h ? h2(s, key, 1) < 0.5 : w > h, l = v ? w : h, c = l <= 2 ? 1 : l === 3 ? 1 + Math.floor(h2(s, key, 2) * 2) : 2 + Math.floor(h2(s, key, 2) * (l - 3));
      if (v) (go(x, y, c, h, s * 2), go(x + c, y, w - c, h, s * 2 + 1)); else (go(x, y, w, c, s * 2), go(x, y + c, w, h - c, s * 2 + 1));
    };
    go(0, 0, M, M, 1);
    slabs.set(key, g);
  }
  return g;
}
/** THE DEAD CUT ON THEIR SLAB, worn by feet till hardly more than their outline is left: how high (u: feet -1, crown 1; v across, -1 to 1). */
function worn(u: number, v: number): number {
  const a = ab(v), k = (u + 1) / 2; // (one long low shape: a shroud, wide at the shoulder, drawn in at the neck, the head round in it)
  if (u < -0.88 || u > 0.9) return 0;
  const w = u < 0.3 ? 0.2 + 0.24 * mn(1, k / 0.6) : u < 0.52 ? 0.44 - ((u - 0.3) / 0.22) * 0.22 : 0.27 * Math.sqrt(mx(0, 1 - ((u - 0.66) / 0.24) ** 2));
  return a < w ? 0.55 * Math.sqrt(1 - (a / w) ** 2) + (ab(u - 0.08) < 0.07 && a < w * 0.8 ? 0.16 : 0) : 0;
}
/** THE MINERS' DRIFT behind the breach (godot/scripts/diggers_breach.gd has its shape: rooms of tiles from the host room's corner `o`). */
const DRIFT = [[4, -1, 3, 1], [4, -10, 3, 9], [3, -15, 5, 5], [-5, -13, 8, 3], [-20, -19, 15, 11]];
let mine: { x: number; y: number } | null = null, rock = new Uint8Array(0);
const isMine = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < A.W && j < A.H && rock[j * A.W + i] === 1;
/** How far a place is from the rails' middle, and how far along them. */
function rails(x: number, y: number): [number, number] {
  if (y > -10.5 && y < 0.2) return [x - 5.5, y];
  if (x < 4.5 && x > -8.6 && y < -9) return [y + 11.5, x];
  if (x >= 4.5 && y <= -10.5 && y > -13) { const d = hy(x - 4.5, y + 10.5); return [d - 1, Math.atan2(y + 10.5, x - 4.5)]; }
  return [9, 0];
}
function driftSkin(px: number, py: number): void {
  const x = px - mine!.x, y = py - mine!.y, [o, t] = rails(x, y), a = ab(o);
  S.m = ROCK;
  S.v = Math.round((noise(px * 0.8, py * 0.8, 71) - 0.5) * 4) * 0.28 + (noise(px * 3.2, py * 3.2, 72) > 0.72 ? 0.6 : 0) - (noise(px * 2.6 + 4, py * 2.6, 73) > 0.76 ? 0.8 : 0);
  if (a < 0.035 + 0.24 && a > 0.24 - 0.035) { S.m = IRON; S.v = o > 0 ? 0.4 : 1.1; S.gloss = 1; return; }
  if (a < 0.42 && frac(t * 1.9) < 0.3) { S.m = WOOD; S.v = 0.2; return; }
  // (bone dust thickening toward the heap till the floor is white at its foot)
  const h = hy((x + 12.4) / 5.4, (y + 16.6) / 4.2) + (noise(px * 0.9, py * 0.9, 74) - 0.5) * 0.7;
  if (h < 1) { S.m = DUST; S.v = (h > 0.93 ? 0.5 : 0) + (noise(px * 1.8, py * 3, 75) > 0.62 ? 0.4 : 0); }
}
/** Rock as picks have left it: broad faces, each its own tone, a crease between. */
function rockFace(u: number, z: number): number {
  let b = 9, c = 9, k = 0;
  const i0 = Math.floor(u / 0.8), j0 = Math.floor(z / 0.7);
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const d = hy(u - (i + 0.15 + 0.7 * h2(i, j, 76)) * 0.8, (z - (j + 0.15 + 0.7 * h2(i, j, 77)) * 0.7) * 1.15); if (d < b) (c = b), (b = d), (k = h2(i, j, 78)); else if (d < c) c = d; }
  return c - b < 0.05 ? -1.3 : (k - 0.5) * 1.9 + (c - b < 0.11 ? 0.45 : 0);
}
type Patch = { x: number; y: number; r: number; m: 'earth' | 'drag'; s: number };
let patches: Patch[] = [], near = new Map<number, Patch[]>();
function floorSkin(px: number, py: number, i: number, j: number): void {
  if (isMine(i, j)) { driftSkin(px, py); return; }
  const bi = Math.floor(i / M), jj = j + (bi & 1) * 2, bj = Math.floor(jj / M), g = slab(i, j), q = ((jj - bj * M) * M + (i - bi * M)) * 4;
  const ax = bi * M + g[q], ay = bj * M + g[q + 1] - (bi & 1) * 2, w = g[q + 2], h = g[q + 3], fx = px - ax, fy = py - ay;
  const s = h2(ax, ay, 3), ed = mn(fx, fy, w - fx, h - fy);
  const chip = 0.028 + 0.05 * mx(0, noise(px * 2.9, py * 2.9, 7) - 0.64) * 4;
  let v = Math.round((s - 0.5) * 3) * 0.14;
  S.m = STONE;
  if (ed < chip) v -= 1.15;
  else if (fx < chip + 0.03 || h - fy < chip + 0.03) v += 0.5;
  else if (w - fx < chip + 0.03 || fy < chip + 0.03) v -= 0.35;
  else {
    const grave = (w === 3 && h === 2) || (w === 2 && h === 3) || (w === 1 && h === 3) || (w === 3 && h === 1);
    if (grave && h2(ax, ay, 9) < 0.3) {
      // (a grave: a worn border, and in the wide ones him who lies under it)
      const inn = ed - 0.17;
      if (ab(inn) < 0.022) v -= 0.8; else if (inn > 0 && inn < 0.05) v += 0.35;
      if (w * h === 6 && inn > 0.05) {
        const lx = w === 3, U = (lx ? fx / w - 0.5 : 0.5 - fy / h) * 2.25, V = (lx ? fy / h - 0.5 : fx / w - 0.5) * 2.3, q0 = worn(U, V);
        if (q0 > 0) v += q0 < 0.2 ? -0.85 : q0 > 0.6 ? 0.5 : 0.3; else if (worn(U + 0.05, V - 0.05) > 0) v += 0.4;
      }
    } else if (s > 0.86) { const cr = ab(fy - h * 0.5 - (noise(px * 2.1, ax, 5) - 0.5) * 0.9 - (fx - w / 2) * (s - 0.93) * 8); if (cr < 0.02) v -= 1.2; else if (cr < 0.05) v += 0.4; }
  }
  // BONE DUST in drifts: along the walls' feet, and where things have lain
  const wl = mn(A.isFloor(i - 1, j) ? 9 : fx + ax - i, A.isFloor(i, j - 1) ? 9 : py - j, A.isFloor(i + 1, j) ? 9 : i + 1 - px, A.isFloor(i, j + 1) ? 9 : j + 1 - py);
  const dr = noise(px * 0.55 + 7, py * 0.55, 12) * 1.25 - 0.42 + (noise(px * 2.3, py * 2.3, 13) - 0.5) * 0.24 - wl;
  if (dr > 0) { S.m = DUST; v = (dr < 0.07 ? 0.55 : 0) - 0.15 + (noise(px * 1.3, py * 3, 14) > 0.62 ? 0.4 : 0); }
  S.v = v;
  for (const p of near.get(j * A.W + i) ?? []) {
    const a = px - p.x, b = py - p.y, e = hy(a, b) / p.r + (noise(px * 1.6, py * 1.6, p.s) - 0.5) * 0.7;
    if (e > 1) continue;
    if (p.m === 'earth') (S.m = ROCK), (S.v = (e > 0.9 ? 0.5 : -0.3) + (noise(px * 4, py * 4, p.s + 1) - 0.5) * 1.3);
    else { const t = frac((a + b * 0.35 + Math.sin(b * 1.4 + p.s) * 0.2) * 1.9); if (e < 0.92 && t < 0.24) S.v = v - 1.0; else if (t < 0.32) S.v = v + 0.6; }
    return;
  }
}

// --- how its walls are worked ---
/** A SKULL LAID IN A WALL, seen from before: how much lighter or darker (u, v: -1 to 1). 9 where it is not. */
function skullAt(u: number, v: number): number {
  const a = ab(u);
  const cr = hy(u * 1.08, (v - 0.16) * 1.12), jaw = v < -0.1 && v > -0.92 && a < 0.5 + (v + 0.1) * 0.18;
  if (cr > 0.82 && !jaw) return 9;
  if (hy((a - 0.33) * 1.05, v + 0.04) < 0.23) return -2.4;
  if (a < 0.1 && v < -0.2 && v > -0.42) return -1.9;
  if (v < -0.55) return v < -0.6 && frac(u * 3.2 + 0.5) < 0.22 ? -1.5 : 0.1;
  const t = 1.3 - cr * 1.7 + (0.25 - u) * 0.5 + (v > 0.35 ? 0.3 : 0); // (three tones, no more)
  return t > 0.55 ? 0.95 : t > -0.05 ? 0.25 : -0.7;
}
/** Long bones stacked, their ends to the room: knuckles in courses, each a pair of rounds in two tones on the dark. */
const COURSE = 0.26;
function endsAt(u: number, z: number, s: number): number {
  const row = Math.floor(z / COURSE), a = u / 0.36 + (row & 1) * 0.5, n = Math.floor(a), x = (a - n - 0.5) * 2, y = (z / COURSE - row - 0.5) * 2;
  const d = hy(ab(x) - 0.42, y * 0.86) - 0.52;
  return d > 0.06 ? -2.1 : (x * 0.5 - y * 0.75 > 0.32 ? -0.6 : 0.35) + (h2(n, row, s) < 0.3 ? -0.45 : 0);
}
/** THE WALL OF THE DEAD, from the plinth to where the vault springs: three courses of thighbones, a row of skulls, three courses, a row of skulls.
 *  Sets its stuff; how light. */
const SK = 0.4;
function boneWall(u: number, z: number, s: number): number {
  const a = z - 0.36, k = Math.floor(a / 1.18), f = a - k * 1.18;
  if (f < 0.78) { const v = endsAt(u, f + k * 3 * COURSE + 1e-6, s); S.m = OLD; return v; }
  const n = Math.floor(u / SK), t = skullAt((u / SK - n - 0.5) * 2.08 + (h2(n, k, s) - 0.5) * 0.16, ((f - 0.78) / SK - 0.5) * 2.08);
  S.m = t > 8 || t < -1 ? OLD : h2(n, k, s + 1) < 0.72 ? BONE : OLD;
  return t > 8 || h2(n, k, s + 2) < 0.05 ? -2.2 : t;
}
/** Where a low wall's stones have come away and one sees what it is filled with; how near its edge (above 0 inside). */
function brokenPlace(u: number, z: number, line: number): number {
  const n = Math.floor(u / 8);
  if (h2(n, line, 91) > 0.5) return -1;
  const c = n * 8 + 2 + 4 * h2(n, line, 92), w = 0.7 + 0.5 * h2(n, line, 93), q = (v: number, g: number): number => (Math.floor(v / g) + 0.5) * g;
  return 1 - hy((q(u + (Math.floor(z / 0.325) & 1) * 0.2, 0.4) - c) / w, (q(z, 0.325) - 0.9) / 0.62);
}
function wallSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  const up = nz > 0.75;
  if (what !== 3 && isMine(Math.floor(px - nx * 0.05), Math.floor(py - ny * 0.05)) && pz > -0.4) {
    S.m = ROCK;
    S.v = up ? (noise(px * 1.5, py * 1.5, 79) - 0.5) * 1.4 - 0.3 : rockFace(Number.isNaN(u) ? px + py : u, pz);
    return;
  }
  if (what !== 3 && !Number.isNaN(u)) {
    const deep = pz < 0, ch = deep ? 0.86 : 0.65, c = Math.floor(pz / ch), len = (deep ? 1.9 : 1.35) + 0.6 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q);
    const fu = (q - b) * len, fv = pz - c * ch, j = 0.02 + 0.05 * mx(0, noise(u * 3, pz * 3, 14) - 0.68) * 3;
    v += h2(b, c, 13) < 0.4 ? -0.45 : 0.1; // (two tones a side)
    if (mn(fu, len - fu, fv, ch - fv) < j) v -= 1.2;
    else if (ch - fv < j + 0.04) v += 0.65;
    else if (fv < j + 0.035) v -= 0.4;
    if (!deep && !up) {
      const tx = Math.floor(px - nx * 0.05), ty = Math.floor(py - ny * 0.05), line = Math.round(ab(nx) > ab(ny) ? px : py) + (ab(nx) > ab(ny) ? 500 : 0);
      if (what === 2 && A.isTall(tx, ty)) {
        const bare = bareAt && u > bareAt.a && u < bareAt.b && ab((bareAt.x ? py : px) - bareAt.p) < 0.1 && ab(bareAt.x ? ny : nx) > 0.5;
        if (pz > 0.36 && pz < TALL && !bare) { S.v = boneWall(u, pz, line); return; }
      } else if (what === 2) {
        const e = brokenPlace(u, pz, line);
        if (e > 0 && pz > 0.33 && pz < 1.62) { S.v = boneWall(u, pz + 0.1, line) - 0.35 - (brokenPlace(u, pz + 0.09, line) <= 0 || pz > 1.53 ? 1.2 : 0); return; }
      }
    }
  } else v += (noise(px * 3 + pz * 2, py * 3 - pz * 2, 19) - 0.5) * 0.4 + 0.2;
  if (up && what === 2) {
    // (its cope: long plain stones, a joint between)
    v = 0.2;
    const g = A.isFloor(Math.floor(px), Math.floor(py) - 1) || A.isFloor(Math.floor(px), Math.floor(py) + 1) ? px : py, n = Math.floor(g / 1.7);
    if (g - n * 1.7 < 0.035) v -= 1.1; else if (h2(n, 7, 21) < 0.4) v -= 0.3;
  }
  S.v = v;
}
const SKIN: Skin = {
  crisp: true, levels: true,
  water: DUST, mist: MIST, worked: [WALL, STONE], floor: floorSkin, stone: wallSkin,
  other: (m, x, y, z, nz) => {
    if (m === FLAME) { S.glow = 8; return; }
    if (m === MAW) { S.glow = 4; return; }
    if (m === CYAN) { S.glow = 6; return; }
    if (m === ROCK) S.v = (noise(x * 2.2 + z, y * 2.2 - z, 23) - 0.5) * 1.8;
    else if (m === WOOD) S.v = (noise((x - y) * 13, z * 1.6 + (x + y) * 1.4, 24) - 0.5) * 1.7;
    else if (m === WAX) S.v = 1.2 + (noise((x - y) * 14, z * 1.4, 25) - 0.5) * 1.4;
    else if (m === OLD) S.v = (noise(x * 3 + z * 2, y * 3, 27) - 0.5) * 1.0;
    else if (m === IRON) (S.gloss = 0.4), (S.v = -0.4);
    else if (m === CLOTH) S.v = (noise(x * 4 + y * 4, z * 2, 28) - 0.5) * 1.1;
    else S.v = 0.35 + (nz > 0.6 ? 0.2 : 0);
  },
  ripple: () => 0,
};

// --- bones ---
/** A skull that looks along +w: u across, z up from its middle, r half its width. */
export function skull(u: number, w: number, z: number, r: number): number {
  const a = ab(u), y = w * 0.94;
  let d = hy(u * 1.02, y + r * 0.12, (z - r * 0.18) * 1.04) - r;
  d = mn(d, mx(a - r * 0.56, ab(w - r * 0.42) - r * 0.5, ab(z + r * 0.72) - r * 0.42));
  d = mx(d, -(hy((a - r * 0.41) * 1.0, w - r * 0.95, z + r * 0.02) - r * 0.32));
  return mx(d, -mx(a - r * 0.11, r * 0.5 - w, ab(z + r * 0.36) - r * 0.14)) * 0.86;
}
/** A long bone from a to b, its two knobs at each end. */
function bone(x: number, y: number, z: number, a: number[], b: number[], r: number): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = hy(ux, uy, uz) + 1e-9, px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / (l * l))), e = hy(px - ux * t, py - uy * t, pz - uz * t), k = mn(t, 1 - t) * l;
  return e - r * (0.78 + 0.85 * mx(0, 1 - k / (r * 2.6)) - 0.12 * mx(0, 1 - ab(t - 0.5) * 3));
}
/** A candle of wax, its foot run out; how far. `h` high. */
const taperLight = (a: number, b: number, z: number, h: number, r: number): number => mx(oct(a, b, r * (z < h * 0.35 ? 1 + (h * 0.35 - z) * 1.6 : 1)), z - h, -z);

// --- flames: where a candle burns (Godot draws them: they lean and flicker) ---
/** [x, y, z, how big, how deep it sorts; -1: on what never hides him] */
let flames: number[][] = [];
const flame = (x: number, y: number, z: number, k = 1, d = -1): void => { flames.push([x, y, z, k, d]); };

// --- what is of the walls ---
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, stand?: boolean) => void;
const TALL = 2.72; // (where the vault springs)
/** Keep these stretches of wall free of bays: the way in, the breaks, the cave. */
let busy: { along: 'x' | 'y'; p: number; a: number; b: number }[] = [];
let great = new Set<string>(); // (the rooms that have had their great window)
let rooms: Layout['rooms'] = [];

function bays(face: 'x' | 'y', p: number, a0: number, b0: number): void {
  if (face === 'y' ? isMine((a0 + b0) >> 1, p - 1) : isMine(p - 1, (a0 + b0) >> 1)) { rockWall(face, p, a0, b0); return; }
  const mine = busy.filter((q) => q.along === (face === 'y' ? 'x' : 'y') && ab(q.p - p) < 0.5 && q.b > a0 && q.a < b0).sort((q, r) => q.a - r.a);
  let a = a0;
  for (const q of mine) { if (q.a - a >= 1) run(face, p, a, q.a); a = q.b; }
  if (b0 - a >= 1) run(face, p, a, b0);
}
function run(face: 'x' | 'y', p: number, a: number, b: number): void {
  const T = A.onFace(face, p);
  const put: Put = (f, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: T(f), m, box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  const cut = (f: F3, u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): void => A.carve(T(f), A.faceBox(face, p, u0, w0, z0, u1, w1, z1));
  const lampAt = (u: number, w: number, z: number, r: number, k: number): void => (face === 'y' ? A.lamp(u, p + w, z, r, k) : A.lamp(p + w, u, z, r, k));
  const burn = (u: number, w: number, z: number, k = 1): void => (face === 'y' ? flame(u, p + w, z, k) : flame(p + w, u, z, k));
  const hAt = (u: number): number => { const q = mx(a, mn(b - 1, Math.floor(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  const mid = (a + b) / 2, half = (b - a) / 2, flip = face === 'x' ? -1 : 1;
  // a plinth, a string course; over it all along the wall a course of skulls
  put((u, w, z) => mx(ab(u - mid) - half, w - 0.14 + mx(0, z - 0.3) * 0.8, -w - 0.3, z - 0.42), WALL, a, 0, 0, b, 0.15, 0.42);
  put((u, w, z) => mx(ab(u - mid) - half, w - 0.11 - mx(0, z - TALL - 0.06) * 0.5, -w - 0.3, ab(z - TALL - 0.06) - 0.09), WALL, a, 0, 2.6, b, 0.2, 2.95);
  const n = mx(1, Math.round((b - a) / 3.7)), wide = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    // THE PILLARS OF THE WALL: three shafts bound together, and the vault's rib that springs out of them over the room
    if ((i === 0 || i === n) && n > 1 && b - a > 5 && (i === 0 ? a > 0 : true) && wide < 3) continue;
    const c = mx(a + 0.3, mn(b - 0.3, a + i * wide)), top = mn(hAt(c - 0.5), hAt(c + 0.5));
    put((u, w, z) => {
      const g = u - c, s = mn(oct(g, w - 0.14, 0.13), oct(ab(g) - 0.2, w - 0.03, 0.105));
      return mn(mx(s, z - TALL + 0.1), mx(ab(g) - 0.4, w - 0.34 + mx(0, z - 0.38) * 0.9, -w - 0.2, z - 0.54), mx(ab(g) - 0.33, w - 0.29, -w - 0.2, ab(z - 1.5) - 0.055), mx(ab(g) - 0.3 - mx(0, z - TALL + 0.5) * 0.3, w - 0.26 - mx(0, z - TALL + 0.5) * 0.45, -w - 0.2, ab(z - TALL + 0.24) - 0.25));
    }, WALL, c - 0.46, -0.05, 0, c + 0.46, 0.5, TALL + 0.05);
    if (top > 3.3) for (const s of [0, -1, 1]) put((u, w, z) => {
      const g = u - c - s * mx(0, w - 0.1) * 0.85, r = hy(w - 2.75, z - TALL) - 2.6;
      return mx(ab(g) - (s ? 0.075 : 0.115), ab(r) - (s ? 0.08 : 0.12), TALL - z, w - (s ? 0.8 : 1.5) - h2(Math.round(c), p, 3 + s) * 0.3) * 0.72;
    }, WALL, c - 1.3, 0, TALL, c + 1.3, 1.85, 5.2);
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c * 2), p, face === 'y' ? 17 : 23), hw = wide / 2 - 0.5, tall = hAt(c) > 3.05;
    if (wide < 2.2 || !tall) { niches(put, cut, lampAt, burn, c, p, wide); continue; }
    const room = rooms.find((q) => (face === 'y' ? c > q.x && c < q.x + q.w && ab(q.y - p) < 2 : c > q.y && c < q.y + q.h && ab(q.x - p) < 2)), key = room ? `${room.id}` : '';
    if (room && room.w * room.h > 400 && !great.has(key) && i === (n >> 1) && n > 2 && (face === 'y') === (h2(room.id, 3) < 0.6)) { great.add(key); window(put, cut, c, p, flip); continue; }
    if (r < 0.6) niches(put, cut, lampAt, burn, c, p, wide);
    else if (r < 0.76) candleNiche(put, cut, lampAt, burn, c, p);
    else if (r < 0.88) {
      // THE DEAD IN THEIR BERTHS, one over another
      const w2 = mn(1.25, hw);
      for (let k = 0; k < 3; k++) {
        const z0 = 0.56 + k * 0.68, sd = Math.round(c * 5 + k * 3 + p);
        cut((u, w, z) => mx(ab(u - c) - w2, -w - 0.62, ab(z - z0 - 0.24) - 0.24 - 0.04 * noise(u * 3, k, sd)), c - w2, -0.65, z0, c + w2, 0.2, z0 + 0.55);
        const f2 = h2(sd, 1) < 0.5 ? -1 : 1, X = (u: number): number => (u - c) * f2;
        put((u, w, z) => mn(skull(X(u) - w2 + 0.24, w + 0.14, z - z0 - 0.17, 0.155), bone(X(u), w, z, [w2 - 0.5, -0.16, z0 + 0.1], [-w2 + 0.75, -0.14, z0 + 0.09], 0.05), bone(X(u), w, z, [-w2 + 0.8, -0.24, z0 + 0.09], [-w2 + 0.12, -0.1, z0 + 0.1], 0.055), bone(X(u), w, z, [-w2 + 0.8, -0.1, z0 + 0.08], [-w2 + 0.2, -0.03, z0 + 0.07], 0.05), mx(ab(X(u) - w2 + 0.72) - 0.2, hy(w + 0.2, z - z0 - 0.08) - 0.13, 0.03 - ab(frac(X(u) * 11) - 0.5) * 0.1)), k === 1 ? OLD : BONE, c - w2, -0.5, z0 - 0.02, c + w2, 0.08, z0 + 0.42);
      }
      const cu = c + (h2(sdOf(c, p), 2) - 0.5) * w2;
      cluster(put, lampAt, burn, cu, 0.3, 0, 4, sdOf(c, p), 0.8);
    } else {
      // ONE WHO SAT DOWN: the last of those who laid them, his knees drawn up, his hands on them, his head sunk to the side
      const nw = 0.62;
      cut((u, w, z) => mx(pointed(u - c, z, nw, 1.35), -w - 0.66, 0.42 - z), c - 0.7, -0.7, 0.42, c + 0.7, 0.2, 2.3);
      put((u, w, z) => mx(ab(pointed(u - c, z, nw + 0.09, 1.35)) - 0.08, w - 0.09, -w - 0.1, 0.42 - z), WALL, c - 0.85, 0, 0.42, c + 0.85, 0.1, 2.4);
      put((u, w, z) => sitter((u - c) * flip, w + 0.3, z - 0.44), BONE, c - 0.5, -0.64, 0.42, c + 0.5, 0.2, 1.75);
      put((u, w, z) => mx(ab(u - c) - 0.3 + 0.1 * noise(u * 6, z * 4, 5), ab(w + 0.34 - (z < 0.6 ? 0.2 : 0)) - 0.11, z - 1.02 + ab(u - c) * 0.4, 0.44 - z) * 0.8, CLOTH, c - 0.4, -0.6, 0.42, c + 0.4, 0.1, 1.05);
      cluster(put, lampAt, burn, c + 0.3, 0.34, 0, 5, sdOf(c, p), 1.1);
    }
  }
}
/** THE NICHES: two rows of them between the piers, small and arched, in each a skull and its own candle; here and there one is empty. */
function niches(put: Put, cut: (f: F3, ...b: [number, number, number, number, number, number]) => void, lampAt: (u: number, w: number, z: number, r: number, k: number) => void, burn: (u: number, w: number, z: number, k?: number) => void, c: number, p: number, wide: number): void {
  const n = mx(1, Math.floor((wide - 0.55) / 0.98)), W = 0.27;
  for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
    const u0 = c + (i - (n - 1) / 2) * 0.98, z0 = 0.46 + j * 1.18, s = sdOf(u0, p) + j * 17, sp = z0 + 0.3;
    cut((u, w, z) => mx(pointed(u - u0, z, W, sp), -w - 0.46, z0 - z), u0 - 0.32, -0.5, z0, u0 + 0.32, 0.2, z0 + 0.78);
    put((u, w, z) => mn(mx(ab(pointed(u - u0, z, W + 0.055, sp)) - 0.05, z0 - 0.05 - z), mx(ab(u - u0) - W - 0.1, ab(z - z0 + 0.03) - 0.035)) + mx(0, w - 0.07) + mx(0, -w - 0.12), WALL, u0 - 0.42, -0.12, z0 - 0.08, u0 + 0.42, 0.08, z0 + 0.86);
    if (h2(s, 1) < 0.13) continue;
    const side = h2(s, 2) < 0.5 ? -1 : 1, h = 0.12 + 0.12 * h2(s, 3), cu = u0 + side * 0.15, sk = u0 - side * 0.07;
    put((u, w, z) => skull((u - sk) * 0.97 + (w + 0.24) * 0.2 * side, w + 0.24, z - z0 - 0.17, 0.155), h2(s, 4) < 0.25 ? OLD : BONE, sk - 0.2, -0.44, z0, sk + 0.2, -0.04, z0 + 0.36);
    put((u, w, z) => mn(taperLight(u - cu, w + 0.02, z - z0, h, 0.055), mx(hy(u - cu, (w - 0.05) * 0.8) - 0.045, z - z0 - 0.02, z0 - 0.1 - 0.3 * h2(s, 5) - z)), WAX, cu - 0.12, -0.12, z0 - 0.42, cu + 0.12, 0.13, z0 + h);
    burn(cu, -0.02, z0 + h + 0.02, 0.8 + 0.25 * h2(s, 6));
    lampAt(cu, 0.05, z0 + h + 0.1, 1.55, 0.72);
  }
}
/** A skeleton sitting against the back of its niche. (u across, w toward the room, z up from the seat) */
function sitter(u: number, w: number, z: number): number {
  const a = ab(u), h = z - 1.02 - u * 0.0;
  let d = mn(capsule(u, w, z, [0, -0.14, 0.06], [0.03, -0.12, 0.86], 0.045, 0.04), hy(a - 0.1, (w + 0.08) * 1.1, (z - 0.09) * 1.3) - 0.12); // (spine, hips)
  const k = mx(0, mn(4, Math.round((z - 0.42) / 0.1))), zr = z - 0.42 - k * 0.1; // (ribs)
  d = mn(d, mx(hy(hy(u, (w + 0.03) * 1.25) - 0.165 + ab(k - 2) * 0.012, zr) - 0.026, -0.12 - w));
  d = mn(d, bone(a, w, z, [0.12, -0.06, 0.1], [0.2, 0.26, 0.5], 0.045), bone(a, w, z, [0.2, 0.27, 0.5], [0.16, 0.24, 0.02], 0.04), capsule(a, w, z, [0.16, 0.24, 0.02], [0.16, 0.36, 0.02], 0.045, 0.03));
  d = mn(d, capsule(a, w, z, [0.0, -0.1, 0.84], [0.22, -0.08, 0.82], 0.035, 0.04), bone(a, w, z, [0.23, -0.08, 0.8], [0.3, 0.06, 0.52], 0.035), bone(a, w, z, [0.3, 0.06, 0.52], [0.19, 0.27, 0.56], 0.03));
  return mn(d, skull(u * 0.93 - h * 0.36 - 0.03, (w + 0.02) * 0.95 - h * 0.25, h * 0.93 + u * 0.36, 0.165));
}
const sdOf = (c: number, p: number): number => Math.round(c * 13 + p * 7);
/** A pointed arch's inside: half width `r`, springing at `sp`. */
const pointed = (u: number, z: number, r: number, sp: number): number => (z < sp ? ab(u) - r : mx(hy(ab(u) + r * 0.7, z - sp) - r * 1.7, -1));
/** Candles at a wall's foot or on a sill: `n` of them in a pool of their own wax. */
function cluster(put: Put, lampAt: (u: number, w: number, z: number, r: number, k: number) => void, burn: (u: number, w: number, z: number, k?: number) => void, c: number, w0: number, z0: number, n: number, s: number, k: number): void {
  const L = Array.from({ length: n }, (_, i) => ({ u: c + ((i + 0.5) / n - 0.5) * n * 0.17 + (h2(i, s) - 0.5) * 0.06, w: w0 + (h2(i, s, 1) - 0.5) * 0.24, h: 0.14 + 0.34 * h2(i, s, 2) }));
  put((u, w, z) => { let d = mx(hy((u - c) / (n * 0.105 + 0.08), (w - w0) / 0.24) * 0.24 - 0.24 + noise(u * 9, w * 9, s) * 0.05, z - z0 - 0.045); for (const q of L) d = mn(d, taperLight(u - q.u, w - q.w, z - z0, q.h, 0.052)); return d; }, WAX, c - n * 0.11 - 0.2, w0 - 0.3, z0 - 0.02, c + n * 0.11 + 0.2, w0 + 0.3, z0 + 0.5);
  for (const q of L) burn(q.u, q.w, z0 + q.h + 0.02, 0.75 + 0.35 * h2(Math.round(q.u * 50), s, 4));
  lampAt(c, w0 + 0.12, z0 + 0.46, 2.6 + k * 0.5, 0.95 * k);
}
/** THE NICHE OF CANDLES: an arch, on its shelf a row of the dead, on its sill candles in a row, and their wax hung down from it to the floor. */
function candleNiche(put: Put, cut: (f: F3, ...b: [number, number, number, number, number, number]) => void, lampAt: (u: number, w: number, z: number, r: number, k: number) => void, burn: (u: number, w: number, z: number, k?: number) => void, c: number, p: number): void {
  const nw = 0.92, s = sdOf(c, p), sill = 0.86;
  cut((u, w, z) => mx(pointed(u - c, z, nw, 1.55), -w - 0.62, sill - z), c - 1, -0.66, sill, c + 1, 0.2, 2.7);
  put((u, w, z) => mx(ab(pointed(u - c, z, nw + 0.1, 1.55)) - 0.085, w - 0.11, -w - 0.1, sill - 0.1 - z), WALL, c - 1.15, 0, sill - 0.1, c + 1.15, 0.12, 2.72);
  put((u, w, z) => mx(ab(u - c) - nw - 0.14, w - 0.2, -w - 0.62, ab(z - sill + 0.05) - 0.06), WALL, c - 1.1, -0.62, sill - 0.12, c + 1.1, 0.2, sill + 0.02);
  // (the dead behind them)
  put((u, w, z) => { const q = (u - c) / 0.36, n = mx(-2, mn(2, Math.round(q))), k = h2(n + 9, s); return skull(u - c - n * 0.36, w + 0.4, z - sill - 0.52 - (n & 1 ? 0.02 : 0), 0.15 + 0.02 * k); }, BONE, c - nw, -0.62, sill + 0.25, c + nw, -0.18, sill + 0.8);
  put((u, w, z) => mx(ab(u - c) - nw, ab(w + 0.44) - 0.18, ab(z - sill - 0.29) - 0.05), WALL, c - nw, -0.62, sill + 0.2, c + nw, -0.2, sill + 0.36);
  const L = Array.from({ length: 7 }, (_, i) => ({ u: c + (i - 3) * 0.255 + (h2(i, s) - 0.5) * 0.07, w: -0.02 + (h2(i, s, 1) - 0.5) * 0.16, h: 0.12 + 0.3 * h2(i, s, 2) }));
  put((u, w, z) => { let d = 9; for (const q of L) d = mn(d, taperLight(u - q.u, w - q.w, z - sill, q.h, 0.055)); return d; }, WAX, c - nw - 0.1, -0.2, sill, c + nw + 0.1, 0.2, sill + 0.5);
  for (const q of L) burn(q.u, q.w, sill + q.h + 0.02, 0.8 + 0.3 * h2(Math.round(q.u * 50), s, 4));
  // THE FALLS OF WAX, frozen: folds that hang from the sill, some to the floor
  put((u, w, z) => {
    const q = (u - c) / 0.21, n = Math.round(q), g = u - c - n * 0.21, long = ab(n) > 4 ? 0 : h2(n + 20, s, 5), foot = long > 0.55 ? 0 : sill - 0.2 - long * 0.9, r = 0.085 * (0.55 + 0.45 * mn(1, (z - foot) * 3 + (foot === 0 ? 0.8 : 0)));
    const d = ab(n) > 4 ? 1 : mx(hy(g, (w - 0.19 - (sill - z) * 0.05) * 1.1) - r, foot - z, z - sill - 0.03);
    return mn(d * 0.8, mx(hy((u - c) / 0.95, (w - 0.2) / 0.3) * 0.3 - 0.3 + noise(u * 5, w * 6, s) * 0.13, z - 0.05));
  }, WAX, c - 1.05, 0.0, 0, c + 1.05, 0.56, sill + 0.06);
  lampAt(c, 0.42, sill + 0.42, 3.7, 1.35);
}
/** THE GREAT WINDOW: a wheel of stone, and the earth pressed against it from outside; where a pane has gone it has come through, with its roots. */
function window(put: Put, cut: (f: F3, ...b: [number, number, number, number, number, number]) => void, c: number, p: number, flip: number): void {
  const Z = 2.02, R = 1.5, s = sdOf(c, p);
  const petal = (u: number, z: number): number => { // (below 0 in an opening of it)
    const r = hy(u, z), a = Math.atan2(z, u);
    if (r < 0.52) return r - 0.3;
    const n = 8, k = (frac((a / 6.2832) * n + 0.5) - 0.5) * (6.2832 / n);
    return mx(ab(k) * r - 0.3 * (r - 0.18) , hy(mx(0, r - 1.02), k * r * 0.9) - 0.36, 0.56 - r);
  };
  cut((u, w, z) => mx(hy(u - c, z - Z) - R - 0.06, -w - 0.8), c - 1.6, -0.85, Z - 1.6, c + 1.6, 0.2, Z + 1.6);
  put((u, w, z) => mx(hy(u - c, z - Z) - R - 0.05, ab(w + 0.12) - 0.07, -petal(u - c, z - Z) + 0.05), WALL, c - 1.56, -0.22, Z - 1.56, c + 1.56, 0, Z + 1.56);
  put((u, w, z) => mx(ab(hy(u - c, z - Z) - R - 0.14) - 0.15, w - 0.12 + ab(hy(u - c, z - Z) - R - 0.14) * 0.4, -w - 0.25), WALL, c - 1.85, -0.1, Z - 1.85, c + 1.85, 0.14, Z + 1.85);
  // (the earth, its stones and roots)
  put((u, w, z) => mx(w + 0.36 - 0.24 * noise(u * 1.7, z * 1.7, s) - 0.1 * noise(u * 4.4, z * 4.4, s + 1), hy(u - c, z - Z) - R - 0.05, -w - 0.8) * 0.75, ROCK, c - 1.56, -0.8, Z - 1.56, c + 1.56, 0, Z + 1.56);
  const L: Limb[] = [];
  const go = (u: number, w: number, z: number, r: number, du: number, k: number, d: number): void => {
    for (let i = 0; i < 9 && r > 0.022 && z > 0.05; i++) {
      const nu = u + du * 0.22 + Math.sin(i * 1.4 + k) * 0.12, nz = mx(0.02, z - 0.22 - h2(i, k, 2) * 0.16), nw = mn(0.5, mx(0.03 + r, w + (h2(i, k, 4) - 0.35) * 0.16));
      L.push({ a: [u, w, z], b: [nu, nw, nz], ra: r, rb: r * 0.86 });
      if (d < 2 && h2(i, k, 5) < 0.6) go(nu, nw, nz, r * 0.66, (h2(i, k, 6) < 0.5 ? -1 : 1) * 1.1, k * 5 + i, d + 1);
      u = nu; w = nw; z = nz; r *= 0.86;
    }
  };
  go(c + 0.55 * flip, -0.2, Z + 0.62, 0.12, 0.3, s, 0); go(c - 0.7 * flip, -0.2, Z + 0.1, 0.09, -0.3, s + 3, 0); go(c + 0.1, -0.2, Z - 0.5, 0.1, 0.4, s + 5, 0);
  put((u, w, z) => limbs(L, u, w, z), WOOD, c - 1.8, -0.3, 0, c + 1.8, 0.6, 3.3);
  // (what has run in through it: earth on the floor under it)
  put((u, w, z) => (z - 0.62 + hy((u - c - 0.2) * 0.62, w * 0.95) - 0.16 * noise(u * 3, w * 3, s + 7)) * 0.55, ROCK, c - 1.5, 0, 0, c + 1.6, 1.0, 0.8);
}
/** A MONK OF BONE, standing in his habit: bare skull bowed, his arms folded in his sleeves. (u across, w toward the room, z up) */
function monk(u: number, w: number, z: number): number {
  const a = ab(u), f = 0.026 * (ab(frac(u * 8 + 0.2) - 0.5) * 4 - 1);
  let d = taper(u, w, z, 0, 1.36, 0.27, 0.18, 0.86) + (w > 0 && z < 0.95 ? f : 0);
  d = mn(d, capsule(a, w, z, [0.27, 0.02, 1.24], [0.27, 0.13, 0.95], 0.09, 0.1), capsule(a, w, z, [0.27, 0.13, 0.95], [0.02, 0.24, 0.98], 0.1, 0.085), mx(oct(u, w - 0.02, 0.2), ab(z - 1.36) - 0.07));
  const h = z - 1.55, w2 = w - 0.1;
  return mn(d, skull(u, w2 * 0.94 - h * 0.3, h * 0.95 + w2 * 0.3, 0.17));
}

// --- the miners' drift ---
/** A tall wall of it: great lumps left standing out of the rock. */
function rockWall(face: 'x' | 'y', p: number, a: number, b: number): void {
  const T = A.onFace(face, p);
  for (let u0 = a; u0 < b; u0 += 1.6) {
    const s = sdOf(u0, p), c = u0 + 0.8, w0 = 0.12 + 0.16 * h2(s, 1), z0 = 0.5 + 1.6 * h2(s, 2);
    A.add({ f: T((u, w, z) => mx(mx(ab(u - c) * 0.55, ab(z - z0) * 0.42, (ab(u - c) + ab(z - z0)) * 0.36) + w * 1.5 - w0 * 1.5 - 0.42 - 0.1 * h2(Math.floor(u * 1.3), Math.floor(z * 1.5), s), -w - 0.3) * 0.5), m: ROCK, box: A.faceBox(face, p, c - 1.1, -0.1, mx(0, z0 - 1.6), c + 1.1, 0.4, z0 + 1.6) });
    if (h2(s, 3) < 0.7) A.add({ f: T((u, w, z) => mx(ab(u - c - 0.4) - 0.34, (ab(u - c - 0.4) + w) * 0.7 - 0.42, w - 0.4, z - 0.24 - 0.2 * h2(s, 4) + w * 0.35 + (u - c) * 0.16, -w - 0.2) * 0.8), m: ROCK, box: A.faceBox(face, p, c - 0.5, -0.1, 0, c + 1.3, 0.7, 0.8) });
  }
}
/** A beam of hewn timber from a to b. */
function beam(a: number[], b: number[], q: number, d?: number, stand = true): void {
  const up = ab(b[2] - a[2]) > 0.8, l = hy(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c = [0, 1, 2].map((i) => (b[i] - a[i]) / l);
  A.add({ f: (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = X * c[0] + Y * c[1] + Z * c[2], ex = X - c[0] * t, ey = Y - c[1] * t, ez = Z - c[2] * t; return mx(up ? mx(ab(ex), ab(ey)) - q : mx(hy(ex, ey), ab(ez)) - q, -t, t - l) * 0.9; }, m: WOOD, stand, d: d ?? (a[0] + a[1] + b[0] + b[1]) / 2, box: [mn(a[0], b[0]) - q, mn(a[1], b[1]) - q, mx(0, mn(a[2], b[2]) - q), mx(a[0], b[0]) + q, mx(a[1], b[1]) + q, mx(a[2], b[2]) + q] });
}
/** A miner's lantern hung on a wall. */
function lantern(x: number, y: number, z: number, face: 'x' | 'y', r = 5.4, k = 2.6): void {
  const X = x + (face === 'x' ? 0.3 : 0), Y = y + (face === 'y' ? 0.3 : 0);
  A.add({ f: (a, b, c) => mn(mx(oct(a - X, b - Y, 0.11), ab(c - z) - 0.16, -mx(oct(a - X, b - Y, 0.093), ab(c - z) - 0.12)), mx(oct(a - X, b - Y, 0.15 - mx(0, c - z - 0.16)), ab(c - z - 0.22) - 0.07), capsule(a, b, c, [x, y, z + 0.42], [X, Y, z + 0.34], 0.03, 0.03), capsule(a, b, c, [X, Y, z + 0.34], [X, Y, z + 0.2], 0.018, 0.018)), m: IRON, lampSafe: true, box: [mn(x, X) - 0.17, mn(y, Y) - 0.17, z - 0.2, mx(x, X) + 0.17, mx(y, Y) + 0.17, z + 0.47] });
  A.add({ f: (a, b, c) => mx(oct(a - X, b - Y, 0.096), ab(c - z) - 0.11), m: FLAME, lampSafe: true, box: [X - 0.1, Y - 0.1, z - 0.12, X + 0.1, Y + 0.1, z + 0.12] });
  A.lamp(X + (face === 'x' ? 0.25 : 0), Y + (face === 'y' ? 0.25 : 0), z, r, k, { cold: true });
}
/** THE BREACH AND THE DRIFT: the chapel's wall torn open over three tiles, held by timber; rails, sets of timber, lanterns, what the miners left. */
function drift(): void {
  const O = mine!, X = (x: number): number => O.x + x, Y = (y: number): number => O.y + y;
  // (the wall's torn ends: its own stones hanging, the rock behind them)
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const z0 = 0.2 + i * 0.4, w = 0.16 + 0.34 * h2(i, s + 5, 41) + (i > 6 ? 0.3 : 0), c = X(s < 0 ? 4 : 7);
    A.add({ f: (x, y, z) => mx(ab(x - c) - w, ab(y - Y(-0.5)) - 0.5 + 0.12 * h2(i, s, 42), ab(z - z0) - 0.19) * 0.95, m: i % 3 === 1 ? ROCK : WALL, stand: s > 0, d: c + Y(-0.5) + 0.3, box: [c - w, Y(-1), z0 - 0.2, c + w, Y(0), z0 + 0.2] });
  }
  beam([X(4.35), Y(0.12), 0], [X(4.42), Y(0.1), 2.5], 0.13, X(4.4) + Y(0.1)); beam([X(6.62), Y(0.12), 0], [X(6.55), Y(0.1), 2.44], 0.13, X(6.6) + Y(0.1)); beam([X(4.0), Y(0.1), 2.62], [X(7.05), Y(0.1), 2.54], 0.15, X(5.5) + Y(0.5));
  lantern(X(7.4), Y(0), 1.85, 'y', 4.6, 2.2);
  for (const y of [-3, -6, -9]) { const Z = 2.3, y0 = Y(y + 0.5); beam([X(4.16), y0, 0], [X(4.16), y0, Z], 0.12); beam([X(6.8), y0, 0], [X(6.8), y0, Z], 0.12); beam([X(3.95), y0, Z + 0.1], [X(y === -6 ? 6.2 : 7.0), y0, Z + (y === -6 ? -0.1 : 0.1)], 0.14, X(5.5) + y0 + 1); }
  for (const x of [-4, -1, 2]) { const Z = 2.3, x0 = X(x + 0.5); beam([x0, Y(-12.84), 0], [x0, Y(-12.84), Z], 0.12); beam([x0, Y(-10.2), 0], [x0, Y(-10.2), Z], 0.12); beam([x0, Y(-13), Z + 0.1], [x0, Y(-10), Z + 0.1], 0.14, x0 + Y(-11.5) + 1); }
  lantern(X(4), Y(-7.5), 1.7, 'x'); lantern(X(-1.4), Y(-13), 1.7, 'y'); lantern(X(6.5), Y(-15), 1.8, 'y'); lantern(X(-7.4), Y(-19), 2.5, 'y', 6, 3); lantern(X(-20), Y(-13.4), 1.9, 'x', 6, 3); lantern(X(-17.2), Y(-19), 1.9, 'y', 5, 2.2);
  A.source(X(-8.2), Y(-15.8), 3.4, 12.5, 0.92);
  const put = (x: number, y: number, r: number, z1: number, f: F3, m: A.Obj['m'], v = 0): void => { A.add({ v: () => v, f: (a, b, z) => f(a - X(x), b - Y(y), z), m: typeof m === 'number' ? m : (a, b, z) => (m as F3)(a - X(x), b - Y(y), z), stand: true, d: X(x) + Y(y), box: [X(x) - r, Y(y) - r, 0, X(x) + r, Y(y) + r, z1] }); };
  // THE SHAFT in the corner: a curb of timber round the dark, a windlass over it, its rope going down
  put(-18, -18, 1.15, 0.36, (a, b, z) => mx(mx(ab(a), ab(b)) - 1.0, z - 0.32, -mx(mx(ab(a), ab(b)) - 0.78, 0.02 - z)), WOOD);
  put(-18, -18, 0.8, 0.06, (a, b, z) => mx(ab(a) - 0.79, ab(b) - 0.79, z - 0.03), IRON, -4);
  put(-18, -17.98, 1.2, 1.95, (a, b, z) => mn(capsule(ab(a), b, z, [0.95, -0.5, 0.1], [0.95, 0, 1.75], 0.07, 0.07), capsule(ab(a), b, z, [0.95, 0.5, 0.1], [0.95, 0, 1.75], 0.07, 0.07), mx(oct(b, z - 1.62, ab(a) < 0.45 ? 0.19 : 0.07), ab(a) - 1.12), capsule(a, b, z, [0.12, 0.17, 1.6], [0.12, 0.17, 0], 0.028, 0.028)), (a, _b, z) => (ab(a) < 0.45 && z > 1.38 ? OLD : ab(a) < 0.2 ? OLD : WOOD));
  thing(['the mine cart', X(-7.5), Y(-11.5), 1]);
  put(6.7, -14.3, 0.7, 0.62, (a, b, z) => mn(hy(a + 0.2, b, (z - 0.2) * 1.25) - 0.3, hy(a - 0.32, b + 0.1, (z - 0.2) * 1.25) - 0.28, hy(a, b + 0.05, (z - 0.46) * 1.3) - 0.22) * 0.85, OLD);
  put(7.45, -12.7, 0.4, 0.8, (a, b, z) => mx(oct(a, b, 0.27 + 0.04 * Math.sin(z * 4)), z - 0.74, -mx(oct(a, b, 0.23), 0.6 - z)), (_a, _b, z) => (ab(z - 0.2) < 0.04 || ab(z - 0.58) < 0.04 ? IRON : WOOD));
}

// --- the way on to floor 5 ---
/** THE CAVE: three tiles of his hall's wall. As he falls the bones laid against it come down first, from the top (`bones`: how much of them, 0 to 1), and
 *  the bare stone behind them is seen; then the stone breaks from its middle (`open`), and behind it is raw rock, cold light, the mine going on down. */
export const CAVE: [number, number][] = [[0, 0], [0.14, 0], [0.4, 0], [0.72, 0], [1, 0], [1, 0.34], [1, 0.62], [1, 0.84], [1, 1]];
function cave(q: Stretch, bones: number, open: number): void {
  const face = q.alongX ? 'y' : 'x', p = q.plane, T = A.onFace(face, p), c = q.a + 1.5, s = sdOf(c, p);
  const B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  // (its bones stand a little out from the stone, so that their going is seen)
  const top = (u: number): number => 2.72 - bones * 2.9 - (bones ? 0.5 * h2(Math.floor(u / 0.36), s, 61) : 0) + 0.25 * ab(u - c) * mn(1, bones * 3), of = (x: number, y: number): number => (q.alongX ? x : y);
  if (bones < 1) A.add({ f: T((u, w, z) => mx(ab(u - c) - 1.5, w - 0.16, -w - 0.05, z - top(u)) * 0.8), m: (x, y, z) => { boneWall(of(x, y), mx(0.37, z), s); return S.m; }, v: (x, y, z) => (z < 0.36 ? -0.5 : boneWall(of(x, y), z, s)), box: B(c - 1.5, 0, 0, c + 1.5, 0.17, 2.74) });
  A.add({ f: T((u, w, z) => mx(ab(ab(u - c) - 1.6) - 0.1, z - 2.95, w - 0.2, -w - 0.1)), m: WALL, box: B(c - 1.72, 0, 0, c + 1.72, 0.21, 2.95) });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - 1.72, ab(z - 2.87) - 0.14, w - 0.24, -w - 0.1)), m: WALL, box: B(c - 1.72, 0, 2.7, c + 1.72, 0.25, 3.05) });
  bareAt = bones ? { p, x: q.alongX, a: q.a, b: q.a + 3 } : null;
  for (let i = 0; i < 46 * bones; i++) {
    const a = (h2(i, s, 51) - 0.5) * 3.5, w0 = 0.12 + h2(i, s, 52) * 1.5 * (0.4 + 0.6 * bones), x = q.alongX ? c + a : p + w0, y = q.alongX ? p + w0 : c + a, t = h2(i, s, 53) * 6.28, z0 = 0.13 + 0.3 * mx(0, 0.7 - w0) * h2(i, s, 54);
    if (ab(a) < 0.75 && (open || w0 > 0.5)) continue; // (a way through is left)
    A.add({ f: i % 3 ? (X, Y, z) => skull((X - x) * Math.cos(t) + (Y - y) * Math.sin(t), (Y - y) * Math.cos(t) - (X - x) * Math.sin(t), z - z0, 0.16) : (X, Y, z) => bone(X - x, Y - y, z, [Math.cos(t) * 0.28, Math.sin(t) * 0.28, z0 - 0.06], [-Math.cos(t) * 0.28, -Math.sin(t) * 0.28, z0 - 0.04], 0.055), m: i % 4 ? BONE : OLD, box: [x - 0.38, y - 0.38, 0, x + 0.38, y + 0.38, z0 + 0.2] });
  }
  if (!open) return;
  // (the stone's own pieces, on the bones)
  for (let i = 0; i < 12 * open; i++) {
    const a = (i & 1 ? 1 : -1) * (0.8 + 0.8 * h2(i, s, 71)), w0 = 0.2 + h2(i, s, 72) * 1.1, x = q.alongX ? c + a : p + w0, y = q.alongX ? p + w0 : c + a, k = 0.13 + 0.15 * h2(i, s, 73), t = h2(i, s, 74) * 1.5;
    A.add({ f: (X, Y, z) => { const u = (X - x) * Math.cos(t) + (Y - y) * Math.sin(t), v = (Y - y) * Math.cos(t) - (X - x) * Math.sin(t); return mx(ab(u) - k * 1.2, ab(v) - k * 0.8, ab(z - k * 0.9 + u * 0.35) - k * 0.7) * 0.9; }, m: WALL, box: [x - 0.42, y - 0.42, 0, x + 0.42, y + 0.42, 0.62] });
  }
  const R = 1.55 * open, edge = (u: number, z: number): number => { const k = Math.floor((Math.atan2(z - 0.9, u - c) + 3.1416) * 2.6); return hy((u - c) * 0.95, (z - 1.0) * 0.9) - R - 0.22 * (h2(k, s) - 0.5) - 0.12 * (noise(u * 3, z * 3, s) - 0.5); };
  A.carve(T((u, w, z) => mx(edge(u, z), -w - 0.96)), B(c - 1.8, -0.98, 0, c + 1.8, 0.2, 2.9));
  A.add({ f: T((u, w, z) => { const f = (v: number): number => ab(frac(v) - 0.5); return mx(w + 0.66 - 0.3 * f(u * 0.9 + z * 0.4) - 0.3 * f(z * 0.8 - u * 0.3) - hy((u - c) * 0.55, z - 1) * 0.2, -w - 1.0, -mx(ab(u - c) - 0.72, z - 1.8, -w - 0.95)) * 0.7; }), m: ROCK, box: B(c - 1.75, -1, 0, c + 1.75, 0.0, 2.9) });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - 0.8, ab(w + 0.98) - 0.04, z - 1.9)), m: IRON, box: B(c - 0.8, -1.04, 0, c + 0.8, -0.93, 1.9) });
  if (open > 0.5) { const l = q.alongX ? [c + 0.5, p - 0.35] : [p - 0.35, c + 0.5]; A.lamp(l[0], l[1], 1.5, 3.4, 2.0, { cold: true }); }
}
let bareAt: { p: number; x: boolean; a: number; b: number } | null = null;

// --- the great things it is known by ---
const TURN = Math.PI / 3;
/** THE CHANDELIER OF BONES, `R` tiles from its middle to its rim, about (0, 0), its rim at 0: turned by `an`. Below nothing inside it. */
export const RIM = 2.75;
function chandelierAt(x: number, y: number, z: number, an: number): { d: number; m: number } {
  const c = Math.cos(an), s = Math.sin(an), X = x * c + y * s, Y = -x * s + y * c, r = hy(X, Y), th = Math.atan2(Y, X);
  let d = 9, m = BONE;
  const put = (e: number, k: number): void => { if (e < d) (d = e), (m = k); };
  // (six like parts; in each, folded, the bones of one spoke)
  const k6 = Math.round(th / TURN), t6 = th - k6 * TURN, u = r * Math.cos(t6), v = r * Math.sin(t6);
  put(bone(u, v, z, [0.34, 0.05, 0.36], [1.5, 0.05, 0.2], 0.085), BONE);
  put(bone(u, v, z, [1.42, -0.04, 0.2], [RIM - 0.04, -0.02, 0.0], 0.08), BONE);
  put(bone(u, v, z, [0.2, 0, 1.75], [1.62, 0, 0.26], 0.05), OLD); // (the stays up to the hub)
  // THE RIM: twelve thighbones end to end, a skull at every joint
  const k12 = Math.round(th / (TURN / 2)), t12 = th - k12 * (TURN / 2), e = r * Math.cos(t12), g = r * Math.sin(t12);
  const kh = Math.floor(th / (TURN / 2)), th2 = th - (kh + 0.5) * (TURN / 2), e2 = r * Math.cos(th2), g2 = r * Math.sin(th2), ap = RIM * Math.cos(TURN / 4);
  put(bone(e2, g2, z, [ap, -0.62, 0], [ap, 0.62, 0], 0.105), BONE);
  put(bone(e2, g2, z, [ap - 0.05, -0.56, -0.2], [ap - 0.05, 0.56, -0.2], 0.065), OLD);
  put(skull(g, e - RIM + 0.02, z - 0.06, 0.25), BONE);
  // THE RIBS that hang from it, curved in under it, long by turns
  const kr = Math.round(th / (TURN / 6)), tr = th - kr * (TURN / 6), er = r * Math.cos(tr), gr = r * Math.sin(tr), lng = kr & 1 ? 0.62 : 0.95;
  put(mx(hy(hy(er - RIM + 0.62, (z + 0.1) * 0.72) - 0.62, gr) - 0.042, z + 0.1, -lng - z, RIM - 0.6 - er), OLD);
  // THE INNER RING, half as wide and higher: arm bones, small skulls between
  put(bone(e, g, z, [1.38, -0.36, 0.34], [1.38, 0.36, 0.34], 0.065), BONE);
  // THE HUB: a spine that goes up into the dark, skulls round its foot
  const zq = frac(z / 0.19) - 0.5;
  put(mx(oct(X, Y, 0.1 + (ab(zq) < 0.3 ? 0.055 : 0)), 0.2 - z), OLD);
  put(skull(v, u - 0.24, z - 0.24, 0.2), BONE);
  put(mx(hy(X, Y, z + 0.22) - 0.17), OLD);
  // CANDLES: three on each length of the rim, on the skulls, on the inner ring
  const wax = (a: number, b: number, z0: number, h: number, q: number): void => {
    put(mx(oct(a, b, z < z0 + 0.06 ? 0.075 : 0.05), z0 - z, z - z0 - h), WAX);
    put(mx(hy(a - 0.03, b, 0) - 0.03, z - z0 - 0.02, z0 - 0.12 - 0.3 * h2(q, 7) - z), WAX);
  };
  const s12 = ((kh % 12) + 12) % 12, n3 = mx(-1, mn(1, Math.round(g2 / 0.36))), q3 = (s12 * 3 + n3 + 1) % 6;
  wax(e2 - ap, g2 - n3 * 0.36, 0.08, 0.16 + 0.16 * h2(q3, 3), q3);
  wax(e - RIM + 0.02, g, 0.28, 0.2, 9);
  wax(e - 1.38, g, 0.38, 0.2, 11);
  return { d: d * 0.85, m };
}
/** Where its candles burn, turned by `an`: [x, y, z]. */
export function chandelierFlames(an: number): number[][] {
  const L: number[][] = [], ap = RIM * Math.cos(TURN / 4);
  const at = (r: number, off: number, th: number, z: number): void => { const a = th + an; L.push([Math.cos(a) * r - Math.sin(a) * off, Math.sin(a) * r + Math.cos(a) * off, z]); };
  for (let k = 0; k < 12; k++) {
    for (let n = -1; n <= 1; n++) at(ap, n * 0.36, (k + 0.5) * (TURN / 2), 0.08 + 0.16 + 0.16 * h2((k * 3 + n + 1) % 6, 3) + 0.03);
    at(RIM - 0.02, 0, k * (TURN / 2), 0.51); at(1.38, 0, k * (TURN / 2), 0.61);
  }
  return L;
}
/** How much larger than told above it hangs. */
export const BIG = 1.32;
/** One picture of its film (`n` of `of`, a sixth of a turn): hung at (X, Y, Z), its flames burnt in. */
export function chandelierThings(X: number, Y: number, Z: number, n: number, of: number): Parameters<typeof A.add>[0][] {
  const an = (n / of) * TURN, F = chandelierFlames(an).map((q) => q.map((v) => v * BIG)), b = (RIM + 0.4) * BIG;
  return [
    { f: (x, y, z) => chandelierAt((x - X) / BIG, (y - Y) / BIG, (z - Z) / BIG, an).d * BIG, m: (x, y, z) => chandelierAt((x - X) / BIG, (y - Y) / BIG, (z - Z) / BIG, an).m, stand: true, d: X + Y, box: [X - b, Y - b, Z - 1.45, X + b, Y + b, Z + 2.5], lampSafe: true },
    ...F.map((q, i) => { const h = 0.2 + 0.1 * h2(i, n, 5), lean = (h2(i, n, 6) - 0.5) * 0.1, w = 0.075; return { f: ((x, y, z) => { const a = x - X - q[0], c = y - Y - q[1], k = (z - Z - q[2]) / h; return mx(ab(a - c - lean * k) * 0.7071 - w * (k < 0.3 ? 0.6 + k * 1.33 : 1.3 * (1 - k) + 0.09), ab(a + c) - 0.05, -k * h, (k - 1) * h); }) as F3, m: FLAME, stand: true, d: X + Y, box: [X + q[0] - 0.2, Y + q[1] - 0.2, Z + q[2], X + q[0] + 0.2, Y + q[1] + 0.2, Z + q[2] + h], lampSafe: true }; }),
  ];
}
/** The dark it hangs in while its film is made: nothing but its own candles' light. */
export function layFilm(X: number, Y: number, Z: number): void {
  const n = 41, o = new Array(n * n).fill(0);
  A.colours(STUFFS, CANDLE, day);
  A.begin({ w: n, h: n, tiles: o, cut: o, height: o, stair: o, walk: o, doors: [], rooms: [], props: [], stairs: [], ways: null }, SKIN);
  for (let i = 0; i < 12; i++) A.lamp(X + Math.cos(i * TURN / 2) * RIM * BIG, Y + Math.sin(i * TURN / 2) * RIM * BIG, Z + 1, 2.6, 0.62);
  A.lamp(X, Y, Z + 1.2, 3.2, 0.8);
  A.seal();
}
/** Its shadow on the plane it hangs in (u, v in tiles from its middle): a plain wheel, two rings and six straight spokes. 0 none, 1 whole; 0.5 its
 *  outer third, a tone softer. */
export function chandelierShade(u: number, v: number): number {
  const r = hy(u, v), th = Math.atan2(v, u), t = th - Math.round(th / TURN) * TURN, R = 2.3, on = r < 0.2 || ab(r - R) < 0.075 || ab(r - R / 2) < 0.055 || (r < R && ab(r * Math.sin(t)) < 0.05);
  return !on ? 0 : r > R * 0.67 ? 0.5 : 1;
}
/** THE PILLAR OF SKULLS AND THIGHBONES: rings of the dead looking out, long bones bound upright between them. (z from its foot) */
const PR = 0.42, PP = 1.16, PN = 6;
function pillarOf(a: number, b: number, z: number, hh: number): { d: number; m: number; v: number } {
  let d = 9, m = OLD, v = 0;
  const r = hy(a, b), th = Math.atan2(b, a), z1 = z - 0.36, k = mx(0, Math.floor(z1 / PP)), f = z1 - k * PP;
  const put = (e: number, q: number, w = 0): void => { if (e < d) (d = e), (m = q), (v = w); };
  put(mn(mx(ab(a) - 0.5, ab(b) - 0.5, z - 0.2), mx(oct(a, b, 0.5), z - 0.34)), WALL);
  put(mx(r - PR + 0.1, z - hh), OLD, -1.8);
  if (z1 > -0.1 && f < 0.56) {
    // (a ring of six: each a round of bone, its face worked on it)
    const n = Math.floor((th / 6.2832) * PN + (k & 1) * 0.5), t = th - ((n + 0.5 - (k & 1) * 0.5) / PN) * 6.2832, u = r * Math.sin(t), w = r * Math.cos(t), x = u / 0.235, y = (f - 0.27) / 0.27, sh = skullAt(x, y);
    put(mx(hy(u * 0.95, w - PR + 0.12, (f - 0.3) * 0.85) - 0.225, z - hh), BONE, sh > 8 ? -1.5 : sh);
  }
  if (f > 0.5) {
    const n = Math.floor((th / 6.2832) * 10), t = th - ((n + 0.5) / 10) * 6.2832, u = r * Math.sin(t), w = r * Math.cos(t);
    put(mx(bone(u, w, f, [0, PR - 0.06, 0.52], [0, PR - 0.06, PP - 0.02], 0.09), z - hh), h2(n, k, 5) < 0.35 ? BONE : OLD, 0.2);
    put(mx(ab(r - PR + 0.01) - 0.05, ab(f - 0.83) - 0.045, z - hh), IRON);
  }
  return { d: d * 0.82, m, v };
}

// --- what stands on its floor ---
export type Thing = [string, number, number, number];
let entry = { x: 0, y: 0 };
const broken = (s: number): boolean => h2(s, 5) < 0.18;
function thing(t: Thing): void {
  const [what, X, Y] = t, s = Math.round(X * 31 + Y * 17), d = X + Y, G = A.groundAt(X, Y);
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, lampSafe = false, flat = false): void => {
    A.add({ f: (x, y, z) => f(x - X, y - Y, z - G), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)(x - X, y - Y, z - G), stand: !flat, d: d + dd, lampSafe, box: [X - r, Y - r, G - 0.02, X + r, Y + r, G + z1] });
  };
  const candles = (n: number, spread: number, z0: number, k: number, stand: boolean, cx = 0, cy = 0): void => {
    const L = Array.from({ length: n }, (_, i) => { const a = i * 2.4 + s, r = spread * Math.sqrt((i + 0.35) / n); return { a: cx + Math.cos(a) * r, b: cy + Math.sin(a) * r, h: 0.12 + 0.36 * h2(i, s, 2) * (1 - (r / spread) * 0.5) }; });
    put((a, b, z) => { let q = mx(hy(a - cx, b - cy) - spread - 0.1 + noise((X + a) * 7, (Y + b) * 7, s) * 0.16, z - z0 - 0.05, z0 - z); for (const c of L) q = mn(q, taperLight(a - c.a, b - c.b, z - z0, c.h, 0.055)); return q; }, WAX, spread + cx + 0.2, z0 + 0.55, 0.01, true, !stand);
    for (const c of L) flame(X + c.a, Y + c.b, G + z0 + c.h + 0.02, 0.8 + 0.3 * h2(Math.round(c.a * 90), s, 3), stand ? d + 0.2 : X + Y + c.a + c.b);
    A.lamp(X + cx, Y + cy, G + z0 + 0.6, 2.7 + k * 0.7, k);
  };
  const pillar = (hh: number): void => {
    const P = (x: number, y: number, z: number): ReturnType<typeof pillarOf> => pillarOf(x - X, y - Y, z - G, hh - (hh < 2 ? 0.4 * noise(x * 4, y * 4, s) : 0));
    A.add({ f: (x, y, z) => P(x, y, z).d, m: (x, y, z) => P(x, y, z).m, v: (x, y, z) => P(x, y, z).v, stand: true, d, box: [X - 0.56, Y - 0.56, G, X + 0.56, Y + 0.56, G + hh + 0.05] });
    if (hh > 2) {
      // (its head: a broad slab, and on it candles that burn where the vault has gone)
      put((a, b, z) => mn(mx(oct(a, b, 0.4 + mx(0, z - hh) * 0.55), hh - 0.03 - z, z - hh - 0.26), mx(ab(a) - 0.58, ab(b) - 0.58, ab(z - hh - 0.34) - 0.09)), WALL, 0.6, hh + 0.45, 0.01);
      if (h2(s, 7) < 0.4) candles(8, 0.36, hh + 0.42, 1.0, true);
    }
    if (h2(s, 8) < 0.62) candles(6, 0.2, 0, 1.25, false, 0.62, 0.5);
  };
  const byWay = hy(X - entry.x, Y - entry.y) < 17;
  if (what === 'candles on the floor, a few') candles(5, 0.24, 0, 1.0, false);
  else if (what === 'candles on the floor, many') candles(11, 0.4, 0, 1.4, false);
  else if (what === 'pillar') {
    // (the eye must see him who stands behind it: none so high right before the way in)
    pillar(broken(s) ? 1.5 : 3.8);
  } else if (what === 'pyramid of skulls') {
    // A HEAP LAID WITH CARE: skulls in rows, four deep, a candle on the topmost
    const L: number[][] = [];
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - k; i++) for (let j = 0; j < 4 - k; j++) L.push([(i - (3 - k) / 2) * 0.27, (j - (3 - k) / 2) * 0.27, 0.15 + k * 0.215]);
    put((a, b, z) => { let q = mx(ab(a) + z * 0.42 - 0.42, ab(b) + z * 0.42 - 0.42, z - 0.72, -z); for (const c of L) { const u = a - c[0], v = b - c[1], w = z - c[2]; if (ab(u) < 0.3 && ab(v) < 0.3 && ab(w) < 0.3) q = mn(q, skull((u - v) * 0.7071, (u + v) * 0.7071, w, 0.145)); } return q; }, (a, b, z) => (h2(Math.floor((a + 2) / 0.27), Math.floor((b + 2) / 0.27), Math.floor(z / 0.215) + s) < 0.3 ? OLD : BONE), 0.58, 0.98);
    candles(3, 0.05, 0.88, 1.1, true);
  } else if (what === 'brazier') {
    // A STAND OF CANDLES: an iron stem, a ring of them on it
    put((a, b, z) => mn(mx(oct(a, b, 0.045), z - 1.05), mx(oct(a, b, 0.3 - z * 1.2), z - 0.14), mx(ab(hy(a, b) - 0.27) - 0.04, ab(z - 1.05) - 0.03), mx(mn(ab(a), ab(b)) - 0.025, hy(a, b) - 0.27, ab(z - 1.04) - 0.03)), IRON, 0.36, 1.12, 0, true);
    candles(7, 0.27, 1.08, 1.7, true);
  } else if (what === 'timber crib') {
    if (byWay) put((a, b, z) => { const k = Math.floor(z / 0.24), f = z - k * 0.24 - 0.12, u = k & 1 ? a : b, v = k & 1 ? b : a; return mx(ab(ab(u) - 0.32) - 0.1, ab(v) - 0.48, ab(f) - 0.11, z - 1.2) * 0.95; }, WOOD, 0.52, 1.25);
    else {
      // THE TABLE OF CANDLES: a tomb's chest, and on it a hundred years of wax
      put((a, b, z) => mn(mx(box(a, b, z, 0, 0, 0.32, 0.4, 0.4, 0.32), -mx(ab(ab(a) - 0.18) - 0.13, 0.35 - ab(b), ab(z - 0.34) - 0.17), -mx(ab(ab(b) - 0.18) - 0.13, 0.35 - ab(a), ab(z - 0.34) - 0.17)), box(a, b, z, 0, 0, 0.05, 0.47, 0.47, 0.06), box(a, b, z, 0, 0, 0.68, 0.47, 0.47, 0.055)), WALL, 0.5, 0.75);
      put((a, b, z) => { const u = mx(ab(a), ab(b)), v = ab(a) > ab(b) ? b * Math.sign(a) : a * Math.sign(b), n = Math.round(v / 0.15), l = h2(n + 7, s, ab(a) > ab(b) ? 8 : 9), foot = 0.66 - l * 0.62; return mx(hy(v - n * 0.15, u - 0.48) - 0.062 * mn(1, 0.45 + (z - foot) * 2.5), foot - z, z - 0.74) * 0.8; }, WAX, 0.6, 0.78, 0.005);
      candles(14, 0.38, 0.73, 1.9, true);
    }
  } else if (what === 'the windlass') {
    if (byWay) put((a, b, z) => { let q = 9; for (const e of [-1, 1]) q = mn(q, capsule(a - e * 0.4, b, z, [0, -0.32, 0], [0, 0, 0.95], 0.05, 0.05), capsule(a - e * 0.4, b, z, [0, 0.32, 0], [0, 0, 0.95], 0.05, 0.05)); return mn(q, mx(oct(b, z - 0.86, ab(a) < 0.26 ? 0.17 : 0.06), ab(a) - 0.52), capsule(a, b, z, [0.52, 0, 0.86], [0.52, 0.24, 0.7], 0.03, 0.03), mx(ab(hy(a, b * 1.1) - 0.26) - 0.07, z - 0.12)); }, (a, _b, z) => (z < 0.13 || (ab(a) < 0.27 && z > 0.7 && z < 1.05) ? OLD : WOOD), 0.62, 1.1);
    else {
      // THE BELL that came down out of the tower and lies where it fell
      const an = h2(s, 3) * 6.28, ca = Math.cos(an), sa = Math.sin(an);
      const L = (a: number, b: number, z: number): [number, number, number] => { const u = a * ca + b * sa, v = -a * sa + b * ca, z2 = z - 0.4; return [u * 0.55 + z2 * 0.83, v, u * 0.83 - z2 * 0.55]; };
      const bell = (a: number, b: number, z: number): number => { const [p, q, h] = L(a, b, z), t = mn(1, mx(0, (h + 0.48) / 0.96)), R = 0.26 + 0.22 * (t < 0.2 ? 1.25 - t * 2.4 : 0.77 - (t - 0.2) * 0.5), r = hy(p, q); return mn(mx(r - R, ab(h) - 0.48, -(mx(r - R + 0.07, h - 0.34))), mx(ab(r - 0.12) - 0.05, ab(h - 0.55) - 0.08), mx(r - 0.09, ab(h + 0.42) - 0.12)) * 0.8; };
      put((a, b, z) => mx(bell(a, b, z), -z), IRON, 0.85, 1.05);
      put((a, b, z) => (z - 0.13 + hy(a, b) * 0.22 - 0.1 * noise((X + a) * 4, (Y + b) * 4, s)) * 0.7, DUST, 0.7, 0.16, -0.2, false, true);
    }
  } else if (what === 'the boulder') {
    // A STONE OUT OF THE VAULT: the boss its ribs met in, come down whole
    put((a, b, z) => { const u = a * 0.94 + z * 0.3, z2 = z * 0.94 - a * 0.3 - 0.34; let q = mx(oct(u, b, 0.36), ab(z2) - 0.32); for (let i = 0; i < 4; i++) { const an = i * 1.5708 + 0.6, c = Math.cos(an), n = Math.sin(an), p = u * c + b * n, v = -u * n + b * c; q = mn(q, mx(ab(v) - 0.12, ab(p - 0.38) - 0.2 - 0.14 * h2(i, s), ab(z2 + p * 0.15) - 0.14)); } return mx(q, -z) * 0.9; }, WALL, 0.8, 0.95);
  } else if (what === 'bones') {
    if (h2(s, 4) < 0.45) loose(X, Y, s);
  } else if (what === 'rubble') {
    if (h2(s, 4) < 0.22) for (let i = 0; i < 3; i++) { const cx = (h2(s, i) - 0.5) * 0.8, cy = (h2(s, i, 1) - 0.5) * 0.8, q = 0.07 + 0.1 * h2(s, i, 2), k = h2(s, i, 3) - 0.5; put((a, b, z) => mx(ab(a - cx) - q, ab(b - cy) - q * 0.8, z - q * 0.9 - (a - cx) * k, (ab(a - cx) + ab(b - cy)) * 0.7 - q) * 0.85, WALL, 0.6, 0.24, 0, false, true); }
  } else if (what === 'the charnel heap') heap(put, 0.8, 0.85, s);
  else if (what.startsWith('rock spilled')) {
    for (let i = 0; i < 11; i++) {
      const al = /along x/.test(what), p = (h2(s, i) - 0.5) * 2.1, q = h2(s, i, 1) * 0.9 - 0.15, r = i < 2 ? 0.34 : 0.1 + 0.16 * h2(s, i, 2), k = h2(s, i, 3) - 0.5, e = h2(s, i, 4) * 1.5, [cx, cy] = al ? [p, q] : [q, p];
      A.add({ f: (x, y, z) => { const u = x - X - cx, v = y - Y - cy, a = u * Math.cos(e) - v * Math.sin(e), b = u * Math.sin(e) + v * Math.cos(e); return mx(ab(a) - r, ab(b) - r * 0.8, z - G - r * 1.1 - a * k * 0.8 + b * 0.3, (ab(a) + ab(b)) * 0.7 - r) * 0.85; }, m: ROCK, stand: i < 2, d: d + cx + cy, box: [X + cx - 0.42, Y + cy - 0.42, G, X + cx + 0.42, Y + cy + 0.42, G + 0.62] });
    }
  } else if (what === 'a broken pew' || what === 'a pew thrown down') {
    const an = what === 'a broken pew' ? 0.3 : -0.45, c = Math.cos(an), n = Math.sin(an), down = what !== 'a broken pew';
    put((a, b, z0) => { const u = a * c + b * n, v0 = -a * n + b * c, v = down ? z0 - 0.25 : v0, z = down ? 0.35 - v0 : z0 + (u > 0.1 ? (u - 0.1) * 0.5 : 0); return mn(box(u, v, z, 0, 0.02, 0.4, 0.78, 0.2, 0.035), box(u, v, z, 0, -0.2, 0.6, 0.78, 0.035, 0.32), box(ab(u), v, z, 0.74, -0.02, 0.42, 0.045, 0.24, 0.42)) * 0.8; }, WOOD, 0.95, 0.98);
  } else if (what === 'a dropped pick') put((a, b, z) => mn(capsule(a, b, z, [-0.4, 0.1, 0.03], [0.36, -0.1, 0.05], 0.028, 0.028), capsule(a, b, z, [0.3, -0.36, 0.04], [0.38, 0.14, 0.05], 0.03, 0.04)), (a) => (a > 0.28 ? IRON : WOOD), 0.5, 0.12, 0, false, true);
  else if (what === 'the mine cart') {
    put((a, b, z) => mn(mx(ab(a) - 0.4 - (z - 0.6) * 0.2, ab(b) - 0.29 - (z - 0.6) * 0.2, ab(z - 0.58) - 0.28, -mx(ab(a) - 0.34 - (z - 0.6) * 0.2, ab(b) - 0.23 - (z - 0.6) * 0.2, 0.4 - z)), mx(hy(ab(a) - 0.24, z - 0.17) - 0.15, ab(ab(b) - 0.27) - 0.035), box(a, b, z, 0, 0, 0.27, 0.42, 0.2, 0.045)), (_a, _b, z) => (z < 0.33 ? IRON : ab(z - 0.82) < 0.05 ? IRON : WOOD), 0.6, 0.9);
    heap((f, m, r, z1, dd) => put((a, b, z) => mx(f(a * 1.5, b * 1.9, (z - 0.6) * 1.6) / 1.9, 0.5 - z), typeof m === 'number' ? m : BONE, r, z1 + 0.5, dd), 0.45, 0.4, s);
  } else if (what === "the rails' end") put((a, b, z) => mn(box(a, b, z, 0.3, 0, 0.34, 0.09, 0.44, 0.11), box(a, ab(b), z, 0.3, 0.3, 0.2, 0.08, 0.08, 0.24), box(a, ab(b), z, 0, 0.24, 0.05, 0.5, 0.03, 0.05), capsule(a, ab(b), z, [0.3, 0.3, 0.36], [-0.25, 0.3, 0.02], 0.05, 0.05)), (_a, b, z) => (z < 0.11 && ab(ab(b) - 0.24) < 0.04 ? IRON : WOOD), 0.6, 0.5);
  else if (what === 'snapped prop' || what === 'broken ladder' || what === 'drill steels') put((a, b, z) => mn(capsule(a, b, z, [-0.45, -0.1, 0.06], [0.05, 0.04, 0.06], 0.06, 0.06), capsule(a, b, z, [0.12, 0.02, 0.06], [0.46, 0.22, 0.06], 0.055, 0.03)), what === 'drill steels' ? IRON : WOOD, 0.55, 0.14, 0, false, true);
  else if (what === 'rib cage' || what === 'arm from a heap') {
    const an = h2(s, 1) * 6.28, c = Math.cos(an), n = Math.sin(an);
    put((a, b, z) => { const u = a * c + b * n, v = -a * n + b * c, k = mx(-2, mn(3, Math.round(u / 0.12))); return mn(mx(hy(hy(v, z * 1.1) - 0.21 + ab(k) * 0.02, u - k * 0.12) - 0.026, -z), capsule(u, v, z, [-0.35, 0, 0.22], [0.45, 0, 0.2], 0.035, 0.035), skull(v, (u - 0.62) * -1 + 0, z - 0.13, 0.15), bone(u, v, z, [-0.4, 0.1, 0.05], [-0.85, 0.24, 0.05], 0.045), bone(u, v, z, [-0.4, -0.1, 0.05], [-0.8, -0.3, 0.05], 0.045)) * 0.9; }, BONE, 0.95, 0.34, 0, false, true);
  } else if (what === "a cultist's robe") put((a, b, z) => mx(hy(a * 0.8, b) - 0.42 + 0.14 * noise((X + a) * 5, (Y + b) * 5, s), z - 0.08 - 0.07 * Math.sin(a * 12 + b * 5), -z) * 0.6, CLOTH, 0.6, 0.18, 0, false, true);
  else if (what.startsWith('a pier of the hall')) pillar(3.8);
  else if (what === "the cult's altar") {
    put((a, b, z) => mn(box(a, b, z, 0, 0, 0.4, 0.38, 0.62, 0.4), box(a, b, z, 0, 0, 0.83, 0.46, 0.74, 0.06), box(a, b, z, 0, 0, 0.06, 0.48, 0.74, 0.08)), WALL, 0.8, 0.92);
    put((a, b, z) => mx(ab(b) - 0.3, ab(a) - 0.485, ab(z - 0.66) - 0.25 - 0.05 * Math.sin(b * 14), 0.455 - ab(a) - mx(0, z - 0.88) * 99) * 0.7, CLOTH, 0.55, 0.95, 0.01);
    put((a, b, z) => skull(b, a - 0.02, z - 1.13, 0.23), BONE, 0.4, 1.45, 0.02);
    candles(4, 0.12, 0.89, 0.9, true, 0, 0.5); candles(4, 0.12, 0.89, 0.9, true, 0, -0.5);
  }
}
/** A HEAP OF THE DEAD: skulls and long bones as they were shot down. */
function heap(put: (f: F3, m: A.Obj['m'], r: number, z1: number, dd?: number) => void, R: number, h: number, s: number): void {
  const L = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = R * Math.sqrt((i + 0.3) / 34) * 0.92, z = h * (1 - (r / R) ** 1.4) * 0.92, t = h2(i, s) * 6.28; return { x: Math.cos(a) * r, y: Math.sin(a) * r, z, t, k: i % 3 === 0 ? 0 : 1 }; });
  put((a, b, z) => { let q = (z - h * (1 - mn(1, hy(a, b) / R) ** 1.4) + 0.12) * 0.6; for (const c of L) { const u = a - c.x, v = b - c.y, w = z - c.z; if (ab(u) > 0.5 || ab(v) > 0.5) continue; q = mn(q, c.k ? bone(u, v, w, [Math.cos(c.t) * 0.3, Math.sin(c.t) * 0.3, 0.02], [-Math.cos(c.t) * 0.3, -Math.sin(c.t) * 0.3, 0.08], 0.05) : skull((u - v) * 0.7071, (u + v) * 0.7071, w - 0.06, 0.15)); } return mx(q, -z); }, (a, b) => (h2(Math.floor(a * 5), Math.floor(b * 5), s) < 0.3 ? OLD : BONE), R + 0.1, h + 0.3);
}

// --- ways through ---
/** Three tiles of a far wall, `a` its first tile, `p` the line its face stands on. */
type Stretch = { alongX: boolean; a: number; plane: number };
/** WHERE THE MINE BROKE IN: the wall burst open on raw rock, held up with timber, a miner's lantern left burning on it, cold and white. */
function breakIn(q: Stretch): void {
  const face = q.alongX ? 'y' : 'x', p = q.plane, T = A.onFace(face, p), c = q.a + 1.5, s = sdOf(c, p);
  const B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  const edge = (u: number, z: number): number => { const a = Math.atan2(z - 1.1, u - c), k = Math.floor((a + 3.1416) * 2.2); return hy((u - c) * 0.92, (z - 1.1) * 0.98) - 1.42 - 0.24 * (h2(k, s) - 0.5) - 0.12 * (noise(u * 3, z * 3, s) - 0.5); };
  A.carve(T((u, w, z) => mx(edge(u, z), -w - 0.95)), B(c - 1.9, -0.98, 0, c + 1.9, 0.2, 2.95));
  // (the drift behind it: rock in great broken faces, black where it goes on)
  A.add({ f: T((u, w, z) => { const f = (x: number, y: number): number => ab(frac(x) - 0.5); return mx(w + 0.62 - 0.32 * f(u * 0.9 + z * 0.4, 0) - 0.34 * f(z * 0.8 - u * 0.3, 1) - hy((u - c) * 0.5, z - 1) * 0.16, -w - 1.0, -mx(ab(u - c + 0.1) - 0.5 - 0.1 * f(z * 2, 0), z - 1.75, -w - 0.94)) * 0.7; }), m: ROCK, box: B(c - 1.95, -1, 0, c + 1.95, 0.05, 3.0) });
  A.add({ f: T((u, w, z) => mx(ab(u - c + 0.1) - 0.6, ab(w + 0.97) - 0.04, z - 1.9)), m: IRON, box: B(c - 0.8, -1.02, 0, c + 0.6, -0.92, 1.9) });
  // THE TIMBER: two props and a cap, a wedge, a strut
  const beam = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, r: number, stand = false): void => { A.add({ f: T((u, w, z) => { const t = z1 - z0 > 0.6 ? (z - z0) / (z1 - z0) : (u - u0) / (u1 - u0), k = mn(1, mx(0, t)), a = u - u0 - (u1 - u0) * k, b = w - w0 - (w1 - w0) * k, e = z - z0 - (z1 - z0) * k; return z1 - z0 > 0.6 ? mx(ab(a) - r, ab(b) - r, z - z1, z0 - z) : mx(ab(e) - r, ab(b) - r, u - mx(u0, u1), mn(u0, u1) - u); }), m: WOOD, stand, d: c + p + 0.3, box: B(mn(u0, u1) - r - 0.05, mn(w0, w1) - r - 0.05, mx(0, mn(z0, z1) - r), mx(u0, u1) + r + 0.05, mx(w0, w1) + r + 0.05, mx(z0, z1) + r + 0.05) }); };
  beam(c - 1.18, 0.14, 0, c - 1.06, 0.1, 2.36, 0.125); beam(c + 1.24, 0.16, 0, c + 1.12, 0.1, 2.3, 0.125); beam(c - 1.55, 0.12, 2.5, c + 1.6, 0.12, 2.42, 0.14);
  beam(c + 1.75, 0.6, 0, c + 1.0, 0.18, 1.7, 0.075);
  // THE LANTERN, hung from the cap
  A.add({ f: T((u, w, z) => mn(mx(oct(u - c + 0.45, w - 0.36, 0.1), ab(z - 1.86) - 0.15, -mx(oct(u - c + 0.45, w - 0.36, 0.085), ab(z - 1.86) - 0.11) + 0), mx(oct(u - c + 0.45, w - 0.36, 0.13 - mx(0, z - 2.02) * 0.8), ab(z - 2.07) - 0.07), mx(oct(u - c + 0.45, w - 0.36, 0.13), ab(z - 1.7) - 0.035), capsule(u, w, z, [c - 0.45, 0.36, 2.1], [c - 0.45, 0.2, 2.42], 0.02, 0.02))), m: IRON, lampSafe: true, box: B(c - 0.62, 0.1, 1.6, c - 0.28, 0.52, 2.5) });
  A.add({ f: T((u, w, z) => mx(oct(u - c + 0.45, w - 0.36, 0.088), ab(z - 1.86) - 0.1)), m: FLAME, lampSafe: true, box: B(c - 0.56, 0.25, 1.75, c - 0.34, 0.47, 1.97) });
  if (face === 'y') A.lamp(c - 0.45, p + 0.55, 1.75, 5.2, 2.5, { cold: true }); else A.lamp(p + 0.55, c - 0.45, 1.75, 5.2, 2.5, { cold: true });
  if (face === 'y') A.lamp(c - 0.1, p - 0.45, 1.3, 1.5, 0.9, { cold: true }); else A.lamp(p - 0.45, c - 0.1, 1.3, 1.5, 0.9, { cold: true });
  patches.push(face === 'y' ? { x: c, y: p + 0.6, r: 2.3, m: 'earth', s } : { x: p + 0.6, y: c, r: 2.3, m: 'earth', s });
}
/** THE WAY DOWN FROM THE BLACK PRISON: a stair behind a pointed arch, its upper steps the prison's iron. */
function wayIn(q: Stretch): void {
  const face = q.alongX ? 'y' : 'x', p = q.plane, T = A.onFace(face, p), c = q.a + 1.5, r = 1.28, sp = 1.5;
  const B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  A.carve(T((u, w, z) => mx(pointed(u - c, z, r, sp), -w - 1.4)), B(c - 1.4, -1.4, 0, c + 1.4, 0.2, 3.3));
  A.add({ f: T((u, w, z) => mx(ab(u - c) - r, w + 0.02, -w - 4, z - mx(0, Math.floor((-0.02 - w) / 0.36) + 1) * 0.27) * 0.6), m: (x, y) => ((q.alongX ? y : x) < p - 1.1 ? IRON : WALL), box: B(c - r, -4, 0, c + r, 0, 3.2) });
  A.add({ f: T((u, w, z) => mx(ab(pointed(u - c, z, r + 0.13, sp)) - 0.13, w - 0.16, -w - 0.12)), m: WALL, box: B(c - 1.6, -0.1, 0, c + 1.6, 0.17, 3.45) });
  A.add({ f: T((u, w, z) => mx(ab(pointed(u - c, z, r + 0.36, sp)) - 0.07, w - 0.22, -w - 0.12)), m: WALL, box: B(c - 1.85, -0.1, 0, c + 1.85, 0.23, 3.7) });
  // (two of the dead to either side, a skull at its head)
  A.add({ f: T((u, w, z) => skull(u - c, w - 0.16, z - 3.42, 0.26)), m: BONE, box: B(c - 0.3, 0, 3.1, c + 0.3, 0.5, 3.75) });
}
const HOLE = 0.47;
const doorHole = (v: number, z: number): number => mx(pointed(v, z, HOLE, 1.42), -9);
function doorway(alongX: boolean, tx: number, ty: number): void {
  const X = tx + 0.5, Y = ty + 0.5, L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(y - Y, x - X, z));
  const frame = (v: number, w: number, z: number): number => mx(ab(v) - 0.74, ab(w) - 0.42, z - 2.5, -doorHole(v, z));
  const B = (v0: number, v1: number, z0: number, z1: number, o = 0.5): number[] => (alongX ? [X + v0, Y - o, z0, X + v1, Y + o, z1] : [X - o, Y + v0, z0, X + o, Y + v1, z1]);
  for (const s of [-1, 1]) A.add({ f: L((v, w, z) => mx(frame(v, w, z), HOLE - s * v)), m: WALL, stand: true, d: X + Y + s * 0.6, box: s < 0 ? B(-0.75, -HOLE, 0, 2.55) : B(HOLE, 0.75, 0, 2.55) });
  A.add({ f: L((v, w, z) => mx(frame(v, w, z), ab(v) - HOLE)), m: WALL, stand: true, d: X + Y + 0.3, box: B(-HOLE, HOLE, 1.4, 2.55) });
  A.add({ f: L((v, w, z) => skull(v * (alongX ? 1 : -1), w - 0.4, z - 2.3, 0.2)), m: BONE, stand: true, d: X + Y + 0.31, box: B(-0.25, 0.25, 2.0, 2.6, 0.7) });
  // (a candle on the skull over it, so that a door is found)
  const at = alongX ? [X, Y + 0.42] : [X + 0.42, Y];
  A.add({ f: (x, y, z) => taperLight(x - at[0], y - at[1], z - 2.48, 0.2, 0.055), m: WAX, stand: true, lampSafe: true, d: X + Y + 0.32, box: [at[0] - 0.12, at[1] - 0.12, 2.46, at[0] + 0.12, at[1] + 0.12, 2.7] });
  flame(at[0], at[1], 2.7, 1.1, X + Y + 0.4);
  A.lamp(at[0] + (alongX ? 0 : 0.45), at[1] + (alongX ? 0.45 : 0), 2.3, 3.6, 1.7);
}
function leaf(alongX: boolean, tx: number, ty: number, open: number, sealed = false): Parameters<typeof A.add>[0][] {
  const X = tx + 0.5, Y = ty + 0.5, an = open * 1.42, ca = Math.cos(an), sa = Math.sin(an);
  const to = (x: number, y: number): [number, number] => { const v = (alongX ? x - X : y - Y) + HOLE, w = -(alongX ? y - Y : x - X); return [v * ca + w * sa - HOLE, -v * sa + w * ca]; };
  // (THE SEALED DOOR: one slab of pale stone, a round sunk in it where the word burns: Godot lays its rune there)
  if (sealed) return [{ f: (x, y, z) => { const [v, w] = to(x, y), r = hy(v, z - 1.0); return mn(mx(doorHole(v, z) + 0.01, ab(w) - 0.07, 0.02 - z, -mx(r - 0.31, 0.05 - ab(w))), mx(ab(r - 0.35) - 0.035, ab(w) - 0.1), mx(doorHole(v, z) + 0.01, ab(ab(z - 1.0) - 0.62) - 0.04, ab(w) - 0.09)) * 0.9; }, m: (x, y, z) => { const [v, w] = to(x, y), r = hy(v, z - 1.0); return r < 0.32 ? IRON : ab(r - 0.35) < 0.04 && ab(w) > 0.072 ? IRON : BONE; }, stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 2.4] }];
  return [{ f: (x, y, z) => { const [v, w] = to(x, y); return mn(mx(doorHole(v, z) + 0.01, ab(w) - 0.05, 0.02 - z), mx(doorHole(v, z) + 0.01, ab(w) - 0.08, mn(ab(z - 0.42), ab(z - 1.35)) - 0.06), mx(ab(hy(v - 0.28, z - 0.95) - 0.085) - 0.022, ab(w) - 0.12)) * 0.9; }, m: (x, y, z) => { const [v, w] = to(x, y); return ab(w) > 0.056 ? IRON : ab(frac(v / 0.24 + 20) - 0.5) > 0.44 ? IRON : WOOD; }, stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 2.4] }];
}
/** HIS GATE, and the floor's lesser ones (`his` false): clustered shafts, a pointed arch set with the dead's skulls; over his a gable, and in it his maw. */
const SPR = 1.15;
const gateHole = (v: number, z: number): number => pointed(v, z, 1.5, SPR);
function gate(alongX: boolean, X: number, Y: number, his: boolean): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (alongX ? [X + v0, Y + w0, z0, X + v1, Y + w1, z1] : [X + w0, Y - v1, z0, X + w1, Y - v0, z1]);
  const put = (f: F3, m: A.Obj['m'], v0: number, w0: number, z0: number, v1: number, w1: number, z1: number, d: number, lampSafe = false): void => { A.add({ f: L(f), m: typeof m === 'number' ? m : L(m), box: B(v0, w0, z0, v1, w1, z1), stand: true, d: X + Y + d, lampSafe }); };
  const top = his ? 3.5 : 2.5, R = his ? 0.62 : 0.46;
  for (const s of [-1, 1]) {
    const v0 = s * (his ? 2.05 : 1.95), d = alongX ? v0 : -v0;
    put((v, w, z) => { const b = v - v0, k = R / 0.62; return mn(mx(mn(oct(ab(b) - 0.24 * k, w - 0.22 * k, 0.2 * k), oct(b, w - 0.3 * k, 0.24 * k), oct(ab(b) - 0.24 * k, w + 0.22 * k, 0.2 * k)), z - top), mx(ab(b) - R, ab(w) - R, z - 0.36), mx(ab(b) - R + 0.08, ab(w) - R + 0.08, z - 0.52), mx(ab(b) - R + 0.06, ab(w) - R + 0.06, ab(z - top * 0.52) - 0.07), mx(ab(b) - R + 0.12 - mx(0, z - top + 0.35) * 0.4, ab(w) - R + 0.12 - mx(0, z - top + 0.35) * 0.4, ab(z - top + 0.1) - 0.24)); }, WALL, v0 - 0.7, -0.7, 0, v0 + 0.7, 0.7, top + 0.16, d);
    put((v, w, z) => skull(v - v0, w - R + 0.1, z - top + 0.12, his ? 0.25 : 0.18), BONE, v0 - 0.3, 0.2, top - 0.45, v0 + 0.3, 1.0, top + 0.25, d + 0.1);
    if (his) {
      // (on each pillar a heap of skulls with candles on it)
      put((v, w, z) => mn(skull(ab(v - v0) - 0.22, w - 0.16, z - top - 0.36, 0.22), skull(v - v0, w - 0.08, z - top - 0.72, 0.23), skull(v - v0, w - 0.3, z - top - 0.36, 0.2)), BONE, v0 - 0.5, -0.3, top + 0.1, v0 + 0.5, 0.7, top + 1.05, d + 0.12);
      for (const [a, b] of [[-0.34, 0.42], [0.34, 0.42], [0, 0.55]]) { const cz = 0.2 + 0.2 * h2(Math.round(a * 9), s); put((v, w, z) => taperLight(v - v0 - a, w - b - 0.3, z, cz, 0.06), WAX, v0 + a - 0.12, b + 0.18, 0, v0 + a + 0.12, b + 0.42, cz, d + 0.5, true); const q = alongX ? [X + v0 + a, Y + b + 0.3] : [X + b + 0.3, Y - v0 - a]; flame(q[0], q[1], cz + 0.02, 1, X + Y + d + 0.6); }
      const q = alongX ? [X + v0, Y + 1.0] : [X + 1.0, Y - v0];
      A.lamp(q[0], q[1], 0.7, 4, 1.7); A.lamp(alongX ? X + v0 * 0.7 : X + 1.7, alongX ? Y + 1.7 : Y - v0 * 0.7, 2.3, 5, 1.9);
      A.lamp(alongX ? X + v0 : X + 0.75, alongX ? Y + 0.75 : Y - v0, top + 1.25, 2.4, 0.8);
      flame(alongX ? X + v0 : X + 0.1, alongX ? Y + 0.1 : Y - v0, top + 1.0, 1.4, X + Y + d + 0.3);
    }
  }
  const face = (v: number, z: number): number => (his ? mx(ab(v) - 1.62, z - 5.2 + ab(v) * 0.86) : mx(ab(v) - 1.62, ab(pointed(v, z, 1.72, SPR)) - 0.24));
  put((v, w, z) => mx(ab(w) - 0.34 + mx(0, z - 3.6) * 0.16, face(v, z), 1.1 - z, -gateHole(v, z)), WALL, -1.65, -0.36, 1.1, 1.65, 0.36, 5.2, 0.2);
  // THE ARCH'S STONES, each with one of the dead set in it, upright
  put((v, w, z) => mx(ab(pointed(v, z, 1.66, SPR)) - 0.17, ab(w) - 0.42, 0.9 - z), WALL, -1.9, -0.43, 0.9, 1.9, 0.43, 4.4, 0.22);
  for (let i = -4; i <= 4; i++) {
    const t = i / 4.5, r = 1.66 * 1.7, a = Math.acos(mn(1, (1.66 * 0.7) / r)) * (1 - ab(t)) , v0 = Math.sign(i || 1) * (Math.cos(a) * r - 1.66 * 0.7) * (i ? 1 : 0), z0 = SPR + Math.sin(i ? a : Math.acos((1.66 * 0.7) / r)) * r;
    put((v, w, z) => skull(v - v0, w - 0.42, z - z0, i ? 0.17 : 0.23), BONE, v0 - 0.3, 0.2, z0 - 0.35, v0 + 0.3, 0.75, z0 + 0.35, 0.3);
  }
  if (his) {
    // THE GABLE'S COPING, two long bones; THE MAW under it: a mouth torn open in the stone, its fangs from above, a dull fire deep in it
    put((v, w, z) => bone(ab(v), w, z, [0.02, 0.1, 5.12], [1.78, 0.1, 3.62], 0.1), BONE, -1.95, -0.1, 3.2, 1.95, 0.4, 5.25, 0.35);
    const mw = (v: number, z: number): number => mx(ab(v) - 0.62, ab(z - 4.3) - 0.24 - 0.05 * Math.sin(v * 9) + ab(v) * 0.16) * 0.9;
    put((v, w, z) => mx(ab(mw(v, z)) - 0.07, ab(w - 0.36) - 0.12), WALL, -0.8, 0.2, 3.85, 0.8, 0.5, 4.75, 0.32);
    put((v, w, z) => mx(mw(v, z), ab(w - 0.33) - 0.02), MAW, -0.7, 0.3, 3.9, 0.7, 0.36, 4.7, 0.31);
    put((v, w, z) => { const n = Math.round(v / 0.24), g = v - n * 0.24, l = [0.34, 0.24, 0.4, 0.28, 0.36][((n % 5) + 5) % 5]; return ab(n) > 2 ? 1 : mx(ab(g) - 0.1 * mn(1, (z - (4.56 - l)) / l), ab(w - 0.42) - 0.05, z - 4.58, 4.56 - l - z) * 0.8; }, BONE, -0.62, 0.34, 4.0, 0.62, 0.5, 4.62, 0.33);
  }
}
/** Its drop: a grille of long bones bound with iron, raised so far. */
function grille(alongX: boolean, X: number, Y: number, open: number): Parameters<typeof A.add>[0][] {
  const g = open * 2.9;
  const f = (v: number, w: number, z0: number): number => {
    const z = z0 - g, n = Math.round(v / 0.33), u = v - n * 0.33;
    return mx(mn(mx(bone(u, w, z, [0, 0, 0.34], [0, 0, 1.66], 0.07)), bone(u, w, z, [0, 0, 1.72], [0, 0, 3.1], 0.07), mx(hy(u, w) - 0.075 * mn(1, z / 0.3), z - 0.34, -z), mx(ab(w) - 0.085, mn(ab(z - 0.95), ab(z - 2.3)) - 0.06)), gateHole(v, z0) - 0.02, 0.02 - z0) * 0.85;
  };
  const m = (v: number, w: number, z0: number): number => (ab(w) > 0.07 && mn(ab(z0 - g - 0.95), ab(z0 - g - 2.3)) < 0.075 ? IRON : BONE);
  const L = (q: F3): F3 => (alongX ? (x, y, z) => q(x - X, y - Y, z) : (x, y, z) => q(-(y - Y), x - X, z));
  return [{ f: L(f), m: L(m), stand: true, d: X + Y, box: alongX ? [X - 1.5, Y - 0.12, 0, X + 1.5, Y + 0.12, 4.1] : [X - 0.12, Y - 1.5, 0, X + 0.12, Y + 1.5, 4.1] }];
}

// --- what moves ---
function chestOf(X: number, Y: number, G: number, open: boolean): Parameters<typeof A.add>[0][] {
  // (a reliquary: a coffer of dark wood in iron, a skull for its lock)
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.25, 0.42, 0.28, 0.25), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    const lid = open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, hy(b * 0.9, z - 0.46) - 0.29, 0.48 - z);
    return mn(body, lid, open ? 9 : skull(a, b - 0.27, z - 0.44, 0.12));
  };
  const m = (a: number, b: number, z: number): number => (!open && ab(a) < 0.13 && b > 0.26 && ab(z - 0.44) < 0.16 ? BONE : open && ab(a) < 0.36 && ab(b) < 0.22 && z < 0.4 ? CLOTH : ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || ab(a) > 0.41 ? IRON : WOOD);
  return [{ f: (x, y, z) => f(x - X, y - Y, z - G), m: (x, y, z) => m(x - X, y - Y, z - G), stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, G, X + 0.55, Y + 0.5, G + 1.0] }];
}
/** An urn of ashes; a cask (`squat`): a low heap of skulls in a crock. */
function urnOf(X: number, Y: number, G: number, squat: boolean, broken: boolean): Parameters<typeof A.add>[0][] {
  const s = Math.round(X * 31 + Y * 17), box0 = [X - 0.45, Y - 0.45, G, X + 0.45, Y + 0.45, G + 0.95];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.05 - 0.07 * h2(i, s, 3), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - G - 0.05 - 0.07 * h2(i, s, 4) - a * 0.4)); } return q * 0.9; }, m: OLD, stand: false, d: X + Y, box: box0 }];
  if (squat) return [{ f: (x, y, z) => { const a = x - X, b = y - Y, w = z - G; return mn(mx(oct(a, b, 0.25 + w * 0.12), w - 0.36, -w), mx(oct(a, b, 0.33), ab(w - 0.36) - 0.04), skull((a - b) * 0.7071 - 0.12, (a + b) * 0.7071 - 0.06, w - 0.5, 0.15), skull((a - b) * 0.7071 + 0.15, (a + b) * 0.7071 - 0.02, w - 0.47, 0.14), skull((a - b) * 0.7071, (a + b) * 0.7071 - 0.02, w - 0.7, 0.14)) * 0.9; }, m: (_x, _y, z) => (z - G > 0.405 ? BONE : WALL), stand: true, d: X + Y, box: box0 }];
  return [{ f: (x, y, z0) => { const z = (z0 - G) / 1.12, r = z < 0.42 ? 0.14 + 0.32 * z : z < 0.62 ? 0.275 - (z - 0.42) * 0.65 : 0.13 + (z > 0.7 ? 0.05 : 0); return mx(oct(x - X, y - Y, r), z - 0.78, -z) * 0.75; }, m: (_x, _y, z0) => { const z = (z0 - G) / 1.12; return ab(z - 0.45) < 0.04 || z > 0.7 ? BONE : ROCK; }, stand: true, d: X + Y, box: box0 }];
}

// --- the layings ---
export type Input = { name: string; layout: Layout; things: Thing[]; tiles: [string, number, number][]; wayIn: Stretch | null; breaks: Stretch[] };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
/** Where a room's chandelier hangs (its light stands over the middle of the room, a little to the far side), and how far it reaches. */
export function hangs(r: { id: number; x: number; y: number; w: number; h: number; kind: string }): { x: number; y: number; r: number } | null {
  if (mn(r.w, r.h) < 9) return null;
  const s = r.id * 37 + 5, small = mn(r.w, r.h) < 14, big = mx(r.w, r.h);
  return { x: r.x + r.w / 2 + (small ? 0 : (h2(s, 1) - 0.5) * 2), y: r.y + r.h / 2 + (small ? 0 : (h2(s, 2) - 0.5) * 2), r: small ? big * 0.66 : big * 0.6 };
}
export function layChapel(q: Input, opened = 0): Laid {
  // (the cave's three tiles are open ground in the map, shut till he falls: here they are the wall they are seen as)
  const L = { ...q.layout, tiles: [...q.layout.tiles] }, start = (L as unknown as { start: { x: number; y: number } }).start;
  for (const t of ((q.layout.ways as any)?.cave?.tiles ?? []) as number[]) L.tiles[t] = 2;
  A.colours(STUFFS, CANDLE, day);
  patches = []; near = new Map(); flames = []; great = new Set(); busy = [];
  entry = q.breaks[0] ? { x: q.breaks[0].alongX ? q.breaks[0].a + 1.5 : q.breaks[0].plane, y: q.breaks[0].alongX ? q.breaks[0].plane : q.breaks[0].a + 1.5 } : start;
  rooms = L.rooms;
  // (a near wall over the pit stands, but for one stretch of some rooms' walls, where one can look down)
  const br = (L as unknown as { breach: { o: number[] } | null }).breach;
  mine = br ? { x: br.o[0], y: br.o[1] } : null;
  A.begin(L, SKIN, 2, (i, j, along, line) => {
    const r = L.rooms.find((g) => i >= g.x - 1 && i <= g.x + g.w && j >= g.y - 1 && j <= g.y + g.h);
    if (!r || r.kind === 'boss') return 2;
    const down = line < 1000, first = start.x > r.x - 2 && start.x < r.x + r.w && start.y > r.y - 2 && start.y < r.y + r.h;
    if (!first && (h2(r.id, 5, 81) < 0.5) !== down) return 2;
    const len = down ? r.h : r.w, o = along - (down ? r.y : r.x), mid = len * (0.5 + 0.2 * (h2(r.id, 6, 82) - 0.5)), far = ab(o - mid) / mn(5.2, len * 0.32);
    return far < 0.8 ? 0.02 : far < 1.1 ? 0.95 : 2;
  });
  rock = new Uint8Array(A.W * A.H);
  if (mine) {
    for (const [x, y, w, h] of DRIFT) for (let j = mine.y + y - 1; j <= mine.y + y + h; j++) for (let i = mine.x + x - 1; i <= mine.x + x + w; i++) if (j < mine.y - 1 || (j === mine.y - 1 && A.isFloor(i, j))) rock[j * A.W + i] = 1;
  }
  const lights: number[][] = [];
  for (const r of L.rooms) { const h = (r as { breach?: string }).breach ? null : hangs(r); if (h) { A.source(h.x, h.y, 7, h.r, 1); lights.push([h.x, h.y, h.r, r.id, 7, r.kind === 'boss' ? 1 : 0]); } }
  for (const w of [q.wayIn, ...q.breaks]) if (w) busy.push({ along: w.alongX ? 'x' : 'y', p: w.plane, a: w.a - 0.6, b: w.a + 3.6 });
  const caveAt = (L.ways as any)?.cave?.spot as Stretch | undefined;
  if (caveAt) busy.push({ along: caveAt.alongX ? 'x' : 'y', p: caveAt.plane, a: caveAt.a - 0.4, b: caveAt.a + 3.4 });
  if (mine) { drift(); const g = A.sourcesNow()[lights.length]; lights.push([g.x, g.y, g.r, -1, g.z, 1]); busy.push({ along: 'x', p: mine.y, a: mine.x + 2.6, b: mine.x + 8.4 }); }
  A.faces(bays);
  if (q.wayIn) wayIn(q.wayIn);
  for (const b of q.breaks) breakIn(b);
  bareAt = null;
  if (caveAt) cave(caveAt, ...CAVE[opened]);
  // what lies on the floor by today's own map of it
  const seen = new Set<number>();
  for (const [name, i] of q.tiles) {
    if (isMine(i % L.w, Math.floor(i / L.w))) continue;
    const x = i % L.w, y = Math.floor(i / L.w), k = (x >> 2) * 4096 + (y >> 2);
    if (seen.has(k) || !A.isEven(x, y)) continue;
    seen.add(k);
    const r = h2(x, y, 88), s = x * 31 + y;
    if (name === 'raked earth' || name === 'the drag') { if (r < 0.5) patches.push({ x: x + 0.5, y: y + 0.5, r: 1.2 + r, m: 'drag', s }); }
    else if (name === 'earth and bones') { if (r < 0.35) loose(x + 0.5, y + 0.5, s); }
    else if (name === 'spilled ore' && r < 0.4) loose(x + 0.5, y + 0.5, s);
  }
  for (const p of patches) for (let j = Math.floor(p.y - p.r * 1.4); j <= p.y + p.r * 1.4; j++) for (let i = Math.floor(p.x - p.r * 1.4); i <= p.x + p.r * 1.4; i++) { const k = j * A.W + i; if (!near.has(k)) near.set(k, []); near.get(k)!.push(p); }
  const movers: Mover[] = [];
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), X = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Y = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length;
    if (way.length === 1) {
      doorway(d.alongX, way[0][0], way[0][1]);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 7 }, (_, k) => leaf(d.alongX, way[0][0], way[0][1], k / 6, d.kind === 'worddoor')) });
    } else {
      gate(d.alongX, X, Y, d.kind === 'bossgate');
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => grille(d.alongX, X, Y, k / 8)) });
    }
  });
  if (caveAt) movers.push({ kind: 'cave', i: 0, x: caveAt.alongX ? caveAt.a + 1.5 : caveAt.plane, y: caveAt.alongX ? caveAt.plane : caveAt.a + 1.5, steps: CAVE.map(() => null), again: [caveAt.alongX ? caveAt.a - 0.4 : caveAt.plane - 1, caveAt.alongX ? caveAt.plane - 1 : caveAt.a - 0.4, 0, caveAt.alongX ? caveAt.a + 3.4 : caveAt.plane + 2.4, caveAt.alongX ? caveAt.plane + 2.4 : caveAt.a + 3.4, 3.2] });
  for (const t of q.things) if (!isMine(Math.floor(t[1]), Math.floor(t[2]))) thing(t);
  for (const [i, h] of ((L as any).hazards ?? []).entries()) {
    movers.push({ kind: 'trap', i, x: h.x + h.w / 2, y: h.y + h.h / 2, steps: trapSteps(h) });
    if (h.slot) slot(h.slot);
  }
  if ((L as any).waypoint) dais((L as any).waypoint.x, (L as any).waypoint.y);
  for (const p of L.props) {
    if (isMine(Math.floor(p.x), Math.floor(p.y))) continue; // (the miners' strongbox: the breach draws it, diggers_breach.gd)
    const G = A.groundAt(p.x, p.y);
    if (p.kind === 'chest') movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [chestOf(p.x, p.y, G, false), chestOf(p.x, p.y, G, true)] });
    else if (p.kind === 'urn' || p.kind === 'barrel') movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [urnOf(p.x, p.y, G, p.kind === 'barrel', false), urnOf(p.x, p.y, G, false, true)] });
    else if (p.kind === 'lever') movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [leverOf(p.x, p.y, G, false), leverOf(p.x, p.y, G, true)] });
  }
  // THE PARAPETS OF THE PASSAGES, where no chandelier reaches: somebody has set candles along them
  for (let j = 1; j < A.H - 1; j++) for (let i = 1; i < A.W - 1; i++) {
    if (A.wallHeight(i, j) !== 2 || isMine(i, j) || (A.cutAt(i, j) && A.cutAt(i, j) !== 5) || A.isTall(i, j)) continue;
    const both = A.cutAt(i, j) === 5, lx = A.isFloor(i, j - 1), ly = A.isFloor(i - 1, j);
    // (both: a passage that goes straight across the screen; its tiles are cut across, the line its parapet stands on)
    if ((lx === ly && !both) || (both ? i % 3 : (lx ? i : j) % 4) !== 1 || lights.some((q) => hy(i + 0.5 - q[0], j + 0.5 - q[1]) < q[2] + 0.5)) continue;
    const X = i + (both ? 0.3 : lx ? 0.5 : 0.3), Y = j + (both ? 0.3 : lx ? 0.3 : 0.5), s = i * 31 + j, D = i + j + 1.02, L = Array.from({ length: 5 }, (_, k) => ({ u: (k - 2) * 0.16 + (h2(k, s) - 0.5) * 0.06, w: (h2(k, s, 1) - 0.5) * 0.2, h: 0.12 + 0.28 * h2(k, s, 2) }));
    const at = (q: { u: number; w: number }): [number, number] => (both ? [X + (q.w + q.u) * 0.7071, Y + (q.w - q.u) * 0.7071] : lx ? [X + q.u, Y + q.w] : [X + q.w, Y + q.u]);
    A.add({ f: (x, y, z) => { let d = mx((both ? hy((x - X - (y - Y)) * 1.414, (x - X + y - Y) * 3.5) : hy((x - X) / (lx ? 0.5 : 0.2), (y - Y) / (lx ? 0.2 : 0.5))) * 0.25 - 0.25 + noise(x * 8, y * 8, s) * 0.05, z - 2.04, 1.95 - z); for (const q of L) { const [a, b] = at(q); d = mn(d, taperLight(x - a, y - b, z - 2, q.h, 0.055)); } return d; }, m: WAX, stand: true, lampSafe: true, d: D, box: [X - 0.6, Y - 0.6, 1.95, X + 0.6, Y + 0.6, 2.45] });
    for (const q of L) { const [a, b] = at(q); flame(a, b, 2 + q.h + 0.02, 0.85 + 0.3 * h2(Math.round(q.u * 50), s, 4), D + 0.1); }
    A.lamp(X - (both ? 0.3 : lx ? 0 : 0.35), Y - (both ? 0.3 : lx ? 0.35 : 0), 2.55, 5.2, 2.6);
  }
  A.seal();
  const r3 = (v: number): number => Math.round(v * 1000) / 1000;
  return { movers, more: { flame: A.rowOf(FLAME), hangs: lights.map((l) => l.map(r3)), flames: flames.map((l) => l.map(r3)) } };
}
/** A few bones that lie about. */
function loose(X: number, Y: number, s: number): void {
  const G = A.groundAt(X, Y);
  A.add({ f: (x, y, z) => { let q = 9; for (let i = 0; i < 3; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.9, b = y - Y - (h2(i, s, 1) - 0.5) * 0.9, t = h2(i, s, 2) * 6.28; q = mn(q, bone(a, b, z - G, [Math.cos(t) * 0.24, Math.sin(t) * 0.24, 0.045], [-Math.cos(t) * 0.24, -Math.sin(t) * 0.24, 0.045], 0.042)); } if (h2(s, 9) < 0.45) q = mn(q, skull((x - X - (y - Y)) * 0.7071 - 0.3, (x - X + y - Y) * 0.7071, z - G - 0.12, 0.14)); return q; }, m: BONE, box: [X - 0.85, Y - 0.85, G, X + 0.85, Y + 0.85, G + 0.3] });
}
/** The lever: a thighbone in a socket of stone. */
function leverOf(X: number, Y: number, G: number, on: boolean): Parameters<typeof A.add>[0][] {
  const k = on ? 0.32 : -0.32;
  return [{ f: (x, y, z) => { const a = x - X, b = y - Y, w = z - G; return mn(mx(oct(a, b, 0.3 - w * 0.2), w - 0.3), bone(a, b, w, [0, 0, 0.25], [k, 0, 1.02], 0.07), skull((a - k - b) * 0.7071, (a - k + b) * 0.7071, w - 1.12, 0.14)) * 0.85; }, m: (_x, _y, z) => (z - G < 0.31 ? WALL : BONE), stand: true, d: X + Y, box: [X - 0.55, Y - 0.35, G, X + 0.55, Y + 0.35, G + 1.32] }];
}

// --- its traps, and the waypoint ---
type T = Parameters<typeof A.add>[0];
/** A trap's pictures step by step (solid_place.gd show_trap): spikes down, two of them about to come, up to their height; a plate, and trodden. */
function trapSteps(h: { kind: string; x: number; y: number; w: number; h: number }): T[][] {
  const near3 = (a: number): number => a - mx(-1, mn(1, Math.round(a * 3))) / 3, steps: T[][] = [];
  const at = (i: number, j: number, f: F3, m: A.Obj['m'], z0: number, z1: number, stand: boolean, v?: F3): T => { const X = i + 0.5, Y = j + 0.5, G = A.groundAt(X, Y); return { f: (x, y, z) => f(x - X, y - Y, z - G), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)(x - X, y - Y, z - G), v: v && ((x, y, z) => v(x - X, y - Y, z - G)), stand, d: X + Y, lampSafe: true, box: [X - 0.5, Y - 0.5, G + z0, X + 0.5, Y + 0.5, G + z1] }; };
  for (let k = 0; k <= (h.kind === 'spikes' ? 6 : 1); k++) {
    const L: T[] = [];
    for (let j = h.y; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) {
      if (h.kind !== 'spikes') { L.push(at(i, j, (a, b, z) => mn(mx(mx(ab(a), ab(b)) - 0.47, z - 0.03, -z - 0.02), mx(mx(ab(a), ab(b)) - 0.36, z - (k ? 0.035 : 0.09), -z)), (a, b) => (mx(ab(a), ab(b)) > 0.37 ? IRON : BONE), 0, 0.1, false, (a, b) => { const q = skullAt((a - b) * 1.9, -(a + b) * 1.9); return mx(ab(a), ab(b)) < 0.36 ? (q < 8 ? q * 0.6 : 0) - (k ? 1.2 : 0) : 0; })); continue; }
      const up = k === 0 ? 0 : k < 3 ? 0.05 + 0.06 * k : (0.74 * (k - 2)) / 4, hole = (a: number, b: number): number => hy(near3(a), near3(b)) - 0.1;
      // (an iron plate with its holes; the thighbones in them cut to a point, pale, so that they are read on any floor)
      L.push(at(i, j, (a, b, z) => mx(ab(a) - 0.49, ab(b) - 0.49, z - 0.03, -z), IRON, 0, 0.04, k > 2, (a, b) => (hole(a, b) < 0 ? -3 : ab(ab(a) - 0.45) < 0.02 || ab(ab(b) - 0.45) < 0.02 ? -1.9 : -1.0)));
      if (up) L.push(at(i, j, (a, b, z) => mx(hy(near3(a), near3(b)) - 0.066 * mn(1, ((up - z) / 0.74) * 2.6 + 0.1), z - up, -z), BONE, 0, up, k > 2, () => 1.6));
    }
    steps.push(L);
  }
  return steps;
}
/** The dart's mouth: a skull in the wall, its jaw open on the dark. */
function slot(q: { x: number; y: number; dx: number; dy: number }): void {
  const x0 = q.x + 0.5 + q.dx * 0.5, y0 = q.y + 0.5 + q.dy * 0.5, L = (g: F3): F3 => (x, y, z) => (q.dy ? g(x - x0, (y - y0) * q.dy, z) : g(y - y0, (x - x0) * q.dx, z)), box = [x0 - 0.45, y0 - 0.45, 0.7, x0 + 0.45, y0 + 0.45, 1.75];
  A.add({ f: L((u, w, z) => mx(ab(u) - 0.4, ab(z - 1.2) - 0.44, w - 0.07, -w - 0.05)), m: IRON, v: () => -0.8, box });
  A.add({ f: L((u, w, z) => mx(skull(u, w - 0.06, z - 1.28, 0.3), -mx(ab(u) - 0.13, ab(z - 1.03) - 0.09, 0.08 - w))), m: BONE, v: () => 0.8, box });
}
/** THE WAYPOINT'S DAIS: a worn round of stone, its rings and its eight strokes burning cyan, the friend's own light. */
function dais(X: number, Y: number): void {
  const G = A.groundAt(X, Y), ring = (a: number, b: number): number => { const r = hy(a, b), th = Math.atan2(b, a), k = th / 0.7854 - Math.round(th / 0.7854), v = ab(k) * 0.7854 * r; return mn(ab(r - 0.92) - 0.035, ab(r - 0.3) - 0.03, mx(v - 0.028, 0.42 - r, r - 0.74), hy(r - 0.78, v) - 0.065); };
  A.add({ f: (x, y, z) => { const r = hy(x - X, y - Y); return mn(mx(r - 1.08, z - G - 0.09, G - z), mx(r - 1.2, z - G - 0.04, G - z)); }, m: (x, y, z) => (z > G + 0.075 && ring(x - X, y - Y) < 0 ? CYAN : WALL), v: (x, y) => (ring(x - X, y - Y) < 0.05 ? -1 : 0), box: [X - 1.22, Y - 1.22, G, X + 1.22, Y + 1.22, G + 0.1] });
}
