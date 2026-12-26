// THE GROUND OF THE TROLLS' CITY, painted dot by dot before it is lit (troll_city.ts floorSkin asks it): of what each dot is, and how much lighter or darker its own working makes it; the
// place's one light and its shades come after. A step quieter than the jungle's wall, quietest in the middle, where he is fought: grass in tufts, clover, moss, a few small flowers
// toward the edge, leaves that have fallen; under it the old city's paving, slabs two tiles wide, carved, cracked, half grown over; mud where the Chieftain goes, ragged at its edge,
// and in it HIS OWN FOOTPRINTS: three toes, each print as long as a man is tall. All of it flat.
//   In tiles from the middle (his fire) as `x`, `y`; in dots of the picture as `sx`, `sy`.
import { h2, noise } from './solid/shapes';
import { open } from './troll_city_jungle';
import { CRIMSON, EARTH, EMBER, FLAME, GRASS, LEAF, MOSS, PALM, PAVE, STONE, STRAW, TUSK, ab, hy, mn, mx } from './troll_city_things';

/** The stretch that is painted: so many dots, the middle of the clearing at (GX, GY) of it. */
export const GW = 1480, GH = 860, GX = 760, GY = 420;
export interface Ground { m: Uint8Array; v: Float32Array }
type P2 = [number, number];
const at = (sx: number, sy: number): P2 => [(sx / 32 + sy / 16) / 2, (sy / 16 - sx / 32) / 2];

