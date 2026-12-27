// THE WARRIOR DRAWN LARGE: his chain on the force card (docs/art/ATTACK_STANDARD.md 4.3, 4.4), its points from the sculpt as tools/warrior_moves_force.ts took today's: the blade's point and
// the middle of his chest through the game's view of him facing due east, (0, 0) the floor under him at the first picture. The step the game gives every tap alike is left out.
// (The third is a chop: it stays where it lands, `buried`; the other two go through.) What each replaces is today's own blow (art/warrior_moves_anew.ts WM_BARE), measured the same way, by the card's own numbers.
//   npx tsx tools/first/warrior_force.ts [out dir, docs/art/attacks/warrior_first] [body]      writes <out>/<cut>/force.json and prints each card
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { WF_BODY, sideCam, swordOf } from '../../src/art/warrior_first';
import { BLOWS, BLOWS_BARE, HIT, blowSkeleton } from '../../src/art/first/warrior_blows';
import { WF_REST } from '../../src/art/warrior_first_moves';
import { add, mul, solve } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { wuPosed } from '../../src/art/warrior_up_art';
import { WU_SPIN, turnedStage } from '../../src/art/warrior_up';
import { WU_REAR3, WU_STRIKE3 } from '../../src/art/warrior_up_moves';
import { WM_BARE } from '../../src/art/warrior_moves_anew';
import { GREAT_BLADE } from '../../src/art/moves3';
import { stage } from '../../src/art/skin';

const [out = 'docs/art/attacks/warrior_first', how = 'body'] = process.argv.slice(2);
const cam = sideCam('side'), r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [r2(x - cam.ax), r2(y - cam.ay)]; };
// (his height: the floor under his soles to the top of his skull as he stands in his guard; the point of his helm left out)
const s0 = solve(WF_BODY, WF_REST), top = at([s0.head[0], s0.head[1], s0.head[2] + WF_BODY.headR[2]]);
const H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - top[1]);
// (a tile straight to the right of the screen, dots; the struck one a skeleton of the game, 57 dots)
const TILE = 64 / Math.SQRT2, REACH = 2.2;
/** Today's blow in its place. */
const st = turnedStage(stage('front', WU_SPIN.side.ax), WU_SPIN.side.spin), then = (p: V3): number[] => { const [x, y] = st.at(p); return [r2(x - WU_SPIN.side.ax), r2(y - 132)]; };
function todays(m: (typeof WM_BARE)['one']): object {
  const q = wuPosed(WU_REAR3, 0).s, t = then([q.head[0], q.head[1], q.head[2] + WU_STRIKE3.build.headR[2]]), h = r2(Math.max(...[q.heelL, q.heelR, q.toeL, q.toeR].map((p) => then([p[0], p[1], 0])[1])) - t[1]);
  const n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * 30) + 1, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) { const { s } = wuPosed(m, i / 30); weapon.push(then(add(s.handR, mul(s.point, 1.3 + GREAT_BLADE)))); chest.push(then(mul(add(s.ribs, s.neck), 0.5))); }
  return { move: "today's", class: 'QUICK', made: 'new', view: 'side', points: 'from the sculpt', H: h, struckH: 57, gameHitFrame: 10, beats: { start: 0, contact: 10, end: n - 1 }, endsOn: 'through', weapon, chest, target: [r2(1.7 * TILE), r2(Math.max(-57, Math.min(0, weapon[10][1])))] };
}
const card = (args: string[]): string => { try { return execFileSync('node', ['tools/force_card.mjs', ...args], { encoding: 'utf8' }); } catch (e) { return `${(e as { stdout: string }).stdout}`; } };
for (const id of ['cut1', 'cut2', 'cut3'] as const) {
  const n = BLOWS[id].n, weapon: number[][] = [], chest: number[][] = [];
  for (let i = 0; i < n; i++) { const s = blowSkeleton(BLOWS_BARE[id], i); weapon.push(at(swordOf(s).tip)); chest.push(at([(s.ribs[0] + s.neck[0]) / 2, (s.ribs[1] + s.neck[1]) / 2, (s.ribs[2] + s.neck[2]) / 2])); }
  const dir = `${out}/${id}`, f = `${dir}/force.json`, was = `${dir}/live_force.json`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(was, JSON.stringify(todays(WM_BARE[({ cut1: 'one', cut2: 'two', cut3: 'three' } as const)[id]])));
  const t = card(['--numbers', was]), replaces = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
  fs.writeFileSync(f, JSON.stringify({ move: `the Warrior drawn large, his chain, ${id}`, class: 'QUICK', made: 'redrawn', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/warrior_force.ts', H, struckH: 57, gameHitFrame: HIT, beats: { start: 0, contact: HIT, end: n - 1 }, endsOn: id === 'cut3' ? 'buried' : 'through', weapon, chest, target: [r2(REACH * TILE), r2(Math.max(-57, Math.min(0, weapon[HIT][1])))], replaces }));
  const said = card([...(how === 'body' ? ['--body'] : []), f]);
  fs.writeFileSync(`${dir}/CARD.txt`, said);
  console.log(said.split('\n').filter((l) => /PASS|FAIL|UNDER|LINE|strike|body|wind-up|carries|fast/i.test(l)).join('\n'));
  console.log('---');
}
