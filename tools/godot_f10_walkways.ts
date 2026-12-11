// THE FEN'S WALKWAYS REMADE, FLOOR 10 (the Godot game; his words, 11 Dec 2026, 07:02: “Fix the walkways in level 10.  Too janky
// and too narrow, hard to navigate.  And they look bad.”).
//
// The Sunken Fen's boardwalks were laid by the map-maker tile by tile (game/act1_layout.ts planChain, `laneW: 2`; boardsOf; each
// tile planked on its own by art/floor10.ts boardwalk): two tiles wide, their edges stepped and cut in halves wherever a lane runs
// at a slant to the grid, so that a hero running them at 4.6 tiles a second on a phone caught on the steps and the halves. Here each
// of the floor's lanes (the same lanes, from the same islands to the same islands: nothing else of the floor moves) is laid again
// as ONE WALKWAY:
//   - its middle a smooth curve through the lane's own points (Catmull-Rom), run on at each end into the island it reaches, so
//     that walkway and island are one ground;
//   - WIDTH tiles wide, its edges that curve itself, not the grid's steps: the Godot game holds a body to the walkway by the
//     curve (scripts/act1/f10_walkways.gd: the floor's fence), and every tile it touches is ground a body may stand on, so
//     nothing of the grid is left to catch on;
//   - for the monsters' flow field, only the tiles whose middles lie well inside it (`nav0`: the rest are left out of the
//     flow, so that no monster is sent to a tile's middle that lies over the water);
//   - painted whole, in the fen's own wood (art/floor10.ts BOARD, WETWOOD, SLIME, MOSS; floor6 IRON, ROPE), by the art's own
//     painter in depth (art/floor4.ts Scene), lit from the upper left, the indigo seam round it: planks laid across it, each its
//     own tone and a little crooked, the runners under them showing in the gaps, nails over the runners, slime and moss at their
//     ends, the deck's near edge showing its thickness, piles at its edges standing a hand above it with rope lashed round them,
//     the water's rings round their feet and the deck's soft shadow on the water beside it; where it runs onto an island its last
//     planks lie on the mud.
// Written to godot/assets/floor10v3/ (the floor as the game lays it, floor 10 longer): walkways.json and walkways/w<NN>.png.
// Nothing changes in the game until scripts/act1/f10_walkways.gd's switch is on (pictures first).
//   npx tsx tools/godot_f10_walkways.ts            (then: godot --headless --path godot --import)
// A FLOOR LAID NEW ON EACH VISIT (godot/scripts/new_floor.gd): one of floor 10's other layings, its own walkways beside its files:
//   WS_OUT_NAME=floor10v3_n1 npx tsx tools/godot_f10_walkways.ts <its seed>   (tools/godot_new_floors.mjs 10 runs it)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { Game } from '../src/game/game';
import { blobDist } from '../src/game/act1_layout';
import { Px } from '../src/engine/px';
import { Scene, toneAt } from '../src/art/floor4';
import type { V3 } from '../src/art/floor4';
import { IRON, ROPE } from '../src/art/floor6';
import { BOARD, MOSS, RING, RINGDARK, SLIME, WETWOOD } from '../src/art/floor10';
import { INK, hash } from '../src/art/kit';
import type { Ramp } from '../src/art/kit';

declare const process: { argv: string[]; env: Record<string, string | undefined>; exit(n: number): never };
// (the floor as the Godot game lays it: floor 10 longer, its remade floor's with it: tools/godot_switches.ts)
process.env.WS_LONGER = process.env.WS_LONGER ?? '10';
paintWithoutCanvas();
gameSwitches();

