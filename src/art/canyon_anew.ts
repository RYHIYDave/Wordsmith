// ECHO CANYON ANEW: floor 8 at sunset (behind places_anew.gd ON, 8), made with the prison's tool (art/solid/world.ts), its land in lifts cut in
// blocks (solid/land.ts, solid/hewn.ts). The map is the game's own; this file says how the rock stands round it and what is on it. Baked by
// tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and canyon_anew.gd. What lies beyond the rims: canyon_deep.ts.
//   THE LIGHT: no sun comes down here. It burns on the top third of ONE wall, and that wall is the lamp: it throws rose gold over the sand of the
//     bed and up to the knees of the other, which stands in wine and plum. At each bend the other wall burns (`side`: -1 the one on the left of the
//     picture, 1 the one on the right). What stands on the sand throws its shade away from the wall that burns. Along the near wall lies that
//     wall's own shade, as wide everywhere.
//   THE LAND: behind a floor (up the screen) the walls go up as high as they can and hide nobody; the near wall is cut low, always; past each rim
//     the ground falls away again and one sees over it. HIS GORGE: a bowl, its walls plum to two thirds, the light on the last of them.
//   THE SAND is what this floor is about: fine, pale, wind-rippled, calm. The ridges that run through it when his bell is heard are Godot's.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import * as G from './solid/land';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover, Thing } from './king_tomb';
import * as T from './canyon_things';
import { BONE, BRONZE, CLOTH, CREAM, FIRE, IRON, MIST, ROCK, ROPE, SAND, SCRUB, SKULL, STONE, WOOD } from './canyon_things';

export { MIST };

const { S } = A;
/** Nine tones a stuff: plum and wine in the shade, turning over red to the sun's gold. */
const RAMPS: RGB[][] = [
  /* rock   */ [[44, 26, 62], [66, 36, 76], [90, 46, 84], [114, 56, 86], [140, 66, 82], [176, 82, 70], [214, 108, 64], [242, 150, 78], [255, 198, 118]],
  /* cream  */ [[56, 36, 74], [82, 52, 92], [110, 68, 102], [138, 86, 108], [164, 104, 110], [196, 130, 110], [228, 164, 116], [248, 202, 140], [255, 232, 180]],
  /* sand   */ [[50, 32, 62], [70, 44, 76], [92, 58, 86], [112, 72, 92], [136, 90, 96], [168, 116, 102], [196, 142, 112], [218, 168, 128], [238, 196, 152]],
  /* wood   */ [[34, 22, 46], [52, 34, 58], [74, 48, 64], [98, 64, 68], [126, 84, 74], [156, 108, 84], [188, 138, 100], [216, 170, 124], [240, 204, 158]],
  /* cloth  */ [[24, 14, 46], [36, 22, 66], [52, 30, 86], [70, 40, 104], [92, 54, 122], [118, 74, 138], [148, 100, 152], [184, 136, 168], [220, 180, 190]],
  /* iron   */ [[24, 20, 42], [36, 30, 58], [52, 44, 74], [72, 62, 90], [96, 84, 106], [126, 112, 122], [164, 148, 146], [208, 190, 176], [246, 234, 212]],
  /* bone   */ [[56, 42, 78], [82, 62, 98], [112, 86, 114], [144, 114, 126], [176, 146, 140], [204, 178, 156], [226, 206, 176], [242, 228, 200], [254, 246, 226]],
  /* scrub  */ [[34, 26, 52], [50, 38, 64], [68, 52, 72], [88, 70, 76], [110, 90, 80], [136, 114, 88], [164, 142, 102], [192, 172, 122], [220, 204, 152]],
  /* rope   */ [[44, 30, 58], [66, 46, 70], [92, 66, 80], [120, 90, 88], [150, 118, 98], [180, 148, 114], [206, 178, 136], [228, 206, 166], [246, 232, 200]],
  /* fire   */ [[96, 22, 40], [142, 36, 40], [192, 58, 40], [232, 92, 44], [250, 134, 56], [255, 176, 84], [255, 210, 124], [255, 236, 176], [255, 250, 226]],
  /* mist   */ [[74, 42, 84], [92, 52, 94], [112, 64, 102], [134, 78, 108], [158, 96, 114], [182, 116, 118], [204, 138, 122], [222, 162, 130], [238, 188, 144]],
  /* skull  */ [[96, 12, 66], [128, 18, 76], [164, 24, 86], [198, 34, 96], [222, 50, 108], [238, 78, 122], [246, 112, 138], [252, 156, 164], [255, 206, 200]],
  /* bronze */ [[40, 24, 46], [62, 36, 54], [90, 54, 58], [120, 76, 60], [152, 102, 64], [184, 132, 72], [214, 166, 88], [240, 204, 120], [255, 240, 184]],
  /* stone  */ [[42, 26, 58], [60, 36, 70], [82, 48, 78], [104, 62, 80], [124, 76, 84], [148, 94, 88], [176, 118, 98], [202, 144, 112], [226, 176, 136]],
];
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** How high each lift stands: down behind a rim, the kerb of the near wall, the walls. */
const LIFTS = [-4.7, -3.0, -1.4, 0.42, 1.55, 2.95, 4.35, 6.3, 8.3];
let hold: number[] = [0, 0], start: number[] = [0, 0], boss: number[] = [0, 0], seed = 0;
const near2 = (x: number, y: number, p: number[]): number => Math.hypot(x - p[0], y - p[1]);

