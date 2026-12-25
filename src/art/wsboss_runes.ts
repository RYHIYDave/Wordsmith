// WHAT THE WARPED WORDSMITH'S HAND MAKES, as the owner picked it in November (docs/audit/2026-12-24/wsboss-as-picked/his_answers.md), painted as finely as he is:
//   HIS RUNES: “i want to see the runes i see in my lexicon on thiese attacks”; “not with the stone around it, just the symbol carved into it.  and have him like create it”; “Own colour, pink through
//     it (Recommended)”: the Lexicon's own symbols, written stroke by stroke, white hot where they are fresh, then the word's colour with his pink down the middle of every stroke.
//   POISON'S STONES: “have them be poison runes on the ground that trigger like a trap”; “i do like the stone with poison on the ground tho”: round stones sunk in the floor, the poison's rune in them.
//   LIGHTNING'S BALL: “one big orb that zaps out periodically”; “More crackle”.
//   THE TINY RUNES he comes apart into.
// Pictures only: baked by tools/wsboss_runes_bake.ts, laid by godot/scripts/act3 (ws_anew_*.gd).
import { Px, rgba } from '../engine/px';
import { GLYPH } from './icons';
import { hash } from './kit';
import { SIGNS } from './wsboss_signs';
import type { RGB } from './anew_solid';
import { HOT7, WORD7 } from './wsboss_anew';
import type { Word } from './wsboss_anew_moves';

export const RUNE_WORDS = ['power', 'flame', 'frost', 'lightning', 'poison'] as const;
export const MELD_IDS = ['eruption', 'hailstorm', 'avalanche', 'thunder', 'blight', 'scald', 'wildfire', 'fumes', 'frostbite', 'contagion'] as const;
/** LIGHTNING'S SIGN, HIS: a plain bolt, broad at the top, running out to a point. (The Lexicon's own has a bar across its middle, and so must never be shown great: wsboss_signs.ts.) */
export const BOLT_ROWS = ['..XXXX.', '.XXXX..', 'XXooX..', '..ooX..', '..XX...', '.XX....', '.X.....'];
export const rowsOf = (w: string): readonly string[] => (w === 'lightning' ? BOLT_ROWS : GLYPH[(w === 'flame' ? 'fire' : w) as 'fire']);
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
const fbm = (x: number, y: number, s: number): number => 0.55 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 1) + 0.15 * noise(x * 4.3, y * 4.3, s + 2);
export const put = (p: Px, x: number, y: number, c: RGB | readonly number[], a = 255): void => { if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = a; };

