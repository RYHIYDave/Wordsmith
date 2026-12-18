// THE GLADIATOR'S STANCE AND RUN, PAINTED TO FILES (heroes6, 11 Dec 2026): every frame of each, from in front and from behind
// (truly turned, +90°, as the Brawler is), and the Brawler's own stance and run (dev/veteran_moves.ts VET_STAND, VET_RUN, as
// the game paints them: art/veteran_art.ts vetPoseAt) for the measure; each a PNG of the painter's own pixels on the
// Brawler's canvas (his feet at (110, 160)). tools/heroes6_idle_film.py makes the films. Every frame of his is measured first
// (dev/heroes6/gladiator_moves.ts checkGladiator) and the checks written beside them, checks.txt.
//   npx tsx tools/heroes6_gladiator_film.ts <out dir> [idle|run|brawler|checks, comma-separated; all if none]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { LONG, checkGladiator, fitHand, outCost, paintGladiatorAt, saluteCost, viaCost } from '../src/dev/heroes6/gladiator_moves';
import type { GMove } from '../src/dev/heroes6/gladiator_moves';
import { paintVeteran } from '../src/dev/sculpt_veteran';
import { VET_RUN, VET_STAND } from '../src/dev/veteran_moves';
import { vetPoseAt } from '../src/art/veteran_art';

const out = process.argv[2] ?? 'shots/heroes6/gladiator_film';
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const want = (k: string): boolean => !only || only.has(k);
const save = (dir: string, name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, dir, name), encodePng(px.w, px.h, px.d));
};
const pad = (i: number): string => String(i).padStart(3, '0');
if (want('checks')) {
  const text: string[] = [];
  for (const m of ['idle', 'run', 'tap', 'hold'] as GMove[]) {
    const c = checkGladiator(m);
    text.push(`${m} (${c.frames} frames at 30 a second): ${c.ok ? 'ALL OK' : 'SOMETHING FAILS'}`, ...c.lines.map((l) => '  ' + l), '');
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'checks.txt'), text.join('\n'));
  console.log(text.join('\n'));
}
for (const m of ['idle', 'run', 'tap', 'hold'] as GMove[]) {
  if (!want(m)) continue;
  const t0 = Date.now();
  for (let f = 0; f < LONG[m]; f++) {
    save(`${m}_front`, `f${pad(f)}.png`, paintGladiatorAt(m, f, 0).px);
    save(`${m}_back`, `f${pad(f)}.png`, paintGladiatorAt(m, f, 90).px);
  }
  // (the tap from in front without its straw man: the film lays the straw man over him faint, so the blow is seen)
  if (m === 'tap' || m === 'hold') for (let f = 0; f < LONG[m]; f++) save(`${m}_front_bare`, `f${pad(f)}.png`, paintGladiatorAt(m, f, 0, 'front', false).px);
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
// (`fit`: the searches that found his salute, his sweep and the way up to the salute; their answers are written into
// dev/heroes6/gladiator_moves.ts as SALUTE_HAND, OUT_HAND and SALUTE_VIA. `fit:via` runs the last alone, once SALUTE_HAND is in.)
if (only?.has('fit')) {
  const sal = fitHand(saluteCost, [-2, 0, 0, -80, -90], [16, 16, 30, 80, 90]);
  console.log('SALUTE_HAND', JSON.stringify(sal), saluteCost(sal));
  const out = fitHand(outCost, [-8, -16, -2, -80, -90], [10, 2, 24, 80, 90]);
  console.log('OUT_HAND', JSON.stringify(out), outCost(out));
}
if (only?.has('fit:via')) {
  const via = fitHand(viaCost, [-2, -8, 0, -80, -90], [14, 12, 24, 80, 90], 300);
  console.log('SALUTE_VIA', JSON.stringify(via), viaCost(via));
}
