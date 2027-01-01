// THE ASSASSIN'S GREAT POSES FROM ALL HIS SIDES: rows of pictures (move:picture), a column a side; bare, or as he is painted, his cloak as the move has it.
//   npx tsx tools/first/assassin_poses.ts out=<png> at=tap1:3,tap1:6 [sides=front,...] [k=2] [paint=1] [floor=grey|dark|pale|red] [flat=1] [fx=1: with what his blades leave in the air]
import { writeFileSync } from 'node:fs';
import { AF_BODY, AF_CANVAS, AF_DAGGER, AF_SIDES } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { paintBare } from '../../src/art/first/assassin_bare';
import { MOVES, posed } from '../../src/art/first/assassin_moves';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const arg: Record<string, string> = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=') as [string, string]));
const FLOOR: Record<string, number[]> = { dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const K = Number(arg.k ?? 2), floor = FLOOR[arg.floor ?? 'grey'], sides = (arg.sides ?? AF_SIDES.join(',')).split(',') as AfSide[], rows = arg.at.split(',').map((v) => v.split(':'));
const [cx0, cy0, cx1, cy1] = (arg.crop ?? '-105,-125,110,60').split(',').map(Number), W = cx1 - cx0, H = cy1 - cy0;
const main = async (): Promise<void> => {
  const real = arg.paint ? await import('../../src/art/first/assassin_frames') : null;
    const t0 = Date.now(), buf = Buffer.alloc(W * K * sides.length * H * K * rows.length * 4);
  rows.forEach(([n, f], r) => sides.forEach((side, c) => {
    const i = Number(f), m = MOVES[n], { s, q } = real ? { s: null as never, q: null as never } : posed(m, i / m.fps);
    const px = real ? real.frame(n, i, side, !arg.fx).px : paintBare(AF_BODY, s, q, side, AF_CANVAS.w, AF_CANVAS.h, AF_CANVAS.ax, AF_CANVAS.ay, { blade: AF_DAGGER.tip, flat: arg.flat ? '#0c0a16' : undefined });
    for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
      const X = AF_CANVAS.ax + cx0 + Math.floor(x / K), Y = AF_CANVAS.ay + cy0 + Math.floor(y / K), a = (Y * AF_CANVAS.w + X) * 4, o = ((r * H * K + y) * W * K * sides.length + c * W * K + x) * 4, al = X < 0 || Y < 0 || X >= AF_CANVAS.w || Y >= AF_CANVAS.h ? 0 : px.d[a + 3] / 255;
      for (let z = 0; z < 3; z++) buf[o + z] = al && arg.flat ? 12 : al ? px.d[a + z] * al + floor[z] * (1 - al) : floor[z] - (x < 1 || y < 1 ? 14 : 0);
      buf[o + 3] = 255;
    }
  }));
  writeFileSync(arg.out, encodePng(W * K * sides.length, H * K * rows.length, buf)); console.log(`${W * K * sides.length} x ${H * K * rows.length}, ${Date.now() - t0} ms`);
};
void main();
