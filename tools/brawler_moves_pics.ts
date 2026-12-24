// THE BRAWLER: single pictures of him in his new look, each a PNG on its canvas, nothing behind it.
//   npx tsx tools/brawler_moves_pics.ts <dir> <name>=<move>:<side>:<frame> ...      (side: degrees, or one of the eight names)   -> <dir>/<name>.png, <dir>/pics.json (canvas and foot, his joints on it)
// @ts-ignore - node typings are not part of this project
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS, brawlerWhole, jointsAt } from '../src/art/brawler_moves_anew_look';
import { NEW_MOVES } from '../src/art/brawler_moves_anew';
import { PLAIN_WRAPS } from '../src/dev/sculpt_veteran';
import { MORE_TURN } from '../src/art/sides_more';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas();
const [dir, ...list] = process.argv.slice(2), J = `${dir}/pics.json`;
mkdirSync(dir, { recursive: true });
const told = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
for (const one of list) {
  const [name, what] = one.split('='), [move, side, f] = what.split(':');
  const m = NEW_MOVES[move];
  if (!m) throw new Error(`no move ${move}`);
  const turn = side in MORE_TURN ? (MORE_TURN as Record<string, number>)[side] : Number(side);
  const d = brawlerWhole(m, Number(f), turn, PLAIN_WRAPS);
  const W = CANVAS.w, H = CANVAS.h, out = new Uint8ClampedArray(W * H * 4);
  out.set(d.d);
  writeFileSync(`${dir}/${name}.png`, encodePng(W, H, out));
  told[name] = { ax: CANVAS.ax, ay: CANVAS.ay, ...jointsAt(m, Number(f), turn) };
}
writeFileSync(J, JSON.stringify(told));
