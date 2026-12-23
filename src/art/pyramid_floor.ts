// THE PYRAMID'S FLOOR: its way down and in, its walls, its ground as numbers. (tools/godot_pyramid_floor.ts bakes it; the look of its
// stone and paint is art/pyramid.ts's.)
//
//   - THE WAY is a list of rectangles (`RECTS`), each with its skin: bare stone first, then paint, then gold; and which way its painted
//     people walk: inward.
//   - THE WALLS CHOOSE FOR THEMSELVES: what lies behind a lane (up the picture) stands TALL and is painted, unless, so tall, it would
//     hide a place where somebody can walk: there it is cut low (`heightOf`). So nobody is ever behind a wall, whatever the way does.
//   - THE GROUND IS A PICTURE OF NUMBERS: what each dot is made of, how light it is of itself, how high it is and which way it faces. The
//     colours and the light of the beam are put to it by a shader (godot/scripts/pyramid_floor.gd), so that a beam that swings lights true.
//   - THE GOLD ROOM and the door before it are blocks (art/pyramid.ts), met by the same lines of sight.

import { DAIS, GOLDROOM, PAINT, SIGHT, TALL, box, courses, facing, meet, mural, round, stuff, tones, vn } from './pyramid';
import type { Block, FigureKind, Met, Paint, RGB } from './pyramid';
import { rnd } from './endless_splash';

export const W = 126;
export const H = 122;
type Skin = 'bare' | 'paint' | 'rich' | 'gold';
export interface Rect { name: string; x: number; y: number; w: number; h: number; skin: Skin; dir: 1 | -1 }
const R = (name: string, x: number, y: number, x1: number, y1: number, skin: Skin, dir: 1 | -1): Rect => ({ name, x, y, w: x1 - x, h: y1 - y, skin, dir });
/** The way, in order. */
export const RECTS: readonly Rect[] = [
  R('a1', 16, 16, 51, 21, 'bare', 1), R('a2', 46, 16, 51, 37, 'bare', 1), R('a3', 18, 32, 51, 37, 'paint', -1), R('a4', 18, 32, 23, 52, 'paint', 1),
  R('hall1', 14, 48, 34, 66, 'paint', 1), R('b1', 34, 54, 60, 59, 'paint', 1),
  R('hall2', 60, 46, 82, 66, 'paint', 1), R('neck', 78, 37, 82, 46, 'paint', -1), R('store', 74, 25, 87, 37, 'paint', -1),
  R('c1', 69, 66, 74, 89, 'paint', 1), R('c2', 40, 84, 74, 89, 'paint', -1), R('c3', 40, 84, 45, 107, 'rich', 1),
  R('door', 33, 95, 40, 99, 'rich', -1), R('tomb', 20, 91, 33, 103, 'rich', -1), R('c4', 40, 102, 94, 107, 'rich', 1),
  R('hall3', 94, 92, 117, 112, 'rich', -1), R('pass', 103, 85, 108, 92, 'gold', -1),
];
/** The gold room's own (0, 0): where his throne stands. */
export const GOLD: readonly [number, number] = [105.5, 75.5];
const GX = GOLD[0], GY = GOLD[1];
const inGold = (x: number, y: number): boolean => { const a = x - GX, b = y - GY; return a > -6.5 && b > -6.5 && a < 9.5 && b < 9.5; };

const owner = new Int16Array(W * H).fill(-1);
RECTS.forEach((r, i) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (owner[y * W + x] < 0) owner[y * W + x] = i; });
const goldTile = (x: number, y: number): boolean => {
  const a = x + 0.5 - GX, b = y + 0.5 - GY;
  return inGold(x + 0.5, y + 0.5) && a + b > -4.2 && !((a + b) * Math.SQRT1_2 < 2.3 && Math.abs(a - b) * Math.SQRT1_2 < 2.9);
};
export const isFloor = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && (owner[y * W + x] >= 0 || goldTile(x, y));
export const rectAt = (x: number, y: number): Rect | null => { const i = x < 0 || y < 0 || x >= W || y >= H ? -1 : owner[y * W + x]; return i < 0 ? null : RECTS[i]; };

