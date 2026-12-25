// THE TINKERER'S MACHINES, raw pictures of them standing: <dir>/rest_<name>.png.   node --import tsx tools/tinkerer_machines_try.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { bolts, bombs, boxer, flames, hound, paintShop, roller, roomStage } from '../src/art/tinkerer_machines';
import type { Shop, Told } from '../src/art/tinkerer_machines';
import { POSES } from '../src/art/tinkerer_machines_poses';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const dir = process.argv[2], only = process.argv[3]; mkdirSync(dir, { recursive: true });
const MAKE = { bolts, bombs, boxer, flames, hound, roller } as unknown as Record<string, (q: unknown) => [Shop, Told]>;
const st = roomStage(); console.log('right', st.at([10, 0, 0]), 'away', st.at([0, 10, 0]), 'up', st.at([0, 0, 10]));
for (const [n, [who, q]] of Object.entries(POSES)) { if (only && !new RegExp(only).test(n)) continue; const t = Date.now(), [s] = MAKE[who](q), d = paintShop(s); writeFileSync(`${dir}/rest_${n}.png`, pngRGBA(d.px)); let a = 999, b = 0; for (let y = 0; y < d.px.h; y++) for (let x = 0; x < d.px.w; x++) if (d.px.d[(y * d.px.w + x) * 4 + 3]) { a = Math.min(a, y); b = Math.max(b, y); } console.log(n, 'high', b - a - 1, Date.now() - t, 'ms'); }
