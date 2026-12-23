// TODAY'S PRINCE AND THE ONE PAINTED ANEW, standing, eight sides, one dot to a dot; and his outline in one flat colour, standing, walking and in the lunge,
// the hero beside him (put in by tools/prince_anew_sheets.py):  npx tsx tools/prince_anew_sheet.ts <out dir>     Writes today.png, new.png (cells of 170 by 150, his floor point at (85, 122)) and outline.png.
import { writeFileSync } from 'node:fs';
import { paintPa } from '../src/art/prince_anew';
import { PA_MOVES, frameOf } from '../src/art/prince_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { paintMobOn } from '../src/art/new_mobs3';
import { PC_CANVAS } from '../src/art/prince';
import { PRINCE } from '../src/art/prince_moves';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number };
const lay = (o: Buffer, W: number, H: number, p: Pic, x: number, y: number, flat?: readonly number[], clip?: readonly number[]): void => {
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const X = x + i - p.ax, Y = y + j - p.ay, k = (j * p.w + i) * 4; if (!p.d[k + 3] || X < (clip?.[0] ?? 0) || X >= (clip?.[1] ?? W) || Y < 0 || Y >= H) continue; const q = (Y * W + X) * 4; for (let c = 0; c < 3; c++) o[q + c] = flat ? flat[c] : p.d[k + c]; o[q + 3] = 255; }
};
const anew = (mv: string, i: number, v: (typeof ROUND)[number]): Pic => { const p = paintPa(frameOf(PA_MOVES[mv], i), EIGHT_VIEW[v], {}, null); return { d: p.px.d, w: p.px.w, h: p.px.h, ax: p.ax, ay: p.ay }; };
const W = 170, H = 150, out = process.argv[2];
for (const [name, one] of [['new', (v: (typeof ROUND)[number]) => anew('idle', 2, v)], ['today', (v: (typeof ROUND)[number]) => { const p = paintMobOn(PRINCE, 'stand', 0, stage(EIGHT_VIEW[v], PC_CANVAS.ax, PC_CANVAS.ay, PC_CANVAS)); return { d: p.px.d, w: PC_CANVAS.w, h: PC_CANVAS.h, ax: PC_CANVAS.ax, ay: PC_CANVAS.ay }; }]] as const) {
  const o = Buffer.alloc(W * 8 * H * 4);
  ROUND.forEach((v, n) => lay(o, W * 8, H, one(v), n * W + 85, 128, undefined, [n * W, n * W + W]));
  writeFileSync(`${out}/${name}.png`, encodePng(W * 8, H, o));
}
{
  const cw = 250, rows = [['idle', 2, 180], ['walk', 5, 175], ['attack', 26, 210], ['waltz', 21, 190]] as const, OW = cw * 8, OH = rows.reduce((s, r) => s + r[2], 0), o = Buffer.alloc(OW * OH * 4);
  for (let i = 0; i < OW * OH; i++) o.set([204, 198, 188, 255], i * 4);
  let y = 0;
  for (const [mv, i, h] of rows) {
    ROUND.forEach((v, n) => {
      const far = mv === 'attack' ? { front: [-30, -10], toward: [0, -50], frontL: [40, -10], sideL: [60, 0], backL: [30, 40], away: [0, 60], back: [-40, 40], side: [-60, 0] }[v] : [0, 0];
      lay(o, OW, OH, anew(mv, i, v), n * cw + 140 + far[0], y + h - 28 + far[1] - (mv === 'attack' ? 45 : 0), [38, 26, 56]);
    });
    y += h;
  }
  writeFileSync(`${out}/outline.png`, encodePng(OW, OH, o));
}
