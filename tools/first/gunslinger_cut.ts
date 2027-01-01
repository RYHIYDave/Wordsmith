// THE GUNSLINGER CUT OUT, one dot to a dot, with the floor point under him: PNGs and cut.json.      node --import tsx tools/first/gunslinger_cut.ts <folder>
import fs from 'node:fs';
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { GF_CANVAS as C, GF_SIDES } from '../../src/art/first/gunslinger_bones';
import { CYL, paintCylinder } from '../../src/art/first/gunslinger_cylinder';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const dir = process.argv[2], foot: Record<string, [number, number]> = {};
fs.mkdirSync(dir, { recursive: true });
const save = (name: string, d: Uint8ClampedArray, w: number, h: number, ax: number, ay: number): void => {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3]) { const x = i % w, y = (i - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, b = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let q = 0; q < 4; q++) b[(y * W + x) * 4 + q] = d[((y + y0) * w + x + x0) * 4 + q];
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(W, H, b)); foot[name] = [ax - x0, ay - y0];
};
for (const [way, n] of [['stand', 20], ['run', 6], ['town', 0]] as const) { const m = play(GF_WAYS[way])[n]; for (const side of GF_SIDES) save(`${way}_${side}`, paintGunslinger(m.s, m.q, side, { hang: m.hang }).drawn.px.d, C.w, C.h, C.ax, C.ay); }
const cy = paintCylinder([true, true, true, true, true, true]); save('cylinder_6', cy.px.d, CYL.w, CYL.h, CYL.ax, CYL.ay); save('cylinder_3', paintCylinder([true, true, true, false, false, false]).px.d, CYL.w, CYL.h, CYL.ax, CYL.ay);
fs.writeFileSync(`${dir}/foot.json`, JSON.stringify(foot));
