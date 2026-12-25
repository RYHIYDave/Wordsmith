// THE TINKERER'S NEW MOVES: raw pictures of her, each an RGBA PNG on her canvas, and told.json (where the vial, the wrench's end, the pod's mouth are).
//   node --import tsx tools/tinkerer_moves_pics.ts <dir> [bare] <move:picture:side[:wrench]> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { FR, MOVES, leftOf, podFrame, tipOf } from '../src/art/tinkerer_moves_anew';
import { paintAt } from '../src/art/tinkerer_moves_anew_paint';
import { WRENCH_SKIN_LIST } from '../src/art/wrench_skins';
import { add, mul } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [dir, ...rest] = process.argv.slice(2), bare = rest[0] === 'bare', what = bare ? rest.slice(1) : rest;
mkdirSync(dir, { recursive: true });
const told: Record<string, unknown> = {};
for (const w of what) {
  const [name, f, side, wr] = w.split(':'), skin = wr ? (WRENCH_SKIN_LIST.find((s) => s.id === wr) ?? null) : null;
  const p = paintAt(MOVES[name], Number(f) * FR, MORE_TURN[side as MoreSide], skin, undefined, bare), { s, q } = p.state, F = podFrame(s, q);
  const id = w.replaceAll(':', '_');
  writeFileSync(`${dir}/${id}.png`, pngRGBA(p.d.px));
  const at = (v: readonly [number, number, number]): number[] => { const [x, y] = p.st.at(v); return [Math.round(x - p.ax), Math.round(y - p.ay)]; };
  told[id] = { ax: p.ax, ay: p.ay, left: at(leftOf(s)), tip: at(tipOf(s, q)), pod: at(add(F.c, mul(F.x, 9))), butt: at(add(F.c, mul(F.x, -7))) };
}
writeFileSync(`${dir}/told.json`, JSON.stringify(told));
