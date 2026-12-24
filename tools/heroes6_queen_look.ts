// THE NECROMANCER, THE QUEEN, LOOKED AT: npx tsx tools/heroes6_queen_look.ts <out.png> <times> <spec> ...   spec: move@frame:side[:dead[:flame]], wheel@degrees:side or rest:side[:dead]; '/' starts a new row
//   FX=1: with what the blade sweeps; FLAT=1: black on white; BG=dark|light; CROP=x,y,w,h (of 240 x 200, her floor point at 120,142); BIG=1: a canvas for the grown scythe; CUTS=<dir>: each figure alone as <dir>/<n>.png with its floor point in cuts.json
// @ts-ignore
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS } from '../src/art/heroes6/necromancer';
import type { Painted } from '../src/art/heroes6/necromancer';
import { QREST, paintQueen, paintQueenWheel } from '../src/art/heroes6/necromancer_queen';
import * as M from '../src/art/heroes6/necromancer_queen_moves';
import { sweepInto } from '../src/art/heroes6/necromancer_sweep';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [out, k0, ...specs] = process.argv.slice(2), K = Number(k0), flat = !!process.env.FLAT, BG = flat ? [255, 255, 255] : process.env.BG === 'light' ? [168, 160, 140] : [34, 32, 46];
const [x0, y0, W, H] = (process.env.CROP ?? '60,40,120,120').split(',').map(Number), cuts = process.env.CUTS, at: Record<string, unknown> = {};
const rows: string[][] = [[]];
for (const s of specs) if (s === '/') rows.push([]); else rows[rows.length - 1].push(s);
const cols = Math.max(...rows.map((r) => r.length)), OW = cols * W * K, OH = rows.length * H * K, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
if (cuts) mkdirSync(cuts, { recursive: true });
rows.forEach((row, r) => row.forEach((s, c) => {
  const [what, side, dead, flame] = s.split(':'), [mv, f] = what.split('@'), C = process.env.BIG ? { w: 420, h: 330, ax: 230, ay: 260 } : CANVAS, a = { dead: Number(dead ?? 0), flame: Number(flame ?? 1) };
  const p: Painted = mv === 'wheel' ? { px: paintQueenWheel(Number(f), side as 'front', 3, 1, C), bones: { short: 0 } } as never : mv === 'rest' ? paintQueen(QREST, side as 'front', { ...a, t: 0.1 }, C) : M.paintQueenMove(mv, Number(f) / 30, side as 'front', a, C);
  if (process.env.FX && mv !== 'rest' && mv !== 'wheel') sweepInto(p, mv, Number(f), C.w, C.h, 2.6, M.queenEdge);
  if (p.bones.short > 0.3) console.log(`${s}: a hand is ${p.bones.short.toFixed(1)} too far`);
  if (cuts) { writeFileSync(`${cuts}/${s.replace(/[@:]/g, '_')}.png`, encodePng(C.w, C.h, Buffer.from(p.px.d.buffer))); at[s.replace(/[@:]/g, '_')] = [C.ax, C.ay]; }
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    const X = x0 + Math.floor(x / K), Y = y0 + Math.floor(y / K), i = (Y * C.w + X) * 4, j = ((r * H * K + y) * OW + c * W * K + x) * 4, on = X >= 0 && Y >= 0 && X < C.w && Y < C.h && p.px.d[i + 3] > 0;
    const q = !flat && (x === 0 || y === 0) ? [90, 90, 110] : on ? (flat ? [0, 0, 0] : [0, 1, 2].map((e) => (p.px.d[i + e] * p.px.d[i + 3] + BG[e] * (255 - p.px.d[i + 3])) / 255)) : !flat && Y === C.ay && X % 8 < 2 ? [BG[0] + 34, BG[1] + 34, BG[2] + 36] : BG;
    o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2];
  }
}));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
if (cuts) writeFileSync(`${cuts}/cuts.json`, JSON.stringify(at));
console.log(out, OW, OH);
