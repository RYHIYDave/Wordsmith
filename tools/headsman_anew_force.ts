// THE HEADSMAN PAINTED ANEW: 1. his two great blows for the force card (docs/art/ATTACK_STANDARD.md), from the sculpt's own points:
//   npx tsx tools/headsman_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
// 2. printed: that the body put into his moves moves neither his axe nor his feet: the edge's furthest from today's place, a move at a time.
import { mkdirSync, writeFileSync } from 'node:fs';
import { H2_VAULT } from '../src/art/headsman2_moves';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { axe2Of } from '../src/art/headsman2';
import { HEADSMAN_2 as M } from '../src/art/headsman2_moves';
import { HA_MOVES, poseOf } from '../src/art/headsman_anew_moves';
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

const out = process.argv[2];
if (out) {
  mkdirSync(out, { recursive: true });
  const high = { '': poseOf('idle', 0).s.head[2] + 7, _today: momentOf(M, HA_MOVES.idle.mv, 0).s.head[2] + 7 };
  for (const [name, list, from, hit, end, view, move] of [
    ['lunge', 'attack', 0, 18, 44, 'turn-45', 'the Headsman’s lunge: the axe round low across you'],
    ['vault', 'vault', 0, Math.round(H2_VAULT.hit * 30), 74, 'turn45', 'the Headsman’s vault: down out of the air'],
  ] as const) {
    const xy = (p: V3): number[] => { const q = project(p, view as never); return [+q[0].toFixed(2), +q[1].toFixed(2)]; };
    for (const [tag, mv] of [['', HA_MOVES[list].mv], ['_today', list === 'attack' ? M.attack : M.more![list]]] as const) {
      const fr = Array.from({ length: end - from + 1 }, (_, i) => { const t = (from + i) / 30, m = tag ? momentOf(M, mv, t) : poseOf(list, t); return { m, a: axe2Of(m.s, m.q) }; }), at = fr[hit - from];
      writeFileSync(`${out}/${name}${tag}.json`, JSON.stringify({ move: move + (tag ? ' (today)' : ''), class: 'BOSS', made: 'mend', replaces: {}, view, points: 'from the sculpt: tools/headsman_anew_force.ts', H: +high[tag].toFixed(2), struckH: 58, gameHitFrame: hit - from,
        beats: { start: 0, contact: hit - from, end: end - from }, endsOn: list === 'vault' ? 'buried' : 'through', target: xy(list === 'vault' ? [at.a.edge[0], at.a.edge[1], 0] : at.a.edge), weapon: fr.map((g) => xy(g.a.edge)), chest: fr.map((g) => xy(g.m.s.neck)) }));
    }
  }
}
