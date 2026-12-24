// THE RANGER'S NEW MOVES, looked at bare while they are made, laid out in rows.
//   node --import tsx tools/ranger_moves_look.ts <out.png> <times> <move:side:frame,frame,...|a-b[/step]> [...]     (a move of today's: `was.<name>`)
//   FLAT=1: filled with one flat colour (the outline)
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS3 } from '../src/art/skin';
import { paintRuMove } from '../src/art/ranger_up_art';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import * as NEW from '../src/art/ranger_moves_anew';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import type { RuSide } from '../src/art/ranger_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
RANGER_ANEW.on = true;
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT;
const W = 150, H = 150, UP = 120, BG = [58, 56, 84], cells: Uint8ClampedArray[][] = [];
for (const r of rows) {
  const [key, side, fs] = r.split(':'), m = key.startsWith('was.') ? RU_MOVES[key.slice(4)] : NEW.RM_MOVES[key];
  if (!m) throw new Error(`no move ${key}`);
  const [a, step] = fs.split('/'), list = a.includes('-') ? Array.from({ length: Math.floor((Number(a.split('-')[1]) - Number(a.split('-')[0])) / Number(step ?? 1)) + 1 }, (_, i) => Number(a.split('-')[0]) + i * Number(step ?? 1)) : a.split(',').map(Number);
  cells.push(list.map((f) => {
    const p = key.startsWith('was.') ? paintRuMove(m, f / 30, side as RuSide) : NEW.paintRm(key, f / 30, side as RuSide), d = new Uint8ClampedArray(W * H * 4);
    let edge = 0;
    for (let y = 0; y < CANVAS3.h; y++) for (let x = 0; x < CANVAS3.w; x++) if ((x === 0 || y === 0 || x === CANVAS3.w - 1 || y === CANVAS3.h - 1) && p.px.d[(y * CANVAS3.w + x) * 4 + 3]) edge++;
    if (edge) console.log(`CUT OFF BY ITS CANVAS: ${key} ${side} ${f} (${edge} dots)`);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, X = x - W / 2 + Math.round(p.ax), Y = y - UP + p.ay, j = (Y * CANVAS3.w + X) * 4;
      const on = X >= 0 && X < CANVAS3.w && Y >= 0 && Y < CANVAS3.h && p.px.d[j + 3] > 0;
      const c = on ? (flat ? [240, 232, 214] : [p.px.d[j], p.px.d[j + 1], p.px.d[j + 2]]) : y === UP && x % 8 < 2 ? [92, 90, 120] : BG;
      d.set([c[0], c[1], c[2], 255], i);
    }
    return d;
  }));
}
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => {
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4, bar = x === 0 || y === 0;
    o[j] = bar ? 90 : d[i]; o[j + 1] = bar ? 90 : d[i + 1]; o[j + 2] = bar ? 110 : d[i + 2];
  }
}));
writeFileSync(out, encodePng(OW, OH, new Uint8Array(o.buffer)));
console.log(out, OW, OH);
