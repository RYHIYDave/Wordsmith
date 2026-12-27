// THE TINKERER, CUT OUT: pictures of her, one dot to a dot, on nothing.   node --import tsx tools/first/tinkerer_cut.ts <dir> <move:picture:of:side> ...
import fs from 'node:fs';
import { TF_CANVAS as C, paintTinkerer } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { runLoop, standLoop, townLoop, townRunLoop } from '../../src/art/first/tinkerer_moves';
import { HOLDS, holdRun, holdStand } from '../../src/art/first/tinkerer_holds';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const FEET: Record<string, [number, number]> = {};
const [dir, ...what] = process.argv.slice(2), LOOPS = { run: runLoop, stand: standLoop, town: townLoop, townrun: townRunLoop,
  A_stand: (n: number) => holdStand(HOLDS.A, n), B_stand: (n: number) => holdStand(HOLDS.B, n), C_stand: (n: number) => holdStand(HOLDS.C, n), A_run: (n: number) => holdRun(HOLDS.A, n), B_run: (n: number) => holdRun(HOLDS.B, n), B_dry: (n: number) => holdRun(HOLDS.B, n).map((b) => ({ ...b, steam: [] })), B_still: (n: number) => holdStand(HOLDS.B, n).map((b) => ({ ...b, steam: [] })), C_run: (n: number) => holdRun(HOLDS.C, n) } as const;
fs.mkdirSync(dir, { recursive: true });
for (const w of what) {
  const [mv, i, n, side] = w.split(':'), q = LOOPS[mv as keyof typeof LOOPS](Number(n))[Number(i)], p = paintTinkerer(q.s, side as TfSide, q).drawn.px;
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let k = 0; k < C.w * C.h; k++) if (p.d[k * 4 + 3]) { const x = k % C.w, y = Math.floor(k / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ww = x1 - x0 + 1, hh = y1 - y0 + 1, b = Buffer.alloc(ww * hh * 4);
  for (let y = 0; y < hh; y++) for (let x = 0; x < ww * 4; x++) b[y * ww * 4 + x] = p.d[((y + y0) * C.w + x0) * 4 + x];
  const name = `${mv}_${side}${what.filter((v) => v.startsWith(`${mv}:`) && v.endsWith(`:${side}`)).length > 1 ? `_${i}` : ''}`;
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(ww, hh, b));
  FEET[name] = [C.ax - x0, C.ay - y0];
  console.log(name, ww, hh, 'floor point', C.ax - x0, C.ay - y0);
}
fs.writeFileSync(`${dir}/floor_points.json`, JSON.stringify(FEET));