const LOW = 0.42;
/** The door's own front: blocks among what stands, so that it can turn clear; no wall of the ground's there. */
export const FRONT = { x0: 99, x1: 112, y: 92, door: [103, 108] as const, high: 5.4, lintel: 3.3 } as const;
const heights = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let h = 0;
  if (!isFloor(x, y) && !inGold(x + 0.5, y + 0.5)) {
    h = LOW;
    const behind = isFloor(x + 1, y) || isFloor(x, y + 1) || isFloor(x + 1, y + 1);
    if (behind && !(y >= 84 && y < 92 && x >= FRONT.x0 && x < FRONT.x1) && !(x + 1 > GX - 7.5 && x < GX + 10 && y > GY - 8 && y < GY + 9)) {
      // (standing this tall it covers what is up to TALL x SIGHT tiles behind it, along the line of sight)
      let hides = false;
      for (let k = 0; k <= TALL * SIGHT + 0.6 && !hides; k += 0.5) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (isFloor(Math.floor(x + a * 0.98 - k), Math.floor(y + b * 0.98 - k))) hides = true;
      if (!hides) h = TALL;
    }
  }
  heights[y * W + x] = h;
}
export const heightOf = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? LOW : heights[y * W + x]);
/** How far each tile is from floor, tiles. */
const away = new Float32Array(W * H).fill(99);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isFloor(x, y) || inGold(x + 0.5, y + 0.5)) for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) {
  const i = (y + b) * W + x + a;
  if (x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) away[i] = Math.min(away[i], Math.hypot(Math.max(0, Math.abs(a) - 0.5), Math.max(0, Math.abs(b) - 0.5)));
}
export const awayAt = (x: number, y: number): number => {
  const u = Math.max(0, Math.min(W - 1.01, x - 0.5)), v = Math.max(0, Math.min(H - 1.01, y - 0.5));
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * W + i;
  return (away[o] * (1 - a) + away[o + 1] * a) * (1 - b) + (away[o + W] * (1 - a) + away[o + W + 1] * a) * b;
};

// ---------------------------------------------------------------------------------------------------------------------------
// ITS WALLS, as runs of painted face; the piers that part them; who walks along them

