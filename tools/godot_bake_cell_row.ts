// THE GODOT PORT: FLOOR 2'S CELL ROW, THE PLACE (art/cell_row.ts), baked for scripts/cell_row.gd (behind CELL_ROW_LOOK, off):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_cell_row.ts
// Writes godot/assets/cellrow/place-<n>.png and place.json:
//   pics: { key: [sheet, x, y, w, h, ax, ay] } in picture pixels (two to a game pixel), each cropped to what is painted; (ax, ay) where
//     its anchor falls in it: a wall's, a floor tile's, a leaf's and a piece's footprint's top vertex; a figure's feet.
//   walls: { "<kind>": { x: [keys of its frames], y: [...] } }   (art/cell_row.ts ROW_WALL_KINDS; the torch's fire four frames)
//   floors: { "<kind>": [16 keys, (tx mod 4) * 4 + (ty mod 4)] }
//   leaf: { x | y: { shut, rattle: [4], bang: [6], open: key, d: { key: depth from the door tile's top vertex, tiles } } },
//     bang_at (seconds each bang frame shows from), grille: { x | y: {x, y, w, h} from the door tile's top vertex, picture pixels }
//   dust: { x | y: { head: [4], burst: [9] } }
//   pieces: { name: { frames: [keys], foot, d, fps, lights: { key: [[dx, dy, r, a, color]] } } }
//   gate: { x: { house: [[key, t]], bars: { "<raise>": [[key, t]] } }, rise: [raise at each 30th of a second], strip: 8 }
// Lights ({dx, dy, r, a, color}) are game pixels from the picture's anchor, as the looks' pic_lights.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas } from '../tests/helpers';
import {
  BANG,
  BANG_AT,
  DUST_BURST_FRAMES,
  DUST_HEAD_FRAMES,
  GATE_RISE,
  RATTLE,
  ROW_WALL_KINDS,
  STRIP,
  WALL_FRAMES,
  dust,
  gatehouseStrips,
  grilleOf,
  leaf,
  portcullis,
  rowFloor,
  rowPieces,
  rowWall,
} from '../src/art/cell_row';
import type { RowFloorKind } from '../src/art/cell_row';
import { gradeSprite, makeGroundsArt } from '../src/art/grounds';
import { makeDungeonProps } from '../src/art/props';
import { paintSlumped } from '../src/art/cell_row_figs';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
const OUT = path.resolve('godot/assets/cellrow');
fs.mkdirSync(OUT, { recursive: true });
const SHEET = 2048;

interface Laid {
  px: Px;
  x: number;
  y: number;
}
const sheets: Laid[][] = [[]];
let x = 0;
let y = 0;
let row = 0;
const pics: Record<string, number[]> = {};
const byHash = new Map<string, string>();
const lightsOf: Record<string, number[][]> = {};

function hashPx(p: Px): string {
  let a = 0x811c9dc5;
  const u = new Uint32Array(p.d.buffer, p.d.byteOffset, p.d.byteLength >> 2);
  for (let i = 0; i < u.length; i++) a = Math.imul(a ^ u[i], 0x01000193);
  return `${p.w}x${p.h}:${(a >>> 0).toString(16)}`;
}
/** A picture taken onto the sheets, cropped to what is painted; its key. */
function take(key: string, s: Sprite): string {
  const src = s.img as unknown as Px;
  const d = s.density ?? 1;
  let x0 = src.w, y0 = src.h, x1 = -1, y1 = -1;
  for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
    if (!src.d[(j * src.w + i) * 4 + 3]) continue;
    x0 = Math.min(x0, i);
    y0 = Math.min(y0, j);
    x1 = Math.max(x1, i);
    y1 = Math.max(y1, j);
  }
  if (x1 < 0) {
    x0 = y0 = 0;
    x1 = y1 = 0;
  }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const p = new Px(w, h);
  for (let j = 0; j < h; j++) p.d.set(src.d.subarray(((y0 + j) * src.w + x0) * 4, ((y0 + j) * src.w + x0 + w) * 4), j * w * 4);
  const ax = s.ax * d - x0;
  const ay = s.ay * d - y0;
  if (s.lights?.length) lightsOf[key] = s.lights.map((l) => [l.x - s.ax, l.y - s.ay, l.r, l.a ?? 0.5, l.color as unknown as number]);
  const hk = `${hashPx(p)}:${ax}:${ay}`;
  const had = byHash.get(hk);
  if (had && !lightsOf[key]) {
    pics[key] = pics[had];
    return key;
  }
  if (x + w > SHEET) {
    y += row;
    x = 0;
    row = 0;
  }
  if (y + h > SHEET) {
    sheets.push([]);
    x = 0;
    y = 0;
    row = 0;
  }
  sheets[sheets.length - 1].push({ px: p, x, y });
  pics[key] = [sheets.length - 1, x, y, w, h, ax, ay];
  byHash.set(hk, key);
  x += w + 1;
  row = Math.max(row, h + 1);
  return key;
}

