// THE FOUR SIDE BOSSES' ARRIVALS, BAKED FOR GODOT (src/art/side_arrivals.ts): npx tsx tools/bake_side_arrivals.ts [name's start]
// Each picture godot/assets/arrivals/<name>.png, cut to what is painted, and all of them named in pics.json: name -> [the point it is hung
// from, across and down in its picture]. Then: godot --headless --path godot --import
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as A from '../src/art/side_arrivals';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const DIR = 'godot/assets/arrivals';
mkdirSync(DIR, { recursive: true });
const LIST = `${DIR}/pics.json`;
const pics: Record<string, [number, number]> = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : {};
const only = process.argv[2] ?? '';
function save(name: string, make: () => { px: Px; ax: number; ay: number }): void {
  if (!name.startsWith(only)) return;
  const { px, ax, ay } = make();
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) out.d.set(px.d.subarray((y * px.w + x0) * 4, (y * px.w + x1 + 1) * 4), (y - y0) * out.w * 4);
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(out.w, out.h, out.d)));
  pics[name] = [ax - x0, ay - y0];
  console.log(name, out.w, out.h);
}
const drawn = (px: { px: Px }, c: { ax: number; ay: number }): { px: Px; ax: number; ay: number } => ({ px: px.px, ax: c.ax, ay: c.ay });

const SL = { w: 340, h: 320, ax: 170, ay: 190 };
([[128, 104, 24, 48, 235], [118, 96, 22, 44, 40], null, [84, 72, 18, 34, 300], [140, 96, 24, 62, 330], [70, 62, 16, 26, 180]] as const).forEach((q, i) => { if (q) save(`turf_${i}`, () => drawn(A.turfSlab(q[0], q[1], q[2], q[3], q[4], 20 + i, SL), SL)); });
const CL = { w: 60, h: 60, ax: 30, ay: 30 };
for (let i = 0; i < 8; i++) save(`clod_${i}`, () => drawn(A.clod(7 + (i % 4) * 4, i + 3, i % 3 === 2, CL), CL));
save('chief_pit', () => A.tornGround(300, 5));
writeFileSync(LIST, JSON.stringify(pics));
