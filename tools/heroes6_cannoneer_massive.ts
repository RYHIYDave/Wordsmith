// THE CANNONEER STANDING, THE MASSIVE BUILD (heroes6, 18 Dec 2026; a mock-up): his standing pose facing you three ways (no gun;
// the gun on his shoulder; the gun hanging in one hand: MASSIVE_HOLDS), each a PNG of the painter's own pixels on the Brawler's
// canvas, each in two facings: TOWARD YOU (turned 45 to his right, square to the camera) and FRONT (down-right, as the
// game's heroes face). The owner asked for “Like just a massive dude”, standing upright and square.
//   npx tsx tools/heroes6_cannoneer_massive.ts <out dir>
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { BRUTE_CANVAS, MASSIVE_HOLDS, sculptBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { draw } from '../src/dev/sculpt';
import { CYAN } from '../src/art/kit';

const out = process.argv[2] ?? 'shots/heroes6/cannoneer_massive';
fs.mkdirSync(out, { recursive: true });
for (const [view, turn] of [['toward', -20], ['front', 0]] as const) for (const h of MASSIVE_HOLDS) {
  const fig = sculptBrute(h, turn);
  // (with no gun, the gun and the cyan spark at its touch-hole are left out)
  if (h.id === 'free') {
    fig.sc.prims = fig.sc.prims.filter((p) => p.piece !== 'gun');
    fig.sc.marks = fig.sc.marks.filter((m) => m.c !== CYAN[3]);
  }
  const dr = draw(fig.sc, 'front', BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, CYAN[2]);
  fs.writeFileSync(path.join(out, `${h.id}_${view}.png`), encodePng(dr.px.w, dr.px.h, dr.px.d));
}
