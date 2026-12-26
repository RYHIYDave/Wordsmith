// HER PICTURES IN THE SALVO, looked at while they are made: a row a side.   node --import tsx tools/tinkerer_salvo_try.ts <out.png> <list,list:picture...> [k]
import { writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { FR } from '../src/art/tinkerer_moves_anew';
import { paintAt } from '../src/art/tinkerer_moves_anew_paint';
import { SALVO } from '../src/art/tinkerer_salvo';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [out, what, k0] = process.argv.slice(2), K = Number(k0 ?? 2), pics = what.split(',').map((x) => x.split(':')), SIDES: MoreSide[] = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'], X0 = 44, Y0 = 84;
const t0 = Date.now(), all = SIDES.map((v) => pics.map(([l, i]) => paintAt(SALVO[l], Number(i ?? 0) * FR, MORE_TURN[v]))), ms = (Date.now() - t0) / (8 * pics.length), CW = 96, CH = 100, W = CW * K * pics.length, H = CH * K * 8, px = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) px.set([74, 78, 104, 255], i * 4);
all.forEach((row, r) => row.forEach((p, c) => { const s = p.d.px; for (let y = 0; y < CH * K; y++) for (let x = 0; x < CW * K; x++) { const sx = p.ax - X0 + Math.floor(x / K), sy = p.ay - Y0 + Math.floor(y / K); if (sx < 0 || sy < 0 || sx >= s.w || sy >= s.h) continue; const o = (sy * s.w + sx) * 4, a = s.d[o + 3] / 255; if (!a) continue; const q = ((r * CH * K + y) * W + c * CW * K + x) * 4; for (let e = 0; e < 3; e++) px[q + e] = s.d[o + e] * a + px[q + e] * (1 - a); } }));
writeFileSync(out, pngRGBA({ w: W, h: H, d: px } as never)); console.log(ms.toFixed(0), 'ms a picture');
