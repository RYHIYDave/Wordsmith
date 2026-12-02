// THE GODOT PORT: THE TROLL CHIEFTAIN REDRAWN (floor 9's side boss; the queue's redraw-the-troll-chieftain-arm-and-more-facings),
// baked straight into godot/assets/monsters as the other figures are, by the game's own painters (art/f9_bosses_art.ts
// makeWarchiefArt8), in node (no page: his pictures are sculpted, every pixel worked out here, nothing drawn on a canvas):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_chieftain.ts [redraw|small|today] [folder]
//     redraw  his club arm placed right, from all eight sides, his size as it is: `warchief8.json`, `warchief8-<n>.png`
//     small   the same at 80% of his size (his pick on size, to be asked): `warchief8s.*`; for the pictures of it only his stand,
//             his walk and struck (what he does facing any way), his moves and death left out (`whole` for all of it, should he pick it)
//     today   his pictures as the game has them (two sides, mirrored for the other two), into the folder given: to prove that
//             nothing of what the game shows of him today has changed (tools/godot_chieftain_same.py sets it beside the game's)
// Taken in A MOVE AT A TIME, as the Moth is (tools/godot_bake_moth.mjs; scripts/baked_figure.gd `groups`): for each side and list,
// the sheets its frames lie on. What he does facing any way (his stand, his walk, struck) lies on sheets of its own, all eight sides
// together, so that those are held while he moves about; each move from each side on its own; his death last.
// About a quarter of an hour for `redraw`.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { framesOf } from '../src/art/bestiary';
import { EIGHT_ORDER, heroSides } from '../src/art/sides';
import { CHIEF8_MOVES_OF, makeWarchiefArt, makeWarchiefArt8 } from '../src/art/f9_bosses_art';
import { CK } from '../src/art/f9_bosses_sculpt';
import { encodePng } from './png.mjs';

// (a picture's "canvas" is the picture itself: read here, pixel by pixel)
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const asked = process.argv[2] ?? 'redraw';
const which = asked === 'whole' ? 'small' : asked;
/** (the smaller, for its pictures: only what he does facing any way) */
const onlyAbout = asked === 'small';
const dir = path.resolve(process.argv[3] ?? 'godot/assets/monsters');
const name = which === 'redraw' ? 'warchief8' : which === 'small' ? 'warchief8s' : 'warchief';
const art = which === 'today' ? makeWarchiefArt() : makeWarchiefArt8({ arm: true, k: which === 'small' ? CK * 0.8 : CK });
const SHEET = 2048;
const sets = heroSides(art);
const lists = sets.map(framesOf);
const lens = lists.map((ls) => ls.map((l) => l.length));
// (the four sides between: their moves are those of the side named for them, the same frames)
const shares = new Map<number, number>();
if (sets.length === 8) {
  for (const [side, of] of Object.entries(CHIEF8_MOVES_OF)) shares.set(EIGHT_ORDER.indexOf(side as never), EIGHT_ORDER.indexOf(of as never));
  for (const [v, w] of shares) for (let l = 0; l < lens[v].length; l++) if (lens[v][l] === 0) lens[v][l] = lens[w][l];
}
const IDLE = 0, WALK = 1, DIE = 3, REEL = 4;

function hashOf(d: Uint8ClampedArray, w: number, h: number, other: string): string {
  let a = 0x811c9dc5 ^ w;
  let b = 0x9747b28c ^ h;
  const u = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2);
  for (let i = 0; i < u.length; i++) {
    a = Math.imul(a ^ u[i], 0x01000193);
    b = Math.imul(b ^ u[i], 0x5bd1e995) ^ (b >>> 13);
  }
  for (let i = 0; i < other.length; i++) a = Math.imul(a ^ other.charCodeAt(i), 0x01000193);
  return `${w}x${h}:${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}:${other.length}`;
}

