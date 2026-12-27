// WHAT LIES BELOW THE HEADSMAN'S YARDS (in place of yard_deep.ts, which had a horizon, a moon and stars): what one really sees looking down from a castle at
// night, in the game's own projection. No sky anywhere. Far below: the prison's town, its lanes, its river, a lantern here and there; out of it stands a lower
// rock with the lower castle on it, and a bridge on tall piers goes over to it. The deeper the smaller, the paler, the calmer; thin mist lies in the lanes.
//   HOW IT IS MADE: a map of heights, one for each dot of the ground, as the eye lays it on the screen: what stands `h` dots high at (x, y) is seen at (x, y - h). Painted
//     from the far edge to the near one, column by column. The moon's light comes from the same side as on the walls (yard_anew.ts), a little steeper.
//   IT CLOSES ON ITSELF both ways, from left to right and from top to bottom: there is no edge anywhere (yard_anew.gd WRAPPED).
//   On the ground: U = y + x / 2, V = y - x / 2 (a tile's two sides); only such directions are built in as give a clean line of dots (TURN).
import { h2 } from './solid/shapes';

export const PW = 1792, PH = 800;
type RGB = [number, number, number];
export const COLOURS: RGB[] = [[0, 0, 0]];
const set = (...c: RGB[]): number => { const at = COLOURS.length; COLOURS.push(...c); return at; };
/** Each depth its own few tones: [0 lane in the shade, 1 lane in the light and walls in the shade, 2 roof in the shade, 3 wall in the light, 4 roof in the light]. */
const TOWN = set([24, 36, 70], [32, 46, 82], [37, 54, 90], [44, 62, 98], [54, 75, 110]);
const TILE = set([30, 38, 76], [34, 46, 84], [40, 52, 92], [46, 60, 100], [58, 73, 112]); // (roofs of tile among those of slate)
const WARD = set([17, 23, 52], [26, 33, 66], [29, 45, 78], [48, 56, 90], [58, 82, 108]);
const ROCK = set([20, 27, 58], [27, 36, 70], [36, 47, 83], [47, 60, 96]);
const RIVER = set([27, 42, 80], [33, 50, 90], [44, 64, 104]);
const FOG = set([50, 68, 106], [57, 77, 115], [64, 86, 123]);
const TREE = set([20, 36, 66], [27, 48, 78], [36, 60, 88]);
const LAMP = set([52, 50, 80], [86, 68, 82], [226, 150, 80], [255, 222, 146]);

const mn = Math.min, mx = Math.max, ab = Math.abs, N = PW * PH;
const wx = (x: number): number => ((x % PW) + PW) % PW, wy = (y: number): number => ((y % PH) + PH) % PH;
const at = (x: number, y: number): number => wy(Math.round(y)) * PW + wx(Math.round(x));
/** Noise that closes on itself both ways: nx by ny of its cells to the picture. */
const per = (x: number, y: number, nx: number, ny: number, s: number): number => {
  const u = (x / PW) * nx, v = (y / PH) * ny, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (m: number, n: number): number => h2(((m % nx) + nx) % nx, ((n % ny) + ny) % ny, s);
  return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q;
};
let deepY: Int16Array, hi: Float32Array, top: Uint8Array, side: Uint8Array, own: Uint16Array, busy: Uint8Array, out: Uint8Array;
/** What a dot of the ground carries: how high it is, what its top is (`top`: a kind below), what its near side is made of. */
const GROUND = 0, ROOF = 1, ROOF2 = 2, STONE = 3, WATER = 4, LEAF = 5, CRAG = 6, WALK = 7, COURT = 8;
type Thing = { a: number; lit: number; ward: boolean; k: number; L: number; W: number; x: number; y: number; z: number; w: number; arch?: number };
const things: Thing[] = [{ a: 0, lit: -1, ward: false, k: 0, L: 0, W: 0, x: 0, y: 0, z: 0, w: 0 }];
/** (the ways to build: 0, a quarter more or less, and a half turn between: each gives lines of 1:2, 1:1, 1:4 or level) */
const TURN = [0, Math.atan(1 / 3), -Math.atan(1 / 3), Math.PI / 4];
const near = (a: number): number => { let b = 0, d = 9; for (const t of TURN) for (let q = -2; q < 3; q++) { const e = ab(a - t - (q * Math.PI) / 2); if (e < d) (d = e), (b = t + (q * Math.PI) / 2); } return b; };

