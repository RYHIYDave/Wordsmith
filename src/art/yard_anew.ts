// THE HEADSMAN'S YARD ANEW: floor 2 under the open night sky (behind PRISON_ANEW), made with the prison's tool (art/solid/world.ts:
// a solid world, one light, every dot found along the eye's line). The map is the game's own; this file says what stands on it and what it is
// made of. Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and yard_anew.gd. What lies far below: yard_below.ts.
//   THE ROCK: the walls stand on the castle's own, and it goes on down out of the picture (`crag`, `rockTone`).
//   THE LIGHT: the moon hangs low behind the keep, left and a little behind: what is a man high throws a shadow four tiles long. So the
//     battlements, the turrets and a great gallows on the west wall lie across the yards, and between them the wet cobbles shine.
//   THE BLOCKS between the yards are houses: a wall-walk with battlements round the edge, slate roofs within, barred windows in every
//     face the eye sees, somebody's light behind some of them.
//   HOW HIGH: nothing hides more of the floor behind it than a wall of today's height at its own back edge would.
import * as A from './solid/world';
import { faceBox as ubox, isFloor, kindAt as at, onFace as uw } from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover, Thing } from './king_tomb';
import { YARD } from './headsman_yard';

const { S } = A;
type Put = Parameters<typeof A.add>[0];

export const COBBLE = 0, STONE = 1, STRAW = 2, MOSS = 3, SLATE = 4, IRON = 5, CLOTH = 6, BONE = 7, WATER = 8, WOOD = 9, FIRE = 10, MIST = 11;
/** Nine tones a stuff: indigo and blue green in the dark, turning to the low moon's straw white in the light. */
const RAMPS: RGB[][] = [
  /* cobble */ [[22, 24, 44], [34, 38, 60], [46, 52, 76], [55, 61, 85], [66, 71, 92], [81, 85, 104], [101, 104, 118], [133, 134, 141], [186, 183, 174]], // (the stones' own grey, a little cooler: never the sky's blue)
  /* stone  */ [[23, 19, 44], [33, 30, 64], [47, 44, 84], [66, 64, 102], [88, 87, 120], [116, 114, 136], [150, 146, 150], [192, 185, 168], [244, 236, 208]],
  /* straw  */ [[32, 26, 48], [48, 39, 60], [68, 55, 66], [92, 74, 70], [120, 99, 74], [150, 126, 84], [180, 156, 104], [212, 192, 140], [240, 228, 188]],
  /* moss   */ [[15, 24, 42], [19, 37, 54], [27, 54, 62], [36, 66, 78], [46, 82, 88], [60, 100, 106], [84, 124, 124], [122, 154, 144], [180, 196, 172]],
  /* slate  */ [[22, 32, 56], [28, 42, 68], [34, 53, 80], [38, 63, 91], [42, 74, 101], [48, 88, 114], [68, 108, 128], [104, 138, 146], [186, 200, 184]], // (its shade light enough that one sees the courses: no roof reads as a pit)
  /* iron   */ [[18, 16, 36], [25, 24, 50], [35, 35, 66], [48, 50, 84], [68, 71, 102], [98, 102, 128], [142, 146, 158], [194, 196, 194], [244, 242, 224]],
  /* cloth  */ [[24, 11, 34], [38, 14, 44], [60, 18, 50], [88, 25, 54], [122, 37, 56], [158, 60, 62], [190, 96, 82], [216, 146, 118], [240, 200, 168]],
  /* bone   */ [[32, 25, 50], [50, 41, 70], [74, 63, 92], [102, 92, 114], [134, 124, 134], [168, 158, 150], [202, 192, 170], [230, 222, 194], [252, 246, 222]],
  /* water  */ [[14, 20, 46], [18, 30, 64], [25, 43, 82], [35, 60, 102], [54, 84, 126], [88, 118, 150], [138, 162, 172], [200, 208, 188], [252, 246, 214]],
  /* wood   */ [[24, 15, 36], [40, 24, 48], [60, 36, 56], [84, 51, 62], [112, 72, 68], [144, 100, 80], [180, 138, 104], [214, 182, 142], [242, 224, 188]],
  /* fire   */ [[70, 24, 40], [120, 36, 36], [176, 58, 32], [222, 92, 34], [246, 136, 46], [254, 180, 76], [255, 214, 122], [255, 238, 178], [255, 252, 232]],
  /* rock   */ [[19, 20, 46], [25, 27, 57], [32, 36, 70], [42, 47, 84], [54, 60, 98], [69, 74, 111], [87, 91, 124], [108, 110, 138], [130, 131, 152]], // (the castle's rock under the walls; on the row's file it is the old mist: `rowTones`)
];

const mx = Math.max, mn = Math.min, ab = Math.abs;
const isWall = (i: number, j: number): boolean => at(i, j) === 2;
const HM = 4;
/** (a buttress is let into the rock so far down) */
const PIER = -2.7;
/** How high the west wall of his yard is: he runs along it (headsman_fight.gd WALL_UP, half its dots). */
const WEST = 2;
let roof: Float32Array; // the roofs' height, HM to a tile; 0 where there is none
let roofed: Uint8Array;
let free: Uint8Array; // how many tiles behind a wall there is no floor (to 14)
let board: number[] | null = null; // the middle of his scaffold
let lanes: number[][] = [];
let lcell: number[][][] = [];
let rooms: Layout['rooms'] = [];
/** The cell row (a floor's own `cellRow`): from outside one great house, its roof on; x0, y0, x1, y1 its tiles, and the ways out of it. */
let row: number[] | null = null;
/** The walls the climbers come over (climbers.gd `_comes_over`: the night behind them, floor before them): each front tile, the way in, how thick. */
let climbed: number[][] = [], climbs = new Set<number>();
type Pool = { x: number; y: number; rx: number; ry: number; s: number };
let hung: number[][] = [], deck: { x: number; y: number; z: number; w: number; h: number; lit: string } | null = null;
let bossAt: number[] | null = null;
/** His yard's room, and what is of it (headsman_yard.ts). */
let his: { x: number; y: number; w: number; h: number } | null = null;
let pools: Pool[] = [], sunk = new Uint8Array(0), marks: number[][] = [];
/** What is of the cell row's house carries a mark: Godot hides it while he is inside (cell_row.gd draws the inside). */
const ofRow = (x: number, y: number): number => (row && x >= row[0] - 0.6 && x <= row[2] + 1.6 && y >= row[1] - 0.6 && y <= row[3] + 1.5 ? 1 : 0);

/** One thing of the place: its shape, its stuff, the box it is in. */
export const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1]): Obj => {
  const tag = ofRow((b[0] + b[3]) / 2, (b[1] + b[4]) / 2);
  return A.add({ f, m, box: b, stand: stand || tag > 0, d: tag && !stand ? Math.max(b[0] + b[4], b[3] + b[1]) + 0.02 : d, tag });
};

// --- the walls ---
/** How high the wall on a tile stands, and whether nobody can be behind it. */
function high(_k: number, i: number, j: number): [number, boolean] {
  const { W } = A, c = j * W + i;
  let k = 1;
  // (his yard: its west wall one height all along, he runs on it; its two near walls low, or they would stand before the fight)
  const b = his, edge = b && i >= b.x - 1 && i <= b.x + b.w && j >= b.y - 1 && j <= b.y + b.h;
  if (edge && i === b.x - 1 && j >= b.y) return (free[c] = 1), [WEST, false];
  if (edge && (i === b.x + b.w && j >= b.y || j === b.y + b.h)) return (free[c] = 1), [0.62, false];
  for (; k < 14; k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
  free[c] = k;
  if (ofRow(i + 0.5, j + 0.5)) return [j >= row![3] - 1 || i >= row![2] - 1 ? 3.05 : 2.6, false];
  const front = isFloor(i + 1, j) || isFloor(i, j + 1) || isFloor(i + 1, j + 1), h = front && k >= 5 ? mn(2 + (k - 1) * 0.8, 3.05) : 2;
  return [h, (h + 0.4) * 1.225 <= k && !climbs.has(c)]; // (one that is climbed is cut out piece by piece, so that who hangs behind it is hidden by its very stones)
}
function walls(L: Layout): void {
  const { W, H } = A;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    let inn = true;
    for (let b = -1; b <= 1 && inn; b++) for (let a = -1; a <= 1; a++) if (!isWall(i + a, j + b)) { inn = false; break; }
    roofed[j * W + i] = inn ? 1 : 0;
  }
  const RN = W * HM;
  for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
    if (!isWall(i, j)) continue;
    let nearIn = false;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (roofed[(j + b) * W + i + a]) nearIn = true;
    if (!nearIn) continue;
    for (let q = 0; q < HM; q++) for (let p = 0; p < HM; p++) {
      const x = i + p / HM, y = j + q / HM;
      const R = ofRow(i + 0.5, j + 0.5) ? 7 : 4;
      let d = R;
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
        if (isWall(i + a, j + b)) continue;
        d = mn(d, mx(ab(x - i - a - 0.5), ab(y - j - b - 0.5)) - 0.5);
      }
      roof[(j * HM + q) * RN + i * HM + p] = 1.72 + 0.52 * d;
    }
  }
  battlements();
  for (const face of ['x', 'y'] as const) {
    const outer = face === 'y' ? H : W, inner = face === 'y' ? W : H;
    for (let o = 1; o < outer - 1; o++) {
      // the faces that look into a yard, and those that look out over the ravine
      for (const out of [false, true]) for (let q = 0; q < inner; q++) {
        const is = (n: number): boolean => {
          const [i, j] = face === 'y' ? [n, o] : [o, n], [a, b] = face === 'y' ? [n, o + 1] : [o + 1, n];
          return isWall(i, j) && (out ? !at(a, b) && !(face === 'y' ? at(n, o + 3) : at(o + 3, n)) : isFloor(a, b) && A.wallHeight(i, j) > 2.4);
        };
        if (!is(q)) continue;
        let e = q;
        while (e < inner && is(e)) e++;
        if (out) foot(face, o + 1, q, e); else bays(face, o + 1, q, e);
        q = e;
      }
    }
  }
  for (const r of L.rooms) if (r.w >= 11 && r.h >= 11) turrets(r);
  carts(L);
  // (the small yard he comes into: its west wall an arcade with bars in it, so that the moon comes through and lies before him)
  const s = L.rooms.find((r) => r.kind === 'start');
  if (s && free[(s.y + 1) * A.W + s.x - 1] >= 8) for (let k = 0; k < 3; k++) {
    arcade(s.x - 0.5, s.y + (s.h * (k + 0.5)) / 3, 0.78, 0.62, 1.85);
  }
}
/** Battlements along every edge of every wall-walk: high toward a yard the eye looks into, low where somebody may stand behind. */
function battlements(): void {
  const { W, H } = A;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const c = j * W + i;
    if (!isWall(i, j) || rooms.some((q) => q.kind === 'boss' && i === q.x - 1 && j >= q.y && j <= q.y + q.h)) continue; // (none on the wall he runs along)
    const h = A.wallHeight(i, j);
    for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      if (isWall(i + a, j + b)) continue;
      const s = h2(i * 3 + a, j * 3 + b, 61);
      if (s < 0.07) continue;
      const k = h > 2.4 ? 0.5 : !at(i + a, j + b) ? 0.42 : 0.3, x = i + 0.5 + a * 0.36, y = j + 0.5 + b * 0.36, rx = a ? 0.14 : 0.25, ry = b ? 0.14 : 0.25, t = h + k - (s > 0.93 ? 0.2 : 0);
      A.add({ id: c + 1, tag: ofRow(i + 0.5, j + 0.5), m: STONE, stand: !A.isTall(i, j), d: i + j + 1, box: [x - rx, y - ry, h, x + rx, y + ry, t], f: (px, py, z) => mx(ab(px - x) - rx, ab(py - y) - ry, z - t + mx(ab(px - x) - rx * 0.4, ab(py - y) - ry * 0.4, 0) * 0.35, h - 0.1 - z) });
    }
  }
}
/** A wall's head: flat, or the roof that slopes within it. */
function top(c: number, x: number, y: number, z: number, p: number, h: number): number {
  const flat = mx(p, z - h);
  const u = x * HM, v = y * HM, i = Math.floor(u), j = Math.floor(v), RN = A.W * HM, r = j * RN + i;
  const a = roof[r], b = roof[r + 1], e = roof[r + RN], f = roof[r + RN + 1];
  if (!a || !b || !e || !f) return flat;
  const fu = u - i, fv = v - j, R = (a * (1 - fu) + b * fu) * (1 - fv) + (e * (1 - fu) + f * fu) * fv;
  // (eaves: the roof hangs a hand over the walk)
  return mn(flat, mx(p, (z - R) * 0.88, 2.16 - R));
}

/** A window with bars, sunk in the wall; `lit`: somebody's light behind it. */
function cell(face: 'x' | 'y', p: number, c: number, z0: number, wide: number, high: number, lit: boolean, hand: boolean): void {
  const V = uw(face, p), m = z0 + high / 2;
  A.carve(V((u, w, z) => mx(ab(u - c) - wide, -w - 0.34, ab(z - m) - high / 2)), ubox(face, p, c - wide, -0.36, z0, c + wide, 0.1, z0 + high));
  put(V((u, w, z) => mn(mx(ab(u - c) - wide - 0.09, w - 0.1 + mx(0, z - z0) * 0.6, -w - 0.05, ab(z - z0 + 0.04) - 0.05), mx(ab(u - c) - wide - 0.07, w - 0.07, -w - 0.05, ab(z - z0 - high - 0.06) - 0.065), mx(ab(ab(u - c) - wide - 0.03) - 0.04, w - 0.045, -w - 0.05, ab(z - m) - high / 2))), STONE, ubox(face, p, c - wide - 0.15, 0, z0 - 0.13, c + wide + 0.15, 0.13, z0 + high + 0.2), false);
  put(V((u, w, z) => mn(mx(oct(((u - c) / 0.13 + 40.5) % 1 * 0.13 - 0.065, w + 0.09, 0.018), ab(u - c) - wide), mx(oct(w + 0.09, z - m, 0.02), ab(u - c) - wide))), IRON, ubox(face, p, c - wide, -0.13, z0, c + wide, -0.05, z0 + high), false);
  if (lit) {
    put(V((u, w, z) => mx(ab(u - c) - wide, ab(w + 0.33) - 0.03, ab(z - m) - high / 2)), FIRE, ubox(face, p, c - wide, -0.36, z0, c + wide, -0.29, z0 + high), false);
    A.lamp(face === 'y' ? c : p + 0.3, face === 'y' ? p + 0.3 : c, m, 2.2, 0.5, { dark: true });
  }
  if (hand) for (const s of [-1, 1]) put(V((u, w, z) => mn(capsule(u, w, z, [c + s * 0.1, -0.2, m - 0.2], [c + s * 0.1, 0.0, m - 0.02], 0.05, 0.055), box(u, w, z, c + s * 0.1, 0.0, m + 0.03, 0.07, 0.05, 0.07))), BONE, ubox(face, p, c + s * 0.1 - 0.08, -0.26, m - 0.28, c + s * 0.1 + 0.08, 0.06, m + 0.11), false);
}