const parts: Omit<Sprite, 'img'>[] = [];
const partsOf = new Map<string, number>();
const frames: [number, number, number, number, number, number][] = [];
const byHash = new Map<string, number>();
const at: number[] = [];
const sheets: string[] = [];
let bytes = 0;
// (the sheet being laid)
let cur: { w: number; h: number; d: Uint8ClampedArray; laid: { px: Px; x: number; y: number }[] } | null = null;
let x = 0;
let y = 0;
let row = 0;
let wide = 0;

function close(): void {
  if (!cur || !wide) return;
  const W = wide;
  const H = y + row;
  const d = new Uint8ClampedArray(W * H * 4);
  for (const p of cur.laid) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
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
}

/** A frame taken: kept once if it is the same as one already taken; laid on the sheet being laid. Its index. */
function take(s: Sprite): number {
  const img = s.img as unknown as Px;
  const { img: _img, ...rest } = s;
  const pj = JSON.stringify(rest);
  let pi = partsOf.get(pj);
  if (pi === undefined) {
    pi = parts.length;
    parts.push(JSON.parse(pj));
    partsOf.set(pj, pi);
  }
  const hk = hashOf(img.d, img.w, img.h, pj);
  const had = byHash.get(hk);
  if (had !== undefined) return had;
  const w = img.w;
  const h = img.h;
  if (w > SHEET || h > SHEET) throw new Error(`a frame of ${w}x${h} is bigger than a sheet`);
  if (x + w > SHEET) {
    y += row;
    x = 0;
    row = 0;
  }
  if (y + h > SHEET) close();
  if (!cur) cur = { w: 0, h: 0, d: new Uint8ClampedArray(0), laid: [] };
  cur.laid.push({ px: img, x, y });
  const fi = frames.length;
  frames.push([sheets.length, x, y, w, h, pi]);
  byHash.set(hk, fi);
  x += w;
  wide = Math.max(wide, x);
  row = Math.max(row, h);
  return fi;
}

const t0 = Date.now();
const done = new Set<string>();
/** A side's list taken, frame by frame (painting it), and where each goes. */
function list(v: number, l: number): void {
  const key = `${v}:${l}`;
  if (done.has(key)) return;
  done.add(key);
  const ls = lists[v][l];
  for (let i = 0; i < ls.length; i++) at.push(v, l, i, take(ls[i]));
  console.log(`side ${v} list ${l}: ${ls.length} frames; ${frames.length} in all, ${sheets.length} sheets (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
const V = sets.length;
// WHAT HE DOES FACING ANY WAY: his stand, his walk, struck, all his sides together
for (const l of [IDLE, WALK, REEL]) for (let v = 0; v < V; v++) list(v, l);
close();
if (onlyAbout) for (let v = 0; v < V; v++) for (let l = 0; l < lens[v].length; l++) if (l !== IDLE && l !== WALK && l !== REEL) lens[v][l] = 0;
// EACH MOVE FROM EACH SIDE, on its own sheets
for (let l = 0; l < lists[0].length && !onlyAbout; l++) {
  if (l === IDLE || l === WALK || l === REEL || l === DIE) continue;
  for (let v = 0; v < V; v++) {
    if (!lists[v][l].length) continue;
    list(v, l);
    close();
  }
}
// HIS DEATH
for (let v = 0; v < V && !onlyAbout; v++) list(v, DIE);
close();
// (the four sides between: their moves the side's named for them)
for (const [v, w] of shares) {
  for (let l = 0; l < lens[v].length; l++) {
    if (lists[v][l].length || onlyAbout) continue;
    for (let i = 0; i < at.length; i += 4) if (at[i] === w && at[i + 1] === l) at.push(v, l, at[i + 2], at[i + 3]);
  }
}
const groups: Record<string, number[]> = {};
for (let i = 0; i < at.length; i += 4) {
  const k = `${at[i]}:${at[i + 1]}`;
  const s = frames[at[i + 3]][0];
  (groups[k] ??= []).includes(s) || groups[k].push(s);
}
for (const k of Object.keys(groups)) groups[k].sort((a, b) => a - b);
const file = { mark: 'godot', figure: name, frames, parts, lens, at, sheets, ...(which === 'today' ? {} : { groups }) };
fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(file));
console.log(`baked ${name}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
