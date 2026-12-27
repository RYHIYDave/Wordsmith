// Single pictures of the blows, painted, with what they leave on the air, cut close.   npx tsx tools/first/gladiator_peaks.ts <out.png> <move:picture:side,...> [k] [columns] [bare: without the air]
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { airOf } from '../../src/art/first/gladiator_blows';
import { him } from './gladiator_him';
import { Board } from '../heroes6_gladiator_lib';
const [out, list, kk, cc, bare] = process.argv.slice(2), K = Number(kk ?? 4), L = list.split(',').map((x) => x.split(':')), box = [58, 62, 204, 150] as const, cols = Math.min(L.length, Number(cc ?? 2));
const b = new Board(cols * box[2] * K, Math.ceil(L.length / cols) * box[3] * K, [88, 86, 96]);
L.forEach(([mv, f, s], i) => { const x = (i % cols) * box[2] * K, y = Math.floor(i / cols) * box[3] * K, d = him(MOVES[mv], Number(f), s as GfSide); b.lay(d.px as never, x, y, K, undefined, box); if (!bare && MOVES[mv].hit !== undefined) b.lay(airOf(mv, Number(f), s as GfSide, d.z) as never, x, y, K, undefined, box); });
b.save(out);
