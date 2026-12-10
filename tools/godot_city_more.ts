// THE GODOT PORT: THE CITY TOWN'S OTHER FOUR MOMENTS (src/art/city_more_moments.ts), for godot/scripts/city_more.gd (main.gd
// CITY_MOMENTS_MORE, off): godot/assets/city_more/pics.png + pics.json, two picture pixels to a game pixel (a picture pixel a Godot
// unit), each picture anchored on its piece's own place (the json's `at`, the camp's tiles):
//   `spout N`     the spout and its trough at each picture of its film (WATER.fps a second): the first dry, the last full;
//   `spout run K` running clear and full, its loop;
//   `oven cold`, `oven heat H K` (H 1..4 quarters of its heat, K its flicker), `board N` (N loaves set out);
//   `cart L P`    each cart (L 0 crates, 1 barrels) at each turn of its wheels (P of WHEEL.phases to a sixth of a turn).
// (The shutters are cut from the camp's own look by tools/godot_city_more_shutters.py, into the same folder.)
//   npx tsx tools/godot_city_more.ts [folder]   ([folder]: also some pictures enlarged, to look at)
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { gameSwitches } from './godot_switches';
import {
  CARTS, CART_TIE, LOAF_AT, OVEN, OVEN_FILM, OVEN_FLICKER, OVEN_FLUE, OVEN_MOUTH, SPOUT, SPOUT_FRAMES, SPOUT_LIP, SPOUT_LOOP, SPOUT_POOL,
  WATER, WHEEL, board, cart, oven, spoutAt, spoutRun,
} from '../src/art/city_more_moments';

paintWithoutCanvas();
gameSwitches();
const named: [string, Sprite][] = [];
for (let f = 0; f < SPOUT_FRAMES; f++) named.push([`spout ${f}`, spoutAt(Math.min(WATER.secs, f / WATER.fps))]);
for (let k = 0; k < SPOUT_LOOP; k++) named.push([`spout run ${k}`, spoutRun(k)]);
named.push(['oven cold', oven(0, 0)]);
for (let h = 1; h <= 4; h++) for (let k = 0; k < OVEN_FLICKER; k++) named.push([`oven heat ${h} ${k}`, oven(h / 4, k)]);
for (let n = 0; n <= 4; n++) named.push([`board ${n}`, board(n)]);
for (let l = 0; l < 2; l++) for (let p = 0; p < WHEEL.phases; p++) named.push([`cart ${l} ${p}`, cart(l, p / WHEEL.phases)]);

const W = 1024;
const pics: { name: string; x: number; y: number; w: number; h: number; ax: number; ay: number }[] = [];
let cx = 0;
let cy = 0;
let rowH = 0;
const cut: { p: Px; x0: number; y0: number; w: number; h: number }[] = [];
for (const [n, s] of named) {
  const p = paintingOf(s);
  // (cut down to what is painted in it, its anchor kept)
  let x0 = p.w;
  let y0 = p.h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (p.d[(y * p.w + x) * 4 + 3] === 0) continue;
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; }
  pics.push({ name: n, x: cx, y: cy, w, h, ax: s.ax * 2 - x0, ay: s.ay * 2 - y0 });
  cut.push({ p, x0, y0, w, h });
  cx += w + 1;
  rowH = Math.max(rowH, h);
}
const sheet = new Px(W, cy + rowH);
cut.forEach((c, i) => {
  const at = pics[i];
  for (let j = 0; j < c.h; j++) for (let x = 0; x < c.w; x++) {
    const o = ((c.y0 + j) * c.p.w + c.x0 + x) * 4;
    const d = ((at.y + j) * W + at.x + x) * 4;
    for (let k = 0; k < 4; k++) sheet.d[d + k] = c.p.d[o + k];
  }
});
/** A point of a piece's scene, as picture pixels from its anchor. */
const at = (w: readonly number[]): [number, number] => [(w[0] - w[1]) * 0.8, (w[0] + w[1]) * 0.4 - w[2]];
const OUT = 'godot/assets/city_more';
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/pics.png`, pngRGBA(sheet));
writeFileSync(`${OUT}/pics.json`, JSON.stringify({
  pics,
  spout: { at: [SPOUT.x, SPOUT.y], tiles: SPOUT.tiles, frames: SPOUT_FRAMES, fps: WATER.fps, loop: SPOUT_LOOP, secs: WATER.secs, run: WATER.run, clear: WATER.clear[1], lip: at(SPOUT_LIP), pool: at(SPOUT_POOL) },
  oven: { at: [OVEN.x, OVEN.y], tiles: OVEN.tiles, film: OVEN_FILM, flicker: OVEN_FLICKER, mouth: at(OVEN_MOUTH), flue: at(OVEN_FLUE), loaves: LOAF_AT.map(at) },
  carts: CARTS.map((c) => ({ load: c.load, from: c.from, to: c.to, tilesFrom: c.tilesFrom, tilesTo: c.tilesTo })),
  // (how far a cart rolls, in tiles, while its wheels turn a sixth; where its ropes are made fast)
  wheel: { phases: WHEEL.phases, sixth: (2 * Math.PI * WHEEL.r) / WHEEL.spokes / 40 },
  tie: CART_TIE.map(at),
}) + '\n');
console.log(`city more: ${named.length} pictures in a ${W}x${sheet.h} sheet`);

// (to look at: some enlarged three times, on the camp's dusk)
const look = process.argv[2];
if (look) {
  mkdirSync(look, { recursive: true });
  const K = 3;
  const want = ['spout 0', 'spout 3', 'spout 6', 'spout 11', 'spout 13', 'spout 17', 'spout 24', 'spout 32', `spout ${SPOUT_FRAMES - 1}`, 'spout run 1',
    'oven cold', 'oven heat 1 0', 'oven heat 4 2', 'board 0', 'board 4', 'cart 0 0', 'cart 0 3', 'cart 1 0'];
  for (const name of want) {
    const i = named.findIndex(([n]) => n === name);
    const c = cut[i];
    if (!c) continue;
    const big = new Px(c.w * K, c.h * K);
    for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) {
      const o = ((c.y0 + Math.floor(y / K)) * c.p.w + c.x0 + Math.floor(x / K)) * 4;
      const d = (y * big.w + x) * 4;
      const a = c.p.d[o + 3] / 255;
      const bg = [40, 30, 44];
      for (let k = 0; k < 3; k++) big.d[d + k] = Math.round(c.p.d[o + k] * a + bg[k] * (1 - a));
      big.d[d + 3] = 255;
    }
    writeFileSync(`${look}/${name.replace(/ /g, '_')}.png`, pngRGBA(big));
  }
}