/** A banner of his on a wall, half `cw` wide, down to `foot`. */
function banner(face: 'x' | 'y', p: number, c: number, cw = 0.34, foot = 1.12): void {
  const V = uw(face, p), k = (1.35 * 0.34) / cw;
  put(V((u, w, z) => {
    const g = u - c, tear = foot + 0.2 * noise(u * 9, p, 3) + (h2(Math.floor(u * 13), p, 4) < 0.3 ? 0.2 : 0);
    return mx(ab(g) - cw, ab(w - 0.11 - 0.03 * Math.sin(g * 14 + z * 2) * mn(1, 2.45 - z)) - 0.022, z - 2.4, tear - z) * 0.72;
  }), (x, y, z) => {
    const g = ((face === 'y' ? x : y) - c) * k, q = (z - 2.4 + (2.4 - foot) * 0.44) * k;
    // (an axe: its haft dark, its blade pale on one side of it; no two arms alike, or it is a cross)
    return ab(g + 0.16) < 0.055 && q > -0.62 && q < 0.5 ? IRON : g > -0.11 && g < 0.27 && ab(q - 0.2) < 0.1 + ((g + 0.11) / 0.38) ** 2 * 0.22 ? BONE : CLOTH;
  }, ubox(face, p, c - cw - 0.03, 0, foot, c + cw + 0.03, 0.18, 2.42), false);
  put(V((u, w, z) => mn(mx(ab(u - c) - cw - 0.08, oct(w - 0.11, z - 2.41, 0.03)))), IRON, ubox(face, p, c - cw - 0.1, 0, 2.34, c + cw + 0.1, 0.17, 2.47), false);
}
function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const V = uw(face, p), n = mx(1, Math.round((b - a) / 3.4)), wide = (b - a) / n, top0 = 3.05, k0 = mn(1, wide / 3.2);
  // a battered foot, and the course the battlements stand out on
  put(V((u, w, z) => mx(ab(u - (a + b) / 2) - (b - a) / 2, (w - 0.15 + z * 0.3) * 0.92, -w - 0.3, z - 0.42)), STONE, ubox(face, p, a, 0, 0, b, 0.2, 0.6), false);
  put(V((u, w, z) => {
    const cb = ab((((u - a) / 0.31 + 40) % 1) - 0.5) * 0.31;
    return mn(mx(ab(u - (a + b) / 2) - (b - a) / 2, w - 0.13, -w - 0.3, ab(z - top0 + 0.07) - 0.07), mx(cb - 0.06, w - 0.11 - (z - top0 + 0.4) * 0.05, -w - 0.3, ab(z - top0 + 0.21) - 0.09, w - 0.12 + (top0 - 0.14 - z) * 0.5));
  }), STONE, ubox(face, p, a, 0, top0 - 0.44, b, 0.14, top0), false);
  const arcade = face === 'x' && rooms.some((r) => r.kind === 'start' && r.x === p && a >= r.y - 1 && a < r.y + r.h) && free[a * A.W + p - 1] >= 8;
  // (his yard's west wall is cut open for the moon, `greatGallows`: a window there would hang in the air)
  if (face === 'x' && rooms.some((r) => r.kind === 'boss' && r.x === p && a >= r.y - 1 && a < r.y + r.h)) return;
  if (face === 'y' && his && p === his.y && a >= his.x - 1 && b <= his.x + his.w + 1) { for (const c of YARD.banners) if (his.x + c > a && his.x + c < b) banner(face, p, his.x + c, 0.52, 0.86); return; }
  if (arcade || (face === 'y' && rooms.some((r) => r.kind === 'start' && r.y === p && a >= r.x - 1 && a < r.x + r.w))) return;
  for (let i = 1; i < n; i++) {
    const c = a + i * wide;
    put(V((u, w, z) => mx(ab(u - c) - 0.17, w - 0.27 + mx(0, z - 1.7) * 0.6, w - 0.34 + z * 0.1, -w - 0.2, z - 2.2)), STONE, ubox(face, p, c - 0.17, 0, 0, c + 0.17, 0.34, 2.2), false);
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c * 2), p, face === 'y' ? 17 : 23), r2 = h2(Math.round(c * 2), p, 71);
    if (wide < 2.2) { if (r < 0.5) cell(face, p, c, 1.55, 0.18, 0.52, r2 < 0.6, false); continue; }
    if (r < 0.6) {
      // two storeys of cells, three abreast
      const lit = Math.floor(r2 * 5);
      [[-0.9, 1.76], [0.9, 1.76], [-0.9, 0.76], [0.9, 0.76], [0, 1.76], [0, 0.76]].forEach(([d, z], k) => cell(face, p, c + d * k0, z, 0.19, 0.53, k === lit || (k === 1 && r2 > 0.8), k === lit && r2 < 0.6));
    } else if (r < 0.76) {
      // a door, iron bound, under a round arch; a lamp over it
      const h = 0.35, sp = 1.0; // (as high as today's, a little higher than he is broad)
      A.carve(V((u, w, z) => mx(ab(u - c) - h, -w - 0.3, z > sp ? Math.hypot(u - c, z - sp) - h : -1)), ubox(face, p, c - h - 0.05, -0.35, 0, c + h + 0.05, 0.3, sp + h + 0.05));
      put(V((u, w, z) => mx(ab(Math.hypot(u - c, z > sp ? z - sp : 0) - h - 0.07) - 0.07, w - 0.18 + mn(z, 0.42) * 0.25, -w - 0.1)), STONE, ubox(face, p, c - h - 0.15, 0, 0, c + h + 0.15, 0.2, sp + h + 0.15), false);
      put(V((u, w, z) => mn(mx(ab(u - c) - h, ab(w + 0.2) - 0.05 - (ab((((u - c) / 0.14 + 20) % 1) - 0.5) < 0.4 ? 0.02 : 0), z - sp - h))), WOOD, ubox(face, p, c - h, -0.28, 0, c + h, -0.12, sp + h), false);
      put(V((u, w, z) => mn(mx(ab(u - c) - h + 0.02, ab(w + 0.13) - 0.03, mn(ab(z - 0.25), ab(z - 0.95)) - 0.035), Math.hypot(u - c - 0.2, w + 0.08, z - 0.6) - 0.045)), IRON, ubox(face, p, c - h, -0.17, 0.2, c + h, -0.02, 1.0), false);
      cell(face, p, c, 1.86, 0.22, 0.42, r2 < 0.7, false);
      for (const e of [-0.98, 0.98]) cell(face, p, c + e * k0, 1.76, 0.19, 0.53, false, false);
    } else if (r < 0.9) {
      // his banner: oxblood, an axe's head on it, torn at its foot
      const cw = 0.34, c0 = c; // (three to a bay, each as today's)
      for (const q of [c0 - 0.95 * k0, c0, c0 + 0.95 * k0]) banner(face, p, q, cw);
    } else for (const e of [-0.95, -0.02, 0.95]) cell(face, p, c + e * k0, 1.64, 0.2, 0.54, r2 < 0.5 && e === -0.02, r2 > 0.6 && e === -0.02);
  }
}
/** The outside of the prison, down to its rock: great piers against it. */
function foot(face: 'x' | 'y', p: number, a: number, b: number): void {
  const V = uw(face, p), n = mx(1, Math.round((b - a) / 3)), wide = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    const c = mn(b - 0.4, mx(a + 0.4, a + i * wide));
    put(V((u, w, z) => mx(ab(u - c) - 0.27, (w - 0.28 + mx(-1, z) * 0.16) * 0.95, -w - 0.2, z - 1.15 + mx(0, w) * 0.9)), STONE, ubox(face, p, c - 0.27, 0, PIER, c + 0.27, 0.46, 1.15), false);
    if (i < n && wide > 2.2) {
      put(V((u, w, z) => mx(ab(u - (a + (i + 0.5) * wide)) - wide / 2, w - 0.14, -w - 0.2, ab(z + 0.08) - 0.08)), STONE, ubox(face, p, a + i * wide, 0, -0.16, a + (i + 1) * wide, 0.14, 0), false);
      const r = h2(Math.round(c * 2), p, 77);
      // (none so high in his yard's low walls)
      cell(face, p, a + (i + 0.5) * wide, r < 0.5 || (his && p === (face === 'x' ? his.x + his.w : his.y + his.h) + 1) ? -1.5 : 0.55, 0.14, 0.52, r < 0.3, false);
    }
  }
}

/** An eight-sided tower: battlements, or a slate cap. */
function tower(X: number, Y: number, r: number, h: number, cap: number, z0 = 0): void {
  towers.push([X, Y, r + 0.12, h]);
  const d = X + Y + r * 0.6, st = true;
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(oct(a, b, r), z - h, z0 - z), mx(oct(a, b, r + 0.14 - mx(0, h - 0.12 - z) * 0.5), h - 0.5 - z, z - h), mx(oct(a, b, r + 0.1), ab(z - h * 0.52) - 0.07)); }, STONE, [X - r - 0.15, Y - r - 0.15, z0, X + r + 0.15, Y + r + 0.15, h], st, d);
  if (cap) {
    // (a hoarding of timber round its head, on struts; its battlements half fallen)
    put((x, y, z) => { const a = x - X, b = y - Y, u = ab(a) > ab(b) ? b : a; return mn(mx(oct(a, b, r + 0.42), h - 1.25 - z, z - h + 0.3 + planks(0.18)(u) * 0), mx(oct(a, b, r + 0.52), ab(z - h + 0.27) - 0.06)) + planks(0.18)(u); }, (x, y, z) => { const a = x - X, b = y - Y, u = ab(a) > ab(b) ? b : a; return z < h - 0.62 && z > h - 0.92 && ab((((u + 9) / 0.62) % 1) - 0.5) < 0.17 && mx(ab(a), ab(b)) > r + 0.3 ? IRON : WOOD; }, [X - r - 0.55, Y - r - 0.55, h - 1.3, X + r + 0.55, Y + r + 0.55, h - 0.2], st, d + 0.02);
    for (let i = 0; i < 8; i++) { const an = (i * Math.PI) / 4, cx = X + Math.cos(an) * (r - 0.1), cy = Y + Math.sin(an) * (r - 0.1), t = h + [0.55, 0.5, 0.1, 0, 0.3, 0.55, 0, 0.5][i]; if (t > h) put((x, y, z) => mx(ab(x - cx) - 0.24, ab(y - cy) - 0.24, z - t - (x - cx) * 0.2, h - 0.1 - z), STONE, [cx - 0.3, cy - 0.3, h, cx + 0.3, cy + 0.3, t + 0.06], st, d + 0.03); }
  } else if (cap < 0) {
    put((x, y, z) => { const q = (z - h + 0.05) / cap; return mx(oct(x - X, y - Y, (r + 0.3) * (1 - q) + 0.02), h - 0.05 - z) * 0.72; }, SLATE, [X - r - 0.3, Y - r - 0.3, h - 0.05, X + r + 0.3, Y + r + 0.3, h + cap], st, d + 0.01);
    put((x, y, z) => mx(oct(x - X, y - Y, 0.035), z - h - cap - 0.7), IRON, [X - 0.05, Y - 0.05, h + cap - 0.2, X + 0.05, Y + 0.05, h + cap + 0.7], st, d + 0.02);
  } else for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, cx = X + Math.cos(a) * (r - 0.02), cy = Y + Math.sin(a) * (r - 0.02), ca = Math.cos(a), sa = Math.sin(a);
    put((x, y, z) => mx(ab((x - cx) * ca + (y - cy) * sa) - 0.14, ab(-(x - cx) * sa + (y - cy) * ca) - r * 0.21, z - h - 0.45, h - 0.1 - z), STONE, [cx - 0.5, cy - 0.5, h, cx + 0.5, cy + 0.5, h + 0.45], st, d + 0.01);
  }
  if (!cap) for (const [face, p, c] of [['x', X + r, Y], ['y', Y + r, X]] as ['x' | 'y', number, number][]) {
    const V = uw(face, p), lit = h2(Math.round(X * 3), Math.round(Y * 3), face === 'x' ? 81 : 82) < 0.6, z = h - 1.1;
    put(V((u, w, q) => mx(ab(u - c) - 0.12, ab(w) - 0.02, ab(q - z) - 0.3 + ab(u - c) * 0.8)), lit ? FIRE : IRON, ubox(face, p, c - 0.12, -0.03, z - 0.3, c + 0.12, 0.03, z + 0.3), st, d + 0.02);
    put(V((u, w, q) => mx(ab(ab(u - c) - 0.17) - 0.05, ab(w) - 0.06, ab(q - z) - 0.36)), STONE, ubox(face, p, c - 0.22, -0.05, z - 0.36, c + 0.22, 0.06, z + 0.36), st, d + 0.03);
  }
}
/** Where the towers stand: at a yard's far corner over nothing, high and capped; on the west wall of a yard, so that they lie across it. */
function turrets(r: { id: number; x: number; y: number; w: number; h: number; kind: string }): void {
  const c = (r.y - 1) * A.W + r.x - 1;
  if (r.kind !== 'boss' && free[c] >= 12) tower(r.x - 1.35, r.y - 1.35, 1.35, 4.4, 2.1, -6);
  const j = Math.round(r.y + r.h * 0.62), i = r.x - 1;
  let thick = 0;
  while (isWall(i - thick, j) && isWall(i - thick, j - 1) && isWall(i - thick, j + 1)) thick++;
  if (thick >= 4 && r.kind !== 'boss') tower(r.x - 1.32, j + 0.5, 1.2, 4.05, 0);
  else if (thick && free[j * A.W + i] >= 8 && r.kind !== 'boss') tower(r.x - 1.3, j + 0.5, 1.25, 4.3, r.id & 1 ? 1 : 0, -6);
}
/** WHERE THE CARTS GO: from each way into a yard to the next, the stones sunk in two tracks. */
function carts(L: Layout): void {
  lanes = [];
  for (const r of L.rooms) {
    if (r.w < 11 || r.kind === 'boss') continue;
    const ways: number[][] = [];
    const side = (n: number, f: (q: number) => [number, number], o: (q: number) => number[]): void => {
      for (let q = 0; q < n; q++) { let e = q; while (e < n && isFloor(...f(e))) e++; if (e > q) (ways.push(o((q + e) / 2)), (q = e)); }
    };
    side(r.h, (q) => [r.x - 1, r.y + q], (q) => [r.x - 1, r.y + q]); side(r.h, (q) => [r.x + r.w, r.y + q], (q) => [r.x + r.w + 1, r.y + q]);
    side(r.w, (q) => [r.x + q, r.y - 1], (q) => [r.x + q, r.y - 1]); side(r.w, (q) => [r.x + q, r.y + r.h], (q) => [r.x + q, r.y + r.h + 1]);
    const cx = r.x + r.w / 2 + (h2(r.id, 5) - 0.5) * 3, cy = r.y + r.h / 2 + (h2(r.id, 6) - 0.5) * 3;
    for (let k = 1; k < ways.length; k++) {
      const A = ways[0], B = ways[k];
      let x = A[0], y = A[1];
      for (let q = 1; q <= 9; q++) { const t = q / 9, s = 1 - t, nx = s * s * A[0] + 2 * s * t * cx + t * t * B[0], ny = s * s * A[1] + 2 * s * t * cy + t * t * B[1]; lanes.push([x, y, nx, ny]); x = nx; y = ny; }
    }
  }
  const { W, H } = A;
  lcell = Array.from({ length: W * H }, () => []);
  for (const l of lanes) for (let j = Math.floor(mn(l[1], l[3]) - 1.2); j <= mx(l[1], l[3]) + 1.2; j++) for (let i = Math.floor(mn(l[0], l[2]) - 1.2); i <= mx(l[0], l[2]) + 1.2; i++) if (i >= 0 && j >= 0 && i < W && j < H) lcell[j * W + i].push(l);
}

