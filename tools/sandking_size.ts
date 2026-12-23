// WHAT HE WOULD WEIGH BAKED: every sixth frame of each move from two sides, cut to what is painted, as 8-bit PNGs' data and as raw RGBA
// in memory.   npx tsx tools/sandking_size.ts <move> ...
import { deflateSync } from 'node:zlib';
import { paintSandking } from '../src/art/sandking';
import { SK_MOVES } from '../src/art/sandking_moves';
const can = { w: 1500, h: 1000, ax: 750, ay: 560 };
const deflated = (d: Uint8ClampedArray | Uint8Array): [number, number, number, number] => {
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < can.h; y++) for (let x = 0; x < can.w; x++) if (d[(y * can.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return [0, 0, 0, 0];
  const w = x1 - x0 + 1, h = y1 - y0 + 1, pal = new Map<number, number>(), rows = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * can.w + x + x0) * 4, c = d[i + 3] ? (d[i] << 16) | (d[i + 1] << 8) | d[i + 2] : -1; let q = pal.get(c); if (q === undefined) pal.set(c, (q = pal.size)); rows[y * (w + 1) + 1 + x] = q; }
  return [w, h, deflateSync(rows, { level: 6 }).length, pal.size];
};
for (const name of process.argv.slice(2)) {
  const m = SK_MOVES[name as keyof typeof SK_MOVES];
  let n = 0, colours = 0;
  const T = [[0, 0, 0, 0], [0, 0, 0, 0]]; // (as painted; him alone, without his thrown sand): raw, disk, widest, highest
  for (const side of ['front', 'side'] as const) for (let f = 0; f < m.frames; f += 6) {
    n++;
    const P = m.pose(f);
    [P, { ...P, spray: [], curtain: [], heap: [], pour: 0 }].forEach((Q, i) => { const [w, h, z, c] = deflated(paintSandking(Q, side, can, m.who ? m.who(f) : true).px.d); T[i][0] += w * h * 4; T[i][1] += z; T[i][2] = Math.max(T[i][2], w); T[i][3] = Math.max(T[i][3], h); colours = Math.max(colours, c); });
  }
  const k = (m.frames * 8) / n / 1e6;
  console.log(JSON.stringify({ name, frames: m.frames, colours, asPainted: { widest: `${T[0][2]}x${T[0][3]}`, disk: Math.round(T[0][1] * k), raw: Math.round(T[0][0] * k) }, alone: { widest: `${T[1][2]}x${T[1][3]}`, disk: Math.round(T[1][1] * k), raw: Math.round(T[1][0] * k) } }));
}
