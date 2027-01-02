// WHAT FLIES FROM HIM, LOOKED AT:      npx tsx tools/first/ranger_fx_look.ts <out.png> <arrow,gust,...> [spins] [times] [floor]
import { RF_FX, paintFx } from '../../src/art/first/ranger_fx';
import type { FxName } from '../../src/art/first/ranger_fx';
import { FLOORS, sheet } from './ranger_sheet';
const [out = 'fx.png', names = 'arrow,gust,punch', spins = '45,0,-45', times = '2', floor = 'dark'] = process.argv.slice(2);
sheet(out, names.split(',').flatMap((n) => spins.split(',').map((s) => Array.from({ length: RF_FX[n as FxName].n }, (_, i) => ({ px: paintFx(n as FxName, i, Number(s)).px, floor: FLOORS[floor] })))), Number(times));
