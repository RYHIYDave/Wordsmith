// THE MIST OF THE MIST WOLF'S LAKE baked for Godot (src/art/wolf_mist.ts; read by godot/scripts/snow/wolf_mist.gd): godot/assets/wolf_lake/mist.png, six banks on
// one sheet, two beside each other: red how high each stands over the floor, green its grain; and mist.json, how each is cut into rows sixteen dots deep (each a
// node of its own, so that who stands in a bank stands between its rows): [its first row, from, to (dots from the bank's middle), how high at most].
//   node --import tsx tools/wolf_mist_bake.ts      (some seconds)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { BANK, BANKS, paintBanks } from '../src/art/wolf_mist';

const t0 = Date.now(), p = paintBanks(), raw = Buffer.alloc((p.w * 3 + 1) * p.h), head = Buffer.alloc(13);
for (let y = 0; y < p.h; y++) Buffer.from(p.rgb.buffer, y * p.w * 3, p.w * 3).copy(raw, y * (p.w * 3 + 1) + 1);
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
head.writeUInt32BE(p.w, 0); head.writeUInt32BE(p.h, 4); head[8] = 8; head[9] = 2;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('godot/assets/wolf_lake/mist.png', png);
const ROW = 16, rows = BANKS.map((_, n) => { const X = (n % 2) * BANK.w, Y = (n >> 1) * BANK.h, out: number[][] = []; for (let r = 0; r < BANK.h; r += ROW) { let a = 1e9, b = -1, m = 0; for (let y = r; y < r + ROW; y++) for (let x = 0; x < BANK.w; x++) { const h = p.rgb[((Y + y) * p.w + X + x) * 3] / 255 * BANK.top; if (h < 1.2) continue; a = Math.min(a, x); b = Math.max(b, x); m = Math.max(m, h); } if (b >= 0) out.push([r - BANK.h / 2, a - BANK.w / 2 - 2, b - BANK.w / 2 + 4, Math.ceil(m)]); } return out; });
fs.writeFileSync('godot/assets/wolf_lake/mist.json', JSON.stringify({ w: BANK.w, h: BANK.h, top: BANK.top, row: ROW, banks: BANKS.map((q, n) => ({ at: [(n % 2) * BANK.w, (n >> 1) * BANK.h], a: q.a, b: q.b, rows: rows[n] })) }));
console.log(`the mist: ${BANKS.length} banks of ${BANK.w} by ${BANK.h}, ${(png.length / 1024).toFixed(0)} KB; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
