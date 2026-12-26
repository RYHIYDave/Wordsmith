// The shade a solid throws on the floor, from its own pieces (for stills): every piece laid down along the light onto the floor, as a picture of the same size.
import type { Solid7 } from '../src/art/anew_solid';
import { mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
export function shade(b: Solid7, at: (p: V3) => readonly number[], C: { w: number; h: number }, k = 1, names?: RegExp): Buffer {
  const out = Buffer.alloc(C.w * C.h * 4), nm = b.parts();
  for (const t of b.tris) {
    // (what is under the floor throws none on it)
    if (b.stuffs[t.m].glows || (names && !names.test(nm[t.g])) || t.p.every((q) => (q as V3)[2] < 0)) continue;
    const [A, B, D] = t.p.map((q) => { const p = mul(q as V3, k), z = Math.max(0, p[2]), s = at([p[0], p[1], 0]); return [s[0] + z * 0.62, s[1] - z * 0.24]; }), d = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]);
    if (Math.abs(d) < 1e-6) continue;
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], D[1]))); y <= Math.min(C.h - 1, Math.max(A[1], B[1], D[1])); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], D[0]))); x <= Math.min(C.w - 1, Math.max(A[0], B[0], D[0])); x++) {
      const px = x + 0.5 - A[0], py = y + 0.5 - A[1], u = (px * (D[1] - A[1]) - (D[0] - A[0]) * py) / d, v = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / d;
      if (u >= -0.05 && v >= -0.05 && u + v <= 1.05) out[(y * C.w + x) * 4 + 3] = 255;
    }
  }
  return out;
}
