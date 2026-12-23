// THE OPEN DUNES' MONSTERS: STILLS of them, each drawn alone on a clear picture, for the sheet tools/desert_look_sheet.py lays out.
//   node --import tsx tools/desert_look.ts <folder> [names, e.g. jackal,giant]
// Each is <folder>/<name>.png and its floor point in <folder>/index.json.
import fs from 'node:fs';
import path from 'node:path';
import type { Px } from '../src/engine/px';
import { DESERT_LOOKS } from '../src/art/desert_looks';
import { encodePng } from './png.mjs';

const dir = path.resolve(process.argv[2] ?? 'shots/desert');
const only = process.argv[3]?.split(',');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'index.json');
const index: Record<string, unknown> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const save = (name: string, px: Px, ax: number, ay: number): void => {
  fs.writeFileSync(path.join(dir, `${name}.png`), encodePng(px.w, px.h, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.byteLength)));
  // (touching its canvas's edge: cut off)
  let cut = false;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if ((x === 0 || y === 0 || x === px.w - 1 || y === px.h - 1) && px.d[(y * px.w + x) * 4 + 3]) cut = true;
  if (cut) console.log(`CUT OFF: ${name}`);
  index[name] = { ax, ay };
};
for (const [name, make] of Object.entries(DESERT_LOOKS)) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  const t = Date.now();
  for (const [part, px, C] of make()) save(name + part, px, C.ax, C.ay);
  console.log(name, Date.now() - t, 'ms');
}
fs.writeFileSync(file, JSON.stringify(index));
