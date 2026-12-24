// Single pictures of the Gladiator on his own canvas (floor point 104, 134).  npx tsx tools/heroes6_gladiator_pics.ts <dir> <name=move:frame:side[:arms[:fire[:norim]]]> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import * as M from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import type { Arms, GSide } from '../src/art/heroes6/gladiator';
import { png, shot } from './heroes6_gladiator_lib';
const [dir, ...asks] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const all = M as unknown as { MOVES?: Record<string, GMove> };
for (const a of asks) {
  const [name, r] = a.split('='), [mv, f, side, arms, fire, norim] = r.split(':');
  let m = mv === 'rest' ? M.still() : (all.MOVES as Record<string, GMove>)[mv];
  if (fire) m = { ...m, keys: m.keys.map((k) => ({ ...k, p: { ...k.p, fire: Number(fire) } })) };
  const p = shot(m, Number(f), side as GSide, { arms: (arms || 'shield') as Arms }, norim ? null : (undefined as unknown as null));
  writeFileSync(`${dir}/${name}.png`, png(p.w, p.h, p.d));
}