// --- which wall burns ---
let sides: Int8Array = new Int8Array(0);
export const sideAt = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return i < 0 || j < 0 || i >= A.W || j >= A.H ? 1 : sides[j * A.W + i] || 1; };
/** In his gorge both walls of the bowl have the last light. */
const inHall = (x: number, y: number): boolean => near2(x, y, boss) < 13.5;
/** Which wall burns along the way: the one that is seen broad there (the way going to the upper left shows the right one, to the upper right the left one); near a
 *  place off the way as on it. */
function setSides(way: number[][], lanes: number[][][]): void {
  const was: number[] = [];
  let s = 1;
  for (let i = way.length - 1; i >= 0; i--) {
    const a = way[mn(way.length - 1, i + 9)], b = way[mx(0, i - 9)], dx = ab(a[0] - b[0]), dy = ab(a[1] - b[1]);
    if (s === 1 ? dy > dx * 1.5 : dx > dy * 1.5) s = -s;
    was[i] = s;
  }
  // (none shorter than fourteen tiles of the way: a wall does not flicker)
  for (let i = 1, from = 0; i <= was.length; i++) if (i === was.length || was[i] !== was[i - 1]) { if (i - from < 14 && from > 0) for (let q = from; q < i; q++) was[q] = was[from - 1]; from = i; }
  sides = new Int8Array(A.W * A.H);
  const q: number[] = [], at = (p: number[], v: number): void => { const c = Math.floor(p[1]) * A.W + Math.floor(p[0]); if (c >= 0 && c < sides.length && !sides[c]) { sides[c] = v; q.push(c); } };
  way.forEach((p, i) => at(p, was[i]));
  void lanes;
  for (let i = 0; i < q.length; i++) for (const e of [1, -1, A.W, -A.W, A.W + 1, -A.W - 1, A.W - 1, 1 - A.W]) { const n = q[i] + e; if (n >= 0 && n < sides.length && !sides[n]) { sides[n] = sides[q[i]]; q.push(n); } }
}
/** The sun's way on the walls, for each side; and the way of the light the burning wall throws over the sand. */
const SUN: Record<string, [number, number]> = { '-1': [-1.3, 0.35], '1': [0.35, -1.3], '0': [-0.95, -0.95] }, THROWN: Record<string, [number, number]> = { '-1': [1.05, -0.62], '1': [-0.62, 1.05], '0': [0.7, 0.7] };
const sunWay = (x: number, y: number): [number, number] => SUN[inHall(x, y) ? '0' : sideAt(x, y)];
const sandWay = (x: number, y: number): [number, number] => THROWN[sideAt(x, y)];
/** Whether a spot of the land is of the wall that burns there: the bed lies before it, on the side it lights. */
function burns(x: number, y: number): boolean {
  const both = inHall(x, y), s = sideAt(x, y);
  if (near2(x, y, boss) < 24 && x + y > boss[0] + boss[1] + 5) return false; // (nothing burns before his gorge)
  for (const w of both ? [-1, 1] : [s]) for (let k = 0.5; k < 9; k += 0.5) if (w < 0 ? isFloor(Math.floor(x + k), Math.floor(y - k * 0.25)) || isFloor(Math.floor(x + k * 0.8), Math.floor(y + k * 0.4)) : isFloor(Math.floor(x - k * 0.25), Math.floor(y + k)) || isFloor(Math.floor(x + k * 0.4), Math.floor(y + k * 0.8))) return true;
  return false;
}
/** How high up the shade of the other wall's rim stands on this one: broad blocks of it, so its edge is that rim's own. */
function shadeTop(x: number, y: number): number {
  const hall = inHall(x, y), s = (x - y) / 2.6, i = Math.floor(s), r = h2(i, hall ? 3 : 1, 141), q = noise((x - y) * 0.13, 4, 142);
  return (hall ? 2.61 : 2.61) + Math.floor(r * 2.2 + q * 2.4) * 0.29;
}

