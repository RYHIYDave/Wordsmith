// THE KING'S KNIGHT'S LOW SWEEP: where its blade really is, from the sculpt: a line a frame: the frame, the way round him to the point (degrees, his left more than nothing),
// how far out the point and the crosspiece are (tiles), how high the point is over the floor. godot/scripts/act3/kknight.gd SWEEP has its numbers.
//   node --import tsx tools/knight_sweep_reach.ts
import { BODY, PLANK, tipOf } from '../src/art/palace_soldiers';
import { soldierLists } from '../src/art/palace_soldiers_moves';
import { TILE3 } from '../src/art/desert_kit';
const c = soldierLists('knight').sweep, s = BODY.knight.size / TILE3;
for (let f = 28; f <= 42; f++) {
  const p = c.pose(f), t = tipOf('knight', p, PLANK.tip), g = tipOf('knight', p, 8);
  const way = (v: readonly number[]): string => ((Math.atan2(v[1], v[0]) * 180) / Math.PI).toFixed(0);
  console.log(f, 'way', way(t), 'point', (Math.hypot(t[0], t[1]) * s).toFixed(2), 'cross', way(g), (Math.hypot(g[0], g[1]) * s).toFixed(2), 'up', (t[2] * s).toFixed(2), 'at', (t[0] * s).toFixed(2), (t[1] * s).toFixed(2));
}
