// THE KING'S ENTRANCE, LOOKED AT: its stills painted to PNGs with a json saying where each stands (src/art/king_entrance.ts).
//   npx tsx tools/king_entrance_look.ts <dir> [name ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import * as K from '../src/art/king_entrance';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const dir = process.argv[2];
const only = process.argv.slice(3);
mkdirSync(dir, { recursive: true });
const HERO: V3 = [0.2, -0.95, 0.24];
const all: Record<string, () => K.Still> = {
  closed: () => K.closedStill(),
  half: () => K.bedStill(0.52, 1, HERO, 0.4),
  open: () => K.bedStill(1, 0, HERO, 0.9),
  bird: () => K.birdStill(1, 0.6, 1),
  birdup: () => K.birdStill(1, 0.9, 0),
  rising: () => K.risingStill(0.3),
  stand: () => K.standingStill(0.55, 0.4),
};
for (const [name, f] of Object.entries(all)) {
  if (only.length && !only.includes(name)) continue;
  const s = f();
  writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(s.px.w, s.px.h, s.px.d)));
  writeFileSync(`${dir}/${name}.json`, JSON.stringify({ ...s.can, lights: s.lights }));
}
