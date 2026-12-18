// Loose dots of skin in the FINISHED frames (the second check of 863f3169, 18 Dec 2026): every frame of standing, walking and
// running, both views, how many pieces of skin colour of 1 or 2 joined pixels (8-joined) there were before the last mend and
// how many are left in the finished frame; pieces in her face are not counted. `npx tsx tools/heroes6_templar_dots.ts`
import { LONG, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { skinDots } from '../src/dev/sculpt_matron3';

for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[])
  for (const [v, t] of [['front', 0], ['behind', 90]] as const) {
    let before = 0;
    let after = 0;
    const fr: number[] = [];
    for (let f = 0; f < LONG[m]; f++) {
      const d = paintMatronAt(m, f, t);
      before += d.dots;
      if (d.dots) fr.push(f);
      after += skinDots(d, d.fig, false);
    }
    console.log(`${m} ${v}: loose skin pieces of 1 or 2 px ${before} -> ${after}${fr.length ? ` (in frames ${fr.join(',')})` : ''}`);
  }
