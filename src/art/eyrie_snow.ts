// THE QUEEN'S EYRIE IN SNOW, EARLY (floor 7: godot/scripts/ledge_anew.gd): the same road, the same mountain (ledge_anew.ts, solid/slate.ts), another
// morning. Baked by tools/godot_solid.ts (place `ledge`).
//   THE SUN is low over the clouds, to the left: it comes from there for everything, warm on every edge of rock and snow that looks to it; the shadows are long and blue.
//   THE SNOW lies on the road as a thing with a height (`snowAt`): trodden in the middle down to the rock, deep and clean toward the edges, blown up against the cliff in
//     drifts, footprints in it; and on every broad back of the mountain. Ice hangs where the rock juts out.
//   HER NESTS stand on shelves over the road and under it: great rounds of sticks laid across each other, bones and dark feathers in them, white streaks down the rock below.
//   THE SEA OF CLOUD is ledge_deep.ts's own picture in this morning's colours (`tones`): rose and gold on its tops, blue in its hollows.
import * as A from './solid/world';
import * as G from './solid/land';
import * as SL from './solid/slate';
import * as LD from './ledge_deep';
import { capsule, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { RGB, Skin } from './solid/world';
import * as L from './ledge_anew';
import type { Q } from './ledge_anew';
import { BONE, FEATHER, ROAD, SLATE, SNOW, STONE, WOOD } from './ledge_kit';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
/** The night's road's stuffs, those the morning touches in its colours: blue in the shade, rose and then gold in the light. */
export const RAMPS: RGB[][] = L.RAMPS.slice();
RAMPS[ROAD] = [[22, 25, 50], [33, 38, 68], [47, 53, 88], [66, 72, 108], [84, 86, 122], [114, 101, 118], [138, 119, 126], [168, 142, 134], [214, 184, 160]];
RAMPS[SLATE] = [[18, 23, 48], [28, 35, 66], [40, 50, 86], [56, 68, 108], [80, 94, 134], [140, 114, 126], [186, 144, 130], [228, 182, 144], [252, 224, 178]];
RAMPS[SNOW] = [[48, 64, 108], [64, 84, 132], [84, 108, 158], [106, 132, 182], [138, 160, 204], [180, 176, 210], [214, 204, 220], [240, 228, 228], [255, 248, 238]];
RAMPS[STONE] = [[24, 27, 52], [36, 41, 70], [52, 58, 92], [72, 80, 114], [98, 106, 140], [156, 132, 138], [198, 162, 146], [234, 196, 160], [254, 232, 194]];
RAMPS[WOOD] = [[26, 25, 50], [40, 37, 66], [58, 52, 80], [80, 70, 92], [106, 88, 100], [154, 112, 94], [196, 146, 106], [230, 186, 132], [252, 224, 174]];
RAMPS[BONE] = [[52, 52, 90], [74, 76, 118], [100, 104, 144], [130, 134, 168], [160, 162, 190], [212, 190, 180], [238, 216, 190], [252, 236, 208], [255, 250, 232]];
RAMPS[FEATHER] = [[14, 14, 36], [22, 22, 48], [31, 31, 62], [42, 43, 78], [56, 58, 96], [86, 72, 98], [122, 98, 112], [168, 136, 132], [220, 188, 164]];
// (the slate far down under the road, dark and blue: the morning has not come there)
RAMPS[11] = [[14, 20, 50], [20, 31, 70], [28, 44, 90], [40, 59, 112], [58, 80, 136], [92, 102, 146], [130, 128, 160], [172, 160, 172], [206, 194, 190]];

// --- the snow ---
/** How deep it lies at a spot of the road or beside it (0 and less: the rock is bare), by twenty-fourths of a tile. */
const F = 24, tiles = new Map<number, Float32Array>();
const near2 = (x: number, y: number, a: number, b: number): number => hy(x - a, y - b);
const s01 = (t: number): number => { const u = mx(0, mn(1, t)); return u * u * (3 - 2 * u); };
/** How far the cliff's foot is from a spot, and how far the drop: by quarters of a tile. */
let toCliff = new Float32Array(0), toDrop = new Float32Array(0), gw = 0, gh = 0;
function measure(): void {
  gw = A.W * 4; gh = A.H * 4;
  const N = gw * gh; toCliff = new Float32Array(N).fill(99); toDrop = new Float32Array(N).fill(99);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = (i + 0.5) / 4, y = (j + 0.5) / 4, q = G.fromFloor(x, y); if (q > 1.1 && q < 5) (L.overDrop(x, y) ? toDrop : toCliff)[j * gw + i] = 0; } // (a tile past the edge: a lone thing on the road is no side of it)
  for (const D of [toCliff, toDrop]) for (const [from, to, by] of [[gw + 1, N - gw - 1, 1], [N - gw - 2, gw, -1]]) for (let c = from; c !== to; c += by) D[c] = mn(D[c], D[c - by] + 0.25, D[c - gw * by] + 0.25, D[c - gw * by - 1] + 0.354, D[c - gw * by + 1] + 0.354);
  for (const D of [toCliff, toDrop]) for (let c = 0; c < N; c++) D[c] = mx(0, D[c] - 1.1);
  // (the road's edge is a stair of tiles: what lies along it is not)
  for (const D of [toCliff, toDrop]) for (let n = 0; n < 4; n++) for (const w of [1, gw]) { const T = D.slice(); for (let c = 3 * gw; c < N - 3 * gw; c++) if (T[c] < 12) D[c] = (T[c - 3 * w] + T[c - 2 * w] + T[c - w] + T[c] + T[c + w] + T[c + 2 * w] + T[c + 3 * w]) / 7; }
}
function at(D: Float32Array, x: number, y: number): number {
  const u = mx(0, mn(gw - 2, x * 4 - 0.5)), v = mx(0, mn(gh - 2, y * 4 - 0.5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, c = j * gw + i;
  return (D[c] * (1 - a) + D[c + 1] * a) * (1 - b) + (D[c + gw] * (1 - a) + D[c + gw + 1] * a) * b;
}
/** Boots' prints: [x, y, the way they go: cos, sin, which foot]. */
let prints = new Map<number, number[][]>();
function raw(x: number, y: number): number {
  const l = G.floorLine(x, y);
  if (l > 1.9) return -1;
  // trodden through to the rock along the middle of the road, a band with a frayed edge; toward both sides deep
  const c = at(toCliff, x, y), o = at(toDrop, x, y), n = noise(x * 0.23, y * 0.23, 601), m = noise(x * 0.61, y * 0.61, 602), mid = ab(o - c) / 2, bare = 0.95 + n * 1.1 + (m - 0.5) * 0.9, deep = s01((mid - bare) / 1.1), wind = noise((x + y) * 0.42, (x - y) * 1.1, 603);
  // (rags of it still lie on the rock, more toward its sides)
  const f = noise(x * 1.5, y * 1.5, 606);
  let h = -0.06 - 0.2 * s01((1 - mid / bare) * 2.2) + 0.22 * deep + deep * (wind - 0.4) * 0.12;
  h = mx(h, mn(0.035, 0.3 * s01((mid / bare - 0.25) * 1.8) * s01((f - 0.56) * 4) - 0.2));
  // the drifts against the cliff: long waves of it, high here, hardly any there
  const k = 0.25 + 1.15 * s01((noise((x - y) * 0.16 + 5, (x + y) * 0.12, 604) - 0.28) * 1.9);
  h += (k * 0.75 * Math.exp(-mx(0, c - 0.1) / (0.35 + 0.4 * k)) + (o > c ? mx(0, l) * 0.35 * k : 0)) * s01((o - 0.4) / 1.6);
  // a lip of it over the drop, its edge round
  // (soft, and nowhere the same: it hangs out here, has come down there in a piece, and thins out)
  if (o < 1) {
    const u = x - y, a = noise(u * 0.55, 3, 605), b = noise(u * 1.7 + 4, y * 0.3, 607), c1 = noise(x * 4.1, y * 4.1, 608), gone = s01((noise(u * 0.8 + 9, 5, 609) - 0.62) * 4);
    // (the top goes over into its front in one round, no fold)
    const p = h + 0.1 * s01(1 - o), q = (0.02 + 0.26 * (a - 0.35) + 0.16 * (b - 0.5) + 0.09 * (c1 - 0.5) - 0.34 * gone - l) * 0.62 + 0.9 * s01((o - 0.45) / 0.55), k = 0.16, e = mx(k - ab(p - q), 0) / k;
    h = mn(p, q) - e * e * k * 0.25;
  }
  // where it is thin it crumbles: lumps and gaps of every size, and no rim
  if (h > -0.12 && h < 0.13) { const t = 1 - ab(h) / 0.13; h += t * ((noise(x * 3.7, y * 3.7, 612) - 0.5) * 0.13 + (noise(x * 8.3, y * 8.3, 613) - 0.5) * 0.1); }
  // THE PRINTS, right through it where it is thin: boots, and the three toes and the spur of a great bird
  for (const p of prints.get(Math.floor(y * 2) * 8192 + Math.floor(x * 2)) ?? []) {
    const u = (x - p[0]) * p[2] + (y - p[1]) * p[3], w = -(x - p[0]) * p[3] + (y - p[1]) * p[2];
    if (p[4]) {
      let e = 9;
      for (const [q, k] of [[0, 0.24], [0.6, 0.21], [-0.6, 0.21], [3.14, 0.11]]) { const a = u * Math.cos(q) + w * Math.sin(q), b = -u * Math.sin(q) + w * Math.cos(q); e = mn(e, mx(-a, a - k, 0) + ab(b) - 0.012 - 0.022 * (1 - a / k)); }
      if (e < 0.03) h -= 0.09 * s01(1 - e / 0.03);
      continue;
    }
    const e = hy(u / 0.17, w / (u > 0 ? 0.085 : 0.07));
    if (e < 1.25) h -= 0.11 * s01((1.25 - e) * 3); else if (e < 1.7 && h > 0.05) h += 0.018 * s01((1.7 - e) * 4);
  }
  return h;
}
export function snowAt(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), key = j * 4096 + i;
  let T = tiles.get(key);
  if (!T) { T = new Float32Array((F + 1) * (F + 1)); for (let b = 0; b <= F; b++) for (let a = 0; a <= F; a++) T[b * (F + 1) + a] = raw(i + a / F, j + b / F); tiles.set(key, T); }
  const u = (x - i) * F, v = (y - j) * F, a = mn(F - 1, Math.floor(u)), b = mn(F - 1, Math.floor(v)), p = u - a, q = v - b, c = b * (F + 1) + a;
  return (T[c] * (1 - p) + T[c + 1] * p) * (1 - q) + (T[c + F + 1] * (1 - p) + T[c + F + 2] * p) * q;
}
const x0 = (i: number, t: number): number => i * 7.3 + t;
/** Prints of boots along the way and off it to the edge, where somebody stood and looked. */
function walkers(q: Q): void {
  prints = new Map();
  const put = (x: number, y: number, a: number, claw = 0): void => { const p = [x, y, Math.cos(a), Math.sin(a), claw]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (Math.floor(y * 2) + j) * 8192 + Math.floor(x * 2) + i; (prints.get(k) ?? prints.set(k, []).get(k)!).push(p); } };
  const trail = (P: number[][], off: number, s: number, claw = 0): void => {
    const step = claw ? 0.5 : 0.62, wide = claw ? 0.1 : 0.13;
    let left = 0, foot = 1;
    for (let i = 1; i < P.length; i++) {
      const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = hy(dx, dy) || 1, a = Math.atan2(dy, dx);
      for (; left < l; left += step) { const t = left / l, sway = off + 0.35 * Math.sin((i + t) * 0.9 + s), j = Math.round(x0(i, t) * 97); foot = -foot; put(P[i - 1][0] + dx * t - (dy / l) * (sway + foot * wide) + (h2(j, s, 614) - 0.5) * 0.12, P[i - 1][1] + dy * t + (dx / l) * (sway + foot * wide) + (h2(j, s, 615) - 0.5) * 0.12, a + (h2(j, s, 616) - 0.5) * 0.35, claw); }
      left -= l;
    }
  };
  const M = q.way.filter((_, i) => i % 5 === 0);
  // (a bird's go across the road from one side to the other, a few steps and she is off)
  for (let i = 3; i < M.length - 3; i += 3) { const [x, y] = M[i], r = h2(i, 9, 617), t = r * 6.283, far = 2.6; trail(Array.from({ length: 6 }, (_, k) => [x + Math.cos(t) * (k * 0.7 - far) + 0.1 * k * k * Math.sin(t) * 0.5, y + Math.sin(t) * (k * 0.7 - far) - 0.1 * k * k * Math.cos(t) * 0.5]), 0, i, 1); }
  for (let i = 0; i < M.length - 4; i++) {
    const r = h2(i, 7, 611);
    if (i % 5 === 0) trail(M.slice(i, i + 5), (2.1 + 1.5 * r) * (i % 2 ? 1 : -1), i);
    if (i % 4 === 2) { const [x, y] = M[i], s = r < 0.5 ? 1 : -1, P = Array.from({ length: 7 }, (_, k) => [x + k * 0.62 + s * 0.12 * k * k * 0.3, y + k * 0.62 - s * 0.12 * k * k * 0.3]); trail(P, 0, i); }
  }
}

