// THE PRINCESS PAINTED ANEW, LOOKED AT:  npx tsx tools/princess_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row, `*` all eight sides; CROP=x0,x1,y0,y1 from her floor point; FLAT=1: one colour)
import { writeFileSync } from 'node:fs';
import { PW_CANVAS, paintPw } from '../src/art/princess_anew';
import { PW_MOVES, frameOf } from '../src/art/princess_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), BG = process.env.FLAT ? [206, 200, 190] : (process.env.BG ?? '58,72,48').split(',').map(Number);
const [x0, x1, y0, y1] = (process.env.CROP ?? '-62,62,-116,16').split(',').map(Number);
const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'];
const cells = rows.map((r) => r.split(',').flatMap((c) => { const [mv, i, sd] = c.split(':'); return (sd === '*' ? SIDES : [sd]).map((side) => { const t0 = performance.now(), p = paintPw(frameOf(PW_MOVES[mv], Number(i)), EIGHT_VIEW[side as 'front']); if (process.env.MS) console.log(c, side, Math.round(performance.now() - t0), 'ms, tall', p.ay - p.top); return p.px; }); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([BG[0], BG[1], BG[2], 255], i * 4);
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const X = Math.floor(x / K) + x0 + PW_CANVAS.ax, Y = Math.floor(y / K) + y0 + PW_CANVAS.ay; if (X < 0 || Y < 0 || X >= PW_CANVAS.w || Y >= PW_CANVAS.h) continue; const i = (Y * PW_CANVAS.w + X) * 4, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4, a = p.d[i + 3] / 255; if (a) for (let c = 0; c < 3; c++) d[o + c] = process.env.FLAT ? [40, 30, 60][c] : p.d[i + c] * a + d[o + c] * (1 - a); } }));
writeFileSync(out, encodePng(W, H, d));
