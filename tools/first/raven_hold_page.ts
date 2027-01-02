// HOW SHE HOLDS HER SCYTHE, one large picture: npx tsx tools/first/raven_hold_page.ts <folder> [<a checkout of before>]: cells (PNG), then raven_hold_page.py lays them out.
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { png } from '../queen_png';
import { LASTS, Stage, breath, seen, turned } from './raven_stage';
const [dir, before] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const SIDES = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'], W = 236, H = 214, CX = 118, CY = 158, K = 3;
for (const [name, root] of [['new', path.resolve('.')], ['was', before]] as const) {
  if (!root) continue;
  const { paintRaven } = await import(pathToFileURL(`${root}/src/art/first/raven.ts`).href), { shotOf, MOVES } = await import(pathToFileURL(`${root}/src/art/first/raven_moves.ts`).href);
  const cell = (file: string, move: string, i: number, side: string): void => {
    const { q, around } = shotOf(move, i), f = paintRaven(q, side, around), s = new Stage(W, H);
    s.floor([0, 0], CX, CY, true); const hem = (f.s.hem ?? [0, 0, 0]) as readonly number[], on = seen(turned([name === 'new' && move === 'run' ? hem[0] - 12 : 0, 0], side));
    s.shadow(CX + on[0], CY + on[1], 9);
    if (name === 'new' && move === 'run') { breath(s, 7, (t) => ({ at: [(t - 7) * 180 + hem[0] - 24, 0], fast: 180 }), (p, up) => { const [x, y] = seen(turned(p, side), up); return [CX + x, CY + y]; }); }
    s.her(f, CX, CY); png(`${dir}/${file}.png`, W * K, H * K, s.large(K));
  };
  SIDES.forEach((side, i) => cell(`${name}_stand${i}`, 'stand', 0, side));
  ['front', 'backL'].forEach((side, i) => cell(`${name}_run${i}`, 'run', name === 'new' ? 8 : 2, side));
  void MOVES;
}
void LASTS;
