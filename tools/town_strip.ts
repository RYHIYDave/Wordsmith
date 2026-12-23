// A MOVE OF ONE OF THE OASIS TOWN'S FOUR frame by frame, to look at: node --import tsx tools/town_strip.ts <kind> <move,move..> <sides 0123> <out.png> [every] [cols] [zoom]
// (each frame where the move carries it, cut to a box of its own size; the floor in stones so that a foot that slides is seen)
import fs from 'node:fs';
import { TOWN, clipOf, townFrame } from '../src/art/town_looks';
import { Fig } from '../src/art/desert_kit';
import { project } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const [kind, moves, sides, out, every0, cols0, zoom0] = process.argv.slice(2);
const K = TOWN[kind];
const cells: { d: Uint8ClampedArray; x: number; y: number; w: number; h: number; W: number; hit: boolean }[] = [];
let [x0, y0, x1, y1] = [9999, 9999, 0, 0];
for (const m of moves.split(',')) for (const s of sides) {
  const c = clipOf(kind, m);
  for (let f = 0; f < c.frames; f += Number(every0 ?? 2)) {
    const px = townFrame(kind, m, f, Number(s));
    const b = px.bounds(1) ?? { x: K.C.ax, y: K.C.ay, w: 1, h: 1 };
    if (b.x <= 0 || b.y <= 0 || b.x + b.w >= px.w || b.y + b.h >= px.h) console.log(`CUT OFF ${kind} ${m} ${f} side ${s}`);
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h);
    const q = project(new Fig(K.yaws[Number(s)]).W([...(c.carry?.(f) ?? [0, 0]), 0] as [number, number, number]), 'front');
    cells.push({ d: px.d, x: q[0], y: q[1], w: px.w, h: px.h, W: px.w, hit: Math.abs((c.hit ?? -99) - f) < Number(every0 ?? 2) / 2 });
  }
}
const cw = x1 - x0 + 4;
const ch = y1 - y0 + 4;
const cols = Number(cols0 ?? 10);
const z = Number(zoom0 ?? 2);
const W = cw * cols;
const H = ch * Math.ceil(cells.length / cols);
const o = new Uint8ClampedArray(W * z * H * z * 4);
cells.forEach((c, n) => {
  const X = (n % cols) * cw;
  const Y = Math.floor(n / cols) * ch;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((y + y0 - 2) * c.W + x + x0 - 2) * 4;
    const a = c.d[i + 3] ?? 0;
    const gx = x + x0 - 2 - K.C.ax + c.x;
    const gy = (y + y0 - 2 - K.C.ay + c.y) * 2;
    const t = (Math.floor((gx + gy) / 39) + Math.floor((gx - gy) / 39)) & 1;
    const back = x === 0 || y === 0 ? [30, 24, 50] : c.hit && y < 4 ? [230, 60, 90] : t ? [98, 96, 136] : [88, 84, 122];
    for (let j = 0; j < z; j++) for (let k = 0; k < z; k++) { const q = (((Y + y) * z + j) * W * z + (X + x) * z + k) * 4; for (let e = 0; e < 3; e++) o[q + e] = back[e] * (1 - a / 255) + (c.d[i + e] ?? 0) * (a / 255); o[q + 3] = 255; }
  }
});
fs.writeFileSync(out, encodePng(W * z, H * z, o));
console.log(`${out}: ${cells.length} frames, ${W * z} x ${H * z}`);
