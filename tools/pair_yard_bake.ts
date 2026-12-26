// WHAT BREAKS IN THE PAIR'S YARD, BAKED (src/art/pair_yard.ts):  npx tsx tools/pair_yard_bake.ts [look.png]     godot/assets/monsters/pair_yard.png and .json: name -> [x, y, w, h, where it stands in it]
import { writeFileSync } from 'node:fs';
import { YARD, paintYard } from '../src/art/pair_yard';
import { encodePng } from './png.mjs';
const got = YARD.map((n) => {
  const { px, ax, ay } = paintYard(n), { w: W, h: H, d } = px;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { n, d, W, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ax: ax - x0, ay: ay - y0 };
});
const W = got.reduce((s, g) => s + g.w + 1, 0), H = Math.max(...got.map((g) => g.h)), out = Buffer.alloc(W * H * 4), where: Record<string, unknown> = { bits: YARD.length - 1 };
let x = 0;
for (const g of got) {
  for (let r = 0; r < g.h; r++) Buffer.from(g.d.buffer, g.d.byteOffset + ((g.y0 + r) * g.W + g.x0) * 4, g.w * 4).copy(out, (r * W + x) * 4);
  where[g.n] = [x, 0, g.w, g.h, g.ax, g.ay];
  x += g.w + 1;
}
writeFileSync('godot/assets/monsters/pair_yard.png', encodePng(W, H, out));
writeFileSync('godot/assets/monsters/pair_yard.json', JSON.stringify(where));
console.log(`pair_yard.png ${W} x ${H}`);
if (process.argv[2]) { const K = 5, b = Buffer.alloc(W * H * K * K * 4); for (let Y = 0; Y < H * K; Y++) for (let X = 0; X < W * K; X++) { const i = (Math.floor(Y / K) * W + Math.floor(X / K)) * 4, o = (Y * W * K + X) * 4, a = out[i + 3] / 255; for (let c = 0; c < 3; c++) b[o + c] = out[i + c] * a + [104, 96, 122][c] * (1 - a); b[o + 3] = 255; } writeFileSync(process.argv[2], encodePng(W * K, H * K, b)); }
