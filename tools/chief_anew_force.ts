// THE FORCE OF THE CHIEFTAIN'S TWO GREATEST BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side:
//   npx tsx tools/chief_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json       (`old`: today's, by the same points)
import { mkdirSync, writeFileSync } from 'node:fs';
import { clubAt, flipped, rigOf } from '../src/art/chief_anew';
import { CA_MOVES, poseOf } from '../src/art/chief_anew_moves';
import { chiefCarry, chiefClubHead, chiefRedrawn } from '../src/art/f9_bosses_moves';
import { CK } from '../src/art/f9_bosses_sculpt';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2], old = process.argv.includes('old');
mkdirSync(out, { recursive: true });
const spun = (p: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]]; };
const xy = (p: V3, turn: number, go: number): number[] => { const s = spun(p, turn), q = project([(s[0] + go) * CK, s[1] * CK, s[2] * CK], 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
for (const [name, list, from, hit, end] of [['swipe', 'attack', 0, 15, 30], ['swipe2', 'swipe2', 0, 15, 30], ['slam', 'slam', 0, 31, 50]] as const) {
  const m = CA_MOVES[list], w: number[][] = [], c: number[][] = [];
  for (let i = from; i <= end; i++) {
    const t = i / m.fps, go = m.carry(t);
    if (old) {
      const p = chiefRedrawn(name, t), a = (p.lean * Math.PI) / 180;
      w.push(xy(chiefClubHead(p), p.turn ?? 0, go));
      c.push(xy([p.hip[0] + 46 * Math.sin(a), p.hip[1], p.hip[2] + 38 + 46 * Math.cos(a)], p.turn ?? 0, go));
    } else {
      const p = poseOf(m, t);
      w.push(xy(flipped(p)(clubAt(p, 60)), p.turn, go));
      c.push(xy(flipped(p)(rigOf(p).T([-2, 0, 80])), p.turn, go));
    }
  }
  writeFileSync(`${out}/${name}.json`, JSON.stringify({
    move: `the Troll Chieftain's ${name}${old ? ' (today)' : ''}`, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (his side `side`)', points: 'from the sculpt: tools/chief_anew_force.ts',
    H: 147, struckH: 58, gameHitFrame: hit - from, beats: { start: 0, contact: hit - from, end: end - from }, endsOn: name !== 'slam' ? 'through' : 'buried', target: w[hit - from], weapon: w, chest: c,
  }));
}
