// THE BLACK IRON PRISON ANEW: floor 3, the Chained One's, made solid (solid/world.ts knows how; this file knows only the prison). A SHAFT of cells
// over a furnace: THE LIGHT COMES FROM BELOW. Where a grate lies in the floor the fire under it throws its bars up the wall behind, wider as
// they climb, over tiers of cells, galleries, chains; fire baskets light the rest. Between them iron that is never black: violet, cold blue.
// Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and iron_anew.gd.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { GLYPH } from './icons';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs ---
export const IRON = 0, FLAG = 1, STONE = 2, RUST = 3, WOOD = 4, RAG = 5, BONE = 6, HOT = 7, DEEP = 8, EDGE = 9;
export const STUFFS: Stuff[] = [
  /* iron  */ { warm: true, tones: [[23, 16, 40], [34, 24, 57], [47, 35, 75], [62, 49, 95], [83, 70, 122], [114, 103, 152], [154, 146, 188], [202, 196, 220], [241, 238, 247]] },
  /* flags */ { warm: true, tones: [[26, 17, 44], [38, 27, 62], [52, 40, 80], [68, 55, 99], [95, 81, 130], [122, 109, 152], [158, 146, 180], [204, 194, 212], [242, 234, 236]] },
  /* stone */ { warm: true, tones: [[24, 14, 40], [35, 21, 54], [48, 31, 69], [64, 43, 85], [84, 60, 104], [112, 86, 130], [150, 122, 160], [198, 174, 196], [240, 224, 230]] },
  /* rust  */ { warm: true, tones: [[28, 14, 38], [44, 20, 48], [64, 30, 54], [88, 43, 60], [116, 62, 68], [148, 90, 84], [184, 128, 110], [220, 178, 152], [246, 226, 206]] },
  /* wood  */ { warm: true, tones: [[24, 14, 36], [38, 22, 46], [56, 34, 54], [78, 50, 62], [104, 72, 72], [136, 102, 90], [172, 140, 118], [210, 186, 158], [240, 226, 204]] },
  /* rags  */ { warm: true, tones: [[26, 22, 40], [40, 34, 56], [58, 50, 72], [80, 70, 88], [106, 95, 106], [138, 126, 128], [172, 160, 154], [206, 196, 184], [238, 232, 220]] },
  /* bone  */ { warm: true, tones: [[38, 28, 56], [58, 45, 78], [84, 68, 100], [114, 98, 122], [146, 132, 146], [178, 166, 170], [208, 198, 194], [232, 226, 216], [250, 247, 238]] },
  /* hot   */ { tones: [[40, 13, 34], [76, 20, 36], [118, 30, 36], [162, 46, 34], [206, 74, 34], [238, 114, 42], [251, 162, 66], [255, 210, 124], [255, 243, 204]] },
  /* deep  */ { tones: [[30, 15, 40], [44, 19, 46], [62, 25, 50], [86, 32, 52], [116, 44, 52], [152, 62, 54], [192, 92, 62], [226, 138, 84], [248, 196, 132]] },
];
/** A basket's own light, amber; and the furnace's, red. */
const BASKET: RGB[] = [[46, 20, 46], [70, 32, 54], [100, 48, 58], [164, 86, 62], [192, 112, 64], [216, 146, 74], [240, 188, 104], [252, 222, 156], [255, 246, 210]];
const FURNACE: RGB[] = [[52, 14, 38], [88, 22, 40], [130, 34, 38], [176, 46, 38], [214, 68, 38], [240, 98, 42], [252, 142, 58], [255, 192, 102], [255, 236, 184]];

// --- its floor ---
type Grate = { x0: number; y0: number; x1: number; y1: number; alongX: boolean; s: number };
type River = { x0: number; y0: number; x1: number; y1: number };
/** COALS UNDER THE FLOOR'S EDGE: gratings round a column's foot and along the foot of a wall; what gives most of this level's light, from below. */
let coalsAt: Grate[] = [], hcell: Int16Array;
let grates: Grate[] = [], gcell: Int16Array, rivers: River[] = [], dist: Uint8Array, rcell: Uint8Array, trap: Uint8Array, near: Int16Array;
let ways: number[][] = [], wcell = new Map<number, number[]>();
const GAP = 0.83;
/** Whether the hole of a grate is open at (x, y): its bars across it, two ties, its rim. */
function barred(g: Grate, x: number, y: number): boolean {
  const u = g.alongX ? x - g.x0 : y - g.y0, w = g.alongX ? y - g.y0 : x - g.x0, L = g.alongX ? g.x1 - g.x0 : g.y1 - g.y0, D = g.alongX ? g.y1 - g.y0 : g.x1 - g.x0;
  if (u < 0.1 || w < 0.1 || u > L - 0.1 || w > D - 0.1) return false;
  const n = Math.round(u / GAP), bent = 1 + Math.floor(h2(g.s, 3) * (L / GAP - 2));
  const off = n === bent ? 0.24 * Math.sin((w / D) * 3.14) : 0;
  if (ab(u - n * GAP - off) < 0.115) return false;
  return ab(w - D * 0.42) > 0.09;
}
/** What is SEEN of its bars (`barred` is what the fire throws up the wall: its carrying bars alone, whose shadows are the great ones): the carrying bars, slimmer,
 *  and three thin ones between each two. */
function bars(g: Grate, x: number, y: number): number {
  const u = g.alongX ? x - g.x0 : y - g.y0, w = g.alongX ? y - g.y0 : x - g.x0, L = g.alongX ? g.x1 - g.x0 : g.y1 - g.y0, D = g.alongX ? g.y1 - g.y0 : g.x1 - g.x0;
  if (u < 0.08 || w < 0.08 || u > L - 0.08 || w > D - 0.08) return 1;
  const n = Math.round(u / GAP), bent = 1 + Math.floor(h2(g.s, 3) * (L / GAP - 2)), off = n === bent ? 0.24 * Math.sin((w / D) * 3.14) : 0;
  if (ab(u - n * GAP - off) < 0.07 || ab(w - D * 0.42) < 0.05) return 1;
  const q = Math.round(u / (GAP / 4));
  return ab(u - q * (GAP / 4) - (ab(q - bent * 4) < 3 ? off * (1 - ab(q - bent * 4) / 3) : 0)) < 0.024 ? 2 : 0;
}
/** COAL, burning: lumps of unlike size, their upper faces black crust; a dull red between them, and only here and there, where the draught is, a seam
 *  at white heat. */
export function coals(x: number, y: number, s: number, big = 1): number {
  const a = (x / big) * 2.1, b = (y / big) * 2.1, i = Math.floor(a), j = Math.floor(b);
  let d1 = 9, d2 = 9, id = 0, ex = 0, ey = 0;
  for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
    const n = h2(i + p, j + q, s + 2), u = a - (i + p + 0.1 + 0.8 * h2(i + p, j + q, s)), v = b - (j + q + 0.1 + 0.8 * h2(i + p, j + q, s + 1));
    // (angular, each turned its own way; great ones and small)
    const t = n * 6.28, c = Math.cos(t), e = Math.sin(t), p1 = u * c - v * e, p2 = u * e + v * c, d = mx(ab(p1), ab(p2) * 1.15, (ab(p1) + ab(p2)) * 0.74) - 0.42 * n * n;
    if (d < d1) (d2 = d1), (d1 = d), (id = n), (ex = u), (ey = v); else if (d < d2) d2 = d;
  }
  const hb = big < 1 && big > 0.7 ? 1 : big, heat = noise((x / hb) * 0.55, (y / hb) * 0.55, 61) * 0.75 + noise((x / hb) * 1.6, (y / hb) * 1.6, 62) * 0.25, c = d2 - d1;
  if (c < 0.09) return heat > 0.72 ? 7.4 : heat > 0.63 ? 5.4 : heat > 0.47 ? 3.4 : 2;
  if (c < 0.2 && heat > 0.63) return heat > 0.72 ? 5 : 3.6;
  const face = ex - ey * 0.4; // (its upper left face catches a little)
  return (heat > 0.6 ? 2.4 : heat > 0.45 ? 1.5 : 0.8) + (face < -0.12 ? 0.9 : face > 0.2 ? -0.6 : 0) + (id > 0.9 ? 0.8 : 0);
}
function pit(px: number, py: number, x0: number, y0: number, x1: number, y1: number, deep: number, s: number, big: number): void {
  // (the eye goes on down through the hole: onto the coals, or onto the side of the pit away from it)
  const d = mn(deep, (px - x0) / A.K, (py - y0) / A.K);
  S.m = HOT;
  if (d < deep - 0.01) { S.glow = 1.6 + (d / deep) * 2.6 - ((px - x0) < (py - y0) ? 0.8 : 0); return; }
  S.glow = coals(px - A.K * deep, py - A.K * deep, s, big);
}
/** One plate of iron, a tile by a half or half of that, in rows: where in it a place is, how long it is, its number. */
const P = { fx: 0, fy: 0, L: 1, id: 0, s: 0 };
function plate(px: number, py: number): void {
  const k = Math.floor(py * 2 + 1e-9), o = px + (k & 1) * 0.5 + h2(k, 3, 11) * 0.25 + 400, n = Math.floor(o), half = h2(n, k, 12) < 0.3;
  P.fy = py - k / 2; P.L = half ? 0.5 : 1; P.fx = half ? (o - n) % 0.5 : o - n; P.id = half && o - n >= 0.5 ? n + 9001 : n; P.s = h2(P.id, k, 13);
}
/** THE FLOOR: riveted plates of black iron, a tile by a half and halves of that. Their edges and rivets are a tone apart, no more; but on the side
 *  toward the nearest grate some of them catch its fire. `worn`: how much the trodden way has taken off them. */