// --- the land ---
/** The shelves her nests stand on: [x, y, how high, half as wide, a number]. */
type Nest = [number, number, number, number, number];
let nests: Nest[] = [];
const near: F3 = (x, y, z) => {
  let d = L.rock(x, y, z);
  for (const n of nests) if (ab(x - n[0]) < n[3] * 3.05 && ab(y - n[1]) < n[3] * 3.05) { const e = L.shelf(n, x, y, z); if (e < d) d = e; }
  if (z < 1.9 && d > 0) { const h = snowAt(x, y); if (h > 0) d = mn(d, mx((z - h) * 0.55, -0.05 - z)); }
  return d;
};
/** White streaks down the rock under a nest: how white at a point (0: none). */
function streak(x: number, y: number, z: number): boolean {
  for (const [X, Y, Z, R, s] of nests) {
    const u = ((x - X) - (y - Y)) * 0.7071, w = ((x - X) + (y - Y)) * 0.7071;
    if (ab(u) > R * 1.05 || z > Z + 0.05 || w < -0.4 * R || w > R * 3.2) continue;
    const k = Math.floor(u / 0.14 + 60), f = ab(u / 0.14 + 60 - k - 0.5) * 2, r = h2(k, s, 631), long = (0.35 + 2.4 * r * r) * (1 - 0.6 * ab(u) / R);
    if (r > 0.3 && Z - z < long && f < 1 - 0.55 * ((Z - z) / long)) return true;
  }
  return false;
}

