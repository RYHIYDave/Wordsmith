// THE GODOT PORT: FLOOR 7'S CLIFF CRAWLER REDRAWN AS A GIANT CENTIPEDE (art/centipede.ts; his pick, 9 Dec 2026), its pictures baked
// into godot/assets/monsters/centipede.json and centipede-<n>.png, in node (its pictures are sculpted, every pixel worked out here):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_centipede.ts [folder]
// Its FOUR SIDES each truly turned, never mirrored (art/centipede.ts CP_SIDES; the art rulebook's Monsters 9): numbered as the game
// picks them for a figure baked from four (scripts/baked_figure.gd frame: 0 toward the camera facing right, 1 away facing right,
// 2 toward facing left, 3 away facing left). Its lists the crawler's, in the crawler's order (CP_LISTS), every one made.
// RESTING since 26 Dec 2026: the giant centipede was drawn anew (src/art/jungle_centipede.ts, tools/troll_way_beasts_bake.ts centipede) and stands on every floor in this one's place; its sheets
// are out of the game's folder. Run again, this lays them there once more, and nothing draws them.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { CP_LISTS, CP_SIDES, cpSprite } from '../src/art/centipede';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const dir = path.resolve(process.argv[2] ?? 'godot/assets/monsters');
const name = 'centipede';
const SHEET = 2048;
const t0 = Date.now();
const parts: Record<string, unknown>[] = [];
const partsOf = new Map<string, number>();
const frames: [number, number, number, number, number, number][] = [];
const byHash = new Map<string, number>();
const at: number[] = [];
const sheets: string[] = [];
let bytes = 0;
let cur: { px: Px; x: number; y: number }[] | null = null;
let x = 0;
let y = 0;
let row = 0;
let wide = 0;
const close = (): void => {
  if (!cur || !wide) return;
  const W = wide;
  const H = y + row;
  const d = new Uint8ClampedArray(W * H * 4);
  for (const p of cur) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
  const png = encodePng(W, H, Buffer.from(d.buffer));
  const file = `${name}-${sheets.length}.png`;
  fs.writeFileSync(path.join(dir, file), png);
  sheets.push(file);
  bytes += png.length;
  cur = null;
  x = 0;
  y = 0;
  row = 0;
  wide = 0;
};
const hashOf = (d: Uint8ClampedArray, other: string): string => {
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  const u = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2);
  for (let i = 0; i < u.length; i++) {
    a = Math.imul(a ^ u[i], 0x01000193);
    b = Math.imul(b ^ u[i], 0x5bd1e995) ^ (b >>> 13);
  }
  for (let i = 0; i < other.length; i++) a = Math.imul(a ^ other.charCodeAt(i), 0x01000193);
  return `${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}:${other.length}`;
};
/** A frame laid on the sheet (the same picture twice laid once), its index. */
const take = (which: string, i: number, v: number): number => {
  const s = cpSprite(which, i, v);
  const img = s.img as unknown as Px;
  const { img: _img, ...rest } = s;
  const pj = JSON.stringify(rest);
  let pi = partsOf.get(pj);
  if (pi === undefined) {
    pi = parts.length;
    parts.push(JSON.parse(pj));
    partsOf.set(pj, pi);
  }
  const hk = `${img.w}x${img.h}:${hashOf(img.d, pj)}`;
  const had = byHash.get(hk);
  if (had !== undefined) return had;
  if (x + img.w > SHEET) {
    y += row;
    x = 0;
    row = 0;
  }
  if (y + img.h > SHEET) close();
  if (!cur) cur = [];
  cur.push({ px: img, x, y });
  const fi = frames.length;
  frames.push([sheets.length, x, y, img.w, img.h, pi]);
  byHash.set(hk, fi);
  x += img.w;
  wide = Math.max(wide, x);
  row = Math.max(row, img.h);
  return fi;
};
fs.mkdirSync(dir, { recursive: true });
const lens: number[][] = CP_SIDES.map(() => CP_LISTS.map(() => 0));
CP_SIDES.forEach((_, v) => {
  CP_LISTS.forEach((L, l) => {
    const which = L.name === 'idle' ? 'stand' : L.name;
    for (let i = 0; i < L.frames; i++) at.push(v, l, i, take(which, i, v));
    lens[v][l] = L.frames;
  });
});
close();
fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ mark: 'godot', figure: name, frames, parts, lens, at, sheets }));
console.log(`baked ${name}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1024).toFixed(0)} KB of PNG, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
