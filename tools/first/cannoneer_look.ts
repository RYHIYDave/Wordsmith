// THE CANNONEER DRAWN ANEW: his poses in rows, to look at while he is made.
//   npx tsx tools/first/cannoneer_look.ts <out.png> <times> <pose or move>:<side,side|all>:<picture,picture|a-b[/step]>[:kegs] ...
//   DUMMY=1 the bare jointed figure   FLAT=1 one flat black shape   BG=pale|dark|red   CROP=x,y,w,h
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from '../png.mjs';
import { CF_CANVAS, CF_SIDES, paintDummy } from '../../src/art/first/cannoneer_dummy';
import type { CfSide } from '../../src/art/first/cannoneer_dummy';
import { poseCf } from '../../src/art/first/cannoneer_bones';
import type { CfMove } from '../../src/art/first/cannoneer_bones';
import * as stands from '../../src/art/first/cannoneer_stands';
import { paintWithoutCanvas } from '../../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [out, k0, ...rows] = process.argv.slice(2), S = Number(k0), E = process.env;
const [CX, CY, CW, CH] = (E.CROP ?? '70,66,160,150').split(',').map(Number);
const BG = E.FLAT ? [206, 200, 190] : E.BG === 'pale' ? [196, 180, 150] : E.BG === 'red' ? [110, 34, 34] : E.BG === 'mid' ? [88, 86, 96] : [38, 36, 54];
const moves = { ...Object.fromEntries(Object.entries(stands.TRIES).map(([k, p]) => [k, stands.still(k, p)])), ...((stands as unknown as { CF_MOVES?: Record<string, CfMove> }).CF_MOVES ?? {}) };
const rest = (stands as unknown as { CF_REST?: typeof stands.LIFT }).CF_REST ?? stands.LIFT;
const main = async (): Promise<void> => {
  // (his blows, if they stand beside this)
  let posed: ((m: CfMove, f: number) => ReturnType<typeof poseCf>) = (m, f) => poseCf(m, rest, f);
  try { const M = await import('../../src/art/first/' + 'cannoneer_moves'); Object.assign(moves, M.CF_BLOWS); posed = M.posed; } catch (e) { console.log(String(e)); }
  const paint = E.DUMMY ? paintDummy : (await import("../../src/art/first/cannoneer")).paintCf;
  const cells: Uint8ClampedArray[][] = [];
  for (const r of rows) {
    const [key, sides, fs, kegs] = r.split(':'), m = moves[key];
    if (!m) throw new Error(`no move ${key}: ${Object.keys(moves).join(' ')}`);
    const [a, step] = fs.split('/'), list = a.includes('-') ? Array.from({ length: Math.floor((Number(a.split('-')[1]) - Number(a.split('-')[0])) / Number(step ?? 1)) + 1 }, (_, i) => Number(a.split('-')[0]) + i * Number(step ?? 1)) : a.split(',').map(Number), row: Uint8ClampedArray[] = [];
    for (const sd of sides === 'all' ? CF_SIDES : sides.split(',')) for (const f of list) {
      const p = posed(m, f), pic = paint(p, sd as CfSide, kegs === undefined ? 3 : Number(kegs)), d = new Uint8ClampedArray(CW * CH * 4);
      if (p.miss > 0.8) console.log(`HAND OFF BY ${p.miss.toFixed(1)}: ${key} ${f}`);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const i = (y * CW + x) * 4, j = ((y + CY) * CF_CANVAS.w + x + CX) * 4, on = pic.px.d[j + 3] > 0;
        const c = on ? (E.FLAT ? [16, 14, 22] : [pic.px.d[j], pic.px.d[j + 1], pic.px.d[j + 2]]) : y + CY === CF_CANVAS.ay && x % 8 < 2 ? BG.map((v) => v + 24) : BG;
        d.set([c[0], c[1], c[2], 255], i);
      }
      row.push(d);
    }
    cells.push(row);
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
};
void main();
