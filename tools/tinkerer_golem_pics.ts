// THE TINKERER'S NEW GOLEM (drawn only): raw pictures.   node --import tsx tools/tinkerer_golem_pics.ts <dir> <pose:side> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { SMITH_POSES, paintSmith } from '../src/art/tinkerer_golem_smith';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const w of what) { const [p, side] = w.split(':'); writeFileSync(`${dir}/smith_${p}_${side}.png`, pngRGBA(paintSmith(SMITH_POSES[p], MORE_TURN[side as MoreSide]).px)); }
