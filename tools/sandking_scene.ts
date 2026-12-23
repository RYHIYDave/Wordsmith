// His entrance's five stills (src/art/sandking_scene.ts) painted to raw pictures, for tools/sandking_scene.py.   npx tsx tools/sandking_scene.ts <out dir> [name ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintSandking } from '../src/art/sandking';
import { SK_SCENE } from '../src/art/sandking_scene';

const out = process.argv[2], only = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const can = { w: 1200, h: 900, ax: 600, ay: 600 };
for (const { name, side, pose, him } of SK_SCENE) {
  if (only.length && !only.includes(name)) continue;
  const f = paintSandking(pose, side, can, him);
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let y = 0; y < can.h; y++) for (let x = 0; x < can.w; x++) if (f.px.d[(y * can.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  writeFileSync(`${out}/${name}.raw`, f.px.d);
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ ...can, box: [x0, y0, x1 + 1, y1 + 1], lights: pose.alive === false ? [] : f.lights }));
  console.log(name, x1 - x0, 'x', y1 - y0, 'at', x0 - can.ax, y0 - can.ay);
}
