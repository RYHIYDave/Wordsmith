// WHAT LIES OVER THE QUARRY'S EDGE (art/quarry_anew.ts is the quarry): one wide picture under everything, sliding a little as he goes and
// closing on itself from left to right: the pit's far side in THREE DEPTHS, each paler and simpler than the one before
// it: the near wall in its benches, a stair cut in it from top to bottom, a great arm half hewn, the empty bed a statue was taken from; a second
// wall behind it; the mountain. Below, the pit's floor in the haze.
// AND HE IS IN IT, AT THE VERY SIZE HE HAS IN HIS HALL (SIZE: nobody may meet a smaller man than he was promised), half cut free, four times over, each time more of him (HIM: pictures of their own that Godot lays
// into the wall as the hero comes on: quarry_anew.gd). He is a solid like the rest, under the same late sun, from the left.
// The eye looks along y, a little down; x goes right, z up; all in dots.
import { h2, noise } from './solid/shapes';

export const PW = 1792, PH = 800;
type RGB = [number, number, number];
export const COLOURS: RGB[] = [[0, 0, 0]];
const lerp = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t)) as RGB;
const ramp = (n: number, ...c: RGB[]): number => { const at = COLOURS.length; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)); COLOURS.push(lerp(c[k], c[k + 1], t - k)); } return at; };
const SKY = ramp(6, [120, 160, 190], [168, 190, 196], [214, 210, 190]);
/** The near wall: a deep blue shade, a warm light; the second paler and closer together; the third all but the sky's own. */
const WALL = ramp(9, [38, 50, 84], [52, 66, 102], [66, 80, 109], [104, 106, 128], [160, 142, 136], [196, 172, 146], [222, 200, 164]);
const WALL2 = ramp(6, [92, 112, 146], [112, 130, 156], [146, 150, 158], [180, 172, 162], [200, 188, 168]);
const WALL3 = ramp(4, [132, 156, 178], [150, 168, 180], [178, 184, 178], [194, 192, 176]);
/** Him: the same stone, harder. */
const HIS = ramp(9, [30, 34, 64], [44, 52, 86], [62, 70, 106], [92, 92, 124], [136, 122, 136], [182, 158, 142], [216, 190, 156], [240, 222, 188]);
const TREE = ramp(4, [28, 52, 70], [40, 68, 78], [58, 88, 82], [94, 118, 88]);
const PIT = ramp(9, [58, 74, 108], [78, 94, 122], [102, 116, 138], [128, 136, 148], [156, 154, 150], [184, 174, 152], [206, 192, 162]);
const POOL = ramp(4, [44, 78, 98], [62, 104, 118], [100, 142, 144], [196, 206, 186]);
const TIMBER = ramp(4, [70, 58, 96], [110, 82, 96], [160, 118, 100], [208, 168, 124]);
export const WOOD = TIMBER;

const mx = Math.max, mn = Math.min, ab = Math.abs;
const wrap = (x: number): number => ((x % PW) + PW) % PW;
/** Noise that closes on itself over the picture's width (`n` waves of it). */
const round = (x: number, n: number, y: number, s: number): number => { const u = (wrap(x) / PW) * n, i = Math.floor(u), f = u - i, k = f * f * (3 - 2 * f); return noise(i, y, s) * (1 - k) + noise((i + 1) % n, y, s) * k; };
/** Where he is in the picture: his middle, and the rectangle of his own pictures. */
export const HIM = { x: 1010, x0: 770, y0: 60, w: 480, h: 440, stages: 4 };
const FOOT = 505, DIP = 0.34, C = Math.sqrt(1 - DIP * DIP);
// (a dot (sx, sy) sees what lies on the line x = sx, y * DIP - z * C = sy - FOOT)