function plates(px: number, py: number, c: number, worn: number): number {
  plate(px, py);
  const { fx, fy, L, id, s } = P, k = Math.floor(py * 2 + 1e-9);
  // (the plates' tones run together in fields of two tiles by four; a fire's light lies over them in rings of its own: `rings` below)
  let v = (h2(Math.floor((px + (Math.floor(py / 2) & 1) * 2) / 4), Math.floor(py / 2), 13) - 0.5) * 0.4 + (s < 0.06 ? -0.45 : s > 0.94 ? 0.5 : (s - 0.5) * 0.2) - 0.05 + (noise(px * 0.3, py * 0.3, 2) - 0.5) * 0.3 + worn * 0.3;
  const ed = mn(fx, L - fx, fy, 0.5 - fy), g = near[c] ? grates[near[c] - 1] : null;
  let gx = 0, gy = 0, gd = 9;
  if (g) { gx = mn(g.x1, mx(g.x0, px)) - px; gy = mn(g.y1, mx(g.y0, py)) - py; gd = Math.hypot(gx, gy) || 1; gx /= gd; gy /= gd; }
  const near1 = mx(0, 1 - gd / 7.5), h = h2(id, k, 14);
  if (ed < 0.0175) return v - 0.95 * (h < 0.2 ? 0.4 : 1);
  if (ed < 0.05) {
    // (its edge, raised a hair: which side of it this is)
    const ex = ed === fx ? -1 : ed === L - fx ? 1 : 0, ey = ex ? 0 : ed === fy ? -1 : 1;
    if (ex * gx + ey * gy > 0.45 && near1 > 0 && h < 0.06 + near1 * 0.28) S.fire = 0.5 + near1 * 0.9;
    return v + (ex < 0 || ey > 0 ? 0.45 : -0.3) * (1 - worn * 0.6);
  }
  if (worn < 0.5 && h > 0.35) {
    // (two rivets at each end, a quarter of a tile apart)
    const rx = mn(fx, L - fx) - 0.11, ry = ab(fy - 0.25) - 0.125;
    if (ab(rx) < 0.034 && ab(ry) < 0.034) { if (near1 > 0.2 && h < 0.35 + near1 * 0.2) S.fire = 0.5 + near1 * 0.8; return v + 1; }
    if (ab(rx - 0.035) < 0.035 && ab(ry - 0.035) < 0.035) return v - 0.6;
  }
  if (worn > 0.3 && noise(px * 1.1 + py * 0.2, py * 6, 21) > 0.78) v += 0.3; // (dull streaks where feet drag)
  return v;
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  const c = j * A.W + i;
  if (rcell[c]) {
    const r = rivers[rcell[c] - 1], iny = mn(py - r.y0, r.y1 - py), inx = mn(px - r.x0, r.x1 - px), e = mn(iny, inx);
    if (e < 0.14) { S.m = IRON; S.v = e < 0.02 ? -1 : ab(((px + py) * 4 + 400) % 1 - 0.5) < 0.09 && ab(e - 0.075) < 0.022 ? 1.2 : 0.4; return; }
    pit(px, py, r.x0 + 0.14, r.y0 + 0.14, r.x1 - 0.14, r.y1 - 0.14, 0.42, 91, 1.3);
    return;
  }
  const g = gcell[c] ? grates[gcell[c] - 1] : hcell[c] ? coalsAt[hcell[c] - 1] : null;
  if (g && px > g.x0 && px < g.x1 && py > g.y0 && py < g.y1) {
    const bar = bars(g, px, py);
    // (what lies under the floor's edge lies high, and is at white heat)
    if (!bar && !gcell[c]) { pit(px, py, g.x0, g.y0, g.x1, g.y1, 0.3, 71, 0.5); S.glow = mn(8, S.glow + 1.7); return; }
    if (!bar) { pit(px, py, g.x0, g.y0, g.x1, g.y1, 0.85, 71, 0.72); return; }
    if (bar === 2) { S.m = IRON; S.v = -0.1; return; }
    // (a bar: its back cold, its two lower edges lit by what burns under it)
    const u = g.alongX ? px - g.x0 : py - g.y0, hot = !bars(g, px + 0.035, py) || !bars(g, px, py + 0.035);
    S.m = hot ? HOT : IRON;
    if (hot) { S.glow = 2.3; return; }
    S.v = 0.4 + (h2(Math.round(u / GAP), g.s) - 0.5) * 0.3;
    S.lit = -1;
    return;
  }
  if (trap[c]) {
    // (a trap's own floor: one plate of iron to a tile, nine holes in it for its spikes; a dart's plate stands a finger high)
    const u = px - i - 0.5, w = py - j - 0.5, e = mx(ab(u), ab(w)), q = Math.hypot((ab(((u + 0.5) * 3) % 1 - 0.5)) / 3, (ab(((w + 0.5) * 3) % 1 - 0.5)) / 3);
    S.m = trap[c] === 1 ? IRON : RUST;
    S.v = e > 0.47 ? -1.4 : e > 0.42 ? 0.9 : trap[c] === 1 ? (q < 0.075 ? -2.2 : q < 0.105 ? 0.8 : 0.1) : e < 0.3 && e > 0.26 ? -0.9 : 0.3;
    return;
  }
  S.m = IRON;
  const W = wcell.get(c);
  let d = 9, side = 0, no = 0;
  if (W) for (const n of W) {
    const q = ways[n], ux = q[2] - q[0], uy = q[3] - q[1], l = ux * ux + uy * uy, t = mn(1, mx(0, ((px - q[0]) * ux + (py - q[1]) * uy) / l)), ex = px - q[0] - ux * t, ey = py - q[1] - uy * t, e = Math.hypot(ex, ey);
    if (e < d) (d = e), (side = ex - ey), (no = n);
  }
  const worn = mx(0, mn(1, (1.75 + (noise(px * 0.7, py * 0.7, 14) - 0.5) * 1.2 - d) / 0.7));
  S.v = plates(px, py, c, Math.round(worn * 2) / 2);
  // WHERE HIS BALL WAS DRAGGED: not all the way, a long scrape here and there: a dark bed between two rims scratched bright
  const k = Math.floor(no / 44), a = no - k * 44, from = 4 + h2(k, 5) * 10, to = from + 12 + h2(k, 6) * 12;
  if (d < 0.4 && a > from && a < to) {
    const end = mn(1, (a - from) / 3, (to - a) / 3), wd = (0.13 + 0.05 * noise(px * 1.4, py * 1.4, 15)) * end;
    if (d < wd) (S.v = side < 0 ? -1.9 : -1.35), (S.fire = 0);
    else if (d < wd + 0.05 * end) (S.v = side < 0 ? 0.9 : 1.6), (S.fire = 0);
    else if (d < wd + 0.13 && noise(px * 5, py * 5, 16) > 0.72) S.v += 0.8;
  }
}
/** Rivets in a row: how far (u, v) is from the nearest, `g` apart. */
const rivet = (u: number, v: number, g: number): number => Math.hypot((ab((u / g + 400.5) % 1) - 0.5) * g, v);
export const STOREY = 1.86;
const BELT = 0.075;
function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  const up = nz > 0.75;
  if (what === 2 && up) {
    // (the walls' heads: iron, plate by plate)
    S.m = IRON;
    const q = Math.floor(px / 2) * 7 + Math.floor(py / 2) * 3;
    plate(px, py);
    v = 0.15 + (h2(q, 5) - 0.5) * 0.45 + (P.s - 0.5) * 0.25;
    const e = mn(P.fx, P.L - P.fx, P.fy, 0.5 - P.fy);
    if (e < 0.0175) v -= 0.9;
    else if (ab(mn(P.fx, P.L - P.fx) - 0.11) < 0.026 && ab(ab(P.fy - 0.25) - 0.125) < 0.026) v += 0.8;
    S.v = v;
    return;
  }
  if (what !== 3 && !Number.isNaN(u)) {
    const f = pz - Math.floor(pz / STOREY + 1e-6) * STOREY, belt = pz > 0.5 && (f > STOREY - BELT || f < BELT);
    if (belt) {
      S.m = IRON;
      const m = f < 0.5 ? f + BELT : f - STOREY + BELT, e = rivet(u, m - 0.07, 0.25);
      v = m > 2 * BELT - 0.03 ? 0.8 : m < 0.022 ? -0.9 : e < 0.026 ? 1.1 : 0.05;
      if (ab(u % 1 - 0.5) < 0.016) v = -1;
    } else {
      const deep = pz < 0, ch = deep ? 0.34 : STOREY / 7, c = Math.floor(pz / ch), len = (deep ? 0.75 : 0.58) + 0.3 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q), fu = (q - b) * len, fv = pz - c * ch, j = 0.017 + 0.035 * mx(0, noise(u * 3, pz * 3, 14) - 0.66) * 3, s = h2(b, c, 13);
      if (deep) {
        // (iron ribs down the shaft's outside; here and there a slit, somebody's light behind it)
        const r = ab((u / 3.4 + 400.5) % 1 - 0.5) * 3.4;
        if (r < 0.1) { S.m = IRON; S.v = r > 0.075 ? -0.9 : rivet(pz, r, 0.25) < 0.028 ? 1.1 : 0.3; return; }
        const n = Math.floor(u / 3.4 + 0.5), w = Math.floor(pz / 2.2), z = pz - w * 2.2;
        if (mx(ab(nx), ab(ny)) > 0.9 && r > 1.25 && z > 0.7 && z < 1.3 && h2(n, w, 81) < 0.3) { S.m = HOT; S.glow = ab((u / 0.2 + 400) % 1 - 0.5) < 0.17 ? 1 : 3.6 + z; return; }
      }
      // (one stone in eight a tone apart, the rest nearly alike; and larger fields of them, which carry the picture)
      v += (h2(Math.floor(u / 2), Math.floor(pz / 0.62), 13) - 0.5) * 0.4 + (s < 0.07 ? -0.5 : s > 0.93 ? 0.5 : (s - 0.5) * 0.25);
      if (mn(fu, len - fu, fv, ch - fv) < j) v -= s > 0.5 && s < 0.62 ? 0.45 : 1;
      else if (ch - fv < j + 0.03) v += 0.5;
      else if (fv < j + 0.02) v -= 0.25;
      else if (ny > 0.5 ? fu < j + 0.025 : len - fu < j + 0.025) v += 0.3;
      if (noise(u * 2.2, 3.3, 16) * 0.75 + noise(u * 7, pz * 0.4, 17) * 0.25 > 0.68) v -= 0.6; // (soot has run down it)
    }
  } else v += (noise(px * 3 + pz * 2, py * 3 - pz * 2, 19) - 0.5) * 0.5 + 0.2;
  S.v = v;
}
const SKIN: Skin = {
  water: DEEP, mist: DEEP, worked: [STONE, STONE], floor: floorSkin, stone: stoneSkin, kerb: true, rings: [[2.5, 2.7], [1.5, 1.75], [0.85, 1.05], [0.42, 0.5], [0.2, 0.3]],
  well: (v, z) => v * 0.8 + 0.7 + z * 1.7,
  footFire: (k, x, y) => mx(0, (k - 0.06) * 2.3 + (noise(x * 0.5, y * 0.5, 71) - 0.5) * 0.7),
  other: (m, x, y, z) => {
    if (m === WOOD) S.v = (noise((x - y) * 11, z * 2 + (x + y), 23) - 0.5) * 1.7;
    else if (m === RAG) S.v = (noise(x * 5 + y * 5, z * 3, 25) - 0.5) * 1.2;
    else if (m === IRON) S.v = 0.1;
    else if (m === RUST) S.v = (noise(x * 5 + z * 2, y * 5 - z * 2, 26) - 0.5) * 0.9 + 0.1;
    else if (m === HOT) S.glow = coals(x * 1.8 + z, y * 1.8 - z, 5, 0.6) + 2;
  },
  ripple: () => 0,
};