// --- the land ---
function lift(x: number, y: number): number {
  const D = G.fromFloor(x, y);
  if (D === 0 || D > 12) return -1;
  const kf = G.sight(x, y, 1, 14), kb = G.sight(x, y, -1, 16), n = noise(x * 0.31, y * 0.31, 11), m = noise(x * 0.13 + 9, y * 0.13, 12), cap = G.highest(kb);
  const down = (e: number): number => (e < 0.8 + n ? 2 : e < 1.9 + n * 1.2 ? 1 : e < 3 + n * 1.5 ? 0 : -1);
  // (the near wall: a kerb, then its cut top, then it falls away toward us)
  if ((kb < 10 && kf > 5) || (near2(x, y, boss) < 23 && x + y > boss[0] + boss[1] - 1 && kf > 3)) return D < 5.2 + m * 2 ? (D < 1.2 || cap < 1.6 ? 3 : 4) : down(D - 5.2 - m * 2);
  const hall = near2(x, y, boss) < 17, thick = (hall ? 5 : 3.4) + m * 3;
  if (D > thick) return kf < 9 ? mn(2, down(D - thick)) : down(D - thick);
  let k = hall ? (D < 2.6 + n ? 6 : 7) : m > 0.62 && D > 0.8 ? 7 : 6;
  // (great pieces of it have come down or stand forward, each some tiles broad, so that the wall is no folded screen: a bay with sand blown into it, a
  //  ledge, a buttress that goes up past the rest)
  const ci = Math.floor((x + 0.4 * y) / 3.6), cj = Math.floor((y - 0.4 * x) / 3.6), r = h2(ci, cj, 15);
  if (D < 2.6 && r < (hall ? 0.2 : 0.32)) k = r < (hall ? 0.06 : 0.13) ? 3 : 4; else if (r > 0.82 && D > 0.4) k = 7;
  while (k > 3 && LIFTS[k] > cap) k--;
  return k;
}

// --- how it is worked ---
/** THE BEDS of the rock, from under the floor to over the highest rim: each its own thickness and its own answer to the light. */
type Bed = { z0: number; z1: number; m: number; v: number; ledge: boolean };
const BEDS: Bed[] = (() => {
  const out: Bed[] = [];
  let z = -7;
  for (let i = 0; z < 10; i++) {
    const r = h2(i, 1, 21), t = r < 0.3 ? 0.13 : r < 0.62 ? 0.29 : r < 0.86 ? 0.45 : 0.62, q = h2(i, 2, 21);
    out.push({ z0: z, z1: z + t, m: q > 0.8 ? CREAM : ROCK, v: q > 0.8 ? 0.1 : q < 0.3 ? -0.65 : q < 0.55 ? 0 : 0.4, ledge: h2(i, 3, 21) > 0.6 });
    z += t;
  }
  return out;
})();
const bedOf = (z: number): Bed => { let a = 0, b = BEDS.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (BEDS[m].z0 <= z) a = m; else b = m - 1; } return BEDS[a]; };

/** FIELDS OVER THE BED, by quarters of a tile, smoothed, so that no edge of light is a stair of tiles: how much of a spot's surroundings is land, and
 *  how far the burning wall is from it. */
