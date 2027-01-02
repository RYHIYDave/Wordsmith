// THE FURTHEST PICTURES OF A BLOW FROM ALL EIGHT SIDES, four times enlarged, side by side: folded, struck, past it, at rest.   npx tsx tools/first/gladiator_eight_sides.ts <out.png> <chain|two_chain> <picture,picture,..> [times]
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import { Board } from '../heroes6_gladiator_lib';
import { crowdHim } from './gladiator_him';
const [out, mv, list, times = '4'] = process.argv.slice(2), K = Number(times), SIDES = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'], rows = list.split(',').map(Number);
const all = rows.map((f) => SIDES.map((s) => crowdHim(mv, f, s as never).px)), box = (d: Uint8ClampedArray): number[] => { let a = 1e9, b = 0, c = 1e9, e = 0; for (let i = 0; i < C.w * C.h; i++) if (d[i * 4 + 3]) { const x = i % C.w, y = Math.floor(i / C.w); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); } return [a - 2, c - 2, b - a + 5, e - c + 5]; };
const B = all.map((r) => r.map((p) => box(p.d))), wide = SIDES.map((_, j) => Math.max(...B.map((r) => r[j][2]))), high = B.map((r) => Math.max(...r.map((b) => b[3]))), bd = new Board(wide.reduce((a, b) => a + b, 0) * K, high.reduce((a, b) => a + b, 0) * K, [92, 88, 100]);
let y = 0; all.forEach((r, i) => { let x = 0; r.forEach((p, j) => { const b = B[i][j]; bd.lay(p as never, x * K + Math.floor((wide[j] - b[2]) / 2) * K, y + (high[i] - b[3]) * K, K, undefined, b as never); x += wide[j]; }); y += high[i] * K; });
bd.save(out); console.log(bd.w, bd.h);
