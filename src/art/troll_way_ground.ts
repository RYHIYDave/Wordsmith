// THE FLOOR OF THE WAY TO THE TROLL CHIEFTAIN (troll_way_plan.ts: its rooms), painted dot by dot before it is lit, by the hand that painted his hall's (troll_city_ground.ts: its prints,
// its carvings, its grass): the ford and its green river, the meadow's trodden lanes, the hunters' camp, the three landings of the stair, each paved. And all along it HIS STEPS: mossed
// over at the first, muddy, with water still running into them, at the last sharp and wet.
//   In dots of the picture from the hall's middle; (GX, GY) of the canvas is (0, 0).
import { h2, noise } from './solid/shapes';
import { FLIGHTS, LAND_R, LOW, PATH, RIVER, ROOMS, UP, inRiver, inRoom, offLine, onStair, prints, riverSeen, wayOpen } from './troll_way_plan';
import { print, sunk } from './troll_city_ground';
import { BONE, CRIMSON, EARTH, FLAME, GRASS, HEART, LEAF, MOSS, PALM, PAVE, STONE, STRAW, TUSK, ab, fr, hy, mn, mx } from './troll_city_things';

export const GW = 4240, GH = 2240, GX = 4060, GY = -240, MID = 46;
export interface Floor { m: Uint8Array; v: Float32Array; wet: Uint8Array }
/** The river's own stuff (troll_way.ts gives it its row of colours). */
export const WATER = 27;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v), st = (a: number, b: number, v: number): number => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const at = (sx: number, sy: number): [number, number] => [MID + (sx / 32 + sy / 16) / 2, MID + (sy / 16 - sx / 32) / 2];
const dotOf = (x: number, y: number): [number, number] => [(x - y) * 32, (x + y - 2 * MID) * 16];

/** OLD PAVING, sunk in the grass: [where, how turned, half as broad, which carving (troll_city_ground.ts: 1 a hand, 2 a face, 3 a foot), how much has grown over it]. */
const SLABS: [number, number, number, number, number, number][] = [
  // (the ford: the old road down to the water, and up out of it)
  [38.4, 132.6, 0.06, 1.15, 2, 0.24], [40.7, 133.0, -0.05, 1.05, 0, 0.5], [36.4, 133.4, 0.1, 1.0, 0, 0.6], [42.8, 131.9, 0.12, 0.96, 0, 0.62], [40.2, 137.6, 0.3, 0.9, 3, 0.35], [58.2, 131.4, -0.08, 1.1, 1, 0.2], [60.4, 132.8, 0.07, 1.0, 0, 0.4], [58.0, 136.8, 0.2, 0.95, 0, 0.55], [62.2, 131.2, 0.1, 0.9, 0, 0.62],
  // (the camp)
  [84.6, 100.4, 0.08, 1.15, 3, 0.2], [74.6, 107.8, -0.07, 1.1, 2, 0.24], [76.8, 98.4, 0.15, 1.0, 0, 0.5], [71.2, 99.6, 0.05, 1.0, 1, 0.24], [84.0, 107.6, -0.1, 1.0, 0, 0.52], [79.6, 110.8, 0.1, 0.95, 0, 0.6], [69.4, 104.8, 0.02, 0.96, 0, 0.45],
  // (the ways between)
  [66.0, 133.6, 0.1, 0.95, 0, 0.5], [83.4, 121.6, -0.1, 0.95, 0, 0.5], [81.4, 115.2, 0.05, 1.0, 0, 0.42], [65.2, 101.0, 0.06, 1.05, 0, 0.3], [62.6, 101.8, -0.04, 1.0, 0, 0.35],
];
/** THE HIGH GRASS: what of it is trodden flat (over 0: how far inside; tiles). His lane through it, places where something has lain, flat stones. The grass itself is Godot's (jungle/high_grass.gd). */
export const FLAT_STONES: [number, number, number][] = [[77.2, 137.6, 1.5], [83.2, 129.6, 1.35], [89.6, 138.0, 1.6], [91.6, 129.8, 1.3], [81.4, 141.4, 1.2]];
const LAIN: [number, number, number, number][] = [[86.2, 134.6, 2.5, 1.7], [79.0, 131.4, 1.5, 1.2], [92.6, 134.4, 1.4, 1.2]];
export function trodden(x: number, y: number): number {
  let d = 1.02 + 0.3 * (noise(x * 0.8, y * 0.8, 311) - 0.5) - offLine(PATH, x, y);
  for (const [a, b, p, q] of LAIN) d = mx(d, (1 - hy((x - a) / p, (y - b) / q)) * mn(p, q));
  for (const [a, b, r] of FLAT_STONES) d = mx(d, r + 0.35 - hy(x - a, y - b));
  // (in from the meadow's own edge nothing grows high: a hand's breadth of it all round)
  return d;
}

