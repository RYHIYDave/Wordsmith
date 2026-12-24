// THE GIANT AMALGAMATION, LOOKED AT:  npx tsx tools/amalgam_giant_peek.ts <out.png> <pose,pose> <views|all> [flat]   (a sheet, one dot to a dot, a hero's height beside)
import { writeFileSync } from 'node:fs';
import * as G from '../src/art/amalgam_giant';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , out, poses, views, flat] = process.argv;
const ROUND = ['toward', 'front', 'side', 'away', 'back', 'backL', 'sideL', 'frontL'] as const;
const vs = (views === 'all' ? ROUND : views.split(',')) as (typeof ROUND)[number][];
const cut: { d: Uint8ClampedArray; x: number; y: number; w: number; h: number }[][] = [];
const C = G.AG_CANVAS;
for (const p of poses.split(',')) cut.push(vs.map((v) => {
  const t0 = Date.now(), short: string[] = [];
  (globalThis as { __agShort?: string[] }).__agShort = short;
  const d = G.paintAg((G as unknown as Record<string, G.AgPose>)[p], EIGHT_VIEW[v], !!flat).px;
  let x0 = C.w, y0 = C.h, x1 = 0, y1 = 0;
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (d.d[(y * C.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  console.log(p, v, `${x1 - x0 + 1}x${y1 - y0 + 1} above the floor point ${C.ay - y0}`, short.join(' '), `${Date.now() - t0} ms`, x0 === 0 || y0 === 0 || x1 === C.w - 1 ? 'CUT' : '');
  return { d: d.d, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}));
const gap = 14, W = Math.max(...cut.map((r) => r.reduce((n, c) => n + c.w + gap, gap))), hs = cut.map((r) => Math.max(...r.map((c) => C.ay - c.y)) + Math.max(...r.map((c) => c.y + c.h - C.ay)) + 16);
const H = hs.reduce((a, b) => a + b, 0), o = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) o.set(flat ? [200, 200, 205, 255] : [42, 41, 52, 255], i * 4);
let Y = 0;
cut.forEach((r, n) => {
  const up = Math.max(...r.map((c) => C.ay - c.y)) + 8;
  let X = gap;
  for (const c of r) {
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((y + c.y) * C.w + x + c.x) * 4; if (c.d[i + 3]) o.set(flat ? [30, 26, 50, 255] : c.d.subarray(i, i + 4), ((Y + up + y + c.y - C.ay) * W + X + x) * 4); }
    X += c.w + gap;
  }
  Y += hs[n];
});
writeFileSync(out, encodePng(W, H, o));
