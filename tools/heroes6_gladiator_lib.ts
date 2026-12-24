// Pictures of the Gladiator for looking at: a sheet to paint on, whole dots only, and a png of it.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { G_CANVAS, paintGladiator } from '../src/art/heroes6/gladiator';
import type { GSide } from '../src/art/heroes6/gladiator';
import { poseAt } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import type { GLook } from '../src/art/heroes6/gladiator';

const TAB = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array): number => { let c = 0xffffffff; for (const x of b) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(w: number, h: number, d: Uint8ClampedArray | Uint8Array): Buffer {
  const raw = Buffer.alloc(h * (w * 4 + 1)), src = Buffer.from(d.buffer, d.byteOffset, d.byteLength);
  for (let y = 0; y < h; y++) src.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const chunk = (t: string, b: Buffer): Buffer => { const l = Buffer.alloc(8); l.writeUInt32BE(b.length); l.write(t, 4, 'latin1'); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([l.subarray(4), b]))); return Buffer.concat([l, b, c]); };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
export interface Img { w: number; h: number; d: Uint8ClampedArray }
export class Board implements Img {
  d: Uint8ClampedArray;
  constructor(public w: number, public h: number, c: readonly [number, number, number] = [60, 56, 84]) {
    this.d = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) { this.d[i * 4] = c[0]; this.d[i * 4 + 1] = c[1]; this.d[i * 4 + 2] = c[2]; this.d[i * 4 + 3] = 255; }
  }
  /** `flat`: filled with one colour. */
  lay(p: Img, x: number, y: number, k = 1, flat?: readonly [number, number, number], box?: readonly [number, number, number, number]): void {
    const [bx, by, bw, bh] = box ?? [0, 0, p.w, p.h];
    for (let j = 0; j < bh * k; j++) for (let i = 0; i < bw * k; i++) {
      const X = x + i, Y = y + j, sx = bx + Math.floor(i / k), sy = by + Math.floor(j / k);
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h || sx < 0 || sy < 0 || sx >= p.w || sy >= p.h) continue;
      const s = (sy * p.w + sx) * 4, t = (Y * this.w + X) * 4, a = p.d[s + 3] / 255;
      if (!a) continue;
      for (let c = 0; c < 3; c++) this.d[t + c] = this.d[t + c] * (1 - a) + (flat ? flat[c] : p.d[s + c]) * a;
    }
  }
  save(f: string): void { writeFileSync(f, png(this.w, this.h, this.d)); }
}
/** One picture of a move. */
export function shot(m: GMove, f: number, side: GSide, look: GLook = {}, rim: string | null = undefined as unknown as null): Img & { p: ReturnType<typeof poseAt> } {
  const p = poseAt(m, f, look), prev = m.loop || f >= 1 ? poseAt(m, f - 1, look) : p, past = m.loop || f >= 3 ? poseAt(m, f - 3, look) : poseAt(m, 0, look);
  const d = paintGladiator(p, side, { prev, past, wind: m.loop ? f / m.n : 0, beat: f }, rim === undefined ? '#22d0e0' : rim);
  return { w: d.px.w, h: d.px.h, d: d.px.d, p };
}
export const C = G_CANVAS;
