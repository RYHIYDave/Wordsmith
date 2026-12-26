// THE WARPED WORDSMITH PAINTED ANEW, LOOKED AT:  npx tsx tools/wsboss_anew_look.ts <out.png> <times> <move:frame:side[,...]> ...   (each word a row, `*` all eight sides; a move
// after `s:` his shade alone; CROP=x0,x1,y0,y1 from his floor point; FLAT=1: the outline in one colour; NOBOAR=1; BG=r,g,b)
import { writeFileSync } from 'node:fs';
import { paintWn } from '../src/art/wsboss_anew';
import { paintShade2 } from '../src/art/wsboss_shade';
import { WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2);
const K = Number(k0), FLAT = !!process.env.FLAT, BG = FLAT ? [206, 200, 190] : (process.env.BG ?? '40,36,54').split(',').map(Number);
const [x0, x1, y0, y1] = (process.env.CROP ?? '-100,100,-175,40').split(',').map(Number);
export const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'];
const cells = rows.map((r) => r.split(',').flatMap((c) => { const w = c.split(':'), sh = w[0] === 's' && w.shift() !== undefined, [mv, i, sd] = w; return (sd === '*' ? SIDES : [sd]).map((side) => { const t0 = performance.now(), f = frameOf(WN_MOVES[sh ? 'foot' : mv], sh ? 0 : Number(i)), v = EIGHT_VIEW[side as 'front'], p = sh ? paintShade2(mv as 'foot', Number(i) / (mv === 'foot' ? 5 : mv === 'end' ? 15 : 30), v, true) : paintWn(f, v, { noBoar: !!process.env.NOBOAR }); if (process.env.MS) console.log(c, side, Math.round(performance.now() - t0), 'ms', p.px.w, p.px.h); return p; }); }));
const cw = x1 - x0, ch = y1 - y0, W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([BG[0], BG[1], BG[2], 255], i * 4);
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const X = Math.floor(x / K) + x0 + p.ax, Y = Math.floor(y / K) + y0 + p.ay; if (X < 0 || Y < 0 || X >= p.px.w || Y >= p.px.h) continue; const i = (Y * p.px.w + X) * 4; if (!p.px.d[i + 3]) continue; const o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; for (let c = 0; c < 3; c++) d[o + c] = FLAT ? [38, 26, 56][c] : p.px.d[i + c]; } }));
writeFileSync(out, encodePng(W, H, d));
