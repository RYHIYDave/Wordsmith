// LOOKING AT HIM WITH A BORROWED WEAPON, bare.   npx tsx tools/first/gladiator_borrowed_see.ts <out.png> <times> <list:side|all:f,f,f> ...      (all: a row a picture, its eight sides)
/** Wider than his own canvas (376 by 288): the chain is out of that by eight dots. */
const C = { w: 480, h: 340, ax: 240, ay: 216 } as const;
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { Board } from '../heroes6_gladiator_lib';
import { borrowed } from './gladiator_borrowed_him';
const [out, kk, ...rest] = process.argv.slice(2), K = Number(kk), SIDES = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'];
type Cell = { d: Uint8ClampedArray; px: unknown };
const rows: Cell[][] = [];
for (const r of rest) { const [m, side, fs] = r.split(':'), F = fs.split(',').map(Number), cell = (f: number, s: string): Cell => { const px = borrowed(m, f, s as GfSide, { canvas: C }).drawn.px; return { d: px.d as never, px }; }; if (side === 'all') for (const f of F) rows.push(SIDES.map((s) => cell(f, s))); else rows.push(F.map((f) => cell(f, side))); }
const box = (d: Uint8ClampedArray): number[] => { let a = C.w, b = 0, c = C.h, e = 0; for (let i = 0; i < C.w * C.h; i++) if (d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); } return [a - 2, c - 2, b - a + 5, e - c + 5]; };
const B = rows.map((r) => r.map((p) => box(p.d))), n = Math.max(...rows.map((r) => r.length)), wide = Array.from({ length: n }, (_, j) => Math.max(...B.map((r) => r[j]?.[2] ?? 0))), high = B.map((r) => Math.max(...r.map((b) => b[3])));
const bd = new Board(wide.reduce((a, b) => a + b, 0) * K, high.reduce((a, b) => a + b, 0) * K, [92, 88, 100]);
let y = 0; rows.forEach((r, i) => { let x = 0; r.forEach((p, j) => { const b = B[i][j]; bd.lay(p.px as never, x * K + Math.floor((wide[j] - b[2]) / 2) * K, y + (high[i] - b[3]) * K, K, undefined, b as never); x += wide[j]; }); y += high[i] * K; });
bd.save(out); console.log(out, bd.w, bd.h);
