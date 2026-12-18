// Hands ruling B (18 Dec 2026): every frame of the Templar's standing, walking and running, both views: how many frames had a
// loose piece of skin (under 3 joined pixels, or a piece of a hand touching neither her cuff nor her bare arm) as painted, and
// how many still have one once mended. `npx tsx tools/heroes6_templar_loose.ts`
import { LONG, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { looseSkin } from '../src/dev/sculpt_matron3';

for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) {
  for (const [v, turn] of [['front', 0], ['behind', 90]] as const) {
    const before: number[] = [];
    const after: number[] = [];
    for (let f = 0; f < LONG[m]; f++) {
      const d = paintMatronAt(m, f, turn);
      if (d.loose) before.push(f);
      if (looseSkin(d, d.fig, false)) after.push(f);
    }
    console.log(`${m} ${v}: frames with a loose piece of skin ${before.length} -> ${after.length}${before.length ? ` (were: ${before.join(',')})` : ''}${after.length ? ` STILL: ${after.join(',')}` : ''}`);
  }
}
