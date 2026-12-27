// THE CLERIC'S THREE WAYS TO STAND, as flat black shapes and as a jointed figure.    npx tsx tools/first/cleric_shapes.ts <out.png> [times] [stands] [sides]
import fs from 'node:fs';
import { CF_BODY, CF_STANDS } from '../../src/art/first/cleric_bones';
import { CF_CANVAS, paintBare } from '../../src/art/first/cleric_bare';
import type { CfSide } from '../../src/art/first/cleric_bare';
import { solve } from '../../src/art/skeleton';
import type { Posed } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out = 'shapes.png', times = '3', stands = 'gate,swung,low', sides = 'frontL,front,backL,back,side'] = process.argv.slice(2);
const K = Number(times), W = 130, H = 118, DY = 26, S = sides.split(',') as CfSide[], N = stands.split(',') as (keyof typeof CF_STANDS)[];
const cols = S.length * 2, OW = W * K * cols, OH = H * K * N.length, o = Buffer.alloc(OW * OH * 4, 255);
N.forEach((n, r) => { const s = solve(CF_BODY, CF_STANDS[n] as Posed); S.forEach((side, c) => [true, false].forEach((flat, e) => {
  const g = paintBare(s, side, { flat }), cx = (c + (flat ? 0 : S.length)) * W;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const X = Math.floor(x / K) - (W >> 1) + CF_CANVAS.ax, Y = Math.floor(y / K) - (H - DY) + CF_CANVAS.ay, i = (Y * CF_CANVAS.w + X) * 4, on = g.px.d[i + 3] > 0, j = ((r * H * K + y) * OW + cx * K + x) * 4;
    const sh = on && g.names[g.part[i / 4]] === 'shield';
    for (let q = 0; q < 3; q++) o[j + q] = on ? (flat ? (sh ? [120, 150, 156][q] : 12) : g.px.d[i + q]) : flat ? 214 : [120, 116, 128][q];
  } void e;
})); });
fs.writeFileSync(out, encodePng(OW, OH, o));
console.log(OW, OH);
