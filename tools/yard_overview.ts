// THE HEADSMAN'S YARD ANEW, A WHOLE LAYING LOOKED OVER (every 4th dot, no figures, clouds away), and its three numbers screen by screen:
//   npx tsx tools/yard_overview.ts <laying> <out.png>
import * as T from '../src/art/king_tomb';
import { layFloor2 } from './godot_king_tomb_views';
import { encodePng } from './png.mjs';
import fs from 'node:fs';
const [name, out] = process.argv.slice(2), L = layFloor2(name), S = 4;
const X0 = -L.h * 32, w = Math.ceil(((L.w + L.h) * 32) / S), h = Math.ceil(((L.w + L.h) * 16 + 300) / S), d = new Uint8Array(w * h * 4), top = new Uint8Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const c = T.look(X0 + x * S, y * S - 200, false).c, k = c ? T.COLOURS[c] : [34, 46, 85];
  d.set([k[0], k[1], k[2], 255], (y * w + x) * 4);
  top[y * w + x] = Math.max(...k);
}
fs.writeFileSync(out, encodePng(w, h, d));
// each screen he can stand on: his place at every 7th tile of floor
let n = 0, bad = 0; const lo = [0, 100, 255], where = ['', '', ''];
for (let j = 3; j < L.h; j += 7) for (let i = 3; i < L.w; i += 7) {
  if (L.tiles[j * L.w + i] !== 1) continue;
  const cx = ((i - j) * 32 - X0) / S, cy = ((i + j) * 16 + 200 - 34) / S, a: number[] = [];
  for (let y = -73; y < 73; y++) for (let x = -158; x < 158; x++) { const u = Math.round(cx + x), v = Math.round(cy + y); a.push(u < 0 || v < 0 || u >= w || v >= h ? 85 : top[v * w + u]); }
  a.sort((p, q) => p - q);
  const q = [(a.filter((v) => v < 16).length / a.length) * 100, (a.filter((v) => v >= 128).length / a.length) * 100, a[a.length >> 1]];
  n++;
  if (q[0] > 4 || q[1] < 12 || q[2] < 45) bad++;
  if (q[0] > lo[0]) (lo[0] = q[0]), (where[0] = `${i},${j}`);
  if (q[1] < lo[1]) (lo[1] = q[1]), (where[1] = `${i},${j}`);
  if (q[2] < lo[2]) (lo[2] = q[2]), (where[2] = `${i},${j}`);
}
console.log(`YARD ${name}: ${n} screens, ${bad} outside the numbers; most nearly black ${lo[0].toFixed(1)}% (${where[0]}), least light ${lo[1].toFixed(1)}% (${where[1]}), lowest middle ${lo[2]} (${where[2]})`);
