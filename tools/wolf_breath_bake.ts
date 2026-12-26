// THE MIST WOLF'S BREATH baked for Godot (src/art/wolf_breath.ts; read by godot/scripts/snow/wolf_breath.gd): godot/assets/wolf_lake/breath.png, every picture of it cut to what is on it, how
// thick it is at a dot in the mist's three steps; and breath.json: the plume to each side and the two jets for each way he looks, picture by picture [x, y, w, h on the sheet, and where that
// lies from his mouth].
//   node --import tsx tools/wolf_breath_bake.ts      (half a minute)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { JETS, jets, paintBreath, plume } from '../src/art/wolf_breath';
import type { Breath } from '../src/art/wolf_breath';

const t0 = Date.now(), W = 2048, cut: { of: string; f: number; w: number; h: number; ox: number; oy: number; p: Uint8Array; x: number; y: number }[] = [], lists: Record<string, { fps: number; blows: number; pictures: number[][] }> = {};
const add = (name: string, all: Breath[]): void => {
  const b = all[0]; lists[name] = { fps: b.fps, blows: b.blows, pictures: [] };
  // (his mouth is between the two of them)
  const mx = Math.round(all.reduce((v, q) => v + q.x, 0) / all.length), my = Math.round(all.reduce((v, q) => v + q.y, 0) / all.length);
  paintBreath(all).forEach((p, f) => {
    let x0 = b.w, y0 = b.h, x1 = -1, y1 = -1;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (p[y * b.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    lists[name].pictures.push([0, 0, 0, 0, 0, 0]); if (x1 < 0) return;
    if (x0 <= 1 || y0 <= 1 || x1 >= b.w - 2 || y1 >= b.h - 2) console.log(`${name} ${f}: it goes over its cell (${x0},${y0} to ${x1},${y1} of ${b.w},${b.h})`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, q = new Uint8Array(w * h); for (let y = 0; y < h; y++) q.set(p.subarray((y0 + y) * b.w + x0, (y0 + y) * b.w + x0 + w), y * w);
    cut.push({ of: name, f, w, h, ox: x0 - mx, oy: y0 - my, p: q, x: 0, y: 0 });
  });
};
add('plume_r', plume(1)); add('plume_l', plume(-1)); for (let k = 0; k < JETS; k++) add(`jets_${k}`, jets(k));
let x = 1, y = 1, row = 0;
for (const c of [...cut].sort((a, b) => b.h - a.h)) { if (x + c.w + 1 > W) { x = 1; y += row + 1; row = 0; } c.x = x; c.y = y; x += c.w + 1; row = Math.max(row, c.h); lists[c.of].pictures[c.f] = [c.x, c.y, c.w, c.h, c.ox, c.oy]; }
const H = y + row + 1, raw = Buffer.alloc((W + 1) * H), head = Buffer.alloc(13);
for (const c of cut) for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) raw[(c.y + j) * (W + 1) + 1 + c.x + i] = c.p[j * c.w + i] * 85;
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('godot/assets/wolf_lake/breath.png', png); fs.writeFileSync('godot/assets/wolf_lake/breath.json', JSON.stringify(lists));
console.log(`his breath: ${cut.length} pictures on ${W} by ${H}, ${(png.length / 1024).toFixed(0)} KB; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
