// THE BRAWLER CUT OUT, one dot to a dot, the band blown as it is at that moment of his round.
//   npx tsx tools/first/brawler_cut.ts <folder> <name:round:second:side> ...     (round: stand, run, town; second: into it) ; CANVAS=1: on the whole canvas
import fs from 'node:fs';
import { BR_CANVAS as C, BandWalk, paintBrawler } from '../../src/art/first/brawler';
import type { BrSide } from '../../src/art/first/brawler';
import { posed } from '../../src/art/first/brawler_bones';
import { LOOPS } from '../../src/art/first/brawler_stand';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [dir, ...what] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const w of what) {
  const [name, round, sec, side] = w.split(':'), L = LOOPS[round as keyof typeof LOOPS], T = Number(sec) + L.long * Math.ceil(3 / L.long), dt = 1 / 60, walk = new BandWalk(), n = Math.round(T / dt);
  let q = L.at(0);
  for (let i = 0; i <= n; i++) { q = L.at((T - (n - i) * dt) % L.long); walk.step(posed(q), dt, [L.pace, 0, 0], [0, 0, 0], round === 'town' ? 14 : 95); }
  const d = paintBrawler(posed(q), q, side as BrSide, { ends: walk.ends }).drawn.px.d;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let i = 0; i < C.w * C.h; i++) if (d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (process.env.CANVAS) { x0 = 0; y0 = 0; x1 = C.w - 1; y1 = C.h - 1; }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let e = 0; e < 4; e++) out[(y * W + x) * 4 + e] = d[((y + y0) * C.w + x + x0) * 4 + e];
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(W, H, out));
  console.log(`${name}: ${W} x ${H}, floor point ${C.ax - x0}, ${C.ay - y0}`);
}
