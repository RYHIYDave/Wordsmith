// HIS WALL AND HIS SHOOTS BAKED (src/art/stag_anew_fx.ts):  npx tsx tools/stag_anew_fx_bake.ts
// Makes godot/assets/fx/stag_anew_fx.png and .json: {wall: [kind][frame], shoot: [hot][kind][step]}, pine: {up: [step], down: [way][frame]}, each [x, y, w, h, ax, ay] in the sheet's dots, two to a game pixel.
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { FX_CANVAS, PINE, PINE_CANVAS, pineAnew, SHOOT_KINDS, SHOOT_STEPS, WALL_FRAMES, WALL_KINDS, shootAnew, wallAnew } from '../src/art/stag_anew_fx';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const pics: { p: Px; x0: number; y0: number; w: number; h: number; x: number; y: number; ax: number; ay: number }[] = [];
const put = (p: Px, C: { ax: number; ay: number } = FX_CANVAS): number => {
  let x0 = p.w, x1 = 0, y0 = p.h, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) { x0 = x1 = C.ax; y0 = y1 = C.ay; }
  if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log('CUT', pics.length);
  pics.push({ p, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, x: 0, y: 0, ax: C.ax, ay: C.ay });
  return pics.length - 1;
};
const wall = Array.from({ length: WALL_KINDS }, (_, k) => Array.from({ length: WALL_FRAMES.all }, (_, i) => put(wallAnew(k, i))));
const shoot = ([0, 1] as const).map((hot) => Array.from({ length: SHOOT_KINDS }, (_, k) => Array.from({ length: SHOOT_STEPS }, (_, i) => put(shootAnew(k, i, hot)))));
const W = 1536;
let x = 0, y = 0, row = 0;
for (const q of [...pics].sort((a, b) => b.h - a.h)) { if (x + q.w > W) { x = 0; y += row + 1; row = 0; } q.x = x; q.y = y; x += q.w + 1; row = Math.max(row, q.h); }
const H = y + row, d = Buffer.alloc(W * H * 4);
for (const q of pics) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) for (let c = 0; c < 4; c++) d[((q.y + j) * W + q.x + i) * 4 + c] = q.p.d[((q.y0 + j) * q.p.w + q.x0 + i) * 4 + c];
// THE PINE at the end of his lane, as it comes up and each of its eight ways down: a sheet of its own, one byte a dot, each a place in its list of colours (stag_anew_pine_ink.png)
const first = pics.length, up = Array.from({ length: PINE.rise }, (_, i) => put(pineAnew(i), PINE_CANVAS)), falls = Array.from({ length: PINE.ways }, (_, w) => Array.from({ length: PINE.fall + PINE.sink }, (_q, i) => put(pineAnew(0, w, i), PINE_CANVAS)));
const PW = 2048, mine = pics.slice(first);
x = 0; y = 0; row = 0;
for (const q of [...mine].sort((a, b) => b.h - a.h)) { if (x + q.w > PW) { x = 0; y += row + 1; row = 0; } q.x = x; q.y = y; x += q.w + 1; row = Math.max(row, q.h); }
const PH = y + row, g = new Uint8Array(PW * PH), ink = Buffer.alloc(256 * 4), many = new Map<number, number>(), rgb = (q: (typeof pics)[0], i: number, j: number): number => { const o = ((q.y0 + j) * q.p.w + q.x0 + i) * 4; return q.p.d[o + 3] < 128 ? -1 : (q.p.d[o] << 16) | (q.p.d[o + 1] << 8) | q.p.d[o + 2]; };
for (const q of mine) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = rgb(q, i, j); if (c >= 0) many.set(c, (many.get(c) ?? 0) + 1); }
const kept = [...many].sort((a, b) => b[1] - a[1]).map(([c]) => c), list = kept.slice(0, 255), far = (a: number, b: number): number => ((a >> 16) - (b >> 16)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 + ((a & 255) - (b & 255)) ** 2, place = new Map(kept.map((c) => [c, 1 + list.reduce((p, l, i) => (far(c, l) < far(c, list[p]) ? i : p), 0)]));
list.forEach((c, i) => ink.set([c >> 16, (c >> 8) & 255, c & 255, 255], (i + 1) * 4));
for (const q of mine) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = rgb(q, i, j); if (c >= 0) g[(q.y + j) * PW + q.x + i] = place.get(c)!; }
const pine = encodeGrey(PW, PH, g), pcell = (n: number): number[] => { const q = pics[n]; return [q.x, q.y, q.w, q.h, q.ax - q.x0, q.ay - q.y0]; };
writeFileSync('godot/assets/fx/stag_anew_pine.png', pine);
writeFileSync('godot/assets/fx/stag_anew_pine_ink.png', encodePng(256, 1, ink));
console.log(`the pine: ${PW} by ${PH}, ${(PW * PH / 1e6).toFixed(1)} MB open, ${(pine.length / 1e6).toFixed(2)} MB on disk, ${kept.length} colours`);
mkdirSync('godot/assets/fx', { recursive: true });
const png = encodePng(W, H, d), cell = (n: number): number[] => { const q = pics[n]; return [q.x, q.y, q.w, q.h, q.ax - q.x0, q.ay - q.y0]; };
writeFileSync('godot/assets/fx/stag_anew_fx.png', png);
writeFileSync('godot/assets/fx/stag_anew_fx.json', JSON.stringify({ frames: WALL_FRAMES, pine: { fps: PINE.fps, fall: PINE.fall, up: up.map(pcell), down: falls.map((r) => r.map(pcell)) }, wall: wall.map((r) => r.map(cell)), shoot: shoot.map((a) => a.map((r) => r.map(cell))) }));
console.log(`${pics.length} pictures, ${W} by ${H}, ${(W * H * 4 / 1e6).toFixed(1)} MB open, ${(png.length / 1e6).toFixed(2)} MB on disk`);
