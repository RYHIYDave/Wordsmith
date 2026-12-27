// A picture (engine/px.ts) as a PNG file, colours as they are. For tools/first/queen_*.ts.
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
export function png(file: string, w: number, h: number, d: ArrayLike<number>): void {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < w * 4; i++) raw[y * (w * 4 + 1) + 1 + i] = d[y * w * 4 + i];
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]));
}
