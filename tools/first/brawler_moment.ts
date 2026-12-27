// THE BRAWLER'S GREAT MOMENT AS A FLAT BLACK SHAPE, in three versions (the last blow of his chain, the fist on the mark), and as clay beside it.
//   npx tsx tools/first/brawler_moment.ts <out.png> [times]
import { BARE_CANVAS as C, paintBare } from '../../src/art/first/brawler_bare';
import { Poser, STAND_IN } from '../../src/art/first/brawler_pose';
import type { P } from '../../src/art/first/brawler_pose';
import { sheet } from './brawler_kit';
import type { Cell } from './brawler_kit';

const S = new Poser(STAND_IN, { pz: -9, yaw: -22, twist: -8, bend: 14, pitch: 6, hunch: 10, faceTurn: -4, faceUp: 0 });
const base = S.pose({ ...S.L(13, 2, 0, 0, 10, 20), ...S.R(-14, -3, 0, 22, -44, -34) }, { L: [15, 1, 1], R: [10, 2, -1], chest: true });
const A = S.pose({ px: 27, pz: -15, yaw: 40, twist: 40, pitch: 30, bend: 26, side: -6, roll: 4, hunch: 12, faceTurn: 6, faceUp: 4, ...S.L(33, 1, 0, 0, 12, 14), ...S.R(-20, -4, 24, 70, -10, -20, -40) }, { R: [80, 4, 40], eR: [0, -1, 0.7], L: [-10, 10, 2], eL: [-1, 0.6, 0.4], chest: 'L' });
const B = S.pose({ px: 16, pz: -13, yaw: 58, twist: 42, pitch: 8, bend: 12, side: 14, roll: 8, hunch: 8, faceTurn: 0, faceUp: 0, ...S.L(20, 3, 0, 0, 40, 40), ...S.R(-22, -12, 16, 60, 30, 0, -30) }, { R: [54, 12, 46], eR: [-0.2, -1, 0.3], L: [-12, 14, 4], eL: [-1, 0.6, 0.5], chest: 'L' });
const F = S.pose({ px: 24, pz: 7, yaw: 34, twist: 40, pitch: 38, bend: 8, side: -4, hunch: 6, faceTurn: 2, faceUp: 6, ...S.L(8, 1, 21, 50, 10, 10, 30), ...S.R(-30, -4, 30, 80, -6, -10, -60) }, { R: [82, 2, 52], eR: [0, -1, -0.4], L: [-6, 12, -4], eL: [-1, 0.6, 0.2], chest: 'L' });

const [out, times = '3'] = process.argv.slice(2), rows: Cell[][] = [];
for (const [q, big] of [[base, 1], [A, 1.3], [B, 1.3], [F, 1.3]] as [P, number][]) {
  const s = S.solve(q);
  const cell = (spin: number, black: boolean): Cell => ({ px: paintBare(S.b, s, spin, { black, fistR: big, palmR: q === base ? undefined : [0, 0.3, -1] }).drawn.px, ax: C.ax, ay: C.ay });
  rows.push([...[0, -45, -90, 45, 135].map((x) => cell(x, true)), cell(0, false), cell(-45, false)]);
}
sheet(out, rows, Number(times), [-75, -95, 85, 45]);