/** The cell house's long roof broken up: walls across it with chimneys on them, and between them dormers with somebody's light. */
function rowRoof([x0, y0, x1, y1]: number[]): void {
  const n = mx(2, Math.round((x1 - x0) / 11)), wide = (x1 - x0 + 1) / n, mid = (y0 + y1 + 1) / 2, half = (y1 - y0 + 1) / 2;
  const up = (y: number): number => 1.72 + 0.52 * mn(7, half - ab(y - mid));
  for (let i = 1; i < n; i++) {
    const X = Math.round(x0 + i * wide);
    put((x, y, z) => mx(ab(x - X) - 0.24, ab(y - mid) - half + 0.9, z - up(y) - 0.42, 1.9 - z) * 0.88, STONE, [X - 0.24, y0 + 0.9, 1.9, X + 0.24, y1 + 0.1, 6]);
    for (const q of [-1, 1]) {
      const Y = mid + q * 1.7, t = up(Y) + 1.1;
      put((x, y, z) => mn(mx(ab(x - X) - 0.27, ab(y - Y) - 0.42, z - t), mx(ab(x - X) - 0.33, ab(y - Y) - 0.48, ab(z - t + 0.14) - 0.06), mx(ab(x - X) - 0.1, ab(ab(y - Y) - 0.2) - 0.1, z - t - 0.22)), STONE, [X - 0.46, Y - 0.65, 2.4, X + 0.46, Y + 0.65, t + 0.3], true, X + Y + 0.3);
    }
  }
  for (let i = 0; i < n; i++) for (const k of [0.3, 0.7]) {
    const X = x0 + (i + k) * wide, Y = mid + half * 0.52, z0 = up(Y), t = z0 + 0.55, lit = h2(i, Math.round(k * 10), 97) < 0.6;
    put((x, y, z) => mx(ab(x - X) - 0.5, y - Y - 0.25, Y - 2.4 - y, z - t), (x, y, z) => (y > Y + 0.18 && ab(x - X) < 0.26 && ab(z - z0 - 0.12) < 0.27 && ab(ab(x - X) - 0.09) > 0.03 ? (lit ? FIRE : IRON) : STONE), [X - 0.5, Y - 2.4, 2, X + 0.5, Y + 0.25, t], true, X + Y);
    put((x, y, z) => mx(ab(x - X) - 0.68, y - Y - 0.42, Y - 2.6 - y, z - t - 0.62 + ab(x - X) * 0.85, t - 0.12 - z) * 0.76, SLATE, [X - 0.68, Y - 2.6, t - 0.12, X + 0.68, Y + 0.42, t + 0.62], true, X + Y + 0.02);
  }
}