// --- what is built ---
/** Every dot of the ground within a turned box, L by W about (x, y): f(where, along, across). */
function over(x: number, y: number, a: number, L: number, W: number, f: (c: number, p: number, q: number, X: number, Y: number) => void): void {
  const c = Math.cos(a), s = Math.sin(a), r = Math.hypot(L, W) / 2 + 2;
  for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r * 1.45); X <= x + r * 1.45; X++) {
    const dx = X + 0.5 - x, dy = Y + 0.5 - y, U = dy + dx / 2, V = dy - dx / 2, p = U * c + V * s, q = V * c - U * s;
    if (ab(p) <= L / 2 && ab(q) <= W / 2) f(at(X, Y), p, q, X, Y);
  }
}
const free = (x: number, y: number, a: number, L: number, W: number): boolean => { let ok = true; over(x, y, a, L, W, (c) => { if (busy[c]) ok = false; }); return ok; };
/** A house: walls, a gabled roof, a chimney now and then. */
function house(x: number, y: number, a: number, L: number, W: number, wall: number, s: number, ward = false, steep = 0.95): void {
  const n = things.length, base = hi[at(x, y)], rise = (W / 2) * steep, lit = h2(s, 5, 3) < 0.13 ? Math.floor(h2(s, 6, 3) * 3) : -1;
  things.push({ a, lit, ward, k: 0, L, W, x, y, z: base, w: wall });
  const kind = h2(s, 7, 3) < 0.36 ? ROOF2 : ROOF;
  over(x, y, a, L + 2, W + 2, (c) => { busy[c] = 1; });
  over(x, y, a, L, W, (c, _p, q) => { hi[c] = base + wall + rise * (1 - ab(q) / (W / 2)); top[c] = kind; side[c] = STONE; own[c] = n * 2 + (q > 0 ? 1 : 0); });
  if (h2(s, 8, 3) < 0.55) { // (its chimney)
    const p = L * (h2(s, 9, 3) < 0.5 ? -0.32 : 0.3), q = W * 0.12, cx = p * Math.cos(a) - q * Math.sin(a), cy = p * Math.sin(a) + q * Math.cos(a), m = things.length;
    things.push({ a, lit: -1, ward, k: 1, L: 4, W: 4, x, y, z: base, w: wall });
    over(x + cx - cy, y + (cx + cy) / 2, a, 4, 4, (c) => { hi[c] = base + wall + rise + 5; top[c] = STONE; side[c] = STONE; own[c] = m * 2; });
  }
}
/** A tower: square, or round with a pointed cap; or battlements about a flat head. */
function tower(x: number, y: number, a: number, r: number, h: number, cap: number, ward: boolean, round = false): void {
  const n = things.length, base = hi[at(x, y)];
  things.push({ a, lit: h2(n, 3, 5) < 0.4 ? 1 : -1, ward, k: 2, L: r * 2, W: r * 2, x, y, z: base, w: h });
  over(x, y, a, r * 2 + 3, r * 2 + 3, (c) => { busy[c] = 1; });
  over(x, y, a, r * 2, r * 2, (c, p, q) => {
    const d = round ? Math.hypot(p, q) : mx(ab(p), ab(q));
    if (d > r) return;
    if (cap) { hi[c] = base + h + cap * (1 - d / r); top[c] = ROOF; own[c] = n * 2 + (round ? (p * 0.8 - q * 0.6 > 0 ? 1 : 0) : 0); if (!round) own[c] = n * 2 + (ab(p) > ab(q) ? (p > 0 ? 1 : 0) : 0), (things[n].k = 3); }
    else { const rim = d > r - 3.2; hi[c] = base + h + (rim ? (round ? (Math.floor((Math.atan2(q, p) + 9) / 0.7) & 1) : ab(p) > r - 6 && ab(q) > r - 6) ? 5 : 2 : 0); top[c] = WALK; own[c] = n * 2; }
    side[c] = STONE;
  });
}
/** A wall one walks on, from one place to another, h high over what lies under its beginning. */
function wall(x0: number, y0: number, x1: number, y1: number, w: number, h: number, ward: boolean, z = hi[at(x0, y0)], arch = 0): void {
  const dx = x1 - x0, dy = y1 - y0, U = dy + dx / 2, V = dy - dx / 2, L = Math.hypot(U, V), a = Math.atan2(V, U), n = things.length;
  things.push({ a, lit: -1, ward, k: 4, L, W: w, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, w: h, arch });
  over((x0 + x1) / 2, (y0 + y1) / 2, a, L, w, (c, p, q) => {
    const t = z + h + (ab(q) > w / 2 - 2 ? (arch ? 4 : (Math.floor((p + 4000) / 7) & 1) ? 4 : 2) : 0);
    busy[c] = 1;
    if (t > hi[c]) { hi[c] = t; top[c] = WALK; side[c] = STONE; own[c] = n * 2; }
  });
}
const tree = (x: number, y: number, r: number): void => { over(x, y, 0, r * 2, r * 2, (c, p, q) => { const d = Math.hypot(p, q) / r; if (d < 1 && !busy[c]) { hi[c] += r * 1.5 * Math.sqrt(1 - d * d) + 1; top[c] = LEAF; side[c] = LEAF; own[c] = 0; } }); };

