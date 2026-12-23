// THE MAGE ANEW: DOES A TONE JUMP WHILE SHE HARDLY MOVES? Every move of hers, every side, frame by frame as it is baked.
//   A dot FLICKERS in a frame when it is clearly another tone than in the frame before AND than in the frame after, while those two agree
//   (a blink: there and gone in one thirtieth of a second), and nothing of her moved past it: her bones went less than a dot's worth over the
//   three frames. Counted for a hundred of her dots a frame, today's painter and the new one by the same rule.
//   node --import tsx tools/mage_anew_flicker.ts <today|new> <move,move> [side,side]
import { MAGE_ANEW } from '../src/art/mage_anew';
import { muPosed, paintMuMove } from '../src/art/mage_up_art';
import { MU_BALL3, MU_SPEAR3 } from '../src/art/swap_moves_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { WU_SIDES } from '../src/art/warrior_up';
import type { MuSide } from '../src/art/mage_up';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
const [who, moves, sides] = process.argv.slice(2);
MAGE_ANEW.on = who === 'new';
const lum = (d: Uint8ClampedArray, i: number): number => (d[i + 3] ? 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] : -40);
for (const key of moves.split(',')) {
  const m = key === 'ball' ? MU_BALL3 : key === 'spear' ? MU_SPEAR3 : MU_MOVES[key as keyof typeof MU_MOVES];
  const end = m.motion.keys[m.motion.keys.length - 1].at;
  const n = Math.max(3, Math.round(end * 30));
  const step = Math.max(1, Math.floor(n / 24));
  const line: string[] = [];
  for (const side of (sides ? sides.split(',') : [...WU_SIDES]) as MuSide[]) {
    let blinks = 0, dots = 0, still = 0, worst = 0, at = 0;
    for (let i = 1; i < n; i += step) {
      const f = [-1, 0, 1].map((j) => paintMuMove(m, (i + j) / 30, side).px.d);
      const s = [-1, 1].map((j) => muPosed(m, (i + j) / 30).s);
      const went = Math.max(...(['head', 'ribs', 'pelvis', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'handL', 'handR'] as const).map((b) => Math.hypot(...s[0][b].map((v, c) => v - s[1][b][c]))));
      if (went > 1) continue;
      still++;
      let here = 0;
      for (let k = 0; k < f[0].length; k += 4) {
        if (!f[1][k + 3]) continue;
        dots++;
        const [a, b, c] = f.map((d) => lum(d, k));
        if (Math.abs(a - c) < 6 && Math.abs(b - a) > 22) here++;
      }
      blinks += here;
      if (here > worst) (worst = here), (at = i);
    }
    line.push(still ? `${side} ${((100 * blinks) / dots).toFixed(2)} (${worst}@${at})` : `${side} -`);
  }
  console.log(`${who} ${key}: ${line.join('  ')}`);
}
