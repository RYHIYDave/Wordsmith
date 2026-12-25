// THE WAY OF THE BRAWLER'S STRIKING LIMB through each blow, from all eight sides, in his pictures' own dots from the point under his foot: what tools/page_light_bake.py paints the sheets of light from.
//   node --import tsx tools/brawler_sweeps.ts > <file>.json      {move: {hit, sides: {side: {picture: [[tip x, tip y, root x, root y], ...]}}}}
import { CANVAS, jointsAt } from '../src/art/brawler_moves_anew_look';
import { NEW_MOVES } from '../src/art/brawler_moves_anew';
import { carryAt } from '../src/dev/veteran_moves';
import { MORE_TURN } from '../src/art/sides_more';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
// (as his page has them: tools/brawler_moves_pages.sh; the picture the blow lands in, tip, root, how many pictures back)
const OF: Record<string, [number, string, string, number]> = {
  jab: [12, 'handL', 'elbowL', 1], cross: [14, 'handR', 'elbowR', 2], hook: [15, 'handL', 'shoulderL', 1.8], roundkick: [16, 'toeL', 'kneeL', 2.2], push: [17, 'toeR', 'kneeR', 1.8], elbow: [20, 'elbowR', 'shoulderR', 2],
  uppercut: [15, 'handR', 'shoulderR', 3.4], spinkick: [16, 'toeR', 'kneeR', 1.6], spinkickClose: [16, 'toeR', 'kneeR', 1.6], hammerfist: [23, 'handR', 'shoulderR', 3], big_end: [11, 'handR', 'shoulderR', 3.6],
};
const out: Record<string, unknown> = {};
for (const [move, [hit, tip, root, back]] of Object.entries(OF)) {
  const m = NEW_MOVES[move]; if (!m) { console.error('no', move); continue; }
  const sides: Record<string, Record<number, number[][]>> = {};
  for (const [side, turn] of Object.entries(MORE_TURN as Record<string, number>)) {
    sides[side] = {};
    for (let f = hit - 1; f <= hit + 4; f++) {
      const c = carryAt(m, f), path: number[][] = [];
      for (let k = Math.max(0, f - back); k <= f + 1e-6; k += 0.125) { const j = jointsAt(m, k, turn, [c[0], c[1]]); path.push([j[tip][0] - CANVAS.ax, j[tip][1] - CANVAS.ay, j[root][0] - CANVAS.ax, j[root][1] - CANVAS.ay]); }
      sides[side][f] = path;
    }
  }
  out[move] = { hit, sides };
}
console.log(JSON.stringify(out));