// --- where it stands ---
type P = [number, number];
/** The river: it comes in on the left and goes out on the right, at the same height. */
const riverAt = (x: number): number => 560 + 70 * Math.sin((x / PW) * 2 * Math.PI + 2.4) + 30 * Math.sin((x / PW) * 6 * Math.PI + 0.7);
/** The lower rock, a shape of straight sides: the lower castle stands on it. */
const CRAGS: { p: P[]; z: number }[] = [
  { p: [[560, 250], [700, 180], [840, 190], [1000, 270], [1010, 330], [860, 405], [700, 395], [590, 340]], z: 118 },
  { p: [[1420, 110], [1540, 60], [1680, 130], [1690, 190], [1560, 250], [1440, 200]], z: 96 },
];
let round1 = 0; // (how far along its sides the nearest place of them is)
const inPoly = (p: P[], x: number, y: number): number => { // (how far within its sides, in the ground's own measure; below 0 outside)
  let d = 1e9, on = false, run = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i], [bx, by] = p[j], ux = bx - ax, uy = (by - ay) * 2, qx = x - ax, qy = (y - ay) * 2, t = mx(0, mn(1, (qx * ux + qy * uy) / (ux * ux + uy * uy)));
    const e = Math.hypot(qx - ux * t, qy - uy * t), l = Math.hypot(ux, uy);
    if (e < d) (d = e), (round1 = run + (1 - t) * l);
    run += l;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) on = !on;
  }
  return on ? d : -d;
};
/** A line of straight pieces through chance heights, one each `w`: spurs and clefts. */
const pointed = (u: number, w: number, s: number): number => { const i = Math.floor(u / w), f = u / w - i; return h2(i, s, 91) * (1 - f) + h2(i + 1, s, 91) * f; };
/** THE ROCK: how high it is `o` outside of its head: first steep, then an apron; it falls in large flat faces. */
const rock = (Z: number, o: number, s: number): number => {
  const w = 26 + 46 * pointed(s, 46, 1) + 12 * pointed(s, 17, 2), k = 0.3 + 0.34 * pointed(s, 61, 3), t = o / w;
  return t >= 1 ? 0 : Z * (t < k ? 1 - (t / k) * 0.42 : 0.58 * (1 - (t - k) / (1 - k)));
};
/** The lanes of the town, each a line of places; those that go off one side come in at the other. */
const LANES: P[][] = [
  [[-20, 96], [150, 60], [330, 110], [470, 96], [640, 60], [820, 84], [1010, 60], [1180, 120], [1330, 96], [1500, 20], [1660, 70], [1792, 96]],
  [[330, 110], [380, 190], [330, 280], [400, 380], [360, 470]],
  [[0, 300], [140, 262], [330, 280], [500, 300], [560, 430], [720, 470], [900, 440], [1080, 420], [1240, 330], [1400, 330], [1560, 330], [1792, 300]],
  [[150, 60], [110, 160], [140, 262], [90, 380], [150, 470]],
  [[1010, 60], [1060, 200], [1080, 420], [1130, 520]],
  [[1330, 96], [1290, 210], [1240, 330], [1290, 420]],
  [[0, 700], [180, 720], [360, 660], [560, 700], [760, 720], [980, 760], [1160, 700], [1360, 660], [1560, 700], [1792, 700]],
  [[360, 660], [400, 800], [330, 910]],
  [[1160, 700], [1120, 800], [1180, 920]],
  [[760, 720], [820, 884]],
  [[1560, 700], [1620, 760], [1660, 870]],
];
/** THE BRIDGE from rock to rock over the town, on tall piers: he who goes over it with a lantern (yard_anew.gd). */
export const BRIDGE = { x0: 998, y0: 304, x1: 1446, y1: 192, z: 100 };

