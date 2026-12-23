// PICTURES OF ONE BYTE A DOT, laid on sheets and written as PNGs: what the king of the open dunes' two bakes share (sandking_bake.ts, sandking_scene.ts).
import { deflateSync } from 'node:zlib';

export const SHEET = 2048;
export interface Pic { x: number; y: number; w: number; h: number; d: Uint8Array; lights: { x: number; y: number; r: number; color: string; a: number }[] }
export function indexed(INDEX: Map<number, number>, px: { d: Uint8ClampedArray | Uint8Array; w: number; h: number }, keep?: (k: number) => boolean): Pic | null {
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  const d = px.d;
  for (let y = 0, k = 0; y < px.h; y++) for (let x = 0; x < px.w; x++, k++) if (d[k * 4 + 3] && (!keep || keep(k))) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  // (on whole game pixels, so that what stands still is laid down alike from picture to picture)
  x0 &= ~1; y0 &= ~1;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y + y0) * px.w + x + x0, i = k * 4;
    if (!d[i + 3] || (keep && !keep(k))) continue;
    if (d[i + 3] < 255) { o[y * w + x] = 1; continue; }
    const v = INDEX.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    if (v === undefined) throw new Error(`a colour not in his palette: ${d[i]},${d[i + 1]},${d[i + 2]}`);
    o[y * w + x] = v;
  }
  return { x: x0, y: y0, w, h, d: o, lights: [] };
}
/** Pictures laid on sheets, row by row, tallest first; [sheet, x, y] of each. */
export function packed(pics: Pic[]): { sheets: { w: number; h: number; d: Uint8Array }[]; at: [number, number, number][] } {
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h);
  const at: [number, number, number][] = [], sizes: { w: number; h: number }[] = [];
  let s = 0, x = 0, y = 0, row = 0, wide = 0;
  const done = (): void => { sizes[s] = { w: wide, h: y + row }; };
  for (const i of order) {
    const q = pics[i];
    if (x + q.w + 1 > SHEET) { x = 0; y += row + 1; row = 0; }
    if (y + q.h > SHEET) { row = 0; y -= 1; done(); s++; x = 0; y = 0; wide = 0; }
    at[i] = [s, x, y];
    x += q.w + 1; row = Math.max(row, q.h); wide = Math.max(wide, x);
  }
  done();
  const sheets = sizes.map((z) => ({ ...z, d: new Uint8Array(z.w * z.h) }));
  pics.forEach((q, i) => { const [n, X, Y] = at[i], S = sheets[n]; for (let r = 0; r < q.h; r++) S.d.set(q.d.subarray(r * q.w, (r + 1) * q.w), (Y + r) * S.w + X); });
  return { sheets, at };
}
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
export function png(w: number, h: number, d: Uint8Array, type: 0 | 6): Uint8Array {
  const bpp = type === 0 ? 1 : 4;
  const chunk = (t: string, b: Uint8Array): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); o.set(b, 8); let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o; };
  const raw = Buffer.alloc((w * bpp + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * bpp, (y + 1) * w * bpp), y * (w * bpp + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = type;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', new Uint8Array(0))]);
}

