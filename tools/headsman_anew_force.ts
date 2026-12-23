// THE HEADSMAN PAINTED ANEW: that the body put into his moves moves neither his axe nor his feet: the edge's furthest from today's place, a move at a time.
import { axe2Of } from '../src/art/headsman2';
import { HEADSMAN_2 as M } from '../src/art/headsman2_moves';
import { HA_MOVES } from '../src/art/headsman_anew_moves';
import { momentOf } from '../src/art/new_mobs3';
import { len, sub } from '../src/art/skeleton';
for (const l of ['attack', 'flurry', 'wheel', 'vault', 'dashL', 'dashR']) {
  const old = l === 'attack' ? M.attack : M.more![l], m = HA_MOVES[l];
  let far = 0, at = 0, foot = 0;
  for (let i = 0; i < m.n; i++) {
    const t = i / m.fps, a = momentOf(M, old, t), b = momentOf(M, m.mv, t), d = len(sub(axe2Of(a.s, a.q).edge, axe2Of(b.s, b.q).edge));
    if (d > far) { far = d; at = t; }
    foot = Math.max(foot, len(sub(a.s.toeL, b.s.toeL)), len(sub(a.s.toeR, b.s.toeR)));
  }
  console.log(`${l}: the edge at most ${far.toFixed(1)} from today's (at ${at.toFixed(2)} s), a foot ${foot.toFixed(1)}`);
}