export function lay(): void {
  hi = new Float32Array(N); top = new Uint8Array(N); side = new Uint8Array(N).fill(CRAG); own = new Uint16Array(N); busy = new Uint8Array(N);
  things.length = 1;
  // THE LAND: it rises a little from the river; the rocks
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const c = y * PW + x, r = riverAt(x), d = ab(((y - r + PH * 1.5) % PH) - PH / 2);
    if (d < 21) { hi[c] = -9; top[c] = WATER; busy[c] = 1; continue; }
    if (d < 25) busy[c] = 1;
    let z = 0;
    for (const q of CRAGS) {
      const e = inPoly(q.p, x, y);
      z = mx(z, e > 0 ? q.z : e > -90 ? rock(q.z, -e, round1) : 0);
      if (z > 0) busy[c] = 1;
    }
    hi[c] = z;
    if (z) top[c] = CRAG;
  }
  for (const L of LANES) for (let i = 0; i + 1 < L.length; i++) {
    const [ax, ay] = L[i], [bx, by] = L[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let k = 0; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n; over(x, y, 0, 13, 13, (c, p, q) => { if (Math.hypot(p, q) < 6.4 && !busy[c]) busy[c] = 2; }); }
  }
  lower();
  town();
  shine();
}
/** THE LOWER CASTLE on its rock: a wall with a walk round it, towers at its corners, halls about two courts; on the other rock a gatehouse and a chapel. */
function lower(): void {
  const g = CRAGS[0], z = g.z, ring: P[] = [[600, 262], [704, 210], [830, 216], [968, 285], [968, 322], [852, 380], [712, 372], [612, 324]];
  for (let y = 180; y < 410; y++) for (let x = 560; x < 1012; x++) if (inPoly(ring, x, y) > 0) top[at(x, y)] = COURT;
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; wall(a[0], a[1], b[0], b[1], 9, 22, true, z); });
  ring.forEach(([x, y], i) => tower(x, y, 0, i % 3 === 0 ? 13 : 10, i % 3 === 0 ? 46 : 34, i % 3 === 0 ? 20 : 0, true, i % 2 === 0));
  house(752, 262, near(0), 86, 34, 26, 901, true); house(700, 312, near(Math.PI / 2), 62, 28, 20, 902, true); house(884, 300, near(Math.PI / 2), 70, 30, 24, 903, true);
  house(812, 338, near(0), 48, 24, 16, 904, true); house(640, 288, near(Math.PI / 2), 30, 20, 12, 905, true);
  tower(806, 290, 0, 17, 74, 0, true);
  const g2 = CRAGS[1], r2: P[] = [[1462, 122], [1544, 84], [1650, 140], [1652, 178], [1560, 222], [1470, 186]];
  for (let y = 60; y < 250; y++) for (let x = 1420; x < 1692; x++) if (inPoly(r2, x, y) > 0) top[at(x, y)] = COURT;
  r2.forEach((a, i) => { const b = r2[(i + 1) % r2.length]; wall(a[0], a[1], b[0], b[1], 8, 18, true, g2.z); });
  r2.forEach(([x, y], i) => tower(x, y, 0, 10, 32, i % 2 ? 18 : 0, true, true));
  house(1552, 150, near(0), 74, 30, 26, 911, true, 1.25); tower(1514, 131, 0, 11, 56, 34, true);
  house(1604, 176, near(Math.PI / 2), 34, 22, 14, 912, true);
  wall(BRIDGE.x0, BRIDGE.y0, BRIDGE.x1, BRIDGE.y1, 13, BRIDGE.z, true, 0, 58);
}
/** THE TOWN: houses along the lanes, the rest filled up behind them, gardens and trees where nothing is. */
function town(): void {
  let s = 0;
  LANES.forEach((L, l) => { for (let i = 0; i + 1 < L.length; i++) {
    const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, U = dy + dx / 2, V = dy - dx / 2, n = Math.hypot(U, V), a = Math.atan2(V, U), t = near(a);
    for (const e of [-1, 1]) for (let k = 4; k < n - 4; ) {
      s++;
      const wide = 19 + 9 * h2(s, 1, 9), deep = 17 + 9 * h2(s, 2, 9), gable = h2(s, 3, 9) < 0.4, off = e * (8.5 + deep / 2 + 2), u = k + wide / 2, pu = Math.cos(a) * u - Math.sin(a) * off, pv = Math.sin(a) * u + Math.cos(a) * off, x = ax + pu - pv, y = ay + (pu + pv) / 2;
      if (h2(s, 4, 9) < 0.94 && free(x, y, t, wide, deep)) { if (gable && ab(wide - deep) < 9) house(x, y, t + Math.PI / 2, deep, wide, 11 + 7 * h2(s, 5, 9), s); else house(x, y, t, wide, deep, 9 + 6 * h2(s, 5, 9), s); k += wide + 1.5; } else k += 5;
    }
  } void l; });
  for (let i = 0; i < 5200; i++) {
    const x = h2(i, 21, 9) * PW, y = h2(i, 22, 9) * PH, t = TURN[Math.floor(per(x, y, 5, 3, 31) * 3.99)] + (h2(i, 23, 9) < 0.5 ? Math.PI / 2 : 0), L = (i < 2600 ? 24 : 16) + 12 * h2(i, 24, 9), W = (i < 2600 ? 17 : 12) + 7 * h2(i, 25, 9);
    if (per(x, y, 9, 5, 32) > 0.72) continue; // (gardens)
    if (free(x, y, t, L + 5, W + 5)) house(x, y, t, L, W, 7 + 6 * h2(i, 26, 9), 3000 + i);
  }
  for (let i = 0; i < 2600; i++) { const x = h2(i, 41, 9) * PW, y = h2(i, 42, 9) * PH, r = 4 + 4 * h2(i, 43, 9); if (!busy[at(x, y)] && (per(x, y, 9, 5, 32) > 0.66 || h2(i, 44, 9) < 0.1) && free(x, y, 0, r * 1.6, r * 1.6)) tree(x, y, r); }
}
/** THE LANTERNS in the lanes: [where, how high]. */
const LIGHTS: [number, number][] = [[330, 113], [142, 264], [372, 420], [560, 432], [1062, 210], [1242, 332], [1500, 24], [180, 722], [760, 722], [1160, 702], [900, 442], [1560, 332]];
/** The light's way over the ground for each dot it falls (tiles 1.9, -0.9 for 1 of height on the yards; here half as long: the lanes would have none of it). */
const SX = 1.15, SY = 0.21, HIGH = 230;
const lit = (x: number, y: number, z: number): boolean => { for (let t = 2.5; t < 150 && z + t < HIGH; t += t < 30 ? 1.5 : 3) if (hi[at(x - SX * t, y - SY * t)] > z + t) return false; return true; };
/** How a side that looks along angle `a` of the ground stands to the light, leaning so far (0 upright, else its fall): 0 dark to 1. */
const facing = (a: number, up: number): number => { const nx = Math.cos(a), ny = Math.sin(a), l = Math.hypot(1, up), L = Math.hypot(1.0, 0.47, 1); return (-1.0 * nx + 0.47 * ny + up) / l / L; };
function shine(): void {
  out = new Uint8Array(N); deepY = new Int16Array(N);
  const fog = (x: number, y: number): number => { const n = per(x, y, 7, 5, 61) * 0.62 + per(x, y, 17, 13, 62) * 0.26 + per(x + y, y * 2, 40, 30, 63) * 0.12, r = ab(((y - riverAt(x) + PH * 1.5) % PH) - PH / 2); return (n - 0.5) * 62 + mx(0, 14 - r * 0.14) - 6; };
  for (let x = 0; x < PW; x++) for (let y = 0; y < PH + HIGH; y++) {
    const c = wy(y) * PW + x, h = hi[c], d = wy(y + 1) * PW + x, below = hi[d], r = Math.round(y - h), next = Math.round(y + 1 - below), T = things[own[c] >> 1];
    const t = (r >= -8 && r < PH) ? topDot(x, y, h, c, T) : 0;
    for (let q = mx(0, r); q < mn(PH, mx(r + 1, next)); q++) deepY[q * PW + x] = y;
    if (r >= 0 && r < PH) out[r * PW + x] = t;
    if (next <= r + 1) continue;
    // (what slopes is one face, however steep: no side of it is seen)
    if (own[c] === own[d] && top[c] === top[d] && (top[c] === CRAG || ((top[c] === ROOF || top[c] === ROOF2 || top[c] === LEAF) && h - below < 5))) { for (let q = mx(0, r + 1); q < mn(PH, next); q++) out[q * PW + x] = t || topDot(x, y, h, c, T); continue; }
    // (a side: from its head down to what lies before it)
    const e = edge(x, y, T, c);
    for (let q = mx(0, r + 1); q < mn(PH, next); q++) {
      const z = y - q; // (how high)
      if (T.arch && h - z > 5) { const p = along(x, y, T), u = ab((((p + T.L / 2) / T.arch) % 1) - 0.5) * T.arch, k = T.z + T.w - 9 - z; if (k > 0 && u < T.arch * 0.37 && (k > 20 || Math.hypot(u, 20 - k) < T.arch * 0.37)) { if (q > y - 17) out[q * PW + x] = hi[wy(q) * PW + x] > 40 ? ROCK + 1 : TOWN; continue; } }
      out[q * PW + x] = sideDot(x, y, z, c, T, e, q);
    }
  }
  // THE MIST: it lies level in the lanes, and what is higher stands out of it
  const F = new Uint8Array(N);
  for (let x = 0; x < PW; x++) for (let y = 0; y < PH + HIGH; y++) {
    const c = wy(y) * PW + x, h = hi[c], r = Math.round(y - h), n = Math.round(y + 1 - hi[wy(y + 1) * PW + x]), m = fog(x, y);
    if (r >= 0 && r < PH) F[r * PW + x] = h < m ? fogTone(m - h) : 0;
    for (let q = mx(0, r + 1); q < mn(PH, n); q++) F[q * PW + x] = y - q < m ? fogTone(m - (y - q)) : 0;
  }
  for (let c = 0; c < N; c++) if (F[c] && out[c] < LAMP + 2) out[c] = F[c];
  for (let c = 0; c < N; c++) if (!out[c]) out[c] = ROCK + 1;
  // THE LANTERNS: a point of light on a post, set down on the open lane; its round lies on the stones and climbs the walls that look to it, in two steps
  for (const [x0, y0] of LIGHTS) {
    let x = x0, y = y0, d = 1e9;
    for (let j = -26; j <= 26; j++) for (let i = -40; i <= 40; i++) { const c = at(x0 + i, y0 + j), e = Math.hypot(i, j * 2); if (e < d && y0 + j > 20 && y0 + j < PH - 14 && !hi[c] && deepY[c] === wy(y0 + j) && [[-6, 0], [6, 0], [0, -5], [0, 4]].every(([a, b]) => hi[at(x0 + i + a, y0 + j + b)] < 1)) (d = e), (x = x0 + i), (y = y0 + j); }
    for (let j = -34; j <= 13; j++) for (let i = -25; i <= 25; i++) {
      const c = at(x + i, y + j), g = deepY[c], z = g - (y + j), k = Math.hypot(i, (g - y) * 2, (z - 11) * 1.3), flat = z < 1.5;
      if (k > 25 || out[c] >= LAMP + 2 || (!flat && (top[wy(g) * PW + wx(x + i)] === ROOF || top[wy(g) * PW + wx(x + i)] === ROOF2) && ab(z - hi[wy(g) * PW + wx(x + i)]) < 1.2) || (!flat && g > y)) continue;
      out[c] = LAMP + (k < 17 ? 1 : 0);
    }
    for (let j = -9; j <= 0; j++) out[at(x, y + j)] = WARD;
    for (const [i, j, v] of [[0, -11, 3], [1, -11, 3], [0, -10, 3], [1, -10, 3], [-1, -10, 2], [2, -10, 2], [0, -12, 2], [1, -12, 2], [0, -9, 2], [1, -9, 2]]) out[at(x + i, y + j)] = LAMP + v;
  }
}
const fogTone = (d: number): number => FOG + (d > 14 ? 2 : d > 5 ? 1 : 0);
const along = (x: number, y: number, T: Thing): number => { let dx = x + 0.5 - T.x, dy = y + 0.5 - T.y; dx -= PW * Math.round(dx / PW); dy -= PH * Math.round(dy / PH); return (dy + dx / 2) * Math.cos(T.a) + (dy - dx / 2) * Math.sin(T.a); };
const across = (x: number, y: number, T: Thing): number => { let dx = x + 0.5 - T.x, dy = y + 0.5 - T.y; dx -= PW * Math.round(dx / PW); dy -= PH * Math.round(dy / PH); return (dy - dx / 2) * Math.cos(T.a) - (dy + dx / 2) * Math.sin(T.a); };
function topDot(x: number, y: number, h: number, c: number, T: Thing): number {
  const k = top[c], on = lit(x, y, h + (k === ROOF || k === ROOF2 ? 3.5 : k === CRAG ? 5 : 0.6)), R = T.ward ? WARD : TOWN;
  if (k === ROOF || k === ROOF2) {
    const Q = T.ward ? WARD : k === ROOF2 ? TILE : TOWN;
    if (T.k === 2) return Q + (on && !(own[c] & 1) ? 4 : 2); // (a round cap)
    const a = T.k === 3 ? (ab(along(x, y, T)) > ab(across(x, y, T)) ? T.a + (own[c] & 1 ? 0 : Math.PI) : T.a + (across(x, y, T) > 0 ? 1 : -1) * Math.PI / 2) : T.a + (own[c] & 1 ? 1 : -1) * (Math.PI / 2), f = facing(a, 1.05);
    return Q + (on && f > 0.8 ? 4 : on && f > 0.42 ? 3 : 2);
  }
  if (k === WATER) return RIVER + (per(x, y, 26, 160, 71) > 0.76 ? 2 : per(x, y, 9, 60, 72) > 0.55 ? 1 : 0);
  if (k === LEAF) { const s = (hi[at(x - 2, y)] - hi[at(x + 2, y)]) + (hi[at(x, y - 1)] - h) * 1.2; return TREE + (s < -1.5 && on ? 2 : s < 1.5 ? 1 : 0); }
  if (k === CRAG) {
    // (which way its face falls there: over the ground's two sides)
    const U = (hi[at(x + 2, y + 1)] - hi[at(x - 2, y - 1)]) / 4, V = (hi[at(x - 2, y + 1)] - hi[at(x + 2, y - 1)]) / 4, l = Math.hypot(U, V, 1), f = (U - 0.47 * V + 1) / l / 1.49;
    return ROCK + (f > 0.72 ? (on ? 3 : 2) : f > 0.3 ? (on ? 2 : 1) : f > -0.12 ? 1 : 0);
  }
  if (k === WALK) return WARD + (on ? 4 : 1);
  if (k === COURT) return WARD + (on ? 3 : 0);
  if (k === STONE) return R + (on ? 4 : 2);
  return TOWN + (on ? 1 : 0);
}
/** Which way the near side of a thing looks at column x: by how its foot runs there. */
function edge(x: number, y: number, T: Thing, c: number): number {
  const foot = (X: number): number => { let q = y; const me = own[c] >> 1, w = hi[c] - 3; for (let n = 0; n < 5; n++) { const k = at(X, q); if ((me ? own[k] >> 1 === me : hi[k] >= w)) q++; else if (n === 0) { q--; for (let m = 0; m < 5; m++) { const e = at(X, q); if (me ? own[e] >> 1 === me : hi[e] >= w) break; q--; } break; } else break; } return q; };
  void T;
  return foot(x + 3) - foot(x - 3); // (above 0: it looks to the lower left, to the light)
}
function sideDot(x: number, y: number, z: number, c: number, T: Thing, e: number, row: number): number {
  const k = side[c], on = e > 0 && lit(x - 1, y + 1.5, z);
  if (k === CRAG || (k === LEAF && !own[c])) {
    if (k === LEAF) return TREE;
    if (hi[c] < 2) return TOWN; // (the quay)
    // (broken faces, large: each leans one way, the left of it in the light)
    const w = 30, u = x + z * 0.32 + per(x, row, 40, 9, 81) * 16, i = Math.floor(u / w), f = u - i * w, s = h2(i, Math.floor((z + h2(i, 3, 82) * 60) / 44), 83);
    return ROCK + mx(0, mn(3, (f < w * (0.3 + 0.35 * s) ? 2 : 1) + (e > 1 ? 0 : -1) + (s > 0.86 ? 1 : 0) + (z < 26 && s < 0.5 ? 0 : 0)));
  }
  const Q = T.ward ? WARD : TOWN;
  if (T.arch) return WARD + (on ? 3 : 1);
  // (a window or two: a dark one, or somebody's light)
  const wide = T.L, p = along(x, y, T), q = across(x, y, T), front = ab(ab(q) - T.W / 2) < 1.6, u = front ? p : q, half = front ? wide / 2 : T.W / 2, g = T.ward ? 13 : 9, i = Math.floor((u + 400) / g), f = (u + 400) / g - i, zz = z - T.z;
  if (T.k !== 1 && T.k !== 4 && ab(u) < half - 3 && f > 0.36 && f < (T.ward ? 0.56 : 0.6)) {
    const j = Math.floor(zz / 13), v = zz - j * 13;
    if (v > 5 && v < (T.ward ? 10 : 8.6) && zz < T.w - 1) {
      if (T.lit >= 0 && ((i % 3) + 3) % 3 === T.lit && h2(i, j, own[c] >> 1) < 0.62) return LAMP + (T.ward ? 3 : 2);
      if (h2(i, j, (own[c] >> 1) + 7) < 0.55) return Q;
    }
  }
  return Q + (on ? 3 : 1);
}
let laid = false;
export const ready = (): void => { if (!laid) (laid = true), lay(); };
export const dot = (x: number, y: number): number => out[y * PW + x];
export const tones = (): { night: RGB[]; day: RGB[] } => ({
  night: COLOURS,
  // (the morning: the same town, its shade lifted, its light gone gold)
  day: COLOURS.map((c, i) => (!i ? c : i >= FOG && i < FOG + 3 ? [168 + (i - FOG) * 12, 160 + (i - FOG) * 11, 158 + (i - FOG) * 7] : i >= LAMP ? COLOURS[TOWN + 1].map((v, q) => v * [1.5, 1.35, 0.8][q] + [66, 56, 56][q]) : [c[0] * 1.5 + 66, c[1] * 1.35 + 56, c[2] * 0.8 + 56]).map(Math.round) as RGB),
});
/** What Godot must know besides: that it closes on itself both ways, which place of it lies under the middle of the screen, and where the bridge goes, from one end to the other, on the picture. */
export const more = (): object => ({ moon: [0, -4000], skies: 0, wrapped: true, at: [1356, 156], walk: [BRIDGE.x0, BRIDGE.y0 - BRIDGE.z, BRIDGE.x1, BRIDGE.y1 - BRIDGE.z] });
