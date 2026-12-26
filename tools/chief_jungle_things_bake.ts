// THE TREES OF THE TROLLS' CITY for the Chieftain's fight there, baked (src/art/chief_jungle_tree.ts):   npx tsx tools/chief_jungle_things_bake.ts
// godot/assets/monsters/chief_jungle_things.png, .json {name: [x, y, w, h, ax, ay]}: the torn-out tree lying eight ways (`lie0`..) and turning over in the air (`fly0`..), as the pine's in
// chief_anew_things (what is not here is looked up there), and the ones that stand at the clearing's edge (`tree0`..);
// chief_jungle_fall: his end there: the tree that gives under his hand, eight ways, five pictures each (`fall0_0`..), its stump.
import { writeFileSync } from 'node:fs';
import { paintSolid } from '../src/art/chief_anew';
import type { Shown } from '../src/art/chief_anew';
import { treeSolid, treeStump } from '../src/art/chief_jungle_tree';
import { add, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
type Got = { name: string; w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray };
const C = { w: 700, h: 700, ax: 350, ay: 350 }, TALL = { w: 900, h: 900, ax: 450, ay: 450 };
let got: Got[] = [];
const put = (name: string, s: Shown): void => {
  const { w: W, h: H, d } = s.px; let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) o.set(d.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x0 + w) * 4), y * w * 4);
  got.push({ name, w, h, ax: s.ax - x0, ay: s.ay - y0, d: o });
};
const sheet = (file: string, W: number): void => {
  let x = 1, y = 1, row = 0; const at: Record<string, number[]> = {};
  for (const g of [...got].sort((a, b) => b.h - a.h)) { if (x + g.w + 1 > W) { x = 1; y += row + 1; row = 0; } at[g.name] = [x, y, g.w, g.h, g.ax, g.ay]; x += g.w + 1; row = Math.max(row, g.h); }
  const H = y + row + 1, all = new Uint8ClampedArray(W * H * 4);
  for (const g of got) { const [gx, gy] = at[g.name]; for (let j = 0; j < g.h; j++) all.set(g.d.subarray(j * g.w * 4, (j + 1) * g.w * 4), ((gy + j) * W + gx) * 4); }
  writeFileSync(`godot/assets/monsters/${file}.png`, encodePng(W, H, all)); writeFileSync(`godot/assets/monsters/${file}.json`, JSON.stringify(at));
  console.log(`${file}: ${got.length} pictures, ${W} by ${H}`);
  got = [];
};
const mid = (d: V3, z: number): V3 => add(mul(d, -58), [0, 0, z]);
for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = norm([Math.cos(a), -Math.sin(a), 0.03] as V3); put(`lie${k}`, paintSolid(treeSolid(mid(d, 9), d, 0.3), 'front', C, false)); }
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, d = norm([Math.cos(a), 0.45 * Math.sin(a + 0.6), Math.sin(a)] as V3); put(`fly${k}`, paintSolid(treeSolid(mid(d, 0), d, 0.12), 'front', C, false)); }
([[0.02, 0.05], [-0.05, 0.02], [0.05, -0.04]] as const).forEach(([a, b], k) => put(`tree${k}`, paintSolid(treeSolid([0, 0, 0], norm([a, b, 1] as V3), 0, 'standing', k, 104 - 5 * k), 'front', { ...TALL, ay: 700 }, false)));
sheet('chief_jungle_things', 1500);
for (let k = 0; k < 8; k++) [14, 34, 58, 78, 88].forEach((tip, j) => { const a = (k * Math.PI) / 4, t = (tip * Math.PI) / 180, d = norm([Math.cos(a) * Math.sin(t), -Math.sin(a) * Math.sin(t), Math.cos(t)] as V3); put(`fall${k}_${j}`, paintSolid(treeSolid([0, 0, 14 - (j / 4) * 7], d, j === 4 ? 0.14 : 0, 'snapped'), 'front', TALL, false)); });
put('stump', paintSolid(treeStump(), 'front', C, false));
sheet('chief_jungle_fall', 1800);
