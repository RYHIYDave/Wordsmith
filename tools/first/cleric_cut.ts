// SINGLE PICTURES OF HER, cut out, one dot to a dot.   npx tsx tools/first/cleric_cut.ts <out dir> <move:side:frame> ...     BARE=1: nothing flies
// @ts-ignore
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from '../png.mjs';
import { CF_CANVAS as C } from '../../src/art/first/cleric';
import { MOVES, blowFrame } from '../../src/art/first/cleric_drape';
import { CF_CANVAS as _C, paintCleric } from '../../src/art/first/cleric';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
void _C;
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
const [dir, ...all] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const q of all) {
  const [m, sd, f] = q.split(':'), q2 = CF_STANDING[m] ? frameOf(CF_STANDING[m], Number(f)) : null, d = (q2 ? paintCleric(q2.s, sd as 'side', q2.around) : blowFrame(MOVES[m], Number(f), sd as 'side', { bare: !!process.env.BARE })).px.d;
  let [x0, y0, x1, y1] = [C.w, C.h, 0, 0];
  for (let i = 0; i < C.w * C.h; i++) if (d[i * 4 + 3]) { const x = i % C.w, y = (i / C.w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) o.set(d.subarray(((y0 + y) * C.w + x0) * 4, ((y0 + y) * C.w + x0 + w) * 4), y * w * 4);
  writeFileSync(`${dir}/${m}_${f}_${sd}.png`, encodePng(w, h, Buffer.from(o.buffer)));
}
