// The small last things, looked at: <out>.png, six times as large on three floors' own colours, once at one time, once as a black shape.
import fs from 'node:fs';
import { encodePng } from './png.mjs';
import { paintWithoutCanvas } from '../tests/helpers';
import * as L from '../src/art/last_things';
paintWithoutCanvas();
const T = [L.fallen(0, false), L.fallen(0, true), L.fallen(1, false), L.fallen(1, true), L.gold(0), L.gold(1), L.gold(2), L.life(0), L.life(1)];
const W = 1900, H = 1150, o = new Uint8Array(W * H * 4).fill(255);
const FL = [[34, 34, 92], [120, 70, 60], [205, 178, 130], [70, 76, 100]];
for (let i = 0; i < W * H; i++) { const c = FL[Math.min(3, Math.floor((i % W) / 475))]; o.set(c, i * 4); }
const put = (t: L.Thing, X: number, Y: number, k: number, flat = false): void => { for (let y = 0; y < t.h * k; y++) for (let x = 0; x < t.w * k; x++) {
  const q = (Math.floor(y / k) * t.w + Math.floor(x / k)) * 4, a = t.d[q + 3] / 255, j = ((Y + y) * W + X + x) * 4;
  if (!a || X + x >= W || Y + y >= H || (flat && a < 1)) continue;
  for (let c = 0; c < 3; c++) o[j + c] = flat ? 0 : o[j + c] * (1 - a) + t.d[q + c] * a;
} };
T.slice(0, 4).forEach((t, i) => { put(t, (i % 2) * 950 + 20, Math.floor(i / 2) * 480, 6); put(t, i * 475 + 60, 960, 1); put(t, i * 475 + 260, 960, 1, true); });
let x = 20; T.slice(4).forEach((t, i) => { put(t, x + 10, 1060 - 0, 2); x += t.w * 2 + 20; for (let q = 0; q < 4; q++) put(t, 475 * q + 60 + [0, 40, 90, 160, 200][i], 1010 + 10, 1); });
fs.writeFileSync(process.argv[2], encodePng(W, H, o));