// --- its walls: a shaft of cells ---
/** What moves of its own in the walls: filled as they are built. */
let live: Mover[] = [], lantern = false;
const dark: { face: 'x' | 'y'; p: number; u: number }[] = [];
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number) => void;
let lit: { face: 'x' | 'y'; p: number; u: number; half: number }[] = [];
/** A figure behind bars, seen from its breast up: `k` 0 with its hands on the bars, 1 drawn back into the dark. */
const held = (u: number, w: number, z: number, k: number): number => {
  const q = w + 0.24 + 0.4 * k, a = ab(u);
  let d = taper(u, q, z, 0, 0.72, 0.2, 0.13, 0.86);
  d = mn(d, mx(a - 0.075, ab(q - 0.03) - 0.085, ab(z - 0.86) - 0.11, (a + ab(q - 0.03)) * 0.7 - 0.09));
  // (his arms out between the bars, the hands open; then on the bars; then he is gone from them)
  if (k < 0.2) d = mn(d, capsule(u, w, z, [-0.17, -0.2, 0.64], [-0.2, 0.42, 0.5], 0.05, 0.04), capsule(u, w, z, [0.17, -0.2, 0.64], [0.15, 0.3, 0.72], 0.05, 0.04), box(u, w, z, -0.2, 0.47, 0.48, 0.055, 0.07, 0.03), box(u, w, z, 0.15, 0.35, 0.73, 0.055, 0.07, 0.03));
  else if (k < 0.6) d = mn(d, capsule(a, w, z, [0.17, -0.22, 0.62], [0.24, -0.02, 0.74], 0.045, 0.04), box(a, w, z, 0.24, 0.0, 0.75, 0.05, 0.055, 0.055));
  return d;
};
/** (a cell's bars: so far apart) */
const GRID = 0.207;
/** A cell: its hollow, its frame, its bars (its door among them, ajar in some), and whoever is in it. */
function cell(put: Put, T: (f: F3) => F3, face: 'x' | 'y', p: number, c: number, s: number, seed: number, kind: 'held' | 'empty' | 'burst'): void {
  const z0 = s + 0.16, z1 = s + 1.42, hw = 0.62;
  A.carve(T((u, w, z) => mx(ab(u - c) - hw, -w - 0.92, z0 - z, z - z1)), A.faceBox(face, p, c - hw - 0.1, -1, z0, c + hw + 0.1, 0.2, z1));
  put((u, w, z) => mx(mx(ab(u - c) - hw - 0.065, z0 - 0.055 - z, z - z1 - 0.065), -mx(ab(u - c) - hw, z0 - z, z - z1), w - 0.05, -w - 0.12), IRON, c - hw - 0.1, -0.1, z0 - 0.08, c + hw + 0.1, 0.05, z1 + 0.1);
  put((u, w, z) => {
    const g = u - c, n = Math.round(g / GRID);
    // (burst: the middle ones torn out and bent to the side)
    const lean = kind === 'burst' ? (ab(n) < 3 ? 9 : Math.sign(n) * 0.18 * Math.sin((z - z0) * 2.4)) : 0;
    let d = lean > 8 ? mx(ab(g - n * GRID) - 0.03, ab(w + 0.05) - 0.03, z0 - z, z - z0 - 0.12 - 0.1 * h2(n, seed)) : mx(ab(g - n * GRID - lean) - 0.03, ab(w + 0.05) - 0.03, z0 - z, z - z1);
    if (kind !== 'burst') d = mn(d, mx(ab(ab(z - z0 - 0.63) - 0.36) - 0.022, ab(g) - hw, ab(w + 0.05) - 0.022), mx(ab(g - 0.12) - 0.07, ab(z - z0 - 0.63) - 0.075, ab(w + 0.03) - 0.05));
    return d;
  }, IRON, c - hw, -0.12, z0, c + hw, 0.04, z1);
  if (kind === 'held') {
    const at = face === 'y' ? [c, p + 0.5] : [p + 0.5, c];
    live.push({ kind: 'held', i: live.length, x: at[0], y: at[1], steps: [0, 0.45, 1].map((k) => [{ f: T((u, w, z) => held(u - c, w, z - z0, k)), m: T((_u, w, z) => (z > z0 + 0.76 ? BONE : RAG)), box: A.faceBox(face, p, c - 0.4, -0.85, z0, c + 0.4, 0.56, z0 + 1.0) }]) });
  }
}
/** A gallery before a storey of cells: its deck of iron, its rail. */
function gallery(put: Put, a: number, b: number, s: number, gap: number): void {
  const m = (a + b) / 2, h = (b - a) / 2;
  put((u, w, z) => mn(mx(ab(u - m) - h, w - 0.56, -w, ab(z - s) - 0.036), mx(ab((u / 0.93 + 400) % 1 - 0.5) * 0.93 - 0.032, ab(u - m) - h, ab(w - 0.5 + (s - z) * 0.9) - 0.05, -w, z - s, s - 0.55 - z)), IRON, a, 0, s - 0.55, b, 0.58, s + 0.04);
  put((u, w, z) => {
    if (ab(u - gap) < 0.55) return 0.3;
    return mx(mn(mx(ab((u / 0.62 + 400) % 1 - 0.5) * 0.62 - 0.024, z - s - 0.5), ab(z - s - 0.5) - 0.026, ab(z - s - 0.27) - 0.016), ab(w - 0.52) - 0.026, ab(u - m) - h, s - z);
  }, IRON, a, 0.48, s, b, 0.56, s + 0.54);
}
/** Steps of iron up the wall's face from storey `s` to the next, from u = a, rising the way `dir`. */
function flight(put: Put, a: number, s: number, dir: number): void {
  const L = 2.3, n = 13, u0 = dir > 0 ? a : a - L;
  put((u, w, z) => {
    const g = (u - a) * dir, h = z - s, k = mn(n - 1, mx(0, Math.floor((g / L) * n)));
    let d = 9;
    for (const q of [k - 1, k, k + 1]) if (q >= 0 && q < n) d = mn(d, mx(ab(g - ((q + 0.5) * L) / n) - 0.085, w - 0.5, 0.06 - w, ab(h - ((q + 1) * STOREY) / n) - 0.018));
    const run = h - (g / L) * STOREY;
    return mn(d, mx(ab(run - 0.08) - 0.06, ab(w - 0.5) - 0.02, -g, g - L) * 0.75, mx(ab(run - 0.6) - 0.024, ab(w - 0.5) - 0.025, -g, g - L) * 0.75, mx(ab((g / 0.38 + 400) % 1 - 0.5) * 0.38 - 0.018, ab(w - 0.5) - 0.018, run - 0.6, -run, -g, g - L));
  }, IRON, u0, 0.03, s, u0 + L, 0.56, s + STOREY + 0.75);
}
/** A chain as thick as a man, down from the dark. */
function great(put: Put, c: number, w0: number, z0: number, top: number, r: number): void {
  put((u, w, z) => chain(u, w, z, [c, w0, z0], [c, w0, top + 1], r), RUST, c - r - 0.02, w0 - r - 0.02, z0, c + r + 0.02, w0 + r + 0.02, top);
}
/** A winch's wheel on the wall, turned so far (radians). */
export const wheel = (u: number, w: number, z: number, r: number, an: number): number => {
  const q = Math.hypot(u, z), t = Math.atan2(z, u) + an, sp = ab((((t / 6.2832) * 6 + 60.5) % 1) - 0.5) * (6.2832 / 6) * q, tooth = ab((((t / 6.2832) * 18 + 180.5) % 1) - 0.5) < 0.24 ? 0.1 : 0;
  return mn(mx(ab(q - r + 0.09) - 0.09 - tooth, ab(w) - 0.09), mx(sp - 0.065, q - r, ab(w) - 0.055), mx(q - 0.2, ab(w) - 0.17)) * 0.8;
};
/** A FIRE'S LIGHT AND ITS FLAME: the light where it was measured for its walls and floor (z), the flame in its basket (at), which is a man's size. */
function burn(x: number, y: number, z: number, r: number, k: number, fall: number, at: number, ax = x, ay = y): void { A.lamp(x, y, z, r, k, { fall, dark: true }); A.lamp(ax, ay, at, 0.35, k); }
function basketOn(put: Put, face: 'x' | 'y', p: number, c: number, z: number, r = 6.4, k = 1.35, fall = 3.4): void {
  // (a bracket out of the wall, a chain, the basket of iron straps on it)
  const Q = 0.7, o = 0.6;
  put((u, w, h) => mn(mx(ab(u - c) - 0.035, ab(h - z - 0.6) - 0.035, w - o - 0.07, -w), capsule(u, w, h, [c, 0.05, z + 0.2], [c, o - 0.1, z + 0.58], 0.025, 0.025), chain(u, w, h, [c, o, z + 0.14], [c, o, z + 0.6], 0.035)), IRON, c - 0.08, 0, z + 0.1, c + 0.08, o + 0.1, z + 0.68);
  const T = A.onFace(face, p);
  A.add({ f: T((u, w, h) => bowl((u - c) / Q, (w - o) / Q, (h - z) / Q) * Q), m: T((u, w, h) => (Math.hypot(u - c, w - o) < 0.2 * Q && h > z ? HOT : IRON)), box: A.faceBox(face, p, c - 0.21, o - 0.21, z - 0.2, c + 0.21, o + 0.21, z + 0.18), lampSafe: true });
  const L = (w: number): [number, number] => (face === 'y' ? [c, p + w] : [p + w, c]);
  burn(...L(0.86), z + 0.3, r, k, fall, z + 0.2, ...L(o));
}
/** A basket of iron straps full of coals: its middle at the coals' height. */
const bowl = (a: number, b: number, z: number): number => {
  const r = 0.27 - mx(0, 0.06 - z) * 0.62, o = oct(a, b, r), an = ab((((Math.atan2(b, a) / 6.2832) * 8 + 80.5) % 1) - 0.5) * 0.785 * mx(0.1, Math.hypot(a, b));
  return mn(mx(o, z - 0.05, -0.2 - z), mx(ab(o + 0.01) - 0.022, an - 0.04, z - 0.2, -0.24 - z), mx(ab(o) - 0.03, ab(z - 0.18) - 0.03));
};
function bays(face: 'x' | 'y', p: number, a: number, b: number, fires: { u: number; half: number }[]): void {
  const T = A.onFace(face, p);
  const put: Put = (f, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  const hAt = (u: number): number => { const q = mx(a, mn(b - 1, Math.floor(u))); return face === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q); };
  const mid = (a + b) / 2, half = (b - a) / 2, n = mx(1, Math.round((b - a) / 3)), wide = (b - a) / n, flip = face === 'x' ? -1 : 1, seed = Math.round(p * 7 + a * 3);
  put((u, w, z) => mx(ab(u - mid) - half, w - 0.07, -w - 0.3, z - 0.14), IRON, a, 0, 0, b, 0.07, 0.14);
  // (iron ribs between the bays, as high as the wall there)
  for (let i = 0; i <= n; i++) {
    const c = mx(a + 0.2, mn(b - 0.2, a + i * wide)), top = mx(hAt(c - 0.4), hAt(c + 0.4)) + 0.12;
    if (top < 2.9 || fires.some((f) => ab(c - f.u) < f.half + 0.2)) continue;
    put((u, w, z) => {
      const g = ab(u - c), e = Math.hypot(ab((z / 0.25 + 400) % 1 - 0.5) * 0.25, g - 0.075);
      return mn(mx(ab(w - 0.18) - 0.028, g - 0.12, z - top), mx(g - 0.035, w - 0.18, -w - 0.1, z - top), mx(e - 0.028, ab(w - 0.205) - 0.02, z - top), mx(g - 0.165, w - 0.24, -w - 0.1, ab((z + 0.05) % STOREY - 0.09) - 0.08, z - top));
    }, IRON, c - 0.18, 0, 0, c + 0.18, 0.25, top);
  }
  // which bays: a block of cells two or more broad, its galleries one behind the other; between blocks one great thing
  const kinds: string[] = [];
  for (let i = 0; i < n; i++) { const r = h2(seed, i, 17), was = kinds[i - 1]; kinds.push(hAt(a + (i + 0.5) * wide) < 2.9 || wide < 2.2 ? 'plain' : was === 'cells' && kinds[i - 2] !== 'cells' ? 'cells' : was !== 'cells' && r < 0.62 ? 'cells' : r < 0.7 ? 'chain' : r < 0.82 ? 'wheel' : r < 0.92 ? 'stairs' : 'ring'); }
  for (let i = 0; i < n; i++) {
    const u0 = a + i * wide, c = u0 + wide / 2, top = mn(hAt(u0 + 0.3), hAt(u0 + wide - 0.3), hAt(c)), storeys = Math.floor((top + 0.1) / STOREY), what = kinds[i], s = seed * 31 + i * 7;
    const field = fires.some((f) => c + wide / 2 > f.u - f.half + 0.3 && c - wide / 2 < f.u + f.half - 0.3);
    if (what === 'plain' && !field) continue;
    if (field) {
      // (over the field of light the cells go on, from the third storey)
      for (let q = 2; q < storeys; q++) { for (const x of [c - wide * 0.24, c + wide * 0.24]) cell(put, T, face, p, x, q * STOREY, s + q, h2(s + q, Math.round(x * 5), 19) < 0.12 ? 'held' : 'empty'); gallery(put, u0, u0 + wide, q * STOREY, -99); }
      continue;
    }
    if (what === 'cells' || what === 'stairs' || what === 'ring') {
      for (let q = 0; q < storeys; q++) {
        const cs = wide > 2.7 ? [c - wide * 0.24, c + wide * 0.24] : [c];
        if (what === 'cells' || q > 0) for (const x of cs) { const r = h2(s + q, Math.round(x * 5), 19); cell(put, T, face, p, x, q * STOREY, s + q, r < (q ? 0.1 : 0.34) ? 'held' : r < 0.4 ? 'burst' : 'empty'); }
        if (q > 0) gallery(put, u0, u0 + wide, q * STOREY, what === 'stairs' ? (flip > 0 ? u0 + wide - 0.6 : u0 + 0.6) : -99);
      }
      if (what === 'cells' && storeys > 1 && !lantern) {
        lantern = true;
        const swing = (sw: number): Parameters<typeof A.add>[0][] => [{ f: T((u, w, z) => { const g = u - c - sw * (1.86 - z) * 0.9, b = w - 0.78; return mn(mx(ab(z - 1.8) - 0.045, ab(u - c) - 0.045, w - 0.85, -w), chain(g, b, z, [0, 0, 1.3], [0, 0, 1.8], 0.045), mx(oct(g, b, 0.16), ab(z - 1.08) - 0.17), mx(oct(g, b, 0.22 - mx(0, z - 1.24) * 1.2), ab(z - 1.29) - 0.05), mx(oct(g, b, 0.21), ab(z - 0.9) - 0.035)); }), m: T((u, w, z) => (z > 0.94 && z < 1.23 ? HOT : IRON)), box: A.faceBox(face, p, c - 0.8, 0, 0.8, c + 0.8, 1.05, 1.9) }];
        live.push({ kind: 'sway', i: live.length, x: face === 'y' ? c : p, y: face === 'y' ? p : c, steps: [-0.36, -0.18, 0, 0.18, 0.36].map(swing) });
        A.lamp(face === 'y' ? c : p + 0.78, face === 'y' ? p + 0.78 : c, 1.1, 5, 1.2, { fall: 3, dark: true });
      }
      if (what === 'stairs') flight(put, flip > 0 ? u0 + 0.45 : u0 + wide - 0.45, 0, flip);
      if (what === 'ring') {
        // (two rings a man could be held to, side by side, a chain hanging from each)
        for (const e of [c - 0.62, c + 0.5]) {
          put((u, w, z) => mn(mx(ab(Math.hypot(u - e, z - 1.0) - 0.19) - 0.04, ab(w - 0.09) - 0.04), mx(ab(u - e) - 0.1, ab(z - 1.22) - 0.1, w - 0.09, -w)), RUST, e - 0.25, 0, 0.75, e + 0.25, 0.14, 1.34);
          put((u, w, z) => mn(chain(u, w, z, [e, 0.13, 0.83], [e + 0.18, 0.2, 0.05], 0.05), chain(u, w, z, [e + 0.18, 0.2, 0.045], [e + 0.45, 0.6, 0.045], 0.05)), RUST, e - 0.1, 0, 0, e + 0.55, 0.7, 0.9);
        }
      }
    } else if (what === 'chain') {
      A.carve(T((u, w, z) => mx(ab(u - c) - 0.55, -w - 0.5, 0.2 - z)), A.faceBox(face, p, c - 0.6, -0.55, 0.2, c + 0.6, 0.2, 9));
      for (const e of [-0.34, 0, 0.34]) great(put, c + e, -0.02 - ab(e) * 0.3, 0.02, top, 0.105);
    } else {
      // (two wheels that turn each other, each as high as a man's chest is broad twice over)
      const WR = 0.56, W2: [number, number, number][] = [[-0.52, 2.0, 1], [0.46, 2.62, -1]];
      const turned = (n: number): Parameters<typeof A.add>[0][] => W2.map(([e, h, way]) => ({ f: T((u, w, z) => wheel((u - c - e) / WR, (w - 0.3) / WR, (z - h) / WR, 1.02, way * (0.2 + n * 0.1745) + (way < 0 ? 0.1745 : 0)) * WR), m: IRON, box: A.faceBox(face, p, c + e - 0.66, 0.18, h - 0.66, c + e + 0.66, 0.42, h + 0.66) }));
      for (const q of turned(0)) A.add({ ...q, ghost: true });
      live.push({ kind: 'wheel', i: live.length, x: face === 'y' ? c : p, y: face === 'y' ? p : c, steps: [0, 1, 2, 3, 4, 5].map(turned) });
      for (const [e, h] of W2) put((u, w, z) => mn(mx(ab(ab(u - c - e) - 0.19) - 0.045, w - 0.2, -w, ab(z - h + 0.08) - 0.36), mx(oct(u - c - e, z - h, 0.075), w - 0.4, -w)), IRON, c + e - 0.24, 0, h - 0.45, c + e + 0.24, 0.41, h + 0.3);
      great(put, c - 0.52 - 0.5 * flip, 0.3, 0.02, 2.0, 0.075);
      if (top > 5) great(put, c + 0.46 + 0.5 * flip, 0.3, 2.62, top, 0.075);
    }
  }
}

