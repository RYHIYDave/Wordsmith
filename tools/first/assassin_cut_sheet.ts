// npx tsx tools/first/assassin_cut_sheet.ts <out.png>: the cut and the nick, picture by picture, on three floors
import { writeFileSync } from 'node:fs';
import { NICK, THROUGH, paintNick, paintThrough } from '../../src/art/first/assassin_cut';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const K = 1, W = 216, cols = 12, fl = [[38, 34, 52], [150, 144, 140], [104, 40, 44]], buf = Buffer.alloc(W * K * cols * W * K * 3 * 4);
for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) {
  const px = c < THROUGH.frames ? paintThrough([1, 3, 10][r], c) : paintNick([10, 2, 6][r], c - THROUGH.frames), o0 = (W - px.w) / 2;
  for (let y = 0; y < W * K; y++) for (let x = 0; x < W * K; x++) {
    const X = Math.floor(x / K) - o0, Y = Math.floor(y / K) - o0, i = (Y * px.w + X) * 4, on = X >= 0 && Y >= 0 && X < px.w && Y < px.h && px.d[i + 3] > 0, o = ((r * W * K + y) * W * K * cols + c * W * K + x) * 4;
    for (let z = 0; z < 3; z++) buf[o + z] = on ? px.d[i + z] : fl[r][z];
    buf[o + 3] = 255;
  }
}
void NICK;
writeFileSync(process.argv[2], encodePng(W * K * cols, W * K * 3, buf));
