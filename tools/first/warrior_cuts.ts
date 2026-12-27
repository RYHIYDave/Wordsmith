// THE WARRIOR DRAWN LARGE, CUT OUT: single pictures of him on clear ground, one dot to a dot, his scarf blown as it is in the game, for the page now and new and for looking at closely.
//   npx tsx tools/first/warrior_cuts.ts <folder> [stand:frontL:0,run:sideL:6,...]      -> new_<move>_<side>.png, and what it prints: where the floor point under him lies on each
import fs from 'node:fs';
import path from 'node:path';
import { FRIEND_RIM } from '../../src/art/hero3_knight';
import { ENDS, End } from '../../src/art/first_scarf';
import { add, mul, norm } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { WF_CANVAS, paintFirst } from '../../src/art/warrior_first';
import type { Coat } from '../../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import type { WuSide } from '../../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const [dir = '.', which = 'stand:frontL:0,stand:front:0,stand:backL:0,stand:sideL:0,run:frontL:0,run:sideL:6,run:front:0,run:backL:6,town:frontL:20,town:front:20,town:backL:20'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
/** His scarf as it hangs at picture `f` of a move, `before` seconds of it first; how fast the ground goes by as he runs, in his lengths a second. */
function scarf(m: WfMove, f: number, before = 2.5): End[] {
  const DT = 1 / 120, pace = m.name.endsWith('run') ? 180 : 0, root = (t: number) => { const u = m.loop ? (((t * m.fps) % m.n) + m.n) % m.n : Math.max(0, t * m.fps), s = skeletonAt(m, u, m.fps), [cf, cl, cu] = s.upper; return { s, k: add(add(s.neck, add(mul(cf, -6.6), mul(cl, 3.4))), mul(cu, 0.4)) as V3, cu }; };
  const at = f / m.fps, first = root(at - before), ends = ENDS.map((e) => new End(e, first.k, norm([-1, 0.2, 0])));
  for (let t = at - before; t < at; t += DT) { const r = root(t); ends.forEach((e, n) => e.step(add(r.k, mul(r.cu, n ? -0.8 : 0.6)), [-(pace || 84), 14, pace ? 16 : 34], { a: r.s.pelvis, b: r.s.neck, r: 8.5 }, DT)); }
  return ends;
}
const coats = new Map<string, Coat[]>();
for (const q of which.split(',')) {
  const [name, side, f0] = q.split(':'), m = (WF_MOVES as Record<string, WfMove>)[name], f = Number(f0), coat = coats.get(name) ?? drape(m);
  coats.set(name, coat);
  const { drawn } = paintFirst(skeletonAt(m, f, m.fps), side as WuSide, { coat: coat[f % m.n], ends: scarf(m, f), away: m.away }, FRIEND_RIM), d = drawn.px.d, W = WF_CANVAS.w;
  let [x0, y0, x1, y1] = [W, WF_CANVAS.h, 0, 0];
  for (let y = 0; y < WF_CANVAS.h; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y + y0) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  fs.writeFileSync(path.join(dir, `new_${name}_${side}.png`), encodePng(w, h, b));
  console.log(`new_${name}_${side}.png ${w} ${h} floor ${WF_CANVAS.ax - x0} ${WF_CANVAS.ay - y0}`);
}