// === THE RUNES HE WRITES ================================================================================================================================
interface Cell { x: number; y: number; lift: boolean; heart: boolean }
/** The order his claw writes a symbol's cells in: on along each stroke, lifted between two (the first film's `strokeOrder`). */
export function strokeOrder(rows: readonly string[]): Cell[] {
  const left = new Set<string>(), cells: Cell[] = [], key = (x: number, y: number): string => `${x},${y}`;
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') left.add(key(x, y)); }));
  let at: [number, number] | null = null;
  while (left.size) {
    let best: [number, number] | null = null, d = 1e9;
    for (const k of left) { const [x, y] = k.split(',').map(Number), q: number = at ? Math.hypot(x - at[0], y - at[1]) + (y - at[1]) * 0.01 : y * 10 + x; if (q < d) { d = q; best = [x, y]; } }
    const [x, y] = best!; left.delete(key(x, y)); cells.push({ x, y, lift: !at || d > 1.5, heart: rows[y][x] === 'o' }); at = [x, y];
  }
  return cells;
}
/** How many pictures it takes to write one, and how many it burns in. */
export const WRITE_N = 12, BURN_N = 4;
/** THE SYMBOL, `K` dots to its cell, `lit` of its cells written (all: Infinity); `flick`: which picture of its burning. Middle at the picture's middle. */
export function paintRune(word: string, K: number, lit: number, flick: number, ramp: readonly RGB[] = WORD7[word as Word], rows: readonly string[] = rowsOf(word)): { px: Px; pen: [number, number] | null } {
  const n = rows.length, order = strokeOrder(rows), pad = 7, S = n * K + pad * 2, px = new Px(S, S), age = new Float32Array(S * S).fill(-1), D = new Float32Array(S * S).fill(99), half = K / 2;
  // (its shape: the Lexicon's own cells, square as they stand there; how deep in it each dot lies)
  const done = order.map((c, i) => ({ c, a: lit - i })).filter((q) => q.a > 0), on = new Map(done.map((q) => [`${q.c.x},${q.c.y}`, q.a]));
  const cellAt = (x: number, y: number): number | undefined => on.get(`${Math.floor((x - pad) / K)},${Math.floor((y - pad) / K)}`);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = cellAt(x, y);
    if (a !== undefined) { age[y * S + x] = a; let d = half + 2; for (let j = -half - 2; j <= half + 2; j++) for (let i = -half - 2; i <= half + 2; i++) if (cellAt(x + Math.round(i), y + Math.round(j)) === undefined) d = Math.min(d, Math.max(Math.abs(Math.round(i)), Math.abs(Math.round(j)))); D[y * S + x] = -d; } else { let d = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (cellAt(x + i, y + j) !== undefined) d = Math.min(d, Math.hypot(i, j)); D[y * S + x] = d; }
  }
  // (his pink runs down the middle of it, hotter where the symbol has its heart)
  const heart = order.filter((c) => c.heart).map((c) => [pad + (c.x + 0.5) * K, pad + (c.y + 0.5) * K]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, d = D[k];
    if (d > 0) {
      // (what comes off it: a torn licking edge of its own colour, two dots at most, and a few sparks)
      const up = noise(x * 0.45, (y + flick * 2.6) * 0.3, 33 + (flick & 1));
      if (d < 1.5) put(px, x, y, ramp[0]); else if (d < 1.6 + (up > 0.66 ? 1.5 : 0) + (up > 0.8 ? 1.2 : 0)) put(px, x, y, ramp[2], 210);
      continue;
    }
    const a = age[k];
    if (a < 1.3) { put(px, x, y, d < -1 ? [255, 255, 255] : [255, 244, 214]); continue; }
    if (a < 3.2) { put(px, x, y, d < -1.2 ? [255, 255, 255] : ramp[5]); continue; }
    const inO = heart.some(([hx, hy]) => Math.abs(x + 0.5 - hx) <= half && Math.abs(y + 0.5 - hy) <= half), vein = d <= -half && d > -half - 1, run = hash((x + y * 2 + flick * 5) >> 2, flick, 35);
    if (inO) { put(px, x, y, HOT7[d > -1.5 ? 3 : d > -2.5 ? (run > 0.5 ? 5 : 4) : 6]); continue; }
    if (vein) { put(px, x, y, HOT7[run > 0.75 ? 5 : run > 0.35 ? 4 : 3]); continue; }
    // (its own colour: lit along its upper and left edge, deep along its lower)
    const lt = cellAt(x, y - 1) === undefined || cellAt(x - 1, y) === undefined, dk = cellAt(x, y + 1) === undefined || cellAt(x + 1, y) === undefined;
    put(px, x, y, ramp[lt ? 5 : dk ? 2 : d < -half - 1 ? 4 : 3]);
  }
  let pen: [number, number] | null = null;
  if (lit < order.length) { const i = Math.min(order.length - 1, Math.floor(lit)), a0 = order[Math.max(0, i - 1)], a1 = order[i], f = lit - i, mix = (p: number, q: number): number => (a1.lift ? q : p + (q - p) * f); pen = [pad + (mix(a0.x, a1.x) + 0.5) * K, pad + (mix(a0.y, a1.y) + 0.5) * K]; for (let i2 = 0; i2 < 9; i2++) { const an = hash(i2, i, 36) * Math.PI * 2, r = 2 + 6 * hash(i2, i, 37); put(px, Math.round(pen[0] + Math.cos(an) * r), Math.round(pen[1] + Math.sin(an) * r), i2 % 3 ? ramp[5] : HOT7[4]); } }
  return { px, pen };
}
/** WHAT HE COMES APART INTO: his own signs, a few burning strokes each, `size` dots tall; `heat` 0 (going out) to 1 (white gold in the heart). */
export function burningSign(name: string, size: number, heat: number, f = 0): Px {
  const W = size + 6, p = new Px(W, W), c = W / 2, r = size / 2, w = size > 11 ? 1.5 : size > 7 ? 1.05 : 0.6, S = SIGNS[name];
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let d = 99; for (const [x0, y0, x1, y1] of S) { const ax = c + x0 * r * 0.8, ay = c - y0 * r, bx = c + x1 * r * 0.8, by = c - y1 * r, vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x + 0.5 - ax) * vx + (y + 0.5 - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x + 0.5 - ax - vx * u, y + 0.5 - ay - vy * u)); }
    const q = d / w, up = hash(x, f + (y >> 1), 34); if (q > 1.9 + (up > 0.75 ? 0.8 : 0)) continue;
    const t = (q < 0.55 ? 6 : q < 1.05 ? 5 : q < 1.5 ? 3 : 1) - (heat < 0.75 ? 1 : 0) - (heat < 0.45 ? 1 : 0) - (heat < 0.2 ? 1 : 0); if (t < 0 || (q > 1.5 && heat < 0.3)) continue;
    put(p, x, y, HOT7[Math.min(6, t)], q > 1.5 ? 200 : 255);
  }
  return p;
}

