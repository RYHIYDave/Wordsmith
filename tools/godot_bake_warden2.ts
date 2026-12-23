// THE GODOT PORT: THE WARDEN DRAWN ANEW (art/warden2_sculpt.ts), his pictures baked into godot/assets/monsters/warden2.json,
// warden2-<n>.png and warden2_lists.json, from ALL EIGHT SIDES, each truly turned (godot/scripts/baked_figure.gd EIGHT_ORDER):
//   npx tsx tools/godot_bake_warden2.ts [folder]
// So far his looks only (art/warden2_looks.ts), each a list of one picture: drawn in the game only behind his switch
// (act1/warden2.gd WARDEN_REDRAW, off) and only once he has every list his fight plays (Warden2.ready).
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { SOCKET } from '../src/art/mkit';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';
import { WD_LOOKS } from '../src/art/warden2_looks';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const dir = path.resolve(process.argv[2] ?? 'godot/assets/monsters');
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const LISTS = Object.keys(WD_LOOKS).map((k) => ({ look: k, name: k === 'stand' ? 'idle' : k, fps: k === 'stand' ? 8 : 30 }));
const WIDE = 2048;
const parts: unknown[] = [];
const frames: number[][] = [];
const at: number[] = [];
const laid: { px: Px; x: number; y: number }[] = [];
let [x, y, row, wide] = [0, 0, 0, 0];
const { ax, ay } = WD_CANVAS;
ORDER.forEach((side, v) => LISTS.forEach((L, l) => {
  const pose = WD_LOOKS[L.look];
  const heat = pose.heat ?? 0.25;
  const d = sculptWarden(pose, WD_TURN[side]);
  const P = d.px;
  let [x0, y0, x1, y1] = [P.w, P.h, 0, 0];
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) if (P.d[(j * P.w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1); }
  if (x0 < 2 || y0 < 2 || x1 > P.w - 2 || y1 > P.h - 2) throw new Error(`${L.name} ${side}: cut off by his canvas`);
  // (two picture pixels to one of the game's: his floor point on a whole game pixel of his picture)
  x0 -= (((x0 - ax) % 2) + 2) % 2; y0 -= (((y0 - ay) % 2) + 2) % 2; x1 += (x1 - x0) % 2; y1 += (y1 - y0) % 2;
  const [w, h] = [x1 - x0, y1 - y0];
  const cut = new Px(w, h);
  for (let j = 0; j < h; j++) cut.d.set(P.d.subarray(((y0 + j) * P.w + x0) * 4, ((y0 + j) * P.w + x1) * 4), j * w * 4);
  // his lights: each eye, and the rune, only where the eye sees it
  const lights: unknown[] = [];
  const light = (p: V3, r: number, a: number, through: number): void => {
    const [sx, sy] = d.at(p);
    const k = Math.floor(sy) * P.w + Math.floor(sx);
    if (d.z[k] > d.near(p) + through) return;
    lights.push({ x: (sx - x0) / 2, y: (sy - y0) / 2, r, color: SOCKET, a });
  };
  for (const e of d.eyes) light(e, 2.5 + heat, 0.5, 3);
  light(d.rune, 5 + 1.9 * heat, 0.2 + 0.14 * heat, 34);
  // (THE DARK KEPT OFF HIM: he is twice the hero's height, and the hero's light ends at his belt. A light of 7 or more cuts the dark
  // round it, monster.gd cut_lights: one at his breast, one at his head, one at the maul's, near black themselves, so that they tint nothing)
  const pool = (p: V3, r: number, a: number): void => { const [sx, sy] = d.at(p); lights.push({ x: (sx - x0) / 2, y: (sy - y0) / 2, r, color: '#0a0710', a }); };
  pool(d.joints.chest.at([4, 0, 72]), 30, 0.86);
  pool(d.joints.head.at([14, 0, 106]), 24, 0.8);
  pool(d.rune, 16, 0.55 + 0.25 * heat);
  if (pose.keys === 'hand') { const k = d.joints.arm[1].fist; pool([k[0], k[1], k[2] - 18], 15, 0.85); }
  parts.push({ w: w / 2, h: h / 2, ax: (ax - x0) / 2, ay: (ay - y0) / 2, density: 2, lights, aura: { x: (ax - x0) / 2, y: (ay - y0) / 2 - 32, r: 38, color: '#ff4a5c', a: 0.18 } });
  if (x + w > WIDE) { y += row; x = 0; row = 0; }
  laid.push({ px: cut, x, y });
  at.push(v, l, 0, frames.length);
  frames.push([0, x, y, w, h, parts.length - 1]);
  x += w; row = Math.max(row, h); wide = Math.max(wide, x);
}));
const H = y + row;
if (H > 4096) throw new Error('a sheet over 4096');
const sheet = new Uint8ClampedArray(wide * H * 4);
for (const p of laid) for (let j = 0; j < p.px.h; j++) sheet.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * wide + p.x) * 4);
const png = encodePng(wide, H, Buffer.from(sheet.buffer));
fs.writeFileSync(path.join(dir, 'warden2-0.png'), png);
fs.writeFileSync(path.join(dir, 'warden2.json'), JSON.stringify({ mark: 'godot', figure: 'warden2', frames, parts, lens: ORDER.map(() => LISTS.map(() => 1)), at, sheets: ['warden2-0.png'] }));
fs.writeFileSync(path.join(dir, 'warden2_lists.json'), JSON.stringify({ sides: 8, lists: LISTS.map((L) => ({ name: L.name, fps: L.fps })) }));
console.log(`baked warden2: ${LISTS.map((L) => L.name).join(', ')} from ${ORDER.length} sides; ${wide} x ${H}, ${(png.length / 1024).toFixed(0)} KB of PNG, ${((wide * H * 4) / 1048576).toFixed(1)} MB in memory`);
