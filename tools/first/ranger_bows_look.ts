// HIS SIX UNIQUE BOWS:      npx tsx tools/first/ranger_bows_look.ts <out.png> [times] "<list>:<picture>:<side>" ...      a row for each bow, his own first
import { listShown, paintShown } from '../../src/art/first/ranger_shown';
import { BOW_NAMES } from '../../src/art/first/ranger';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { boxOf, sheet } from './ranger_sheet';
const [out = 'bows.png', times = '3', ...want] = process.argv.slice(2), C = { w: 400, h: 330, ax: 200, ay: 230 };
const rows = [undefined, ...BOW_NAMES].map((b) => want.map((w) => { const [l, i, sd] = w.split(':'); return { px: paintShown(listShown(l)[Number(i)], sd as RfSide, C, b, Number(i)).drawn.px }; }));
sheet(out, rows, Number(times), boxOf(rows.flat().map((c) => c.px), 2));