export interface Run { wall: 'x' | 'y'; at: number; from: number; to: number; rect: Rect }
export const RUNS: Run[] = [];
{
  const add = (wall: 'x' | 'y', at: number, list: [number, Rect][]): void => {
    let s: [number, Rect] | null = null, was = -9;
    const end = (): void => { if (s && was + 1 - s[0] >= 3) RUNS.push({ wall, at, from: s[0], to: was + 1, rect: s[1] }); s = null; };
    for (const e of list) { if (s && (e[0] !== was + 1 || e[1] !== s[1])) end(); s ??= e; was = e[0]; }
    end();
  };
  for (let y = 1; y < H; y++) add('y', y, Array.from({ length: W }, (_, x) => x).filter((x) => rectAt(x, y) && !isFloor(x, y - 1) && heightOf(x, y - 1) === TALL).map((x) => [x, rectAt(x, y)!]));
  for (let x = 1; x < W; x++) add('x', x, Array.from({ length: H }, (_, y) => y).filter((y) => rectAt(x, y) && !isFloor(x - 1, y) && heightOf(x - 1, y) === TALL).map((y) => [y, rectAt(x, y)!]));
}
export const PIERS: { wall: 'x' | 'y'; at: number; along: number }[] = RUNS.flatMap((r) => {
  const n = Math.max(1, Math.round((r.to - r.from) / 13));
  return Array.from({ length: n + 1 }, (_, i) => ({ wall: r.wall, at: r.at, along: i === 0 ? r.from + 0.45 : i === n ? r.to - 0.45 : r.from + ((r.to - r.from) * i) / n }));
});
/** A RANK that will step down: which pack, and the stretch of wall it stands on. */
export interface Rank { pack: string; wall: 'x' | 'y'; at: number; from: number; to: number; n: number }
export const RANKS: readonly Rank[] = [
  { pack: 'rank', wall: 'y', at: 32, from: 24, to: 46, n: 15 },
  { pack: 'hall1w', wall: 'x', at: 14, from: 49, to: 65, n: 8 },
  { pack: 'hall2w', wall: 'y', at: 46, from: 61, to: 77, n: 9 },
  { pack: 'c2w', wall: 'y', at: 84, from: 41, to: 58, n: 8 },
  { pack: 'c4w', wall: 'y', at: 102, from: 74, to: 93, n: 11 },
  { pack: 'hall3w', wall: 'x', at: 94, from: 92.6, to: 101.6, n: 6 },
];
/** The painted archers who shoot: across the way down from the second hall. */
export const ARCHERS = { at: 69, along: [70.5, 73, 75.5, 78] as const, to: 74, near: [68, 81] as const };
export interface Figure { k: FigureKind; wall: 'x' | 'y'; along: number; at: number; dir: 1 | -1; pack: string; up: number }
export const FIG_UP = 0.62;
export const FIGURES_ON: Figure[] = [];
{
  const SEQ: FigureKind[] = ['bearer', 'dancer', 'dancer', 'bearer', 'ox', 'bearer', 'dancer', 'bearer', 'bearer', 'ox'];
  let q = 0;
  for (const r of RUNS) {
    if (r.rect.skin === 'bare' && r.rect.name === 'a1') continue;
    const piers = PIERS.filter((p) => p.wall === r.wall && p.at === r.at).map((p) => p.along);
    const ranks = RANKS.filter((k) => k.wall === r.wall && k.at === r.at);
    const left = new Map(ranks.map((k) => [k, k.n]));
    let a = r.from + 1.7;
    while (a < r.to - 1.4) {
      const pier = piers.find((p) => Math.abs(p - a) < 1.15);
      if (pier !== undefined) { a = pier + 1.16; continue; }
      const k = ranks.find((v) => a >= v.from && a <= v.to && left.get(v)! > 0);
      const bow = r.wall === 'x' && r.at === ARCHERS.at ? ARCHERS.along.find((v) => Math.abs(v - a) < 1.0) : undefined;
      if (r.wall === 'x' && r.at === ARCHERS.at && ARCHERS.along.some((v) => Math.abs(v - a) < 1.3)) {
        if (bow !== undefined) { FIGURES_ON.push({ k: 'bow', wall: r.wall, along: bow, at: r.at, dir: -1, pack: 'archers', up: FIG_UP }); a = bow + 1.25; } else a += 0.3;
        continue;
      }
      if (k) { left.set(k, left.get(k)! - 1); FIGURES_ON.push({ k: 'spear', wall: r.wall, along: a, at: r.at, dir: r.rect.dir, pack: k.pack, up: FIG_UP }); a += 1.24; continue; }
      const kind = SEQ[q++ % SEQ.length];
      const wide = kind === 'ox' ? 2.2 : 1.24;
      if (kind === 'ox' && (a + wide > r.to - 1.4 || piers.some((p) => p > a && p < a + 2.6))) continue;
      // (bare stone first: only a few have been painted there yet)
      if (r.rect.skin !== 'bare' || rnd(q, 3, 5) < 0.3) FIGURES_ON.push({ k: kind, wall: r.wall, along: a + (wide - 1.24) / 2, at: r.at, dir: r.rect.dir, pack: '', up: FIG_UP });
      a += wide;
    }
    for (const [k, n] of left) if (n > 0) throw new Error(`rank ${k.pack}: ${n} have no room`);
  }
  // THE GOLD ROOM'S two rows a side
  for (const w of ['x', 'y'] as const) {
    const [o, l] = w === 'y' ? [GX, GY - 6.5] : [GY, GX - 6.5];
    (['bearer', 'dancer', 'bearer', 'bearer', 'dancer'] as const).forEach((k, i) => FIGURES_ON.push({ k, wall: w, along: o + 2.6 + i * 1.24, at: l, dir: -1, pack: '', up: FIG_UP }));
    (['dancer', 'ox', 'bearer', 'dancer'] as const).forEach((k, i) => FIGURES_ON.push({ k, wall: w, along: o + 2.6 + [0, 1.6, 3.2, 4.5][i], at: l, dir: -1, pack: '', up: 3.36 }));
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE BEAM'S MIRRORS

export interface Glass { x: number; y: number; outs: [number, number][]; start: number; right: number; turns: boolean }
const V = Math.SQRT1_2;
export const MIRRORS_ON: readonly Glass[] = [
  { x: 26.5, y: 55.2, outs: [[0, 1], [V, V], [1, 0], [-V, V]], start: 0, right: 2, turns: true },
  { x: 73.3, y: 55.2, outs: [[1, 0], [V, V], [0, 1], [-V, V]], start: 0, right: 2, turns: true },
  { x: 73.3, y: 84.9, outs: [[-1, 0]], start: 0, right: 0, turns: false },
  { x: 40.9, y: 84.9, outs: [[0, 1]], start: 0, right: 0, turns: false },
  { x: 40.9, y: 102.9, outs: [[1, 0]], start: 0, right: 0, turns: false },
  { x: 105.5, y: 102.9, outs: [[1, 0], [V, V], [-V, -V], [0, -1]], start: 1, right: 3, turns: true },
];
export const BEAM_UP = 1.5;

/** THE TRAPS: rows of plates; blades that swing across the way; (the archers above). */
export const PLATES: readonly { x: number; y: number; w: number; h: number }[] = [{ x: 58, y: 102, w: 2, h: 5 }, { x: 63, y: 102, w: 2, h: 5 }, { x: 84, y: 102, w: 2, h: 5 }];
export const BLADES: readonly { x: number; y: number; reach: number; phase: number }[] = [{ x: 60.5, y: 86.5, reach: 2.9, phase: 0 }, { x: 55.5, y: 86.5, reach: 2.9, phase: 0.5 }];
/** Broken columns in the halls: solid, low enough to hide nobody. */
export const STUMPS: readonly [number, number, number][] = [[19.5, 53.5, 1.1], [30.5, 52.5, 0.7], [19.5, 61.5, 0.8], [30.5, 62.5, 1.2], [65.5, 51.5, 1.1], [65.5, 61.5, 0.8], [77.5, 61.5, 1.1], [99.5, 97.5, 0.8], [111.5, 98.5, 1.1], [99.5, 107.5, 1.2], [111.5, 107.5, 0.7]];

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT EACH DOT IS

/** The colours there are: a dot's stuff is its number here. */
export const STUFF: string[] = [
  PAINT.plaster, PAINT.white, PAINT.line, PAINT.lapis, PAINT.ochre, PAINT.green, PAINT.gold, '#d9a860', '#a88358', '#b08a5c', '#8a4a22', '#f4bc4a', '#dc9a34', '#7c6058', '#8a6a58', '#c8a26a', '#d6a765', '#7a5a48', '#b8906a', '#a27c5c', '#3a3f8c', '#2e2f70', '#c88034',
];
const VOID = 31;
/** The colours' nine tones, a row each (32 rows; the last the dark beyond everything). */
export const TONES: RGB[][] = Array.from({ length: 32 }, (_, i) => (i < STUFF.length ? tones(STUFF[i]) : Array(9).fill(tones('#0f0b1d')[0])));
export type Dot = readonly [stuff: number, light: number, high: number, faces: 0 | 1 | 2 | 3];
const nothing: Dot = [VOID, 0, 0, 0];
const dot = (c: string, v: number, z: number, f: 0 | 1 | 2 | 3): Dot => {
  const i = STUFF.indexOf(c);
  if (i < 0) throw new Error(`no stuff ${c}`);
  return [i, Math.max(0, Math.min(8, v)), z, f];
};
const DIM: Record<Skin, number> = { bare: 2.1, paint: 1.95, rich: 1.95, gold: 2.2 };

const goldBlocks: Block[] = GOLDROOM.blocks.filter((b) => !b.free && b.mat !== 'mass' && !(b.mat === 'goldwall' && !b.u));
goldBlocks.push(box('goldwall', -8, -6.5, -9, 9.5, 0, 7.3, { face: 0 }), box('goldwall', -9, 9.5, -8, -6.5, 0, 7.3, { face: 1 }));
/** What stands in the lanes and belongs to the ground: the piers, the stairs he comes down. */
const extra: Block[] = [
  ...PIERS.map((p) => (p.wall === 'y' ? box('frame', p.along - 0.45, p.along + 0.45, p.at, p.at + 0.26, 0, TALL) : box('frame', p.at, p.at + 0.26, p.along - 0.45, p.along + 0.45, 0, TALL))),
  ...Array.from({ length: 9 }, (_, i) => box('stone', 9, 16.4 - i * 0.42, 16, 21, 0, 0.26 * (i + 1))),
];
const bins = new Map<number, Block[]>();
for (const b of extra) {
  // (each kept by the floor it can cover: its own and what its height hides, up the picture)
  for (let y = Math.floor(b.c[1] - b.r - 6); y <= b.c[1] + b.r + 1; y++) for (let x = Math.floor(b.c[0] - b.r - 6); x <= b.c[0] + b.r + 1; x++) {
    const k = y * 512 + x;
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k)!.push(b);
  }
}
const none: Block[] = [];

export function dotAt(px: number, py: number): Dot {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  // THE GOLD ROOM first: its walls are higher than the rest
  let best: Met = { b: null, x: X, y: Y, z: 0, n: [0, 0, 1], pl: -1 };
  let gold = false;
  if (X > GX - 18 && X < GX + 10 && Y > GY - 18 && Y < GY + 10) {
    const m = meet(X - GX, Y - GY, goldBlocks);
    if (m.b) (best = m), (gold = true);
  }
  const m2 = meet(X, Y, bins.get(Math.floor(Y) * 512 + Math.floor(X)) ?? none);
  if (m2.b && m2.z > best.z) (best = m2), (gold = false);
  // THE TILES, from the top down
  let z = TALL;
  let tx = Math.floor(X + z * SIGHT), ty = Math.floor(Y + z * SIGHT);
  let from: 0 | 1 | 2 = 0;
  for (let i = 0; i < 40; i++) {
    const h = heightOf(tx, ty);
    if (h >= z && z > best.z) return wallDot(X, Y, z, tx, ty, from);
    const zx = (tx - X) / SIGHT, zy = (ty - Y) / SIGHT;
    const next = Math.max(zx, zy, 0);
    if (h > next && h > best.z) return wallDot(X, Y, h, tx, ty, 0);
    if (next <= 0 || next <= best.z) break;
    if (zx > zy) tx--, (from = 2);
    else ty--, (from = 1);
    z = next;
  }
  if (best.b) return blockDot(best, gold);
  return floorDot(X, Y, px, py);
}
function blockDot(m: Met, gold: boolean): Dot {
  const { n, z, b } = m;
  const f = n[2] > 0.5 ? 0 : b!.u && Math.abs(n[0] - n[1]) < 0.2 ? 3 : Math.abs(n[1]) > Math.abs(n[0]) ? 1 : 2;
  if (gold && (b!.mat === 'goldwall') && n[2] > 0.9) return massDot(m.x + GX, m.y + GY, z);
  if (b!.face !== undefined && Math.abs(n[b!.face]) < 0.5) return dot('#7c6058', 0.9 - z * 0.12 + (courses(m.x + m.y, z, 0.6, 1.4, 94).joint ? -0.6 : 0), z, 0);
  const [c, k] = stuff(m);
  const foot = z < 0.35 && f ? -0.7 * (1 - z / 0.35) : 0;
  const up = gold ? Math.max(0, (z - 4.8) / 2.5) * 1.1 : Math.max(0, (z - 3.2) / 1.4) * 1.0;
  return dot(c, DIM[gold ? 'gold' : 'paint'] + (f === 1 ? 0.55 : f === 2 ? -0.3 : 0.3) + k + foot - up, z, f);
}
function massDot(x: number, y: number, z: number): Dot {
  const far = awayAt(x, y);
  if (far > 8.2) return nothing;
  const row = Math.floor(y / 1.25);
  const q = x / 1.9 + rnd(row, 2, 81), i = Math.floor(q);
  const j = Math.min((q - i) * 1.9, (y / 1.25 - row) * 1.25) * 32;
  const v = 1.75 - far * 0.21 + (z < 1 && far < 0.3 ? 0.9 : 0) + (j < 1.3 ? -0.8 : (rnd(row, i, 82) - 0.5) * 0.4) + 0.4 * (vn(x * 2, y * 2, 83) - 0.5) - (z > 1 ? 0.5 : 0);
  return v < 0.12 ? nothing : dot('#7c6058', v, z, 0);
}
function wallDot(X: number, Y: number, z: number, tx: number, ty: number, from: 0 | 1 | 2): Dot {
  const x = X + z * SIGHT, y = Y + z * SIGHT;
  if (from === 0) return massDot(x, y, z);
  const h = heightOf(tx, ty);
  if (h < 1) return awayAt(x, y) > 1.4 ? massDot(x, y, z) : dot('#8a6a58', 1.4 + (from === 1 ? 0.3 : -0.2), z, 0);
  // (`from`: 1, its face down and left; 2, its face down and right)
  const r = from === 1 ? rectAt(tx, ty + 1) : rectAt(tx + 1, ty);
  if (!r) return dot('#7c6058', 0.9 - z * 0.12 + (courses(from === 1 ? x : -y, z, 0.6, 1.4, 94).joint ? -0.6 : 0), z, 0);
  const a = from === 1 ? x : -y;
  let p: Paint;
  if (r.skin === 'bare') {
    // BARE STONE, and the lines the painters had begun to snap on it
    const c = courses(a, z, 0.75, 1.9, 131);
    p = ['#b08a5c', c.joint ? -1.5 : c.edge ? 0.5 : c.k * 0.9 + 0.5 * (vn(a * 3, z * 3, 132) - 0.5)];
    if (!c.joint && (Math.abs(z - 0.6) < 0.025 || Math.abs(z - 3.45) < 0.025) && vn(a * 0.7, z, 133) > 0.35) p = [PAINT.ochre, -0.2];
  } else {
    p = mural(a, z, TALL);
    // (deeper in, the plaster between them is gilded, in leaves, more and more of it)
    if (r.skin !== 'paint' && p[0] === PAINT.plaster && vn(a * 0.55, z * 0.8, 134) + 0.25 * vn(a * 4, z * 4, 135) > 0.62) p = ['#dc9a34', p[1] + 0.2];
  }
  const foot = z < 0.35 ? -0.8 * (1 - z / 0.35) : 0;
  const corner = 0;
  return dot(p[0], DIM[r.skin] + (from === 1 ? 0.55 : -0.3) + p[1] + foot + corner - Math.max(0, (z - 3.2) / 1.4) * 1.3, z, from);
}
function floorDot(x: number, y: number, px: number, py: number): Dot {
  const tx = Math.floor(x), ty = Math.floor(y);
  const r = rectAt(tx, ty);
  const gold = !r || r.skin === 'gold';
  if (!r && !inGold(x, y)) return massDot(x, y, 0);
  // (the shade at the foot of what stands: every tall wall behind it)
  const nearWall = Math.min(isFloor(tx, ty - 1) || (gold && !r) ? 1 : y - ty, isFloor(tx - 1, ty) || (gold && !r) ? 1 : x - tx);
  const base = DIM[gold ? 'gold' : r!.skin] + 0.2 - (nearWall < 0.22 ? 0.7 * (1 - nearWall / 0.22) : 0);
  if (gold) {
    const X = x - GX, Y = y - GY, w = 1.55;
    const fx = Math.abs(X / w - Math.round(X / w)) * w * 32, fy = Math.abs(Y / w - Math.round(Y / w)) * w * 32;
    const d = Math.hypot(X - 3.1, Y - 3.1);
    const ray = Math.abs(((Math.atan2(Y - 3.1, X - 3.1) / Math.PI) * 12 + 48) % 2 - 1);
    const inlay = !r && d < 2.6 ? Math.abs(d - 2.5) < 0.07 || Math.abs(d - 2.3) < 0.03 || Math.abs(d - 1.1) < 0.06 || d < 0.75 || (d > 1.2 && d < 1.2 + ray && ray > 0.35) : Math.min(fx, fy) < 1.15;
    if (inlay) return dot(PAINT.gold, base + 0.3 + 0.5 * (vn(X * 5, Y * 5, 95) - 0.5), 0, 0);
    // (polished: every fourth dot of it shows what stands behind it, upside down)
    if (!r && (px & 1) === 0 && (py & 1) === 0) {
      const back = Math.min(x - (GX - 6.5), y - (GY - 6.5));
      if (back < 3.2) return dot('#dc9a34', base - 0.5 - back * 0.45, 0, 0);
    }
    return dot((Math.floor(X / w + 0.5) + Math.floor(Y / w + 0.5)) & 1 ? '#3a3f8c' : '#2e2f70', base - 0.4 + 0.3 * (vn(X * 3, Y * 3, 96) - 0.5), 0, 0);
  }
  // THE TRAPS SHOW IN THE FLOOR: plates, red-rimmed, each with its holes; the long slot under a blade
  for (const q of PLATES) if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) {
    const u = x - tx, v = y - ty, e = Math.min(u, v, 1 - u, 1 - v) * 32;
    if (e < 1.4) return dot(PAINT.line, base - 1.2, 0, 0);
    if (e < 4) return dot(PAINT.ochre, base + 0.4, 0, 0);
    if ([[0.3, 0.3], [0.7, 0.3], [0.5, 0.5], [0.3, 0.7], [0.7, 0.7]].some(([a, b]) => Math.hypot(u - a, v - b) < 0.075)) return dot(PAINT.line, base - 1.7, 0, 0);
    return dot('#c8a26a', base + 0.1 + 0.3 * (vn(x * 4, y * 4, 141) - 0.5), 0, 0);
  }
  for (const q of BLADES) if (Math.abs(x - q.x) < 0.32 && Math.abs(y - q.y) < q.reach) {
    const e = Math.abs(x - q.x);
    if (e < 0.09) return dot(PAINT.line, base - 1.8, 0, 0);
    if (e < 0.14) return dot('#c8a26a', base + 0.9, 0, 0);
    return dot((Math.floor(y * 2.5) & 1) === 0 ? PAINT.ochre : '#c8a26a', base + 0.1, 0, 0);
  }
  const row = Math.floor(y / 1.1), q = x / 1.5 + rnd(row, 4, 101), i = Math.floor(q);
  const jx = (q - i) * 48, jy = (y / 1.1 - row) * 35.2;
  // (sand blown in: deep where he comes in, less the further down)
  const deep = r!.skin === 'bare' ? 0.22 : r!.skin === 'paint' ? 0 : -0.16;
  const sand = vn(x * 0.7, y * 0.9, 102) + 0.35 * vn(x * 2.6, y * 2.6, 103) + (nearWall < 0.8 ? 0.22 : 0) + deep;
  if (sand > 1.0) return dot('#d6a765', base + 0.35 + (rnd(px, py, 106) > 0.96 ? 0.8 : 0) + 0.5 * (vn(x * 2 + y, y * 5, 107) - 0.5), 0, 0);
  if (sand > 0.97) return dot('#d6a765', base - 0.5, 0, 0);
  if (jx < 1.3 || jy < 1.3) return dot('#7a5a48', base - 1.1, 0, 0);
  if (jx < 2.6 || jy < 2.6) return dot('#b8906a', base + 0.4, 0, 0);
  const crack = Math.abs(vn(x * 1.4, y * 1.4, 104) + 0.2 * vn(x * 6, y * 6, 105) - 0.6) < 0.012;
  return dot('#a27c5c', base + (rnd(row, i, 108) - 0.5) * 0.8 - (crack ? 1.1 : 0) + 0.3 * (vn(x * 4, y * 4, 109) - 0.5), 0, 0);
}

