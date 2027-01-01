// KEY POSES OF HIS BLOWS in rows, he himself as the game has him, no effect: each cell as wide as he is in it.
//   npx tsx tools/first/brawler_poses.ts <out.png> <times> <spin> <blow:f,f,..[:spin for one more, the strongest (f!)]> ...   BLACK=1 flat black; BAND=0; AIR=1 the torn air with him
import fs from 'node:fs';
import { BR_CANVAS as C, BandWalk, paintBrawler } from '../../src/art/first/brawler';
import { BLOWS, TILE, at } from '../../src/art/first/brawler_moves';
import { AIRED, AIR_CANVAS as A } from '../../src/art/first/brawler_air';
import { airShot } from './brawler_lists';
import type { V3 } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, times, spins, ...rows] = process.argv.slice(2), k = Number(times), BG = process.env.BLACK ? [206, 202, 196] : [92, 88, 104];
interface Pic { d: Uint8ClampedArray; x0: number; x1: number; y0: number; y1: number }
const pics = rows.map((r) => {
  const [id, fs_, back] = r.split(':'), b = BLOWS[id], want = fs_.split(',').map((x) => parseInt(x, 10)), best = parseInt(fs_.split(',').find((x) => x.endsWith('!')) ?? String(b.hit), 10), out: Pic[] = [];
  const one = (f0: number, spin: number): void => {
    const w = new BandWalk();
    for (let i = -20; i <= f0; i++) { const p = at(b, Math.max(0, i)); w.step(p.s, 1 / 30, [0, 0, 0], [p.place, 0, 0], 70); }
    const p = at(b, f0), off = p.place, ends = process.env.BAND === '0' ? undefined : w.ends.map((e) => Object.assign(Object.create(Object.getPrototypeOf(e)), e, { p: e.p.map((v) => [v[0] - off, v[1], v[2]]) }));
    const d = paintBrawler(p.s, p.q, spin, { ends }).drawn.px.d;
    if (process.env.AIR && AIRED[b.id] && f0 >= AIRED[b.id][0] && f0 < AIRED[b.id][0] + AIRED[b.id][1]) { const a = airShot(b, f0, spin), dx = A.ax - C.ax, dy = A.ay - C.ay; for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const i = ((y + dy) * A.w + x + dx) * 4, j = (y * C.w + x) * 4; if (a.d[i + 3]) for (let c = 0; c < 4; c++) d[j + c] = a.d[i + c]; } }
    let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
    for (let i = 0; i < C.w * C.h; i++) if (d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    out.push({ d, x0, x1, y0, y1 });
  };
  for (const s of spins.split(',')) for (const f of want) one(f, Number(s));
  if (back) for (const s of back.split(',')) one(best, Number(s));
  void TILE; return out;
});
const gap = 5, W = Math.max(...pics.map((r) => r.reduce((a, p) => a + p.x1 - p.x0 + gap, gap))), hs = pics.map((r) => [Math.min(...r.map((p) => p.y0)) - 3, Math.max(...r.map((p) => p.y1)) + 4]), H = hs.reduce((a, [p, q]) => a + q - p, 0);
const buf = Buffer.alloc(W * k * H * k * 4);
for (let i = 0; i < W * k * H * k; i++) { buf[i * 4] = BG[0]; buf[i * 4 + 1] = BG[1]; buf[i * 4 + 2] = BG[2]; buf[i * 4 + 3] = 255; }
let Y = 0;
pics.forEach((r, j) => {
  let X = gap;
  for (const p of r) {
    for (let y = hs[j][0]; y < hs[j][1]; y++) for (let x = p.x0; x <= p.x1; x++) {
      const i = (y * C.w + x) * 4; if (!p.d[i + 3] || (process.env.BLACK && p.d[i + 3] < 255)) continue;
      const a = p.d[i + 3] / 255;
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) { const o = (((Y + y - hs[j][0]) * k + v) * W * k + (X + x - p.x0) * k + u) * 4; for (let c = 0; c < 3; c++) buf[o + c] = process.env.BLACK ? 12 : Math.round(p.d[i + c] * a + BG[c] * (1 - a)); }
    }
    X += p.x1 - p.x0 + gap;
  }
  Y += hs[j][1] - hs[j][0];
});
fs.writeFileSync(out, encodePng(W * k, H * k, buf));
console.log(`${W * k} x ${H * k}; rows end at ${hs.reduce((a, [p, q]) => [...a, a[a.length - 1] + (q - p) * k], [0]).slice(1).join(' ')}`);
export type { V3 };
