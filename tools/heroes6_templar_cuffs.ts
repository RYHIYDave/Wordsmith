// Her sleeves' ends (18 Dec 2026): for every frame of standing, walking and running, both views, how many pixels of pale
// cuff are painted where a bare forearm leaves its sleeve; a frame with none is one where no forearm is seen leaving a sleeve
// (the elbow hidden behind her, or the arm raised). `npx tsx tools/heroes6_templar_cuffs.ts`
import { LONG, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';

for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[])
  for (const [v, t] of [['front', 0], ['behind', 90]] as const) {
    const none: number[] = [];
    for (let f = 0; f < LONG[m]; f++) if (paintMatronAt(m, f, t).cuffs < 2) none.push(f);
    console.log(`${m} ${v}: frames with no cuff seen ${none.length} of ${LONG[m]}${none.length ? ` (${none.join(',')})` : ''}`);
  }
