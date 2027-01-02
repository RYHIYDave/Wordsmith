// THE AXE GRINDER'S FURTHEST PICTURES FROM ALL EIGHT SIDES:  npx tsx tools/axe_grinder_sheet.ts <out.png> <times> [move:picture,...]      (FLAT=1: the outline in one dark tone)
// A row for each picture, a column for each side: front, toward, frontL, sideL, backL, away, back, side (he turns once round).
import { writeFileSync } from 'node:fs';
import { paintAg } from '../src/art/axe_grinder';
import { AG_ROOM, MOVES } from '../src/art/axe_grinder_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, k0, list = 'hew:37,hew:39,roll:26,roll:32,roll:121,sparks:45,walk:4,fall:60'] = process.argv.slice(2), K = Number(k0), C = AG_ROOM, SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const, M = 5;
interface Cell { d: Uint8ClampedArray; x0: number; x1: number; y0: number; y1: number }
const rows = list.split(',').map((w) => { const [m, f] = w.split(':'), q = MOVES[m].pose(Number(f)); return SIDES.map((s): Cell => {
  const d = paintAg(q, EIGHT_VIEW[s], C).px.d as Uint8ClampedArray, c = { d, x0: C.w, x1: 0, y0: C.h, y1: 0 };
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (d[(y * C.w + x) * 4 + 3]) { c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); }
  return c;
}); });
const wide = SIDES.map((_, i) => Math.max(...rows.map((r) => r[i].x1 - r[i].x0 + 1)) + 2 * M), high = rows.map((r) => Math.max(...r.map((c) => c.y1 - c.y0 + 1)) + 2 * M), W = wide.reduce((a, b) => a + b, 0), H = high.reduce((a, b) => a + b, 0), o = Buffer.alloc(W * K * H * K * 4, 255);
const small = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) small.set([194, 189, 180], (y * W + x) * 3);
let Y = 0;
rows.forEach((r, j) => { let X = 0; r.forEach((c, i) => {
  const ox = X + Math.floor((wide[i] - (c.x1 - c.x0 + 1)) / 2), oy = Y + high[j] - M - (c.y1 - c.y0 + 1);
  for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) { const n = (y * C.w + x) * 4, a = c.d[n + 3] / 255, t = ((oy + y - c.y0) * W + ox + x - c.x0) * 3; if (a) for (let b = 0; b < 3; b++) small[t + b] = process.env.FLAT ? 30 : c.d[n + b] * a + small[t + b] * (1 - a); }
  X += wide[i];
}); Y += high[j]; });
for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const t = (Math.floor(y / K) * W + Math.floor(x / K)) * 3, n = (y * W * K + x) * 4; o[n] = small[t]; o[n + 1] = small[t + 1]; o[n + 2] = small[t + 2]; }
writeFileSync(out, encodePng(W * K, H * K, o)); console.log(W * K, H * K);
