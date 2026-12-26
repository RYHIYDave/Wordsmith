// THE NEW NECROMANCER'S SCYTHES, looked at: every picture asked for, 1:1, cut out, transparent, into <dir>/<arm>-<list>-<picture>-<side>.png (arm: own, field, bone, grave).
//   node --import tsx tools/necro_new_b_arms.ts <dir> <arm,arm> <list:picture,list:picture> <side,side>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { NB_ROOM, lookOf, paintB } from '../src/art/necro_new_b';
import { QUEEN, armed } from '../src/art/necro_new_moves';
import type { Arm } from '../src/art/necro_new_arms';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, arms, pics, sides] = process.argv.slice(2), SEEN: Record<string, number> = { front: -45, side: -90, back: -135, away: 180, toward: 0, frontL: 45, sideL: 90, backL: 135 };
mkdirSync(dir, { recursive: true });
for (const a of arms.split(',')) for (const p of pics.split(',')) for (const s of sides.split(',') as WuSide[]) {
  const [n, i] = [p.split(':')[0], Number(p.split(':')[1])], l = QUEEN[n as keyof typeof QUEEN], look = lookOf(SEEN[s]), arm = (a === 'own' ? '' : a) as Arm;
  const d = paintB(s, { canvas: NB_ROOM, pose: armed(l, i, look, arm), ...(l.still !== undefined ? { still: armed(l, l.still, look, arm) } : {}) }).px;
  writeFileSync(`${dir}/${a}-${n}-${i}-${s}.png`, Buffer.from(encodePng(d.w, d.h, d.d)));
}