// --- what stands in the yards ---
/** A shape made at (0, 0), its length along x, set down at (X, Y), its length along x or y. */
export const turn = (X: number, Y: number, along: 'x' | 'y') => (f: F3): F3 => (along === 'x' ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(-(y - Y), x - X, z));
export const area = (X: number, Y: number, along: 'x' | 'y', a: number, b: number, z0: number, z1: number): number[] => (along === 'x' ? [X - a, Y - b, z0, X + a, Y + b, z1] : [X - b, Y - a, z0, X + b, Y + a, z1]);
const wheel = (u: number, w: number, z: number, r: number): number => { // in the plane (u, z)
  const q = Math.hypot(u, z);
  let d = mx(ab(q - r + 0.05) - 0.055, ab(w) - 0.05);
  d = mn(d, mx(q - 0.1, ab(w) - 0.09));
  const s = Math.atan2(z, u) / (Math.PI / 4), k = (s - Math.round(s)) * (Math.PI / 4);
  return mn(d, mx(ab(Math.sin(k) * q) - 0.03, q - r, ab(w) - 0.035));
};
function noose(X: number, Y: number, z1: number, l: number, along: 'x' | 'y', d: number, k = 1): void {
  const V = turn(X, Y, along), z0 = z1 - l;
  put(V((u, w, z) => mn(capsule(u, w, z, [0, 0, z1], [0, 0, z0], 0.032 * k, 0.032 * k), mx(oct(u, w, 0.065 * k), ab(z - z0 + 0.02 * k) - 0.1 * k), mx(ab(Math.hypot(u, (z - z0 + 0.3 * k) * 0.8) - (k > 1 ? 0.17 * k : 0.14)) - 0.034 * mn(k, 1.6), ab(w) - 0.035 * mn(k, 1.6)))), STRAW, area(X, Y, along, 0.22 * k, 0.08 * k, z0 - 0.62 * k, z1), true, d);
}
/** A gallows: two posts and a beam over `n` nooses, `z0` what it stands on. */
function gallows(X: number, Y: number, along: 'x' | 'y', half: number, z0: number, z1: number, n: number, k: number, d: number): void {
  const V = turn(X, Y, along);
  put(V((u, w, z) => {
    const a = ab(u);
    let q = mx(ab(a - half) - 0.13 * k, ab(w) - 0.13 * k, z - z1);
    q = mn(q, mx(a - half - 0.42, ab(w) - 0.12 * k, ab(z - z1 - 0.02) - 0.13 * k));
    const b = (a - half + 0.85) * 0.7071 - (z - z1 + 0.05) * 0.7071;
    return mn(q, mx(ab(b - 0.02) - 0.07 * k, ab(w) - 0.07 * k, half - 0.85 - a, a - half, z - z1, z1 - 0.95 - z));
  }), WOOD, area(X, Y, along, half + 0.45, 0.16 * k, z0, z1 + 0.2), true, d);
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1) - 0.5) * half * 1.25;
    noose(along === 'x' ? X + u : X, along === 'x' ? Y : Y - u, z1, (z1 - z0) * (k > 1 ? 0.2 : 0.34 + 0.05 * (i & 1)), along, d + 0.01, k > 1 ? 2.4 : 1);
  }
}
export function cresset(X: number, Y: number): void {
  A.add({ f: (x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.05), z - 0.95); for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [0, 0, 0.4], [Math.cos(k * 2.1 + 0.6) * 0.27, Math.sin(k * 2.1 + 0.6) * 0.27, 0.02], 0.03, 0.035)); return mn(q, mx(oct(a, b, 0.24 - mx(0, 1.12 - z) * 0.6), 0.88 - z, z - 1.12), mx(oct(a, b, 0.27), ab(z - 1.1) - 0.03)); }, m: IRON, box: [X - 0.35, Y - 0.35, 0, X + 0.35, Y + 0.35, 1.14], stand: true, d: X + Y, lampSafe: true });
  A.lamp(X, Y, 1.32, 4, 1.25);
}
export function torch(X: number, Y: number, z: number, face: 'x' | 'y'): void {
  const dx = face === 'x' ? 0.24 : 0, dy = face === 'y' ? 0.24 : 0, tag = ofRow(X, Y);
  A.add({ f: (a, b, c) => mn(capsule(a, b, c, [X, Y, z - 0.42], [X + dx, Y + dy, z - 0.08], 0.035, 0.05), mx(oct(a - X - dx, b - Y - dy, 0.09), ab(c - z + 0.05) - 0.05)), m: IRON, box: [X - 0.1, Y - 0.1, z - 0.5, X + dx + 0.1, Y + dy + 0.1, z + 0.02], lampSafe: true, stand: tag > 0, d: X + Y + 0.3, tag });
  A.lamp(X + dx, Y + dy, z + 0.12, 3.4, 1);
}
/** A post of stone, square, worn, an iron ring in it. */
function pillar(X: number, Y: number, s: number): void {
  const hh = 1.72 + h2(s, 2) * 0.16, broken = h2(s, 1) < 0.35, h = broken ? 1.05 : hh;
  put((x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.2), z - h - (broken ? 0.28 * noise(x * 6, y * 6, s) : 0)); q = mn(q, mx(ab(a) - 0.29, ab(b) - 0.29, z - 0.13), mx(oct(a, b, 0.26), z - 0.24)); return broken ? q : mn(q, mx(oct(a, b, 0.2 + mx(0, z - hh + 0.28) * 0.42), hh - 0.3 - z, z - hh), mx(ab(a) - 0.3, ab(b) - 0.3, ab(z - hh - 0.055) - 0.06)); }, STONE, [X - 0.33, Y - 0.33, 0, X + 0.33, Y + 0.33, hh + 0.13]);
  put((x, y, z) => mn(mx(oct(x - X, y - Y, 0.22), ab(z - 0.8) - 0.035), chain(x, y, z, [X + 0.2, Y + 0.08, 0.8], [X + 0.29, Y + 0.24, 0.08], 0.04)), IRON, [X - 0.24, Y - 0.24, 0.02, X + 0.36, Y + 0.3, 0.88], true, X + Y + 0.02);
}
function rubble(X: number, Y: number, s: number): void {
  for (let i = 0; i < 4; i++) {
    const p = (h2(s, i) - 0.5) * 0.9, q = (h2(s, i, 1) - 0.5) * 0.9, r = 0.07 + 0.1 * h2(s, i, 2) * h2(s, i, 5), k = h2(s, i, 3) - 0.5, t = h2(s, i, 4) * 0.8;
    put((x, y, z) => { const u = x - X - p, v = y - Y - q, a = u * Math.cos(t) - v * Math.sin(t), b = u * Math.sin(t) + v * Math.cos(t); return mx(ab(a) - r, ab(b) - r * 0.8, z - r * 0.9 - a * k * 0.6); }, STONE, [X + p - 0.25, Y + q - 0.25, 0, X + p + 0.25, Y + q + 0.25, 0.3], false);
  }
}
export const lantern = (X: number, Y: number): void => A.lamp(X, Y, 0.3, 2.2, 0.55, { dark: true });
export const planks = (w0: number) => (u: number): number => (ab(((u / w0 + 60) % 1) - 0.5) > 0.44 ? 0.02 : 0);
function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y;
  const along: 'x' | 'y' = /along y/.test(what) ? 'y' : /along x/.test(what) ? 'x' : h2(s, 90) < 0.5 ? 'x' : 'y', V = turn(X, Y, along), A = (a: number, b: number, z0: number, z1: number): number[] => area(X, Y, along, a, b, z0, z1);
  const is = (r: RegExp): boolean => r.test(what);
  if (is(/brazier/)) return cresset(X, Y);
  if (is(/yard's torch/)) { torch(X, Y, 2.05, ab(Y - Math.round(Y)) < 0.01 && ab(X - Math.round(X)) > 0.01 ? 'y' : 'x'); return; }
  if (what === 'torch') return torch(X, Y, 1.75, ab(Y - Math.round(Y)) < 0.05 ? 'y' : 'x');
  if (what === 'pillar') return pillar(X, Y, s);
  if (is(/puddle/)) { puddle(X, Y, 1.35, 0.95, s); return; }
  if (is(/scaffold/)) return; // (his: `scaffold`)
  if (is(/long gallows/)) {
    const P = planks(0.2);
    put((x, y, z) => mn(mx(ab(x - X) - 1.9, ab(y - Y) - 0.8, ab(z - 0.8) - 0.055 + P(x - X)), mx(ab(ab(x - X) - 1.8) - 0.06, ab(ab(y - Y) - 0.7) - 0.06, z - 0.8), mx(ab(x - X) - 1.86, ab(y - Y - 0.74) - 0.03, ab(z - 0.42) - 0.09)), WOOD, [X - 1.95, Y - 0.85, 0, X + 1.95, Y + 0.85, 0.9], true, d);
    for (let i = 0; i < 5; i++) put((x, y, z) => mx(ab(x - X + 0.05) - 0.42, ab(y - Y - 0.89 - i * 0.145) - 0.08, z - 0.67 + i * 0.133), WOOD, [X - 0.5, Y + 0.8, 0, X + 0.4, Y + 1.7, 0.68], true, d + 0.6);
    gallows(X, Y - 0.05, 'x', 1.55, 0.86, 4.35, 3, 0.85, d + 0.05);
    return;
  }
  if (/^noose/.test(what)) {
    // (hung on a peg in the wall: he can walk under it)
    const f: 'x' | 'y' = ab(Y - Math.round(Y)) < 0.05 ? 'y' : 'x', q = uw(f, f === 'y' ? Y : X), c = f === 'y' ? X : Y;
    put(q((u, w, z) => mx(oct(u - c, z - 2.1, 0.04), w - 0.26, -w)), IRON, ubox(f, f === 'y' ? Y : X, c - 0.06, 0, 2.1, c + 0.06, 0.3, 2.3), false);
    put(q((u, w, z) => mn(capsule(u, w, z, [c, 0.22, 2.12], [c, 0.22, 1.66], 0.03, 0.03), mx(ab(Math.hypot(u - c, (z - 1.45) * 0.8) - 0.14) - 0.03, ab(w - 0.22) - 0.035))), STRAW, ubox(f, f === 'y' ? Y : X, c - 0.24, 0.16, 1.0, c + 0.24, 0.32, 2.28), false);
    return;
  }
  if (is(/the chute/)) {
    if (ab(Y - Math.round(Y)) > 0.05) return;
    // (a stone chute out of the wall, and what has come down it)
    put((x, y, z) => { const w = y - Y, a = ab(x - X), t = z - 1.7 + w * 1.5; return mx(mn(mx(a - 0.42, ab(t) - 0.1), mx(ab(a - 0.38) - 0.07, ab(t - 0.12) - 0.2)), -w, w - 0.8) * 0.55; }, STONE, [X - 0.46, Y, 0.3, X + 0.46, Y + 0.8, 2.05], true, X + Y + 0.9);
    put((x, y, z) => { const a = x - X, b = y - Y - 0.55; return mx(Math.hypot(a * 0.9, b * 1.1) - 0.5 + z * 0.9, z - 0.42) * 0.7; }, STRAW, [X - 0.6, Y, 0, X + 0.6, Y + 1.05, 0.44], true, X + Y + 0.95);
    return;
  }
  if (is(/gallows/)) {
    put((x, y, z) => mn(mx(ab(x - X) - 0.62, ab(y - Y) - 0.42, z - 0.15 + planks(0.2)(x - X)), mx(ab(x - X + 0.22) - 0.12, ab(y - Y) - 0.12, ab(z - 0.27) - 0.13)), WOOD, [X - 0.62, Y - 0.42, 0, X + 0.62, Y + 0.42, 0.42], true, d);
    put((x, y, z) => mn(mx(ab(x - X - 0.45) - 0.07, ab(y - Y) - 0.07, z - 2.9), mx(x - X - 0.58, X - 0.42 - x, ab(y - Y) - 0.065, ab(z - 2.87) - 0.075), mx(ab((x - X - 0.45 + (z - 2.35)) * 0.7071 + 0.0) - 0.04, ab(y - Y) - 0.045, 2.3 - z, z - 2.9)), WOOD, [X - 0.45, Y - 0.1, 0, X + 0.6, Y + 0.1, 2.96], true, d + 0.02);
    noose(X - 0.22, Y, 2.82, 1.05, 'x', d + 0.03);
    return;
  }
  if (is(/^the block/)) return block(X, Y, 0, d);
  if (is(/the well/)) {
    put((x, y, z) => { const a = x - X, b = y - Y; return mx(mx(oct(a, b, 0.52 - z * 0.08), z - 0.52), -mx(oct(a, b, 0.37), 0.28 - z)); }, (x, y, z) => (z < 0.3 && Math.hypot(x - X, y - Y) < 0.4 ? WATER : STONE), [X - 0.62, Y - 0.62, 0, X + 0.62, Y + 0.62, 0.56], true, d);
    put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(ab(a) - 0.42) - 0.04, ab(b) - 0.04, z - 1.78), mx(ab(a) - 0.44, oct(b, z - 1.25, 0.065))); }, WOOD, [X - 0.56, Y - 0.1, 0.4, X + 0.56, Y + 0.1, 1.75], true, d + 0.01);
    put((x, y, z) => { const a = x - X, b = y - Y; return mx(ab(a) - 0.54, ab(z - 1.98 + ab(b) * 0.75) - 0.035, ab(b) - 0.42) * 0.8; }, SLATE, [X - 0.54, Y - 0.42, 1.6, X + 0.54, Y + 0.42, 2.03], true, d + 0.02);
    put((x, y, z) => mn(capsule(x, y, z, [X, Y, 1.2], [X, Y, 0.72], 0.022, 0.022), mx(oct(x - X, y - Y, 0.13), ab(z - 0.62) - 0.11)), WOOD, [X - 0.14, Y - 0.14, 0.5, X + 0.14, Y + 0.14, 1.2], true, d + 0.015);
    return;
  }
  if (is(/stocks/)) {
    const G: 'x' | 'y' = 'x', Q = turn(X, Y, G);
    const K = 0.76, k3 = (f: F3): F3 => Q((u, w, z) => f(u / K, w / K, z / K) * K);
    put(k3((u, w, z) => {
      let q = mx(ab(ab(u) - 0.66) - 0.06, ab(w) - 0.07, z - 1.24);
      const holes = mn(Math.hypot(u, z - 0.9) - 0.13, Math.hypot(ab(u) - 0.33, z - 0.9) - 0.075);
      q = mn(q, mx(ab(u) - 0.62, ab(w) - 0.05, ab(z - 0.9) - 0.24, -holes, 0.014 - ab(z - 0.9)));
      return mn(q, mx(ab(ab(u) - 0.66) - 0.05, ab(w) - 0.34, z - 0.1));
    }), WOOD, area(X, Y, G, 0.57, 0.27, 0, 0.96), true, d);
    put(k3((u, w, z) => mx(ab(ab(u) - 0.52) - 0.03, ab(w) - 0.07, ab(z - 0.9) - 0.26)), IRON, area(X, Y, G, 0.46, 0.06, 0.45, 0.9), true, d + 0.01);
    return;
  }
  if (is(/tumbril/)) return tumbril(X, Y, d);
  if (is(/gibbet/)) {
    put((x, y, z) => mn(mx(ab(x - X) - 0.075, ab(y - Y) - 0.075, z - 3.1), mx(x - X - 0.9, X - 0.07 - x, ab(y - Y) - 0.065, ab(z - 3.02) - 0.07), mx(ab((x - X - (z - 2.45)) * 0.7071) - 0.04, ab(y - Y) - 0.04, 2.45 - z, z - 3), taper(x - X, y - Y, z, 0, 0.2, 0.24, 0.24, 0.3)), WOOD, [X - 0.4, Y - 0.4, 0, X + 0.95, Y + 0.4, 3.1], true, d);
    const cx = X + 0.75;
    put((x, y, z) => { const a = x - cx, b = y - Y, r = 0.24 + 0.05 * Math.sin((z - 1.3) * 2.2), q = Math.atan2(b, a) / (Math.PI / 4), k = (q - Math.round(q)) * (Math.PI / 4), h = Math.hypot(a, b); return mn(mx(ab(k * h) - 0.024, ab(h - r) - 0.024, ab(z - 1.95) - 0.62), mx(ab(h - r) - 0.03, mn(ab(z - 1.36), ab(z - 1.95), ab(z - 2.55)) - 0.035), capsule(x, y, z, [cx, Y, 2.55], [cx, Y, 2.95], 0.025, 0.025)); }, IRON, [cx - 0.33, Y - 0.33, 1.3, cx + 0.33, Y + 0.33, 2.95], true, d + 0.3);
    put((x, y, z) => skeleton(x - cx, y - Y, z - 1.38, 1), BONE, [cx - 0.22, Y - 0.22, 1.36, cx + 0.22, Y + 0.22, 2.5], true, d + 0.29);
    return;
  }
  if (is(/great bell/)) {
    put((x, y, z) => mn(mx(ab(ab(x - X) - 0.62) - 0.09, ab(y - Y) - 0.1, z - 2.5), mx(ab(x - X) - 0.85, ab(y - Y) - 0.11, ab(z - 2.45) - 0.11), mx(ab(ab(x - X) - 0.62) - 0.08, ab(y - Y) - 0.45 + z * 0.7, z - 0.6)), WOOD, [X - 0.85, Y - 0.45, 0, X + 0.85, Y + 0.45, 2.56], true, d);
    put((x, y, z) => { const a = x - X, b = y - Y, r = z < 1.25 ? 0.46 - (z - 1.05) * 0.5 : z < 1.95 ? 0.36 - (z - 1.25) * 0.14 : 0.26 - (z - 1.95) * 0.9; return mn(mx(oct(a, b, r), 1.05 - z, z - 2.2) * 0.75, mx(oct(a, b, 0.07), ab(z - 1.0) - 0.12), mx(oct(a, b, 0.05), ab(z - 2.25) - 0.12)); }, SLATE, [X - 0.48, Y - 0.48, 0.88, X + 0.48, Y + 0.48, 2.36], true, d + 0.01);
    return;
  }
  if (is(/grindstone/)) {
    put((x, y, z) => mx(Math.hypot(y - Y, z - 0.62) - 0.42, ab(x - X) - 0.11), STONE, [X - 0.12, Y - 0.43, 0.2, X + 0.12, Y + 0.43, 1.05], true, d + 0.01);
    put((x, y, z) => mn(mx(ab(ab(x - X) - 0.24) - 0.05, ab(ab(y - Y) - 0.42 + z * 0.35) - 0.05, z - 0.72), mx(ab(ab(x - X) - 0.24) - 0.05, ab(y - Y) - 0.5, ab(z - 0.62) - 0.05), mx(ab(x - X) - 0.42, oct(y - Y, z - 0.62, 0.05))), WOOD, [X - 0.42, Y - 0.5, 0, X + 0.42, Y + 0.5, 0.75], true, d);
    return;
  }
  if (is(/barrel|urn/)) {
    put((x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.74, -mx(oct(x - X, y - Y, 0.22), 0.7 - z)) * 0.9, (x, y, z) => (ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : is(/sawdust/) && z > 0.68 ? STRAW : WOOD), [X - 0.31, Y - 0.31, 0, X + 0.31, Y + 0.31, 0.74], true, d);
    return;
  }
  if (is(/crate|strongbox/)) {
    const K = is(/strong/) ? 1 : 0.78;
    put((x, y, z0) => { const a = ab(x - X) / K, b = ab(y - Y) / K, z = z0 / K; return mn(mx(a - 0.3, b - 0.3, z - 0.56), mx(mx(a, b) - 0.34, 0.25 - mn(a, b), z - 0.6), mx(mx(a, b) - 0.34, mn(ab(z - 0.05), ab(z - 0.55)) - 0.05)) * K; }, is(/strong/) ? IRON : WOOD, [X - 0.34, Y - 0.34, 0, X + 0.34, Y + 0.34, 0.61], true, d);
    return;
  }
  if (is(/basket|pail/)) {
    const r = is(/pail/) ? 0.16 : 0.22, h = is(/pail/) ? 0.32 : 0.36;
    put((x, y, z) => mx(oct(x - X, y - Y, r * (0.78 + (0.3 * z) / h)), z - h, -mx(oct(x - X, y - Y, r * 0.86), 0.1 - z)), is(/pail/) ? WOOD : STRAW, [X - 0.26, Y - 0.26, 0, X + 0.26, Y + 0.26, h], true, d);
    return;
  }
  if (is(/broken wheel/)) { const c = Math.cos(0.5), q = Math.sin(0.5); put((x, y, z) => { const a = x - X, b = y - Y; return mx(wheel(a, z - 0.07 - b * 0.12, b, 0.46), -mx((a * c + b * q) - 9, 0.3 - (a * c + b * q), ab(-a * q + b * c) - 0.2)); }, WOOD, [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.22], false, d); return; }
  if (is(/broken axe/)) {
    put(V((u, w, z) => mx(ab(u + 0.1) - 0.42, ab(w) - 0.035, z - 0.07)), WOOD, A(0.55, 0.05, 0, 0.08), false, d);
    put(V((u, w, z) => mx(ab(u - 0.36) - 0.07 - mx(0, w) * 0.5, w - 0.3, -0.08 - w, z - 0.09)), IRON, A(0.6, 0.32, 0, 0.1), false, d);
    return;
  }
  if (is(/bones in irons/)) {
    // (sat against what is behind them, if there is a wall there; else fallen on their side)
    if (is(/lying/) || !isWall(Math.floor(X), Math.floor(Y - 1)) && !isWall(Math.floor(X - 1), Math.floor(Y))) {
      const c = Math.cos(s), q = Math.sin(s);
      put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c; return mn(skull(a - 0.32, b - 0.04, z - 0.09), mx(ab(a - 0.02) - 0.18, ab(b) - 0.13 + z * 0.4, z - 0.15, 0.02 - ab((((a / 0.075 + 20) % 1) - 0.5) * 0.075)), capsule(a, b, z, [-0.2, 0.05, 0.03], [-0.52, 0.13, 0.03], 0.03, 0.035), capsule(a, b, z, [-0.18, -0.08, 0.03], [-0.44, -0.24, 0.03], 0.03, 0.035), capsule(a, b, z, [0.15, -0.14, 0.03], [-0.05, -0.36, 0.03], 0.025, 0.03)); }, BONE, [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, 0.24], false, d);
      return;
    }
    put((x, y, z) => skeleton(x - X, y - Y, z, 0), BONE, [X - 0.3, Y - 0.3, 0, X + 0.3, Y + 0.45, 0.72], true, d);
    put((x, y, z) => mn(chain(x, y, z, [X + 0.19, Y + 0.08, 0.28], [X + 0.32, Y + 0.3, 0.04], 0.045), chain(x, y, z, [X + 0.32, Y + 0.3, 0.04], [X + 0.72, Y + 0.42, 0.04], 0.045), mx(ab(x - X - 0.8) - 0.12, ab(y - Y - 0.45) - 0.12, z - 0.07)), IRON, [X + 0.1, Y, 0, X + 0.95, Y + 0.6, 0.35], true, d + 0.01);
    return;
  }
  if (is(/skulls/)) { for (let i = 0; i < 3; i++) { const a = X + (h2(s, i) - 0.5) * 0.6, b = Y + (h2(s, i, 1) - 0.5) * 0.6; put((x, y, z) => skull(x - a, y - b, z - 0.1), BONE, [a - 0.12, b - 0.12, 0, a + 0.12, b + 0.14, 0.24], false, d); } return; }
  if (is(/coil of rope/)) { put((x, y, z) => { const r = Math.hypot(x - X, y - Y); return mn(Math.hypot(r - 0.22, z - 0.05) - 0.05, Math.hypot(r - 0.17, z - 0.13) - 0.045); }, STRAW, [X - 0.28, Y - 0.28, 0, X + 0.28, Y + 0.28, 0.2], false, d); return; }
  if (is(/kicked-over stool/)) { put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(b) - 0.035, oct(a, z - 0.17, 0.17)), mx(ab(ab(a) - 0.09) - 0.025, b - 0.36, -b, ab(ab(z - 0.17) - 0.09) - 0.025)); }, WOOD, [X - 0.2, Y - 0.05, 0, X + 0.2, Y + 0.36, 0.36], false, d); return; }
  if (is(/dropped lantern/)) { put((x, y, z) => mx(oct(x - X, y - Y, 0.09), z - 0.24), (x, y, z) => (z > 0.05 && z < 0.18 ? FIRE : IRON), [X - 0.1, Y - 0.1, 0, X + 0.1, Y + 0.1, 0.24], false, d); lantern(X, Y); return; }
  if (is(/rubble/)) return rubble(X, Y, s);
  if (is(/waypoint/)) { marks.push([X, Y]); put((x, y, z) => { const r = Math.hypot(x - X, y - Y); return mn(mx(r - 0.75, z - 0.05), mx(ab(r - 0.62) - 0.07, z - 0.08), mx(ab(r - 0.31) - 0.045, z - 0.07)); }, STONE, [X - 1, Y - 1, 0, X + 1, Y + 1, 0.09], false, d); }
}
/** The drain in the middle of his yard: a round iron grate let into the stones, flat. */
function drain(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, r = Math.hypot(a, b); return mx(mn(ab(r - 0.46) - 0.06, mx(ab((((a / 0.17 + 40.5) % 1) - 0.5) * 0.17) - 0.04, r - 0.46), mx(ab(b) - 0.045, r - 0.46)), z - 0.03); }, IRON, [X - 0.54, Y - 0.54, 0, X + 0.54, Y + 0.54, 0.04], false);
}
export function puddle(x: number, y: number, rx: number, ry: number, s: number): void {
  pools.push({ x, y, rx, ry, s });
  for (let j = Math.floor(y - ry * 1.5); j <= y + ry * 1.5; j++) for (let i = Math.floor(x - rx * 1.5); i <= x + rx * 1.5; i++) if (isFloor(i, j)) sunk[j * A.W + i] = 1;
}
export const skull = (a: number, b: number, z: number): number => mx(mn(mx(ab(a) - 0.085, ab(b) - 0.1, ab(z) - 0.075, (ab(a) + ab(z)) * 0.7071 - 0.09), box(a, b, z, 0, 0.05, -0.075, 0.05, 0.05, 0.04)), -mx(ab(ab(a) - 0.035) - 0.024, 0.05 - b, ab(z + 0.005) - 0.022));
/** A dead man: sitting (0), his back to -y; or standing in a cage (1). */
export function skeleton(a: number, b: number, z: number, up: number): number {
  const q = ab(a), hz = up ? 0.92 : 0.6;
  let d = skull(a, b - (up ? 0.02 : -0.02), z - hz);
  const zc = up ? 0.62 : 0.34;
  d = mn(d, mx(q - 0.13 + ab(z - zc) * 0.2, ab(b + (up ? 0 : 0.08)) - 0.08, ab(z - zc) - 0.15, -mx(ab((((z - zc) / 0.075 + 20) % 1) - 0.5) * 0.075 - 0.014, q - 9)));
  if (up) return mn(d, capsule(q, b, z, [0.06, 0, 0.46], [0.09, 0.03, 0.02], 0.035, 0.03), capsule(q, b, z, [0.15, 0, 0.74], [0.17, 0.05, 0.4], 0.028, 0.025));
  return mn(d, capsule(q, b, z, [0.07, -0.04, 0.12], [0.12, 0.18, 0.26], 0.035, 0.035), capsule(q, b, z, [0.12, 0.18, 0.26], [0.13, 0.36, 0.03], 0.033, 0.03), mn(capsule(q, b, z, [0.15, -0.06, 0.45], [0.2, 0.08, 0.3], 0.028, 0.025), mx(q - 0.1, ab(b + 0.06) - 0.08, z - 0.16)));
}
function block(X: number, Y: number, z0: number, d: number): void {
  put((x, y, z) => mx(oct(x - X, y - Y, 0.3 - mx(0, 0.3 - ab(z - z0 - 0.22)) * 0.08), z - z0 - 0.46 + mx(0, 0.13 - Math.hypot(x - X, (y - Y - 0.18) * 0.9)) * 0.9, z0 - z), WOOD, [X - 0.32, Y - 0.32, z0, X + 0.32, Y + 0.32, z0 + 0.46], true, d + 0.02);
  // (an axe left in it)
  put((x, y, z) => capsule(x, y, z, [X - 0.08, Y - 0.05, z0 + 0.5], [X + 0.12, Y - 0.62, z0 + 1.12], 0.03, 0.035), WOOD, [X - 0.15, Y - 0.7, z0 + 0.4, X + 0.2, Y, z0 + 1.2], true, d + 0.03);
  put((x, y, z) => { const a = x - X + 0.08, b = y - Y + 0.05, c = z - z0 - 0.5; return mx(ab(a) - 0.03 - mx(0, c) * 0.08, ab(b + 0.02) - 0.13 - mx(0, 0.1 - c) * 0.5, ab(c) - 0.15); }, IRON, [X - 0.2, Y - 0.35, z0 + 0.34, X + 0.06, Y + 0.3, z0 + 0.66], true, d + 0.04);
}
/** HIS SCAFFOLD, built into the yard's far corner: its boards from wall to wall, black and oxblood cloth round its two open sides, the steps up at its end. */
function scaffold(x0: number, y0: number): void {
  const [cx, cy, a0, b0] = YARD.scaffold, X = x0 + cx, Y = y0 + cy, P = planks(0.2), d = X + Y - 0.9; // (nobody is ever behind it: he hones ON it, so it lies before nobody)
  put((x, y, z) => mn(mx(ab(x - X) - a0, ab(y - Y) - b0, ab(z - 0.95) - 0.075 + P(y - Y)), mx(ab(x - X - a0 + 0.08) - 0.075, mn(ab(y - Y - b0 + 0.08), ab(y - Y + 0.1)) - 0.075, z - 1.32)), WOOD, [X - a0, Y - b0, 0, X + a0 + 0.02, Y + b0 + 0.02, 1.35], true, d);
  put((x, y, z) => {
    const a = x - X - a0 + 0.04, b = y - Y - b0 + 0.04, u = b > a ? x : y;
    const f = 0.03 * Math.sin(u * 9) + 0.015 * Math.sin(u * 19 + 1);
    return mx(ab(mx(a, b) - f) - 0.03, z - 0.9, 0.12 + 0.16 * ab(Math.sin(u * 1.9)) - z) * 0.75;
  }, CLOTH, [X - a0, Y - b0, 0.1, X + a0 + 0.06, Y + b0 + 0.06, 0.9], true, d + 0.02);
  for (let i = 0; i < 5; i++) put((x, y, z) => mx(ab(x - X) - 0.62, ab(y - Y - b0 - 0.1 - i * 0.18) - 0.095, z - 0.86 + i * 0.17), WOOD, [X - 0.62, Y + b0, 0, X + 0.62, Y + b0 + 0.95, 0.88], true, d + 1);
  block(X + 0.05, Y - 0.35, 1.02, d + 0.1);
}
/** THE PRISONERS' CART: a cage of wood on two high wheels, its shafts on the ground. */
function tumbril(X: number, Y: number, d: number): void {
  put((x, y, z) => { const u = x - X, w = y - Y, t = z - 0.62 - u * 0.1; return mn(mx(ab(u) - 1.05, ab(w) - 0.5, ab(t) - 0.05), mx(ab(ab(u) - 1.0) - 0.05, ab(ab(w) - 0.46) - 0.05, t - 1.2, -t), mx(ab(u) - 1.06, ab(w) - 0.52, ab(t - 1.2) - 0.05, 0.42 - ab(w)), mx(ab(ab(u) - 1.0) - 0.05, ab(w) - 0.5, ab(t - 1.2) - 0.05), mx(ab((((u + 1.05) / 0.3 + 20) % 1) - 0.5) * 0.3 - 0.028, ab(ab(w) - 0.47) - 0.028, ab(u) - 1, t - 1.2, -t), mx(ab(ab(w) - 0.3) - 0.04, u + 1, -2.0 - u, ab(z - 0.3 - (u + 2) * 0.22) - 0.05)); }, WOOD, [X - 2, Y - 0.55, 0, X + 1.1, Y + 0.55, 2.0], true, d);
  for (const s of [-1, 1]) put((x, y, z) => wheel(x - X - 0.15, y - Y - s * 0.62, z - 0.56, 0.56), WOOD, [X - 0.42, Y + s * 0.62 - 0.1, 0, X + 0.72, Y + s * 0.62 + 0.1, 1.13], true, d + s * 0.4);
  put((x, y, z) => skeleton(x - X - 0.55, y - Y - 0.02, z - 0.74, 0), BONE, [X + 0.25, Y - 0.35, 0.72, X + 0.85, Y + 0.45, 1.45], true, d + 0.05);
}
/** THE FAR WALL HE RUNS ALONG, and before it, from end to end of what the scaffold leaves of it, THE GREAT GALLOWS. The wall is piers and a coping, and
 *  the moon comes in between them: broad patches of it, no bars, so that the ground he fights on stays plain. */
