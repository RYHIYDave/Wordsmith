// THE FORCE OF THE CHAINED ONE'S TWO GREAT BLOWS PAINTED ANEW (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   node --import tsx tools/chained_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Free } from '../src/art/chained_anew';
import { caMove, stood, worked } from '../src/art/chained_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import { lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2], LET = 69, H0 = 79 / 30, PULLS = [[H0, H0 + 0.18], [H0 + 0.38, H0 + 0.56], [H0 + 0.56, H0 + 0.76], [H0 + 0.76, H0 + 0.98]], LAND: V3 = [4.5 * TILE3, 0, 13];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
for (const [name, free, list, from, hit, end, move] of [
  ['rails', 0, 'attack', 58, 88, 108, "the Chained One's finisher: two rails of chain"], ['rail', 2, 'attack', 58, 88, 108, "the Chained One's finisher, free: one rail"], ['ball', 0, 'ball', 36, 74, 134, "the Chained One's ball whipped down"],
] as const) {
  const m = caMove(free as Free, list), H = worked(free as Free, list), fr = Array.from({ length: end - from + 1 }, (_, i) => stood(m, (from + i) / 30)), rest = stood(caMove(free as Free, 'idle'), 0);
  // (the rail's weapon is the end of his chain, its mark where in the lane it comes down; the ball's the ball: let go at LET, in the floor 4.5 tiles off at 74)
  const weapon = fr.map((s, i) => { const t = (from + i) / 30; if (list === 'ball') { const g = lerp3(m.ball!(LET / 30 - 1e-5, stood(m, LET / 30 - 1e-5)) as V3, LAND, Math.min(1, Math.max(0, (from + i - LET) / (hit - LET)))); return t > PULLS[0][0] ? xy([(4.5 - 3.4 * PULLS.reduce((q, [a, b]) => q + Math.min(1, Math.max(0, (t - a) / (b - a))) / 4, 0)) * TILE3, 0, 13]) : xy(from + i <= LET ? m.ball!(Math.min(t, LET / 30 - 1e-5), s) as V3 : g); } const r = H[Math.round(t * 120)].ropes.R as V3[]; return xy(r[r.length - 1]); });
  const target = xy(list === 'ball' ? LAND : [5.2 * TILE3, 0, 0]);
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/chained_anew_force.ts', H: +(rest.head[2] + 18).toFixed(2), struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: 'buried', target, weapon, chest: fr.map((s) => xy(s.neck)) }));
}