/** A landing's paving, told as it really lies: rows of slabs, each its own length, joints that meet in a T; some have sunk, some are gone. */
function paved(X: number, Y: number, n: number, sx: number, sy: number): [number, number] {
  const q = LAND_R[n], H = 1.38, r = Math.floor((Y - q.y0) / H), g = (Y - q.y0) / H - r, L = 2.1, off = h2(r, n, 401) * L, c0 = (X - q.x0 + off) / L, c = c0 + 0.21 * Math.sin(c0 * 2.6 + r * 5 + n), i = Math.floor(c), f = c - i, j0 = 0.5 * (h2(i, r, 402 + n) - 0.5) * 0.36, a = f - j0 * 0, s = i * 31 + r * 7 + n * 101;
  const e = mn(mn(a, 1 - a) * L, mn(g, 1 - g) * H), chip = 0.05 * noise(X * 3.1 + s, Y * 3.1, 403) + (mn(a, 1 - a) * L < 0.3 && mn(g, 1 - g) * H < 0.3 ? 0.12 * h2(s, (a > 0.5 ? 1 : 0) + (g > 0.5 ? 2 : 0), 404) : 0);
  const mid = noise(sx / 9, sy / 5, 12), fine = noise(sx / 2.3, sy / 1.5, 11), grown = noise(X * 0.42 + n * 9, Y * 0.42, 405) * 0.75 + mid * 0.25, rim = mn(X - q.x0, q.x1 - X), way = ab(X - (47 - n * 0.4)), old = grown + 0.2 * (1 - st(0, 2.6, rim)) - 0.16 * (1 - st(1.2, 3.4, way));
  // (gone: grass where it was)
  if (h2(i, r, 406 + n) > 0.93 - 0.14 * (1 - st(0, 3, rim)) || old > 0.8 + 0.05 * fine) return [GRASS, -1.35 + (mid - 0.5) * 1.2 + (fine - 0.5) * 0.9 - (e < 0.1 ? 0.5 : 0)];
  if (e < 0.022 + chip) return old > 0.42 ? [MOSS, -2.2 + (fine - 0.5) * 1.5] : [STONE, -3.9 + (fine - 0.5) * 0.8];
  if (old > 0.66 && e < 0.34) return [MOSS, -1.3 + (fine - 0.5) * 1.3 + (mid - 0.5) * 0.6];
  // (cracks, in one of five, bent, from side to side)
  const cr = h2(i, r, 407 + n) > 0.8 ? ab((a - 0.5) * L * 0.8 + (g - 0.5) * H * 0.7 + 0.16 * Math.sin(Y * 4 + s) + 0.06 * Math.sin(X * 11)) : 9;
  let v = -1.4 + (h2(i, r, 408 + n) - 0.5) * 0.95 + (noise(X * 1.7 + s, Y * 1.7, 409) - 0.5) * 0.8 + (fine - 0.5) * 0.45 + (noise(sx / 4, sy / 2.5, 26) > 0.78 ? -0.45 : 0);
  if (cr < 0.02) return [STONE, -3.0]; if (cr < 0.05) v += 0.5;
  // (its rim, lit on the side of the light)
  if (e < 0.085 + chip) v += (g > 0.5 && (1 - g) * H < 0.085 + chip) || (a < 0.5 && a * L < 0.085 + chip) ? 0.75 : -0.8;
  return [PAVE, v];
}

