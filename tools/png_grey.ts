// A greyscale PNG, one byte a dot (a picture whose dots are places in a list of colours).
import { deflateSync } from 'node:zlib';
const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const chunk = (type: string, data: Buffer): Buffer => {
  const b = Buffer.concat([Buffer.from(type), data]), o = Buffer.alloc(b.length + 8);
  let c = 0xffffffff;
  for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8);
  o.writeUInt32BE(data.length, 0); b.copy(o, 4); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4);
  return o;
};
export function encodeGrey(w: number, h: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc((w + 1) * h), hd = Buffer.alloc(13);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 9, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
