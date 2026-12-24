// THE CANNONEER: pictures of his poses in rows, to look at while he is made.
//   npx tsx tools/heroes6_cannoneer_look.ts <out.png> <times> <move:side,side|all:frame,frame,...|a-b[/step]>[:kegs] ...     FLAT=1 one flat colour   BG=pale
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CN_CANVAS, CN_SIDES, GUN_LOOKS, paintCannoneer } from '../src/art/heroes6/cannoneer';
import type { CnSide } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [out, k0, ...rows] = process.argv.slice(2), S = Number(k0), flat = !!process.env.FLAT, pale = process.env.BG === 'pale';
const [CX, CY, CW, CH] = (process.env.CROP ?? '46,44,140,124').split(',').map(Number), BG = pale ? [214, 196, 160] : [44, 42, 66];
const cells: Uint8ClampedArray[][] = [];
for (const r of rows) {
  const [key, sides, fs, kegs] = r.split(':'), m = CN_MOVES[key];
  if (!m) throw new Error(`no move ${key}`);
  const [a, step] = fs.split('/'), list = a.includes('-') ? Array.from({ length: Math.floor((Number(a.split('-')[1]) - Number(a.split('-')[0])) / Number(step ?? 1)) + 1 }, (_, i) => Number(a.split('-')[0]) + i * Number(step ?? 1)) : a.split(',').map(Number);
  for (const side of (sides === 'all' ? null : [sides.split(',')]) ?? [CN_SIDES]) {
    const row: Uint8ClampedArray[] = [];
    for (const sd of side) for (const f of list) {
      const p = poseCannoneer(m, CN_REST, f), worn = (kegs === undefined ? 3 : Number(kegs)) - p.less, pic = paintCannoneer({ ...p, worn, look: GUN_LOOKS[process.env.GUN ?? 'dockside'] }, sd as CnSide), d = new Uint8ClampedArray(CW * CH * 4);
      if (p.miss > 0.8) console.log(`HAND OFF BY ${p.miss.toFixed(1)}: ${key} ${f}`);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const i = (y * CW + x) * 4, j = ((y + CY) * CN_CANVAS.w + x + CX) * 4, on = pic.px.d[j + 3] > 0;
        const c = on ? (flat ? [240, 232, 214] : [pic.px.d[j], pic.px.d[j + 1], pic.px.d[j + 2]]) : y + CY === CN_CANVAS.ay && x % 8 < 2 ? BG.map((v) => v + 24) : BG;
        d.set([c[0], c[1], c[2], 255], i);
      }
      row.push(d);
    }
    cells.push(row);
  }
}
const cols = Math.max(...cells.map((c) => c.length)), OW = cols * CW * S, OH = cells.length * CH * S, o = new Uint8ClampedArray(OW * OH * 4).fill(255);
cells.forEach((row, r) => row.forEach((d, c) => {
  for (let y = 0; y < CH * S; y++) for (let x = 0; x < CW * S; x++) {
    const i = (Math.floor(y / S) * CW + Math.floor(x / S)) * 4, j = ((r * CH * S + y) * OW + c * CW * S + x) * 4;
    for (let k = 0; k < 3; k++) o[j + k] = d[i + k];
  }
}));
writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
console.log(out, OW, OH);