function farWall(r: { x: number; y: number; w: number; h: number }): void {
  const X0 = r.x - 0.5;
  for (let c = r.y + 1.2; c < r.y + r.h - 0.6; c += 2.05) A.carve((x, y, z) => mx(ab(y - c) - 0.66, ab(x - X0) - 0.8, 0.5 - z, z > 1.2 ? Math.hypot((y - c) / 0.66, (z - 1.2) / 0.42) * 0.42 - 0.42 : -1), [X0 - 0.7, c - 0.68, 0.5, X0 + 0.7, c + 0.68, 1.64]);
  // (the coping, standing out a hand on both sides)
  put((x, y, z) => mx(ab(x - X0) - 0.58, ab(y - r.y - r.h / 2) - r.h / 2, ab(z - WEST + 0.07) - 0.075), STONE, [X0 - 0.6, r.y, WEST - 0.15, X0 + 0.6, r.y + r.h, WEST + 0.01], true, X0 + r.y + 0.1);
}
/** Where the pieces of his great gallows stand in the order of what stands (headsman_fight_fx.gd takes them away by these as it falls): its two posts, its beam. */
const gallowsAt = (r: { x: number; y: number }): number[] => { const [x, y, half] = YARD.gallows, X = r.x + x, Y = r.y + y; return [X + Y - half + 0.137, X + Y + half + 0.137, X + Y - half - 0.263]; };
function greatGallows(r: { x: number; y: number; w: number; h: number }, stands = true): void {
  const [x0, y0, half, high] = YARD.gallows, X = r.x + x0, Y = r.y + y0, D = gallowsAt(r), t = 0.18;
  if (stands) {
    [-1, 1].forEach((e, i) => put((x, y, z) => { const a = x - X, b = y - Y - e * half; return mn(mx(ab(a) - t, ab(b) - t, z - high), mx(ab(a) - t - 0.09, ab(b) - t - 0.09, z - 0.2), mx(ab(a) - t - 0.03, ab(b) - t - 0.03, ab(z - 1.05) - 0.07)); }, (_x, _y, z) => (ab(z - 1.05) < 0.075 ? IRON : WOOD), [X - 0.3, Y + e * half - 0.3, 0, X + 0.3, Y + e * half + 0.3, high], true, D[i]));
    put((x, y, z) => { const a = ab(y - Y), b = (a - half + 1.1) * 0.7071 - (z - high) * 0.7071; return mn(mx(ab(x - X) - t, a - half - 0.62, ab(z - high - 0.03) - 0.18), mx(ab(b) - 0.1, ab(x - X) - 0.1, half - 1.15 - a, a - half, z - high, high - 1.15 - z)); }, WOOD, [X - 0.25, Y - half - 0.65, high - 1.2, X + 0.25, Y + half + 0.65, high + 0.3], true, D[2]);
  }
  hung = YARD.ropes.map((q, i) => [X, Y + q, high - 0.12, 1.15 + 0.2 * ((i * 2) % 3) * 0.5]);
}
/** An opening through a wall along y, one tile thick, its middle at X: an arch, with bars in it. */
function arcade(X: number, c: number, half: number, z0: number, spring: number): void {
  A.carve((x, y, z) => mx(ab(y - c) - half, ab(x - X) - 0.8, z0 - z, z > spring ? Math.hypot(y - c, z - spring) - half : -1), [X - 0.7, c - half - 0.02, z0, X + 0.7, c + half + 0.02, spring + half]);
  put((x, y, z) => mn(mx(oct((((y - c) / 0.312 + 40.5) % 1) * 0.312 - 0.156, x - X, 0.026), ab(y - c) - half), mx(oct(x - X, z - spring + 0.1, 0.028), ab(y - c) - half)), IRON, [X - 0.06, c - half, z0, X + 0.06, c + half, spring + half], !A.isTall(Math.floor(X), Math.floor(c)), Math.floor(X) + Math.floor(c) + 1.02);
}
/** THE GATE HE COMES IN BY, in the yard's far wall along x: two drums of stone, a portcullis, a great axe over it. */
const SPRING = 1.45;
export function gate(g: { a: number; plane: number }): void {
  const c = g.a + 1.5, Y = g.plane, r = 1.5, hole: F3 = (x, y, z) => mx(ab(x - c) - r, z > SPRING ? Math.hypot(x - c, z - SPRING) - r : -1);
  for (const s of [-1, 1]) {
    const X = c + s * (r + 0.95);
    put((x, y, z) => { const a = x - X, b = y - Y + 0.45; return mn(mx(oct(a, b, 0.85), z - 4.1), mx(oct(a, b, 1.0 - z * 0.25), z - 0.6), mx(oct(a, b, 0.98 - mx(0, 4.0 - z) * 0.5), ab(z - 3.85) - 0.27), mx(oct(a, b, 0.92), ab(z - 2.1) - 0.08)); }, STONE, [X - 1, Y - 1.45, 0, X + 1, Y + 0.55, 4.12], false);
    for (let i = 0; i < 8; i++) { const an = (i * Math.PI) / 4, cx = X + Math.cos(an) * 0.84, cy = Y - 0.45 + Math.sin(an) * 0.84; put((x, y, z) => mx(ab(x - cx) - 0.15, ab(y - cy) - 0.15, z - 4.5), STONE, [cx - 0.15, cy - 0.15, 4, cx + 0.15, cy + 0.15, 4.5], false); }
  }
  put((x, y, z) => mx(ab(x - c) - r - 0.3, ab(y - Y + 0.5) - 0.6, z - 4.0, -hole(x, y, z)), STONE, [c - 1.8, Y - 1.1, 0, c + 1.8, Y + 0.1, 4.0], false);
  put((x, y, z) => mx(ab(Math.hypot(x - c, z > SPRING ? z - SPRING : 0) - r - 0.02) - 0.1, ab(y - Y) - 0.15), IRON, [c - 1.75, Y - 0.2, 0, c + 1.75, Y + 0.18, 3.2], false);
  // (the axe, its blade down over whoever goes in)
  put((x, y, z) => mx(ab(x - c) - 1.25, ab(z - 3.55) - 0.05, ab(y - Y - 0.22) - 0.045), WOOD, [c - 1.25, Y + 0.14, 3.48, c + 1.25, Y + 0.28, 3.62], false);
  put((x, y, z) => { const k = 0.76, u = (x - c - 0.6) / k, v = (3.55 - z) / k; return mx(ab(u) - 0.3 - mx(0, v) * 0.45, v - 0.82 + u * u * 0.5, -0.2 - v, ab(y - Y - 0.23) / k - 0.09 + mx(0, v) * 0.08) * k; }, IRON, [c + 0.05, Y + 0.12, 2.85, c + 1.2, Y + 0.33, 3.75], false);
}
/** THE WAY IN from the tomb below: an arch in the wall, the steps going down in it, light coming up them. */
export function arch(X: number, Y: number, face: 'x' | 'y'): void {
  const [p, c] = face === 'y' ? [Y, X] : [X, Y], V = uw(face, p), r = 1.0;
  A.carve(V((u, w, z) => mx(ab(u - c) - r, -w - 1.9, z > 1.35 ? Math.hypot(u - c, z - 1.35) - r : -1)), ubox(face, p, c - r, -2, 0, c + r, 0.3, 2.4));
  put(V((u, w, z) => mx(ab(Math.hypot(u - c, z > 1.35 ? z - 1.35 : 0) - r - 0.11) - 0.12, w - 0.2, -w - 0.2)), STONE, ubox(face, p, c - r - 0.25, 0, 0, c + r + 0.25, 0.2, 2.6), false);
  put(V((u, w, z) => mx(ab(u - c) - r, z - 0.02 - mx(0, Math.floor(-w / 0.19)) * 0.137, w, -w - 1.9) * 0.7), STONE, ubox(face, p, c - r, -1.9, 0, c + r, 0, 1.5), false);
  A.lamp(face === 'y' ? c : p - 0.6, face === 'y' ? p - 0.6 : c, 1.7, 3.6, 1.1, { dark: true });
}

