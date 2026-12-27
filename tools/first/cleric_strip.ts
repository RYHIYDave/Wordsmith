// A MOVE OF THE CLERIC AS A STRIP.   npx tsx tools/first/cleric_strip.ts <out.png> <stand|run|town> <pictures 0,2,4> [sides] [times] [bare: the jointed figure]     BOX=x0,y0,x1,y1 round her feet
import fs from 'node:fs';
import { CF_CANVAS, CF_SIDES, paintCleric } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { paintBare } from '../../src/art/first/cleric_bare';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, name, pics, sides = 'side', times = '3', bare = ''] = process.argv.slice(2), C = CF_CANVAS, K = Number(times), F = pics.split(',').map(Number), S = (sides === '8' ? CF_SIDES : sides.split(',')) as CfSide[], m = CF_STANDING[name], t0 = Date.now();
const [x0, y0, x1, y1] = (process.env.BOX ?? '-64,-104,64,30').split(',').map(Number), w = x1 - x0, h = y1 - y0, W = w * K * F.length, H = h * K * S.length, buf = Buffer.alloc(W * H * 4, 255), BG = process.env.BG === 'pale' ? [150, 144, 140] : [74, 70, 84];
let cut = 0;
S.forEach((side, r) => F.forEach((f, c) => {
  const { s, around } = frameOf(m, f), g = bare ? paintBare(s, side, { head: around.head, shield: around.shield, noCloth: true }).px : paintCleric(s, side, around).px, went = m.stride ? (m.stride * f) / m.frames : 0;
  for (let y = 0; y < h * K; y++) for (let x = 0; x < w * K; x++) {
    const xx = x0 + Math.floor(x / K), yy = y0 + Math.floor(y / K), i = ((yy + C.ay) * C.w + xx + C.ax) * 4, a = g.d[i + 3] / 255, o = ((r * h * K + y) * W + c * w * K + x) * 4;
    // (the floor going by under her, for the side views: a mark every twelve dots)
    const mark = yy === 0 && (side === 'side' || side === 'sideL') && ((Math.round(xx + (side === 'side' ? 1 : -1) * went * 1.1547) % 12) + 12) % 12 < 3 ? 46 : 0;
    for (let q = 0; q < 3; q++) buf[o + q] = Math.round(g.d[i + q] * a + (BG[q] + mark) * (1 - a));
  }
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (g.d[(y * C.w + x) * 4 + 3] && (x < 2 || y < 2 || x > C.w - 3 || y > C.h - 3)) cut++;
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}, ${Date.now() - t0} ms${cut ? `, CUT ${cut}` : ''}`);
