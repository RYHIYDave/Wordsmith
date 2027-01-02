// THE PICK AND HER, SIDE BY SIDE: npx tsx tools/first/raven_beside.ts <out folder> [--move=rest|stand:0|run:8] [--sides=frontL,front]: each figure by herself at the game's own size, no ground, `pick_<view>.png` and `her_<side>.png`
// (raven_beside.py lays them on one sheet).
import { mkdirSync } from 'node:fs';
import { png } from '../queen_png';
import { CANVAS, SIDES, paintRaven } from '../../src/art/first/raven';
import { REST } from '../../src/art/first/raven_bones';
import type { Pose } from '../../src/art/first/raven_bones';
import { STAND, ravenQueen } from '../../src/art/heroes6/queen_raven';
import { paint } from '../../src/art/heroes6/queen_solid';
const dir = process.argv[2], opt = (n: string, d: string): string => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
mkdirSync(dir, { recursive: true });
if (process.argv.includes('--pick')) for (const [view, as] of [['front', 'frontL'], ['side', 'sideL']] as const) { const r = ravenQueen(STAND, view), p = paint(r.clay, { view: as, ...CANVAS } as never, r.stamps, r.light); png(`${dir}/pick_${view}.png`, CANVAS.w, CANVAS.h, p.px.d); }
const s0 = opt('sides', 'frontL,front'), t0 = Date.now(), [m, n] = opt('move', 'rest').split(':');
for (const side of (s0 === 'all' ? SIDES : s0.split(',')) as string[]) {
  let q: Pose = REST, around: object = {};
  if (n !== undefined) ({ q, around } = (await import('../../src/art/first/raven_moves')).shotOf(m, Number(n)));
  const f = paintRaven(q, side, around); png(`${dir}/her_${side}.png`, CANVAS.w, CANVAS.h, f.drawn.px.d);
}
console.log(Date.now() - t0, 'ms');
