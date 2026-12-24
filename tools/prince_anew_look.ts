// THE PRINCE PAINTED ANEW, LOOKED AT:  npx tsx tools/prince_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row; CROP=x0,x1,y0,y1; FLAT=1: one colour)
import { writeFileSync } from 'node:fs';
import { PA_CANVAS, paintPa } from '../src/art/prince_anew';
import { PA_MOVES, frameOf } from '../src/art/prince_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = process.env.FLAT ? [206, 200, 190] : [34, 32, 46];
const [x0, x1, y0, y1] = (process.env.CROP ?? '160,300,120,275').split(',').map(Number);
const SIDES = ['side', 'front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back'];
const cells = rows.map((r) => r.split(',').flatMap((c) => { const [mv, i, sd] = c.split(':'); return (sd === '*' ? SIDES : [sd]).map((side) => { const t0 = performance.now(), p = paintPa(frameOf(PA_MOVES[mv], Number(i)), EIGHT_VIEW[side as 'front']); if (process.env.MS) console.log(c, Math.round(performance.now() - t0), 'ms, tall', p.ay - p.marks.top); return p.px; }); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = BG[0]; d[i * 4 + 1] = BG[1]; d[i * 4 + 2] = BG[2]; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const i = ((Math.floor(y / K) + y0) * PA_CANVAS.w + Math.floor(x / K) + x0) * 4, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; if (p.d[i + 3]) for (let c = 0; c < 3; c++) d[o + c] = process.env.FLAT ? [40, 30, 60][c] : p.d[i + c]; } }));
writeFileSync(out, encodePng(W, H, d));
