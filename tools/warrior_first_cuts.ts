// THE WARRIOR DRAWN LARGE, CUT OUT: single pictures of him on clear ground, one dot to a dot, his scarf and the stroke of his blade with him, for looking at
// closely.      npx tsx tools/warrior_first_cuts.ts <folder>     -> stand.png, run.png, peak.png, behind.png
import fs from 'node:fs';
import path from 'node:path';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { ENDS, End } from '../src/art/first_scarf';
import { laySplinters, layStroke } from '../src/art/first_sweep';
import { add, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WF_CANVAS, paintFirst } from '../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt, splintersOf, strokeOf } from '../src/art/warrior_first_moves';
import type { WfMove } from '../src/art/warrior_first_moves';
import type { WuSide } from '../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from './png.mjs';

const dir = process.argv[2] ?? '.';
fs.mkdirSync(dir, { recursive: true });
/** His scarf as it hangs at picture `f` of a move, `before` seconds of standing or running first; `pace` how fast the ground goes by (lengths a second). */
function scarf(m: WfMove, f: number, pace: number, before = 2.5): End[] {
  const DT = 1 / 120, root = (t: number) => { const u = m.loop ? (((t * m.fps) % m.n) + m.n) % m.n : Math.max(0, t * m.fps), s = skeletonAt(m, u, m.fps), [cf, cl, cu] = s.upper; return { s, k: add(add(s.neck, add(mul(cf, -6.6), mul(cl, 3.4))), mul(cu, 0.4)) as V3, cu }; };
  const at = f / m.fps, first = root(at - before), ends = ENDS.map((e) => new End(e, first.k, norm([-1, 0.2, 0])));
  for (let t = at - before; t < at; t += DT) { const r = root(t); ends.forEach((e, n) => e.step(add(r.k, mul(r.cu, n ? -0.8 : 0.6)), [-(pace || 84), 14, 16], { a: r.s.pelvis, b: r.s.neck, r: 8.5 }, DT)); }
  return ends;
}
const list: [string, WfMove, number, WuSide, number][] = [['stand', WF_MOVES.stand, 0, 'front', 0], ['run', WF_MOVES.run, 8, 'front', 180], ['peak', WF_MOVES.cut3, 10, 'frontL', 0], ['behind', WF_MOVES.stand, 20, 'backL', 0]];
for (const [name, m, f, side, pace] of list) {
  const from = m === WF_MOVES.cut3 ? drape(WF_MOVES.cut2, drape(WF_MOVES.cut1, drape(WF_MOVES.stand)[0])[25])[25] : undefined;
  const coat = drape(m, from)[f], q = strokeOf(m, f), sp = splintersOf(m, f);
  const { drawn } = paintFirst(skeletonAt(m, f, m.fps), side, { coat, ends: scarf(m, f, pace), with: (form, cam) => { if (q) layStroke(form, q.path, { left: q.left, seed: 20 }); if (sp) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 6, 20); } }, FRIEND_RIM);
  const d = drawn.px.d, W = WF_CANVAS.w;
  let [x0, y0, x1, y1] = [W, WF_CANVAS.h, 0, 0];
  for (let y = 0; y < WF_CANVAS.h; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y + y0) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  fs.writeFileSync(path.join(dir, `${name}.png`), encodePng(w, h, b));
  console.log(`${name}.png ${w} x ${h}`);
}
