// THE BIG ONES' SHEET, dead_big.png: node --import tsx tools/dead_big_stills.ts <folder of pack_floor3_*.png> <out folder>
import { STANDS, figure } from '../src/art/dead_bones';
import type { Who } from '../src/art/dead_bones';
import { paint } from '../src/art/dead_solid';
import { frame } from '../src/art/dead_moves';
import { Sheet } from './dead_sheet';
import { DARK, label, old, px } from './dead_stills';
const [shots, out] = process.argv.slice(2);
const Z = 6, CW = 92 * Z, CH = 98 * Z, BIGW = 1010, W = CW * 4 + BIGW, WHO: Who[] = ['champion', 'boneward', 'marksman'];
const z = 4, bw = Math.floor(W / 4), bh = 134 * z, y1 = CH * 6 + 30, y2 = y1 + bh * 3 + 34, ph = 470;
const S = new Sheet(W, y2 + ph, '#17151f'), L: [number, number, string][] = [];
WHO.forEach((who, r) => {
  const y0 = r * CH * 2, K = { who, n: 0 as const };
  for (let v = 0; v < 4; v++) {
    S.box(v * CW, y0, CW - 4, CH - 4, DARK); S.box(v * CW, y0 + CH, CW - 4, CH - 4, DARK);
    old(S, who, v, v * CW + 44 * Z, y0 + 88 * Z, Z);
    S.put(paint(figure(STANDS[who], K), v), v * CW + (v === 0 ? 50 : v === 1 ? 38 : 52) * Z, y0 + CH + 82 * Z, Z);
  }
  L.push([8, y0 + 6, `THE ${who.toUpperCase()}, TODAY`], [8, y0 + CH + 6, 'NEW'], [CW * 4 + 8, y0 + 6, 'NEW, TWELVE TIMES']);
  S.box(CW * 4, y0, BIGW - 4, CH * 2 - 4, DARK);
  S.put(paint(figure(STANDS[who], K), 2), CW * 4 + BIGW / 2 + 60, y0 + CH * 2 - 110, 12);
  const M = ({ champion: ['attack', 0, [6, 18, 24, 31], 'HIS CLEAVE (lands on 24)'], boneward: ['attack', 0, [6, 16, 21, 31], 'HIS THRUST (lands on 21)'], marksman: ['pierce', 0, [16, 47, 48, 52], 'HIS GREAT SHOT (looses on 48)'] } as const)[who as 'champion'];
  M[2].forEach((f, i) => { S.box(i * bw, y1 + r * bh, bw - 4, bh - 4, DARK); S.put(paint(frame(K, M[0], f, M[1]), M[1]), i * bw + (bw >> 1) - 30, y1 + r * bh + 108 * z, z); L.push([i * bw + 8, y1 + r * bh + bh - 26, `picture ${f}`]); });
  L.push([8, y1 + r * bh + 6, `${who.toUpperCase()}: ${M[3]}`]);
});
['today', 'new'].forEach((n, i) => {
  const im = px(`${shots}/pack_floor3_${n}.png`), w = W >> 1, iw = Math.min(im.w, w - 4), sy = 60;
  for (let y = 0; y < ph; y++) for (let x = 0; x < iw; x++) im.d.copy(S.d, ((y2 + y) * W + i * w + x) * 4, ((sy + y) * im.w + ((im.w - iw) >> 1) + x) * 4, ((sy + y) * im.w + ((im.w - iw) >> 1) + x) * 4 + 4);
  L.push([i * w + 8, y2 - 26, `AS LARGE AS ON THE PHONE: FLOOR 3, ${n.toUpperCase()}`]);
});
S.save(`${out}/dead_big.png`); label(`${out}/dead_big.png`, L);