/** The near wall's lifts: few and high. */
const BEN = [[0, -58], [92, -26], [190, 12], [300, 52]];
/** How high it stands: whole where he is in it, broken down in great blocks to either side. */
const near0 = (x: number): number => ab(((x - HIM.x + PW * 1.5) % PW) - PW / 2);
const crest = (x: number): number => { const d = near0(x), k = Math.floor(round(x, 13, 2, 9) * 5); return d < 262 ? 470 : d < 340 ? 392 : 212 + k * 42; };
const ARM = 1590, STAIR = 330, EMPTY = 610; // (where its few big things are)
/** The wall's front at height z of lift k: straight cuts, set back and out by whole blocks, broad ones. */
const front = (x: number, k: number): number => {
  if (x > HIM.x - 190 && x < HIM.x + 300) return BEN[0][1] + 34; // (smooth behind him: his shadow lies long on it)
  const a = Math.round(round(x, 7, k * 0.35, 5) * 4) * 20 - 40, b = Math.floor(round(x, 17, k + 3, 6) * 3) * 13, u = ab(wrap(x - EMPTY + PW / 2) - PW / 2);
  return BEN[k][1] + a + b + (near0(x) < 250 ? 6 : 0) + (u < 120 ? -b - a - k * 26 : 0);
};
let stage = -1;
const box = (x: number, y: number, z: number, a: number, b: number, c: number, p: number, q: number, r: number): number => mx(ab(x - a) - p, ab(y - b) - q, ab(z - c) - r);
/** Between a ball and a block: broad planes, blunt edges. */
const lump = (x: number, y: number, z: number, a: number, b: number, c: number, p: number, q: number, r: number): number => { const u = ab((x - a) / p), v = ab((y - b) / q), w = ab((z - c) / r); return (mx(u, v, w, (u + v) * 0.74, (v + w) * 0.74, (u + w) * 0.74, (u + v + w) * 0.6) - 1) * mn(p, q, r) * 0.8; };
const limb = (x: number, y: number, z: number, a: number[], b: number[], ra: number, rb: number): number => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)));
  const fx = ab(px - ux * t), fy = ab(py - uy * t), fz = ab(pz - uz * t);
  return (mx(fx, fy, fz, (fx + fy) * 0.74, (fy + fz) * 0.74, (fx + fz) * 0.74) - ra - (rb - ra) * t) * 0.85;
};
let what = 0; // 1 the wall, 2 he, 3 rock not yet cut away from him
/** The outline of what was taken from the empty bed: a robed figure like a bell, sloping shoulders, a bowed head. No arms held out. */
function bedOf(u: number, z: number): number { const a = ab(u); return mn(mx(a - 62 - mx(0, 150 - z) * 0.2 + mx(0, z - 150) * 0.75, z - 212, 8 - z), Math.hypot(u * 1.15, z - 214) - 34); }
/** How big he is here to the numbers he is built in, and what he stands on: so his head and crown are 90 dots broad, his shoulders 230, as in his hall. */
const SIZE = 0.6, STANDS = 136;
function him(x0: number, y0: number, z0: number): number {
  const x = (x0 - HIM.x) / SIZE, y = y0 / SIZE + 26, z = (z0 - STANDS) / SIZE;
  return body(x, y, z) * SIZE;
}
function body(x: number, y: number, z: number): number {
  // the trunk: a chest as broad as a house front, his belly going back into the rock; the slope from his neck out to his shoulders
  let d = lump(x, y, z, 0, -22, 226, 146, 76, 84);
  d = mn(d, lump(x, y, z, -60, -76, 236, 66, 36, 42), lump(x, y, z, 62, -72, 236, 66, 36, 42), lump(x, y, z, 0, -30, 130, 100, 62, 86));
  d = mn(d, limb(x, y, z, [-20, -34, 306], [-136, -38, 276], 40, 46), limb(x, y, z, [20, -34, 306], [134, -30, 274], 40, 46));
  // (the plates of his belly)
  for (let i = 0; i < 3; i++) d = mn(d, box(x, y, z, -19, -88, 178 - i * 31, 17 - i, 11, 13), box(x, y, z, 19, -86, 178 - i * 31, 17 - i, 11, 13));
  // his right arm free: elbow out, forearm across on the ledge, the fist closed on it
  d = mn(d, lump(x, y, z, -156, -44, 262, 52, 56, 56), limb(x, y, z, [-166, -50, 250], [-192, -84, 160], 43, 36), limb(x, y, z, [-192, -86, 156], [-112, -140, 118], 38, 27));
  d = mn(d, lump(x, y, z, -80, -148, 114, 36, 28, 30));
  for (let i = 0; i < 4; i++) d = mn(d, box(x, y, z, -104 + i * 15.5, -176, 112 - ab(i - 1.4) * 2, 6.6, 9, 17));
  // his left arm hanging into the stone
  d = mn(d, lump(x, y, z, 154, -34, 260, 52, 54, 54), limb(x, y, z, [166, -38, 246], [184, -40, 110], 43, 36));
  // his neck, his head a little bowed: a heavy brow, deep eyes, a broken nose, a square jaw
  d = mn(d, limb(x, y, z, [0, -30, 290], [-6, -76, 326], 46, 42));
  const B = 1.24, hx = (x + 8 + (z - 340) * 0.06) / B, hy = (y + 104) / B, hz = (z - 344) / B, u = hy * 0.99 + hz * 0.12, w = hz * 0.99 - hy * 0.12, a = ab(hx);
  let h = lump(hx, u, w, 0, 4, 12, 50, 46, 50);
  h = mn(h, lump(hx, u, w, 0, -22, -30, 40, 34, 30), lump(a, u, w, 27, -36, -9, 17, 13, 12));
  h = mn(h, mx(box(a, u, w, 21, -44, 20, 23, 12, 8.5), w - 22 - a * 0.22));
  h = mx(h, -lump(a, u, w, 20, -47, 4, 13, 16, 8.5), -box(hx, u, w, 2, -56, -33, 22, 12, 2.6));
  h = mn(h, mx(a - 6.5 - mx(0, 12 - w) * 0.24, ab(u + 44 + w * 0.36) - 12, ab(w - 3) - 16));
  // his crown: splinters of the rock, unlike one another
  for (let i = 0; i < 9; i++) {
    const t = -1.75 + i * 0.44, c = Math.sin(t) * 46, e = -Math.cos(t) * 32 + 6, l = [34, 56, 38, 62, 44, 70, 36, 58, 32][i], q = (w - 32) / l;
    if (q > -0.3 && q < 1) h = mn(h, mx(ab(hx - c * (1 + q * 0.3)) - 11 * (1 - q), ab(u - e * (1 + q * 0.2)) - 10 * (1 - q)) * 0.8);
  }
  return mn(d, h * B);
}
/** The rock not yet cut away: blocks in front of him, fewer each time. */
function uncut(x0: number, y0: number, z0: number): number {
  const x = (x0 - HIM.x) / SIZE, y = y0 / SIZE + 26, z = (z0 - STANDS) / SIZE, i = Math.floor((x + 300) / 62), low = [104, 62, 22, -8][stage] + (h2(i, stage, 3) - 0.5) * 34;
  let d = mx(z - low, -100 - h2(i, stage, 4) * 26 + z / 6 - y, ab(x) - 218);
  // (at first one block still stands before his left arm)
  if (stage < 2) d = mn(d, mx(ab(x - 196) - 40, z - 214 + stage * 70, -96 - y));
  // (the ledge his arm lies on is never cut; and under him the great block he is hewn from)
  return mn(d, mx(z - 88, -168 - y, ab(x + 96) - 74), mx(z + 4, -176 + h2(i, 7, 5) * 24 - y, ab(x) - 236)) * SIZE;
}
function near(x: number, y: number, z: number): number {
  let d = z + 0; // (the pit's floor)
  what = 0;
  const g = stage >= 0 && ab(x - HIM.x) < 170;
  for (let k = 0; k < BEN.length; k++) {
    const c = crest(x), top = mn(c, k + 1 < BEN.length ? BEN[k + 1][0] : c);
    if (top <= BEN[k][0]) continue;
    let e = mx(z - top, front(x, k) - y);
    // (the empty bed: his like was taken out of the wall here, whole)
    const u = wrap(x - EMPTY + PW / 2) - PW / 2;
    if (ab(u) < 88) e = mx(e, -mx(ab(u) - 88, y - front(x, 0) - 110, bedOf(u / 0.84, (z - 34) / 0.84) * 0.84));
    e = mx(e, y - 150); // (past its brow it falls away: what stands behind is seen over it)
    if (e < d) { d = e; what = 1; }
  }
  // a stair cut slantwise from the brow to the pit's floor, each step a step
  const sx = wrap(x - STAIR + PW / 2) - PW / 2;
  if (ab(sx) < 190) { const q = Math.floor((sx + 170) / 5), e = mx(z - q * 5, ab(sx) - 170, -96 - y, z - crest(x) - 4) * 0.7; if (e < d) { d = e; what = 1; } }
  // the arm, elbow in the wall, its fist up over the brow, only the half of it hewn round
  const ax = wrap(x - ARM + PW / 2) - PW / 2;
  if (ab(ax) < 170) {
    const K = 0.6, X = ax / K, Y0 = y / K + 30, Z = (z - 70) / K;
    let e = mn(limb(X, Y0, Z, [-120, 10, 60], [-34, -70, 96], 40, 40), limb(X, Y0, Z, [-34, -70, 96], [30, -78, 236], 38, 27), lump(X, Y0, Z, 34, -84, 274, 44, 34, 36));
    for (let i = 0; i < 4; i++) e = mn(e, box(X, Y0, Z, 6 + i * 19, -112, 282 - ab(i - 1.4) * 4, 8, 12, 20));
    e = mn(e, box(X, Y0, Z, 60, -60, 118, 58, 60, 62 + (X > 60 ? -20 : 0)));
    e *= K;
    e = mn(e, mx(ab(ax + 6) - 84, -70 - y, z - 92)); // (the block it is hewn from)
    if (e < d) { d = e; what = 2; }
  }
  if (g) {
    const e = him(x, y, z), f = uncut(x, y, z);
    if (f < d) { d = f; what = 3; }
    if (e < d) { d = e; what = 2; }
  }
  return d;
}
const LX = -0.74, LY = -0.36, LZ = 0.57;
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number): number {
  let t = 0;
  for (let n = 0; n < 190 && t < far; n++) { const d = near(x + dx * t, y + dy * t, z + dz * t); if (d < 0.35) return t; t += mx(0.5, mn(40, d * 0.8)); }
  return -1;
}
/** Pines along a brow, seen from far: small dark points, in stands. */
function trees(x: number, y: number, brow: number): number {
  let c = 0;
  for (let k = 0; k < 2; k++) for (let q = -2; q <= 2; q++) {
    const i = Math.floor(x / 9) + q, at = i * 9 + h2(((i % 199) + 199) % 199, k, 21) * 9, on = round(at, 30, k, 22);
    if (on < 0.42) continue;
    const h = (16 + 20 * h2(((i % 199) + 199) % 199, k, 23)) * (0.7 + on * 0.6), t = (brow + 5 * k - y) / h, u = x - at;
    if (t < -0.1 || t > 1) continue;
    const w = (1 - t) * h * 0.27 * (0.72 + 0.28 * (((1 - t) * 4) % 1));
    if (ab(u) < w + 0.4) c = TREE + (u < -w * 0.2 ? (k ? 2 : 1) : k);
  }
  return c;
}
/** The walls behind the near one: flat shapes with steps in their crests; the light on the left of each block; no work on them. */
function behind(x: number, y: number): number {
  const c2 = 118 - Math.floor(round(x, 9, 3, 71) * 5) * 17 - Math.floor(round(x, 31, 3, 72) * 3) * 6, c3 = 66 - round(x, 6, 5, 73) * 62 - Math.floor(round(x, 44, 5, 74) * 3) * 4;
  const T = trees2(x, y, c2);
  if (T) return T;
  if (y >= c2) {
    const d = y - c2, l = Math.floor(d / 44), i = Math.floor(round(x, 23, l, 75) * 7), next = Math.floor(round(x + 7, 23, l, 75) * 7), tread = d - l * 44 < 6;
    return WALL2 + (tread ? 5 : next > i ? 4 : next < i ? 0 : i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 1) ;
  }
  if (y >= c3) return WALL3 + (y - c3 < 3 ? 3 : round(x, 21, 1, 76) > 0.55 ? 1 : 0);
  return SKY + mx(0, mn(5, Math.round(y / 24 + (noise(x * 0.004, y * 0.03, 31) - 0.5))));
}
function trees2(x: number, y: number, brow: number): number {
  const i = Math.floor(x / 6), h = (6 + 9 * h2(((i % 298) + 298) % 298, 1, 77)), t = (brow + 1 - y) / h, on = round(i * 6, 24, 2, 78) > 0.5;
  return on && t > 0 && t < 1 && ab(x - i * 6 - 3) < (1 - t) * 3 ? TREE + 3 : 0;
}
/** A dot of the picture; `s`: which of his stages (-1: the wall alone, before he was begun or after he has gone). */
export function dot(x: number, y: number, s = -1): number {
  stage = s;
  const dy = C, dz = -DIP, Z = (FOOT - y) / C, t0 = -340; // (the eye's line: z falls as y grows)
  const oy = t0, oz = Z + (t0 * DIP) / C * -1, t = march(x, oy, oz, 0, dy, dz, 1100);
  const brow = (): number => { const c = crest(x); let k = BEN.length - 1; while (k > 0 && BEN[k][0] >= c) k--; return FOOT - c * C + front(x, k) * DIP; };
  const put = (row: number, n: number, v: number): number => row + mx(0, mn(n - 1, Math.round(v)));
  const tr = y < brow() + 8 ? trees(x, y, brow()) : 0;
  // (what lies past the near wall's crest is one of the two behind it)
  if (t < 0 || oz + dz * t > 700 || oy + dy * t > 330) return tr || behind(x, y);
  const py = oy + dy * t, pz = oz + dz * t;
  near(x, py, pz);
  const w = what;
  if (w === 0) {
    // the pit's floor: pale beds and the dust over them; a pool the colour of milk under the wall; a road; all lost lower down in the haze
    const u = noise(wrap(x) * 0.006 + (x > PW / 2 ? 0 : 0), y * 0.03, 41), px = ab(wrap(x - 560 + PW / 2) - PW / 2) / 190, q = Math.hypot(px, (y - 566) / 25) + (round(x, 40, y * 0.02, 42) - 0.5) * 0.3;
    if (q < 1) return put(POOL, 4, q > 0.95 ? 0 : q > 0.86 ? 0 : 1 + (noise(x * 0.02, y * 0.3, 43) > 0.6 ? 1 : 0));
    const road = ab(y - 600 - Math.sin((x / PW) * 12.566) * 26 - 8 * Math.sin((x / PW) * 37.7)) < 3.4, bed = Math.floor((x + y * 1.6) / 88) + Math.floor(y / 21) * 7;
    const k = mn(1, mx(0, (y - 560) / 150));
    let v = 4.6 + (h2(bed, 3, 44) - 0.5) * 2.0 * (1 - k) + (u - 0.5) * 1.6 * (1 - k);
    if (road) v += 1.6 * (1 - k);
    // (the wall's own shadow over the pit's floor, cut in blocks)
    const sh = 548 + Math.floor(round(x + 40, 11, 1, 45) * 4) * 14;
    if (y < sh) v -= 3;
    return put(PIT, 9, v * (1 - k) + 3.4 * k);
  }
  const e = 0.8, nx = near(x + e, py, pz) - near(x - e, py, pz), ny = near(x, py + e, pz) - near(x, py - e, pz), nz = near(x, py, pz + e) - near(x, py, pz - e), l = Math.hypot(nx, ny, nz) || 1;
  const face = (nx * LX + ny * LY + nz * LZ) / l, up = nz / l, lit = face > 0.05 && march(x + (nx / l) * 2, py + (ny / l) * 2, pz + (nz / l) * 2, LX, LY, LZ, 420) < 0;
  const r = 9, ao = mn(1, 0.45 + (0.55 * mx(0, near(x + (nx / l) * r, py + (ny / l) * r, pz + (nz / l) * r))) / r);
  if (w === 2) {
    const v = (1.0 + 1.2 * mx(0, up) - 0.7 * (nx / l > 0.4 ? 1 : 0) + 0.5 * mx(0, -ny / l)) * ao + (lit ? 1.4 + 3.6 * face : 0);
    return put(HIS, 9, v);
  }
  if (tr && w === 1 && pz > crest(x) - 60) return tr;
  let v = (1.5 + 1.4 * mx(0, up) - 0.9 * (nx / l > 0.4 ? 1 : 0)) * ao + (lit ? 1.0 + 2.9 * face : 0);
  if (ab(wrap(x - EMPTY + PW / 2) - PW / 2) < 104 && py > front(x, 0) + 60 && pz > 10) return put(WALL, 9, up > 0.5 ? 2 : 1); // (deep in the empty bed: flat dark)
  // (its courses; the drill's half holes on a few blocks; stains under a brow; the foot goes paler into the haze)
  if (up < 0.5) {
    const c = Math.floor(pz / 11), i = Math.floor(wrap(x + (c & 1) * 13) / 25.6), g = h2(i, c, 51), seen = noise(x * 0.02, pz * 0.03, 54) > 0.56;
    if (seen && (wrap(x + (c & 1) * 13) % 25.6 < 1 || pz - c * 11 < 1.1)) v -= 0.45;
    if (g < 0.06) v -= 0.5; else if (g > 0.95) v += 0.4;
    const G0 = Math.floor(pz / 48), gi = h2(Math.floor(wrap(x) / 64), G0, 55);
    if (gi < 0.14 && x % 4 < 1.2 && pz - G0 * 48 > 28) v -= 0.5;
    // (stains of rust run down from two of its beds)
    if (ab(pz - 262 - round(x, 5, 1, 53) * 30) < 5) v -= 0.8;
  }
  const h = mn(1, mx(0, 1 - pz / 120));
  return put(WALL, 9, v * (1 - h * 0.4) + 3.4 * h * 0.4);
}
/** His outline alone, as the sun lays it on the floor of his hall through the hole he leaves: his feet at the wall, his crown toward the eye. */
export function shadowOf(u: number, v: number): number {
  // (his whole figure as he tore through: legs apart, arms out from his sides, so that the light stands between them; v 0 his soles, 1 his crown)
  const x = (u - 0.5) * 2, a = ab(x), z = v, side = (p: number[], q: number[], r: number, s: number): boolean => { const dx = q[0] - p[0], dy = q[1] - p[1], t = mn(1, mx(0, ((a - p[0]) * dx + (z - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a - p[0] - dx * t, (z - p[1] - dy * t) * 1.0) < r + (s - r) * t; };
  if (side([0.33, 0.0], [0.2, 0.36], 0.1, 0.15)) return 1; // (his legs)
  if (z > 0.3 && z < 0.72 && a < 0.27 + (z - 0.3) * 0.42) return 1; // (his trunk)
  if (side([0.5, 0.68], [0.84, 0.5], 0.13, 0.1) || side([0.84, 0.5], [0.7, 0.24], 0.1, 0.085) || Math.hypot(a - 0.69, z - 0.2) < 0.115) return 1; // (his arms, his fists)
  if (z > 0.66 && z < 0.88 && a < 0.155 - mx(0, 0.75 - z) * 0.3) return 1; // (his head)
  for (let i = -2; i <= 2; i++) if (z >= 0.86 && z < 0.97 + (i & 1) * 0.03 && ab(x - i * 0.072 * (1 + (z - 0.86) * 3)) < 0.036 * (1 - (z - 0.86) / 0.13)) return 1; // (its crown)
  return 0;
}
/** THE SCAFFOLD ON HIS CHEST, a picture of its own: Godot lets it rise and sink as he breathes. */
export const SCAFF = { x: HIM.x - 58, y: 246, w: 110, h: 110 };
export function scaff(X: number, Y: number): number {
  const x = X * 1.6, y = Y * 1.6;
  // poles, three floors of boards, braces, a ladder; two men no taller than his thumb
  const pole = [6, 48, 92, 134, 168], T = TIMBER;
  const men = (a: number, b: number): number => { const u = x - a, v = y - b; return ab(u) < 1.6 && v > -4 && v <= 0 ? T : Math.hypot(u, v + 6) < 1.9 ? T + 2 : ab(u) < 2.6 && v > -4 && v < -2 ? T + 1 : 0; };
  const m = men(66, 57) || men(118, 113) || men(30, 113);
  if (m) return m;
  for (const [b, a, c] of [[58, 40, 150], [114, 0, 174], [168, 0, 174]]) if (y >= b && y < b + 4 && x >= a && x < c && !((x + b) % 23 < 1)) return y < b + 2 ? T + 3 : T + 1;
  for (const p of pole) if (x >= p && x < p + 3 && y > [48, 20, 26, 40, 74][pole.indexOf(p)]) return x === p ? T + 2 : T;
  for (const [a, b, c, d] of [[6, 168, 48, 118], [92, 114, 134, 62], [134, 168, 168, 118], [48, 114, 92, 62]]) { const t = (x - a) / (c - a); if (t > 0 && t < 1 && ab(y - b - (d - b) * t) < 1.5) return T + 1; }
  if (x > 100 && x < 110 && y > 112 && y < 168 && (x < 102 || x > 107 || y % 7 < 2)) return T + 2;
  if (x > 70 && x < 80 && y > 58 && y < 114 && (x < 72 || x > 77 || y % 7 < 2)) return T + 2;
  return 0;
}
export const tones = (): { night: RGB[]; day: RGB[] } => ({ night: COLOURS, day: COLOURS });
