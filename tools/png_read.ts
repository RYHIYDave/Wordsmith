// A PNG read back (as tools/bake_gqueen_entrance.ts reads the place's).
import { inflateSync } from 'node:zlib';
export function decodePng(buf: Buffer): { w: number; h: number; rgba: Uint8Array } {
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const kind = buf[25];
  if (buf[24] !== 8 || buf[28] !== 0) throw new Error('a picture of another kind');
  const n = kind === 6 ? 4 : kind === 2 ? 3 : 1;
  const parts: Buffer[] = [];
  let pal: Buffer | null = null, clear: Buffer | null = null;
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    const t = buf.toString('latin1', o + 4, o + 8);
    if (t === 'IDAT') parts.push(buf.subarray(o + 8, o + 8 + len));
    if (t === 'tRNS') clear = buf.subarray(o + 8, o + 8 + len);
    if (t === 'PLTE') pal = buf.subarray(o + 8, o + 8 + len);
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const row = w * n;
  const d = new Uint8Array(row * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= n ? d[y * row + x - n] : 0;
      const b = y ? d[(y - 1) * row + x] : 0;
      const c = x >= n && y ? d[(y - 1) * row + x - n] : 0;
      const p = a + b - c;
      const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
      d[y * row + x] = raw[y * (row + 1) + 1 + x] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0);
    }
  }
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    for (let j = 0; j < 3; j++) rgba[i * 4 + j] = pal ? pal[d[i] * 3 + j] : d[i * n + j];
    rgba[i * 4 + 3] = n === 4 ? d[i * 4 + 3] : pal && clear && d[i] < clear.length ? clear[d[i]] : 255;
  }
  return { w, h, rgba };
}
