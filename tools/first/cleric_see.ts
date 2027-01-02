// LOOKING AT HER MOVES.   npx tsx tools/first/cleric_see.ts <out.png> <times> <move:side:pictures> ...     W, H, DX, DY: a cell and her place in it   BARE=1 nothing over her   FLAT=1 black shapes   IRON=star
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
import fs from 'node:fs';
import { CF_CANVAS as C } from '../../src/art/first/cleric';
import type { CfSide, Iron } from '../../src/art/first/cleric';
import { frame, seen } from '../../src/art/first/cleric_frames';
const [out, k0, ...rows] = process.argv.slice(2), E = process.env, K = Number(k0), W = Number(E.W ?? 190), H = Number(E.H ?? 150), DX = Math.floor(Number(E.DX ?? W / 2)), DY = Number(E.DY ?? 50), BG = E.FLAT ? [206, 202, 194] : [88, 86, 96];
const cells = rows.map((r) => { const [m, sd, fs_] = r.split(':'); return fs_.split(',').flatMap((v) => (v.includes('-') ? ((a) => Array.from({ length: a[1] - a[0] + 1 }, (_, i) => a[0] + i))(v.split('-').map(Number)) : [Number(v)])).map((i) => {
  const o = { iron: E.IRON as Iron | undefined }, d = E.BARE || E.FLAT ? frame(m, i, sd as CfSide, o).px.d : seen(m, i, sd as CfSide, o); return (x: number, y: number): number[] => { const X = x - DX + C.ax, Y = y - (H - DY) + C.ay, j = (Y * C.w + X) * 4, a = X >= 0 && Y >= 0 && X < C.w && Y < C.h ? d[j + 3] / 255 : 0; return [0, 1, 2].map((e) => (E.FLAT ? (a > 0.5 ? [16, 14, 30][e] : BG[e]) : Math.round(BG[e] * (1 - a) + (a ? d[j + e] * a : 0)))); };
}); });
const cols = Math.max(...cells.map((c) => c.length)), w = cols * W * K, h = cells.length * H * K, b = Buffer.alloc(w * h * 4, 255);
cells.forEach((row, r) => row.forEach((at, c) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = x === 0 || y === 0 ? [120, 118, 130] : at(x, y); for (let yy = 0; yy < K; yy++) for (let xx = 0; xx < K; xx++) { const j = (((r * H + y) * K + yy) * w + (c * W + x) * K + xx) * 4; b[j] = q[0]; b[j + 1] = q[1]; b[j + 2] = q[2]; } } }));
fs.writeFileSync(out, encodePng(w, h, b)); console.log(out, w, h);
