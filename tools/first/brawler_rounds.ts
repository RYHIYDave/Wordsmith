// A ROUND OF THE BRAWLER'S AS A STRIP OF PICTURES, or as a film's frames, seen from one side, the band moving with him as the game moves it.
//   npx tsx tools/first/brawler_rounds.ts <out.png | folder/> <stand|run|town> <side> [times] [pictures in the strip | pictures a second] [seconds]
import fs from 'node:fs';
import { BR_CANVAS as C, BandWalk, paintBrawler } from '../../src/art/first/brawler';
import type { BrSide } from '../../src/art/first/brawler';
import { posed } from '../../src/art/first/brawler_bones';
import { LOOPS } from '../../src/art/first/brawler_stand';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out = 'strip.png', name = 'run', side = 'frontL', times = '4', count = '10', secs = '0'] = process.argv.slice(2);
const L = LOOPS[name as keyof typeof LOOPS], k = Number(times), film = !out.endsWith('.png'), n = film ? Math.round(Number(secs || L.long) * Number(count)) : Number(count), dt = film ? 1 / Number(count) : L.long / n;
const [x0, y0, w, h] = (process.env.BOX ?? '-80,-100,160,136').split(',').map(Number), bg = (process.env.FLOOR ?? '88,86,96').split(',').map(Number);
const walk = new BandWalk(), W = w * k, H = h * k, sheet = film ? null : Buffer.alloc(W * n * H * 4);
if (film) fs.mkdirSync(out, { recursive: true });
const before = Math.ceil(2 / dt);
for (let i = -before; i < n; i++) {
  const t = i * dt, q = L.at(((t % L.long) + L.long) % L.long), s = posed(q);
  walk.step(s, dt, [L.pace, 0, 0], [0, 0, 0], name === 'town' ? 14 : 95);
  if (i < 0) continue;
  const d = paintBrawler(s, q, side as BrSide, { ends: walk.ends }).drawn.px.d, buf = sheet ?? Buffer.alloc(W * H * 4), ox = film ? 0 : i * W, SW = film ? W : W * n;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = C.ax + x0 + Math.floor(x / k), py = C.ay + y0 + Math.floor(y / k), j = (py * C.w + px) * 4, a = d[j + 3] / 255, o = (y * SW + ox + x) * 4;
    for (let e = 0; e < 3; e++) buf[o + e] = Math.round(d[j + e] * a + bg[e] * (1 - a));
    buf[o + 3] = 255;
  }
  if (film) fs.writeFileSync(`${out}/${String(i).padStart(4, '0')}.png`, encodePng(W, H, buf));
}
if (sheet) fs.writeFileSync(out, encodePng(W * n, H, sheet));
