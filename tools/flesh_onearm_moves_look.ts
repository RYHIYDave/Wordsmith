// The Fleshmancer's moves with one great arm, a picture at a time (src/art/fleshmancer_onearm_moves.ts), each clear round him, with the shade he throws; for tools/flesh_onearm_moves_film.py:
//   npx tsx tools/flesh_onearm_moves_look.ts <out dir> <move,move> <side,side> [picture,picture]
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { paintFa } from '../src/art/fleshmancer_anew';
import { ONE_MOVES, pictureOf, letGo } from '../src/art/fleshmancer_onearm_moves';
import { staffClear } from '../src/art/fleshmancer_onearm_staff';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { stage } from '../src/art/skin';
import type { Solid7 } from '../src/art/anew_solid';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
const [out, moves, sides, only, part] = process.argv.slice(2), C = { w: 1000, h: 620, ax: 460, ay: 380 }, N = 4;
mkdirSync(out, { recursive: true });
if (part === undefined) {
  for (const m of moves.split(',')) { const q = ONE_MOVES[m]; writeFileSync(`${out}/${m}.json`, JSON.stringify({ times: q.times, long: q.long, loop: !!q.loop, on: q.on ?? 0, root: [...q.times, q.long].map(q.root), C, big: BIG })); }
  await Promise.all(Array.from({ length: N }, (_, i) => new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], out, moves, sides, only ?? '', String(i)], { stdio: 'inherit' }); c.on('exit', (k) => (k ? no(new Error(String(k))) : ok())); })));
} else {
  let n = 0;
  for (const m of moves.split(',')) for (const side of sides.split(',')) for (let i = 0; i < ONE_MOVES[m].times.length; i++) {
    if (only && !only.split(',').includes(String(i))) continue;
    if (n++ % N !== Number(part)) continue;
    const { fr, o } = pictureOf(ONE_MOVES[m], i, side, /^(ends|staff)/.test(m) ? undefined : staffClear(ONE_MOVES[m], side)); let b: Solid7 | null = null; const add = o.add, view = EIGHT_VIEW[side as 'front'];
    const p = paintFa(fr, view, { ...o, canvas: C, add: (q, k, s) => { b = q; if (m.startsWith('staff')) letGo(q); add?.(q, k, s); } }).px, f = `${out}/${m}_${side}_${String(i).padStart(3, '0')}`;
    writeFileSync(`${f}.png`, encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
    writeFileSync(`${f}_sh.png`, encodePng(C.w, C.h, shade(b!, stage(view, C.ax, C.ay, C).at as never, C, BIG)));
  }
}
