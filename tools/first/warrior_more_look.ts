// LOOKING AT HIS OTHER MOVES while they are posed:  npx tsx tools/first/warrior_more_look.ts <out.png> <sword|axe|hammer[:look]> <move> <pictures 0,4,8> [sides front,away] [times 3] [bare|full]
import fs from 'node:fs';
import { WF_CANVAS } from '../../src/art/warrior_first';
import { MAUL_OF_HIS, WAR_AXE } from '../../src/art/first/warrior_arms';
import { LOOKS } from '../../src/art/first/warrior_looks';
import { LENT, flyPicture, lentPicture, moreOf, morePicture } from '../../src/art/first/warrior_more';
import type { ArmKind } from '../../src/art/first/warrior_more';
import type { WuSide } from '../../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out, what, name, pics, sides = 'front', times = '3', how = 'bare'] = process.argv.slice(2), [kind, look] = what.split(':');
const m = LENT.includes(name) || name === 'fly' ? null : moreOf(kind as ArmKind, name), arm = look ? LOOKS[look] : kind === 'axe' ? WAR_AXE : kind === 'hammer' ? MAUL_OF_HIS : null, k = Number(times), F = pics.split(',').map(Number), S = sides.split(',') as WuSide[], { w: CW, h: CH, ax, ay } = WF_CANVAS;
const rows = S.map((side) => F.map((f) => (name === 'fly' ? flyPicture(arm!, f) : m ? morePicture(m, side, f, arm, { full: how === 'full', over: how === 'full' }).d : lentPicture(name, side, f, arm).d)));
let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
for (const r of rows) for (const d of r) for (let i = 0; i < CW * CH; i++) if (d[i * 4 + 3]) { const x = i % CW, y = Math.floor(i / CW); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const w = x1 - x0 + 5, h = y1 - y0 + 5, W = w * k * F.length, H = h * k * S.length, buf = Buffer.alloc(W * H * 4), BG = [88, 86, 96];
rows.forEach((r, j) => r.forEach((d, c) => {
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const xx = x0 - 2 + Math.floor(x / k), yy = y0 - 2 + Math.floor(y / k), i = (yy * CW + xx) * 4, a = xx < 0 || yy < 0 || xx >= CW || yy >= CH ? 0 : d[i + 3] / 255, o = ((j * h * k + y) * W + c * w * k + x) * 4, floor = (yy === ay && xx % 4 === 0) || (xx === ax && yy > ay && yy % 3 === 0) ? 26 : 0;
    for (let q = 0; q < 3; q++) buf[o + q] = Math.round(d[i + q] * a + (BG[q] + floor) * (1 - a));
    buf[o + 3] = 255;
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf));
console.log(`${W} x ${H}`);
