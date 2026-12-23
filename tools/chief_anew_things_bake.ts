// THE THINGS OF THE CHIEFTAIN'S FIGHT, baked (src/art/chief_anew_things.ts):   npx tsx tools/chief_anew_things_bake.ts
// godot/assets/monsters/chief_anew_things.png, .json {name: [x, y, w, h, ax, ay]}: the torn-out tree lying eight ways (`lie0` along the world's +x, then by 45 degrees),
// turning over in the air (`fly0`..), his own tree standing (`club`), the haunch turning (`meat0`..).
import { writeFileSync } from 'node:fs';
import { paintSolid } from '../src/art/chief_anew';
import type { Shown } from '../src/art/chief_anew';
import { haunchAnew } from '../src/art/chief_anew_scene';
import { pineSolid, plantedClub } from '../src/art/chief_anew_things';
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
const W = 1400; let x = 1, y = 1, row = 0; const at: Record<string, number[]> = {}, order = [...got].sort((a, b) => b.h - a.h);
for (const g of order) { if (x + g.w + 1 > W) { x = 1; y += row + 1; row = 0; } at[g.name] = [x, y, g.w, g.h, g.ax, g.ay]; x += g.w + 1; row = Math.max(row, g.h); }
const H = y + row + 1, all = new Uint8ClampedArray(W * H * 4);
for (const g of got) { const [gx, gy] = at[g.name]; for (let j = 0; j < g.h; j++) all.set(g.d.subarray(j * g.w * 4, (j + 1) * g.w * 4), ((gy + j) * W + gx) * 4); }
writeFileSync('godot/assets/monsters/chief_anew_things.png', encodePng(W, H, all)); writeFileSync('godot/assets/monsters/chief_anew_things.json', JSON.stringify(at));
console.log(`${got.length} pictures, ${W} by ${H}`);
