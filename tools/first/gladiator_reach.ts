// HOW FAR HIS BLOWS REACH AS THEY ARE DRAWN, tiles from the middle of him on the floor: the furthest of what strikes, in the pictures round the blow.   npx tsx tools/first/gladiator_reach.ts
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { add, mul } from '../../src/art/skeleton';
for (const [n, m] of Object.entries(MOVES)) {
  if (m.hit === undefined) continue;
  const at = Array.from({ length: m.n * 4 + 1 }, (_, i) => i / 4).filter((f) => n.includes('hold') ? f >= 5 && f <= 38 : Math.abs(f - (m.hit as number)) <= 2);
  let far = 0, ahead = -9;
  for (const f of at) { const p = poseAt(m, f), pts = p.swords.map((w) => w.tip); if (n === 'tap3' && p.shield) pts.splice(0, 9, add(p.shield.c, mul(p.shield.n, 3))); for (const q of pts) { far = Math.max(far, Math.hypot(q[0], q[1]) / 39.19); ahead = Math.max(ahead, q[0] / 39.19); } }
  const p = poseAt(m, m.hit), x = (n === 'tap3' && p.shield ? p.shield.c : p.swords[0].tip)[0] / 39.19;
  console.log(n.padEnd(10), 'at the hit, ahead', x.toFixed(2), ' furthest ahead', ahead.toFixed(2), ' furthest any way', far.toFixed(2));
}
