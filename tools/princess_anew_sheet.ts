// TODAY'S PRINCESS AND THE ONE PAINTED ANEW, eight sides, one dot to a dot; and her outline in one flat colour, hanging in the air, gliding, her arms two wings and
// in the lash (the hero put in by tools/princess_anew_sheets.py):  npx tsx tools/princess_anew_sheet.ts <out dir>   Writes today.png, new.png (cells of 190 by 160, her floor point at (95, 140)), outline.png.
import { writeFileSync } from 'node:fs';
import { paintPw } from '../src/art/princess_anew';
import { PW_MOVES, frameOf } from '../src/art/princess_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { paintMobOn } from '../src/art/new_mobs3';
import { PR_CANVAS } from '../src/art/princess';
import { PRINCESS } from '../src/art/princess_moves';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Side = (typeof ROUND)[number];
type Pic = { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number };
const lay = (o: Buffer, W: number, H: number, p: Pic, x: number, y: number, flat?: readonly number[], clip?: readonly number[], from = 0): void => {
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const X = x + i - p.ax, Y = y + j - p.ay, k = (j * p.w + i) * 4; if (!p.d[k + 3] || X < (clip?.[0] ?? 0) || X >= (clip?.[1] ?? W) || Y < from || Y >= H) continue; const q = (Y * W + X) * 4; for (let c = 0; c < 3; c++) o[q + c] = flat ? flat[c] : p.d[k + c]; o[q + 3] = 255; }
};
const anew = (mv: string, i: number, v: Side): Pic => { const p = paintPw(frameOf(PW_MOVES[mv], i), EIGHT_VIEW[v], {}, null); return { d: p.px.d, w: p.px.w, h: p.px.h, ax: p.ax, ay: p.ay }; };
const old = (v: Side): Pic => { const p = paintMobOn(PRINCESS, 'stand', 0, stage(EIGHT_VIEW[v], PR_CANVAS.ax, PR_CANVAS.ay, PR_CANVAS)); return { d: p.px.d, w: PR_CANVAS.w, h: PR_CANVAS.h, ax: PR_CANVAS.ax, ay: PR_CANVAS.ay }; };
const high = (p: Pic): number => { for (let k = 0; k < p.w * p.h; k++) if (p.d[k * 4 + 3]) return p.ay - Math.floor(k / p.w); return 0; };
const W = 190, H = 160, out = process.argv[2];
for (const [name, one] of [['new', (v: Side) => anew('idle', 4, v)], ['today', old]] as const) {
  const o = Buffer.alloc(W * 8 * H * 4), hs: number[] = [];
  ROUND.forEach((v, n) => { const p = one(v); hs.push(high(p)); lay(o, W * 8, H, p, n * W + 95, 140, undefined, [n * W, n * W + W]); });
  console.log(name, 'dots high from her floor point, eight sides:', hs.join(' '));
  writeFileSync(`${out}/${name}.png`, encodePng(W * 8, H, o));
}
{
  const cw = 250, rows = [['idle', 4, 165], ['walk', 3, 160], ['eleven', 20, 185], ['attack', 24, 290]] as const, OW = cw * 8, OH = rows.reduce((s, r) => s + r[2], 0), o = Buffer.alloc(OW * OH * 4);
  for (let i = 0; i < OW * OH; i++) o.set([204, 198, 188, 255], i * 4);
  let y = 0;
  for (const [mv, i, h] of rows) { ROUND.forEach((v, n) => lay(o, OW, OH, anew(mv, i, v), n * cw + 145, y + h - 28 - (mv === 'attack' ? 100 : 0), [38, 26, 56], mv === 'attack' ? [n * cw + 4, n * cw + cw - 4] : undefined, mv === 'attack' ? y + 6 : 0)); y += h; }
  writeFileSync(`${out}/outline.png`, encodePng(OW, OH, o));
}
