// LOOKING AT HIS POSES, painted, bare of effects: a row each, its pictures cut to one box.   npx tsx tools/first/gladiator_see.ts <out.png> <times> <move:side:f,f,f> ...   (black: as flat black shapes)
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { him } from './gladiator_him';
import { Board } from '../heroes6_gladiator_lib';
const [out, kk, ...rest] = process.argv.slice(2), black = rest.includes('black'), rows = rest.filter((r) => r !== 'black').map((r) => r.split(':')), K = Number(kk);
const all = rows.map(([m, s, f]) => f.split(',').map((i) => him(MOVES[m], Number(i), s as GfSide).px)), W = Math.max(...all.map((r) => r.length));
let x0 = 1e9, x1 = 0; const ys = all.map((r) => { let a = 1e9, b = 0; for (const p of r) for (let i = 0; i < C.w * C.h; i++) if (p.d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); a = Math.min(a, y); b = Math.max(b, y); } return [a - 2, b + 3]; });
const bw = x1 - x0 + 4, b = new Board(W * bw * K, ys.reduce((q, [a, z]) => q + z - a, 0) * K, [92, 88, 100]);
let y = 0;
all.forEach((r, j) => { const [a, z] = ys[j]; r.forEach((p, i) => { if (black) for (let q = 0; q < C.w * C.h; q++) if (p.d[q * 4 + 3]) { p.d[q * 4] = 14; p.d[q * 4 + 1] = 10; p.d[q * 4 + 2] = 24; } b.lay(p as never, i * bw * K, y, K, undefined, [x0 - 1, a, bw, z - a] as never); }); y += (z - a) * K; });
b.save(out);
console.log(W * bw * K, y, rows.map((r) => `${r[0]}:${r[1]}`).join(' '));
