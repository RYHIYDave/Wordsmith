// WHAT LIES ROUND A TOWN: grounds one looks down on and never walks, made with the same painter as the towns themselves (solid/world.ts), in one still picture that
// stands with the walls (no sliding): so the yard's snow lies against the hall's own wall. This file is the kit the towns share: the ground with its heights,
// paths, ruts and footprints; walls, towers, houses, and the things people leave standing. town_grounds.ts lays the first of them.
//   A step darker and cooler than the town (`dim`); its own colours, so none of the town's are spent. Places are told in the town's own tiles; the picture
//   reaches past the map on every side, so all is moved by `O` tiles inside.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';

export const SNOW = 0, STONE = 1, WOOD = 2, IRON = 3, EARTH = 4, CLOTH = 5, FIR = 6, ICE = 7, GLOW = 8, PAVE = 9;
const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** How far the grounds are moved: tile (0, 0) of the town is tile (O, O) here. */
export const O = 26;
export let REACH = 78;
/** A step darker and cooler: what is far from the fires. */
export const dim = (c: RGB, k = 0.78): RGB => [c[0] * k * 0.92 + 3, c[1] * k * 0.98 + 4, c[2] * k * 1.04 + 7].map((v) => Math.round(mn(255, v))) as RGB;
const all = (t: RGB[], k?: number): RGB[] => t.map((c) => dim(c, k));
export const STUFFS: Stuff[] = [];
STUFFS[SNOW] = { warm: true, tones: all([[20, 22, 54], [26, 31, 70], [34, 42, 88], [44, 56, 108], [57, 72, 128], [74, 93, 150], [95, 118, 172], [126, 150, 194], [172, 192, 220]]) };
STUFFS[STONE] = { warm: true, tones: all([[20, 18, 46], [30, 28, 66], [42, 41, 88], [57, 57, 110], [76, 78, 134], [102, 107, 160], [134, 140, 186], [170, 176, 206], [206, 210, 224]]) };
STUFFS[WOOD] = { warm: true, tones: all([[22, 15, 38], [35, 23, 50], [51, 34, 60], [71, 48, 68], [95, 66, 80], [122, 90, 96], [152, 120, 118], [184, 156, 146], [214, 194, 180]]) };
STUFFS[IRON] = { tones: all([[14, 14, 34], [21, 23, 50], [31, 35, 66], [44, 51, 86], [62, 72, 108], [90, 102, 138], [128, 142, 172], [174, 188, 208], [220, 230, 238]]) };
STUFFS[EARTH] = { warm: true, tones: all([[20, 18, 44], [29, 27, 60], [41, 38, 78], [56, 51, 96], [74, 68, 114], [96, 90, 134], [122, 118, 156], [152, 150, 180], [186, 186, 204]]) };
STUFFS[CLOTH] = { warm: true, tones: all([[22, 14, 42], [36, 21, 60], [54, 31, 78], [76, 44, 92], [102, 62, 106], [132, 86, 124], [164, 118, 146], [196, 156, 172], [226, 198, 204]]) };
STUFFS[FIR] = { tones: all([[12, 18, 42], [15, 25, 52], [19, 34, 62], [25, 45, 72], [34, 59, 84], [50, 78, 100], [76, 104, 124], [112, 138, 154], [156, 180, 192]]) };
STUFFS[ICE] = { tones: all([[24, 34, 74], [32, 48, 94], [44, 68, 118], [60, 92, 144], [84, 122, 170], [118, 156, 196], [156, 190, 218], [198, 220, 236], [232, 244, 250]]) };
STUFFS[GLOW] = { steady: true, tones: [[42, 18, 40], [70, 28, 44], [104, 42, 46], [142, 62, 50], [180, 90, 56], [212, 124, 68], [232, 160, 92], [244, 196, 128], [250, 226, 176]] };
STUFFS[PAVE] = { warm: true, tones: all([[18, 19, 46], [26, 29, 64], [36, 41, 84], [48, 56, 104], [64, 75, 126], [86, 100, 150], [114, 130, 176], [148, 164, 200], [186, 200, 220]]) };
const TORCH: RGB[] = all([[40, 18, 40], [68, 28, 44], [102, 42, 44], [140, 62, 46], [178, 90, 52], [212, 124, 64], [236, 164, 88], [250, 204, 128], [255, 238, 184]], 0.86);
const seven = (k: number): number => mn(1, mx(0, (k - 4) / 2));
/** The morning: as the towns have theirs; whoever has a lamp burning in a window has not put it out yet. */
export function day(c: RGB, i: number, m: number): RGB {
  if (m === GLOW) return dim(c, 0.92);
  if (m === SNOW || m === ICE) return dim(([[78, 90, 132], [90, 104, 148], [106, 122, 166], [126, 144, 186], [148, 168, 204], [176, 192, 216], [204, 208, 220], [228, 222, 216], [240, 234, 226]] as RGB[])[i], 0.9);
  const g = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2, sun = seven(i);
  const shade: RGB = [c[0] * 0.95 + 46, c[1] * 0.97 + 46, c[2] * 0.8 + 50], gold: RGB = [g * 1.02 + 36, g * 0.95 + 28, g * 0.82 + 34];
  return [0, 1, 2].map((q) => Math.round(mn(255, shade[q] * (1 - sun) + gold[q] * sun))) as RGB;
}

// --- the ground ---
export type Path = { p: [number, number][]; wide: number; ruts?: boolean; steps?: number };
export type Bank = { x0: number; y0: number; x1: number; y1: number; r?: number; h?: number };
/** `h`: how high the ground is at a place, before any snow is heaped; `paths`: trodden; `banks`: walls that snow is heaped against; `gone`: beyond the outer wall. */
export type Land = { h: (x: number, y: number) => number; paths: Path[]; banks: Bank[]; paved: (x: number, y: number) => number;
  /** A town that is not in the snow: its own stuffs in these places, what lies on its ground, how far the picture reaches (tiles), how high it goes. */
  stuffs?: Stuff[]; lie?: (x: number, y: number) => number; reach?: number; top?: number; deep?: number; day?: typeof day; broken?: number };
