// THE WARRIOR MOVES ANEW: pictures of his poses, bare (no sweep), laid out in rows; to look at while they are made.
//   npx tsx tools/warrior_moves_look.ts <out.png> <times> <move:side:frame,frame,...|a-b[/step]> [...]     (a move of today's: `was.<name>`)
//   FLAT=1: filled with one flat colour (the outline)   SMEAR=1: with the sweep
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS3 } from '../src/art/skin';
import { paintWu } from '../src/art/warrior_up_art';
import * as ART from '../src/art/warrior_up_art';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { WM_MOVES } from '../src/art/warrior_moves_anew';
import { WU_MOVES } from '../src/art/warrior_up_moves';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
WARRIOR_ANEW.on = true;
WARRIOR_ANEW.calm = false;
if (!process.env.SMEAR) for (const k of Object.keys(ART.WU_SMEARS)) delete (ART.WU_SMEARS as Record<string, unknown>)[k];
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT;
const W = CANVAS3.w, H = 160, BG = [58, 56, 84], cells: Uint8ClampedArray[][] = [];
for (const r of rows) {
  const [key, side, fs] = r.split(':'), m = key.startsWith('was.') ? WU_MOVES[key.slice(4)] : WM_MOVES[key];
  if (!m) throw new Error(`no move ${key}`);
  const [a, step] = fs.split('/'), list = a.includes('-') ? Array.from({ length: Math.floor((Number(a.split('-')[1]) - Number(a.split('-')[0])) / Number(step ?? 1)) + 1 }, (_, i) => Number(a.split('-')[0]) + i * Number(step ?? 1)) : a.split(',').map(Number);
  cells.push(list.map((f) => {
    const p = paintWu(m, f / 30, side as WuSide), d = new Uint8ClampedArray(W * H * 4), dx = Math.round(CANVAS3.w / 2 - p.ax);
    const edge = [];
    for (let y = 0; y < CANVAS3.h; y++) for (let x = 0; x < W; x++) if ((x === 0 || y === 0 || x === W - 1 || y === CANVAS3.h - 1) && p.px.d[(y * W + x) * 4 + 3]) edge.push(1);
    if (edge.length) console.log(`CUT OFF BY ITS CANVAS: ${key} ${side} ${f} (${edge.length} dots)`);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, X = x - dx, j = ((y + 6) * W + X) * 4, on = X >= 0 && X < W && p.px.d[j + 3] > 0;
      const c = on ? (flat ? [240, 232, 214] : [p.px.d[j], p.px.d[j + 1], p.px.d[j + 2]]) : y === p.ay - 6 && x % 8 < 2 ? [92, 90, 120] : BG;
      d.set([c[0], c[1], c[2], 255], i);
    }
    return d;
  }));
}
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => {
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4;
    const bar = x === 0 || y === 0;
    o[j] = bar ? 90 : d[i]; o[j + 1] = bar ? 90 : d[i + 1]; o[j + 2] = bar ? 110 : d[i + 2];
  }
}));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