// --- what a dot is made of ---
let f1 = 0, f2 = 0, cx = 0, cy = 0, ci = 0;
/** Which cobble: laid in rows, no two alike. */
function cobble(x: number, y: number, k: number): void {
  const X = x / k, Y = y / k, J = Math.floor(Y);
  f1 = 9; f2 = 9;
  for (let b = -1; b <= 1; b++) {
    const j = J + b, off = (j & 1) * 0.5, I = Math.floor(X - off);
    for (let a = -1; a <= 1; a++) {
      const i = I + a, px = i + off + 0.5 + (h2(i, j, 91) - 0.5) * 0.46, py = j + 0.5 + (h2(i, j, 92) - 0.5) * 0.34;
      const d = mx(ab(X - px) * 0.94, ab(Y - py) * 1.06, (ab(X - px) + ab(Y - py)) * 0.72);
      if (d < f1) { f2 = f1; f1 = d; cx = px; cy = py; ci = h2(i, j, 93); } else if (d < f2) f2 = d;
    }
  }
}
const DULL = -1.9; // (old bones)
const CS = 0.26; // (a cobble)
/** (the slates of the yards' roofs lie a tone higher in their colours than those of the row's inside) */
let lifted = 0;
/** One stone in eight differs by a tone; the rest are nearly alike. */
export const toned = (r: number): number => (r > 0.9375 ? 0.9 : r < 0.0625 ? -0.9 : (r - 0.5) * 0.35);
/** THE GROUND HE FIGHTS ON: the same cobbles, but dry and even, their joints quiet; old rust-dark stains, few and flat, one great one round the drain. */
const DRIED = [[5.0, 4.6, 1.3, 0.8], [12.3, 7.4, 1.5, 0.9], [7.4, 13.8, 1.2, 0.85], [4.6, 14.9, 0.8, 0.6]];
const SCARS = [[4.2, 7.3, 0.5, 0.62], [5.0, 10.6, -0.7, 0.5], [10.7, 5.2, 1.1, 0.66], [12.9, 10.7, 0.2, 0.58], [9.1, 12.2, -0.35, 0.7], [6.6, 5.9, 1.9, 0.45], [13.2, 14.6, 0.9, 0.5], [3.4, 13.1, 0.3, 0.42]];
function hisGround(px: number, py: number): void {
  const [x0, y0] = bossAt!, u = px - x0, v0 = py - y0;
  cobble(px, py, CS);
  const gap = f2 - f1, s = (-(px / CS - cx) * 0.9 + (py / CS - cy) * 0.43) / 0.4;
  let v = toned(ci) * 0.7 + (ci > 0.42 && ci < 0.6 ? -0.45 : 0) + (noise(px * 0.22, py * 0.22, 2) - 0.5) * 0.7 - 0.25; // (his yard a step brighter than the others: he is dark, and must be seen in half a second)
  // (each stone a low dome with a joint round it: in the light and under a cloud one sees the same stones)
  if (gap < 0.12) v -= (ci * 7) % 1 < 0.25 ? 0.75 : 1.3; else if (s > 0.7) v += 0.5; else if (s < -0.62) v -= 0.35;
  // (cracked ones, one in fourteen)
  if ((ci * 13) % 1 < 0.07 && gap >= 0.12) { const g = ab((px / CS - cx) * Math.cos(ci * 90) + (py / CS - cy) * Math.sin(ci * 90) + 0.12 * Math.sin((px + py) * 26)); if (g < 0.09) v -= 1.0; }
  // (where water stands longest: the stones a breath darker)
  for (const [x, y, rx, ry] of DRIED) {
    if (ab(u - x) > rx * 1.6 || ab(v0 - y) > ry * 1.6) continue;
    const q = Math.hypot((u - x) / rx, (v0 - y) / ry) + (noise(px * 1.2, py * 1.2, 36) - 0.5) * 0.55;
    if (q < 0.9) v -= 0.4;
  }
  // (his axe has been here before: old cuts, each one straight slit across three or four stones, its lips broken pale, dirt long since in it)
  for (const [x, y, a, l] of SCARS) {
    const c = Math.cos(a), k = Math.sin(a), p = (u - x) * c + (v0 - y) * k, q = -(u - x) * k + (v0 - y) * c;
    if (ab(p) > l) continue;
    const e = q > 0 ? 1 : -1, bite = Math.floor(p / 0.08 + e * 0.3), w = 0.058 * Math.sqrt(1 - (p / l) ** 2) + (h2(bite, e + 3, 62) - 0.5) * 0.016;
    if (ab(q) < w) { S.v = -4.1; return; }
    if (ab(q) < w + 0.045 * h2(bite, e + 3, 63)) v += 0.9;
  }
  S.v = v;
  // OLD BLOOD, gone to rust: it has stayed in the joints and round the stones' feet; their tops are worn clean. It thins out stone by stone; no edge of its own.
  const [dx, dy] = YARD.drain;
  for (const [x, y, rx, ry] of [[dx - 0.2, dy + 0.3, 1.45, 1.0], [2.0, 11.4, 0.6, 1.25], [11.6, 13.2, 0.85, 0.55]]) {
    if (ab(u - x) > rx * 1.5 || ab(v0 - y) > ry * 1.5) continue;
    const q = Math.hypot((cx * CS - x0 - x) / rx, (cy * CS - y0 - y) / ry) + (ci - 0.5) * 0.7 + (noise(px * 1.3, py * 1.3, 33) - 0.5) * 0.5;
    if (q > 1) continue;
    if (noise(px * 5, py * 5, 35) > 0.36 + 0.3 * q && gap < 0.13 + 0.2 * (1 - q)) { S.m = WOOD; S.v = v - 2.9 - (gap < 0.1 ? 0.6 : 0); return; }
    if (q < 0.7) { S.v = v - 0.45; return; }
  }
}
function floorSkin(px: number, py: number, i: number, j: number): void {
    const tile = j * A.W + i;
    S.m = COBBLE;
    if (bossAt && px > bossAt[0] && px < bossAt[2] && py > bossAt[1] && py < bossAt[3]) return hisGround(px, py);
    let rut = 9;
    for (const l of lcell[tile] ?? []) {
      const ux = l[2] - l[0], uy = l[3] - l[1], n = Math.hypot(ux, uy), t = ((px - l[0]) * ux + (py - l[1]) * uy) / n;
      if (t < -0.05 || t > n + 0.05) continue;
      rut = mn(rut, ab(ab(((px - l[0]) * uy - (py - l[1]) * ux) / n) - 0.55));
    }
    // (as large as today's: a quarter of a tile. So many joints are quiet, one dot wide; for some stones they go out)
    cobble(px, py, CS);
    const gap = f2 - f1, big = noise(px * 0.32, py * 0.32, 2);
    let v = toned(ci) * 0.75 + (big - 0.5) * 1.0 - 0.9;
    // (each is a low dome: its side to the moon lit, its far side in its own shade)
    const s = (-(px / CS - cx) * 0.9 + (py / CS - cy) * 0.43) / 0.4;
    if (gap < 0.11) v -= (ci * 7) % 1 < 0.25 ? 0.55 : 1.1;
    else v += s > 0.72 ? 0.5 : s < -0.6 ? -0.3 : 0;
    if (gap < 0.1 && noise(px * 0.8, py * 0.8, 8) > 0.76) { S.m = MOSS; v += 0.1; }
    const wet = noise(px * 0.27 + 9, py * 0.27, 12) + (rut < 0.3 ? 0.18 : 0);
    if (wet > 0.56 && gap >= 0.1) { v -= 0.2; if (s > 0.72) v += 0.5; } // (no gloss: it tore the light along whole stones)
    if (rut < 0.17) { v -= 0.7; if (noise(px * 1.3, py * 1.3, 15) > 0.55) (S.gloss = 1), (v += 0.3); } else if (rut < 0.25) v += 0.35;
    S.v = v;
    if (sunk[tile]) {
      // (WHERE WATER STANDS: the stones wet, seen through it; two or three long quiet glints. The moon and the stars lay in it once: a hole down into the sky)
      const k = inPool(px, py);
      if (k < 1) { S.m = COBBLE; S.v = toned(ci) * 0.5 - 1.55 - (gap < 0.11 ? 0.5 : 0) + (noise((px - py) * 0.8, (px + py) * 4.5, 51) > 0.74 ? 1.0 : 0); } else if (k < 1.1) S.v -= 0.4;
    }
}
/** How far in the water of a puddle a place is: under 1. */
function inPool(px: number, py: number): number {
  let k = 9;
  for (const p of pools) if (ab(px - p.x) < 4 && ab(py - p.y) < 4) k = mn(k, Math.hypot((px - p.x) / p.rx, (py - p.y) / p.ry) + (noise(px * 1.1, py * 1.1, p.s) - 0.5) * 0.5);
  return k;
}
export function stoneSkin(px: number, py: number, pz: number, flat: number, nx: number, ny: number, nz: number, what: number): void {
  const up = nz > 0.75, q = S;
  if ((what === 2 && nz > 0.5 && roofed[Math.floor(py) * A.W + Math.floor(px)] && pz > 1.75) || (S.m === SLATE && nz > 0.3)) {
    // SLATES, course by course, down the way the roof falls
    q.m = SLATE;
    const u = ab(nx) > ab(ny) ? py : px, r = (pz - 1.7) / 0.09, c = Math.floor(r), w = u / 0.24 + (c & 1) * 0.5 + h2(c, 4) * 0.2, b = Math.floor(w);
    const s = h2(b, c, 41);
    q.v = toned(s) * 0.8 - 2.4 + lifted;
    if (r - c < 0.3) q.v -= 0.85; else if (r - c > 0.8) q.v += 0.25;
    if (w - b < 0.14) q.v -= 0.6;
    if (s > 0.985) q.v -= 1.2;
    // (each tile of a wall is a body of its own, and its unseen edge would shine through the roof as a line)
    if (what === 2) { const e = mn(ab(px - Math.round(px)), ab(py - Math.round(py))); q.v -= 1.3 * mx(0, 0.88 - e / 0.045); }
    if (noise(px * 0.7, py * 0.7, 42) * 0.6 + noise(px * 2.6, py * 2.6, 43) * 0.4 > 0.74) { q.m = MOSS; q.v -= 0.1; }
    q.gloss = 0.5;
    return;
  }
  if (what === 3 && ab(nz) < 0.3) flat = ab(nx) > 0.9 ? py : ab(ny) > 0.9 ? px : ab(nx) > 0.5 && ab(ny) > 0.5 ? (nx * ny > 0 ? (px - py) * 0.7071 : (px + py) * 0.7071) : NaN;
  if (what === 1 || q.m === STONE) {
    q.m = STONE;
    let v = 0;
    if (pz < -0.9 && what === 1) {
      // raw rock under the prison: broken facets
      const g = Number.isNaN(flat) ? px + py : flat, a = Math.floor(g * 1.3 + noise(g * 0.5, pz * 0.5, 51) * 2), b = Math.floor(pz * 1.2 + noise(g * 0.6, 7, 52) * 2 + (a & 1) * 0.5);
      q.v = (h2(a, b, 53) - 0.5) * 2 + (noise(g * 2.2, pz * 2.2, 54) - 0.5) * 0.8;
      return;
    }
    if (!Number.isNaN(flat)) {
      const ch = pz < 0 ? 0.34 : 0.275, c = Math.floor(pz / ch), len = (pz < 0 ? 0.7 : 0.56) + 0.34 * h2(c, 3, 11), w = flat / len + h2(c, 5, 12), b = Math.floor(w), fu = (w - b) * len, fv = pz - c * ch, s = h2(b, c, 13);
      v += toned(s);
      const j = 0.016 + 0.035 * mx(0, noise(flat * 3, pz * 3, 14) - 0.66) * 3;
      if (mn(fu, len - fu, fv, ch - fv) < j) v -= h2(b, c, 15) < 0.3 ? 0.6 : 1.0;
      else if (ch - fv < j + 0.028) v += 0.55;
      else if (fv < j + 0.022) v -= 0.3;
      const st = noise(flat * 2.6, 3.3, 16) * 0.75 + noise(flat * 8, pz * 0.4, 17) * 0.25;
      if (st > 0.66) { v -= 0.55; q.gloss = 0.4; if (pz < 0.4 + st * 0.5 && noise(flat * 5, pz * 5, 18) > 0.6) (q.m = MOSS), (v += 0.6); }
    } else if (up) {
      // the wall-walk, and the heads of things: worn flags
      const g = h2(Math.floor(px * 2), Math.floor(py * 2), 21), a = (px * 2) % 1, b = (py * 2) % 1;
      v += toned(g) * 0.8 + 0.1;
      if (mn(a, b, 1 - a, 1 - b) < 0.045) v -= 0.75;
      if (noise(px * 1.1, py * 1.1, 22) + (noise(px * 7, py * 7, 26) - 0.5) * 0.5 > 0.88) { q.m = MOSS; v += 0.2; }
    } else v += (noise(px * 5 + pz * 3, py * 5 - pz * 4, 19) - 0.5) * 0.7 + 0.15;
    q.v = v;
    return;
  }
  q.gloss = 0.6;
}
export function otherSkin(m: number, px: number, py: number, pz: number): void {
  const q = S;
  // (his scaffold's boards, trodden grey: a little darker than other wood)
  if (q.m === WOOD) { q.v = (noise((px - py) * 13 + noise(pz * 2, px, 27) * 3, pz * 2.2 + (px + py) * 1.6, 23) - 0.5) * 1.9 + 0.1 - (board && ab(px - board[0]) < 1.1 && py > board[1] - 2.1 && py < board[1] + 3 && pz < 1.34 ? 0.5 : 0); return; }
  if (q.m === IRON && bossAt && pz < 0.05 && px > bossAt[0] + 2 && px < bossAt[2] - 2 && py > bossAt[1] + 2) { q.v = -2.4; return; } // (the drain: old iron, trodden flat)
  if (q.m === CLOTH) { q.v = (noise(px * 4 + py * 4, pz * 2.2, 25) - 0.5) * 1.1; return; }
  if (q.m === FIRE) { q.v = 4.6; return; }
  if (q.m === BONE) { q.v = DULL + 1; return; }
  if (q.m === STRAW) { q.v = (ab((((px + py + pz) * 9 + 90) % 1) - 0.5) - 0.25) * 2.4; return; }
  q.gloss = 0.6;
}
/** THE MOON OVER HIS YARD stands higher than over the rest of the grounds: what his far wall and his gallows throw lies along that wall, within three tiles of
 *  it, and the middle where he is fought is clean moonlit stone. (yard_anew.gd HIS_FALL is the same for who walks there.) */
const HIS_FALL: [number, number] = [0.46, -0.218];
/** THE CASTLE'S ROCK: large flat faces, each leaning its own way; it stands out from under the walls, a shelf of it carries each buttress. (u: along the edge) */
const face = (u: number, z: number, w: number, h: number, s: number): number => {
  // (three-cornered faces, their corners set out of line)
  const v = u / w + (z / h) * 0.37 + h2(s, 1, 57), t = z / h + u * 0.09, i = Math.floor(v), j = Math.floor(t), f = v - i, g = t - j, k = (a: number, b: number): number => h2(i + a, j + b, s);
  if (h2(i, j, s + 1) < 0.5) return f + g < 1 ? k(0, 0) + (k(1, 0) - k(0, 0)) * f + (k(0, 1) - k(0, 0)) * g : k(1, 1) + (k(0, 1) - k(1, 1)) * (1 - f) + (k(1, 0) - k(1, 1)) * (1 - g);
  return f > g ? k(0, 0) + (k(1, 0) - k(0, 0)) * f + (k(1, 1) - k(1, 0)) * g : k(0, 0) + (k(1, 1) - k(0, 1)) * f + (k(0, 1) - k(0, 0)) * g;
};
/** WHAT ANY SCREEN CAN SHOW: a map, 32 dots to a spot, of all that lies within a wide screen (and a hand more) about a tile he can stand on; about his yard, where the picture is drawn back, more.
 *  The rest of the rock, far down under the front, is not baked. */