let nearLand: Float32Array = new Float32Array(0), lampFar: Float32Array = new Float32Array(0), fw = 0, fh = 0;
function blur(a: Float32Array, r: number): Float32Array {
  const t = new Float32Array(a.length), o = new Float32Array(a.length), n = 2 * r + 1;
  for (let j = 0; j < fh; j++) { let q = 0; for (let i = -r; i < fw; i++) { q += a[j * fw + mn(fw - 1, i + r)] ?? 0; if (i - r - 1 >= 0) q -= a[j * fw + i - r - 1]; if (i >= 0) t[j * fw + i] = q / n; } }
  for (let i = 0; i < fw; i++) { let q = 0; for (let j = -r; j < fh; j++) { q += t[mn(fh - 1, j + r) * fw + i]; if (j - r - 1 >= 0) q -= t[(j - r - 1) * fw + i]; if (j >= 0) o[j * fw + i] = q / n; } }
  return o;
}
function fields(): void {
  fw = A.W * 4; fh = A.H * 4;
  nearLand = new Float32Array(fw * fh); lampFar = new Float32Array(fw * fh);
  const F = new Uint8Array(A.W * A.H), W = A.W, H = A.H;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) F[j * W + i] = isFloor(i, j) ? 1 : 0;
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) {
    const x = (i + 0.5) / 4, y = (j + 0.5) / 4, c = j * fw + i, d = G.fromFloor(x, y);
    nearLand[c] = d > 0 ? 1 : 0;
    if (d > 4) continue;
    const s = sideAt(x, y), a = s < 0 ? -0.55 : 0.1, b = s < 0 ? 0.1 : -0.55;
    let k = 0;
    if (d === 0) for (k = 0.5; k < 12; k += 0.5) if (!F[Math.floor(y + b * k * 1.6) * W + Math.floor(x + a * k * 1.6)]) break;
    lampFar[c] = k;
  }
  nearLand = blur(blur(nearLand, 2), 2); lampFar = blur(blur(lampFar, 4), 4);
}
const ask = (f: Float32Array, x: number, y: number): number => {
  const u = x * 4 - 0.5, v = y * 4 - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, c = j * fw + i;
  return i < 0 || j < 0 || i >= fw - 1 || j >= fh - 1 ? 0 : (f[c] * (1 - a) + f[c + 1] * a) * (1 - b) + (f[c + fw] * (1 - a) + f[c + fw + 1] * a) * b;
};
/** The near wall's own shade on the sand: so wide down the screen, and narrower on the side away from the light. */
function inShade(x: number, y: number): boolean {
  if (ask(nearLand, x, y) > EDGE - 0.005) return true; // (the rock itself is not of the bed)
  const s = sideAt(x, y);
  return ask(nearLand, x + 0.92, y + 0.92) > 0.5 || ask(nearLand, x + 0.45, y + 0.45) > 0.5 || ask(nearLand, x - 0.5 * s, y + 0.5 * s) > 0.5;
}
let marks: number[][] = [];
function floorSkin(x: number, y: number): void {
  // THE WAYPOINT: a round of dressed stone let into the bed, two rings cut in it, the sand blown over its rim
  for (const p of marks) { const d = near2(x, y, p); if (d < 0.82 + 0.08 * noise(x * 3, y * 3, 39)) { const a = Math.atan2(y - p[1], x - p[0]), k = ab(d - 0.62) < 0.03 || ab(d - 0.31) < 0.025 || (d > 0.31 && d < 0.62 && ab((((a / 6.2832) * 8 + 8) % 1) - 0.5) * d < 0.03); S.m = CREAM; S.v = k ? -2.4 : d > 0.75 ? -0.4 : d < 0.31 ? -0.6 : -1.1; return; } }
  S.m = SAND;
  const hall = inHall(x, y), w = (noise(x * 0.35, y * 0.35, 31) - 0.5) * 2.4, foot = G.footAway(x, y);
  // the light weakens away from the wall that throws it, in two broad steps
  const far = ask(lampFar, x, y) + w * 0.7;
  let v = hall ? -1.35 : far < 3.4 ? 0.45 : -0.75;
  // the wind's ripples: short, low, in long pieces with still sand between
  const p = (x * 0.62 + y * 0.78 + w * 0.32) / 0.42, f = p - Math.floor(p), much = noise(x * 0.17 + 5, y * 0.17, 33) - (hall ? 0.12 : 0);
  if (much > 0.6 && noise(Math.floor(p) * 0.7, (x - y) * 0.6, 34) > 0.42) v += f < 0.2 && v < 0 ? 1.15 : f > 0.2 && f < 0.4 && !hall ? -1.15 : 0;
  // sand blown up against the walls lies paler; grit has rolled down onto it
  if (foot < 1.1) { const c = h2(Math.floor(x * 11), Math.floor(y * 11), 36), k = 0.06 * (1 - foot / 1.1); if (c > 1 - k) v += 1.1; else if (c < k) v -= 1.5; }
  S.v = v;
}
function stoneSkin(x: number, y: number, z: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  const land = what === 4 || what === 1;
  void ny;
  if (land && nz > 0.45 && z > 0.03 && z < 0.7 && ab(z - drift(x, y)) < 0.02) return floorSkin(x, y);
  if (nz > 0.7) {
    if (land && ab(z) < 0.06) return floorSkin(x, y);
    if (land && z < 0.7 && ab(z - drift(x, y)) < 0.02) return floorSkin(x, y);
    // the tops: the capping bed, pale at its broken edge; behind it bare rock with sand lying in it
    const k = land ? G.levelAt(x, y) : 6, e = !land || k < 0 ? 0 : -G.rim(x, y, k), n = noise(x * 0.5, y * 0.5, 41);
    if (!land) { S.m = n > 0.55 ? CREAM : ROCK; S.v = 0.2; return; }
    S.m = e < 0.2 + 0.25 * noise(x * 1.4, y * 1.4, 42) ? CREAM : n > 0.52 ? SAND : ROCK;
    S.v = S.m === CREAM ? 0.5 : S.m === SAND ? -0.5 : n < 0.3 ? -0.7 : -0.2;
    if (z >= 0.6 && z < 2 && S.m !== CREAM) { S.m = ROCK; S.v = noise(x * 0.22, y * 0.22, 40) > 0.55 ? -0.15 : -0.75; }
    if (z < 0.6) { S.m = ROCK; S.v = -1.6 + (n > 0.5 ? 0.3 : 0); } else if (z < 2) S.v -= 0.5; // (the near wall's cut top is dark ground before the bright bed)
    if (S.m === ROCK && noise(x * 0.4, y * 0.4, 49) > 0.6) { const i = Math.floor(x / 1.1 + Math.floor(y / 0.8) * 0.45), fx = (x / 1.1 + Math.floor(y / 0.8) * 0.45 - i) * 1.1, fy = y - Math.floor(y / 0.8) * 0.8; if (mn(fx, fy) < 0.03) S.v -= 0.8; }
    return;
  }
  const right = nx > 0.5, along = right ? y : x, zz = z + Math.round((noise(along * 0.16, right ? 1 : 2, 43) - 0.5) * 14) / 39.2, b = bedOf(zz), h = zz - b.z0;
  S.m = b.m;
  let v = b.v + (right ? 0.35 : -0.35);
  // (a bed's foot is a dark line, its head a lit one where it stands proud)
  if (h < 0.028) v -= 0.95; else if (b.ledge && b.z1 - zz < 0.03) v += 0.8;
  // (long upright cracks, few; the desert's varnish run down from the rim here and there)
  const w = 1.7, i = Math.floor(along / w), at = (i + 0.2 + 0.6 * h2(i, right ? 1 : 2, 44)) * w, long = h2(i, 5, 45), q = Math.floor(zz / 1.16);
  if (ab(along - at) < 0.018 && long > 0.35 && h2(i, q, 46) > 0.4) v -= 0.9;
  if (noise(along * 0.9, 7, 47) > 0.7 && h2(Math.floor(along * 9), 3, 48) > 0.45 && z > 1) v -= 0.55;
  if (z < 0) v -= 0.4;
  S.v = v;
}
function otherSkin(m: number, x: number, y: number, z: number, nz: number): void {
  S.v = nz > 0.5 ? 0 : 0.9;
  if (m === FIRE || m === SKULL) { S.lit = 5; S.v = 3.4; return; }
  if (m === WOOD) { S.v += (noise((x + y) * 2.2, z * 2.2, 72) - 0.5) * 0.9; return; }
  if (m === ROPE) { S.v += (ab((((x + y + z) * 8 + 90) % 1) - 0.5) - 0.25) * 1.8; return; }
  if (m === IRON || m === BRONZE) { S.gloss = 0.8; return; }
  if (m === CLOTH) { S.v += (noise((x + y) * 5, 2, 73) - 0.5) * 1.6; return; }
  if (m === STONE) { S.v = nz > 0.5 ? 0.2 : ab(((z / 0.17 + 20) % 1) - 0.5) > 0.42 ? 0 : 0.7; return; }
  if (m === SCRUB) S.v = (noise(x * 6, y * 6 + z * 5, 74) - 0.5) * 1.8 - 1.4;
}
/** SAND BLOWN UP over the kerbs and into the corners of the walls, in long pieces: how high it lies there (0: none). */
function drift(x: number, y: number): number {
  const n = ask(nearLand, x, y);
  if (n < 0.6) return 0;
  const m = noise(x * 0.16, y * 0.16, 37);
  if (m < 0.36 || (G.fromFloor(x, y) > 0 && G.heightAt(x, y) < 0.2)) return 0;
  return mn(0.62, (n - 0.6) * 1.45) * mn(1, (m - 0.36) * 6);
}
/** THE BED'S EDGE IS ONE CALM LINE: the foot of the rock is worn back to where half of what lies round a spot is rock, as high as a flood stands, and the
 *  sand lies level to there; so the stair of the map's tiles is not seen. (EDGE: how much of what lies round is rock at that line.) */