// === POISON'S STONE ======================================================================================================================================
/** ROUND, SUNK IN THE FLOOR, seen as the floor is (twice as broad as deep): a gap of dark round it, a raised worn rim, its field cracked, and cut deep in it the poison's rune, burning green with his
 * pink in its eyes; what weeps from it runs out into the joints. `pulse` 0 to 1; `flare` 0 to 1 as it is trodden near. `r` half its breadth in dots. */
/** The sign cut in the stones: a skull that reads at one time: round above, two eye holes and a nose as dark as the stone, the jaw narrower than the brow, teeth. */
const SKULL9 = ['..XXXXX..', '.XXXXXXX.', 'XXooXooXX', 'XoooXoooX', 'XoooXoooX', 'XXXXoXXXX', '.XXXoXXX.', '..XXXXX..', '..XoXoX..'] as const;
const STONE7: readonly RGB[] = [[18, 17, 28], [35, 34, 46], [56, 55, 66], [80, 79, 89], [106, 105, 112], [138, 136, 140], [176, 173, 170]];
export function paintStone(r: number, pulse: number, flare: number, seed = 0, broken = 0): Px {
  const W = Math.ceil(r * 2.7), H = Math.ceil(r * 1.6), px = new Px(W, H), cx = W / 2, cy = H / 2, G = WORD7.poison, rows = SKULL9, n = rows.length, cell = (r * 1.2) / n, ROCK = STONE7;
  const cut = (x: number, y: number): number => { const gx = Math.floor((x / cell) + n / 2), gy = Math.floor((y / (cell * 1.24)) + n / 2); if (gx < 0 || gy < 0 || gx >= n || gy >= n) return 0; const c = rows[gy][gx]; return c === 'X' ? 1 : c === 'o' ? 2 : 0; };
  const height = (x: number, y: number): number => {
    const q = Math.hypot(x, y) / r, a = Math.atan2(y, x), edge = 1 + 0.035 * (noise(a * 5 + 9, seed, 41) - 0.5) - (hash(Math.floor((a + 4) * 3), seed, 42) > 0.84 ? 0.045 : 0);
    if (q > edge) return -9;
    let h = q > 0.8 ? 2.2 - 6 * Math.max(0, q - edge + 0.07) : q > 0.74 ? 0.4 : 1.3;
    h += 0.5 * (fbm(x * 0.12 + 5, y * 0.12 + seed * 7, 43) - 0.5);
    // (two old cracks through it)
    for (const [ax, ay, s] of [[1, 0.35, 3], [-0.4, 1, 7]] as const) { const d = Math.abs(x * ay - y * ax + 4 * (noise((x * ax + y * ay) * 0.16 + s, s + seed, 44) - 0.5) + s - 5); if (d < 0.8 && q < 0.98) h -= 1.4; }
    if (cut(x, y) === 1) h -= 1.9; else if (cut(x, y) === 2) h -= 2.6;
    return h;
  };
  const glow = Math.min(1, 0.35 + 0.65 * pulse + flare);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const x = X + 0.5 - cx, y = (Y + 0.5 - cy) * 2, q = Math.hypot(x, y) / r;
    if (q > 1.3) continue;
    const h = height(x, y);
    if (h < -5) {
      // (the gap it is sunk in, its far lip dark, its near lip catching the light; and the weeping)
      const a = Math.atan2(y, x), wet = noise(a * 4 + seed, 3, 45), run = q < 1.06 + 0.28 * Math.max(0, wet - 0.52) * 2;
      if (q < 1.075) put(px, X, Y, y > 0.2 * r && q > 1.035 ? [96, 98, 120] : [10, 9, 18]); else if (run) put(px, X, Y, G[q < 1.14 ? 2 : 1], 235);
      continue;
    }
    const c = cut(x, y);
    if (c && !broken) {
      const up = height(x, y - 2.4) > h + 0.8 || height(x - 1.4, y) > h + 0.8, t = c === 2 ? -1 : Math.round(1.6 + 3.0 * glow + 1.4 * flare) - (up ? 1 : 0) + (hash(X >> 1, Y, 46) < 0.15 ? 1 : 0);
      put(px, X, Y, c === 2 ? ROCK[0] : G[Math.max(1, Math.min(6, t))]); continue;
    }
    const nx = height(x - 1.2, y) - height(x + 1.2, y), ny = height(x, y - 2.2) - height(x, y + 2.2), l = 0.5 + 0.13 * (-nx) * -1 + 0.0 + (-0.0) + (0.10 * -ny) * -1 * 0, lit = 0.5 + 0.07 * (height(x + 1.2, y) - height(x - 1.2, y)) + 0.08 * (height(x, y + 2.2) - height(x, y - 2.2)) + 0.22 * (fbm(x * 0.2 + 3, y * 0.2 + seed, 47) - 0.5) - (x + y) / (r * 26);
    void l;
    let t = Math.max(0, Math.min(6, Math.floor(lit * 6.6))), col: RGB = ROCK[t];
    // (its own green on the stone about the cut; and moss in the rim)
    let near = 0; for (const [i, j] of [[2, 0], [-2, 0], [0, 4], [0, -4]] as const) if (cut(x + i, y + j)) near++;
    if (near && glow > 0.45) col = [Math.round(col[0] * 0.55 + G[2][0] * 0.45), Math.round(col[1] * 0.55 + G[3][1] * 0.45), Math.round(col[2] * 0.6 + G[2][2] * 0.4)];
    else if (q > 0.8 && noise(x * 0.3, y * 0.3, 48 + seed) > 0.68) { t = Math.max(1, t - 1); col = ([[24, 34, 30], [38, 52, 34], [58, 76, 40], [86, 104, 48], [118, 134, 62], [150, 162, 84]] as const)[Math.min(5, t)]; }
    put(px, X, Y, col);
  }
  return px;
}
/** WHAT BURSTS OUT OF IT (0 to 1): a torn body of green vapour, thrown up and out, dark and heavy at its foot, lit from the left, thinning from its edges; `R` half its breadth. */
export function paintCloud(R: number, u: number, seed = 0, ramp: readonly RGB[] = WORD7.poison, flatter = 1): Px {
  const W = Math.ceil(R * 2.5), H = Math.ceil(R * 2.0), px = new Px(W, H), cx = W / 2, base = H - R * 0.42, grow = 1 - (1 - Math.min(1, u * 2.3)) ** 2.4, thin = Math.max(0, (u - 0.5) / 0.5), lobes = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4 + seed, q = Math.sqrt((i + 0.4) / 11); return { x: Math.cos(a) * q * R * 0.78 * grow, y: base - (0.18 + 0.72 * hash(i, seed, 51) * (1 - q * 0.55)) * R * grow - 8 * thin, r: R * (0.3 + 0.17 * hash(i, seed, 52)) * (0.35 + 0.65 * grow) }; });
  const warp = (x: number, y: number): [number, number] => [x + 13 * (fbm(x * 0.05 + 3, y * 0.06 + u * 2 + seed, 58) - 0.5), y + 11 * (fbm(x * 0.055 + 8, y * 0.05 + u * 3, 59 + seed) - 0.5)];
  const den = (x0: number, y0: number): number => { const [x, y] = warp(x0, y0); let d = -9; for (const l of lobes) d = Math.max(d, 1 - Math.hypot(x - l.x, (y - l.y) * 1.2) / l.r); return d + 0.95 * (fbm(x * 0.1 + seed * 3, (y + u * 30) * 0.12, 53 + seed) - 0.5) + 0.3 * (noise(x0 * 0.34, y0 * 0.34 + u * 9, 55) - 0.5) - 1.0 * thin * (0.4 + noise(x * 0.08, y * 0.1 + seed, 56)); };
  for (let Y0 = 0; Y0 < H; Y0++) for (let X = 0; X < W; X++) {
    // (`flatter`: so much lower than it is broad)
    const Y = base - (base - Y0) / flatter, x = X - cx, d = den(x, Y); if (d < 0) continue;
    const [wx, wy] = warp(x, Y), dl = den(x - 6, Y - 7) - den(x + 6, Y + 7), low = (Y - (base - R * 0.45)) / R, curl = fbm(wx * 0.13 + 20, (wy + u * 24) * 0.17, 60 + seed) - 0.5; let t = 2.7 - dl * 1.15 - 1.7 * low + 4.6 * curl; if (d < 0.1) t -= 0.9; if (u < 0.2) t += 1.8 * (1 - u / 0.2);
    put(px, X, Y0, ramp[Math.max(0, Math.min(6, Math.floor(t)))], d < 0.16 + 0.35 * thin ? 120 : 190);
  }
  return px;
}

