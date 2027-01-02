// THE UNIQUE WEAPONS OF THE GLADIATOR, THE CANNONEER, THE NECROMANCER (and the Demon's claws) IN THE HAND, to look at (job SKINS TWO, 2 January 2027).
//   npx tsx tools/first/skins_two.ts <out.png> <times> <hero>:<skin|->:<move>:<picture>:<side,side> ...        a row each;  heroes: gladiator two cannoneer necromancer demon
//   CROP=x,y,w,h (from the floor point: left, up, wide, high)   BG=r,g,b   COLS=n (cells in a row, one long row broken)
import { writeFileSync } from 'node:fs';
import { paintWithoutCanvas } from '../../tests/helpers';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
import { cellOf } from './skins_two_cell';
paintWithoutCanvas();
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), E = process.env, [L, U, W, H] = (E.CROP ?? '60,110,120,130').split(',').map(Number), BG = (E.BG ?? '74,70,84').split(',').map(Number);
let cells = rows.map((r) => { const [hero, skin, move, f, sides] = r.split(':'); return f.split(',').flatMap((i) => sides.split(',').map((s) => cellOf(hero, skin === '-' ? '' : skin, move, Number(i), s))); });
if (E.COLS) { const all = cells.flat(), n = Number(E.COLS); cells = Array.from({ length: Math.ceil(all.length / n) }, (_, i) => all.slice(i * n, i * n + n)); }
const C = Math.max(...cells.map((c) => c.length)), OW = C * W * K, OH = cells.length * H * K, o = Buffer.alloc(OW * OH * 4);
for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
  const c = cells[Math.floor(y / (H * K))][Math.floor(x / (W * K))], u = Math.floor((x % (W * K)) / K), v = Math.floor((y % (H * K)) / K), i = (y * OW + x) * 4;
  let p = BG;
  if (c) { const X = c.ax - L + u, Y = c.ay - U + v, j = (Y * c.w + X) * 4; if (X >= 0 && Y >= 0 && X < c.w && Y < c.h && c.d[j + 3] > 127) p = [c.d[j], c.d[j + 1], c.d[j + 2]]; else if (v === U && u % 6 < 2) p = BG.map((q) => q + 18); }
  o[i] = p[0]; o[i + 1] = p[1]; o[i + 2] = p[2]; o[i + 3] = 255;
}
writeFileSync(out, encodePng(OW, OH, o));
console.log(out, OW, OH);
