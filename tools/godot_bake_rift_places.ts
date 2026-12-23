// THE GODOT PORT: WHAT THE TEAR SHOWS OF ITS TWO PLACES (godot/scripts/rift.gd LOOKS), run after godot_bake_rift.ts and before
// godot_bake_rift_chest.ts:
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_rift_places.ts
//   THE WINTER by day: the mere's own ground, pines and ice (art/rift.ts, painted by night) in a pale noon's colours, and what stands in
//     the tear: a snowfield, a far wood, a white sky (mere_ground, mere_stands, mere_window .png).
//   THE DUNES' stones: slabs of the desert's own rock, bleached (dunes_stands.png; dunes.json).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import type { Px } from '../src/engine/px';
import { slab } from '../src/art/canyon_slabs';
import { RIFT_GROUND, RIFT_PINE, RIFT_WINDOW, riftGroundAt, riftPineAt } from '../src/art/rift';
import { mereIceBlock } from '../src/art/mere_stalls';
import { SAND } from '../src/art/dunes';
import { paintWithoutCanvas } from '../tests/helpers';
import { encodePng } from './png.mjs';

void execFileSync;
paintWithoutCanvas();
const OUT = path.resolve('godot/assets/rift');
type RGB = [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
/** The winter noon, from the deepest shade of the ice to the snow in the sun. */
const DAY = ['#2c5072', '#3d6a90', '#5688ae', '#77a6c8', '#9cc2dc', '#bfd9ea', '#dbeaf4', '#eef6fb', '#ffffff'].map(hex);
const day = (r: number, g: number, b: number): RGB => {
  const l = (r * 0.3 + g * 0.5 + b * 0.2) / 255;
  return DAY[Math.max(0, Math.min(8, Math.round((l - 0.06) * 11.5)))];
};
const save = (name: string, w: number, h: number, d: Uint8Array): void => fs.writeFileSync(path.join(OUT, name), encodePng(w, h, d));
const put = (d: Uint8Array, W: number, x: number, y: number, c: RGB): void => d.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
{
  const { w, h } = RIFT_GROUND;
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = riftGroundAt(x, y);
    if (c !== null) put(d, w, x, y, day((c >> 16) & 255, (c >> 8) & 255, c & 255));
  }
  save('mere_ground.png', w, h, d);
}
{
  const { w, h } = RIFT_WINDOW;
  const d = new Uint8Array(w * h * 4);
  const SKY = ['#a9cbe2', '#bcd8ea', '#d0e5f1', '#e4f0f7', '#f6fafc'].map(hex);
  const wood = (x: number): number => 262 - 15 * Math.abs(Math.sin(x * 0.19)) * (0.5 + 0.5 * Math.sin(x * 0.051 + 1)) - 4 * Math.abs(Math.sin(x * 0.63));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const near = 268 + 7 * Math.sin(x * 0.021 + 0.6);
    const hill = 246 + 12 * Math.sin(x * 0.017 + 2);
    const v = (y / 250) * 4 + ((x + y) % 2) * 0.5 + 0.4 * Math.sin(x * 0.02 + y * 0.05);
    let c: RGB = SKY[Math.max(0, Math.min(4, Math.floor(v)))];
    if (y > hill) c = hex('#b9d2e4');
    if (y > wood(x) && y < near) c = hex(y > wood(x) + 6 ? '#3d6a90' : '#5688ae');
    if (y >= near) {
      const roll = Math.sin(x * 0.03 + y * 0.09) + 0.6 * Math.sin(x * 0.011 - y * 0.21);
      c = roll > 0.75 ? hex('#dbeaf4') : roll < -0.8 ? hex('#9cc2dc') : hex('#f4f9fd');
    }
    put(d, w, x, y, c);
  }
  save('mere_window.png', w, h, d);
}
const W = 512;
const H = 128;
{
  const d = new Uint8Array(W * H * 4);
  let x0 = 0;
  for (let v = 0; v < 3; v++) {
    for (let y = 0; y < RIFT_PINE.h; y++) for (let x = 0; x < RIFT_PINE.w; x++) {
      const c = riftPineAt(x, y, 31 + v * 17);
      if (c === null) continue;
      const q: RGB = [(c >> 16) & 255, (c >> 8) & 255, c & 255];
      const l = (q[0] + q[1] + q[2]) / 3;
      put(d, W, x0 + x, y, l > 70 ? day(q[0] * 1.35, q[1] * 1.35, q[2] * 1.35) : hex(l > 34 ? '#3f6f74' : '#234a52'));
    }
    x0 += RIFT_PINE.w + 2;
  }
  for (let v = 0; v < 3; v++) {
    const p = mereIceBlock(v).img as unknown as Px;
    for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), (y * W + x0) * 4);
    x0 += p.w + 2;
  }
  save('mere_stands.png', W, H, d);
}
{
  const d = new Uint8Array(W * H * 4);
  const st: Record<string, number[]> = {};
  let x0 = 0;
  for (const [name, n, yaw] of [['stone0', 1, 25], ['stone1', 2, -30], ['stone2', 3, 60], ['stone3', 4, 10]] as [string, number, number][]) {
    const p = slab(n, yaw, false);
    let x1 = 999, y1 = 999, x2 = 0, y2 = 0;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) (x1 = Math.min(x1, x)), (x2 = Math.max(x2, x)), (y1 = Math.min(y1, y)), (y2 = Math.max(y2, y));
    const w = x2 - x1 + 1;
    const h = Math.min(H, y2 - y1 + 1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y1 + y) * p.w + x1 + x) * 4;
      if (!p.d[i + 3]) continue;
      const l = (p.d[i] * 0.3 + p.d[i + 1] * 0.5 + p.d[i + 2] * 0.2) / 255;
      const c = SAND[Math.max(0, Math.min(9, Math.round((l - 0.1) * 15.5)))];
      put(d, W, x0 + x, y, [c[0], c[1], c[2]]);
    }
    st[name] = [x0, 0, w, h, w >> 1, h - 14];
    x0 += w + 2;
  }
  save('dunes_stands.png', W, H, d);
  const f = path.join(OUT, 'dunes.json');
  const J = JSON.parse(fs.readFileSync(f, 'utf8'));
  J.stands = st;
  fs.writeFileSync(f, `${JSON.stringify(J)}\n`);
  console.log('BAKED the places', st, x0);
}