const EDGE = 0.55, FLOOD = 0.6;
const land: F3 = (x, y, z) => {
  let d = G.near(x, y, z) * 0.95;
  if (z > FLOOD + 0.3 || z < -0.3) return d;
  const n = ask(nearLand, x, y);
  if (n > 0.02 && n < 0.98) {
    d = mx(d, mn((EDGE - n) * 1.3, FLOOD - z, z + 0.3));
    if (n < EDGE + 0.12 && (G.fromFloor(x, y) === 0 || G.heightAt(x, y) > 0.2)) d = mn(d, mx(z, (n - EDGE - 0.12) * 1.3));
  }
  if (z > 0.8 || d > 0.8) return d;
  const h = drift(x, y);
  return h > 0 ? mn(d, (z - h) * 0.72) : d;
};
const SKIN: Skin = {
  crisp: true, water: SAND, mist: MIST, floor: floorSkin, stone: stoneSkin, worked: [ROCK, ROCK, CREAM], other: otherSkin, ripple: () => 0, sky: () => 4, land, landAt: G.landAt,
  way: sunWay,
  within: (x, y, z) => z > shadeTop(x, y) && burns(x, y),
  low: { land: 0.1, things: 0.8, from: 0.45, within: (x, y) => !inShade(x, y), way: sandWay, small: true, steep: 0.64 }, openGround: true,
  // (what the burning wall throws over: up to the knees of the other; and what the bright sand gives back to every foot)
  thrown: (x, y, z, nx, ny, nz) => {
    if (z < -0.05 || nz > 0.7) return 0;
    const s = sideAt(x, y), other = s < 0 ? mx(0, ny) : mx(0, nx), knee = mx(0, 1 - z / 1.75);
    return other * knee * (z < 0.3 ? 0.7 : 1.1) + mx(0, 1 - z / 0.6) * 0.15;
  },
  // (the haze behind the rims: the lower the paler)
  foot: (_k, x, y, z, nx) => { const n = (noise((x - y) * 0.35 + 7, z * 1.4, 91) - 0.5) * 1.4, k = -z + n; return k > 6.4 ? -1 : k > 5.2 ? 5 : k > 4.1 ? (nx > 0.5 ? 3 : 4) : k > 3.1 ? (nx > 0.5 ? 1 : 3) : 9; },
};