/** Where he goes: up the street, to his lair, round the fire to the foot of the great head, across to the trees. [the way, how broad it is trodden] */
const WAYS: [P2[], number][] = [
  [[[0.35, 21], [0.25, 15], [0.0, 10.5], [-1.2, 7.4], [-3.6, 5.6], [-7.8, 4.3]], 0.92],
  [[[-2.6, 6.2], [-3.3, 3.2], [-3.5, 0.2], [-3.4, -2.8], [-2.9, -5.6]], 0.7],
  [[[-2.4, -5.2], [0.6, -5.0], [3.4, -4.8], [4.4, -6.0]], 0.52],
];
const offWay = (L: P2[], x: number, y: number): number => { let d = 99; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], ux = L[i][0] - ax, uy = L[i][1] - ay, t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))); d = mn(d, hy(x - ax - ux * t, y - ay - uy * t)); } return d; };
/** BALD PLACES where everybody treads: [where, how far]. */
const BALD: [number, number, number][] = [[-7.6, 4.6, 1.5], [-6.2, 8.4, 1.1], [0.2, 0.2, 2.0], [-2.7, -5.6, 1.6]];
/** THE SLABS: [where, how it is turned, how broad (half), which carving, how much has grown over it (0 to 1)]. */
const SLABS: [number, number, number, number, number, number][] = [
  // (the road up to the great head)
  [-5.6, -5.3, 0.05, 1.1, 1, 0.16], [-7.7, -7.1, -0.06, 1.0, 2, 0.2], [-3.6, -7.5, 0.1, 1.0, 3, 0.2], [-5.4, -7.6, -0.04, 1.02, 0, 0.5], [-7.7, -4.9, 0.12, 0.92, 0, 0.55], [-1.6, -8.4, 0.2, 0.9, 0, 0.6],
  // (in the clearing, sunk, far apart)
  [1.8, -3.0, 0.1, 1.22, 2, 0.2], [4.6, 1.4, -0.1, 1.22, 1, 0.2], [3.6, 6.4, 0.08, 1.2, 3, 0.2], [6.0, 5.0, -0.1, 0.94, 0, 0.5], [-5.6, 1.2, 0.3, 0.96, 0, 0.62], [6.9, -2.4, 0.08, 0.96, 0, 0.6], [1.4, 8.2, -0.08, 0.94, 0, 0.55],
  // (down the street)
  [-0.6, 12.2, 0.05, 0.94, 0, 0.42], [1.2, 13.6, -0.08, 0.98, 3, 0.2], [-0.4, 15.4, 0.1, 1.0, 1, 0.2], [0.9, 17.4, -0.05, 0.94, 0, 0.3], [-0.5, 19.2, 0.08, 0.98, 2, 0.2],
];
/** How deep a dot lies in one of his prints: over 0 in it. `u` along it, toes forward, `w` across, tiles. */
export const print = (u: number, w: number): number => {
  const e = (a: number, b: number, p: number, q: number): number => 1 - hy((u - a) / p, (w - b) / q);
  let d = mx(e(-0.5, 0, 0.32, 0.27), e(-0.1, 0, 0.42, 0.36));
  for (const t of [-1, 0, 1]) { const c = Math.cos(t * 0.32), s = Math.sin(t * 0.32), a = u - 0.24, b = w - t * 0.2, p = a * c + b * s, q = -a * s + b * c; d = mx(d, 1 - hy((p - 0.17) / 0.27, q / 0.15), 1 - hy((p - 0.48) / 0.13, q / 0.06)); }
  return d;
};
/** WHAT IS SUNK INTO A SLAB at (a, b) of it, from -1 to 1 each way: over 0 in it, as deep as that. One big shape each, no line: it stands upright to the eye, its foot toward the near corner. */
export const sunk = (kind: number, a: number, b: number): number => {
  const p = (a - b) * Math.SQRT1_2, q = (a + b) * Math.SQRT1_2;
  if (kind === 1) {
    // (a troll's hand: a broad palm, four short thick fingers spread wide, one of them the thumb)
    // (as one sees it lying there: half as high as broad, so its fingers stand closer than on a wall)
    const d = 1 - hy(p / 0.5, (q - 0.44) / 0.5); let g = 9;
    for (const [x, t, l, r] of [[-0.12, -1.12, 0.86, 0.15], [-0.26, -0.3, 1.02, 0.135], [0.04, 0.02, 1.16, 0.14], [0.32, 0.34, 0.98, 0.135]]) { const ux = Math.sin(t), uy = -Math.cos(t), k = mn(l, mx(0, (p - x) * ux + (q - 0.44) * uy)); g = mn(g, hy(p - x - ux * k, q - 0.44 - uy * k) - r); }
    return mx(d * 0.5, -g);
  }
  if (kind === 3) {
    // (a troll's foot, as his prints in the mud: a long heel, a broad ball, three toes apart, each drawn out into its claw)
    let d = mx((1 - hy(p / 0.27, (q - 0.68) / 0.36)) * 0.3, (1 - hy(p / 0.42, (q - 0.24) / 0.34)) * 0.35);
    for (const [x, t, l] of [[-0.25, -0.24, 0.86], [0, 0, 1.06], [0.25, 0.24, 0.86]]) { const ux = Math.sin(t), uy = -Math.cos(t), k = mn(l, mx(0, (p - x) * ux + (q - 0.2) * uy)); d = mx(d, 0.15 - 0.12 * mx(0, (k / l - 0.62) / 0.38) - hy(p - x - ux * k, q - 0.2 - uy * k)); }
    return d;
  }
  // (a troll's round face, its ears standing out; what is left standing in it: two small eyes under a slanting brow, a broad nose, and two great tusks up out of its jaw)
  let d = (1 - hy(p / 0.63, (q - 0.02) / 0.86)) * 0.63;
  const x = ab(p), k = (0.7 - q) / 0.78, y = q + 0.12 + (x - 0.55) * 0.55;
  d = mx(d, mn(x - 0.5, (0.98 - x) * 0.4 - ab(y)));
  d = mn(d, hy((x - 0.27) * 1.0, (q + 0.27) * 0.8) - 0.105, hy(p * 0.72, (q - 0.02) * 0.95) - 0.115);
  return k > 0 && k < 1 ? mn(d, ab(x - 0.3 - 0.13 * k * k) - 0.115 * (1 - k) - 0.012) : d;
};

