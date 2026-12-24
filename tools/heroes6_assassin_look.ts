// THE ASSASSIN, looked at while he is made: rows of pictures of his moves.
//   node --import tsx tools/heroes6_assassin_look.ts <out.png> <times> <move:side:frame,frame,...|a-b[/step]|all[:marks]> [...]
//   FLAT=1: his outline in one colour   BG=pale: on a bright ground   CROP=w,h: the piece of the canvas round him
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { AS_CANVAS, AS_SIDES, paintAssassin, smiled } from '../src/art/heroes6/assassin';
import type { AsSide } from '../src/art/heroes6/assassin';
import { MOVES, frameOf } from '../src/art/heroes6/assassin_moves';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT;
const [W, H] = (process.env.CROP ?? '110,96').split(',').map(Number), DOWN = 22, BG = process.env.BG === 'pale' ? [178, 166, 140] : [52, 50, 74];
const cells: Uint8ClampedArray[][] = [];
for (const r of rows) {
  const [key, side0, fs, marks] = r.split(':'), m = MOVES[key];
  if (!m) throw new Error(`no move ${key}`);
  const [a, step] = fs.split('/'), list = a === 'all' ? Array.from({ length: Math.ceil(m.frames / Number(step ?? 1)) }, (_, i) => i * Number(step ?? 1)) : a.includes('-') ? Array.from({ length: Math.floor((Number(a.split('-')[1]) - Number(a.split('-')[0])) / Number(step ?? 1)) + 1 }, (_, i) => Number(a.split('-')[0]) + i * Number(step ?? 1)) : a.split(',').map(Number);
  const draws: [AsSide, number][] = side0 === 'sides' ? AS_SIDES.map((s) => [s, list[0]]) : list.map((f) => [side0 as AsSide, f]);
  cells.push(draws.map(([side, f]) => {
    const { s, q, around } = frameOf(m, Math.min(m.frames - 1, f)), p = smiled(paintAssassin(s, q, side, around).px, Number(marks ?? 0)), d = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - (W >> 1) + AS_CANVAS.ax, Y = y - (H - DOWN) + AS_CANVAS.ay, j = (Y * AS_CANVAS.w + X) * 4, on = X >= 0 && Y >= 0 && X < AS_CANVAS.w && Y < AS_CANVAS.h && p.d[j + 3] > 0;
      const c = on ? (flat ? [240, 232, 214] : [p.d[j], p.d[j + 1], p.d[j + 2]]) : Y === AS_CANVAS.ay && x % 8 < 2 ? BG.map((v) => v + 26) : BG;
      d.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
    }
    return d;
  }));
}
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => {
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4;
    o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2];
  }
}));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
