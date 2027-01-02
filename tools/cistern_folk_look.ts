// THE CISTERN'S NEW ENEMIES, LOOKED AT:  npx tsx tools/cistern_folk_look.ts <out.png> <times> <who> <side,...>   (FLAT=1: the outline in one colour; RAW=<prefix>: each side's own cut-out as well; CROP=x0,x1,y0,y1; COLS=n)
import { writeFileSync } from 'node:fs';
import { FOLK, floorFolk, paintFolk } from '../src/art/cistern_folk';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, who, sides0] = process.argv.slice(2), K = Number(k0), sides = sides0.split(','), C = FOLK[who].can, COLS = Number(process.env.COLS ?? sides.length), BG = (process.env.BG ?? '74,60,80').split(',').map(Number), FLAT = !!process.env.FLAT;
const [x0, x1, y0, y1] = (process.env.CROP ?? `0,${C.w},0,${C.h}`).split(',').map(Number), cw = (x1 - x0) * K, ch = (y1 - y0) * K, W = cw * COLS, H = ch * Math.ceil(sides.length / COLS), d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([BG[0], BG[1], BG[2], 255], i * 4);
sides.forEach((s, n) => {
  const v = EIGHT_VIEW[s as keyof typeof EIGHT_VIEW], p = paintFolk(who, v).px;
  if (process.env.RAW) {
    writeFileSync(`${process.env.RAW}${who}_${s}.png`, encodePng(C.w, C.h, Buffer.from(p.d)));
    const f = floorFolk(who, v, 0.5, 0.14), g = Buffer.alloc(f.length * 4); f.forEach((q, i) => g.set([q * 100, 0, 0, 255], i * 4)); writeFileSync(`${process.env.RAW}${who}_${s}_floor.png`, encodePng(C.w, C.h, g));
  }
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((Math.floor(y / K) + y0) * C.w + Math.floor(x / K) + x0) * 4, a = p.d[i + 3] / 255, o = ((Math.floor(n / COLS) * ch + y) * W + (n % COLS) * cw + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
});
writeFileSync(out, encodePng(W, H, d));
