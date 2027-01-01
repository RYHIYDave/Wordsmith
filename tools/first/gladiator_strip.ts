// A move picture by picture, bare or black: a row a side.   npx tsx tools/first/gladiator_strip.ts <out.png> <move> <sides,with,commas> <first> <last> [black] [k]
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { GF_BODY as BUILD } from '../../src/art/first/gladiator_bones';
import { bare } from './gladiator_bare';
import { Board } from '../heroes6_gladiator_lib';
const [out, mv, sides, a, z, black, kk] = process.argv.slice(2), S = sides.split(','), C = { w: 240, h: 170, ax: 100, ay: 126 }, K = Number(kk ?? 1), n = Number(z) - Number(a) + 1, m = MOVES[mv], cols = Math.min(n, 8), rows = Math.ceil(n / cols);
const b = new Board(cols * C.w * K, rows * S.length * C.h * K, [150, 146, 160]);
for (let f = Number(a), i = 0; f <= Number(z); f++, i++) S.forEach((s, j) => b.lay(bare(poseAt(m, f), BUILD, s, { ...C, ...(black === 'black' ? { black: [12, 10, 20] as const } : {}) }), (i % cols) * C.w * K, (Math.floor(i / cols) * S.length + j) * C.h * K, K));
b.save(out);
