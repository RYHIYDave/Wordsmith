// A PNG read, its dots asked for one by one (tools/portal_shared.ts): 8 bits a colour, with or without alpha, not interlaced.
import fs from 'node:fs';
import zlib from 'node:zlib';
export const PNG = {
  read(file: string): { w: number; h: number; at: (x: number, y: number) => number[] } {
    const f = fs.readFileSync(file), w = f.readUInt32BE(16), h = f.readUInt32BE(20), kind = f[25], n = kind === 6 ? 4 : kind === 2 ? 3 : kind === 3 ? 1 : 0, parts: Buffer[] = [];
    if (!n || f[24] !== 8 || f[28]) throw new Error(`${file}: a sort of picture not read here`);
    let table = Buffer.alloc(0), clear = Buffer.alloc(0);
    for (let i = 8; i < f.length;) { const l = f.readUInt32BE(i), t = f.toString('latin1', i + 4, i + 8); if (t === 'IDAT') parts.push(f.subarray(i + 8, i + 8 + l)); if (t === 'PLTE') table = f.subarray(i + 8, i + 8 + l); if (t === 'tRNS') clear = f.subarray(i + 8, i + 8 + l); i += 12 + l; }
    const raw = zlib.inflateSync(Buffer.concat(parts)), o = Buffer.alloc(w * h * n), row = w * n;
    for (let y = 0; y < h; y++) {
      const how = raw[y * (row + 1)];
      for (let x = 0; x < row; x++) {
        const v = raw[y * (row + 1) + 1 + x], a = x >= n ? o[y * row + x - n] : 0, b = y ? o[(y - 1) * row + x] : 0, c = x >= n && y ? o[(y - 1) * row + x - n] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        o[y * row + x] = v + (how === 1 ? a : how === 2 ? b : how === 3 ? (a + b) >> 1 : how === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0);
      }
    }
    return { w, h, at: (x, y) => { const q = (Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))) * n; return n === 1 ? [...table.subarray(o[q] * 3, o[q] * 3 + 3), n === 1 && o[q] < clear.length ? clear[o[q]] : 255] : [o[q], o[q + 1], o[q + 2], n === 4 ? o[q + 3] : 255]; } };
  },
};