/** What the canyon's stores are: a crate, a barrel, sacks of meal. */
const storeOf = (p: any): string => (p.kind === 'barrel' ? (h2(p.i, 5, 151) < 0.6 ? 'crate' : 'barrel') : 'sacks');
/** (where the wall of pipes hums: its middle; for godot) */
let pipes: number[][] = [];
/** Straight pieces of the far wall where the way goes by: the row of floor tiles whose neighbour behind is no floor. [face, line, from, to] */
function straights(least: number): { face: 'x' | 'y'; p: number; u0: number; u1: number; way: number }[] {
  const out: { face: 'x' | 'y'; p: number; u0: number; u1: number; way: number }[] = [];
  for (const face of ['x', 'y'] as const) for (let p = 4; p < (face === 'y' ? A.H : A.W) - 4; p++) for (let u = 4; u < (face === 'y' ? A.W : A.H) - 4; u++) {
    const open = (n: number, w: number): boolean => (face === 'y' ? isFloor(n, p + w) : isFloor(p + w, n)), edge = (n: number): boolean => (open(n, 0) || open(n, 1)) && !open(n, -1) && !open(n, -2) && !open(n, -3) && !open(n, -4);
    if (!edge(u) || edge(u - 1)) continue;
    let e = u;
    while (edge(e)) e++;
    if (e - u >= least) out.push({ face, p, u0: u, u1: e, way: 0 });
  }
  return out;
}
function greatPieces(way: number[][]): void {
  pipes = [];
  const at = (s: { face: 'x' | 'y'; p: number; u0: number; u1: number }): number[] => (s.face === 'y' ? [(s.u0 + s.u1) / 2, s.p] : [s.p, (s.u0 + s.u1) / 2]);
  const L = straights(4).map((s) => { let d = 99, i = 0; way.forEach((w, n) => { const e = near2(w[0], w[1], at(s)); if (e < d) (d = e), (i = n); }); return { ...s, d, way: i / way.length }; })
    .filter((s) => s.d < 7 && s.way > 0.12 && near2(at(s)[0], at(s)[1], hold) > 7 && near2(at(s)[0], at(s)[1], start) > 10).sort((a, b) => b.u1 - b.u0 - a.u1 + a.u0);
  // (the pipes a third of the way in, the road about its middle)
  const pick = (to: number, from: typeof L): (typeof L)[number] | undefined => from.slice().sort((a, b) => ab(a.way - to) - (a.u1 - a.u0) * 0.035 - ab(b.way - to) + (b.u1 - b.u0) * 0.035)[0];
  const a = pick(0.68, L), b = a && pick(0.36, L.filter((s) => near2(at(s)[0], at(s)[1], at(a)) > 26));
  if (a) { const m = at(a); T.windWall(a.face, a.p, a.u0 + 0.1, mn(a.u1 - 0.1, a.u0 + 6), 4.2); pipes.push([...m, a.face === 'y' ? 1 : 0]); }
  if (b) T.highRoad(b.face, b.p, b.u0 - 0.6, mn(b.u1 + 0.6, b.u0 + 7), 2.5);
  great = [a, b].map((s) => (s ? at(s) : []));
}
export let great: number[][] = [];
/** HOW FAR HE IS, by the way one walks, from each half tile of the bed, and a little past its edge: the sand's ridges run along it (godot). Two bytes, 64 to a
 *  tile, low first; then a byte: how much of the spot's surroundings is bed. */
function heard(L: Layout): { x0: number; y0: number; w: number; h: number; raw: Uint8Array } {
  const w0 = L.w * 2, h0 = L.h * 2, D = new Float32Array(w0 * h0).fill(1e9), F = new Uint8Array(w0 * h0), q: number[][] = [];
  let x0 = w0, y0 = h0, x1 = 0, y1 = 0;
  for (let j = 0; j < h0; j++) for (let i = 0; i < w0; i++) if (isFloor(i >> 1, j >> 1)) { F[j * w0 + i] = 1; x0 = mn(x0, i); y0 = mn(y0, j); x1 = mx(x1, i); y1 = mx(y1, j); }
  x0 = mx(4, x0) - 4; y0 = mx(4, y0) - 4; x1 += 5; y1 += 5;
  const c0 = Math.floor(boss[1] * 2) * w0 + Math.floor(boss[0] * 2), step: number[][] = [];
  for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a || b) step.push([a, b, Math.hypot(a, b) / 2]);
  // (rings of a quarter tile, one after another)
  const at = (c: number, d: number): void => { D[c] = d; (q[Math.floor(d * 4)] ??= []).push(c); };
  at(c0, 0);
  for (let n = 0; n < 4000; n++) for (const c of q[n] ?? []) if (Math.floor(D[c] * 4) === n) for (const [a, b, l] of step) { const e = c + b * w0 + a; if (F[e] && F[c + Math.round(b / 2) * w0 + Math.round(a / 2)] && D[c] + l < D[e] - 1e-4) at(e, D[c] + l); }
  for (let n = 0; n < 5; n++) { const O = D.slice(); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = j * w0 + i; if (O[c] < 1e8) continue; let s = 0, k = 0; for (const e of [1, -1, w0, -w0, w0 + 1, w0 - 1, 1 - w0, -w0 - 1]) if (O[c + e] < 1e8) { s += O[c + e]; k++; } if (k) D[c] = s / k; } }
  const w = x1 - x0, h = y1 - y0, out = new Uint8Array(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = (j + y0) * w0 + i + x0;
    let s = 0, k = 0, f = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const e = c + b * w0 + a; if (D[e] < 1e8) { s += D[e]; k++; } f += F[e] ?? 0; }
    const v = mn(65535, Math.round((k ? s / k : 0) * 64)), o = (j * w + i) * 3;
    out[o] = v & 255; out[o + 1] = v >> 8; out[o + 2] = Math.round((f / 9) * 255);
  }
  return { x0: x0 / 2, y0: y0 / 2, w, h, raw: out };
}
/** THE BELLS STRUNG ACROSS THE GAP: lines from the one wall to the other over the way, close together before his gorge, one here and there before. Each
 *  line its bells: x, y, how high; the first and the last are where it is tied. (Godot hangs them: they turn to whoever goes by.) */
