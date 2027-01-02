// HIS POSES FOR THE SHEET OF BEFORE AND AFTER (tools/first/gladiator_face_sheet.py), bare: a picture of each from each of his eight sides.   npx tsx tools/first/gladiator_face_cells.ts <folder> <list:f> ...      (his own lists and the borrowed ones)
import fs from 'node:fs';
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { BORROWED, borrowed } from './gladiator_borrowed_him';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const C = { w: 480, h: 340, ax: 240, ay: 216 } as const, [dir, ...what] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const a of what) for (const side of ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as const) {
  const [l, f] = a.split(':'), d = BORROWED[l] ? borrowed(l, Number(f), side, { canvas: C }).drawn.px.d : paintGladiator(poseAt(CROWD[l], Number(f)), side, { canvas: C, loose: new GfLoose(poseAt(CROWD[l], Number(f))).settle([0, 0, 0], 0.8).now() }).drawn.px.d;
  fs.writeFileSync(`${dir}/${l}_${f}_${side}.png`, encodePng(C.w, C.h, Buffer.from(d.buffer, d.byteOffset, d.length)));
}