/** BEFORE A FIELD OF FIRELIGHT one great thing hangs, and its shadow goes up the wall behind it. */
function hangs(face: 'x' | 'y', p: number, c: number, top: number, s: number): void {
  const T = A.onFace(face, p), put: Put = (f, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  const r = h2(s, 5), u0 = c + (h2(s, 6) - 0.5) * 1.6;
  if (r < 0.4) {
    // (a cage for one, on a chain; nobody has let him out)
    const z0 = 1.45, CK = 0.78;
    great(put, u0, 0.75, z0 + 2.6 * CK, top, 0.062);
    const cage = (sw: number): Parameters<typeof A.add>[0][] => {
      const B = A.faceBox(face, p, u0 - 0.7, 0.2, z0 - 0.02, u0 + 0.7, 1.3, z0 + 2.65), at = (u: number, z: number): number => u - u0 - sw * (1 - (z - z0) / 2.6);
      // (so high that a man can only sit in it, thin bars)
      return [{ f: T((u, w, z0a) => { const a = at(u, z0a) / CK, b = (w - 0.75) / CK, z = (z0a - z0) / CK, q = Math.hypot(a, b), R = z > 1.15 ? 0.44 * Math.sqrt(mx(0, 1 - ((z - 1.15) / 0.55) ** 2)) : 0.44, an = ab((((Math.atan2(b, a) / 6.2832) * 10 + 100.5) % 1) - 0.5) * 0.628 * q; return mn(mx(ab(q - R) - 0.035, an - 0.034, -z, z - 1.68) * 0.8, mx(q - 0.48, ab(z - 0.05) - 0.05), mx(ab(q - 0.45) - 0.035, mn(ab(z - 0.6), ab(z - 1.15)) - 0.032), chain(a, b, z, [0, 0, 1.7], [0, 0, 2.66], 0.08)) * CK; }), m: IRON, box: B },
        { f: T((u, w, z) => { const a = at(u, z); return mn(taper(a, w - 0.75, z, z0 + 0.07, z0 + 0.62, 0.19, 0.16, 0.75), mx(ab(a - 0.06) - 0.09, ab(w - 0.8) - 0.1, ab(z - z0 - 0.68) - 0.11)); }), m: T((_u, _w, z) => (z > z0 + 0.58 ? BONE : RAG)), box: B }];
    };
    for (const q of cage(0)) A.add({ ...q, ghost: true });
    live.push({ kind: 'sway', i: live.length, x: face === 'y' ? u0 : p, y: face === 'y' ? p : u0, steps: [-0.12, -0.06, 0, 0.06, 0.12].map(cage) });
  } else if (r < 0.75) {
    // (two hooks for sacks and men, one higher than the other)
    for (const [e, z0] of [[-0.42, 1.75], [0.45, 2.35]]) {
      const c1 = u0 + e, HK = 0.5;
      great(put, c1, 0.7, z0 + 1.1 * HK, top, 0.075);
      put((u, w, z) => { const a = (u - c1) / HK, h = (z - z0) / HK, q = Math.hypot(a, h - 0.36); return mx(mn(mx(ab(q - 0.36) - 0.1, -mx(0.02 - a - 9 * mx(0, h - 0.36), 0) + (a < 0 && h > 0.4 ? 0.3 : 0)), mx(ab(a - 0.36) - 0.1, ab(h - 0.62) - 0.28), mx(ab(a - 0.18) - 0.28, ab(h - 0.94) - 0.1), mx(ab(a) - 0.11, ab(h - 1.05) - 0.15)), ab((w - 0.7) / HK) - 0.12) * 0.8 * HK; }, IRON, c1 - 0.25, 0.6, z0 - 0.08, c1 + 0.25, 0.8, z0 + 0.63);
    }
  } else {
    // (chains in pairs, crossing the light)
    for (const e of [-0.86, -0.56]) great(put, u0 + e, 0.6, 0.02, top, 0.085);
    for (const e of [0.76, 1.04]) great(put, u0 + e, 0.6, e < 0.9 ? 1.4 : 1.75, top, 0.085);
  }
}

// --- where the fire is ---
/** A grate before every long wall, where nothing stands: its fire a little out from it, so that the bars' shadows climb the wall. */
function lay(face: 'x' | 'y', p: number, a: number, b: number, free: (i: number, j: number) => boolean, boss: (x: number, y: number) => boolean): void {
  const hall = face === 'y' ? boss((a + b) / 2, p + 1) : boss(p + 1, (a + b) / 2), L = hall ? 7 : 5, D = 2.4;
  if (b - a < L + 1) return;
  const want = b - a > 17 ? [0.27, 0.75] : [0.5], used: number[] = [];
  for (const t of want) {
    let best = -1, bd = 99;
    for (let u = Math.ceil(a + 0.5); u + L <= b - 0.5; u++) {
      let ok = !used.some((q) => ab(q - u) < L + 3);
      for (let q = 0; q < L && ok; q++) for (let w = 0; w < 3; w++) if (!(face === 'y' ? free(u + q, p + w) : free(p + w, u + q))) { ok = false; break; }
      const e = ab(u + L / 2 - (a + (b - a) * t));
      if (ok && e < bd) (bd = e), (best = u);
    }
    if (best < 0) continue;
    used.push(best);
    const s = Math.round(p * 13 + best), g: Grate = face === 'y' ? { x0: best, y0: p + 0.6, x1: best + L, y1: p + 0.6 + D, alongX: true, s } : { x0: p + 0.6, y0: best, x1: p + 0.6 + D, y1: best + L, alongX: false, s };
    grates.push(g);
    for (let j = Math.floor(g.y0); j < g.y1; j++) for (let i = Math.floor(g.x0); i < g.x1; i++) gcell[j * A.W + i] = grates.length;
    const c = best + L / 2;
    A.under({ x0: g.x0, y0: g.y0, x1: g.x1, y1: g.y1, f: (x, y) => barred(g, x, y), at: face === 'y' ? [c, p + 3.7, -2.3] : [p + 3.7, c, -2.3], k: hall ? 4.4 : 3.9, r: 9.5, spill: 0.8 });
    lit.push({ face, p, u: c, half: L / 2 });
  }
}
/** The furrow of his ball: the shortest way from where he was brought in to his hall, kept off the walls, its corners worn round. */
function furrow(L: Layout, from: { x: number; y: number }, to: { x: number; y: number }): void {
  const w = L.w, cost = (c: number): number => (L.walk[c] ? 1 + 6 / (1 + dist[Math.floor(c / w) * A.W + (c % w)]) : L.doors.some((d) => d.way.includes(c)) ? 3 : 1e9);
  const D = new Float64Array(w * L.h).fill(1e18), P = new Int32Array(w * L.h).fill(-1), a = Math.floor(from.y) * w + Math.floor(from.x), b = Math.floor(to.y) * w + Math.floor(to.x);
  D[b] = 0;
  let F = [b];
  while (F.length) {
    const N: number[] = [];
    for (const c of F) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = c + dy * w + dx;
      if (n < 0 || n >= D.length || cost(n) > 1e8 || (dx && dy && (cost(c + dx) > 1e8 || cost(c + dy * w) > 1e8))) continue;
      const e = D[c] + cost(n) * (dx && dy ? 1.414 : 1);
      if (e < D[n] - 1e-9) (D[n] = e), (P[n] = c), N.push(n);
    }
    F = N;
  }
  let q: number[][] = [];
  for (let c = a; c >= 0 && c !== b; c = P[c]) q.push([(c % w) + 0.5, Math.floor(c / w) + 0.5]);
  for (let k = 0; k < 9; k++) q = q.map((v, i) => (i && i < q.length - 1 ? [(q[i - 1][0] + v[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + v[1] * 2 + q[i + 1][1]) / 4] : v));
  q = q.map((v, i) => [v[0] + (noise(i * 0.13, 1, 9) - 0.5) * 1.6, v[1] + (noise(i * 0.13, 7, 9) - 0.5) * 1.6]);
  for (let i = 1; i < q.length; i++) {
    const n = ways.push([...q[i - 1], ...q[i]]) - 1;
    for (let y = Math.floor(mn(q[i - 1][1], q[i][1]) - 2.4); y <= mx(q[i - 1][1], q[i][1]) + 2.4; y++) for (let x = Math.floor(mn(q[i - 1][0], q[i][0]) - 2.4); x <= mx(q[i - 1][0], q[i][0]) + 2.4; x++) { const c = y * A.W + x; if (!wcell.has(c)) wcell.set(c, []); wcell.get(c)!.push(n); }
  }
}

// --- what stands on its floor ---
export type Thing = { what: string; x: number; y: number; solid: boolean };
/** How large each is beside him (58 dots): as they were first drawn, times this. */
const BESIDE: Record<string, number> = { pillar: 0.62, brazier: 0.85, 'the feed trough': 0.85, 'the stone bench': 0.88, 'the anvil': 0.8, 'a heap of chains': 0.72, 'the cage': 1, 'the chain post': 0.62, 'the great winch': 0.76, 'ball and chain': 0.85, 'a snapped chain': 0.72, 'a burst cuff': 0.72, 'a torn-out bar': 0.8, 'a bowl kicked over': 0.75, 'his pallet': 0.9 };
function thing(t: Thing, from: { x: number; y: number }): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y, G = A.groundAt(X, Y), N = BESIDE[what] ?? 1;
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, lampSafe = false, flat = !t.solid): void => {
    A.add({ f: (x, y, z) => f((x - X) / N, (y - Y) / N, (z - G) / N) * N, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / N, (y - Y) / N, (z - G) / N), stand: !flat, d: d + dd, lampSafe, box: [X - r * N, Y - r * N, G - 0.02, X + r * N, Y + r * N, G + z1 * N] });
  };
  // (turned to the eye: u to the right on the screen, w toward it)
  const E = (f: F3): F3 => (a, b, z) => f((a - b) * 0.7071, (a + b) * 0.7071, z);
  if (what === 'pillar') {
    // A COLUMN OF IRON: eight sides, riveted bands, a plate on its head; low where it would stand before him as he comes in
    const low = Math.hypot(from.x - X, from.y - Y) < 7.5 && X + Y > from.x + from.y - 1, hh = low ? 0.8 : 3.0;
    put((a, b, z) => {
      const o = oct(a, b, 0.29);
      let q = mn(mx(o, z - hh), mx(ab(a) - 0.41, ab(b) - 0.41, z - 0.2), mx(oct(a, b, 0.37), z - 0.34));
      for (const zb of low ? [0.62] : [0.95, 1.95]) q = mn(q, mx(oct(a, b, 0.33), ab(z - zb) - 0.08));
      if (!low) q = mn(q, mx(oct(a, b, 0.3 + mx(0, z - hh + 0.4) * 0.32), hh - 0.42 - z, z - hh), mx(ab(a) - 0.42, ab(b) - 0.42, ab(z - hh - 0.06) - 0.1));
      return q * 0.92;
    }, (_a, _b, z) => (ab(z - 0.95) < 0.11 || ab(z - 1.95) < 0.11 ? RUST : IRON), 0.5, hh + 0.2);
    if (!low && h2(s, 3) < 0.4) {
      // (a chain wound about it, its cuff hanging)
      const L: number[][] = [];
      for (let i = 0; i < 9; i++) { const an = i * 0.8 + h2(s, 4) * 6; L.push([Math.cos(an) * 0.38, Math.sin(an) * 0.38, 1.75 - i * 0.075]); }
      put((a, b, z) => { let q = chain(a, b, z, [0.34, 0.2, 1.15], [0.36, 0.24, 0.5], 0.055); for (let i = 1; i < L.length; i++) q = mn(q, chain(a, b, z, L[i - 1], L[i], 0.06)); return mn(q, mx(ab(Math.hypot(b - 0.24, z - 0.38) - 0.11) - 0.035, ab(a - 0.36) - 0.05)); }, RUST, 0.5, 1.9, 0.02);
    }
  } else if (what === 'brazier') {
    put((a, b, z) => { let q = mx(oct(a, b, 0.05), z - 1.0); for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [0, 0, 0.5], [Math.cos(k * 2.1 + 0.6) * 0.33, Math.sin(k * 2.1 + 0.6) * 0.33, 0.02], 0.035, 0.04)); return mn(q, bowl(a / 1.25, b / 1.25, (z - 1.2) / 1.25) * 1.2); }, (a, b, z) => (z > 1.2 && Math.hypot(a, b) < 0.25 ? HOT : IRON), 0.42, 1.5, 0, true);
    burn(X, Y, G + 1.6, 8.5, 1.9, 5.5, G + 1.6 * N);
  } else if (what === 'the feed trough') {
    put((a, b, z) => mn(mx(box(a, b, z, 0, 0, 0.27, 0.46, 0.27, 0.19), -mx(ab(a) - 0.38, ab(b) - 0.19, 0.2 - z)), mx(ab(ab(a) - 0.36) - 0.05, ab(b) - 0.24, z - 0.2)), (a, b, z) => (z < 0.24 && ab(a) < 0.36 && ab(b) < 0.18 ? RAG : ab(ab(a) - 0.3) < 0.04 ? IRON : WOOD), 0.5, 0.5);
  } else if (what === 'the stone bench') {
    put((a, b, z) => mn(box(a, b, z, 0, 0, 0.4, 0.48, 0.24, 0.07), box(ab(a), b, z, 0.34, 0, 0.17, 0.08, 0.2, 0.17)), STONE, 0.5, 0.5);
    put((a, b, z) => mx(ab(a + 0.08) - 0.24, ab(b) - 0.28 + 0.04 * Math.sin(a * 30), ab(z - 0.44 - (ab(b) > 0.24 ? (0.24 - ab(b)) * 4 : 0)) - 0.03), RAG, 0.5, 0.55, 0.01);
  } else if (what === 'the anvil') {
    put(E((a, b, z) => mn(mx(oct(a, b, 0.34), z - 0.4), taper(a, b, z, 0.4, 0.62, 0.2, 0.14, 0.7), box(a, b, z, 0, 0, 0.71, 0.3, 0.15, 0.1), mx(ab(b) - 0.13 + mx(0, a - 0.28) * 0.4, ab(a - 0.44) - 0.17, ab(z - 0.74) - 0.07 + mx(0, a - 0.3) * 0.15))), (_a, _b, z) => (z < 0.4 ? WOOD : IRON), 0.65, 0.85);
  } else if (what === 'a heap of chains') {
    put((a, b, z) => { let q = 9; for (let i = 0; i < 7; i++) { const an = i * 0.95 + h2(s, i), r = i < 4 ? 0.34 : 0.17, zz = i < 4 ? 0.09 : 0.25; q = mn(q, chain(a, b, z, [Math.cos(an) * r, Math.sin(an) * r, zz], [Math.cos(an + 1.9) * r, Math.sin(an + 1.9) * r, zz + 0.08], 0.09)); } return mn(q, mx(Math.hypot(a, b) - 0.3, z - 0.16)); }, RUST, 0.5, 0.45);
  } else if (what === 'the cage') {
    put((a, b, z) => {
      const r = Math.hypot(a, b), an = ab((((Math.atan2(b, a) / 6.2832) * 12 + 120.5) % 1) - 0.5) * 0.5236 * r, R = z > 1.35 ? 0.42 * Math.sqrt(mx(0, 1 - ((z - 1.35) / 0.42) ** 2)) : 0.42;
      return mn(mx(ab(r - R) - 0.03, an - 0.03, 0.1 - z, z - 1.78) * 0.8, mx(r - 0.46, ab(z - 0.08) - 0.07), mx(ab(r - 0.43) - 0.035, mn(ab(z - 0.75), ab(z - 1.35)) - 0.035), mx(ab(Math.hypot(a, z - 1.88) - 0.1) - 0.03, ab(b) - 0.03));
    }, IRON, 0.5, 2.05);
    put(E((u, w, z) => mn(taper(u, w, z, 0.14, 0.55, 0.2, 0.16, 0.8), mx(ab(u - 0.05) - 0.08, ab(w - 0.12) - 0.09, ab(z - 0.6) - 0.09))), (_a, _b, z) => (z > 0.5 ? BONE : RAG), 0.4, 0.72, -0.01);
  } else if (what === 'the chain post') {
    put((a, b, z) => mn(mx(ab(a) - 0.17, ab(b) - 0.17, z - 1.75), mx(ab(a) - 0.4, ab(b) - 0.4, z - 0.14), mx(ab(a) - 0.21, ab(b) - 0.21, mn(ab(z - 1.6), ab(z - 0.5)) - 0.07)), (_a, _b, z) => (z < 0.14 ? STONE : ab(z - 1.6) < 0.075 || ab(z - 0.5) < 0.075 ? IRON : WOOD), 0.5, 1.8);
    put((a, b, z) => mn(mx(ab(Math.hypot(b, z - 1.25) - 0.14) - 0.04, ab(a - 0.24) - 0.04), chain(a, b, z, [0.26, 0, 1.1], [0.42, 0.18, 0.1], 0.06), chain(a, b, z, [0.42, 0.18, 0.07], [0.15, 0.45, 0.07], 0.06)), RUST, 0.55, 1.5, 0.05);
  } else if (what === 'the great winch') {
    put((a, b, z) => mn(mx(ab(ab(a) - 0.4) - 0.07, ab(b) - 0.34 + z * 0.24, z - 0.95), mx(oct(b, z - 0.72, 0.24), ab(a) - 0.33), mx(ab(ab(a) - 0.5) - 0.05, Math.hypot(b, z - 0.72) - 0.36, -(Math.hypot(b, z - 0.72) - 0.28)), mx(ab(ab(a) - 0.5) - 0.04, mn(ab(b), ab(z - 0.72)) - 0.035, Math.hypot(b, z - 0.72) - 0.33)), (a, b, z) => (ab(a) < 0.33 && Math.hypot(b, z - 0.72) < 0.25 ? RUST : ab(a) > 0.45 ? IRON : WOOD), 0.6, 1.15);
    put((a, b, z) => mn(chain(a, b, z, [0.05, 0.24, 0.7], [0.08, 0.42, 0.08], 0.06), chain(a, b, z, [0.08, 0.42, 0.06], [0.3, 0.75, 0.06], 0.06)), RUST, 0.8, 0.85, 0.05);
  } else if (what === 'bones' || what === 'rubble') {
    const n = what === 'bones' ? 3 : 2;
    if (h2(s, 9) < 0.45) return; // (calm floor: fewer than today's)
    for (let i = 0; i < n; i++) {
      const p = (h2(s, i) - 0.5) * 0.7, q = (h2(s, i, 1) - 0.5) * 0.7, t2 = h2(s, i, 4) * 3, r = 0.08 + 0.07 * h2(s, i, 2), L = what === 'bones';
      A.add({ f: (x, y, z) => { const u = x - X - p, v = y - Y - q, a = u * Math.cos(t2) - v * Math.sin(t2), b = u * Math.sin(t2) + v * Math.cos(t2); return L ? mn(mx(ab(a) - 0.17, ab(b) - 0.028, z - G - 0.06), mx(ab(ab(a) - 0.17) - 0.04, ab(b) - 0.05, z - G - 0.07)) : mx(ab(a) - r, ab(b) - r * 0.8, z - G - r * 0.8 - a * 0.5); }, m: L ? BONE : STONE, box: [X + p - 0.25, Y + q - 0.25, G, X + p + 0.25, Y + q + 0.25, G + 0.22] });
    }
  } else if (what === 'ball and chain') {
    put((a, b, z) => mn(Math.hypot(a, b, z - 0.2) - 0.22, chain(a, b, z, [-0.2, 0, 0.12], [-0.7, 0.2, 0.05], 0.055)), IRON, 0.8, 0.45);
  } else if (what === 'a snapped chain' || what === 'a burst cuff') put((a, b, z) => mn(chain(a, b, z, [-0.5, -0.2, 0.06], [0, 0.15, 0.06], 0.07), chain(a, b, z, [0, 0.15, 0.06], [0.5, -0.05, 0.06], 0.07), mx(ab(Math.hypot(a - 0.55, b + 0.05) - 0.15) - 0.05, z - 0.12)), RUST, 0.75, 0.16);
  else if (what === 'a torn-out bar') put((a, b, z) => mx(ab(b - 0.1 * Math.sin(a * 3)) - 0.04, ab(a) - 0.6, z - 0.08), IRON, 0.7, 0.1);
  else if (what === 'a bowl kicked over') put((a, b, z) => mx(ab(Math.hypot(a, b, z - 0.1) - 0.16) - 0.03, a - 0.05, -z), WOOD, 0.3, 0.3);
  else if (what === 'his pallet') put((a, b, z) => mx(ab(a) - 0.62 - 0.08 * noise(b * 9, 1, s), ab(b) - 0.4 - 0.08 * noise(a * 9, 2, s), z - 0.09 - 0.05 * noise(a * 6, b * 6, s)), (a, b) => (a > 0.1 && noise(a * 5, b * 5, s) > 0.3 ? RAG : WOOD), 0.75, 0.18);
  else if (what === "the cult's candles") {
    put((a, b, z) => { let q = 9; for (let i = 0; i < 4; i++) q = mn(q, mx(oct(a - (h2(i, s) - 0.5) * 0.5, b - (h2(i, s, 1) - 0.5) * 0.5, 0.05), z - 0.12 - h2(i, s, 2) * 0.22)); return q; }, BONE, 0.4, 0.4, 0, true);
    A.lamp(X, Y, G + 0.42, 2.4, 0.6);
  }
}

