// THE GIANT CENTIPEDE'S MOVES LAID OUT TO LOOK AT (src/art/troll_way_clips.ts centipede):  node <bundle> <out.png> <list> <side> <frames,...> [columns] [scale]     each picture on its foot, on the jungle's green
import fs from 'node:fs';
import { YAWS, CLIPS } from '../src/art/troll_way_clips';
import { beast, shade } from '../src/art/troll_way_beasts';
import { encodePng } from './png.mjs';
const [out, list, side, fr, cols = '6', scale = '2'] = process.argv.slice(2), v = Number(side), C = CLIPS.centipede[list], F = fr.split(',').map(Number), n = Math.min(Number(cols), F.length), K = Number(scale), W = 190, H = 150, AX = 95, AY = 112;
const w = n * W, h = Math.ceil(F.length / n) * H, d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) d.set([121, 142, 82, 255], i * 4);
F.forEach((f, q) => {
  const P = C.at(f, v), a = beast(P, YAWS[v]), s = shade(P, YAWS[v]), X = (q % n) * W + AX, Y = Math.floor(q / n) * H + AY;
  const put = (x: number, y: number, c: number[], k: number): void => { if (Math.abs(x - X) >= AX || y < Y - AY || y >= Y - AY + H || x < 0 || x >= w) return; const o = (y * w + x) * 4; for (let j = 0; j < 3; j++) d[o + j] = d[o + j] * (1 - k) + c[j] * k; };
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.d[j * s.w + i]) put(X + i - s.ax, Y + j - s.ay, [14, 16, 44], 0.42);
  for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) { const o = (j * a.w + i) * 4; if (a.d[o + 3]) put(X + i - a.ax, Y + j - a.ay, [a.d[o], a.d[o + 1], a.d[o + 2]], a.d[o + 3] / 255); }
  for (let i = -3; i < 4; i++) put(X + i, Y, [255, 255, 255], 0.5);
});
const b = new Uint8Array(w * K * h * K * 4); for (let j = 0; j < h * K; j++) for (let i = 0; i < w * K; i++) { const o = (Math.floor(j / K) * w + Math.floor(i / K)) * 4; b.set(d.subarray(o, o + 4), (j * w * K + i) * 4); }
fs.writeFileSync(out, encodePng(w * K, h * K, b));
