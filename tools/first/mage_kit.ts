// What the Mage's tools share: a picture written as PNG, `k` times enlarged.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import type { Px } from '../../src/engine/px';
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer): number => { let c = 0xffffffff; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(p: { w: number; h: number; d: ArrayLike<number> }, path: string, k = 1): void {
  const W = p.w * k, H = p.h * k, raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (Math.floor(y / k) * p.w + Math.floor(x / k)) * 4, o = y * (W * 4 + 1) + 1 + x * 4; for (let c = 0; c < 4; c++) raw[o + c] = p.d[i + c]; }
  const part = (t: string, d: Buffer): Buffer => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]));
}
export type { Px };
