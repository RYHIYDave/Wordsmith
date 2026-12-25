// THE THINGS OF THE CHIEFTAIN'S FIGHT, baked (src/art/chief_anew_things.ts):   npx tsx tools/chief_anew_things_bake.ts
// godot/assets/monsters/chief_anew_things.png, .json {name: [x, y, w, h, ax, ay]}: the torn-out tree lying eight ways (`lie0` along the world's +x, then by 45 degrees),
// turning over in the air (`fly0`..), his own tree standing (`club`), the haunch turning (`meat0`..); the ground that goes up with him (`turf0`.., `clod0`.., `pit`); the skulls
// off his heap (`skull0`..), the bird on his antler (`fly_l0`.., `sit_l0`.., and `_r`: the other way).
import { writeFileSync } from 'node:fs';
import { paintSolid } from '../src/art/chief_anew';
import type { Shown } from '../src/art/chief_anew';
import { haunchAnew } from '../src/art/chief_anew_scene';
import { pineSolid, pineStump, plantedClub, snappedPine } from '../src/art/chief_anew_things';
import { birdAnew, clodAnew, pitAnew, skullAnew, turfSlabAnew } from '../src/art/chief_anew_ground';
import { add, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const C = { w: 700, h: 700, ax: 350, ay: 350 }, got: { name: string; w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }[] = [];
const put = (name: string, s: Shown): void => {
  const { w: W, h: H, d } = s.px; let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) o[y * w * 4 + x] = d[((y + y0) * W + x0) * 4 + x];
  got.push({ name, w, h, ax: s.ax - x0, ay: s.ay - y0, d: o });
};
const mid = (d: V3, z: number): V3 => add(mul(d, -58), [0, 0, z]);
for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = norm([Math.cos(a), -Math.sin(a), 0.03] as V3); put(`lie${k}`, paintSolid(pineSolid(mid(d, 9), d, 0.3), 'front', C, false)); }
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, d = norm([Math.cos(a), 0.45 * Math.sin(a + 0.6), Math.sin(a)] as V3); put(`fly${k}`, paintSolid(pineSolid(mid(d, 0), d, 0.12), 'front', C, false)); }
put('club', paintSolid(plantedClub(), 'front', C, false));
for (let k = 0; k < 8; k++) put(`meat${k}`, haunchAnew(k * 45));
([[34, 19, 30, 140], [38, 20, 34, 320], [24, 15, 26, 100], [31, 18, 40, 225], [20, 14, 24, 60]] as const).forEach(([r, h, tip, way], i) => put(`turf${i}`, turfSlabAnew(r, h, tip, way, 60 + i * 7)));
for (let k = 0; k < 8; k++) put(`clod${k}`, clodAnew([9, 6, 12, 7, 5, 10, 8, 6][k], k));
put('pit', pitAnew());
for (let k = 0; k < 6; k++) put(`skull${k}`, skullAnew(k * 60));
for (const [n, turn] of [['l', 0], ['r', 1]] as const) { [0, 0.5, 1, 0.5].forEach((w, k) => put(`fly_${n}${k}`, birdAnew(w, 0, 0, turn))); [[0, 0], [0, 1], [-1, 0], [1, 0]].forEach(([l, q], k) => put(`sit_${n}${k}`, birdAnew(null, l, q, turn))); }
const sheet = (file: string, W: number): void => {
  let x = 1, y = 1, row = 0; const at: Record<string, number[]> = {}, order = [...got].sort((a, b) => b.h - a.h);
  for (const g of order) { if (x + g.w + 1 > W) { x = 1; y += row + 1; row = 0; } at[g.name] = [x, y, g.w, g.h, g.ax, g.ay]; x += g.w + 1; row = Math.max(row, g.h); }
  const H = y + row + 1, all = new Uint8ClampedArray(W * H * 4);
  for (const g of got) { const [gx, gy] = at[g.name]; for (let j = 0; j < g.h; j++) all.set(g.d.subarray(j * g.w * 4, (j + 1) * g.w * 4), ((gy + j) * W + gx) * 4); }
  writeFileSync(`godot/assets/monsters/${file}.png`, encodePng(W, H, all)); writeFileSync(`godot/assets/monsters/${file}.json`, JSON.stringify(at));
  console.log(`${file}: ${got.length} pictures, ${W} by ${H}`);
  got.length = 0;
};
sheet('chief_anew_things', 1400);
// (HIS END: the pine that gives under his hand, going over eight ways: broken off at the height of a man's knee, down in five pictures; its stump. In hand only then)
for (let k = 0; k < 8; k++) [14, 34, 58, 78, 88].forEach((tip, j) => { const a = (k * Math.PI) / 4, t = (tip * Math.PI) / 180, d = norm([Math.cos(a) * Math.sin(t), -Math.sin(a) * Math.sin(t), Math.cos(t)] as V3); put(`fall${k}_${j}`, paintSolid(snappedPine([0, 0, 14 - (j / 4) * 7], d, j === 4 ? 0.14 : 0), 'front', { w: 900, h: 900, ax: 450, ay: 450 }, false)); });
put('stump', paintSolid(pineStump(), 'front', C, false));
sheet('chief_anew_fall', 1800);
