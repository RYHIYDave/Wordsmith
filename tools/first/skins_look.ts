// LOOKING AT THE UNIQUE WEAPONS IN THE HEROES' HANDS while they are being drawn (the Assassin's, the Spellslinger's, the Cleric's).
//   npx tsx tools/first/skins_look.ts hero=assassin arms=patience,shears shots=stand:0:frontL,tap4:6:frontL out=<png> [k=3] [crop=x0,y0,x1,y1 from the floor point] [floor=46,42,60]
// One row a weapon, one column a picture (move:picture:side); `arms=plain` the hero with the weapon he has now. What his blow leaves in the air is laid over him as the game lays it.
import fs from 'node:fs';
import { shownWith } from './skins_shown';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const arg: Record<string, string> = Object.fromEntries(process.argv.slice(2).map((a) => a.split(/=(.*)/s).slice(0, 2) as [string, string]));
const k = Number(arg.k ?? 3), arms = arg.arms.split(','), shots = arg.shots.split(',').map((s) => s.split(':') as [string, string, string]), b = (arg.floor ?? '62,58,74').split(',').map(Number);
const grid = arms.map((a) => shots.map(([m, i, side]) => shownWith(arg.hero, a === 'plain' ? undefined : a, m, Number(i), side)));
const { ax, ay, w: W, h: H } = grid[0][0];
let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
if (arg.crop) [x0, y0, x1, y1] = arg.crop.split(',').map(Number).map((v, i) => v + (i % 2 ? ay : ax));
else { for (const p of grid.flat()) for (let i = 0; i < W * H; i++) if (p.d[i * 4 + 3]) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 -= 3; y0 -= 3; x1 += 4; y1 += 4; }
const w = x1 - x0, h = y1 - y0, OW = w * k * shots.length, OH = h * k * arms.length, buf = Buffer.alloc(OW * OH * 4);
grid.forEach((row, r) => row.forEach((p, c) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
  const X = x0 + Math.floor(x / k), Y = y0 + Math.floor(y / k), i = (Y * W + X) * 4, a = X < 0 || Y < 0 || X >= W || Y >= H ? 0 : p.d[i + 3] / 255, o = ((r * h * k + y) * OW + c * w * k + x) * 4;
  const el = ((X - ax) / 24) ** 2 + ((Y - ay) / 12) ** 2 < 1 ? 0.72 : 1;
  for (let n = 0; n < 3; n++) buf[o + n] = Math.round((a ? p.d[i + n] * a : 0) + b[n] * el * (1 - a)); buf[o + 3] = 255;
} }));
fs.writeFileSync(arg.out, encodePng(OW, OH, buf));
console.log(`${OW} x ${OH}, each ${w} x ${h} from ${x0 - ax},${y0 - ay}`);
