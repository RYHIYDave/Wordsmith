// THE FORCE CARDS of what the crowd's weapons do and of his taps drawn anew (docs/art/ATTACK_STANDARD.md 4.3, 4.4): the points from the sculpt, each card's outcome, and that no blow is smaller than it was.
// A blow of a chain is measured from where the one before it landed: the chain is one movement, its wind-up begins there (4.4).
//   npx tsx tools/first/gladiator_crowd_force.ts [out: docs/art/attacks/gladiator_crowd]      (what it was: docs/art/attacks/gladiator_first)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { BEFORE } from '../../src/art/first/gladiator_chain';
import { TRIDENT } from '../../src/art/first/gladiator_arena';
import { REST, poseAt } from '../../src/art/first/gladiator_keys';
import { GF_BODY as BUILD, gfPosed as posed } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { stage } from '../../src/art/skin';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { turnedStage } from '../../src/art/warrior_up';
const [out = 'docs/art/attacks/gladiator_crowd', was0 = 'docs/art/attacks/gladiator_first'] = process.argv.slice(2), st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = posed(REST).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + BUILD.headR[2]])[1]);
const tipOf = (p: GfPosed, hand: 'L' | 'R'): V3 => (p.swords.find((w) => w.hand === hand) ?? p.swords[0]).tip;
/** What strikes: the right sword's point, the left one's, the shield's middle, both points' middle; the trident's middle tine, the chain's ball. */
const PART: Record<string, (p: GfPosed) => V3> = {
  R: (p) => tipOf(p, 'R'), L: (p) => tipOf(p, 'L'), S: (p) => (p.shield ? p.shield.c : p.s.handL), B: (p) => lerp3(tipOf(p, 'R'), tipOf(p, 'L'), 0.5),
  T: (p) => { const t = p.arena?.find((a) => a.what === 'trident'); return t && t.what === 'trident' ? add(t.at, mul(t.way, TRIDENT.tip)) : [1e6, 0, 0]; }, C: (p) => { const t = p.arena?.find((a) => a.what === 'chain' && !a.tail); return t && t.what === 'chain' ? t.line[t.line.length - 1] : p.s.handR; },
};
const card = (args: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...args], { encoding: 'utf8' }); } catch (e) { return `${(e as { stdout: string }).stdout}`; } };
const THRUST = { kind: 'thrust', whose: 'hero' }, THROW = { kind: 'throw (the trident leaves his hand: up to then; it flies on)', whose: 'hero' };
const CARDS: readonly (readonly [id: string, what: string, cls: string, more?: object])[] = [
  ['tap1', 'R', 'NEW', THRUST], ['tap2', 'R', 'QUICK'], ['tap3', 'S', 'NEW', { kind: 'shield', whose: 'hero' }], ['tap4', 'R', 'NEW', THRUST],
  ['two_tap1', 'R', 'NEW', THRUST], ['two_tap2', 'L', 'QUICK'], ['two_tap3', 'R', 'QUICK'], ['two_tap4', 'B', 'NEW', THRUST],
  ['hold_trident', 'T', 'NEW', THROW], ['two_hold_trident', 'T', 'NEW', THROW], ['hold_chain', 'C', 'HEAVY'], ['two_hold_chain', 'C', 'HEAVY'],
];
for (const [id, what, cls, more] of CARDS) {
  const [m, from, hit0, to] = BEFORE[id] ?? [CROWD[id], 0, CROWD[id].hit as number, CROWD[id].n], hit = hit0 - from, weapon: number[][] = [], chest: number[][] = [], d = `${out}/${id}`, old = `${was0}/${id}/force.json`;
  for (let f = from; f <= to; f++) { const p = poseAt(m, f), q = PART[what](p); weapon.push(q[0] > 1e5 ? weapon[weapon.length - 1] : at(q)); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  let was: Record<string, number> | undefined;
  fs.mkdirSync(d, { recursive: true });
  if (fs.existsSync(old)) { const s = card(['--numbers', old]); was = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); }
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Gladiator, the crowd arms him, ${id}`, class: cls, made: was ? 'redrawn' : 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/gladiator_crowd_force.ts', H, struckH: 35, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: to - from }, endsOn: 'through', weapon, chest, target: [weapon[hit][0], r2(Math.max(-35, Math.min(0, weapon[hit][1])))], ...more, ...(was ? { replaces: was } : {}), notes: { start: from ? 'the frame the blow before it landed on (4.4: the chain is one movement, no blow of it has a start of its own in the pictures)' : 'the first picture of the move', replaces: was ? `the same blow as it was on 1 January 2027 (${old})` : 'a new move' } }));
  const said = card(['--body', `${d}/force.json`]), now = card(['--numbers', `${d}/force.json`]), N = JSON.parse(now.slice(now.indexOf('{'), now.lastIndexOf('}') + 1)) as Record<string, number>;
  fs.writeFileSync(`${d}/CARD.txt`, said);
  console.log(`${id}: ${said.split('\n').find((l) => l.startsWith('FORCE CARD, THE BODY ALONE: the'))?.slice(-70) ?? ''}   ${['strikePath', 'strikePeak', 'bodyRange', 'windupPath'].map((k) => `${k} ${N[k]}${was ? ` (${was[k]})` : ''}`).join(', ')}\n${said.split('\n').filter((l) => /FAIL|UNDER|AT THE/.test(l) && !l.startsWith('FORCE')).slice(0, 8).join('\n')}`);
}
