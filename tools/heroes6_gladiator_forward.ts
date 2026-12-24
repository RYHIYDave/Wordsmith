// THE FORWARD RULE (HELPERS.md 27), measured on the Gladiator's bones, three ways: in every stance, in the run, in what he holds while he waits to let go, and at the first, the landing and the
// last picture of every blow. F: the way he faces.   npx tsx tools/heroes6_gladiator_forward.ts [old]   (`old`: the shield's lists as they were)
import { G_BUILD } from '../src/art/heroes6/gladiator';
import { MOVES, REST, poseAt, still } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import { SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { dot, sub } from '../src/art/skeleton';
const D = 180 / Math.PI, half = G_BUILD.shoulderHalf / 2, old = process.argv[2] === 'old';
void REST;
let wrong = 0, seen = 0;
function look(name: string, m: GMove, f: number, arms: 'shield' | 'one' | 'two', part: 'hold' | 'land'): void {
  const p = poseAt(m, f, { arms }), s = p.s, bad: string[] = [], n1 = (v: number): string => v.toFixed(0);
  const az = (v: readonly number[]): number => Math.atan2(v[1], v[0]) * D;
  for (const w of p.blades) {
    // (right and left land one after the other: at the first the left is still on its way)
    if (name === 'two:tap1' && f === 5 && w.hand === 'L') continue;
    const up = Math.asin(Math.max(-1, Math.min(1, w.way[2]))) * D; if (Math.abs(up) < 62 && Math.abs(az(w.way)) > 30) bad.push(`${w.hand} point ${n1(az(w.way))}`); }
  // (the shield's face: while he carries it; in a blow it strikes, or swings clear)
  if (p.shield && /:(rest|stand|run)$/.test(name) && Math.abs(az(p.shield.n)) > 30) bad.push(`shield's face ${n1(az(p.shield.n))}`);
  if (Math.abs(az(s.face[0])) > 30) bad.push(`face ${n1(az(s.face[0]))}`);
  if (part === 'hold') for (const S of ['L', 'R'] as const) {
    const hand = S === 'L' ? s.handL : s.handR, sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, sg = S === 'L' ? 1 : -1, out = sg * (hand[1] - sh[1]), eo = sg * (el[1] - sh[1]);
    if (out > half) bad.push(`hand ${S} ${(out).toFixed(1)} outside`);
    if (eo > Math.max(0, out) + 3) bad.push(`elbow ${S} ${(eo).toFixed(1)} out`);
    if (dot(sub(hand, s.ribs), s.chest[0]) < 0 && hand[2] > s.hipL[2] + 5) bad.push(`hand ${S} behind the chest`);
  }
  seen++; if (bad.length) { wrong++; }
  console.log(`${bad.length ? 'WRONG' : 'ok   '} ${name} ${f}${bad.length ? ': ' + bad.join(', ') : ''}`);
}
const lists: [string, Record<string, GMove>, 'shield' | 'one' | 'two'][] = [['shield', old ? { rest: still(), ...MOVES } : SHIELD, 'shield'], ...(old ? [] : [['two', TWO, 'two']] as [string, Record<string, GMove>, 'two'][])];
for (const [w, L, arms] of lists) for (const [k, m] of Object.entries(L)) {
  const at = (f: number, part: 'hold' | 'land'): void => look(`${w}:${k}`, m, f, arms, part);
  if (k === 'rest') at(0, 'hold');
  else if (/^(stand|run|big_wait|hold_on)$/.test(k)) for (let f = 0; f < m.n; f += 4) at(f, 'hold');
  else if (/^(tap\d|hold|big_go)$/.test(k)) { if (!(k === 'big_go')) at(0, 'hold'); for (const h of m.hits ?? []) at(h, 'land'); at(m.n, 'hold'); }
  else if (/^(big_end|big_in|roll|struck_[fb]|tap\d_home|stand2)$/.test(k)) { if (k !== 'big_end') at(0, 'hold'); if (!(w === 'shield' && k === 'big_in')) at(m.n, 'hold'); }
  else if (w === 'two' && /^big_\d$/.test(k)) at(0, 'hold');
  else if (w === 'two' && (k === 'cut')) at(5, 'land');
  else if (w === 'two' && (k === 'home')) at(m.n, 'hold');
}
console.log(`FORWARD: ${seen} pictures, ${wrong} wrong`);
