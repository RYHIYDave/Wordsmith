// THE GLADIATOR'S NEW BLOWS: the points of the force cards, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4), and each card's outcome.
//   npx tsx tools/first/gladiator_force.ts [out: docs/art/attacks/gladiator_first] [folder with today's numbers, <move>/numbers.json]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { MOVES, REST, poseAt } from '../../src/art/first/gladiator_moves';
import { GF_BODY as BUILD, gfPosed as posed } from '../../src/art/first/gladiator_bones';
import { stage } from '../../src/art/skin';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { turnedStage } from '../../src/art/warrior_up';
const [out = 'docs/art/attacks/gladiator_first', live] = process.argv.slice(2), st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = posed(REST).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + BUILD.headR[2]])[1]);
type G = ReturnType<typeof posed>;
/** What strikes: the right sword's point, the left one's, the shield's middle, both points' middle. */
const PART = { R: (p: G): V3 => p.swords[0].tip, L: (p: G): V3 => (p.swords[1] ?? p.swords[0]).tip, S: (p: G): V3 => (p.shield ? p.shield.c : p.s.handL), B: (p: G): V3 => lerp3(p.swords[0].tip, (p.swords[1] ?? p.swords[0]).tip, 0.5) };
const card = (args: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...args], { encoding: 'utf8' }); } catch (e) { return `${(e as { stdout: string }).stdout}`; } };
const THRUST = { kind: 'thrust', whose: 'hero' };
const CARDS: readonly (readonly [id: string, parts: readonly (readonly [string, number, number])[], what: keyof typeof PART, cls: string, hit: number, more?: object, fly?: boolean])[] = [
  ['tap1', [['tap1', 0, 13]], 'R', 'NEW', 5, THRUST], ['tap2', [['tap2', 0, 18]], 'R', 'QUICK', 8], ['tap3', [['tap3', 0, 16]], 'S', 'NEW', 5, { kind: 'shield', whose: 'hero' }], ['tap4', [['tap4', 0, 24]], 'R', 'NEW', 8, THRUST],
  ['hold', [['hold', 0, 30]], 'R', 'HEAVY', 9], ['swipe', [['big_3', 0, 6], ['big_go', 1, 20]], 'S', 'NEW', 13, { kind: 'throw (the shield leaves his hand: up to then; it flies on)', whose: 'hero' }, true],
  ['two_tap1', [['two_tap1', 0, 13]], 'R', 'NEW', 5, THRUST], ['two_tap2', [['two_tap2', 0, 18]], 'L', 'QUICK', 8], ['two_tap3', [['two_tap3', 0, 18]], 'L', 'QUICK', 8], ['two_tap4', [['two_tap4', 0, 24]], 'B', 'NEW', 8, THRUST], ['two_hold', [['two_hold', 26, 54]], 'R', 'HEAVY', 9],
];
for (const [id, parts, what, cls, hit, more, fly] of CARDS) {
  const weapon: number[][] = [], chest: number[][] = [], d = `${out}/${id}`;
  for (const [m, a, b] of parts) for (let f = a; f <= b; f++) { const p = poseAt(MOVES[m], f), i = weapon.length; weapon.push(fly && i > hit ? [r2(weapon[hit][0] + 13 * (i - hit)), weapon[hit][1]] : at(PART[what](p))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const was = live && fs.existsSync(`${live}/${id}/numbers.json`) ? JSON.parse(fs.readFileSync(`${live}/${id}/numbers.json`, 'utf8')) : undefined;
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Gladiator drawn large, ${id}`, class: cls, made: was ? 'redrawn' : 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/gladiator_force.ts', H, struckH: 35, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: weapon.length - 1 }, endsOn: 'through', weapon, chest, target: [weapon[hit][0], r2(Math.max(-35, Math.min(0, weapon[hit][1])))], ...more, ...(was ? { replaces: was } : {}) }));
  const said = card(['--body', `${d}/force.json`]);
  fs.writeFileSync(`${d}/CARD.txt`, said);
  const bad = said.split('\n').filter((l) => /FAIL|UNDER|AT THE/.test(l)).slice(0, 8);
  console.log(`${id}: ${said.split('\n').find((l) => l.startsWith('FORCE CARD, THE BODY ALONE: the'))?.slice(-70) ?? ''}\n${bad.join('\n')}`);
}