// --- how it is worked ---
function floorSkin(x: number, y: number): void {
  L.roadSkin(x, y);
  if (S.m === SNOW) { S.m = ROAD; S.v = 0; }
  // (what has crumbled off it: crumbs and single flakes on the rock, thick at its edge and then fewer; trodden wet beside it)
  const h = snowAt(x, y);
  if (h > -0.13) { const t = 1 + h / 0.13, a = noise(x * 6.7, y * 6.7, 618), b = noise(x * 13, y * 13, 619); if (a + t * 0.34 > 1.0 || b + t * 0.34 > 1.08) { S.m = SNOW; S.v = a > 0.72 ? 0 : -0.6; } else if (t > 0.72) S.v -= 0.5; }
}
function stoneSkin(x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what === 4 || what === 1) {
    const h = z < 1.9 ? snowAt(x, y) : -1;
    if (h > 0 && ab(z - h) < 0.03) {
      // (clean where it is deep; where feet have packed it a little darker; a crust's soft lines from the wind, few)
      S.m = SNOW;
      S.v = h < 0.045 ? -1.1 : h < 0.12 ? -0.55 : 0.1;
      return;
    }
    if (z > 0.05 || z < -0.05) {
      if (nz < 0.8 && streak(x, y, z)) { S.m = SNOW; S.v = 0.9; return; }
      for (const n of nests) if (ab(x - n[0]) < n[3] * 3.05 && ab(y - n[1]) < n[3] * 3.05 && L.shelf(n, x, y, z) < 0.02) return L.shelfSkin(x, y, z, nz);
      // the backs of the beds: snow on all but the steepest and the smallest, thick at its upper side, its lower edge torn along the plate
      const up = nx * SL.UP[0] + ny * SL.UP[1] + nz * SL.UP[2];
      if (up > 0.8 && nz > 0.55) {
        SL.near(x, y, z);
        const [a, , , k] = SL.inBeds(x, y, z), deep = 0.62 + SL.HIT.r * 0.75 - (z > 0 ? 0 : 0.2), t = SL.HIT.back + (noise(a * 1.1, k * 7.7, 53) - 0.5) * 0.4;
        if (SL.HIT.plate !== 1 || t < deep) { S.m = SNOW; S.v = t > deep - 0.12 ? 0.4 : 0; return; }
      }
    }
  }
  L.stoneSkin(x, y, z, u, nx, ny, nz, what);
  // (today's old snow is this morning's too)
  if (S.m === SNOW) S.v += 0.3;
}

