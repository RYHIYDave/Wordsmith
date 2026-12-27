// THE CUT-OUTS OF THE ASSASSIN, one dot to a dot, on a clear ground: the one drawn large and today's beside him.
//   npx tsx tools/first/assassin_cuts.ts <folder>          new_<move>_<picture>_<side>.png, now_<move>_<side>.png
//   npx tsx tools/first/assassin_cuts.ts check             every picture of every way from all eight sides: does one touch the edge of its canvas?
import fs from 'node:fs';
import { AF_BODY, AF_CANVAS, AF_SIDES } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { cloakThrough, paintAssassin } from '../../src/art/first/assassin';
import { WAYS } from '../../src/art/first/assassin_ways';
import { armed, paintAssassin as paintNow } from '../../src/art/heroes6/assassin';
import type { AsSide } from '../../src/art/heroes6/assassin';
import { MOVES, frameOf } from '../../src/art/heroes6/assassin_moves';
import { solve } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

interface Pic { w: number; h: number; d: Uint8ClampedArray | Uint8Array }
const box = (p: Pic): [number, number, number, number] => { let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1; for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3]) { const x = i % p.w, y = Math.floor(i / p.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };
const save = (file: string, p: Pic): void => { const [x0, y0, x1, y1] = box(p), w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) b[y * w * 4 + x] = p.d[((y0 + y) * p.w + x0) * 4 + x]; fs.writeFileSync(file, encodePng(w, h, b)); };
const cloaks = new Map(WAYS.map((m) => [m.name, cloakThrough(m)]));
const pic = (name: string, i: number, side: AfSide): Pic => { const m = WAYS.find((w) => w.name === name)!, q = m.pose(i / m.fps); return paintAssassin(q, solve(AF_BODY, q), side, { cloak: cloaks.get(name)![i], ...(m.town ? { empty: [true, true] as const, town: true } : {}) }).drawn.px; };
if (process.argv[2] === 'check') {
  let n = 0, least = 1e9;
  for (const m of WAYS) for (let i = 0; i < m.frames; i += m.name === 'run' ? 1 : 4) for (const side of AF_SIDES) { const [x0, y0, x1, y1] = box(pic(m.name, i, side)); n++; least = Math.min(least, x0, y0, AF_CANVAS.w - 1 - x1, AF_CANVAS.h - 1 - y1); }
  console.log(`${n} pictures, the nearest to an edge of the canvas ${least} dots`);
} else {
  const out = process.argv[2];
  for (const [m, i, sides] of [['stand', 0, AF_SIDES], ['run', 6, ['frontL', 'toward', 'side', 'back']], ['run', 0, ['frontL', 'side', 'away']], ['town_stand', 0, ['frontL', 'toward', 'back']]] as [string, number, readonly AfSide[]][]) for (const s of sides) save(`${out}/new_${m}_${i}_${s}.png`, pic(m, i, s));
  for (const [m, i, sides] of [['stand', 0, ['frontL', 'toward', 'back']], ['run', 4, ['frontL', 'side', 'away']], ['town_stand', 0, ['frontL']]] as [string, number, readonly AsSide[]][]) { const f = frameOf(MOVES[m], i); for (const s of sides) save(`${out}/now_${m}_${s}.png`, armed(paintNow(f.s, f.q, s, f.around).px)); }
}
