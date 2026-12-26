// The shore's new mobs, one picture each (src/art/shore_mobs.ts):  node <bundle> <out dir> [names]    <out dir>/<name>_<side>.png and at.json: its point in each. Pictures only.
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import * as M from '../src/art/shore_mobs';
import { Px } from '../src/engine/px';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';
const [dir, only = 'hulkback,figurehead,eel,gull'] = process.argv.slice(2), n0 = 60, O: M.V = [24.5, 24.5, 0];
fs.mkdirSync(dir, { recursive: true });
M.ready({ w: n0, h: n0, tiles: new Array(n0 * n0).fill(1), cut: [], height: [], stair: [], walk: [], doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout);
const SIDES: Record<string, number> = { l: Math.PI / 2, r: 0, f: Math.PI / 4 }, make: Record<string, (a: number) => ReturnType<typeof M.eel>> = { hulkback: (a) => M.hulkback(O, a), figurehead: (a) => M.figurehead(O, a), eel: (a) => M.eel(O, a), gull: (a) => M.gull(O, a, 1.5), hulkrest: (a) => M.hulkback(O, a, true), hulkslam: (a) => M.hulkback(O, a, false, true), lunge: (a) => M.figurehead(O, a, 1), sweep: (a) => M.figurehead(O, a, 2), stoop: (a) => M.gull(O, a, 1.0, true) };
const at: Record<string, number[]> = {};
for (const name of only.split(',')) for (const [k, a] of Object.entries(SIDES)) {
  const T = make[name](a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of T) { const b = t.box; x0 = Math.min(x0, (b[0] - b[4]) * 32); x1 = Math.max(x1, (b[3] - b[1]) * 32); y0 = Math.min(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = Math.max(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); }
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const w = Math.ceil(x1) - x0 + 3, h = Math.ceil(y1) - y0 + 3, px = new Px(w, h);
  A.withThings(T, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = A.look(x0 + i, y0 + j, false); if (!o.c || o.z < 0.014) continue; const c = A.NIGHT[o.c]; px.d.set([c[0], c[1], c[2], 255], (j * w + i) * 4); } }, true);
  if (name !== 'hulkrest') edge(px, ENEMY_RIM);
  fs.writeFileSync(`${dir}/${name}_${k}.png`, encodePng(w, h, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.byteLength)));
  at[`${name}_${k}`] = [-x0, 49 * 16 - y0];
}
fs.writeFileSync(`${dir}/at_${only.replace(/,/g, '_')}.json`, JSON.stringify(at));
