// Single pictures from all eight sides, bare or black.   npx tsx tools/first/gladiator_sides.ts <out.png> <move:picture,move:picture> [black] [k] [sides]
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { GF_BODY } from '../../src/art/first/gladiator_bones';
import { TURN, bare } from './gladiator_bare';
import { Board } from '../heroes6_gladiator_lib';
const [out, list, black, kk, only] = process.argv.slice(2), S = only ? only.split(',') : Object.keys(TURN), C = { w: 220, h: 170, ax: 110, ay: 116 }, K = Number(kk ?? 1), L = list.split(',').map((x) => x.split(':'));
const b = new Board(S.length * C.w * K, L.length * C.h * K, [150, 146, 160]);
L.forEach(([mv, f], j) => S.forEach((s, i) => b.lay(bare(poseAt(MOVES[mv], Number(f)), GF_BODY, s, { ...C, ...(black === 'black' ? { black: [12, 10, 20] as const } : {}) }), i * C.w * K, j * C.h * K, K)));
b.save(out);
