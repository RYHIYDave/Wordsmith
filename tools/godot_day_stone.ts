// THE GODOT PORT: THE DAY STONE (src/art/day_stone.ts), for godot/scripts/daily/day_stone.gd: godot/assets/daily/pics.png + pics.json,
// a picture pixel a Godot unit: { "pics": { "<name>": [x, y, w, h, ax, ay], ... }, "seats": [[x, y], ...] (from its foot's place) }.
//   npx tsx tools/godot_day_stone.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { gameSwitches } from './godot_switches';
import { SEATS, STONE_FRAMES, dayStone, onFace, seal } from '../src/art/day_stone';

paintWithoutCanvas();
gameSwitches();
const named: [string, Sprite][] = [['stone', dayStone(-1)], ['seal', seal(false)], ['clean', seal(true)]];
for (let f = 0; f < STONE_FRAMES; f++) named.push([`light ${f}`, dayStone(f)]);
const W = 512;
const pics: Record<string, number[]> = {};
const cut = named.map(([n, s]) => {
  const p = paintingOf(s);
  let x0 = p.w, y0 = p.h, x1 = 0, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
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
mkdirSync('godot/assets/daily', { recursive: true });
writeFileSync('godot/assets/daily/pics.png', pngRGBA(sheet));
writeFileSync('godot/assets/daily/pics.json', JSON.stringify({ pics, seats: SEATS.map(([x, z]) => onFace(x, z).map((v) => Math.round(v))) }) + '\n');
console.log(`day stone: ${named.length} pictures in a ${W}x${sheet.h} sheet`, pics.stone);
