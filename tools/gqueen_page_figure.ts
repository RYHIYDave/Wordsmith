// THE QUEEN OF GLASS, how she looks in her fight: some of her pictures from some sides, each cut to size, on a strip.
//   npx tsx tools/gqueen_page_figure.ts <out.png> <look: page|now|before> [scale] ["list:i,list:i"] [sides]
import { writeFileSync } from 'node:fs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { coldEdge, drawQa } from '../src/art/gqueen_anew';
import { QF_LOOK, QF_MOVES } from '../src/art/gqueen_fight';
import { frameOf } from '../src/art/gqueen_anew_moves';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';
const [out, look, sc = '1', which = 'idle:0', sides = 'front,toward,frontL,sideL,backL,back,away,side'] = process.argv.slice(2), K = Number(sc);
const O: Record<string, Parameters<typeof drawQa>[2]> = { page: { cells: 8, bright: 0.74, train: false }, before: { cells: 8, bright: 0.74, train: false, mirrorComb: true, closed: true }, now: QF_LOOK as never };
const w = 170, h = 200, L = which.split(','), S = sides.split(','), W = w * S.length, H = h * L.length, d = Buffer.alloc(W * K * H * K * 4);
L.forEach((q, r) => S.forEach((s, c) => {
  const [list, i] = q.split(':'), p = drawQa(frameOf(QF_MOVES[list], Number(i)), EIGHT_VIEW[s as 'front'], O[look]);
  if (look === 'before') coldEdge(p.px);
  edge(p.px, ENEMY_RIM);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = p.ax - w / 2 + x, Y = p.ay - h + 26 + y, k = (Y * p.px.w + X) * 4, dark = (Math.floor((x + 2 * y) / 64) + Math.floor((x - 2 * y + 640) / 64)) & 1, a = p.px.d[k + 3] / 255, g = dark ? [68, 70, 104] : [95, 97, 133];
    for (let yy = 0; yy < K; yy++) for (let xx = 0; xx < K; xx++) { const o = (((r * h + y) * K + yy) * W * K + (c * w + x) * K + xx) * 4; for (let n = 0; n < 3; n++) d[o + n] = p.px.d[k + n] * a + g[n] * (1 - a); d[o + 3] = 255; }
  }
}));
writeFileSync(out, encodePng(W * K, H * K, d));
