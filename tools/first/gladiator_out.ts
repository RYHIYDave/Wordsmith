// Single pictures of him cut out, one dot to a dot, on nothing: for the counters and for the report.   npx tsx tools/first/gladiator_out.ts <folder> <move:picture:side,...> [air: with what his blow leaves on the air]
import { writeFileSync, mkdirSync } from 'node:fs';
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { airOf } from '../../src/art/first/gladiator_blows';
import { him } from './gladiator_him';
import { HERO } from './gladiator_lists';
import { png } from '../heroes6_gladiator_lib';
const [dir, list, air] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const [mv, f, s] of list.split(',').map((x) => x.split(':'))) {
  // (how he stands and runs: by the picture of the game's list)
  const p = MOVES[mv] ? him(MOVES[mv], Number(f), s as GfSide) : null, d = new Uint8ClampedArray(p ? p.px.d : HERO.lists[mv].shot(s as GfSide, Number(f)).d);
  if (air && p && MOVES[mv].hit !== undefined) { const a = airOf(mv, Number(f), s as GfSide, p.z).d; for (let i = 0; i < d.length; i += 4) if (a[i + 3]) for (let k = 0; k < 4; k++) d[i + k] = a[i + k]; }
  let x0 = C.w, y0 = C.h, x1 = 0, y1 = 0;
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (d[(y * C.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 3, h = y1 - y0 + 3, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h - 2; y++) for (let x = 0; x < w - 2; x++) for (let k = 0; k < 4; k++) o[((y + 1) * w + x + 1) * 4 + k] = d[((y + y0) * C.w + x + x0) * 4 + k];
  writeFileSync(`${dir}/${mv}_${f}_${s}.png`, png(w, h, o));
}
