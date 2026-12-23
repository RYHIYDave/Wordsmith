// THE FLESHMANCER'S FIGHT, LOOKED AT:  npx tsx tools/flesh_fight_look.ts <out.png> <times> <list:frame:side[,...]> ...   (each word a row)
import { writeFileSync } from 'node:fs';
import { paintFa } from '../src/art/fleshmancer_anew';
import { FF_MOVES, fightFrame } from '../src/art/fleshmancer_fight_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), C = { w: 460, h: 400, ax: 230, ay: 290 };
const cells = rows.map((r) => r.split(',').map((c) => { const [l, i, side] = c.split(':'), { fr, o } = fightFrame(FF_MOVES[l], Number(i)); return paintFa(fr, EIGHT_VIEW[side as 'front'], { ...o, canvas: C }).px; }));
const cr = (process.env.CROP ?? '60,400,40,330').split(',').map(Number), cw = cr[1] - cr[0], ch = cr[3] - cr[2], W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = 40; d[i * 4 + 1] = 37; d[i * 4 + 2] = 54; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < Math.floor(ch * K); y++) for (let x = 0; x < Math.floor(cw * K); x++) { const i = ((Math.floor(y / K) + cr[2]) * C.w + Math.floor(x / K) + cr[0]) * 4, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; if (p.d[i + 3]) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c]; } }));
writeFileSync(out, encodePng(W, H, d));
