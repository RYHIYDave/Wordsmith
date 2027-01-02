// THE WOOD'S SMALL WOLF LOOKED AT (src/art/wood_wolf.ts), beside the one it replaces: npx tsx tools/wood_wolf_look.ts <out.png> [list:picture ...]
//   four sides across, one row a picture, three times enlarged, on the gold of the leaves; WS_OLD=1: the old one in the right half
import fs from 'node:fs';
import { WOLF_GHOSTS } from '../src/art/wolf_picked_art';
import { LIST, paintWolf } from '../src/art/wolf_picked';
import { WOOD_LIST, paintWoodWolf } from '../src/art/wood_wolf';
import { encodePng } from './png.mjs';
const [out, ...want] = process.argv.slice(2), rows = want.length ? want : ['idle:0', 'walk:0', 'walk:4', 'walk:8', 'attack:14'], Z = 3, CW = 130, CH = 84, two = process.env.WS_OLD === '1', cols = two ? 8 : 4, W = cols * CW * Z, Hh = rows.length * CH * Z, d = new Uint8Array(W * Hh * 4);
for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) d.set((x >> 3) % 9 === 0 && (y >> 3) % 7 === 0 ? [124, 92, 58, 255] : [140, 104, 62, 255], (y * W + x) * 4);
rows.forEach((w, r) => { const [l, f] = w.split(':'); for (let c = 0; c < cols; c++) {
  const g = WOLF_GHOSTS[l].of(Number(f)), old = c > 3, p = old ? paintWolf(g, c - 4) : paintWoodWolf(g, c), pal = old ? LIST.pal : WOOD_LIST.pal;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const X = x - CW / 2 + p.ax, Y = y - 62 + p.ay; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue; const n = p.d[Math.floor(Y) * p.w + Math.floor(X)]; if (!n) continue; const q = pal[n]; for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) { const k = ((r * CH + y) * Z + j) * W + (c * CW + x) * Z + i, a = q[3] / 255; for (let e = 0; e < 3; e++) d[k * 4 + e] = Math.round(d[k * 4 + e] * (1 - a) + q[e] * a); } }
} });
fs.writeFileSync(out, encodePng(W, Hh, d));
