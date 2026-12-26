// THE MIST OF THE MIST WOLF'S LAKE baked for Godot (src/art/wolf_mist.ts; read by godot/scripts/snow/wolf_mist.gd): godot/assets/wolf_lake/mist.png, six banks on
// one sheet, two beside each other: red how high each stands over the floor, green its grain.      node --import tsx tools/wolf_mist_bake.ts      (some seconds)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { BANK, BANKS, paintBanks } from '../src/art/wolf_mist';

const t0 = Date.now(), p = paintBanks(), raw = Buffer.alloc((p.w * 3 + 1) * p.h), head = Buffer.alloc(13);
for (let y = 0; y < p.h; y++) Buffer.from(p.rgb.buffer, y * p.w * 3, p.w * 3).copy(raw, y * (p.w * 3 + 1) + 1);
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
head.writeUInt32BE(p.w, 0); head.writeUInt32BE(p.h, 4); head[8] = 8; head[9] = 2;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('godot/assets/wolf_lake/mist.png', png);
console.log(`the mist: ${BANKS.length} banks of ${BANK.w} by ${BANK.h}, ${(png.length / 1024).toFixed(0)} KB; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
