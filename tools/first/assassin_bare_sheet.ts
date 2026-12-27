// THE ASSASSIN'S BLOWS, BARE, picture by picture, beside a foe as he stands in the game: for posing and for the checker.
//   npx tsx tools/first/assassin_bare_sheet.ts <out.png> <move> [side] [times] [a row] [tiles to the foe] [every nth]
import { writeFileSync } from 'node:fs';
import type { V3 } from '../../src/art/skeleton';
import { Bare, paintBare, seer } from '../../src/art/first/assassin_bare';
import type { Side } from '../../src/art/first/assassin_bare';
import { AF_BODY, AF_DAGGER } from '../../src/art/first/assassin_bones';
import { MOVES, TILE, posed } from '../../src/art/first/assassin_moves';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, name, side = 'side', times = '2', row = '6', tiles = '1.2', nth = '1'] = process.argv.slice(2);
const names = name.split(','), K = Number(times), PER = Number(row), W = 230, H = 150, AX = 100, AY = 112;
const pics = names.flatMap((n) => Array.from({ length: Math.ceil(MOVES[n].frames / Number(nth)) }, (_, i) => ({ n, i: i * Number(nth) })));
const rows = Math.ceil(pics.length / PER), buf = Buffer.alloc(W * K * PER * H * K * rows * 4, 255);
const DIG = ['757', '262', '716', '717', '551', '747', '747', '711', '757', '757'];
void DIG;
pics.forEach(({ n, i }, k) => {
  const m = MOVES[n], { s, q } = posed(m, i / m.fps), px = paintBare(AF_BODY, s, q, side as Side, W, H, AX, AY, { blade: AF_DAGGER.tip });
  // (what the game carries him, his third: he is beyond the foe from the picture after the blow on)
  const thru = n === 'tap3', d = Number(tiles) * TILE, X = thru ? (i < 4 ? d : i === 4 ? 14 : -d * 1.0) : d;
  const g = new Bare(W, H, seer(side as Side, AX, AY), [120, 112, 128]), f = (x: number, y: number, z: number): V3 => [X + x, y, z], c: V3 = [0, 0, 0];
  if (n.startsWith('tap') && !n.includes('home')) { g.rod(f(0, 5, 0), f(-1, 4, 30), 3, 3.6, c); g.rod(f(0, -5, 0), f(-1, -4, 30), 3, 3.6, c); g.rod(f(0, 0, 30), f(-2, 0, 52), 6, 8, c); g.rod(f(-4, 0, 62), f(-4, 0, 64), 6.5, 6.5, c); }
  const cx = (k % PER) * W * K, cy = Math.floor(k / PER) * H * K, hot = i === m.hit;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const a = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, o = ((cy + y) * W * K * PER + cx + x) * 4, src = px.d[a + 3] ? px.d : g.px.d[a + 3] ? g.px.d : null, fl = Math.floor(y / K) === AY || x < 1 || y < 1;
    const base = fl ? [84, 80, 92] : hot ? [92, 62, 66] : [66, 62, 74];
    for (let z = 0; z < 3; z++) buf[o + z] = src ? src[a + z] : base[z];
    buf[o + 3] = 255;
  }
  // (its number, in ticks: tens long, ones short)
  for (let t = 0; t < Math.floor(i / 10) + (i % 10); t++) { const big = t < Math.floor(i / 10); for (let y = 0; y < (big ? 14 : 7); y++) for (let x = 0; x < 3; x++) { const o = ((cy + 6 + y) * W * K * PER + cx + 6 + t * 6 + x) * 4; buf[o] = 255; buf[o + 1] = 230; buf[o + 2] = 120; } }
});
writeFileSync(out, encodePng(W * K * PER, H * K * rows, buf));