// --- the light ---
const norm = (a: number[]): number[] => { const l = hy(...a); return a.map((q) => q / l); };
/** Whence the sun shines: from the left, low, over the clouds. */
export const SUN = norm([-0.6, 0.68, 0.42]);
function light(_x: number, _y: number, _z: number, nx: number, ny: number, nz: number, flat: boolean, what: number, free: (dx: number, dy: number, dz: number, far: number, things?: boolean) => boolean): [number, number] {
  const thing = what === 3, f = nx * SUN[0] + ny * SUN[1] + nz * SUN[2], amb = 1.15 + 1.75 * mx(0, nz) + 0.75 * mx(0, ny) + (thing ? 0.3 : 0);
  if (f < 0.03 || !free(SUN[0], SUN[1], SUN[2], 8)) return [amb, 0];
  void flat;
  return [amb, 0.95 + 3.35 * Math.pow(f, 0.85)];
}
export const SKIN: Skin = { ...L.SKIN, floor: floorSkin, stone: stoneSkin, light, land: near, landAt: (i, j) => L.SKIN.landAt!(i, j) || nests.some((n) => ab(n[0] - i) < 4 && ab(n[1] - j) < 4) };

// --- what stands there ---
type Put = Parameters<typeof A.add>[0];
const add = (o: Put): void => { A.add(o); };
/** ONE OF HER NESTS: a deep ring of sticks laid across each other in every direction round the middle, thick ones below, thin ones over them, ends standing out all round; inside it a
 *  dark hollow with down and feathers; a rib cage's bones and long bones stuck among the sticks, one skull. */
