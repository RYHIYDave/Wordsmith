// THE GODOT PORT: THE WAYPOINT HOME (src/art/home_way.ts), for godot/scripts/home_way.gd (one_floor.gd ONE_FLOOR, off):
// godot/assets/home_way/pics.png + pics.json, a picture pixel a Godot unit: { "<name>": [x, y, w, h, ax, ay], ... }.
//   npx tsx tools/godot_home_way.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { gameSwitches } from './godot_switches';
import { CRYPT_FLOORS } from '../src/art/crypt';
import { HOME_FRAMES, broken, chunk, cracks, puff, ringStone, standingStone, well } from '../src/art/home_way';

paintWithoutCanvas();
gameSwitches();
const named: [string, Sprite][] = [['big', ringStone(-1)], ['small', ringStone(-1, false)], ['tall', standingStone(112, 1, -1)], ['low', standingStone(88, 2, -1)], ['broken', broken()]];
for (let f = 0; f < HOME_FRAMES; f++) {
  named.push([`big ${f}`, ringStone(f)], [`small ${f}`, ringStone(f, false)], [`tall ${f}`, standingStone(112, 1, f)], [`low ${f}`, standingStone(88, 2, f)]);
  named.push([`well ${f}`, well(CRYPT_FLOORS[1], 'x', f)], [`welly ${f}`, well(CRYPT_FLOORS[1], 'y', f)]);
}
for (const n of [1, 2]) named.push([`well of ${n}`, well(CRYPT_FLOORS[n - 1], 'x', -1)], [`welly of ${n}`, well(CRYPT_FLOORS[n - 1], 'y', -1)]);
for (let k = 1; k <= 6; k++) named.push([`cracks ${k}`, cracks(k / 6)]);
for (let k = 0; k < 6; k++) named.push([`chunk ${k}`, chunk(k)]);
for (let k = 0; k < 5; k++) named.push([`puff ${k}`, puff(k)]);

const W = 1024;
const pics: Record<string, number[]> = {};
const cut = named.map(([n, s]) => {
  const p = paintingOf(s);
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (p.d[(y * p.w + x) * 4 + 3] === 0) continue;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
  return { n, s, p, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}).sort((a, b) => b.h - a.h);
let cx = 0, cy = 0, rowH = 0;
for (const c of cut) {
  if (cx + c.w > W) { cx = 0; cy += rowH + 1; rowH = 0; }
  pics[c.n] = [cx, cy, c.w, c.h, c.s.ax * 2 - c.x0, c.s.ay * 2 - c.y0];
  cx += c.w + 1;
  rowH = Math.max(rowH, c.h);
}
const sheet = new Px(W, cy + rowH);
for (const c of cut) for (let j = 0; j < c.h; j++) for (let x = 0; x < c.w; x++) {
  const o = ((c.y0 + j) * c.p.w + c.x0 + x) * 4;
  const d = ((pics[c.n][1] + j) * W + pics[c.n][0] + x) * 4;
  for (let k = 0; k < 4; k++) sheet.d[d + k] = c.p.d[o + k];
}
const OUT = 'godot/assets/home_way';
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/pics.png`, pngRGBA(sheet));
writeFileSync(`${OUT}/pics.json`, JSON.stringify(pics) + '\n');
console.log(`home way: ${named.length} pictures in a ${W}x${sheet.h} sheet`);
