// HER NEW MOVES LOOKED AT, as tools/gqueen_anew_look.ts:  npx tsx tools/gqueen_fight_look.ts <out.png> <times> <move:frame:side[,...]> ...
import { writeFileSync } from 'node:fs';
import { paintFight } from '../src/art/gqueen_fight';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), cr = (process.env.CROP ?? '150,360,120,330').split(',').map(Number);
const cells = rows.map((r) => r.split(',').map((c) => { const [mv, i, side] = c.split(':'); return paintFight(mv, Number(i), EIGHT_VIEW[side as 'front']).px; }));
const cw = cr[1] - cr[0], ch = cr[3] - cr[2], W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([92, 92, 126, 255], i * 4);
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const i = ((Math.floor(y / K) + cr[2]) * p.w + Math.floor(x / K) + cr[0]) * 4, a = p.d[i + 3] / 255, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; if (a) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c] * a + d[o + c] * (1 - a); } }));
writeFileSync(out, encodePng(W, H, d));
