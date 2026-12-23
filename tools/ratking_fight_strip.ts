// THE GIANT RAT KING'S MOVES AS STRIPS, bare, for the eye (tools/ratking_fight_force.ts's motion): npx tsx tools/ratking_fight_strip.ts <out.png> <move> <yaw> <t...>
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintAt } from '../src/art/ratking_fight_paint';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , OUT, MOVE, YAW, ...TS] = process.argv;
const W = 380, HH = 320, C = 5;
const out = new Px(W * C, HH * Math.ceil(TS.length / C));
for (let i = 0; i < out.w * out.h; i++) out.d.set([44, 48, 54, 255], i * 4);
TS.forEach((t, i) => {
  const p = paintAt(MOVE, Number(t), Number(YAW), 1, { w: W, h: HH, ax: 170, ay: 220 });
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const a = (y * W + x) * 4; if (p.d[a + 3]) out.d.set(p.d.subarray(a, a + 4), ((y + Math.floor(i / C) * HH) * out.w + x + (i % C) * W) * 4); }
});
writeFileSync(OUT, Buffer.from(encodePng(out.w, out.h, out.d)));
