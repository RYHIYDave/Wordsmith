// EACH OF HIS MOVES' GREAT PICTURES FROM ALL EIGHT SIDES:      npx tsx tools/first/ranger_sides.ts <out.png> [times] "<list>:<picture>" ...
import { listShown, paintShown } from '../../src/art/first/ranger_shown';
import { RF_SIDES } from '../../src/art/first/ranger_bones';
import { boxOf, sheet } from './ranger_sheet';
const [out = 'sides.png', times = '2', ...want] = process.argv.slice(2), C = { w: 400, h: 330, ax: 200, ay: 230 };
const rows = want.map((w) => { const [l, i] = w.split(':'); return RF_SIDES.map((sd) => ({ px: paintShown(listShown(l)[Number(i)], sd, C).drawn.px })); });
const b = boxOf(rows.flat().map((c) => c.px), 2);
sheet(out, rows, Number(times), b);
