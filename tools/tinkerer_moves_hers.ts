// THE TINKERER'S PAGES: her turrets as they are painted now and her Golem as he is TODAY, raw, for tools/tinkerer_moves_page.py.
//   node --import tsx tools/tinkerer_moves_hers.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { golemSetFor, makeContraptionArt } from '../src/art/tinkerer_art';
import { MACHINE } from '../src/art/machine_anew';
import { TINKERER_ANEW } from '../src/art/tinkerer_anew';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
gameSwitches();
const dir = process.argv[2], told: Record<string, unknown> = {};
mkdirSync(dir, { recursive: true });
const put = (n: string, s: Sprite): void => { const p = paintingOf(s); writeFileSync(`${dir}/${n}.png`, pngRGBA(p)); told[n] = [s.ax * (s.density ?? 1), s.ay * (s.density ?? 1), p.w, p.h]; };
TINKERER_ANEW.on = false;
for (const side of ['front', 'side', 'back']) put(`golem_today_${side}`, golemSetFor(side, 'cannon').idle[0]);
TINKERER_ANEW.on = true;
for (const [n, ammo, flames] of [['bombs', 'bombs', false], ['bolts', 'energy', false], ['flames', 'bombs', true]] as const) {
  MACHINE.flames = flames; const a = makeContraptionArt(ammo);
  for (const v of ['front', 'back'] as const) put(`turret_${n}_${v}`, a[v].stand[0]);
}
writeFileSync(`${dir}/hers.json`, JSON.stringify(told));