function nest([X, Y, Z, R, s]: Nest): void {
  const high = 0.34 + R * 0.32, sort = { stand: false } as const;
  // the dark mass between the sticks, a bowl
  add({ f: (x, y, z) => { const r = hy(x - X, y - Y), an = Math.atan2(y - Y, x - X), w = 1 + (noise(an * 2 + 9, s, 651) - 0.5) * 0.22, t = z - Z; return mx(ab(r - R * 0.7 * w + t * 0.1) - R * (0.27 - 0.12 * (t / high)), t - high * (0.72 + 0.3 * noise(an * 1.7 + 5, s, 652)), -t) * 0.75; }, m: WOOD, box: [X - R * 1.1, Y - R * 1.1, Z, X + R * 1.1, Y + R * 1.1, Z + high * 1.1], v: (x, y, z) => -2.4 + (noise((x + y) * 5, (x - y) * 5 + z * 8, 653) - 0.5) * 2, ...sort });
  add({ f: (x, y, z) => { const r = hy(x - X, y - Y); return mx(r - R * 0.62, z - Z - 0.12 - 0.05 * noise(x * 4, y * 4, 654) - 0.12 * (r / R) ** 2, Z - z) * 0.8; }, m: (x, y) => (noise(x * 2.6, y * 2.6, 655) > 0.6 ? FEATHER : WOOD), box: [X - R * 0.65, Y - R * 0.65, Z, X + R * 0.65, Y + R * 0.65, Z + 0.35], v: () => -1.6, ...sort });
  const n = Math.round(70 + 85 * R);
  for (let i = 0; i < n; i++) {
    const t = i / n, a = h2(i, s, 661) * 6.2832, r = R * (0.98 - 0.4 * h2(i, s, 662)) * (1 - 0.06 * t), l = (0.42 + 0.5 * h2(i, s, 663)) * (0.55 + 0.4 * R), out = (h2(i, s, 664) - 0.5) * 2 * (h2(i, s, 665) < 0.28 ? 1.25 : 0.55), T = a + 1.5708 + out, k = (0.052 - 0.026 * t) * (0.75 + 0.5 * h2(i, s, 666)), z0 = Z + 0.05 + high * (0.95 * t + 0.1 * (h2(i, s, 667) - 0.5)), tip = (h2(i, s, 668) - 0.42) * (0.3 + 0.25 * R) * (ab(out) > 0.6 ? 1.3 : 0.6), x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, bend = (h2(i, s, 669) - 0.5) * 0.16;
    const p = [x0 - Math.cos(T) * l, y0 - Math.sin(T) * l, mx(Z + 0.03, z0 - tip)], q = [x0 + Math.cos(T) * l, y0 + Math.sin(T) * l, mx(Z + 0.03, z0 + tip)], c = [x0 - Math.sin(T) * bend, y0 + Math.cos(T) * bend, z0 + 0.03], tone = (h2(i, s, 670) - 0.5) * 1.7 + 0.35 * t;
    add({ f: (x, y, z) => mn(capsule(x, y, z, p, c, k * 0.8, k), capsule(x, y, z, c, q, k, k * 0.45)), m: WOOD, box: [mn(p[0], q[0], c[0]) - 0.07, mn(p[1], q[1], c[1]) - 0.07, mn(p[2], q[2]) - 0.07, mx(p[0], q[0], c[0]) + 0.07, mx(p[1], q[1], c[1]) + 0.07, mx(p[2], q[2], c[2]) + 0.09], v: () => tone, ...sort });
  }
  // bones: long ones stuck in the rim, their knobbed ends out; three ribs that bend up out of it
  for (let i = 0; i < Math.round(3 + 4 * R); i++) {
    const a = -0.9 + h2(i, s, 681) * 5.2, r = R * (0.72 + 0.3 * h2(i, s, 682)), T = a + 0.5 + h2(i, s, 683) * 2, l = 0.2 + 0.2 * h2(i, s, 684), z0 = Z + high * (0.75 + 0.4 * h2(i, s, 685)), up = 0.1 + 0.28 * h2(i, s, 686), x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, p = [x0 - Math.cos(T) * l, y0 - Math.sin(T) * l, z0 - up], q = [x0 + Math.cos(T) * l, y0 + Math.sin(T) * l, z0 + up];
    add({ f: (x, y, z) => mn(capsule(x, y, z, p, q, 0.034, 0.032), hy(x - q[0] - 0.03, y - q[1] + 0.03, z - q[2]) - 0.056, hy(x - q[0] + 0.03, y - q[1] - 0.03, z - q[2] - 0.01) - 0.052), m: BONE, box: [mn(p[0], q[0]) - 0.1, mn(p[1], q[1]) - 0.1, mn(p[2], q[2]) - 0.1, mx(p[0], q[0]) + 0.1, mx(p[1], q[1]) + 0.1, mx(p[2], q[2]) + 0.1], ...sort });
  }
  for (let i = 0; i < 4; i++) {
    const a = 0.25 + i * 0.2 + h2(3, s, 691) * 0.8, x0 = X + Math.cos(a) * R * 0.8, y0 = Y + Math.sin(a) * R * 0.8, H = 0.5 + 0.12 * R - 0.05 * i, P = [0, 0.35, 0.7, 1].map((t) => [x0 + Math.cos(a) * 0.28 * Math.sin(t * 2.6), y0 + Math.sin(a) * 0.28 * Math.sin(t * 2.6), Z + high * 0.6 + H * t]);
    add({ f: (x, y, z) => mn(capsule(x, y, z, P[0], P[1], 0.036, 0.034), capsule(x, y, z, P[1], P[2], 0.034, 0.028), capsule(x, y, z, P[2], P[3], 0.028, 0.014)), m: BONE, box: [x0 - 0.4, y0 - 0.4, Z + high * 0.5, x0 + 0.4, y0 + 0.4, Z + high + H + 0.1], ...sort });
  }
  // dark feathers caught in the sticks and fallen round it
  for (let i = 0; i < Math.round(5 + 5 * R); i++) {
    const a = h2(i, s, 701) * 6.2832, r = R * (0.55 + 0.6 * h2(i, s, 702)), T = a + (h2(i, s, 703) - 0.5) * 2, l = 0.2 + 0.16 * h2(i, s, 704), x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, z0 = r > R * 0.98 ? Z + 0.1 : Z + high * (0.8 + 0.35 * h2(i, s, 705)), up = r > R * 0.98 ? 0 : 0.5 * h2(i, s, 706);
    add({ f: (x, y, z) => { const u = (x - x0) * Math.cos(T) + (y - y0) * Math.sin(T), w = -(x - x0) * Math.sin(T) + (y - y0) * Math.cos(T); return mx(ab(u) - l, ab(w + u * u * 0.6) - 0.062 * mn(1, (l - u) * 5) * mn(1, (u + l) * 8), ab(z - z0 - u * up) - 0.022) * 0.7; }, m: FEATHER, box: [x0 - l, y0 - l, z0 - l * up - 0.04, x0 + l, y0 + l, z0 + l * up + 0.04], v: () => 0.3, ...sort });
  }
}
/** ICE where the rock juts out over nothing: a row of it along the lip, long and short. */
function icicles(x0: number, y0: number, x1: number, y1: number): void {
  for (let gy = y0; gy < y1; gy += 0.62) for (let gx = x0; gx < x1; gx += 0.62) {
    const i0 = Math.round(gx * 7), j0 = Math.round(gy * 7);
    if (G.fromFloor(gx, gy) > 3.4 || h2(i0, j0, 711) > 0.6) continue;
    for (let z = 0.9; z < 4.6; z += 0.12) {
      // (rock here, air under it, and open toward the eye)
      if (!(SL.near(gx, gy, z) < 0 && SL.near(gx, gy, z - 0.14) > 0.03 && SL.near(gx, gy, z - 0.7) > 0.1 && SL.near(gx + 0.35, gy + 0.35, z - 0.2) > 0.1)) continue;
      for (let k = 0; k < 9; k++) {
        const x = gx + (k - 4) * 0.085, y = gy - (k - 4) * 0.085, r = h2(i0 + k, j0, 712), l = (0.12 + 0.72 * r * r) * mn(1, z * 0.5);
        let top = z + 0.1; while (top > z - 0.5 && SL.near(x, y, top) > 0.01) top -= 0.03;
        if (top <= z - 0.5 || r < 0.12) continue;
        add({ f: (p, q, c) => mx(hy(p - x, q - y) - 0.052 * mx(0, mn(1, (c - top + l) / l)), c - top - 0.05, top - l - c) * 0.7, m: SNOW, box: [x - 0.07, y - 0.07, top - l, x + 0.07, y + 0.07, top + 0.05], stand: false, v: () => 0.9 });
      }
      break;
    }
  }
}
/** WHERE HER NESTS STAND over the road: one or two to a picture's length, no two near ones of a size, each on a shelf of its own where the cliff faces the eye and nothing stands before it;
 *  none where she herself lives, none over a door. (Those under the road are ledge_anew.ts's `deeps`.) */