let land: Land;
const eased = new Map<Land, Land>();
/** (its paths go round corners as feet and wheels do: every corner cut, twice) */
export const useLand = (l: Land): void => {
  if (!eased.has(l)) eased.set(l, { ...l, paths: l.paths.map((p) => { let q = p.p; for (let n = 0; n < 2; n++) q = [q[0], ...q.slice(0, -1).flatMap(([ax, ay], i): [number, number][] => { const [bx, by] = q[i + 1]; return [[ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]]; }), q[q.length - 1]]; return { ...p, p: q }; }) });
  land = eased.get(l)!; REACH = l.reach ?? 78;
};
const outOf = (x: number, y: number, b: Bank): number => Math.hypot(mx(0, b.x0 - x, x - b.x1), mx(0, b.y0 - y, y - b.y1));
/** How near a path is and how far along it: [from its middle, along, to its left]. */
const NP = [9, 0, 0];
const boxes = new Map<Path, number[]>();
const boxOf = (p: Path): number[] => { let b = boxes.get(p); if (!b) boxes.set(p, (b = [mn(...p.p.map((q) => q[0])), mn(...p.p.map((q) => q[1])), mx(...p.p.map((q) => q[0])), mx(...p.p.map((q) => q[1]))])); return b; };
export function onPath(p: Path, x0: number, y0: number): number[] {
  // (nobody walks a straight line)
  const x = x0 + (noise(x0 * 0.55, y0 * 0.55, 105) - 0.5) * 1.1, y = y0 + (noise(x0 * 0.55 + 7, y0 * 0.55, 106) - 0.5) * 1.1;
  let l = 0; NP[0] = 99;
  const w = p.wide + 1.4, q0 = boxOf(p);
  if (x < q0[0] - w || x > q0[2] + w || y < q0[1] - w || y > q0[3] + w) return NP;
  for (let i = 0; i + 1 < p.p.length; i++) {
    const [ax, ay] = p.p[i], [bx, by] = p.p[i + 1], ux = bx - ax, uy = by - ay, q = Math.hypot(ux, uy), t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (q * q))), dx = x - ax - ux * t, dy = y - ay - uy * t, d = Math.hypot(dx, dy);
    if (d < NP[0]) (NP[0] = d), (NP[1] = l + t * q), (NP[2] = (dy * ux - dx * uy) / q);
    l += q;
  }
  return NP;
}
/** Snow heaped against walls and blown about, in broad low waves with an edge; less on a path. */
/** (reckoned once for each twentieth of a tile, and even between: it is asked for at every step of every line) */
const FINE = 20;
let SPAN = 0;
let sheet: Float32Array | null = null, sheetOf: Land | null = null;
const knot = (i: number, j: number): number => { const k = j * SPAN + i; let v = sheet![k]; if (v !== v) sheet![k] = v = heaped(i / FINE - O, j / FINE - O); return v; };
export function groundAt(x: number, y: number): number {
  if (sheetOf !== land) (SPAN = REACH * FINE), (sheet = new Float32Array(SPAN * SPAN).fill(NaN)), (sheetOf = land);
  const u = mn(SPAN - 2, mx(0, (x + O) * FINE)), v = mn(SPAN - 2, mx(0, (y + O) * FINE)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return (knot(i, j) * (1 - a) + knot(i + 1, j) * a) * (1 - b) + (knot(i, j + 1) * (1 - a) + knot(i + 1, j + 1) * a) * b;
}
function heaped(x: number, y: number): number {
  let up = 0;
  for (const b of land.banks) { const r = b.r ?? 1.1, d = outOf(x, y, b); if (d < r) { const k = 1 - d / r; up = mx(up, (b.h ?? 0.5) * k * k * (0.55 + 0.9 * noise(x * 0.8 + 3, y * 0.8, 71))); } }
  // (what the wind has made of it: long low drifts across its way, each with a lee; ribs cut into their backs)
  const [a, b] = wind(x, y), there = ease((noise(a * 0.26, b * 0.24, 72) - 0.4) * 2.8), way = b * 0.27 + 2.7 * noise(a * 0.19, b * 0.21, 108) + 0.5 * noise(a * 0.6, b * 0.5, 154);
  if (!land.lie) {
    up += 0.36 * there * drift(way) * (1 - 0.6 * mn(1, up * 2));
    up += 0.026 * drift(b * 1.25 + 2.6 * noise(a * 0.7, b * 0.5, 109)) * ease((noise(a * 0.5 + 4, b * 0.34, 110) - 0.6) * 5);
    // (thin: it lies in the paving's own hollows there)
    up *= 1 - 0.85 * ease((bare(x, y) - 0.9) * 5);
  } else up += 0.16 * mx(0, noise(x * 0.33, y * 0.33, 72) - 0.42);
  for (const p of land.paths) {
    const q = onPath(p, x, y);
    if (q[0] < p.wide + 0.5) { const k = mn(1, mx(0, (p.wide + 0.5 - q[0]) / 0.5)); up = up * (1 - k * 0.9) - 0.05 * k; }
    // (thrown up to both sides of it; two wheels' ruts)
    if (!land.lie && p.wide > 0.2 && q[0] > p.wide - 0.05 && q[0] < p.wide + 0.42) up += 0.1 * Math.sin(((q[0] - p.wide + 0.05) / 0.47) * Math.PI) * (0.4 + 1.2 * noise(x * 1.7, y * 1.7, 111));
    if (p.ruts && q[0] < 0.7) { const e = ab(ab(q[2]) - rutAt(q[1], q[2])); if (e < 0.12) up -= 0.03 * (1 - e / 0.12); }
  }
  return land.h(x, y) + up;
}
/** Across the wind, and along it (it blows as the snow falls: down the screen, to the left). */
const wind = (x: number, y: number): [number, number] => [x * 0.88 + y * 0.47, y * 0.88 - x * 0.47];
const drift = (s: number): number => { const f = s - Math.floor(s); return f < 0.72 ? ease(f / 0.72) : 1 - ease((f - 0.72) / 0.28); };
const ease = (k: number): number => { const q = mn(1, mx(0, k)); return q * q * (3 - 2 * q); };
/** Where two wheels have gone, never quite in the same rut twice. */
const rutAt = (along: number, side: number): number => 0.36 + (noise(along * 0.7, side > 0 ? 3 : 8, 103) - 0.5) * 0.12;
/** Where the wind has blown it clear, over 1: down to the paving, or to the grass. */
const bare = (x: number, y: number): number => noise(x * 0.36 + 9, y * 0.36, 77) + 0.3 * noise(x * 1.5, y * 1.5, 78) - 0.02 + 0.46 * land.paved(x, y) - 0.12 * (land.paved(x, y) > 0 ? 0 : 1);
/** The yard's old paving: rows of stones of three lengths, cracked, sunk, some gone and full of snow. */
const paving = (x: number, y: number): number => {
  if (land.lie) { const j = Math.floor(y * 1.4), o = (h2(j, 3, 5) * 2) % 1, i = Math.floor(x * 1.1 + o), u = x * 1.1 + o - i, v = y * 1.4 - j; return mn(u / 1.1, (1 - u) / 1.1, v / 1.4, (1 - v) / 1.4) < 0.03 ? -1.1 : (h2(i, j, 8) - 0.5) * 0.7; }
  const R = 1.55, j = Math.floor(y * R), L = 0.8, at = (b: number): number => (b + (h2(b, j, 5) - 0.5) * 0.6) * L;
  let i = Math.floor(x / L); if (at(i) > x) i--; else if (at(i + 1) <= x) i++;
  const u = x - at(i), U = at(i + 1) - at(i), v = y - j / R, V = 1 / R, s = h2(i, j, 8), n = mn(u, U - u, v, V - v), torn = 0.022 + 0.09 * mx(0, noise(x * 4, y * 4, 112) - 0.6);
  // (one in seven is gone: the snow lies in its bed)
  if (s < 0.14) { S.m = SNOW; return n < 0.05 ? -2 : -0.9 + (mn(u, V - v) > 0.2 ? 0.5 : 0); }
  if (n < torn) { S.m = h2(i, j, 113) > 0.45 ? SNOW : PAVE; return S.m === SNOW ? -0.7 : -1.5; }
  const c = (u - U * (0.3 + 0.4 * h2(i, j, 114))) + (v - V / 2) * (h2(i, j, 115) - 0.5) * 2.4 + 0.07 * (noise(x * 7, y * 7, 116) - 0.5), broke = h2(i, j, 117) > 0.62;
  if (broke && ab(c) < 0.02) return -1.5;
  return -0.55 + (s - 0.5) * 0.9 + (broke && c > 0 ? -0.45 : 0) + (mn(U - u, v) < torn + 0.035 ? 0.55 : 0) - (noise(x * 9, y * 9, 118) > 0.74 ? 0.5 : 0);
};
/** What lies on it at a place: sets the stuff, gives how much lighter or darker. */
function lie(x: number, y: number): number {
  if (land.lie) return land.lie(x, y);
  // THE SNOW: by how it lies to the moon, in broad steps; a little of its own grain where it is old
  const g0 = groundAt(x, y), e = 0.06, gx = (groundAt(x + e, y) - groundAt(x - e, y)) / (2 * e), gy = (groundAt(x, y + e) - groundAt(x, y - e)) / (2 * e), sun = (-gx * 0.62 + gy * 1.15 + 1) / Math.hypot(gx, gy, 1) / 1.645;
  let v = 0.2 + mn(1.3, mx(-1.5, (sun - 0.608) * 3.7)); S.gloss = -0.12;
  let heap = 9;
  for (const b of land.banks) heap = mn(heap, outOf(x, y, b) / (b.r ?? 1.1));
  // BLOWN CLEAR: paving where there is some, grass frozen stiff elsewhere
  const pav = land.paved(x, y), thin = bare(x, y), onto = heap > 0.8 ? thin : 0;
  if (pav > 0 && onto > 1) { S.m = PAVE; const q = paving(x, y); if (S.m === PAVE) S.gloss = -0.9; if (onto > 1.035 || q < -1) return q; S.m = SNOW; return v + 0.55; }
  if (pav <= 0 && heap > 1 && thin > 0.62) {
    // (tufts, in families: each a few stiff blades fanned out of one foot; the snow is thin round it)
    const i = Math.floor(x * 1.7), j = Math.floor(y * 1.7), q = h2(i, j, 79), kin = noise(i * 0.5, j * 0.5, 119);
    if (kin > 0.56 && q > 0.36) {
      const big = 0.6 + 0.8 * h2(i, j, 120), a = (x * 1.7 - i - 0.2 - 0.6 * h2(i, j, 99)) / 1.7, b = (y * 1.7 - j - 0.2 - 0.6 * h2(i, j, 100)) / 1.7, u = (a - b) * 32, w = -(a + b) * 16; // (in dots: right, up)
      for (let n = 0; n < 5; n++) { const l = (n - 2) * 0.62 + (h2(i + n, j, 101) - 0.5) * 0.4 - 0.25, tall = (5 + 5 * h2(i, j + n, 102)) * big; if (w > 0 && w < tall && ab(u - l * w * 0.75 - (n - 2)) < 0.75 - (w / tall) * 0.35) { S.m = FIR; return n < 2 ? -0.2 : w > tall * 0.6 ? 1.4 : 0.6; } }
      if (Math.hypot(u, w * 2) < 6 * big) return v - 0.7;
    }
  }
  // THE PATHS: trodden, frozen again; every foot that went there last is still to be seen
  for (const p of land.paths) {
    const q = onPath(p, x, y), edge = q[0] - p.wide - (noise(x * 2.2, y * 2.2, 80) - 0.5) * 0.4;
    if (edge < 0 && p.wide > 0.2) {
      v = -0.9 + (noise(x * 2.6, y * 2.6, 82) > 0.58 ? 0.4 : 0) + mn(0.6, mx(-0.6, (sun - 0.608) * 3));
      if (p.ruts && noise(x * 1.1, y * 1.1, 81) > 0.6) { S.m = EARTH; v = -0.9 + (noise(x * 5, y * 5, 82) > 0.62 ? 0.5 : 0); }
    }
    if (p.ruts && q[0] < 0.7) { const r = ab(ab(q[2]) - rutAt(q[1], q[2])); if (r < 0.052) { S.m = EARTH; v = -1.3; } else if (r < 0.1) { S.m = SNOW; v = ab(q[2]) > rutAt(q[1], q[2]) ? 0.7 : -0.6; } }
    if (!p.steps && !(p.wide > 0.2 && !p.ruts)) continue;
    // (left and right by turns; more than one have gone the wide ones, there and back, each at his own side of it)
    const many = p.wide > 0.2 ? 3 : 1;
    for (let k = 0; k < many; k++) {
      if (q[0] > p.wide + 0.4) break;
      const off = many === 1 ? 0 : (k - 1) * 0.2 + (noise(q[1] * 0.5, k * 9, 121) - 0.5) * 0.2, pace = 0.42 + 0.05 * k, t = q[1] + k * 0.17, n = Math.floor(t / pace), back = k === 1 ? -1 : 1, kk = (p.steps ?? 1) + k * 31;
      const a = (t - (n + 0.5) * pace) * back, b = q[2] - off - (n & 1 ? 0.115 : -0.115) - (h2(n, kk, 83) - 0.5) * 0.07 - a * (n & 1 ? 0.14 : -0.14);
      if (h2(n, kk, 122) < 0.12 && many > 1) continue;
      // (the ball of the foot and the heel, a bridge of snow between; its far lip lit)
      const ball = ((a - 0.045) / 0.085) ** 2 + (b / 0.062) ** 2, heel = ((a + 0.085) / 0.05) ** 2 + (b / 0.048) ** 2;
      if (mn(ball, heel) < 1) { S.m = SNOW; return mn(v, 0) - 1.6; }
      if (((a - 0.0) / 0.17) ** 2 + ((b + 0.03) / 0.1) ** 2 < 1 && S.m === SNOW) v += 0.8;
    }
  }
  void g0;
  return v;
}

// --- masonry ---
const RISE = [0.86, 1.13, 0.94, 1.17, 0.9], BOND = { v: 0, up: 0, n: 0 };
/** DRESSED STONE as masons lay it, for whatever is built of it out here: courses of five heights by turns, every joint a T, now and then a pair of thin ones or a place mended with small stone;
 *  the light on each one's upper edge. `ch`: a course's middling height, `long`: a stone's. Gives how much lighter or darker (`v`), how far under its course's head (`up`), which course (`n`). */
export function masonry(u: number, z: number, ch: number, long: number): typeof BOND {
  const T = ch * 5, k = Math.floor(z / T); let q = z - k * T, r = 0;
  while (r < 4 && q >= RISE[r] * ch) q -= RISE[r++] * ch;
  const h = RISE[r] * ch, n = k * 5 + r, at = (b: number): number => (b + 0.5 * (n & 1) + (h2(b, n, 171) - 0.5) * 0.55) * long;
  let b = Math.floor(u / long - 0.5 * (n & 1)); if (at(b) > u) b--; else if (at(b + 1) <= u) b++;
  let u0 = at(b), u1 = at(b + 1), z0 = 0, z1 = h, id = b * 911 + n * 17;
  const s = h2(id, 3, 172), mend = noise(((u0 + u1) / 2) * 0.35, (z - q) * 0.42, 173) > 0.78;
  if (mend || s > 0.92) { const m = h * (0.46 + 0.12 * h2(id, 4, 172)); if (q < m) z1 = m; else (z0 = m), (id += 7001); if (mend) { const c = (u0 + u1) / 2 + (h2(id, 5, 172) - 0.5) * 0.12; if (u < c) u1 = c; else (u0 = c), (id += 3001); } }
  const a = u - u0, e = u1 - u, lo = q - z0, up = z1 - q, t = h2(id, 6, 172), j = 0.02 * (ch / 0.3) + 0.05 * mx(0, noise(u * 5, z * 5, 174) - 0.7) * 2, near = mn(a, e, lo, up, (mn(a, e) + mn(lo, up) - 0.03 - 0.06 * h2(id, 7, 172) ** 2) * 0.7);
  BOND.n = n; BOND.up = h - q;
  BOND.v = near < j ? -1.05 : (t < 0.1 ? -0.8 : t < 0.2 ? -0.4 : t > 0.93 ? 0.7 : t > 0.83 ? 0.35 : (t - 0.5) * 0.4) - (mend ? 0.25 : 0) + (up < j + 0.034 ? 0.45 : lo < j + 0.025 ? -0.3 : a < j + 0.03 ? 0.25 : h2(id, 8, 172) > 0.8 && Math.hypot((a - (u1 - u0) * 0.55) * 0.8, (lo - (z1 - z0) * 0.5) * 1.3) < 0.05 + 0.03 * noise(u * 12, z * 12, 175) ? -0.7 : 0);
  return BOND;
}

// --- what stands on it ---
type More = { ry?: number; z0?: number; v?: F3; clear?: boolean; ghost?: boolean; safe?: boolean };
/** A thing round (X, Y) on the ground there (or on `z`): a to the lower right, b to the lower left, c up from its foot. */
export const at = (X: number, Y: number, z?: number) => { const g = z ?? land.h(X, Y); return (f: F3, m: number | F3, r: number, z1: number, o: More = {}): void => {
  const T = (q: F3): F3 => (x, y, c) => q(x - X - O, y - Y - O, c - g), ry = o.ry ?? r;
  A.add({ f: T(f), m: typeof m === 'number' ? m : T(m), v: o.v && T(o.v), clear: o.clear, ghost: o.ghost, lampSafe: o.safe, box: [X + O - r, Y + O - ry, g + (o.z0 ?? -0.6), X + O + r, Y + O + ry, g + z1] });
}; };
export const glow = (tone: number): number => { S.m = GLOW; S.glow = tone; return 0; };
export const lamp = (x: number, y: number, z: number, r: number, k: number, fall = 1.6): void => A.lamp(x + O, y + O, z, r, k, { fall, dark: true });
/** Told to Godot: what moves out there. */
export type Alive = { smoke: number[][]; lanterns: number[][]; fires: number[][] };
export let alive: Alive = { smoke: [], lanterns: [], fires: [] };
const run = (a: number, b: number, k: number): number => mx(a - k, k - b);
/** THE TEETH of a wall's head: `u` along it, `w` in from its outer face, `up` over the walk; `pitch` from one to the next, `half` a tooth's half width. No two as high; one in seven is broken down; a cap of
 *  snow on each, round, thinner where the wind takes it (none in a town without snow). Gives how far the stone is and how far the snow. */
const TEETH = [9, 9];
function teeth(u: number, w: number, up: number, pitch: number, half: number, seed: number): void {
  const q = u / pitch + 60, i = Math.floor(q), p = (q - i - 0.5) * pitch, t = h2(i, seed, 140), low = t < 0.14, dry = !!land.lie, tall = low ? 0.12 + 0.1 * h2(i, seed, 141) : dry ? 0.42 : 0.33 + 0.07 * h2(i, seed, 142), chip = low ? 0.16 * noise(p * 9 + i, w * 9, 143) : h2(i, seed, 144) > 0.7 ? mx(0, 0.13 - ab(p - half) - ab(w - 0.02)) * 1.2 : 0;
  TEETH[0] = mx(ab(p) - half, -w, w - 0.34, up - tall + chip, -0.1 - up);
  const e = mx(ab(p) / (half + 0.02), ab(w - 0.17) / 0.19), thick = dry ? 0 : 0.105 * (0.5 + 0.8 * h2(i, seed, 145)) * mx(0, 1 - e ** 4) - 0.012;
  TEETH[1] = dry || low && t < 0.05 ? 9 : mx(ab(p) - half - 0.02, -0.02 - w, w - 0.36, (up - tall + chip - thick) * 0.7, tall - 0.12 - chip - up);
}
/** The snow on a walk or a tower's floor: trodden along its middle, blown up against the teeth. */
const walked = (x: number, y: number, w: number): number => { const [a, b] = wind(x, y); return land.lie ? 0 : 0.05 + 0.07 * drift(b * 0.8 + 1.2 * noise(a * 0.7, b * 0.3, 146)) + 0.13 * mx(0, 1 - ab(w - 0.42) / 0.3) ** 1.5 * (0.4 + noise(a * 1.1, b * 1.1, 147)); };
/** A wall with a walk behind its teeth; from (x0, y0) to (x1, y1), `foot` to `head`; the teeth on the side `out` ('x+', 'x-', 'y+', 'y-'). */
export function wall(x0: number, y0: number, x1: number, y1: number, foot: number, head: number, out: 'x+' | 'x-' | 'y+' | 'y-', crowned = true): void {
  const along = out[0] === 'x' ? 'y' : 'x', s = out[1] === '+' ? 1 : -1, face = out[0] === 'x' ? (s > 0 ? x1 : x0) : s > 0 ? y1 : y0, seed = Math.round(face * 3 + s);
  const parts = (x: number, y: number, z: number): [number, number] => {
    const u = along === 'x' ? x : y, w = (face - (along === 'x' ? y : x)) * s; // (w: in from the outer face)
    const plan = mx(run(x0, x1, x), run(y0, y1, y)), ends = along === 'x' ? run(x0, x1, x) : run(y0, y1, y), lip = mx(ends, w - 0.2, -0.07 - w, ab(z - head + 0.16) - 0.06);
    let stone = mn(mx(plan, z - head, foot - z), lip), snow = land.lie ? 9 : mx(plan + 0.03, (z - head - walked(x, y, crowned ? w : 0.42)) * 0.7, head - 0.2 - z);
    if (crowned) { stone = mn(stone, mx(plan, w - 0.34, z - head - 0.1, head - 0.2 - z)); if (z > head - 0.15) { teeth(u, w, z - head, 1.16, 0.36, seed); stone = mn(stone, mx(ends, TEETH[0])); snow = mn(snow, mx(ends, TEETH[1])); } } else if (land.lie) stone = mn(stone, mx(plan, w - 0.34, z - head - 0.16, head - 0.2 - z));
    return [stone, snow];
  };
  at(0, 0, 0)((x, y, z) => { const q = parts(x, y, z); return mn(q[0], q[1]); }, (x, y, z) => { const q = parts(x, y, z); return q[1] < q[0] || (land.lie && z > head - 0.03) ? SNOW : STONE; }, 0, 0, {});
  const q = A.objsNow()[A.objsNow().length - 1]; q.x0 = x0 + O - 0.1; q.y0 = y0 + O - 0.1; q.x1 = x1 + O + 0.1; q.y1 = y1 + O + 0.1; q.z0 = foot; q.z1 = head + 0.56;
}
/** A square tower; `lit`: its window burns, on the side the eye sees ('x' the right, 'y' the left). */
export function tower(X: number, Y: number, r: number, foot: number, head: number, lit: ('x' | 'y')[] = [], roofed = false): void {
  const put = at(X, Y, 0), seed = Math.round(X * 5 + Y * 3), win = (a: number, b: number, z: number): number => { let q = 9; for (const [w, u] of [['x', b], ['y', a]] as const) { const o = w === 'x' ? a : b; if (o > r - 0.2) q = mn(q, mx(ab(u) - 0.15, ab(z - head + 1.35) - 0.3 + mx(0, (z - head + 1.25)) * ab(u) * 1.6, r - 0.16 - o)); } return q; };
  const parts = (a: number, b: number, z: number): [number, number] => {
    const q = mx(ab(a), ab(b)) - r, u = ab(a) > ab(b) ? b : a, body = mx(q, z - head, foot - z, -win(a, b, z));
    if (roofed) { const e = (q + (z - head) * 0.62) * 0.8, thin = land.lie ? 0 : 0.05 * mx(0, 1 - 1.6 * noise((a - b) * 1.6 + seed, z * 1.4, 148)); return [mn(body, mx(q - 0.16, ab(z - head + 0.02) - 0.07), mx(e, head - z, z - head - (r + 0.2) * 1.6)), mx(e - 0.05 + thin * 2, head + 0.05 - z, z - head - (r + 0.2) * 1.62)]; }
    let stone = mn(body, mx(q - 0.1, ab(z - head + 0.12) - 0.12), mx(q - 0.1, -0.26 - q, z - head - 0.1, head - 0.1 - z)), snow = land.lie ? 9 : mx(q + 0.2, (z - head - walked(a + X, b + Y, 0.1 - q)) * 0.7, head - 0.2 - z);
    if (z > head - 0.15) { teeth(u + (ab(a) > ab(b) ? 40 : 0) * 0.96 + (a > 0 ? 9.6 : 0), 0.1 - q, z - head, 0.96, 0.3, seed); stone = mn(stone, TEETH[0]); snow = mn(snow, TEETH[1]); }
    return [stone, snow];
  };
  put((a, b, z) => { const q = parts(a, b, z); return mn(q[0], q[1]); }, (a, b, z) => { const q = parts(a, b, z); return q[1] < q[0] || (land.lie && z > (roofed ? head + 0.06 : head - 0.03) && mx(ab(a), ab(b)) - r < (roofed ? 9 : -0.27)) ? SNOW : STONE; }, r + 0.3, head + (roofed ? (r + 0.2) * 1.75 : 0.56), { z0: foot,
    v: (a, b, z) => { const o = win(a, b, z); if (o > 0.03) return 0; for (const w of lit) { if (w === 'x' ? a > r - 0.2 && a > b : b > r - 0.2 && b > a) { const u = w === 'x' ? b : a; return ab(u) < 0.022 || ab(z - head + 1.32) < 0.022 ? ((S.m = WOOD), -1) : glow(6 + (z < head - 1.4 ? 1 : 0)); } } return -1.8; } });
  // (snow on the sills)
  for (const w of ['x', 'y'] as const) put((a, b, z) => mx(ab(w === 'x' ? b : a) - 0.24, ab((w === 'x' ? a : b) - r - 0.05) - 0.06, ab(z - head + 1.7) - 0.05), SNOW, r + 0.2, head);
  for (const w of lit) lamp(w === 'x' ? X + r + 0.5 : X, w === 'x' ? Y : Y + r + 0.5, head - 1.4, 1.5, 0.55);
}
/** A house: walls, a steep roof under snow, a chimney that smokes, shutters. Its ridge along 'x' or 'y'. */
export function house(X: number, Y: number, rx: number, ry: number, high: number, ridge: 'x' | 'y', o: { chimney?: [number, number]; lit?: boolean; open?: boolean } = {}): void {
  const put = at(X, Y), R = mx(rx, ry), half = ridge === 'x' ? ry : rx, peak = high + half * 0.85;
  put((a, b, z) => { const w = ridge === 'x' ? ab(b) : ab(a); return mx(ab(a) - rx, ab(b) - ry, z - high - mx(0, half - w) * 0.85, o.open ? -mx(ab(a) - rx + 0.2, ab(b - ry) - ry * 1.2, z - high + 0.35, -z) : -9); }, (_a, _b, z) => (z < 0.5 ? STONE : WOOD), R + 0.2, peak, { z0: -0.7 });
  // (its roof of boards stands out over the walls; the snow on it is thick, rolled at the ridge, and has slid off in tongues from the eaves up)
  const roof = (a: number, b: number, z: number): [number, number, number, number, number] => { const w = ridge === 'x' ? b : a, u = ridge === 'x' ? a : b, l = ab(u) - (ridge === 'x' ? rx : ry), e = ab(w) / half, side = w > 0 ? 3 : 8, slid = ease((e - 0.42 - 0.75 * noise(u * 1.15 + X, side, 149) + 0.1 * noise(u * 5, side, 150)) * 7), s0 = (z - high - (half - ab(w)) * 0.85) * 0.76, thick = land.lie ? 0.15 : (0.15 + 0.05 * noise(u * 0.9, w * 1.4, 151)) * (1 - slid) * ease((0.24 - l) / 0.12) * ease((1.24 - e) / 0.1) - 0.02; return [u, w, l, s0, thick]; };
  put((a, b, z) => { const [, w, l, s0, thick] = roof(a, b, z), plan = mx(l - 0.2, ab(w) - half - 0.26); return mn(mx(plan, ab(s0) - 0.03), mx(plan + 0.01, s0 - 0.03 - thick, -0.02 - s0) * 0.8); }, (a, b, z) => { const [, , , s0, thick] = roof(a, b, z); return s0 > 0.036 && thick > 0.01 ? SNOW : WOOD; }, R + 0.5, peak + 0.5, {
    v: (a, b, z) => { if (S.m !== WOOD) return 0; const [u, w] = roof(a, b, z), q = u * 3 + 40, i = Math.floor(q); return q - i < 0.12 ? -1.3 : (h2(i, w > 0 ? 1 : 2, 152) - 0.5) * 1.2; } });
  if (o.lit) put((a, b, z) => mx(ab(a - rx - 0.01) - 0.03, ab(b) - 0.24, ab(z - high * 0.62) - 0.22), GLOW, R + 0.2, high, { v: (_a, b, z) => (ab(b) < 0.025 || ab(z - high * 0.62) < 0.025 ? ((S.m = WOOD), -1) : glow(6)) });
  if (o.lit) lamp(X + rx + 0.5, Y, land.h(X, Y) + high * 0.6, 1.8, 0.6);
  if (o.chimney) { const [cx, cy] = o.chimney; put((a, b, z) => mn(mx(ab(a - cx) - 0.24, ab(b - cy) - 0.24, z - peak - 0.55), mx(ab(a - cx) - 0.3, ab(b - cy) - 0.3, ab(z - peak - 0.5) - 0.06)), (_a, _b, z) => (z > peak + 0.54 ? SNOW : STONE), R + 0.2, peak + 0.7); alive.smoke.push([X + cx, Y + cy, land.h(X, Y) + peak + 0.62]); }
}
/** Icicles along an edge, under it: from (x0, y0) to (x1, y1) at height z. */
export function icicles(x0: number, y0: number, x1: number, y1: number, z: number, long = 0.4): void {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, mxx = (x0 + x1) / 2, my = (y0 + y1) / 2;
// (in families, with bare stone between: long ones in the middle of each, never two alike, never at one distance)
  at(mxx, my, 0)((a, b, c) => { const u = a * ux + b * uy + L / 2, w = ab(-a * uy + b * ux), i = Math.floor(u / 0.17), kin = noise(i * 0.24 + x0, y0 * 3, 153), g = mx(0, kin - 0.42) * 2.2, h = mx(0.02, long * 1.5 * g * (0.25 + 0.9 * h2(i, Math.round(x0 * 3 + y0), 85))), m = (i + 0.5 + 0.55 * (h2(i, 5, 86) - 0.5)) * 0.17, t = (z - c) / h; return mx(Math.hypot(u - m, w) - (0.03 + 0.05 * h) * mx(0.1, 1 - t) * (g > 0 ? 1 : 0.2), c - z, z - h - c, -u, u - L) * 0.8; }, ICE, ab(x1 - x0) / 2 + 0.1, z + 0.02, { ry: ab(y1 - y0) / 2 + 0.1, z0: z - long * 1.6, clear: true, v: (a, b) => ((a - b) * 3 % 0.2 > 0.1 ? 0.9 : 0.3) });
}
/** A stair along a wall, up it: its foot at (X, Y), going `way` ('x', 'x-', 'y', 'y-'), `n` steps to `high`. */
export function stair(X: number, Y: number, way: 'x' | 'x-' | 'y' | 'y-', wide: number, long: number, high: number): void {
  const s = way.endsWith('-') ? -1 : 1, X1 = way[0] === 'x', n = Math.round(high / 0.24);
  at(X, Y)((a, b, z) => { const u = (X1 ? a : b) * s, w = X1 ? b : a, i = mn(n - 1, mx(0, Math.floor((u / long) * n))); return mx(ab(w) - wide / 2, -u, u - long, z - ((i + 1) / n) * high) * 0.7; }, (a, b, z) => { const u = (X1 ? a : b) * s, i = mn(n - 1, mx(0, Math.floor((u / long) * n))); return z > ((i + 1) / n) * high - 0.03 && h2(i, 7, 87) > 0.25 ? SNOW : STONE; }, X1 ? long + 0.1 : wide / 2 + 0.1, high + 0.05, { ry: X1 ? wide / 2 + 0.1 : long + 0.1 });
}
/** THE WELL: a ring of stone, two posts, a roof of two boards under snow, its drum, the rope hanging frozen, a bucket on the rim. */
export function well(X: number, Y: number): void {
  const put = at(X, Y);
  put((a, b, z) => mx(oct(a, b, 0.72), -oct(a, b, 0.48), z - 0.62), (a, b, z) => (z > 0.59 && noise(a * 3 + 5, b * 3, 88) > 0.4 ? SNOW : STONE), 0.8, 0.66);
  put((a, b, z) => mx(oct(a, b, 0.5), z - 0.2), ICE, 0.5, 0.25);
  put((a, b, z) => mn(mx(ab(ab(a) - 0.66) - 0.07, ab(b) - 0.07, z - 1.75), mx(Math.hypot(b, z - 1.35) - 0.1, ab(a) - 0.6), mx(ab(a + 0.82) - 0.02, ab(b) - 0.03 - ab(z - 1.35) * 0.2, ab(z - 1.35) - 0.2)), WOOD, 0.9, 1.8);
  put((a, b, z) => mx(ab(a) - 0.95, ab(b) - 0.62, ab(z - 2.12 + ab(b) * 0.72) - 0.09), (_a, b, z) => (z > 2.1 - ab(b) * 0.72 ? SNOW : WOOD), 1, 2.3);
  put((a, b, z) => mx(Math.hypot(a - 0.08, b - 0.1 + 0.02 * Math.sin(z * 22)) - 0.035, z - 1.3, 0.3 - z), ICE, 0.3, 1.35, { v: () => 0.8 });
  put((a, b, z) => mx(ab(Math.hypot(a - 0.42, b - 0.5) - 0.11 - (z - 0.62) * 0.12) - 0.03, 0.62 - z, z - 0.9), WOOD, 0.8, 0.95);
}
export const wheelF = (u: number, w: number, z: number, r: number): number => { const q = Math.hypot(u, z), a = Math.atan2(z, u); return mx(mn(ab(q - r + 0.05) - 0.05, q - 0.09, mx(ab(Math.sin(a * 4)) * q * 0.36 - 0.03, q - r)), ab(w) - 0.05); };
/** A cart left standing, tipped back on its tail, its two shafts up in the air, snow in its box. */
export function cart(X: number, Y: number): void {
  const t = -0.42, c = Math.cos(t), s = Math.sin(t), put = at(X, Y), T = (f: F3): F3 => (a, b, z) => f(a * c + (z - 0.5) * s, b, -a * s + (z - 0.5) * c);
  put((a, b, z) => mn(wheelF(a, b - 0.72, z - 0.5, 0.5), wheelF(a, b + 0.72, z - 0.5, 0.5), mx(Math.hypot(a, z - 0.5) - 0.05, ab(b) - 0.74)), WOOD, 0.9, 1.1, { v: () => -0.4 });
  put(T((u, w, z) => mn(mx(ab(u) - 1.0, ab(w) - 0.56, ab(z - 0.12) - 0.05), mx(ab(u) - 1.0, ab(ab(w) - 0.56) - 0.05, ab(z - 0.32) - 0.24), mx(ab(u + 1.0) - 0.05, ab(w) - 0.56, ab(z - 0.32) - 0.24), mx(ab(ab(w) - 0.4) - 0.05, u - 2.7, 0.9 - u, ab(z - 0.12) - 0.05))), WOOD, 2.8, 2.4, { ry: 0.8 });
  put(T((u, w, z) => mx(ab(u) - 0.96, ab(w) - 0.52, z - 0.38 + 0.1 * noise(u * 3, w * 3, 89), 0.1 - z)), SNOW, 1.4, 1.3, { ry: 0.6 });
}
/** A woodpile under snow between two stakes; a block, the axe in it, split logs lying by. */
export function woodpile(X: number, Y: number, way: 'x' | 'y'): void {
  const put = at(X, Y), r = 0.145, W = (f: F3): F3 => (way === 'x' ? f : (a, b, z) => f(b, a, z));
  const logs = W((u, w, z) => { const j = Math.floor(z / (r * 1.75)), o = j & 1 ? r : 0, i = Math.round((u - o) / (r * 2)); return mx(Math.hypot(u - o - i * r * 2, z - (j + 0.5) * r * 1.75) - r * 0.96, ab(w) - 0.42 - 0.06 * h2(i, j, 90), ab(u) - 1.15, z - 1.02); });
  put((a, b, z) => mn(logs(a, b, z), W((u, w, q) => mx(ab(ab(u) - 1.22) - 0.05, ab(ab(w) - 0.3) - 0.05, q - 1.3))(a, b, z)), WOOD, 1.4, 1.35, { v: W((u, w, z) => { const j = Math.floor(z / (r * 1.75)), o = j & 1 ? r : 0, i = Math.round((u - o) / (r * 2)), q = Math.hypot(u - o - i * r * 2, z - (j + 0.5) * r * 1.75); return ab(w) > 0.4 ? (q < r * 0.72 ? 1.5 : -0.4) : 0; }) });
  put(W((u, w, z) => mx(ab(u) - 1.2, ab(w) - 0.48, ab(z - 1.08 - 0.06 * Math.sin(u * 3)) - 0.09)), SNOW, 1.4, 1.3);
  const bx = way === 'x' ? 0.4 : 1.35, by = way === 'x' ? 1.35 : 0.4;
  put((a, b, z) => mx(oct(a - bx, b - by, 0.3), z - 0.42), WOOD, 1.8, 0.45, { v: (a, b, z) => (z > 0.4 ? 1.2 : ((Math.atan2(b - by, a - bx) * 4 + 40) % 1) < 0.2 ? -0.8 : 0) });
  put((a, b, z) => capsule(a - bx, b - by, z, [0, 0, 0.5], [-0.5, 0.18, 1.02], 0.04, 0.045), WOOD, 1.9, 1.15, { v: () => 0.6 });
  put((a, b, z) => mx(ab((a - bx) * 0.7 + (z - 0.5) * 0.7) - 0.13, ab(b - by) - 0.05, ab(-(a - bx) * 0.7 + (z - 0.5) * 0.7) - 0.17), IRON, 1.8, 0.8, { v: () => 0.8 });
  for (let i = 0; i < 5; i++) { const p = bx + (h2(i, 1, 91) - 0.5) * 1.5, q = by + 0.45 + h2(i, 2, 91) * 0.5, an = h2(i, 3, 91) * 3; put((a, b, z) => capsule(a - p, b - q, z, [-Math.cos(an) * 0.22, -Math.sin(an) * 0.22, 0.08], [Math.cos(an) * 0.22, Math.sin(an) * 0.22, 0.08], 0.08, 0.08), WOOD, 2.4, 0.2); }
}
/** A DEAD TREE, bare, snow along its boughs; `lanterns` hang in it. */
export function deadTree(X: number, Y: number, lanterns = 3, big = 1): void {
  const put = at(X, Y), L: [number[], number[], number, number][] = [[[0, 0, -0.1], [0.05, -0.05, 1.3], 0.24, 0.17], [[0.05, -0.05, 1.3], [-0.12, 0.08, 2.3], 0.17, 0.11]], tips: number[][] = [];
  for (let i = 0; i < 7; i++) {
    const w = i * 0.95 + h2(i, 1, 92), z0 = 1.05 + i * 0.19, l = 1.35 - i * 0.09, c = Math.cos(w), s = Math.sin(w), r0 = 0.1 - i * 0.007, m = [c * l * 0.55, s * l * 0.55, z0 + 0.32], e = [c * l, s * l, z0 + 0.75 + 0.3 * h2(i, 2, 92)];
    L.push([[0, 0, z0], m, r0, r0 * 0.7], [m, e, r0 * 0.7, 0.025], [m, [m[0] + (c - s) * 0.42, m[1] + (s + c) * 0.42, m[2] + 0.5], r0 * 0.5, 0.02], [[(m[0] + e[0]) / 2, (m[1] + e[1]) / 2, (m[2] + e[2]) / 2], [e[0] + s * 0.4, e[1] - c * 0.4, e[2] + 0.05], r0 * 0.4, 0.015]); tips.push(m);
  }
  for (const [p, q, r0, r1] of L) { const P = p.map((v) => v * big), Q = q.map((v) => v * big), lo = [0, 1, 2].map((k) => mn(P[k], Q[k]) - 0.3), hi = [0, 1, 2].map((k) => mx(P[k], Q[k]) + 0.3), g = land.h(X, Y), f = (a: number, b: number, z: number): number => capsule(a, b, z, P, Q, r0 * big, r1 * big) * 0.9;
    A.add({ f: (x, y, z) => f(x - X - O, y - Y - O, z - g), m: (x, y, z) => { const a = x - X - O, b = y - Y - O, c = z - g; return f(a, b, c + 0.03) < -0.012 && f(a, b, c - 0.03) > -0.01 && Math.hypot(Q[0] - P[0], Q[1] - P[1]) > 0.25 * big ? SNOW : WOOD; }, v: () => -0.5, box: [X + O + lo[0], Y + O + lo[1], g + lo[2], X + O + hi[0], Y + O + hi[1], g + hi[2]] }); }
  for (let i = 0; i < lanterns; i++) { const [tx, ty, tz] = tips[(i * 2 + 1) % 7].map((v) => v * big), z = tz - 0.55; lanternAt(X + tx, Y + ty, land.h(X, Y) + z, 0.5); }
}
/** A lantern hung on a string: `z` where its light is. */
export function lanternAt(x: number, y: number, z: number, string = 0.3): void {
  at(x, y, z)((a, b, c) => mn(mx(oct(a, b, 0.1), ab(c) - 0.13), mx(oct(a, b, 0.13 - mx(0, c - 0.14) * 0.8), ab(c - 0.17) - 0.05), mx(oct(a, b, 0.012), -c, c - string)), (_a, _b, c) => (ab(c) < 0.11 ? GLOW : IRON), 0.16, string + 0.05, { z0: -0.2, safe: true, clear: true, v: (_a, _b, c) => (ab(c) < 0.11 ? glow(7) : 0) });
  lamp(x, y, z, 2.6, 0.85); alive.lanterns.push([x, y, z]);
}
/** A fir under snow. */
export function fir(X: number, Y: number, k = 1): void {
  const s = Math.round(X * 7 + Y * 3), f: F3 = (a, b, z0) => { const z = z0 / k, t = z - 0.3, i = Math.floor(t / 0.42), u = t - i * 0.42, an = Math.atan2(b, a), r = mx(0, 0.82 - t * 0.3) - u * 0.62 + 0.06 * Math.sin(an * 5 + i * 2 + s); return mn(mx(Math.hypot(a, b) / k - 0.09, z - 0.5), mx(Math.hypot(a, b) / k - r, 0.3 - z, z - 2.75) * 0.6) * k; };
  at(X, Y)(f, (a, b, z) => { const t = z / k - 0.3, u = t - Math.floor(t / 0.42) * 0.42; return z < 0.3 * k ? WOOD : u > 0.13 && noise(a * 2.4 + s, b * 2.4 + z, 93) > 0.34 ? SNOW : FIR; }, 0.95 * k, 2.8 * k, { v: () => (S.m === SNOW ? -0.5 : 0) });
}
/** A barrel of thirteen staves, flat each, in four hoops; `bare`: no snow on its head. */
export function barrel(X: number, Y: number, z?: number, bare = false): void {
  const s = Math.round(X * 13 + Y * 29), N = 13, P2 = Math.PI * 2, HOOPS = [0.075, 0.235, 0.485, 0.645], wide = (t: number): number => 0.262 - (t - 0.36) ** 2 * 0.4, which = (a: number, b: number): number => ((Math.atan2(b, a) / P2 + 1 + h2(s, 1, 130)) % 1) * N;
  at(X, Y, z)((a, b, c) => { const q = Math.hypot(a, b), f = which(a, b) % 1, e = mx(q * Math.cos(((f - 0.5) * P2) / N) - wide(c), c - 0.72, -mx(q - 0.215, 0.66 - c), -c); return mn(e, mx(q - wide(c) - 0.016, wide(c) - 0.03 - q, mn(...HOOPS.map((h) => ab(c - h))) - 0.026), bare ? 9 : mx(q - 0.215, ab(c - 0.72 + q * 0.12) - 0.05)) * 0.9; }, (a, b, c) => (!bare && c > 0.66 && Math.hypot(a, b) < 0.222 ? SNOW : Math.hypot(a, b) > wide(c) - 0.006 && mn(...HOOPS.map((h) => ab(c - h))) < 0.028 ? IRON : WOOD), 0.32, 0.8, { v: (a, b, c) => {
    if (S.m === SNOW) return 0.1; if (S.m === IRON) return 0.6;
    const w = which(a, b), f = w % 1, i = Math.floor(w); if (c > 0.63 && Math.hypot(a, b) < 0.22) return -1; if (c > 0.7) return 1;
    return mn(f, 1 - f) < 0.07 ? -1.5 : (h2(i, s, 131) - 0.5) * 1.1 + (noise(c * 2.2, i * 3 + f * 2, 132) > 0.64 ? -0.6 : 0.1) + (c < 0.05 ? -0.8 : 0);
  } });
}
/** A crate of boards between four posts, nailed, no two of its boards alike; `bare`: no snow on its lid. */
export function crate(X: number, Y: number, r = 0.3, z?: number, bare = false): void {
  const s = Math.round(X * 23 + Y * 41), H = r * 1.7, n = r > 0.29 ? 4 : 3;
  at(X, Y, z)((a, b, c) => { const q = mx(ab(a), ab(b)), k = mn(n - 1, mx(0, Math.floor((c / H) * n))), f = c - ((k + 0.5) * H) / n; return mn(mx(q - r + 0.016 + 0.012 * h2(k, b > a ? s : s + 1, 133), ab(f) - H / n / 2 + 0.01), mx(q - r + 0.07, c - H + 0.02), mx(ab(ab(a) - r + 0.035) - 0.035, ab(ab(b) - r + 0.035) - 0.035, c - H), mx(q - r - 0.015, ab(c - H) - 0.025), bare ? 9 : mx(q - r - 0.01 + 0.03 * noise(a * 7 + 3, b * 7, 134), ab(c - H - 0.05) - 0.045)) * 0.88; }, (_a, _b, c) => (!bare && c > H + 0.02 ? SNOW : WOOD), r + 0.06, H + 0.12, { v: (a, b, c) => {
    if (S.m === SNOW) return 0.1;
    const u = b > a ? a : b, k = Math.floor((c / H) * n), f = c - ((k + 0.5) * H) / n;
    if (c > H - 0.02) { const l = Math.floor((b + r) / (r * 0.52)); return ab((((b + r) / (r * 0.52)) % 1) - 0.5) > 0.45 ? -1.4 : 0.3 + (h2(l, s, 135) - 0.5) * 0.9; }
    if (mx(ab(a), ab(b)) < r - 0.04) return -2.4;
    if (r - ab(u) < 0.07) return 0.7 + (ab(f) < 0.016 && r - ab(u) < 0.045 && r - ab(u) > 0.02 ? -2 : 0);
    return (h2(k, b > a ? s : s + 1, 136) - 0.5) * 1.1 - 0.2 + (noise(u * 2, c * 30 + k * 7, 137) > 0.66 ? -0.6 : 0) + (f > H / n / 2 - 0.035 ? 0.5 : 0);
  } });
}
/** The rock under an outer wall, going down in ledges: from (x0, y0) along 'x' or 'y' for `long`, out on the side x+ or y+; `top`: where it begins. */
export function crags(x0: number, y0: number, way: 'x' | 'y', long: number, top: number): void {
  for (let i = 0; i < long * 1.5; i++) {
    const u = i / 1.5 + 0.5 * h2(i, 1, 98), w = 0.45 + 0.5 * h2(i, 2, 98), out = 0.25 + 1.1 * h2(i, 3, 98), t = top - 2.6 * h2(i, 4, 98) - out * 0.5, X = way === 'x' ? x0 + u : x0, Y = way === 'x' ? y0 : y0 + u, k = (h2(i, 5, 98) - 0.5) * 0.5;
    at(X, Y, 0)((a, b, z) => { const q = way === 'x' ? a : b, o = way === 'x' ? b : a; return mx(ab(q + o * k) - w, o - out - (t - z) * 0.1, -0.3 - o, (z - t + o * 0.35 + q * k) * 0.9); }, (a, b, z) => { const q = way === 'x' ? a : b, o = way === 'x' ? b : a; return z > t - o * 0.35 - q * k - 0.08 ? SNOW : PAVE; }, 0, 0, {});
    const q = A.objsNow()[A.objsNow().length - 1], R = w + out + 0.9; q.x0 = X + O - R; q.x1 = X + O + R; q.y0 = Y + O - R; q.y1 = Y + O + R; q.z0 = -9; q.z1 = t + 0.6;
  }
}
/** THE TOP OF A FENCE, the rest of it under the snow: posts that lean each its own way, a rail that dips into a drift and comes out again, one hanging by its nail. */
export function fence(x0: number, y0: number, x1: number, y1: number): void {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, n = Math.round(L / 0.95);
  const P = Array.from({ length: n + 1 }, (_, i) => { const s = Math.round(x0 * 9) + i, u = (i / n) * L + (h2(s, 1, 123) - 0.5) * 0.3; return { u, x: x0 + ux * u, y: y0 + uy * u, h: 0.16 + 0.3 * h2(s, 2, 123) + 0.12 * Math.sin(i * 1.1), a: (h2(s, 3, 123) - 0.5) * 0.3, b: (h2(s, 4, 123) - 0.35) * 0.34, gone: h2(s, 5, 123) < 0.16 }; });
  P.forEach((p, i) => {
    if (!p.gone) {
      const g = groundAt(p.x, p.y), top = g + p.h;
      at(p.x, p.y, 0)((a, b, z) => { const q = z - g; return mx(ab(a - p.a * q) - 0.06, ab(b - p.b * q) - 0.055, z - top + (a - p.a * q) * 0.9, g - 0.2 - z) * 0.9; }, WOOD, 0.35, top + 0.05, { z0: g - 0.25, v: (a, b, z) => (noise((a + b) * 30, z * 3 + i, 124) > 0.6 ? -0.8 : 0.1) });
      at(p.x, p.y, 0)((a, b, z) => mx(ab(a - p.a * p.h) - 0.085, ab(b - p.b * p.h) - 0.08, ab(z - top - 0.02 + a * 0.6) - 0.045), SNOW, 0.35, top + 0.15, { z0: g });
    }
    const q = P[i + 1]; if (!q) return;
    const g0 = groundAt(p.x, p.y), g1 = groundAt(q.x, q.y), hang = p.gone || q.gone, A0 = [p.x, p.y, g0 + p.h - 0.1 - (p.gone ? p.h : 0)], B0 = [q.x, q.y, g1 + q.h - 0.12 - (q.gone ? q.h : 0)], cx = (p.x + q.x) / 2, cy = (p.y + q.y) / 2, lo = mn(A0[2], B0[2]) - 0.1, hi = mx(A0[2], B0[2]) + 0.12;
    const rail = (a: number, b: number, z: number): number => { const u = (a + cx - A0[0]) * ux + (b + cy - A0[1]) * uy, w = (b + cy - A0[1]) * ux - (a + cx - A0[0]) * uy, l = q.u - p.u, k = u / l; return mx(-0.1 - u, u - l - 0.1, ab(w - 0.07) - 0.026, ab(z - A0[2] - (B0[2] - A0[2]) * k + (hang ? 0 : 0.03 * Math.sin(k * 3.1))) - 0.048); };
    at(cx, cy, 0)((a, b, z) => rail(a, b, z) * 0.9, WOOD, 0.8, hi, { z0: lo, v: (a, b, z) => (noise((a - b) * 2, z * 26 + i, 125) > 0.6 ? -0.7 : 0.2) });
    at(cx, cy, 0)((a, b, z) => mx(rail(a, b, z - 0.06) * 0.9, 0.42 - noise((a - b) * 3 + i, 1, 126)), SNOW, 0.8, hi + 0.08, { z0: lo });
  });
}
/** Stones fallen from a wall, snowed over. */
export function rubble(X: number, Y: number, r = 1.2, n = 9): void { for (let i = 0; i < n; i++) { const w = h2(i, Math.round(X * 5), 94) * 6.28, e = r * Math.sqrt(h2(i, Math.round(Y * 5), 95)), q = 0.14 + 0.2 * h2(i, 3, 96), c = Math.cos(w * 3), s = Math.sin(w * 3); at(X + Math.cos(w) * e, Y + Math.sin(w) * e)((a, b, z) => mx(ab(a * c + b * s) - q * 1.3, ab(b * c - a * s) - q, z - q * 1.3 + a * 0.2), (a, _b, z) => (z > q * 1.24 - a * 0.2 ? SNOW : STONE), q * 1.8, q * 1.7); } }
/** A brazier; its fire is drawn as it burns by Godot (`alive.fires`), the coals are here. */
export function brazier(X: number, Y: number): void {
  const put = at(X, Y), g = land.h(X, Y);
  put((a, b, z) => { let q = 9; for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1) * 0.12, Math.sin(k * 2.1) * 0.12, 0.62], [Math.cos(k * 2.1) * 0.3, Math.sin(k * 2.1) * 0.3, 0], 0.03, 0.035)); return mn(q, mx(oct(a, b, 0.32 - mx(0, 0.84 - z) * 0.8), ab(z - 0.72) - 0.12, -mx(oct(a, b, 0.25), 0.78 - z))); }, IRON, 0.4, 0.9, { safe: true });
  put((a, b, z) => mx(oct(a, b, 0.25), z - 0.82, 0.7 - z), GLOW, 0.3, 0.84, { z0: 0.6, safe: true, v: (a, b) => glow([4, 5, 6, 7][Math.floor(h2(Math.floor(a * 14), Math.floor(b * 14), 9) * 4)]) });
  lamp(X, Y, g + 1.1, 4.2, 1.25, 2.4); alive.fires.push([X, Y, g + 0.8]);
}
/** One of the caravan's people, wrapped up, at the fire: `to` which way he faces, his hands held out; seen small and dark, lit from the fire. */
export function warming(X: number, Y: number, to: number, tall: number, hat: 'hood' | 'fur'): void {
  const c = Math.cos(to), s = Math.sin(to), k = tall / 1.5, put = at(X, Y), T = (f: F3): F3 => (a, b, z) => f((a * c + b * s) / k, (b * c - a * s) / k, z / k) * k, coat = hat === 'fur' ? FIR : CLOTH;
  // (a long coat, belted, its skirt in folds; boots; sleeves to mittens held out over the coals)
  put(T((u, w, z) => mn(mx(Math.hypot(u * 1.25, w) - 0.22 - mx(0, 0.72 - z) * 0.17 - mx(0, z - 0.72) * 0.1 + 0.022 * Math.sin(Math.atan2(w, u) * 8) * (z < 0.7 ? 1 : 0.2), z - 1.14 + ab(w) * 0.4, 0.13 - z) * 0.85, capsule(u, w, z, [0, 0.25, 1.0], [0.2, 0.27, 0.78], 0.095, 0.085), capsule(u, w, z, [0.2, 0.27, 0.78], [0.42, 0.13, 0.86], 0.085, 0.07), capsule(u, w, z, [0, -0.25, 1.0], [0.2, -0.27, 0.76], 0.095, 0.085), capsule(u, w, z, [0.2, -0.27, 0.76], [0.42, -0.13, 0.82], 0.085, 0.07))), coat, 0.75, tall, { v: T((_u, _w, z) => (ab(z - 0.72) < 0.035 ? ((S.m = WOOD), -0.6) : 0)) });
  put(T((u, w, z) => mn(mx(ab(ab(w) - 0.11) - 0.075, ab(u - 0.05) - 0.14, z - 0.16), Math.hypot(u - 0.45, ab(w) - 0.12, z - 0.85) - 0.075)), WOOD, 0.75, tall, { v: () => -0.4 });
  // (his face to the fire: skin, two dark eyes, a nose; a beard on the one, a scarf on the other)
  put(T((u, w, z) => mn(Math.hypot(u * 1.05, w * 1.1, (z - 1.29) * 0.92) - 0.14, capsule(u, w, z, [0.12, 0, 1.31], [0.165, 0, 1.26], 0.02, 0.03))), WOOD, 0.4, tall, { v: T((u, w, z) => (u > 0.06 && ab(ab(w) - 0.055) < 0.022 && ab(z - 1.32) < 0.02 ? -3 : 2.4)) });
  if (hat === 'hood') { put(T((u, w, z) => mx(Math.hypot((u + 0.05) * 0.95, w, (z - 1.31) * 0.88) - 0.2, -(Math.hypot(u - 0.17, w, (z - 1.28) * 0.9) - 0.175), 1.06 - z)), CLOTH, 0.5, tall + 0.2, { v: () => 0.6 }); put(T((u, w, z) => mx(Math.hypot(u, w) - 0.18, ab(z - 1.15) - 0.05)), FIR, 0.4, tall); }
  else { put(T((u, w, z) => mx(Math.hypot(u, w) - 0.19, ab(z - 1.42) - 0.06)), WOOD, 0.4, tall + 0.2, { v: T((u, w) => (Math.sin(Math.atan2(w, u) * 11) > 0.3 ? 0.5 : -0.4)) }); put(T((u, w, z) => mx(Math.hypot(u, w, (z - 1.44) * 1.1) - 0.155, 1.44 - z)), CLOTH, 0.4, tall + 0.3); put(T((u, w, z) => capsule(u, w, z, [0.11, 0, 1.22], [0.16, 0, 1.05], 0.075, 0.03)), PAVE, 0.4, tall, { v: () => 1.4 }); }
}

