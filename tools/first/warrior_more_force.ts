// THE WARRIOR DRAWN LARGE: his other moves on the force card (docs/art/ATTACK_STANDARD.md 4.3, 4.4), as tools/first/warrior_force.ts takes his chain: the view facing due east, (0, 0) the floor under him at the
// first picture; the middle of the axe's and of the maul's head, the great sword's point; the middle of his chest. What the game carries him in the Lunge is counted, as it was for today's.
//   npx tsx tools/first/warrior_more_force.ts <dir with today's own, as tools/warrior_moves_big_force.ts writes them> [out dir]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { WF_BODY, inHand, onArm, sideCam, swordOf } from '../../src/art/warrior_first';
import { WF_REST } from '../../src/art/warrior_first_moves';
import { HEAD, MAUL_OF_HIS, WAR_AXE } from '../../src/art/first/warrior_arms';
import { moreOf, moreSkeleton } from '../../src/art/first/warrior_more';
import type { ArmKind, More } from '../../src/art/first/warrior_more';
import { solve } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';

const [live, out = 'docs/art/attacks/warrior_first'] = process.argv.slice(2), cam = sideCam('side'), r2 = (v: number): number => Math.round(v * 100) / 100, TILE = 64 / Math.SQRT2, D = 39.19;
const at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [r2(x - cam.ax), r2(y - cam.ay)]; };
const s0 = solve(WF_BODY, WF_REST), top = at([s0.head[0], s0.head[1], s0.head[2] + WF_BODY.headR[2]]), H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]);
const card = (args: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...args], { encoding: 'utf8' }); } catch (e) { return `${(e as { stdout: string }).stdout}`; } };
type Part = readonly [string, number, number];
interface Card { id: string; arm: ArmKind; cls: string; parts: readonly Part[]; hit: number; tiles: number; ends: string; was?: string; more?: object; fly?: number }
/** (agreed by the main chat, 1 January 2027: a whole turn is this one's strike. In its place: no picture of the turn is slower than the Whirlwind's blade, 1.05 tiles at its quickest, and the slowest here is
 *  1.34; and the two axes leave his hands on the picture of the hit, his hands empty on the next) */