function places(q: Q): Nest[] {
  const o: Nest[] = [], R0 = [1.5, 0.95, 1.2, 0.8], L0 = q.layout as any, eyrie = [L0.boss.x, L0.boss.y], free = (x: number, y: number, z: number, R: number): boolean => ![0.4, 0.9, 1.5, 2.3, 3.2].some((t) => [-1, 0, 1].some((e) => L.rock(x + (t + R * 0.6) * 1.225 + e * R * 0.6, y + (t + R * 0.6) * 1.225 - e * R * 0.6, z + 0.3 + t) < 0.02));
  // (in the sun if there is such a place a few steps on: its sticks are gold there)
  const sunny = (x: number, y: number, z: number): boolean => { for (let t = 0.3; t < 7; t += 0.15) if (L.rock(x + SUN[0] * t, y + SUN[1] * t, z + SUN[2] * t) < 0.01) return false; return true; };
  for (let i = 10, was = -4; i < q.way.length - 8; i++) {
    if (i - was < 16 + 6 * h2(o.length, 3, 721)) continue;
    const R = R0[o.length % 4] * (0.94 + 0.14 * h2(i, 4, 721));
    for (const Z of [2.7, 2.3, 3.1, 1.9]) {
      let [x, y] = q.way[i], n = 0;
      if (near2(x, y, eyrie[0], eyrie[1]) < 15 || q.holds.holds.some((h: any) => near2(x, y, h.gx, h.gy) < 9)) break;
      while (n++ < 90 && SL.near(x, y, Z) > 0.02 && !(G.fromFloor(x, y) > 0.3 && L.overDrop(x, y))) (x -= 0.1), (y -= 0.1);
      if (n > 90 || L.overDrop(x, y)) continue;
      x -= 0.3 * R; y -= 0.3 * R;
      // (rock behind it and under it, the road's people not under it)
      if (SL.near(x - R * 0.9, y - R * 0.9, Z - 0.2) > 0 || G.fromFloor(x, y) < R * 0.55 || G.fromFloor(x, y) > 5.5 || !free(x, y, Z, R) || o.some((m) => near2(x, y, m[0], m[1]) < 11)) continue;
      if (i - was < 30 && !(sunny(x, y, Z + 0.7) && sunny(x + 0.4 * R, y - 0.4 * R, Z + 0.7))) continue;
      o.push([x, y, Z, R, i + q.name.length * 5]); was = i;
      break;
    }
  }
  return o;
}
export const LOOK: L.Look = {
  skin: SKIN,
  paint: () => L.paint(RAMPS),
  stand: (q) => {
    tiles.clear(); measure(); nests = []; nests = places(q); walkers(q);
    for (const n of nests) nest(n);
    icicles(1, 1, A.W - 1, A.H - 1);
    if (process.env.WS_TELL) console.log(q.name, 'nests', nests.map((n) => n.map((v) => Math.round(v * 10) / 10).join(',')).join(' '));
  },
};

