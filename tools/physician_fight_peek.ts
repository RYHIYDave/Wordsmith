// THE PHYSICIAN'S NEW FIGHT, HIS LISTS LOOKED AT: npx tsx tools/physician_fight_peek.ts <out.png> <times> <list:frame,frame:side> ... (each word a row)
import { writeFileSync } from 'node:fs';
import { PF_CANVAS, paintPf } from '../src/art/physician_fight';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), [x0, x1, y0, y1] = (process.env.CROP ?? '150,410,130,340').split(',').map(Number), cw = x1 - x0, ch = y1 - y0;
const cells = rows.map((r) => { const [l, fs, side] = r.split(':'); return fs.split('.').map((f) => paintPf(l, Number(f), EIGHT_VIEW[side as 'side']).px); });
const W = Math.max(...cells.map((r) => r.length)) * cw * K, H = cells.length * ch * K, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = 58; d[i * 4 + 1] = 50; d[i * 4 + 2] = 72; d[i * 4 + 3] = 255; }
cells.forEach((r, ri) => r.forEach((p, ci) => { for (let y = 0; y < ch * K; y++) for (let x = 0; x < cw * K; x++) { const i = ((Math.floor(y / K) + y0) * PF_CANVAS.w + Math.floor(x / K) + x0) * 4, o = ((ri * ch * K + y) * W + ci * cw * K + x) * 4; if (p.d[i + 3]) for (let c = 0; c < 3; c++) d[o + c] = p.d[i + c]; if (Math.floor(y / K) + y0 === PF_CANVAS.ay && Math.abs(Math.floor(x / K) + x0 - PF_CANVAS.ax) < 4) d[o + 1] = 255; } }));
writeFileSync(out, encodePng(W, H, d));
