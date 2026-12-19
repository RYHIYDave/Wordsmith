// THE GODOT PORT: THE BRUTE REDRAWN (art/brute2_art.ts; his card “Upgrade the ten dumbest-looking enemies to the new art rules”,
// the first of them), his pictures baked into godot/assets/monsters/brute4.json and brute4-<n>.png, in node (his pictures are
// sculpted, every pixel worked out here), as floor 7's centipede's are (tools/godot_bake_centipede.ts):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_brute2.ts [folder]
// His FOUR SIDES each truly turned, never mirrored (art/brute2_art.ts BR_SIDES; the art rulebook's Monsters 9), numbered as the game
// picks them for a figure baked from four (scripts/baked_figure.gd frame: 0 toward the camera facing right, 1 away facing right,
// 2 toward facing left, 3 away facing left). His lists those made so far (BR_LISTS), in their order; their names and paces written
// beside him, brute4_lists.json, for the game to read (act1/brute2.gd lists_of). Drawn in the game only behind its switch
// (scripts/act1/brute2.gd BRUTE_REDRAW, off), and only once he has every list the old brute has (Brute2.ready).
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { BR_LISTS, BR_SIDES, CH_LISTS, GD_LISTS, brSprite } from '../src/art/brute2_art';
import { KILT_MEND } from '../src/art/brute2_sculpt';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const dir = path.resolve(process.argv[2] ?? 'godot/assets/monsters');
// (CHIEF=1: the brutes' pack leader, figure `chieftain`, redrawn from the same troll: chief4; act1/brute2.gd LEADER_REDRAW)
const CHIEF = process.env.CHIEF === '1';
// (GUARD=1: the red troll, figure `guardian`, redrawn from the same troll: guardian4; act1/brute2.gd GUARDIAN_REDRAW. KILT=1: the
// green troll or his leader with his loin-hide mended: brute4k, chief4k; act1/brute2.gd KILT_MEND)
const GUARD = process.env.GUARD === '1';
KILT_MEND.on = process.env.KILT === '1';
const name = GUARD ? 'guardian4' : (CHIEF ? 'chief4' : 'brute4') + (KILT_MEND.on ? 'k' : '');
const LISTS = GUARD ? GD_LISTS : CHIEF ? CH_LISTS : BR_LISTS;
const WHO = GUARD ? 'guard' : CHIEF;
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
  const s = brSprite(which, i, v, WHO);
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
// (the sheets of an earlier bake of him taken away first: one fewer now would be left behind, stale)
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${name}-\\d+\\.png(\\.import)?$`).test(f)) fs.rmSync(path.join(dir, f));
const lens: number[][] = BR_SIDES.map(() => LISTS.map(() => 0));
BR_SIDES.forEach((_, v) => {
  LISTS.forEach((L, l) => {
    for (let i = 0; i < L.frames; i++) at.push(v, l, i, take(L.name, i, v));
    lens[v][l] = L.frames;
  });
});
close();
fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ mark: 'godot', figure: name, frames, parts, lens, at, sheets }));
fs.writeFileSync(path.join(dir, `${name}_lists.json`), JSON.stringify({ sides: BR_SIDES.length, lists: LISTS.map((L) => ({ name: L.name, fps: L.fps })) }));
console.log(`baked ${name}: ${LISTS.map((L) => `${L.name} ${L.frames}`).join(', ')}; ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1024).toFixed(0)} KB of PNG, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