// --- beyond ---
/** ledge_deep.ts's numbers in this morning's colours: the sky from a clear blue to gold at its foot, the ranges blue with a rose side, the cloud blue in its hollows, rose, then gold. */
const lerp = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t)) as RGB;
const ramp = (n: number, ...c: RGB[]): RGB[] => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1)) * (c.length - 1), k = mn(c.length - 2, Math.floor(t)); return lerp(c[k], c[k + 1], t - k); });
const MORNING: RGB[] = [[0, 0, 0],
  ...ramp(18, [62, 86, 146], [104, 130, 184], [176, 176, 200], [238, 204, 184], [255, 230, 184]),
  ...ramp(5, [158, 160, 200], [172, 166, 200], [200, 178, 198], [232, 196, 190], [250, 220, 194]),
  ...ramp(5, [106, 120, 174], [122, 132, 182], [154, 146, 186], [206, 170, 182], [246, 208, 184]),
  ...ramp(5, [66, 80, 132], [82, 96, 148], [110, 116, 164], [172, 142, 166], [240, 196, 172]),
  ...ramp(9, [56, 80, 146], [72, 98, 166], [92, 118, 184], [118, 138, 200], [150, 156, 208], [192, 172, 206], [230, 190, 200], [250, 214, 196], [255, 238, 212])];
if (MORNING.length !== LD.COLOURS.length) throw new Error(`eyrie_snow.ts: ${MORNING.length} colours for ledge_deep.ts's ${LD.COLOURS.length}`);
export const tones = (): { night: RGB[]; day: RGB[] } => ({ night: MORNING, day: MORNING });
/** (for whoever looks for a place for a nest: how far the mountain is) */
export const rock = (x: number, y: number, z: number): number => SL.near(x, y, z);
