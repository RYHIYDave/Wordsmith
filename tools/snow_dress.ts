// THE ARMY'S DRESS, looked at: node --import tsx tools/snow_dress.ts <out.png> [times]   (every head from eight sides, frozen and awake)
import { writeFileSync } from 'node:fs';
import { png } from './snow_look';
import { man } from '../src/art/snow_army';
import type { ManLook } from '../src/art/snow_army';
import { SOLDIERS } from '../src/art/snow_soldier';
const [out, times = '2', flat = '', kinds = 'a,b,c,d,o', move = 'idle', at = '0'] = process.argv.slice(2);
const K = Number(times), YAWS = [45, 0, -45, -90, 225, 180, 135, 90], CW = 120, CH = 105, ks = kinds.split(',');
const W = CW * 8, H = CH * ks.length, d = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) d.set(flat ? [222, 180, 176, 255] : i % W < W / 2 ? [222, 180, 176, 255] : [96, 66, 66, 255], i * 4);
ks.forEach((k, r) => YAWS.forEach((yaw, c) => {
  const { look, moves } = SOLDIERS[k];
  const p = man(yaw, { ...moves[move].pose(Number(at)), ...look, ice: 0, drips: false, coat: (['red', 'gold', 'wine', 'red', 'wine'] as const)[r], eyes: 'awake' } as ManLook).d.px;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const o = ((y - 86 + 200) * p.w + x - 56 + 160) * 4; if (p.d[o + 3] === 255) d.set(flat ? [38, 26, 54, 255] : p.d.subarray(o, o + 4), ((r * CH + y) * W + c * CW + x) * 4); }
}));
const e = new Uint8ClampedArray(W * K * H * K * 4);
for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const o = (Math.floor(y / K) * W + Math.floor(x / K)) * 4; e.set(d.subarray(o, o + 4), (y * W * K + x) * 4); }
writeFileSync(out, png(W * K, H * K, e));