let shown: { x: number; y: number; w: number; on: Uint8Array } | null = null;
export const seenAt = (X: number, Y: number): boolean => !shown || shown.on[Math.floor((Y - shown.y) / 32) * shown.w + Math.floor((X - shown.x) / 32)] === 1;
function showable(): void {
  const { W, H } = A, x = -H * 32 - 1024, y = -1024, w = Math.ceil(((W + H) * 32 + 2048) / 32), h = Math.ceil(((W + H) * 16 + 3072) / 32), on = new Uint8Array(w * h);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (isFloor(i, j)) {
    const b = his && i >= his.x && i < his.x + his.w && j >= his.y && j < his.y + his.h, a = b ? 960 : 720, e = b ? 600 : 400, X = (i - j) * 32 - x, Y = (i + j + 1) * 16 - y;
    for (let q = Math.floor((Y - e) / 32); q <= (Y + e) / 32; q++) on.fill(1, q * w + Math.floor((X - a) / 32), q * w + Math.floor((X + a) / 32) + 1);
  }
  shown = { x, y, w, on };
}
const crag = (x: number, y: number, z: number): number => {
  if (z > -0.9) return 0;
  const u = x - y, t = mn(1, (-z - 0.9) / 1.6);
  return mx(0, mn(1.1, t * (0.47 + 0.55 * face(u, z, 1.9, 3.3, 58)) + mn(0.08, -z * 0.008)));
};
/** (deep down no face throws a shade on the next: small dark notches in it looked like arrow heads) */
/** (its tones, in the mist's own row, which nothing else needs then: the moon on its left faces, the lower the bluer and the calmer; its right faces dark) */
const rockTone = (x: number, y: number, z: number, nx: number, lit: boolean): number => {
  if (z > -0.95) return 9;
  const e = 0.09, su = (crag(x + e, y - e, z) - crag(x - e, y + e, z)) / (4 * e), sz = (crag(x, y, z + e) - crag(x, y, z - e)) / (2 * e), left = nx <= 0.5, deep = mn(1, (-z - 0.9) / 7);
  const f = left ? 0.95 + 3.7 * su - 1.75 * sz : 0.3 - 2.1 * su - 1.5 * sz;
  if (!left) return mx(0, mn(2, Math.round(0.5 + f * 1.1 - deep * 0.3)));
  return mx(z < -7 ? 2 : z < -2.7 ? 3 : 0, mn(5, Math.round(lit || z < -2.7 ? (2.45 + 2.1 * f) * (1 - 0.42 * deep) : 1.0 + 0.8 * f)));
};
/** WHERE THE MOON LIES ON THE GROUND. For the ground a wall is closed up to the heads of its battlements: nothing falls through between them, and a shadow's edge is one
 *  straight line over the stones. What is not at least two tiles wide and two long is no light at all: no slivers, no scraps. (GR spots to a tile) */
const GR = 16, WIDE = 2 * GR;
let towers: number[][] = [], moon = new Uint8Array(0);
function moonlight(): void {
  const { W, H } = A, w = W * GR, h = H * GR, shut = new Float32Array(W * H), on = new Uint8Array(w * h);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const z = A.wallHeight(i, j); if (z > 0) shut[j * W + i] = mx(z + 0.42, roof[(j * HM + 2) * W * HM + i * HM + 2]); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (isFloor(i, j)) for (let q = 0; q < GR; q++) for (let p = 0; p < GR; p++) {
    const x = i + (p + 0.5) / GR, y = j + (q + 0.5) / GR, [ax, ay] = SKIN.aim!(x, y) ?? [1.9, -0.9]; // (toward it: to the left, and to the front)
    let I = i, J = j, tx = (x - i) / ax, ty = (j + 1 - y) / -ay, free = true;
    while (free) {
      const t = mn(tx, ty);
      if (tx < ty) (I--), (tx += 1 / ax); else (J++), (ty -= 1 / ay);
      if (t > 7 || I < 0 || J >= H) break;
      if (shut[J * W + I] > t) free = false;
    }
    if (free) for (const [X, Y, r, z] of towers) {
      const l = Math.hypot(ax, ay), ux = X - x, uy = Y - y, a = (-ux * ax - uy * ay) / l, b = ab(ux * ay - uy * ax) / l;
      if (a > 0 && b < r && (a - r) / l < z) { free = false; break; } // (its end straight too)
    }
    if (free) on[(j * GR + q) * w + i * GR + p] = 1;
  }
  // (opened by a square two tiles wide: first what has room for one, then all that such squares cover)
  const run = (a: Uint8Array, all: boolean): Uint8Array => {
    const o = new Uint8Array(w * h), T = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) { n += a[y * w + x] - (x >= WIDE ? a[y * w + x - WIDE] : 0); T[y * w + x] = all ? (n === WIDE ? 1 : 0) : n > 0 ? 1 : 0; } }
    for (let x = 0; x < w; x++) { let n = 0; for (let y = 0; y < h; y++) { n += T[y * w + x] - (y >= WIDE ? T[(y - WIDE) * w + x] : 0); o[y * w + x] = all ? (n === WIDE ? 1 : 0) : n > 0 ? 1 : 0; } }
    return o;
  };
  const has = run(on, true), back = new Uint8Array(w * h);
  for (let c = 0; c < w * h; c++) back[c] = has[w * h - 1 - c]; // (the squares hang off their far corner: turned about, they cover what they stood on)
  const cover = run(back, false);
  moon = new Uint8Array(w * h);
  for (let c = 0; c < w * h; c++) moon[c] = cover[w * h - 1 - c];
}
/** How much of it lies there: its rim is one step of its own, a few dots wide. */
function moonAt(x: number, y: number): number {
  const w = A.W * GR, i = Math.floor(x * GR), j = Math.floor(y * GR), c = j * w + i;
  if (!moon[c]) return 0;
  // (a wall beside it is no edge of the light)
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!moon[c + b * w + a] && isFloor(Math.floor((i + a) / GR), Math.floor((j + b) / GR))) return 0.55;
  return 1;
}
const SKIN: Skin = {
  ground: { at: moonAt, add: 3.0, shade: 0.8 }, mirrors: (x, y) => inPool(x, y) < 1,
  aim: (x, y) => (his && x > his.x - 1.1 && x < his.x + his.w + 1.1 && y > his.y - 0.12 && y < his.y + his.h + 1.1 ? HIS_FALL : null),
  well: (v, z) => v * 0.8 + 0.7 + z * 1.7,
  water: WATER, mist: MIST, floor: floorSkin, stone: stoneSkin, worked: [STONE, STONE, SLATE], other: otherSkin, ripple: () => 0, sky: () => 2, head: top,
  crag, foot: (_k, x, y, z, nx, lit) => rockTone(x, y, z, nx, !!lit),
};
export const TORCH: RGB[] = [[40, 18, 40], [68, 28, 44], [102, 42, 44], [140, 62, 46], [178, 90, 52], [212, 124, 64], [236, 164, 88], [250, 204, 128], [255, 238, 184]];
/** The morning: the sun stands where the moon stood, low; the shade lifts and turns blue grey, what the moon lit goes gold. */
export function day(c: RGB, i: number, m: number): RGB {
  const g = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2, sun = mx(0, (i - 4) / 4);
  if (m === MIST) return [c[0] * 0.7 + 96, c[1] * 0.7 + 92, c[2] * 0.55 + 92];
  if (m === FIRE) return c;
  const shade: RGB = [g * 0.55 + c[0] * 0.46 + 24, g * 0.54 + c[1] * 0.38 + 22, g * 0.52 + c[2] * 0.5 + 34], gold: RGB = [mn(255, g * 0.62 + c[0] * 0.55 + 22), mn(255, g * 0.52 + c[1] * 0.38 + 8), mn(255, g * 0.36 + c[2] * 0.3 + 4)];
  return [0, 1, 2].map((q) => mn(255, shade[q] * (1 - sun) + gold[q] * sun)) as RGB;
}
/** THE CELL ROW'S INSIDE KEEPS ITS OWN COLOURS, blue in the lantern's dark: what the yards have changed of these lies beside theirs (row_anew.gd `_first`). */
const ROWS_OWN: Record<number, RGB[]> = {
  [COBBLE]: [[17, 20, 44], [22, 31, 60], [29, 44, 76], [40, 62, 96], [56, 82, 114], [78, 104, 130], [112, 134, 148], [164, 176, 168], [236, 234, 204]],
  [SLATE]: [[15, 21, 44], [18, 33, 62], [24, 50, 80], [35, 71, 98], [48, 88, 114], [68, 108, 128], [98, 132, 142], [146, 168, 160], [222, 224, 198]],
  [MIST]: [[22, 28, 60], [27, 36, 72], [34, 46, 85], [43, 58, 99], [54, 72, 113], [68, 88, 126], [88, 107, 140], [114, 130, 154], [152, 162, 172]],
};
export const rowTones = (): { at: number; night: RGB[]; day: RGB[] }[] => {
  A.colours(stuffs().map((s, m) => (ROWS_OWN[m] ? { ...s, tones: ROWS_OWN[m] } : s)), TORCH, day);
  return Object.keys(ROWS_OWN).map(Number).map((m) => { const at = A.rowOf(m), n = stuffs()[m].warm ? 27 : 9; return { at, night: A.NIGHT.slice(at, at + n), day: A.DAY.slice(at, at + n) }; });
};
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, warm: ![MOSS, WATER, FIRE, MIST].includes(m), steady: m === FIRE || m === MIST }));

// --- what moves ---
/** A door of oak and iron in a wall, so far open (0 to 1): it turns on its hinge into the wall's own thickness. */
function leaf(alongX: boolean, X: number, Y: number, open: number, sealed: boolean): Put[] {
  const an = (open * Math.PI) / 2 * 0.94, c = Math.cos(an), s = Math.sin(an), hx = alongX ? X - 0.5 : X, hy = alongX ? Y : Y + 0.5;
  const f = (a: number, b: number, z: number): number => { // (a along the leaf from its hinge, b across it)
    const bands = mx(ab(a - 0.5) - 0.49, ab(b) - 0.075, mn(ab(z - 0.25), ab(z - 0.78), ab(z - 1.3)) - 0.04);
    return mn(mx(ab(a - 0.5) - 0.49, ab(b) - 0.055 + planks(0.16)(a), z - 1.52), bands, mx(ab(Math.hypot(a - 0.82, z - 0.72) - 0.065) - 0.02, ab(b) - 0.1), sealed ? mx(ab(ab((a - 0.5) * 0.6) - ab(z - 0.76) * 0.42) - 0.036, ab(b) - 0.095, ab(z - 0.76) - 0.48) : 9);
  };
  const to = (x: number, y: number): [number, number] => { const p = alongX ? x - hx : -(y - hy), q = alongX ? y - hy : x - hx; return [p * c - q * s, p * s + q * c]; };
  const m = (x: number, y: number, z: number): number => { const [a, b] = to(x, y); return mn(ab(z - 0.25), ab(z - 0.78), ab(z - 1.3)) < 0.041 || ab(b) > 0.065 || Math.hypot(a - 0.82, z - 0.72) < 0.095 ? IRON : WOOD; };
  return [{ f: (x, y, z) => { const [a, b] = to(x, y); return f(a, b, z); }, m, stand: true, d: X + Y + 0.1, box: [X - 1.1, Y - 1.1, 0, X + 1.1, Y + 1.1, 1.56] }];
}
/** The wall over a door, and its two posts. */
function doorway(alongX: boolean, X: number, Y: number): void {
  const g = (a: number, b: number, z: number): number => mn(mx(ab(a) - 0.68, ab(b) - 0.54, ab(z - 1.72) - 0.17), mx(ab(ab(a) - 0.59) - 0.09, ab(b) - 0.54, z - 1.7), mx(ab(a) - 0.72, ab(b) - 0.38, z - 2.2 + ab(a) * 0.35, 1.86 - z));
  put((x, y, z) => (alongX ? g(x - X, y - Y, z) : g(y - Y, x - X, z)), STONE, alongX ? [X - 0.72, Y - 0.54, 0, X + 0.72, Y + 0.54, 2.2] : [X - 0.54, Y - 0.72, 0, X + 0.54, Y + 0.72, 2.2], true, X + Y + 0.45);
}
function bars(c: number, Y: number, up: number): Put[] {
  const r = 1.5;
  return [{ f: (x, y, z0) => { const z = z0 - up; if (mx(ab(x - c) - r, z0 > SPRING ? Math.hypot(x - c, z0 - SPRING) - r : -1) > 0.03) return 0.3; const u = ab((((x - c) / 0.3 + 40.5) % 1) - 0.5) * 0.3, v = ab((((z - 0.1) / 0.36 + 40.5) % 1) - 0.5) * 0.36; return mx(mn(u - 0.036, v - 0.034), ab(y - Y + 0.3) - 0.04, 0.03 + ab((((x - c) / 0.3 + 40.5) % 1) - 0.5) * 0.24 - z); }, m: IRON, stand: true, d: c + Y - 0.6, box: [c - 1.5, Y - 0.36, 0, c + 1.5, Y - 0.24, 2.97] }];
}
function box1(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  };
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? IRON : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}
/** What can be broken: a barrel, or a crate; and what is left of it. */
function cask(X: number, Y: number, barrel: boolean, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), b0 = [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.75];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 8; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.65, b = y - Y - (h2(i, s, 1) - 0.5) * 0.65, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.16, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.045, z - 0.05 - 0.06 * h2(i, s, 4))); } return q; }, m: WOOD, stand: false, d: X + Y, box: b0 }];
  if (barrel) return [{ f: (x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.72, -mx(oct(x - X, y - Y, 0.22), 0.68 - z)) * 0.9, m: (_x, _y, z) => (ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : WOOD), stand: true, d: X + Y, box: b0 }];
  return [{ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(a - 0.23, b - 0.23, z - 0.44), mx(mx(a, b) - 0.265, 0.19 - mn(a, b), z - 0.47), mx(mx(a, b) - 0.265, mn(ab(z - 0.045), ab(z - 0.43)) - 0.04)); }, m: WOOD, stand: true, d: X + Y, box: b0 }];
}

/** For another place in the same colours (row_anew.ts: the cell row's inside): nothing of a yard is left over from the last one laid. */
export function noYard(): void { const n = A.W * A.H; lifted = 0; shown = null; row = null; bossAt = null; his = null; rooms = []; pools = []; marks = []; hung = []; roofed = new Uint8Array(n); sunk = new Uint8Array(n); roof = new Float32Array(n * HM * HM); }