// --- ways through ---
/** A frame of iron over a door's way, one tile or three broad. */
const HOLE = 0.47;
function doorway(alongX: boolean, X: number, Y: number): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(y - Y, x - X, z));
  const B = (v0: number, v1: number, z0: number, z1: number): number[] => (alongX ? [X + v0, Y - 0.5, z0, X + v1, Y + 0.5, z1] : [X - 0.5, Y + v0, z0, X + 0.5, Y + v1, z1]);
  for (const s of [-1, 1]) A.add({ f: L((v, w, z) => mn(mx(ab(v - s * 0.62) - 0.15, ab(w) - 0.4, z - 1.9), mx(rivet(z, v - s * 0.56, 0.25) - 0.028, ab(w) - 0.42, z - 1.85))), m: IRON, stand: true, d: X + Y + s * 0.6, box: s < 0 ? B(-0.8, -HOLE, 0, 1.96) : B(HOLE, 0.8, 0, 1.96) });
  A.add({ f: L((v, w, z) => mn(mx(ab(v) - 0.78, ab(w) - 0.42, ab(z - 1.92) - 0.14), mx(rivet(v, z - 1.92, 0.25) - 0.028, ab(w) - 0.44))), m: IRON, stand: true, d: X + Y + 0.3, box: B(-0.8, 0.8, 1.74, 2.08) });
}
/** Its leaf: a cell's door, bars and a plate, `open` 0 to 1. */
function leaf(alongX: boolean, X: number, Y: number, open: number): Parameters<typeof A.add>[0][] {
  const an = open * 1.42, ca = Math.cos(an), sa = Math.sin(an);
  const to = (x: number, y: number): [number, number] => { const v = (alongX ? x - X : y - Y) + HOLE, w = -(alongX ? y - Y : x - X); return [v * ca + w * sa - HOLE, -v * sa + w * ca]; };
  const f: F3 = (x, y, z) => { const [v, w] = to(x, y); return mn(mx(ab(((v + HOLE) / 0.188 + 40) % 1 - 0.5) * 0.188 - 0.026, ab(w) - 0.035, ab(v) - HOLE), mx(ab(ab(v) - HOLE + 0.04) - 0.045, ab(w) - 0.05), mx(ab(v) - HOLE, ab(w) - 0.05, mn(ab(z - 0.07), ab(z - 1.2), ab(z - 1.71)) - 0.04), mx(ab(v) - HOLE, ab(w) - 0.045, ab(z - 0.72) - 0.17), mx(z - 1.75, 0.02 - z) + 99) || 0; };
  const g: F3 = (x, y, z) => mx(f(x, y, z), z - 1.75, 0.02 - z);
  return [{ f: g, m: (x, y, z) => (ab(z - 0.72) < 0.175 ? RUST : IRON), stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 1.78] }];
}
/** A SEALED DOOR'S LEAF: a slab of pale stone bound in iron, the rune of the word it wants standing out of it, as large as it goes. */
function sealed(alongX: boolean, X: number, Y: number, open: number, word: keyof typeof GLYPH): Parameters<typeof A.add>[0][] {
  const g = GLYPH[word], n = g[0].length, m = g.length, c = 0.092, an = open * 1.42, ca = Math.cos(an), sa = Math.sin(an);
  const to = (x: number, y: number): [number, number] => { const v = (alongX ? x - X : y - Y) + HOLE, w = alongX ? y - Y : x - X; return [v * ca - w * sa - HOLE, v * sa + w * ca]; };
  const rune = (v0: number, z: number): boolean => { const v = alongX ? v0 : -v0, a = Math.floor(v / c + n / 2), b = Math.floor((1.0 - z) / c + m / 2); return a >= 0 && b >= 0 && a < n && b < m && g[b][a] !== '.'; };
  return [{ f: (x, y, z) => { const [v, w] = to(x, y); return mx(ab(v) - HOLE, ab(w) - (rune(v, z) ? 0.13 : 0.07), z - 1.75, 0.02 - z) * 0.8; }, m: (x, y, z) => { const [v, w] = to(x, y); return rune(v, z) && ab(w) > 0.05 ? BONE : ab(v) > 0.4 || mn(ab(z - 0.08), ab(z - 1.69)) < 0.06 ? IRON : STONE; }, stand: true, d: X + Y - 0.7 * open - 0.05, box: [X - 1.1, Y - 1.1, 0, X + 0.6, Y + 0.6, 1.78] }];
}
/** THE CHAINED ONE'S GATE: two iron towers bound in his chains, a beam between them with the winch that lifts it, great rings; seen from the side of it that faces the eye. */
function bossGate(alongX: boolean, X: number, Y: number): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
  const B = (v0: number, w0: number, z0: number, v1: number, w1: number, z1: number): number[] => (alongX ? [X + v0, Y + w0, z0, X + v1, Y + w1, z1] : [X + w0, Y - v1, z0, X + w1, Y - v0, z1]);
  const put = (f: F3, m: A.Obj['m'], b: [number, number, number, number, number, number], d: number, lampSafe = false): void => { A.add({ f: L(f), m: typeof m === 'number' ? m : L(m), box: B(...b), stand: true, d: X + Y + d, lampSafe }); };
  for (const s of [-1, 1]) {
    const v0 = s * 1.86, d = alongX ? v0 : -v0, top = 2.86;
    put((v, w, z) => { const b = v - v0; let q = mn(mx(ab(w) - 0.32, ab(b) - 0.32, z - top, (ab(w) + ab(b)) * 0.7071 - 0.39), mx(ab(w) - 0.4, ab(b) - 0.4, z - 0.25), mx(ab(w) - 0.42 + mx(0, top - z) * 0.5, ab(b) - 0.42 + mx(0, top - z) * 0.5, ab(z - top) - 0.13)); for (const zb of [0.75, 1.55, 2.35]) q = mn(q, mx(ab(w) - 0.35, ab(b) - 0.35, ab(z - zb) - 0.065, (ab(w) + ab(b)) * 0.7071 - 0.425), mx(rivet(b, z - zb, 0.25) - 0.028, ab(w) - 0.375, ab(b) - 0.28)); return q; }, IRON, [v0 - 0.44, -0.44, 0, v0 + 0.44, 0.44, top + 0.16], d);
    // (its spikes, bent outward)
    put((v, w, z) => { let q = 9; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; q = mn(q, capsule(v - v0, w, z, [Math.cos(a) * 0.27, Math.sin(a) * 0.27, top + 0.05], [Math.cos(a) * 0.4, Math.sin(a) * 0.4, top + 0.65], 0.055, 0.01)); } return q; }, IRON, [v0 - 0.5, -0.5, top + 0.05, v0 + 0.5, 0.5, top + 0.66], d);
    // (a shackle on each that could hold a waist, on three links)
    put((v, w, z) => mn(chain(v, w, z, [v0, 0.43, 1.95], [v0, 0.43, 1.45], 0.07), mx(ab(Math.hypot(v - v0, z - 1.22) - 0.21) - 0.05, ab(w - 0.43) - 0.065)), RUST, [v0 - 0.28, 0.34, 0.94, v0 + 0.28, 0.52, 1.95], d + 0.3);
    put((v, w, z) => mn(capsule(v, w, z, [v0, 0.3, 2.05], [v0, 0.72, 2.15], 0.035, 0.035), bowl((v - v0) / 0.85, (w - 0.72) / 0.85, (z - 2.3) / 0.85) * 0.8), (v, w, z) => (z > 2.3 && Math.hypot(v - v0, w - 0.72) < 0.18 ? HOT : IRON), [v0 - 0.27, 0.3, 1.98, v0 + 0.27, 1.0, 2.52], d + 0.5, true);
    const L0 = s * 2.0;
    burn(alongX ? X + L0 : X + 1.0, alongX ? Y + 1.0 : Y - L0, 3.75, 7.5, 1.9, 4.5, 2.52, alongX ? X + v0 : X + 0.72, alongX ? Y + 0.72 : Y - v0);
  }
  put((v, w, z) => mn(mx(ab(v) - 1.6, ab(w) - 0.2, ab(z - 2.54) - 0.16), mx(rivet(v, z - 2.54, 0.25) - 0.028, ab(w) - 0.225, ab(v) - 1.5), mx(oct(w, z - 2.85, 0.14), ab(v) - 1.4)), (v, w, z) => (z > 2.71 ? RUST : IRON), [-1.6, -0.24, 2.36, 1.6, 0.24, 3.02], 0.25);
  // (and over the beam, so that it is known from afar whose it is: the cage he wore on his face)
  put((v, w, z0) => { const Q = 0.66, a = ab(v) / Q, h = (z0 - 3.3) / Q, W0 = w / Q, R = 0.52 - mx(0, -h) * 0.28, q = Math.hypot(a, W0); return mn(mx(ab(q - R) - 0.05, mn(ab(h - 0.42), ab(h), ab(h + 0.4)) - 0.055), mx(ab(q - R) - 0.045, ab((((Math.atan2(W0, v) / 6.2832) * 8 + 80) % 1) - 0.5) * 0.785 * q - 0.045, ab(h) - 0.45)) * 0.85 * Q; }, IRON, [-0.4, -0.4, 2.96, 0.4, 0.4, 3.63], 0.36);
}
/** Its portcullis, raised so far (0 down, 1 up under the beam: its teeth still seen). */
function portcullis(alongX: boolean, X: number, Y: number, open: number, high: number): Parameters<typeof A.add>[0][] {
  const g = open * (high - 0.4);
  const f = (v: number, w: number, z0: number): number => {
    const z = z0 - g, u = ab(((v / 0.3 + 40.5) % 1) - 0.5) * 0.3, h = ab((((z - 0.3) / 0.45 + 40.5) % 1) - 0.5) * 0.45;
    return mx(mn(mx(u - 0.032, ab(w) - 0.035, 0.02 - z), mx(h - 0.028, ab(w) - 0.028, 0.2 - z), mx(u - 0.055 + mx(0, 0.17 - z) * 0.35, ab(w) - 0.055, z - 0.18, -z)), z0 - high, 0.02 - z0, ab(v) - 1.5);
  };
  return [{ f: alongX ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(-(y - Y), x - X, z), m: IRON, stand: true, d: X + Y, box: alongX ? [X - 1.5, Y - 0.12, 0, X + 1.5, Y + 0.12, high] : [X - 0.12, Y - 1.5, 0, X + 0.12, Y + 1.5, high] }];
}
/** The frame of a lesser gate three tiles broad: two posts, a beam. */
function gateFrame(alongX: boolean, X: number, Y: number): void {
  const L = (g: F3): F3 => (alongX ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
  const B = (v0: number, v1: number, z0: number, z1: number): number[] => (alongX ? [X + v0, Y - 0.45, z0, X + v1, Y + 0.45, z1] : [X - 0.45, Y - v1, z0, X + 0.45, Y - v0, z1]);
  for (const s of [-1, 1]) A.add({ f: L((v, w, z) => mn(mx(ab(v - s * 1.68) - 0.18, ab(w) - 0.34, z - 2.3), mx(rivet(z, v - s * 1.68, 0.25) - 0.028, ab(w) - 0.36, z - 2.25), mx(ab(v - s * 1.68) - 0.22, ab(w) - 0.38, mn(ab(z - 0.1), ab(z - 1.4)) - 0.08))), m: IRON, stand: true, d: X + Y + (alongX ? s : -s) * 1.8, box: s < 0 ? B(-2.12, -1.44, 0, 2.34) : B(1.44, 2.12, 0, 2.34) });
  A.add({ f: L((v, w, z) => mn(mx(ab(v) - 1.95, ab(w) - 0.26, ab(z - 2.2) - 0.12), mx(rivet(v, z - 2.2, 0.25) - 0.028, ab(w) - 0.28, ab(v) - 1.9))), m: IRON, stand: true, d: X + Y + 0.25, box: B(-2.1, 2.1, 2.06, 2.36) });
}

// --- what moves ---
export type Mover = { kind: string; i: number; steps: (Parameters<typeof A.add>[0][] | null)[]; well?: Parameters<typeof A.withWell>[0]; x: number; y: number };
function chestOf(X: number, Y: number, G: number, open: boolean): Parameters<typeof A.add>[0][] {
  // (the jailers' strongbox: iron, bound in rust)
  const f = (a: number, b: number, z: number): number => mn(mx(box(a, b, z, 0, 0, 0.24, 0.44, 0.29, 0.24), open ? -mx(ab(a) - 0.36, ab(b) - 0.21, 0.12 - z) : -9), open ? box(a, b, z, 0, -0.33, 0.68, 0.45, 0.07, 0.25) : mx(ab(a) - 0.46, ab(b) - 0.31, 0.46 - z, z - 0.7 + ab(b) * 0.35), open ? 9 : mx(ab(a) - 0.1, ab(b - 0.31) - 0.05, ab(z - 0.42) - 0.12));
  return [{ f: (x, y, z) => f(x - X, y - Y, z - G), m: (x, y, z) => (ab(ab(x - X) - 0.3) < 0.055 || (ab(x - X) < 0.1 && y - Y > 0.28) || ab(z - G - 0.46) < 0.03 ? BONE : WOOD), stand: true, d: X + Y, box: [X - 0.55, Y - 0.6, G, X + 0.55, Y + 0.45, G + 1.0] }];
}
function caskOf(X: number, Y: number, G: number, barrel: boolean, broken: boolean): Parameters<typeof A.add>[0][] {
  const s = Math.round(X * 31 + Y * 17), b0 = [X - 0.45, Y - 0.45, G, X + 0.45, Y + 0.45, G + 0.95];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - (barrel ? 0.22 : 0.07), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - G - 0.05 - 0.05 * h2(i, s, 4) - a * 0.2)); } return q * 0.9; }, m: barrel ? WOOD : RUST, stand: false, d: X + Y, box: b0 }];
  if (barrel) return [{ f: (x, y, z0) => { const z = z0 - G; return mx(oct(x - X, y - Y, 0.29 + 0.07 * (1 - ((z - 0.4) / 0.4) ** 2)), z - 0.8, -z, -mx(oct(x - X, y - Y, 0.27), 0.74 - z)) * 0.85; }, m: (_x, _y, z) => (ab(z - G - 0.2) < 0.045 || ab(z - G - 0.62) < 0.045 ? IRON : WOOD), stand: true, d: X + Y, box: b0 }];
  return [{ f: (x, y, z0) => { const z = z0 - G, r = z < 0.34 ? 0.16 + 0.36 * z : z < 0.56 ? 0.28 - (z - 0.34) * 0.72 : 0.12 + (z > 0.62 ? 0.05 : 0); return mx(oct(x - X, y - Y, r), z - 0.7, -z) * 0.75; }, m: RUST, stand: true, d: X + Y, box: b0 }];
}