function strings(way: number[][], rooms: any[]): number[][][] {
  const out: number[][][] = [], last: number[] = [-99];
  const tie = (p: number[], s: number): number[] | null => {
    for (let k = 1; k < 9; k += 0.25) { const x = p[0] + s * k * 0.7071, y = p[1] - s * k * 0.7071, z = G.heightAt(x, y); if (z > 1.3 && G.fromFloor(x, y) > 0.5) return [x, y, mn(z + 0.05, 3.3)]; if (G.fromFloor(x, y) > 3.4) return z > 0.2 ? [x, y, z] : null; }
    return null;
  };
  for (let i = 0; i < way.length; i++) {
    const far = near2(way[i][0], way[i][1], boss), gap = far < 13 ? 1e9 : far < 60 ? 7 : 34, p = way[i];
    if (i - last[0] < gap || rooms.some((r) => near2(p[0], p[1], [r.x + r.w / 2, r.y + r.h / 2]) < 6.5)) continue; // (not over the wide places, where one fights)
    const a = tie(p, -1), b = tie(p, 1);
    if (!a || !b || mx(a[2], b[2]) < 1.9 || near2(a[0], a[1], b) > 13) continue;
    // (no lower than two of him over the sand)
    a[2] = mx(a[2], 1.9); b[2] = mx(b[2], 1.9);
    const n = mx(5, Math.round(near2(a[0], a[1], b) / 0.8)), S: number[][] = [];
    for (let k = 0; k <= n; k++) { const t = k / n; S.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(t * Math.PI) * 0.5].map((v) => Math.round(v * 100) / 100)); }
    out.push(S); last[0] = i;
  }
  return out;
}
/** Bones and dry wood on the rims, where the last sun finds them; stones at the walls' feet. */
function dress(): void {
  G.strew(1.9, 101, (x, y, z, r) => {
    if (z < 1.2 || G.fromFloor(x, y) < 0.5 || great.some((g) => g.length && near2(x, y, g) < 5)) return;
    const k = G.levelAt(x, y), e = -G.rim(x, y, k), room = G.highest(G.sight(x, y, -1, 16)) - z, s = Math.round(r * 9999);
    if (e < 0.3 || k < 0) return;
    if (r < 0.1 && e > 0.5) T.steer(x, y, z, s, 1.1);
    else if (r < 0.17 && e > 0.7) T.ribs(x, y, z, s & 1 ? 'x' : 'y', s);
    else if (r < 0.25 && room > 1.4) T.deadTree(x, y, z, mn(1.25, room / 1.2), s, h2(s, 7) < 0.4, false);
    else if (r < 0.44) T.tuft(x, y, z, 0.2 + 0.12 * h2(s, 1), s, false);
    else if (r < 0.52) T.block(x, y, 0.2 + 0.2 * h2(s, 2), 0.25 + 0.25 * h2(s, 3), s, z, false);
  });
  G.strew(1.5, 111, (x, y, z, r) => { if (ab(z - 0.29) < 0.02 && r < 0.13) T.block(x, y, 0.1 + r * 0.5, 0.12 + r * 0.6, Math.round(r * 9999), z, false); });
}

