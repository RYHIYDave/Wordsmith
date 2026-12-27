// ONE SCREEN OF THE PINEWOOD AS GODOT WILL SHOW IT, in seconds: tools/godot_solid.ts's look (numbers), and over it what pinewood_anew.gd does
// with them: the roof of needles and its coins, the glade's night, the camp's evening.
//   npx tsx tools/pinewood_look.ts <laying> <x,y> [<x,y> ...]     $WS_TMP/p_<laying>_<x>_<y>.png
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as PW from '../src/art/pinewood_anew';
import * as AW from '../src/art/autumn_wood';
import { PLACES } from './solid_places';
import { encodePng } from './png.mjs';

// (WS_PLACE=autumn before it: the same floor as an autumn wood, autumn_wood.ts)
const TMP = process.env.WS_TMP!, [lay, ...spots] = process.argv.slice(2), place = process.env.WS_PLACE ?? 'pinewood', { CH, CW, coins } = place === 'autumn' ? AW : PW;
const more = PLACES[place].lay(lay).more as any, R = Buffer.from(more.region, 'base64'), rw = more.rw as number, rh = more.rh as number;
const reg = (x: number, y: number, k: number): number => { const a = Math.max(0, Math.min(rw - 1.001, x - 0.5)), b = Math.max(0, Math.min(rh - 1.001, y - 0.5)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = (p: number, r: number): number => R[(r * rw + p) * 4 + k] / 255; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
const soft = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (coins(wrap(i, CW), wrap(j, CH)) * (1 - u) + coins(wrap(i + 1, CW), wrap(j, CH)) * u) * (1 - v) + (coins(wrap(i, CW), wrap(j + 1, CH)) * (1 - u) + coins(wrap(i + 1, CW), wrap(j + 1, CH)) * u) * v; };
const wrap = (v: number, n: number): number => ((Math.floor(v) % n) + n) % n;
for (const s of spots) {
  const [x, y] = s.split(',').map(Number), t0 = Date.now(), r = spawnSync(process.env.WS_BUNDLE ? 'node' : 'npx', [...(process.env.WS_BUNDLE ? [process.env.WS_BUNDLE] : ['tsx', 'tools/godot_solid.ts']), place, lay, `--at=${x},${y}`], { stdio: 'inherit' });
  if (r.status) process.exit(1);
  const cx = Math.round((x - y) * 32), cy = Math.round((x + y) * 16), w = 1266, h = 584, d = new Uint8Array(w * h * 4), day = A.NIGHT, H = more.hours, V: number[] = [];
  for (let k = 0; k < 4; k++) {
    const a = fs.readFileSync(`${TMP}/look_${k}`); let q = 0;
    for (let j = 0; j < h; j++) if ((j >> 3) % 4 === k) { for (let i = 0; i < w; i++) {
      const n = a[q * w + i], X = cx - 633 + i, Y = cy - 292 + j, gx = Math.floor(X / 2) * 2, gy = Math.floor(Y / 2) * 2, px = (gx / 32 + gy / 16) / 2, py = (gy / 16 - gx / 32) / 2;
      const cover = reg(px, py, 0), dead = reg(px, py, 1), big = dead > 0.6 ? 0.55 : 1, f = Math.max(soft((gx / 2) * big, (gy / 2) * big), soft((gx / 2) * big + 211, (gy / 2) * big + 97) * 0.92) / 255;
      const lit = f > cover - 0.06, half = f > cover - 0.16, S = (c: number[][], e: number[], k1: number): number[] => (k1 <= 0 ? e : e.map((v, z) => v + (c[n][z] - v) * Math.min(1, Math.floor(k1 * 6 + 0.5) / 6)));
      let c: number[] = n ? (lit ? day[n] : half ? day[n].map((v, z) => (v + H.roofed[n][z]) / 2) : H.roofed[n]) : [60, 0, 60];
      if (n) { c = S(H.nightly, c, reg(px, py, 2)); c = S(H.evening, c, reg(px, py, 3)); }
      d.set([c[0], c[1], c[2], 255], (j * w + i) * 4); V.push(Math.max(...c));
    } q++; }
  }
  fs.writeFileSync(`${TMP}/p_${lay}_${x}_${y}.png`, encodePng(w, h, d));
  V.sort((a, b) => a - b);
  console.log(lay, s, `under 110: ${((V.findIndex((v) => v >= 110) / V.length) * 100).toFixed(0)}%  light(128+) ${(100 - (V.findIndex((v) => v >= 128) / V.length) * 100).toFixed(0)}%  black(<16) ${((V.findIndex((v) => v >= 16) / V.length) * 100).toFixed(1)}%  middle ${Math.round(V[V.length >> 1])}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
