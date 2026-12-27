// THE MAGE LOOKED AT: npx tsx tools/first/mage_look.ts <out.png> <move> <moments, 0 to 1, by commas> <sides by commas or all> <times enlarged> [floor colour] [width,height of each picture, her floor point in it]
import { Px } from '../../src/engine/px';
import * as BONES from '../../src/art/first/mage_bones';
import type { MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import { CANVAS, paintMage } from '../../src/art/first/mage';
import { png } from './mage_kit';
const [out, move = 'STAND', when = '0', sides = 'all', k = '2', floor = '#6a6878', box = '150,132,75,110'] = process.argv.slice(2);
const m = (BONES as unknown as Record<string, MageMove>)[move], frames = filmOf(m), ts = when.split(',').map(Number), sd = (sides === 'all' ? 's,sw,w,nw,n,ne,e,se' : sides).split(',') as SideName[];
const [W, H, bx, by] = box.split(',').map(Number), X0 = CANVAS.ax - bx, Y0 = CANVAS.ay - by, sheet = new Px(W * sd.length, H * ts.length), c = [1, 3, 5].map((i) => parseInt(floor.slice(i, i + 2), 16));
for (let i = 0; i < sheet.d.length; i += 4) { sheet.d[i] = c[0]; sheet.d[i + 1] = c[1]; sheet.d[i + 2] = c[2]; sheet.d[i + 3] = 255; }
const t0 = Date.now(); if (process.env.HAIR) { const f = frames[0], n = f.s.neck; for (const i of [4, 6, 8, 7, 5]) console.log(i, f.loose.hair[i].map((p) => p.map((v, q) => (v - n[q]).toFixed(1)).join(',')).join(' | ')); for (const r of f.loose.mantle) console.log(r.slice(5, 10).map((p) => p.map((v, q) => (v - n[q]).toFixed(1)).join(',')).join(' | ')); console.log(f.s.chest); }
ts.forEach((t, r) => sd.forEach((side, q) => {
  const p = paintMage(frames[Math.min(frames.length - 1, Math.round(t * frames.length))], side).px;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y + Y0) * p.w + x + X0) * 4, o = ((r * H + y) * sheet.w + q * W + x) * 4, a = p.d[i + 3] / 255; for (let j = 0; j < 3; j++) sheet.d[o + j] = Math.round(sheet.d[o + j] * (1 - a) + p.d[i + j] * a); }
}));
console.log(`${Date.now() - t0} ms for ${ts.length * sd.length} pictures`);
png(sheet, out, Number(k));
