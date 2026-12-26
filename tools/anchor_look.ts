// A sheet of the Chained One's moves with the anchor, to look at, nothing written into the game: npx esbuild ... && node <x>.mjs <out.png> list:i,i,i;list:... [side,side]
import { writeFileSync } from 'node:fs';
import { paintCo } from '../src/art/chained_anew';
import { MOVES, SPIN, TURNED, BIG, anFrame, nameOf } from '../src/art/anchor_moves';
import { put } from '../src/art/anchor_held';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { viewOf } from '../src/art/skin';
import type { PaintView } from '../src/art/skin';
import { clean } from './chained_anew_clean';
import { encodePng } from './png.mjs';
const [out, what, sides = 'front,side,toward,back'] = process.argv.slice(2), big = new Set<string>();
const seen = (view: string): PaintView => { if (!big.has(view)) { big.add(view); const v = viewOf(view as PaintView); for (const r of v.rows as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] *= BIG; for (const r of v.back as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] /= BIG; } return view as PaintView; };
const C = 330, A = [165, 250], jobs = what.split(';').flatMap((q) => { const [l, is] = q.split(':'); return is.split(',').map((i) => [l, Number(i)] as const); }), S = sides.split(','), W = C * jobs.length, H = C * S.length, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { d[i * 4] = 96; d[i * 4 + 1] = 92; d[i * 4 + 2] = 106; d[i * 4 + 3] = 255; }
for (const [n, [l, i]] of jobs.entries()) { const m = MOVES.find((q) => nameOf(q) === l)!, g = anFrame(m, i); for (const [r, side] of S.entries()) {
  const v = seen(SPIN.includes(l) ? `turn${TURNED[side as 'front'] + 11.25 * i}` : EIGHT_VIEW[side as 'front']), p = paintCo(g, v); clean(p.px);
  const w = viewOf(v), q = g.held ? put(p, w.rows, w.back, g.held) : p;
  for (let y = 0; y < q.px.h; y++) for (let x = 0; x < q.px.w; x++) { const k = (y * q.px.w + x) * 4; if (!q.px.d[k + 3]) continue; const X = n * C + A[0] + x - q.ax, Y = r * C + A[1] + y - q.ay; if (X < n * C || X >= (n + 1) * C || Y < r * C || Y >= (r + 1) * C) continue; const o = (Y * W + X) * 4; for (let c = 0; c < 3; c++) d[o + c] = q.px.d[k + c]; }
} }
writeFileSync(out, encodePng(W, H, d)); console.log(W, H);
