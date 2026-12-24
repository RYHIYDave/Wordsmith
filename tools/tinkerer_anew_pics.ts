// THE TINKERER PAINTED ANEW: raw pictures of her, today's painter or the new one, each an RGBA PNG on her own canvas; tools/tinkerer_anew_sheet.py lays
// the sheets out.   node --import tsx tools/tinkerer_anew_pics.ts <dir> <today|new> <stand|run|tap|hold|swipe|reel|lurch|fall:seconds:side[:wrench]> [...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { TINKERER_ANEW } from '../src/art/tinkerer_anew';
import { WRENCH_SKIN_LIST } from '../src/art/wrench_skins';
import { TINK_WRENCH } from '../src/dev/sculpt_tinkerer';
import { drawTinkerFallAt, tinkerFall } from '../src/dev/tinkerer_fall';
import { tinkerLurch, tinkerReel } from '../src/dev/tinkerer_hits';
import { drawTinkerHoldAt, tinkerHold } from '../src/dev/tinkerer_hold';
import { TAP_GRAB, TAP_LET_GO, drawTinkerAt, tinkerMoves } from '../src/dev/tinkerer_moves';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';

paintWithoutCanvas();
const [dir, who, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
TINKERER_ANEW.on = who === 'new';
const [stand, run, swipe, tap] = tinkerMoves();
const toss = { ...tap, hold: (t: number) => ({ wrench: 0, twirl: false, spin: 0, vial: t >= TAP_GRAB && t < TAP_LET_GO ? 1 : 0, held: null }) };
const MOVES = { stand, run, swipe, tap: toss, throw: tap, hold: tinkerHold(), reel: tinkerReel(), lurch: tinkerLurch(), fall: tinkerFall() };
const t0 = performance.now();
what.forEach((w, n) => {
  const [key, t, side, wrench] = w.split(':');
  const m = MOVES[key as 'stand'], draw = key === 'hold' ? drawTinkerHoldAt : key === 'fall' ? drawTinkerFallAt : drawTinkerAt;
  TINK_WRENCH.skin = wrench ? (WRENCH_SKIN_LIST.find((s) => s.id === wrench) ?? null) : null;
  writeFileSync(`${dir}/${who}_${String(n).padStart(2, '0')}.png`, pngRGBA(draw('front', m, Math.min(Number(t), m.long), MORE_TURN[side as MoreSide]).px));
});
console.log(`${who}: ${what.length} pictures, ${((performance.now() - t0) / what.length).toFixed(0)} ms each`);