/** THE DOOR OF THE GOLD ROOM'S FRONT: `leaf`, the two halves of the door itself; else what stands round it, the sun's disc over it. */
export function frontDot(px: number, py: number, leaf: 0 | 1 | 2): { d: Dot; at: number } | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  const { x0, x1, y, door, high, lintel } = FRONT;
  const mid = (door[0] + door[1]) / 2;
  const bs = leaf ? [box('gold', leaf === 1 ? door[0] : mid, leaf === 1 ? mid : door[1], y - 0.62, y - 0.38, 0, lintel)] : [box('goldwall', x0, door[0], y - 1, y, 0, high), box('goldwall', door[1], x1, y - 1, y, 0, high), box('goldwall', door[0], door[1], y - 1, y, lintel, high)];
  const m = meet(X, Y, bs);
  if (!m.b) return null;
  const f = m.n[2] > 0.5 ? 0 : Math.abs(m.n[1]) > 0.5 ? 1 : 2;
  const { x, z } = m;
  const at = Math.floor(x) + 0.5 + y;
  if (f === 0) return { d: massDot(x, m.y, z), at };
  const v = 2.45 + (f === 1 ? 0.55 : -0.5);
  if (f === 2) return { d: dot('#8a4a22', v - 0.4, z, 2), at };
  if (leaf) {
    // (its two halves: rows of round bosses, a bar of blue, the sun cut in two by the gap)
    const s = Math.hypot(x - mid, z - 1.9);
    const gap = Math.abs(x - mid) * 32;
    if (gap < 1.2) return { d: dot(PAINT.line, v - 1.6, z, 1), at };
    if (s < 0.75) return { d: dot(PAINT.ochre, v + 0.2, z, 1), at };
    if (s < 0.86) return { d: dot(PAINT.line, v, z, 1), at };
    if (Math.abs(z - 0.35) < 0.12 || Math.abs(z - 3.05) < 0.1) return { d: dot(PAINT.lapis, v, z, 1), at };
    const bu = ((x * 2.5) % 1 + 1) % 1 - 0.5, bz = ((z * 2.5) % 1) - 0.5;
    const e = Math.hypot(bu, bz);
    return { d: dot(PAINT.gold, v + (e < 0.2 ? 0.9 : e < 0.28 ? -1.1 : 0.1), z, 1), at };
  }
  const s = Math.hypot(x - mid, (z - 4.35) * 1.0);
  if (s < 0.62) return { d: dot(PAINT.white, v - 0.6, z, 1), at };
  if (s < 0.74) return { d: dot(PAINT.line, v, z, 1), at };
  if (s < 0.95) return { d: dot(PAINT.gold, v + 0.8, z, 1), at };
  if (s < 1.02) return { d: dot(PAINT.line, v, z, 1), at };
  // (wings of the four colours to either side of it)
  const wx = Math.abs(x - mid), wing = 4.4 + 0.35 * Math.sin(wx * 1.1);
  if (wx < 3.4 && Math.abs(z - wing) < 0.42 - wx * 0.07) return { d: dot([PAINT.lapis, PAINT.gold, PAINT.ochre, PAINT.gold][Math.floor(wx * 5) % 4], v + 0.2, z, 1), at };
  const edge = Math.min(Math.abs(x - door[0]), Math.abs(x - door[1]));
  if (edge < 0.42 && z < lintel + 0.4) return { d: dot(Math.floor(z * 2.6) % 2 ? PAINT.lapis : PAINT.ochre, v, z, 1), at };
  if (z > lintel && z < lintel + 0.34) return { d: dot(PAINT.lapis, v, z, 1), at };
  const [c, k] = stuff(m);
  return { d: dot(c, v + k * 0.8, z, 1), at };
}
/** What stands free and hides little: a stump of a painted column. */
export const stumpBlock = (x: number, y: number, h: number): Block[] => [round('gold', x, y, 0.62, 0.62, 0, 0.18), round('gold', x, y, 0.5, 0.47, 0.18, h)];
export { DAIS, TALL, facing };
export function blocksDot(px: number, py: number, bs: Block[]): Dot | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const m = meet((a + b) / 2, (b - a) / 2, bs);
  if (!m.b) return null;
  const f = m.n[2] > 0.5 ? 0 : Math.abs(m.n[1]) > Math.abs(m.n[0]) ? 1 : 2;
  const [c, k] = stuff(m);
  return dot(c, 2.4 + 0.9 * (m.n[1] - m.n[0]) * 0.7 + (f ? 0 : 0.5) + k, m.z, f);
}
