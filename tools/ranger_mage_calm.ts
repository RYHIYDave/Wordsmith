// THE RANGER AND THE MAGE IN THE PAINT OF THE OTHER TEN (src/art/ranger_calm.ts, src/art/mage_calm.ts): how they stand, from the sides asked for, with his feather and her braids hung as the game hangs them.
//   node --import tsx tools/ranger_mage_calm.ts <dir> <ranger|mage> <now|new|nowbare|bare> [side ...]   -> <dir>/<who>_<now|new|nowbare|bare>_<side>.png, 1:1 (`bare`: without feather or braids)
//   node --import tsx tools/ranger_mage_calm.ts <dir> warrior <his baked json>   -> <dir>/scarf_behind.png and scarf_over.png: his scarf's ends as he stands seen from front left, his feet at 96, 112
// Nothing of the game imports it.
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FEATHER, Tails } from '../src/engine/tails';
import { Px } from '../src/engine/px';
import { RANGER_TAILS } from '../src/art/hero_ranger';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { paintRuMove } from '../src/art/ranger_up_art';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { ANEW_TAILS, MAGE_ANEW } from '../src/art/mage_anew';
import { CALM_TAILS, MAGE_CALM } from '../src/art/mage_calm';
import { paintMuMove } from '../src/art/mage_up_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { CANVAS3 } from '../src/art/skin';
import type { RuSide } from '../src/art/ranger_up';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngOf } from './ranger_anew_pics';

declare const process: { argv: string[] };
paintWithoutCanvas();
const [dir, who, how, ...sides] = process.argv.slice(2), him = who === 'ranger';
mkdirSync(dir, { recursive: true });
RANGER_ANEW.on = MAGE_ANEW.on = FEATHER.barbs = true;
RANGER_CALM.on = MAGE_CALM.on = FEATHER.calm = !how.startsWith('now');
if (who === 'warrior') {
  const j = JSON.parse(readFileSync(how, 'utf8')), k = j.keys.findIndex((q: { place: string }) => q.place === 'dungeon'), at: number[] = j.keys[k].at, i = at.findIndex((_, n) => n % 4 === 0 && at[n] === 3 && at[n + 1] === 0 && at[n + 2] === 0);
  const part = j.parts[j.frames[at[i + 3]][5]], tails = new Tails(j.tails);
  for (let n = 0; n < 90; n++) tails.step(1 / 60, part.tails, part.ax, part.ay, -1, 0, 0);
  for (const over of [false, true]) {
    const buf = new Uint8ClampedArray(192 * 152 * 4);
    tails.paint(buf, over);
    writeFileSync(`${dir}/scarf_${over ? 'over' : 'behind'}.png`, pngOf(192, 152, buf));
  }
} else for (const side of (sides.length ? sides : ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']) as RuSide[]) {
  const f = him ? paintRuMove(RU_MOVES.rstand, 0, side) : paintMuMove(MU_MOVES.mstand, 0, side), tails = new Tails(him ? RANGER_TAILS : how === 'now' ? ANEW_TAILS : CALM_TAILS), left = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1;
  for (let k = 0; k < 90; k++) tails.step(1 / 60, f.tails!.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), f.ax / 2, f.ay / 2, left, 0, 0);
  const out = new Px(CANVAS3.w, CANVAS3.h);
  const lay = (over: boolean): void => {
    const buf = new Uint8ClampedArray(192 * 152 * 4);
    if (how.endsWith('bare') || !tails.paint(buf, over)) return;
    for (let y = 0; y < 152; y++) for (let x = 0; x < 192; x++) {
      const s = (y * 192 + x) * 4, X = x + f.ax - 96, Y = y + f.ay - 112;
      if (buf[s + 3] && X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.d.set([buf[s], buf[s + 1], buf[s + 2], 255], (Y * out.w + X) * 4);
    }
  };
  lay(false);
  for (let i = 0; i < f.px.d.length; i += 4) if (f.px.d[i + 3]) out.d.set(f.px.d.subarray(i, i + 4), i);
  lay(true);
  writeFileSync(`${dir}/${who}_${how}_${side}.png`, pngOf(out.w, out.h, out.d));
}
