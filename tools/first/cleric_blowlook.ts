// HER BLOWS PAINTED.   npx tsx tools/first/cleric_blowlook.ts <out.png> <times> <move:side:frames> ...      BG=light|red   BARE=1: nothing flies   FLAT=1: black shapes   W, H, DX, DY: a cell and her place in it
import { CF_CANVAS } from '../../src/art/first/cleric';
import { MOVES, STAND, blowFrame } from '../../src/art/first/cleric_drape';
import { sheet } from './cleric_poses';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
const [out, k, ...rows] = process.argv.slice(2), E = process.env, W = Number(E.W ?? 300), H = Number(E.H ?? 230), DX = Number(E.DX ?? W / 2), DY = Number(E.DY ?? 80), BG = E.BG === 'light' ? [168, 158, 142] : E.BG === 'red' ? [104, 40, 44] : E.FLAT ? [206, 202, 194] : [58, 55, 74], C = CF_CANVAS;
const t0 = Date.now();
sheet(out, Number(k), rows.map((r) => {
  const [m, sd, fs] = r.split(':'), l = fs.includes('-') ? (([a, b]): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i))(fs.split('-').map(Number)) : fs.split(',').map(Number);
  return l.map((fr) => {
    const p = blowFrame(m === 'stand' ? STAND : MOVES[m], fr, sd as 'side', { bare: !!E.BARE || !!E.FLAT }).px.d, d = new Uint8Array(W * H * 3);
    for (let i = 0; i < C.w * C.h; i++) { const x = i % C.w, y = (i / C.w) | 0; if (p[i * 4 + 3] && (x < 2 || y < 2 || x > C.w - 3 || y > C.h - 3)) { console.log(`CUT OFF BY ITS CANVAS: ${m} ${sd} ${fr} at ${x} ${y}`); break; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - DX + C.ax, Y = y - (H - DY) + C.ay, j = (Y * C.w + X) * 4, a = X >= 0 && Y >= 0 && X < C.w && Y < C.h ? p[j + 3] / 255 : 0; for (let e = 0; e < 3; e++) d[(y * W + x) * 3 + e] = E.FLAT ? (a > 0.5 ? [16, 14, 30][e] : BG[e]) : Math.round(BG[e] * (1 - a) + (a ? p[j + e] * a : 0)); }
    return d;
  });
}), W, H);
console.log(`${Date.now() - t0} ms`);
