// ALL THE PYRAMID'S PAINTINGS ON ONE SHEET, three times their size, and the guards of its walls: npx tsx tools/pyramid_scenes_strip.ts <out.png>
import fs from 'node:fs';
import { TALL, ZPX, mural, tones } from '../src/art/pyramid';
import { placed, whole } from '../src/art/pyramid_scenes';
import type { Look, Scene } from '../src/art/pyramid_scenes';
import { GUARDS, SCENES, guard } from '../src/art/pyramid_walls';
import { encodePng } from './png.mjs';

const Z = 3, HIGH = Math.round(TALL * ZPX), GAP = 5;
const all = (n: string): Scene => SCENES[n]();
const ROWS: [Scene, number][][] = [['pharaoh', 'boat', 'harvest', 'weighing'], ['hunt', 'building', 'captives'], ['music', 'embalmers', 'waiting', 'gifts', 'lioness'], ['hours', 'nightboat', 'building_begun', 'harvest_begun']].map((l) => l.map((n) => { const s = all(n); return [s, s.w] as [Scene, number]; }));
ROWS.push(Array.from({ length: GUARDS }, (_, i) => [guard(i), 66] as [Scene, number]));
const W = Math.max(...ROWS.map((l) => l.reduce((a, [, w]) => a + w + GAP, GAP))), H = ROWS.length * (HIGH + 12) + 12;
const d = new Uint8Array(W * Z * H * Z * 4);
const hex = (s: string): number[] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const put = (x: number, y: number, c: readonly number[]): void => { if (x >= 0 && y >= 0 && x < W && y < H) for (let b = 0; b < Z; b++) for (let a = 0; a < Z; a++) d.set([...c, 255], ((y * Z + b) * W * Z + x * Z + a) * 4); };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, [18, 14, 30]);
ROWS.forEach((l, j) => {
  const foot = 12 + j * (HIGH + 12) + HIGH;
  let x0 = Math.round((W - l.reduce((a, [, w]) => a + w + GAP, -GAP)) / 2);
  for (const [s, w] of l) {
    for (let y = 0; y < HIGH; y++) for (let x = -6; x < w + 6; x++) { const [c, k] = mural((x0 + x) / 32, y / ZPX, TALL); put(x0 + x, foot - 1 - y, tones(c)[Math.max(0, Math.min(8, Math.round(5 + k)))]); }
    // (their heads as they are while he goes by: some at him, some not yet)
    const look = (_: unknown, i: number): Look => (s.w && s.name !== 'waiting' && i % 3 === 1 ? 'o' : 'a');
    for (const [q, c] of whole(s, look)) { const [x, y] = placed(q); if (y > -4 && y < 118 && (!s.w || (x >= 0 && x < w))) put(x0 + (s.w ? x : x + w / 2), foot - 25 - y, hex(c)); }
    x0 += w + GAP;
  }
});
fs.writeFileSync(process.argv[2], encodePng(W * Z, H * Z, d));
console.log(`${W * Z} x ${H * Z}`);
