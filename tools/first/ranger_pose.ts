// LOOKING AT HIS POSES BARE:      npx tsx tools/first/ranger_pose.ts <out.png> <GUARD,DRAWN,TOWN> [times] [sides] [black]
import { bareRanger } from '../../src/art/first/ranger_bare';
import { RF_BODY, RF_SIDES, bowOf, rfCam } from '../../src/art/first/ranger_bones';
import type { Bones, RfSide } from '../../src/art/first/ranger_bones';
import { len, paint, sub } from '../../src/art/first/ranger_paint';
import * as STAND from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { FLOORS, black, sheet } from './ranger_sheet';
const [out = 'pose.png', names = 'GUARD,DRAWN,TOWN', times = '2', sides = RF_SIDES.join(','), flat = ''] = process.argv.slice(2);
sheet(out, names.split(',').map((n) => {
  const q = (STAND as unknown as Record<string, Bones>)[`RF_${n}`], s = solve(RF_BODY, q), b = bowOf(s, q);
  console.log(n, 'crown', (s.head[2] + RF_BODY.headR[2]).toFixed(1), 'string hand off the string', len(sub(s.handR, b.nock)).toFixed(2), 'lower nock above the floor', b.foot[2].toFixed(1));
  return (sides.split(',') as RfSide[]).map((side) => { const p = paint(bareRanger(s, q, {}), rfCam(side), { rim: null }).px; return { px: flat ? black(p) : p, floor: FLOORS[flat ? 'pale' : 'grey'] }; });
}), Number(times));
