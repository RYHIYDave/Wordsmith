// THE CULTISTS' FIRE UNDER THE GROUND BAKED (src/art/cult_burst.ts) for godot/scripts/cult_burst.gd: godot/assets/cult/burst.png (and burst_great.png, the Flame keybearer's), a
// byte a dot; burst.json, where each picture lies: list -> [[x, y, wide, high, its middle's x, y], ...]; burst_<floor>-pal.png, the colours by the ground.
//   node --import tsx tools/godot_bake_cult_burst.ts
import fs from 'node:fs';
import zlib from 'node:zlib';
import { BURST_INKS, lists } from '../src/art/cult_burst';
import type { Pic } from '../src/art/cult_burst';
import { encodePng } from './png.mjs';

const dir = 'godot/assets/cult';
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const crop = (p: Pic): Pic => {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, d: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log('  AT ITS EDGE', x0, y0, x1 - p.w + 1, y1 - p.h + 1);
  for (let y = 0; y < h; y++) d.set(p.d.subarray((y0 + y) * p.w + x0, (y0 + y) * p.w + x0 + w), y * w);
  return { w, h, ox: Math.round(p.ox) - x0, oy: Math.round(p.oy) - y0, d };
};
const out: Record<string, Record<string, number[][]>> = {};
for (const [file, K, W] of [['burst', 1, 1024], ['burst_great', 2.5 / 1.4, 2048]] as const) {
  const L = lists(K), all: { l: string; i: number; p: Pic }[] = Object.entries(L).flatMap(([l, ps]) => ps.map((p, i) => ({ l, i, p: crop(p) })));
  all.sort((a, b) => b.p.h - a.p.h);
  const at: Record<string, number[][]> = Object.fromEntries(Object.entries(L).map(([l, ps]) => [l, ps.map(() => [])])), put: [number, number, Pic][] = [];
  const rows: { y: number; h: number; x: number }[] = [];
  let y = 0;
  for (const { l, i, p } of all) {
    let r = rows.find((q) => q.h >= p.h && q.x + p.w <= W);
    if (!r) { r = { y, h: p.h, x: 0 }; rows.push(r); y += p.h; }
    at[l][i] = [r.x, r.y, p.w, p.h, p.ox, p.oy]; put.push([r.x, r.y, p]); r.x += p.w;
  }
  const d = new Uint8Array(W * y);
  for (const [X, Y, p] of put) for (let q = 0; q < p.h; q++) d.set(p.d.subarray(q * p.w, (q + 1) * p.w), (Y + q) * W + X);
  const b = grey(W, y, d);
  fs.writeFileSync(`${dir}/${file}.png`, b);
  out[file] = at;
  console.log(`${file}: ${all.length} pictures, ${W} by ${y}, ${((W * y) / 1048576).toFixed(2)} MB held, ${(b.length / 1024).toFixed(0)} kB on disk`);
}
fs.writeFileSync(`${dir}/burst.json`, JSON.stringify(out));
for (const [n, c] of Object.entries(BURST_INKS)) if (n !== 'prison') fs.writeFileSync(`${dir}/burst_${n}-pal.png`, encodePng(256, 1, Buffer.from(c.flat())));
