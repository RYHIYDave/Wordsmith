// EVERY PICTURE OF HIS BLOWS IN A ROW, painted, from one side:  npx tsx tools/first/assassin_strip.ts out=<png> moves=tap1,tap2 side=front [k=1] [per=12] [floor=grey] [crop=x0,y0,x1,y1] [nth=1]
import { writeFileSync } from 'node:fs';
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { frame } from '../../src/art/first/assassin_frames';
import { MOVES } from '../../src/art/first/assassin_moves';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const arg: Record<string, string> = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=') as [string, string]));
const FLOOR: Record<string, number[]> = { dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const K = Number(arg.k ?? 1), PER = Number(arg.per ?? 12), fl = FLOOR[arg.floor ?? 'grey'], nth = Number(arg.nth ?? 1), [x0, y0, x1, y1] = (arg.crop ?? '-95,-125,105,60').split(',').map(Number), W = x1 - x0, H = y1 - y0;
const pics = arg.moves.split(',').flatMap((n) => Array.from({ length: Math.ceil(MOVES[n].frames / nth) }, (_, i) => [n, i * nth] as const)), rows = Math.ceil(pics.length / PER), buf = Buffer.alloc(W * K * PER * H * K * rows * 4);
pics.forEach(([n, i], c) => {
  const px = frame(n, i, (arg.side ?? 'front') as AfSide).px, hot = MOVES[n].hit === i;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const X = AF_CANVAS.ax + x0 + Math.floor(x / K), Y = AF_CANVAS.ay + y0 + Math.floor(y / K), a = (Y * AF_CANVAS.w + X) * 4, al = X < 0 || Y < 0 || X >= AF_CANVAS.w || Y >= AF_CANVAS.h ? 0 : px.d[a + 3] / 255, o = ((Math.floor(c / PER) * H * K + y) * W * K * PER + (c % PER) * W * K + x) * 4;
    for (let z = 0; z < 3; z++) { const g = fl[z] - (x < 1 || y < 1 ? 16 : 0) + (hot && z === 0 ? 24 : 0); buf[o + z] = px.d[a + z] * al + g * (1 - al); }
    buf[o + 3] = 255;
  }
});
writeFileSync(arg.out, encodePng(W * K * PER, H * K * rows, buf));
