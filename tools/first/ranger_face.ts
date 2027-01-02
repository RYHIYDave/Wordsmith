// HIS FACE, ENLARGED: standing, running and in town, from the sides that show it; each cut round his head.      npx tsx tools/first/ranger_face.ts <out.png> [times] [sides]
import { Dress, paintRanger } from '../../src/art/first/ranger';
import { RF_BODY, rfCam } from '../../src/art/first/ranger_bones';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { RF_RUN_BEAT, RF_RUN_TIME, RF_GUARD, RF_TOWN, runAt, runWind } from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { Px } from '../../src/engine/px';
import { dress } from './ranger_dress';
import { FLOORS, sheet } from './ranger_sheet';
const [out = 'face.png', times = '12', sides = 'frontL,front,toward,side,sideL'] = process.argv.slice(2), G = 26;
const rows = (['GUARD', 'RUN', 'TOWN'] as const).map((n) => {
  const q = n === 'GUARD' ? RF_GUARD : n === 'TOWN' ? RF_TOWN : runAt(0.87), s = solve(RF_BODY, q);
  let a = {};
  if (n === 'RUN') { const d = new Dress(s, runWind(0.87), 0, RF_RUN_BEAT); for (let t = 0; t < 1; t += 1 / 240) d.step(solve(RF_BODY, runAt(0.87 + t / RF_RUN_TIME)), runWind(0.87 + t / RF_RUN_TIME), 1 / 240); a = { ...d.still(), arrow: false }; } else a = dress(s, 1, n === 'TOWN' ? 0.5 : 1);
  return (sides.split(',') as RfSide[]).map((side) => {
    const p = paintRanger(s, q, side, a).drawn.px, [x, y] = rfCam(side).at(s.head), c = new Px(G, G), x0 = Math.round(x) - G / 2, y0 = Math.round(y) - G / 2;
    for (let j = 0; j < G; j++) c.d.set(p.d.subarray(((y0 + j) * p.w + x0) * 4, ((y0 + j) * p.w + x0 + G) * 4), j * G * 4);
    return { px: c, floor: FLOORS.grey };
  });
});
sheet(out, rows, Number(times), [0, 0, G, G]);
