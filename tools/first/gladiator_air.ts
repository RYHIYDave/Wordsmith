// The blows with what they leave on the air, him painted: a picture after the other, a row a side (C.w by C.h cut to what is used).
//   npx tsx tools/first/gladiator_air.ts <out.png> <move> <sides> <first> <last> [k]
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { airOf } from '../../src/art/first/gladiator_blows';
import { him } from './gladiator_him';
import { Board } from '../heroes6_gladiator_lib';
const [out, mv, sides, a, z, kk] = process.argv.slice(2), S = sides.split(',') as GfSide[], K = Number(kk ?? 1), box = [30, 34, 260, 200] as const, n = Number(z) - Number(a) + 1;
const b = new Board(n * box[2] * K, S.length * box[3] * K, [88, 86, 96]);
S.forEach((s, j) => { for (let i = 0; i < n; i++) {
  const f = Number(a) + i, d = him(MOVES[mv], f, s), air = MOVES[mv].hit === undefined ? null : airOf(mv, f, s, d.z);
  b.lay(d.px as never, i * box[2] * K, j * box[3] * K, K, undefined, box); if (air) b.lay(air as never, i * box[2] * K, j * box[3] * K, K, undefined, box);
} });
b.save(out);
