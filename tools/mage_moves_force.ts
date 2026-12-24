// THE MAGE'S NEW MOVES: the force cards' points, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/force_points.ts took the Wave's: where her
// staff's stone burns (the Orb: the orb in her hand) and the middle of her chest, seen facing due east, game px, (0, 0) the floor under her at the first picture.
//   npx tsx tools/mage_moves_force.ts <out dir>      -> <out>/<move>.json; then node tools/force_card.mjs --body <out>/*.json
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { MM_BODY, MM_MOVES, mageAt } from '../src/art/mage_moves_anew';
import { STAFF_UP } from '../src/art/moves3';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { muPosed } from '../src/art/mage_up_art';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import { add, mul, norm, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
const out = process.argv[2], st = turnedStage(stage('front', 0, 0), WU_SPIN.side.spin), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = muPosed(MU_MOVES.mstand, 0).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + MM_BODY.headR[2]])[1]);
const card = (move: string, cls: string, made: string, n: number, hit: number, get: (i: number) => { s: Skeleton; w: V3 }, more: object = {}): object => {
  const weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) { const { s, w } = get(i); weapon.push(at(w)); chest.push(at(mul(add(s.ribs, s.neck), 0.5))); }
  return { move, class: cls, made, view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/mage_moves_force.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: n - 1 }, endsOn: 'through', weapon, chest, target: [67.88, r2(Math.max(-35, Math.min(0, weapon[hit][1])))], ...more };
};
const numbers = (f: string): object => { const t = execFileSync('node', ['tools/force_card.mjs', '--numbers', f], { encoding: 'utf8' }); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
fs.mkdirSync(out, { recursive: true });
for (const [k, was, hit] of [['wave1', 'wave', 5], ['wave2', 'wave', 5], ['wave3', 'wave', 5], ['orb', 'orb', 8]] as const) {
  const o = MU_MOVES[was], keys = o.motion.keys, lf = `${out}/${was}_today.json`;
  fs.writeFileSync(lf, JSON.stringify(card(`the Mage's ${was} of today`, 'CAST', 'new', Math.round(keys[keys.length - 1].at * 30) + 1, hit, (i) => { const { s } = muPosed(o, i / 30); return { s, w: add(s.handR, mul(s.point, STAFF_UP + 1.2)) }; })));
  const m = MM_MOVES[k], orb = k === 'orb';
  fs.writeFileSync(`${out}/${k}.json`, JSON.stringify(card(`the Mage's ${k}`, 'CAST', 'redrawn', (m.next as number) + 1, hit, (i) => { const { s, loose } = mageAt(m, i / 30); return { s, w: orb ? add(s.handL, mul(norm(sub(s.handL, s.elbowL)), 6.5)) : add(s.handR, mul(s.point, STAFF_UP + loose.slide + 1.2)) }; }, { replaces: numbers(lf) })));
}
