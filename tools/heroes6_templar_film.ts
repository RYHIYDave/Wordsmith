// THE CHAIN MATRON'S STANCE, WALK AND RUN, PAINTED TO FILES (heroes6, 11 Dec 2026): every frame of each, from in front and from
// behind (truly turned, +90°, as the Brawler is), and the Brawler's own stance and run (dev/veteran_moves.ts VET_STAND, VET_RUN,
// as the game paints them) for the measure; each a PNG on the Brawler's canvas (her feet at (110, 160)).
// tools/heroes6_templar_film.py makes the films. Every frame of hers is measured first (dev/matron_moves.ts checkMatron) and the
// checks written beside them, checks.txt.
//   npx tsx tools/heroes6_templar_film.ts <out dir> [idle|walk|run|brawler|checks, comma-separated; all if none]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { LONG, checkMatron, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { paintVeteran } from '../src/dev/sculpt_veteran';
import { VET_RUN, VET_STAND } from '../src/dev/veteran_moves';
import { vetPoseAt } from '../src/art/veteran_art';

const out = process.argv[2] ?? 'shots/heroes6/templar_film';
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const want = (k: string): boolean => !only || only.has(k);
const save = (dir: string, name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, dir, name), encodePng(px.w, px.h, px.d));
};
const pad = (i: number): string => String(i).padStart(3, '0');
const MOVES: MMove[] = ['idle', 'walk', 'run', 'tap'];
if (want('checks')) {
  const text: string[] = [];
  for (const m of MOVES) {
    const c = checkMatron(m);
    text.push(`${m} (${c.frames} frames at 30 a second): ${c.ok ? 'ALL OK' : 'SOMETHING FAILS'}`, ...c.lines.map((l) => '  ' + l), '');
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'checks.txt'), text.join('\n'));
  console.log(text.join('\n'));
}
for (const m of MOVES) {
  if (!want(m)) continue;
  const t0 = Date.now();
  for (let f = 0; f < LONG[m]; f++) {
    save(`${m}_front`, `f${pad(f)}.png`, paintMatronAt(m, f, 0).px);
    save(`${m}_back`, `f${pad(f)}.png`, paintMatronAt(m, f, 90).px);
  }
  // (her tap from in front without its straw man: the film lays the straw man over her faint, so the blow is seen)
  if (m === 'tap') for (let f = 0; f < LONG[m]; f++) {
    save(`${m}_front_bare`, `f${pad(f)}.png`, paintMatronAt(m, f, 0, false).px);
    save(`${m}_back_bare`, `f${pad(f)}.png`, paintMatronAt(m, f, 90, false).px);
  }
  console.log(`${m}: ${LONG[m]} frames, both views, ${Date.now() - t0} ms`);
}
if (want('brawler')) {
  for (const [name, mv] of [['brawler_idle', VET_STAND], ['brawler_run', VET_RUN]] as const) {
    for (let f = 0; f < mv.long; f++) {
      const { pose, turn } = vetPoseAt('front', mv, f);
      save(name, `f${pad(f)}.png`, paintVeteran(pose, turn).px);
    }
    console.log(`${name}: ${mv.long} frames`);
  }
}
