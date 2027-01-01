// THE MAGE'S POSES, bare, for the page (tools/first/mage_poses.py): npx tsx tools/first/mage_poses.ts <out dir>      <out>/<move>_<k>.png cut to her, one dot to a dot; poses.json: where the floor under her is in each
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintedMage } from './mage_paint';
import type { Side } from './mage_paint';
import { png } from './mage_kit';
const out = process.argv[2], ROWS: [string, [string, number, Side][]][] = [
  ['tap1', [['tap1', 0, 'front'], ['tap1', 2, 'front'], ['tap1', 4, 'front'], ['tap1', 5, 'front'], ['tap1', 8, 'front'], ['tap1', 12, 'front'], ['tap1', 5, 'back']]],
  ['tap2', [['tap2', 2, 'front'], ['tap2', 4, 'front'], ['tap2', 5, 'front'], ['tap2', 7, 'front'], ['tap2', 10, 'front'], ['tap2', 5, 'back']]],
  ['tap3', [['tap3', 1, 'front'], ['tap3', 2, 'front'], ['tap3', 4, 'front'], ['tap3', 5, 'front'], ['tap3', 7, 'front'], ['tap3', 11, 'front'], ['tap3', 5, 'back']]],
  ['nova', [['nova', 2, 'front'], ['nova', 4, 'front'], ['nova', 6, 'front'], ['nova', 7, 'front'], ['nova', 8, 'front'], ['nova', 10, 'front'], ['nova', 15, 'front'], ['nova', 15, 'back']]],
  ['orb', [['orb', 2, 'front'], ['orb', 4, 'front'], ['orb', 7, 'front'], ['orb', 8, 'front'], ['orb', 11, 'front'], ['orb', 14, 'front'], ['orb', 8, 'back']]],
  ['beam', [['big_in', 5, 'front'], ['big_in', 7, 'front'], ['big_in', 8, 'front'], ['big_on', 12, 'front'], ['big_end', 3, 'front'], ['big_end', 9, 'front'], ['big_on', 12, 'back']]],
  ['ball', [['ball', 2, 'front'], ['ball', 4, 'front'], ['ball', 5, 'front'], ['ball', 8, 'front'], ['ball', 12, 'front'], ['ball', 5, 'back']]],
  ['spear', [['spear', 2, 'front'], ['spear', 5, 'front'], ['spear', 6, 'front'], ['spear', 10, 'front'], ['spear', 14, 'front'], ['spear', 6, 'back']]],
];
mkdirSync(out, { recursive: true });
const told: Record<string, { file: string; ax: number; ay: number; w: number; h: number }[]> = {};
for (const [row, P] of ROWS) told[row] = P.map(([list, i, side], k) => {
  const s = paintedMage(list, i, side); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) d.set(s.d.subarray(((y0 + y) * s.w + x0) * 4, ((y0 + y) * s.w + x0 + w) * 4), y * w * 4);
  const file = `${row}_${k}.png`; png({ w, h, d }, `${out}/${file}`, 1);
  return { file, ax: s.ax - x0, ay: s.ay - y0, w, h };
});
writeFileSync(`${out}/poses.json`, JSON.stringify(told));
