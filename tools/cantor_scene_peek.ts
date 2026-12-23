// THE CANTOR'S ENTRANCE, a strip of one of its moves from a side, to look at (src/art/cantor_scene.ts). Nothing is baked.
//   npx tsx tools/cantor_scene_peek.ts <out.png> <move>[:echo] <side> <pictures> [scale]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideStage } from '../src/art/mob_turned';
import type { WuSide } from '../src/art/warrior_up';
import { CANTOR_ENTRANCE, paintEcho } from '../src/art/cantor_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const [, , out, what, side, ns] = process.argv;
const [move, echo] = what.split(':');
const n = Number(ns);
const keys = CANTOR_ENTRANCE.more![move].motion.keys;
const long = keys[keys.length - 1].at;
const CW = 210;
const CH = 270;
const cols = Math.min(n, 9);
const o = new Px(CW * cols, CH * Math.ceil(n / cols));
for (let i = 0; i < o.d.length; i += 4) o.d.set([164, 108, 84, 255], i);
for (let k = 0; k < n; k++) {
  const t = (long * k) / (CANTOR_ENTRANCE.more![move].motion.loop !== undefined ? n : n - 1);
  const px = echo ? paintEcho(move, t, side as WuSide, echo === 'dust' ? { stone: 0, gone: (k + 0.5) / n } : { stone: 0 }).px : paintMobOn(CANTOR_ENTRANCE, move, t, sideStage(CANTOR_ENTRANCE, side as WuSide)).px;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const i = ((y + 470 - 245) * px.w + x + 300 - 110) * 4;
    if (px.d[i + 3] > 0) o.d.set(px.d.subarray(i, i + 4), ((y + CH * ((k / cols) | 0)) * o.w + x + CW * (k % cols)) * 4);
  }
}
writeFileSync(out, Buffer.from(encodePng(o.w, o.h, o.d)));
