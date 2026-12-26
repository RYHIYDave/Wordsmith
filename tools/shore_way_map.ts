// THE WAY TO THE LAST MOORING, painted small for its plan (src/art/shore_way.ts):  node <bundle> <out.bin> <step> <hand> <hands>    one byte triple a dot, every `step`th dot looked at.
//   npx esbuild tools/shore_way_map.ts --bundle --platform=node --format=esm --outfile=<tmp>/way.mjs
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import { noise } from '../src/art/solid/shapes';
import { inland, layShore } from '../src/art/ship_shore';
import { FIRES_D, layWay } from '../src/art/shore_way';
import { BASKET_Z, flame } from '../src/art/shore_things';
import { FIRES } from '../src/art/ship_shore';

const [out, st = '3', hand = '0', hands = '1'] = process.argv.slice(2), STEP = Number(st), W = 136, H = 176;
export const VIEW = { x0: -106 * 32, y0: 30 * 16, x1: 62 * 32, y1: 196 * 16 };
const tiles = new Array(W * H).fill(0); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) tiles[j * W + i] = 1;
const flat = new Array(W * H).fill(0), L = { w: W, h: H, tiles, cut: flat, height: flat, stair: flat, walk: tiles, doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout;
// (the hall as it is, and the way laid beside it)
layShore('shore', L, layWay);
const w = Math.floor((VIEW.x1 - VIEW.x0) / STEP), h = Math.floor((VIEW.y1 - VIEW.y0) / STEP), a = Math.floor((h * Number(hand)) / Number(hands)), b = Math.floor((h * (Number(hand) + 1)) / Number(hands));
const SEA = ['#101d30', '#152a3e', '#1b3a4a', '#275058', '#3f6e68', '#6f9a7c', '#a9bf8c', '#dcdca0'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const buf = Buffer.alloc(w * (b - a) * 3), t0 = Date.now();
for (let j = a; j < b; j++) for (let i = 0; i < w; i++) {
  const sx = VIEW.x0 + i * STEP, sy = VIEW.y0 + j * STEP; let o = A.look(sx, sy, false);
  // (past the laying's own edge, far up: the sand from this side of it, turned over)
  if (!o.c) { const Y = (sy / 16 - sx / 32) / 2, X = (sy / 16 + sx / 32) / 2; if (Y < 1.02 && inland(X, Y) > 0) o = A.look(Math.round((X - (2.1 - Y)) * 32), Math.round((X + 2.1 - Y) * 16), true); }
  let c = o.c ? A.NIGHT[o.c] : null;
  if (!c) {
    const x = (sy / 16 + sx / 32) / 2, y = (sy / 16 - sx / 32) / 2, e = -inland(x, y), q = noise(x * 0.5 + noise(x * 0.4, y * 0.2, 7) * 2, y * 0.13, 9), r = noise(x * 1.6 + q * 3, y * 0.4, 11);
    c = e < 0 ? [70, 62, 92] : e < 0.16 ? [214, 218, 208] : e < 1.1 ? [84, 100, 132] : e < 1.3 ? [168, 190, 190] : SEA[Math.max(0, Math.min(7, Math.floor(e < 3 ? 3.2 - (e - 1.3) * 0.9 + r : q > 0.72 ? 4 + (q - 0.72) * 24 + r * 1.2 : q > 0.54 ? 2 + r * 1.6 : 0.4 + r * 1.6)))];
  }
  buf.set(c, ((j - a) * w + i) * 3);
}
// (the fires' flames, which godot draws itself)
[...FIRES, ...FIRES_D].forEach(([x, y], n) => {
  const p = flame((n * 3) % 10, 0), X = Math.round((x - y) * 32), Y = Math.round((x + y) * 16 - BASKET_Z * A.ZPX);
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const k = p.c[j * p.w + i], u = Math.floor((X - p.ax + i - VIEW.x0) / STEP), v = Math.floor((Y - p.ay + j - VIEW.y0) / STEP); if (k && u >= 0 && u < w && v >= a && v < b) buf.set(A.NIGHT[k], ((v - a) * w + u) * 3); }
});
fs.writeFileSync(out, buf); fs.writeFileSync(out + '.json', JSON.stringify({ w, h: b - a, a, step: STEP, view: VIEW, ms: Date.now() - t0 }));
