// THE PYRAMID'S FIVE, STILLS: node --import tsx tools/tomb_look.ts <out dir> [name,name...]
// One picture each (its own colours, clear round it) and stills.json: where its foot point is. tools/tomb_sheet.ts puts them side by side.
import fs from 'node:fs';
import { TOMB_STILLS } from '../src/art/tomb_looks';
import { encodePng } from './png.mjs';

const [out, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const file = `${out}/stills.json`;
for (const [name, s] of Object.entries(TOMB_STILLS)) {
  if (only && !only.split(',').some((o) => name === o || (o.endsWith('*') && name.startsWith(o.slice(0, -1))))) continue;
  const px = s.paint();
  let [x0, y0, x1, y1] = [px.w, px.h, 0, 0];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`${name}: CUT by its own picture`);
  const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const d = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(px.d.buffer, px.d.byteOffset + ((y + y0) * px.w + x0) * 4, w * 4).copy(d, y * w * 4);
  fs.writeFileSync(`${out}/${name}.png`, encodePng(w, h, d));
  const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  all[name] = { w, h, ax: s.C.ax - x0, ay: s.C.ay - y0 };
  fs.writeFileSync(file, JSON.stringify(all));
}