const OUT = `godot/assets/${process.env.WS_OUT_NAME ?? 'floor10v3'}`;
/** The seed the floor is laid with: today's 1, or a laying's own. */
const SEED = Number(process.argv[2] ?? JSON.parse(readFileSync(`${OUT}/layout.json`, 'utf8')).seed ?? 1) >>> 0;
/** How wide a walkway is, tiles. */
export const WIDTH = 4.0;
const HALF = WIDTH / 2;
/** Its middle line run on into the island it reaches until this far into the island's blob (blobDist: 1 at its edge). */
const END_IN = 0.55;
/** Its planks laid while their middle lies at least this far out of every island (blobDist), a little more or less each. */
const DECK_TO = 0.76;
/** For the flow field: a tile of the walkway is walked to only if its middle lies this far inside the edge, tiles. */
const NAV_IN = 0.45;
/** Tiles of the water round the ground (act1_layout.ts: the fen's water near the islands is a pit, what flies goes over it). */
const PIT_BAND = 3;

const T_FLOOR = 1;
const T_WALL = 2;
const T_PIT = 3;

// ---------------------------------------------------------------------------------------------------------------------------
// 1. THE FLOOR, laid as the game lays it, and checked against the files the Godot game reads

const game = new Game('warrior', SEED);
game.depth = 10;
game.enterDungeon();
const level = game.level;
const L = level.floor;
const land = level.land!;
const W = L.w;
const H = L.h;
const lay = JSON.parse(readFileSync(`${OUT}/layout.json`, 'utf8'));
if (lay.w !== W || lay.h !== H || (lay.tiles as number[]).some((t, i) => t !== L.tiles[i])) {
  console.error(`the floor laid here (seed ${SEED}) is not the floor in ${OUT}/layout.json: export it again first`);
  process.exit(1);
}
const tiles: number[] = lay.tiles;
const cut: number[] = lay.cut;
const walk: number[] = lay.walk;
const boards = new Set<number>(land.boards ?? []);
const areas = land.areas;

const minBlob = (x: number, y: number): number => areas.reduce((m, a) => Math.min(m, blobDist(a.blob, x, y)), Infinity);
const nearestArea = (x: number, y: number): number => {
  let best = -1;
  let bd = Infinity;
  areas.forEach((a, k) => {
    const d = blobDist(a.blob, x, y);
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return best;
};

// ---------------------------------------------------------------------------------------------------------------------------
// 2. EACH LANE'S WALKWAY: its middle line, smooth, run on into its islands

type P2 = [number, number];
/** A Catmull-Rom curve through the points, sampled every `step` tiles along it. */
function smooth(pts: P2[], step: number): P2[] {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const dense: P2[] = [];
  for (let i = 1; i + 2 < P.length; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (j: 0 | 1): number => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      dense.push([f(0), f(1)]);
    }
  }
  dense.push(pts[pts.length - 1]);
  // (evenly along it)
  const out: P2[] = [dense[0]];
  let carry = 0;
  for (let i = 1; i < dense.length; i++) {
    const [ax, ay] = dense[i - 1];
    const [bx, by] = dense[i];
    const seg = Math.hypot(bx - ax, by - ay);
    let s = step - carry;
    while (s <= seg) {
      out.push([ax + ((bx - ax) * s) / seg, ay + ((by - ay) * s) / seg]);
      s += step;
    }
    carry = seg - (s - step);
  }
  const last = dense[dense.length - 1];
  if (Math.hypot(last[0] - out[out.length - 1][0], last[1] - out[out.length - 1][1]) > step * 0.3) out.push(last);
  return out;
}

const STEP = 0.25;
interface Walk {
  lane: number;
  from: number;
  to: number;
  pts: P2[];
  /** its tiles: every tile it touches */
  tiles: number[];
}
const walks: Walk[] = land.lanes.map((ln, k) => {
  const from = nearestArea(ln.pts[0][0], ln.pts[0][1]);
  const to = nearestArea(ln.pts[ln.pts.length - 1][0], ln.pts[ln.pts.length - 1][1]);
  let pts = smooth(ln.pts as P2[], STEP);
  // (run on at each end, straight on along it, into the island it reaches)
  const runOn = (end: P2, before: P2, area: number): P2[] => {
    const dx = end[0] - before[0];
    const dy = end[1] - before[1];
    const d = Math.hypot(dx, dy) || 1;
    const more: P2[] = [];
    for (let s = STEP; s <= 5 && blobDist(areas[area].blob, end[0] + (dx / d) * (s - STEP), end[1] + (dy / d) * (s - STEP)) > END_IN; s += STEP) more.push([end[0] + (dx / d) * s, end[1] + (dy / d) * s]);
    return more;
  };
  const head = runOn(pts[0], pts[1], from).reverse();
  const tail = runOn(pts[pts.length - 1], pts[pts.length - 2], to);
  pts = [...head, ...pts, ...tail];
  return { lane: k, from, to, pts, tiles: [] };
});

/** How far a point is from a walkway's middle line (the line's own ends square: past them, infinitely far). */
function distTo(wk: Walk, x: number, y: number): number {
  let d = Infinity;
  const p = wk.pts;
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, ay] = p[i];
    const [bx, by] = p[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0;
    if ((i === 0 && t < 0) || (i + 2 === p.length && t > 1)) continue;
    t = Math.max(0, Math.min(1, t));
    d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return d;
}
/** Where along a walkway a point lies: [its distance along the middle line, its signed distance across it (+ to the left of the way)]. */
function along(wk: Walk, x: number, y: number): [number, number] {
  let best = Infinity;
  let at: [number, number] = [0, 0];
  const p = wk.pts;
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, ay] = p[i];
    const [bx, by] = p[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const l = Math.hypot(dx, dy);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (l * l)));
    const qx = ax + dx * t;
    const qy = ay + dy * t;
    const d = Math.hypot(x - qx, y - qy);
    if (d < best) {
      best = d;
      at = [(i + t) * STEP, ((x - qx) * -dy + (y - qy) * dx) / l];
    }
  }
  return at;
}
const inWalk = (wk: Walk, x: number, y: number): boolean => distTo(wk, x, y) <= HALF;