/** THE RIVER at a dot of it: green and clear, its bed seen through it. `d` how far from its bank, `l` how far along. */
function river(sx: number, sy: number, x: number, y: number, d: number, l: number, q: number): [number, number] {
  // (the bed: round stones, close at the edge, few and dark in the deep; between them sand in long ripples)
  // (at the ford, where his path goes through, it is shallow from bank to bank)
  const ford = 1 - st(0.8, 3.4, offLine(PATH, x, y)), deep = st(0.2, 2.6, d + 0.7 * (noise(x * 0.55, y * 0.55, 511) - 0.5)) * (1 - 0.52 * ford), u = x * 1.35 + 0.05 * Math.sin(sy / 5), w = y * 1.35 + 0.05 * Math.sin(sx / 6);
  let stone = -9, tone = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = Math.floor(u) + a, j = Math.floor(w) + b, k = h2(i, j, 512); if (k < 0.3 + 0.34 * deep) continue; const r = 0.24 + 0.3 * h2(i, j, 513), e = 1 - hy(u - i - 0.2 - 0.6 * h2(i, j, 514), (w - j - 0.2 - 0.6 * h2(i, j, 515)) * 1.15) / r; if (e > stone) (stone = e), (tone = h2(i, j, 516)); }
  // (the way it runs here: its fine lines lie along it)
  let v = 4.9 - 2.9 * deep + (noise(l * 0.5, q * 1.3, 517) - 0.5) * 0.7;
  if (stone > 0) v += (0.55 + 0.9 * (tone - 0.4) + (stone < 0.2 ? -0.9 : 0)) * (1 - 0.72 * deep) + (stone > 0.45 ? 0.35 : 0); else v -= 0.35 * (1 - deep) * (fr(l * 1.7 + 0.8 * noise(l * 0.6, q * 2, 518) + q * 0.5) < 0.3 ? 1 : 0);
  // (light that swims over the bed where it is shallow: a net of thin bent lines)
  const n1 = noise(x * 2.1 + 3, y * 2.1, 519), n2 = noise(x * 2.1 + 40, y * 2.1 + 9, 520), net = ab(n1 - n2);
  if (net < 0.05 && deep < 0.75) v += 1.0 * (1 - deep);
  // (over it the sky and the trees: long thin breaks along its flow)
  const run = noise(l * 0.55 + q * 0.12, q * 3.4 + 0.9 * noise(l * 0.8, q, 521), 522);
  if (run > 0.8) v += 1.0; else if (run < 0.16) v -= 0.6;
  if (d < 0.14) v += 0.7;
  // (and past the room it goes in under the trees, into their shade)
  return [WATER, v - 3.4 * st(-0.4, -5.0, inRoom(ROOMS.ford, x, y) + 0.6 * (noise(x, y, 523) - 0.5))];
}