// --- the whole of it ---
const SKIN: Skin = {
  water: ICE, mist: SNOW, worked: [STONE, PAVE], crisp: true, fineRim: true, kerb: true,
  floor: () => {},
  stone: (px, py, pz, _u, nx, ny, nz) => {
    if (S.m !== STONE) return;
    if (nz > 0.6) { S.v = 0.1; return; }
    const u = ab(nx) > ab(ny) ? py : px, q = masonry(u, pz, 0.3, 0.78);
    S.v = q.v * 0.9;
    // (snow that has caught on a course here and there)
    if (q.up < 0.06 && noise(u * 1.6, q.n * 3.1, 97) > 0.74) (S.m = SNOW), (S.v = 0.3);
  },
  other: (m, x, y, z, nz) => {
    if (m === WOOD) S.v = (noise((x - y) * 11 + noise(z * 2, x, 27) * 2, z * 2.4 + (x + y) * 2, 23) - 0.5) * 1.0;
    else if (m === IRON) (S.gloss = 0.3), (S.v = -0.3);
    else if (m === FIR) S.v = nz > 0.5 ? 0.3 : -0.6;
    else if (m === ICE) S.gloss = 1.2;
  },
  // (beyond the outer wall the rock goes down into the dark, in flat bands; below that is the valley's own picture)
  foot: (_k, x, y, z) => { const e = z + (land.deep ?? 3.9) + 1.1 * noise((x - y) * 0.5, 3, 6); return e > 1.6 ? 9 : e > 0.8 ? 2 : e > 0 ? 1 : -1; },
  ripple: () => 0, sky: () => 3,
};
/** Laid: the ground first, then what `stand` puts on it. `hall`: the town itself, seen by the moon only: [x0, y0, z0, x1, y1, z1]. */
export function layGrounds(L: Land, hall: number[][], stand: () => void, moon: [number, number] = [-0.62, 1.15]): Alive {
  useLand(L); alive = { smoke: [], lanterns: [], fires: [] };
  const TOP = L.top ?? 9.5;
  A.setLight(moon[0], moon[1], TOP, -30, TOP - 0.5);
  A.colours(L.stuffs ?? STUFFS, TORCH, L.day ?? day);
  const n = REACH - 12, z = new Array(n * n).fill(0);
  A.begin({ w: n, h: n, tiles: z, cut: z, height: z, stair: z } as unknown as Layout, SKIN, 2);
  A.add({ f: (x, y, c) => (c > 1.4 ? c - 1.2 : (c - groundAt(x - O, y - O)) * 0.72), m: SNOW, v: (x, y) => lie(x - O, y - O), box: [1, 1, -9, REACH - 1, REACH - 1, 1.2] });
  // (`broken`: its walls' heads are not whole: what the eye sees of it here ends so far under them, that nothing stands where a stone is gone; their shadow is theirs)
  for (const [x0, y0, z0, x1, y1, z1] of hall) for (const [top, ghost] of L.broken && z1 > 1 ? [[z1 - L.broken, false], [z1, true]] as [number, boolean][] : [[z1, false]] as [number, boolean][])
    A.add({ f: (x, y, c) => mx(box(x, y, c, (x0 + x1) / 2 + O, (y0 + y1) / 2 + O, (z0 + top) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (top - z0) / 2), ghost ? c - top + 1.1 * mx(0, noise((x + y) * 0.9, (x - y) * 0.9, 107) - 0.45) : -9), m: STONE, ghost, box: [x0 + O, y0 + O, z0, x1 + O, y1 + O, top] });
  stand();
  A.seal();
  return alive;
}