// ---------------------------------------------------------------------------------------------------------------------------
// 3. THE TILES: every tile a walkway touches made ground a body may stand on (its slanting halves taken away); the flow's tiles
// those well inside; the water round the new ground a pit, as round the rest

const marked = new Uint8Array(W * H);
const deep = new Uint8Array(W * H);
for (const wk of walks) {
  const xs = wk.pts.map((p) => p[0]);
  const ys = wk.pts.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs) - HALF - 1);
  const x1 = Math.ceil(Math.max(...xs) + HALF + 1);
  const y0 = Math.floor(Math.min(...ys) - HALF - 1);
  const y1 = Math.ceil(Math.max(...ys) + HALF + 1);
  for (let ty = Math.max(0, y0); ty <= Math.min(H - 1, y1); ty++) {
    for (let tx = Math.max(0, x0); tx <= Math.min(W - 1, x1); tx++) {
      let touch = false;
      for (let j = 0; j < 5 && !touch; j++) for (let k = 0; k < 5 && !touch; k++) touch = inWalk(wk, tx + 0.02 + j * 0.24, ty + 0.02 + k * 0.24);
      if (!touch) continue;
      const i = ty * W + tx;
      wk.tiles.push(i);
      marked[i] = 1;
      if (distTo(wk, tx + 0.5, ty + 0.5) <= HALF - NAV_IN) deep[i] = 1;
    }
  }
}
/** An island's own ground: whole floor that is no boardwalk. */
const island = (i: number): boolean => tiles[i] === T_FLOOR && cut[i] === 0 && !boards.has(i);
const edits: [number, number, number, number][] = [];
const nav0: number[] = [];
const newTiles = tiles.slice();
for (let i = 0; i < W * H; i++) {
  if (!marked[i]) continue;
  if (!island(i)) {
    edits.push([i, tiles[i], cut[i], walk[i]]);
    newTiles[i] = T_FLOOR;
    if (!deep[i]) nav0.push(i);
  }
}
const loose = [...boards].filter((i) => !marked[i]);
// (the floor's barrels and urns that stand in a walkway's mouth, where its deck comes onto the island (out past SHORE of the
// island's middle, blobDist), in its way or a body's width from it: found broken, their tiles clear, that nothing catches on
// them stepping off it. Further in on the island they stand as they did. A chest is never touched: one there is only said)
const MOUTH = 0.35;
const SHORE = 0.6;
const smash: number[] = [];
const chestsIn: string[] = [];
for (const p of lay.props ?? []) {
  if (minBlob(p.tx + 0.5, p.ty + 0.5) < SHORE || !walks.some((wk) => distTo(wk, p.tx + 0.5, p.ty + 0.5) <= HALF + MOUTH)) continue;
  if (p.kind === 'barrel' || p.kind === 'urn') smash.push(p.i);
  else chestsIn.push(`${p.kind} ${p.i} at ${p.x},${p.y}`);
}
// (the water round the new ground: a pit, within PIT_BAND tiles of it)
const pit: number[] = [];
for (const [i] of edits) {
  const x = i % W;
  const y = (i - x) / W;
  for (let dy = -PIT_BAND; dy <= PIT_BAND; dy++) {
    for (let dx = -PIT_BAND; dx <= PIT_BAND; dx++) {
      const X = x + dx;
      const Y = y + dy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const j = Y * W + X;
      if (newTiles[j] === T_WALL) {
        newTiles[j] = T_PIT;
        pit.push(j);
      }
    }
  }
}
// (what of the floor's own lies on water made walkway: its props, traps, monsters; none should)
const onWalk = (x: number, y: number): boolean => {
  const i = Math.floor(y) * W + Math.floor(x);
  return marked[i] === 1 && !island(i) && walk[i] === 0 && tiles[i] !== T_FLOOR;
};
const hit: string[] = [];
for (const p of lay.props ?? []) if (onWalk(p.x, p.y)) hit.push(`prop ${p.kind} at ${p.x},${p.y}`);
for (const z of lay.hazards ?? []) if (onWalk(z.x + 0.5, z.y + 0.5)) hit.push(`hazard ${z.kind} at ${z.x},${z.y}`);
const mons = JSON.parse(readFileSync(`${OUT}/monsters.json`, 'utf8')).monsters as { kind: string; x: number; y: number }[];
for (const m of mons) if (onWalk(m.x, m.y)) hit.push(`monster ${m.kind} at ${m.x.toFixed(1)},${m.y.toFixed(1)}`);
console.log(`walkways: ${walks.length}, ${WIDTH} tiles wide; ${edits.length} tiles made ground (${nav0.length} of them out of the flow), ${pit.length} more of the water a pit; old boards ${boards.size}, ${loose.length} of them outside the new walkways`);
console.log(`the floor's barrels and urns in a walkway's mouth, found broken: ${smash.length}${chestsIn.length ? `; chests in one's way, left: ${chestsIn.join('; ')}` : ''}`);
if (hit.length) console.log(`  ON THE NEW WALKWAYS: ${hit.join('; ')}`);

// ---------------------------------------------------------------------------------------------------------------------------
// 4. THE PAINTING: each walkway whole, in depth

/** World units to a tile (art/floor4.ts Scene), and the water's height in the picture (picture pixels: what lies under it is not painted). */
const U = 40;
const D = 10;
/** The deck's top over the water, its planks' thickness (picture pixels). */
const DECK = 4;
const THICK = 2.8;
/** A plank's width along the way, and the pitch they are laid at (tiles). */
const PLANK = 0.29;
const PITCH = 0.335;

function png(w: number, h: number, rgba: Uint8ClampedArray): Uint8Array {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const be = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const chunk = (type: string, data: Uint8Array): number[] => {
    const td = new Uint8Array(4 + data.length);
    for (let i = 0; i < 4; i++) td[i] = type.charCodeAt(i);
    td.set(data, 4);
    return [...be(data.length), ...td, ...be(crc32(td) >>> 0)];
  };
  const ihdr = new Uint8Array([...be(w), ...be(h), 8, 6, 0, 0, 0]);
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', ihdr), ...chunk('IDAT', deflateSync(raw, { level: 9 })), ...chunk('IEND', new Uint8Array(0))]);
}

const clampI = (n: number): number => Math.max(0, Math.min(4, n));
const tone = (r: Ramp, i: number): string => r[clampI(i)];
const fr = (t: number): number => t - Math.floor(t);

interface Painted {
  file: string;
  /** the picture's top left in the look's picture pixels (world (x, y) on the water at ((x - y) * 32, (x + y) * 16)) */
  at: P2;
  size: P2;
  planks: number;
  piles: number;
}

function paint(wk: Walk, n: number): Painted {
  const xs = wk.pts.map((p) => p[0]);
  const ys = wk.pts.map((p) => p[1]);
  const M = HALF + 1.2;
  const x0 = Math.min(...xs) - M;
  const x1 = Math.max(...xs) + M;
  const y0 = Math.min(...ys) - M;
  const y1 = Math.max(...ys) + M;
  const TOP = Math.ceil(D + DECK + 14);
  const ox = Math.ceil((y1 - y0) * 32) + 2;
  const oy = TOP + 2;
  const pw = Math.ceil((x1 - x0 + y1 - y0) * 32) + 4;
  const ph = Math.ceil((x1 - x0 + y1 - y0) * 16) + TOP + 4;
  const S = new Scene(new Px(pw, ph), ox, oy);
  const under = new Px(pw, ph);
  const Wd = (x: number, y: number, z: number): V3 => [(x - x0) * U, (y - y0) * U, z];
  const seed = 4100 + wk.lane * 37;
  // the way along it: where each distance along falls, and its heading there
  const len = (wk.pts.length - 1) * STEP;
  const pointAt = (s: number): { p: P2; t: P2 } => {
    const f = Math.max(0, Math.min(wk.pts.length - 1.0001, s / STEP));
    const i = Math.floor(f);
    const a = wk.pts[i];
    const b = wk.pts[Math.min(i + 1, wk.pts.length - 1)];
    const c = wk.pts[Math.max(0, i - 1)];
    const d2 = wk.pts[Math.min(i + 2, wk.pts.length - 1)];
    const k = f - i;
    const tx = d2[0] - c[0];
    const ty = d2[1] - c[1];
    const tl = Math.hypot(tx, ty) || 1;
    return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], t: [tx / tl, ty / tl] };
  };
  // (the planks: from where it leaves the island to where it comes onto the next, a little ragged at each)
  let id = 1;
  let planks = 0;
  let deckFrom = Infinity;
  let deckTo = -Infinity;
  const stringerAt = [-(HALF - 0.42), 0, HALF - 0.42];
  for (let s = PITCH / 2, k = 0; s < len; s += PITCH, k++) {
    const { p, t } = pointAt(s);
    const out = minBlob(p[0], p[1]);
    if (out < DECK_TO + (hash(k, 1, seed) - 0.5) * 0.1) continue;
    planks++;
    deckFrom = Math.min(deckFrom, s);
    deckTo = Math.max(deckTo, s);
    const nrm: P2 = [-t[1], t[0]];
    // (each a little crooked, each end a little ragged; a few newer, a few gone grey and wet)
    const yaw = (hash(k, 2, seed) - 0.5) * 0.035;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const A0: V3 = [nrm[0] * cy - t[0] * sy, nrm[1] * cy - t[1] * sy, 0];
    const A1: V3 = [t[0] * cy + nrm[0] * sy, t[1] * cy + nrm[1] * sy, 0];
    const lo = HALF + (hash(k, 3, seed) - 0.5) * 0.16;
    const hi = HALF + (hash(k, 4, seed) - 0.5) * 0.16;
    const mid = (hi - lo) / 2;
    const half = (lo + hi) / 2;
    const c = Wd(p[0] + nrm[0] * mid, p[1] + nrm[1] * mid, D + DECK - THICK / 2);
    const kind = hash(k, 5, seed);
    // (one plank from the next a step apart at most, not light and dark by turns)
    const ramp: Ramp = kind < 0.16 ? WETWOOD : BOARD;
    const bias = kind > 0.93 ? 1 : kind < 0.05 ? -1 : 0;
    // (the middle worn paler where the feet go, in long stretches, not plank by plank)
    const wear = Math.sin(k * 0.37 + seed) * 0.5 + 0.5;
    const crack = hash(k, 6, seed) < 0.12 ? 0.25 + hash(k, 7, seed) * 0.5 : -1;
    const pw2 = (PLANK / 2) * (0.92 + hash(k, 8, seed) * 0.12);
    const plankId = id++;
    S.box(c, [A0, A1, [0, 0, 1]], [half * U, pw2 * U, THICK / 2], (face, u, v, n) => {
      if (face === 4) {
        // its top: lit; the grain along it; worn paler down the middle where the feet go; the ends wet, slimed, mossed
        const across = (u - 0.5) * 2 * half;
        const edgeIn = half - Math.abs(across);
        // (the grey boards and the wet brown ones alike: they sit in the fen's dark, a step over its ground)
        let i = 2 + bias;
        if (Math.abs(across) < 0.5 + wear * 0.5 && hash(Math.floor(u * 8), k, seed + 9) < 0.3 + wear * 0.5) i += 1;
        const g = fr(v * 2.6 + hash(k, 9, seed) + Math.sin(u * 7 + k) * 0.18);
        if (g < 0.16) i -= 1;
        if (crack > 0 && Math.abs(v - crack) < 0.07 && Math.abs(across - (hash(k, 10, seed) - 0.5) * 2) < 1.1) return tone(ramp, i - 2);
        // (a nail over each outer runner, not every plank's: dark, one to a plank's end)
        for (const sa of [stringerAt[0], stringerAt[2]]) if (Math.abs(across - sa) < 0.045 && v > 0.3 && v < 0.5 && hash(k, Math.round(sa * 10), seed + 11) < 0.55) return IRON[1];
        if (edgeIn < 0.16 + hash(Math.floor(v * 6), k, seed + 12) * 0.14) return tone(SLIME, i - 1);
        if (edgeIn < 0.42 && hash(Math.floor(u * 64), Math.floor(v * 4) + k * 7, seed + 13) < 0.16) return tone(MOSS, i - 1);
        return tone(ramp, i);
      }
      // its sides and ends: the wood in shade, its end grain darker
      if (face === 0 || face === 1) return toneAt(n, WETWOOD, -0.2);
      return toneAt(n, ramp, -0.1);
    }, plankId);
  }
  // (the runners under the planks, the length of the walkway's deck, seen in the gaps)
  for (const sa of stringerAt) {
    for (let s = 0; s + STEP < len; s += STEP) {
      const a = pointAt(s);
      const b = pointAt(s + STEP);
      if (minBlob(a.p[0], a.p[1]) < DECK_TO - 0.05 && minBlob(b.p[0], b.p[1]) < DECK_TO - 0.05) continue;
      if (s < deckFrom - PITCH / 2 || s + STEP > deckTo + PITCH / 2) continue;
      const na: P2 = [-a.t[1], a.t[0]];
      const nb: P2 = [-b.t[1], b.t[0]];
      const pa = Wd(a.p[0] + na[0] * sa, a.p[1] + na[1] * sa, D + DECK - THICK - 1.2);
      const pb = Wd(b.p[0] + nb[0] * sa, b.p[1] + nb[1] * sa, D + DECK - THICK - 1.2);
      const ax: V3 = [pb[0] - pa[0], pb[1] - pa[1], 0];
      const al = Math.hypot(ax[0], ax[1]) || 1;
      const A0: V3 = [ax[0] / al, ax[1] / al, 0];
      const A1: V3 = [-A0[1], A0[0], 0];
      S.box([(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, pa[2]], [A0, A1, [0, 0, 1]], [al / 2 + 0.6, 0.085 * U, 1.2], (_f, _u, _v, n) => toneAt(n, WETWOOD, -0.35), 900 + Math.round((sa + 3) * 10));
    }
  }
  // (the piles: at its edges, out over the water, a hand above the deck, rope lashed round each; the water's rings at its foot)
  let piles = 0;
  const pileStep = 2.6;
  for (let s = 0.9 + hash(1, 1, seed) * 0.6, k = 0; s < len - 0.4; s += pileStep + (hash(k, 20, seed) - 0.5) * 0.5, k++) {
    const { p, t } = pointAt(s);
    const nrm: P2 = [-t[1], t[0]];
    for (const side of [-1, 1]) {
      const at: P2 = [p[0] + nrm[0] * (HALF + 0.04) * side, p[1] + nrm[1] * (HALF + 0.04) * side];
      if (minBlob(at[0], at[1]) < 1.08 || minBlob(p[0], p[1]) < DECK_TO + 0.08) continue;
      piles++;
      const tall = DECK + 8 + hash(k, 21 + side, seed) * 4;
      const pid = id++;
      const r0 = 3.3;
      S.rod(Wd(at[0], at[1], D - 1), Wd(at[0], at[1], D + tall), r0, r0 * 0.88, WETWOOD, pid, (w) => w[2] >= D - 0.2);
      // slime up its foot, the rope lashed round it just over the deck
      S.egg(Wd(at[0], at[1], D + 0.9), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r0 * 1.25, r0 * 1.25, 1.3], (nn) => toneAt(nn, SLIME, -0.1), pid + 5000, (w) => w[2] >= D - 0.2);
      if (hash(k, 23 + side, seed) < 0.7) S.egg(Wd(at[0], at[1], D + DECK + 3.2), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r0 * 1.25, r0 * 1.25, 1.4], (nn) => toneAt(nn, ROPE, -0.15), pid + 6000);
      // the water's rings round its foot: broken, a line of the water's light toward the light, a quieter one
      for (let ri = 0; ri < 2; ri++) {
        const R = 0.16 + ri * 0.13;
        for (let a = 0; a < Math.PI * 2; a += 0.04) {
          if (hash(Math.floor((a + 4) * 3), ri + k * 3, seed + 30) < 0.32) continue;
          const wx = at[0] + Math.cos(a) * R;
          const wy = at[1] + Math.sin(a) * R * 0.92;
          if (inWalk(wk, wx, wy) || minBlob(wx, wy) < 1) continue;
          const [sx, sy2] = S.at(Wd(wx, wy, D));
          // (lit toward the upper left: world -x, +y)
          under.set(Math.floor(sx), Math.floor(sy2), Math.cos(a) * -0.55 + Math.sin(a) * 0.45 > 0.1 ? RING : RINGDARK);
        }
      }
    }
  }
  // (the deck's soft shadow on the water: a band round it, deeper on the side away from the light. Where each point lies from
  // the walkway is read off a field a tenth of a tile fine, made first)
  const G = 0.1;
  const gw = Math.ceil((x1 - x0) / G) + 1;
  const gh = Math.ceil((y1 - y0) / G) + 1;
  const fd = new Float32Array(gw * gh);
  const fs = new Float32Array(gw * gh);
  const fa = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const wx = x0 + i * G;
      const wy = y0 + j * G;
      const [s, a] = along(wk, wx, wy);
      fd[j * gw + i] = distTo(wk, wx, wy);
      fs[j * gw + i] = s;
      fa[j * gw + i] = a;
    }
  }
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      if (under.has(x, y)) continue;
      const r = S.ray(x, y + D);
      const wx = r[0] / U + x0;
      const wy = r[1] / U + y0;
      const gi = Math.round((wx - x0) / G);
      const gj = Math.round((wy - y0) / G);
      if (gi < 0 || gj < 0 || gi >= gw || gj >= gh) continue;
      const d = fd[gj * gw + gi];
      if (d <= HALF - 0.05 || d > HALF + 0.42) continue;
      if (minBlob(wx, wy) < 0.98) continue;
      const sAlong = fs[gj * gw + gi];
      const { p } = pointAt(sAlong);
      if (minBlob(p[0], p[1]) < DECK_TO) continue;
      // (away from the light: the side toward world +x, -y)
      const across = fa[gj * gw + gi];
      const { t } = pointAt(sAlong);
      const side = Math.sign(across) * (-t[1] * 0.55 + t[0] * -0.45) < 0 ? 1 : 0;
      // (in flat steps, not a dither: deep under the deck's edge, then paler, then gone)
      const k2 = (d - HALF) / 0.42;
      const a = side ? (k2 < 0.4 ? 0.5 : k2 < 0.75 ? 0.3 : 0.14) : k2 < 0.3 ? 0.3 : k2 < 0.55 ? 0.14 : 0;
      if (a > 0) under.set(x, y, '#0a120e' + Math.round(a * 255).toString(16).padStart(2, '0'));
    }
  }
  S.seams();
  // (the indigo seam round the deck where it ends over the water: his rulebook, Pixels 5)
  const out = new Px(pw, ph);
  // (copied whole: Px.blit keeps only a pixel's colour, and the shadow's are see-through)
  out.d.set(under.d);
  const d = S.p.d;
  const o = out.d;
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const i = (y * pw + x) * 4;
      if (d[i + 3] > 0) {
        o[i] = d[i];
        o[i + 1] = d[i + 1];
        o[i + 2] = d[i + 2];
        o[i + 3] = 255;
      } else if ((x > 0 && d[i - 1] > 0) || (x < pw - 1 && d[i + 7] > 0) || (y > 0 && d[i - pw * 4 + 3] > 0) || (y < ph - 1 && d[i + pw * 4 + 3] > 0)) {
        out.set(x, y, INK);
      }
    }
  }
  const file = `w${String(n).padStart(2, '0')}.png`;
  writeFileSync(`${OUT}/walkways/${file}`, png(pw, ph, out.d));
  // (world (x0, y0) on the water lies at the picture's (ox, oy - D); in the look at ((x0 - y0) * 32, (x0 + y0) * 16))
  return { file, at: [(x0 - y0) * 32 - ox, (x0 + y0) * 16 - (oy - D)], size: [pw, ph], planks, piles };
}

