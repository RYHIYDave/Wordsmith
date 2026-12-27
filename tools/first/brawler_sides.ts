// EVERY BLOW FROM ALL EIGHT SIDES at one picture each: the wound-up one, the one that lands.   npx tsx tools/first/brawler_sides.ts <out.png> <blow:picture,..> [times] [black]
import { BR_SPIN } from '../../src/art/first/brawler';
import { AIR_CANVAS as A } from '../../src/art/first/brawler_air';
import { BR_CANVAS as C } from '../../src/art/first/brawler';
import { BLOWS, at } from '../../src/art/first/brawler_moves';
import { bothOf, shotOf } from './brawler_lists';
import { sheet } from './brawler_kit';
import { Px } from '../../src/engine/px';
const [out, what, times = '1', black = ''] = process.argv.slice(2);
sheet(out, what.split(',').map((w) => { const [id, f] = w.split(':'), b = BLOWS[id], p = at(b, Number(f)); return ['front', 'sideR', 'back', 'away', 'rearL', 'sideL', 'frontL', 'toward'].map((s) => {
  const t = black ? shotOf(p.s, p.q, BR_SPIN[s as keyof typeof BR_SPIN]) : bothOf(b, Number(f), BR_SPIN[s as keyof typeof BR_SPIN]), px = new Px(t.w, t.h);
  for (let i = 0; i < t.w * t.h; i++) if (t.d[i * 4 + 3] > (black ? 254 : 0)) for (let c = 0; c < 4; c++) px.d[i * 4 + c] = black ? (c < 3 ? 10 : 255) : t.d[i * 4 + c];
  return { px, ax: t.ax, ay: t.ay };
}); }), Number(times), [-110, -135, 120, 80], black ? [200, 194, 188] : [70, 66, 80]);
void A; void C;
