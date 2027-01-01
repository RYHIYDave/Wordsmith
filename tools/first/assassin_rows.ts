// THE ASSASSIN'S POSES for the page (tools/first/assassin_rows.py): npx tsx tools/first/assassin_rows.ts <out dir>      <out>/<row>_<k>.png cut to him, one dot to a dot; poses.json: where the floor under him is in each
import { mkdirSync, writeFileSync } from 'node:fs';
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { frame } from '../../src/art/first/assassin_frames';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const out = process.argv[2], F: AfSide = 'frontL', B: AfSide = 'back';
const row = (m: string, at: number[], behind: number, list = m): [string, [string, number, AfSide][]] => [m, [...at.map((i) => [list, i, F] as [string, number, AfSide]), [list, behind, B]]];
const ROWS: [string, [string, number, AfSide][]][] = [
  row('tap1', [0, 3, 5, 6, 7, 12], 6), row('tap2', [2, 3, 4, 5, 10], 4), row('tap3', [2, 3, 4, 5, 10], 5), row('tap4', [3, 6, 7, 9, 10, 16], 10),
  ['hold', [['hold', 0, F], ['hold', 1, F], ['hold', 2, F], ['hold_end', 5, F], ['hold_end', 6, F], ['hold_end', 7, F], ['hold_end', 15, F], ['hold_end', 7, B]]],
  ['storm', [['big_in', 3, F], ['big_1', 3, F], ['big_3', 3, F], ['big_go', 4, F], ['big_end', 17, F], ['big_end', 20, F], ['big_go', 4, B]]],
  ['roll', [['roll', 1, F], ['roll', 2, F], ['roll', 4, F], ['roll', 6, F], ['roll', 8, F], ['run', 4, F], ['run', 4, B]]],
  ['fall', [['struck_f', 2, F], ['struck_b', 4, F], ['fall', 10, F], ['fall', 24, F], ['fall', 36, F], ['fall', 58, F], ['town_run', 4, F], ['town_stand', 0, F]]],
];
mkdirSync(out, { recursive: true });
const told: Record<string, unknown[]> = {};
for (const [r, P] of ROWS) told[r] = P.map(([list, i, side], k) => {
  const s = frame(list, i, side, true).px; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) d.set(s.d.subarray(((y0 + y) * s.w + x0) * 4, ((y0 + y) * s.w + x0 + w) * 4), y * w * 4);
  const file = `${r}_${k}.png`; writeFileSync(`${out}/${file}`, encodePng(w, h, d));
  return { file, ax: AF_CANVAS.ax - x0, ay: AF_CANVAS.ay - y0, w, h, pool: list === 'hold' || (list === 'hold_end' && i < 7) };
});
writeFileSync(`${out}/poses.json`, JSON.stringify(told));