const AGREED = 'agreed by the main chat, 1 Jan 2027: a whole turn is its strike; no picture of it slower than the Whirlwind, and the axes leave his hands on the hit';
const LUNGE = 7 * D, CARDS: readonly Card[] = [
  { id: 'axe_tap1', arm: 'axe', cls: 'QUICK', parts: [['tap1', 0, 42]], hit: 10, tiles: 1.7, ends: 'through', was: 'axe1' }, { id: 'axe_tap2', arm: 'axe', cls: 'QUICK', parts: [['tap2', 0, 42]], hit: 10, tiles: 1.7, ends: 'through', was: 'axe2' },
  { id: 'axe_tap3', arm: 'axe', cls: 'NEW', parts: [['tap3', 0, 32]], hit: 10, tiles: 3, ends: 'through', fly: 19.7, more: { kind: 'throw (the axe leaves his hand: up to then; it flies on)', whose: 'hero' } },
  { id: 'axe_hold', arm: 'axe', cls: 'NEW', parts: [['hold', 0, 20]], hit: 11, tiles: 6, ends: 'through', was: 'throw', fly: 19.7, more: { kind: 'throw (the axe leaves his hands: up to then; it flies on)', whose: 'hero' } },
  { id: 'axe_swipe', arm: 'axe', cls: 'NEW', parts: [['big_in', 0, 10], ['big_go', 1, 8], ['big_end', 1, 30]], hit: 18, tiles: 2, ends: 'through', more: { kind: 'throw of both axes out of one turn', whose: 'hero', exceptions: { windupToStrike: AGREED, strikeFrames: AGREED } } },
  { id: 'hammer_tap1', arm: 'hammer', cls: 'HEAVY', parts: [['tap1', 0, 42]], hit: 13, tiles: 1.6, ends: 'through', was: 'hammer1' }, { id: 'hammer_tap2', arm: 'hammer', cls: 'HEAVY', parts: [['tap2', 0, 47]], hit: 13, tiles: 1.6, ends: 'through', was: 'hammer2' },
  { id: 'hammer_tap3', arm: 'hammer', cls: 'HEAVY', parts: [['tap3', 0, 38]], hit: 13, tiles: 1.6, ends: 'through', was: 'hammer3' }, { id: 'hammer_hold', arm: 'hammer', cls: 'HEAVY', parts: [['hold', 0, 49]], hit: 19, tiles: 1.6, ends: 'buried', was: 'quake' },
  { id: 'sword_swipe', arm: 'sword', cls: 'NEW', parts: [['big_in', 0, 9], ['big_2', 0, 0], ['big_3', 0, 0], ['big_go', 0, 8], ['big_end', 1, 28]], hit: 14, tiles: 0, ends: 'buried', was: 'lunge', more: { kind: 'lunge (the game carries him seven tiles besides: left out)', whose: 'hero' } },
];
const rows: string[] = [];
for (const c of CARDS) {
  const frames = c.parts.flatMap(([n, a, b]) => Array.from({ length: b - a + 1 }, (_, i): [More, string, number] => [moreOf(c.arm, n), n, a + i])), arm = c.arm === 'axe' ? WAR_AXE : c.arm === 'hammer' ? MAUL_OF_HIS : null, weapon: [number, number][] = [], chest: [number, number][] = [];
  for (const [i, [m, , f]] of frames.entries()) {
    const s = moreSkeleton(m, f), tip = arm ? onArm(arm, inHand(s), [HEAD, 0]) : swordOf(s).tip, mid: V3 = [(s.ribs[0] + s.neck[0]) / 2, (s.ribs[1] + s.neck[1]) / 2, (s.ribs[2] + s.neck[2]) / 2];
    weapon.push(c.fly && i > c.hit ? [r2(weapon[c.hit][0] + c.fly * (i - c.hit)), weapon[c.hit][1]] : at(tip)); chest.push(at(mid));
  }
  const dir = `${out}/${c.id}`, f = `${dir}/force.json`;
  fs.mkdirSync(dir, { recursive: true });
  let replaces: unknown;
  if (c.was) {
    const then = JSON.parse(fs.readFileSync(`${live}/${c.was}/force.json`, 'utf8')) as { weapon: number[][]; chest: number[][] };
    // (the Lunge: the body alone, both times; the seven tiles the game carries him are the same as ever, and told apart)
    if (c.id === 'sword_swipe') for (const l of [then.weapon, then.chest]) l.forEach((p, i) => { const f = i - 10; if (f >= 0) p[0] = r2(p[0] - ((LUNGE * Math.min(8, f)) / 8 * TILE) / D / 2 - (f > 8 ? (14 * (1 - Math.max(0, 1 - (f - 8) / 5) ** 2) * TILE) / D / 2 : 0)); });
    fs.writeFileSync(`${dir}/live_force.json`, JSON.stringify(then)); const t = card(['--numbers', `${dir}/live_force.json`]); replaces = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }
  const [tx, ty] = weapon[c.hit];
  fs.writeFileSync(f, JSON.stringify({ move: `the Warrior drawn large, ${c.id}`, class: c.cls, made: c.was ? 'redrawn' : 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/warrior_more_force.ts', H, struckH: 57, gameHitFrame: c.hit, beats: { start: 0, contact: c.hit, end: frames.length - 1 }, endsOn: c.ends, weapon, chest, target: [tx, r2(Math.max(-57, Math.min(0, ty)))], ...(replaces ? { replaces } : {}), ...c.more }));
  const said = card(['--body', f]);
  fs.writeFileSync(`${dir}/CARD.txt`, said);
  const last = said.trim().split('\n').pop() ?? '';
  rows.push(`${c.id}: ${last}`);
  console.log(said.split('\n').filter((l) => /FAIL|UNDER|LINE/.test(l)).slice(0, 7).join('\n') || said.split('\n').filter((l) => /PASS/.test(l)).pop());
}
