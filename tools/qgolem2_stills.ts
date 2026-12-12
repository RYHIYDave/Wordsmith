// THE QUARRY GOLEM REDRAWN: STILLS (a sheet of chosen frames from chosen sides, for a look), beside the Brute redrawn for its size.
//   node node_modules/tsx/dist/cli.mjs tools/qgolem2_stills.ts <out.png> <list:frame:side,...> [scale]
import fs from 'node:fs';
import { Px } from '../src/engine/px';
import { qgPainted } from '../src/art/qgolem2_art';
import { brPainted } from '../src/art/brute2_art';
import { btPainted } from '../src/art/bat2_art';
import { wfPainted } from '../src/art/wolf2_art';
import { rbPainted } from '../src/art/rubbling2_art';
import { lcPainted } from '../src/art/leech2_art';
import { ikPainted } from '../src/art/inkling2_art';
import { dvPainted } from '../src/art/devil2_moves';
import { eyPainted } from '../src/art/eyespawn2_art';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const out = process.argv[2];
const picks = (process.argv[3] ?? 'idle:0:0,idle:0:1,idle:0:2,idle:0:3').split(',');
const S = Number(process.argv[4] ?? 2);
const cells: Px[] = picks.map((p) => {
  const [l, i, v] = p.split(':');
  if (l === 'brute') return brPainted('idle', 0, Number(v)).px;
  if (l.startsWith('bat.')) return btPainted(l.slice(4), Number(i), Number(v)).px;
  if (l.startsWith('wolf.')) return wfPainted(l.slice(5), Number(i), Number(v)).px;
  if (l.startsWith('rub.')) return rbPainted(l.slice(4), Number(i), Number(v)).px;
  if (l.startsWith('lc.')) return lcPainted(l.slice(3), Number(i), Number(v)).px;
  if (l.startsWith('ik.')) return ikPainted(l.slice(3), Number(i), Number(v)).px;
  if (l.startsWith('dv.')) return dvPainted(l.slice(3), Number(i), Number(v)).px;
  if (l.startsWith('ey.')) return eyPainted(l.slice(3), Number(i), Number(v)).px;
  return qgPainted(l, Number(i), Number(v)).px;
});
const cw = Math.max(...cells.map((c) => c.w));
const ch = Math.max(...cells.map((c) => c.h));
const W = cw * cells.length * S;
const H = ch * S;
const d = new Uint8ClampedArray(W * H * 4);
// (BG=rrggbb: a ground of that colour, to see it against a floor)
const bg = process.env.BG ? [0, 2, 4].map((k) => parseInt(process.env.BG!.slice(k, k + 2), 16)) : [0x1e, 0x1c, 0x2a];
for (let i = 0; i < W * H; i++) {
  d[i * 4] = bg[0];
  d[i * 4 + 1] = bg[1];
  d[i * 4 + 2] = bg[2];
  d[i * 4 + 3] = 255;
}
cells.forEach((c, n) => {
  const ox = n * cw * S + Math.floor(((cw - c.w) * S) / 2);
  const oy = (ch - c.h) * S;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const j = (y * c.w + x) * 4;
    if (!c.d[j + 3]) continue;
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
      const k = ((oy + y * S + a) * W + ox + x * S + b) * 4;
      d[k] = c.d[j];
      d[k + 1] = c.d[j + 1];
      d[k + 2] = c.d[j + 2];
      d[k + 3] = 255;
    }
  }
});
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
console.log(`wrote ${out}: ${cells.length} frames`);