// --- a laying ---
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, warm: m <= BONE, steady: m === FIRE || m === SKULL }));
/** What the burning wall's light makes of a stuff. */
const GLOW: RGB[] = [[62, 22, 50], [88, 30, 56], [122, 42, 60], [158, 60, 62], [194, 84, 64], [224, 114, 72], [244, 148, 86], [255, 184, 112], [255, 220, 160]];
export function paint(): void {
  A.setLight(-0.95, -0.95, 9, -7);
  A.colours(stuffs(), GLOW, (c) => c);
}
export function layCanyon(q: { name: string; layout: Layout; things: Thing[]; land: any; holds: any; way: number[][] }): Laid {
  paint();
  const L = { ...q.layout, tiles: q.layout.tiles.slice(), cut: q.layout.cut.slice() }, h = q.holds.holds[0], inside = h.inside, way = h.way;
  // (all that is not floor is nothing till the land is made; the stronghold's own hall has its own look, and is not of this place)
  for (let i = 0; i < L.tiles.length; i++) if (L.tiles[i] !== 1) L.tiles[i] = 0;
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if (i >= inside.x - 3 && i <= inside.x + inside.w + 3 && j >= inside.y - 6 && j <= way.y + way.h + 3) { L.tiles[j * L.w + i] = 0; L.cut[j * L.w + i] = 0; }
  hold = [h.gx, h.gy]; start = [(q.layout as any).start.x, (q.layout as any).start.y]; boss = [(q.layout as any).boss.x, (q.layout as any).boss.y]; seed = q.name.length * 3 + boss[1]; void seed; void hold; void start;
  A.begin(L as Layout, SKIN, 2, undefined, () => [0, false]);
  G.measure();
  setSides(q.way, q.land.lanes.map((l: any) => l.pts));
  G.shape(LIFTS, lift, (x, y) => { const c = G.highest(G.sight(x, y, -1, 16)); let k = LIFTS.length - 1; while (k > 3 && LIFTS[k] > c) k--; return k; });
  fields();
  const cut = G.cutInBlocks((x, y) => G.highest(G.sight(x, y, -1, 16)), () => false, undefined, 0);
  void cut;
  marks = (q.layout as any).waypoint ? [[(q.layout as any).waypoint.x, (q.layout as any).waypoint.y]] : [];
  greatPieces(q.way);
  dress();
  // (what is shut in the middle of the bed must be seen to be: rock fallen from the rim; behind him, where he came in, a whole slide of it)
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) {
    const c = j * L.w + i, on = (q.layout as any).ways.a1.way.at;
    if (L.tiles[c] !== 1 || L.walk[c] || near2(i + 0.5, j + 0.5, [on.x, on.y]) < 2.5) continue;
    let edge = false;
    for (const d of [1, -1, L.w, -L.w, L.w + 1, L.w - 1, 1 - L.w, -L.w - 1]) if (L.tiles[c + d] !== 1) edge = true;
    const behind = near2(i + 0.5, j + 0.5, start) < 4.6;
    if ((edge && !behind) || [...q.things, ...L.props].some((t) => near2(i + 0.5, j + 0.5, [t.x, t.y]) < 1.3)) continue;
    for (let k = 0; k < (behind ? 3 : 2); k++) { const x = i + 0.25 + 0.5 * h2(c, k, 161), y = j + 0.25 + 0.5 * h2(c, k, 162); T.block(x, y, 0.2 + 0.2 * h2(c, k, 163), 0.25 + (behind ? 0.55 : 0.3) * h2(c, k, 164), c + k * 7, 0, true); }
  }
  for (const t of q.things) if (near2(t.x, t.y, [inside.x + 6, inside.y + 5]) > 14) T.stand(t);
  const movers: Mover[] = [];
  for (const p of L.props) if (p.x < inside.x - 3) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [T.chest(p.x, p.y, false), T.chest(p.x, p.y, true)] : [T.breakable(storeOf(p), p.x, p.y, false), T.breakable(storeOf(p), p.x, p.y, true)] });
  ((q.layout as any).hazards as any[]).forEach((t, i) => { if (t.kind === 'spikes') movers.push({ kind: 'trap', i, x: t.x + 0.5, y: t.y + 0.5, steps: [0, 1, 2, 3, 4, 5, 6].map((k) => T.spikes(t.x + 0.5, t.y + 0.5, k)) }); });
  movers.push({ kind: 'hold', i: 0, x: h.gx, y: h.gy, steps: [[...T.gateLeaf(h.gx, h.gy, false), ...T.altar(h.altar.x, h.altar.y)], T.gateLeaf(h.gx, h.gy, true)] });
  const on = (q.layout as any).ways.a1.way, along: 'x' | 'y' = on.dir[0] === 'y' ? 'x' : 'y';
  T.cleft(on.at.x, on.at.y, along, on.dir[1] === '-');
  movers.push({ kind: 'onward', i: 0, x: on.at.x, y: on.at.y, steps: [9, 7, 5, 3, 1].map((n) => T.heap(on.at.x, on.at.y, along, n)) });
  A.setTags(() => 0);
  A.seal();
  const W = (q.layout as any).waypoint;
  // (which wall burns, by two tiles, for the shades of whoever walks there)
  let lamp = '';
  for (let j = 0; j < L.h; j += 2) for (let i = 0; i < L.w; i += 2) lamp += sideAt(i + 1, j + 1) < 0 ? '0' : '1';
  return { movers, more: { marks: W ? [[W.x, W.y]] : [], pipes, start, boss, lamp: { w: Math.ceil(L.w / 2), z: lamp.replace(/(.)\1*/g, (m) => `${m[0]}${m.length},`) }, heard: heard(L as Layout), strings: strings(q.way, (q.layout as any).rooms) } };
}
