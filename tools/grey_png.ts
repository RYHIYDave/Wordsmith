// A PNG of one byte a dot (as tools/godot_dunes.ts writes its ground): Godot holds it at a byte a dot too.
import zlib from 'node:zlib';

export function greyPng(w: number, h: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const chunk = (t: string, b: Buffer): Buffer => {
    const td = Buffer.concat([Buffer.from(t, 'ascii'), b]), n = Buffer.alloc(4), c = Buffer.alloc(4);
    n.writeUInt32BE(b.length);
    c.writeUInt32BE(zlib.crc32(td));
    return Buffer.concat([n, td, c]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
