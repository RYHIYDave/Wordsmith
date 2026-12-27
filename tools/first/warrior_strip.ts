// THE WARRIOR DRAWN LARGE, A MOVE AS A STRIP, for looking while he is drawn: rows sides, columns pictures, his scarf blown as in the game.
//   npx tsx tools/first/warrior_strip.ts <out.png> <stand|run|town|townrun|cut1 ..> <sides> <pictures> <times> [box on his canvas: x0,y0,x1,y1]
import fs from 'node:fs';
import { ENDS, End } from '../../src/art/first_scarf';
import { add, mul, norm } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { WF_CANVAS, paintFirst } from '../../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import type { WuSide } from '../../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [out, name, sides, pics, k0 = '4', box0 = '92,70,268,236'] = process.argv.slice(2);
const m = (WF_MOVES as Record<string, WfMove>)[name], k = Number(k0), S = sides.split(',') as WuSide[], F = pics.split(',').map(Number), pace = name.endsWith('run') ? 180 : 0, coat = drape(m);
function scarf(f: number, before = 2.5): End[] {
  const DT = 1 / 120, root = (t: number) => { const u = m.loop ? (((t * m.fps) % m.n) + m.n) % m.n : Math.max(0, t * m.fps), s = skeletonAt(m, u, m.fps), [cf, cl, cu] = s.upper; return { s, k: add(add(s.neck, add(mul(cf, -6.6), mul(cl, 3.4))), mul(cu, 0.4)) as V3, cu }; };
  const at = f / m.fps, first = root(at - before), ends = ENDS.map((e) => new End(e, first.k, norm([-1, 0.2, 0])));
  for (let t = at - before; t < at; t += DT) { const r = root(t); ends.forEach((e, n) => e.step(add(r.k, mul(r.cu, n ? -0.8 : 0.6)), [-(pace || 84), 14, pace ? 16 : 34], { a: r.s.pelvis, b: r.s.neck, r: 8.5 }, DT)); }
  return ends;
}
const ends = F.map((f) => scarf(f)), [x0, y0, x1, y1] = box0.split(',').map(Number), w = x1 - x0, h = y1 - y0, W = w * k * F.length, H = h * k * S.length, buf = Buffer.alloc(W * H * 4);
S.forEach((side, j) => F.forEach((f, c) => {
  const p = paintFirst(skeletonAt(m, f, m.fps), side, { coat: coat[f % m.n], ends: ends[c], away: m.away }).drawn.px;
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * WF_CANVAS.w + x0 + Math.floor(x / k)) * 4, a = p.d[i + 3] / 255, o = ((j * h * k + y) * W + c * w * k + x) * 4;
    for (let q = 0; q < 3; q++) buf[o + q] = Math.round(p.d[i + q] * a + [88, 86, 96][q] * (1 - a));
    buf[o + 3] = 255;
  }
}));
fs.writeFileSync(out, encodePng(W, H, buf)); console.log(`${W} x ${H}`);
