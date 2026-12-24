// THREE NEW GOLEMS (drawn only): raw pictures.   node --import tsx tools/tinkerer_golem_three_pics.ts <dir> <name|who|pose|side[|json of the build]> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { paintGolem } from '../src/art/tinkerer_golem_three';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const w of what) { const [n, who, pose, side, js] = w.split('|'); writeFileSync(`${dir}/${n}.png`, pngRGBA(paintGolem(who, pose, MORE_TURN[side as MoreSide], js ? JSON.parse(js) : {}).px)); }