/** The gate of bars in the far way out, so far up. */
export function rowGate(c: number, Y: number, up: number): Put[] {
  const r = 1.5, sp = 1.25;
  return [{ f: (x, y, z0) => { const z = z0 - up, h = ab(x - c); if (mx(h - r, z0 > sp ? Math.hypot(x - c, z0 - sp) - r : -1) > 0.03) return 0.3; const u = ab((((x - c) / 0.3 + 40.5) % 1) - 0.5) * 0.3, v = ab((((z - 0.15) / 0.8 + 40.5) % 1) - 0.5) * 0.8; return mx(mn(mx(u - 0.034, ab(y - Y + 0.25) - 0.04), mx(v - 0.035, ab(y - Y + 0.29) - 0.02)), 0.03 + ab((((x - c) / 0.3 + 40.5) % 1) - 0.5) * 0.3 - z); }, m: IRON, stand: true, d: c + Y - 0.2, box: [c - r, Y - 0.31, 0, c + r, Y - 0.19, sp + r] }];
}
/** Its gatehouse, as the yard sees it: a square of stone a little higher than the wall, two buttresses, a great arch. */
function rowHouse(c: number, Y: number): void {
  const r = 1.5, sp = 1.25, h = 3.5, hole: F3 = (x, _y, z) => mx(ab(x - c) - r, z > sp ? Math.hypot(x - c, z - sp) - r : -1), d = c + Y + 0.03;
  put((x, y, z) => mx(ab(x - c) - 2.15, ab(y - Y + 0.45) - 0.55, z - h, -hole(x, y, z)), STONE, [c - 2.2, Y - 1.02, 0, c + 2.2, Y + 0.12, h], true, d);
  put((x, y, z) => mn(mx(ab(Math.hypot(x - c, z > sp ? z - sp : 0) - r - 0.11) - 0.12, ab(y - Y - 0.08) - 0.12), mx(ab(x - c) - 2.2, ab(y - Y - 0.05) - 0.16, ab(z - 3.12) - 0.07), mx(ab(x - c) - 0.11, ab(y - Y - 0.1) - 0.12, ab(z - 2.88) - 0.15)), STONE, [c - 2.25, Y - 0.12, 0, c + 2.25, Y + 0.28, 3.3], true, d + 0.02);
  for (const s of [-1, 1]) put((x, y, z) => mx(ab(x - c - s * 2.0) - 0.17, y - Y - 0.34 + mx(0, z - 1.5) * 0.5, Y - 0.2 - y, z - 2.2), STONE, [c + s * 1.98 - 0.24, Y - 0.2, 0, c + s * 1.98 + 0.24, Y + 0.44, 2.3], true, d + 0.04);
  for (let i = 0; i < 6; i++) for (const e of [0, 1]) { const X = c - 1.9 + i * 0.76, W = Y - 0.12 - e * 0.68; put((x, y, z) => mx(ab(x - X) - 0.22, ab(y - W) - 0.17, z - h - 0.44, h - 0.1 - z), STONE, [X - 0.22, W - 0.17, h - 0.1, X + 0.22, W + 0.17, h + 0.44], true, d + 0.05 - e * 0.02); }
}

// --- a laying ---
/** One laying of floor 2, whole: stood and sealed; what moves in it, and what Godot must know besides. */
/** `fallen` 1: his great gallows is down and carried nowhere yet: neither it nor its shadow stands on the yard (headsman_fight_fx.gd lays its timbers). */
export function layYard(q: { layout: Layout; things: Thing[] }, fallen = 0): Laid {
  A.setLight(1.9, -0.9, 7.6, -31);
  A.colours(stuffs(), TORCH, day, { cloud: { low: 0.88, from: 3.1, step: 0.74 } });
  const L = { ...q.layout, tiles: q.layout.tiles.slice() }, cr = (L as any).cellRow;
  row = null; pools = []; marks = []; hung = []; board = null; towers = []; lifted = 1.35;
  his = L.rooms.find((r) => r.kind === 'boss') ?? null;
  if (his) board = [his.x + YARD.scaffold[0], his.y + YARD.scaffold[1]];
  const out: number[][] = [];
  if (cr) {
    // (the cell row from outside: one house over its whole block; only its ways out are open, in its front)
    const [x0, y0, x1, y1] = cr.rect as number[], inner = L.rooms.find((r) => r.id === cr.hallA)!, line = inner.y + inner.h;
    row = [x0, y0, x1, y1];
    for (let i = x0; i <= x1; i++) if (L.tiles[line * L.w + i] === 1 && L.tiles[line * L.w + i - 1] !== 1) { let e = i; while (L.tiles[line * L.w + e] === 1) e++; out.push([(i + e) / 2, line]); }
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (j < line || L.tiles[j * L.w + i] !== 1) L.tiles[j * L.w + i] = 2;
  }
  climbed = []; climbs = new Set();
  const old = (i: number, j: number): number => (i < 0 || j < 0 || i >= L.w || j >= L.h ? 0 : q.layout.tiles[j * L.w + i]);
  for (const r of L.rooms) if (['normal', 'elite'].includes(r.kind)) for (const [ox, oy] of [[0, 1], [1, 0]]) for (let u = 0; u < (oy ? r.w : r.h); u++) {
    const x = oy ? r.x + u : r.x - 1, y = oy ? r.y - 1 : r.y + u;
    let deep = 1;
    while (deep < 4 && old(x - ox * deep, y - oy * deep) === 2) deep++;
    if (old(x, y) !== 2 || old(x - ox * deep, y - oy * deep) !== 0 || ![1, 2, 3].every((k) => old(x + ox * k, y + oy * k) === 1) || (row && x >= row[0] && x <= row[2] && y >= row[1] && y < row[3])) continue;
    climbed.push([x, y, ox, oy, deep]);
    for (let k = 0; k < deep; k++) climbs.add((y - oy * k) * (L.w + 12) + x - ox * k);
  }
  const n = (L.w + 12) * (L.h + 12);
  free = new Uint8Array(n); roofed = new Uint8Array(n); sunk = new Uint8Array(n); roof = new Float32Array(n * HM * HM); rooms = L.rooms;
  A.setTags((c) => ofRow((c % A.W) + 0.5, Math.floor(c / A.W) + 0.5));
  A.begin(L, SKIN, 2, undefined, high);
  walls(L);
  for (const [x, y] of out) arch(x, y, 'y');
  if (row) rowRoof(row);
  if (cr?.gate) rowHouse(cr.gate.x + 1.5, cr.gate.y + 1);
  const b = L.rooms.find((r) => r.kind === 'boss'), g = L.doors.find((d) => d.kind === 'bossgate'), st = L.rooms.find((r) => r.kind === 'start');
  bossAt = b ? [b.x, b.y, b.x + b.w, b.y + b.h] : null;
  if (b) {
    farWall(b);
    greatGallows(b, !fallen);
    scaffold(b.x, b.y);
    thing({ what: 'the great bell', x: b.x + YARD.bell[0], y: b.y + YARD.bell[1] });
    thing({ what: 'the grindstone', x: b.x + YARD.grindstone[0], y: b.y + YARD.grindstone[1] });
    for (const [x, y] of YARD.torches) torch(b.x + x, b.y + y, y ? 1.55 : 2.05, y ? 'x' : 'y');
    drain(b.x + YARD.drain[0], b.y + YARD.drain[1]);
  }
  if (g) gate(g);
  if (st) arch(st.x + 3.2, st.y, 'y');
  // (a dart wall's mouth: a stone face with its jaw down)
  for (const h of (L as any).hazards ?? []) if (h.slot) {
    const f = h.slot.dy ? 'y' : 'x', p = h.slot.dy ? h.slot.y + 1 : h.slot.x + 1, c = (h.slot.dy ? h.slot.x : h.slot.y) + 0.5, V = uw(f, p);
    put(V((u, w, z) => mx(ab(u - c) - 0.34 + mx(0, 0.75 - z) * 0.3, ab(z - 0.98) - 0.44, w - 0.24, -w - 0.1, -mx(ab(u - c) - 0.17, ab(z - 0.8) - 0.13, 0.05 - w), -mx(ab(ab(u - c) - 0.16) - 0.07, ab(z - 1.14 - ab(u - c) * 0.3) - 0.045, 0.14 - w))), STONE, ubox(f, p, c - 0.34, -0.1, 0.5, c + 0.34, 0.24, 1.44), false);
  }
  const solid = new Set(L.props.map((p) => `${Math.floor(p.x)},${Math.floor(p.y)}`));
  const ofHis = (t: Thing): boolean => !!b && t.x > b.x - 1.2 && t.x < b.x + b.w + 1.2 && t.y > b.y - 0.6 && t.y < b.y + b.h + 1.2;
  for (const t of q.things) if (!ofHis(t) && (!solid.has(`${Math.floor(t.x)},${Math.floor(t.y)}`) || !/barrel|crate|basket|urn|pail|strongbox/.test(t.what))) thing(t);
  const movers: Mover[] = [];
  L.doors.forEach((d, i) => {
    const way = (d.way as number[]).map((t) => [t % L.w, Math.floor(t / L.w)]), X = way.reduce((s, w) => s + w[0] + 0.5, 0) / way.length, Y = way.reduce((s, w) => s + w[1] + 0.5, 0) / way.length;
    if (d.kind === 'bossgate') movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 9 }, (_, k) => bars(d.a + 1.5, d.plane, (k / 8) * 2.8)) });
    else { doorway(d.alongX, X, Y); movers.push({ kind: 'door', i, x: X, y: Y, steps: Array.from({ length: 7 }, (_, k) => leaf(d.alongX, X, Y, k / 6, d.kind === 'worddoor')) }); }
  });
  if (cr?.gate) movers.push({ kind: 'gate', i: 0, x: cr.gate.x + 1.5, y: cr.gate.y + 1, steps: Array.from({ length: 9 }, (_, k) => rowGate(cr.gate.x + 1.5, cr.gate.y + 1, (k / 8) * 2.6)) });
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [box1(p.x, p.y, false), box1(p.x, p.y, true)] : [cask(p.x, p.y, p.kind === 'barrel', false), cask(p.x, p.y, false, true)] });
  L.stairs.forEach((s, i) => { const x = s.way === 'x'; movers.push({ kind: 'stair', i, x: s.x + (x ? 1.2 : 0.62), y: s.y + (x ? 0.62 : 1.2), steps: [null], well: { x0: s.x, y0: s.y, x1: s.x + (x ? 2.4 : 1.25), y1: s.y + (x ? 1.25 : 2.4), down: s.way, deep: 0.27 } }); });
  // (what changes as his great gallows falls: the ground without its shadow, and what stands there without it)
  if (b) for (const tall of [false, true]) movers.push({ kind: 'fallen', i: tall ? 1 : 0, x: b.x + b.w / 2, y: b.y + b.h / 2, steps: [null, null], again: [b.x - 3, b.y - 1, 0, b.x + b.w + 1, b.y + b.h + 1, tall ? 4 : 0], tall });
  A.seal();
  moonlight();
  showable();
  // (his nooses swing, and their shadows with them: Godot must know where, and which of the scaffold's boards the moon lies on)
  deck = null; // (none of them falls on the scaffold's boards any more: it stands beyond the gallows' far end)
  const yard = b ? { scaffold: [b.x + YARD.scaffold[0], b.y + YARD.scaffold[1]], gallows: [b.x + YARD.gallows[0], b.y + YARD.gallows[1], YARD.gallows[2], YARD.gallows[3]], depths: gallowsAt(b) } : null;
  return { movers, more: { hung, deck, yard, marks, perches: perches(L), over: overs() } };
}
/** Where a climber comes over at each of those tiles: how far aside of its middle (between two battlements; over a roof, clear of its dormers and
 *  chimneys), and how high it is there each quarter of a tile back from the wall's face, to where it goes down again. */
function overs(): Record<string, number[]> {
  const O: Record<string, number[]> = {}, at4 = (x: number, y: number, ox: number, oy: number, off: number): number[] => {
    const P: number[] = [];
    for (let k = 0; k < 44; k++) { const s = 0.125 + k * 0.25, h = A.topAt((oy ? x + 0.5 + off : x + 1 - s), (oy ? y + 1 - s : y + 0.5 + off)); if (h < 1) break; P.push(h); }
    return P;
  };
  for (const [x, y, ox, oy] of climbed) {
    const house = ofRow(x + 0.5, y + 0.5) === 1;
    // (between two battlements, where the wall goes on far enough toward the eye to hide all of him but his hands and his head; never behind a tower)
    if (!house) { const off = [0.5, -0.5, -1.5, 1.5, -2.5, 2.5, -3.5, 3.5].find((q) => mx(...[-0.4, 0, 0.4].flatMap((e) => at4(x, y, ox, oy, q + e))) < A.wallHeight(x, y) + 0.6 && [0.5, 1.5].every((k) => isWall(Math.floor(x + oy * (0.5 + q + k)), Math.floor(y + ox * (0.5 + q + k))))) ?? 0.5; O[`${x},${y},${ox}`] = [off, ...at4(x, y, ox, oy, off)]; continue; }
    let best: number[] | null = null, bad = 1e9;
    for (const off of [0.5, -0.5, 1.5, -1.5, 2.5, -2.5, 3.5, -3.5, 4.5, -4.5, 5.5, -5.5, 6.5, -6.5, 7.5, -7.5]) {
      const P = at4(x, y, ox, oy, off), l = at4(x, y, ox, oy, off - 0.4), r = at4(x, y, ox, oy, off + 0.4);
      let b = ab(off) * 0.05 + (mx(...P, 0) < 4 ? 60 : 0);
      for (let k = 5; k < P.length; k++) b += mx(0, ab(P[k] - P[k - 1]) - 0.2) + mx(0, ab((l[k] ?? 0) - P[k]) - 0.2) + mx(0, ab((r[k] ?? 0) - P[k]) - 0.2);
      if (b < bad) (bad = b), (best = [off, ...P]);
    }
    O[`${x},${y},${ox}`] = best!;
  }
  // (how high it is along the wall's own edge, each half tile, where a tower stands on it: `edge x,y,way`)
  for (const [x, y, ox, oy] of climbed) {
    const e = [0.25, 0.75].map((u) => mx(...[0.14, 0.4].flatMap((s) => [-0.15, 0, 0.15].map((q) => A.topAt(oy ? x + u + q : x + 1 - s, oy ? y + 1 - s : y + u + q)))));
    if (mx(...e) > A.wallHeight(x, y) + 0.7) O[`edge ${x},${y},${ox}`] = e;
  }
  for (const k in O) O[k] = O[k].map((v) => Math.round(v * 100) / 100);
  return O;
}
/** Where ravens may sit: on battlements a yard's far walls bear. */
function perches(L: Layout): number[][] {
  const P: number[][] = [];
  for (const r of L.rooms) if (r.w >= 11 && r.kind !== 'boss') for (let i = 0; i < 4; i++) {
    const x = r.x + 1.5 + Math.floor(h2(r.id, i, 95) * (r.w - 3)), h = isWall(Math.floor(x), r.y - 1) ? A.wallHeight(Math.floor(x), r.y - 1) : 0;
    if (h && !ofRow(x, r.y - 0.5)) P.push([x, r.y - 0.14, h + (h > 2.4 ? 0.5 : 0.3)]);
  }
  return P;
}