export function paintWay(): Floor {
  const N = GW * GH, m = new Uint8Array(N).fill(GRASS), v = new Float32Array(N).fill(-3), wet = new Uint8Array(N), Q = 4, cw = Math.ceil(GW / Q) + 2, ch = Math.ceil(GH / Q) + 2, O = new Float32Array(cw * ch), Rv = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const [x, y] = at(i * Q - GX, j * Q - GY); O[j * cw + i] = mx(wayOpen(x, y), riverSeen(x, y)); Rv[j * cw + i] = x < 62 && y > 106 ? inRiver(x, y)[0] : -99; }
  const smooth = (A: Float32Array, sx: number, sy: number): number => { const a = (sx + GX) / Q, b = (sy + GY) / Q, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= cw - 1 || j >= ch - 1) return -99; const u = a - i, w = b - j, k = j * cw + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - w) + (A[k + cw] * (1 - u) + A[k + cw + 1] * u) * w; };
  const open = (sx: number, sy: number): number => smooth(O, sx, sy);
  const put = (X: number, Y: number, stuff: number, tone: number, add = false): void => { const x = Math.floor(X) + GX, y = Math.floor(Y) + GY; if (x < 0 || y < 0 || x >= GW || y >= GH) return; const k = y * GW + x; if (wet[k]) return; if (stuff >= 0) m[k] = stuff; v[k] = add ? v[k] + tone : tone; };
  const P = prints(), near = new Map<number, typeof P>();
  for (const p of P) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const k = (Math.floor(p.y) + b) * 200 + Math.floor(p.x) + a; if (!near.has(k)) near.set(k, []); near.get(k)!.push(p); }
  // (how fresh his way is at a place: by the print next to it)
  const freshAt = (x: number, y: number): number => { let d = 99, f = 0; for (const p of near.get(Math.floor(y) * 200 + Math.floor(x)) ?? []) { const e = hy(p.x - x, p.y - y); if (e < d) (d = e), (f = p.fresh); } return d < 9 ? f : 0; };
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const sx = i - GX + 0.5, sy = j - GY + 0.5, o = open(sx, sy);
    if (o < -2.2) continue;
    const k = j * GW + i, [x, y] = at(sx, sy), fine = noise(sx / 2.3, sy / 1.5, 11), mid = noise(sx / 9, sy / 5, 12), big = noise(sx / 58, sy / 30, 13), wide = noise(sx / 150, sy / 76, 14), blade = noise(sx / 1.6, sy / 5.5, 15), rag = (mid - 0.5) * 0.7 + (fine - 0.5) * 0.55;
    // THE GRASS, as his hall has it
    let stuff = GRASS, w = -1.34 + (big - 0.5) * 1.1 + (wide - 0.5) * 0.9 + (mid - 0.5) * 0.7 + (blade - 0.5) * 1.0 + (fine - 0.5) * 0.5 - mx(0, 1.7 - o) * 0.42;
    if (noise(sx / 74 + 4, sy / 36, 16) * 0.8 + mid * 0.2 + (fine - 0.5) * 0.22 + mx(0, 1.2 - o) * 0.16 > 0.63) (stuff = MOSS), (w = -1.5 + (mid - 0.5) * 1.1 + (fine - 0.5) * 1.3 - mx(0, 1.2 - o) * 0.4);
    // THE STAIR: its landings are paved
    const S = x < 66 && y < 109 ? onStair(x, y) : null;
    if (S && S.o > -0.4 && S.o >= o - 0.6) {
      const n = S.z < LOW + 0.05 ? 0 : S.z < -1.5 ? 1 : 2, q = LAND_R[n];
      if (S.flight < 0) { const X = x + q.z * UP, Y = y + q.z * UP; [stuff, w] = paved(X, Y, n, sx, sy); }
      else { stuff = PAVE; w = -1.6; }
    }
    // THE OLD ROAD
    if (!S || S.o < 0) for (const [cx, cy, t, half, kind, grown] of SLABS) {
      if (ab(x - cx) > 2.05 || ab(y - cy) > 2.05) continue;
      const c = Math.cos(t), s = Math.sin(t), a = ((x - cx) * c + (y - cy) * s) / half, b = (-(x - cx) * s + (y - cy) * c) / half, e = mx(ab(a), ab(b));
      if (e > 1.14) continue;
      const seed = Math.round(cx * 13 + cy * 7), chip = 0.06 * noise(a * 3.1 + seed, b * 3.1, 21) + (ab(a) > 0.7 && ab(b) > 0.7 ? 0.24 * h2(seed, (a > 0 ? 1 : 0) + (b > 0 ? 2 : 0), 22) * (ab(a) + ab(b) - 1.4) : 0), edge = 0.99 - chip - e;
      const over1 = noise(a * 1.5 + seed * 0.3, b * 1.5 + 5, 23) * 0.72 + mid * 0.28 + (fine - 0.5) * 0.16 + mx(0, e - 0.62) * 0.3, cut1 = kind ? sunk(kind, a, b) : -9;
      if (over1 > 1.04 - grown * 0.72 && cut1 < -0.1) continue;
      if (edge < 0) { if (edge > -0.075) (stuff = MOSS), (w = -2.0 + (fine - 0.5) * 1.4); continue; }
      const crack = mn(ab(a * 0.8 + b * (0.5 + 0.4 * h2(seed, 3)) - 0.24 + 0.14 * Math.sin(b * 5 + seed) + 0.05 * Math.sin(b * 17)), h2(seed, 4) > 0.45 ? ab(b * 0.9 - a * 0.4 + 0.3 + 0.1 * Math.sin(a * 6 + seed)) + (a * 0.8 + b * 0.7 > 0.2 ? 0 : 9) : 9);
      stuff = PAVE; w = -1.25 + (h2(seed, 6) - 0.5) * 0.5 + (noise(a * 2.2 + seed, b * 2.2, 25) - 0.5) * 0.9 + (fine - 0.5) * 0.5 + (noise(sx / 4, sy / 2.5, 26) > 0.76 ? -0.5 : 0);
      if (cut1 > 0) { const wall = sunk(kind, a - 0.055, b - 0.055) <= 0, soft = noise(a * 3 + seed, b * 3, 27) * 0.7 + mid * 0.3; if (!wall && soft > 0.63) (stuff = MOSS), (w = -3.4 + (fine - 0.5) * 1.6); else w = (wall ? -6.2 : -4.7) + (mid - 0.5) * 0.8 + (fine - 0.5) * 0.5; }
      else if (kind && sunk(kind, a - 0.05, b - 0.05) > 0) w = 0.3 + (fine - 0.5) * 0.5;
      else if (crack < 0.022 && cut1 < -0.05) { stuff = crack < 0.01 || fine > 0.4 ? STONE : MOSS; w = stuff === MOSS ? -2 : -2.6; } else if (crack < 0.05) w += 0.5;
      if (edge < 0.045) w += b < -0.6 || a < -0.6 ? 0.7 : -1.0;
    }
    // THE MEADOW: under the high grass its roots in the dark; where it is trodden, its stalks lie over one another, straw and green
    const G = x > 68 && y > 120 ? inRoom(ROOMS.grass, x, y) : -9;
    if (G > 0.2 && y > 124) {
      const tr = trodden(x, y) + rag * 0.35, deep = mn(st(0.2, 0.9, G), st(0.25, -0.15, tr));
      if (tr < -0.1 && deep <= 0.5) w -= 0.5; else if (deep > 0.5) { stuff = GRASS; w = -3.6 + (blade - 0.5) * 1.6 + (mid - 0.5); }
      else { const lie = noise((sx + sy * 1.4) / 13, (sy - sx * 0.4) / 2.2, 321); stuff = lie > 0.6 ? STRAW : lie > 0.52 ? EARTH : GRASS; w = (stuff === STRAW ? -2.6 : -1.5) + (lie - 0.5) * 2.2 + (mid - 0.5) * 0.8 - (tr < 0.15 ? 0.9 : 0); }
      for (const [a, b, r] of FLAT_STONES) {
        const e = r - hy((x - a) * 1.02, (y - b) * 0.98) + 0.14 * Math.sin(Math.atan2(y - b, x - a) * 5 + a) + 0.07 * (mid - 0.5);
        if (e < -0.12) continue;
        if (e < 0) { stuff = MOSS; w = -2.2 + (fine - 0.5) * 1.3; continue; }
        const cr = ab((x - a) * 0.7 + (y - b) * 0.5 + 0.18 * Math.sin(y * 3 + a) - 0.3), ring = ab(hy(x - a, y - b) - r * 0.62);
        stuff = PAVE; w = -1.1 + (noise(x * 1.9, y * 1.9, 331) - 0.5) * 1.1 + (fine - 0.5) * 0.5; if (e < 0.09) w += (y - b) > (x - a) ? 0.6 : -0.9; if (ring < 0.05) w -= 1.6; else if (ring < 0.1) w += 0.4; if (cr < 0.025) (stuff = STONE), (w = -2.8);
        if (noise(x * 1.4 + 3, y * 1.4, 332) > 0.68) (stuff = MOSS), (w = -1.5 + (fine - 0.5) * 1.2);
      }
    }
    // HIS LANE: overgrown where it is old, bare and wet where it is new; on stone only his mud
    const lane = offLine(PATH, x, y), slab = stuff === PAVE;
    if (lane < 2.4 || (S && S.o > 0)) {
      const f = freshAt(x, y), bare = (0.35 + 0.62 * st(0.05, 0.4, f)) * (0.66 + 0.7 * noise(x * 0.55 + 3, y * 0.55, 31)) - lane + rag * 0.62 + (blade - 0.5) * 0.3 - (1 - st(0.06, 0.34, f)) * 0.5 * noise(x * 1.3, y * 1.3, 35) - (G > 0.2 ? 0.25 : 0);
      if (bare > (slab ? (S && S.o > 0 ? 0.62 : 0.42) : 0)) {
        const dry = mn(1, bare / 0.55); stuff = EARTH; w = -1.0 - (0.55 + 0.6 * f) * dry + (mid - 0.5) * 1.1 + (fine - 0.5) * 0.9 + (noise(sx / 26, sy / 9, 33) - 0.5) * 0.9;
        if (bare < 0.13 && blade > 0.52) (stuff = GRASS), (w = -2.1);
      }
    }
    for (const p of near.get(Math.floor(y) * 200 + Math.floor(x)) ?? []) {
      const dx = x - p.x, dy = y - p.y;
      if (ab(dx) > 1.3 || ab(dy) > 1.3) continue;
      const c = Math.cos(p.a) / 1.2, s = Math.sin(p.a) / 1.2, old = 1 - st(0.1, 0.42, p.fresh), f = (X: number, Y: number): number => print(X * c + Y * s, -X * s + Y * c), d = f(dx, dy) + (fine - 0.5) * 0.14 + old * (mid - 0.5) * 0.16;
      if (d > 0) {
        const L1 = f(dx - 0.055, dy + 0.055) < 0.02, R1 = f(dx + 0.055, dy - 0.055) < 0.02, fill = noise(dx * 2.4 + p.n * 7, dy * 2.4, 341);
        stuff = slab && p.fresh > 0.9 ? PAVE : EARTH; w = L1 ? -3.9 : R1 ? -0.7 : -2.75 + (mid - 0.5) * 0.8;
        if (old > 0.35 && !L1 && fill > 0.62 - 0.4 * old) (stuff = MOSS), (w = -2.4 + (fine - 0.5) * 1.4 + (R1 ? 0.9 : 0));
        // (water that has gathered in it, the sky in that)
        const pool = p.fresh < 0.12 ? 0.5 : p.fresh < 0.4 ? h2(p.n, 9, 6) * 0.8 : 0.34;
        if (d > pool && !L1 && stuff !== PAVE) { const gl = fr((sx * 0.5 + sy) / 13 + 0.3 * noise(sx / 9, sy / 5, 34)); stuff = WATER; w = -5.1 + (gl < 0.16 ? 3.6 : gl < 0.26 ? 1.3 : 0); }
        if (slab && p.fresh > 0.9) w = L1 ? -3.4 : -2.3 + (mid - 0.5);
      } else if (d > -0.24 + 0.08 * old && stuff !== PAVE) { const lip = d > -0.11; if (old < 0.7 || fine > 0.42) (stuff = EARTH), (w = (lip ? 0.1 : -1.3) + (fine - 0.5) * 0.8); }
    }
    // THE RIVER and its banks: the far one shows its face, the near one's grass hangs over it
    const rv = smooth(Rv, sx, sy);
    if (rv > -1.4) {
      const [d, l, side] = inRiver(x, y), up = inRiver(x - 0.3, y - 0.3)[0], e = d + 0.1 * (mid - 0.5) + 0.05 * (fine - 0.5);
      if (e > 0) {
        if (up < 0.02) { stuff = EARTH; w = -3.4 + (noise(sx / 3, sy / 9, 531) - 0.5) * 2.2 + (up > -0.1 ? -1 : 0); if (noise(sx / 5, sy / 6, 532) > 0.68) (stuff = MOSS), (w = -2.6); }
        else { [stuff, w] = river(sx, sy, x, y, d, l, side); wet[k] = 1 + Math.round(253 * cl(d / 4.6)); }
      } else if (e > -0.85) {
        // (a strip of gravel and wet sand, in places the grass comes down to it)
        const sand = 1.15 * noise(l * 0.42, x > 50 ? 3 : 8, 533) - 0.16 + rag * 0.3 + e;
        if (sand > 0 && stuff !== PAVE) { const pb = noise(sx / 3.2, sy / 2.1, 534); stuff = pb > 0.68 ? STONE : EARTH; w = pb > 0.68 ? -1.2 + (pb - 0.68) * 6 : -1.15 + (fine - 0.5) * 0.9 - (e > -0.16 ? 1.5 : 0) + (mid - 0.5) * 0.7; }
        else if (e > -0.1 && stuff !== PAVE) (stuff = GRASS), (w = -2.4 + (blade - 0.5) * 2);
      }
    }
    m[k] = stuff; v[k] = w;
  }
  const what = (sx: number, sy: number): number => { const x = Math.floor(sx) + GX, y = Math.floor(sy) + GY; return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : wet[y * GW + x] ? -2 : m[y * GW + x]; };
  const green = (sx: number, sy: number): boolean => { const q = what(sx, sy); return q === GRASS || q === MOSS; };
  /** (where the meadow stands high: nothing small is seen in it) */
  const hidden = (sx: number, sy: number): boolean => { const [x, y] = at(sx, sy); return x > 68 && y > 123 && inRoom(ROOMS.grass, x, y) > 0.5 && trodden(x, y) < 0.4; };
  const X0 = -GX, Y0 = -GY, any = (i: number, a: number, s: number): number => h2(i, a, s);
  // --- CLOVER
  for (let q = 0; q < 330; q++) {
    const cx = X0 + any(q, 1, 51) * GW, cy = Y0 + any(q, 2, 51) * GH, R = 24 + 34 * any(q, 3, 51), o0 = open(cx, cy);
    if (o0 < 0.3 || (o0 > 5.5 && q % 3) || hidden(cx, cy)) continue;
    for (let i = 0; i < R * 3.4; i++) {
      const a = h2(q, i, 52) * 6.283, d = Math.sqrt(h2(q, i, 53)) * R, X = cx + Math.cos(a) * d, Y = cy + Math.sin(a) * d * 0.5;
      if (!green(X, Y) || h2(q, i, 54) < d / R - 0.35) continue;
      const tone = -0.9 - 0.9 * h2(q, i, 55);
      for (const [u, w] of [[-2, 0], [1, 0], [-0.5, -2]]) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) put(X + u + b, Y + w + c, LEAF, tone + (c ? -0.5 : 0.5));
      if (i % 9 === 0) { put(X, Y - 3, TUSK, -1.2); put(X + 1, Y - 3, TUSK, -0.6); put(X, Y - 4, TUSK, -0.4); }
    }
  }
  // --- TUFTS
  const tufts: [number, number, number][] = [];
  for (let i = 0; i < 62000; i++) { const X = X0 + h2(i, 1, 61) * GW, Y = Y0 + h2(i, 2, 61) * GH, o = open(X, Y); if (o < -0.5 || !green(X, Y) || h2(i, 3, 61) > (o < 1.0 ? 1 : o < 2.4 ? 0.62 : 0.26) + (noise(X / 40, Y / 20, 62) - 0.5) * 0.5 || hidden(X, Y)) continue; tufts.push([X, Y, i]); }
  tufts.sort((a, b) => a[1] - b[1]);
  for (const [X, Y, i] of tufts) {
    const o = open(X, Y), n = 4 + Math.floor(h2(i, 4, 61) * 4), tall = (o < 1 ? 9 : 6) * (0.7 + 0.6 * h2(i, 5, 61)), base = o < 1 ? -1.9 : -1.6;
    for (let b = 0; b < n; b++) {
      const lean = (b / (n - 1) - 0.5) * 1.5 + (h2(i, b, 63) - 0.5) * 0.5 + 0.25, l = tall * (0.65 + 0.5 * h2(i, b, 64)), lit = b % 2 === 0;
      for (let q = 0; q <= l; q++) { const t = q / l; put(X + (b - n / 2) * 0.9 + lean * t * t * l * 0.8, Y - q * (1 - 0.18 * ab(lean) * t), what(X, Y) === MOSS ? MOSS : GRASS, base + (lit ? 0.75 + 1.0 * t : -0.95 + 0.6 * t) + (o < 1 ? 0 : -0.15)); }
    }
  }
  // --- FLOWERS toward the edge
  for (let q = 0; q < 560; q++) {
    const cx = X0 + h2(q, 1, 71) * GW, cy = Y0 + h2(q, 2, 71) * GH, yellow = h2(q, 3, 71) > 0.55;
    for (let i = 0; i < 7; i++) {
      const X = Math.floor(cx + (h2(q, i, 72) - 0.5) * 62), Y = Math.floor(cy + (h2(q, i, 73) - 0.5) * 30), o = open(X, Y);
      if (o < 0.1 || o > 2.5 || !green(X, Y) || hidden(X, Y)) continue;
      const M = yellow ? STRAW : TUSK, e = yellow ? 0 : 0.2;
      put(X, Y + 1, LEAF, -2.2); put(X, Y + 2, LEAF, -2.2);
      for (const [a, b, t] of [[-1, 0, -0.3], [1, 0, -0.6], [0, -1, 0.2], [0, 1, -0.8]]) put(X + a, Y - 1 + b, M, t + e);
      put(X, Y - 1, yellow ? FLAME : STRAW, 0);
      if (i % 3 === 0) { put(X + 2, Y - 1, M, -0.8); put(X - 2, Y - 1, M, -0.5); put(X, Y - 3, M, 0); }
    }
  }
  // --- PEBBLES
  for (let i = 0; i < 2300; i++) { const X = X0 + h2(i, 1, 81) * GW, Y = Y0 + h2(i, 2, 81) * GH, q = what(X, Y), o = open(X, Y); if (o < 0 || q === PAVE || q === -2 || (q !== EARTH && h2(i, 3, 81) > 0.3) || hidden(X, Y)) continue; const r = 1 + 2.4 * h2(i, 4, 81); for (let b = -r; b <= r; b++) for (let a = -r * 1.4; a <= r * 1.4; a++) if (hy(a / 1.4, b) <= r) put(X + a, Y + b * 0.8, STONE, b < -r * 0.2 ? 0.1 : b > r * 0.5 ? -2.4 : -1.1); for (let a = -r; a <= r + 1; a++) put(X + a + 1, Y + r * 0.9 + 1, what(X + a + 1, Y + r + 1), -1.0, true); }
  // --- LEAVES THAT HAVE FALLEN: brown ones of the trees; along his path HIS OWN, gold and red, the more the nearer he is
  const line = PATH.map(([x, y]) => dotOf(x, y));
  for (let i = 0; i < 9000; i++) {
    const X = X0 + h2(i, 1, 91) * GW, Y = Y0 + h2(i, 2, 91) * GH, o = open(X, Y);
    if (o < 0 || what(X, Y) === -2 || hidden(X, Y)) continue;
    const [x, y] = at(X, Y), lane = offLine(PATH, x, y), f = lane < 2.2 ? freshAt(x, y) : 0;
    if (h2(i, 3, 91) > 0.05 + (lane < 2.2 ? 0.34 * f * (1 - lane / 2.6) : 0) + 0.1 * st(1.6, 0, o)) continue;
    const l = 3.2 + 3 * h2(i, 4, 91), a = h2(i, 5, 91) * 6.283, c = Math.cos(a), s = Math.sin(a) * 0.6, hue = h2(i, 6, 91), M = lane < 2.2 && f > 0.25 ? (hue > 0.6 ? STRAW : hue > 0.24 ? FLAME : CRIMSON) : hue > 0.7 ? STRAW : PALM;
    for (let v1 = -l; v1 <= l; v1 += 0.6) { const w = l * 0.5 * Math.pow(mx(0, 1 - (v1 / l) ** 2), 0.8); for (let u = -w; u <= w; u += 0.6) put(X + c * v1 - s * u, Y + s * v1 + c * u * 0.62, M, ab(u) < 0.5 ? 0.5 : u < 0 ? 0 : -1.3); }
    put(X + 1, Y + l * 0.5 + 1, what(X + 1, Y + l * 0.5 + 1), -0.8, true);
  }
  void [line, BONE, HEART, RIVER, FLIGHTS];
  return { m, v, wet };
}
