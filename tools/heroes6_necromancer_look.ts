// THE NECROMANCER, LOOKED AT: npx tsx tools/heroes6_necromancer_look.ts <out.png> <times> <spec> ...   spec: move@frame:side[:dead]  or  rest:side[:dead]; '/' starts a new row; FLAT=1: one flat colour; BG=dark|light
// @ts-ignore
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS, REST, paintNecromancer } from '../src/art/heroes6/necromancer';
import * as M from '../src/art/heroes6/necromancer_moves';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [out, k0, ...specs] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT, BG = process.env.BG === 'light' ? [168, 160, 140] : [58, 56, 84];
const crop = (process.env.CROP ?? '60,60,120,100').split(',').map(Number), [x0, y0, W, H] = crop;
const rows: string[][] = [[]];
for (const s of specs) if (s === '/') rows.push([]); else rows[rows.length - 1].push(s);
const cols = Math.max(...rows.map((r) => r.length)), OW = cols * W * K, OH = rows.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
rows.forEach((row, r) => row.forEach((s, c) => {
  const [what, side, dead] = s.split(':'), [mv, f] = what.split('@');
  const C = process.env.BIG ? { w: 420, h: 330, ax: 230, ay: 260 } : CANVAS; const p = mv === 'rest' ? paintNecromancer(REST, side as 'front', { dead: Number(dead ?? 0), t: 0.1 }) : M.paintMove(mv, Number(f) / 30, side as 'front', { dead: Number(dead ?? 0) }, C);
  if (p.bones.short > 0.3) console.log(`${s}: a hand is ${p.bones.short.toFixed(1)} too far`);
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const X = x0 + Math.floor(x / K), Y = y0 + Math.floor(y / K), i = (Y * C.w + X) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4;
    const on = X >= 0 && Y >= 0 && X < C.w && Y < C.h && p.px.d[i + 3] > 0;
    const q = x === 0 || y === 0 ? [90, 90, 110] : on ? (flat ? [240, 232, 214] : [p.px.d[i], p.px.d[i + 1], p.px.d[i + 2]]) : Y === C.ay && X % 8 < 2 ? [BG[0] + 34, BG[1] + 34, BG[2] + 36] : BG;
    o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2];
  }
}));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
