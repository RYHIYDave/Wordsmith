// THE TINKERER'S NEW MOVES: what flies. Her vial turned round (8), her rocket every 15 degrees (0 to the right, 90 up), raw.
//   node --import tsx tools/tinkerer_moves_things.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { stage } from '../src/art/skin';
import type { Sheet } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { layRocket, layVial } from '../src/art/tinkerer_moves_anew_paint';
import { turnedStage } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const dir = process.argv[2], D = Math.PI / 180, size = { w: 48, h: 48 };
mkdirSync(dir, { recursive: true });
const one = (name: string, lay: (b: Solid7) => void): void => {
  const b = new Solid7(); b.sun = 0.55; lay(b);
  const raw = stage('front', 24, 24, size), sheets: Sheet[] = [], p0 = raw.part; raw.part = (w) => { const p = p0(w); sheets.push(p); return p; };
  writeFileSync(`${dir}/${name}.png`, pngRGBA(paint7(b, turnedStage(raw, 45), sheets, size.w, size.h, FRIEND_RIM, null).px));
};
const way = (a: number): V3 => { const x = Math.cos(a * D), z = Math.sin(a * D) / 0.866, n = Math.hypot(x, z); return [x / n, 0, z / n]; };
for (let i = 0; i < 8; i++) one(`vial_${i}`, (b) => layVial(b, way(90 - i * 45).map((v) => -2 * v) as unknown as V3, way(90 - i * 45)));
for (let a = 0; a < 360; a += 15) { one(`rocket_${a}`, (b) => layRocket(b, [0, 0, 0], way(a))); one(`rocketb_${a}`, (b) => layRocket(b, [0, 0, 0], way(a), 1.35)); }
