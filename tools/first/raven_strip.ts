// A RUN OF PICTURES FROM SOME SIDES: npx tsx tools/first/raven_strip.ts <out.png> <how many times larger> <sides,with,commas> <move:first-last[/step]> ...  (OVER=1: with what her scythe leaves in the air): a row for each side of each move, the pictures beside each other (BOX=x,y,w,h as raven_eight.ts).
import { png } from '../queen_png';
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { strokeOf } from '../../src/art/first/raven_stroke';
import { VIEW } from '../../src/art/first/raven';
import { viewOf } from '../../src/art/skin';
import { dot } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { Stage } from './raven_stage';
const [out, k, sides0, ...what] = process.argv.slice(2), K = Number(k), sides = sides0.split(','), [X, Y, W, H] = (process.env.BOX ?? '52,46,226,216').split(',').map(Number);
const runs = what.map((w) => { const [m, r] = w.split(':'), [ab, st] = r.split('/'), [a, b] = ab.split('-').map(Number); return { m, n: Array.from({ length: Math.floor(((b ?? a) - a) / Number(st ?? 1)) + 1 }, (_, i) => a + i * Number(st ?? 1)) }; });
const all = new Stage(W * Math.max(...runs.map((r) => r.n.length)), H * runs.length * sides.length);
all.floor([0, 0], 0, 0, true);
runs.forEach(({ m, n }, r) => n.forEach((i, c) => { const { q, around } = shotOf(m, i); sides.forEach((side, s) => {
  const f = paintRaven(q, side, around), air = process.env.OVER ? strokeOf(m, i, side, () => ({ z: f.drawn.z, d: f.drawn.px.d, near: (p: V3) => dot(viewOf(VIEW[side]).rows[2], p) })) : null, d = f.drawn.px.d, x0 = c * W, y0 = (r * sides.length + s) * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = ((y + Y) * CANVAS.w + x + X) * 4; if (d[j + 3]) all.dot(x0 + x, y0 + y, [d[j], d[j + 1], d[j + 2]], d[j + 3] / 255); if (air?.[j + 3]) all.dot(x0 + x, y0 + y, [air[j], air[j + 1], air[j + 2]], air[j + 3] / 255); }
}); }));
png(out, all.w * K, all.h * K, all.large(K));