// === LIGHTNING ==========================================================================================================================================
/** A BOLT: a hard thin core, one dot (two at its root), white; its colour a dot either side, torn; broken at sharp angles; side branches that thin out to nothing. */
export function boltLine(x0: number, y0: number, x1: number, y1: number, seed: number, jag = 0.22): [number, number][] {
  let p: [number, number][] = [[x0, y0], [x1, y1]];
  for (let g = 0; g < 5; g++) { const q: [number, number][] = [p[0]]; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 5) { q.push(b); continue; } const k = 0.35 + 0.3 * hash(i, g * 7 + seed, 61), o = (hash(i, g * 11 + seed, 62) - 0.5) * 2 * jag * L; q.push([a[0] + (b[0] - a[0]) * k - ((b[1] - a[1]) / L) * o, a[1] + (b[1] - a[1]) * k + ((b[0] - a[0]) / L) * o], b); } p = q; }
  return p;
}
export function drawBolt(px: Px, line: readonly (readonly [number, number])[], ramp: readonly RGB[], w: number, seed: number, forks = 0.16, over = true): void {
  const each = (f: (x: number, y: number, u: number) => void): void => { const N = line.length - 1; for (let i = 0; i < N; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let j = 0; j < n; j++) f(Math.round(a[0] + ((b[0] - a[0]) * j) / n), Math.round(a[1] + ((b[1] - a[1]) * j) / n), (i + j / n) / N); } };
  const has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < px.w && y < px.h && px.d[(y * px.w + x) * 4 + 3] > 0 && px.d[(y * px.w + x) * 4] > 240 && px.d[(y * px.w + x) * 4 + 2] > 240;
  each((x, y, u) => { const wide = w * (1 - 0.6 * u); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { if (has(x + i, y + j)) continue; if (wide > 0.45 || hash(x + i, y + j, 63 + seed) < 0.5) put(px, x + i, y + j, ramp[wide > 0.8 ? 4 : 3]); if (wide > 1.1 && hash(x, y, 64 + seed) < 0.55 && !has(x + 2 * i, y + 2 * j) && (over || !px.d[((y + 2 * j) * px.w + x + 2 * i) * 4 + 3])) put(px, x + 2 * i, y + 2 * j, HOT7[3], 200); } });
  each((x, y, u) => { put(px, x, y, [255, 255, 255]); if (w * (1 - u) > 1.1) put(px, x + 1, y, [255, 255, 255]); });
  if (w < 0.35) return;
  for (let i = 1; i < line.length - 1; i++) if (hash(i, seed, 65) < forks) { const [a, b] = [line[i - 1], line[i]], an = Math.atan2(b[1] - a[1], b[0] - a[0]) + (hash(i, seed, 66) < 0.5 ? 1 : -1) * (0.45 + 0.6 * hash(i, seed, 67)), T = Math.hypot(line[line.length - 1][0] - line[0][0], line[line.length - 1][1] - line[0][1]), L = T * (0.12 + 0.2 * hash(i, seed, 68)) * (1 - 0.5 * i / line.length); if (L > 4) drawBolt(px, boltLine(b[0], b[1], b[0] + Math.cos(an) * L, b[1] + Math.sin(an) * L, seed * 3 + i, 0.26), ramp, w * 0.45, seed * 5 + i, forks * 0.5, over); }
}
/** THE GREAT BALL: `r` dots, white in its heart, the word's yellow boiling round it, his pink torn along its edge; many short bolts crawl over it and leap off it. `f`: which picture; `swell` 0 to 1. */
export function paintBall(r0: number, f: number, swell: number): Px {
  const r = r0 * (1 + 0.28 * swell), W = Math.ceil(r0 * 4.6), px = new Px(W, W), c = W / 2, G = WORD7.lightning;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, q = Math.hypot(dx, dy) / r, a = Math.atan2(dy, dx), rag = 0.12 * (noise(a * 3.2 + 7, f * 0.9, 71) - 0.5) * 2 + 0.07 * (noise(a * 9 + 3, f * 1.7, 72) - 0.5) * 2; if (q > 1.0 + rag + 0.02) continue;
    // (as a ball turns: what boils on it is drawn over its curve, running down and round)
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, q) ** 2)), u = dx / r / (0.55 + 0.45 * z), v = dy / r / (0.55 + 0.45 * z), w1 = fbm(u * 2.6 + f * 0.22 + 9, v * 2.6 - f * 0.3 + 9, 73), vein = Math.abs(fbm(u * 3.4 - f * 0.18 + 4, v * 3.4 + f * 0.16 + 4, 76) - 0.5);
    // (white-hot off its middle, toward the light; what boils round it is broken, with dark gaps between)
    const hx = dx / r + 0.3, hy = dy / r + 0.3, core = Math.max(0, 1 - Math.hypot(hx, hy * 1.1) / (0.66 + 0.34 * swell)); let t = 0.5 + 1.5 * z + 6.5 * core ** 1.3 + 5.4 * (w1 - 0.5); if (vein < 0.03) t += 2.2; else if (vein < 0.06) t += 0.9; const gap = w1 < 0.43 && core < 0.34 && vein > 0.05;
    const T = Math.max(0, Math.min(6, Math.floor(t)));
    if (q > 0.86 + rag * 0.6 && T < 4) put(px, x, y, HOT7[q > 0.96 + rag ? 1 : T < 2 ? 2 : 3]); else put(px, x, y, gap ? (w1 < 0.36 ? HOT7[0] : [70, 40, 96]) : T >= 6 ? [255, 255, 255] : G[Math.max(1, T)]);
  }
  // (the crawlers over it, and those that leap off and are gone)
  const n = 9 + Math.round(5 * swell);
  for (let i = 0; i < n; i++) { const s = f * 17 + i, a = hash(i, f, 81) * Math.PI * 2, b = a + (0.7 + 1.3 * hash(i, f, 82)) * (i % 2 ? 1 : -1); drawBolt(px, boltLine(c + Math.cos(a) * r * 0.95, c + Math.sin(a) * r * 0.95, c + Math.cos(b) * r * 1.02, c + Math.sin(b) * r * 1.02, s, 0.3), G, 0.5, s, 0.1); }
  for (let i = 0; i < 5 + Math.round(4 * swell); i++) { if (hash(i, f, 83) < 0.35 - 0.3 * swell) continue; const s = f * 29 + i + 50, a = (i + hash(i, f, 84)) * 2.4, L = r0 * (0.45 + 0.75 * hash(i, f, 85)) * (1 + 0.3 * swell); drawBolt(px, boltLine(c + Math.cos(a) * r * 0.92, c + Math.sin(a) * r * 0.92, c + Math.cos(a + 0.35 * (hash(i, f, 86) - 0.5)) * (r + L), c + Math.sin(a + 0.3 * (hash(i, f, 87) - 0.5)) * (r + L), s, 0.3), G, 0.8, s, 0.22, false); }
  return px;
}
void rgba;
