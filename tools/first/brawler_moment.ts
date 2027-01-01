// THE BRAWLER'S GREAT MOMENT AS A FLAT BLACK SHAPE, in three versions (the last blow of his chain, the fist on the mark), clay beside it. KEPT: the middle one, the haymaker
// that comes right round, his whole body behind it: the clearest of the three from the diagonals and from the side. (Straight toward the eye and straight away from it none of the three is clear as a black shape.)
//   npx tsx tools/first/brawler_moment.ts <out.png> [times]
import { BARE_CANVAS as C, paintBare } from '../../src/art/first/brawler_bare';
import { BLOWS, at } from '../../src/art/first/brawler_moves';
import { L, R, bonesOf, pose } from '../../src/art/first/brawler_pose';
import { posed } from '../../src/art/first/brawler_bones';
import { sheet } from './brawler_kit';
const over = bonesOf(pose({ px: 22, pz: -17, yaw: -20, twist: -20, pitch: 40, bend: 40, hunch: 16, faceUp: 0, ...L(-14, 10, 26, 80, 0, 0, -40), ...R(30, -9, 0, 0, -6, -8), lRoll: 60, lBig: 1.4 }, { L: [58, 2, 16], eL: [0.2, 0.4, 1], R: [-12, -16, 6], eR: [-1, -0.4, 0], chest: 'R' }));
const fly = bonesOf(pose({ px: 14, pz: 8, yaw: -34, twist: -40, pitch: 40, bend: 8, hunch: 6, faceUp: 8, ...L(-34, 10, 34, 80, 0, 0, -60), ...R(12, -8, 24, 40, 0, 0, 30), lRoll: 90, lBig: 1.4 }, { L: [88, 0, 52], eL: [0, 0.8, -0.6], R: [1, -6, -11], eR: [-1, -0.5, 0], chest: 'R' }));
const hay = at(BLOWS.punch3, 15);
const rows = [over, null, fly].map((q) => { const p = q ? { q, s: posed(q) } : hay; return [...[0, -45, -90, 45, 135].map((a) => [a, true] as const), [0, false] as const].map(([a, black]) => ({ px: paintBare(p.s, p.q, a, { black }).drawn.px, ax: C.ax, ay: C.ay })); });
sheet(process.argv[2], rows, Number(process.argv[3] ?? 3), [-80, -95, 95, 45], [196, 190, 184]);
