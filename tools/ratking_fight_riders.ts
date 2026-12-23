// THE GIANT RAT KING WITH HIS FIFTEEN BIG ONES ON HIM, as the game lays them: npx tsx tools/ratking_fight_riders.ts <out.png> <move:yaw:t[:how many are gone]>...
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { LAST, paintAt } from '../src/art/ratking_fight_paint';
import * as M from '../src/art/ratking_fight_moves';
import { LOOP, RIDERS, bareAt, refsOf, riderAt, seatsIn } from '../src/art/ratking_riders';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , OUT, ...SHOTS] = process.argv;
const REFS = refsOf(M.idle(0), M.bite(0.8));
const W = 480, H = 400, C = 4;
const out = new Px(W * C, H * Math.ceil(SHOTS.length / C));
for (let i = 0; i < out.w * out.h; i++) out.d.set([44, 48, 54, 255], i * 4);
SHOTS.forEach((s, n) => {
  const [move, yaw, t, gone] = [s.split(':')[0], ...s.split(':').slice(1).map(Number)] as [string, number, number, number?];
  const lay = (p: Px, x0: number, y0: number): void => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const a = (y * p.w + x) * 4; const X = x + x0, Y = y + y0; if (p.d[a + 3] && X >= 0 && Y >= 0 && X < W && Y < H) out.d.set(p.d.subarray(a, a + 4), ((Y + Math.floor(n / C) * H) * out.w + X + (n % C) * W) * 4); } };
  lay(paintAt(move, t, yaw, 1, { w: W, h: H, ax: 240, ay: 260 }), 0, 0);
  if (!LAST.P) return;
  const l = seatsIn(LAST.c!, LAST.P, LAST.at, yaw, REFS);
  const off = (i: number): boolean => (i * 7) % 15 < (gone ?? 0);
  for (const [i, k, x, y] of l) if (off(i) && RIDERS[i].bare) { const b = bareAt(i, REFS[k][i], yaw); lay(b.px, 240 + x - b.ax, 260 + y - b.ay); }
  for (const [i, k, x, y] of l) if (!off(i)) { const b = riderAt(i, REFS[k][i], yaw, (i + n) % LOOP); lay(b.px, 240 + x - b.ax, 260 + y - b.ay); }
});
writeFileSync(OUT, Buffer.from(encodePng(out.w, out.h, out.d)));
