// THE CANTOR'S ENTRANCE, A POSE FROM A SIDE, to look at (src/art/cantor_scene.ts). Nothing is baked.
//   npx tsx tools/cantor_scene_peek.ts <dir>      each still of step 1 as a picture of its own, and stills.json (its floor point), and peek.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import type { WuSide } from '../src/art/warrior_up';
import { CANTOR_ENTRANCE, paintEcho, paintHaze } from '../src/art/cantor_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
type Pic = { px: Px; ax: number; ay: number; lights?: unknown[] };
const him = (move: string, side: WuSide, t = 0): Pic => {
  const p = paintMobOn(CANTOR_ENTRANCE, move, t, sideStage(CANTOR_ENTRANCE, side));
  const c = sideCanvas(CANTOR_ENTRANCE, side);
  return { px: p.px, ax: c.ax, ay: c.ay, lights: p.lights };
};
const pics: Record<string, Pic> = {
  far: him('walkTop', 'toward'),
  walk: him('walkTop', 'toward'),
  answer: him('answer', 'toward'),
  answerL: paintEcho('answer', 0, 'front'),
  answerR: paintEcho('answer', 0, 'frontL'),
  outL: paintEcho('stepOutL', 0, 'front', { wall: 9, stone: 46 }, 1),
  outR: paintEcho('stepOut', 0, 'frontL', { wall: 9, stone: 46 }, 2),
  stand: him('stand', 'toward'),
  haze: paintHaze(760, 230, 5),
};
const info: Record<string, unknown> = {};
for (const [k, p] of Object.entries(pics)) {
  writeFileSync(`${dir}/${k}.png`, Buffer.from(encodePng(p.px.w, p.px.h, p.px.d)));
  info[k] = { ax: p.ax, ay: p.ay, lights: p.lights ?? [] };
}
writeFileSync(`${dir}/stills.json`, JSON.stringify(info));
const names = Object.keys(pics);
const CW = 240;
const CH = 250;
const out = new Px(CW * 4, CH * 3);
for (let i = 0; i < out.d.length; i += 4) out.d.set([164, 108, 84, 255], i);
names.forEach((k, n) => {
  const p = pics[k];
  const ox = (n % 4) * CW + CW / 2 - p.ax;
  const oy = ((n / 4) | 0) * CH + 232 - p.ay;
  for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) {
    const i = (y * p.px.w + x) * 4;
    const X = x + ox;
    const Y = y + oy;
    if (p.px.d[i + 3] === 0 || X < 0 || Y < 0 || X >= out.w || Y >= out.h || ((X / CW) | 0) !== n % 4 || ((Y / CH) | 0) !== ((n / 4) | 0)) continue;
    const o = (Y * out.w + X) * 4;
    const a = p.px.d[i + 3] / 255;
    for (let c = 0; c < 3; c++) out.d[o + c] = p.px.d[i + c] * a + out.d[o + c] * (1 - a);
  }
});
writeFileSync(`${dir}/peek.png`, Buffer.from(encodePng(out.w, out.h, out.d)));
