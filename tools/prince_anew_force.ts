// THE FORCE OF HIS BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, seen from his side, the new body's and today's:
//   npx tsx tools/prince_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/<blow>.json      (<blow>_today.json: today's, the same way)
import { mkdirSync, writeFileSync } from 'node:fs';
import { BLADE, PA_MOVES, bonesAt } from '../src/art/prince_anew_moves';
import { bonesOf } from '../src/art/prince_moves';
import { rapierOf } from '../src/art/prince';
import { TILE3 } from '../src/art/new_mobs3';
import { add, mul, norm, project, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3, v: string): number[] => { const q = project(p, v as never); return [q[0], q[1]].map((n) => +n.toFixed(2)); };
const fist = (s: Skeleton, k: number): V3 => add(s.handL, mul(norm(sub(s.handL, s.elbowL)), 13 * k));
for (const [name, list, hit, end, cls, move, target, view] of [
  ['thrust', 'attack', 26, 60, 'NEW', "the Prince's thrust", [4.45 * TILE3, 0, 40], 'turn45'],
  ['masks', 'masks', 26, 36, 'BOSS', "the Prince's masks, thrown across him", null, 'turn45'],
  ['midnight', 'midnight', 29, 39, 'BOSS', "the Prince's Midnight: flung open", null, 'turn45'],
] as const) {
  for (const old of [false, true]) {
    const fr = Array.from({ length: end + 1 }, (_, i) => (old ? bonesOf(list, i / 30) : bonesAt(PA_MOVES[list], i / 30)));
    const weapon = fr.map((s) => (list === 'masks' ? fist(s, old ? 0.6 : 1) : old ? rapierOf(s).tip : add(s.handR, mul(s.point, 3 + BLADE))));
    const top = fr[0].head[2] + (old ? 7 : 9);
    writeFileSync(`${out}/${name}${old ? '_today' : ''}.json`, JSON.stringify({ move: move + (old ? ' (today)' : ''), class: cls, ...(cls === 'NEW' ? { kind: 'thrust', whose: 'enemy' } : {}), made: 'mend', replaces: {}, view, points: 'from the sculpt: tools/prince_anew_force.ts', H: +top.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: 'through', target: xy(target ? (target as unknown as V3) : weapon[hit], view), weapon: weapon.map((p) => xy(p, view)), chest: fr.map((s) => xy(s.neck, view)) }));
  }
}
