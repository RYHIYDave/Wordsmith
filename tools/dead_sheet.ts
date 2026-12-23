// THE PRISON'S DEAD: pictures to look at while they are drawn. node --import tsx tools/dead_sheet.ts <out.png> <what> [zoom]
import fs from 'node:fs';
import { PALETTE, paint } from '../src/art/dead_solid';
import type { Picture } from '../src/art/dead_solid';
import { encodePng } from './png.mjs';
export class Sheet {
  d: Buffer;
  constructor(readonly w: number, readonly h: number, bg = '#2a2636') { this.d = Buffer.alloc(w * h * 4); this.box(0, 0, w, h, bg); }
  box(x: number, y: number, w: number, h: number, c: string): void {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) { const q = (j * this.w + i) * 4; this.d[q] = r; this.d[q + 1] = g; this.d[q + 2] = b; this.d[q + 3] = 255; }
  }
  put(p: Picture, x: number, y: number, z: number): void {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
      const v = p.d[j * p.w + i];
      if (!v) continue;
      const c = PALETTE[v];
      for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) {
        const X = x + (p.x + i) * z + a, Y = y + (p.y + j) * z + b;
        if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
        const q = (Y * this.w + X) * 4, k = c[3] / 255;
        for (let n = 0; n < 3; n++) this.d[q + n] = Math.round(this.d[q + n] * (1 - k) + c[n] * k);
      }
    }
  }
  save(f: string): void { fs.writeFileSync(f, encodePng(this.w, this.h, this.d)); }
}
if (process.argv[1].endsWith('dead_sheet.ts')) {
  const { figure, STAND, ASTAND } = await import('../src/art/dead_bones');
  const [out, what] = process.argv.slice(2);
  const z = Number(process.argv[4] ?? 5);
  const S = new Sheet(z * 50 * 4 + (what === 'looks' ? 0 : 0), z * 76 * 2);
  (['skeleton', 'archer'] as const).forEach((who, r) => { for (let i = 0; i < 4; i++) S.put(paint(figure(who === 'archer' ? ASTAND : STAND, { who, n: (what === 'looks' ? Math.min(i, 2) : 0) as 0 }), what === 'looks' ? 0 : i), z * (25 + 50 * i), z * (66 + 76 * r), z); });
  S.save(out);
}
