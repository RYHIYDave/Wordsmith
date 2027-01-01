// HIS SHOTS, PAINTED:      npx tsx tools/first/ranger_shown_look.ts <out.png> <tap1,tap2,tap3> <sides> <pictures: 0,3,9 or 0-28> [times] [floor] [black] [columns]
import { listShown, paintShown } from '../../src/art/first/ranger_shown';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { FLOORS, black, sheet } from './ranger_sheet';
import type { Cell } from './ranger_sheet';
const [out = 'shown.png', names = 'tap3', sides = 'frontL', which = '0,9,10,12', times = '3', floor = 'grey', flat = '', cols = '99'] = process.argv.slice(2);
const t0 = Date.now(), pics = which.includes('-') ? Array.from({ length: Number(which.split('-')[1]) - Number(which.split('-')[0]) + 1 }, (_, i) => i + Number(which.split('-')[0])) : which.split(',').map(Number), rows: Cell[][] = [], per = Number(cols);
for (const n of names.split(',')) for (const sd of sides.split(',') as RfSide[]) {
  const all = listShown(n), cells = pics.filter((p) => p < all.length).map((p): Cell => { const a = paintShown(all[p], sd).drawn.px; return { px: flat === 'black' ? black(a) : a, floor: FLOORS[floor] }; });
  for (let i = 0; i < cells.length; i += per) rows.push(cells.slice(i, i + per));
}
sheet(out, rows, Number(times));
console.log(`${Date.now() - t0} ms`);
