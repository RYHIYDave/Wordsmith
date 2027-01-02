// LOOKING AT THE THREE NEW QUEENS (src/art/heroes6/queen_*.ts): one dot to a dot, each side its own file.
//   npx tsx tools/queen_look.ts <dragon|raven|carried> <dir> [front,rear,side,swing] [--black]
import { mkdirSync } from 'node:fs';
import { png } from './queen_png';
import { QUEENS, SIZE, viewFor } from './queen_who';
import { paint } from '../src/art/heroes6/queen_solid';

const [who, dir, which = 'front'] = process.argv.slice(2).filter((a) => !a.startsWith('--')), black = process.argv.includes('--black');
// (`--only=gown|wing`: just these of her parts, to look into one of them)
const just = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
mkdirSync(dir, { recursive: true });
const queen = await QUEENS[who]();
for (const v of which.split(',')) {
  const t0 = Date.now(), { clay, stamps, light } = queen(v === 'swing' ? 'swing' : 'stand', v), keep = just ? new RegExp(just) : null;
  if (keep) { const t = clay.tris.filter((q) => keep.test(clay.names[q.part])); clay.tris.length = 0; clay.tris.push(...t); stamps.length = 0; }
  const d = paint(clay, { view: viewFor(who, v), ...SIZE }, stamps, light).px.d;
  if (black) for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255) { d[i] = 14; d[i + 1] = 11; d[i + 2] = 26; } else d[i + 3] = 0;
  png(`${dir}/${who}_${v}${black ? '_black' : ''}.png`, SIZE.w, SIZE.h, d);
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < SIZE.h; y++) for (let x = 0; x < SIZE.w; x++) if (d[(y * SIZE.w + x) * 4 + 3] === 255) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  console.log(`${who} ${v}: ${clay.tris.length} pieces, ${x1 - x0 + 1} x ${y1 - y0 + 1} dots, ${Date.now() - t0} ms`);
}
