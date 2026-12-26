// THE WARPED WORDSMITH ANEW, a strip of one list's pictures from one side, to look at:  npx tsx tools/wsboss_strip.ts <out.png> <list, or shadestands, shademeld> <side> <frame,frame,...>
import { writeFileSync } from 'node:fs';
import { paintWn } from '../src/art/wsboss_anew';
import { paintShade2 } from '../src/art/wsboss_shade';
import { WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, list, side, fr] = process.argv.slice(2), P = fr.split(',').map((i) => list.startsWith('shade') ? paintShade2(list === 'shademeld' ? 'meld' : list === 'shadeends' ? 'end' : 'foot', Number(i) / (list === 'shademeld' ? 30 : list === 'shadeends' ? 15 : 5), EIGHT_VIEW[side as 'front']) : paintWn(frameOf(WN_MOVES[list], Number(i)), EIGHT_VIEW[side as 'front']));
const up = Math.max(...P.map((p) => p.ay)), dn = Math.max(...P.map((p) => p.px.h - p.ay)), W = P.reduce((s, p) => s + p.px.w + 4, 0), H = up + dn, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([70, 66, 84, 255], i * 4);
let x = 0;
for (const p of P) { for (let j = 0; j < p.px.h; j++) for (let i = 0; i < p.px.w; i++) { const k = (j * p.px.w + i) * 4, q = ((j + up - p.ay) * W + x + i) * 4, a = p.px.d[k + 3] / 255; for (let c = 0; c < 3; c++) d[q + c] = Math.round(d[q + c] * (1 - a) + p.px.d[k + c] * a); } x += p.px.w + 4; }
writeFileSync(out, encodePng(W, H, d));
