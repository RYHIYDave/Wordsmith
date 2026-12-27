// The blows with what they leave on the air, him in bare masses (or painted, once his painter is there): pictures from the landing on, a row a side.
//   npx tsx tools/first/gladiator_air.ts <out.png> <move> <sides> <first> <last> [k]
import { GF_CANVAS as C, GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { airOf } from '../../src/art/first/gladiator_blows';
import { camera, paint } from '../../src/art/first/gladiator_paint';
import { rough } from './gladiator_shapes';
import { Board } from '../heroes6_gladiator_lib';
const [out, mv, sides, a, z, kk] = process.argv.slice(2), S = sides.split(',') as GfSide[], K = Number(kk ?? 1), box = [30, 34, 260, 200] as const, n = Number(z) - Number(a) + 1;
const b = new Board(n * box[2] * K, S.length * box[3] * K, [74, 68, 92]);
S.forEach((s, j) => { for (let i = 0; i < n; i++) {
  const f = Number(a) + i, d = paint(rough(poseAt(MOVES[mv], f)), camera(GF_SIDES[s], C.ax, C.ay, C.w, C.h), { rim: '#22d0e0' }), air = airOf(mv, f, s, d.z);
  b.lay(d.px as never, i * box[2] * K, j * box[3] * K, K, undefined, box); b.lay(air as never, i * box[2] * K, j * box[3] * K, K, undefined, box);
} });
b.save(out);