// --- the furnace's own room, the way out ---
/** THE FURNACE'S MOUTH in its wall: an iron face as wide as three men (today's own opening), its throat full of coals behind thin bars; its fire falls into the room. */
function mouth(face: 'x' | 'y', p: number, a: number): void {
  const T = A.onFace(face, p), c = a + 1.5, put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): void => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  const hole = (u: number, z: number, r: number): number => mx(ab(u - c) - 1.15 + r, 0.22 + r - z, z > 1.05 ? Math.hypot((u - c), (z - 1.05) * 1.1) - 1.15 + r : -1);
  A.carve(T((u, w, z) => mx(hole(u, z, 0), -w - 0.9)), A.faceBox(face, p, c - 1.3, -0.95, 0.15, c + 1.3, 0.3, 2.4));
  put((u, w, z) => mn(mx(ab(u - c) - 1.6, z - 2.5 + ab(u - c) * 0.28, w - 0.14, -w - 0.1, -hole(u, z, 0)), mx(hole(u, z, -0.13), -hole(u, z, 0), w - 0.22, -w), mx(rivet(z, ab(u - c) - 1.5, 0.25) - 0.028, w - 0.165, -w, z - 1.95), mx(ab(u - c) - 1.64, ab(w - 0.16) - 0.18, z - 0.15)), IRON, c - 1.66, 0, 0, c + 1.66, 0.36, 2.51);
  put((u, w, z) => mx(ab(Math.hypot(u - c, mx(0, z - 1.05) * 1.1) - 1.37) - 0.035, ab(w - 0.155) - 0.035, 0.3 - z), RUST, c - 1.45, 0.1, 0.3, c + 1.45, 0.2, 2.4);
  // (its bars, dark before the coals)
  A.add({ f: T((u, w, z) => mx(mn(ab(((u - c) / 0.256 + 40) % 1 - 0.5) * 0.256 - 0.026, mn(ab(z - 0.85), ab(z - 1.5)) - 0.026), ab(w - 0.09) - 0.03, hole(u, z, 0))), m: IRON, v: () => -4.5, box: A.faceBox(face, p, c - 1.15, 0.05, 0.2, c + 1.15, 0.14, 2.15) });
  put((u, w, z) => mx(hole(u, z, 0.02), w + 0.25 + z * 0.3, -w - 0.88), HOT, c - 1.15, -0.9, 0.2, c + 1.15, -0.2, 2.15);
  // (a chimney's pipe on up the wall)
  put((u, w, z) => mn(mx(oct(u - c, w - 0.13, 0.27), 2.2 - z), mx(oct(u - c, w - 0.13, 0.32), mn(ab(z - 2.6), ab(z - 3.4), ab(z - 4.2), ab(z - 5.2), ab(z - 6.2)) - 0.06)), IRON, c - 0.38, 0, 2.15, c + 0.38, 0.5, 7.4);
  const L = (u: number, w: number): [number, number] => (face === 'y' ? [u, p + w] : [p + w, u]);
  // (the furnace's own red on the wall about it; over the floor its light is the coals' amber: nothing red lies where he is fought)
  for (const s of [-0.7, 0.7]) A.lamp(...L(c + s, 0.35), 1.05, 3.6, 1.7, { fall: 2.8, hot: true, dark: true, walls: true });
  A.lamp(...L(c, 1.1), 1.4, 17, 1.75, { fall: 26, dark: true, low: 2.4 });
}
/** THE FORGE CRANK by it: an iron post, a cogged wheel on its side with its handle: `gear` 0 a bare axle, 1 the gear set in; turned by `an`. */
function crankOf(X: number, Y: number, G: number, gear: boolean, an: number): Parameters<typeof A.add>[0][] {
  const q0 = 1.35, E = (f: F3): F3 => (x, y, z) => f(((x - X - (y - Y)) * 0.7071) / q0, ((x - X + y - Y) * 0.7071) / q0, (z - G) / q0) * q0;
  const box0 = [X - 0.95, Y - 0.95, G, X + 0.95, Y + 0.95, G + 2.2], d = X + Y + 0.6;
  const out: Parameters<typeof A.add>[0][] = [{ f: E((u, w, z) => mn(taper(u, w, z, 0, 0.95, 0.3, 0.2, 0.62), mx(ab(u) - 0.38, ab(w) - 0.28, z - 0.14), mx(oct(u, z - 0.95, 0.1), ab(w - 0.12) - 0.3))), m: IRON, stand: true, d, box: box0 }];
  if (gear) out.push({ f: E((u, w, z) => { const h = z - 0.95, q = Math.hypot(u, h), t = Math.atan2(h, u) + an, tooth = ab((((t / 6.2832) * 10 + 100.5) % 1) - 0.5) < 0.25 ? 0.09 : 0, sp = ab((((t / 6.2832) * 5 + 50.5) % 1) - 0.5) * 1.2566 * q, hx = Math.cos(-an) * 0.34, hz = Math.sin(-an) * 0.34; return mn(mx(ab(q - 0.36) - 0.08 - tooth, ab(w - 0.36) - 0.06), mx(sp - 0.045, q - 0.36, ab(w - 0.36) - 0.045), mx(Math.hypot(u - hx, h - hz) - 0.06, ab(w - 0.5) - 0.14)) * 0.8; }), m: (x, y) => ((x - X + y - Y) * 0.7071 > 0.42 * q0 ? WOOD : BONE), stand: true, d: d + 0.01, box: box0 });
  return out;
}
/** A lever in its iron box: up, or thrown down. */
function leverOf(X: number, Y: number, G: number, down: boolean): Parameters<typeof A.add>[0][] {
  const s = down ? 1 : -1;
  return [{ f: (x, y, z0) => { const a = x - X, b = y - Y, z = z0 - G, u = (a - b) * 0.7071, w = (a + b) * 0.7071; return mn(mx(ab(a) - 0.36, ab(b) - 0.36, z - 0.42, -mx(ab(u) - 0.3, ab(w) - 0.06, 0.2 - z)), mx(ab(a) - 0.42, ab(b) - 0.42, z - 0.1), capsule(u, w, z, [0, 0, 0.25], [s * 0.42, 0, 1.02], 0.055, 0.045), Math.hypot(u - s * 0.44, w, z - 1.06) - 0.12); }, m: (x, y, z) => (z - G > 0.94 ? HOTLESS : IRON), stand: true, d: X + Y, box: [X - 0.6, Y - 0.6, G, X + 0.6, Y + 0.6, G + 1.25] }];
}
const HOTLESS = RUST;
/** The same thing, so many times as large, about the place it stands on. */
function sized(N: number, X: number, Y: number, G: number, L: Parameters<typeof A.add>[0][]): Parameters<typeof A.add>[0][] {
  const at = (q: number, i: number): number => { const o = [X, Y, G][i % 3]; return o + (q - o) * N; };
  return L.map((o) => ({ ...o, f: (x, y, z) => o.f(X + (x - X) / N, Y + (y - Y) / N, G + (z - G) / N) * N, m: typeof o.m === 'number' ? o.m : (x: number, y: number, z: number) => (o.m as F3)(X + (x - X) / N, Y + (y - Y) / N, G + (z - G) / N), box: o.box.map(at) }));
}
/** THE WAY OUT, in his hall's far wall: two leaves of iron plate, two tiles broad, that go up into the wall; behind them steps down. */
function exitIn(face: 'x' | 'y', p: number, a: number): Mover {
  const T = A.onFace(face, p), c = a + 1;
  A.carve(T((u, w, z) => mx(ab(u - c) - 0.95, -w - 0.97, -z, z - 2.2)), A.faceBox(face, p, c - 1, -1, 0, c + 1, 0.2, 2.2));
  const put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): void => { A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); };
  put((u, w, z) => mn(mx(mx(ab(u - c) - 1.3, z - 2.6), -mx(ab(u - c) - 0.95, z - 2.2), w - 0.24, -w - 0.1), mx(rivet(z, ab(u - c) - 1.12, 0.25) - 0.03, ab(w - 0.24) - 0.03, z - 2.2), mx(rivet(u - c, z - 2.4, 0.25) - 0.03, ab(w - 0.24) - 0.05, ab(u - c) - 1.2)), IRON, c - 1.32, 0, 0, c + 1.32, 0.3, 2.62);
  // (steps behind them, and a light somewhere above the steps: seen only once they are up)
  put((u, w, z) => mx(ab(u - c) - 0.95, w + 0.16, -w - 0.97, z - 0.14 * mx(0, Math.floor((-w - 0.16) / 0.16) + 1)) * 0.6, STONE, c - 0.95, -0.97, 0, c + 0.95, -0.16, 1);
  A.lamp(face === 'y' ? c : p - 0.62, face === 'y' ? p - 0.62 : c, 1.9, 2.4, 1.5, { fall: 2.5, dark: true });
  const leaves = (k: number): Parameters<typeof A.add>[0][] => [{ f: T((u, w, z0) => { const z = z0 - k * 1.95; return mx(mn(mx(ab(u - c) - 0.95, ab(w + 0.1) - 0.07, -z, z - 2.25), mx(ab(ab(u - c) - 0.47) - 0.06, ab(w + 0.04) - 0.07, -z, z - 2.25), mx(ab(u - c) - 0.95, mn(ab(z - 0.35), ab(z - 1.25)) - 0.08, ab(w + 0.03) - 0.07)), -mx(ab(u - c) - 0.02, -w - 0.12), z0 - 2.2); }), m: T((u, _w, z0) => (mn(ab(z0 - k * 1.95 - 0.35), ab(z0 - k * 1.95 - 1.25)) < 0.085 ? RUST : IRON)), box: A.faceBox(face, p, c - 0.96, -0.2, 0, c + 0.96, 0.1, 2.2) }];
  for (const q of leaves(0)) A.add({ ...q, ghost: true });
  return { kind: 'exit', i: 0, x: face === 'y' ? c : p, y: face === 'y' ? p : c, steps: Array.from({ length: 9 }, (_, k) => leaves(k / 8)) };
}