mkdirSync(`${OUT}/walkways`, { recursive: true });
const painted = walks.map((wk, n) => paint(wk, n));
const r3 = (v: number): number => Math.round(v * 1000) / 1000;
writeFileSync(
  `${OUT}/walkways.json`,
  JSON.stringify({
    format: 1,
    width: WIDTH,
    half: HALF,
    navIn: NAV_IN,
    step: STEP,
    deckTo: DECK_TO,
    // (the deck's top over the water it stands in, picture pixels)
    deck: DECK,
    walks: walks.map((wk, n) => ({ lane: wk.lane, from: wk.from, to: wk.to, pts: wk.pts.map(([x, y]) => [r3(x), r3(y)]), tiles: wk.tiles, png: `walkways/${painted[n].file}`, at: painted[n].at, size: painted[n].size })),
    // [tile, its tile, its cut, its walk grid] as they were: each made whole ground
    edits,
    boards: [...boards],
    nav0,
    pit,
    // the floor's props (their `i`) in a walkway's way: found broken
    smash,
    areas: areas.map((a) => ({ role: a.role, blob: { ...a.blob } })),
  }),
);
console.log(`painted: ${painted.map((p) => `${p.file} ${p.size[0]}x${p.size[1]} (${p.planks} planks, ${p.piles} piles)`).join(', ')}`);