export function paintGround(shrubs: readonly (readonly number[])[], lies: P2): Ground {
  const m = new Uint8Array(GW * GH).fill(GRASS), v = new Float32Array(GW * GH), O = new Float32Array(GW * GH);
  const put = (X: number, Y: number, stuff: number, tone: number, add = false): void => { const x = Math.floor(X) + GX, y = Math.floor(Y) + GY; if (x < 0 || y < 0 || x >= GW || y >= GH) return; const k = y * GW + x; m[k] = stuff; v[k] = add ? v[k] + tone : tone; };
  const n2 = (x: number, y: number, s: number): number => noise(x, y, s);
  // --- his prints, all along his ways: left, right
  const prints: [number, number, number, number][] = [];
  WAYS.forEach(([L], n) => {
    let left = 0.9, side = 1;
    for (let i = 1; i < L.length; i++) {
      const [ax, ay] = L[i - 1], ux = L[i][0] - ax, uy = L[i][1] - ay, l = hy(ux, uy);
      while (left < l) { const t = left / l, a = Math.atan2(uy, ux) + (h2(prints.length, n, 5) - 0.5) * 0.3; prints.push([ax + ux * t - (uy / l) * side * 0.42, ay + uy * t + (ux / l) * side * 0.42, a, h2(prints.length, n, 6)]); side = -side; left += 1.72 + 0.3 * h2(prints.length, n, 7); }
      left -= l;
    }
  });
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i, sx = i - GX + 0.5, sy = j - GY + 0.5, [x, y] = at(sx, sy), o = open(x, y);
    O[k] = o;
    if (o < -2.2) continue;
    const r = hy(x, y), fine = n2(sx / 2.3, sy / 1.5, 11), mid = n2(sx / 9, sy / 5, 12), big = n2(sx / 58, sy / 30, 13), wide = n2(sx / 150, sy / 76, 14), blade = n2(sx / 1.6, sy / 5.5, 15), rag = (mid - 0.5) * 0.7 + (fine - 0.5) * 0.55;
    // THE GRASS: no patch of it has an edge: broad lights that go over into one another in its own blades
    let stuff = GRASS, w = -1.34 + (big - 0.5) * 1.1 + (wide - 0.5) * 0.9 + (mid - 0.5) * 0.7 + (blade - 0.5) * 1.0 + (fine - 0.5) * 0.5 - mx(0, 1.7 - o) * 0.42;
    if (n2(sx / 74 + 4, sy / 36, 16) * 0.8 + mid * 0.2 + (fine - 0.5) * 0.22 + mx(0, 1.2 - o) * 0.16 > 0.63) (stuff = MOSS), (w = -1.5 + (mid - 0.5) * 1.1 + (fine - 0.5) * 1.3 - mx(0, 1.2 - o) * 0.4);
    // THE SLABS
    for (const [cx, cy, t, half, kind, grown] of SLABS) {
      if (ab(x - cx) > 2.05 || ab(y - cy) > 2.05) continue;
      const c = Math.cos(t), s = Math.sin(t), a = ((x - cx) * c + (y - cy) * s) / half, b = (-(x - cx) * s + (y - cy) * c) / half, e = mx(ab(a), ab(b));
      if (e > 1.14) continue;
      const seed = Math.round(cx * 13 + cy * 7), chip = 0.06 * n2(a * 3.1 + seed, b * 3.1, 21) + (ab(a) > 0.7 && ab(b) > 0.7 ? 0.24 * h2(seed, (a > 0 ? 1 : 0) + (b > 0 ? 2 : 0), 22) * (ab(a) + ab(b) - 1.4) : 0), edge = 0.99 - chip - e;
      const over1 = n2(a * 1.5 + seed * 0.3, b * 1.5 + 5, 23) * 0.72 + mid * 0.28 + (fine - 0.5) * 0.16 + mx(0, e - 0.62) * 0.3;
      const cut1 = kind ? sunk(kind, a, b) : -9;
      if (over1 > 1.04 - grown * 0.72 && cut1 < -0.1) continue;
      if (edge < 0) { if (edge > -0.075) (stuff = MOSS), (w = -2.0 + (fine - 0.5) * 1.4); continue; }
      // (cracks: right through it, bent)
      const crack = mn(ab(a * 0.8 + b * (0.5 + 0.4 * h2(seed, 3)) - 0.24 + 0.14 * Math.sin(b * 5 + seed) + 0.05 * Math.sin(b * 17)), h2(seed, 4) > 0.45 ? ab(b * 0.9 - a * 0.4 + 0.3 + 0.1 * Math.sin(a * 6 + seed)) + (a * 0.8 + b * 0.7 > 0.2 ? 0 : 9) : 9);
      stuff = PAVE; w = -1.25 + (h2(seed, 6) - 0.5) * 0.5 + (n2(a * 2.2 + seed, b * 2.2, 25) - 0.5) * 0.9 + (fine - 0.5) * 0.5 + (n2(sx / 4, sy / 2.5, 26) > 0.76 ? -0.5 : 0);
      if (cut1 > 0) {
        // (dark in it, darkest under its upper edge; moss has settled at its bottom)
        const wall = sunk(kind, a - 0.055, b - 0.055) <= 0;
        const soft = n2(a * 3 + seed, b * 3, 27) * 0.7 + mid * 0.3;
        if (!wall && soft > 0.63) (stuff = MOSS), (w = -3.4 + (fine - 0.5) * 1.6); else w = (wall ? -6.2 : -4.7) + (mid - 0.5) * 0.8 + (fine - 0.5) * 0.5;
      } else if (kind && sunk(kind, a - 0.05, b - 0.05) > 0) w = 0.3 + (fine - 0.5) * 0.5;
      else if (crack < 0.022 && cut1 < -0.05) { stuff = crack < 0.01 || fine > 0.4 ? HOLLOW : MOSS; w = stuff === MOSS ? -2 : -2.6; } else if (crack < 0.05) w += 0.5;
      // (its rim: lit on the side of the light, in shade on the other)
      if (edge < 0.045) w += b < -0.6 || a < -0.6 ? 0.7 : -1.0;
    }
    // BARE EARTH, and the mud of his ways: ragged, wet and dark in the middle, dry and pale where the grass begins
    let bare = -9;
    for (const [L, b] of WAYS) bare = mx(bare, b * (0.66 + 0.7 * n2(x * 0.55 + 3, y * 0.55, 31)) - offWay(L, x, y));
    for (const [a, b, q] of BALD) bare = mx(bare, q * (0.62 + 0.62 * n2(x * 0.7, y * 0.7 + 9, 32)) - hy(x - a, y - b));
    bare += rag * 0.62 + (blade - 0.5) * 0.3;
    const slab = stuff === PAVE;
    if (bare > (slab ? 0.42 : 0) && r > 1.0) {
      const wet = mn(1, bare / 0.55);
      stuff = EARTH; w = -1.0 - 0.95 * wet + (mid - 0.5) * 1.1 + (fine - 0.5) * 0.9 + (n2(sx / 26, sy / 9, 33) - 0.5) * 0.9;
      if (bare < 0.13 && blade > 0.52) (stuff = GRASS), (w = -2.1);
    }
    for (const [a, b, t, g] of prints) {
      const dx = x - a, dy = y - b;
      if (ab(dx) > 1.05 || ab(dy) > 1.05) continue;
      const c = Math.cos(t), s = Math.sin(t), f = (X: number, Y: number): number => print(X * c + Y * s, -X * s + Y * c), d = f(dx, dy) + (fine - 0.5) * 0.14;
      if (d > 0) {
        // (its left wall in shade, its right wall lit; in the deepest, water that has the sky in it)
        const L1 = f(dx - 0.055, dy + 0.055) < 0.02, R1 = f(dx + 0.055, dy - 0.055) < 0.02;
        stuff = EARTH; w = L1 ? -3.7 : R1 ? -0.9 : -2.7 + (mid - 0.5) * 0.8;
        if (g > 0.68 && d > 0.42 && !L1) (stuff = STONE), (w = -1.9 + (n2(sx / 9, sy / 2, 34) > 0.6 ? 1.6 : 0));
      } else if (d > -0.16 && stuff !== PAVE) (stuff = EARTH), (w = -0.75 + (fine - 0.5) * 0.8);
    }
    // THE FIRE'S LIGHT, torn, over ash and trodden earth
    const hot = r + (n2(x * 0.9, y * 0.9, 41) - 0.5) * 1.0 + rag * 0.9;
    if (hot < 2.35) { stuff = EMBER; w = (hot < 1.1 ? -0.5 : hot < 1.75 ? -1.3 : -2.2) + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.5; if (r < 0.95 && fine > 0.62) w -= 1.6; }
    m[k] = stuff; v[k] = w;
  }
  const inside = (sx: number, sy: number): number => { const x = Math.floor(sx) + GX, y = Math.floor(sy) + GY; return x < 0 || y < 0 || x >= GW || y >= GH ? -9 : O[y * GW + x]; };
  const what = (sx: number, sy: number): number => { const x = Math.floor(sx) + GX, y = Math.floor(sy) + GY; return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : m[y * GW + x]; };
  const green = (sx: number, sy: number): boolean => { const q = what(sx, sy); return q === GRASS || q === MOSS; };
  // --- CLOVER in beds: three round leaves together, a pale mark on each
  for (let q = 0; q < 34; q++) {
    const cx = (h2(q, 1, 51) - 0.5) * 1100, cy = (h2(q, 2, 51) - 0.5) * 560, R = 24 + 34 * h2(q, 3, 51), o0 = inside(cx, cy);
    if (o0 < 0.3 || (o0 > 5.5 && q % 3)) continue;
    for (let i = 0; i < R * 3.4; i++) {
      const a = h2(q, i, 52) * 6.283, d = Math.sqrt(h2(q, i, 53)) * R, X = cx + Math.cos(a) * d, Y = cy + Math.sin(a) * d * 0.5;
      if (!green(X, Y) || h2(q, i, 54) < d / R - 0.35) continue;
      const tone = -0.9 - 0.9 * h2(q, i, 55);
      for (const [u, w] of [[-2, 0], [1, 0], [-0.5, -2]]) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) put(X + u + b, Y + w + c, LEAF, tone + (c ? -0.5 : 0.5));
      if (i % 9 === 0) { put(X, Y - 3, TUSK, -1.2); put(X + 1, Y - 3, TUSK, -0.6); put(X, Y - 4, TUSK, -0.4); }
    }
  }
  // --- TUFTS: blades out of one root, half of them lit; few and low in the middle, close and high toward the edge
  const tufts: [number, number, number][] = [];
  for (let i = 0; i < 9000; i++) { const X = (h2(i, 1, 61) - 0.5) * 1440, Y = (h2(i, 2, 61) - 0.5) * 800, o = inside(X, Y); if (o < -0.5 || !green(X, Y) || h2(i, 3, 61) > (o < 1.0 ? 1 : o < 2.4 ? 0.62 : 0.26) + (n2(X / 40, Y / 20, 62) - 0.5) * 0.5) continue; tufts.push([X, Y, i]); }
  tufts.sort((a, b) => a[1] - b[1]);
  for (const [X, Y, i] of tufts) {
    const o = inside(X, Y), n = 4 + Math.floor(h2(i, 4, 61) * 4), tall = (o < 1 ? 9 : 6) * (0.7 + 0.6 * h2(i, 5, 61)), base = o < 1 ? -1.9 : -1.6;
    for (let b = 0; b < n; b++) {
      const lean = (b / (n - 1) - 0.5) * 1.5 + (h2(i, b, 63) - 0.5) * 0.5 + 0.25, l = tall * (0.65 + 0.5 * h2(i, b, 64)), lit = b % 2 === 0;
      for (let q = 0; q <= l; q++) { const t = q / l; put(X + (b - n / 2) * 0.9 + lean * t * t * l * 0.8, Y - q * (1 - 0.18 * ab(lean) * t), what(X, Y) === MOSS ? MOSS : GRASS, base + (lit ? 0.75 + 1.0 * t : -0.95 + 0.6 * t) + (o < 1 ? 0 : -0.15)); }
    }
  }
  // --- FLOWERS toward the edge, white ones and yellow, in companies; never in the middle
  for (let q = 0; q < 60; q++) {
    const cx = (h2(q, 1, 71) - 0.5) * 1300, cy = (h2(q, 2, 71) - 0.5) * 640, yellow = h2(q, 3, 71) > 0.55;
    for (let i = 0; i < 7; i++) {
      const X = Math.floor(cx + (h2(q, i, 72) - 0.5) * 62), Y = Math.floor(cy + (h2(q, i, 73) - 0.5) * 30), o = inside(X, Y);
      if (o < 0.1 || o > 2.5 || !green(X, Y)) continue;
      const M = yellow ? STRAW : TUSK, e = yellow ? 0 : 0.2;
      put(X, Y + 1, LEAF, -2.2); put(X, Y + 2, LEAF, -2.2);
      for (const [a, b, t] of [[-1, 0, -0.3], [1, 0, -0.6], [0, -1, 0.2], [0, 1, -0.8]]) put(X + a, Y - 1 + b, M, t + e);
      put(X, Y - 1, yellow ? FLAME : STRAW, 0);
      if (i % 3 === 0) { put(X + 2, Y - 1, M, -0.8); put(X - 2, Y - 1, M, -0.5); put(X, Y - 3, M, 0); }
    }
  }
  // --- PEBBLES, and crumbs of the old stones
  for (let i = 0; i < 300; i++) { const X = (h2(i, 1, 81) - 0.5) * 1400, Y = (h2(i, 2, 81) - 0.5) * 760, q = what(X, Y), o = inside(X, Y); if (o < 0 || q === PAVE || (q !== EARTH && h2(i, 3, 81) > 0.3)) continue; const r = 1 + 2.4 * h2(i, 4, 81); for (let b = -r; b <= r; b++) for (let a = -r * 1.4; a <= r * 1.4; a++) if (hy(a / 1.4, b) <= r) put(X + a, Y + b * 0.8, STONE, b < -r * 0.2 ? 0.1 : b > r * 0.5 ? -2.4 : -1.1); for (let a = -r; a <= r + 1; a++) put(X + a + 1, Y + r * 0.9 + 1, what(X + a + 1, Y + r + 1), -1.0, true); }
  // --- LEAVES THAT HAVE FALLEN: his and the shrubs', thick under them, one here and there; brown ones of the trees
  for (let i = 0; i < 2600; i++) {
    const X = (h2(i, 1, 91) - 0.5) * 1440, Y = (h2(i, 2, 91) - 0.5) * 800, o = inside(X, Y);
    let near = 0; for (const [a, b] of shrubs) near = mx(near, 1 - hy(X - a, (Y - b - 24) * 1.7) / 130); near = mx(near, 1.05 - hy(X - lies[0], (Y - lies[1] - 18) * 1.8) / 165);
    if (o < 0 || h2(i, 3, 91) > 0.035 + 0.5 * near * near) continue;
    const l = 3.2 + 3 * h2(i, 4, 91), a = h2(i, 5, 91) * 6.283, c = Math.cos(a), s = Math.sin(a) * 0.6, hue = h2(i, 6, 91), M = hue > 0.62 ? STRAW : hue > 0.24 ? FLAME : near > 0 ? CRIMSON : PALM;
    for (let v1 = -l; v1 <= l; v1 += 0.6) { const w = l * 0.5 * Math.pow(mx(0, 1 - (v1 / l) ** 2), 0.8); for (let u = -w; u <= w; u += 0.6) { const X1 = X + c * v1 - s * u, Y1 = Y + s * v1 + c * u * 0.62; put(X1, Y1, M, ab(u) < 0.5 ? 0.5 : u < 0 ? 0 : -1.3); } }
    put(X + 1, Y + l * 0.5 + 1, what(X + 1, Y + l * 0.5 + 1), -0.8, true);
  }
  return { m, v };
}
/** (a crack's own black: a stone's deepest tones) */
const HOLLOW = STONE;
