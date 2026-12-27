// HOW FAR HIS FEET CARRY HIM in one round of a run, tiles (tools/first/bake.ts `stride`): how fast the foot that is on the floor goes back under him.   npx tsx tools/first/warrior_stride.ts
import { WF_MOVES, skeletonAt } from '../../src/art/warrior_first_moves';
for (const id of ['run', 'townrun'] as const) {
  const m = WF_MOVES[id], v: number[] = [];
  for (let f = 0; f < m.n; f += 0.25) {
    const a = skeletonAt(m, f, m.fps), b = skeletonAt(m, f + 0.25, m.fps);
    for (const k of ['toeL', 'toeR'] as const) if (a[k][2] < 1.6 && b[k][2] < 1.6 && b[k][0] < a[k][0]) v.push((a[k][0] - b[k][0]) / 0.25);
  }
  v.sort((p, q) => p - q);
  const mid = v[Math.floor(v.length / 2)] ?? 0;
  console.log(`${id}: the foot on the floor goes back ${mid.toFixed(2)} dots a picture (${v.length} moments): ${((mid * m.n) / 39.19).toFixed(2)} tiles a round`);
}
