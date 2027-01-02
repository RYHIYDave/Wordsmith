// THE KEY POSES OF EVERY MOVE, bare, from the front left, the strongest from behind: npx tsx tools/first/raven_poses.ts <folder>; then raven_poses_page.py.
import { mkdirSync, writeFileSync } from 'node:fs';
import { png } from '../queen_png';
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
const dir = process.argv[2]; mkdirSync(dir, { recursive: true });
const ROWS: readonly (readonly [string, string, readonly number[], number])[] = [['standing', 'stand', [0], 0], ['running', 'run', [2, 10], 2], ['reap one', 'tap1', [4, 8, 10, 13, 19], 10], ['reap two', 'tap2', [3, 8, 10, 13, 19], 13], ['reap three', 'tap3', [4, 9, 11, 14, 20], 11], ['raising', 'raise', [4, 8, 13], 13], ['boneburst', 'hold', [3, 6, 10], 6], ['harvest', 'big_3', [2], -1], ['', 'big_go', [7, 10], 7], [' ', 'big_wait', [4], -1], ['  ', 'big_end', [1, 7], -1]];
writeFileSync(`${dir}/poses.json`, JSON.stringify(ROWS.map(([name, , p, b]) => [name, p.length + (b >= 0 ? 1 : 0)])));
const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number);
for (const [name, m, p, b] of ROWS.filter((_, i) => i % of === part)) [...p.map((i) => [i, 'frontL'] as const), ...(b >= 0 ? [[b, 'back'] as const] : [])].forEach(([i, side], n) => { const { q, around } = shotOf(m, i); png(`${dir}/${name.replace(/ /g, '_')}_${n}.png`, CANVAS.w, CANVAS.h, paintRaven(q, side, around).drawn.px.d); });
