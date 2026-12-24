// THE WARRIOR PAINTED ANEW BESIDE TODAY'S: HOW RESTLESS IS HIS PICTURE WHILE HE STANDS? Picture by picture over his standing loops, the dots inside him (solid
// in both pictures and all round them) whose brightness jumps by more than 40 of 255, as a share of all of them.
//   npx tsx tools/warrior_anew_calm.ts [side,side,...]
import { paintWithoutCanvas } from '../tests/helpers';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { paintWu } from '../src/art/warrior_up_art';
import { WU_MOVES } from '../src/art/warrior_up_moves';
import { AXE_STAND, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_STAND } from '../src/art/warrior_up_hammer_moves';
import type { WuSide } from '../src/art/warrior_up';
import type { Px } from '../src/engine/px';

declare const process: { argv: string[] };
paintWithoutCanvas();
const sides = (process.argv[2] ?? 'front,sideL,back').split(',') as WuSide[];
const lists: [string, number, number, (t: number, s: WuSide) => Px][] = [
  ['guard, great sword', 60, 30, (t, s) => paintWu(WU_MOVES.rear, t, s).px], ['town', 12, 10, (t, s) => paintWu(WU_MOVES.ktown, t, s).px],
  ['guard, axe', 60, 30, (t, s) => paintAxe(AXE_STAND, t, s).px], ['guard, hammer', 60, 30, (t, s) => paintAxe(HAMMER_STAND, t, s).px],
];
for (const [name, n, fps, at] of lists) {
  const said: string[] = [];
  for (const on of [false, true]) {
    WARRIOR_ANEW.on = on;
    let jumped = 0, all = 0;
    for (const side of sides) {
      let was: Px | null = null;
      for (let i = 0; i <= n; i++) {
        const now = at((i % n) / fps, side), w = now.w, d = now.d;
        if (was) for (let k = w + 1; k < d.length / 4 - w - 1; k++) {
          if (![k, k - 1, k + 1, k - w, k + w].every((j) => d[j * 4 + 3] === 255 && (was as Px).d[j * 4 + 3] === 255)) continue;
          const l = (q: Px): number => 0.299 * q.d[k * 4] + 0.587 * q.d[k * 4 + 1] + 0.114 * q.d[k * 4 + 2];
          all++;
          if (Math.abs(l(now) - l(was as Px)) > 40) jumped++;
        }
        was = now;
      }
    }
    said.push(`${on ? 'new' : 'today'} ${((100 * jumped) / all).toFixed(2)}%`);
  }
  console.log(`${name}: ${said.join(', ')}`);
}
