// THE CLERIC, looked at while she is made: rows of pictures, bare.   npx tsx tools/heroes6_cleric_look.ts <out.png> <times> <move:side:frames> ...   (side 8: all of them)
//   frames: a,b,c or a-b or a-b/step.   FLAT=1: one flat colour.   BG=light: a pale floor.   WEAPON, HEAT.   W, H: a cell's size, DY.
// @ts-ignore
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS, WEAPONS, paintCleric } from '../src/art/heroes6/cleric_anew';
import type { Side } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), E = process.env, flat = !!E.FLAT;
const W = Number(E.W ?? 200), H = Number(E.H ?? 150), DY = Number(E.DY ?? 24), BG = E.BG === 'light' ? [150, 142, 128] : [44, 42, 66];
const cells = rows.map((r) => {
  const [key, side, fs] = r.split(':'), m = MOVES[key];
  if (!m) throw new Error(`no move ${key}`);
  const [a, step] = (fs ?? `0-${m.frames - 1}`).split('/'), [p, q] = a.split('-').map(Number);
  const list = a.includes('-') ? Array.from({ length: Math.floor((q - p) / Number(step ?? 1)) + 1 }, (_, i) => p + i * Number(step ?? 1)) : a.split(',').map(Number);
  return list.flatMap((f) => (side === '8' ? ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] : [side]).map((sd) => [f, sd] as const)).map(([f, sd]) => {
    const g = paintCleric(poseOf(m, f * FR), sd as Side, { weapon: WEAPONS[E.WEAPON ?? 'plain'], heat: E.HEAT ? Number(E.HEAT) : undefined, hits: Number(E.HITS ?? 0) }), d = new Uint8Array(W * H * 3);
    let cut = 0;
    for (let y = 0; y < CANVAS.h; y++) for (let x = 0; x < CANVAS.w; x++) if ((x < 2 || y < 2 || x > CANVAS.w - 3 || y > CANVAS.h - 3) && g.px.d[(y * CANVAS.w + x) * 4 + 3]) cut++;
    if (cut) console.log(`CUT OFF BY ITS CANVAS: ${key} ${side} ${f}`);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - (W >> 1) + g.ax, Y = y - (H - DY) + g.ay, j = (Y * CANVAS.w + X) * 4, on = X >= 0 && Y >= 0 && X < CANVAS.w && Y < CANVAS.h && g.px.d[j + 3] > 0;
      const al = on ? g.px.d[j + 3] / 255 : 0, un = y === H - DY && x % 8 < 2 ? [92, 90, 120] : BG;
      const c = on && flat ? (al === 1 ? [238, 230, 214] : [120, 190, 200]) : un.map((v, e) => (on ? Math.round(v * (1 - al) + g.px.d[j + e] * al) : v));
      d.set(c, (y * W + x) * 3);
    }
    return d;
  });
});
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8Array(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => { for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 3, j = ((r * H * K + y) * OW + c * W * K + x) * 4; for (let e = 0; e < 3; e++) o[j + e] = x === 0 || y === 0 ? 84 : d[i + e]; } }));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