const t0 = Date.now();
// THE WALLS
const walls: Record<string, Record<string, string[]>> = {};
ROW_WALL_KINDS.forEach((kind, i) => {
  walls[kind] = {};
  for (const ax of [true, false]) {
    const k = ax ? 'x' : 'y';
    walls[kind][k] = [];
    for (let f = 0; f < WALL_FRAMES[kind]; f++) walls[kind][k].push(take(`wall:${kind}:${k}:${f}`, rowWall(kind, ax, 551 + i * 7, f)));
  }
});
// THE FLOORS
const floors: Record<string, string[]> = {};
for (const kind of ['flag', 'straw', 'drift', 'gutterX', 'gutterY'] as RowFloorKind[]) {
  floors[kind] = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) floors[kind].push(take(`floor:${kind}:${a}:${b}`, rowFloor(kind, a, b)));
}
// THE LEAVES, THE DUST
const leaves: Record<string, unknown> = {};
const dusts: Record<string, unknown> = {};
const grille: Record<string, unknown> = {};
for (const ax of [true, false]) {
  const k = ax ? 'x' : 'y';
  const d: Record<string, number> = {};
  const one = (name: string, pose: (typeof BANG)[number]): string => {
    const l = leaf(ax, pose);
    const key = take(`leaf:${k}:${name}`, l.s);
    d[key] = l.d;
    return key;
  };
  leaves[k] = {
    shut: one('shut', { angle: 0 }),
    rattle: RATTLE.map((p, i) => one(`rattle${i}`, p)),
    bang: BANG.map((p, i) => one(`bang${i}`, p)),
    open: one('open', { angle: 180 }),
    d,
  };
  grille[k] = grilleOf(ax);
  dusts[k] = {
    head: Array.from({ length: DUST_HEAD_FRAMES }, (_, f) => take(`dust:${k}:head${f}`, dust(ax, 'head', f))),
    burst: Array.from({ length: DUST_BURST_FRAMES }, (_, f) => take(`dust:${k}:burst${f}`, dust(ax, 'burst', f))),
  };
}
// THE PIECES: the row's own, the grounds' (in the night's colours), the one in irons that never rises
const pieces: Record<string, unknown> = {};
for (const pc of rowPieces()) pieces[pc.name] = { frames: pc.frames.map((s, i) => take(`piece:${pc.name}:${i}`, s)), foot: pc.foot, d: pc.d, fps: pc.fps ?? 0 };
const G = makeGroundsArt();
for (const [name, as] of [['brazier of irons', 'brazier'], ['pail', 'pail'], ['kicked-over stool', 'stool, kicked over']] as const) {
  const pc = G.pieces.find((q) => q.name === name);
  if (!pc?.frames) throw new Error(`the grounds have no ${name}`);
  const frames = name === 'pail' ? [pc.frames[0]] : pc.frames;
  pieces[as] = { frames: frames.map((s, i) => take(`piece:${as}:${i}`, s)), foot: [1, 1], d: 1, fps: frames.length > 1 ? 8 : 0, centre: true };
}
const P = makeDungeonProps();
pieces.urn = { frames: [take('piece:urn:0', gradeSprite(P.urn))], foot: [1, 1], d: 1, fps: 0, centre: true };
pieces.barrel = { frames: [take('piece:barrel:0', gradeSprite(P.barrel))], foot: [1, 1], d: 1, fps: 0, centre: true };
{
  const sl = paintSlumped('toward');
  const px = sl.px as unknown as Px;
  pieces['the slumped one'] = { frames: [take('piece:slumped:0', px.sprite(84, 132, 2))], foot: [1, 1], d: 1, fps: 0, centre: true };
}
// HIS GATE
const gate: Record<string, unknown> = { rise: GATE_RISE, strip: STRIP };
for (const ax of [true, false]) {
  const k = ax ? 'x' : 'y';
  const house = gatehouseStrips(ax).map((q, i) => [take(`gate:${k}:house${i}`, q.s), q.t]);
  const bars: Record<string, unknown> = {};
  for (const r of new Set(GATE_RISE)) bars[r] = portcullis(ax, r).map((q, i) => [take(`gate:${k}:bars${r}:${i}`, q.s), q.t]);
  gate[k] = { house, bars };
}
// THE SHEETS
const files: string[] = [];
sheets.forEach((laid, i) => {
  let W = 0;
  let H = 0;
  for (const l of laid) {
    W = Math.max(W, l.x + l.px.w);
    H = Math.max(H, l.y + l.px.h);
  }
  const d = new Uint8ClampedArray(W * H * 4);
  for (const l of laid) for (let j = 0; j < l.px.h; j++) d.set(l.px.d.subarray(j * l.px.w * 4, (j + 1) * l.px.w * 4), ((l.y + j) * W + l.x) * 4);
  const file = `place-${i}.png`;
  fs.writeFileSync(path.join(OUT, file), encodePng(W, H, Buffer.from(d.buffer)));
  files.push(file);
});
const json = { mark: 'cell row', sheets: files, pics, lights: lightsOf, walls, floors, leaf: leaves, bang_at: BANG_AT, grille, dust: dusts, pieces, gate };
fs.writeFileSync(path.join(OUT, 'place.json'), JSON.stringify(json));
console.log(`baked the cell row: ${Object.keys(pics).length} pictures on ${files.length} sheets (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
