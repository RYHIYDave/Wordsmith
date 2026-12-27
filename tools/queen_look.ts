// LOOKING AT THE THREE NEW QUEENS (src/art/heroes6/queen_*.ts): one dot to a dot, each side its own file.
//   npx tsx tools/queen_look.ts <dragon|raven|carried> <dir> [front,rear,side,swing] [--black]
import { mkdirSync } from 'node:fs';
import { png } from './queen_png';
import { paint } from '../src/art/heroes6/queen_solid';
import type { Clay, Light, Painted, Stamp } from '../src/art/heroes6/queen_solid';
import type { PaintView } from '../src/art/skin';

const [who, dir, which = 'front'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const black = process.argv.includes('--black');
mkdirSync(dir, { recursive: true });
export const SIZE = { w: 230, h: 220, ax: 105, ay: 180 };
const VIEWS: Record<string, PaintView> = { front: 'frontL', rear: 'rear', side: 'sideL', swing: 'frontL', right: 'front', away: 'away' };
type Queen = (what: string, view: string) => { clay: Clay; stamps: Stamp[]; light?: Light };
const load = async (): Promise<Queen> => {
  if (who === 'dragon') { const m = await import('../src/art/heroes6/queen_dragon'); return () => m.dragonQueen(m.STAND); }
  throw new Error(who);
};
const queen = await load();
for (const v of which.split(',')) {
  const t0 = Date.now(), { clay, stamps, light } = queen(v === 'swing' ? 'swing' : 'stand', v), p: Painted = paint(clay, { view: VIEWS[v], ...SIZE }, stamps, light);
  const d = p.px.d;
  if (black) for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255) { d[i] = 14; d[i + 1] = 11; d[i + 2] = 26; } else d[i + 3] = 0;
  png(`${dir}/${who}_${v}${black ? '_black' : ''}.png`, SIZE.w, SIZE.h, d);
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < SIZE.h; y++) for (let x = 0; x < SIZE.w; x++) if (d[(y * SIZE.w + x) * 4 + 3] === 255) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  console.log(`${who} ${v}: ${clay.tris.length} pieces, ${x1 - x0 + 1} x ${y1 - y0 + 1} dots, ${Date.now() - t0} ms`);
}
