// THE MAGE ANEW: moments of her moves as single pictures, her braids hung as the game hangs them (engine/tails.ts), for the sheets.
//   node --import tsx tools/mage_anew_shot.ts <dir> <who:today|new> <move:side:seconds> ...   -> <dir>/<who>_<move>_<side>_<seconds>.png
// Nothing of the game imports it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Tails } from '../src/engine/tails';
import { MAGE_TAILS } from '../src/art/hero_mage';
import { CANVAS3 } from '../src/art/skin';
import { ANEW_TAILS, MAGE_ANEW } from '../src/art/mage_anew';
import { paintMuMove } from '../src/art/mage_up_art';
import { MU_BALL3, MU_SPEAR3 } from '../src/art/swap_moves_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import type { MuFrame, MuSide } from '../src/art/mage_up';
import { pngRGBA } from './mage_up_sheet';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
const [dir, who, ...asks] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
MAGE_ANEW.on = who === 'new';
let spent = 0, painted = 0;
for (const ask of asks) {
  const [key, side, at] = ask.split(':');
  const m = key === 'ball' ? MU_BALL3 : key === 'spear' ? MU_SPEAR3 : MU_MOVES[key as keyof typeof MU_MOVES];
  const t = Number(at);
  const tails = new Tails(who === 'new' ? ANEW_TAILS : MAGE_TAILS);
  const facing = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1;
  // (the braids: the second before it at rest, then the fifth of a second that led to it; today's painter is slow, so it stands still)
  let f!: MuFrame;
  const led = who === 'new' && key !== 'mstand' ? 6 : 0;
  for (let i = led; i >= 0; i--) {
    const t0 = performance.now();
    f = paintMuMove(m, Math.max(0, t - i / 30), side as MuSide);
    spent += performance.now() - t0;
    painted++;
    const roots = f.tails!.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 }));
    for (let k = i === led ? 60 : 2; k > 0; k--) tails.step(1 / 60, roots, f.ax / 2, f.ay / 2, facing, 0, 0);
  }
  const out = new Px(CANVAS3.w, CANVAS3.h);
  const lay = (over: boolean): void => {
    const buf = new Uint8ClampedArray(192 * 152 * 4);
    if (!tails.paint(buf, over)) return;
    for (let y = 0; y < 152; y++) for (let x = 0; x < 192; x++) {
      const s = (y * 192 + x) * 4, X = x + f.ax - 96, Y = y + f.ay - 112;
      if (buf[s + 3] && X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.d.set([buf[s], buf[s + 1], buf[s + 2], 255], (Y * out.w + X) * 4);
    }
  };
  lay(false);
  for (let i = 0; i < f.px.d.length; i += 4) if (f.px.d[i + 3]) out.d.set(f.px.d.subarray(i, i + 4), i);
  lay(true);
  writeFileSync(`${dir}/${who}_${key}_${side}_${at}.png`, pngRGBA(out));
}
console.log(`${painted} frames, ${(spent / painted).toFixed(1)} ms a frame`);