// --- the layings ---
export type Input = { name: string; layout: Layout & Record<string, any>; things: Thing[] };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
export function layIron(q: Input): Laid {
  const L = q.layout, from = L.start as { x: number; y: number }, boss = L.rooms.find((r) => r.kind === 'boss')!;
  A.colours(STUFFS, BASKET, (c) => c, { below: { ramp: FURNACE, mix: [0, 0.74, 0.88] } });
  A.roof(8.8, -3.7);
  live = []; lantern = false; grates = []; coalsAt = []; rivers = []; ways = []; wcell = new Map(); lit = [];
  A.begin(L, SKIN, 2, (i, j, along, line) => {
    // (a near wall over the furnace stands, but for one stretch of some rooms' walls: there a kerb, posts and a chain)
    const r = L.rooms.find((g) => i >= g.x - 1 && i <= g.x + g.w && j >= g.y - 1 && j <= g.y + g.h);
    if (!r || r.kind === 'boss') return 2;
    const down = line < 1000, first = from.x > r.x && from.x < r.x + r.w && from.y > r.y && from.y < r.y + r.h;
    if (!first && (h2(r.id, 5, 81) < 0.5) !== down) return 2;
    const len = down ? r.h : r.w, o = along - (down ? r.y : r.x), mid = len * (0.5 + 0.2 * (h2(r.id, 6, 82) - 0.5));
    return ab(o - mid) < mn(4.6, len * 0.3) ? 0.3 : 2;
  }, (k) => (k >= 10 ? 4 * STOREY + 0.13 : k >= 8 ? 3 * STOREY + 0.13 : k >= 6 ? 2 * STOREY + 0.13 : 2));
  const N = A.W * A.H;
  dist = new Uint8Array(N); gcell = new Int16Array(N); hcell = new Int16Array(N); rcell = new Uint8Array(N); trap = new Uint8Array(N);
  for (const h of L.hazards as any[]) for (let j = 0; j < h.h; j++) for (let i = 0; i < h.w; i++) trap[(h.y + j) * A.W + h.x + i] = h.kind === 'spikes' ? 1 : 2;
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isFloor(i, j)) { let d = 1; for (; d < 4; d++) { let ok = true; for (let b = -d; b <= d && ok; b++) for (let a = -d; a <= d; a++) if (!A.isFloor(i + a, j + b)) { ok = false; break; } if (!ok) break; } dist[j * A.W + i] = d - 1; }
  for (const c of L.channels as any[]) for (const [a, b] of [[c.open0, c.bridge], [c.bridge + 1, c.open1]]) {
    const r: River = c.alongX ? { x0: a, y0: c.row, x1: b, y1: c.row + 2 } : { x0: c.row, y0: a, x1: c.row + 2, y1: b };
    rivers.push(r);
    for (let j = r.y0; j < r.y1; j++) for (let i = r.x0; i < r.x1; i++) rcell[j * A.W + i] = rivers.length;
    // (its light on what is about it: a fire to each four tiles of it)
    const n = mx(1, Math.round((b - a) / 4));
    for (let k = 0; k < n; k++) { const u = a + ((b - a) * (k + 0.5)) / n, h = (b - a) / n / 2, R = c.alongX ? { x0: u - h, y0: r.y0, x1: u + h, y1: r.y1 } : { x0: r.x0, y0: u - h, x1: r.x1, y1: u + h }; A.under({ ...R, f: () => true, at: c.alongX ? [u, c.row + 1.4, -0.7] : [c.row + 1.4, u, -0.7], k: 2.6, r: 6, spill: 2.2 }); }
  }
  const at = (x: number, y: number): number => Math.floor(y) * L.w + Math.floor(x), no = new Uint8Array(L.w * L.h);
  const inRoom = (r: any, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  for (const h of L.hazards as any[]) for (let j = -1; j <= h.h; j++) for (let i = -1; i <= h.w; i++) no[at(h.x + i, h.y + j)] = 1;
  for (const d of L.doors) for (const t of d.way) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) no[t + j * L.w + i] = 1;
  for (const p of [...L.props, L.waypoint, L.start] as any[]) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) no[at(p.x + i, p.y + j)] = 1;
  const free = (i: number, j: number): boolean => { const c = j * L.w + i; return i < L.w && j < L.h && L.walk[c] === 1 && !no[c] && !L.height[c] && !L.stair[c] && !L.cut[c]; };
  // (kept clear on the walls: the way out, the furnace's mouth; and no grate near his gate, whose own fire lights it)
  const X = L.ways.exit, M = L.furnace?.spot, keep: { face: 'x' | 'y'; p: number; a: number; b: number }[] = [];
  if (X) keep.push({ face: X.alongX ? 'y' : 'x', p: X.line + 1, a: X.a - 0.4, b: X.a + 2.4 });
  if (M) keep.push({ face: M.alongX ? 'y' : 'x', p: M.plane, a: M.a - 0.5, b: M.a + 3.5 });
  for (const k of keep) for (let u = Math.floor(k.a) - 1; u < k.b + 1; u++) for (let w = 0; w < 4; w++) no[k.face === 'y' ? (k.p + w) * L.w + u : u * L.w + k.p + w] = 1;
  for (const d of L.doors) if (d.kind === 'bossgate') for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const c = d.way[1] + j * L.w + i; if (c >= 0 && c < no.length) no[c] = 1; }
  A.faces((f, p, a, b) => {
    const n = lit.length;
    lay(f, p, a, b, free, (x, y) => inRoom(boss, x, y));
    bays(f, p, a, b, [...lit.slice(n), ...keep.filter((k) => k.face === f && k.p === p && k.b > a && k.a < b).map((k) => ({ u: (k.a + k.b) / 2, half: (k.b - k.a) / 2 }))]);
    if (f === 'y' ? inRoom(boss, (a + b) / 2, p + 1) : inRoom(boss, p + 1, (a + b) / 2)) {
      // (HIS HALL: baskets high on its far walls, brighter than any: he stands before light)
      const put: Put = (g, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: A.onFace(f, p)(g), m: typeof m === 'number' ? m : A.onFace(f, p)(m), box: A.faceBox(f, p, u0, w0, z0, u1, w1, z1) }); };
      for (let u = a + 2.2, was = -9; u < b - 1.5; u += 0.5) if (u - was > 5.6 && !keep.some((k) => k.face === f && k.p === p && u > k.a - 0.8 && u < k.b + 0.8) && (f === 'y' ? A.wallHeight(Math.floor(u), p - 1) : A.wallHeight(p - 1, Math.floor(u))) > 3.7) { basketOn(put, f, p, u, 2.75, 6, 1.5, 4.2); was = u; }
    }
    for (const l of lit.slice(n)) { const q = Math.floor(l.u); hangs(f, p, l.u, (f === 'y' ? A.wallHeight(q, p - 1) : A.wallHeight(p - 1, q)) + 0.3, Math.round(l.u * 7 + p)); }
  });
  // (where no other light reaches, in the narrow ways above all: a basket on the wall)
  dark.push(...(() => { const o: typeof dark = []; A.faces((f, p, a, b) => { for (let u = a + 1.5; u < b - 1; u += 1) if (!lit.some((l) => l.face === f && l.p === p && ab(l.u - u) < l.half + 1.5) && !keep.some((k) => k.face === f && k.p === p && u > k.a - 1 && u < k.b + 1)) o.push({ face: f, p, u }); }); return o; })());
  furrow(L, from, L.boss as any);
  // (to each tile its nearest grate, whose fire its plates' edges catch)
  near = new Int16Array(N);
  grates.forEach((g, n) => {
    for (let j = Math.floor(g.y0) - 8; j < g.y1 + 8; j++) for (let i = Math.floor(g.x0) - 8; i < g.x1 + 8; i++) {
      if (!A.isFloor(i, j)) continue;
      const far = (q: Grate): number => Math.hypot(mx(0, q.x0 - i - 0.5, i + 0.5 - q.x1), mx(0, q.y0 - j - 0.5, j + 0.5 - q.y1)), c = j * A.W + i;
      if (far(g) < 7.5 && (!near[c] || far(g) < far(grates[near[c] - 1]))) near[c] = n + 1;
    }
  });
  const movers: Mover[] = live;
  if (X) movers.push(exitIn(X.alongX ? 'y' : 'x', X.line + 1, X.a));
  if (M) {
    mouth(M.alongX ? 'y' : 'x', M.plane, M.a);
    // (somebody has left candles by the crank: it must be found)
    const K = L.arena.crank as { x: number; y: number }, near = M.alongX ? { x: K.x + 1.0, y: K.y + 0.25 } : { x: K.x + 0.25, y: K.y + 1.0 };
    thing({ what: "the cult's candles", x: near.x, y: near.y, solid: false }, from);
    A.lamp(K.x + 0.8, K.y + 0.8, 1.7, 2.8, 1.1, { fall: 2, dark: true });
  }
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), X = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Y = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length;
    if (d.kind === 'door' || d.kind === 'worddoor') {
      doorway(d.alongX, X, Y);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 7 }, (_, k) => (d.kind === 'worddoor' ? sealed(d.alongX, X, Y, k / 6, (d as any).word) : leaf(d.alongX, X, Y, k / 6))) });
    } else {
      if (d.kind === 'bossgate') { bossGate(d.alongX, X, Y); for (const s of [-0.9, 0.9]) A.lamp(X + (d.alongX ? s : 0), Y + (d.alongX ? 0 : s), 1.1, 5, 1.7, { fall: 3, hot: true, dark: true }); } else gateFrame(d.alongX, X, Y);
      movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => portcullis(d.alongX, X, Y, k / 8, d.kind === 'bossgate' ? 2.4 : 2.1)) });
    }
  });
  for (const t of q.things) thing(t, from);
  for (const r of L.rooms) if (r !== boss) fires(r, q.things, from);
  dark.forEach(({ face, p, u }) => {
    const x = face === 'y' ? u : p + 0.86, y = face === 'y' ? p + 0.86 : u;
    if ((face === 'y' ? A.wallHeight(Math.floor(u), p - 1) : A.wallHeight(p - 1, Math.floor(u))) < 3.7 || inRoom(boss, x, y) || (L.arena && inRoom(L.arena.room, x, y))) return;
    if (A.lampList().some((l) => l.r > 3 && Math.hypot(l.x - x, l.y - y) < 7.5) || grates.some((g) => Math.hypot(mx(0, g.x0 - x, x - g.x1), mx(0, g.y0 - y, y - g.y1)) < 3)) return;
    // (coals along the wall's foot, as far as it is free there; where it is not, a basket on the wall as ever)
    const open = (q: number): boolean => (face === 'y' ? free(q, p) : free(p, q)), m0 = Math.floor(u);
    let u0 = m0, u1 = m0 + 1;
    if (open(m0)) { while (u0 > m0 - 3 && open(u0 - 1)) u0--; while (u1 < m0 + 4 && open(u1)) u1++; }
    if (open(m0) && u1 - u0 >= 3) { slit(face, p, u0 + 0.2, u1 - 0.2); return; }
    basketOn((g, m, u0, w0, z0, u1, w1, z1) => { A.add({ f: A.onFace(face, p)(g), m: typeof m === 'number' ? m : A.onFace(face, p)(m), box: A.faceBox(face, p, u0, w0, z0, u1, w1, z1) }); }, face, p, u, 2.15, 6.4, 1.6, 4);
  });
  // THE STOKER'S HALL: coals along the foot of both its far walls, but for his furnace door
  if (L.arena) A.faces((face, p, a, b) => {
    if (!(face === 'y' ? inRoom(L.arena.room, (a + b) / 2, p + 0.5) : inRoom(L.arena.room, p + 0.5, (a + b) / 2))) return;
    const open = (q: number): boolean => (face === 'y' ? L.walk[p * L.w + q] : L.walk[q * L.w + p]) === 1 && !keep.some((k) => k.face === face && k.p === p && q + 1 > k.a && q < k.b);
    for (let u = a; u < b; u++) { if (!open(u)) continue; let e = u; while (e < b && open(e)) e++; if (e - u >= 1) slit(face, p, u + 0.15, e - 0.15, 1.6, 10); u = e; }
  });
  dark.length = 0;
  const crown = [boss.x + boss.w / 2 - 1, boss.y + boss.h / 2 - 1, 4.3];
  movers.push(crownOf(crown[0], crown[1], crown[2]));
  posts();
  if (L.waypoint) {
    // (THE WAYPOINT: a plate of iron let into the floor, eight-sided, a groove round it: what glows in it is drawn live, cyan)
    const X = L.waypoint.x as number, Y = L.waypoint.y as number;
    A.add({ f: (x, y, z) => { const o = oct(x - X, y - Y, 0), q = Math.hypot(x - X, y - Y); return mx(o - 1.02 + z * 0.8, z - 0.1 + (q > 0.6 && q < 0.74 ? 0.07 : 0) + (q < 0.2 ? 0.07 : 0)) * 0.8; }, m: IRON, box: [X - 1.1, Y - 1.1, 0, X + 1.1, Y + 1.1, 0.12] });
  }
  for (const p of L.props) {
    const G = A.groundAt(p.x, p.y);
    if (p.i === L.furnace?.crank) { movers.push({ kind: 'crank', i: 0, x: p.x, y: p.y, steps: [crankOf(p.x, p.y, G, false, 0), ...[0, 1, 2, 3, 4, 5].map((n) => crankOf(p.x, p.y, G, true, n * 0.2094))].map((q) => sized(0.95, p.x, p.y, G, q)) }); continue; }
    if (p.kind === 'lever') { movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [leverOf(p.x, p.y, G, false), leverOf(p.x, p.y, G, true)].map((q) => sized(0.8, p.x, p.y, G, q)) }); continue; }
    movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: (p.kind === 'chest' ? [chestOf(p.x, p.y, G, false), chestOf(p.x, p.y, G, true)] : [caskOf(p.x, p.y, G, p.kind === 'barrel', false), caskOf(p.x, p.y, G, p.kind === 'barrel', true)]).map((q) => sized(0.85, p.x, p.y, G, q)) });
  }
  for (const h of L.hazards as any[]) if (h.slot) {
    // (the slot its darts come from: an iron face, its mouth open)
    const q = h.slot, x0 = q.x + 0.5 + q.dx * 0.5, y0 = q.y + 0.5 + q.dy * 0.5, fc: 'x' | 'y' = q.dx ? 'x' : 'y', T = A.onFace(fc, q.dx ? x0 : y0), c = q.dx ? y0 : x0;
    A.add({ f: T((u, w, z) => mn(mx(ab(u - c) - 0.36, ab(z - 1.05) - 0.36, w - 0.12, -w - 0.05, -mx(ab(ab(u - c) - 0.0) - 0.07, ab(z - 1.05) - 0.2, 0.02 - w)), mx(Math.hypot(ab(u - c) - 0.27, ab(z - 1.05) - 0.27) - 0.05, w - 0.17))), m: T((u, _w, z) => (ab(z - 1.05) < 0.2 && ab(u - c) < 0.07 ? STONE : RUST)), box: A.faceBox(fc, q.dx ? x0 : y0, c - 0.4, 0, 0.65, c + 0.4, 0.2, 1.45) });
  }
  A.seal();
  return { movers, more: { crown, hall: [boss.x, boss.y, boss.w, boss.h], arena: L.arena ? [L.arena.room.x, L.arena.room.y, L.arena.room.w, L.arena.room.h] : null, mouth: M ? [M.alongX ? 1 : 0, M.plane, M.a + 1.5] : null,
    gate: L.doors.filter((d) => d.kind === 'bossgate').map((d) => [d.middle.x, d.middle.y, d.alongX ? 1 : 0])[0], grates: grates.map((g) => [g.x0, g.y0, g.x1, g.y1]), walls: lit.map((l) => { const q = Math.floor(l.u); return [l.face === 'x' ? 0 : 1, l.p, l.u, l.half, l.face === 'y' ? A.wallHeight(q, l.p - 1) : A.wallHeight(l.p - 1, q)]; }), rivers: rivers.map((r) => [r.x0, r.y0, r.x1, r.y1]) } };
}
/** THE GREAT FIRE OF HIS HALL: a basket a man could lie in, on a chain that loses itself in the dark above, higher than he is tall: it burns on when the
 *  furnace is dead. (A piece of its own, so that his entrance can be played without it.) */
