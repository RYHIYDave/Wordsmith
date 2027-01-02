// A NEW ENEMY OF FLOOR 14 OR FLOOR 9, LOOKED AT:  npx tsx tools/folk_look.ts <out.png> <times> <who,...> <side,...>     (FLAT=1: the outline in one colour; RAW=<prefix>: each one's cut-out and the floor's darkness under it, for tools/folk_page.py)
import { writeFileSync } from 'node:fs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { floorUnder, paintFolk } from '../src/art/folk_kit';
import type { Can, Maker } from '../src/art/folk_kit';
import { THEATRE } from '../src/art/theatre_folk';
import { WOODFOLK } from '../src/art/wood_folk';
import { encodePng } from './png.mjs';
const ALL: Record<string, { make: Maker; can: Can }> = { ...THEATRE, ...WOODFOLK };
const [out, k0, who0, sides0] = process.argv.slice(2), K = Number(k0), BG = (process.env.BG ?? '66,68,84').split(',').map(Number), FLAT = !!process.env.FLAT;
const cells = who0.split(',').flatMap((w) => sides0.split(',').map((s) => ({ w, s, ...ALL[w], view: EIGHT_VIEW[s as keyof typeof EIGHT_VIEW] })));
const COLS = Number(process.env.COLS ?? cells.length), cw = Math.max(...cells.map((c) => c.can.w)) * K, ch = Math.max(...cells.map((c) => c.can.h)) * K, W = cw * Math.min(COLS, cells.length), H = ch * Math.ceil(cells.length / COLS), d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([BG[0], BG[1], BG[2], 255], i * 4);
cells.forEach(({ w, s, make, can: C, view }, n) => {
  const t0 = Date.now(), p = paintFolk(make, view, C).px, f = floorUnder(make, view, C, 0.5, 0.14);
  if (process.env.RAW) {
    writeFileSync(`${process.env.RAW}${w}_${s}.png`, encodePng(C.w, C.h, Buffer.from(p.d)));
    const g = Buffer.alloc(f.length * 4); f.forEach((v, i) => g.set([v * 100, C.ax, C.ay, 255], i * 4)); writeFileSync(`${process.env.RAW}${w}_${s}_floor.png`, encodePng(C.w, C.h, g));
  }
  for (let y = 0; y < C.h * K; y++) for (let x = 0; x < C.w * K; x++) {
    const j = Math.floor(y / K) * C.w + Math.floor(x / K), i = j * 4, a = p.d[i + 3] / 255, o = ((Math.floor(n / COLS) * ch + y) * W + (n % COLS) * cw + x) * 4;
    if (f[j]) for (let c = 0; c < 3; c++) d[o + c] *= [1, 0.56, 0.5][f[j]];
    if (a) for (let c = 0; c < 3; c++) d[o + c] = FLAT ? 226 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
  console.log(w, s, `${Date.now() - t0} ms`);
});
writeFileSync(out, encodePng(W, H, d));
