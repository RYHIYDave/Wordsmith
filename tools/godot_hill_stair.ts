// THE GODOT PORT: THE CITY TOWN'S HILL STAIR (src/art/hill_stair.ts), for godot/scripts/city_stair.gd (main.gd
// CITY_MOMENTS_STAIR, off): godot/assets/hill_stair/pics.png + pics.json, two picture pixels to a game pixel (a picture pixel a
// Godot unit), every picture anchored on the archway's middle on the house fronts' line (`at`, the camp's (28.4, 14); `tiles`, those
// its passage opens):
//   `arch`        the archway, its lantern, the passage and the stair climbing away (there always, with the switch on);
//   `chains`      the Order's chains and seal at each frame of their breaking (FILM.frames over FILM.secs): the first is the
//                 still before (the seal whole, burning), the last the still after (the chains heaped at the jambs' feet);
//   `lantern`, `seal`: where the lantern's glass and the seal's middle are, picture pixels from the anchor (for the glows).
//   npx tsx tools/godot_hill_stair.ts [folder]   ([folder]: also each picture enlarged, to look at)
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { gameSwitches } from './godot_switches';
import { FILM, HILL_STAIR, LANTERN_AT, SEAL, chainsFrame, hillArch } from '../src/art/hill_stair';

paintWithoutCanvas();
gameSwitches();
const named: [string, Sprite][] = [['arch', hillArch()]];
for (let f = 0; f < FILM.frames; f++) named.push([`chains ${f}`, chainsFrame(f)]);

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
  // (s.ax, s.ay: the anchor in game pixels; two picture pixels to one)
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
const at = (w: readonly number[]): [number, number] => [(w[0] - w[1]) * 0.8, (w[0] + w[1]) * 0.4 - w[2]];
const OUT = 'godot/assets/hill_stair';
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/pics.png`, pngRGBA(sheet));
writeFileSync(`${OUT}/pics.json`, JSON.stringify({
  at: [HILL_STAIR.x, HILL_STAIR.y],
  tiles: HILL_STAIR.tiles,
  pics,
  film: { frames: FILM.frames, secs: FILM.secs, pale: FILM.pale, crack: FILM.crack, burst: FILM.burst, drop: FILM.drop, still: FILM.still },
  lantern: at(LANTERN_AT),
  seal: at([SEAL.x, SEAL.y, SEAL.z]),
}) + '\n');
console.log(`hill stair: ${named.length} pictures in a ${W}x${sheet.h} sheet`);

// (to look at: each enlarged three times, on the camp's dusk)
const look = process.argv[2];
if (look) {
  mkdirSync(look, { recursive: true });
  const K = 3;
  for (const i of [0, 1, 8, 14, 18, 22, 28, FILM.frames]) {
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
    writeFileSync(`${look}/${named[i][0].replace(' ', '_')}.png`, pngRGBA(big));
  }
}
