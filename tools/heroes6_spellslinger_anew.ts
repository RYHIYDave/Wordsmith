// THE GUNSLINGER IN THE PAINT OF THE OTHER FOUR, looked at: a PNG of each side he is asked from, standing, as he was (`was_`) and as he is painted now (`now_`), on one canvas, whole and cut out.
//   node --import tsx tools/heroes6_spellslinger_anew.ts <dir> [front,back,toward,side,frontL,sideL,backL,away] [seconds into his stand]
//   The pages and the numbers made of them: tools/heroes6_spellslinger_anew_page.py <dir> <out>
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { RELOAD_CANVAS, SL_TURN, onCanvas, paintSl } from '../src/art/heroes6/spellslinger';
import type { SlSide } from '../src/art/heroes6/spellslinger';
import { paintGunslinger } from '../src/art/heroes6/spellslinger_anew';
import { GAME, restAt } from '../src/art/heroes6/spellslinger_moves';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [dir, sides = Object.keys(SL_TURN).join(','), at = '0'] = process.argv.slice(2), { w, h } = RELOAD_CANVAS;
paintWithoutCanvas();
mkdirSync(dir, { recursive: true });
onCanvas(true);
GAME.on = true;
for (const side of sides.split(',') as SlSide[]) {
  const m = restAt(Number(at));
  writeFileSync(`${dir}/was_${side}.png`, encodePng(w, h, paintSl(m, SL_TURN[side]).d.px.d));
  writeFileSync(`${dir}/now_${side}.png`, encodePng(w, h, paintGunslinger(m, side).px.d));
}
console.log(`${dir}: ${sides}`);
