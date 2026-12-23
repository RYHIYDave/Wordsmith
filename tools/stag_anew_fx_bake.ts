// HIS WALL AND HIS SHOOTS BAKED (src/art/stag_anew_fx.ts):  npx tsx tools/stag_anew_fx_bake.ts
// Makes godot/assets/fx/stag_anew_fx.png and .json: {wall: [kind][frame], shoot: [hot][kind][step]}, each [x, y, w, h, ax, ay] in the sheet's dots, two to a game pixel.
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { FX_CANVAS, SHOOT_KINDS, SHOOT_STEPS, WALL_FRAMES, WALL_KINDS, shootAnew, wallAnew } from '../src/art/stag_anew_fx';
import { encodePng } from './png.mjs';
const pics: { p: Px; x0: number; y0: number; w: number; h: number; x: number; y: number }[] = [];
const put = (p: Px): number => {
  let x0 = p.w, x1 = 0, y0 = p.h, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) { x0 = x1 = FX_CANVAS.ax; y0 = y1 = FX_CANVAS.ay; }
  if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log('CUT', pics.length);
  pics.push({ p, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, x: 0, y: 0 });
  return pics.length - 1;
};
const wall = Array.from({ length: WALL_KINDS }, (_, k) => Array.from({ length: WALL_FRAMES.all }, (_, i) => put(wallAnew(k, i))));
const shoot = ([0, 1] as const).map((hot) => Array.from({ length: SHOOT_KINDS }, (_, k) => Array.from({ length: SHOOT_STEPS }, (_, i) => put(shootAnew(k, i, hot)))));
const W = 1536;
let x = 0, y = 0, row = 0;
for (const q of [...pics].sort((a, b) => b.h - a.h)) { if (x + q.w > W) { x = 0; y += row + 1; row = 0; } q.x = x; q.y = y; x += q.w + 1; row = Math.max(row, q.h); }
const H = y + row, d = Buffer.alloc(W * H * 4);
for (const q of pics) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) for (let c = 0; c < 4; c++) d[((q.y + j) * W + q.x + i) * 4 + c] = q.p.d[((q.y0 + j) * q.p.w + q.x0 + i) * 4 + c];
mkdirSync('godot/assets/fx', { recursive: true });
const png = encodePng(W, H, d), cell = (n: number): number[] => { const q = pics[n]; return [q.x, q.y, q.w, q.h, FX_CANVAS.ax - q.x0, FX_CANVAS.ay - q.y0]; };
writeFileSync('godot/assets/fx/stag_anew_fx.png', png);
writeFileSync('godot/assets/fx/stag_anew_fx.json', JSON.stringify({ frames: WALL_FRAMES, wall: wall.map((r) => r.map(cell)), shoot: shoot.map((a) => a.map((r) => r.map(cell))) }));
console.log(`${pics.length} pictures, ${W} by ${H}, ${(W * H * 4 / 1e6).toFixed(1)} MB open, ${(png.length / 1e6).toFixed(2)} MB on disk`);
