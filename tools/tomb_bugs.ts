// THE SCARABS' SHEET: node --import tsx tools/tomb_bugs.ts <out dir>: scarab.png, scarab.json (each picture's place, size and foot point).
import fs from 'node:fs';
import { BUG, BUG_KINDS, COATS, SIZES, bug } from '../src/art/tomb_bugs';
import { encodePng } from './png.mjs';

const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const W = 512;
let [x, y, row] = [0, 0, 0];
const at: Record<string, number[][]> = {};
const put: { x: number; y: number; w: number; h: number; d: Buffer }[] = [];
for (const k of BUG_KINDS) for (let size = 0; size < SIZES.length; size++) for (let coat = 0; coat < COATS; coat++) for (let way = 0; way < k.ways; way++) for (let step = 0; step < k.steps; step++) {
  const px = bug(k.name, way, step, coat, size);
  const b = px.bounds(2) as { x: number; y: number; w: number; h: number };
  if (b.x <= 0 || b.y <= 0 || b.x + b.w >= px.w || b.y + b.h >= px.h) console.log(`CUT: ${k.name} ${way} ${step} ${size}`);
  if (x + b.w + 1 > W) { x = 0; y += row + 1; row = 0; }
  const d = Buffer.alloc(b.w * b.h * 4);
  for (let j = 0; j < b.h; j++) Buffer.from(px.d.buffer, px.d.byteOffset + ((b.y + j) * px.w + b.x) * 4, b.w * 4).copy(d, j * b.w * 4);
  put.push({ x, y, w: b.w, h: b.h, d });
  (at[k.name] ??= []).push([x, y, b.w, b.h, b.x - BUG.ax, b.y - BUG.ay]);
  x += b.w + 1;
  row = Math.max(row, b.h);
}
const H = y + row;
const S = Buffer.alloc(W * H * 4);
for (const p of put) for (let j = 0; j < p.h; j++) p.d.copy(S, ((p.y + j) * W + p.x) * 4, j * p.w * 4, (j + 1) * p.w * 4);
fs.writeFileSync(`${out}/scarab.png`, encodePng(W, H, S));
fs.writeFileSync(`${out}/scarab.json`, JSON.stringify({ kinds: BUG_KINDS, coats: COATS, sizes: SIZES.length, at }));
console.log(`SCARABS ${put.length} pictures, ${W} x ${H}: ${Math.round((W * H) / 1024)} KB at one byte a dot`);
