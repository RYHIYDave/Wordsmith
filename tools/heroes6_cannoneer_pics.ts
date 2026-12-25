// THE CANNONEER: single pictures of him, each a PNG of its own with nothing behind it, for his pages.
//   npx tsx tools/heroes6_cannoneer_pics.ts <dir> <name>=<move>:<side>:<frame>[:kegs[:flat]] ...      kegs alone: <name>=keg:<lit 0..1 or ->   Writes <dir>/<name>.png and <dir>/pics.json
// @ts-ignore - node typings are not part of this project
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CN_CANVAS, cnStuffs, layBarrel, paintCannoneer } from '../src/art/heroes6/cannoneer';
import type { CnSide } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { stage } from '../src/art/skin';
import { WU_RIM } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [dir, ...list] = process.argv.slice(2), J = `${dir}/pics.json`;
mkdirSync(dir, { recursive: true });
const told = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
for (const one of list) {
  const [name, what] = one.split('='), [move, side, f, kegs, flat] = what.split(':'), W = CN_CANVAS.w, H = CN_CANVAS.h;
  let d: Uint8ClampedArray, m = { x: 0, y: 0 };
  if (move === 'keg') {
    const b = new Solid7(), s = cnStuffs(b, 0.35), st = stage('front', CN_CANVAS.ax, CN_CANVAS.ay, CN_CANVAS);
    layBarrel(b, s, { p: [0, 0, 14], u: [0, 0, 1], lit: side === '-' ? undefined : Number(side) }, 'keg');
    d = paint7(b, st, [], W, H, WU_RIM).px.d as Uint8ClampedArray;
  } else {
    const p = poseCannoneer(CN_MOVES[move], CN_REST, Number(f)), pic = paintCannoneer({ ...p, worn: (kegs ? Number(kegs) : 3) - p.less }, side as CnSide);
    d = pic.px.d as Uint8ClampedArray; m = pic.muzzle;
  }
  const o = new Uint8ClampedArray(d);
  if (flat) for (let i = 0; i < o.length; i += 4) if (o[i + 3]) { o[i] = 30; o[i + 1] = 28; o[i + 2] = 44; }
  writeFileSync(`${dir}/${name}.png`, encodePng(W, H, Buffer.from(o.buffer)));
  told[name] = { ax: CN_CANVAS.ax, ay: CN_CANVAS.ay, mx: m.x, my: m.y };
}
writeFileSync(J, JSON.stringify(told));
console.log(`${list.length} pictures`);