function crownOf(X: number, Y: number, Z: number): Mover {
  A.lamp(X, Y, Z + 0.5, 14.5, 1.35, { fall: 24, dark: true });
  const k = 1.9, box0 = [X - 0.95, Y - 0.95, Z - 0.8, X + 0.95, Y + 0.95, 8.75];
  const f: F3 = (x, y, z) => {
    const a = x - X, b = y - Y, h = z - Z;
    let q = bowl(a / k, b / k, h / k) * k * 0.92;
    for (const n of [0.4, 2.49, 4.59]) q = mn(q, chain(a, b, h, [Math.cos(n) * 0.5, Math.sin(n) * 0.5, 0.34], [0, 0, 1.4], 0.042));
    q = mn(q, mx(oct(a, b, 0.12), ab(h - 1.45) - 0.08));
    // (its upper links go one after another)
    const up = z - 7.2;
    return mn(q, up > 0 && h2(Math.floor(z / 0.25), 3, 7) < up * 0.7 ? 0.2 : chain(a, b, z, [0, 0, Z + 1.5], [0, 0, 9], 0.075));
  };
  return { kind: 'crown', i: 0, x: X, y: Y, steps: [[{ f, m: (x, y, z) => (z - Z > 0.02 && z - Z < 0.3 && Math.hypot(x - X, y - Y) < 0.42 ? HOT : z - Z > 1.6 ? RUST : IRON), stand: true, lampSafe: true, d: X + Y, box: box0 }]] };
}
/** A column that carries a fire: so close to it, its shadow would take a fourth of the light's round out of the floor. It throws a slim one. */
function slim(x: number, y: number, G: number): void {
  for (const o of A.objsNow()) if (!o.ghost && ab((o.x0 + o.x1) / 2 - x) < 0.12 && ab((o.y0 + o.y1) / 2 - y) < 0.12 && o.x1 - o.x0 < 1.4 && o.y1 - o.y0 < 1.4) o.lampSafe = true;
  A.add({ f: (a, b, z) => mx(Math.hypot(a - x, b - y) - 0.1, z - G - 2.05), m: IRON, ghost: true, stand: true, d: x + y, box: [x - 0.1, y - 0.1, G, x + 0.1, y + 0.1, G + 2.05] });
}
/** A grating laid open: its tiles know it. */
function coalBed(g: Grate): void { coalsAt.push(g); for (let j = Math.floor(g.y0); j < g.y1; j++) for (let i = Math.floor(g.x0); i < g.x1; i++) if (!gcell[j * A.W + i]) hcell[j * A.W + i] = coalsAt.length; }
/** COALS ROUND A COLUMN'S FOOT: a square of grating in the floor, the column stands in the middle of it, lit from there up to its waist; its head is dark. */
function ring(x: number, y: number, k = 1): void {
  const G = A.groundAt(x, y), R = 1.02;
  coalBed({ x0: x - R, y0: y - R, x1: x + R, y1: y + R, alongX: true, s: Math.round(x * 31 + y * 17) });
  slim(x, y, G);
  A.lamp(x, y, G + 0.5, 7, 2.5 * k, { fall: 5, dark: true, low: 1.5 });
  for (const [a, b] of [[0.72, 0], [-0.72, 0], [0, 0.72], [0, -0.72]]) A.lamp(x + a, y + b, G + 0.05, 1.5, 1.6, { fall: 1.4, dark: true, low: 1.7 });
}
/** COALS ALONG A WALL'S FOOT, from u0 to u1: a slit under a grating; the lowest courses burn bright, the wall goes up into the dark. */
function slit(face: 'x' | 'y', p: number, u0: number, u1: number, k = 1, r = 5.4): void {
  const w0 = p + 0.16, w1 = p + 0.92;
  coalBed(face === 'y' ? { x0: u0, y0: w0, x1: u1, y1: w1, alongX: true, s: Math.round(u0 * 7 + p * 3) } : { x0: w0, y0: u0, x1: w1, y1: u1, alongX: false, s: Math.round(u0 * 7 + p * 3) });
  const n = mx(1, Math.round((u1 - u0) / 2));
  for (let q = 0; q < n; q++) { const u = u0 + ((q + 0.5) * (u1 - u0)) / n; A.lamp(face === 'y' ? u : p + 0.54, face === 'y' ? p + 0.54 : u, 0.35, r, 1.25 * k, { fall: 4, dark: true, low: 2.6 }); }
}
/** COALS ROUND THE FEET OF SOME COLUMNS, where no other light reaches. */
function fires(r: { x: number; y: number; w: number; h: number }, things: Thing[], from: { x: number; y: number }): void {
  const first = from.x > r.x && from.x < r.x + r.w && from.y > r.y && from.y < r.y + r.h;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, P = things.filter((t) => t.what === 'pillar' && t.x > r.x && t.y > r.y && t.x < r.x + r.w && t.y < r.y + r.h && !(Math.hypot(from.x - t.x, from.y - t.y) < 7.5 && t.x + t.y > from.x + from.y - 1));
  for (let n = 0; n < (first || r.w * r.h > 330 ? 3 : 2); n++) {
    let best: Thing | null = null, bd = first ? 4.2 : 5.4;
    for (const t of P) {
      let d = 99;
      for (const l of A.lampList()) if (l.r > 3) d = mn(d, Math.hypot(l.x - t.x, l.y - t.y));
      for (const g of grates) d = mn(d, Math.hypot(mx(0, g.x0 - t.x, t.x - g.x1), mx(0, g.y0 - t.y, t.y - g.y1)) + 3);
      d -= Math.hypot(t.x - cx, t.y - cy) * 0.15;
      if (d > bd) (bd = d), (best = t);
    }
    if (!best) return;
    ring(best.x, best.y);
  }
}
/** Where a near wall is down to its kerb: iron posts on it, and a heavy chain from one to the next. */
function posts(): void {
  for (let j = 1; j < A.H - 1; j++) for (let i = 1; i < A.W - 1; i++) {
    if (A.wallHeight(i, j) < 0.29 || A.wallHeight(i, j) > 0.31) continue;
    const x = i + 0.5, y = j + 0.5, alongY = A.isFloor(i - 1, j);
    A.add({ f: (a, b, z) => mn(mx(ab(a - x) - 0.06, ab(b - y) - 0.06, z - 0.8), mx(oct(a - x, b - y, 0.1), ab(z - 0.8) - 0.045)), m: IRON, stand: true, d: x + y, box: [x - 0.12, y - 0.12, 0.25, x + 0.12, y + 0.12, 0.86] });
    const [nx, ny] = alongY ? [i, j + 1] : [i + 1, j], h = A.wallHeight(nx, ny);
    if (h > 0.29 && h < 0.31) { const m = alongY ? [x, y + 0.5, 0.5] : [x + 0.5, y, 0.5]; A.add({ f: (a, b, z) => mn(chain(a, b, z, [x, y, 0.72], m, 0.04), chain(a, b, z, m, alongY ? [x, y + 1, 0.72] : [x + 1, y, 0.72], 0.04)), m: RUST, stand: true, d: x + y + 0.5, box: alongY ? [x - 0.06, y, 0.42, x + 0.06, y + 1, 0.8] : [x, y - 0.06, 0.42, x + 1, y + 0.06, 0.8] }); }
  }
}
